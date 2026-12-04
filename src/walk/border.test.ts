// A border walked each way (the lead's ruling of Dec 3, 2026, 7:31 PM MT): of a pair of states that a going by
// place joins each way, the going to the earlier state is not taken while his feet still stand in a place of the
// state he is in. So the table never steps back across a border while the feet go one way through it, though the
// two places share ground there; and no tick of a going forward changes. The border is found by code: the one pair
// of the table whose places, as the site's systems give them, share a point (the run of the landing and the start
// of the boardwalk, on the run's left side). Nothing here is a number of the layout or the config written down.
// A broken copy run by hand on Dec 3, 2026: a walk that takes the going back wherever his feet stand in its place
// fails the three tests of the walker in the shared ground.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { Shape, TickEvent, World, WorldState } from './contract.ts';
import { moveToward } from './drive.ts';
import { inside } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { allActs, allStates } from './table.ts';
import { SLOW_TEST_MS } from './testworld.ts';
import type { ActRow } from './types.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, gatherSystems());
const order = allStates(world.table).map((s) => s.id);
const placesOf = (state: string): Shape[] => world.ground.places.filter((p) => p.state === state).map((p) => p.shape);
const within = (state: string, x: number, z: number): boolean => placesOf(state).some((s) => inside(s, x, z));

/** The goings by place alone: no thing, no step, no head, no line. */
const byPlace = allActs(world.table).filter((a) => a.by === 'walker' && a.thing === undefined && a.step === undefined && a.head === undefined && a.line === undefined);
/** The pairs of them that join two states each way: `on` leads to the later state of the table, `back` to the earlier. */
const pairs = byPlace.flatMap((on) => {
  const back = byPlace.find((b) => b.from === on.to && b.to === on.from);
  return back && order.indexOf(on.from) < order.indexOf(on.to) ? [{ on, back }] : [];
});

/** The test's own lattice over a box, in metres: fine enough to find ground a walker stands in for a tick. */
const LATTICE_M = 0.01;
/** The points of a box's plan on the lattice. */
function pointsOf(s: Shape): [number, number][] {
  if (s.kind !== 'box') return [];
  const r = Math.hypot(s.size[0], s.size[2]) / 2;
  const out: [number, number][] = [];
  for (let x = s.centre[0] - r; x <= s.centre[0] + r; x += LATTICE_M) for (let z = s.centre[2] - r; z <= s.centre[2] + r; z += LATTICE_M) if (inside(s, x, z)) out.push([x, z]);
  return out;
}
/** The ground two states share: the lattice's points of the later state's places near the earlier one's that lie in both. */
function shared(pair: { on: ActRow; back: ActRow }): [number, number][] {
  return placesOf(pair.on.from).flatMap((s) => pointsOf(s)).filter(([x, z]) => within(pair.on.to, x, z));
}

const walkTo = (s: WorldState, p: readonly [number, number]): { state: WorldState; events: TickEvent[] } => {
  const still = stillInputs(world);
  return stepState(world, s, { ...still, move: moveToward(world, s, still, p) });
};
const movesOf = (events: TickEvent[]): { from: string; to: string }[] => events.flatMap((e) => (e.kind === 'table' && e.event.kind === 'moved' ? [{ from: e.event.from, to: e.event.to }] : []));
/** Walks to a point; the table's moves on the way, each with its tick. */
function walked(from: WorldState, p: readonly [number, number], mostTicks: number): { end: WorldState; moves: { tick: number; from: string; to: string }[]; sharedTicks: number } {
  let s = from;
  const moves: { tick: number; from: string; to: string }[] = [];
  let sharedTicks = 0;
  for (let n = 0; n < mostTicks && Math.hypot(s.walker.feet[0] - p[0], s.walker.feet[2] - p[1]) > 1e-6; n += 1) {
    const r = walkTo(s, p);
    s = r.state;
    for (const m of movesOf(r.events)) moves.push({ tick: s.tick, ...m });
    if (border && within(border.on.from, s.walker.feet[0], s.walker.feet[2]) && within(border.on.to, s.walker.feet[0], s.walker.feet[2])) sharedTicks += 1;
  }
  return { end: s, moves, sharedTicks };
}

