// Two things of the moving walk (kit/02-SUBJECT.md, Moving and hands): a floor that moves carries the walker who
// stands on it, by as much as it moved and no more; and a solid thing that comes to stand where the walker is
// lets him out and never further in. Each on a flat floor, with a system of the test's own that reads the tick.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Moving, Shape, System, TickEvent, TickInputs, World, WorldState } from './contract.ts';
import { awayFrom, moveToward } from './drive.ts';
import { gapOrDepth, gapTo, inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, stepState, stillInputs } from './state.ts';
import { flatFloor, spot } from './testworld.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const half = cfg.walk.bodyWidthM / 2;
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
const ground = flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, 40);

/** The test's own sizes and times: none of them is a size of the site. */
const T = { boatForwardM: 2, boatAcrossM: 1.6, boatAlongM: 3, boatMps: 0.5, boatFromSeconds: 3, thingForwardM: 2, thingSideM: 1.2, thingHighM: 3, thingFromSeconds: 3 } as const;

/** A box on the flat floor, a way forward of the start and a way to its right, turned as the start faces. */
function boxAt(forwardM: number, rightM: number, acrossM: number, alongM: number, bottomM: number, topM: number): Shape {
  const [x, z] = spot(base, forwardM, rightM);
  return { kind: 'box', centre: [x, base.p[1] + (bottomM + topM) / 2, z], size: [acrossM, topM - bottomM, alongM], turnYDeg: base.yawDeg };
}

/** A system that keeps nothing and hands in what moves as a function of the tick. */
function tickSystem(name: string, moving: (tick: number) => Moving): System<{ idle: true }> {
  return { name, ground: () => ground, make: () => ({ idle: true }), step: (slot) => slot, moving: (_slot, tick) => moving(tick) };
}

function play(world: World, from: WorldState, ticks: number, inputs: (state: WorldState) => Partial<TickInputs>): { state: WorldState; events: TickEvent[] } {
  const still = stillInputs(world);
  let state = from;
  const events: TickEvent[] = [];
  for (let n = 0; n < ticks; n += 1) {
    const r = stepState(world, state, { ...still, ...inputs(state) });
    state = r.state;
    events.push(...r.events);
  }
  return { state, events };
}
const stand = (): Partial<TickInputs> => ({});
/** The walker's place along the way the start faces and to its right, from the start. */
function placeOf(state: WorldState): { forwardM: number; rightM: number } {
  const [ox, oz] = spot(base, 0, 0);
  const [fx, fz] = spot(base, 1, 0);
  const [rx, rz] = spot(base, 0, 1);
  const [dx, dz] = [state.walker.feet[0] - ox, state.walker.feet[2] - oz];
  return { forwardM: dx * (fx - ox) + dz * (fz - oz), rightM: dx * (rx - ox) + dz * (rz - oz) };
}

