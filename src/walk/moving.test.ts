// Moving (kit/02-SUBJECT.md, Moving and hands): the speeds of the config, the body against the colliders, steps
// and water. Every test steps the ticks itself, on the walk's own test ground.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { TickInputs, WorldState } from './contract.ts';
import { awayFrom, moveToward } from './drive.ts';
import { gapTo, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, stepState, stillInputs } from './state.ts';
import { TEST_GROUND as G, idleSystem, spot, testGround } from './testworld.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
const rise = cfg.walk.build.stepRiseM;
const ground = testGround(base, rise);
const world = makeWorld(sources, [idleSystem('test', ground)]);
const half = cfg.walk.bodyWidthM / 2;
const hz = cfg.clock.tickHz;
const still = stillInputs(world);
const first = () => makeState(world, cfg.seed, PRESET);
const wall = ground.solids[0].shape;
const floorY = base.p[1];

/** Walks straight toward a place until it is reached or the ticks run out; gives the state and the ticks it took. */
function walkTo(from: WorldState, p: [number, number], opts: { run?: boolean; maxTicks?: number; share?: number } = {}): { state: WorldState; ticks: number } {
  let state = from;
  let ticks = 0;
  const max = opts.maxTicks ?? 60 * hz;
  while (awayFrom(state, p) > 1e-6 && ticks < max) {
    state = stepState(world, state, { ...still, move: moveToward(world, state, still, p, opts.share ?? 1, opts.run ?? false) }).state;
    ticks += 1;
  }
  return { state, ticks };
}
const stepWith = (state: WorldState, inputs: Partial<TickInputs>, ticks: number): WorldState => {
  let s = state;
  for (let n = 0; n < ticks; n += 1) s = stepState(world, s, { ...still, ...inputs }).state;
  return s;
};

