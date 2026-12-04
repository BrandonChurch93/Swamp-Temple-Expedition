// The deck of the boat while it comes in (the manager's ruling of Dec 3, 2026, 5:49 PM MT; the lead's note of
// 6:45 PM MT): "the landing's water is no floor of the walk. While the boat glides in, its deck is the walker's
// floor and its edge is shut on every side, as the side edges of the boardwalk's deck are. The way off is onto the
// platform, at the boat's rest (area 1, `path`, index 1). No set-back and no words are added." The ride out in the
// escape is not ruled by it. The walk reads the line the solid comes in along (`line_in` of world/layout.json) and
// the unit of the state the walker is in; where the boat is at a tick is its system's. Every number is read from
// the layout and the config; the sizes of the test worlds are the tests' own.
// Broken copies run by hand on Dec 3, 2026: a walk that shuts no edge fails the two tests of the glide (the test
// world's and the site's); one that shuts the edge at the boat's rest too fails the two that step off; one that
// asks no unit of the state fails the test of the state of another unit.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { Floor, Shape, System, World, WorldState } from './contract.ts';
import { moveToward } from './drive.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, presetPlace, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { allStates } from './table.ts';
import { flatFloor, SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const PRESET = 'start';
const place = presetPlace(sources, PRESET);
/** The solid of the layout that comes in along a line, with its area. */
const comer = sources.layout.areas.flatMap((a) => a.solids.filter((s) => s.line_in).map((s) => ({ area: a, solid: s })))[0];
const line = comer.solid.line_in!;
const [lineStart, lineEnd] = [line[0], line[line.length - 1]];

/** A point far off, the tests' own: a walker sent to it presses on for a whole test. */
const FAR_M = 100;
/** The eight ways he presses: across each edge and over each corner. */
const WAYS: readonly (readonly [string, number, number])[] = [
  ['over the bow', 0, -1], ['over the stern', 0, 1], ['over the left side', -1, 0], ['over the right side', 1, 0],
  ['over the bow\'s left corner', -1, -1], ['over the bow\'s right corner', 1, -1], ['over the stern\'s left corner', -1, 1], ['over the stern\'s right corner', 1, 1],
];

/** The moving floor the walker stands on: his feet in it, at its top. */
function deckUnder(world: World, s: WorldState): Floor | undefined {
  return movingOf(world, s).flatMap((m) => m.moving.floors).find((f) => inside(f.shape, s.walker.feet[0], s.walker.feet[2]) && topOf(f.shape) === s.walker.feet[1]);
}
/** Whether a floor lies where its line ends, seen from above. */
const atRest = (f: Floor): boolean => f.shape.centre[0] === lineEnd[0] && f.shape.centre[2] === lineEnd[2];
/** One tick of a walker who presses a way, walking or running. */
function press(world: World, s: WorldState, dx: number, dz: number, run: boolean): WorldState {
  const still = stillInputs(world);
  return stepState(world, s, { ...still, move: moveToward(world, s, still, [s.walker.feet[0] + dx * FAR_M, s.walker.feet[2] + dz * FAR_M], 1, run) }).state;
}
/**
 * A walker who presses one way from tick 0 until the boat lies at its rest. The tick at which he first stood off
 * its deck, or null where he never did; the state at the boat's rest; and the ticks the glide took.
 */
function pressedThrough(world: World, first: WorldState, dx: number, dz: number, run: boolean, mostTicks: number): { offAt: number | null; end: WorldState; ticks: number } {
  let s = first;
  let offAt: number | null = null;
  for (let n = 0; n < mostTicks; n += 1) {
    const deck = deckUnder(world, s);
    if (!deck) offAt ??= s.tick;
    else if (atRest(deck)) break;
    s = press(world, s, dx, dz, run);
  }
  return { offAt, end: s, ticks: s.tick };
}

describe('the deck of a boat that comes in: a test world with a floor to step onto all round it', () => {
  /** The test's own time for the ride, in ticks: no time of the site. */
  const RIDE_TICKS = 4 * cfg.clock.tickHz;
  /** The ground lies half a step's rise under the deck, all round: a walker whom the deck does not hold steps down onto it anywhere. */
  const groundY = place.p[1] - cfg.walk.build.stepRiseM / 2;
  const ground = flatFloor({ x: place.p[0], y: groundY, z: place.p[2] }, 2 * FAR_M);
  const boatAt = (share: number): Shape => {
    const k = 1 - Math.min(1, Math.max(0, share));
    const { solid } = comer;
    return { kind: 'box', centre: [solid.centre[0] + (lineStart[0] - lineEnd[0]) * k, place.p[1] - solid.size![1] / 2, solid.centre[2] + (lineStart[2] - lineEnd[2]) * k], size: [solid.size![0], solid.size![1], solid.size![2]], turnYDeg: solid.turn_y_deg ?? 0 };
  };
  const boat: System<{ idle: true }> = {
    name: 'boat', ground: () => ground, make: () => ({ idle: true }), step: (slot) => slot,
    moving: (_slot, tick) => ({ shapes: [], waters: [], floors: [{ id: 'boat', shape: boatAt(tick / RIDE_TICKS) }] }),
  };
  const world = makeWorld(sources, [boat]);
  const first = makeState(world, cfg.seed, PRESET);

  it('the walker is made on the deck at the start of the line, and the ground lies within a step all round it', () => {
    expect(deckUnder(world, first)?.id).toBe('boat');
    expect(atRest(deckUnder(world, first)!)).toBe(false);
    expect(topOf(deckUnder(world, first)!.shape) - groundY).toBeLessThan(cfg.walk.build.stepRiseM);
    expect(topOf(deckUnder(world, first)!.shape)).toBeGreaterThan(groundY);
  });

  it('a free walker who presses every edge, walking and running, stays on the deck through the whole glide', () => {
    for (const [name, dx, dz] of WAYS) {
      for (const run of [false, true]) {
        const { offAt, end, ticks } = pressedThrough(world, first, dx, dz, run, 2 * RIDE_TICKS);
        expect(offAt, `${name}${run ? ', running' : ''}`).toBeNull();
        expect(ticks, name).toBe(RIDE_TICKS);
        // He did press: he stands away from where a still walker is carried to, at the deck's edge.
        expect(Math.hypot(end.walker.feet[0] - place.p[0], end.walker.feet[2] - place.p[2]), name).toBeGreaterThan(cfg.walk.bodyWidthM / 2);
      }
    }
  });

  it('at the boat\'s rest the edge is open: the same walker steps off, down onto the ground', () => {
    for (const [name, dx, dz] of WAYS) {
      let s = pressedThrough(world, first, dx, dz, false, 2 * RIDE_TICKS).end;
      for (let n = 0; n < cfg.clock.tickHz; n += 1) s = press(world, s, dx, dz, false);
      expect(deckUnder(world, s), name).toBeUndefined();
      expect(s.walker.feet[1], name).toBe(groundY);
    }
  });

  it('a walker whose state is of another unit is not held: the ride out of the escape is not ruled by this', () => {
    const other = allStates(world.table).filter((x) => x.unit !== comer.area.unit).pop()!;
    expect(other).toBeDefined();
    const [, dx, dz] = WAYS[1];
    let s: WorldState = { ...first, walker: { ...first.walker, table: { ...first.walker.table, at: other.id } } };
    for (let n = 0; n < RIDE_TICKS && deckUnder(world, s); n += 1) s = press(world, s, dx, dz, false);
    expect(deckUnder(world, s)).toBeUndefined();
    expect(s.tick).toBeLessThan(RIDE_TICKS);
    expect(s.walker.feet[1]).toBe(groundY);
  });
});

describe('the deck of the flat boat on the site', () => {
  const world = makeWorld(sources, gatherSystems());
  const first = makeState(world, cfg.seed, PRESET);
  /** More ticks than any glide of the site takes, the test's own: it only ends a loop. */
  const MOST_TICKS = 120 * cfg.clock.tickHz;
  /** The platform's point of the landing's path: the way off. */
  const off = comer.area.path[1].p;

  it('a free walker who presses every edge stays on the deck through the whole glide; over the bow and its corners he runs at it too', () => {
    expect(deckUnder(world, first)).toBeDefined();
    expect(atRest(deckUnder(world, first)!)).toBe(false);
    let glide: number | null = null;
    for (const [name, dx, dz] of WAYS) {
      // Running is tried over the bow and its corners: the end that comes to the dock.
      for (const run of dz < 0 ? [false, true] : [false]) {
        const { offAt, end, ticks } = pressedThrough(world, first, dx, dz, run, MOST_TICKS);
        expect(offAt, `${name}${run ? ', running' : ''}`).toBeNull();
        expect(atRest(deckUnder(world, end)!), name).toBe(true);
        glide ??= ticks;
        expect(ticks, name).toBe(glide);
        expect(end.walker.table.at, name).toBe(world.table.first);
      }
    }
    expect(glide).toBeGreaterThan(0);
  });

  it('at the boat\'s rest he steps off onto the platform: he walks to the second point of the landing\'s path and stands on it', () => {
    let s = pressedThrough(world, first, 0, 0, false, MOST_TICKS).end;
    expect(deckUnder(world, s)).toBeDefined();
    const still = stillInputs(world);
    const most = s.tick + 60 * cfg.clock.tickHz;
    while (s.tick < most && Math.hypot(s.walker.feet[0] - off[0], s.walker.feet[2] - off[2]) > 1e-6) {
      s = stepState(world, s, { ...still, move: moveToward(world, s, still, [off[0], off[2]]) }).state;
    }
    expect(s.walker.feet[0]).toBeCloseTo(off[0], 5);
    expect(s.walker.feet[2]).toBeCloseTo(off[2], 5);
    expect(s.walker.feet[1]).toBeCloseTo(off[1], 9);
    expect(deckUnder(world, s)).toBeUndefined();
    expect(s.walker.table.at).not.toBe(world.table.first);
  });

  it('at the boat\'s rest its sides and its stern stay shut: the landing\'s water is no floor of the walk', () => {
    for (const [name, dx, dz] of WAYS.filter(([, , z]) => z >= 0)) {
      let s = pressedThrough(world, first, dx, dz, false, MOST_TICKS).end;
      for (let n = 0; n < 5 * cfg.clock.tickHz; n += 1) {
        s = press(world, s, dx, dz, false);
        if (!deckUnder(world, s)) break;
      }
      expect(deckUnder(world, s), name).toBeDefined();
      expect(s.walker.waterYM, name).toBeNull();
    }
  });
});
