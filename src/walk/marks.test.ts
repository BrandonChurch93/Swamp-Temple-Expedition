// The walker's own mark on the water (./marks.ts, ./draw.ts; the lead's note of Dec 4, 2026, 10:24 AM MT, point 1):
// at every tick where his body cuts a water's surface the walk lays a mark into its own slot of the state, and the
// folder's drawing hands it to the engine's member for the marks on the water: where he meets the water, which way
// he moves, how fast, and how deep he stands. None on a dry floor, none on a floor that moves, none while his head
// is under. These tests step the ticks themselves on a ground of the test's own: a flat floor, water that stands on
// it or that a system raises, and a floor that moves. Every number is the config's or measured from the state.
// Broken copies run by hand on Dec 4, 2026: a walk that leaves out the floor that moves, one that leaves out the head
// under, one that keeps his moving at a set-back, one whose speed is not by the tick, and one that lays the mark at
// his feet and not at the surface each fail a test here.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Moving, System, TickInputs, Vec3, World, WorldState } from './contract.ts';
import { drawing } from './draw.ts';
import { headingOf } from './geometry.ts';
import { marksOf, walkerOnWater, WALKER_PART, WALKER_SLOT, type WalkerOnWater, type WalkerWater, type WalkerWaterMark } from './marks.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, setBackPresets, stepState, stillInputs } from './state.ts';
import { headUnder } from './steps.ts';
import { gatherSystems } from './systems.ts';
import { speedInWaterMps } from './timing.ts';
import { SLOW_TEST_MS, flatFloor } from './testworld.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const UNITS = Object.keys(cfg.units);
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
/** The test's own sizes: the floor's side in metres, and the seconds a walker of a test keeps going. */
const SIDE_M = 400;
const GOES_SECONDS = 2;
const eyes = cfg.walk.eyeHeightM;
/** Water he wades in: as deep as the config's full wading depth. */
const WADE_M = cfg.walk.build.wadeFullDepthM;
/** The keys a mark of the engine's member has, and no other (src/core/draw.ts, WaterMark). */
const MARK_KEYS = ['part', 'unit', 'at', 'bornTick', 'strength', 'headingDeg', 'speedMps'];

const box = (at: Vec3, deep: number) => ({ kind: 'box' as const, centre: [at[0], at[1] + deep / 2, at[2]] as Vec3, size: [SIDE_M, deep, SIDE_M] as Vec3, turnYDeg: 0 });
/** A world of one flat floor at a place, with water `depthM` deep standing on it (none at 0), or water of a height a tick gives. */
function worldOf(depthM: number | ((tick: number) => number), at: Vec3 = base.p, more: Partial<System<{ idle: true }>> = {}): World {
  const water = (deep: number) => (deep > 0 ? [{ id: 'test water', shape: box(at, deep) }] : []);
  const site: System<{ idle: true }> = {
    name: 'site',
    ground: () => ({ ...flatFloor({ x: at[0], y: at[1], z: at[2] }, SIDE_M), waters: typeof depthM === 'number' ? water(depthM) : [] }),
    make: () => ({ idle: true }),
    step: (slot) => slot,
    moving: (_slot, tick): Moving => ({ shapes: [], floors: [], waters: typeof depthM === 'number' ? [] : water(depthM(tick)) }),
    ...more,
  };
  return makeWorld(sources, [site]);
}
const waterOf = (state: WorldState): WalkerWater | undefined => state.slots[WALKER_SLOT] as WalkerWater | undefined;
/** His mark of the tick, in the walk's slot. */
const slotOf = (state: WorldState): WalkerOnWater | undefined => waterOf(state)?.mark;
/** What the drawing hands for his mark of the tick: the list less the rings he has left, which lie after it (./rings.test.ts holds those). */
const handed = (world: World, state: WorldState): readonly WalkerWaterMark[] => {
  const list = drawing.marks(waterOf(state), state.tick, world);
  return list.slice(0, list.length - (waterOf(state)?.rings?.length ?? 0));
};
/** The states of a walker over some ticks, each with the state before it. */
function run(world: World, ticks: number, inputs: (still: TickInputs, tick: number) => TickInputs, preset = PRESET): { before: WorldState; after: WorldState }[] {
  const still = stillInputs(world);
  let state = makeState(world, cfg.seed, preset);
  const out: { before: WorldState; after: WorldState }[] = [];
  for (let t = 0; t < ticks; t += 1) {
    const after = stepState(world, state, inputs(still, t)).state;
    out.push({ before: state, after });
    state = after;
  }
  return out;
}
const forward = (still: TickInputs): TickInputs => ({ ...still, move: { forward: 1, right: 0, run: false } });
/** The mark held to the engine's own check, where the engine has it by now (src/core/draw.ts, markFaultsOf). */
async function faultsOf(list: readonly WalkerWaterMark[], tick: number): Promise<string[]> {
  const core = (await import('../core/draw.ts')) as unknown as { markFaultsOf?: (list: unknown, tick: number, units: readonly string[]) => string[] };
  return typeof core.markFaultsOf === 'function' ? core.markFaultsOf(list, tick, UNITS) : [];
}

