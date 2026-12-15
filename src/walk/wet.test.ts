// The states that stand in water: the list the areas give (`b.wet` in ./areas/), which `wetStatesOf` of ./table.ts
// hands to the checks. The free row of the hand drawn through the water held in these states alone until the lead's
// ruling HR-3 of Dec 14, 2026; it now holds in every state (./everywhere.ts), and the list is the areas' own.
// These tests hold the list against the site's own world:
// world/layout.json and the ground, the places and the waters of every folder that hands a system in. A state
// stands in water where the route does: a point of the route in its unit lies in its place, under the surface of
// water that stands. The route is the layout's path of the unit, its stops and the legs between them, and the leg
// that leads in from the area before; the height along a leg is the leg's own, from stop to stop (the lines held
// with scenes_far_builder, Dec 3, 2026, 9:04 AM MT). And where water rises: a set-back by water that a system moves holds in it, in
// the obstacle and on its point. The list is those states and no other. How deep the hand is, and where, is
// read by the scene from where the hand is; the list says in which states the walk stands him in water.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { World } from './contract.ts';
import { inside, topOf } from './geometry.ts';
import { HAND_ACT, handActRow } from './marks.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, setBackPresets } from './state.ts';
import { placeOf } from './step.ts';
import { gatherSystems } from './systems.ts';
import { allSetBacks, allStates, buildWalkTable, wetStatesOf } from './table.ts';
import type { WalkTable } from './types.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const site = makeWorld(sources, gatherSystems());

type How = 'stands' | 'rises';

/**
 * The legs of the route in a unit, each from a point to a point: the layout's path of the unit from stop to stop,
 * and before them the leg that leads in, from the last stop of the area before to the path's first. A path that
 * ends where it began is a side way, in and back out: the route does not go on from it, so the leg that leads in
 * to the area after it starts at the area before it.
 */
function legsOf(world: World, unit: string): [number[], number[]][] {
  const areas = world.sources.layout.areas.filter((a) => a.path.length > 0);
  const ends = (i: number): { first: number[]; last: number[] } => ({ first: areas[i].path[0].p, last: areas[i].path[areas[i].path.length - 1].p });
  const comesBack = (i: number): boolean => areas[i].path.length > 1 && ends(i).first.every((v, k) => v === ends(i).last[k]);
  const legs: [number[], number[]][] = [];
  areas.forEach((area, i) => {
    if (area.unit !== unit) return;
    let before = i - 1;
    while (before >= 0 && comesBack(before)) before -= 1;
    if (before >= 0) legs.push([ends(before).last, ends(i).first]);
    for (let k = 1; k < area.path.length; k += 1) legs.push([area.path[k - 1].p, area.path[k].p]);
  });
  return legs;
}

/** The points of a leg, its two ends among them, no further apart than the walker is wide; the height is the leg's own, from end to end. */
function alongLeg(world: World, [a, b]: [number[], number[]]): number[][] {
  const pieces = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / world.sources.config.walk.bodyWidthM));
  const out: number[][] = [];
  for (let k = 0; k <= pieces; k += 1) out.push(a.map((v, j) => v + ((b[j] - v) * k) / pieces));
  return out;
}

/** The states in which the walk stands the walker in water, each with what tells it. */
function inWater(world: World): Map<string, How> {
  const found = new Map<string, How>();
  const g = world.ground;
  const states = allStates(world.table);
  const unitOf = new Map(states.map((s) => [s.id, s.unit]));
  const routes = new Map<string, number[][]>();
  for (const s of states) {
    // The place is the state's own, or that of the state whose spot it shares; the route is that of the place's unit.
    const at = placeOf(world.table, s.id);
    const places = g.places.filter((p) => p.state === at);
    const unit = unitOf.get(at) as string;
    if (!routes.has(unit)) routes.set(unit, legsOf(world, unit).flatMap((leg) => alongLeg(world, leg)));
    // The walk's own measure (./state.ts, placed): the surface of a water at that spot lies over the feet.
    const under = (p: number[]): boolean => g.waters.some((w) => inside(w.shape, p[0], p[2]) && topOf(w.shape) > p[1]);
    if ((routes.get(unit) as number[][]).some((p) => under(p) && places.some((place) => inside(place.shape, p[0], p[2])))) found.set(s.id, 'stands');
  }
  for (const { name, row } of setBackPresets(world)) {
    // Water that rises is water a system moves: it is there at the tick the walker is made on the set-back's point.
    if (movingOf(world, makeState(world, seed, name)).every((m) => m.moving.waters.length === 0)) continue;
    for (const r of allSetBacks(world.table).filter((x) => x.to === row.to)) for (const id of [r.to, ...r.obstacle]) if (!found.has(id)) found.set(id, 'rises');
  }
  return found;
}

