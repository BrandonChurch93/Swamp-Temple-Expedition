// The escape's folder: every thing of the layout drawn at its size and place, floors that hold the walker along
// the way out, the water of each room, the blocks of the hall, the boat and the wave as the state has them at every
// state of the table that names them, nothing of the wave in the scene before the escape releases it, the boarding of the boat reported once and the act at the round door left
// to the gate, and the same frame from the same tick. Each test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList } from '../../core/draw.ts';
import type { Ground, System, TickEvent, TickInputs, World, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { floorAt, makeState, makeWorld, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { systems } from '../systems.ts';
import { areaOf, boundsOf, slotAt, statesOf, walkedInto } from '../logrun/blockout.ts';
import { drawnFaults, frameFaults, partsFaults, withOneMoved, withoutFloorAt, type Moved } from '../logrun/checks.ts';
import { drawing, risingOf } from './draw.ts';
import { boarding, boatFloor, boatOf, lengthOf, mechanism, pointAlong, reachOf, released, rising, roomAt, roomsOf, system, travelBy, travellers, UNIT, waterOf, wayOut, type EscapeSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
/** The whole world: the way out runs back through every area. */
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const way = wayOut(sources);
const boat = boatOf(sources);
const length = lengthOf(boat.line);
const rise = sources.config.walk.build.stepRiseM;
const hz = sources.config.clock.tickHz;
const from = area.boat_from_index!;
const rooms = roomsOf(world);
const board = boarding(sources, world.table);
const states = statesOf(world.table, sources, UNIT);
const at = (id: string): EscapeSlot => slotAt(mechanism, world, seed, id);
const added = (a: readonly number[], b: readonly number[]): number[] => a.map((v, i) => v + b[i]);

/** Where the layout has the things that move, with a slot: the boat along its line, the others by their travel. */
function movedAt(slot: EscapeSlot): Record<string, Moved> {
  const out: Record<string, Moved> = {};
  const to = pointAlong(boat.line, slot.boatM);
  out[boat.part] = { size: boat.solid.size!, p: added(boat.solid.centre, to.map((v, i) => v - boat.line[0][i])) };
  for (const t of travellers(world)) {
    const share = t.inRoom >= 0 ? (slot.fell.includes(t.thing.part) ? 1 : 0) : slot.boatM / length;
    const size = t.thing.solid.size!;
    // Water is placed by the middle of its surface (the blockout's poseOf).
    const up = t.thing.solid.kind === 'water' ? size[1] / 2 : 0;
    out[t.thing.part] = { size, p: added(added(t.thing.solid.centre, [0, up, 0]), t.thing.solid.travel!.map((v) => v * share)) };
  }
  return out;
}

/** The wave: what of the layout runs with the boat, and is in the scene only from the tick the escape releases it. */
const wave = travellers(world).filter((t) => t.inRoom < 0);
const waveParts = wave.map((t) => t.thing.part);
/** The parts a slot does not draw: the wave, until it is released. */
const heldBack = (slot: EscapeSlot): string[] => (released(slot, world) ? [] : waveParts);
/** Every state of the whole table, in its order: the wave is in none of them before the release. */
const everyState = world.table.areas.flatMap((a) => a.states);

/** What of the wave a drawing of the escape has in the scene before the release: at every state of the table, at rest, and with the boat's metres at any share. */
function waveBefore(draw: (slot: EscapeSlot | undefined) => DrawList): string[] {
  const found: string[] = [];
  const has = (list: DrawList): boolean => list.some((t) => t.is === 'standin' && waveParts.includes(t.part));
  if (has(draw(undefined))) found.push('at rest');
  for (const state of everyState) {
    if (board.carried.includes(state.id)) continue;
    for (const boatM of [0, length / 3, length]) if (has(draw({ ...at(state.id), boatM }))) found.push(`${state.id} with the boat ${boatM} m on`);
  }
  return found;
}

/** A state of the walk with the walker put at a point in a state of the table, the idol in his hand. */
function stateAt(id: string, p: readonly number[], w: World = world): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  const placed = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...p] }, feet: [...p], table: { ...base.walker.table, at: id, tools } }, slots: { ...base.slots, [UNIT]: slotAt(mechanism, w, seed, id) } };
  return placed as unknown as WorldState;
}

