// The flooded room's folder: every thing of the layout drawn at its size and place, floors that hold the walker
// along the path, the far door as the state has it at every state of the table that names it, each pull of a ring
// reported once, and the same frame from the same tick. Each test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { turnOf } from '../../capture/hand-rest.ts';
import { builtWaterOf, type DrawList, type StandIn } from '../../core/draw.ts';
import { handsOf } from '../../hands/shapes.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { Place, TickInputs, Vec3, WorldState } from '../../walk/contract.ts';
import { inRig, inside, topOf } from '../../walk/geometry.ts';
import { floorAt, makeState, makeWorld, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { placeOf } from '../../walk/step.ts';
import { areaOf, boundsOf, groundOf, partRows, routeAreas, slotAt, standIn, statesOf, thingsOf, walkedInto, wayTo, type Mechanism } from '../logrun/blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, walkFaults, withOneMoved, withoutFloorAt, type Moved } from '../logrun/checks.ts';
import { drawing as page } from './draw.ts';
import { greyOf, handedIn } from './made.ts';
import { down as wholly, heldAt, mechanism, reachOf, ringsOf, sinkersOf, sunkBy, system, UNIT, wadedFrom, type FloodedSlot } from './system.ts';
import { KIND, TURN_RIGHT } from '../logrun/words.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const sinkers = sinkersOf(sources, world.table);
/** Where the layout has the things that sink once they are down: each by its own travel. */
const down: Record<string, Moved> = Object.fromEntries(sinkers.map((t) => [t.part, { size: t.solid.size!, p: t.solid.centre.map((v, i) => v + t.solid.travel![i]) }]));
/** The rings whose pull in its turn lies on the table's way to a state, read here from the table's rows; and where the layout has them pulled. */
function pulledAt(state: string): Record<string, Moved> {
  const way = wayTo(world.table, seed, state);
  const held = ringsOf(sources, world.table).filter((r) => way.some((row) => row.turn === TURN_RIGHT && row.verb === r.verb && row.thing === r.thing));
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
    for (const fault of drawnFaults(sources, UNIT, drawing.draw(slot, 0, world), { ...(want ? down : {}), ...pulledAt(state.id) })) faults.push(`${state.id}: ${fault}`);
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
  /** What is wrong with the rings of a drawing at every state of the table from the room to the end; and how many are pulled at each. */
  function ringFaults(draw: (slot: FloodedSlot) => DrawList): { faults: string[]; counts: number[] } {
    const faults: string[] = [];
    const counts: number[] = [];
    for (const state of after) {
      const pulled = pulledAt(state.id);
      counts.push(Object.keys(pulled).length);
      const others = [...sinkers.map((t) => t.part)];
      for (const fault of drawnFaults(sources, UNIT, draw(slotAt(mechanism, world, seed, state.id)).filter((t) => !(t.is === 'standin' && others.includes(t.part))), pulled, others)) faults.push(`${state.id}: ${fault}`);
    }
    return { faults, counts };
  }
  it('are drawn pulled by the layout\'s travel where their catch holds and at rest where it does not, at every state of the table from the room to the end', () => {
    expect(rings.length).toBe(4);
    for (const r of rings) expect(Math.hypot(...r.part.solid.travel!), r.thing).toBeGreaterThan(0);
    const { faults, counts } = ringFaults((slot) => drawing.draw(slot, 0, world));
    expect(faults).toEqual([]);
    expect([...new Set(counts)].sort()).toEqual(rings.map((_, i) => i).concat(rings.length));
    for (const state of after) expect(heldAt(world, state.id).sort(), state.id).toEqual(Object.keys(pulledAt(state.id)).sort());
  });
  it('fail on a broken copy: rings that are never drawn pulled, as the blockout had them, and rings all drawn pulled from the first', () => {
    expect(ringFaults((slot) => drawing.draw({ ...slot, at: world.table.first }, 0, world)).faults).not.toEqual([]);
    expect(ringFaults((slot) => drawing.draw({ ...slot, at: world.table.last }, 0, world)).faults).not.toEqual([]);
  });
  /** What is wrong with where a hand reaches the rings: a ring's shape does not stand round the place it is drawn at, at a state of the table from the room to the end. */
  function reachedFaults(reaches: (slot: FloodedSlot) => ReturnType<typeof reachOf>): string[] {
    const faults: string[] = [];
    for (const state of after) {
      const slot = slotAt(mechanism, world, seed, state.id);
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
    // At rest the shape is the layout's place; with every catch holding it has gone by the layout's travel.
    const [rest, last] = [reachOf(mechanism.rest(world), world), reachOf({ at: world.table.last }, world)];
    for (const [i, r] of rings.entries()) {
      const [a, b] = [rest[i].shape, last[i].shape];
      expect(b.centre.map((v, k) => v - a.centre[k]), r.thing).toEqual(r.part.solid.travel!.map((v) => expect.closeTo(v, 9)));
    }
  });
  it('fail on a broken copy: shapes left at the layout\'s place when the ring is drawn pulled, as the blockout had them', () => {
    const left = reachedFaults(() => reachOf(mechanism.rest(world), world));
    expect(left.length).toBeGreaterThan(0);
    expect(left.every((f) => f.includes('from where it is drawn'))).toBe(true);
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

describe('one closing hand, one pull', () => {
  const site = makeWorld(sources, gatherSystems());
  const [first, second] = ringsOf(sources, site.table).map((r) => r.part.solid.centre as Vec3);
  const still = stillInputs(site);

  function aim(s: WorldState, at: Vec3, closed = false): TickInputs {
    const other = { p: inRig(at, s.walker), q: turnOf(0, -45) };
    return { ...still, hands: { main: still.hands.main, other }, grip: { main: true, other: closed } };
  }

  /** From the stair by inputs alone. The stances are those of the controller check, not the performer's. */
  let ready: WorldState;
  beforeAll(() => {
    let s = makeState(site, seed, UNIT);
    const step = (input: TickInputs) => { s = stepState(site, s, input).state; };
    const belt = handsOf(s).rides.lantern;
    step(aim(s, belt, true));
    step(aim(s, belt));
    expect(s.walker.table.tools.lantern).toBe('rides');
    step({ ...still, grip: s.walker.grip, turnDeg: -s.walker.rig.yawDeg });
    const wade = (axis: 0 | 2, to: number) => {
      const span = (to - s.walker.feet[axis]) / (sources.config.walk.wadeSpeedMps * site.tickSeconds);
      const ticks = Math.ceil(Math.abs(span));
      const move = { right: axis === 0 ? span / ticks : 0, forward: axis === 2 ? -span / ticks : 0, run: false };
      for (let i = 0; i < ticks; i++) step({ ...still, grip: s.walker.grip, move });
    };
    wade(0, 0.385);
    wade(2, -32.736);
    const head = { p: [0, 0.60, 0] as Vec3, q: turnOf(-32, 0) };
    const at: Vec3 = [first[0], first[1], first[2] + 0.11];
    for (const closed of [false, true, false]) step({ ...aim(s, at, closed), head });
    expect(s.walker.table.at).toBe('flooded.under1');
    step({ ...still, grip: s.walker.grip });
    wade(0, 1.341694);
    wade(2, -37.612850);
    step({ ...still, grip: s.walker.grip, turnDeg: -90 });
    step(aim(s, second));
    expect(s.walker.table.at).toBe('flooded.catch1');
    expect(s.walker.table.tools.lantern).toBe('rides');
    ready = s;
  });

  it('pulls the second ring at its centre without drawing the lantern, even on a second and third pull out of turn', () => {
    let s = ready;
    for (const next of ['flooded.catch2', 'flooded.foot', 'flooded.foot']) {
      const input = aim(s, second, true);
      const before = JSON.stringify([s, input]);
      const { state, events } = stepState(site, s, input);
      expect(JSON.stringify([s, input])).toBe(before);
      expect(state.walker.table.at).toBe(next);
      expect(state.walker.table.tools.lantern).toBe('rides');
      expect(handsOf(state).hands.other.holds).toBeNull();
      expect(events.some((e) => e.kind === 'table' && e.event.kind === 'mechanism')).toBe(true);
      expect(events.some((e) => e.kind === 'table' && e.event.kind === 'tool')).toBe(false);
      s = state;
      for (const closed of [true, true, false]) {
        const held = stepState(site, s, aim(s, second, closed));
        expect(held.events.some((e) => e.kind === 'table' && (e.event.kind === 'tool' || e.event.kind === 'mechanism'))).toBe(false);
        s = held.state;
        expect(s.walker.grip.other).toBe(closed);
        expect(s.walker.table.tools.lantern).toBe('rides');
      }
    }
    // Once he ducks again the table has no pull of this ring. The very same hand may draw.
    const head = { ...still.head, p: [0, 0.60, 0] as Vec3 };
    const ducked = stepState(site, s, { ...aim(s, second), head }).state;
    expect(ducked.walker.table.at).toBe('flooded.under');
    const draw = stepState(site, ducked, { ...aim(ducked, second, true), head }).state;
    expect(draw.walker.table.at).toBe('flooded.under');
    expect(handsOf(draw).hands.other.holds).toBe('lantern');
  });

  // The controller check, a centimetre apart across the lantern's reach. Both points are inside the ring.
  it.each([0.05, 0.06])('pulls at %s m past the centre; clear of the ring the lantern alone answers within reach', (dx) => {
    const at: Vec3 = [second[0] + dx, second[1] + 0.024, second[2] + 0.10];
    const onRing = stepState(site, ready, aim(ready, at)).state;
    const close = aim(onRing, at, true);
    const { state, events } = stepState(site, onRing, close);
    expect(state.walker.table.at).toBe('flooded.catch2');
    expect(state.walker.table.tools.lantern).toBe('rides');
    expect(events.some((e) => e.kind === 'table' && e.event.kind === 'tool')).toBe(false);
    // Same closing, but the box of the tick before was clear of the ring.
    const clear = stepState(site, ready, aim(ready, ready.walker.head.p)).state;
    const alone = stepState(site, clear, close).state;
    expect(alone.walker.table.at).toBe('flooded.catch1');
    expect(alone.walker.table.tools.lantern).toBe(dx === 0.05 ? 'hand' : 'rides');
  });

  it('leaves the next closing free where the hand was clear of the ring, even with the same grip point on that tick', () => {
    const pulled = stepState(site, ready, aim(ready, second, true)).state;
    const clear = stepState(site, pulled, aim(pulled, pulled.walker.head.p)).state;
    const { state } = stepState(site, clear, aim(clear, second, true));
    expect(state.walker.table.at).toBe('flooded.catch2');
    expect(handsOf(state).hands.other.holds).toBe('lantern');
    expect(stepState(site, state, aim(state, second)).state.walker.table.tools.lantern).toBe('rides');
  });

  it.each([0, 0.09])('takes both closings for one pull, each hand %s m from the second ring centre', (dz) => {
    const main = aim(ready, [second[0], second[1], second[2] - dz]).hands.other;
    const other = aim(ready, [second[0], second[1], second[2] + dz]).hands.other;
    const open = { ...still, hands: { main, other }, grip: { main: false, other: false } };
    const shut = { ...open, grip: { main: true, other: true } };
    const free = stepState(site, ready, open).state;
    const hands = (s: WorldState) => [handsOf(s).hands.main.holds, handsOf(s).hands.other.holds];
    expect(free.walker.table.at).toBe('flooded.catch1');
    expect(free.walker.table.tools.lantern).toBe('rides');
    expect(hands(free)).toEqual([null, null]);
    let s = free;
    const seen = [shut, shut, open].map((input) => {
      const { state, events } = stepState(site, s, input);
      s = state;
      const acts = events.flatMap((e) => e.kind === 'table' && (e.event.kind === 'mechanism' || e.event.kind === 'tool') ? [e.event.kind] : []);
      return [s.walker.table.at, acts, s.walker.table.tools.lantern, hands(s), s.walker.grip];
    });
    expect(seen).toEqual([
      ['flooded.catch2', ['mechanism'], 'rides', [null, null], shut.grip],
      ['flooded.catch2', [], 'rides', [null, null], shut.grip],
      ['flooded.catch2', [], 'rides', [null, null], open.grip],
    ]);
    // Both close at the same points, but only the main hand met the ring a tick before.
    const clear = stepState(site, free, { ...open, hands: { main, other: still.head } }).state;
    const draw = stepState(site, clear, shut).state;
    expect(draw.walker.table.at).toBe('flooded.catch2');
    expect(hands(draw)).toEqual([null, 'lantern']);
  });

  it('lets the main hand draw on the same tick as the other hand pulls', () => {
    const main = { ...still.hands.main, p: inRig(handsOf(ready).rides.machete, ready.walker) };
    const rest = aim(ready, second);
    const stowed = stepState(site, ready, { ...rest, hands: { ...rest.hands, main }, grip: { main: false, other: false } }).state;
    expect(stowed.walker.table.tools.machete).toBe('rides');
    // The room sees the boxes of the tick before the closing: keep the main hand clear until then.
    const clear = stepState(site, stowed, { ...rest, hands: { ...rest.hands, main: rest.head }, grip: stowed.walker.grip }).state;
    const { state } = stepState(site, clear, { ...rest, hands: { ...rest.hands, main }, grip: { main: true, other: true } });
    expect(state.walker.table.at).toBe('flooded.catch2');
    expect(handsOf(state).hands.main.holds).toBe('machete');
    expect(handsOf(state).hands.other.holds).toBeNull();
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
