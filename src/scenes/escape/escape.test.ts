// The escape's folder: every thing of the layout drawn at its size and place, floors that hold the walker along
// the way out, the water of each room, the blocks of the hall, the boat and the wave as the state has them at every
// state of the table that names them, nothing of the wave in the scene before the boat leaves the flight, the
// wave from then by the boat's metres and the cue of each of its three moments given once (addendum 009, rules 2
// and 8), the boarding of the boat reported once and the act at the round door left
// to the gate, and the same frame from the same tick. Each test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { particlesOf, standInsOf, type DrawList, type FolderDrawing, type Particles } from '../../core/draw.ts';
import type { Ground, Shape, System, TickEvent, TickInputs, World, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { floorAt, makeState, makeWorld, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { bottomOf, topOf } from '../../walk/geometry.ts';
import { drawAll, gatherDrawings } from '../../capture/world.ts';
import { flyingToneOf } from '../../world/flying.ts';
import { readLook } from '../../world/look.ts';
import { systems } from '../systems.ts';
import { areaOf, boundsOf, follow, partRows, routeAreas, slotAt, standIn, statesOf, thingsOf, walkedInto, type FarArea } from '../logrun/blockout.ts';
import { drawnFaults, frameFaults, partsFaults, withOneMoved, withoutFloorAt, type Moved } from '../logrun/checks.ts';
import { builtByCode, builtSheetsOf } from '../../../tests/scenes/checks.ts';
import { drawing as page, risingOf } from './draw.ts';
import { grit, GRIT_PIECES, GRIT_SURFACE, gritOf, withGritMarks, type Grit } from './grit.ts';
import { bake, handedIn } from './made.ts';
import { sinkingOf, swamp } from './sinking.ts';
import { alongOf, begun, boarding, boatFloor, boatLeftLanding, boatOf, comeInto, eased, EASE_PEAK, eyesAhead, fallActs, fallCues, fallCuesBetween, lengthOf, mechanism, pointAlong, reachOf, released, rising, risesAt, roomAt, roomsOf, system, travelBy, travellers, waveAt, waveCues, waveCuesBetween, waveMoments, underWater, UNIT, waterOf, wayOut, type EscapeSlot } from './system.ts';
import { BY_WALKER, KIND } from '../logrun/words.ts';
import { moveToward } from '../../walk/drive.ts';
import { lowestBetween } from './way.ts';
import { system as logs, UNIT as LOGRUN } from '../logrun/system.ts';
import { UNIT as HEART } from '../heart/system.ts';
import { shutRows } from '../gate/system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
// THE MADE STONE (./made.ts; the lead's note n2500 of Dec 4, 2026, 2:38 PM MT). A thing of the layout that the
// bake made a file for is drawn as that file and no longer as its grey box. The checks of size and place read
// stand-ins, so each made thing is read here as the grey box of the layout moved by what its file is moved from
// its place in the layout: the tests below hold the made file to every place they held the box to (the roof's
// hole, the fall, the room's floor, down with the room). `made.test.ts` holds each made file to its thing's box.
const boxes = new Map(thingsOf(sources, UNIT).map((thing) => [thing.part, thing]));
const greyOf = (list: DrawList): DrawList => list.map((t) => (t.is === 'model' && boxes.has(t.part) ? standIn(boxes.get(t.part)!, t.pose.p) : t));
const drawing: FolderDrawing<EscapeSlot | undefined> = { slot: page.slot, draw: (part, tick, of) => greyOf(page.draw(part, tick, of)) };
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

/**
 * The underside of the hole in the roof of its room that a block lies under, seen from above, read from
 * world/layout.json here and not from the folder's own rule: where its middle stands before its fall.
 */
function holeOver(t: { thing: { solid: { centre: number[] } }; inRoom: number }): number {
  const c = t.thing.solid.centre;
  const holes = rooms[t.inRoom].area.solids.filter((s) => s.kind === KIND.void && s.size !== undefined && Math.abs(c[0] - s.centre[0]) <= s.size[0] / 2 && Math.abs(c[2] - s.centre[2]) <= s.size[2] / 2 && s.centre[1] > c[1]);
  if (holes.length !== 1) throw new Error(`The escape's test: ${holes.length} holes of the roof lie over a block of the layout.`);
  return holes[0].centre[1] - holes[0].size![1] / 2;
}

/** Where the layout has the things that move, with a slot: the boat along its line, the others by their travel. */
function movedAt(slot: EscapeSlot): Record<string, Moved> {
  const out: Record<string, Moved> = {};
  const to = pointAlong(boat.line, slot.boatM);
  out[boat.part] = { size: boat.solid.size!, p: added(boat.solid.centre, to.map((v, i) => v - boat.line[0][i])) };
  for (const t of travellers(world)) {
    const share = t.inRoom >= 0 ? (slot.fallen[slot.fell.indexOf(t.thing.part)] ?? 0) : slot.boatM / length;
    const size = t.thing.solid.size!;
    // Water is placed by the middle of its surface (the blockout's poseOf).
    const up = t.thing.solid.kind === 'water' ? size[1] / 2 : 0;
    // The wave stands at its place in the layout plus the layout's travel times the boat's share of its line (the tests of the wave hold where).
    // A block of a room falls from the hole of the roof over it, by the layout's own travel.
    const by = t.inRoom < 0 ? travelBy(slot, world, t) : t.thing.solid.travel!.map((v, k) => v * share + (k === 1 ? holeOver(t) - t.thing.solid.centre[1] : 0));
    out[t.thing.part] = { size, p: added(added(t.thing.solid.centre, [0, up, 0]), by) };
  }
  return out;
}

/** The wave: what of the layout runs with the boat, and is in the scene only from the tick the boat leaves the flight. */
const wave = travellers(world).filter((t) => t.inRoom < 0);
const waveParts = wave.map((t) => t.thing.part);
/** The parts a slot does not draw: the wave, until it is released, and the boat, until it has left the landing. */
const blockParts = travellers(world).filter((t) => t.inRoom >= 0).map((t) => t.thing.part);
const heldBack = (slot: EscapeSlot): string[] => [...(released(slot, world) ? [] : waveParts), ...(boatLeftLanding(slot, world) ? [] : [boat.part]), ...(begun(slot, world) ? [] : blockParts)];
/** The parts a drawing at rest, in the table's first state, does not have: the wave, the boat and the blocks of the hall. */
const atRestHeld = [...waveParts, boat.part, ...blockParts];
/** Every state of the whole table, in its order: the wave is in none of them before the boarding. */
const everyState = world.table.areas.flatMap((a) => a.states);

/** What of the wave a drawing of the escape has in the scene before the boat leaves the flight: at every state of the table before the boarding, at rest, and with the walker's way at any share. */
function waveBefore(draw: (slot: EscapeSlot | undefined) => DrawList): string[] {
  const found: string[] = [];
  const has = (list: DrawList): boolean => list.some((t) => t.is === 'standin' && waveParts.includes(t.part));
  if (has(draw(undefined))) found.push('at rest');
  for (const state of everyState) {
    if (board.carried.includes(state.id)) continue;
    for (const alongM of [0, lengthOf(way) / 2, lengthOf(way)]) if (has(draw({ ...at(state.id), alongM }))) found.push(`${state.id}, ${alongM} m along the way out`);
  }
  return found;
}

/** The wave's travel as a direction of the plan, and a point's metres along it. */
const travel = wave[0].thing.solid.travel!;
const alongWave = (p: readonly number[]): number => (p[0] * travel[0] + p[2] * travel[2]) / Math.hypot(travel[0], travel[2]);
const halfWave = (size: readonly number[]): number => (Math.abs(travel[0]) * size[0] + Math.abs(travel[2]) * size[2]) / (2 * Math.hypot(travel[0], travel[2]));
/** Where the front of the drawn wave stands, in metres along its travel; NaN where no wave is drawn. */
function frontOf(list: DrawList): number {
  const drawn = list.filter((t) => t.is === 'standin' && waveParts.includes(t.part));
  return drawn.length === 1 && drawn[0].is === 'standin' ? alongWave(drawn[0].pose.p) + halfWave(wave[0].thing.solid.size!) : NaN;
}
const body = sources.config.walk.bodyWidthM;

/** A state of the walk with the walker put at a point in a state of the table, the idol in his hand. */
function stateAt(id: string, p: readonly number[], w: World = world): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  const placed = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...p] }, feet: [...p], table: { ...base.walker.table, at: id, tools } }, slots: { ...base.slots, [UNIT]: slotAt(mechanism, w, seed, id) } };
  return placed as unknown as WorldState;
}

const acts = (events: readonly TickEvent[]): string[] => [...new Set(events.flatMap((e) => (e.kind === 'table' && e.act !== undefined ? [e.act] : [])))];

/** One tick of a ride: the escape's slot after it, the acts of the table reported in it, and the cues given in it, each with who gave it. */
interface RideFrame { slot: EscapeSlot; acts: string[]; cues: { cue: string; from: string; p?: readonly number[] }[] }
const rides = new Map<unknown, RideFrame[]>();
/** A walker who stands ashore in the state he boards from, goes down the flight onto the boat and stands on it until the boat has gone the whole of its line and a second more: every tick of it. */
function ride(sys: System<EscapeSlot>): RideFrame[] {
  const done = rides.get(sys);
  if (done) return done;
  const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
  const ashore = way[from - 2];
  const onto = way[from - 1];
  const still: TickInputs = stillInputs(w);
  let state = stateAt(board.from, ashore, w);
  const yawDeg = (Math.atan2(-(onto[0] - ashore[0]), -(onto[2] - ashore[2])) * 180) / Math.PI;
  state = { ...state, walker: { ...state.walker, rig: { ...state.walker.rig, yawDeg } } } as unknown as WorldState;
  const walking: TickInputs = { ...still, move: { forward: 1, right: 0, run: false } };
  const walkTicks = Math.ceil((Math.hypot(onto[0] - ashore[0], onto[2] - ashore[2]) / sources.config.walk.wadeSpeedMps) * hz);
  const rideTicks = Math.ceil((length / (sources.config.units as unknown as Record<string, { build: { boatSpeedMps: number } }>)[UNIT].build.boatSpeedMps) * hz) + hz;
  const frames: RideFrame[] = [];
  for (let i = 0; i < walkTicks + rideTicks; i += 1) {
    const aboard = board.carried.includes(state.walker.table.at) || Math.hypot(state.walker.feet[0] - onto[0], state.walker.feet[2] - onto[2]) < body;
    const stepped = stepState(w, state, aboard ? still : walking);
    state = stepped.state;
    frames.push({ slot: slotOf<EscapeSlot>(state, UNIT), acts: acts(stepped.events), cues: stepped.events.flatMap((e) => (e.kind === 'cue' ? [{ cue: e.cue, from: e.from, ...(e.p ? { p: e.p } : {}) }] : [])) });
  }
  rides.set(sys, frames);
  return frames;
}

