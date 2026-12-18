// The flooded room's folder: every thing of the layout drawn at its size and place, floors that hold the walker
// along the path, the far door as the state has it at every state of the table that names it, each pull of a ring
// reported once, and the same frame from the same tick. Each test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtWaterOf, type DrawList, type StandIn } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { Place, WorldState } from '../../walk/contract.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { floorAt, makeState, makeWorld, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { placeOf } from '../../walk/step.ts';
import { areaOf, boundsOf, groundOf, partRows, routeAreas, slotAt, standIn, statesOf, thingsOf, walkedInto, wayTo, type Mechanism } from '../logrun/blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, walkFaults, withOneMoved, withoutFloorAt, type Moved } from '../logrun/checks.ts';
import { drawing as page } from './draw.ts';
import { greyOf, handedIn } from './made.ts';
import { down as wholly, heldAt, mechanism, reachOf, ringsOf, sinkersOf, sunkBy, system, UNIT, wadedFrom, type FloodedSlot } from './system.ts';
import { KIND, TURN_RIGHT } from '../logrun/words.ts';
import { systems as hands } from '../../hands/systems.ts';
import { handShape, handsOf, holding, type HandName } from '../../hands/shapes.ts';
import { inRig } from '../../walk/geometry.ts';
import { setBackPresets } from '../../walk/state.ts';
import type { Vec3 } from '../../walk/contract.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const sinkers = sinkersOf(sources, world.table);
/** Where the layout has the things that sink once they are down: each by its own travel. */
const down: Record<string, Moved> = Object.fromEntries(sinkers.map((t) => [t.part, { size: t.solid.size!, p: t.solid.centre.map((v, i) => v + t.solid.travel![i]) }]));
/** Count catches from the table alone. No row says that a hand is still closed. */
function catchesAt(state: string): string[] {
  const way = wayTo(world.table, seed, state);
  const held = ringsOf(sources, world.table).filter((r) => way.some((row) => row.turn === TURN_RIGHT && row.verb === r.verb && row.thing === r.thing));
  return held.map((r) => r.part.part);
}
function travelOf(held: ReturnType<typeof ringsOf>): Record<string, Moved> {
  return Object.fromEntries(held.map((r) => [r.part.part, { size: r.part.solid.size!, p: r.part.solid.centre.map((v, i) => v + r.part.solid.travel![i]), asLaid: true }]));
}
/**
 * The room's drawing as the checks that every folder shares read it: each made shape swapped for the grey stand-in
 * of its thing, moved as the made shape is moved (./made.ts). `made.test.ts` holds the made shapes themselves.
 */
const drawing: typeof page = { ...page, draw: (part, tick, w) => sheetAsGrey(greyOf(sources, page.draw(part, tick, w))) };
// THE WATER (the lead's water rule on ruling W3, his word of Dec 11, 2026, 1:16 AM MT; the helper's note n4030). The
// room's water is handed in as a built sheet (src/core/draw.ts, `builtWaterOf`): for the same checks it is read here
// as the stand-in sheet it was made from, and the first test below holds the built sheet to the layout's own sheet,
// once and nowhere as a stand-in.
const sheetAsGrey = (list: DrawList): DrawList => list.map((t) => (t.is === 'water' ? ({ ...t, is: 'standin', standIn: true } as StandIn) : t));
/** The room's waters as world/layout.json has them, and the parts they are of. */
const waters = thingsOf(sources, UNIT).filter((t) => t.solid.kind === KIND.water);
const waterParts = waters.map((t) => t.part);
const sunkSlot: FloodedSlot = { ...mechanism.rest(world), sunk: true, share: 1 };

describe('the flooded room, drawn', () => {
  it('draws every thing of the layout at its size and place, and the far door and its head sunk by the layout\'s travel once they are down', () => {
    expect(sinkers.length).toBe(2);
    expect(drawnFaults(sources, UNIT, drawing.draw(undefined, 0, world))).toEqual([]);
    expect(drawnFaults(sources, UNIT, drawing.draw(sunkSlot, 0, world), down)).toEqual([]);
    // The water stands in the page's own drawing once: the built form of the layout's sheet, at the same place and in the same shape, and nowhere as a stand-in.
    expect(waters.length).toBe(1);
    expect(page.draw(undefined, 0, world).filter((t) => t.is === 'water')).toEqual(waters.map((t) => builtWaterOf(standIn(t))));
    expect(page.draw(undefined, 0, world).filter((t) => (t.is === 'standin' || t.is === 'model') && waterParts.includes(t.part))).toEqual([]);
  });
  it('fails on a broken copy: one thing moved, one left out, a sunk door read as standing', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(drawnFaults(sources, UNIT, withOneMoved(list, list[0].is === 'standin' ? list[0].part : ''))).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.slice(1))).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, drawing.draw(sunkSlot, 0, world))).not.toEqual([]);
  });
  it('draws the same frame from the same tick, and a copy that counts its calls does not', () => {
    expect(frameFaults((tick) => drawing.draw(sunkSlot, tick, world), [0, 7, 240])).toEqual([]);
    let calls = 0;
    const broken = (): DrawList => { calls += 1; return drawing.draw(calls % 3 === 0 ? sunkSlot : undefined, 0, world); };
    expect(frameFaults(broken, [0, 7, 240])).not.toEqual([]);
  });
  it('keeps a parts.json that is the list of what it draws, and a list with a row less is caught', () => {
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8'));
    const list = drawing.draw(undefined, 0, world);
    // A row of a thing that the page draws as its made file reads built (`made.test.ts` holds those rows); the
    // list of the layout is held with each such row read as the row it began as.
    const asked = partRows(sources, UNIT);
    const began = { ...file, parts: file.parts.map((row: { id: string }) => (handedIn.some((r) => r.part === row.id) || waterParts.includes(row.id) ? asked.parts.find((r) => r.id === row.id) ?? row : row)) };
    expect(partsFaults(sources, UNIT, began, list)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...began, parts: began.parts.slice(1) }, list)).not.toEqual([]);
    // The broken copy: the file as it lies reads as no list of stand-ins alone once a row reads built.
    expect(handedIn.length === 0 || partsFaults(sources, UNIT, file, list).length > 0).toBe(true);
  });
});

