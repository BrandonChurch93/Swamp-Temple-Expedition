// A tool that is carried cuts nothing; only a stroke cuts. The lead's word of Dec 12, 2026, 1:44 AM MT, as the
// deputy's notes n4410 and n4412 passed it on: "At rest or walking the carried tool cuts nothing; only a stroke
// cuts." The speed that counts as a swing is the hand's or the blade's own move against the body that carries it
// (src/walk/geometry.ts, ownMoveM), not its move in the world: the step of a floor, a stair, a run and a turn of
// the rig count nothing.
//
// The cases run on the whole world (every system, the hands among them), from the presets of the heart and of the
// boardwalk, where the table has the machete in the walker's hand:
// 1. The heart: W alone over the stairs and the floor's step before the altar, the hands still as the still inputs
//    hold them, then at rest at the altar, then a turn of the rig each way: the blade is never read as swung and
//    the table does not take heart.altar:cut:roots. One stroke from where he stands then takes it, so that the
//    place is proven to be one a stroke reaches.
// 2. The heart: he comes to the altar with the machete low at his side, lifts it slowly and strikes down once: the
//    table takes the act at the stroke and at no tick before it.
// 3. The boardwalk: he runs at the vine curtain as often as it takes swings to cut it, and once more: no swing is
//    counted and the table does not take boardwalk.curtain:cut:curtain.
// 4. The boardwalk: he walks to the curtain, stands and strikes as often as it takes swings: each stroke is
//    counted once and the last one takes the act.
// A stroke here is the hand's own move inside the rig, down through its still place before him; his feet stand
// still while he strikes.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { handsOf } from '../../src/hands/shapes.ts';
import { cutBuildOf, type CutSlot } from '../../src/scenes/cut.ts';
import type { TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allActs } from '../../src/walk/table.ts';
import { SLOW_TEST_MS } from '../../src/walk/testworld.ts';

// No case of this file fails by the machine's time alone: its hook reads the walk's sources and makes the whole world.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const HEART = { preset: 'heart', cut: 'heart.altar:cut:roots', before: 'heart.altar', after: 'heart.freed' };
const CURTAIN = { preset: 'boardwalk', unit: 'boardwalk', cut: 'boardwalk.curtain:cut:curtain', before: 'boardwalk.curtain', after: 'boardwalk.cut' };
/** How long he goes toward the thing at the most, and how long he must have stood for the going to count as ended, in seconds. */
const GO_SECONDS = 12;
const STOOD_SECONDS = 0.5;
/** How long he stands at rest before the thing with the machete in his hand, and how long he steps back between two runs, in seconds. */
const REST_SECONDS = 2;
const BACK_SECONDS = 1;
/** The turn of the rig he makes at rest, each way, in one tick, in degrees. */
const TURN_DEG = 30;
/** The hand with the machete, low at his side, in the rig's frame: where it is carried on the way in, in case 2. */
const AT_SIDE: Vec3 = [0.3, 0.8, 0.05];
/** The lift before a stroke and the stroke itself, in metres a tick: the lift slow, the stroke fast. */
const LIFT_M_A_TICK = 0.01;
const STROKE_M_A_TICK = 0.08;
/** How far the hand goes above and below its still place in a stroke, in metres. */
const STROKE_HALF_M = 0.32;

let world: World;
let seed: number;
let hz: number;
let swingsToCut: number;

beforeAll(() => {
  const sources = readWalkSources(resolve(__dirname, '..', '..'));
  world = makeWorld(sources, gatherSystems());
  seed = sources.config.seed;
  hz = Math.round(1 / world.tickSeconds);
  swingsToCut = cutBuildOf(sources, CURTAIN.unit).swings;
});

/** The still inputs with the main hand at a place of the rig's frame, the move asked for, and the turn of the rig. */
function inputs(main: Vec3 | null, forward: number, more: { run?: boolean; turnDeg?: number } = {}): TickInputs {
  const still = stillInputs(world);
  const hands = main === null ? still.hands : { ...still.hands, main: { ...still.hands.main, p: main } };
  return { ...still, hands, move: { forward, right: 0, run: more.run ?? false }, turnDeg: more.turnDeg ?? 0 };
}

/** What a run of ticks gave: the state after, each tick at which the table took the cut, each at which the hands read the blade as swung, and what was refused. */
interface Ran { state: WorldState; cutAt: number[]; swungAt: number[]; refused: string[] }

const none = (state: WorldState): Ran => ({ state, cutAt: [], swungAt: [], refused: [] });

