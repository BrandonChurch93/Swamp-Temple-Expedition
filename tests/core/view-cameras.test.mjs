// The cameras of the judged views (src/build/view-cameras.ts) and the eyes made from one (src/core/view-camera.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { findViewCamera } from '../../tools/lib/world-core.mjs';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { eyesLookingAt } from '../../src/core/view-camera.ts';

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
        expect(cameras[view], view).toEqual({ key: CONFIG.views[view].beside, area: found.area, p: found.camera.p, lookAt: found.camera.look_at, vfovDeg: found.camera.vfov_deg });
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
  // WAITING on the hands' head on main (the lead's note n2160, Dec 4, 2026, 12:30 AM MT, point 1a): the hands'
  // drawing on main has no `waiting` yet (it is on agent/hands 6cef4f8, commit 71f2f7f), so that the still of
  // landing.test leaves out what waits on the hands' post too. The engine's side is held on the small world
  // (tests/core/page.test.mjs, "a still that sits beside a picture is drawn without ..."). When that head is on
  // main this line becomes a test of the page.
  it.todo('landing.test keeps what waits on the hands\' post (the machete, the lantern on its hook, hands.postHook) and names it in handsLeftOut.waiting: waiting on the hands\' head on main');
  const names = Object.keys(CONFIG.views);
  const besideOf = (view) => CONFIG.views[view].beside;

  it('are the views whose `beside` names a key of the config, and no other: their stills draw no hands, no tools and no messages; a view beside none and the film keep them', () => {
    const { handsLeftOut } = viewCameras(CONFIG, LAYOUT);
    const beside = names.filter((view) => typeof besideOf(view) === 'string' && CONFIG.keys[besideOf(view)] !== undefined);
    expect(handsLeftOut).toEqual(beside);
    // The manager's words of Dec 3, 2026, 11:00 PM MT: the `<unit>.test` views whose beside names a picture, and
    // the look sample's view beside the look pick; the stills beside none and the film are not among them.
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    expect(handsLeftOut).toContain(`${sample}.look`);
    expect(handsLeftOut.filter((view) => view !== `${sample}.look`).every((view) => view.endsWith('.test'))).toBe(true);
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
