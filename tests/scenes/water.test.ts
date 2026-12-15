// The hand drawn through the water (src/scenes/water.ts): said by the scenes once for every water of the world,
// in the states the table's row holds in, at the surface over the hand and with the row's cue; not for a hand
// that is slow, that is over the surface, that only comes into the water, or that the walker's going carries
// along; and not again for the same hand before the build's time is over. The row holds in every state (the
// lead's ruling HR-3 of Dec 14, 2026); the states that stand in water are the areas' own list (`wetStatesOf` of
// src/walk/table.ts, on the world's sources), which this file reads where it read the row's (the rulings HR-4 and
// HR-6 of the same day).
import { describe, expect, it } from 'vitest';
import { UNIT as CROSSING } from '../../src/scenes/crossing/system.ts';
import { UNIT as LOGRUN } from '../../src/scenes/logrun/system.ts';
import { UNIT as ROOTS } from '../../src/scenes/roots/system.ts';
import { systems } from '../../src/scenes/systems.ts';
import { handThroughOf, handThroughRow, NAME, surfaceOver, type WatersSlot } from '../../src/scenes/water.ts';
import type { TickEvent, TickInputs, Vec3, WorldState } from '../../src/walk/contract.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { stillInputs } from '../../src/walk/state.ts';
import { allStates, wetStatesOf } from '../../src/walk/table.ts';
import { actsIn, handAt, lastStateOf, pathOf, refusedIn, stateIn, tick, walkTo, wayStates, world } from './checks.ts';

const b = handThroughOf(world);
const row = handThroughRow(world);
const held = wetStatesOf(world.sources) as readonly string[] | 'every state';
if (!row || held === 'every state') throw new Error('tests/scenes/water.test.ts: the table has no row of the build\'s verb and thing, or its states that stand in water are no list of states.');
const unitOf = new Map(allStates(world.table).map((s) => [s.id, s.unit]));
const wet = held.find((s) => unitOf.get(s) === CROSSING) as string;
/** The units of the two presets that have no water of the ground within a hand's reach (measured on Dec 14, 2026: 4.86 m off at the log run's first stand, none within 8 m in the hall of roots). */
const DRY_UNITS = [LOGRUN, ROOTS];
const dt = world.tickSeconds;
const again = Math.max(1, Math.round(b.againSeconds / dt));
const waters = world.ground.waters;
const said = (events: TickEvent[]) => events.filter((e) => e.kind === 'cue' && e.from === row.id);
const fast = 2 * b.mps * dt;
const slow = 0.5 * b.mps * dt;

/** A hand put at a point and held there a tick, so that it rests there. */
function rested(state: WorldState, hand: 'main' | 'other', p: Vec3, events: TickEvent[]): WorldState {
  const there = tick(state, handAt(state, hand, p), events);
  return tick(there, handAt(there, hand, p), events);
}

/** A hand drawn from a point along x, a length a tick, for so many ticks. */
function drawnFrom(state: WorldState, hand: 'main' | 'other', p: Vec3, lengthM: number, ticks: number, events: TickEvent[]): WorldState {
  let now = state;
  for (let i = 1; i <= ticks; i++) now = tick(now, handAt(now, hand, [p[0] + i * lengthM, p[1], p[2]]), events);
  return now;
}

/** A point under the surface of a water, at its middle. */
const under = (shape: (typeof waters)[number]['shape']): Vec3 => [shape.centre[0], topOf(shape) - 0.05, shape.centre[2]];

