// Where a state made by a preset stands (the lead's call of Dec 3, 2026, 5:44 AM MT): at the first point of the
// path of the preset's unit, or, where the state's row names a stop of its own, at that stop, where the row's
// words hold. The foot of the stair of the flooded room is "waist-deep": the path's first point is on the stair,
// where the water starts, and the row's stop is the path's first stop that stands in the water. These tests hold
// the rows, the place and the facing; the water is read from world/layout.json, every name from the table.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { headingOf, inside } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import type { LayoutArea, WalkSources } from './sources.ts';
import { makeState, makeWorld, presetPlace, stepState, stillInputs } from './state.ts';
import { placeOf } from './step.ts';
import { gatherSystems } from './systems.ts';
import { allActs, allStates, buildWalkTable } from './table.ts';
import { firstStandOf } from './testworld.ts';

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

  it('every other unit is made at the first point of its path, as before; the one whose first point lies on the boat that rides in, abreast of the camera over that boat', () => {
    const units = new Set(withStop.map((s) => s.unit));
    let seen = 0;
    const moved: string[] = [];
    for (const area of sources.layout.areas) {
      if (units.has(area.unit) || area.path.length === 0) continue;
      const made = makeState(world, seed, area.unit);
      const first: number[] = [area.path[0].p[0], area.path[0].p[1], area.path[0].p[2]];
      const stands = firstStandOf(area);
      // He stands on the layout's own height there where no ground of a system lies under him (this world has none).
      expect([made.walker.feet[0], made.walker.feet[2]], area.unit).toEqual([stands[0], stands[2]]);
      if (stands[0] !== first[0] || stands[2] !== first[2]) moved.push(area.unit);
      else expect(made.walker.feet, area.unit).toEqual(first);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    // One unit only stands elsewhere than on its path's first point: the one a solid of the layout rides into.
    expect(moved).toEqual(sources.layout.areas.filter((a) => a.solids.some((s) => s.line_in !== undefined)).map((a) => a.unit));
    expect(moved.length).toBe(1);
  });

  it('a preset that is no unit still makes the walk\'s first state where the route first stands', () => {
    const first = sources.layout.areas.find((a) => a.path.length > 0)!;
    const made = makeState(world, seed, 'start');
    expect(made.walker.table.at).toBe(table.first);
    expect(made.walker.feet).toEqual(firstStandOf(first));
  });

  it('a stop holds only on the path of the preset\'s own unit: a preset of no unit, or of a unit with no path, stands at the route\'s first point', () => {
    const first = sources.layout.areas.find((a) => a.path.length > 0)!;
    const stop = foot.stop as number;
    expect(first.path[stop], 'the route\'s first area has such a stop, so the test tells the two apart').toBeDefined();
    expect(first.path[stop].p).not.toEqual(first.path[0].p);
    expect(presetPlace(sources, 'start', stop)).toEqual(presetPlace(sources, 'start'));
    expect(presetPlace(sources, 'start', stop).p).toEqual(firstStandOf(first));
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

// The side room (the lead's ruling of Dec 3, 2026, 9:00 AM MT): the layout's first point of its path lies in the pool
// of the room before, at the side doorway, and nothing of the layout is moved. The cell the preset makes names the
// path's first stop inside the room's own bounds. On the site that stop lies in the place of the cell, and the table
// stays there while the walker stands; made at the path's first point he is out of the state at the first tick.
describe('where the cell of a room stands whose path starts in the room before', () => {
  const within = (area: LayoutArea, p: number[]): boolean => area.bounds !== undefined && p[0] >= area.bounds.min[0] && p[0] <= area.bounds.max[0] && p[2] >= area.bounds.min[2] && p[2] <= area.bounds.max[2];
  const startsOutside = sources.layout.areas.filter((a) => a.bounds !== undefined && a.path.length > 0 && !within(a, a.path[0].p));
  const rows = withStop.filter((s) => s.id !== foot.id);

  it('the row names a stop: the first of its path inside the room\'s own bounds, and the path\'s first point lies outside them', () => {
    expect(rows.length).toBeGreaterThan(0);
    // Not every path that starts outside its bounds asks for a stop: where the state of the preset holds at the path's
    // first point on the site, the row names none (the test below holds that for every unit).
    for (const row of rows) expect(startsOutside.map((a) => a.unit)).toContain(row.unit);
    for (const row of rows) {
      const area = areaOf(row.unit);
      const stop = row.stop as number;
      expect(stop).toBeGreaterThan(0);
      expect(within(area, area.path[stop].p)).toBe(true);
      for (let i = 0; i < stop; i += 1) expect(within(area, area.path[i].p), `stop ${i}`).toBe(false);
      // The state the preset of the unit makes is the one that names it.
      expect(makeState(world, seed, row.unit).walker.table.at).toBe(row.id);
    }
  });

  it('on the site he is made in the place of the cell and the table stays there while he stands; a broken copy, with no stop on the row, is out of it at once', () => {
    const site = makeWorld(sources, gatherSystems());
    const second = Math.round(1 / site.tickSeconds);
    const stood = (w: typeof site, unit: string) => {
      let s = makeState(w, seed, unit);
      const made = s;
      for (let i = 0; i < second; i += 1) s = stepState(w, s, stillInputs(w)).state;
      return { made, after: s };
    };
    for (const row of rows) {
      const { made, after } = stood(site, row.unit);
      expect(made.walker.table.at).toBe(row.id);
      const places = site.ground.places.filter((p) => p.state === placeOf(site.table, row.id));
      expect(places.some((p) => inside(p.shape, made.walker.feet[0], made.walker.feet[2])), row.id).toBe(true);
      expect(after.walker.table.at, row.id).toBe(row.id);
      expect(after.walker.feet).toEqual(made.walker.feet);
      // Broken: the row names no stop, so he is made at the path's first point, in the pool of the room before.
      const table = structuredClone(site.table);
      delete allStates(table).find((s) => s.id === row.id)!.stop;
      const broken = stood({ ...site, table }, row.unit);
      expect(broken.made.walker.table.at).toBe(row.id);
      expect(broken.made.walker.feet).not.toEqual(made.walker.feet);
      expect(broken.after.walker.table.at).not.toBe(row.id);
    }
  });

  it('on the site the state a preset of a unit makes holds while the walker stands there a second, for every unit with a path', () => {
    const site = makeWorld(sources, gatherSystems());
    const second = Math.round(1 / site.tickSeconds);
    let seen = 0;
    for (const area of sources.layout.areas) {
      if (area.path.length === 0) continue;
      let s = makeState(site, seed, area.unit);
      const made = s.walker.table.at;
      for (let i = 0; i < second; i += 1) s = stepState(site, s, stillInputs(site)).state;
      expect(s.walker.table.at, area.unit).toBe(made);
      seen += 1;
    }
    expect(seen).toBe(sources.layout.areas.filter((a) => a.path.length > 0).length);
  });
});