const acts = (events: readonly TickEvent[]): string[] => [...new Set(events.flatMap((e) => (e.kind === 'table' && e.act !== undefined ? [e.act] : [])))];

describe('the escape, drawn', () => {
  it('draws every thing of the layout at its size and place: the boat on its line, the blocks where they fell, and the wave with the boat once it is released', () => {
    expect(drawnFaults(sources, UNIT, drawing.draw(undefined, 0, world), {}, waveParts)).toEqual([]);
    for (const state of states) {
      for (const boatM of [0, length / 3, length]) {
        const slot = { ...at(state.id), boatM };
        expect(drawnFaults(sources, UNIT, drawing.draw(slot, 0, world), movedAt(slot), heldBack(slot), [rising.part]), `${state.id} with the boat ${boatM} m on`).toEqual([]);
      }
    }
  });
  it('fails on a broken copy: one thing moved, one left out, a boat carried off read as waiting', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(drawnFaults(sources, UNIT, withOneMoved(list, list[0].is === 'standin' ? list[0].part : ''), {}, waveParts)).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.slice(1), {}, waveParts)).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, drawing.draw({ ...mechanism.rest(world), boatM: length }, 0, world), {}, waveParts)).not.toEqual([]);
  });
  it('has nothing of the wave in the scene in any state before the escape releases it, and draws it from that tick on as it runs', () => {
    expect(wave.length).toBe(1);
    expect(everyState.filter((s) => !board.carried.includes(s.id)).length).toBeGreaterThan(states.length);
    expect(waveBefore((slot) => drawing.draw(slot, 0, world))).toEqual([]);
    // No shape of it is handed to the walk either: no water, floor or solid of the ground or of what moves bears its name.
    const named = (o: unknown): boolean => JSON.stringify(o).includes(JSON.stringify(wave[0].thing.name));
    expect(named(system.ground?.(sources))).toBe(false);
    for (const state of everyState) if (!board.carried.includes(state.id)) expect(named(system.moving?.(at(state.id), 0, world)), state.id).toBe(false);
    // From the release on: drawn once in every state, moved on by as much of its travel as the boat has of its line.
    for (const id of board.carried) {
      for (const boatM of [0, length / 3, length]) {
        const slot = { ...at(id), boatM };
        const drawn = drawing.draw(slot, 0, world).filter((t) => t.is === 'standin' && waveParts.includes(t.part));
        expect(drawn.length, `${id} with the boat ${boatM} m on`).toBe(1);
        const by = travelBy(slot, world, wave[0]);
        wave[0].thing.solid.travel!.forEach((v, i) => expect(by[i]).toBeCloseTo((v * boatM) / length, 9));
      }
    }
    // The tick of the release: the step that takes the act at the boat is the first whose slot draws it.
    const first = board.carried[0];
    const before = everyState[everyState.findIndex((s) => s.id === first) - 1];
    expect(drawing.draw(at(before.id), 0, world).some((t) => t.is === 'standin' && waveParts.includes(t.part))).toBe(false);
    expect(drawing.draw(at(first), 0, world).some((t) => t.is === 'standin' && waveParts.includes(t.part))).toBe(true);
  });
  it('fails on a broken copy: a drawing that has the wave at rest in every state, as the layout alone gives it', () => {
    const broken = (slot: EscapeSlot | undefined): DrawList => {
      const list = drawing.draw(slot, 0, world);
      if (list.some((t) => t.is === 'standin' && waveParts.includes(t.part))) return list;
      const shown = drawing.draw({ ...at(board.carried[0]), boatM: 0 }, 0, world).filter((t) => t.is === 'standin' && waveParts.includes(t.part));
      return [...list, ...shown];
    };
    expect(waveBefore(broken)).not.toEqual([]);
    // And one that lets it out a state early, at the run to the boat, is caught too.
    const early = (slot: EscapeSlot | undefined): DrawList => (slot && slot.at === states[states.length - 1 - board.carried.filter((id) => states.some((s) => s.id === id)).length].id ? broken(slot) : drawing.draw(slot, 0, world));
    expect(waveBefore(early)).not.toEqual([]);
  });
  it('draws the same frame from the same tick, and a copy that counts its calls does not', () => {
    const slot = { ...at(states[states.length - 1].id), boatM: length / 2 };
    expect(frameFaults((tick) => drawing.draw(slot, tick, world), [0, 7, 240])).toEqual([]);
    let calls = 0;
    const broken = (): DrawList => { calls += 1; return drawing.draw(calls % 3 === 0 ? slot : undefined, 0, world); };
    expect(frameFaults(broken, [0, 7, 240])).not.toEqual([]);
  });
  it('keeps a parts.json that is the list of what it draws, and a list with a row less is caught', () => {
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { unit: string; parts: unknown[] };
    // The list with everything of the escape in it: the first slot that has the wave released.
    const list = drawing.draw({ ...at(board.carried[0]), boatM: 0 }, 0, world);
    expect(partsFaults(sources, UNIT, file, list, [rising])).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(1) }, list, [rising])).not.toEqual([]);
    // The rising water is a part of the escape's own, and a file without its row is caught.
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(0, -1) }, list, [rising])).not.toEqual([]);
  });
});