/** Steps a state through a list of inputs and notes what happened, into `into` where one is given. */
function run(cut: string, from: WorldState, list: readonly TickInputs[], into: Ran = none(from)): Ran {
  let state = from;
  for (const one of list) {
    const r = stepState(world, state, one);
    state = r.state;
    for (const e of r.events) {
      if (e.kind === 'table' && e.act === cut && !into.cutAt.includes(state.tick)) into.cutAt.push(state.tick);
      if (e.kind === 'refused') into.refused.push(`tick ${state.tick}: ${e.system}: ${e.what}: ${e.why}`);
    }
    if (handsOf(state).blade?.swings) into.swungAt.push(state.tick);
  }
  into.state = state;
  return into;
}

/** He goes forward, the main hand where it is given, until his feet have stood still for STOOD_SECONDS, or GO_SECONDS have passed. */
function goIn(cut: string, from: WorldState, main: Vec3 | null, runs = false): Ran & { stood: boolean } {
  const ran = none(from);
  let still = 0;
  for (let i = 0; i < GO_SECONDS * hz && still < STOOD_SECONDS * hz; i += 1) {
    const before = ran.state.walker.feet;
    run(cut, ran.state, [inputs(main, 1, { run: runs })], ran);
    const now = ran.state.walker.feet;
    still = Math.hypot(now[0] - before[0], now[2] - before[2]) < 1e-9 ? still + 1 : 0;
  }
  return { ...ran, stood: still >= STOOD_SECONDS * hz };
}

/** The main hand's places, tick by tick, from one place of the rig's frame to another at so many metres a tick. */
function handLine(from: Vec3, to: Vec3, mATick: number): Vec3[] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const n = Math.max(1, Math.ceil(length / mATick));
  return Array.from({ length: n }, (_, i): Vec3 => {
    const t = (i + 1) / n;
    return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t];
  });
}

/** One stroke where he stands: the hand lifted slowly from `from` to above its still place, then struck down through it and held there a tick. */
function stroke(from: Vec3): { lift: TickInputs[]; strike: TickInputs[]; ends: Vec3 } {
  const rest = stillInputs(world).hands.main.p;
  const up: Vec3 = [rest[0], rest[1] + STROKE_HALF_M, rest[2]];
  const down: Vec3 = [rest[0], rest[1] - STROKE_HALF_M, rest[2]];
  return { lift: handLine(from, up, LIFT_M_A_TICK).map((p) => inputs(p, 0)), strike: [...handLine(up, down, STROKE_M_A_TICK).map((p) => inputs(p, 0)), inputs(down, 0)], ends: down };
}

/** The curtain's part of the boardwalk's slot: the swings counted at it, and whether it is cut (src/scenes/boardwalk/system.ts). */
const curtainOf = (state: WorldState): CutSlot => slotOf<{ curtain: CutSlot }>(state, CURTAIN.unit).curtain;