describe('a floor that moves: the boat', () => {
  // The boat lies still for a while, a low step up from the floor, then goes forward at one speed.
  const deckM = cfg.walk.build.stepRiseM / 2;
  const boatAt = (tick: number): Shape => boxAt(T.boatForwardM + (T.boatMps * Math.max(0, tick - T.boatFromSeconds * hz)) / hz, 0, T.boatAcrossM, T.boatAlongM, 0, deckM);
  const world = makeWorld(sources, [tickSystem('boat', (tick) => ({ shapes: [], waters: [], floors: [{ id: 'boat', shape: boatAt(tick) }] }))]);
  const still = stillInputs(world);
  const first = makeState(world, cfg.seed, PRESET);
  const walkTo = (from: WorldState, p: [number, number], ticks: number) => play(world, from, ticks, (s) => ({ move: moveToward(world, s, still, p) })).state;
  // He steps onto the boat while it lies still and stands in its middle until it goes.
  const aboard = play(world, walkTo(first, spot(base, T.boatForwardM, 0), T.boatFromSeconds * hz), 0, stand).state;
  const SECONDS = 2;

  it('is stepped onto like any floor, and carries nobody while it lies still', () => {
    expect(aboard.tick).toBe(T.boatFromSeconds * hz);
    expect(awayFrom(aboard, spot(base, T.boatForwardM, 0))).toBeLessThan(1e-6);
    expect(aboard.walker.feet[1]).toBe(topOf(boatAt(0)));
    expect(aboard.walker.feet[1]).toBeCloseTo(base.p[1] + deckM, 9);
  });

  it('carries the walker who stands on it by as much as it moved, at every tick, and he stands still', () => {
    let s = aboard;
    for (let n = 1; n <= SECONDS * hz; n += 1) {
      s = play(world, s, 1, stand).state;
      const at = placeOf(s);
      expect(at.forwardM).toBeCloseTo(T.boatForwardM + (T.boatMps * n) / hz, 9);
      expect(at.rightM).toBeCloseTo(0, 9);
      expect(s.walker.gait).toBe('still');
      expect(s.walker.feet[1]).toBe(topOf(boatAt(s.tick)));
      expect(inside(boatAt(s.tick), s.walker.feet[0], s.walker.feet[2])).toBe(true);
    }
  });

  it('adds his own walking to the boat\'s way and nothing else', () => {
    const SIDE_SECONDS = 0.4;
    const s = play(world, aboard, SIDE_SECONDS * hz, () => ({ move: { forward: 0, right: 1, run: false } })).state;
    const at = placeOf(s);
    expect(at.forwardM).toBeCloseTo(T.boatForwardM + T.boatMps * SIDE_SECONDS, 9);
    expect(at.rightM).toBeCloseTo(cfg.walk.walkSpeedMps * SIDE_SECONDS, 9);
    expect(s.walker.feet[1]).toBe(topOf(boatAt(s.tick)));
  });

  it('carries nobody who stands beside it, and nobody once he has stepped off', () => {
    // Beside it from the first tick on: he never moves.
    const beside = play(world, first, (T.boatFromSeconds + SECONDS) * hz, stand).state;
    expect(beside.walker.feet).toEqual(first.walker.feet);
    // Off the moving boat to the side, onto the floor: from the tick he stands on the floor he stays where he is.
    const off = play(world, aboard, 2 * hz, () => ({ move: { forward: 0, right: 1, run: false } })).state;
    expect(off.walker.feet[1]).toBe(base.p[1]);
    expect(inside(boatAt(off.tick), off.walker.feet[0], off.walker.feet[2])).toBe(false);
    const later = play(world, off, SECONDS * hz, stand);
    expect(later.state.walker.feet).toEqual(off.walker.feet);
    expect(later.events).toEqual([]);
  });

  it('sets nobody back and steps to the same state from the same inputs', () => {
    const run = () => play(world, aboard, SECONDS * hz, (s) => ({ move: { forward: s.tick % 2 === 0 ? 1 : 0, right: 0, run: false } }));
    const a = run();
    expect(a.events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(JSON.stringify(run())).toBe(JSON.stringify(a));
  });
});

describe('a walker who is made where a floor that moves lies: the boat he starts in', () => {
  // The boat lies under the start from the first tick, its deck a step over the floor, and goes from a later tick on.
  const deckM = cfg.walk.build.stepRiseM / 2;
  const boatAt = (tick: number): Shape => boxAt((T.boatMps * Math.max(0, tick - T.boatFromSeconds * hz)) / hz, 0, T.boatAcrossM, T.boatAlongM, 0, deckM);
  const seen: number[] = [];
  const boat: System<{ feetYM: number }> = {
    name: 'boat', ground: () => ground,
    make: (at) => { seen.push(at.walker.feet[1]); return { feetYM: at.walker.feet[1] }; },
    step: (slot) => slot,
    moving: (_slot, tick) => ({ shapes: [], waters: [], floors: [{ id: 'boat', shape: boatAt(tick) }] }),
  };
  const world = makeWorld(sources, [boat]);
  const first = makeState(world, cfg.seed, PRESET);

  it('stands on the boat\'s deck, not on the floor under it, and the systems are made with him there', () => {
    expect(first.walker.feet[1]).toBe(topOf(boatAt(0)));
    expect(first.walker.rig.p[1]).toBe(topOf(boatAt(0)));
    expect(first.walker.feet[1]).toBeCloseTo(base.p[1] + deckM, 9);
    expect(first.walker.head.p[1] - first.walker.feet[1]).toBeCloseTo(cfg.walk.eyeHeightM, 9);
    expect((first.slots.boat as { feetYM: number }).feetYM).toBe(first.walker.feet[1]);
    // Fails on a broken copy: placed by the ground's floors alone he stands under the deck, where the walk made him first.
    expect(seen[0]).toBe(base.p[1]);
    expect(seen[0]).not.toBe(first.walker.feet[1]);
  });

  it('is carried from there when the boat goes, and stands still while it lies', () => {
    const lies = play(world, first, T.boatFromSeconds * hz, stand).state;
    expect(lies.walker.feet).toEqual(first.walker.feet);
    const SECONDS = 2;
    const gone = play(world, lies, SECONDS * hz, stand).state;
    expect(placeOf(gone).forwardM).toBeCloseTo(T.boatMps * SECONDS, 9);
    expect(gone.walker.feet[1]).toBe(topOf(boatAt(gone.tick)));
  });

  it('is made the same way twice, and on the floor where no boat lies under him', () => {
    expect(JSON.stringify(makeState(world, cfg.seed, PRESET))).toBe(JSON.stringify(first));
    const away = makeWorld(sources, [tickSystem('boat', () => ({ shapes: [], waters: [], floors: [{ id: 'boat', shape: boxAt(T.boatForwardM + T.boatAlongM, 0, T.boatAcrossM, T.boatAlongM, 0, deckM) }] }))]);
    expect(makeState(away, cfg.seed, PRESET).walker.feet[1]).toBe(base.p[1]);
  });
});

describe('a solid thing that comes to stand where the walker is', () => {
  // The thing is not there at first; from one tick on it stands over the place the walker has walked to.
  const thing = boxAt(T.thingForwardM, 0, T.thingSideM, T.thingSideM, 0, T.thingHighM);
  const from = T.thingFromSeconds * hz;
  const world = makeWorld(sources, [tickSystem('thing', (tick) => ({ shapes: tick >= from ? [{ id: 'thing', shape: thing, solid: true, touch: false }] : [], waters: [], floors: [] }))]);
  const still = stillInputs(world);
  const first = makeState(world, cfg.seed, PRESET);
  // He stands a little short of its middle: its near side is the nearest to him.
  const SHORT_M = 0.2;
  const [sx, sz] = spot(base, T.thingForwardM - SHORT_M, 0);
  const caught = play(world, first, from, (s) => ({ move: moveToward(world, s, still, [sx, sz]) })).state;
  const depth = (s: WorldState): number => gapOrDepth(thing, s.walker.feet[0], s.walker.feet[2]);
  const forward: Partial<TickInputs> = { move: { forward: 1, right: 0, run: false } };
  const back: Partial<TickInputs> = { move: { forward: -1, right: 0, run: false } };

  it('finds him inside it, and says so as a touch, with no set-back', () => {
    expect(awayFrom(caught, [sx, sz])).toBeLessThan(1e-6);
    expect(depth(caught)).toBeCloseTo(-(T.thingSideM / 2 - SHORT_M), 9);
    const r = play(world, caught, 1, stand);
    expect(r.events).toEqual([{ kind: 'touch', system: 'thing', shape: 'thing' }]);
    expect(r.state.walker.feet).toEqual(caught.walker.feet);
  });

  it('lets him no further in: asked on toward its middle, he stays where he is', () => {
    const r = play(world, caught, hz, () => forward);
    expect(r.state.walker.feet).toEqual(caught.walker.feet);
    expect(r.events.filter((e) => e.kind === 'setBack')).toEqual([]);
  });

  it('lets him out by the nearest side at his own speed, tick by tick, and never back in', () => {
    let s = caught;
    let last = depth(s);
    const out = Math.ceil(((T.thingSideM / 2 - SHORT_M + half) / cfg.walk.walkSpeedMps) * hz);
    for (let n = 1; n <= out; n += 1) {
      s = play(world, s, 1, () => back).state;
      expect(depth(s)).toBeCloseTo(last + cfg.walk.walkSpeedMps / hz, 9);
      last = depth(s);
    }
    // His body is clear of it now.
    expect(gapTo(thing, s.walker.feet[0], s.walker.feet[2])).toBeGreaterThanOrEqual(half);
    // Asked on again he is stopped like at any wall: the body never comes into it again.
    for (let n = 0; n < 2 * hz; n += 1) {
      s = play(world, s, 1, () => forward).state;
      expect(gapTo(thing, s.walker.feet[0], s.walker.feet[2])).toBeGreaterThanOrEqual(half - 1e-9);
    }
  });

  it('lets him walk on where it is until it comes: before that tick it stops nobody', () => {
    const [px, pz] = spot(base, T.thingForwardM + T.thingSideM, 0);
    const early = play(world, first, from - 1, (s) => ({ move: moveToward(world, s, still, [px, pz]) })).state;
    expect(awayFrom(early, [px, pz])).toBeLessThan(1e-6);
  });
});