/**
 * The rising water as it is drawn at a slot: where the walk is handed water, one sheet with its top at the slot's
 * surface, over every room of the escape; where it is handed none, no sheet.
 */
function risingFaults(list: DrawList, slot: EscapeSlot): string[] {
  const faults: string[] = [];
  const sheets = list.flatMap((t) => (t.is === 'standin' && t.part === rising.part ? [t] : []));
  const handed = waterOf(slot, world);
  if (sheets.length !== handed.length) return [`${sheets.length} sheets of rising water are drawn, and the walk is handed ${handed.length}`];
  for (const sheet of sheets) {
    if (sheet.shape.kind !== 'water') { faults.push('the rising water is drawn as no sheet of water'); continue; }
    if (Math.abs(sheet.pose.p[1] - slot.surfaceYM) > 1e-9) faults.push(`the sheet lies at ${sheet.pose.p[1]}, and the water stands at ${slot.surfaceYM}`);
    const xs = sheet.shape.outline.map((q) => sheet.pose.p[0] + q[0]);
    const zs = sheet.shape.outline.map((q) => sheet.pose.p[2] + q[1]);
    for (const room of roomsOf(world)) {
      const b = boundsOf(room.area);
      if (Math.min(...xs) > b.min[0] + 1e-9 || Math.max(...xs) < b.max[0] - 1e-9 || Math.min(...zs) > b.min[2] + 1e-9 || Math.max(...zs) < b.max[2] - 1e-9) faults.push(`the sheet does not lie over ${room.id}`);
    }
  }
  return faults;
}

describe('the rising water of the escape, drawn', () => {
  const inRooms = states.filter((s) => roomAt(world, s.id) >= 0);
  it('is one sheet at the height the walk is handed, in every state of a room and as it rises, and none outside the rooms', () => {
    expect(inRooms.length).toBeGreaterThan(0);
    expect(risingFaults(drawing.draw(undefined, 0, world), mechanism.rest(world))).toEqual([]);
    expect(risingOf(mechanism.rest(world), world)).toEqual([]);
    let drawn = 0;
    for (const state of states) {
      for (const up of [0, 0.4, 1.1]) {
        const slot = { ...at(state.id), surfaceYM: at(state.id).surfaceYM + up };
        const list = drawing.draw(slot, 0, world);
        expect(risingFaults(list, slot), `${state.id}, the water ${up} m up`).toEqual([]);
        drawn += risingOf(slot, world).length;
      }
    }
    expect(drawn).toBeGreaterThan(0);
  });
  it('fails on a broken copy: a sheet left where the water started, a sheet left out, a sheet drawn where no water stands', () => {
    const slot = { ...at(inRooms[inRooms.length - 1].id) };
    const risen = { ...slot, surfaceYM: slot.surfaceYM + 1 };
    expect(waterOf(risen, world).length).toBe(1);
    expect(risingFaults(drawing.draw(slot, 0, world), risen)).not.toEqual([]);
    expect(risingFaults(drawing.draw(risen, 0, world).filter((t) => !(t.is === 'standin' && t.part === rising.part)), risen)).not.toEqual([]);
    expect(risingFaults(drawing.draw(risen, 0, world), mechanism.rest(world))).not.toEqual([]);
  });
});