describe('a carried tool cuts nothing; only a stroke cuts', () => {
  it('is given the two acts as the table has them, and the machete in the hand at both presets', () => {
    const ids = allActs(world.table).map((r) => r.id);
    expect(ids).toContain(HEART.cut);
    expect(ids).toContain(CURTAIN.cut);
    expect(swingsToCut, 'the swings it takes to cut the curtain').toBeGreaterThan(0);
    for (const of of [HEART, CURTAIN]) {
      const first = makeState(world, seed, of.preset);
      expect(first.walker.table.tools.machete, `the machete at the preset ${of.preset}`).toBe('hand');
    }
  });

  it('the heart: W alone over the stairs and the floor\'s step, then at rest, then a turn of the rig each way cut nothing; a stroke from that place cuts', () => {
    const first = makeState(world, seed, HEART.preset);
    const walked = goIn(HEART.cut, first, null);
    // The way in is one that has steps in it: his floor rose and fell under him as he went.
    expect(walked.state.walker.feet[1], 'the height of his floor at the altar against the one he set out from').not.toBeCloseTo(first.walker.feet[1], 3);
    expect(walked.cutAt, 'the ticks at which the table took the cut while he walked in, his hands still').toEqual([]);
    expect(walked.swungAt, 'the ticks at which the blade was read as swung while he walked in, his hands still').toEqual([]);
    expect(walked.stood, 'he came to stand within the time').toBe(true);
    expect(walked.state.walker.table.at, 'the state he stands in at the altar').toBe(HEART.before);
    const rested = run(HEART.cut, walked.state, Array.from({ length: REST_SECONDS * hz }, () => inputs(null, 0)));
    expect(rested.swungAt, 'the ticks at which the blade was read as swung while he stood at rest').toEqual([]);
    expect(rested.cutAt, 'the ticks at which the table took the cut while he stood at rest').toEqual([]);
    const turned = run(HEART.cut, rested.state, [inputs(null, 0, { turnDeg: TURN_DEG }), inputs(null, 0), inputs(null, 0, { turnDeg: -TURN_DEG }), inputs(null, 0), inputs(null, 0, { turnDeg: -TURN_DEG }), inputs(null, 0), inputs(null, 0, { turnDeg: TURN_DEG }), inputs(null, 0)]);
    expect(turned.swungAt, 'the ticks at which the blade was read as swung while the rig turned').toEqual([]);
    expect(turned.cutAt, 'the ticks at which the table took the cut while the rig turned').toEqual([]);
    expect(turned.state.walker.table.at, 'the state after the rest and the turns').toBe(HEART.before);
    // The place is one a stroke reaches: the same walker strikes once and the roots go.
    const { lift, strike } = stroke(stillInputs(world).hands.main.p);
    const lifted = run(HEART.cut, turned.state, lift);
    expect(lifted.cutAt, 'the ticks at which the table took the cut while he lifted the machete slowly').toEqual([]);
    const struck = run(HEART.cut, lifted.state, strike);
    expect(struck.swungAt.length, 'the ticks at which the blade was read as swung in the stroke').toBeGreaterThan(0);
    expect(struck.cutAt, 'the ticks at which the table took the cut in the stroke').toHaveLength(1);
    expect(struck.state.walker.table.at, 'the state after the stroke').toBe(HEART.after);
  });

  it('the heart: a stroke cuts: he comes to the altar with the machete low at his side, lifts it slowly and strikes down once', () => {
    const first = makeState(world, seed, HEART.preset);
    const walked = goIn(HEART.cut, first, AT_SIDE);
    expect(walked.refused, 'what was refused on the way in').toEqual([]);
    expect(walked.cutAt, 'the ticks at which the table took the cut on the way in, the machete at his side').toEqual([]);
    expect(walked.stood, 'he came to stand within the time').toBe(true);
    expect(walked.state.walker.table.at, 'the state he stands in at the altar').toBe(HEART.before);
    const { lift, strike } = stroke(AT_SIDE);
    const lifted = run(HEART.cut, walked.state, lift);
    expect(lifted.swungAt, 'the ticks at which the blade was read as swung while he lifted it slowly').toEqual([]);
    expect(lifted.cutAt, 'the ticks at which the table took the cut while he lifted the machete slowly').toEqual([]);
    expect(lifted.state.walker.table.at, 'the state after the lift').toBe(HEART.before);
    const feet = lifted.state.walker.feet;
    const struck = run(HEART.cut, lifted.state, strike);
    expect(struck.refused, 'what was refused in the stroke').toEqual([]);
    expect(struck.swungAt.length, 'the ticks at which the blade was read as swung in the stroke').toBeGreaterThan(0);
    expect(struck.cutAt, 'the ticks at which the table took the cut in the stroke').toHaveLength(1);
    expect(struck.cutAt[0], 'the cut falls within the stroke').toBeGreaterThan(lifted.state.tick);
    expect(struck.state.walker.table.at, 'the state after the stroke').toBe(HEART.after);
    expect(struck.state.walker.feet, 'his feet stood still while he struck').toEqual(feet);
  });

  it('the boardwalk: a run at the vine curtain, as often as it takes swings to cut it and once more, counts no swing and cuts nothing', () => {
    let state = makeState(world, seed, CURTAIN.preset);
    expect(curtainOf(state).swings, 'the swings counted at the preset').toBe(0);
    for (let i = 0; i < swingsToCut + 1; i += 1) {
      const ran = goIn(CURTAIN.cut, state, null, true);
      expect(ran.stood, `run ${i + 1}: he came to stand at the curtain within the time`).toBe(true);
      expect(curtainOf(ran.state).swings, `run ${i + 1}: the swings counted at the curtain after it`).toBe(0);
      expect(ran.cutAt, `run ${i + 1}: the ticks at which the table took the cut`).toEqual([]);
      expect(ran.state.walker.table.at, `run ${i + 1}: the state after it`).toBe(CURTAIN.before);
      const back = run(CURTAIN.cut, ran.state, Array.from({ length: BACK_SECONDS * hz }, () => inputs(null, -1)));
      expect(Math.hypot(back.state.walker.feet[0] - ran.state.walker.feet[0], back.state.walker.feet[2] - ran.state.walker.feet[2]), `run ${i + 1}: how far he stepped back from the curtain, in metres`).toBeGreaterThan(0.5);
      state = back.state;
    }
    expect(curtainOf(state).cut, 'the curtain is cut after the runs').toBe(false);
  });

  it('the boardwalk: strokes cut: he walks to the curtain, stands and strikes as often as it takes swings; each is counted once and the last takes the act', () => {
    const walked = goIn(CURTAIN.cut, makeState(world, seed, CURTAIN.preset), null);
    expect(walked.stood, 'he came to stand at the curtain within the time').toBe(true);
    expect(walked.cutAt, 'the ticks at which the table took the cut while he walked to the curtain').toEqual([]);
    expect(curtainOf(walked.state).swings, 'the swings counted while he walked to the curtain').toBe(0);
    const feet = walked.state.walker.feet;
    let state = walked.state;
    let from = stillInputs(world).hands.main.p;
    for (let i = 0; i < swingsToCut; i += 1) {
      const { lift, strike, ends } = stroke(from);
      const lifted = run(CURTAIN.cut, state, lift);
      expect(lifted.cutAt, `stroke ${i + 1}: the ticks at which the table took the cut while he lifted the machete slowly`).toEqual([]);
      expect(curtainOf(lifted.state).swings, `stroke ${i + 1}: the swings counted before it`).toBe(i);
      const struck = run(CURTAIN.cut, lifted.state, strike);
      expect(struck.refused, `stroke ${i + 1}: what was refused`).toEqual([]);
      expect(curtainOf(struck.state).swings, `stroke ${i + 1}: the swings counted after it`).toBe(i + 1);
      expect(struck.cutAt, `stroke ${i + 1}: the ticks at which the table took the cut`).toHaveLength(i + 1 === swingsToCut ? 1 : 0);
      state = struck.state;
      from = ends;
    }
    expect(state.walker.table.at, 'the state after the last stroke').toBe(CURTAIN.after);
    expect(curtainOf(state).cut, 'the curtain is cut after the last stroke').toBe(true);
    expect(state.walker.feet, 'his feet stood still while he struck').toEqual(feet);
  });
});

