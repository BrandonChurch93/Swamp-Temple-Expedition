// The edges of the dry ways (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rule 4; the lead's
// note of Dec 3, 2026, 11:53 PM MT, point 5), on the site as the systems of the folders give it, with the lists of
// ./edges.ts: "lists that press off each edge of the platform, and off each side of the deck and of the paved way
// at three or more places along it, for 10 s each." What holds of them is rule 3: the beds under those ways are
// off the walk, so he is held on the floor he pressed from, at its edge, and nothing sets him back.
//
// Its broken copy stands in this file: "the sides open", a world in which every bed that is off the walk is a
// floor a fall ends on. There each list leaves its floor or is set back.
// Each test was shown red once by hand on Dec 4, 2026, 12:10 AM MT, on a copy outside the tree: with an edge of the
// platform left out ("expected 3 to be 4"), with a side of a floor left out ("expected 1 to be 2"), with the last
// tick of a press stood still, with the sides open in the test that holds him ("expected [ Array(543) ] to deeply
// equal []"), and with the site whole in the test of the broken copy.
// No number of the layout or the config is written down here.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { partOf } from '../scenes/area.ts';
import type { Solid, World, WorldState } from './contract.ts';
import { REACHED_M } from './drive.ts';
import { edgeFloors, edgeLists, type EdgeList } from './edges.ts';
import { bedsOff, freeFigures } from './free.ts';
import { bottomOf, inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const world = makeWorld(sources, gatherSystems());
const figures = freeFigures(world);
const beds = bedsOff(world);
const floors = edgeFloors(world);
const lists = edgeLists(world);
const body = sources.config.walk.bodyWidthM;

/** The site with its sides open: every bed that is off the walk a floor a fall ends on. */
function open(): World {
  return { ...world, ground: { ...world.ground, floors: [...world.ground.floors, ...beds.map((b) => ({ id: `open/${b.unit}/${b.name}`, shape: b.shape, fall: true }))] } };
}

interface Pressed {
  /** His state as the press begins, a tick before its end, and at its end. */
  before: WorldState; last: WorldState; end: WorldState;
  /** The ticks of the press at which his feet did not stand on the floor he pressed from. */
  off: number[];
  /** The ticks of the press at which his feet stood on a bed that is off the walk. */
  onBed: number[];
  /** The first tick of the list at which he was set back. */
  setBack: number | null;
}

/** A list played once in a world, from its preset and seed. */
function pressed(w: World, list: EdgeList): Pressed {
  let state = makeState(w, list.seed, list.preset);
  const from = list.inputs.length - figures.pressTicks;
  let before = state, last = state;
  const off: number[] = [], onBed: number[] = [];
  let setBack: number | null = null;
  list.inputs.forEach((inputs, k) => {
    if (k === from) before = state;
    last = state;
    const stepped = stepState(w, state, inputs);
    state = stepped.state;
    if (setBack === null && stepped.events.some((e) => e.kind === 'setBack')) setBack = state.tick;
    if (k < from) return;
    const [x, y, z] = state.walker.feet;
    if (!(inside(list.floor.shape, x, z) && Math.abs(topOf(list.floor.shape) - y) <= REACHED_M)) off.push(state.tick);
    if (beds.some((b) => inside(b.shape, x, z) && Math.abs(topOf(b.shape) - y) <= REACHED_M)) onBed.push(state.tick);
  });
  return { before, last, end: state, off, onBed, setBack };
}

const played = new Map<string, Pressed>();

/** A list played once on the site. */
function onSite(list: EdgeList): Pressed {
  let p = played.get(list.name);
  if (!p) played.set(list.name, (p = pressed(world, list)));
  return p;
}

const dot = (a: readonly [number, number], b: readonly [number, number]): number => a[0] * b[0] + a[1] * b[1];
const platform = lists.filter((l) => l.what === 'platform');
const sides = lists.filter((l) => l.what === 'side');

describe('the lists off the edges of the dry ways', () => {
  it('press off each of the four edges of the platform from its middle', () => {
    expect(platform.length).toBe(4);
    const floor = platform[0].floor;
    expect(floors.map((f) => f.id)).toContain(floor.id);
    for (const list of platform) {
      expect(list.floor.id, list.name).toBe(floor.id);
      expect(list.place, list.name).toEqual([floor.shape.centre[0], floor.shape.centre[2]]);
      expect(Math.hypot(list.way[0], list.way[1]), list.name).toBeCloseTo(1, 9);
      // One over each edge: one other goes the other way, and two go square to it.
      const others = platform.filter((o) => o !== list).map((o) => dot(o.way, list.way)).sort((a, b) => a - b);
      expect(others[0], list.name).toBeCloseTo(-1, 9);
      expect(others[1], list.name).toBeCloseTo(0, 9);
      expect(others[2], list.name).toBeCloseTo(0, 9);
    }
  });

  it('press off both sides of every other floor, at the least count of places or more along each way', () => {
    const others = floors.filter((f) => f.id !== platform[0].floor.id);
    expect(others.length).toBeGreaterThan(0);
    for (const floor of others) {
      const here = sides.filter((l) => l.floor.id === floor.id);
      expect(here.length, floor.id).toBeGreaterThan(0);
      // The floors at its height are one way: on it the places are the least count or more.
      const way = sides.filter((l) => Math.abs(topOf(l.floor.shape) - topOf(floor.shape)) <= REACHED_M);
      expect(new Set(way.map((l) => JSON.stringify(l.place))).size, floor.id).toBeGreaterThanOrEqual(figures.atLeast);
      // At each place one list for each side, square to the floor's length.
      const [short, long] = [Math.min(floor.shape.size[0], floor.shape.size[2]), Math.max(floor.shape.size[0], floor.shape.size[2])];
      const [cx, cz] = [floor.shape.centre[0], floor.shape.centre[2]];
      const out = short / 2 + REACHED_M;
      for (const place of new Set(here.map((l) => JSON.stringify(l.place)))) {
        const pair = here.filter((l) => JSON.stringify(l.place) === place);
        expect(pair.length, `${floor.id} at ${place}`).toBe(2);
        expect(dot(pair[0].way, pair[1].way), `${floor.id} at ${place}`).toBeCloseTo(-1, 9);
        expect(inside(floor.shape, pair[0].place[0], pair[0].place[1]), `${floor.id} at ${place}`).toBe(true);
        for (const list of pair) {
          // Square to its length: from the floor's middle, half its width on that way the floor has ended; the same on along it, it has not.
          expect(inside(floor.shape, cx + list.way[0] * out, cz + list.way[1] * out), list.name).toBe(false);
          if (long > short + 2 * REACHED_M) expect(inside(floor.shape, cx - list.way[1] * out, cz + list.way[0] * out), list.name).toBe(true);
        }
      }
    }
    expect(new Set(lists.map((l) => l.name)).size).toBe(lists.length);
    expect(lists.length).toBe(platform.length + sides.length);
  });

  it('are made at a preset of the table and walked to their place, and press on for the press of rule 4', () => {
    for (const list of lists) {
      expect(list.leavesAtTick, list.name).toBeUndefined();
      expect(list.inputs.length, list.name).toBeGreaterThanOrEqual(figures.pressTicks);
      expect(list.inputs.slice(-figures.pressTicks).every((i) => Math.hypot(i.move.forward, i.move.right) > 0), list.name).toBe(true);
      expect(list.setBackTick, list.name).toBeNull();
    }
  });

  it('hold him on the floor he pressed from, at its edge: at no tick on a bed that is off the walk, and nothing sets him back', () => {
    for (const list of lists) {
      const p = onSite(list);
      const at = (s: WorldState): [number, number] => [s.walker.feet[0], s.walker.feet[2]];
      // He pressed from the place of the list.
      expect(Math.hypot(at(p.before)[0] - list.place[0], at(p.before)[1] - list.place[1]), list.name).toBeLessThanOrEqual(REACHED_M);
      expect(p.off, list.name).toEqual([]);
      expect(p.onBed, list.name).toEqual([]);
      expect(p.setBack, list.name).toBeNull();
      // He went toward the edge and stands at it: a body's width on, the floor has ended; and he stands still.
      const [x, z] = at(p.end);
      expect(dot([x - at(p.before)[0], z - at(p.before)[1]], list.way), list.name).toBeGreaterThan(0);
      expect(inside(list.floor.shape, x + list.way[0] * body, z + list.way[1] * body), list.name).toBe(false);
      expect(p.end.walker.feet, list.name).toEqual(p.last.walker.feet);
    }
  });

  // The manager's ruling of Dec 4, 2026, 1:31 AM MT (kit/PROGRESS.md, Session log, Dec 4, 1:34 AM MT and
  // Dec 11, 11:01 PM MT): the causeway's kerbs stay as laid; the walk is right. At a step's rise the floor
  // edge holds him, not the kerb (./state.ts, stopOf).
  it("at each list's end his feet stand inside no ground solid, except a kerb on the paved way no higher than a step's rise over his floor", () => {
    const deck = partOf('causeway', 'Causeway deck (paved way)');
    const kerbs = new Set(['Kerb, left', 'Kerb, right'].map((name) => partOf('causeway', name)));
    const paved = lists.filter((l) => l.floor.id === deck);
    expect(paved.length).toBeGreaterThan(0);
    expect(new Set(paved.map((l) => JSON.stringify(l.place))).size).toBeGreaterThanOrEqual(figures.atLeast);

    function check(list: EdgeList, solid: Solid): string {
      const [x, y, z] = onSite(list).end.walker.feet;
      const top = topOf(solid.shape);
      if (!(inside(solid.shape, x, z) && bottomOf(solid.shape) <= y + REACHED_M && top > y + REACHED_M)) return 'clear';
      if (list.floor.id === deck && kerbs.has(solid.id) && top <= topOf(list.floor.shape) + sources.config.walk.build.stepRiseM) return 'kerb';
      return `${list.name}: in "${solid.id}"`;
    }

    const met: { list: EdgeList; solid: Solid }[] = [];
    const inSolid: string[] = [];
    for (const list of lists) {
      for (const solid of world.ground.solids) {
        const result = check(list, solid);
        if (result === 'kerb') met.push({ list, solid });
        else if (result !== 'clear') inSolid.push(result);
      }
    }
    expect(inSolid).toEqual([]);
    expect(met.map(({ list }) => list.name)).toEqual(paved.map((l) => l.name));
    expect(new Set(met.map(({ solid }) => solid.id))).toEqual(kerbs);

    // Two broken copies at the same end, not a new walk that could stop him short of it.
    const { list, solid } = met[0];
    const raised = structuredClone(solid);
    if (raised.shape.kind !== 'box') throw new Error(solid.id);
    raised.shape.centre[1] += body / 2;
    raised.shape.size[1] += body;
    const other = { ...solid, id: partOf('causeway', 'Not a kerb') };
    expect(check(list, raised)).toBe(`${list.name}: in "${raised.id}"`);
    expect(check(list, other)).toBe(`${list.name}: in "${other.id}"`);
  });

  it('fail where the sides are open, the beds floors a fall ends on: each list leaves its floor or is set back (the broken copy)', () => {
    const broken = open();
    for (const list of lists) {
      const p = pressed(broken, list);
      expect(p.off.length > 0 || p.setBack !== null, list.name).toBe(true);
    }
  });
});