/** The floors under the way out: a floor within a step's rise under every point walked, and no step between two samples of the way higher than the walker takes. */
function floorFaults(ground: Ground): string[] {
  const faults: string[] = [];
  const walked = way.slice(0, from - 1);
  walked.forEach((p) => {
    const top = floorAt(ground, p[0], p[2]);
    if (top === null) faults.push(`no floor lies under the point ${p.join(', ')} of the way out`);
    else if (Math.abs(top - p[1]) > rise + 1e-9) faults.push(`the floor under the point ${p.join(', ')} of the way out is at ${top}`);
  });
  const stride = sources.config.walk.bodyWidthM / 2;
  let before: number | null = null;
  for (let m = 0; m <= lengthOf(walked); m += stride) {
    const p = pointAlong(walked, m);
    const top = floorAt(ground, p[0], p[2]);
    if (top === null) faults.push(`no floor lies under the way out at ${p.map((v) => v.toFixed(2)).join(', ')}`);
    else if (before !== null && Math.abs(top - before) > rise + 1e-9) faults.push(`the floor steps from ${before} to ${top} at ${p.map((v) => v.toFixed(2)).join(', ')}`);
    before = top;
  }
  return faults;
}

describe('the escape, walked', () => {
  it('has a floor under the way out from the altar to the head of the causeway, in the whole world', () => {
    expect(floorFaults(world.ground)).toEqual([]);
  });
  it('fails on a broken copy: the floor under a point of the way out taken away', () => {
    const p = way[5];
    expect(floorFaults(withoutFloorAt(world.ground, p[0], p[2]))).not.toEqual([]);
  });
  it('holds the walker on the boat at every point of the way that is gone by boat, where the boat has come to it', () => {
    const afloat = way.slice(from - 1);
    expect(afloat.length).toBeGreaterThan(1);
    for (const p of afloat) {
      const floor = boatFloor({ ...mechanism.rest(world), boatM: Math.max(0, alongBoat(p)) }, sources);
      const ground: Ground = { floors: [floor], solids: [], waters: [], places: [] };
      const top = floorAt(ground, p[0], p[2]);
      expect(top, p.join(', ')).not.toBeNull();
      expect(Math.abs(top! - p[1]), p.join(', ')).toBeLessThanOrEqual(rise + 1e-9);
    }
    // The broken copy: a boat that never leaves its mooring is not under the last point of the way.
    const end = way[way.length - 1];
    expect(floorAt({ floors: [boatFloor(mechanism.rest(world), sources)] }, end[0], end[2])).toBeNull();
  });
  it('gives the table a place, under its own id, for every state of the area that a going leads into', () => {
    const places = system.ground!(sources).places.map((p) => p.state);
    const into = walkedInto(world.table, sources, UNIT);
    expect(into.length).toBeGreaterThan(3);
    for (const s of into) expect(places, s.id).toContain(s.id);
    // The broken copy: the same places with one left out.
    expect(into.every((s) => [...new Set(places)].slice(1).includes(s.id))).toBe(false);
  });
});

/** How far along the boat's line the point of it nearest to `p` lies. */
function alongBoat(p: readonly number[]): number {
  let [best, m] = [Infinity, 0];
  for (let d = 0; d <= length; d += 0.05) { const q = pointAlong(boat.line, d); const far = Math.hypot(q[0] - p[0], q[2] - p[2]); if (far < best) [best, m] = [far, d]; }
  return m;
}

