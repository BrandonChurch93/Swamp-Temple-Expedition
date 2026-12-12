// A carried tool cuts nothing at the vine curtain, at the webs and at the heart's roots, whatever carries it: the
// step of a floor, a stair, a run and a snap turn. Only a stroke cuts. The lead's terms of Dec 12, 2026, 2:52 AM MT
// (ASK 70, term 6, as the deputy's note n4429 passed them on): "Step, stairs, run and snap turn must each fail to
// cut curtain and webs, and walking must not free the heart. A stroke must still cut all three."
//
// This file stands beside ./carried-tool-cuts-nothing.test.ts and holds what that one does not: at the boardwalk's
// vine curtain and at the webs across the far end of the hall of roots, each of the four ways a body carries a
// tool; and at the heart a run and a snap turn. Each case ends with strokes from the place where he stands, which
// cut: so the place is proven to be one a stroke reaches, and the carrying is proven to have been within reach.
//
// The snap turn is the config's own (walk.turn.snapDegrees), one tick each way. The floor before the curtain and
// before the webs is flat in the layout, so the step and the stair are laid there for the case alone: a copy of
// the world with one more floor, whose near edge lies EDGE_M before the place where he stands at the thing, as
// high over his floor as the step before the heart's altar (STEP_M) and as one stair of the heart (STAIR_M). He
// steps back on the flat floor, the copy is taken, and he walks in over the edge: his floor rises under him in
// one tick, as a step and a stair do. The world he walks in is otherwise the whole world, every system in it.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { handsOf } from '../../src/hands/shapes.ts';
import { cutBuildOf, type CutSlot } from '../../src/scenes/cut.ts';
import type { TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { facing } from '../../src/walk/geometry.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allActs } from '../../src/walk/table.ts';
import { SLOW_TEST_MS } from '../../src/walk/testworld.ts';

// No case of this file fails by the machine's time alone: its hook reads the walk's sources and makes the whole world.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

/** A thing a stroke cuts: the preset he sets out from, the act of the table, the states before and after it, and the acts he does on the way to it. */
interface Thing { name: string; preset: string; cut: string; before: string; after: string; onTheWay: readonly { cut: string; after: string }[]; curtain?: string }

const CURTAIN: Thing = { name: 'the vine curtain', preset: 'boardwalk', cut: 'boardwalk.curtain:cut:curtain', before: 'boardwalk.curtain', after: 'boardwalk.cut', onTheWay: [], curtain: 'boardwalk' };
const WEBS: Thing = { name: 'the webs', preset: 'roots', cut: 'roots.webs:cut:webs', before: 'roots.webs', after: 'roots.cutWebs', onTheWay: [{ cut: 'roots.thin:cut:thin roots', after: 'roots.webs' }] };
const HEART: Thing = { name: 'the heart\'s roots', preset: 'heart', cut: 'heart.altar:cut:roots', before: 'heart.altar', after: 'heart.freed', onTheWay: [] };

/** The heading he comes to each of the three things by: straight down the way, square to the thing, in degrees. */
const SQUARE_YAW_DEG = 0;
/** How long he goes toward a thing at the most, and how long he must have stood for the going to count as ended, in seconds. */
const GO_SECONDS = 12;
const STOOD_SECONDS = 0.5;
/** How long he stands at rest after he was carried, and how long he steps back from the thing, in seconds. */
const REST_SECONDS = 1;
const BACK_SECONDS = 1;
/** The step before the heart's altar and one stair of the heart, in metres: what the layout has under a walker there. */
const STEP_M = 0.06;
const STAIR_M = 0.2;
/** How far before the place where he stands at the thing the laid floor begins, how wide and how long it is, and how thick, in metres. */
const EDGE_M = 0.2;
const LAID_WIDE_M = 1.2;
const LAID_LONG_M = 3;
const LAID_THICK_M = 0.1;
/** The lift before a stroke and the stroke itself, in metres a tick: the lift slow, the stroke fast. */
const LIFT_M_A_TICK = 0.01;
const STROKE_M_A_TICK = 0.08;
/** How far the hand goes above and below its still place in a stroke, in metres. */
const STROKE_HALF_M = 0.32;

let world: World;
let seed: number;
let hz: number;
let snapDeg: number;
let stepRiseM: number;
let swingsToCut: number;

beforeAll(() => {
  const sources = readWalkSources(resolve(__dirname, '..', '..'));
  world = makeWorld(sources, gatherSystems());
  seed = sources.config.seed;
  hz = Math.round(1 / world.tickSeconds);
  snapDeg = sources.config.walk.turn.snapDegrees;
  stepRiseM = sources.config.walk.build.stepRiseM;
  swingsToCut = cutBuildOf(sources, 'boardwalk').swings;
});

/** The still inputs with the main hand at a place of the rig's frame, the move asked for, and the turn of the rig. */
function inputs(main: Vec3 | null, forward: number, more: { run?: boolean; turnDeg?: number } = {}): TickInputs {
  const still = stillInputs(world);
  const hands = main === null ? still.hands : { ...still.hands, main: { ...still.hands.main, p: main } };
  return { ...still, hands, move: { forward, right: 0, run: more.run ?? false }, turnDeg: more.turnDeg ?? 0 };
}

/** What a run of ticks gave: the state after, each tick at which the table took the cut, each at which the hands read the blade as swung, and the most his floor rose in one tick. */
interface Ran { state: WorldState; cutAt: number[]; swungAt: number[]; roseM: number }

const none = (state: WorldState): Ran => ({ state, cutAt: [], swungAt: [], roseM: 0 });

/** Steps a state through a list of inputs in a world and notes what happened, into `into` where one is given. */
function run(w: World, cut: string, from: WorldState, list: readonly TickInputs[], into: Ran = none(from)): Ran {
  let state = from;
  for (const one of list) {
    const r = stepState(w, state, one);
    into.roseM = Math.max(into.roseM, r.state.walker.feet[1] - state.walker.feet[1]);
    state = r.state;
    for (const e of r.events) if (e.kind === 'table' && e.act === cut && !into.cutAt.includes(state.tick)) into.cutAt.push(state.tick);
    if (handsOf(state).blade?.swings) into.swungAt.push(state.tick);
  }
  into.state = state;
  return into;
}

const ticks = (seconds: number, one: () => TickInputs): TickInputs[] => Array.from({ length: Math.round(seconds * hz) }, one);

/** He goes forward, his hands still, until his feet have stood still for STOOD_SECONDS, or GO_SECONDS have passed. */
function goIn(w: World, cut: string, from: WorldState, runs = false): Ran & { stood: boolean } {
  const ran = none(from);
  let still = 0;
  for (let i = 0; i < GO_SECONDS * hz && still < STOOD_SECONDS * hz; i += 1) {
    const before = ran.state.walker.feet;
    run(w, cut, ran.state, [inputs(null, 1, { run: runs })], ran);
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

/**
 * One stroke where he stands, his feet still: the hand lifted slowly from its still place to above it, struck down
 * through it, held there a tick, and brought back slowly to its still place.
 */
function stroke(): { lift: TickInputs[]; strike: TickInputs[]; back: TickInputs[] } {
  const rest = stillInputs(world).hands.main.p;
  const up: Vec3 = [rest[0], rest[1] + STROKE_HALF_M, rest[2]];
  const down: Vec3 = [rest[0], rest[1] - STROKE_HALF_M, rest[2]];
  return {
    lift: handLine(rest, up, LIFT_M_A_TICK).map((p) => inputs(p, 0)),
    strike: [...handLine(up, down, STROKE_M_A_TICK).map((p) => inputs(p, 0)), inputs(down, 0)],
    back: handLine(down, rest, LIFT_M_A_TICK).map((p) => inputs(p, 0)),
  };
}

/** The swings counted at a curtain's part of its unit's slot (src/scenes/boardwalk/system.ts); none where the thing is no curtain. */
const counted = (thing: Thing, state: WorldState): number => (thing.curtain === undefined ? 0 : slotOf<{ curtain: CutSlot }>(state, thing.curtain).curtain.swings);

/** How many strokes the thing takes: the curtain its unit's count of swings, the others one. */
const strokesFor = (thing: Thing): number => (thing.curtain === undefined ? 1 : swingsToCut);

/** He strikes where he stands as often as the act takes: the lifts and the ways back cut nothing, and the last stroke takes the act. */
function strikes(w: World, cut: string, after: string, from: WorldState, times: number, what: string): WorldState {
  let state = from;
  const feet = from.walker.feet;
  for (let i = 0; i < times; i += 1) {
    const { lift, strike, back } = stroke();
    const lifted = run(w, cut, state, lift);
    expect(lifted.cutAt, `${what}: stroke ${i + 1}: the ticks at which the table took the cut while he lifted the machete slowly`).toEqual([]);
    const struck = run(w, cut, lifted.state, strike);
    expect(struck.cutAt, `${what}: stroke ${i + 1} of ${times}: the ticks at which the table took the cut in the stroke`).toHaveLength(i === times - 1 ? 1 : 0);
    const rested = run(w, cut, struck.state, back);
    expect(rested.cutAt, `${what}: stroke ${i + 1}: the ticks at which the table took the cut while he brought the machete back slowly`).toEqual([]);
    state = rested.state;
  }
  expect(state.walker.table.at, `${what}: the state after the strokes`).toBe(after);
  expect(state.walker.feet, `${what}: his feet stood still while he struck`).toEqual(feet);
  return state;
}

/** One tick in which the rig is turned to a heading, where it has another. */
function faced(w: World, cut: string, from: WorldState, yawDeg: number): WorldState {
  const by = yawDeg - from.walker.rig.yawDeg;
  if (Math.abs(by) < 1e-9) return from;
  const state = run(w, cut, from, [inputs(null, 0, { turnDeg: by })]).state;
  expect(state.walker.rig.yawDeg, 'the heading after the turn to the way').toBeCloseTo(yawDeg, 6);
  return state;
}

/**
 * He comes to stand before the thing, square to it, his hands still, on the layout's own floor: from the preset he
 * goes in, does by strokes what the way asks of him, steps back, turns square to the way where he is out of reach,
 * and goes in again. What is handed back is the state in which he stands there, and nothing was cut at the thing.
 */
function arrive(thing: Thing): WorldState {
  let state = makeState(world, seed, thing.preset);
  expect(state.walker.table.tools.machete, `${thing.name}: the machete at the preset`).toBe('hand');
  state = faced(world, thing.cut, state, thing === CURTAIN ? state.walker.rig.yawDeg : SQUARE_YAW_DEG);
  for (const act of thing.onTheWay) {
    const went = goIn(world, act.cut, state);
    expect(went.stood, `${thing.name}: on the way, he came to stand before ${act.cut}`).toBe(true);
    state = strikes(world, act.cut, act.after, went.state, 1, `${thing.name}: on the way, ${act.cut}`);
  }
  const first = goIn(world, thing.cut, state);
  expect(first.stood, `${thing.name}: he came to stand before it`).toBe(true);
  const back = run(world, thing.cut, first.state, ticks(BACK_SECONDS, () => inputs(null, -1)));
  const square = faced(world, thing.cut, back.state, SQUARE_YAW_DEG);
  const again = goIn(world, thing.cut, square);
  expect(again.stood, `${thing.name}: he came to stand before it, square to it`).toBe(true);
  expect(again.state.walker.table.at, `${thing.name}: the state he stands in before it`).toBe(thing.before);
  return again.state;
}

/** He steps back from where he stands, on the layout's own floor. */
function steppedBack(thing: Thing, from: WorldState): WorldState {
  const back = run(world, thing.cut, from, ticks(BACK_SECONDS, () => inputs(null, -1))).state;
  expect(Math.hypot(back.walker.feet[0] - from.walker.feet[0], back.walker.feet[2] - from.walker.feet[2]), `${thing.name}: how far he stepped back, in metres`).toBeGreaterThan(0.5);
  return back;
}

/** A copy of the world with one more floor: its near edge EDGE_M before the place where he stands, its top `riseM` over his floor. */
function laid(stands: WorldState, riseM: number): World {
  const feet = stands.walker.feet;
  const [dx, dz] = facing(stands.walker.rig.yawDeg);
  const mid = LAID_LONG_M / 2 - EDGE_M;
  const floor = { id: `the case's own floor, ${riseM} m up`, shape: { kind: 'box' as const, centre: [feet[0] + dx * mid, feet[1] + riseM - LAID_THICK_M / 2, feet[2] + dz * mid] as Vec3, size: [LAID_WIDE_M, LAID_THICK_M, LAID_LONG_M] as Vec3, turnYDeg: stands.walker.rig.yawDeg } };
  return { ...world, ground: { ...world.ground, floors: [...world.ground.floors, floor] } };
}

/** What every way of carrying must leave as it was: no cut by the table, no swing counted, the state before the act. */
function nothingCut(thing: Thing, ran: Ran, what: string): void {
  expect(ran.cutAt, `${thing.name}: ${what}: the ticks at which the table took the cut`).toEqual([]);
  expect(counted(thing, ran.state), `${thing.name}: ${what}: the swings counted at it`).toBe(0);
  expect(ran.swungAt, `${thing.name}: ${what}: the ticks at which the blade was read as swung`).toEqual([]);
  expect(ran.state.walker.table.at, `${thing.name}: ${what}: the state after it`).toBe(thing.before);
}

/** He runs at the thing from a step back, as often as it takes strokes and once more; then strokes from that place cut. */
function runCase(thing: Thing): void {
  let state = arrive(thing);
  expect(counted(thing, state), `${thing.name}: the swings counted as he came to stand`).toBe(0);
  for (let i = 0; i < strokesFor(thing) + 1; i += 1) {
    const ran = goIn(world, thing.cut, steppedBack(thing, state), true);
    expect(ran.stood, `${thing.name}: run ${i + 1}: he came to stand before it`).toBe(true);
    nothingCut(thing, ran, `run ${i + 1}`);
    state = ran.state;
  }
  strikes(world, thing.cut, thing.after, state, strokesFor(thing), `${thing.name}: after the runs`);
}

/** He stands before the thing and the rig snaps left, back, right and back, a tick each, a still tick between; then strokes from that place cut. */
function turnCase(thing: Thing): void {
  const stands = arrive(thing);
  const still = inputs(null, 0);
  const turned = run(world, thing.cut, stands, [inputs(null, 0, { turnDeg: snapDeg }), still, inputs(null, 0, { turnDeg: -snapDeg }), still, inputs(null, 0, { turnDeg: -snapDeg }), still, inputs(null, 0, { turnDeg: snapDeg }), still]);
  nothingCut(thing, turned, `snap turns of ${snapDeg} degrees`);
  expect(turned.state.walker.rig.yawDeg, `${thing.name}: the heading after the turns`).toBeCloseTo(stands.walker.rig.yawDeg, 6);
  expect(turned.state.walker.feet, `${thing.name}: his feet stood still while the rig turned`).toEqual(stands.walker.feet);
  strikes(world, thing.cut, thing.after, turned.state, strokesFor(thing), `${thing.name}: after the turns`);
}

/** He walks in over the edge of a floor laid `riseM` higher, EDGE_M before the place where he stood; then strokes from that place cut. */
function riseCase(thing: Thing, riseM: number): void {
  const stands = arrive(thing);
  const back = steppedBack(thing, stands);
  const w = laid(stands, riseM);
  const walked = goIn(w, thing.cut, back);
  expect(walked.stood, `${thing.name}: he came to stand before it on the laid floor`).toBe(true);
  // His floor rose under him by the whole rise in one tick, and he stands that much higher than before.
  expect(walked.roseM, `${thing.name}: the most his floor rose in one tick, in metres`).toBeCloseTo(riseM, 6);
  expect(walked.state.walker.feet[1] - stands.walker.feet[1], `${thing.name}: how much higher he stands than on the layout's floor, in metres`).toBeCloseTo(riseM, 6);
  expect(Math.hypot(walked.state.walker.feet[0] - stands.walker.feet[0], walked.state.walker.feet[2] - stands.walker.feet[2]), `${thing.name}: how far from his first place he stands, in metres`).toBeLessThan(0.01);
  const rested = run(w, thing.cut, walked.state, ticks(REST_SECONDS, () => inputs(null, 0)), walked);
  nothingCut(thing, rested, `a rise of ${riseM} m under him`);
  strikes(w, thing.cut, thing.after, rested.state, strokesFor(thing), `${thing.name}: after the rise`);
}

describe('a carried tool cuts nothing at the curtain, the webs and the heart, whatever carries it', () => {
  it('is given the three acts as the table has them, a snap turn in the config, and a step and a stair that a walker can step', () => {
    const ids = allActs(world.table).map((a) => a.id);
    for (const thing of [CURTAIN, WEBS, HEART]) {
      expect(ids).toContain(thing.cut);
      for (const act of thing.onTheWay) expect(ids).toContain(act.cut);
    }
    expect(snapDeg, 'the snap turn of the config, in degrees').toBeGreaterThan(0);
    expect(swingsToCut, 'the swings it takes to cut the curtain').toBeGreaterThan(0);
    expect(STEP_M).toBeGreaterThan(0);
    expect(STAIR_M).toBeGreaterThan(STEP_M);
    expect(STAIR_M, 'a stair is a rise a walker can step').toBeLessThanOrEqual(stepRiseM);
  });

  it('the vine curtain: runs at it count no swing and cut nothing; strokes from that place cut', () => runCase(CURTAIN));
  it('the vine curtain: snap turns of the rig before it count no swing and cut nothing; strokes from that place cut', () => turnCase(CURTAIN));
  it('the vine curtain: the step of a floor under him as he comes to it counts no swing and cuts nothing; strokes from that place cut', () => riseCase(CURTAIN, STEP_M));
  it('the vine curtain: a stair under him as he comes to it counts no swing and cuts nothing; strokes from that place cut', () => riseCase(CURTAIN, STAIR_M));

  it('the webs: runs at them cut nothing; a stroke from that place cuts', () => runCase(WEBS));
  it('the webs: snap turns of the rig before them cut nothing; a stroke from that place cuts', () => turnCase(WEBS));
  it('the webs: the step of a floor under him as he comes to them cuts nothing; a stroke from that place cuts', () => riseCase(WEBS, STEP_M));
  it('the webs: a stair under him as he comes to them cuts nothing; a stroke from that place cuts', () => riseCase(WEBS, STAIR_M));

  it('the heart: runs at the altar do not free it; a stroke from that place does', () => runCase(HEART));
  it('the heart: snap turns of the rig at the altar do not free it; a stroke from that place does', () => turnCase(HEART));
});
