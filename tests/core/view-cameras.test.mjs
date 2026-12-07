// The cameras of the judged views (src/build/view-cameras.ts) and the eyes made from one (src/core/view-camera.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { findViewCamera } from '../../tools/lib/world-core.mjs';
import { unitBoxes, viewCameras } from '../../src/build/view-cameras.ts';
import { distanceToBox, eyesLookingAt } from '../../src/core/view-camera.ts';

const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(rootPath(...CONFIG.world.layout.path.split('/')), 'utf8'));

/** A vector turned by a unit quaternion [x, y, z, w]. */
function turned(v, q) {
  const [x, y, z, w] = q;
  const u = [x, y, z];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const t = cross(u, v).map((n) => 2 * n);
  const c = cross(u, t);
  return v.map((n, i) => n + w * t[i] + c[i]);
}

describe('the cameras of the judged views', () => {
  it('are the ones `npm run world` finds in the layout, for every view of the config: the same place, point and height, and none for a view whose camera is no camera of the layout', () => {
    const { cameras, without } = viewCameras(CONFIG, LAYOUT);
    expect(without).toEqual({});
    let withOne = 0;
    for (const view of Object.keys(CONFIG.views)) {
      const found = findViewCamera(view, CONFIG, LAYOUT);
      if (found.ok && found.how === 'layout') {
        withOne += 1;
        const back = CONFIG.views[view].setBackM;
        if (back === undefined) expect(cameras[view], view).toEqual({ key: CONFIG.views[view].beside, area: found.area, p: found.camera.p, lookAt: found.camera.look_at, vfovDeg: found.camera.vfov_deg });
        else {
          // A view whose eye is set back: the same point looked at and the same height of view, the place on the
          // layout's own line of sight, that many metres further from the point, and still inside its area.
          const { p, lookAt, ...rest } = cameras[view];
          expect(rest, view).toEqual({ key: CONFIG.views[view].beside, area: found.area, vfovDeg: found.camera.vfov_deg, setBackM: back });
          expect(lookAt, view).toEqual(found.camera.look_at);
          const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          expect(back, view).toBeGreaterThan(0);
          expect(far(p, found.camera.p), view).toBeCloseTo(back, 9);
          expect(far(p, lookAt), view).toBeCloseTo(far(found.camera.p, lookAt) + back, 9);
          const { bounds } = LAYOUT.areas.find((area) => String(area.id) === found.area);
          for (const axis of [0, 1, 2]) {
            expect(p[axis], `${view}, axis ${axis}`).toBeGreaterThan(bounds.min[axis]);
            expect(p[axis], `${view}, axis ${axis}`).toBeLessThan(bounds.max[axis]);
          }
        }
      } else {
        expect(cameras[view], view).toBeUndefined();
      }
    }
    expect(withOne).toBeGreaterThan(0);
    expect(Object.keys(cameras).length).toBe(withOne);
    // The look sample is judged from two of them: every view of its unit that is set beside a key has its camera.
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    const judged = Object.entries(CONFIG.views).filter(([, view]) => view.unit === sample && CONFIG.keys[view.beside]).map(([name]) => name);
    expect(judged.length).toBeGreaterThan(1);
    for (const view of judged) expect(cameras[view], view).toBeDefined();
  });

  it('stand back by `setBackM` on the layout\'s own line of sight where a view asks for it, look at the same point, and say why where the value is no number of metres above 0', () => {
    const [view] = Object.entries(CONFIG.views).find(([name, v]) => CONFIG.keys[v.beside] && v.setBackM === undefined && viewCameras(CONFIG, LAYOUT).cameras[name]);
    const own = viewCameras(CONFIG, LAYOUT).cameras[view];
    const copy = (value) => JSON.parse(JSON.stringify(value));
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (const metres of [0.25, 1.5]) {
      const asked = copy(CONFIG);
      asked.views[view].setBackM = metres;
      const read = viewCameras(asked, LAYOUT);
      expect(read.without).toEqual({});
      const { p, lookAt, vfovDeg, setBackM } = read.cameras[view];
      expect(setBackM).toBe(metres);
      expect(lookAt).toEqual(own.lookAt);
      expect(vfovDeg).toBe(own.vfovDeg);
      expect(far(p, own.p)).toBeCloseTo(metres, 9);
      expect(far(p, lookAt)).toBeCloseTo(far(own.p, lookAt) + metres, 9);
    }
    for (const bad of [0, -1, '1', null, Number.NaN]) {
      const asked = copy(CONFIG);
      asked.views[view].setBackM = bad;
      const read = viewCameras(asked, LAYOUT);
      expect(read.cameras[view], String(bad)).toBeUndefined();
      expect(read.without[view], String(bad)).toMatch(/setBackM/);
    }
    // Asked of nothing, nothing moves.
    expect(own.setBackM).toBeUndefined();
  });

  it('say why a view that names a key has no camera: a key the config lacks, a picture no camera carries, a picture two carry, a camera with no point to look at', () => {
    const [view, described] = Object.entries(CONFIG.views).find(([, v]) => CONFIG.keys[v.beside]);
    const key = described.beside;
    const copy = (value) => JSON.parse(JSON.stringify(value));
    const carries = (camera) => camera.picture === CONFIG.keys[key].now || camera.picture === CONFIG.keys[key].file;
    const noKey = copy(CONFIG);
    delete noKey.keys[key];
    expect(viewCameras(noKey, LAYOUT).without[view]).toMatch(/no key of the config/);
    const none = copy(LAYOUT);
    for (const area of none.areas) area.cameras = (area.cameras ?? []).filter((camera) => !carries(camera));
    expect(viewCameras(CONFIG, none).without[view]).toMatch(/no camera of the layout carries/);
    const two = copy(LAYOUT);
    const at = two.areas.find((area) => (area.cameras ?? []).some(carries));
    at.cameras.push(copy(at.cameras.find(carries)));
    expect(viewCameras(CONFIG, two).without[view]).toMatch(/2 cameras of the layout carry/);
    const blind = copy(LAYOUT);
    delete blind.areas.find((area) => (area.cameras ?? []).some(carries)).cameras.find(carries).look_at;
    expect(viewCameras(CONFIG, blind).without[view]).toMatch(/lacks a place, a point it looks at/);
    for (const broken of [noKey]) expect(viewCameras(broken, LAYOUT).cameras[view]).toBeUndefined();
    for (const broken of [none, two, blind]) expect(viewCameras(CONFIG, broken).cameras[view]).toBeUndefined();
    expect(viewCameras(null, LAYOUT)).toEqual({ cameras: {}, without: {}, states: {}, statesWithout: {}, handsLeftOut: [] });
  });
});

