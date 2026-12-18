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
import type { BoxShape, World, WorldState } from './contract.ts';
import { moveToward, REACHED_M } from './drive.ts';
import { edgeFloors, edgeLists, type EdgeList } from './edges.ts';
import { bedsOff, freeFigures } from './free.ts';
import { bottomOf, inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { floorAt, makeState, makeWorld, standAt, stepState, stillInputs } from './state.ts';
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

  // Even the low kerbs of the paved way, though only a step high, stop the feet.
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

  it('fail where the sides are open, the beds floors a fall ends on: each list leaves its floor or is set back (the broken copy)', () => {
    const broken = open();
    for (const list of lists) {
      const p = pressed(broken, list);
      expect(p.off.length > 0 || p.setBack !== null, list.name).toBe(true);
    }
  });
});

describe('the two margins of the paved way', () => {
  const ground = world.ground;
  const walk = sources.config.walk;
  const stride = walk.walkSpeedMps * world.tickSeconds;
  const height = { riseM: walk.build.stepRiseM, headM: walk.eyeHeightM };
  function box(id: string): BoxShape {
    const shape = [...ground.floors, ...ground.solids].find((p) => p.id === `causeway.${id}`)?.shape;
    if (shape?.kind !== 'box') throw new Error(id);
    return shape;
  }
  const deck = box('causeway-deck-paved-way'), tread = box('flight-step-1');
  const [middle, , along] = deck.centre;
  const deckTop = topOf(deck), gate = along - deck.size[2] / 2, end = along + deck.size[2] / 2;
  const support = (x: number, z: number) => standAt(ground.floors, x, z, deckTop, height, [], ground.soleObstacles);

  // Start a short move on dry paving, with the same table and systems as a press on this deck.
  function here(x: number, z: number, y = deckTop): WorldState {
    const state = structuredClone(onSite(sides.find((l) => l.floor.shape === deck)!).before);
    const w = state.walker;
    for (const pose of [w.head, w.hands.main, w.hands.other]) {
      pose.p = [pose.p[0] + x - w.feet[0], pose.p[1] + y - w.feet[1], pose.p[2] + z - w.feet[2]];
    }
    w.feet = [x, y, z];
    w.rig = { p: [x, y, z], yawDeg: 0 };
    return state;
  }

  function move(state: WorldState, x: number, z: number, physical = false): WorldState {
    const input = stillInputs(world);
    if (physical) input.head.p = [x - state.walker.rig.p[0], input.head.p[1], z - state.walker.rig.p[2]];
    else input.move = moveToward(world, state, input, [x, z]);
    const result = stepState(world, state, input);
    expect(result.events.some((e) => e.kind === 'setBack')).toBe(false);
    return result.state;
  }

  for (const [side, sign] of [['left', -1], ['right', 1]] as const) {
    const wall = box(`kerb-${side}`), wing = box(`head-platform-${side}-wing`);
    const inner = wall.centre[0] - sign * wall.size[0] / 2, outer = wall.centre[0] + sign * wall.size[0] / 2;
    const beyond = (outer + tread.centre[0] + sign * tread.size[0] / 2) / 2;
    const wingZ = wing.centre[2], near = inner - sign * stride / 2;

    it(`${side}: the stone excludes even the gate, wing and lower step seams, not adjacent paving`, () => {
      expect(ground.soleObstacles?.filter((s) => s === wall)).toHaveLength(1);
      for (const x of [inner, wall.centre[0], outer]) {
        for (const z of [gate, gate + stride, wingZ, end - stride, end]) {
          expect(floorAt(ground, x, z)).toBe(deckTop);
          expect(support(x, z)).toBeNull();
        }
        expect(support(x, gate - stride)).toBe(deckTop);
        expect(support(x, end + stride)).toBeCloseTo(topOf(tread), 9);
      }
      expect(support(outer + sign * stride, wingZ)).toBe(deckTop);
      expect(support(outer - sign * stride, wingZ)).toBeNull();
      expect(support(near, along)).toBe(deckTop);
      const approach = here(wall.centre[0], gate - stride / 2);
      expect(move(approach, wall.centre[0], along).walker.feet).toEqual(approach.walker.feet);
      const lower = here(wall.centre[0], end, topOf(tread));
      expect(stepState(world, lower, stillInputs(world)).state.walker.feet).toEqual(lower.walker.feet);
    });

    it(`${side}: a push stops, slides along the stone and can withdraw`, () => {
      const start = here(near, wingZ);
      expect(move(start, outer, wingZ).walker.feet).toEqual(start.walker.feet);
      const slide = move(start, inner + sign * stride / 2, wingZ + stride);
      expect(slide.walker.feet[0]).toBeCloseTo(near, 9);
      expect(slide.walker.feet[2]).toBeGreaterThan(wingZ);
      expect(sign * (move(slide, middle, wingZ).walker.feet[0] - near)).toBeLessThan(0);
      const outside = outer + sign * stride / 2;
      expect(move(here(outside, wingZ), middle, wingZ).walker.feet[0]).toBeCloseTo(outside, 9);
      expect(move(here(inner, wingZ), middle, wingZ).walker.feet[0]).toBeCloseTo(inner - sign * stride, 9);
    });

    it(`${side}: neither one long room step nor its oblique projection passes through to a wing or the forecourt`, () => {
      for (const [x, to] of [[middle, beyond], [beyond, middle]]) {
        const start = here(x, wingZ);
        expect(move(start, to, wingZ, true).walker.feet).toEqual(start.walker.feet);
        const slide = move(start, to, wingZ + body, true);
        expect(slide.walker.feet[0]).toBeCloseTo(x, 9);
        expect(slide.walker.feet[2]).toBeCloseTo(wingZ + body, 9);
      }
      expect(support(beyond, gate - body)).toBe(deckTop);
      expect(move(here(middle, along), beyond, gate - body, true).walker.feet[0]).toBeCloseTo(middle, 9);
      expect(move(here(beyond, gate - body), middle, along, true).walker.feet[2]).toBeLessThan(gate);
    });

    it(`${side}: walks round the end on the first tread to the wing and back`, () => {
      let state = here(middle, wingZ);
      const across = end + (body / 2 + tread.size[2]) / 2;
      for (const [x, z] of [[middle, across], [beyond, across], [beyond, wingZ], [beyond, across], [middle, across], [middle, wingZ]]) {
        const ticks = Math.ceil(Math.hypot(x - state.walker.feet[0], z - state.walker.feet[2]) / stride);
        for (let i = 0; i < ticks; i++) {
          state = move(state, x, z);
          expect(inside(wall, state.walker.feet[0], state.walker.feet[2])).toBe(false);
        }
        expect(state.walker.feet[0]).toBeCloseTo(x, 9);
        expect(state.walker.feet[2]).toBeCloseTo(z, 9);
        expect(state.walker.feet[1]).toBeCloseTo(z === across ? topOf(tread) : deckTop, 9);
      }
    });

    it(`${side}: refuses a missing, repeated, malformed or misplaced kerb or deck`, () => {
      const system = world.systems.find((s) => s.name === 'causeway')!;
      const area = sources.layout.areas.find((a) => a.unit === system.name)!;
      for (const name of [`Kerb, ${side}`, 'Causeway deck (paved way)']) {
        const row = area.solids.find((s) => s.name === name)!;
        const rest = area.solids.filter((s) => s !== row);
        for (const replacement of [[], [row, row], [{ ...row, moves: true }], [{ ...row, kind: 'platform' }],
          [{ ...row, shape: 'cylinder' }], [{ ...row, turn_y_deg: sign }], [{ ...row, size: [0, ...row.size!.slice(1)] }],
          ...[NaN, row.centre[0] + body].map((x) => [{ ...row, centre: [x, ...row.centre.slice(1)] }])]) {
          const areas = sources.layout.areas.map((a) => a === area ? { ...a, solids: [...rest, ...replacement] } : a);
          expect(() => system.ground!({ ...sources, layout: { ...sources.layout, areas } })).toThrow();
        }
      }
    });
  }
});

