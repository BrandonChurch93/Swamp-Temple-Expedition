// The ride that brings the walker to the start (addendum 009, rule 6; the lead's notes of Dec 3, 2026, 4:21 PM and
// 4:52 PM MT): the flat boat of the landing comes in along its `line_in` of world/layout.json, and the walker rides
// it. The walk reads the line and nothing else. Where a system lays a moving floor at the line's start, the walker
// is made on it there and is carried in; where none lies there he is made at his place, as before. How long the
// boat takes and where it is at a tick are its system's. Every number is read from the layout and the config.
// Broken copies run by hand on Dec 3, 2026: a walk that never rides fails the two tests of the walker made on the
// boat at the line's start; a walk that rides whatever lies there fails the two of the boat at its place and of no boat.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Shape, System, WorldState } from './contract.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, rideIn, setBackPresets, stepState, stillInputs } from './state.ts';
import { flatFloor } from './testworld.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const PRESET = 'start';
const place = presetPlace(sources, PRESET);
const ride = rideIn(sources, PRESET);
/** The solids of the layout that come in along a line, with their areas. */
const comers = sources.layout.areas.flatMap((a) => a.solids.filter((s) => s.line_in).map((s) => ({ area: a, solid: s })));

/** The test's own time for the ride, in ticks: no time of the site. */
const RIDE_TICKS = 3 * cfg.clock.tickHz;
/** The bed under the whole ride, a way under the place: the ground of these worlds. */
const BED_UNDER_M = 1;
const ground = flatFloor({ x: place.p[0], y: place.p[1] - BED_UNDER_M, z: place.p[2] }, 200);

/** The solid's box, its top at the place's height, with its centre a share of the way along its line: 0 at the start, 1 where the layout lays it. */
function boatAt(share: number): Shape {
  const { solid } = comers[0];
  const [a, b] = [solid.line_in![0], solid.line_in![solid.line_in!.length - 1]];
  const k = 1 - Math.min(1, Math.max(0, share));
  return { kind: 'box', centre: [solid.centre[0] + (a[0] - b[0]) * k, place.p[1] - solid.size![1] / 2, solid.centre[2] + (a[2] - b[2]) * k], size: [solid.size![0], solid.size![1], solid.size![2]], turnYDeg: solid.turn_y_deg ?? 0 };
}
/** A system that hands in the boat as a moving floor, where a function of the tick says it is. */
const boat = (share: (tick: number) => number): System<{ idle: true }> => ({
  name: 'boat', ground: () => ground, make: () => ({ idle: true }), step: (slot) => slot,
  moving: (_slot, tick) => ({ shapes: [], waters: [], floors: [{ id: 'boat', shape: boatAt(share(tick)) }] }),
});
const still = (world: ReturnType<typeof makeWorld>, from: WorldState, ticks: number): WorldState => {
  let s = from;
  for (let n = 0; n < ticks; n += 1) s = stepState(world, s, stillInputs(world)).state;
  return s;
};

describe('the ride in: the layout\'s line', () => {
  it('one solid of the layout comes in along a line, it moves, and the start\'s place lies in it where the layout lays it', () => {
    expect(comers.length).toBe(1);
    const { area, solid } = comers[0];
    expect(solid.moves).toBe(true);
    expect(area.path[0].p).toEqual(place.p);
    expect(inside(boatAt(1), place.p[0], place.p[2])).toBe(true);
    // The line ends where the layout lays the solid.
    const end = solid.line_in![solid.line_in!.length - 1];
    expect([end[0], end[2]]).toEqual([solid.centre[0], solid.centre[2]]);
  });

  it('the ride starts at the place moved back by the line, and ends at the place', () => {
    expect(ride).not.toBeNull();
    const { solid } = comers[0];
    const [a, b] = [solid.line_in![0], solid.line_in![solid.line_in!.length - 1]];
    expect(ride!.to).toEqual(place.p);
    expect(ride!.from[0] - ride!.to[0]).toBeCloseTo(a[0] - b[0], 9);
    expect(ride!.from[2] - ride!.to[2]).toBeCloseTo(a[2] - b[2], 9);
    expect(Math.hypot(ride!.from[0] - ride!.to[0], ride!.from[2] - ride!.to[2])).toBeGreaterThan(solid.size![2]);
    // The preset of the solid's own unit rides the same way; a place that lies in no such solid has no ride.
    expect(rideIn(sources, comers[0].area.unit)).toEqual(ride);
    const other = sources.layout.areas.find((a) => a.path.length > 0 && a !== comers[0].area)!;
    expect(rideIn(sources, other.unit)).toBeNull();
  });
});

