// The states that stand in water: the list the areas give (`b.wet` in ./areas/), in which the free row of the
// hand drawn through the water holds (./everywhere.ts). These tests hold the list against the site's own world:
// world/layout.json and the ground, the places and the waters of every folder that hands a system in. A state
// stands in water where the route does: a stop of the layout's path of its unit lies in its place, under the
// surface of water that stands. And where water rises: a set-back by water that a system moves holds in it, in
// the obstacle and on its point. The list is those states and no other. How deep the hand is, and where, is
// read by the scene from where the hand is; the list only says in which states the row can be asked for.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { World } from './contract.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, setBackPresets } from './state.ts';
import { placeOf } from './step.ts';
import { gatherSystems } from './systems.ts';
import { allSetBacks, allStates } from './table.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const site = makeWorld(sources, gatherSystems());

type How = 'stands' | 'rises';

/** The states in which the walk stands the walker in water, each with what tells it. */
function inWater(world: World): Map<string, How> {
  const found = new Map<string, How>();
  const g = world.ground;
  const states = allStates(world.table);
  const unitOf = new Map(states.map((s) => [s.id, s.unit]));
  for (const s of states) {
    // The place is the state's own, or that of the state whose spot it shares; the path is that of the place's unit.
    const at = placeOf(world.table, s.id);
    const places = g.places.filter((p) => p.state === at);
    const stops = world.sources.layout.areas.filter((a) => a.unit === unitOf.get(at)).flatMap((a) => a.path.map((x) => x.p));
    // The walk's own measure (./state.ts, placed): the surface of a water at that spot lies over the feet.
    const under = (p: number[]): boolean => g.waters.some((w) => inside(w.shape, p[0], p[2]) && topOf(w.shape) > p[1]);
    if (stops.some((p) => under(p) && places.some((place) => inside(place.shape, p[0], p[2])))) found.set(s.id, 'stands');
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
const held = rows[0]?.holds;
const list: readonly string[] = Array.isArray(held) ? held : [];

describe('the states that stand in water', () => {
  it('are one list of states of the table, with no state twice, of one row said of the water', () => {
    expect(rows.length).toBe(1);
    expect(held).not.toBe('every state');
    expect(list.length).toBeGreaterThan(0);
    expect(new Set(list).size).toBe(list.length);
    const ids = new Set(allStates(site.table).map((s) => s.id));
    for (const id of list) expect(ids.has(id), id).toBe(true);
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
