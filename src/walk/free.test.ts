// "In the water" and "on the way down" (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rule 1),
// read from a walker's feet by ./free.ts, on the site as the systems of the folders give it. The way down is found
// by code; no number of the layout or the config is written down here. The small lines of the plan that the lists
// are made with are tried on the test's own numbers.
// Broken copies run by hand on Dec 3, 2026: a `wetOf` that reads the plan of a tread and not its height fails
// "reads his feet"; one that leaves the seams out fails "a walker down the way and back up"; one that says
// "on the way down" of feet under the surface fails both.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { WorldState } from './contract.ts';
import { awayFrom, moveToward, REACHED_M } from './drive.ts';
import { crossingOf, freeFigures, nearestOn, shortOfEnd, waysDown, wetOf, type Wet } from './free.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, gatherSystems());
const ways = waysDown(world);
const surfaceOver = (x: number, z: number): number | null => {
  const tops = world.ground.waters.filter((w) => inside(w.shape, x, z)).map((w) => topOf(w.shape));
  return tops.length === 0 ? null : Math.max(...tops);
};

describe('the way down into the water', () => {
  it('is one way of steps of the site, a way of `stairs` of its unit, with dry steps and steps under the surface', () => {
    expect(ways.map((w) => w.id.split('.').length)).toEqual([2]);
    const [unit, key] = ways[0].id.split('.');
    expect(Object.keys((cfg.units[unit]?.build?.stairs ?? {}) as object)).toContain(key);
    const under = ways[0].steps.map((s) => { const y = surfaceOver(s.shape.centre[0], s.shape.centre[2]); return y !== null && topOf(s.shape) < y; });
    expect(under).toContain(true);
    expect(under).toContain(false);
    // From the highest step down, the dry ones come first.
    expect(under).toEqual([...under].sort((a, b) => Number(a) - Number(b)));
    expect(ways[0].floors.length).toBeGreaterThanOrEqual(ways[0].steps.length);
  });

  it('is told from the other floors by the ids of the steps: every floor named `<way>/<n>` is a step of a way of `stairs`', () => {
    const stairs = Object.entries(cfg.units).flatMap(([unit, u]) => Object.keys((u.build?.stairs ?? {}) as object).map((key) => `${unit}.${key}`));
    const named = world.ground.floors.map((f) => /^([^/]+)\/\d+$/.exec(f.id)?.[1]).filter((way): way is string => way !== undefined);
    expect(named.length).toBeGreaterThan(0);
    for (const way of named) expect(stairs, way).toContain(way);
  });
});

describe('where a walker is to the water', () => {
  it('reads his feet: on a dry step he is on the way down, under the surface he is in the water, and over a step at another height he is neither', () => {
    for (const step of ways[0].steps) {
      const [x, , z] = step.shape.centre;
      const top = topOf(step.shape);
      const surface = surfaceOver(x, z);
      const dry = surface === null || top >= surface;
      expect(wetOf(world, { feet: [x, top, z], waterYM: dry ? null : surface }), step.id).toEqual({ inWater: !dry, onWayDown: dry });
      // On a floor that lies over the step, a rise higher: the deck over the way's top, or a boat.
      expect(wetOf(world, { feet: [x, top + cfg.walk.build.stepRiseM, z], waterYM: null }), step.id).toEqual({ inWater: false, onWayDown: false });
    }
    // In water somewhere else, far from the way: in the water, and that is all.
    const other = world.ground.waters[world.ground.waters.length - 1].shape;
    expect(wetOf(world, { feet: [other.centre[0], topOf(other) - cfg.walk.build.wadeFullDepthM, other.centre[2]], waterYM: topOf(other) })).toEqual({ inWater: true, onWayDown: false });
    // Dry feet at the height of the surface are not under it.
    expect(wetOf(world, { feet: [other.centre[0], topOf(other), other.centre[2]], waterYM: topOf(other) }).inWater).toBe(false);
  });

  it('holds for a walker down the way and back up: neither on the deck, on the way down on its dry steps each way, in the water between', () => {
    const still = stillInputs(world);
    const highest = ways[0].steps[0].shape.centre;
    const back = setBackPresets(world).reduce((a, b) => (Math.hypot(b.row.point[0] - highest[0], b.row.point[2] - highest[2]) < Math.hypot(a.row.point[0] - highest[0], a.row.point[2] - highest[2]) ? b : a));
    const unit = ways[0].id.split('.')[0];
    const foot = sources.layout.areas.find((a) => a.unit === unit)!.path[0].p;
    let state = makeState(world, cfg.seed, back.name);
    const seen: { wet: Wet; at: string }[] = [];
    const go = (p: readonly [number, number]): void => {
      // More ticks than the way takes wading, twice over: the walk ends it sooner.
      const cap = 2 * Math.ceil(awayFrom(state, p) / (cfg.walk.wadeSpeedMps * world.tickSeconds));
      for (let i = 0; i < cap && awayFrom(state, p) > REACHED_M; i++) {
        state = stepState(world, state, { ...still, move: moveToward(world, state, still, p) }).state;
        seen.push({ wet: wetOf(world, state.walker), at: state.walker.table.at });
      }
      expect(awayFrom(state, p)).toBeLessThanOrEqual(REACHED_M);
    };
    const start: WorldState = state;
    expect(wetOf(world, start.walker)).toEqual({ inWater: false, onWayDown: false });
    go([foot[0], foot[2]]);
    const turnedAt = seen.length;
    go([back.row.point[0], back.row.point[2]]);
    const word = (s: { wet: Wet }): string => (s.wet.inWater ? 'water' : s.wet.onWayDown ? 'way' : 'dry');
    const runs = seen.map(word).filter((w, i, all) => i === 0 || all[i - 1] !== w);
    expect(runs).toEqual(['dry', 'way', 'water', 'way', 'dry']);
    // Never both at one tick.
    expect(seen.some((s) => s.wet.inWater && s.wet.onWayDown)).toBe(false);
    // Why it is his feet that are read: at his first step down the table still has the state of the deck, and on
    // the dry steps of the way back up it has a state of the water.
    const firstDown = seen.findIndex((s) => s.wet.onWayDown);
    expect(seen[firstDown].at).toBe(start.walker.table.at);
    const up = seen.slice(turnedAt).filter((s) => s.wet.onWayDown);
    expect(up.length).toBeGreaterThan(0);
    for (const s of up) expect(s.at).not.toBe(start.walker.table.at);
  });
});