describe('the stills that sit beside a picture', () => {
  const copy = (value) => JSON.parse(JSON.stringify(value));
  // What waits on the hands' post in the still of landing.test (the lead's note n2160, Dec 4, 2026, 12:30 AM MT,
  // point 1a) is held on the site as it ships by tests/core/page.test.mjs ("the still of the landing keeps what
  // waits on the hands' post"), since the hands' `waiting` is on main (batch 20, the lead's note n2310).
  const names = Object.keys(CONFIG.views);
  const besideOf = (view) => CONFIG.views[view].beside;

  it('hand over the unit of each view that sits beside no picture, by the view, and of no other: a still of such a view shows the things of its unit\'s own folder held up', () => {
    const { handsLeftOut, ownUnits } = viewCameras(CONFIG, LAYOUT);
    const none = names.filter((view) => typeof besideOf(view) === 'string' && CONFIG.keys[besideOf(view)] === undefined && typeof CONFIG.views[view].unit === 'string');
    expect(none.length).toBeGreaterThan(0);
    expect(Object.keys(ownUnits).sort()).toEqual([...none].sort());
    for (const view of none) expect(ownUnits[view], view).toBe(CONFIG.views[view].unit);
    for (const view of handsLeftOut) expect(Object.hasOwn(ownUnits, view), view).toBe(false);
    // A config without such a view hands over no such field.
    const beside = Object.fromEntries(handsLeftOut.map((view) => [view, CONFIG.views[view]]));
    expect('ownUnits' in viewCameras({ ...CONFIG, views: beside }, LAYOUT)).toBe(false);
  });

  it('are the views whose `beside` names a key of the config, and no other: their stills draw no hands, no tools and no messages; a view beside none and the film keep them', () => {
    const { handsLeftOut } = viewCameras(CONFIG, LAYOUT);
    const beside = names.filter((view) => typeof besideOf(view) === 'string' && CONFIG.keys[besideOf(view)] !== undefined);
    expect(handsLeftOut).toEqual(beside);
    // The manager's words of Dec 3, 2026, 11:00 PM MT: the `<unit>.test` views whose beside names a picture, and
    // the look sample's view beside the look pick; the stills beside none and the film are not among them.
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    expect(handsLeftOut).toContain(`${sample}.look`);
    // Each other one is a view of its own unit, named after it: `<unit>.test` at the unit's first picture, and
    // `<unit>.<another word>` where the unit has a second picture with a camera of its own in the layout.
    for (const view of handsLeftOut.filter((name) => name !== `${sample}.look`)) expect(view.startsWith(`${CONFIG.views[view].unit}.`), view).toBe(true);
    for (const unit of new Set(handsLeftOut.map((view) => CONFIG.views[view].unit))) expect(handsLeftOut, unit).toContain(`${unit}.test`);
    const none = names.filter((view) => besideOf(view) === 'none');
    const film = names.filter((view) => besideOf(view) === undefined);
    expect(none.length).toBeGreaterThan(0);
    expect(film.length).toBeGreaterThan(0);
    expect([...handsLeftOut, ...none, ...film].sort()).toEqual([...names].sort());
    // Every one of them has its camera in the layout: the still is drawn from where its picture was.
    const { cameras } = viewCameras(CONFIG, LAYOUT);
    for (const view of handsLeftOut) expect(cameras[view], view).toBeDefined();
    for (const view of none) expect(cameras[view], view).toBeUndefined();
  });

  it('are found by the view\'s own `beside` alone: no mark of a unit and no name of a view decides', () => {
    const { handsLeftOut } = viewCameras(CONFIG, LAYOUT);
    // The mark of the look sample decides nothing: with no unit marked, and with another one marked, the list is the same.
    const unmarked = copy(CONFIG);
    for (const unit of Object.values(unmarked.units)) unit.lookSample = false;
    expect(viewCameras(unmarked, LAYOUT).handsLeftOut).toEqual(handsLeftOut);
    // A view set beside none leaves the list, and a view beside none that is set beside a key joins it, whatever its name.
    const [first] = handsLeftOut;
    const lone = names.find((view) => besideOf(view) === 'none');
    const turned = copy(CONFIG);
    turned.views[lone].beside = besideOf(first);
    turned.views[first].beside = 'none';
    expect(viewCameras(turned, LAYOUT).handsLeftOut).toEqual(names.filter((view) => view === lone || (view !== first && handsLeftOut.includes(view))));
    // A `beside` that names no key of the config, and a view with none, are not among them.
    const unnamed = copy(CONFIG);
    unnamed.views[first].beside = 'no key of the config';
    delete unnamed.views[handsLeftOut[1]].beside;
    expect(viewCameras(unnamed, LAYOUT).handsLeftOut).toEqual(handsLeftOut.slice(2));
    expect(viewCameras({ ...copy(CONFIG), keys: {} }, LAYOUT).handsLeftOut).toEqual([]);
  });
});