describe('the flooded room, walked', () => {
  it('holds the walker on its floors along the path of the layout, from the stair to the far door', () => {
    expect(walkFaults(sources, UNIT)).toEqual([]);
  });
  it('fails on a broken copy: the floor under a point of the path taken away', () => {
    const p = area.path[4].p;
    expect(walkFaults(sources, UNIT, floorWorld(sources, UNIT, withoutFloorAt(groundOf(sources, UNIT, []), p[0], p[2])))).not.toEqual([]);
  });
  it('gives the table a place, under its own id, for every state of the area that a going leads into', () => {
    const places = system.ground!(sources).places.map((p) => p.state);
    const into = walkedInto(world.table, sources, UNIT);
    expect(into.length).toBeGreaterThan(3);
    for (const s of into) expect(places, s.id).toContain(s.id);
    const fewer = places.filter((id) => id !== into[0].id);
    expect(into.every((s) => fewer.includes(s.id))).toBe(false);
  });
  it('stops the body at the far door until it is sunk, and never at the head the door carries', () => {
    const standing = system.moving!(mechanism.rest(world), 0, world).shapes;
    expect(standing.map((s) => s.id)).toEqual(sinkers.filter((t) => t.solid.kind !== KIND.statue).map((t) => t.name));
    expect(standing.every((s) => s.solid && !s.touch)).toBe(true);
    expect(system.moving!(sunkSlot, 0, world).shapes).toEqual([]);
  });
});

/** The far door at every state of the table that can name it: sunk from the last right pull on, for good. */
function doorFaults(mech: Mechanism<FloodedSlot>): string[] {
  const faults: string[] = [];
  const rows = world.table.areas.find((a) => a.area === area.id)!.acts;
  const rings = ringsOf(sources, world.table);
  const rights = rows.filter((r) => r.turn === TURN_RIGHT && rings.some((x) => x.verb === r.verb && x.thing === r.thing));
  const lastPull = rights[rights.length - 1];
  if (rights.length !== rings.length || rings.length === 0) faults.push(`the table has ${rights.length} right pulls for ${rings.length} rings`);
  const route = routeAreas(sources).map((a) => a.id);
  const after = world.table.areas.filter((a) => route.indexOf(a.area) >= route.indexOf(area.id)).flatMap((a) => a.states);
  let [up, sunk] = [0, 0];
  for (const state of after) {
    const want = wayTo(world.table, seed, state.id).some((r) => r.id === lastPull.id);
    const slot = slotAt(mech, world, seed, state.id);
    if (slot.sunk !== want) faults.push(`${state.id}: the far door is ${slot.sunk ? 'sunk' : 'up'}, and the table has it ${want ? 'sunk' : 'up'}`);
    for (const fault of drawnFaults(sources, UNIT, drawing.draw(slot, 0, world), want ? down : {})) faults.push(`${state.id}: ${fault}`);
    if ((system.moving!(slot, 0, world).shapes.length === 0) !== want) faults.push(`${state.id}: the far door ${want ? 'still stops the body' : 'does not stop the body'}`);
    if (want) sunk += 1; else up += 1;
  }
  if (up === 0 || sunk === 0) faults.push(`the far door is up at ${up} states and sunk at ${sunk}`);
  return faults;
}

describe('the room for the table starts at the foot of the stair, waist-deep', () => {
  const ground = system.ground!(sources);
  const waist = (sources.layout as unknown as { waist_deep_m: number }).waist_deep_m;
  const inPlace = (places: readonly Place[], p: readonly number[]): boolean =>
    places.some((place) => place.shape.kind === 'box' && Math.abs(p[0] - place.shape.centre[0]) <= place.shape.size[0] / 2 && Math.abs(p[2] - place.shape.centre[2]) <= place.shape.size[2] / 2);
  /** What is wrong with the places along the path of the layout: a point stands in a place of a state where, and only where, the floor under it lies waist-deep under the room's water. */
  const stairFaults = (places: readonly Place[]): string[] => area.path.flatMap((point): string[] => {
    const top = floorAt(ground, point.p[0], point.p[2]);
    const deep = top !== null && top <= area.water_level_y! - waist + 1e-6;
    return inPlace(places, point.p) === deep ? [] : [`the path point ${point.p.join(', ')} is ${deep ? 'waist-deep and in no place of a state' : 'not waist-deep and in a place of a state'}`];
  });
  it('gives the stair down to the water no place of a state, and every waist-deep stop of the path one', () => {
    expect(wadedFrom(sources)).toBeLessThan(boundsOf(area).max[2]);
    expect(area.path.some((point) => !inPlace(ground.places, point.p))).toBe(true);
    expect(area.path.filter((point) => inPlace(ground.places, point.p)).length).toBeGreaterThan(3);
    expect(stairFaults(ground.places)).toEqual([]);
  });
  it('fails on a broken copy: places that reach up the stair to the door of the room', () => {
    const b = boundsOf(area);
    const upTheStair = ground.places.map((place): Place => (place.shape.kind !== 'box' ? place : { ...place, shape: { ...place.shape, centre: [place.shape.centre[0], place.shape.centre[1], (b.min[2] + b.max[2]) / 2], size: [place.shape.size[0], place.shape.size[1], b.max[2] - b.min[2]] } }));
    expect(stairFaults(upTheStair)).not.toEqual([]);
  });
});

