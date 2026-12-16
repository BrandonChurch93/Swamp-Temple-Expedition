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
import type { World, WorldState } from './contract.ts';
import { REACHED_M } from './drive.ts';
import { edgeFloors, edgeLists, type EdgeList } from './edges.ts';
import { bedsOff, Driven, freeFigures } from './free.ts';
import { bottomOf, gapOrDepth, inside, topOf, turned } from './geometry.ts';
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
const rise = sources.config.walk.build.stepRiseM;
/** One tick's walk: a body that a solid stopped stands no farther than this from it (./state.ts takes a tick's move whole or not at all). */
const tickM = sources.config.walk.walkSpeedMps * world.tickSeconds;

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

/** The solids of the ground that stop a body whose feet stand at a height: they begin at his feet or under them and rise over a step above them (./state.ts). */
const stopsAt = (y: number) => world.ground.solids.filter((s) => bottomOf(s.shape) <= y + REACHED_M && topOf(s.shape) > y + rise + REACHED_M);

/** The solids that hold him where he stands, on a way he pressed: those that stop a body and stand before his body's side on that way, no farther than a tick's walk. */
function heldBy(way: readonly [number, number], end: WorldState): string[] {
  const [x, y, z] = end.walker.feet;
  const on = body / 2 + tickM;
  return stopsAt(y).filter((s) => inside(s.shape, x + way[0] * on, z + way[1] * on)).map((s) => s.id);
}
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

  it('hold him on the floor he pressed from, at its edge or against a solid that stands before it: at no tick on a bed that is off the walk, and nothing sets him back', () => {
    for (const list of lists) {
      const p = onSite(list);
      const at = (s: WorldState): [number, number] => [s.walker.feet[0], s.walker.feet[2]];
      // He pressed from the place of the list.
      expect(Math.hypot(at(p.before)[0] - list.place[0], at(p.before)[1] - list.place[1]), list.name).toBeLessThanOrEqual(REACHED_M);
      expect(p.off, list.name).toEqual([]);
      expect(p.onBed, list.name).toEqual([]);
      expect(p.setBack, list.name).toBeNull();
      // He went toward the edge and stands at it: a body's width on, the floor has ended; and he stands still.
      // Where a solid of the ground that rises over a step stands before the edge (a kerb), he stands against that:
      // his body's side no farther from it than a tick's walk (`heldBy`); the test below says he is not inside it.
      const [x, z] = at(p.end);
      expect(dot([x - at(p.before)[0], z - at(p.before)[1]], list.way), list.name).toBeGreaterThan(0);
      if (heldBy(list.way, p.end).length === 0) expect(inside(list.floor.shape, x + list.way[0] * body, z + list.way[1] * body), list.name).toBe(false);
      expect(p.end.walker.feet, list.name).toEqual(p.last.walker.feet);
    }
  });

  // It WAITED, marked as failing, from Dec 4, 2026 (the lead's note of 12:30 AM MT that day, point 2) for a ruling
  // on the kerbs: on the paved way he ended each list with his feet inside a kerb, a solid of the ground whose top
  // was a step's rise over his floor and no more; the step stops him only at a solid higher than a step
  // (./state.ts), and what held him was the floor's edge. RULED by the lead on Dec 8, 2026, 7:46 PM MT (the
  // deputy's note n3282): the kerbs' tops are lifted over his step, by addendum 017 alone. With that layout the
  // test holds and the mark has left.
  it('at the end of a list his feet stand inside no solid of the ground', () => {
    const inSolid: string[] = [];
    for (const list of lists) {
      const [x, y, z] = onSite(list).end.walker.feet;
      for (const solid of world.ground.solids) {
        if (inside(solid.shape, x, z) && bottomOf(solid.shape) <= y + REACHED_M && topOf(solid.shape) > y + REACHED_M) inSolid.push(`${list.name}: in "${solid.id}"`);
      }
    }
    expect(inSolid).toEqual([]);
  });

  it('along the whole of a way that solids hold him on, pressed off both sides at places no farther apart than his body is wide, then aslant along each side from end to end: at no tick do his feet stand inside a solid of the ground or nearer than half his body to one that stops it, and nothing sets him back', () => {
    const held = sides.filter((l) => heldBy(l.way, onSite(l).end).length > 0);
    const ways = [...new Set(held.map((l) => l.floor.id))];
    expect(ways.length).toBeGreaterThan(0);
    const reach = figures.pressTicks * sources.config.walk.runSpeedMps * world.tickSeconds;
    for (const id of ways) {
      const first = held.find((l) => l.floor.id === id)!;
      const shape = first.floor.shape;
      const lengthways = shape.size[2] >= shape.size[0];
      const along = lengthways ? turned(0, 1, shape.turnYDeg) : turned(1, 0, shape.turnYDeg);
      const across = lengthways ? turned(1, 0, shape.turnYDeg) : turned(0, 1, shape.turnYDeg);
      const lengthM = Math.max(shape.size[0], shape.size[2]);
      // The places: from a body's width inside one end to a body's width inside the other, no farther apart than his body is wide.
      const count = Math.ceil((lengthM - 2 * body) / body);
      const place = (k: number): [number, number] => {
        const a = -lengthM / 2 + body + (k / count) * (lengthM - 2 * body);
        return [shape.centre[0] + along[0] * a, shape.centre[2] + along[1] * a];
      };
      const alongOf = (s: WorldState): number => dot([s.walker.feet[0] - shape.centre[0], s.walker.feet[2] - shape.centre[2]], along);
      const inSolid: string[] = [], near: string[] = [], off: number[] = [];
      // He starts where the first of its lists began its press; every state he stands in from there on is looked at.
      const d = new Driven(world, onSite(first).before, (s) => {
        const [x, y, z] = s.walker.feet;
        if (!(inside(shape, x, z) && Math.abs(topOf(shape) - y) <= REACHED_M)) off.push(s.tick);
        for (const solid of world.ground.solids) {
          if (inside(solid.shape, x, z) && bottomOf(solid.shape) <= y + REACHED_M && topOf(solid.shape) > y + REACHED_M) inSolid.push(`tick ${s.tick}: in "${solid.id}"`);
        }
        for (const solid of stopsAt(y)) if (gapOrDepth(solid.shape, x, z) < body / 2 - REACHED_M) near.push(`tick ${s.tick}: at "${solid.id}"`);
      });
      for (let k = 0; k <= count; k++) {
        for (const side of [-1, 1]) {
          const way: [number, number] = [side * across[0], side * across[1]];
          expect(d.to(place(k), false), `${id}, place ${k} of ${count}`).toBe(true);
          const [x, , z] = d.state.walker.feet;
          d.press([x + way[0] * reach, z + way[1] * reach], figures.pressTicks);
          // What holds him there is a solid, as at the places of the lists.
          expect(heldBy(way, d.state).length, `${id}, place ${k} of ${count}, side ${side}`).toBeGreaterThan(0);
        }
      }
      for (const side of [-1, 1]) {
        // From the first place to the last, toward a point beyond the far end and beyond that side: he slides along what holds him, the whole way.
        expect(d.to(place(0), false), `${id}, back to the first place`).toBe(true);
        const beyond: [number, number] = [shape.centre[0] + along[0] * 1.5 * lengthM + side * across[0] * lengthM, shape.centre[2] + along[1] * 1.5 * lengthM + side * across[1] * lengthM];
        const last = -lengthM / 2 + body + (lengthM - 2 * body);
        expect(d.to(beyond, false, (w) => alongOf(w.state) >= last), `${id}, aslant along side ${side}`).toBe(true);
      }
      expect(off, id).toEqual([]);
      expect(inSolid, id).toEqual([]);
      expect(near, id).toEqual([]);
      expect(d.setBackTick, id).toBeNull();
    }
  });

  it('fail where the sides are open, the beds floors a fall ends on, and what held him is out of the way: each list leaves its floor or is set back (the broken copy)', () => {
    const broken = open();
    for (const list of lists) {
      const p = pressed(broken, list);
      const held = heldBy(list.way, onSite(list).end);
      if (held.length === 0) {
        expect(p.off.length > 0 || p.setBack !== null, list.name).toBe(true);
        continue;
      }
      // A solid held him, not the floor's edge: with the sides open alone he ends where he ended on the site; with
      // that solid out of the ground as well, he leaves his floor or is set back.
      expect(p.end.walker.feet, list.name).toEqual(onSite(list).end.walker.feet);
      const out = pressed({ ...broken, ground: { ...broken.ground, solids: broken.ground.solids.filter((s) => !held.includes(s.id)) } }, list);
      expect(out.off.length > 0 || out.setBack !== null, list.name).toBe(true);
    }
  });
});
