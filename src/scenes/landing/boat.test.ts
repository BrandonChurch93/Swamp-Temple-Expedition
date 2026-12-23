// The flat boat at the landing as the one made file of the flat boat (the lead's notes n2570 and n2610 of Dec 4,
// 2026: build no second boat; take the escape's made files as scenes_far_builder wrote them). The file stands in
// the box of the escape's waiting boat; ./draw.ts draws it under the landing's own part, moved from that box to
// where this boat is at the tick. What lies in the boat (the lead's note n2620 of Dec 4, 2026, 7:54 PM MT, point 3:
// a thwart and a coil of rope) is a file of the landing's own table, a piece of the boat's part, made in the boat's
// box at its rest and drawn moved with the boat. Each check here finds a broken copy of what it holds. Nothing here
// is judged: his eye judges.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { START_PRESET } from '../../capture/presets.ts';
import { walkSeam } from '../../capture/walked.ts';
import { gatherDrawings, gatherHandsSlots } from '../../capture/world.ts';
import { markFaultsOf, standInsOf, type BuiltModel, type DrawThing } from '../../core/draw.ts';
import { makeState, makeWorld, stillInputs } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import type { WorldState } from '../../walk/contract.ts';
import { drawn, lastStateOf, ROOT, SEED, sources, stateIn, tick, wayStates, world } from '../../../tests/scenes/checks.ts';
import { drawing } from './draw.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { buildOf, partOf, thingOf, type UnitBuild } from '../area.ts';
import { stillStandIns } from '../standins.ts';
import { modelsFolder, type ModelTable } from '../boardwalk/models.ts';
import { madeOf, type MadeBuild } from '../escape/made.ts';
import { boatOf as waitingBoatOf, UNIT as ESCAPE } from '../escape/system.ts';
import { UNIT, boatHere, glideTicks, system, type LandingSlot } from './system.ts';
import { shapeStandIn, standInOf } from '../standins.ts';
import { boatAway, boatFloor } from './system.ts';

const boat = thingOf(sources, UNIT, 'boat');
const boatId = partOf(UNIT, boat.name);
const waiting = waitingBoatOf(sources);
const file = madeOf(sources, waiting.part);
const proudM = buildOf<MadeBuild & { stone: { proudM: number } }>(sources, ESCAPE).stone.proudM;