/** The water of the rooms at every state of the table for the area, with this mechanism. */
function waterFaults(mech: typeof mechanism): string[] {
  const faults: string[] = [];
  for (const state of states) {
    const slot = slotAt(mech, world, seed, state.id);
    const waters = system.moving!(slot, 0, world).waters;
    const room = rooms[roomAt(world, state.id)];
    if (!room) { if (waters.length > 0) faults.push(`${state.id}: water stands, and the state is in no room`); continue; }
    if (waters.length !== 1) { faults.push(`${state.id}: ${waters.length} waters stand in the room`); continue; }
    const top = waters[0].shape.centre[1] + (waters[0].shape.kind === 'box' ? waters[0].shape.size[1] / 2 : 0);
    if (Math.abs(top - room.fromYM) > 1e-9) faults.push(`${state.id}: the water stands at ${top}, and the room's height is ${room.fromYM}`);
    if (waters[0].id !== room.id) faults.push(`${state.id}: the water is \`${waters[0].id}\`, not \`${room.id}\``);
  }
  return faults;
}

/** A walker who stands in a room: the ticks until the water gets him, and what stands after. */
function standingFaults(sys: System<EscapeSlot>, list: readonly (typeof rooms)[number][] = rooms): string[] {
  const faults: string[] = [];
  const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
  const times = sources.config.walk.build.escapeWaterStandingTimes;
  for (const room of list) {
    // He stands a little way into the room from its point, along the way out.
    const stand = pointAlong(way, alongOfWay(room.point) + sources.config.walk.bodyWidthM);
    let state = stateAt(room.rising[0], stand, w);
    const want = Math.round(times * room.seconds * hz);
    let caught = -1;
    for (let i = 1; i <= want * 2 && caught < 0; i += 1) {
      const stepped = stepState(w, state, stillInputs(w));
      state = stepped.state;
      if (stepped.events.some((e) => e.kind === 'setBack' && e.id === room.id)) caught = i;
    }
    if (caught < 0) { faults.push(`${room.id}: a walker who stands is not caught in ${want * 2} ticks`); continue; }
    // About twice the room's time: the eyes of a standing walker are at the set-back point's height or within a step of it.
    if (Math.abs(caught - want) > want * 0.35) faults.push(`${room.id}: a walker who stands is caught after ${caught} ticks, and twice the room's time is ${want}`);
    if (state.walker.table.at !== room.back) faults.push(`${room.id}: after the set-back the table is at ${state.walker.table.at}, not at ${room.back}`);
    const slot = slotOf<EscapeSlot>(state, UNIT);
    if (Math.abs(slot.surfaceYM - room.fromYM) > room.riseMps / hz + 1e-9) faults.push(`${room.id}: after the set-back the water stands at ${slot.surfaceYM}, not at ${room.fromYM}`);
  }
  return faults;
}

function alongOfWay(p: readonly number[]): number {
  let [best, m] = [Infinity, 0];
  for (let d = 0; d <= lengthOf(way); d += 0.05) { const q = pointAlong(way, d); const far = Math.hypot(q[0] - p[0], q[2] - p[2]); if (far < best) [best, m] = [far, d]; }
  return m;
}

describe('the water of the rooms', () => {
  it('stands at the height of its room at every state of the table that is in a room, and nowhere else', () => {
    expect(rooms.length).toBe(area.obstacles.length);
    expect(states.filter((s) => roomAt(world, s.id) >= 0).length).toBeGreaterThan(rooms.length);
    expect(waterFaults(mechanism)).toEqual([]);
  });
  it('fails on a broken copy: a mechanism that takes no row of the table', () => {
    expect(waterFaults({ ...mechanism, on: (slot) => slot })).not.toEqual([]);
  });
  it('gets a walker who stands in a room at about twice the room\'s time, puts him back, and starts again from the room\'s height', () => {
    expect(standingFaults(system)).toEqual([]);
  });
  it('fails on a broken copy: a water that never rises, and one that is not put back', () => {
    expect(standingFaults({ ...system, step: (slot, tick) => ({ ...system.step(slot, tick), surfaceYM: slot.surfaceYM }) }, rooms.slice(0, 1))).not.toEqual([]);
    expect(standingFaults({ ...system, putBack: (slot) => slot }, rooms.slice(0, 1))).not.toEqual([]);
  });
});