describe('the states of the judged views', () => {
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const [view] = Object.keys(CONFIG.views);

  it('are read from `views.<view>.state`: a preset by its name and a whole tick; a view that names none has none, and one that cannot be read says why', () => {
    const stated = copy(CONFIG);
    for (const described of Object.values(stated.views)) delete described.state;
    expect(viewCameras(stated, LAYOUT).states).toEqual({});
    stated.views[view].state = { preset: 'somewhere', tick: 12, note: 'a note is not read' };
    const read = viewCameras(stated, LAYOUT);
    expect(read.states).toEqual({ [view]: { preset: 'somewhere', tick: 12 } });
    expect(read.statesWithout).toEqual({});
    // The cameras are as they were: a state is no part of them, and it is read with no layout too.
    expect(read.cameras).toEqual(viewCameras(CONFIG, LAYOUT).cameras);
    expect(viewCameras(stated, null).states).toEqual(read.states);
    const broken = (state) => { const c = copy(stated); c.views[view].state = state; return viewCameras(c, LAYOUT); };
    for (const [state, why] of [
      ['somewhere', /no object with a preset and a tick/],
      [{ tick: 12 }, /names no preset/],
      [{ preset: '', tick: 12 }, /names no preset/],
      [{ preset: 'somewhere' }, /the tick of its `state` is undefined, no whole number of 0 or more/],
      [{ preset: 'somewhere', tick: 1.5 }, /the tick of its `state` is 1.5/],
      [{ preset: 'somewhere', tick: -1 }, /the tick of its `state` is -1/],
      [{ preset: 'somewhere', tick: '12' }, /the tick of its `state` is "12"/],
    ]) {
      const got = broken(state);
      expect(got.states[view], JSON.stringify(state)).toBeUndefined();
      expect(got.statesWithout[view], JSON.stringify(state)).toMatch(why);
    }
  });

  it('of the config are all readable, each names a view of the config, and the views of the look sample that are judged beside a key share one state', () => {
    const { states, statesWithout } = viewCameras(CONFIG, LAYOUT);
    expect(statesWithout).toEqual({});
    for (const name of Object.keys(states)) expect(CONFIG.views[name].state.note, name).toEqual(expect.any(String));
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    const judged = Object.entries(CONFIG.views).filter(([, described]) => described.unit === sample && CONFIG.keys[described.beside]).map(([name]) => name);
    const named = judged.filter((name) => states[name]);
    for (const name of named) expect(states[name], name).toEqual(states[named[0]]);
    // One tick fixes the state of the world for both stills (the note of the look sample's view): both or neither.
    expect([0, judged.length]).toContain(named.length);
  });
});