const tablePath = buildOf<UnitBuild & { models: string }>(sources, UNIT).models;
/** What lies in the boat: the rows of the landing's table that are a piece of the boat's part. */
const lying = (JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8')) as ModelTable).parts.filter((row) => row.part === boatId && row.piece !== undefined);

/** The middle of the boat's floor at a state, as the walk has it: where the boat is. */
const floorMiddle = (state: WorldState): number[] => system.moving!(state.slots[UNIT] as LandingSlot, state.tick, world).floors[0].shape.centre;

describe('the incoming boat on the water', () => {
  const ticks = glideTicks(sources);
  const slot = (state: WorldState) => state.slots[UNIT] as LandingSlot;
  const marks = (part: LandingSlot, n: number) => drawing.marks!(part, n, world);

  it('parts the water at the leading end for each moving interval, from the start to the last nudge', () => {
    const water = sources.layout.areas.find(a => a.unit === UNIT)!.solids.find(s => s.kind === 'water')!;
    const y = water.centre[1] + water.size![1] / 2;
    const [from, to] = boat.line_in!;
    const dx = to[0] - from[0], dz = to[2] - from[2];
    const distance = Math.hypot(dx, dz);
    expect(distance).toBeGreaterThan(0);
    expect(boat.turn_y_deg ?? 0).toBe(0);
    expect(boat.size![2]).toBeGreaterThan(boat.size![0]);
    expect(dx).toBe(0);
    expect(dz).toBeLessThan(0);
    let state = makeState(world, SEED, START_PRESET);
    let previous = Infinity;
    for (let n = 0; n < ticks; n++) {
      const list = marks(slot(state), state.tick);
      expect(markFaultsOf(list, n, [UNIT])).toEqual([]);
      expect(list).toHaveLength(1);
      const [m] = list;
      expect([m.part, m.unit, m.bornTick]).toEqual([boatId, UNIT, n]);
      const u = n / ticks;
      const travel = distance * (2 * u - u * u) + boat.size![2] / 2;
      expect(m.at[0]).toBeCloseTo(from[0] + dx / distance * travel, 10);
      expect(m.at[1]).toBe(y);
      expect(m.at[2]).toBeCloseTo(from[2] + dz / distance * travel, 10);
      expect(m.headingDeg).toBeCloseTo(0, 10);
      // Even braking: each interval covers an odd number of equal shares, down to one.
      const shares = 2 * (ticks - n) - 1;
      expect(m.speedMps).toBeCloseTo(distance * shares * sources.config.clock.tickHz / (ticks * ticks), 10);
      expect(m.strength).toBeCloseTo(shares / (2 * ticks - 1), 10);
      expect(m.strength).toBeGreaterThan(0);
      expect(m.strength).toBeLessThan(previous);
      previous = m.strength;
      state = tick(state, stillInputs(world));
    }
    expect(state.tick).toBe(ticks);
    expect(marks(slot(state), state.tick)).toEqual([]);
    expect(marks(slot(state), state.tick + 1)).toEqual([]);
  });

  it('samples without history or writes, and leaves no ring on later starts or without a boat', () => {
    const start = slot(makeState(world, SEED, UNIT));
    const saved = JSON.stringify(start);
    const first = JSON.stringify(marks(start, 0));
    const last = JSON.stringify(marks(start, ticks - 1));
    expect(marks(start, ticks)).toEqual([]);
    expect(JSON.stringify(marks(start, ticks - 1))).toBe(last);
    expect(JSON.stringify(marks(start, 0))).toBe(first);
    expect(JSON.stringify(start)).toBe(saved);
    const later = wayStates().filter(at => at !== world.table.first);
    for (const here of [true, false]) {
      const at = later.find(at => boatHere({ at, glides: false }, world) === here)!;
      expect(at).toBeDefined();
      const part = slot(stateIn(UNIT, at));
      expect(part.glides).toBe(false);
      expect(marks(part, 0)).toEqual([]);
      if (!here) expect(marks({ ...part, glides: true }, 0)).toEqual([]);
    }
  });

  it('adds the bow beside the crossing animal without replacing any gathered mark', () => {
    const whole = makeWorld(sources, gatherSystems());
    const folders = gatherDrawings();
    const roundSides = (sources.config as unknown as { engine: { standInRoundSidesCount: number } }).engine.standInRoundSidesCount;
    const seam = walkSeam(whole, folders, { roundSides, handsSlots: gatherHandsSlots() });
    let state = makeState(whole, SEED, START_PRESET);
    for (let n = 0; n < 10; n++) state = tick(state, stillInputs(whole), [], whole);
    const others = folders.filter(d => d.slot !== UNIT).flatMap(d => d.marks?.(state.slots[d.slot], state.tick, whole) ?? []);
    expect(others.some(m => m.part.startsWith('alligator.') && (m.speedMps ?? 0) > 0)).toBe(true);
    const list = seam.picture(state).waterMarks ?? [];
    expect(list.filter(m => m.part !== boatId)).toEqual(others);
    expect(list.filter(m => m.part === boatId)).toEqual(marks(slot(state), state.tick));
    expect(list).toHaveLength(others.length + 1);
  });
});

/** The least and the most of the file's points on each axis, in the frame of the layout, the file drawn at a pose. */
const boundsOf = (model: BuiltModel): { min: number[]; max: number[] } => {
  const points = trianglesOf(readGlb(resolve(ROOT, model.file)));
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 3) for (let a = 0; a < 3; a++) {
    const v = points[i + a] + model.pose.p[a];
    if (v < min[a]) min[a] = v;
    if (v > max[a]) max[a] = v;
  }
  return { min, max };
};

/**
 * What is wrong with the boat as a list draws it, the boat's floor lying with its middle at `at`: it is not drawn
 * once as a model and never as a stand-in, it is not the escape's made file, or its points stand further out of the
 * landing's box of the boat (moved to `at`) than the config allows a made thing, or fall further short of it.
 */