describe('the far door', () => {
  it('stands until the last catch holds and is sunk from then on, at every state of the table from the room to the end', () => {
    expect(statesOf(world.table, sources, UNIT).length).toBeGreaterThan(0);
    expect(doorFaults(mechanism)).toEqual([]);
  });
  it('fails on a broken copy: a mechanism that takes no row of the table, and one that sinks the door at the first pull', () => {
    expect(doorFaults({ ...mechanism, on: (slot) => slot })).not.toEqual([]);
    expect(doorFaults({ ...mechanism, on: (slot, row) => (row.thing === undefined ? slot : { ...slot, sunk: true }) })).not.toEqual([]);
  });
});

describe('the rings, drawn', () => {
  const route = routeAreas(sources).map((a) => a.id);
  const after = world.table.areas.filter((a) => route.indexOf(a.area) >= route.indexOf(area.id)).flatMap((a) => a.states);
  const rings = ringsOf(sources, world.table);
  const numbered = (n: number) => rings.find(r => r.thing === `ring ${n}`)!;
  const room = (s: WorldState) => slotOf<FloodedSlot>(s, UNIT);
  const begin = (w = world) => makeState(w, seed, UNIT);
  describe('one closing palm where the reaches of rings 2 and 3 overlap', () => {
    const shaped = makeWorld(sources, [system, ...hands]);
    const part = (n: number) => numbered(n).part.part;
    const centre = (n: number) => numbered(n).part.solid.centre as Vec3;
    const midway = (a: Vec3, b: Vec3) => a.map((x, i) => (x + b[i]) / 2) as Vec3;
    const mid = midway(centre(2), centre(3));
    // Vary only height: ranking by horizontal distance alone would leave all three tied.
    const toward = (n: number, p = mid): Vec3 => [p[0], p[1] + Math.sign(centre(n)[1] - p[1]) * 0.01, p[2]];
    const tied = part(2) < part(3) ? 2 : 3;
    const source = (k: number, n: number) => `flooded.catch${k}:pull:ring ${n}`;

    function caught(k: number, w = shaped) {
      const duck = move(begin(w), 0, 0, true, w);
      let s = move(move(duck, 1, 0, true, w, [1]), 0, 0, false, w);
      for (let n = 2; n <= k; n++) s = move(move(s, n, 0, false, w, [n]), 0, 0, false, w);
      expect(room(s).at).toBe(`flooded.catch${k}`);
      return s;
    }

    function close(s: WorldState, points: Partial<Record<HandName, Vec3>>, w = shaped) {
      const input = stillInputs(w);
      for (const hand of ['main', 'other'] as const) {
        const p = points[hand];
        input.grip[hand] = !!p;
        input.hands[hand].p = p ? inRig(p, s.walker) : [0, 3, 0];
      }
      const before = JSON.stringify([s, input]);
      const { state, events } = stepState(w, s, input);
      expect(JSON.stringify([s, input])).toBe(before);
      const cues = events.flatMap(e => e.kind === 'cue' && e.from.includes(':pull:') ? [[e.cue, e.from, e.p]] : []);
      const acts = events.flatMap(e => e.kind === 'table' && e.act?.includes(':pull:') && e.event.kind === 'mechanism' ? [e.act] : []);
      return { state, cues, acts };
    }

    for (const hand of ['main', 'other'] as const) {
      it(`chooses one nearest ring for ${hand}, even when it clears the catches`, () => {
        for (const k of [1, 2, 3]) {
          const s = caught(k);
          for (const [point, n] of [[toward(2), 2], [toward(3), 3], [mid, tied]] as const) {
            const { state, cues, acts } = close(s, { [hand]: point });
            const from = source(k, n);
            expect(acts).toEqual([from]);
            expect(cues).toEqual(['M13', 'M14', 'M15'].map(id => [id, from, state.walker.hands[hand].p]));
            expect(room(state).at).toBe(n === k + 1 ? `flooded.catch${n}` : 'flooded.foot');
            expect(room(state).pulls).toEqual({ [hand]: part(n) });
            expect(room(state).pullSources).toEqual({ [hand]: { from, tick: state.tick } });
            const held = close(state, { [hand]: toward(5 - n) });
            expect(held.acts).toEqual([]);
            expect(held.cues).toEqual([]);
            expect(room(held.state).pulls).toEqual(room(state).pulls);
            const open = close(held.state, {});
            expect(room(open.state).pulls).toBeUndefined();
            expect(room(open.state).returns).toEqual([{ hand, from, part: part(n), tick: open.state.tick }]);
          }
        }
      });
    }

    it('keeps main on a shared choice and dispatches distinct choices in reach order, not hand order', () => {
      const s = caught(1);
      const same = close(s, { main: toward(2), other: toward(2) });
      expect(same.acts).toEqual([source(1, 2)]);
      expect(room(same.state).pulls).toEqual({ main: part(2) });
      const both = close(s, { main: toward(3), other: toward(2) });
      expect(both.acts).toEqual([source(1, 2), source(2, 3)]);
      expect(room(both.state).pulls).toEqual({ other: part(2), main: part(3) });
      expect(room(both.state).at).toBe('flooded.catch3');
    });

    it('does not try the runner-up on refusal, on a shared loss or while held', () => {
      const attempts: string[] = [];
      const refused: typeof system = { ...system, step: (slot, tick) => system.step(slot, { ...tick,
        act: (input, where) => {
          if (input.verb !== 'pull' || input.thing === 'ring 1') return tick.act(input, where);
          attempts.push(input.thing!);
          return { ok: false, walker: tick.table(), events: [] };
        },
      }) };
      const w = makeWorld(sources, [refused, ...hands]);
      const points = { main: toward(3), other: toward(3) };
      const hit = close(caught(1, w), points, w);
      expect(hit.acts).toEqual([]);
      expect(hit.cues).toEqual([]);
      expect(room(hit.state).pulls).toBeUndefined();
      expect(room(close(hit.state, points, w).state).at).toBe('flooded.catch1');
      expect(attempts).toEqual(['ring 3']);
    });

    it('uses the moved centre and only actual contacts, including the point-only world', () => {
      const s = caught(2, world);
      expect(close(s, { main: mid }, world).acts).toEqual([]);
      const held = close(s, { main: centre(3) }, world).state;
      const pulled = reachOf(room(held), world).find(r => r.id === part(3))!.shape.centre;
      const overlap = midway(centre(2), pulled);
      for (const n of [2, 3]) {
        const next = close(held, { main: centre(3), other: toward(n, overlap) }, world);
        expect(next.acts).toEqual([source(3, n)]);
        expect(room(next.state).pulls).toEqual({ main: part(3), other: part(n) });
      }
      const first = close(caught(2), { main: centre(3) }).state;
      // At rest this palm favours 2, but ring 3 has come forward and is now closer.
      const second = close(first, { main: centre(3), other: toward(2) });
      expect(second.acts).toEqual([source(3, 3)]);
      expect(room(second.state).pulls).toEqual({ main: part(3), other: part(3) });
    });
  });
  describe('ring 1 at the instant the palm closes', () => {
    const shaped = makeWorld(sources, [system, ...hands]);
    const start = begin(shaped);
    const ring = numbered(1).part;
    const centre = ring.solid.centre as Vec3;
    const reach = reachOf(room(start), shaped).find(r => r.id === ring.part)!.shape;
    const palm = handShape(handsOf(start), shaped, 'main');
    if (palm.kind !== 'box') throw new Error('Expected a hand box');
    const edge = topOf(reach) + palm.size[1] / 2;
    const at = (y: number): Vec3 => [centre[0], y, centre[2]];
    const near = at(edge - 0.01), far = at(edge + 0.01), apart = at(edge + 0.6);
    const from = 'flooded.under:pull:ring 1';

    function step(s: WorldState, hand: HandName, point: Vec3, close: boolean, opposite?: Vec3, w = shaped) {
      const input = stillInputs(w);
      input.head.p[1] = sources.config.walk.eyeHeightM / 4;
      for (const h of ['main', 'other'] as const) {
        input.hands[h].p = inRig(h === hand ? point : opposite ?? apart, s.walker);
        input.grip[h] = close && (h === hand || opposite !== undefined);
      }
      const original = JSON.stringify([s, input]);
      const result = stepState(w, s, input);
      expect(JSON.stringify([s, input])).toBe(original);
      return result;
    }

    function outcome({ state, events }: ReturnType<typeof step>, owner?: HandName) {
      const slot = room(state);
      expect(state.walker.table.at).toBe(owner ? 'flooded.under1' : 'flooded.under');
      expect(slot.at).toBe(state.walker.table.at);
      expect(slot.pulls ?? {}).toEqual(owner ? { [owner]: ring.part } : {});
      expect(slot.pullSources ?? {}).toEqual(owner ? { [owner]: { from, tick: state.tick } } : {});
      const points = events.flatMap(e => e.kind === 'cue' && e.cue === 'M13' && e.from === from ? [e.p] : []);
      expect(points).toEqual(owner ? [state.walker.hands[owner].p] : []);
    }

    for (const hand of ['main', 'other'] as const) {
      it(`uses the closing ${hand} box, not its last position or the path between`, () => {
        for (const [before, now, hit] of [
          [far, near, true], [near, far, false], [far, centre, true], [centre, far, false],
          [centre, centre, true], [far, far, false],
        ] as const) {
          const open = step(start, hand, before, false).state;
          expect(open.walker.grip[hand]).toBe(false);
          const result = step(open, hand, now, true);
          expect(result.state.walker.grip[hand]).toBe(true);
          outcome(result, hit ? hand : undefined);
          const tool = hand === 'main' ? 'machete' : 'lantern';
          expect(holding(handsOf(result.state))[hand]).toBe(tool);
          expect(result.state.walker.table.tools[tool]).toBe('hand');
        }
      });

      it(`awards only ${hand} when both close and only that palm moved in`, () => {
        const open = step(start, hand, far, false, near).state;
        outcome(step(open, hand, near, true, far), hand);
      });

      it(`requires a fresh ${hand} closure after a miss`, () => {
        const open = step(start, hand, near, false).state;
        const miss = step(open, hand, far, true);
        outcome(miss);
        const held = step(miss.state, hand, centre, true);
        outcome(held);
        const released = step(held.state, hand, centre, false);
        outcome(released);
        outcome(step(released.state, hand, near, true), hand);
      });
    }

    it('still takes main first when both palms arrive on the same closure', () => {
      const open = step(start, 'main', far, false, far).state;
      outcome(step(open, 'main', near, true, centre), 'main');
    });

    it('does not assign a refused pull or retry while closed', () => {
      let attempts = 0;
      const refused: typeof system = { ...system, step: (slot, tick) => system.step(slot, { ...tick,
        act: () => {
          attempts++;
          return { ok: false, walker: tick.table(), act: from, events: [] };
        },
      }) };
      const w = makeWorld(sources, [refused, ...hands]);
      const open = step(begin(w), 'other', far, false, undefined, w).state;
      const closed = step(open, 'other', near, true, undefined, w);
      outcome(closed);
      outcome(step(closed.state, 'other', centre, true, undefined, w));
      expect(attempts).toBe(1);
    });

    it('uses the current point without the hands system, not the extra half-box', () => {
      const open = step(begin(), 'main', far, false, undefined, world).state;
      outcome(step(open, 'main', near, true, undefined, world));
      outcome(step(open, 'main', centre, true, undefined, world), 'main');
      const inside = step(begin(), 'main', centre, false, undefined, world).state;
      outcome(step(inside, 'main', far, true, undefined, world));
    });
  });
  // Positive numbers close on that ring, negative numbers approach open; zero stays open away.
  // A fifth position closes well clear. The hand with a shape is seen one tick before the grip.
  function move(s: WorldState, main: number, other: number, duck = false, w = world, acts: number[] = []) {
    const input = stillInputs(w);
    if (duck) input.head.p[1] = sources.config.walk.eyeHeightM / 4;
    for (const hand of ['main', 'other'] as const) {
      const n = hand === 'main' ? main : other;
      input.grip[hand] = n > 0;
      input.hands[hand].p = n === 0 || n === 5 ? [0, 3, 0] : inRig(numbered(Math.abs(n)).part.solid.centre as Vec3, s.walker);
    }
    const result = stepState(w, s, input);
    const rows = w.table.areas.find(a => a.area === area.id)!.acts;
    const ids = new Set(result.events.flatMap(e => e.kind === 'table' && e.act && rows.some(r => r.id === e.act && r.verb === 'pull') ? [e.act] : []));
    expect([...ids].map(id => rows.find(r => r.id === id)!.thing)).toEqual(acts.map(n => numbered(n).thing));
    return result.state;
  }

  function rightPulls() {
    let s = move(begin(), 0, 0, true);
    return [1, 2, 3, 4].map(n => {
      const held = move(s, n, 0, n === 1, world, [n]);
      s = move(held, 0, 0);
      expect(heldAt(world, room(held).at)).toHaveLength(n);
      expect(heldAt(world, room(s).at)).toHaveLength(n);
      return { ring: numbered(n), held, released: s };
    });
  }
  function positions() {
    return [
      ...after.map(state => ({ slot: slotAt(mechanism, world, seed, state.id), pulled: {} })),
      ...rightPulls().flatMap(({ ring, held, released }) => [
        { slot: room(held), pulled: travelOf([ring]) }, { slot: room(released), pulled: {} },
      ]),
    ];
  }
  /** Every state from the room to the end, then actual grips and releases; counts are catches only. */
  function ringFaults(draw: (slot: FloodedSlot) => DrawList): { faults: string[]; counts: number[] } {
    const faults: string[] = [];
    const counts: number[] = [];
    for (const { slot, pulled } of positions()) {
      counts.push(catchesAt(slot.at).length);
      const others = [...sinkers.map((t) => t.part)];
      for (const fault of drawnFaults(sources, UNIT, draw(slot).filter((t) => !(t.is === 'standin' && others.includes(t.part))), pulled, others)) faults.push(`${slot.at}: ${fault}`);
    }
    return { faults, counts };
  }
  it('travel only while held and rest at every preset from the room to the end, independently of catches', () => {
    expect(rings.length).toBe(4);
    for (const r of rings) expect(Math.hypot(...r.part.solid.travel!), r.thing).toBeGreaterThan(0);
    const { faults, counts } = ringFaults((slot) => drawing.draw(slot, 0, world));
    expect(faults).toEqual([]);
    expect([...new Set(counts)].sort()).toEqual(rings.map((_, i) => i).concat(rings.length));
    for (const state of after) expect([...heldAt(world, state.id)].sort(), state.id).toEqual(catchesAt(state.id).sort());
  });
  it('fail on a broken copy: rings that are never drawn pulled, as the blockout had them, and rings all drawn pulled from the first', () => {
    const broken = (out: boolean) => ringFaults(slot => drawing.draw(slot, 0, world).map(t => {
      const ring = t.is === 'standin' ? rings.find(r => r.part.part === t.part) : undefined;
      return ring ? standIn(ring.part, out ? ring.part.solid.travel! : [0, 0, 0]) : t;
    }));
    expect(broken(false).faults).not.toEqual([]);
    expect(broken(true).faults).not.toEqual([]);
  });
  /** What is wrong with where a hand reaches the rings: a ring's shape does not stand round the place it is drawn at, at a state of the table from the room to the end. */
  function reachedFaults(reaches: (slot: FloodedSlot) => ReturnType<typeof reachOf>): string[] {
    const faults: string[] = [];
    for (const { slot } of positions()) {
      const state = { id: slot.at };
      const drawn = drawing.draw(slot, 0, world);
      for (const r of rings) {
        const thing = drawn.flatMap((t) => (t.is === 'standin' && t.part === r.part.part ? [t] : []))[0];
        const shape = reaches(slot).find((x) => x.id === r.part.part)?.shape;
        if (!thing || !shape) { faults.push(`${state.id}: "${r.thing}" is not drawn, or a hand reaches no shape of it`); continue; }
        const off = Math.hypot(...shape.centre.map((v, i) => v - thing.pose.p[i]));
        if (off > 1e-9) faults.push(`${state.id}: a hand reaches "${r.thing}" ${off} m from where it is drawn`);
      }
    }
    return faults;
  }
  it('are reached by a hand where they are drawn, pulled or at rest, at every state of the table from the room to the end', () => {
    expect(reachedFaults((slot) => reachOf(slot, world))).toEqual([]);
    // Even the last preset is at rest. Only the closing hand moves a ring.
    const [rest, last] = [reachOf(mechanism.rest(world), world), reachOf({ at: world.table.last }, world)];
    expect(last).toStrictEqual(rest);
    for (const { ring: r, held, released } of rightPulls()) {
      const i = rings.indexOf(r);
      const [a, b] = [rest[i].shape, reachOf(room(held), world)[i].shape];
      expect(a.centre).toStrictEqual(r.part.solid.centre);
      expect(reachOf(room(released), world)).toStrictEqual(rest);
      expect(b.centre.map((v, k) => v - a.centre[k]), r.thing).toEqual(r.part.solid.travel!.map((v) => expect.closeTo(v, 9)));
    }
  });
  it('fail on a broken copy: shapes left at the layout\'s place when the ring is drawn pulled, as the blockout had them', () => {
    const left = reachedFaults(() => reachOf(mechanism.rest(world), world));
    expect(left.length).toBeGreaterThan(0);
    expect(left.every((f) => f.includes('from where it is drawn'))).toBe(true);
  });

  function check(slot: FloodedSlot, out: number[], count: number) {
    const drawn = page.draw(slot, 0, world);
    const reach = reachOf(slot, world);
    const moved = travelOf(out.map(numbered));
    expect(heldAt(world, slot.at)).toHaveLength(count);
    expect([...heldAt(world, slot.at)].sort()).toEqual(catchesAt(slot.at).sort());
    for (const { part } of rings) {
      const want = moved[part.part]?.p ?? part.solid.centre;
      const offsets = drawn.flatMap(t => t.is === 'model' && t.part === part.part ? [t.pose.p] : []);
      expect(offsets).toStrictEqual([want.map((v, i) => v - part.solid.centre[i])]);
      expect(offsets[0].map((v, i) => v + part.solid.centre[i])).toStrictEqual(want);
      expect(reach.filter(r => r.id === part.part).map(r => r.shape.centre)).toStrictEqual([want]);
    }
  }
  for (const shapes of [false, true]) {
    it(`follows the matching hand, not the first grip edge, with hand shapes: ${shapes}`, () => {
      const w = shapes ? makeWorld(sources, [system, ...hands]) : world;
      for (const main of [false, true]) {
        const near = move(begin(w), main ? -1 : 0, main ? 0 : -1, true, w);
        expect(room(near).at).toBe('flooded.under');
        const pull = move(near, main ? 1 : 5, main ? 5 : 1, true, w, [1]);
        check(room(pull), [1], 1);
        const stay = move(pull, main ? 5 : 0, main ? 0 : 5, true, w);
        check(room(stay), [1], 1);
        check(room(move(stay, 0, 0, true, w)), [], 1);
        check(room(pull), [1], 1);
      }
      const near = move(begin(w), -1, -1, true, w);
      const both = move(near, 1, 1, true, w, [1]);
      check(room(both), [1], 1);
      check(room(move(both, 0, 1, true, w)), [], 1);
      check(room(move(both, 1, 0, true, w)), [1], 1);
    });
  }
  it('holds a wrong self-loop once, releases before another grip that tick and accepts a fresh regrip', () => {
    const wrong = move(begin(), 2, 0, false, world, [2]);
    expect(room(wrong).at).toBe('flooded.foot');
    check(room(wrong), [2], 0);
    check(room(move(wrong, 2, 0)), [2], 0);
    const input = stillInputs(world);
    const solid = numbered(2).part.solid;
    // Inside the home reach but outside the pulled one: 0.2 m from home, 0.4 m from pulled.
    input.hands.other.p = inRig(solid.centre.map((x, i) => x - solid.travel![i]) as Vec3, wrong.walker);
    input.grip.other = true;
    const switched = stepState(world, wrong, input);
    expect(switched.events.some(e => e.kind === 'table' && e.act === 'flooded.foot:pull:ring 2')).toBe(true);
    check(room(switched.state), [2], 0);
    const home = move(switched.state, 0, 0);
    check(room(home), [], 0);
    check(room(move(home, 0, 2, false, world, [2])), [2], 0);
  });
  it('keeps distinct hand travel through a wrong reset, then returns either ring independently', () => {
    const first = move(move(begin(), 0, 0, true), 1, 0, true, world, [1]);
    const up = move(first, 1, 0);
    check(room(up), [1], 1);
    const wrong = move(up, 1, 3, false, world, [3]);
    check(room(wrong), [1, 3], 0);
    check(room(move(wrong, 0, 3)), [3], 0);
    check(room(move(wrong, 1, 0)), [1], 0);
    check(room(move(wrong, 0, 0)), [], 0);
    const simultaneous = move(begin(), 3, 2, false, world, [2, 3]);
    check(room(simultaneous), [2, 3], 0);
    check(room(move(simultaneous, 3, 0)), [3], 0);
  });
  it('leaves a miss and a matched but refused row at home, even if the hand stays closed', () => {
    const missed = move(begin(), 5, 0);
    check(room(missed), [], 0);
    check(room(move(missed, 2, 0)), [], 0);
    let attempts = 0;
    const refused: typeof system = { ...system, step: (slot, tick) => system.step(slot, { ...tick,
      act: () => {
        attempts++;
        return { ok: false, walker: tick.table(), act: 'flooded.foot:pull:ring 2', events: [] };
      },
    }) };
    const w = makeWorld(sources, [refused]);
    const closed = move(begin(w), 2, 0, false, w);
    check(room(closed), [], 0);
    check(room(move(closed, 2, 0, false, w)), [], 0);
    expect(attempts).toBe(1);
  });
  it('keeps the fourth ring out while the door sinks and the door down after release', () => {
    let s = rightPulls()[3].held;
    expect(room(s).sunk).toBe(true);
    expect(wholly(room(s))).toBe(false);
    const seconds = (sources.config.units as unknown as Record<string, { build: { doorSinkSeconds: number } }>)[UNIT].build.doorSinkSeconds;
    for (let i = 0; i < Math.round(seconds * sources.config.clock.tickHz); i++) {
      check(room(s), [4], 4);
      s = move(s, 4, 0);
    }
    expect(wholly(room(s))).toBe(true);
    check(room(s), [4], 4);
    const released = move(s, 0, 0);
    expect(wholly(room(released))).toBe(true);
    check(room(released), [], 4);
  });
  it('drops physical travel on exit and putBack even with the hand closed; a preset inherits none', () => {
    const s = move(begin(), 2, 0, false, world, [2]);
    const away = makeState(world, seed, 'roots');
    const old = { ...away, walker: { ...away.walker, grip: s.walker.grip }, slots: { ...away.slots, [UNIT]: room(s) } };
    check(room(move(old, 5, 0)), [], 0);
    const row = setBackPresets(world)[0].row;
    const reset = system.putBack!(room(s), { world, seed, before: s, tick: s.tick + 1, walker: away.walker, row,
      stream: () => { throw new Error('reset used a stream'); } });
    check(reset, [], catchesAt(row.to).length);
    check(room(begin()), [], 0);
    check(room(s), [2], 0);
  });
});