describe('moving', () => {
  it('walks and runs at the speeds of the config, forward along the heading, one tick at a time', () => {
    const SECONDS = 2;
    const a = first();
    const walked = stepWith(a, { move: { forward: 1, right: 0, run: false } }, SECONDS * hz);
    const ran = stepWith(a, { move: { forward: 1, right: 0, run: true } }, SECONDS * hz);
    const half1 = stepWith(a, { move: { forward: 0.5, right: 0, run: false } }, SECONDS * hz);
    expect(awayFrom(walked, [a.walker.feet[0], a.walker.feet[2]])).toBeCloseTo(cfg.walk.walkSpeedMps * SECONDS, 9);
    expect(awayFrom(ran, [a.walker.feet[0], a.walker.feet[2]])).toBeCloseTo(cfg.walk.runSpeedMps * SECONDS, 9);
    expect(awayFrom(half1, [a.walker.feet[0], a.walker.feet[2]])).toBeCloseTo(cfg.walk.walkSpeedMps * SECONDS * 0.5, 9);
    expect(awayFrom(walked, spot(base, cfg.walk.walkSpeedMps * SECONDS, 0))).toBeLessThan(1e-9);
    expect(walked.walker.gait).toBe('walk');
    expect(ran.walker.gait).toBe('run');
    expect(stepWith(walked, {}, 1).walker.gait).toBe('still');
    // A move asked for with a length over 1 is no faster.
    const both = stepWith(a, { move: { forward: 1, right: 1, run: false } }, SECONDS * hz);
    expect(awayFrom(both, [a.walker.feet[0], a.walker.feet[2]])).toBeCloseTo(cfg.walk.walkSpeedMps * SECONDS, 9);
  });

  it('turns about the body: a turn alone moves nobody, and the move goes where the head faces', () => {
    const a = first();
    const leaning: TickInputs = { ...still, head: { p: [0.3, cfg.walk.eyeHeightM, -0.2], q: still.head.q } };
    let s = stepState(world, a, leaning).state;
    const stood = [...s.walker.feet];
    for (let n = 0; n < 8; n += 1) s = stepState(world, s, { ...leaning, turnDeg: cfg.walk.turn.snapDegrees }).state;
    expect(s.walker.rig.yawDeg).toBeCloseTo(a.walker.rig.yawDeg + 8 * cfg.walk.turn.snapDegrees, 9);
    expect(Math.hypot(s.walker.feet[0] - stood[0], s.walker.feet[2] - stood[2])).toBeLessThan(1e-9);
    // A quarter turn to the left, then forward: he goes to the left of the base.
    const turnedLeft = stepWith(a, { turnDeg: 90 }, 1);
    const gone = stepWith(turnedLeft, { move: { forward: 1, right: 0, run: false } }, hz);
    expect(awayFrom(gone, spot(base, 0, -cfg.walk.walkSpeedMps))).toBeLessThan(1e-9);
  });

  it('is stopped by a wall, a body\'s half width from it, and slides along it', () => {
    const before = walkTo(first(), spot(base, G.wall.forwardM - 1, G.wall.rightM)).state;
    const at = walkTo(before, spot(base, G.wall.forwardM + 2, G.wall.rightM), { maxTicks: 5 * hz }).state;
    const gap = gapTo(wall, at.walker.feet[0], at.walker.feet[2]);
    expect(gap).toBeGreaterThanOrEqual(half);
    expect(gap).toBeLessThan(half + cfg.walk.walkSpeedMps / hz);
    // Asked on, he stays; asked on and to the side, he goes along the wall and past its end.
    const pushed = stepWith(at, { move: { forward: 1, right: 0, run: false } }, hz);
    expect(pushed.walker.feet).toEqual(at.walker.feet);
    const slid = stepWith(at, { move: { forward: 1, right: 1, run: false } }, 6 * hz);
    expect(gapTo(wall, slid.walker.feet[0], slid.walker.feet[2])).toBeGreaterThanOrEqual(half);
    expect(awayFrom(slid, spot(base, G.wall.forwardM, G.wall.rightM))).toBeGreaterThan(G.wall.acrossM / 2);
    // At no tick on the way was the body in the wall.
    let s = first();
    for (let n = 0; n < 10 * hz; n += 1) {
      s = stepState(world, s, { ...still, move: moveToward(world, s, still, spot(base, G.wall.forwardM + 3, G.wall.rightM + 0.5)) }).state;
      expect(gapTo(wall, s.walker.feet[0], s.walker.feet[2])).toBeGreaterThanOrEqual(half);
    }
  });

  it('a walker in a headset who steps into the wall is held at it: the rig gives way, the body does not go in', () => {
    const at = walkTo(first(), spot(base, G.wall.forwardM - G.wall.thickM / 2 - half - 0.05, G.wall.rightM)).state;
    const stepIn: TickInputs = { ...still, head: { p: [0, cfg.walk.eyeHeightM, -0.5], q: still.head.q } };
    const s = stepState(world, at, stepIn).state;
    // His feet stay, to the last bit: the walk sets his place where the moving left him; it does not add the head's
    // place in the rig to the rig's again (n2620, point 2: from the landing's new place that sum differed in the last bit).
    expect(s.walker.feet).toEqual(at.walker.feet);
    expect([s.walker.head.p[0], s.walker.head.p[2]]).toEqual([s.walker.feet[0], s.walker.feet[2]]);
    expect(gapTo(wall, s.walker.feet[0], s.walker.feet[2])).toBeGreaterThanOrEqual(half);
    expect(s.walker.head.p[0]).toBeCloseTo(s.walker.feet[0], 12);
    expect(s.walker.head.p[2]).toBeCloseTo(s.walker.feet[2], 12);
  });

  it('climbs a step of one rise and comes down it, and is stopped by a block too high to step', () => {
    const step = ground.floors.find((f) => f.id === 'test step')!;
    const block = ground.floors.find((f) => f.id === 'test block')!;
    const up = walkTo(first(), spot(base, G.step.forwardM, G.step.rightM));
    expect(awayFrom(up.state, spot(base, G.step.forwardM, G.step.rightM))).toBeLessThan(1e-6);
    expect(up.state.walker.feet[1]).toBeCloseTo(topOf(step.shape), 12);
    expect(up.state.walker.head.p[1]).toBeCloseTo(topOf(step.shape) + cfg.walk.eyeHeightM, 12);
    const down = walkTo(up.state, spot(base, G.step.forwardM + 3, G.step.rightM));
    expect(down.state.walker.feet[1]).toBe(floorY);
    const stoppedAt = walkTo(first(), spot(base, G.block.forwardM, G.block.rightM), { maxTicks: 10 * hz }).state;
    expect(stoppedAt.walker.feet[1]).toBe(floorY);
    expect(gapTo(block.shape, stoppedAt.walker.feet[0], stoppedAt.walker.feet[2])).toBeGreaterThan(0);
    expect(topOf(block.shape) - floorY).toBeGreaterThan(rise);
  });

  it('wades at the wading speed where there is water, and does not run in it', () => {
    const edge = spot(base, G.water.forwardM, G.water.rightM + G.water.sideM / 2 - 0.5);
    const far = spot(base, G.water.forwardM, G.water.rightM - G.water.sideM / 2 + 0.5);
    const inWater = walkTo(first(), edge).state;
    expect(inWater.walker.waterYM).toBeCloseTo(floorY + G.water.deepM, 12);
    expect(inWater.walker.depthM).toBeCloseTo(G.water.deepM, 12);
    const wayM = Math.hypot(far[0] - edge[0], far[1] - edge[1]);
    for (const run of [false, true]) {
      const across = walkTo(inWater, far, { run });
      expect(across.ticks).toBe(Math.ceil((wayM / cfg.walk.wadeSpeedMps) * hz - 1e-6));
      expect(stepState(world, inWater, { ...still, move: { forward: 1, right: 0, run } }).state.walker.gait).toBe('wade');
    }
    const out = walkTo(inWater, spot(base, 0, 0)).state;
    expect(out.walker.waterYM).toBeNull();
    expect(out.walker.depthM).toBe(0);
  });

  it('cannot leave the floors, and goes down only where a fall is marked', () => {
    // Back off the floor's near edge: no floor there, so he stays on it.
    const back = walkTo(first(), spot(base, -G.floorSideM, 0), { maxTicks: 30 * hz }).state;
    expect(awayFrom(back, spot(base, -G.floorSideM / 2, 0))).toBeLessThan(cfg.walk.walkSpeedMps / hz);
    expect(back.walker.feet[1]).toBe(floorY);
    // Off its right edge is the pit, marked as a fall: he comes down into it and cannot step back up.
    const pit = walkTo(first(), spot(base, 0, G.pit.rightM), { run: true }).state;
    expect(pit.walker.feet[1]).toBeCloseTo(floorY - G.pit.downM, 12);
    const tried = walkTo(pit, spot(base, 0, 0), { maxTicks: 20 * hz }).state;
    expect(tried.walker.feet[1]).toBeCloseTo(floorY - G.pit.downM, 12);
    expect(G.pit.downM).toBeGreaterThan(rise);
  });
});