function boatFaults(list: readonly DrawThing[], at: number[]): string[] {
  const models = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === boatId && t.piece === undefined);
  const faults: string[] = [];
  if (models.length !== 1) faults.push(`${boatId}: drawn as ${models.length} models`);
  if (standInsOf(list).some((t) => t.part === boatId)) faults.push(`${boatId}: drawn as a stand-in too`);
  for (const model of models) {
    if (file === undefined || model.file !== file.file || JSON.stringify(model.files) !== JSON.stringify(file.files)) faults.push(`${boatId}: not the one made file of the flat boat`);
    if (model.unit !== UNIT || model.standIn !== false) faults.push(`${boatId}: not handed in as the landing's built model`);
    const { min, max } = boundsOf(model);
    const middle = [at[0], boat.centre[1], at[2]];
    for (let a = 0; a < 3; a++) {
      const half = boat.size![a] / 2;
      const out = Math.max(middle[a] - half - min[a], max[a] - middle[a] - half);
      const short = Math.max(min[a] - (middle[a] - half), middle[a] + half - max[a]);
      if (out > proudM) faults.push(`${boatId}: stands ${out} m out of its box on axis ${a}`);
      if (short > proudM) faults.push(`${boatId}: falls ${short} m short of its box on axis ${a}`);
    }
  }
  return faults;
}

/**
 * What is wrong with what lies in the boat as a list draws it, the boat's floor lying with its middle at `at`: a
 * piece is not drawn once as the landing's built model of its row's file, it is not moved as far as the boat is from
 * its rest (and no way up or down), its points stand further out of the boat's box (moved to `at`) than the config
 * allows a made thing, or it does not reach across half the boat's width (a thwart lies from side to side).
 */
function lyingFaults(list: readonly DrawThing[], at: number[]): string[] {
  const faults: string[] = [];
  for (const row of lying) {
    const id = `${boatId}, ${row.piece}`;
    const models = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === boatId && t.piece === row.piece);
    if (models.length !== 1) faults.push(`${id}: drawn as ${models.length} models`);
    for (const model of models) {
      if (model.file !== `${modelsFolder(tablePath)}/${row.file}`) faults.push(`${id}: not the file of its row`);
      if (model.unit !== UNIT || model.standIn !== false) faults.push(`${id}: not handed in as the landing's built model`);
      const want = [at[0] - boat.centre[0], 0, at[2] - boat.centre[2]];
      if (want.some((v, a) => Math.abs(model.pose.p[a] - v) > 1e-9)) faults.push(`${id}: not moved with the boat`);
      const { min, max } = boundsOf(model);
      const middle = [at[0], boat.centre[1], at[2]];
      for (let a = 0; a < 3; a++) {
        const half = boat.size![a] / 2;
        const out = Math.max(middle[a] - half - min[a], max[a] - middle[a] - half);
        if (out > proudM) faults.push(`${id}: stands ${out} m out of the boat's box on axis ${a}`);
      }
      if (max[0] - min[0] < boat.size![0] / 2) faults.push(`${id}: reaches across ${max[0] - min[0]} m of the boat's ${boat.size![0]} m`);
    }
  }
  return faults;
}