describe('the blocks of the hall', () => {
  const blocks = travellers(world).filter((t) => t.inRoom >= 0);
  const fallFaults = (mech: typeof mechanism): string[] => {
    const faults: string[] = [];
    for (const state of states) {
      const slot = slotAt(mech, world, seed, state.id);
      for (const b of blocks) {
        // They fall when the walker comes into their room, and lie fallen in every state of the way after it.
        const way = states.slice(0, states.indexOf(state) + 1).some((s) => roomAt(world, s.id) === b.inRoom && wayPasses(state.id, s.id));
        if (slot.fell.includes(b.thing.part) !== way) faults.push(`${state.id}: "${b.thing.name}" ${way ? 'has not fallen' : 'has fallen'}`);
      }
    }
    return faults;
  };
  it('hang until the walker comes into their room and lie fallen from then on, at every state of the table for the area', () => {
    expect(blocks.length).toBe(1);
    expect(fallFaults(mechanism)).toEqual([]);
    expect(states.some((s) => at(s.id).fell.length > 0) && states.some((s) => at(s.id).fell.length === 0)).toBe(true);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    expect(fallFaults({ ...mechanism, on: (slot) => slot })).not.toEqual([]);
  });
});

/** True where the way of the table to `to` goes through `through`. */
function wayPasses(to: string, through: string): boolean {
  if (to === through) return true;
  const seen = new Set<string>([world.table.first]);
  const queue = [world.table.first];
  // Without `through`, is `to` still reached?
  while (queue.length > 0) {
    const s = queue.shift()!;
    for (const r of actsFrom(world.table, s)) if (r.by === 'walker' && r.to !== through && !seen.has(r.to)) { seen.add(r.to); queue.push(r.to); }
  }
  return !seen.has(to);
}

/** The boarding of the boat and its going: the walker steps onto the boat in the state before the act, and rides it. */
function boatFaults(sys: System<EscapeSlot>): string[] {
  const faults: string[] = [];
  const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
  const row = world.table.areas.flatMap((a) => a.acts).find((r) => r.verb === board.verb && r.thing === board.thing)!;
  const ashore = way[from - 2];
  const still: TickInputs = stillInputs(w);
  // He stands ashore: nothing is reported, and the boat waits.
  let state = stateAt(row.from, ashore, w);
  for (let i = 0; i < 3; i += 1) {
    const stepped = stepState(w, state, still);
    state = stepped.state;
    if (acts(stepped.events).length > 0) faults.push(`ashore, ${acts(stepped.events).join(', ')} was reported`);
  }
  if (slotOf<EscapeSlot>(state, UNIT).boatM !== 0) faults.push('the boat left before the walker boarded it');
  // He walks down the flight and onto the boat, facing the way he goes, and stands: the boarding is reported once, and the boat goes along its line and carries him.
  const onto = way[from - 1];
  const yawDeg = (Math.atan2(-(onto[0] - ashore[0]), -(onto[2] - ashore[2])) * 180) / Math.PI;
  state = { ...state, walker: { ...state.walker, rig: { ...state.walker.rig, yawDeg } } } as unknown as WorldState;
  const walking: TickInputs = { ...still, move: { forward: 1, right: 0, run: false } };
  const walkTicks = Math.ceil((Math.hypot(onto[0] - ashore[0], onto[2] - ashore[2]) / sources.config.walk.wadeSpeedMps) * hz);
  const heard: string[] = [];
  const ticks = Math.ceil((length / (sources.config.units as unknown as Record<string, { build: { boatSpeedMps: number } }>)[UNIT].build.boatSpeedMps) * hz) + 2;
  let last = 0;
  for (let i = 0; i < walkTicks + ticks; i += 1) {
    const aboard = board.carried.includes(state.walker.table.at) || Math.hypot(state.walker.feet[0] - onto[0], state.walker.feet[2] - onto[2]) < sources.config.walk.bodyWidthM;
    const stepped = stepState(w, state, aboard ? still : walking);
    state = stepped.state;
    heard.push(...acts(stepped.events));
    const gone = slotOf<EscapeSlot>(state, UNIT).boatM;
    if (gone < last) faults.push(`the boat went back at tick ${i}`);
    last = gone;
  }
  if (heard.filter((a) => a === row.id).length !== 1) faults.push(`the boarding was reported ${heard.filter((a) => a === row.id).length} times`);
  if (Math.abs(last - length) > 1e-6) faults.push(`the boat has gone ${last} m, and its line is ${length} m`);
  const end = boat.line[boat.line.length - 1];
  if (Math.hypot(state.walker.feet[0] - end[0], state.walker.feet[2] - end[2]) > boat.solid.size![2] / 2) faults.push(`the walker ends at ${state.walker.feet.join(', ')}, and the boat at ${end.join(', ')}`);
  const lastState = states[states.length - 1].id;
  if (state.walker.table.at !== lastState) faults.push(`the table ends at ${state.walker.table.at}, not at ${lastState}`);
  return faults;
}