describe('walking back from the wings of the head platform', () => {
  const stride = sources.config.walk.walkSpeedMps * world.tickSeconds;
  function box(id: string): BoxShape {
    const shape = [...world.ground.floors, ...world.ground.solids].find((p) => p.id === `causeway.${id}`)?.shape;
    if (shape?.kind !== 'box') throw new Error(id);
    return shape;
  }
  const deck = box('causeway-deck-paved-way'), tread = box('flight-step-1');
  const end = deck.centre[2] + deck.size[2] / 2;
  const middle = deck.centre[0];

  function start(x: number, z: number): WorldState {
    const state = structuredClone(onSite(sides.find((l) => l.floor.shape === deck)!).before);
    const w = state.walker;
    const y = topOf(z > end ? tread : deck);
    for (const pose of [w.head, w.hands.main, w.hands.other]) {
      pose.p = [pose.p[0] + x - w.feet[0], pose.p[1] + y - w.feet[1], pose.p[2] + z - w.feet[2]];
    }
    w.feet = [x, y, z];
    w.rig = { p: [x, y, z], yawDeg: 0 };
    return state;
  }

  for (const [side, sign] of [['left', -1], ['right', 1]] as const) {
    const wall = box(`kerb-${side}`), wing = box(`head-platform-${side}-wing`);
    const outer = wall.centre[0] + sign * wall.size[0] / 2;
    const inner = wall.centre[0] - sign * wall.size[0] / 2;
    const x = outer + sign * stride / 2, z = wing.centre[2], corner = end + body / 4;

    function step(state: WorldState, input: ReturnType<typeof stillInputs>): WorldState {
      const result = stepState(world, state, input);
      const [a, , b] = result.state.walker.feet;
      expect(result.events.some((e) => e.kind === 'setBack')).toBe(false);
      expect(inside(wall, a, b)).toBe(false);
      expect(Math.hypot(a - state.walker.feet[0], b - state.walker.feet[2])).toBeLessThanOrEqual(stride + REACHED_M);
      return result.state;
    }

    it(`${side}: aiming back at the way goes round the stone on the first tread`, () => {
      let state = start(x, z);
      let crossed = false;
      const limit = Math.ceil(2 * (wing.size[2] + deck.size[0]) / stride);
      for (let i = 0; i < limit; i++) {
        const input = stillInputs(world);
        input.move = moveToward(world, state, input, [middle, z]);
        state = step(state, input);
        const [a, y, b] = state.walker.feet;
        if (sign * (a - outer) <= 0 && sign * (a - inner) >= 0) {
          expect(b).toBeGreaterThan(end);
          expect(inside(tread, a, b)).toBe(true);
          expect(y).toBeCloseTo(topOf(tread), 9);
          crossed = true;
        }
        if (Math.hypot(a - middle, b - z) <= REACHED_M) break;
      }
      expect(crossed).toBe(true);
      expect(state.walker.feet[0]).toBeCloseTo(middle, 8);
      expect(state.walker.feet[2]).toBeCloseTo(z, 8);
      expect(state.walker.feet[1]).toBe(topOf(deck));
    });

    it(`${side}: the outside corner leads only until the inward projection clears it`, () => {
      const push = stillInputs(world);
      push.move.right = -sign;
      const led = step(start(x, corner), push);
      expect(led.walker.feet[0]).toBe(x);
      expect(led.walker.feet[2]).toBeCloseTo(corner + stride, 9);
      const clear = end + (body / 2 + tread.size[2]) / 2;
      const across = step(start(x, clear), push);
      expect(across.walker.feet[0]).toBeCloseTo(x - sign * stride, 9);
      expect(across.walker.feet[2]).toBe(clear);
      push.move.right = sign;
      const within = start(inner - sign * stride / 2, corner);
      expect(step(within, push).walker.feet).toEqual(within.walker.feet);
    });

    it(`${side}: no pull at rest, on release, along the side or on a physical or mixed step`, () => {
      for (const b of [z, corner]) {
        const here = start(x, b);
        expect(step(here, stillInputs(world)).walker.feet).toEqual(here.walker.feet);
        const away = stillInputs(world);
        away.move.right = sign;
        expect(step(here, away).walker.feet).toEqual([x + sign * stride, here.walker.feet[1], b]);
        const along = stillInputs(world);
        along.move.forward = -1;
        expect(step(here, along).walker.feet).toEqual([x, here.walker.feet[1], b + stride]);
        const room = stillInputs(world);
        room.head.p[0] = -sign * stride;
        expect(step(here, room).walker.feet).toEqual(here.walker.feet);
        room.move.right = -sign;
        expect(step(here, room).walker.feet).toEqual(here.walker.feet);
        const paused = start(x, b);
        paused.walker.flashTicks = 1;
        const push = stillInputs(world);
        push.move.right = -sign;
        expect(step(paused, push).walker.feet).toEqual(paused.walker.feet);
      }
    });

    it(`${side}: refuses a detached wing or a tread that misses the paving`, () => {
      const system = world.systems.find((s) => s.name === 'causeway')!;
      const area = sources.layout.areas.find((a) => a.unit === system.name)!;
      for (const name of [`Head platform, ${side} wing`, 'Flight step 1']) {
        const solids = area.solids.map((s) => s.name === name
          ? { ...s, centre: [s.centre[0], s.centre[1], s.centre[2] + body] } : s);
        const areas = sources.layout.areas.map((a) => a === area ? { ...a, solids } : a);
        expect(() => system.ground!({ ...sources, layout: { ...sources.layout, areas } })).toThrow();
      }
    });

    it(`${side}: a stationary room offset still lets an inward push turn along the wing`, () => {
      const offset = sign * body / 4;
      for (const yawDeg of [0, 45]) {
        const here = start(x, z);
        const angle = yawDeg * Math.PI / 180;
        here.walker.rig = { yawDeg, p: [x - offset * Math.cos(angle), topOf(deck), z + offset * Math.sin(angle)] };
        const input = stillInputs(world);
        input.head.p[0] = offset;
        input.move = moveToward(world, here, input, [middle, z]);
        const led = step(here, input);
        expect(led.walker.feet[0]).toBe(x);
        expect(led.walker.feet[2]).toBeCloseTo(z + stride, 9);
      }
    });

    it(`${side}: even a tiny physical step mixed with the push keeps the ordinary collision`, () => {
      const here = start(x, z);
      const offset = sign * body / 4;
      here.walker.rig.p[0] -= offset;
      const input = stillInputs(world);
      input.head.p[0] = offset - sign * stride * 1e-9;
      input.move.right = -sign;
      expect(step(here, input).walker.feet).toEqual(here.walker.feet);
    });

    it(`${side}: turning a stationary offset cannot reverse a parallel push at the corner`, () => {
      const offset = sign * body / 4;
      const here = start(outer + offset, corner);
      here.walker.rig.p[2] -= offset;
      const input = stillInputs(world);
      input.head.p[2] = offset;
      // A quarter turn carries any subtraction error into x. Right now points straight down -z.
      input.turnDeg = 90;
      input.move.right = 1;
      expect(step(here, input).walker.feet).toEqual(here.walker.feet);
    });
  }
});