describe('the landing\'s flat boat', () => {
  it('is one boat with the escape\'s: both boxes of the layout have one size and one turn, and a made file is handed in for it', () => {
    expect(boat.size).toEqual(waiting.solid.size);
    expect(boat.turn_y_deg ?? 0).toBe(waiting.solid.turn_y_deg ?? 0);
    expect(boat.centre[1]).toBe(waiting.solid.centre[1]);
    expect(file).toBeDefined();
    expect(proudM).toBeGreaterThan(0);
  });

  it('draws the escape\'s made file under its own part where the boat is, at every tick of the glide in and at its rest, and never a stand-in', () => {
    let state = makeState(world, SEED, UNIT);
    const ticks = glideTicks(sources);
    expect(ticks).toBeGreaterThan(0);
    const seen: number[][] = [];
    for (let n = 0; n <= ticks; n++) {
      // Each tick of the glide in is read; the file's points are read where the boat starts, half way and at its rest.
      const list = drawn(UNIT, state);
      const at = floorMiddle(state);
      const models = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === boatId && t.piece === undefined);
      expect(models.length, `tick ${n}`).toBe(1);
      [0, 1, 2].forEach((a) => expect(models[0].pose.p[a] + waiting.solid.centre[a], `tick ${n}`).toBeCloseTo(a === 1 ? boat.centre[1] : at[a], 12));
      if (n === 0 || n === Math.round(ticks / 2) || n === ticks) { expect(boatFaults(list, at), `tick ${n}`).toEqual([]); seen.push(at); }
      if (n < ticks) state = tick(state, stillInputs(world));
    }
    // It moved: the three places are apart, and the last is the layout's.
    expect(Math.hypot(seen[0][0] - seen[2][0], seen[0][2] - seen[2][2])).toBeGreaterThan(boat.size![2]);
    expect([seen[2][0], seen[2][2]]).toEqual([boat.centre[0], boat.centre[2]]);
    // In a walk made further along the way, while the boat is here.
    const later = stateIn(UNIT, lastStateOf(UNIT));
    if (boatHere(later.slots[UNIT] as LandingSlot, world)) expect(boatFaults(drawn(UNIT, later), floorMiddle(later))).toEqual([]);
  });

  it('finds a broken copy: the file left where the escape has it, moved a metre off, drawn twice, drawn beside its stand-in, or another file in its place', () => {
    const state = makeState(world, SEED, UNIT);
    const list = drawn(UNIT, state);
    const at = floorMiddle(state);
    const mine = list.find((t): t is BuiltModel => t.is === 'model' && t.part === boatId && t.piece === undefined);
    if (mine === undefined || file === undefined) throw new Error('the boat is not drawn as a model');
    const others = list.filter((t) => t !== mine);
    /** The boat's model moved by a number of metres along one axis from where it is drawn, or laid at no pose at all. */
    const moved = (axis: number, by: number): BuiltModel => ({ ...mine, pose: { ...mine.pose, p: [0, 1, 2].map((a) => (Number.isNaN(by) ? 0 : mine.pose.p[a] + (a === axis ? by : 0))) as [number, number, number] } });
    expect(boatFaults(list, at)).toEqual([]);
    expect(boatFaults([...others, moved(0, NaN)], at)).not.toEqual([]);
    expect(boatFaults([...others, moved(0, 1)], at)).not.toEqual([]);
    expect(boatFaults([...others, moved(1, 1)], at)).not.toEqual([]);
    expect(boatFaults([...others, moved(0, 0)], at)).toEqual([]);
    expect(boatFaults([...list, mine], at)).not.toEqual([]);
    expect(boatFaults(others, at)).not.toEqual([]);
    const other = list.find((t): t is BuiltModel => t.is === 'model' && t.part !== boatId);
    if (other === undefined) throw new Error('the landing draws no other model');
    expect(boatFaults([...others, { ...mine, file: other.file }], at)).not.toEqual([]);
    expect(boatFaults([...others, { ...mine, unit: ESCAPE }], at)).not.toEqual([]);
    // The stand-in borrowed here was the water's sheet, the first the landing drew. The landing hands that water in as a built sheet now (./draw.ts,
    // sheetOf: the lead's word of Dec 10, 2026, 11:50 PM MT, on ruling W3) and draws no stand-in at this state, so the same sheet is taken from the layout's.
    expect(standInsOf(list)).toEqual([]);
    const standIn = stillStandIns(sources, UNIT)[0];
    expect([standIn.part, standIn.shape.kind]).toEqual(['landing.swamp-water-landing', 'water']);
    expect(boatFaults([...list, { ...standIn, part: boatId }], at)).not.toEqual([]);
  });

  it('draws what lies in the boat (a thwart and a coil of rope, one file of the landing\'s own table) once, moved with the boat through the glide in and at its rest, inside the boat\'s box, and not after the boat has gone', () => {
    expect(lying.length).toBeGreaterThan(0);
    let state = makeState(world, SEED, UNIT);
    const ticks = glideTicks(sources);
    const step = Math.max(1, Math.round(sources.config.clock.tickHz));
    for (let n = 0; n <= ticks; n++) {
      if (n % step === 0 || n === ticks) expect(lyingFaults(drawn(UNIT, state), floorMiddle(state)), `tick ${n}`).toEqual([]);
      if (n < ticks) state = tick(state, stillInputs(world));
    }
    expect(floorMiddle(state).filter((_, a) => a !== 1)).toEqual([boat.centre[0], boat.centre[2]]);
    // From the state the boat has left the landing in, nothing of the boat's part is drawn here: no piece is left behind.
    const last = stateIn(UNIT, lastStateOf(UNIT));
    const states = [state, last];
    expect(states.some((s) => boatHere(s.slots[UNIT] as LandingSlot, world))).toBe(true);
    for (const s of states) if (!boatHere(s.slots[UNIT] as LandingSlot, world)) expect(drawn(UNIT, s).filter((t) => 'part' in t && t.part === boatId)).toEqual([]);
  });

  it('finds a broken copy of what lies in the boat: left at the boat\'s rest while the boat is out, a metre off, lifted, sunk, drawn twice, left out, another file, or handed in by the escape', () => {
    const state = makeState(world, SEED, UNIT);
    const list = drawn(UNIT, state);
    const at = floorMiddle(state);
    // The boat is out at tick 0: a piece left at its rest is found only if the boat is not there.
    expect(Math.hypot(at[0] - boat.centre[0], at[2] - boat.centre[2])).toBeGreaterThan(boat.size![2]);
    const mine = list.find((t): t is BuiltModel => t.is === 'model' && t.part === boatId && t.piece === lying[0].piece);
    if (mine === undefined) throw new Error('nothing that lies in the boat is drawn');
    const others = list.filter((t) => t !== mine);
    const moved = (axis: number, by: number): BuiltModel => ({ ...mine, pose: { ...mine.pose, p: [0, 1, 2].map((a) => (Number.isNaN(by) ? 0 : mine.pose.p[a] + (a === axis ? by : 0))) as [number, number, number] } });
    expect(lyingFaults(list, at)).toEqual([]);
    expect(lyingFaults([...others, moved(0, 0)], at)).toEqual([]);
    expect(lyingFaults([...others, moved(0, NaN)], at)).not.toEqual([]);
    expect(lyingFaults([...others, moved(2, 1)], at)).not.toEqual([]);
    expect(lyingFaults([...others, moved(1, 1)], at)).not.toEqual([]);
    expect(lyingFaults([...others, moved(1, -1)], at)).not.toEqual([]);
    expect(lyingFaults([...list, mine], at)).not.toEqual([]);
    expect(lyingFaults(others, at)).not.toEqual([]);
    if (file === undefined) throw new Error('no made file of the flat boat');
    expect(lyingFaults([...others, { ...mine, file: file.file }], at)).not.toEqual([]);
    expect(lyingFaults([...others, { ...mine, unit: ESCAPE }], at)).not.toEqual([]);
  });
});