describe('the escape, drawn', () => {
  it('draws every thing of the layout at its size and place: the boat on its line, the blocks where they fell, and the wave with the boat once it is released', () => {
    expect(drawnFaults(sources, UNIT, drawing.draw(undefined, 0, world), {}, atRestHeld)).toEqual([]);
    for (const state of states) {
      for (const boatM of [0, length / 3, length]) {
        const slot = { ...at(state.id), boatM };
        expect(drawnFaults(sources, UNIT, drawing.draw(slot, 0, world), movedAt(slot), heldBack(slot), [rising.part, swamp.part]), `${state.id} with the boat ${boatM} m on`).toEqual([]);
      }
    }
  });
  it('fails on a broken copy: one thing moved, one left out, a boat carried off read as waiting', () => {
    // In the first state of the escape, where the boat waits and the block stands in the roof: it holds as drawn; with one thing moved, one left out, or the boat carried off and read as waiting it does not.
    const waiting = at(states[0].id);
    const list = drawing.draw(waiting, 0, world);
    const own = list.find((t) => t.is === 'standin' && t.part === boat.part)!;
    expect(drawnFaults(sources, UNIT, list, movedAt(waiting), heldBack(waiting), [rising.part, swamp.part])).toEqual([]);
    expect(drawnFaults(sources, UNIT, withOneMoved(list, own.is === 'standin' ? own.part : ''), movedAt(waiting), heldBack(waiting), [rising.part, swamp.part])).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.filter((t) => t !== own), movedAt(waiting), heldBack(waiting), [rising.part, swamp.part])).not.toEqual([]);
    // At rest, in the table's first state, nothing of the escape's alone is drawn, and a list that has the boat there is caught.
    expect(drawnFaults(sources, UNIT, [...drawing.draw(undefined, 0, world), own], {}, atRestHeld)).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, drawing.draw({ ...waiting, boatM: length }, 0, world), movedAt(waiting), heldBack(waiting), [rising.part, swamp.part])).not.toEqual([]);
  });
  const drawnAt = (slot: EscapeSlot | undefined): DrawList => drawing.draw(slot, 0, world);
  /** A drawing that has the wave at its place in the layout wherever the real one has none: the wave as the blockout first drew it. */
  const atRest = (slot: EscapeSlot | undefined): DrawList => {
    const list = drawnAt(slot);
    if (list.some((t) => t.is === 'standin' && waveParts.includes(t.part))) return list;
    return [...list, ...drawnAt({ ...at(board.carried[0]), boatM: 0 }).filter((t) => t.is === 'standin' && waveParts.includes(t.part))];
  };

  it('has nothing of the wave in the scene in any state before the boat leaves the flight: none on the way in, none on the way out on foot, none in the state he boards from (addendum 009, rule 2)', () => {
    expect(wave.length).toBe(1);
    expect(released({ at: board.from }, world)).toBe(false);
    expect(everyState.filter((s) => released({ at: s.id }, world)).map((s) => s.id).sort()).toEqual([...board.carried].sort());
    expect(everyState.length - board.carried.length).toBeGreaterThan(states.length);
    expect(waveBefore(drawnAt)).toEqual([]);
    // No shape of it is handed to the walk either: no water, floor or solid of the ground or of what moves bears its name.
    const named = (o: unknown): boolean => JSON.stringify(o).includes(JSON.stringify(wave[0].thing.name));
    expect(named(system.ground?.(sources))).toBe(false);
    for (const state of everyState) expect(named(system.moving?.(at(state.id), 0, world)), state.id).toBe(false);
  });
  it('fails on a broken copy: a drawing that has the wave at rest in every state, and one that has it from the run into the forecourt, as it was built before addendum 009', () => {
    expect(waveBefore(atRest)).not.toEqual([]);
    const early = (slot: EscapeSlot | undefined): DrawList => (slot && slot.at === board.from ? atRest(slot) : drawnAt(slot));
    expect(waveBefore(early)).not.toEqual([]);
  });
  it('has the wave in the scene from the boarding on: once in every state the boat is carried in, and first in the tick he boards', () => {
    const shown = (draw: (slot: EscapeSlot) => DrawList): string[] => board.carried.flatMap((id) => [0, length / 3, length].flatMap((boatM) => (Number.isNaN(frontOf(draw({ ...at(id), boatM }))) ? [`${id}: no wave, or more than one`] : [])));
    expect(shown(drawnAt)).toEqual([]);
    // A walker who goes down the flight and steps onto the boat: no frame has it before the tick the boarding is reported, and every frame from that tick has it.
    const frames = ride(system);
    const boarded = frames.findIndex((f) => f.acts.includes(board.act));
    expect(boarded).toBeGreaterThan(0);
    expect(frames.slice(0, boarded).every((f) => Number.isNaN(frontOf(drawnAt(f.slot))))).toBe(true);
    expect(frames.slice(boarded).every((f) => !Number.isNaN(frontOf(drawnAt(f.slot))))).toBe(true);
    // The broken copy: a drawing that holds it back for a state after the boarding.
    const late = (slot: EscapeSlot): DrawList => (slot.at === board.carried[0] ? drawnAt(slot).filter((t) => !(t.is === 'standin' && waveParts.includes(t.part))) : drawnAt(slot));
    expect(shown(late)).not.toEqual([]);
  });
  /** What is wrong with a way of placing the wave: where it does not stand at the layout's place plus the layout's travel times the boat's share of its line. */
  function placeFaults(by: (slot: EscapeSlot) => number[]): string[] {
    const faults: string[] = [];
    for (const id of board.carried) {
      for (const boatM of [0, length / 7, length / 3, length / 2, length]) {
        for (const alongM of [0, lengthOf(way) / 2, lengthOf(way)]) {
          const got = by({ ...at(id), boatM, alongM });
          travel.forEach((v, i) => { if (Math.abs(got[i] - (v * boatM) / length) > 1e-9) faults.push(`${id}, the boat ${boatM.toFixed(2)} m on, he ${alongM.toFixed(1)} m along: the wave stands ${got[i]} from its place on axis ${i}, and the layout's travel times the boat's share is ${(v * boatM) / length}`); });
        }
      }
    }
    return faults;
  }
  it('stands at its place in the layout as the boat leaves the flight, and from there by the layout\'s travel times the boat\'s share of its line, to where that travel ends: by the boat\'s metres alone, never back', () => {
    expect(placeFaults((slot) => travelBy(slot, world, wave[0]))).toEqual([]);
    // As drawn: its front at the front face of the layout's box when the boat has not gone a metre, and the layout's whole travel on at the end of the boat's line.
    const rest = alongWave(wave[0].thing.solid.centre) + halfWave(wave[0].thing.solid.size!);
    expect(frontOf(drawnAt({ ...at(board.carried[0]), boatM: 0 }))).toBeCloseTo(rest, 9);
    expect(frontOf(drawnAt({ ...at(board.carried[0]), boatM: length }))).toBeCloseTo(rest + Math.hypot(travel[0], travel[2]), 9);
    // The same place from the same boat metres at any tick; and on a ride it never runs back and gains on the boat in every tick.
    const mid = { ...at(board.carried[0]), boatM: length / 2 };
    expect(frontOf(drawing.draw(mid, 0, world))).toBe(frontOf(drawing.draw(mid, 7 * hz, world)));
    const fronts = ride(system).filter((f) => board.carried.includes(f.slot.at)).map((f) => ({ front: frontOf(drawnAt(f.slot)), boatM: f.slot.boatM }));
    expect(fronts.length).toBeGreaterThan(hz);
    for (let i = 1; i < fronts.length; i += 1) {
      expect(fronts[i].front, `tick ${i}`).toBeGreaterThanOrEqual(fronts[i - 1].front);
      if (fronts[i].boatM > fronts[i - 1].boatM) expect(fronts[i].front - fronts[i - 1].front, `tick ${i}`).toBeGreaterThan(fronts[i].boatM - fronts[i - 1].boatM);
    }
  });
  it('fails on a broken copy: a wave that stays where it is born; one that goes by where the walker is on the way out, as it was built before addendum 009; and one that goes by half the boat\'s share', () => {
    expect(placeFaults((slot) => travelBy({ ...slot, boatM: 0 }, world, wave[0]))).not.toEqual([]);
    expect(placeFaults((slot) => travel.map((v) => (v * slot.alongM) / lengthOf(way)))).not.toEqual([]);
    expect(placeFaults((slot) => travelBy({ ...slot, boatM: slot.boatM / 2 }, world, wave[0]))).not.toEqual([]);
  });
  it('draws the same frame from the same tick, and a copy that counts its calls does not', () => {
    const slot = { ...at(states[states.length - 1].id), boatM: length / 2 };
    expect(frameFaults((tick) => drawing.draw(slot, tick, world), [0, 7, 240])).toEqual([]);
    let calls = 0;
    const broken = (): DrawList => { calls += 1; return drawing.draw(calls % 3 === 0 ? slot : undefined, 0, world); };
    expect(frameFaults(broken, [0, 7, 240])).not.toEqual([]);
  });
  it('keeps a parts.json that is the list of what it draws, and a list with a row less is caught', () => {
    const onDisk = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } }[] };
    // A row of a part that the page draws as its made file reads `built` (addendum 005, rules 54 to 56): made by
    // script, its files the made file and its table, its script named with its branch and commit; no other row
    // does. The list of the layout is held with each built row read as the row it began as.
    const partsConfig = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string } } }).tools.parts;
    const builtStates = Object.keys(partsConfig.madeBy).filter((state) => partsConfig.madeBy[state].includes(partsConfig.scriptMade));
    // The first exception to a row that reads built with no made file (the lead's rulings of Dec 11, 2026, 12:13 AM MT and 2:36 AM MT, on ruling W3): a row
    // whose part is drawn as a built sheet of water and nowhere as a stand-in, decided with the scenes check's own helper of ruling W3 (builtSheetsOf).
    // Here they are the swamp over the temple, which is in the scene once the temple is down, and the rising water, which is in the scene in each state of a
    // room (the deputy's notes n4056 and n4079 of Dec 11, 2026): so the lists read are the temple down and every state of the table. Such a row reads built,
    // by code, and names no script. A first pass, unjudged.
    const sunk = page.draw({ ...at(states[states.length - 1].id), sink: { fromM: 0, downM: 1 } }, 0, world);
    const seen = [...sunk, ...states.flatMap((state) => page.draw(at(state.id), 0, world))];
    const builtAlone = [...new Set(builtSheetsOf(seen).map((t) => t.part))].filter((id) => !standInsOf(seen).some((t) => t.part === id)).sort();
    const byCode = builtByCode();
    // The second exception (the lead's rulings FF-99 point 8 and FF-101 point 2 of Dec 15, 2026; the leave of the escape cues builder, EC-51, points 4a to 4e): a row
    // whose part is the escape's own, is handed as sources of particles and has no made file, and whose surface the look has a row for, so that the look draws it by
    // a line of its own (src/world/flying.ts, flyingToneOf). It is decided by code and no name is typed (the lead's word FF-117 point 5 of Dec 15, 2026, on the
    // reader's note): every source of particles that a folder's drawing hands under the escape's unit is gathered as the page gathers (src/capture/world.ts,
    // gatherDrawings and drawAll), from the escape's own lists read above and from the list of every folder that has a slot in a state of the escape, each slot bearing
    // one burst as ./grit.ts keeps one (the rooms hand the grit; the escape's own drawing never does). Of the parts so handed that have no made file, the list holds those
    // whose every source names a surface the look as it lies has a tone for. Today the grit, under the look's row it names, and no other. What no list read here
    // hands is not found. Such a row reads built, by code, and names no script. A first pass, unjudged.
    const lookOf = (sources.config as unknown as { look: { file: string; lightGroups: string[] } }).look;
    const look = readLook(JSON.parse(readFileSync(resolve(ROOT, lookOf.file), 'utf8')) as Parameters<typeof readLook>[0], lookOf.lightGroups, sources.layout.areas.map((a) => String(a.id)));
    const burstAt = makeState(world, seed, UNIT);
    const burstBoxM = gritOf(sources)!.boxM;
    const burst = (unit: string): Grit => ({ tick: burstAt.tick, unit, p: [burstAt.walker.feet[0], burstAt.walker.feet[1], burstAt.walker.feet[2]], seed, piece: GRIT_PIECES[0], box: [-burstBoxM, -burstBoxM, burstBoxM, burstBoxM], endYM: burstAt.walker.feet[1] });
    const burstSlots = Object.fromEntries(Object.entries(burstAt.slots).map(([name, slot]) => [name, slot !== null && typeof slot === 'object' && !Array.isArray(slot) ? withGritMarks(slot, [burst(name)]) : slot]));
    const flying = particlesOf([...seen, ...drawAll(gatherDrawings().filter((d) => d.slot in burstAt.slots), burstSlots, burstAt.tick, world)]).filter((source) => source.unit === UNIT);
    const lookDrawnOf = (by: typeof look, handed: readonly Particles[] = flying): string[] => [...new Set(handed.map((source) => source.part))]
      .filter((part) => !handedIn.some((r) => r.part === part) && handed.filter((source) => source.part === part).every((source) => flyingToneOf(source.surface, by) !== null)).sort();
    const lookDrawn = lookDrawnOf(look);
    const builtFaults = (rows: typeof onDisk.parts, admitted: readonly string[] = builtAlone, drawn: readonly string[] = lookDrawn): string[] => rows.flatMap((row) => {
      const made = handedIn.find((r) => r.part === row.id);
      if (!made && !admitted.includes(row.id) && drawn.includes(row.id)) return row.state === byCode.state && row.madeOf.by === byCode.by && !row.madeOf.script ? [] : [`${row.id}: the look draws it by a line of its own and its row does not read built by code with no script`];
      if (!made && admitted.includes(row.id)) return row.state === byCode.state && row.madeOf.by === byCode.by && !row.madeOf.script ? [] : [`${row.id}: it is drawn as a built sheet of water and its row does not read built by code with no script`];
      if (!made) return builtStates.includes(row.state) || row.madeOf.script ? [`${row.id}: it reads built and no made file is handed in for it`] : [];
      // A made file that is laid and drawn while its row's word waits for the lead's look (the lead's note n2630 of Dec 4, 2026,
      // 8:10 PM MT, point 1: a row's word never changes on a builder's word): the row reads a stand-in still and names no script.
      if (!builtStates.includes(row.state)) return row.madeOf.by === partsConfig.scriptMade || row.madeOf.script ? [`${row.id}: its word waits for the lead's look and it names a script`] : [];
      const out: string[] = [];
      if (row.madeOf.by !== partsConfig.scriptMade) out.push(`${row.id}: a made file is drawn for it and its row does not read built by script`);
      if (!row.madeOf.script?.branch || !row.madeOf.script?.path || !/^[0-9a-f]{7,40}$/.test(row.madeOf.script?.commit ?? '')) out.push(`${row.id}: its script is not named with branch, commit and path`);
      return out;
    });
    expect(handedIn.length).toBeGreaterThan(0);
    expect(builtFaults(onDisk.parts)).toEqual([]);
    // The first exception is the two waters and no other row: withheld, each water's row is caught as before; and each row turned back to a stand-in's, with the sheet still built, is caught.
    expect(builtAlone).toEqual([rising.part, swamp.part]);
    expect(builtFaults(onDisk.parts, [])).toEqual([`${rising.part}: it reads built and no made file is handed in for it`, `${swamp.part}: it reads built and no made file is handed in for it`]);
    // And one by one: with one water admitted, the other's row alone is caught.
    expect(builtFaults(onDisk.parts, [rising.part])).toEqual([`${swamp.part}: it reads built and no made file is handed in for it`]);
    expect(builtFaults(onDisk.parts, [swamp.part])).toEqual([`${rising.part}: it reads built and no made file is handed in for it`]);
    // The second exception is the grit and no other row: the list made from the look's rows is held exact, so that a fourth row let through is red. The grit
    // withheld alone, its row alone is caught in the same words; and with both exceptions withheld the three rows are caught, in the list's order.
    expect(lookDrawn).toEqual([grit.part]);
    // What the list is made from: the grit's sources are among those gathered, each under the surface the grit names, and so are sources of a part that has a
    // made file (the torrents), which the list leaves out. And a fourth row let through is found: one source of the grit's handed under another name, a
    // part that has no made file, puts that part on the list beside the grit, which the exact list above does not take.
    const gritFlying = flying.filter((source) => source.part === grit.part);
    expect(gritFlying.length).toBeGreaterThan(0);
    expect([...new Set(gritFlying.map((source) => source.surface))]).toEqual([GRIT_SURFACE]);
    expect(flying.some((source) => handedIn.some((r) => r.part === source.part))).toBe(true);
    const another = `${grit.part}-under-another-name`;
    expect(handedIn.some((r) => r.part === another)).toBe(false);
    expect(lookDrawnOf(look, [...flying, { ...gritFlying[0], part: another }])).toEqual([grit.part, another].sort());
    expect(builtFaults(onDisk.parts, builtAlone, [])).toEqual([`${grit.part}: it reads built and no made file is handed in for it`]);
    expect(builtFaults(onDisk.parts, [], [])).toEqual([`${rising.part}: it reads built and no made file is handed in for it`, `${swamp.part}: it reads built and no made file is handed in for it`, `${grit.part}: it reads built and no made file is handed in for it`]);
    // Red, the one way: read with a look that has no row for the surface the grit names, the list is empty, and the grit's row, which reads built by code, is
    // caught as a row that reads built with no made file.
    const lookWithout = { ...look, surfaces: { ...look.surfaces, byName: Object.fromEntries(Object.entries(look.surfaces.byName).filter(([name]) => name !== GRIT_SURFACE)) } } as typeof look;
    expect(Object.keys(look.surfaces.byName)).toContain(GRIT_SURFACE);
    expect(lookDrawnOf(lookWithout)).toEqual([]);
    expect(builtFaults(onDisk.parts, builtAlone, lookDrawnOf(lookWithout))).toEqual([`${grit.part}: it reads built and no made file is handed in for it`]);
    // The row whose words a water's row is turned back to: with both waters built, the one row of the escape that reads a stand-in still is one a made file
    // is handed in for, so it is no longer asked to have none.
    const standInRow = onDisk.parts.find((row) => !builtStates.includes(row.state) && !row.madeOf.script && !builtAlone.includes(row.id))!;
    expect(standInRow).toBeDefined();
    expect(builtFaults(onDisk.parts.map((row) => (row.id === swamp.part ? { ...row, state: standInRow.state, madeOf: { ...row.madeOf, by: standInRow.madeOf.by } } : row)))).not.toEqual([]);
    expect(builtFaults(onDisk.parts.map((row) => (row.id === handedIn[0].part ? { ...row, madeOf: { ...row.madeOf, script: undefined } } : row)))).not.toEqual([]);
    // The rising water's row is a built row now, and no row of the escape is left that reads a stand-in with no made file: the broken copy that turned the
    // rising row to built (a row that reads built with no made file) is the row withheld above, caught in those words. And the rising water's row read as
    // the stand-in it was, while the escape draws it as a built sheet, is caught.
    expect(builtFaults(onDisk.parts.map((row) => (row.id === rising.part ? { ...row, state: standInRow.state, madeOf: { ...row.madeOf, by: standInRow.madeOf.by } } : row)))).not.toEqual([]);
    const waits = onDisk.parts.find((row) => handedIn.some((r) => r.part === row.id) && !builtStates.includes(row.state));
    expect(waits).toBeDefined();
    expect(builtFaults(onDisk.parts.map((row) => (row.id === waits!.id ? { ...row, madeOf: { ...row.madeOf, script: onDisk.parts.find((r) => r.madeOf.script)!.madeOf.script } } : row)))).not.toEqual([]);
    // Red, the other way: the look has the row and draws the grit, and the grit's row read as the stand-in it was is caught; and so is the grit's row where it
    // names a script, as a water's is.
    expect(builtFaults(onDisk.parts.map((row) => (row.id === grit.part ? { ...row, state: standInRow.state, madeOf: { ...row.madeOf, by: standInRow.madeOf.by } } : row)))).toEqual([`${grit.part}: the look draws it by a line of its own and its row does not read built by code with no script`]);
    expect(builtFaults(onDisk.parts.map((row) => (row.id === grit.part ? { ...row, madeOf: { ...row.madeOf, script: onDisk.parts.find((r) => r.madeOf.script)!.madeOf.script } } : row)))).toEqual([`${grit.part}: the look draws it by a line of its own and its row does not read built by code with no script`]);
    // The dressing (the torrents through the hall's side walls) is the escape's own too, and no thing of the layout
    // (./made.ts): its row stands after the escape's other own parts, and it has no stand-in to be drawn at rest.
    const own = [rising, swamp, ...bake.dressing.map((d) => ({ part: d.part, name: d.name, method: rising.method })), grit];
    const asked = partRows(sources, UNIT, own) as { parts: { id: string }[] };
    // Each water's row, built as a sheet of water, is read here as the row it began as too (the water turned back), and so is the grit's, built by code under
    // the look's row: the layout's list is held as before.
    const file: { unit: string; parts: { id: string }[] } = { ...onDisk, parts: onDisk.parts.map((row) => (handedIn.some((r) => r.part === row.id) || builtAlone.includes(row.id) || lookDrawn.includes(row.id) ? asked.parts.find((a) => a.id === row.id) ?? row : row)) };
    // The list with everything of the escape in it: the first slot that has the wave in the scene.
    const list = drawing.draw({ ...at(board.carried[0]), boatM: 0 }, 0, world);
    expect(partsFaults(sources, UNIT, file, list, own)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(1) }, list, own)).not.toEqual([]);
    // The rising water and the swamp over the sunk temple are parts of the escape's own, and a file without the row of either is caught.
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(0, -1) }, list, own)).not.toEqual([]);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.filter((row) => (row as { id: string }).id !== rising.part) }, list, own)).not.toEqual([]);
  });
});