describe('the walker\'s mark on the water', () => {
  it('a walker who wades hands one mark at every tick: where he meets the water, which way he moves, how fast, how deep he stands', async () => {
    const world = worldOf(WADE_M);
    const ticks = GOES_SECONDS * hz;
    const states = run(world, ticks, forward);
    const unit = world.table.areas.flatMap((a) => a.states).find((s) => s.id === states[0].after.walker.table.at)!.unit;
    expect(UNITS).toContain(unit);
    let moved = 0;
    for (const { before, after } of states) {
      const w = after.walker;
      const slot = slotOf(after)!;
      expect(slot, `tick ${after.tick}`).toBeDefined();
      // Where: over his feet, at the surface. How deep: the surface less the floor under him.
      expect(slot.at).toEqual([w.feet[0], w.waterYM, w.feet[2]]);
      expect(slot.at[1]).toBeCloseTo(base.p[1] + WADE_M, 9);
      expect(slot.depthM).toBe(w.depthM);
      expect(slot.depthM).toBeCloseTo(WADE_M, 9);
      // How strong: the share of him under the water, from his soles to his eyes.
      expect(slot.strength).toBeCloseTo(WADE_M / eyes, 9);
      expect(slot.unit).toBe(unit);
      // Which way and how fast: his own moving of this tick, measured from the two states.
      const dx = w.feet[0] - before.walker.feet[0];
      const dz = w.feet[2] - before.walker.feet[2];
      expect(Math.hypot(dx, dz)).toBeGreaterThan(0);
      expect(slot.headingDeg).toBeCloseTo(headingOf(dx, dz), 6);
      expect(slot.speedMps).toBeCloseTo(Math.hypot(dx, dz) * hz, 6);
      // The speed is the wading speed at the depth he stood in as the tick began, and he walks the way he faces.
      expect(slot.speedMps).toBeCloseTo(speedInWaterMps(world, cfg.walk.walkSpeedMps, before.walker.depthM), 6);
      expect(slot.headingDeg).toBeCloseTo(w.rig.yawDeg, 6);
      // What the folder's drawing hands the engine: one mark, born at this tick, with these keys and no other.
      const list = handed(world, after);
      expect(list).toEqual([{ part: WALKER_PART, unit, at: slot.at, bornTick: after.tick, strength: slot.strength, headingDeg: slot.headingDeg, speedMps: slot.speedMps }]);
      for (const key of Object.keys(list[0])) expect(MARK_KEYS).toContain(key);
      expect(await faultsOf(list, after.tick)).toEqual([]);
      moved += 1;
    }
    expect(moved).toBe(ticks);
    // The folder hands the engine nothing to draw.
    expect(drawing.slot).toBe(WALKER_SLOT);
    expect(drawing.draw(waterOf(states[0].after), states[0].after.tick, world)).toEqual([]);
  });

  it('a walker who stands in water hands his mark without a heading and a speed, at the tick he is made and at every tick after', async () => {
    const world = worldOf(WADE_M);
    const made = makeState(world, cfg.seed, PRESET);
    for (const state of [made, ...run(world, hz, (still) => ({ ...still, turnDeg: 1 })).map((s) => s.after)]) {
      const slot = slotOf(state)!;
      expect(slot, `tick ${state.tick}`).toBeDefined();
      expect(Object.hasOwn(slot, 'headingDeg')).toBe(false);
      expect(Object.hasOwn(slot, 'speedMps')).toBe(false);
      const list = handed(world, state);
      expect(list).toEqual([{ part: WALKER_PART, unit: slot.unit, at: [state.walker.feet[0], state.walker.waterYM, state.walker.feet[2]], bornTick: state.tick, strength: slot.strength }]);
      expect(await faultsOf(list, state.tick)).toEqual([]);
    }
  });

  it('on a dry floor there is no mark and no slot: the state is as it was before the slot', () => {
    const world = worldOf(0);
    for (const { after } of [{ after: makeState(world, cfg.seed, PRESET) }, ...run(world, GOES_SECONDS * hz, forward)]) {
      expect(after.walker.waterYM).toBeNull();
      expect(Object.hasOwn(after.slots, WALKER_SLOT), `tick ${after.tick}`).toBe(false);
      expect(Object.keys(after.slots)).toEqual(['site']);
      expect(handed(world, after)).toEqual([]);
    }
    expect(marksOf(undefined, hz, world)).toEqual([]);
  });

  it('the deeper he stands the stronger the mark, up to his eyes; with his head under there is none, and it is there again as his head comes up', () => {
    const up = 2 * hz;
    const top = eyes + WADE_M;
    // The water comes up over his eyes in `up` ticks, stands a second, and falls again.
    const heightAt = (tick: number): number => Math.max(0, tick <= up ? (top * tick) / up : tick <= up + hz ? top : top - (top * (tick - up - hz)) / up);
    const world = worldOf(heightAt);
    const states = run(world, 2 * up + hz, (still) => still).map((s) => s.after);
    const kinds = states.map((s) => (s.walker.waterYM === null ? 'dry' : headUnder({ eyesYM: s.walker.head.p[1], waterYM: s.walker.waterYM }) ? 'under' : 'in'));
    expect(new Set(kinds)).toEqual(new Set(['dry', 'in', 'under']));
    let last = 0;
    states.forEach((s, i) => {
      const slot = slotOf(s);
      if (kinds[i] !== 'in') { expect(slot, `tick ${s.tick}`).toBeUndefined(); return; }
      expect(slot, `tick ${s.tick}`).toBeDefined();
      expect(slot!.strength).toBeCloseTo(Math.min(1, s.walker.depthM / (s.walker.head.p[1] - s.walker.feet[1])), 9);
      expect(slot!.strength).toBeGreaterThan(0);
      expect(slot!.strength).toBeLessThanOrEqual(1);
      // While the water rises the mark grows stronger from tick to tick.
      if (s.tick <= up) { expect(slot!.strength).toBeGreaterThan(last); last = slot!.strength; }
    });
    // It is there before his head goes under and again after it has come up.
    const firstUnder = kinds.indexOf('under');
    const lastUnder = kinds.lastIndexOf('under');
    expect(kinds[firstUnder - 1]).toBe('in');
    expect(kinds[lastUnder + 1]).toBe('in');
  });

  it('on a floor that moves there is no mark, though water stands over it; on the same floor of the ground there is one', () => {
    // The test's own moving floor: a deck that lies under the water's surface and goes along with the ticks.
    const SUNK_M = WADE_M;
    const DRIFT_M_PER_TICK = cfg.walk.walkSpeedMps / hz / 2;
    const deckAt = (tick: number): Vec3 => [base.p[0] + DRIFT_M_PER_TICK * tick, base.p[1] + SUNK_M, base.p[2]];
    const deck = (tick: number) => ({ id: 'test deck', shape: { kind: 'box' as const, centre: [deckAt(tick)[0], deckAt(tick)[1] - SUNK_M / 2, deckAt(tick)[2]] as Vec3, size: [SIDE_M / 2, SUNK_M, SIDE_M / 2] as Vec3, turnYDeg: 0 } });
    const water = [{ id: 'test water', shape: box(base.p, SUNK_M + WADE_M) }];
    const ground = (floors: ReturnType<typeof deck>[]) => () => { const g = flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, SIDE_M); return { ...g, floors: [...g.floors, ...floors], waters: water }; };
    const moving = worldOf(0, base.p, { ground: ground([]), moving: (_slot, tick): Moving => ({ shapes: [], floors: [deck(tick)], waters: [] }) });
    const ridden = [{ after: makeState(moving, cfg.seed, PRESET) }, ...run(moving, hz, (still) => still)];
    for (const { after } of ridden) {
      // He stands on the deck, in water over it, and is carried.
      expect(after.walker.feet[1]).toBeCloseTo(base.p[1] + SUNK_M, 9);
      expect(after.walker.depthM).toBeCloseTo(WADE_M, 9);
      expect(slotOf(after), `tick ${after.tick}`).toBeUndefined();
      expect(handed(moving, after)).toEqual([]);
    }
    // The deck went along under him, and he with it.
    expect(ridden[ridden.length - 1].after.walker.feet[0] - ridden[0].after.walker.feet[0]).toBeCloseTo(DRIFT_M_PER_TICK * hz, 6);
    // The same deck as a floor of the ground, at rest: he stands on it in the same water, and the mark is there.
    const fixed = worldOf(0, base.p, { ground: ground([deck(0)]) });
    for (const { after } of [{ after: makeState(fixed, cfg.seed, PRESET) }, ...run(fixed, hz, forward)]) {
      expect(after.walker.feet[1]).toBeCloseTo(base.p[1] + SUNK_M, 9);
      expect(slotOf(after), `tick ${after.tick}`).toBeDefined();
      expect(slotOf(after)!.depthM).toBeCloseTo(WADE_M, 9);
    }
  });

  it('the tick of a set-back hands the mark without a heading and a speed: he was put on the point, and moved nowhere', () => {
    const { name: preset, row } = setBackPresets(worldOf(0))[0];
    const world = worldOf(WADE_M, [row.point[0], row.point[1], row.point[2]], { step(slot, tick) { if (tick.gripped.other) tick.setBack('the test'); return slot; } });
    const still = stillInputs(world);
    const states = run(world, hz, forward, preset);
    const gone = states[states.length - 1].after;
    expect(slotOf(gone)!.speedMps).toBeGreaterThan(0);
    const back = stepState(world, gone, { ...forward(still), grip: { main: false, other: true } });
    expect(back.events.some((e) => e.kind === 'setBack')).toBe(true);
    expect(back.state.walker.feet[0]).toBeCloseTo(row.point[0], 9);
    expect(back.state.walker.feet[2]).toBeCloseTo(row.point[2], 9);
    const slot = slotOf(back.state)!;
    expect(slot.at).toEqual([back.state.walker.feet[0], back.state.walker.waterYM, back.state.walker.feet[2]]);
    expect(Object.hasOwn(slot, 'headingDeg')).toBe(false);
    expect(Object.hasOwn(slot, 'speedMps')).toBe(false);
    // He lets go while the sign runs, as the stand of a set-back asks (src/walk/state.ts, `stands`); the tick after he wades on, and the heading and the speed are there again.
    let stood = back.state;
    while (stood.walker.stands || stood.walker.flashTicks > 0) stood = stepState(world, stood, still).state;
    expect(stood.tick - back.state.tick).toBe(Math.round(cfg.danger.flashSeconds * hz));
    const next = stepState(world, stood, forward(still));
    expect(slotOf(next.state)!.speedMps).toBeGreaterThan(0);
  });

  it('the mark changes nothing else: with it and without, the same inputs give the same walker, the same slots of the systems and the same events', () => {
    const world = worldOf(WADE_M);
    const still = stillInputs(world);
    let state = makeState(world, cfg.seed, PRESET);
    for (let t = 0; t < hz; t += 1) {
      const a = stepState(world, state, forward(still));
      // The state before, with the walk's slot taken out of it: a tick reads of that slot the rings he has left and
      // nothing else, so the walker, the systems' slots and the events are the same without it.
      const { [WALKER_SLOT]: _mark, ...rest } = state.slots;
      const b = stepState(world, { ...state, slots: rest }, forward(still));
      const less = (x: typeof a) => { const { [WALKER_SLOT]: _own, ...others } = x.state.slots; return JSON.stringify({ ...x, state: { ...x.state, slots: others } }); };
      expect(less(b)).toBe(less(a));
      expect(slotOf(b.state)).toEqual(slotOf(a.state));
      state = a.state;
    }
  });

  it('no system may take the name of the walk\'s slot, and a state of the table that is in no unit stops the mark in words', () => {
    const taker: System<{ idle: true }> = { name: WALKER_SLOT, make: () => ({ idle: true }), step: (slot) => slot };
    expect(() => makeWorld(sources, [taker])).toThrow(/the walk's own slot/);
    const world = worldOf(WADE_M);
    const made = makeState(world, cfg.seed, PRESET);
    expect(() => walkerOnWater(world, { ...made.walker, table: { ...made.walker.table, at: 'no such state' } }, [], null, 0)).toThrow(/has no state `no such state`/);
  });

  it('on the site itself: every preset that makes him standing in water hands a mark of a unit of the config, at the water he stands in', async () => {
    const world = makeWorld(sources, gatherSystems());
    const names = [...new Set([...Object.keys(cfg.units), ...setBackPresets(world).map((p) => p.name)])];
    let wet = 0;
    let dry = 0;
    for (const preset of names) {
      let state: WorldState;
      try { state = makeState(world, cfg.seed, preset); } catch { continue; }
      const w = state.walker;
      const list = handed(world, state);
      const cuts = w.waterYM !== null && !headUnder({ eyesYM: w.head.p[1], waterYM: w.waterYM });
      if (!cuts) { expect(list, preset).toEqual([]); dry += 1; continue; }
      // In water with his head over it: a mark, unless a floor that moves carries him.
      if (list.length === 0) { expect(slotOf(state), preset).toBeUndefined(); continue; }
      wet += 1;
      expect(list.length, preset).toBe(1);
      expect(UNITS, preset).toContain(list[0].unit);
      expect(list[0].at, preset).toEqual([w.feet[0], w.waterYM, w.feet[2]]);
      expect(list[0].bornTick, preset).toBe(0);
      expect(await faultsOf(list, state.tick), preset).toEqual([]);
    }
    console.log(`PRESETS MADE STANDING IN WATER WITH A MARK: ${wet}; WITH NONE (dry, or the head under): ${dry}`);
    expect(wet).toBeGreaterThan(0);
    expect(dry).toBeGreaterThan(0);
  }, SLOW_TEST_MS);
});