describe('what a demanded file that fails is drawn as (src/core/draw.ts, BuiltModel.failedStandIn)', () => {
  const BOARDWALK = 'boardwalk';
  const PLATFORM = 'platform';
  const solidsOf = (unit: string) => sources.layout.areas.find((a) => a.unit === unit)!.solids;
  const failedOf = (list: readonly DrawThing[]): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model' && t.failedStandIn !== undefined);
  const bodyOf = (list: readonly DrawThing[]): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model' && t.part === boatId && t.piece === undefined);

  it('names the layout\'s own box for each of the five fixed platforms (the dock and the first run; the two bends and the last run), once each, and for no bed, water, curtain or other thing', () => {
    const state = makeState(world, SEED, UNIT);
    const counts: number[] = [];
    for (const unit of [UNIT, BOARDWALK]) {
      const platforms = solidsOf(unit).filter((s) => s.kind === PLATFORM);
      const others = new Set(solidsOf(unit).filter((s) => s.kind !== PLATFORM).map((s) => partOf(unit, s.name)));
      counts.push(platforms.length);
      const list = drawn(unit, state);
      const named = failedOf(list).filter((m) => m.part !== boatId);
      // Once each, and no other: the lists of parts are the same, so none is named twice.
      expect(named.map((m) => m.part).sort(), unit).toEqual(platforms.map((s) => partOf(unit, s.name)).sort());
      expect(named.filter((m) => others.has(m.part)), unit).toEqual([]);
      for (const solid of platforms) {
        const part = partOf(unit, solid.name);
        const model = named.find((m) => m.part === part);
        if (model === undefined) throw new Error(`${part}: names no stand-in`);
        expect(model.piece, part).toBeUndefined();
        expect(model.failedStandIn, part).toEqual(standInOf(unit, solid));
        expect(model.failedStandIn, part).toEqual(stillStandIns(sources, unit).find((t) => t.part === part));
        expect(model.failedStandIn!.shape.kind, part).toBe('box');
        // Normal success is as before: the platform is drawn as its model alone, and no grey box beside it.
        expect(standInsOf(list).some((t) => t.part === part), part).toBe(false);
      }
      // The same list at the same state: nothing is added by a second asking.
      expect(JSON.stringify(drawn(unit, state)), unit).toBe(JSON.stringify(list));
    }
    expect(counts).toEqual([2, 3]);
  });

  it('names for the boat\'s one body the floor the walk stands on where the boat is at the tick, up to the authored walking height and not the hull\'s top, and nothing for what lies in the boat', () => {
    expect(lying.length).toBeGreaterThan(0);
    let state = makeState(world, SEED, UNIT);
    const ticks = glideTicks(sources);
    const hullTop = boat.centre[1] + boat.size![1] / 2;
    const seen: number[][] = [];
    for (let n = 0; n <= ticks; n++) {
      const slot = state.slots[UNIT] as LandingSlot;
      const list = drawn(UNIT, state);
      const away = boatAway(slot, state.tick, sources);
      const floor = boatFloor(sources, away).shape;
      const bodies = failedOf(list).filter((m) => m.part === boatId);
      expect(bodies.length, `tick ${n}`).toBe(1);
      expect(bodyOf(list), `tick ${n}`).toEqual(bodies);
      const standIn = bodies[0].failedStandIn!;
      expect(standIn, `tick ${n}`).toEqual(shapeStandIn(UNIT, boatId, floor));
      expect([standIn.is, standIn.part, standIn.unit, standIn.standIn, standIn.piece], `tick ${n}`).toEqual(['standin', boatId, UNIT, true, undefined]);
      if (floor.kind !== 'box' || standIn.shape.kind !== 'box') throw new Error('the boat\'s floor is no box');
      expect(standIn.shape.size, `tick ${n}`).toEqual(floor.size);
      // The current pose, in the layout's frame: the middle of the floor the walk has at this tick, not the file's own place.
      expect(standIn.pose.p, `tick ${n}`).toEqual(floorMiddle(state));
      expect(standIn.pose.p, `tick ${n}`).not.toEqual(bodies[0].pose.p);
      // The authored walking height: the top of the walk's floor, under the hull's top.
      const walked = system.moving!(slot, state.tick, world).floors[0].shape;
      if (walked.kind !== 'box') throw new Error('the walk\'s floor of the boat is no box');
      const top = standIn.pose.p[1] + standIn.shape.size[1] / 2;
      expect(top, `tick ${n}`).toBeCloseTo(walked.centre[1] + walked.size[1] / 2, 12);
      expect(top, `tick ${n}`).toBeLessThan(hullTop);
      expect(standIn, `tick ${n}`).not.toEqual(standInOf(UNIT, boat, { by: away }));
      // Normal success is as before: one body, never a grey boat beside it; what lies in the boat names nothing.
      expect(standInsOf(list).some((t) => t.part === boatId), `tick ${n}`).toBe(false);
      for (const row of lying) expect(list.filter((t): t is BuiltModel => t.is === 'model' && t.part === boatId && t.piece === row.piece).map((m) => m.failedStandIn), `tick ${n}, ${row.piece}`).toEqual([undefined]);
      if (n === 0) expect(standIn, 'out on the water').not.toEqual(shapeStandIn(UNIT, boatId, boatFloor(sources).shape));
      if (n === 0 || n === ticks) seen.push([...standIn.pose.p]);
      if (n < ticks) state = tick(state, stillInputs(world));
    }
    // It moved with the boat: the first place lies more than a boat's length from the last, and the last is the boat's rest.
    expect(Math.hypot(seen[0][0] - seen[1][0], seen[0][2] - seen[1][2])).toBeGreaterThan(boat.size![2]);
    expect([seen[1][0], seen[1][2]]).toEqual([boat.centre[0], boat.centre[2]]);
  });

  it('names nothing of the boat once it has left the landing, and still the two platforms\' boxes', () => {
    const gone = wayStates().find((at) => at !== world.table.first && !boatHere({ at, glides: false }, world));
    if (gone === undefined) throw new Error('no state of the way has the boat gone from the landing');
    const state = stateIn(UNIT, gone);
    expect(boatHere(state.slots[UNIT] as LandingSlot, world)).toBe(false);
    const list = drawn(UNIT, state);
    expect(list.filter((t) => 'part' in t && t.part === boatId)).toEqual([]);
    const named = failedOf(list);
    expect(named.some((m) => m.failedStandIn!.part === boatId)).toBe(false);
    expect(named.map((m) => m.part).sort()).toEqual(solidsOf(UNIT).filter((s) => s.kind === PLATFORM).map((s) => partOf(UNIT, s.name)).sort());
  });
});