describe('the places of the stills beside no picture', () => {
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const none = Object.entries(CONFIG.views).filter(([, v]) => v.beside === 'none').map(([name]) => name);

  it('are read from `views.<view>.place`: the plan and the heading of another view\'s camera, or x and z and a point to look at; a config without one hands on nothing', () => {
    const bare = copy(CONFIG);
    for (const described of Object.values(bare.views)) delete described.place;
    const without = viewCameras(bare, LAYOUT);
    expect('places' in without).toBe(false);
    expect('placesWithout' in without).toBe(false);
    const [view, second, third] = none;
    const [beside] = Object.keys(without.cameras);
    const camera = without.cameras[beside];
    bare.views[view].place = { ofView: beside, note: 'a note is not read' };
    bare.views[second].place = { p: [1.5, -2], lookAt: [0, 1, -9] };
    bare.views[third].place = { lookAt: [0, 1, -9] };
    const { places, placesWithout } = viewCameras(bare, LAYOUT);
    expect(placesWithout).toEqual({});
    expect(places).toEqual({
      [view]: { at: [camera.p[0], camera.p[2]], look: { along: [camera.lookAt[0] - camera.p[0], camera.lookAt[2] - camera.p[2]] } },
      [second]: { at: [1.5, -2], look: { point: [0, 1, -9] } },
      [third]: { at: null, look: { point: [0, 1, -9] } },
    });
  });

  it('pair a view beside a picture with the walker\'s still whose place is its camera: the walker by whom such a view is lit is that still\'s, standing, with no height of the eyes; in every other view the camera is his eyes', async () => {
    const { lightWalkerOf } = await import('../../src/core/view-camera.ts');
    const bare = copy(CONFIG);
    for (const described of Object.values(bare.views)) delete described.place;
    const without = viewCameras(bare, LAYOUT);
    expect('pairs' in without).toBe(false);
    const [view, second] = none;
    const [low, other] = without.handsLeftOut.filter((name) => without.cameras[name]);
    bare.views[view].place = { ofView: low };
    bare.views[second].place = { p: [1.5, -2] };
    const read = viewCameras(bare, LAYOUT);
    expect(read.pairs).toEqual({ [low]: view });
    const camera = read.cameras[low];
    const eyes = { p: [9, 8, 7], q: [0, 0, 0, 1] };
    const heading = (x, z) => x * 10 + z;
    expect(lightWalkerOf(read, low, eyes, 33, heading)).toEqual({ x: camera.p[0], z: camera.p[2], yawDeg: heading(camera.lookAt[0] - camera.p[0], camera.lookAt[2] - camera.p[2]) });
    expect(lightWalkerOf(read, other, eyes, 33, heading)).toEqual({ x: 9, z: 7, yawDeg: 33, eyesY: 8 });
    expect(lightWalkerOf(without, low, eyes, 33, heading)).toEqual({ x: 9, z: 7, yawDeg: 33, eyesY: 8 });
    expect(lightWalkerOf(null, low, eyes, 33, heading)).toEqual({ x: 9, z: 7, yawDeg: 33, eyesY: 8 });
    // The config's own pairs: each view whose place is of a view beside a picture, and a pair names one state and one tick.
    const own = viewCameras(CONFIG, LAYOUT);
    const named = Object.entries(CONFIG.views).filter(([, v]) => v.place?.ofView !== undefined);
    expect(named.length).toBeGreaterThan(0);
    expect(own.pairs).toEqual(Object.fromEntries(named.map(([name, v]) => [v.place.ofView, name])));
    for (const [beside, walker] of Object.entries(own.pairs)) expect(own.states[beside], `${beside} and ${walker}`).toEqual(own.states[walker]);
  });

  it('take a place from the layout by its names: `pathStop` an area and a stop of its path, `lookAtSolid` an area and a solid\'s centre, the numbers the layout has and none written twice; and say why where a name finds nothing', () => {
    const copy = (value) => JSON.parse(JSON.stringify(value));
    const area = LAYOUT.areas.find((a) => (a.path ?? []).length > 1 && (a.solids ?? []).some((solid) => (a.solids ?? []).filter((other) => other.name === solid.name).length === 1));
    const solid = area.solids.find((one) => area.solids.filter((other) => other.name === one.name).length === 1);
    const twice = copy(LAYOUT);
    const twin = twice.areas.find((a) => a.id === area.id);
    twin.solids.push(copy(solid));
    const [view] = Object.entries(CONFIG.views).find(([, v]) => v.beside === 'none' && v.place?.ofView === undefined && v.place !== undefined) ?? Object.entries(CONFIG.views).find(([, v]) => v.beside === 'none');
    const asked = (place) => { const config = copy(CONFIG); config.views[view].place = place; return config; };
    const last = area.path[area.path.length - 1].p;
    const first = area.path[0].p;
    const byName = { pathStop: { area: area.id, stop: 'last' }, lookAtSolid: { area: area.id, name: solid.name } };
    expect(viewCameras(asked(byName), LAYOUT).places[view]).toEqual({ at: [last[0], last[2]], look: { point: solid.centre } });
    expect(viewCameras(asked({ pathStop: { area: area.id, stop: 0 } }), LAYOUT).places[view]).toEqual({ at: [first[0], first[2]], look: null });
    expect(viewCameras(asked({ lookAtSolid: byName.lookAtSolid }), LAYOUT).places[view]).toEqual({ at: null, look: { point: solid.centre } });
    // One of the two by name, the other by its numbers.
    expect(viewCameras(asked({ p: [1, 2], lookAtSolid: byName.lookAtSolid }), LAYOUT).places[view]).toEqual({ at: [1, 2], look: { point: solid.centre } });
    expect(viewCameras(asked({ pathStop: byName.pathStop, lookAt: [1, 2, 3] }), LAYOUT).places[view]).toEqual({ at: [last[0], last[2]], look: { point: [1, 2, 3] } });
    const why = (place, layout = LAYOUT) => { const read = viewCameras(asked(place), layout); expect(read.places[view]).toBeUndefined(); return read.placesWithout[view]; };
    expect(why({ pathStop: byName.pathStop, p: [1, 2] })).toMatch(/`pathStop` together with `p`/);
    expect(why({ lookAtSolid: byName.lookAtSolid, lookAt: [1, 2, 3] })).toMatch(/`lookAtSolid` together with `lookAt`/);
    expect(why({ pathStop: 'last' })).toMatch(/no object with an area and a stop/);
    expect(why({ pathStop: { area: 'no such area', stop: 0 } })).toMatch(/which the layout does not have/);
    for (const stop of [area.path.length, -1, 0.5, 'first', undefined]) expect(why({ pathStop: { area: area.id, stop } }), String(stop)).toMatch(/which that path does not have/);
    expect(why({ lookAtSolid: { area: area.id } })).toMatch(/no object with an area and a name/);
    expect(why({ lookAtSolid: { area: 'no such area', name: solid.name } })).toMatch(/which the layout does not have/);
    expect(why({ lookAtSolid: { area: area.id, name: 'no such solid' } })).toMatch(/0 solids of that area have the name/);
    expect(why({ lookAtSolid: byName.lookAtSolid }, twice)).toMatch(/2 solids of that area have the name/);
    // Every place of the config that names the layout finds what it names, and where the view's own words carry
    // the path point for `npm run world` (tools/lib/world-core.mjs), they carry the numbers of that stop.
    for (const [name, described] of Object.entries(CONFIG.views)) {
      const stop = described.place?.pathStop;
      if (stop === undefined) continue;
      const path = LAYOUT.areas.find((a) => String(a.id) === String(stop.area)).path;
      const stood = path[stop.stop === 'last' ? path.length - 1 : stop.stop].p;
      expect(viewCameras(CONFIG, LAYOUT).places[name].at, name).toEqual([stood[0], stood[2]]);
      const words = String(described.camera).match(/world\/layout\.json: the path point \[([^\]]+)\]/);
      if (words) expect(words[1].split(',').map((n) => Number(n.trim())), name).toEqual(stood);
    }
  });

  it('say why a place cannot be read: on a view beside a picture, of a view without a camera, with both ways at once, with numbers that are none, with nothing in it', () => {
    const odd = copy(CONFIG);
    for (const described of Object.values(odd.views)) delete described.place;
    const [beside] = Object.keys(viewCameras(odd, LAYOUT).cameras);
    const [a, b, c, d, e, f] = none;
    odd.views[beside].place = { p: [0, 0] };
    odd.views[a].place = { ofView: b };
    odd.views[b].place = { ofView: beside, p: [0, 0] };
    odd.views[c].place = { p: [0, 0, 0] };
    odd.views[d].place = { lookAt: [0, 0] };
    odd.views[e].place = {};
    odd.views[f].place = 'here';
    const { places, placesWithout } = viewCameras(odd, LAYOUT);
    expect(places).toEqual({});
    expect(placesWithout[beside]).toMatch(/drawn from a camera of the layout, beside its picture/);
    expect(placesWithout[a]).toMatch(/has no camera of the layout/);
    expect(placesWithout[b]).toMatch(/`ofView` together with `p`, `pathStop`, `lookAt` or `lookAtSolid`/);
    expect(placesWithout[c]).toMatch(/not two numbers, x and z/);
    expect(placesWithout[d]).toMatch(/not three numbers/);
    expect(placesWithout[e]).toMatch(/names neither/);
    expect(placesWithout[f]).toMatch(/no object/);
  });

  it('of the config are all readable; every view beside no picture names a state, each with a note, and no view beside a picture names a place', () => {
    const { places, placesWithout, states, handsLeftOut } = viewCameras(CONFIG, LAYOUT);
    expect(placesWithout).toEqual({});
    expect(none.length).toBeGreaterThan(0);
    for (const view of none) {
      expect(states[view], view).toBeDefined();
      expect(CONFIG.views[view].state.note, view).toEqual(expect.stringMatching(/\S/));
      if (CONFIG.views[view].place) expect(CONFIG.views[view].place.note, view).toEqual(expect.stringMatching(/\S/));
    }
    for (const view of Object.keys(places)) {
      expect(none).toContain(view);
      expect(handsLeftOut).not.toContain(view);
    }
    // A view whose words name the place of another view's camera reads that camera, by code.
    for (const [view, described] of Object.entries(CONFIG.views)) {
      const named = /^the place in plan, the heading, the state and the tick of (\S+),/.exec(described.camera);
      if (named) expect(described.place?.ofView, view).toBe(named[1]);
    }
  });
});