describe('the boat', () => {
  it('waits until the walker steps onto it, reports the boarding once, and carries him along its line to the last state of the table', () => {
    expect(boatFaults(system)).toEqual([]);
  });
  it('fails on a broken copy: a system that reports nothing, and a boat that is not moved', () => {
    expect(boatFaults({ ...system, step: (slot) => slot })).not.toEqual([]);
    expect(boatFaults({ ...system, step: (slot, tick) => ({ ...system.step(slot, tick), boatM: 0 }) })).not.toEqual([]);
  });
  it('stands where it has gone to at every state of the table: waiting before the boarding', () => {
    for (const state of states) if (!board.carried.includes(state.id)) expect(at(state.id).boatM, state.id).toBe(0);
    expect(board.carried.length).toBeGreaterThan(0);
  });
  it('leaves the act at the round door to the gate: no reach shape of the escape stands for it, and the escape alone reports none', () => {
    const own = makeWorld(sources, [system]);
    for (const state of states) {
      const others = actsFrom(world.table, state.id).filter((r) => r.by === 'walker' && r.thing !== undefined && !(r.verb === board.verb && r.thing === board.thing));
      for (const row of others) {
        expect(reachOf(at(state.id), world).some((r) => r.verb === row.verb && r.thing === row.thing), row.id).toBe(false);
        let s = stateAt(state.id, way[from - 4], own);
        const heard: string[] = [];
        for (let i = 0; i < 3; i += 1) { const stepped = stepState(own, s, { ...stillInputs(own), grip: { main: i % 2 === 0, other: i % 2 === 0 } }); s = stepped.state; heard.push(...acts(stepped.events)); }
        expect(heard, row.id).not.toContain(row.id);
      }
    }
    // The broken copy: a system that reports every act on a thing of the state it is in.
    const greedy: System<EscapeSlot> = { ...system, step: (slot, tick) => { for (const r of actsFrom(tick.world.table, tick.table().at)) if (r.by === 'walker' && r.thing !== undefined) tick.act({ verb: r.verb, thing: r.thing }); return system.step(slot, tick); } };
    const w = makeWorld(sources, [greedy as System]);
    const gap = world.table.areas.flatMap((a) => a.acts).find((r) => r.area === area.id && r.by === 'walker' && r.thing !== undefined && !(r.verb === board.verb && r.thing === board.thing))!;
    expect(acts(stepState(w, stateAt(gap.from, way[from - 4], w), stillInputs(w)).events)).toContain(gap.id);
  });
});