describe('the figures of the lists', () => {
  it('are those of walk.build.freeWalkers, the times in whole ticks: not more than the gap between starts, not less than a stand or a press', () => {
    const f = cfg.walk.build.freeWalkers;
    const got = freeFigures(world);
    expect(got.startsApartTicks * world.tickSeconds).toBeLessThanOrEqual(f.startsApartSeconds + 1e-9);
    expect((got.startsApartTicks + 1) * world.tickSeconds).toBeGreaterThan(f.startsApartSeconds + 1e-9);
    for (const [ticks, seconds] of [[got.standTicks, f.standSeconds], [got.pressTicks, f.pressSeconds]]) {
      expect(ticks * world.tickSeconds).toBeGreaterThanOrEqual(seconds - 1e-9);
      expect((ticks - 1) * world.tickSeconds).toBeLessThan(seconds - 1e-9);
    }
    expect([got.headBelowM, got.atLeast]).toEqual([f.headBelowM, f.atLeastLists]);
    const without = { ...world, sources: { ...sources, config: { ...cfg, walk: { ...cfg.walk, build: { ...cfg.walk.build, freeWalkers: { ...f, standSeconds: 0 } } } } } };
    expect(() => freeFigures(without)).toThrow('above zero is wanted');
  });
});

describe('the lines of the plan the lists are made with', () => {
  // The test's own numbers, in metres: an L of two stretches, 4 long and 3 long.
  const line = [[0, 0], [4, 0], [4, 3]] as const;

  it('the nearest point of a line: on a stretch, at a corner, at an end', () => {
    expect(nearestOn(line, [1, 2])).toEqual([1, 0]);
    expect(nearestOn(line, [6, -1])).toEqual([4, 0]);
    expect(nearestOn(line, [5, 9])).toEqual([4, 3]);
    expect(nearestOn(line, [3.5, 2])).toEqual([4, 2]);
  });

  it('where two lines cross: the first crossing along the first, and none where they pass each other by', () => {
    expect(crossingOf([[2, -1], [2, 5]], line)).toEqual([2, 0]);
    expect(crossingOf([[5, 2], [-1, 2]], line)).toEqual([4, 2]);
    // It crosses both stretches: the one met first along it counts.
    expect(crossingOf([[1, -1], [5, 3]], line)).toEqual([2, 0]);
    expect(crossingOf([[5, 3], [1, -1]], line)).toEqual([4, 2]);
    expect(crossingOf([[0, 1], [3, 1]], line)).toBeNull();
  });

  it('a point short of a line\'s end, along it and round its corner', () => {
    expect(shortOfEnd(line, 0)).toEqual([4, 3]);
    expect(shortOfEnd(line, 1)).toEqual([4, 2]);
    expect(shortOfEnd(line, 5)).toEqual([2, 0]);
    expect(shortOfEnd(line, 70)).toEqual([0, 0]);
  });
});
