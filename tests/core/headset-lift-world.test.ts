// The lift and the lowering of a headset's session in the world of the site (src/capture/headset.ts; the lead's
// ruling SS-10 of Dec 14, 2026, points 3 and 8, and the cases of the builder's row B6): the walk of the site is
// stepped in node with the ticks a HeadsetDevice makes from frames the test writes. No session is entered and no
// page is opened here; the same in a session of the emulator is in tests/core/controls-emulator.test.mjs.
// Held:
//   - the water that rises in the escape sets a wearer whose head stands at 1.20 m back at the same tick as one at
//     walk.eyeHeightM, by the lift; without the lift the lower head is set back sooner (the difference the lift
//     takes away);
//   - the head the button lowers is read by that water as the desktop's lowered head is: the same tick as a head
//     that stands at engine.desktopLoweredHeadM;
//   - the head the button lowers is read under a low roof as the desktop's is: the height the body passes under
//     (the tick's own head) is the lowered one;
//   - the loose stone on the deck: out of a lifted wearer's reach with a hand near his real floor, in reach with
//     the button held, and in his hand after.
// How any of it feels in a real headset is UNKNOWN.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE, type Side } from '../../src/capture/hand-side.ts';
import { HeadsetDevice, type HeadsetNumbers, type Tracked, type TrackedHand } from '../../src/capture/headset.ts';
import { ESCAPE_START_PRESET } from '../../src/capture/presets.ts';
import { inRig } from '../../src/core/ending-session.ts';
import { HANDS, buildOf } from '../../src/hands/numbers.ts';
import type { HandsSlot } from '../../src/hands/slot.ts';
import type { Stone } from '../../src/hands/stones.ts';
import type { Pose, TickInputs, Vec3, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, standAt, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
const N = buildOf(world);
const HZ: number = CONFIG.clock.tickHz;
const EYES: number = CONFIG.walk.eyeHeightM;
const LOWERED: number = CONFIG.engine.desktopLoweredHeadM;
const plain: HeadsetNumbers = {
  turn: CONFIG.walk.turn.headset,
  snapDegrees: CONFIG.walk.turn.snapDegrees,
  smoothDegreesPerSecond: CONFIG.walk.turn.smoothDegreesPerSecond,
  tickHz: HZ,
  stickDeadZone01: CONFIG.engine.headsetStickDeadZone01,
  snapStick01: CONFIG.engine.headsetSnapStick01,
  gripClosed01: CONFIG.engine.headsetGripClosed01,
};
const LOWER = { mps: CONFIG.engine.headsetLowerMps, toHeadM: LOWERED };
const LIFT = { seconds: CONFIG.engine.headsetLiftSeconds, marginM: CONFIG.engine.headsetLiftMarginM, eyeHeightM: EYES, mps: CONFIG.engine.headsetLowerMps, backSeconds: CONFIG.engine.headsetLiftBackSeconds };
/** The numbers as the page hands them (src/capture/interface.ts). */
const whole: HeadsetNumbers = { ...plain, lower: LOWER, lift: LIFT };
/** The ticks until a lift of the greatest size a case here has is read and has come: the read, and 0.45 m at the lift's speed. */
const LIFTED_BY_TICKS = Math.round(LIFT.seconds * HZ) + Math.ceil(0.45 / (LIFT.mps / HZ));
/** The ticks the button needs to bring a head from walk.eyeHeightM down to the lowered height. */
const DOWN_TICKS = Math.ceil((EYES - LOWERED) / (LOWER.mps / HZ));

const at = (p: Vec3): Pose => ({ p, q: [0, 0, 0, 1] });
interface HandAsk { at?: Vec3; closed?: boolean; lower?: boolean }
/** What a session tracks, in the floor space: the head straight over the floor's origin, a controller in each hand. */
const frame = (headM: number, main: HandAsk = {}, other: HandAsk = {}): Tracked => {
  const hand = (ask: HandAsk, x: number): TrackedHand => ({ pose: at(ask.at ?? [x, 0.9, -0.3]), kind: 'controller', closed01: ask.closed ? 1 : 0, stick: [0, 0], ...(ask.lower ? { face: { lower: true, upper: false } } : {}) });
  return { head: at([0, headM, 0]), hands: { [MAIN_HAND_SIDE]: hand(main, MAIN_HAND_SIDE === 'right' ? 0.2 : -0.2), [OTHER_HAND_SIDE]: hand(other, OTHER_HAND_SIDE === 'right' ? 0.2 : -0.2) } as Partial<Record<Side, TrackedHand>> };
};
/** A walk of the site driven by a device: one frame and one tick at a time. */
function walkOf(preset: string, numbers: HeadsetNumbers) {
  const device = new HeadsetDevice(numbers);
  device.enter();
  const still: TickInputs = stillInputs(world);
  const walk = {
    device,
    state: makeState(world, CONFIG.seed, preset) as WorldState,
    inputs: still,
    tick(tracked: Tracked): WorldState {
      device.read(tracked);
      walk.inputs = device.take(still);
      walk.state = stepState(world, walk.state, walk.inputs).state;
      return walk.state;
    },
  };
  return walk;
}
/** The tick at which the walk sets a wearer back who stands still at the start of the escape, his head and the button as given. */
function setBackTick(numbers: HeadsetNumbers, headM: number, lower = false): number {
  const walk = walkOf(ESCAPE_START_PRESET, numbers);
  // Far more ticks than the room's water needs to rise over a standing head: a bound, no number of the world.
  for (let i = 0; i < 4000; i += 1) if (walk.tick(frame(headM, { lower })).walker.flashTicks > 0) return walk.state.tick;
  throw new Error(`The test: no set-back within 4000 ticks for a head of ${headM} m.`);
}

describe('the water that rises in the escape, and a headset\'s wearer who stands still at its start', () => {
  const standing = setBackTick(whole, EYES);

  it('a head of 1.20 m is set back at the same tick as a head at walk.eyeHeightM: the lift has his eyes where the room\'s rise is timed for', () => {
    expect(setBackTick(whole, 1.2)).toBe(standing);
    // Each head the lift raises, the same; a head that gets no lift and stands lower inside the margin is its own.
    expect(setBackTick(whole, 1.0)).toBe(standing);
    expect(setBackTick(whole, 1.55)).toBeLessThan(standing);
  });

  it('without the lift the lower head is set back sooner: the difference the lift takes away', () => {
    const unlifted = setBackTick({ ...plain, lower: LOWER }, 1.2);
    expect(unlifted).toBeLessThan(standing);
    expect(setBackTick({ ...plain, lower: LOWER }, EYES)).toBe(standing);
    console.log(`the escape's water, a wearer who stands still from its start: set back at tick ${standing} with his eyes at ${EYES} m (a head of 1.20 m, lifted, the same); a head of 1.20 m without the lift at tick ${unlifted}`);
  });

  it('the head the button lowers is read by the water as the desktop\'s lowered head is: set back at the tick of a head that stands at engine.desktopLoweredHeadM', () => {
    // A head that stands at the lowered height and is not lifted: the desktop's lowered head, as the walk reads it.
    const low = setBackTick(plain, LOWERED);
    const byButton = setBackTick(whole, EYES, true);
    // The button has the head down long before the water is there, so the two ticks are one.
    expect(DOWN_TICKS).toBeLessThan(low);
    expect(byButton).toBe(low);
    expect(byButton).toBeLessThan(standing);
    // A lifted wearer's button does the same.
    expect(setBackTick(whole, 1.2, true)).toBe(low);
  });
});

describe('a low roof, and the head the button lowers', () => {
  it('the tick\'s own head is the lowered one, and the walk passes the body under by that height, as it does the desktop\'s lowered head', () => {
    const walk = walkOf(ESCAPE_START_PRESET, whole);
    for (let i = 0; i < LIFTED_BY_TICKS + DOWN_TICKS; i += 1) walk.tick(frame(EYES, { lower: true }));
    expect(walk.inputs.head.p[1]).toBeCloseTo(LOWERED, 9);
    // A slab that lies in his way a metre over the floor, on written floors: a standing head is stopped by it, the lowered head goes under.
    const floors = [
      { id: 'floor', shape: { kind: 'box', centre: [0, -0.5, 0], size: [10, 1, 10], turnYDeg: 0 } },
      { id: 'slab', shape: { kind: 'box', centre: [0, 1.1, 0], size: [2, 0.2, 2], turnYDeg: 0 } },
    ] as unknown as Parameters<typeof standAt>[0];
    const rise = CONFIG.walk.build.stepRiseM;
    expect(standAt(floors, 0, 0, 0, { riseM: rise, headM: EYES })).toBeNull();
    expect(standAt(floors, 0, 0, 0, { riseM: rise, headM: walk.inputs.head.p[1] })).toBe(0);
    // Read as text: the walk takes that height from the tick's head and from nowhere else.
    expect(readFileSync(resolve(ROOT, 'src', 'walk', 'state.ts'), 'utf8')).toContain('headM: inputs.head.p[1] }');
  });
});

describe('the loose stone on the deck, and a wearer whose head stands at 1.20 m', () => {
  const slotOf = (state: WorldState): HandsSlot => state.slots[HANDS] as HandsSlot;
  const stoneOf = (state: WorldState): Stone => {
    const stone = slotOf(state).stones?.stones[0];
    if (!stone) throw new Error('The test: the world of the site holds no stone.');
    return stone;
  };
  const UNIT: string = N.stones.lie[0].unit;
  /** A hand's height over his real floor that is as near to it as a hand with a controller comes: the test's own number. */
  const NEAR_FLOOR_M = 0.1;
  /** A hand's height over his real floor where a standing child's hand hangs: the test's own number. */
  const HANGS_M = 0.7;

  /** The wearer beside the stone, lifted (or not), his main hand free; the stone's place in the frame of his rig. */
  function beside(numbers: HeadsetNumbers, headM: number) {
    const walk = walkOf(UNIT, numbers);
    for (let i = 0; i < LIFTED_BY_TICKS; i += 1) walk.tick(frame(headM));
    expect(stoneOf(walk.state).is, 'the stone lies as the world is made').toBe('lies');
    if (slotOf(walk.state).hands.main.holds !== null) {
      walk.tick(frame(headM, { closed: true }));
      walk.tick(frame(headM, { closed: false }));
    }
    expect(slotOf(walk.state).hands.main.holds, 'the main hand is free').toBeNull();
    const rig = walk.state.walker.rig;
    const lies = stoneOf(walk.state).at as Vec3;
    const local = inRig({ p: rig.p, yawDeg: rig.yawDeg }, lies);
    /** A hand over the stone, at a height over his real floor: open for a tick, then closed for one. */
    const closeAt = (realM: number, lower: boolean): WorldState => {
      const handAt: Vec3 = [local[0], realM, local[2]];
      walk.tick(frame(headM, { at: handAt, closed: false, lower }));
      return walk.tick(frame(headM, { at: handAt, closed: true, lower }));
    };
    const open = (lower: boolean): WorldState => walk.tick(frame(headM, { closed: false, lower }));
    return { walk, lies, floorY: rig.p[1], closeAt, open };
  }

  it('lies out of his reach with a hand near his real floor, and with a hand that hangs: the lift has his hands higher over the deck by as much as his eyes', () => {
    const { walk, lies, floorY, closeAt, open } = beside(whole, 1.2);
    expect(walk.device.lift).toEqual({ toM: expect.closeTo(0.45, 12), nowM: expect.closeTo(0.45, 12), rests: true });
    let s = closeAt(NEAR_FLOOR_M, false);
    // The hand stands over the stone in plan, and over the deck by its own height and the lift.
    expect(Math.hypot(s.walker.hands.main.p[0] - lies[0], s.walker.hands.main.p[2] - lies[2])).toBeLessThan(1e-6);
    expect(s.walker.hands.main.p[1] - floorY).toBeCloseTo(NEAR_FLOOR_M + 0.45, 9);
    expect(s.walker.hands.main.p[1] - lies[1] - N.stones.acrossM / 2, 'further from the stone\'s side than hands.build.reachM').toBeGreaterThan(N.reachM);
    expect(stoneOf(s).is).toBe('lies');
    open(false);
    s = closeAt(HANGS_M, false);
    expect(stoneOf(s).is).toBe('lies');
  });

  it('is in reach with the button held, and in his hand after: the hands go down with the head', () => {
    const { walk, lies, floorY, closeAt, open } = beside(whole, 1.2);
    for (let i = 0; i < DOWN_TICKS; i += 1) open(true);
    expect(walk.inputs.head.p[1]).toBeCloseTo(LOWERED, 9);
    expect(walk.device.raisedM).toBeCloseTo(LOWERED - 1.2, 9);
    let s = closeAt(HANGS_M, true);
    expect(s.walker.hands.main.p[1] - floorY).toBeCloseTo(HANGS_M + LOWERED - 1.2, 9);
    expect(Math.abs(s.walker.hands.main.p[1] - lies[1]) - N.stones.acrossM / 2, 'within hands.build.reachM of the stone\'s side').toBeLessThan(N.reachM);
    expect(stoneOf(s).is).toBe('held');
    expect(stoneOf(s).hand).toBe('main');
    // He lets the button go with the stone in his hand: he comes up, and the stone with him.
    for (let i = 0; i < DOWN_TICKS + 5; i += 1) s = walk.tick(frame(1.2, { at: [0.2, HANGS_M, -0.3], closed: true }));
    expect(s.walker.head.p[1] - floorY).toBeCloseTo(EYES, 9);
    expect(stoneOf(s).is).toBe('held');
  });

  it('a wearer at walk.eyeHeightM, who gets no lift, takes it with a hand near his floor: the stone lies out of reach by the lift alone', () => {
    const { walk, closeAt } = beside(whole, EYES);
    expect(walk.device.lift).toEqual({ toM: 0, nowM: 0, rests: true });
    expect(stoneOf(closeAt(NEAR_FLOOR_M, false)).is).toBe('held');
  });
});