describe('the eyes of a camera that looks at a point', () => {
  it('stand at the camera\'s place, look straight at its point and are upright, for every camera of the judged views', () => {
    const { cameras } = viewCameras(CONFIG, LAYOUT);
    for (const [view, camera] of Object.entries(cameras)) {
      const eyes = eyesLookingAt(camera.p, camera.lookAt);
      expect(eyes.p, view).toEqual(camera.p);
      expect(Math.hypot(...eyes.q), view).toBeCloseTo(1, 12);
      const to = camera.lookAt.map((n, i) => n - camera.p[i]);
      const far = Math.hypot(...to);
      const ahead = turned([0, 0, -1], eyes.q);
      for (let i = 0; i < 3; i += 1) expect(ahead[i], `${view} ${i}`).toBeCloseTo(to[i] / far, 9);
      // Upright: the eyes' right has no rise, and their up points up.
      expect(turned([1, 0, 0], eyes.q)[1], view).toBeCloseTo(0, 9);
      expect(turned([0, 1, 0], eyes.q)[1], view).toBeGreaterThan(0);
    }
  });

  it('look every way round and straight down, and refuse a camera that looks at its own place', () => {
    for (const to of [[0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [1, 1, 1], [-2, -0.5, 3], [0, -1, 0], [0, 1, 0]]) {
      const eyes = eyesLookingAt([1, 2, 3], [1 + to[0], 2 + to[1], 3 + to[2]]);
      const far = Math.hypot(...to);
      const ahead = turned([0, 0, -1], eyes.q);
      for (let i = 0; i < 3; i += 1) expect(ahead[i], `${to} ${i}`).toBeCloseTo(to[i] / far, 9);
      expect(turned([1, 0, 0], eyes.q)[1], `${to}`).toBeCloseTo(0, 9);
    }
    expect(() => eyesLookingAt([1, 2, 3], [1, 2, 3])).toThrow(/looks? at the point it stands at/);
  });
});

describe('the boxes of the units, for the order in which a visitor\'s page asks for the models', () => {
  it('are the layout\'s own: one for every unit an area names, the area\'s `bounds`; and every unit of the config that has one area alone has its box', () => {
    const boxes = unitBoxes(LAYOUT);
    const named = LAYOUT.areas.filter((area) => typeof area.unit === 'string');
    expect(named.length).toBeGreaterThan(0);
    expect(Object.keys(boxes).sort()).toEqual([...new Set(named.map((area) => area.unit))].sort());
    for (const area of named) {
      if (named.filter((other) => other.unit === area.unit).length !== 1) continue;
      expect(boxes[area.unit], area.unit).toEqual({ min: area.bounds.min, max: area.bounds.max });
    }
    // A unit whose `area` in the config is one area of the layout is that area's unit there: the two files name each other.
    for (const [unit, row] of Object.entries(CONFIG.units)) {
      const area = LAYOUT.areas.find((a) => String(a.id) === String(row.area));
      if (area && area.unit === unit) expect(Object.hasOwn(boxes, unit), unit).toBe(true);
    }
    // The walker's first stop lies in the box of the first area's unit: that unit is 0 m off at the start.
    const first = LAYOUT.areas[0];
    expect(distanceToBox(first.path[0].p, boxes[first.unit])).toBe(0);
  });

  it('holds the box round every area of a unit of several, and nothing for an area without a unit or without a whole box; no layout gives none', () => {
    const layout = { areas: [
      { id: 'a', unit: 'one', bounds: { min: [0, 0, 0], max: [1, 2, 3] } },
      { id: 'b', unit: 'one', bounds: { min: [-4, 1, 2], max: [0.5, 5, 2.5] } },
      { id: 'c', bounds: { min: [0, 0, 0], max: [1, 1, 1] } },
      { id: 'd', unit: 'two', bounds: { min: [0, 0], max: [1, 1, 1] } },
      { id: 'e', unit: 'three' },
    ] };
    expect(unitBoxes(layout)).toEqual({ one: { min: [-4, 0, 0], max: [1, 5, 3] } });
    expect(unitBoxes(null)).toEqual({});
    expect(unitBoxes({})).toEqual({});
  });
});