/**
 * The rising water as it is drawn at a slot: where the walk is handed water, one sheet with its top at the slot's
 * surface, over every room of the escape; where it is handed none, no sheet.
 */
function risingFaults(list: DrawList, slot: EscapeSlot): string[] {
  const faults: string[] = [];
  // The rising water is handed in as a built sheet (the deputy's note n4056 of Dec 11, 2026, 2:31 AM MT): a sheet of it in either kind is read here,
  // and one that is no built sheet with the flag false is a fault.
  const sheets = list.flatMap((t) => ((t.is === 'standin' || t.is === 'water') && t.part === rising.part ? [t] : []));
  const handed = waterOf(slot, world);
  if (sheets.length !== handed.length) return [`${sheets.length} sheets of rising water are drawn, and the walk is handed ${handed.length}`];
  for (const sheet of sheets) {
    if (sheet.shape.kind !== 'water') { faults.push('the rising water is drawn as no sheet of water'); continue; }
    if (sheet.is !== 'water' || sheet.standIn !== false) faults.push('the rising water is drawn as no built sheet of water');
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
    expect(risingFaults(drawing.draw(risen, 0, world).filter((t) => !((t.is === 'standin' || t.is === 'water') && t.part === rising.part)), risen)).not.toEqual([]);
    // And the sheet as it was drawn: the stand-in sheet `risingOf` gives, in the built sheet's place.
    expect(risingFaults([...drawing.draw(risen, 0, world).filter((t) => !(t.is === 'water' && t.part === rising.part)), ...risingOf(risen, world)], risen)).not.toEqual([]);
    expect(risingFaults(drawing.draw(risen, 0, world), mechanism.rest(world))).not.toEqual([]);
  });
});