describe('the far door on its way down', () => {
  const rows = world.table.areas.find((a) => a.area === area.id)!.acts;
  const rings = ringsOf(sources, world.table);
  const rights = rows.filter((r) => r.turn === TURN_RIGHT && rings.some((x) => x.verb === r.verb && x.thing === r.thing));
  const lastPull = rights[rights.length - 1];
  const seconds = (sources.config.units as unknown as Record<string, { build: { doorSinkSeconds: number } }>)[UNIT].build.doorSinkSeconds;
  const hz = sources.config.clock.tickHz;
  const door = sinkers.find((t) => t.solid.kind !== KIND.statue)!;
  /** The slot of a walker who stood in the state the last right pull is made from, after that pull. */
  const pulled = (): FloodedSlot => ({ ...mechanism.on(slotAt(mechanism, world, seed, lastPull.from), lastPull, world), at: lastPull.to });
  /** The ticks a resting walker waits until the door is wholly down, from a slot; and what was wrong on the way. */
  function wayDown(from: FloodedSlot): { ticks: number; faults: string[] } {
    const base = makeState(world, seed, UNIT);
    const stop = area.path[area.path.length - 2].p;
    let s = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...stop] }, feet: [...stop], table: { ...base.walker.table, at: lastPull.to } }, slots: { ...base.slots, [UNIT]: from } } as unknown as WorldState;
    const faults: string[] = [];
    let ticks = 0;
    let last = sunkBy(slotOf<FloodedSlot>(s, UNIT), door)[1];
    while (!wholly(slotOf<FloodedSlot>(s, UNIT)) && ticks < 100 * hz) {
      if (system.moving!(slotOf<FloodedSlot>(s, UNIT), s.tick, world).shapes.length === 0) faults.push(`tick ${ticks}: the door does not stop the body, and is not down`);
      s = stepState(world, s, stillInputs(world)).state;
      ticks += 1;
      const by = sunkBy(slotOf<FloodedSlot>(s, UNIT), door)[1];
      if (!(by < last)) faults.push(`tick ${ticks}: the door did not go on down (${last} to ${by})`);
      if (Math.abs(by - last) > Math.abs(door.solid.travel![1]) / (seconds * hz) + 1e-9) faults.push(`tick ${ticks}: the door went ${Math.abs(by - last)} m in a tick`);
      last = by;
    }
    if (Math.abs(last - door.solid.travel![1]) > 1e-9) faults.push(`the door ends ${last} m from its place, and the layout's travel is ${door.solid.travel![1]}`);
    if (system.moving!(slotOf<FloodedSlot>(s, UNIT), s.tick, world).shapes.length !== 0) faults.push('the door still stops the body when it is down');
    return { ticks, faults };
  }
  it('starts down at the last right pull and takes the seconds of the config for the whole of the layout\'s travel, stopping the body until it is wholly down', () => {
    expect(seconds).toBeGreaterThan(0);
    expect(pulled()).toMatchObject({ sunk: true, share: 0 });
    const walked = wayDown(pulled());
    expect(walked.faults).toEqual([]);
    expect(walked.ticks).toBe(Math.round(seconds * hz));
    // A slot made at a state after the pull (a preset, a set-back) has the door down.
    expect(wholly(slotAt(mechanism, world, seed, lastPull.to))).toBe(true);
  });
  it('fails on a broken copy: a door that is down at once, as the blockout had it, and one that never goes down', () => {
    expect(wayDown({ ...pulled(), share: 1 }).ticks).not.toBe(Math.round(seconds * hz));
    const never: typeof system = { ...system, step: (slot, tick) => ({ ...system.step(slot, tick), share: 0 }) };
    const stuck = makeWorld(sources, [never]);
    let s = { ...makeState(stuck, seed, UNIT) } as WorldState;
    s = { ...s, walker: { ...s.walker, table: { ...s.walker.table, at: lastPull.to } }, slots: { ...s.slots, [UNIT]: pulled() } } as unknown as WorldState;
    for (let i = 0; i < 2 * Math.round(seconds * hz); i += 1) s = stepState(stuck, s, stillInputs(stuck)).state;
    expect(wholly(slotOf<FloodedSlot>(s, UNIT))).toBe(false);
  });
});