describe('the ride in: a walker made on the boat at the start of its line', () => {
  // The boat lies at the line's start for the first tick and comes in at one speed.
  const world = makeWorld(sources, [boat((tick) => tick / RIDE_TICKS)]);
  const first = makeState(world, cfg.seed, PRESET);

  it('is made at the ride\'s start, on the boat\'s floor, in the table\'s first state, facing as the place faces', () => {
    expect([first.walker.feet[0], first.walker.feet[2]]).toEqual([ride!.from[0], ride!.from[2]]);
    expect(first.walker.feet[1]).toBe(topOf(boatAt(0)));
    expect(first.walker.rig.yawDeg).toBe(place.yawDeg);
    expect(first.walker.table.at).toBe(world.table.first);
    expect(first.walker.gait).toBe('still');
  });

  it('is carried in by the boat, tick by tick, and stands at his place when it has come in, without a step of his own', () => {
    let s = first;
    for (let n = 1; n <= RIDE_TICKS; n += 1) {
      s = still(world, s, 1);
      expect(inside(boatAt(n / RIDE_TICKS), s.walker.feet[0], s.walker.feet[2]), String(n)).toBe(true);
      expect(s.walker.feet[1]).toBe(topOf(boatAt(n / RIDE_TICKS)));
      expect(s.walker.gait).toBe('still');
    }
    expect(s.walker.feet[0]).toBeCloseTo(place.p[0], 9);
    expect(s.walker.feet[2]).toBeCloseTo(place.p[2], 9);
    // The boat lies; so does he.
    const later = still(world, s, cfg.clock.tickHz);
    expect(later.walker.feet).toEqual(s.walker.feet);
    expect(later.walker.table.at).toBe(world.table.first);
  });

  it('is made the same way twice', () => {
    expect(JSON.stringify(makeState(world, cfg.seed, PRESET))).toBe(JSON.stringify(first));
  });
});

describe('the ride in: where no boat lies at the line\'s start', () => {
  it('a boat that lies where the layout lays it: he is made at his place, on its floor', () => {
    const world = makeWorld(sources, [boat(() => 1)]);
    const s = makeState(world, cfg.seed, PRESET);
    expect([s.walker.feet[0], s.walker.feet[2]]).toEqual([place.p[0], place.p[2]]);
    expect(s.walker.feet[1]).toBe(topOf(boatAt(1)));
  });

  it('no boat at all: he is made at his place, on the ground', () => {
    const bed: System<{ idle: true }> = { name: 'bed', ground: () => ground, make: () => ({ idle: true }), step: (slot) => slot };
    const world = makeWorld(sources, [bed]);
    const s = makeState(world, cfg.seed, PRESET);
    expect([s.walker.feet[0], s.walker.feet[2]]).toEqual([place.p[0], place.p[2]]);
    expect(s.walker.feet[1]).toBe(place.p[1] - BED_UNDER_M);
  });

  it('a set-back\'s preset rides nothing, though a boat lies at the line\'s start', () => {
    const world = makeWorld(sources, [boat(() => 0)]);
    const back = setBackPresets(world)[0];
    const s = makeState(world, cfg.seed, back.name);
    expect([s.walker.feet[0], s.walker.feet[2]]).toEqual([back.row.point[0], back.row.point[2]]);
  });

  it('the two places lie apart: a boat at one does not reach the other, so a walk that always rides, or never, fails the tests above', () => {
    // With the boat where the layout lays it, the ride's start is open water over the bed: no floor of the boat is under it.
    expect(inside(boatAt(1), ride!.from[0], ride!.from[2])).toBe(false);
    // And a walk that never rides makes him off the boat that lies at the line's start.
    expect(inside(boatAt(0), place.p[0], place.p[2])).toBe(false);
  });
});
