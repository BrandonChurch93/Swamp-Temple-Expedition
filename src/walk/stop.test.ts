// Where a state made by a preset stands (the lead's call of Dec 3, 2026, 5:44 AM MT): at the first point of the
// path of the preset's unit, or, where the state's row names a stop of its own, at that stop, where the row's
// words hold. The foot of the stair of the flooded room is "waist-deep": the path's first point is on the stair,
// where the water starts, and the row's stop is the path's first stop that stands in the water. These tests hold
// the rows, the place and the facing; the water is read from world/layout.json, every name from the table.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { headingOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import type { LayoutArea, WalkSources } from './sources.ts';
import { makeState, makeWorld, presetPlace } from './state.ts';
import { allActs, allStates, buildWalkTable } from './table.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const world = makeWorld(sources, []);
const table = world.table;
const areaOf = (unit: string, from: WalkSources = sources): LayoutArea => from.layout.areas.find((a) => a.unit === unit)!;
/** The rows that name a stop of their own, and the one where the head goes under: its words say how deep he stands. */
const withStop = allStates(table).filter((s) => s.stop !== undefined);
const duck = allActs(table).find((a) => a.head === 'under')!;
const foot = allStates(table).find((s) => s.id === duck.from)!;
/** How deep a point of an area's path stands in the area's water by the layout, or 0 where it stands in none. */
const depthAt = (area: LayoutArea, p: number[]): number => Math.max(0, ...area.solids
  .filter((w) => w.kind === 'water' && w.size !== undefined && Math.abs(p[0] - w.centre[0]) <= w.size[0] / 2 && Math.abs(p[2] - w.centre[2]) <= w.size[2] / 2)
  .map((w) => w.centre[1] + (w.size as number[])[1] / 2 - p[1]));

describe('where a state made by a preset stands', () => {
  it('the state where the head goes under names a stop: the first of its path that stands in the water, and not the path\'s first point', () => {
    expect(withStop.map((s) => s.id)).toContain(foot.id);
    const area = areaOf(foot.unit);
    const stop = foot.stop as number;
    expect(stop).toBeGreaterThan(0);
    expect(depthAt(area, area.path[stop].p)).toBeGreaterThan(0);
    for (let i = 0; i < stop; i += 1) expect(depthAt(area, area.path[i].p), `stop ${i}`).toBe(0);
  });

  it('a state made at the preset of such a unit is that state, at that stop, facing along the path', () => {
    for (const row of withStop) {
      const area = areaOf(row.unit);
      const at = area.path[row.stop as number].p;
      const next = area.path[(row.stop as number) + 1].p;
      const made = makeState(world, seed, row.unit);
      expect(made.walker.table.at).toBe(row.id);
      expect(made.walker.feet).toEqual([at[0], at[1], at[2]]);
      expect(made.walker.rig.yawDeg).toBeCloseTo(headingOf(next[0] - at[0], next[2] - at[2]), 9);
      expect(made.walker.feet).not.toEqual(presetPlace(sources, row.unit).p);
    }
  });

  it('every other unit is made at the first point of its path, as before', () => {
    const units = new Set(withStop.map((s) => s.unit));
    let seen = 0;
    for (const area of sources.layout.areas) {
      if (units.has(area.unit) || area.path.length === 0) continue;
      const made = makeState(world, seed, area.unit);
      expect(made.walker.feet, area.unit).toEqual([area.path[0].p[0], area.path[0].p[1], area.path[0].p[2]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a preset that is no unit still makes the walk\'s first state at the route\'s first point', () => {
    const first = sources.layout.areas.find((a) => a.path.length > 0)!;
    const made = makeState(world, seed, 'start');
    expect(made.walker.table.at).toBe(table.first);
    expect(made.walker.feet).toEqual([first.path[0].p[0], first.path[0].p[1], first.path[0].p[2]]);
  });

  it('a stop holds only on the path of the preset\'s own unit: a preset of no unit, or of a unit with no path, stands at the route\'s first point', () => {
    const first = sources.layout.areas.find((a) => a.path.length > 0)!;
    const stop = foot.stop as number;
    expect(first.path[stop], 'the route\'s first area has such a stop, so the test tells the two apart').toBeDefined();
    expect(first.path[stop].p).not.toEqual(first.path[0].p);
    expect(presetPlace(sources, 'start', stop)).toEqual(presetPlace(sources, 'start'));
    expect(presetPlace(sources, 'start', stop).p).toEqual([first.path[0].p[0], first.path[0].p[1], first.path[0].p[2]]);
    const bare = structuredClone(sources);
    areaOf(foot.unit, bare).path = [];
    expect(presetPlace(bare, foot.unit, stop)).toEqual(presetPlace(bare, 'start'));
    // And on its own path the stop is taken.
    const own = areaOf(foot.unit).path[stop].p;
    expect(presetPlace(sources, foot.unit, stop).p).toEqual([own[0], own[1], own[2]]);
  });

  it('where the layout has no water there, or no path, the row names no stop, and the state is made at the path\'s first point', () => {
    const dry = structuredClone(sources);
    const area = areaOf(foot.unit, dry);
    area.solids = area.solids.filter((w) => w.kind !== 'water');
    const dryWorld = makeWorld(dry, []);
    expect(allStates(dryWorld.table).find((s) => s.id === foot.id)!.stop).toBeUndefined();
    expect(makeState(dryWorld, seed, foot.unit).walker.feet).toEqual([area.path[0].p[0], area.path[0].p[1], area.path[0].p[2]]);
    const bare = structuredClone(sources);
    areaOf(foot.unit, bare).path = [];
    expect(allStates(buildWalkTable(bare)).find((s) => s.id === foot.id)!.stop).toBeUndefined();
  });
});