describe('the hand drawn through the water', () => {
  it('is one system of the scenes beside the units, with the table\'s row for it and the build\'s two numbers', () => {
    expect(systems.filter((s) => s.name === NAME).length).toBe(1);
    expect(held.length).toBeGreaterThan(0);
    expect(row.cues.length).toBeGreaterThan(0);
    expect(b.mps).toBeGreaterThan(0);
    expect(b.againSeconds).toBeGreaterThan(0);
    expect(wet).toBeDefined();
  });

  it('is said once, at the surface over the hand and with the row\'s cue, in every water of the ground, for either hand', () => {
    expect(waters.length).toBeGreaterThan(0);
    waters.forEach((water, i) => {
      const hand = i % 2 === 0 ? 'main' : 'other';
      const p = under(water.shape);
      const top = surfaceOver(waters, [p[0] + fast, p[1], p[2]]);
      expect(surfaceOver(waters, p), water.id).not.toBeNull();
      expect(top, water.id).not.toBeNull();
      const events: TickEvent[] = [];
      const start = rested(stateIn(CROSSING, wet), hand, p, events);
      // Coming to the place and resting there says nothing.
      expect(actsIn(events), water.id).toEqual([]);
      const after = drawnFrom(start, hand, p, fast, 1, events);
      expect(actsIn(events), water.id).toEqual([row.id]);
      expect(said(events).map((e) => (e.kind === 'cue' ? e.cue : '')), water.id).toEqual(row.cues);
      expect(said(events).length, water.id).toBeGreaterThan(0);
      for (const e of said(events)) {
        const at = e.kind === 'cue' && e.p ? e.p : [NaN, NaN, NaN];
        [p[0] + fast, top as number, p[2]].forEach((v, k) => expect(at[k], water.id).toBeCloseTo(v, 9));
      }
      expect(refusedIn(events), water.id).toEqual([]);
      // The state of the table stays as it was.
      expect(after.walker.table).toEqual(start.walker.table);
      expect((after.slots[NAME] as WatersSlot)[hand], water.id).toBe(again);
    });
  });

  it('is not said for a hand that is slow, over the surface or only coming into the water, and not in a state that is not on the areas\' list and has no water within the hand\'s reach', () => {
    const water = waters.find((w) => w.id.startsWith(`${CROSSING}.`)) ?? waters[0];
    const p = under(water.shape);
    const top = topOf(water.shape);
    // Slow, under the surface.
    let events: TickEvent[] = [];
    drawnFrom(rested(stateIn(CROSSING, wet), 'main', p, events), 'main', p, slow, 30, events);
    expect(actsIn(events)).toEqual([]);
    // Fast, a hand's breadth over the surface.
    events = [];
    const over: Vec3 = [p[0], top + 0.05, p[2]];
    drawnFrom(rested(stateIn(CROSSING, wet), 'main', over, events), 'main', over, fast, 30, events);
    expect(actsIn(events)).toEqual([]);
    // Coming in from over the surface, fast: not in the tick it comes in, and then as it is drawn on under it.
    events = [];
    const start = rested(stateIn(CROSSING, wet), 'main', over, events);
    const came = tick(start, handAt(start, 'main', [p[0] + fast, p[1], p[2]]), events);
    expect(actsIn(events)).toEqual([]);
    tick(came, handAt(came, 'main', [p[0] + 2 * fast, p[1], p[2]]), events);
    expect(actsIn(events)).toEqual([row.id]);
    // In a state that is not on the areas' list and has no water within the hand's reach (the lead's ruling HR-4 of
    // Dec 14, 2026): nothing said, and nothing asked of the table that it refuses. The reach is an arm's length, the
    // farthest a desktop hand is reached out (engine.desktopHandFarM); the hand is drawn on within it, at a height
    // under the top of every water of the ground, so that only the plan keeps it out of one.
    const reach = (world.sources.config as unknown as { engine: { desktopHandFarM: number } }).engine.desktopHandFarM;
    expect(reach).toBeGreaterThan(0);
    const low = Math.min(...waters.map((w) => topOf(w.shape))) - 0.05;
    const dryStates = wayStates().filter((s) => !held.includes(s) && DRY_UNITS.includes(unitOf.get(s) as string));
    expect(DRY_UNITS.every((unit) => dryStates.some((s) => unitOf.get(s) === unit))).toBe(true);
    for (const unit of DRY_UNITS) {
      const dry = dryStates.find((s) => unitOf.get(s) === unit) as string;
      const start = stateIn(unit, dry);
      const feet = start.walker.feet;
      // No water of the ground within reach of him in plan: none holds a point of a square of twice the reach to each side about his feet, on a grid finer than the hand's whole way.
      for (let dx = -2 * reach; dx <= 2 * reach; dx += 0.1) for (let dz = -2 * reach; dz <= 2 * reach; dz += 0.1) expect(waters.some((w) => inside(w.shape, feet[0] + dx, feet[2] + dz)), `${dry}: ${dx.toFixed(1)}, ${dz.toFixed(1)}`).toBe(false);
      const q: Vec3 = [feet[0] + reach - 30 * fast, low, feet[2]];
      events = [];
      drawnFrom(rested(start, 'main', q, events), 'main', q, fast, 30, events);
      expect(actsIn(events), dry).toEqual([]);
      expect(said(events), dry).toEqual([]);
      expect(refusedIn(events), dry).toEqual([]);
    }
  });

  it('is not said again for the same hand before the build\'s time is over, and is said for the other hand meanwhile', () => {
    const water = waters.find((w) => w.id.startsWith(`${CROSSING}.`)) ?? waters[0];
    const p = under(water.shape);
    const events: TickEvent[] = [];
    let now = rested(stateIn(CROSSING, wet), 'main', p, events);
    // Drawn on without a stop: said at the first tick, and again only when the time is over.
    now = drawnFrom(now, 'main', p, fast, again, events);
    expect(actsIn(events)).toEqual([row.id]);
    now = tick(now, handAt(now, 'main', [p[0] + (again + 1) * fast, p[1], p[2]]), events);
    expect(actsIn(events)).toEqual([row.id, row.id]);
    // The other hand has a time of its own.
    const q: Vec3 = [p[0], p[1], p[2] + 0.2];
    const held2 = (state: WorldState, x: number): TickInputs => handAt(state, 'other', [q[0] + x, q[1], q[2]], handAt(state, 'main', [p[0] + (again + 1) * fast, p[1], p[2]]));
    now = tick(now, held2(now, 0), events);
    now = tick(now, held2(now, 0), events);
    expect(actsIn(events)).toEqual([row.id, row.id]);
    tick(now, held2(now, fast), events);
    expect(actsIn(events)).toEqual([row.id, row.id, row.id]);
  });

  it('is not said for a hand that hangs in the water and is carried along as the walker wades', () => {
    // The walker at the end of the wade of the crossing, in the water, then wading back the way he faces.
    let now = stateIn(CROSSING, lastStateOf(CROSSING));
    const path = pathOf(CROSSING);
    for (const point of path) now = walkTo(now, point);
    now = walkTo(now, path[path.length - 2], { maxTicks: 3 });
    const surface = now.walker.waterYM;
    expect(surface).not.toBeNull();
    expect(held).toContain(now.walker.table.at);
    const rig = now.walker.rig;
    const still = stillInputs(world);
    const hangs = (move: number): TickInputs => ({ ...still, hands: { ...still.hands, main: { p: [0.2, (surface as number) - rig.p[1] - 0.15, -0.3], q: still.hands.main.q } }, move: { forward: move, right: 0, run: false } });
    now = tick(tick(now, hangs(0)), hangs(0));
    const from = now.walker.feet;
    const events: TickEvent[] = [];
    for (let i = 0; i < 40; i++) {
      now = tick(now, hangs(1), events);
      expect(surfaceOver(waters, now.walker.hands.main.p)).not.toBeNull();
    }
    expect(Math.hypot(now.walker.feet[0] - from[0], now.walker.feet[2] - from[2])).toBeGreaterThan(0.3);
    expect(actsIn(events).filter((id) => id === row.id)).toEqual([]);
  });

  it('gives the same slot from the same ticks', () => {
    const water = waters[0];
    const p = under(water.shape);
    const run = () => drawnFrom(rested(stateIn(CROSSING, wet), 'main', p, []), 'main', p, fast, 5, []).slots[NAME];
    expect(run()).toEqual(run());
  });
});
