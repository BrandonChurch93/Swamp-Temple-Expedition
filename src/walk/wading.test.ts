// The wading speed comes in with the water's depth at the walker's feet (the lead's ruling of Dec 3, 2026, 10:04
// AM MT): from the speed his inputs ask for at dry feet to the full wading speed at walk.build.wadeFullDepthM, and
// the same way coming out. These tests step the ticks themselves on a ground of the test's own: a flat floor, and
// a water that a system raises over it and lowers again, a little at every tick. Before the ruling the speed fell
// to the wading speed in the one tick in which the water came over the floor.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Moving, System, World } from './contract.ts';
import { awayFrom, moveToward, REACHED_M } from './drive.ts';
import { readWalkSources } from './sources-node.ts';
import type { WalkSources } from './sources.ts';
import { makeState, makeWorld, presetPlace, stepState, stillInputs } from './state.ts';
import { flatFloor, spot } from './testworld.ts';
import { speedInWaterMps } from './timing.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
/** The test's own sizes: the floor's side in metres, and the seconds the water takes from the floor to the full depth. */
const SIDE_M = 400;
const RISE_SECONDS = 2;

/** A world whose water rises over the floor from tick 0, stands at twice the full depth, and falls again from `turnTick` on. */
function worldOf(from: WalkSources, turnTick: number): { world: World; depthAt: (tick: number) => number } {
  // The water is the same whatever the config handed in says: its depths are those of the site's own key.
  const top = 2 * cfg.walk.build.wadeFullDepthM;
  const perTick = cfg.walk.build.wadeFullDepthM / (RISE_SECONDS * hz);
  const depthAt = (tick: number): number => Math.max(0, Math.min(top, tick <= turnTick ? tick * perTick : top - (tick - turnTick) * perTick));
  const tide: System<{ idle: true }> = {
    name: 'tide',
    ground: () => flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, SIDE_M),
    make: () => ({ idle: true }),
    step: (slot) => slot,
    moving: (_slot, tick): Moving => {
      const deep = depthAt(tick);
      return { shapes: [], floors: [], waters: deep > 0 ? [{ id: 'test tide', shape: { kind: 'box', centre: [base.p[0], base.p[1] + deep / 2, base.p[2]], size: [SIDE_M, deep, SIDE_M], turnYDeg: 0 } }] : [] };
    },
  };
  return { world: makeWorld(from, [tide]), depthAt };
}

/** The speed of the feet at every tick, in metres a second, for a walker who keeps going forward; with the depth he stood in and his gait. */
function goes(world: World, ticks: number, run: boolean): { speed: number[]; depth: number[]; gait: string[] } {
  const still = stillInputs(world);
  let state = makeState(world, cfg.seed, PRESET);
  const out = { speed: [] as number[], depth: [] as number[], gait: [] as string[] };
  for (let t = 0; t < ticks; t += 1) {
    const next = stepState(world, state, { ...still, move: { forward: 1, right: 0, run } }).state;
    out.speed.push(Math.hypot(next.walker.feet[0] - state.walker.feet[0], next.walker.feet[2] - state.walker.feet[2]) * hz);
    out.depth.push(state.walker.depthM);
    out.gait.push(next.walker.gait);
    state = next;
  }
  return out;
}
const mostChange = (speed: number[]): number => Math.max(...speed.slice(1).map((v, i) => Math.abs(v - speed[i])));

describe('the speed of a walker whom water comes up on, and goes down from', () => {
  const upTicks = 2 * RISE_SECONDS * hz;
  const { world } = worldOf(sources, upTicks + hz);
  const ticks = 2 * upTicks + 2 * hz;
  const full = cfg.walk.build.wadeFullDepthM;

  for (const run of [false, true]) {
    const dry = run ? cfg.walk.runSpeedMps : cfg.walk.walkSpeedMps;
    const fall = dry - cfg.walk.wadeSpeedMps;
    const name = run ? 'running' : 'walking';

    it(`${name}: his speed at every tick is the speed of the depth he stands in, from the dry speed to the full wading speed and back`, () => {
      const g = goes(world, ticks, run);
      for (let t = 0; t < ticks; t += 1) expect(g.speed[t], `tick ${t}`).toBeCloseTo(speedInWaterMps(world, dry, g.depth[t]), 9);
      expect(g.speed[0]).toBeCloseTo(dry, 9);
      expect(Math.min(...g.speed)).toBeCloseTo(cfg.walk.wadeSpeedMps, 9);
      expect(g.speed[ticks - 1]).toBeCloseTo(dry, 9);
      expect(Math.max(...g.depth)).toBeGreaterThan(full);
      // His gait is the wading gait wherever his feet are in water, as before; only the speed comes in.
      for (let t = 0; t < ticks; t += 1) if (g.depth[t] > 0 && t > 0 && g.depth[t - 1] > 0) expect(g.gait[t], `tick ${t}`).toBe('wade');
    });

    it(`${name}: no tick changes his speed by more than the water's rise in that tick takes of the way from the dry speed to the wading speed`, () => {
      const g = goes(world, ticks, run);
      expect(fall).toBeGreaterThan(0);
      // The water takes RISE_SECONDS from the floor to the full depth, so a tick takes one part in RISE_SECONDS * hz.
      expect(mostChange(g.speed)).toBeLessThanOrEqual(fall / (RISE_SECONDS * hz) + 1e-9);
      // In and out are the same: the speeds of the fall are those of the rise, the other way round.
      const down = g.speed.findIndex((v) => Math.abs(v - cfg.walk.wadeSpeedMps) < 1e-9);
      const up = g.speed.length - 1 - [...g.speed].reverse().findIndex((v) => Math.abs(v - cfg.walk.wadeSpeedMps) < 1e-9);
      expect(down).toBeGreaterThan(0);
      for (let i = 1; i < down; i += 1) expect(g.speed[up + (down - i)], `tick ${i}`).toBeCloseTo(g.speed[i], 6);
    });

    it(`${name}, a broken copy: with a full depth of next to nothing, as before the ruling, the whole fall comes in one tick`, () => {
      const thin = structuredClone(sources);
      thin.config.walk.build.wadeFullDepthM = Number.EPSILON;
      const g = goes(worldOf(thin, upTicks + hz).world, ticks, run);
      expect(mostChange(g.speed)).toBeCloseTo(fall, 9);
    });
  }
});