import { ownMoveM } from '../../src/walk/geometry.ts';

describe('the body carries both hands when it ducks and rises', () => {
  it('at the altar even a one-tick duck or rise is no swing; a stroke there still cuts', () => {
    const walked = goIn(HEART.cut, makeState(world, seed, HEART.preset), null);
    expect(walked.stood).toBe(true);
    const standing = stillInputs(world);
    const low = stillInputs(world);
    const drop = standing.head.p[1] - 0.6; // desktopLoweredHeadM
    for (const pose of [low.head, low.hands.main, low.hands.other]) pose.p[1] -= drop;
    let state = walked.state;
    for (const input of [low, standing, low, low, standing, standing]) {
      const step = run(HEART.cut, state, [input]);
      state = step.state;
      expect(state.walker.table.at).toBe(HEART.before);
      expect(state.walker.table.tools.machete).toBe('hand');
      expect(handsOf(state).blade?.speedMps).toBeCloseTo(0, 8);
      expect(step.swungAt).toEqual([]);
      expect(step.cutAt).toEqual([]);
    }
    const { lift, strike } = stroke(standing.hands.main.p);
    const lifted = run(HEART.cut, state, lift);
    expect(lifted.cutAt).toEqual([]);
    const struck = run(HEART.cut, lifted.state, strike);
    expect(struck.swungAt.length).toBeGreaterThan(0);
    expect(struck.cutAt).toHaveLength(1);
    expect(struck.state.walker.table.at).toBe(HEART.after);
    expect(struck.state.walker.feet).toEqual(walked.state.walker.feet);
  });

  it('keeps independent motion, including the rest of a stroke during a rise over a step under a roof', () => {
    const at = (y: number): Vec3 => [0, y, 0];
    const frame = (head: number, main: number, other: number, floor = 0, sunkM = 0) => {
      const pose = (y: number) => ({ p: at(floor + y - sunkM) });
      return { rig: { p: at(floor), yawDeg: 0 }, sunkM, head: pose(head), hands: { main: pose(main), other: pose(other) } };
    };
    const before = frame(1, 0.5, 0.5);
    const move = (now: typeof before) => ownMoveM(now.hands.main.p, now, before.hands.main.p, before);
    expect(move(frame(1.5, 0.5, 0.5))).toBe(0); // a nod
    expect(move(frame(1, 1, 0.5))).toBe(0.5);
    expect(move(frame(1.5, 1, 0.5))).toBe(0.5); // the other hand did not rise
    expect(move(frame(1.5, 1, 1, 2, 0.25))).toBe(0);
    expect(move(frame(1.5, 1.125, 1, 2, 0.25))).toBe(0.125);
    expect(move(frame(1.5, 0.875, 1))).toBe(0.125);
    const up = frame(1.5, 1, 1);
    expect(ownMoveM([3, 1, 4], up, at(0.5), before)).toBe(5);
    expect(ownMoveM(at(0.625), up, at(0.5), before)).toBe(0.125); // never add speed to a tip
    expect(ownMoveM(at(1), { rig: up.rig }, at(0.5), before)).toBe(0.5);
  });
});