const overlaps = pairs.map((pair) => ({ pair, points: shared(pair) })).filter((x) => x.points.length > 0);
const border = overlaps[0]?.pair;
const wedge = overlaps[0]?.points ?? [];
/** The shared ground where it is deepest along the way: the lattice's line of it with the most points, and that line's middle. */
const lines = new Map<number, [number, number][]>();
for (const p of wedge) lines.set(Math.round(p[0] / LATTICE_M), [...(lines.get(Math.round(p[0] / LATTICE_M)) ?? []), p]);
const deepest = [...lines.values()].reduce<[number, number][]>((a, b) => (b.length > a.length ? b : a), []);
/** Its middle, and a point on either side of it along the way the earlier state's place runs: one in the earlier place alone, one in the later alone. */
const mid: [number, number] = [deepest.reduce((a, p) => a + p[0], 0) / Math.max(1, deepest.length), deepest.reduce((a, p) => a + p[1], 0) / Math.max(1, deepest.length)];
/** How far either side of the shared ground he starts and ends, the test's own. */
const REACH_M = 0.5;
const run = border ? (placesOf(border.on.from).find((s) => inside(s, mid[0], mid[1])) as Extract<Shape, { kind: 'box' }>) : undefined;
const axis: [number, number] = run ? [Math.sin((run.turnYDeg * Math.PI) / 180), Math.cos((run.turnYDeg * Math.PI) / 180)] : [0, 1];
/** Which way along the axis the earlier place lies from the shared ground: towards its own middle. */
const sign = run ? Math.sign((run.centre[0] - mid[0]) * axis[0] + (run.centre[2] - mid[1]) * axis[1]) : 1;
const before: [number, number] = [mid[0] + axis[0] * sign * REACH_M, mid[1] + axis[1] * sign * REACH_M];
const after: [number, number] = [mid[0] - axis[0] * sign * REACH_M, mid[1] - axis[1] * sign * REACH_M];
const MOST = 60 * cfg.clock.tickHz;

describe('a border walked each way: the pairs of the table and their places on the site', () => {
  it('the table has pairs of states joined by a going by place each way, and each of their states has a place', () => {
    expect(pairs.length).toBeGreaterThan(1);
    for (const { on, back } of pairs) {
      expect(placesOf(on.to).length, on.id).toBeGreaterThan(0);
      expect(placesOf(back.to).length, back.id).toBeGreaterThan(0);
    }
  });

  it('one pair shares ground; a point before it lies in the earlier state\'s place alone, a point after it in the later one\'s alone', () => {
    expect(overlaps.length).toBe(1);
    expect(wedge.length).toBeGreaterThan(0);
    expect(within(border.on.from, before[0], before[1]) && !within(border.on.to, before[0], before[1])).toBe(true);
    expect(within(border.on.to, after[0], after[1]) && !within(border.on.from, after[0], after[1])).toBe(true);
  });
});

describe('a border walked each way: a walker who crosses the shared ground', () => {
  // Made in the later state by its unit's preset, he walks back over the border first: so he comes to the earlier state as a walker does.
  const made = makeState(world, cfg.seed, border.on.to.split('.')[0]);
  const there = walked(made, after, MOST);
  const back = walked(there.end, before, MOST);
  const on = walked(back.end, after, MOST);

  it('is made in the later state, and walking back he goes to the earlier state once, when his feet have left the later state\'s place', () => {
    expect(made.walker.table.at).toBe(border.on.to);
    expect(there.moves).toEqual([]);
    expect([there.end.walker.feet[0], there.end.walker.feet[2]].map((v, i) => Math.abs(v - after[i]) < 1e-5)).toEqual([true, true]);
    expect(back.sharedTicks).toBeGreaterThan(1);
    expect(back.moves.map((m) => [m.from, m.to])).toEqual([[border.on.to, border.on.from]]);
    expect(back.end.walker.table.at).toBe(border.on.from);
    expect([back.end.walker.feet[0], back.end.walker.feet[2]].map((v, i) => Math.abs(v - before[i]) < 1e-5)).toEqual([true, true]);
  });

  it('walking on, his feet going one way through the shared ground, the table goes on once and never steps back', () => {
    expect(on.sharedTicks).toBeGreaterThan(1);
    expect(on.moves.map((m) => [m.from, m.to])).toEqual([[border.on.from, border.on.to]]);
    expect(on.end.walker.table.at).toBe(border.on.to);
  });

  it('the going on comes at the first tick his feet stand in the later state\'s place: no tick of a going forward changes', () => {
    let s = back.end;
    let first: number | null = null;
    for (let n = 0; n < MOST && first === null; n += 1) {
      s = walkTo(s, after).state;
      if (within(border.on.to, s.walker.feet[0], s.walker.feet[2])) first = s.tick;
    }
    expect(first).not.toBeNull();
    expect(on.moves[0].tick).toBe(first);
  });

  it('standing still in the shared ground, in either state, the table does not move', () => {
    for (const from of [there.end, back.end]) {
      const stood = walked(from, mid, MOST).end;
      expect(within(border.on.from, stood.walker.feet[0], stood.walker.feet[2]) && within(border.on.to, stood.walker.feet[0], stood.walker.feet[2])).toBe(true);
      let s = stood;
      const moves: { from: string; to: string }[] = [];
      for (let n = 0; n < cfg.clock.tickHz; n += 1) {
        const r = stepState(world, s, stillInputs(world));
        s = r.state;
        moves.push(...movesOf(r.events));
      }
      expect(moves, from.walker.table.at).toEqual([]);
      expect(s.walker.table.at).toBe(stood.walker.table.at);
    }
  });
});