// The walk's own driver (./drive.ts) ends a go on its place: its last step is as short as the way that is left, by
// the speed the walk gives him where he stands. In water shallower than the full depth that is no longer the wading
// speed, and a driver that still reckons with it steps past the place and back, for as long as he runs.
describe('a go that ends in shallow water', () => {
  /** The test's own: water that stands a quarter of the full depth over the floor, and a place this far ahead, in metres. */
  const SHALLOW_M = cfg.walk.build.wadeFullDepthM / 4;
  const AHEAD_M = 1;
  const pond: System<{ idle: true }> = {
    name: 'pond',
    ground: () => ({ ...flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, SIDE_M), waters: [{ id: 'test pond', shape: { kind: 'box', centre: [base.p[0], base.p[1] + SHALLOW_M / 2, base.p[2]], size: [SIDE_M, SHALLOW_M, SIDE_M], turnYDeg: 0 } }] }),
    make: () => ({ idle: true }),
    step: (slot) => slot,
  };
  const world = makeWorld(sources, [pond]);
  const place = spot(base, AHEAD_M, 0);
  const bound = Math.ceil((2 * AHEAD_M / cfg.walk.wadeSpeedMps) * hz);

  /** He runs to the place. `old` is the broken copy: the last step reckoned with the wading speed, as before the ruling. */
  function runsTo(old: boolean): { reachedAt: number; wentAway: number } {
    const still = stillInputs(world);
    let state = makeState(world, cfg.seed, PRESET);
    let wentAway = 0;
    for (let t = 1; t <= bound; t += 1) {
      const away = awayFrom(state, place);
      if (away <= REACHED_M) return { reachedAt: t - 1, wentAway };
      let move = moveToward(world, state, still, place, 1, true);
      if (old) {
        const part = Math.min(1, away / (speedInWaterMps(world, cfg.walk.runSpeedMps, state.walker.depthM) * world.tickSeconds));
        const oldPart = Math.min(1, away / (cfg.walk.wadeSpeedMps * world.tickSeconds));
        move = { ...move, forward: (move.forward * oldPart) / part, right: (move.right * oldPart) / part };
      }
      state = stepState(world, state, { ...still, move }).state;
      if (awayFrom(state, place) > away) wentAway += 1;
    }
    return { reachedAt: -1, wentAway };
  }

  it('he stands in water, shallower than the full depth, all the way', () => {
    const state = stepState(world, makeState(world, cfg.seed, PRESET), stillInputs(world)).state;
    expect(state.walker.depthM).toBeCloseTo(SHALLOW_M, 9);
    expect(speedInWaterMps(world, cfg.walk.runSpeedMps, state.walker.depthM)).toBeGreaterThan(cfg.walk.wadeSpeedMps);
  });

  it('ends on the place, sooner than the wading speed would take him there, and never steps away from it', () => {
    const went = runsTo(false);
    expect(went.reachedAt).toBeGreaterThan(0);
    expect(went.reachedAt).toBeLessThan(Math.ceil((AHEAD_M / cfg.walk.wadeSpeedMps) * hz));
    expect(went.wentAway).toBe(0);
  });

  it('a broken copy: a last step reckoned with the wading speed takes him past the place, and he does not end on it', () => {
    const went = runsTo(true);
    expect(went.reachedAt).toBe(-1);
    expect(went.wentAway).toBeGreaterThan(0);
  });
});