describe('the side passage and the cell in the escape (world/layout.json, the escape\'s changes for the flooded room)', () => {
  /** The areas of the temple beside the rooms of the way out: they go down whole, and no water of the escape starts in them. */
  const beside = underWater(world).filter((a) => !rooms.some((r) => r.area.id === a.id));
  /** The states in which the water of the room that an area beside opens from stands: the room whose bounds it touches. */
  const touching = (a: FarArea): typeof states => states.filter((s) => {
    const room = rooms[roomAt(world, s.id)];
    if (!room) return false;
    const [b, r] = [boundsOf(a), boundsOf(room.area)];
    return b.max[0] >= r.min[0] && b.min[0] <= r.max[0] && b.max[2] >= r.min[2] && b.min[2] <= r.max[2];
  });
  /** What is wrong with the water over the areas beside the rooms: the walk is handed none over one, a floor of one stands dry, or the drawn sheet does not reach over it. */
  const besideFaults = (handedAt: (slot: EscapeSlot) => ReturnType<typeof waterOf>): string[] => {
    const faults: string[] = [];
    for (const a of beside) {
      const b = boundsOf(a);
      for (const state of touching(a)) {
        const slot = at(state.id);
        const handed = handedAt(slot);
        const over = handed.some((w) => w.shape.kind === 'box' && [0, 2].every((k) => w.shape.centre[k] - (w.shape as { size: number[] }).size[k] / 2 <= b.min[k] + 1e-9 && w.shape.centre[k] + (w.shape as { size: number[] }).size[k] / 2 >= b.max[k] - 1e-9));
        if (!over) faults.push(`${state.id}: the walk is handed no water over the whole of "${a.name}"`);
        const floors = world.ground.floors.filter((f) => f.shape.kind === 'box' && f.shape.centre[0] > b.min[0] && f.shape.centre[0] < b.max[0] && f.shape.centre[2] > b.min[2] && f.shape.centre[2] < b.max[2]);
        if (floors.length === 0) faults.push(`"${a.name}" has no floor to stand under water`);
        const surface = Math.max(...handed.map((w) => topOf(w.shape)));
        for (const f of floors) if (!(topOf(f.shape) < surface)) faults.push(`${state.id}: the floor "${f.id}" of "${a.name}" stands dry, its top at ${topOf(f.shape)} with the water at ${surface}`);
      }
    }
    return faults;
  };
  it('are under the water of the flooded room: the walk is handed it over the whole of them, and every floor of theirs stands under its surface', () => {
    expect(beside.map((a) => a.unit)).toEqual(sinkingOf(world).whole.filter((unit) => !rooms.some((r) => r.area.unit === unit)));
    expect(beside.length).toBeGreaterThan(0);
    for (const a of beside) expect(touching(a).length, a.name).toBeGreaterThan(0);
    expect(besideFaults((slot) => waterOf(slot, world))).toEqual([]);
    // The drawn sheet is the water the walk is handed: it reaches over them too.
    for (const a of beside) for (const state of touching(a)) {
      const [sheet] = risingOf(at(state.id), world);
      const xs = sheet.shape.kind === 'water' ? sheet.shape.outline.map((q) => sheet.pose.p[0] + q[0]) : [];
      const zs = sheet.shape.kind === 'water' ? sheet.shape.outline.map((q) => sheet.pose.p[2] + q[1]) : [];
      const b = boundsOf(a);
      expect([Math.min(...xs) <= b.min[0] + 1e-9, Math.max(...xs) >= b.max[0] - 1e-9, Math.min(...zs) <= b.min[2] + 1e-9, Math.max(...zs) >= b.max[2] - 1e-9], `${state.id}, ${a.name}`).toEqual([true, true, true, true]);
    }
  });
  it('fail on a broken copy: water over the rooms of the way out alone, and water left as high as it stood in the room on the way in', () => {
    const alone = besideFaults((slot) => waterOf(slot, world, rooms.map((r) => r.area)));
    expect(alone.length).toBeGreaterThan(0);
    expect(alone.some((f) => f.includes('is handed no water over the whole of'))).toBe(true);
    // The room's own water on the way in (world/layout.json, the room's `water_level_y`) leaves the cell's floor dry.
    const wayIn = (slot: EscapeSlot): number => rooms[slot.water].area.water_level_y ?? slot.surfaceYM;
    const low = besideFaults((slot) => waterOf({ ...slot, surfaceYM: wayIn(slot) }, world));
    expect(low.length).toBeGreaterThan(0);
    expect(low.every((f) => f.includes('stands dry'))).toBe(true);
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
function standingFaults(sys: System<EscapeSlot>, list: readonly (typeof rooms)[number][] = rooms, waits = false): string[] {
  const faults: string[] = [];
  const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
  const times = sources.config.walk.build.escapeWaterStandingTimes;
  for (const room of list) {
    // He stands a little way into the room from its point, along the way out.
    const stand = pointAlong(way, alongOfWay(room.point) + sources.config.walk.bodyWidthM);
    // `waits`: he waits on the very point he is put back to, in the state the row leads to.
    let state = waits ? stateAt(room.back, room.point, w) : stateAt(room.rising[0], stand, w);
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
  it('gets a walker too who waits on the point a room puts him back to, in the state the row leads to: at the altar and at the stair\'s top as in the other rooms', () => {
    // Some room's point lies in a state of its own, outside every state of the obstacle: the wait there is what this holds.
    expect(rooms.some((room) => !room.rising.includes(room.back))).toBe(true);
    expect(standingFaults(system, rooms, true)).toEqual([]);
  });
  it('fails on a broken copy: a water that rises only in the states of the obstacle, as the blockout had it', () => {
    const idle = { ...system, step: (slot: EscapeSlot, tick: Parameters<typeof system.step>[1]) => { const next = system.step(slot, tick); const room = rooms[next.water]; return room && !room.rising.includes(tick.table().at) ? { ...next, surfaceYM: slot.surfaceYM } : next; } };
    const faults = standingFaults(idle, rooms, true);
    expect(faults).not.toEqual([]);
    // Every room it fails in is one whose point lies in a state outside the obstacle's.
    expect(faults.every((fault) => rooms.some((room) => fault.startsWith(`${room.id}:`) && !room.rising.includes(room.back)))).toBe(true);
  });
  it('fails on a broken copy: a water that never rises, and one that is not put back', () => {
    expect(standingFaults({ ...system, step: (slot, tick) => ({ ...system.step(slot, tick), surfaceYM: slot.surfaceYM }) }, rooms.slice(0, 1))).not.toEqual([]);
    expect(standingFaults({ ...system, putBack: (slot) => slot }, rooms.slice(0, 1))).not.toEqual([]);
  });
});

describe('the water at the tick the walker himself comes into a room (the lead\'s rulings of Dec 3, 2026, 10:04 and 11:18 AM MT)', () => {
  const EPS = 1e-9;
  const climbMps = (sources.config.units as unknown as Record<string, { build: { sheetClimbMps: number } }>)[UNIT].build.sheetClimbMps;
  const times = sources.config.walk.build.escapeWaterStandingTimes;
  /** The rows by which a walker himself comes out of one room's states, or out of none, into another room's. */
  const comings = world.table.areas.flatMap((a) => a.acts).filter((r) => r.by === BY_WALKER && roomAt(world, r.to) >= 0 && roomAt(world, r.to) !== roomAt(world, r.from));
  /**
   * What is wrong with the water when a walker who stood in a row's own state comes into its room, the water
   * having stood at several heights before: the one sheet does not move at the coming, up or down; where it stood
   * below the lower of the room's floor and the room's own height it is set to climb there, at the mean speed of
   * the config or a tick's rounding under it, and has no climb otherwise; and its rise from there is set so that
   * the climb and the rise together take a standing walker the config's times the room's time. With no room
   * before, it starts at the room's own height or at the floor, whichever is lower.
   */
  const comingFaults = (mech: typeof mechanism): string[] => {
    const faults: string[] = [];
    for (const row of comings) {
      const room = rooms[roomAt(world, row.to)];
      const before = rooms[roomAt(world, row.from)];
      const start = Math.min(room.floorYM, room.fromYM);
      const eyes = room.floorYM + sources.config.walk.eyeHeightM;
      const stoodAt = before ? [before.fromYM, (before.fromYM + room.floorYM) / 2, room.floorYM, (room.floorYM + room.fromYM) / 2, room.fromYM, room.fromYM + sources.config.walk.eyeHeightM] : [undefined];
      for (const stood of stoodAt) {
        const slot = stood === undefined ? at(row.from) : { ...at(row.from), surfaceYM: stood };
        const after = follow(mech, slot, world, row.to);
        const name = `${row.id}, the water at ${stood ?? 'no height'} before`;
        if (after.water !== roomAt(world, row.to)) { faults.push(`${name}: the water is not the room's`); continue; }
        if (stood === undefined) { if (Math.abs(after.surfaceYM - start) > EPS) faults.push(`${name}: it starts at ${after.surfaceYM}, not at ${start}`); }
        else {
          if (after.surfaceYM < stood - EPS) faults.push(`${name}: it falls to ${after.surfaceYM}`);
          if (after.surfaceYM > stood + EPS) faults.push(`${name}: it stands at ${after.surfaceYM} at once`);
        }
        const from = stood ?? start;
        const to = Math.max(from, start);
        if (to > from + EPS) {
          const seconds = after.climbTicks / hz;
          if (!(after.climbTicks > 0) || Math.abs(after.climbFromYM - from) > EPS || Math.abs(after.climbToYM - to) > EPS || after.climbedTicks !== 0) faults.push(`${name}: it does not climb from ${from} to ${to}`);
          else if ((to - from) / seconds > climbMps + EPS || (to - from) / (seconds - 1 / hz) < climbMps - EPS) faults.push(`${name}: it climbs at ${(to - from) / seconds} m/s, not at ${climbMps}`);
        } else if (after.climbTicks !== 0 || after.climbedTicks !== 0) faults.push(`${name}: it climbs, and stood at ${from}, not below ${start}`);
        const whole = after.climbTicks / hz + (after.riseMps > 0 ? (eyes - to) / after.riseMps : Infinity);
        if (eyes > to + EPS && Math.abs(whole - times * room.seconds) > 1e-6) faults.push(`${name}: a walker who stands is reached after ${whole} s, not after ${times * room.seconds} s`);
        if (eyes <= to + EPS && after.riseMps !== 0) faults.push(`${name}: it rises, and stands over the eyes of the room's point`);
      }
    }
    return faults;
  };
  it('goes on from where it stood, moves at once nowhere, never falls, climbs to the room\'s floor where it stood below it, and rises from there so that a standing walker has twice the room\'s time, the climb included', () => {
    expect(comings.length).toBe(rooms.length);
    // Some room's own height lies above the floor of its point: there the sheet would stand at once.
    expect(rooms.some((room) => room.fromYM > room.floorYM)).toBe(true);
    for (const room of rooms) expect(room.floorYM, room.id).toBe(room.point[1]);
    expect(climbMps).toBeGreaterThan(0);
    expect(comingFaults(mechanism)).toEqual([]);
    const tick = world.tickSeconds;
    const room = { fromYM: 1, floorYM: 0, seconds: 10 };
    expect(comeInto(world, room).surfaceYM).toBe(0);
    expect(comeInto(world, room).climbTicks).toBe(0);
    expect(comeInto(world, room, -1)).toMatchObject({ surfaceYM: -1, climbFromYM: -1, climbToYM: 0, climbedTicks: 0, climbTicks: Math.ceil(1 / (climbMps * tick)) });
    expect(comeInto(world, room, 2)).toMatchObject({ surfaceYM: 2, climbTicks: 0, riseMps: 0 });
    expect(comeInto(world, { fromYM: -1, floorYM: 0, seconds: 10 }, -2)).toMatchObject({ surfaceYM: -2, climbToYM: -1 });
    // The ease: from 0 to 1, never back, and no tick faster than its named peak.
    expect(eased(0)).toBe(0);
    expect(eased(1)).toBe(1);
    for (let n = 1; n <= 100; n += 1) { const step = eased(n / 100) - eased((n - 1) / 100); expect(step).toBeGreaterThan(0); expect(step).toBeLessThanOrEqual(EASE_PEAK / 100 + 1e-12); }
  });
  it('fails on a broken copy: a water at the floor at once, as it stood before the ruling of 11:18; one at the room\'s own height at once; one that falls; one with no climb, which leaves the room dry; and one that rises at the room\'s rate of a preset', () => {
    type On = Parameters<typeof mechanism.on>;
    const broken = (change: (next: EscapeSlot, room: (typeof rooms)[number], slot: EscapeSlot) => EscapeSlot) => ({ ...mechanism, on: (slot: EscapeSlot, row: On[1], w: World) => { const next = mechanism.on(slot, row, w); return next.water >= 0 && next.water !== slot.water ? change(next, rooms[next.water], slot) : next; } });
    const hall = (fault: string): boolean => comings.some((row) => rooms[roomAt(world, row.to)].fromYM > rooms[roomAt(world, row.to)].floorYM && fault.startsWith(row.id));
    const atFloor = comingFaults(broken((next, room, slot) => ({ ...next, surfaceYM: Math.max(slot.water < 0 ? -Infinity : slot.surfaceYM, Math.min(room.floorYM, room.fromYM)) })));
    expect(atFloor.some((fault) => fault.includes('at once') && hall(fault))).toBe(true);
    const atOnce = comingFaults(broken((next, room) => ({ ...next, surfaceYM: room.fromYM })));
    expect(atOnce.some((fault) => fault.includes('at once') && hall(fault))).toBe(true);
    expect(comingFaults(broken((next, room) => ({ ...next, surfaceYM: Math.min(room.floorYM, room.fromYM) }))).some((fault) => fault.includes('it falls'))).toBe(true);
    expect(comingFaults(broken((next) => ({ ...next, climbTicks: 0 }))).some((fault) => fault.includes('does not climb') && hall(fault))).toBe(true);
    expect(comingFaults(broken((next) => ({ ...next, climbTicks: next.climbTicks * 2 }))).some((fault) => fault.includes('it climbs at'))).toBe(true);
    expect(comingFaults(broken((next, room) => ({ ...next, riseMps: room.riseMps }))).some((fault) => fault.includes('a walker who stands is reached after'))).toBe(true);
  });
  it('still starts from the room\'s own height, with the room\'s own rise and no climb, where the room is made at once: at a preset and after a set-back (the tests of the standing walker hold the set-back)', () => {
    for (const room of rooms) for (const state of [room.back, ...room.rising]) {
      expect(at(state).surfaceYM, state).toBe(room.fromYM);
      expect(at(state).riseMps, state).toBe(room.riseMps);
      expect(at(state).climbTicks, state).toBe(0);
    }
  });
});

describe('the water as a walker walks from room to room on the site, and stands still from his coming in', () => {
  const climbMps = (sources.config.units as unknown as Record<string, { build: { sheetClimbMps: number } }>)[UNIT].build.sheetClimbMps;
  const times = sources.config.walk.build.escapeWaterStandingTimes;
  /** The ticks the sheet's climb to a room's floor takes from a height it stood at: none where it stood at the floor or over it. */
  const climbTicksFrom = (room: (typeof rooms)[number], stoodYM: number): number => Math.max(0, Math.ceil((Math.min(room.floorYM, room.fromYM) - stoodYM) / (climbMps / hz)));
  /**
   * A walker who goes the layout's way out from the point of the room before to a room's point and a body's
   * length on, or who stands still from the tick he comes into the room until he is set back: tick by tick the
   * state of the table, the water's height, the height of his feet and of his eyes; and the tick he came in at.
   * Given a share of his speed, he goes on at that share from his coming in to a body's width before the end of
   * the room's stretch of the way out; `reached` says that he came there.
   */
  function goesInto(sys: System<EscapeSlot>, room: (typeof rooms)[number], before: (typeof rooms)[number], stands = false, slowly?: number, by: readonly (readonly number[])[] = []): { at: string[]; surface: number[]; feet: number[]; eyes: number[]; setBacks: string[]; cameIn: number; reached: boolean } {
    const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
    const still = stillInputs(w);
    let state = stateAt(before.back, before.point, w);
    const [from, to] = [alongOf(way, before.point), slowly === undefined ? alongOf(way, room.point) + sources.config.walk.bodyWidthM * 2 : room.endM - sources.config.walk.bodyWidthM];
    const stops = [...way.filter((p) => alongOf(way, p) > from + 1e-9 && alongOf(way, p) < to - 1e-9), ...by, pointAlong(way, to)];
    const shown = { at: [state.walker.table.at], surface: [slotOf<EscapeSlot>(state, UNIT).surfaceYM], feet: [state.walker.feet[1]], eyes: [state.walker.head.p[1]], setBacks: [] as string[], cameIn: -1, reached: false };
    const bound = Math.round(2 * before.seconds * hz) + (slowly === undefined ? 0 : Math.ceil((2 * room.seconds * hz) / slowly));
    const inRoom = (): boolean => roomAt(world, state.walker.table.at) === rooms.indexOf(room);
    const step = (move: ReturnType<typeof moveToward>): void => {
      const stepped = stepState(w, state, { ...still, move });
      state = stepped.state;
      shown.setBacks.push(...stepped.events.flatMap((e) => (e.kind === 'setBack' ? [e.id] : [])));
      shown.at.push(state.walker.table.at);
      shown.surface.push(slotOf<EscapeSlot>(state, UNIT).surfaceYM);
      shown.feet.push(state.walker.feet[1]);
      shown.eyes.push(state.walker.head.p[1]);
      if (shown.cameIn < 0 && inRoom()) shown.cameIn = shown.at.length - 1;
    };
    for (const stop of stops) {
      for (let n = 0; n < bound && !(stands && shown.cameIn >= 0) && shown.setBacks.length === 0 && Math.hypot(state.walker.feet[0] - stop[0], state.walker.feet[2] - stop[2]) > 1e-6; n += 1) step(moveToward(w, state, still, [stop[0], stop[2]], shown.cameIn >= 0 && slowly !== undefined ? slowly : 1));
    }
    const last = stops[stops.length - 1];
    shown.reached = Math.hypot(state.walker.feet[0] - last[0], state.walker.feet[2] - last[2]) <= 1e-6;
    if (stands) for (let n = 0; n < 2 * times * room.seconds * hz && shown.setBacks.length === 0; n += 1) step(still.move);
    // Who walks on stands at the end for as long as the sheet's climb takes, so that the whole of it is shown.
    else if (shown.cameIn >= 0 && slowly === undefined) for (let n = climbTicksFrom(room, shown.surface[shown.cameIn]) + 1 - (shown.surface.length - 1 - shown.cameIn); n > 0; n -= 1) step(still.move);
    return shown;
  }
  /** The most the sheet may rise in one tick: the fastest tick of its eased climb, which is over every room's rise. */
  const most = (EASE_PEAK * climbMps) / hz;
  /**
   * What is wrong with it: he is set back; he never comes into the room; the water falls; the sheet moves at
   * once, by more than the fastest tick of its climb; or, where it stood below the room's start, it is not there
   * when the climb's ticks are over.
   */
  function sheetFaults(sys: System<EscapeSlot>): string[] {
    const faults: string[] = [];
    for (const [i, room] of rooms.entries()) {
      if (i === 0) continue;
      const shown = goesInto(sys, room, rooms[i - 1]);
      if (shown.setBacks.length > 0) faults.push(`${room.id}: he is set back on the way in`);
      if (shown.cameIn < 0) { faults.push(`${room.id}: he never comes into the room`); continue; }
      for (let n = 1; n < shown.surface.length; n += 1) {
        if (shown.surface[n] < shown.surface[n - 1] - 1e-12) faults.push(`${room.id}, tick ${n}: the water falls from ${shown.surface[n - 1]} to ${shown.surface[n]}`);
        if (shown.surface[n] > shown.surface[n - 1] + most + 1e-9) faults.push(`${room.id}, tick ${n} (${shown.at[n]}): the sheet moves at once, from ${shown.surface[n - 1].toFixed(3)} to ${shown.surface[n].toFixed(3)}`);
      }
      const start = Math.min(room.floorYM, room.fromYM);
      const stood = shown.surface[shown.cameIn];
      const after = shown.cameIn + climbTicksFrom(room, stood) + 1;
      if (stood < start && !(shown.surface[after] >= start - 1e-9)) faults.push(`${room.id}: the sheet stood at ${stood.toFixed(3)} when he came in and is not at ${start} when its climb is over, but at ${shown.surface[after].toFixed(3)}`);
    }
    return faults;
  }
  /** What is wrong with a walker who stands still from his coming in: he is not set back at about the config's times the room's time, the climb included. */
  function standsFaults(sys: System<EscapeSlot>, list: readonly (typeof rooms)[number][]): string[] {
    const faults: string[] = [];
    for (const room of list) {
      const shown = goesInto(sys, room, rooms[rooms.indexOf(room) - 1], true);
      const want = times * room.seconds * hz;
      if (shown.cameIn < 0) { faults.push(`${room.id}: he never comes into the room`); continue; }
      const got = shown.at.length - 1 - shown.cameIn;
      if (shown.setBacks.length === 0) faults.push(`${room.id}: he stands ${got} ticks from his coming in and is not set back`);
      else if (Math.abs(got - want) > want * ABOUT) faults.push(`${room.id}: he is set back ${got} ticks after his coming in, not at about ${Math.round(want)}`);
    }
    return faults;
  }
  /** How many times as long as a standing walker has a slow walker takes through a room, at the least: he goes at one over this and the config's times of his speed. */
  const SLOW_TIMES = 2;
  const slow = 1 / (SLOW_TIMES * times);
  /**
   * What is wrong with a walker who keeps moving toward the way out from his coming in, slowly (kit/02-SUBJECT.md,
   * How danger works: "a walker who keeps moving toward the way out is not caught, however slowly he goes"): he is
   * set back; he does not come to the end of the room's stretch; the water comes over his eyes; or he was through
   * before a walker who stands would have been caught, so that the walk showed nothing.
   */
  function slowFaults(sys: System<EscapeSlot>, list: readonly (typeof rooms)[number][]): string[] {
    const faults: string[] = [];
    for (const room of list) {
      const shown = goesInto(sys, room, rooms[rooms.indexOf(room) - 1], false, slow, room === laneRoom ? lane : []);
      if (shown.cameIn < 0) { faults.push(`${room.id}: he never comes into the room`); continue; }
      const took = shown.at.length - 1 - shown.cameIn;
      if (shown.setBacks.length > 0) faults.push(`${room.id}: he is set back ${took} ticks after his coming in, and kept moving`);
      else if (!shown.reached) faults.push(`${room.id}: he does not come to the end of the room's stretch in ${took} ticks`);
      else if (took <= times * room.seconds * hz) faults.push(`${room.id}: he is through in ${took} ticks, before a standing walker is caught`);
      const under = shown.surface.findIndex((y, n) => n >= shown.cameIn && y >= shown.eyes[n]);
      if (under >= 0) faults.push(`${room.id}, tick ${under}: the water stands at ${shown.surface[under].toFixed(3)}, over his eyes at ${shown.eyes[under].toFixed(3)}`);
    }
    return faults;
  }
  /** "About" the planning number: within this share of it. */
  const ABOUT = 0.02;
  /** The rooms whose floor and own height both lie above the height the room before starts from: the sheet stands below the floor when he comes in, and climbs. */
  const climbed = rooms.filter((room, i) => i > 0 && Math.min(room.floorYM, room.fromYM) > rooms[i - 1].fromYM);
  it('moves at once nowhere and never falls, into every room after the first, and is at the room\'s floor when its climb is over', { timeout: 300000 }, () => {
    expect(rooms.length).toBeGreaterThan(1);
    expect(climbed.length).toBeGreaterThan(0);
    expect(sheetFaults(system)).toEqual([]);
  });
  it('fails on a broken copy: a water that stands at the room\'s own height at once when he comes in, as the blockout had it; one at the floor at once; and one with no climb', { timeout: 300000 }, () => {
    type Step = Parameters<typeof system.step>;
    const atOnce = { ...system, step: (slot: EscapeSlot, tick: Step[1]) => { const next = system.step(slot, tick); return next.water >= 0 && next.water !== slot.water ? { ...next, surfaceYM: rooms[next.water].fromYM } : next; } };
    expect(sheetFaults(atOnce).some((fault) => fault.includes('at once'))).toBe(true);
    const atFloor = { ...system, step: (slot: EscapeSlot, tick: Step[1]) => { const next = system.step(slot, tick); return next.water >= 0 && next.water !== slot.water ? { ...next, surfaceYM: Math.max(next.surfaceYM, Math.min(rooms[next.water].floorYM, rooms[next.water].fromYM)) } : next; } };
    expect(sheetFaults(atFloor).some((fault) => fault.includes('at once'))).toBe(true);
    const noClimb = { ...system, step: (slot: EscapeSlot, tick: Step[1]) => { const next = system.step(slot, tick); return next.water >= 0 && next.water !== slot.water ? { ...next, climbTicks: 0 } : next; } };
    expect(sheetFaults(noClimb).some((fault) => fault.includes('when its climb is over'))).toBe(true);
  });
  it('sets back a walker who stands still from his coming into a room at about twice the room\'s time, the climb included, in every room after the first (kit/02-SUBJECT.md, How danger works)', { timeout: 300000 }, () => {
    expect(standsFaults(system, rooms.slice(1))).toEqual([]);
  });
  // The log run's dead logs hang and lie across the middle line of the way out, and a walker who goes straight at
  // them is stopped by the first he meets (measured by code, Dec 3, 2026: he stands from z -7.41 on, before the
  // log at z -6.4). Addendum 008, rule 12, has them passed in the lane on the side of the gap: beside the solids
  // that stand at the left of the logs' stretch, as the far half's walk goes it (src/scenes/logrun/walk.test.ts).
  type Box = Extract<Shape, { kind: 'box' }>;
  const hung = (logs.moving?.(makeState(world, seed, UNIT).slots[LOGRUN] as never, 0, world)?.shapes ?? []).filter((m) => m.solid).map((m) => m.shape).filter((x): x is Box => x.kind === 'box');
  const [zNear, zFar] = [Math.max(...hung.map((x) => x.centre[2] + x.size[2] / 2)), Math.min(...hung.map((x) => x.centre[2] - x.size[2] / 2))];
  const clear = sources.config.walk.bodyWidthM / 2 + sources.config.walk.bodyWidthM / 20;
  const leftFaces = world.ground.solids.map((x) => x.shape).filter((x): x is Box => x.kind === 'box' && x.centre[0] < 0 && x.centre[2] - x.size[2] / 2 < zNear && x.centre[2] + x.size[2] / 2 > zFar - (zNear - zFar) / 2 && topOf(x) > 0 && bottomOf(x) < sources.config.walk.eyeHeightM).map((x) => x.centre[0] + x.size[0] / 2);
  const laneX = Math.max(...leftFaces) + clear;
  const lane = [[laneX, 0, zFar - (zNear - zFar) / 4], [laneX, 0, zNear + clear]];
  /** The room whose stretch of the way out holds the logs. */
  const laneRoom = rooms.find((room) => alongOf(way, room.point) < alongOf(way, [0, 0, zFar]) && room.endM > alongOf(way, [0, 0, zNear]));
  const slowRooms = rooms.slice(1);
  it('never catches a walker who keeps moving toward the way out from his coming in, at a share of his speed at which he takes longer than a standing walker has, in every room after the first, the log run by the lane beside its dead logs', { timeout: 600000 }, () => {
    expect(slowRooms.length).toBeGreaterThan(0);
    expect(hung.length).toBeGreaterThan(0);
    expect(laneRoom).toBe(rooms[rooms.length - 1]);
    expect(climbed.every((room) => slowRooms.includes(room))).toBe(true);
    expect(slowFaults(system, slowRooms)).toEqual([]);
  });
  it('fails on a broken copy: a water that rises at its rate whether he moves or not', { timeout: 600000 }, () => {
    type Step = Parameters<typeof system.step>;
    const deaf = { ...system, step: (slot: EscapeSlot, tick: Step[1]) => { const next = system.step(slot, tick); return next.water >= 0 && next.water === slot.water ? { ...next, surfaceYM: Math.max(next.surfaceYM, slot.surfaceYM + slot.riseMps * tick.world.tickSeconds) } : next; } };
    expect(slowFaults(deaf, climbed.slice(0, 1))).not.toEqual([]);
    // In the log run too, where he goes by the lane.
    expect(slowFaults(deaf, rooms.slice(-1))).not.toEqual([]);
  });
  it('fails on a broken copy: a water that rises from the floor at the rate of the room made at once, as it stood before the ruling of 11:18', { timeout: 300000 }, () => {
    type Step = Parameters<typeof system.step>;
    const slow = { ...system, step: (slot: EscapeSlot, tick: Step[1]) => { const next = system.step(slot, tick); return next.water >= 0 && next.water !== slot.water ? { ...next, riseMps: rooms[next.water].riseMps } : next; } };
    expect(standsFaults(slow, climbed.slice(0, 1))).not.toEqual([]);
  });
  /** How many times as long as the room's own rise takes the walker who turned back is given before he counts as not caught. */
  const TURN_TIMES = 2;
  /** The rooms whose way back leads up out of their water: the point of the room before lies over the room's own. */
  const turnedHigh = rooms.filter((room, i) => i > 0 && rooms[i - 1].point[1] > room.point[1]);
  /**
   * What is wrong with a walker who turns back (kit/03-METHOD.md, Rooms that break, the verification test: "One
   * turns back, and is caught and set back to that room's point"): he comes into the room and two bodies' widths
   * on, then goes the way back to the point of the room before and stands where he comes to. He is set back on
   * the way in; he never comes into the room; he does not get back at all, so that the walk showed nothing; he is
   * not set back; or he is set back to another point than the room's he came into.
   */
  function turnsFaults(sys: System<EscapeSlot>, list: readonly (typeof rooms)[number][]): { faults: string[]; caughtAfter: number[] } {
    const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
    const still = stillInputs(w);
    const faults: string[] = [];
    const caughtAfter: number[] = [];
    for (const room of list) {
      const before = rooms[rooms.indexOf(room) - 1];
      let state = stateAt(before.back, before.point, w);
      const [from, to] = [alongOf(way, before.point), alongOf(way, room.point) + sources.config.walk.bodyWidthM * 2];
      const out = [...way.filter((p) => alongOf(way, p) > from + 1e-9 && alongOf(way, p) < to - 1e-9), pointAlong(way, to)];
      const setBacks: { id: string; point: readonly number[] }[] = [];
      let [cameIn, ticks] = [false, 0];
      const step = (move: ReturnType<typeof moveToward>): void => {
        const stepped = stepState(w, state, { ...still, move });
        state = stepped.state;
        ticks += 1;
        setBacks.push(...stepped.events.flatMap((e) => (e.kind === 'setBack' ? [{ id: e.id, point: e.point }] : [])));
        cameIn ||= roomAt(world, state.walker.table.at) === rooms.indexOf(room);
      };
      const bound = Math.round(2 * before.seconds * hz);
      const goes = (stops: readonly (readonly number[])[]): void => {
        for (const stop of stops) for (let n = 0; n < bound && setBacks.length === 0 && Math.hypot(state.walker.feet[0] - stop[0], state.walker.feet[2] - stop[2]) > 1e-6; n += 1) step(moveToward(w, state, still, [stop[0], stop[2]], 1));
      };
      goes(out);
      if (setBacks.length > 0) { faults.push(`${room.id}: he is set back on the way in`); continue; }
      if (!cameIn) { faults.push(`${room.id}: he never comes into the room`); continue; }
      const [turnedAt, turnedM] = [ticks, alongOf(way, state.walker.feet)];
      goes([...out.slice(0, -1).reverse(), before.point]);
      const backM = turnedM - alongOf(way, state.walker.feet);
      // He stands for as long as the room's own rise takes, twice over, from where the sheet stands when he has
      // come back to the eyes of a walker on the highest floor of the way between the two points.
      const highest = Math.max(before.point[1], room.point[1], ...out.map((p) => p[1])) + sources.config.walk.eyeHeightM;
      const stoodYM = slotOf<EscapeSlot>(state, UNIT).surfaceYM;
      for (let n = Math.ceil((TURN_TIMES * (highest - stoodYM)) / (room.riseMps / hz)); n > 0 && setBacks.length === 0; n -= 1) step(still.move);
      caughtAfter.push(ticks - turnedAt);
      if (setBacks.length === 0 && !(backM >= sources.config.walk.bodyWidthM)) faults.push(`${room.id}: he gets back ${backM.toFixed(3)} m and no further`);
      if (setBacks.length === 0) faults.push(`${room.id}: he turns back and is not set back in ${ticks - turnedAt} ticks`);
      else if (setBacks[0].id !== room.id || setBacks[0].point.some((v, n) => v !== room.point[n])) faults.push(`${room.id}: he is set back to ${setBacks[0].id}, not to the room's point`);
    }
    return { faults, caughtAfter };
  }
  it('sets back a walker who turns back after his coming into a room, to that room\'s point, in every room after the first (kit/03-METHOD.md, Rooms that break)', { timeout: 600000 }, () => {
    const got = turnsFaults(system, rooms.slice(1));
    expect(got.faults).toEqual([]);
    expect(got.caughtAfter.length).toBe(rooms.length - 1);
    expect(turnedHigh.length).toBeGreaterThan(0);
  });
  it('fails on a broken copy: a water that holds while he is behind the point of the room he came into', { timeout: 600000 }, () => {
    type Step = Parameters<typeof system.step>;
    const holds = { ...system, step: (slot: EscapeSlot, tick: Step[1]) => { const next = system.step(slot, tick); const room = rooms[next.water]; return room && next.water === slot.water && alongOf(way, tick.walker.feet) < alongOf(way, room.point) ? { ...next, surfaceYM: slot.surfaceYM } : next; } };
    expect(turnsFaults(holds, turnedHigh).faults.join('\n')).toMatch(/is not set back/);
  });
});

describe('two rows of the table taken in one tick', () => {
  const rows = world.table.areas.flatMap((a) => a.acts);
  /** Each row by which a walker himself comes into another room, with a row of his own that leads to its state. */
  const pairs = rows.filter((r) => r.by === BY_WALKER && roomAt(world, r.to) >= 0 && roomAt(world, r.to) !== roomAt(world, r.from)).flatMap((second) => rows.filter((first) => first.by === BY_WALKER && first.to === second.from && first.from !== second.to).map((first) => ({ first, second })));
  /** The most the sheet moves in a tick: the fastest tick of its climb, twice over for the tick's own rise. */
  const most = (2 * EASE_PEAK * (sources.config.units as unknown as Record<string, { build: { sheetClimbMps: number } }>)[UNIT].build.sheetClimbMps) / hz;
  /**
   * What is wrong when the system's step finds the table two rows on, the second a coming into a room: the sheet
   * is not the room's; it stands at once above where it stood (or, with no water before, above the lower of the
   * room's floor and its own height); it falls; or a block that starts to fall at one of the rows is down at once.
   */
  function twoFaults(sys: System<EscapeSlot>): { faults: string[]; looked: number } {
    const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
    const faults: string[] = [];
    let looked = 0;
    for (const { first, second } of pairs) {
      const room = rooms[roomAt(world, second.to)];
      const behind = slotAt(mechanism, world, seed, first.from);
      const placed = stateAt(second.to, room.point, w);
      const after = slotOf<EscapeSlot>(stepState(w, { ...placed, slots: { ...placed.slots, [UNIT]: behind } } as WorldState, stillInputs(w)).state, UNIT);
      const name = `${first.id} and ${second.id} in one tick`;
      if (after.water !== rooms.indexOf(room)) { faults.push(`${name}: the water is not the room's`); continue; }
      looked += 1;
      const stood = behind.water < 0 ? Math.min(room.floorYM, room.fromYM) : behind.surfaceYM;
      if (after.surfaceYM > stood + most) faults.push(`${name}: the sheet stands at ${after.surfaceYM.toFixed(3)} at once, from ${stood.toFixed(3)}`);
      if (after.surfaceYM < stood - 1e-9) faults.push(`${name}: the sheet falls from ${stood.toFixed(3)} to ${after.surfaceYM.toFixed(3)}`);
      after.fell.forEach((part, n) => { if (!behind.fell.includes(part) && after.fallen[n] >= 1) faults.push(`${name}: ${part} is down at once`); });
    }
    return { faults, looked };
  }
  it('takes each row as it happens: the sheet moves at once nowhere and never falls, and no block is down at once', () => {
    expect(pairs.length).toBeGreaterThan(0);
    const got = twoFaults(system);
    expect(got.faults).toEqual([]);
    expect(got.looked).toBe(pairs.length);
  });
  it('fails on a broken copy: a step that has the second row behind it, as it stood before', () => {
    const behindIt = { ...system, step: (slot: EscapeSlot, tick: Parameters<typeof system.step>[1]) => system.step(follow(mechanism, slot, tick.world, tick.table().at), tick) };
    expect(twoFaults(behindIt).faults.join('\n')).toMatch(/at once/);
  });
});

describe('the sheet kept at the round door (the lead\'s ruling of Dec 3, 2026, 11:58 AM MT)', () => {
  const through = shutRows(world).through;
  const last = rooms.length - 1;
  /** A row the walker takes himself from the state outside the gap, into a state with no water of a room. */
  const further = actsFrom(world.table, through.to).find((row) => row.by === BY_WALKER && roomAt(world, row.to) < 0);
  /**
   * What is wrong with it: through the gap the sheet is not kept as it stood, or is drawn no more; a further row
   * outside ends it; a slot made at once outside the door keeps one; or a set-back leaves it kept, where the
   * room he is put back to starts from its own height.
   */
  function keptFaults(on: typeof mechanism.on, putBack: NonNullable<typeof system.putBack>): string[] {
    const faults: string[] = [];
    const made = slotAt(mechanism, world, seed, through.from);
    const inside = { ...made, surfaceYM: (made.surfaceYM + rooms[last].floorYM + sources.config.walk.eyeHeightM) / 2 };
    const out = on(inside, through, world);
    if (!out.kept || out.water !== inside.water || out.surfaceYM !== inside.surfaceYM) faults.push('through the gap: the sheet is not kept as it stood');
    if (waterOf(out, world).length !== waterOf(inside, world).length) faults.push('through the gap: the sheet is drawn no more');
    if (further) {
      const on2 = on({ ...out, at: further.from }, further, world);
      if (!on2.kept || on2.water !== inside.water || on2.surfaceYM !== inside.surfaceYM) faults.push(`${further.id}: a further row outside the door ends the kept sheet`);
    }
    const atOnce = slotAt({ ...mechanism, on }, world, seed, through.to);
    if (atOnce.kept || atOnce.water >= 0) faults.push('made at once outside the door: a sheet is kept');
    const state = makeState(world, seed, UNIT);
    const back = putBack({ ...out, kept: true, at: through.to }, { world, seed, tick: 0, before: state, walker: { ...state.walker, feet: [...rooms[last].point] }, row: { id: rooms[last].id, to: rooms[last].back, point: rooms[last].point } } as never) as EscapeSlot;
    if (back.kept || back.water !== last || back.surfaceYM !== rooms[last].fromYM) faults.push(`behind a set-back: kept ${back.kept}, water ${back.water}, at ${back.surfaceYM}`);
    return faults;
  }
  it('is kept as it stood when he takes the row through the gap himself, over a further row outside too; is not there in a slot made at once outside; and is dropped behind a set-back', () => {
    expect(rooms[last].back).not.toBe(through.to);
    expect(further).toBeDefined();
    expect(waterOf(slotAt(mechanism, world, seed, through.from), world).length).toBeGreaterThan(0);
    expect(keptFaults(mechanism.on, system.putBack!)).toEqual([]);
  });
  it('fails on a broken copy: a sheet gone at the gap; one that a further row ends; one kept in a slot made at once; one that a set-back leaves kept', () => {
    const gone: typeof mechanism.on = (slot, row, w) => { const next = mechanism.on(slot, row, w); return next.kept ? { ...next, kept: false, water: -1, surfaceYM: 0 } : next; };
    expect(keptFaults(gone, system.putBack!).join('\n')).toMatch(/not kept as it stood/);
    const ended: typeof mechanism.on = (slot, row, w) => { const next = mechanism.on(slot, row, w); return row.id !== through.id && next.kept ? { ...next, kept: false, water: -1, surfaceYM: 0 } : next; };
    expect(keptFaults(ended, system.putBack!).join('\n')).toMatch(/a further row outside the door ends the kept sheet/);
    const always: typeof mechanism.on = (slot, row, w) => { const next = mechanism.on(slot, row, w); return row.id === through.id && slot.water >= 0 ? { ...next, kept: true, water: slot.water, surfaceYM: slot.surfaceYM } : next; };
    expect(keptFaults(always, system.putBack!).join('\n')).toMatch(/made at once outside the door/);
    expect(keptFaults(mechanism.on, (slot) => slot).join('\n')).toMatch(/behind a set-back/);
  });
});

describe('the eyes ahead that the water\'s ceiling is held under (the lead\'s ruling of Dec 3, 2026, 10:04 AM MT)', () => {
  const below = sources.config.walk.build.escapeWaterHeldBelowEyesM;
  const eyes = sources.config.walk.eyeHeightM;
  /** The rooms whose way goes down ahead of their point by more than the water is held under the eyes: there a ceiling under his eyes now would give way. */
  const down = rooms.filter((room) => lowestBetween(way, alongOf(way, room.point), room.endM) < room.point[1] - below);

  /**
   * A walker who waits on a room's point until the water stands at the ceiling of the lowest floor ahead, and then
   * keeps going along the layout's way to the end of the room's stretch: the ticks he waited, whether he came
   * there, the set-backs, and the water's height tick by tick as he goes.
   */
  function waitsAndGoes(sys: System<EscapeSlot>, room: (typeof rooms)[number]): { waited: number; reached: boolean; setBacks: string[]; surface: number[]; over: number[] } {
    const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
    const still = stillInputs(w);
    const bound = Math.round(2 * sources.config.walk.build.escapeWaterStandingTimes * room.seconds * hz);
    let state = stateAt(room.back, room.point, w);
    const ceiling = eyesAhead(w, room, alongOf(way, room.point), state.walker.head.p[1] - state.walker.feet[1]) - below;
    let waited = 0;
    for (; waited < bound; waited += 1) {
      const next = stepState(w, state, still).state;
      if (!(slotOf<EscapeSlot>(next, UNIT).surfaceYM < ceiling)) break;
      state = next;
    }
    const shown = { waited, reached: false, setBacks: [] as string[], surface: [slotOf<EscapeSlot>(state, UNIT).surfaceYM], over: [state.walker.head.p[1] - slotOf<EscapeSlot>(state, UNIT).surfaceYM] };
    const from = alongOf(way, room.point);
    const stops = [...way.filter((p) => alongOf(way, p) > from + 1e-9 && alongOf(way, p) < room.endM - 1e-9), pointAlong(way, room.endM)];
    const away = (stop: readonly number[]): number => Math.hypot(state.walker.feet[0] - stop[0], state.walker.feet[2] - stop[2]);
    for (const stop of stops) {
      for (let n = 0; n < bound && away(stop) > 1e-6; n += 1) {
        const stepped = stepState(w, state, { ...still, move: moveToward(w, state, still, [stop[0], stop[2]]) });
        state = stepped.state;
        shown.setBacks.push(...stepped.events.flatMap((e) => (e.kind === 'setBack' ? [e.id] : [])));
        shown.surface.push(slotOf<EscapeSlot>(state, UNIT).surfaceYM);
        shown.over.push(state.walker.head.p[1] - slotOf<EscapeSlot>(state, UNIT).surfaceYM);
      }
    }
    shown.reached = away(stops[stops.length - 1]) <= 1e-6;
    return shown;
  }
  const fell = (surface: readonly number[]): number => surface.filter((y, i) => i > 0 && y < surface[i - 1] - 1e-12).length;

  it('is the lowest height of the layout\'s way from where he is to the end of the room\'s stretch, with his eyes as high over it as over his feet', () => {
    for (const [i, room] of rooms.entries()) {
      const from = alongOf(way, room.point);
      // The stretch ends where the next room's water takes over: at that room's point; the last room's at a point of the way in it.
      expect(room.endM, room.id).toBeGreaterThan(from);
      if (rooms[i + 1]) expect(room.endM, room.id).toBeCloseTo(alongOf(way, rooms[i + 1].point), 9);
      // The lowest of the way between, found here by going along it in small steps.
      let low = Infinity;
      for (let d = from; d <= room.endM; d += 0.01) low = Math.min(low, pointAlong(way, d)[1]);
      low = Math.min(low, pointAlong(way, room.endM)[1]);
      expect(eyesAhead(world, room, from, eyes), room.id).toBeLessThanOrEqual(low + eyes + 1e-9);
      expect(eyesAhead(world, room, from, eyes), room.id).toBeGreaterThan(low + eyes - rise);
      // From the end of the stretch on it is his eyes where he is.
      expect(eyesAhead(world, room, room.endM, eyes), room.id).toBeCloseTo(pointAlong(way, room.endM)[1] + eyes, 9);
      expect(eyesAhead(world, room, room.endM + 1, eyes), room.id).toBeCloseTo(pointAlong(way, room.endM + 1)[1] + eyes, 9);
    }
    // Some room's way goes down ahead of its point: there the eyes ahead are lower than the eyes on the point.
    expect(down.length).toBeGreaterThan(0);
    for (const room of down) expect(eyesAhead(world, room, alongOf(way, room.point), eyes)).toBeLessThan(room.point[1] + eyes - below);
    // A line of its own: down, up and down again.
    const line = [[0, 0, 0], [0, -2, 4], [0, 1, 8], [0, -1, 12]];
    expect(lowestBetween(line, 0, 12)).toBe(-2);
    expect(lowestBetween(line, 5, 12)).toBeCloseTo(-1.25, 9);
    expect(lowestBetween(line, 8, 10)).toBeCloseTo(0, 9);
    expect(lowestBetween(line, 2, 2)).toBeCloseTo(-1, 9);
    expect(lowestBetween(line, 6, 2)).toBeCloseTo(-0.5, 9);
  });
  it('lets the water never fall on a walker who waited on a room\'s point and then goes down the way: he comes to the end of the stretch, is not set back, and keeps his eyes over it', { timeout: 300000 }, () => {
    for (const room of down) {
      const shown = waitsAndGoes(system, room);
      expect(shown.waited, room.id).toBeGreaterThan(0);
      expect(shown.reached, room.id).toBe(true);
      expect(shown.setBacks, room.id).toEqual([]);
      expect(shown.surface.length, room.id).toBeGreaterThan(hz);
      expect(fell(shown.surface), `${room.id}: ticks in which the water fell`).toBe(0);
      expect(Math.min(...shown.over), room.id).toBeGreaterThanOrEqual(below - 1e-9);
    }
  });
  it('fails on a broken copy: a system that hands in no eyes ahead, as before the ruling, has the water fall before him', { timeout: 300000 }, () => {
    const blind = { ...system, step: (slot: EscapeSlot, tick: Parameters<typeof system.step>[1]) => {
      const next = system.step(slot, tick);
      const room = rooms[next.water];
      if (!room || next.water !== slot.water || !risesAt(room, tick.table().at)) return next;
      // The rule of before the ruling, carried here whole and by no call of the walk: the ceiling is under his eyes
      // now, and where the way takes his eyes down to the water it gives way.
      const eyes = tick.walker.head.p[1];
      const risen = slot.surfaceYM + room.riseMps * tick.world.tickSeconds;
      const held = eyes - below;
      const kept = Math.max(slot.surfaceYM, Math.min(risen, held));
      return { ...next, surfaceYM: !(next.alongM - slot.alongM > 0) ? risen : kept < eyes ? kept : held };
    } };
    expect(fell(waitsAndGoes(blind, down[0]).surface)).toBeGreaterThan(0);
  });
});

describe('the blocks of the hall', () => {
  const blocks = travellers(world).filter((t) => t.inRoom >= 0);
  /** The rows of the table at which blocks start to fall: the acts that set off the mechanism the table gives a length. */
  const fallStarts = world.table.areas.flatMap((a) => a.acts).filter((r) => fallActs(world).includes(r.id));
  const fallFaults = (mech: typeof mechanism): string[] => {
    const faults: string[] = [];
    for (const state of states) {
      const slot = slotAt(mech, world, seed, state.id);
      for (const b of blocks) {
        // They fall at the act by which the table sets their fall off, into their room, and lie fallen in every state of the way after it.
        const way = fallStarts.some((row) => roomAt(world, row.to) === b.inRoom && states.findIndex((s) => s.id === row.to) <= states.indexOf(state) && wayPasses(state.id, row.to));
        if (slot.fell.includes(b.thing.part) !== way) faults.push(`${state.id}: "${b.thing.name}" ${way ? 'has not fallen' : 'has fallen'}`);
      }
    }
    return faults;
  };
  it('hang until the act by which the table sets their fall off, into their room, and lie fallen from then on, at every state of the table for the area', () => {
    expect(blocks.length).toBe(1);
    expect(fallFaults(mechanism)).toEqual([]);
    expect(states.some((s) => at(s.id).fell.length > 0) && states.some((s) => at(s.id).fell.length === 0)).toBe(true);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    expect(fallFaults({ ...mechanism, on: (slot) => slot })).not.toEqual([]);
  });
  const seconds = (sources.config.units as unknown as Record<string, { build: { blockFallSeconds: number } }>)[UNIT].build.blockFallSeconds;
  const hall = states.find((s) => at(s.id).fell.length > 0)!;
  const into = world.table.areas.flatMap((a) => a.acts).find((r) => r.to === hall.id && r.by === BY_WALKER)!;
  /** The slot of a walker who stood in the state before the hall and has come into it. */
  const entered = (): EscapeSlot => ({ ...mechanism.on(at(into.from), into, world), at: into.to });
  /** The ticks a resting walker in the hall sees the blocks fall for, from a slot; and what was wrong on the way. */
  function fall(from: EscapeSlot): { ticks: number; faults: string[] } {
    const room = rooms[roomAt(world, hall.id)];
    let s = stateAt(hall.id, room.point);
    s = { ...s, slots: { ...s.slots, [UNIT]: { ...from, alongM: alongOf(way, room.point) } } } as unknown as WorldState;
    const faults: string[] = [];
    const b = blocks[0];
    let ticks = 0;
    let last = travelBy(slotOf<EscapeSlot>(s, UNIT), world, b)[1];
    while (slotOf<EscapeSlot>(s, UNIT).fallen.some((f) => f < 1) && ticks < 100 * hz) {
      s = stepState(world, s, stillInputs(world)).state;
      ticks += 1;
      const by = travelBy(slotOf<EscapeSlot>(s, UNIT), world, b)[1];
      if (!(by < last)) faults.push(`tick ${ticks}: the blocks did not fall on (${last} to ${by})`);
      last = by;
    }
    const end = holeOver(b) - b.thing.solid.centre[1] + b.thing.solid.travel![1];
    if (Math.abs(last - end) > 1e-9) faults.push(`the blocks end ${last} m from their place in the layout, and the layout's travel from the roof's hole ends ${end} m from it`);
    return { ticks, faults };
  }
  it('fall by the tick in the seconds the config gives the whole of the layout\'s travel, from the tick he comes into the hall; a slot made at a later state has them fallen', () => {
    expect(seconds).toBeGreaterThan(0);
    expect(entered().fallen).toEqual([0]);
    const fell = fall(entered());
    expect(fell.faults).toEqual([]);
    expect(fell.ticks).toBe(Math.round(seconds * hz));
    expect(at(hall.id).fallen).toEqual([1]);
  });
  /** What is wrong with where a block is drawn, at every state of the table: on the way in not at all; in the escape once, in the roof's hole until its fall is set off and on the room's floor once fallen. */
  function placeFaults(draw: (slot: EscapeSlot) => DrawList): string[] {
    const faults: string[] = [];
    const firstOwn = everyState.findIndex((s) => s.id === states[0].id);
    everyState.forEach((state, i) => {
      const slot = at(state.id);
      for (const b of blocks) {
        const drawn = draw(slot).filter((t) => t.is === 'standin' && t.part === b.thing.part);
        if (i < firstOwn) { if (drawn.length > 0) faults.push(`${state.id}: "${b.thing.name}" is drawn on the way in`); continue; }
        if (drawn.length !== 1) { faults.push(`${state.id}: "${b.thing.name}" is drawn ${drawn.length} times`); continue; }
        const y = drawn[0].is === 'standin' ? drawn[0].pose.p[1] : NaN;
        const want = slot.fell.includes(b.thing.part) ? rooms[b.inRoom].area.floor_y! : holeOver(b);
        if (Math.abs(y - want) > 1e-9) faults.push(`${state.id}: "${b.thing.name}" stands with its middle at y ${y}, not at ${want}`);
      }
    });
    return faults;
  }
  it('are not in the scene on the way in, stand in the hole of the roof from the escape\'s first state until their fall is set off, and fall from there by the layout\'s travel to the room\'s floor, through the layout\'s place at half (the lead\'s ruling of Dec 3, 2026, 3:06 PM MT)', () => {
    const b = blocks[0];
    const c = b.thing.solid.centre;
    // By the layout's own numbers: the hole's underside is the underside of the vault's crown; the travel from it ends on the room's floor; the layout's place is half-way.
    const crown = Math.min(...rooms[b.inRoom].area.solids.filter((s) => s.kind === KIND.ceiling && s.size !== undefined && s.centre[1] > c[1] && Math.abs(c[0] - s.centre[0]) <= s.size[0] / 2).map((s) => s.centre[1] - s.size![1] / 2));
    expect(holeOver(b)).toBeCloseTo(crown, 9);
    expect(holeOver(b) + b.thing.solid.travel![1]).toBeCloseTo(rooms[b.inRoom].area.floor_y!, 9);
    expect(holeOver(b) - c[1]).toBeCloseTo(-b.thing.solid.travel![1] / 2, 9);
    expect(placeFaults((slot) => drawing.draw(slot, 0, world))).toEqual([]);
    // Half-way down it stands at the layout's place.
    const half = { ...entered(), fallen: [1 / 2] };
    expect(travelBy(half, world, b).map((v) => Math.abs(v) < 1e-9)).toEqual([true, true, true]);
  });
  it('fail on a broken copy: a block drawn on the way in; one that hangs at the layout\'s place before its fall and ends under the floor, as it was built; one left in the roof', () => {
    const real = (slot: EscapeSlot): DrawList => drawing.draw(slot, 0, world);
    const isBlock = (t: DrawList[number]): boolean => t.is === 'standin' && blockParts.includes(t.part);
    expect(placeFaults((slot) => (real(slot).some(isBlock) ? real(slot) : [...real(slot), ...real(at(states[0].id)).filter(isBlock)]))).not.toEqual([]);
    const off = holeOver(blocks[0]) - blocks[0].thing.solid.centre[1];
    const asBuilt = (slot: EscapeSlot): DrawList => real(slot).map((t) => (isBlock(t) && t.is === 'standin' ? { ...t, pose: { ...t.pose, p: [t.pose.p[0], t.pose.p[1] - off, t.pose.p[2]] } } : t));
    const found = placeFaults(asBuilt);
    expect(found.some((f) => f.includes(`at y ${blocks[0].thing.solid.centre[1]},`))).toBe(true);
    expect(found.some((f) => f.includes(`at y ${blocks[0].thing.solid.centre[1] + blocks[0].thing.solid.travel![1]},`))).toBe(true);
    expect(placeFaults((slot) => real({ ...slot, fell: [], fallen: [] }))).not.toEqual([]);
  });
  it('fail on a broken copy: blocks that lie fallen at once, as the blockout had them', () => {
    expect(fall({ ...entered(), fallen: [1] }).ticks).not.toBe(Math.round(seconds * hz));
  });
  /** The table's own rows for the fall: the mechanisms of the area that it gives a length, and the acts that set them off. */
  const fallRows = (world.table.areas.find((a) => a.area === area.id)?.mechanisms ?? []).filter((m) => m.lastsSeconds !== undefined);
  const setOff = fallRows.flatMap((m) => m.setOffBy);
  /** What is wrong with where the blocks start: they start at an act the table does not name for it, or not at one it names. */
  const startFaults = (mech: typeof mechanism): string[] => {
    const faults: string[] = [];
    for (const row of world.table.areas.flatMap((a) => a.acts)) {
      const before = slotAt(mech, world, seed, row.from);
      const starts = mech.on(before, row, world).fell.length > before.fell.length;
      if (starts !== setOff.includes(row.id)) faults.push(`${row.id}: the blocks ${starts ? 'start to fall, and the table names no fall for the act' : 'do not start to fall, and the table sets their fall off by the act'}`);
    }
    return faults;
  };
  it('start to fall at the acts by which the table sets off the mechanism it gives the seconds of their fall, and at no other act of the table', () => {
    expect(fallRows.map((m) => m.lastsSeconds)).toEqual([seconds]);
    expect(setOff.length).toBeGreaterThan(0);
    expect(setOff).toContain(into.id);
    expect(startFaults(mechanism)).toEqual([]);
  });
  it('fail on a broken copy: blocks that never start, and blocks that start as soon as he comes to the place their room sets him back to, as the blockout had them', () => {
    const never: typeof mechanism = { ...mechanism, on: (slot, row, w) => ({ ...mechanism.on(slot, row, w), fell: [], fallen: [] }) };
    expect(startFaults(never)).toEqual(setOff.map((id) => `${id}: the blocks do not start to fall, and the table sets their fall off by the act`));
    const early: typeof mechanism = {
      ...mechanism,
      on: (slot, row, w) => {
        const next = mechanism.on(slot, row, w);
        const falls = blocks.filter((b) => b.inRoom === roomAt(w, row.to) && !next.fell.includes(b.thing.part)).map((b) => b.thing.part);
        return falls.length === 0 ? next : { ...next, fell: [...next.fell, ...falls], fallen: [...next.fallen, ...falls.map(() => 0)] };
      },
    };
    expect(startFaults(early).some((f) => f.includes('names no fall'))).toBe(true);
    expect(fallFaults(early)).not.toEqual([]);
  });

  // What a block meets (the lead's note n2440 of Dec 4, 2026, point 5; the walk's row marked `cuesAtEvents`): the
  // cue of a block that breaks on the floor, or of one that falls into water, at the tick it lands, from the place of contact.
  const landCues = fallCues(world);
  /** One tick of a fall watched in the hall: the escape's slot before and after it, and the cues of a block that lands given in it, each with who gave it. */
  interface LandFrame { was: EscapeSlot; now: EscapeSlot; cues: { cue: string; from: string; p?: readonly number[] }[] }
  /** A walker who rests at the hall's point while the blocks fall from a slot, and a second more: every tick of it. */
  function landing(sys: System<EscapeSlot>, slot: EscapeSlot): LandFrame[] {
    const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
    const room = rooms[roomAt(world, hall.id)];
    let s = stateAt(hall.id, room.point, w);
    s = { ...s, slots: { ...s.slots, [UNIT]: { ...slot, alongM: alongOf(way, room.point) } } } as unknown as WorldState;
    const frames: LandFrame[] = [];
    for (let i = 0; i < Math.round(seconds * hz) + hz; i += 1) {
      const was = slotOf<EscapeSlot>(s, UNIT);
      const stepped = stepState(w, s, stillInputs(w));
      s = stepped.state;
      frames.push({ was, now: slotOf<EscapeSlot>(s, UNIT), cues: stepped.events.flatMap((e) => (e.kind === 'cue' && Object.values(landCues).includes(e.cue) ? [{ cue: e.cue, from: e.from, ...(e.p ? { p: e.p } : {}) }] : [])) });
    }
    return frames;
  }
  /** The top of the sheet over a block's place with a slot, or nothing where no water stands there. */
  const sheetOver = (slot: EscapeSlot, b: (typeof blocks)[number]): number => Math.max(-Infinity, ...waterOf(slot, world).filter((w) => w.shape.kind === 'box' && Math.abs(b.thing.solid.centre[0] - w.shape.centre[0]) <= w.shape.size[0] / 2 && Math.abs(b.thing.solid.centre[2] - w.shape.centre[2]) <= w.shape.size[2] / 2).map((w) => topOf(w.shape)));
  /** Where the layout's travel of a block ends, and how high it stands with a slot. */
  const endOf = (b: (typeof blocks)[number]): number => holeOver(b) + b.thing.solid.travel![1];
  const heightOf = (slot: EscapeSlot, b: (typeof blocks)[number]): number => b.thing.solid.centre[1] + travelBy(slot, world, b)[1];
  /** What is wrong with the cues of a watched fall: a cue of a block given by another than the escape, a block that gives none or more than one, the wrong one of the two, the wrong tick, or the wrong place. */
  function landFaults(frames: LandFrame[], falling = true): string[] {
    const faults: string[] = [];
    const given = frames.flatMap((f, tick) => f.cues.map((c) => ({ ...c, tick })));
    for (const c of given) if (c.from !== UNIT) faults.push(`${c.cue} was given by ${c.from} at tick ${c.tick}`);
    const own = given.filter((c) => c.from === UNIT);
    if (!falling) return own.length === 0 ? faults : [...faults, `${own.length} cues were given, and no block was falling`];
    if (own.length !== blocks.length) faults.push(`${own.length} cues were given for ${blocks.length} blocks`);
    for (const b of blocks) {
      const end = endOf(b);
      // Into water: the first tick after which it is not over a sheet that stands over the floor under it. On the floor: the tick its fall ends.
      const wet = frames.findIndex((f) => sheetOver(f.now, b) > end && heightOf(f.now, b) <= sheetOver(f.now, b));
      const dry = frames.findIndex((f) => f.now.fallen[f.now.fell.indexOf(b.thing.part)] === 1);
      const want = wet >= 0 && wet <= dry ? { cue: landCues.water, tick: wet, y: sheetOver(frames[wet].now, b) } : { cue: landCues.floor, tick: dry, y: end };
      const got = own.find((c) => c.tick === want.tick);
      if (!got) { faults.push(`"${b.thing.name}": no cue at tick ${want.tick}, where it lands`); continue; }
      if (got.cue !== want.cue) faults.push(`"${b.thing.name}": ${got.cue} at tick ${want.tick}, and it meets ${want.cue === landCues.water ? 'water' : 'the floor'}`);
      const at = [b.thing.solid.centre[0] + b.thing.solid.travel![0], want.y, b.thing.solid.centre[2] + b.thing.solid.travel![2]];
      if (got.p === undefined || got.p.some((v, k) => Math.abs(v - at[k]) > 1e-9)) faults.push(`"${b.thing.name}": its cue is heard from ${JSON.stringify(got.p)}, and it lands at ${JSON.stringify(at)}`);
    }
    return faults;
  }
  /** The slot of a walker who has come into the hall with a sheet standing so far over its floor, neither climbing nor made at once. */
  const NO_CLIMB = { climbFromYM: 0, climbToYM: 0, climbTicks: 0, climbedTicks: 0 };
  const flooded = (overM: number): EscapeSlot => ({ ...entered(), water: roomAt(world, hall.id), surfaceYM: rooms[roomAt(world, hall.id)].area.floor_y! + overM, ...NO_CLIMB });
  const dryHall = (): EscapeSlot => ({ ...entered(), water: -1, surfaceYM: 0, riseMps: 0, ...NO_CLIMB });
  it('takes the two cues of a block that lands from the sound list by their names, each a cue of the row the walk leaves to the escape at its own events: E06 and E07 of the note', () => {
    expect(landCues).toEqual({ floor: 'E06', water: 'E07' });
    const left = world.table.areas.flatMap((a) => a.mechanisms).filter((m) => m.cuesAtEvents);
    expect(left.length).toBe(1);
    for (const id of Object.values(landCues)) { expect(sources.cues.map((c) => c.id)).toContain(id); expect(left[0].cues).toContain(id); }
    expect(sources.cues.find((c) => c.id === landCues.floor)!.name).toMatch(/floor/);
    expect(sources.cues.find((c) => c.id === landCues.water)!.name).toMatch(/water/);
  });
  it('fails on a broken copy: a table whose row no longer leaves its cues to the escape, and a sound list without the cue', () => {
    const unmarked = { ...world.table, areas: world.table.areas.map((a) => ({ ...a, mechanisms: a.mechanisms.map((m) => { const { cuesAtEvents: _mark, ...rest } = m; return rest; }) })) };
    expect(() => fallCues({ sources, table: unmarked })).toThrow(/leaves/);
    expect(() => fallCues({ sources: { ...sources, cues: sources.cues.filter((c) => c.id !== landCues.water) }, table: { ...world.table } })).toThrow(/no cue named/);
  });
  it('gives the cue of a block that breaks on the floor once, in the tick its fall ends, from where the layout\'s travel ends on the hall\'s floor, where no water stands over that floor; and none into water', () => {
    for (const from of [dryHall(), flooded(-0.5)]) {
      const frames = landing(system, from);
      expect(landFaults(frames)).toEqual([]);
      const given = frames.flatMap((f, tick) => f.cues.map((c) => ({ ...c, tick })));
      expect(given.map((c) => c.cue)).toEqual(blocks.map(() => landCues.floor));
      expect(given[0].tick).toBe(Math.round(seconds * hz) - 1);
      expect(given[0].p![1]).toBeCloseTo(rooms[blocks[0].inRoom].area.floor_y!, 9);
    }
  });
  it('gives the cue of a block that falls into water once, in the tick it goes from over the sheet to not over it, from the sheet\'s top there, where water stands over the floor; and none at the floor after it', () => {
    for (const overM of [0.05, 0.4, 1]) {
      const frames = landing(system, flooded(overM));
      expect(landFaults(frames)).toEqual([]);
      const given = frames.flatMap((f, tick) => f.cues.map((c) => ({ ...c, tick })));
      expect(given.map((c) => c.cue)).toEqual(blocks.map(() => landCues.water));
      const at = frames[given[0].tick];
      expect(heightOf(at.was, blocks[0])).toBeGreaterThan(sheetOver(at.was, blocks[0]));
      expect(heightOf(at.now, blocks[0])).toBeLessThanOrEqual(sheetOver(at.now, blocks[0]));
      expect(given[0].p![1]).toBeCloseTo(sheetOver(at.now, blocks[0]), 9);
      expect(given[0].tick).toBeLessThanOrEqual(Math.round(seconds * hz) - 1);
    }
    // A sheet that stands at the floor, or comes up with him as he comes in, is held to the same rule, whichever of the two the block then meets.
    for (const from of [flooded(0), entered()]) expect(landFaults(landing(system, from))).toEqual([]);
    // The deeper the water, the sooner it is met.
    const tickOf = (overM: number): number => landing(system, flooded(overM)).findIndex((f) => f.cues.length > 0);
    expect(tickOf(1)).toBeLessThan(tickOf(0.05));
  });
  it('gives none where the blocks lay fallen before the tick: a slot made at once in the hall, and one behind a set-back', () => {
    expect(landFaults(landing(system, at(hall.id)), false)).toEqual([]);
    expect(landFaults(landing(system, { ...flooded(0.4), fallen: entered().fallen.map(() => 1) }), false)).toEqual([]);
    expect(fallCuesBetween(at(hall.id), at(hall.id), world)).toEqual([]);
    expect(fallCuesBetween(at(states[0].id), at(states[0].id), world)).toEqual([]);
  });
  it('fails on a broken copy: a system that gives none; one that gives the cue as the fall starts, as the table had it at the act; one that gives the floor\'s cue into water; one that gives both into water; one that gives it in every tick of the fall; and one that gives it from the walker\'s feet', { timeout: 300000 }, () => {
    type Tick = Parameters<System<EscapeSlot>['step']>[1];
    type At = Parameters<Tick['cue']>[1];
    const own = Object.values(landCues);
    const with_ = (cue: (id: string, p: At | undefined, was: EscapeSlot, now: EscapeSlot, tick: Tick) => void, after?: (was: EscapeSlot, now: EscapeSlot, tick: Tick) => void): System<EscapeSlot> => ({
      ...system,
      step(slot, tick) {
        const held: [string, At | undefined][] = [];
        const next = system.step(slot, { ...tick, cue: (id: string, p?: At) => { if (own.includes(id)) held.push([id, p]); else tick.cue(id, p); } } as Tick);
        for (const [id, p] of held) cue(id, p, slot, next, tick);
        after?.(slot, next, tick);
        return next;
      },
    });
    const none = with_(() => undefined);
    expect(landFaults(landing(none, dryHall()))).not.toEqual([]);
    expect(landFaults(landing(none, flooded(0.4)))).not.toEqual([]);
    const atStart = with_(() => undefined, (was, _now, tick) => { if (was.fallen.some((f) => f === 0)) tick.cue(landCues.floor, [0, 0, 0]); });
    expect(landFaults(landing(atStart, dryHall()))).not.toEqual([]);
    const floorOnly = with_((_id, p, _was, _now, tick) => tick.cue(landCues.floor, p));
    expect(landFaults(landing(floorOnly, dryHall()))).toEqual([]);
    expect(landFaults(landing(floorOnly, flooded(0.4))).join()).toContain('and it meets water');
    const both = with_((id, p, _was, _now, tick) => tick.cue(id, p), (was, now, tick) => { if (was.fallen.some((f) => f < 1) && now.fallen.every((f) => f === 1)) tick.cue(landCues.floor, [0, 0, 0]); });
    expect(landFaults(landing(both, flooded(0.4))).join()).toContain('2 cues were given');
    const every = with_((id, p, _was, _now, tick) => tick.cue(id, p), (was, now, tick) => { if (was.fallen.some((f) => f < 1) && now.fallen.some((f) => f < 1)) tick.cue(landCues.floor, [0, 0, 0]); });
    expect(landFaults(landing(every, dryHall()))).not.toEqual([]);
    const feet = with_((id, _p, _was, _now, tick) => tick.cue(id, [tick.walker.feet[0], tick.walker.feet[1], tick.walker.feet[2]]));
    expect(landFaults(landing(feet, dryHall())).join()).toContain('is heard from');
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
    for (const r of actsFrom(world.table, s)) if (r.by === BY_WALKER && r.to !== through && !seen.has(r.to)) { seen.add(r.to); queue.push(r.to); }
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

describe('the one flat boat (the manager\'s ruling of Dec 3, 2026, 2:20 PM MT, in the lead\'s note of 2:24 PM MT)', () => {
  const isBoat = (t: DrawList[number]): boolean => t.is === 'standin' && t.part === boat.part;
  const drawnAt = (slot: EscapeSlot | undefined): DrawList => drawing.draw(slot, 0, world);
  /** The first state of the table the boat is at this end in: the first of the escape's own area. */
  const first = everyState.findIndex((s) => s.id === states[0].id);
  /** The rows of the table that lead into that state from a state outside the escape's area: the trigger. */
  const triggers = world.table.areas.flatMap((a) => a.acts).filter((r) => r.to === states[0].id && !states.some((s) => s.id === r.from));
  /** The views the config has judged, with the preset each is drawn at: the view's own state, or its unit where the unit is an area of the route. */
  const views = Object.entries((sources.config as unknown as { views: Record<string, { unit?: string; state?: { preset?: string } | null } | string> }).views)
    .flatMap(([id, v]) => (typeof v === 'object' && v !== null && typeof v.unit === 'string' ? [{ id, preset: v.state?.preset ?? v.unit }] : []))
    .filter((v) => v.preset.includes('.') || routeAreas(sources).some((a) => a.unit === v.preset));
  /**
   * What is wrong with where the boat is, at every state of the table: before the trigger nothing of it is in the
   * scene (not drawn, no floor of it and no step onto it handed to the walk, nothing of it for the feet to reach),
   * from the trigger on all of it is; and the same at every judged view's own state.
   */
  function sceneFaults(left: (slot: EscapeSlot) => boolean, draw: (slot: EscapeSlot | undefined) => DrawList = drawnAt, sys: System<EscapeSlot> = system, reach: (slot: EscapeSlot) => unknown[] = (slot) => reachOf(slot, world)): string[] {
    const faults: string[] = [];
    const check = (slot: EscapeSlot, want: boolean, where: string): void => {
      if (left(slot) !== want) faults.push(`${where}: the boat is read as ${want ? 'still at' : 'gone from'} the landing`);
      if (draw(slot).filter(isBoat).length !== (want ? 1 : 0)) faults.push(`${where}: the waiting boat is ${want ? 'not drawn' : 'drawn'}`);
      const floors = (sys.moving?.(slot, 0, world)?.floors ?? []).filter((f) => f.id.startsWith(boat.name));
      if ((floors.length > 0) !== want) faults.push(`${where}: ${floors.length} floors of the boat are handed to the walk`);
      if ((reach(slot).length > 0) !== want) faults.push(`${where}: the feet ${want ? 'cannot' : 'can'} reach the boat`);
    };
    everyState.forEach((state, i) => check(at(state.id), i >= first, state.id));
    for (const view of views) {
      const state = makeState(world, seed, view.preset);
      const slot = slotOf<EscapeSlot>(state, UNIT);
      check(slot, everyState.findIndex((s) => s.id === slot.at) >= first, `the view ${view.id}`);
    }
    return faults;
  }

  it('has one trigger, a row the table already has: the walker\'s act in the heart that leads into the first state of the escape, whose states are the table\'s last', () => {
    expect(first).toBeGreaterThan(0);
    expect(everyState.slice(first).map((s) => s.id)).toEqual(states.map((s) => s.id));
    expect(triggers.length).toBe(1);
    expect(triggers[0].by).toBe(BY_WALKER);
    expect(statesOf(world.table, sources, HEART).some((s) => s.id === triggers[0].from)).toBe(true);
    // The row starts in a state of the heart's own room, and neither end of the boat's way lies in that room, seen from above.
    const room = boundsOf(areaOf(sources, HEART));
    const within = (p: readonly number[]): boolean => p[0] >= room.min[0] && p[0] <= room.max[0] && p[2] >= room.min[2] && p[2] <= room.max[2];
    expect(within(boat.solid.centre)).toBe(false);
    expect(within(boat.line[0])).toBe(false);
  });
  it('is not in the scene at any state of the way in or at any judged view of it, and is from the trigger on: drawn once, its floor and its step under the walk, in reach of the feet', () => {
    expect(views.length).toBeGreaterThan(first > 0 ? 2 : 0);
    expect(views.some((v) => v.preset.includes('.'))).toBe(true);
    expect(sceneFaults((slot) => boatLeftLanding(slot, world))).toEqual([]);
    // No shape of the ground bears its name either: the ground stands in every state.
    expect(JSON.stringify(system.ground?.(sources)).includes(JSON.stringify(boat.name))).toBe(false);
    // The switch goes by the table's state alone, so the landing's folder reads the same answer in the same tick whatever else the slot holds.
    for (const state of everyState) {
      const other: EscapeSlot = { ...at(state.id), boatM: length, kept: true };
      expect(boatLeftLanding({ at: state.id }, world), state.id).toBe(boatLeftLanding(other, world));
    }
  });
  it('fails on a broken copy: a boat that waits in every state, as it was built; one a state early; one a state late; a floor left under the way in; a reach left; a switch that never falls', () => {
    const ok = (slot: EscapeSlot): boolean => boatLeftLanding(slot, world);
    const waiting = at(states[0].id);
    const always = (slot: EscapeSlot | undefined): DrawList => (drawnAt(slot).some(isBoat) ? drawnAt(slot) : [...drawnAt(slot), ...drawnAt(waiting).filter(isBoat)]);
    expect(sceneFaults(ok, always)).not.toEqual([]);
    expect(sceneFaults(ok, (slot) => (slot?.at === everyState[first - 1].id ? always(slot) : drawnAt(slot)))).not.toEqual([]);
    expect(sceneFaults(ok, (slot) => (slot?.at === states[0].id ? drawnAt(slot).filter((t) => !isBoat(t)) : drawnAt(slot)))).not.toEqual([]);
    expect(sceneFaults(ok, drawnAt, { ...system, moving: (slot, tick, w) => ({ ...system.moving!(slot, tick, w), floors: [boatFloor(slot, sources)] }) })).not.toEqual([]);
    expect(sceneFaults(ok, drawnAt, system, (slot) => reachOf({ ...slot, at: states[0].id }, world))).not.toEqual([]);
    expect(sceneFaults(() => false)).not.toEqual([]);
    expect(sceneFaults(() => true)).not.toEqual([]);
  });
});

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
      const others = actsFrom(world.table, state.id).filter((r) => r.by === BY_WALKER && r.thing !== undefined && !(r.verb === board.verb && r.thing === board.thing));
      for (const row of others) {
        expect(reachOf(at(state.id), world).some((r) => r.verb === row.verb && r.thing === row.thing), row.id).toBe(false);
        let s = stateAt(state.id, way[from - 4], own);
        const heard: string[] = [];
        for (let i = 0; i < 3; i += 1) { const stepped = stepState(own, s, { ...stillInputs(own), grip: { main: i % 2 === 0, other: i % 2 === 0 } }); s = stepped.state; heard.push(...acts(stepped.events)); }
        expect(heard, row.id).not.toContain(row.id);
      }
    }
    // The broken copy: a system that reports every act on a thing of the state it is in.
    const greedy: System<EscapeSlot> = { ...system, step: (slot, tick) => { for (const r of actsFrom(tick.world.table, tick.table().at)) if (r.by === BY_WALKER && r.thing !== undefined) tick.act({ verb: r.verb, thing: r.thing }); return system.step(slot, tick); } };
    const w = makeWorld(sources, [greedy as System]);
    const gap = world.table.areas.flatMap((a) => a.acts).find((r) => r.area === area.id && r.by === BY_WALKER && r.thing !== undefined && !(r.verb === board.verb && r.thing === board.thing))!;
    expect(acts(stepState(w, stateAt(gap.from, way[from - 4], w), stillInputs(w)).events)).toContain(gap.id);
  });
});

describe('the wave\'s three moments and their cues (addendum 009, rules 2 and 8; the walk\'s rows marked `cuesLater`)', () => {
  const ids = waveCues(world);
  const speed = (sources.config.units as unknown as Record<string, { build: { boatSpeedMps: number; boatSpeedMpsNote: string } }>)[UNIT].build;
  // Measured here from world/layout.json, and not through the system's own functions: the wave's front and the boat's two ends, in metres along the wave's travel, with the boat so many metres along its line and not turned.
  const frontAt = (boatM: number): number => alongWave(wave[0].thing.solid.centre) + halfWave(wave[0].thing.solid.size!) + (Math.hypot(travel[0], travel[2]) * boatM) / length;
  const endsAt = (boatM: number): [number, number] => {
    const to = pointAlong(boat.line, boatM);
    const middle = alongWave(added(boat.solid.centre, to.map((v, i) => v - boat.line[0][i])));
    return [middle - halfWave(boat.solid.size!), middle + halfWave(boat.solid.size!)];
  };
  /** The boat metre at which a thing first holds, found by halving between the two ends of the boat's line. */
  const firstMetre = (holds: (boatM: number) => boolean): number => {
    let [lo, hi] = [0, length];
    expect(holds(lo)).toBe(false);
    expect(holds(hi)).toBe(true);
    while (hi - lo > 1e-9) { const mid = (lo + hi) / 2; if (holds(mid)) hi = mid; else lo = mid; }
    return hi;
  };
  const meetsM = firstMetre((m) => frontAt(m) >= endsAt(m)[0]);
  const passedM = firstMetre((m) => frontAt(m) > endsAt(m)[1]);
  /** The numbers the layout's own note on the wave gives after the word "metre", as the manager measured them. */
  const said = [...((wave[0].thing.solid as { note?: string }).note ?? '').matchAll(/ metre (\d+\.\d+)/g)].map((m) => Number(m[1]));

  it('has the front meet the boat\'s temple-side end and leave its far end at the boat metres the layout\'s note on the wave names, measured from the layout by code', () => {
    expect(meetsM).toBeGreaterThan(0);
    expect(passedM).toBeGreaterThan(meetsM);
    expect(passedM).toBeLessThan(length);
    const digits = 2;
    expect(said.some((v) => Math.abs(v - meetsM) < 10 ** -digits / 2), `${meetsM} m in ${said.join(', ')}`).toBe(true);
    expect(said.some((v) => Math.abs(v - passedM) < 10 ** -digits / 2), `${passedM} m in ${said.join(', ')}`).toBe(true);
    // The system's own measure is the same one.
    for (const m of [0, meetsM, passedM, length / 2, length]) {
      expect(waveAt(m, world).frontM).toBeCloseTo(frontAt(m), 9);
      expect(waveAt(m, world).nearM).toBeCloseTo(endsAt(m)[0], 9);
      expect(waveAt(m, world).farM).toBeCloseTo(endsAt(m)[1], 9);
    }
    const step = 1e-6;
    expect(waveMoments(0, world)).toEqual([false, false, false]);
    expect(waveMoments(step, world)).toEqual([true, false, false]);
    expect(waveMoments(meetsM - step, world)).toEqual([true, false, false]);
    expect(waveMoments(meetsM + step, world)).toEqual([true, true, false]);
    expect(waveMoments(passedM - step, world)).toEqual([true, true, false]);
    expect(waveMoments(passedM + step, world)).toEqual([true, true, true]);
    expect(waveMoments(length, world)).toEqual([true, true, true]);
  });
  it('takes the cues from the walk\'s table: one for each moment, in the sound list\'s order, the cues of the rows the boarding sets off and the walk leaves to the escape', () => {
    expect(ids.length).toBe(waveMoments(0, world).length);
    expect(new Set(ids).size).toBe(ids.length);
    const inList = sources.cues.map((c) => c.id);
    expect(ids.every((id) => inList.includes(id))).toBe(true);
    expect(ids.map((id) => inList.indexOf(id))).toEqual([...ids.map((id) => inList.indexOf(id))].sort((a, b) => a - b));
    const rows = world.table.areas.flatMap((a) => a.mechanisms).filter((m) => m.cuesLater);
    expect(rows.flatMap((m) => m.cues ?? [])).toEqual(ids);
    expect(rows.every((m) => m.setOffBy.includes(board.act))).toBe(true);
  });
  /** What is wrong with the cues of a ride: a cue of the wave given by another than the escape, one given twice or never, or one given in another tick than that in which the boat carries him past its moment. */
  function cueFaults(sys: System<EscapeSlot>): string[] {
    const faults: string[] = [];
    const frames = ride(sys);
    const given = frames.flatMap((f, tick) => f.cues.filter((c) => ids.includes(c.cue)).map((c) => ({ ...c, tick })));
    for (const c of given) if (c.from !== UNIT) faults.push(`${c.cue} was given by ${c.from} at tick ${c.tick}`);
    const metres = [0, meetsM, passedM];
    const beyond = [(m: number) => m > 0, (m: number) => m >= meetsM, (m: number) => m > passedM];
    ids.forEach((id, i) => {
      const own = given.filter((c) => c.cue === id && c.from === UNIT);
      if (own.length !== 1) { faults.push(`${id} was given ${own.length} times`); return; }
      const [was, now] = [own[0].tick > 0 ? frames[own[0].tick - 1].slot.boatM : 0, frames[own[0].tick].slot.boatM];
      if (beyond[i](was) || !beyond[i](now)) faults.push(`${id} was given as the boat went from ${was} m to ${now} m, and its moment is at ${metres[i]} m`);
      if (own[0].p === undefined) faults.push(`${id} was given with no place`);
    });
    const order = given.filter((c) => c.from === UNIT).map((c) => c.cue);
    if (JSON.stringify(order) !== JSON.stringify(ids)) faults.push(`the cues came as ${order.join(', ')}, and the table has ${ids.join(', ')}`);
    return faults;
  }
  it('gives each cue once, in the tick the boat carries him past its moment: the first as the boat leaves the flight, in the tick of the boarding; the second as the front reaches the boat\'s temple-side end; the third as it has left the far end; and no other system gives one of them', () => {
    expect(cueFaults(system)).toEqual([]);
    const frames = ride(system);
    const first = frames.findIndex((f) => f.cues.some((c) => c.cue === ids[0]));
    expect(frames[first].acts).toContain(board.act);
    // The seconds are the metres at the config's speed: the front meets the boat so long after the boarding.
    const second = frames.findIndex((f) => f.cues.some((c) => c.cue === ids[1]));
    expect(Math.abs((second - first) / hz - meetsM / speed.boatSpeedMps)).toBeLessThanOrEqual(2 / hz);
    // The second is heard from the boat's temple-side end, where the front meets it; the others from the wave's middle.
    const at2 = frames[second].cues.find((c) => c.cue === ids[1])!.p!;
    expect(alongWave(at2)).toBeCloseTo(endsAt(frames[second].slot.boatM)[0], 9);
    const at1 = frames[first].cues.find((c) => c.cue === ids[0])!.p!;
    expect(alongWave(at1) + halfWave(wave[0].thing.solid.size!)).toBeCloseTo(frontAt(frames[first].slot.boatM), 9);
  });
  it('fails on a broken copy: a system that gives none; one that gives all three at the boarding, as the table had them before addendum 009; one that gives the second a second early; and one that gives the first in every tick', { timeout: 300000 }, () => {
    type Tick = Parameters<System<EscapeSlot>['step']>[1];
    type At = Parameters<Tick['cue']>[1];
    const with_ = (cue: (tick: Tick, was: number, now: number, give: (id: string, p?: At) => void) => (id: string, p?: At) => void, after?: (tick: Tick, was: number, now: number) => void): System<EscapeSlot> => ({
      ...system,
      step(slot, tick) {
        const held: [string, At | undefined][] = [];
        const next = system.step(slot, { ...tick, cue: (id: string, p?: At) => { held.push([id, p]); } } as Tick);
        const give = cue(tick, slot.boatM, next.boatM, (id, p) => tick.cue(id, p));
        for (const [id, p] of held) give(id, p);
        after?.(tick, slot.boatM, next.boatM);
        return next;
      },
    });
    expect(cueFaults(with_(() => () => undefined))).not.toEqual([]);
    expect(cueFaults(with_(() => () => undefined, (tick, was, now) => { if (was === 0 && now > 0) for (const id of ids) tick.cue(id, [0, 0, 0]); }))).not.toEqual([]);
    const early = meetsM - speed.boatSpeedMps;
    expect(cueFaults(with_((_tick, _was, _now, give) => (id, p) => { if (id !== ids[1]) give(id, p); }, (tick, was, now) => { if (was < early && now >= early) tick.cue(ids[1], [0, 0, 0]); }))).not.toEqual([]);
    expect(cueFaults(with_((_tick, _was, _now, give) => give, (tick, _was, now) => { if (now > 0) tick.cue(ids[0], [0, 0, 0]); }))).not.toEqual([]);
  });
  it('gives none while the boat stands, none again for a moment that lies behind (a world made with the boat past it), and all that lie between two places of the boat, in their order', () => {
    expect(waveCuesBetween(0, 0, world)).toEqual([]);
    expect(waveCuesBetween(length / 2, length / 2, world)).toEqual([]);
    expect(waveCuesBetween((meetsM + passedM) / 2, passedM - 1e-6, world)).toEqual([]);
    expect(waveCuesBetween(passedM + 1e-6, length, world)).toEqual([]);
    expect(waveCuesBetween(0, length, world).map((c) => c.cue)).toEqual(ids);
    expect(waveCuesBetween(meetsM - 1e-6, meetsM + 1e-6, world).map((c) => c.cue)).toEqual([ids[1]]);
    expect(waveCuesBetween(meetsM - 1e-6, passedM + 1e-6, world).map((c) => c.cue)).toEqual(ids.slice(1));
  });
  it('keeps the words of units.escape.build.boatSpeedMpsNote to addendum 009, rule 8: the water carries the boat, and the line\'s length and its seconds are the layout\'s line measured by code at the config\'s speed', () => {
    /** What is wrong with a note: it says the wave carries the boat, or names another length or other seconds than the layout's line has at the config's speed, to the note's own decimals. */
    const noteFaults = (note: string): string[] => {
      const faults: string[] = [];
      if (/the wave carries/.test(note)) faults.push('the note says that the wave carries the boat');
      if (!/the water carries/.test(note)) faults.push('the note does not say that the water carries the boat');
      const m = note.match(/line of (\d+(?:\.(\d+))?) m takes (?:about )?(\d+(?:\.(\d+))?) s/);
      if (!m) return [...faults, 'the note names no length and seconds of the boat\'s line'];
      const half = (decimals: string | undefined): number => 10 ** -(decimals?.length ?? 0) / 2;
      if (Math.abs(Number(m[1]) - length) > half(m[2])) faults.push(`the note has a line of ${m[1]} m, and the layout's line is ${length} m`);
      if (Math.abs(Number(m[3]) - length / speed.boatSpeedMps) > half(m[4])) faults.push(`the note has ${m[3]} s, and the line takes ${length / speed.boatSpeedMps} s at ${speed.boatSpeedMps} m/s`);
      return faults;
    };
    expect(noteFaults(speed.boatSpeedMpsNote)).toEqual([]);
    // The layout's own note on the wave names the same line.
    expect(((wave[0].thing.solid as { note?: string }).note ?? '').includes(`${length.toFixed(2)} m line`)).toBe(true);
    // The broken copies: the note as it stood before the mend, in each of its two places, and one with the seconds of another speed.
    expect(noteFaults(speed.boatSpeedMpsNote.replace('the water carries', 'the wave carries'))).not.toEqual([]);
    expect(noteFaults(speed.boatSpeedMpsNote.replace(/line of \d+(\.\d+)? m/, `line of ${(length + 1).toFixed(1)} m`))).not.toEqual([]);
    expect(noteFaults(speed.boatSpeedMpsNote.replace(/takes (about )?\d+(\.\d+)? s/, `takes ${(length / speed.boatSpeedMps + 1).toFixed(1)} s`))).not.toEqual([]);
  });
});