/** What is wrong with a list, in words: a state in water that it leaves out, a state it names that stands in none. */
function faultsOf(list: readonly string[], found: Map<string, How>): string[] {
  const out: string[] = [];
  for (const [id, how] of found) if (!list.includes(id)) out.push(`\`${id}\` is not on the list, and water ${how} in it`);
  for (const id of list) if (!found.has(id)) out.push(`\`${id}\` is on the list, and the site has no water in it`);
  return out;
}

const rows = site.table.free.filter((f) => f.thing === 'water');
const found = inWater(site);
// The list where it now lives: the areas' own, by the builder run on the world's sources (the lead's rulings HR-4 and HR-6 of Dec 14, 2026).
const list: readonly string[] = wetStatesOf(site.sources);

describe('the states that stand in water', () => {
  it('are one list of states of the table, with no state twice, of one row said of the water', () => {
    expect(rows.length).toBe(1);
    expect(list.length).toBeGreaterThan(0);
    expect(new Set(list).size).toBe(list.length);
    const ids = new Set(allStates(site.table).map((s) => s.id));
    for (const id of list) expect(ids.has(id), id).toBe(true);
    // A list, not every state: the site has states that stand in no water.
    expect(list.length).toBeLessThan(ids.size);
  });

  it('the whole table holds the one row of the hand through water, in every state: the row is laid only where the areas\' list is not empty (./everywhere.ts), and a table of the first areas alone has it from the first area that stands a state in water, and not before', () => {
    const hand = (table: WalkTable) => table.free.filter((f) => f.verb === HAND_ACT.verb && f.thing === HAND_ACT.thing);
    for (const whole of [buildWalkTable(sources), site.table]) {
      expect(hand(whole).length).toBe(1);
      expect(hand(whole)[0].holds).toBe('every state');
      expect(allStates(whole).length).toBe(allStates(site.table).length);
    }
    expect(handActRow(site)).toBe(hand(site.table)[0].id);
    // The first areas alone (`upTo` of the builder, which is for a test and which no other caller gives): no row while none of their states is on the list, one from then on.
    let [without, withRow] = [0, 0];
    for (let areas = 1; areas <= site.table.areas.length; areas += 1) {
      const first = buildWalkTable(sources, areas);
      expect(first.areas.length).toBe(areas);
      const wet = allStates(first).some((s) => list.includes(s.id));
      expect(hand(first).length, `the first ${areas} areas`).toBe(wet ? 1 : 0);
      if (wet) withRow += 1; else without += 1;
    }
    expect(without).toBeGreaterThan(0);
    expect(withRow).toBeGreaterThan(0);
  });

  it('are, on the site, the states in which the route stands in water or water rises, and no other', () => {
    expect([...found.values()]).toContain('stands');
    expect([...found.values()]).toContain('rises');
    expect(faultsOf(list, found)).toEqual([]);
  });

  it('a broken copy: a state taken off the list is named, where water stands and where it rises; a dry state put on it is named', () => {
    for (const how of ['stands', 'rises'] as const) {
      const off = list.find((id) => found.get(id) === how) as string;
      const faults = faultsOf(list.filter((id) => id !== off), found);
      expect(faults.length, how).toBe(1);
      expect(faults[0]).toContain(`\`${off}\``);
      expect(faults[0]).toContain(how);
    }
    const dry = allStates(site.table).find((s) => !found.has(s.id))!.id;
    const faults = faultsOf([...list, dry], found);
    expect(faults.length).toBe(1);
    expect(faults[0]).toContain(`\`${dry}\``);
  });

  it('is read from the world: with no water in the ground none stands, with no place none is told, with no system none rises', () => {
    const noWater = inWater({ ...site, ground: { ...site.ground, waters: [] } });
    expect([...noWater.values()]).not.toContain('stands');
    expect([...noWater.values()]).toContain('rises');
    const noPlace = inWater({ ...site, ground: { ...site.ground, places: [] } });
    expect([...noPlace.values()]).not.toContain('stands');
    const alone = inWater(makeWorld(sources, []));
    expect([...alone.values()]).not.toContain('rises');
    expect(faultsOf(list, alone).length).toBeGreaterThan(0);
  });
});