describe('the pull of a ring', () => {
  it('is reported once at every state of the table that names one, in its turn or out of it, by a hand that closes on the ring', () => {
    expect(ringsOf(sources, world.table).length).toBe(4);
    expect(reportFaults(sources, system, UNIT, reachOf, () => false)).toEqual([]);
  });
  it('fails on a broken copy: a system that reports nothing, and one whose rings are counted in the layout\'s order', () => {
    expect(reportFaults(sources, { ...system, step: (slot) => slot }, UNIT, reachOf, () => false)).not.toEqual([]);
    const rings = ringsOf(sources, world.table);
    const swapped = (slot: FloodedSlot, w: typeof world) => reachOf(slot, w).map((r, i, all) => ({ ...r, shape: all[(i + 1) % all.length].shape }));
    expect(rings.length).toBeGreaterThan(1);
    expect(reportFaults(sources, { ...system, step: (slot, tick) => { void swapped; return system.step(slot, tick); } }, UNIT, swapped, () => false)).not.toEqual([]);
  });
});

describe('the head under the water, in the whole room', () => {
  const ground = system.ground!(sources);
  const into = walkedInto(world.table, sources, UNIT);
  const sharing = into.filter((s) => placeOf(world.table, s.id) !== s.id).map((s) => s.id);
  const shapesOf = (places: readonly Place[], state: string): string => JSON.stringify(places.filter((p) => p.state === state).map((p) => p.shape));
  /** What is wrong with the places of the states that the table gives the place of another state: each has that state's shapes, all of them and no other. */
  const sharedFaults = (places: readonly Place[]): string[] => sharing.flatMap((id) => {
    const of = placeOf(world.table, id);
    return places.some((p) => p.state === id) && shapesOf(places, id) === shapesOf(places, of) ? [] : [`${id} has not the place of ${of}`];
  });
  it('gives the state with the head under the water the place the table gives it: that of the state at the foot of the stair, the whole room', () => {
    expect(sharing.length).toBeGreaterThan(0);
    expect(sharedFaults(ground.places)).toEqual([]);
  });
  it('fails on a broken copy: the place under the water narrowed to a body\'s width', () => {
    const body = sources.config.walk.bodyWidthM;
    const narrowed = ground.places.map((place): Place => (sharing.includes(place.state) && place.shape.kind === 'box' ? { ...place, shape: { ...place.shape, size: [body, place.shape.size[1], body] } } : place));
    expect(sharedFaults(narrowed)).not.toEqual([]);
    expect(sharedFaults(ground.places.filter((place) => !sharing.includes(place.state)))).not.toEqual([]);
  });

  /** True where a point of the plan lies inside an outline (its corners in the plan, about the sheet's own place). */
  const within = (outline: readonly (readonly [number, number])[], x: number, z: number): boolean => {
    let odd = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i, i += 1) {
      const [ax, az] = outline[i];
      const [bx, bz] = outline[j];
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd;
    }
    return odd;
  };
  /**
   * What is wrong with the water as it is drawn: wherever the walk is handed water in the room, so wherever a
   * walker's eyes can be under its surface, a sheet of the drawing lies over that point at the surface's height.
   * The points: across each water of the ground, a little inside its edge.
   */
  const sheetFaults = (list: DrawList): string[] => {
    const faults: string[] = [];
    const sheets = list.flatMap((t) => (t.is === 'standin' && t.shape.kind === 'water' ? [{ outline: t.shape.outline, p: t.pose.p }] : []));
    const across = [0.001, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 0.999];
    for (const water of ground.waters) {
      if (water.shape.kind !== 'box') { faults.push(`${water.id}: its shape is no box`); continue; }
      const { centre, size } = water.shape;
      const top = topOf(water.shape);
      for (const fx of across) for (const fz of across) {
        const [x, z] = [centre[0] + (fx - 0.5) * size[0], centre[2] + (fz - 0.5) * size[2]];
        if (!inside(water.shape, x, z)) continue;
        if (!sheets.some((sheet) => Math.abs(sheet.p[1] - top) < 1e-9 && within(sheet.outline, x - sheet.p[0], z - sheet.p[2]))) faults.push(`${water.id}: no sheet of water is drawn at ${top} over (${x.toFixed(2)}, ${z.toFixed(2)})`);
      }
    }
    return faults;
  };
  const slots = (): FloodedSlot[] => [mechanism.rest(world), sunkSlot, ...statesOf(world.table, sources, UNIT).map((state) => slotAt(mechanism, world, seed, state.id))];
  it('draws the water over the eyes wherever they can be under its surface, in the whole room and up the stair, at every state of the room', () => {
    expect(ground.waters.length).toBeGreaterThan(0);
    // The water reaches past the place of the states: up the stair, where no state of the room stands.
    expect(ground.waters.some((water) => water.shape.kind === 'box' && water.shape.centre[2] + water.shape.size[2] / 2 > wadedFrom(sources))).toBe(true);
    for (const slot of slots()) expect(sheetFaults(drawing.draw(slot, 0, world)), slot.at).toEqual([]);
  });
  it('fails on a broken copy: no sheet drawn, a sheet half as wide, a sheet below the surface', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(sheetFaults(list.filter((t) => !(t.is === 'standin' && t.shape.kind === 'water')))).not.toEqual([]);
    expect(sheetFaults(list.map((t) => (t.is === 'standin' && t.shape.kind === 'water' ? { ...t, shape: { ...t.shape, outline: t.shape.outline.map(([x, z]) => [x / 2, z] as const) } } : t)))).not.toEqual([]);
    expect(sheetFaults(list.map((t) => (t.is === 'standin' && t.shape.kind === 'water' ? { ...t, pose: { ...t.pose, p: [t.pose.p[0], t.pose.p[1] - 0.5, t.pose.p[2]] } } : t)))).not.toEqual([]);
  });
});
