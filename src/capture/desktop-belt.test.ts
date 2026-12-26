// At the Log Run sill, the door has just required both tools to be riding.
// Exercise the displayed stand / R / look down / grip sequence through real
// device samples, not Walk.home (which steers the hands with extra moves).
import { describe, expect, it, vi } from 'vitest';
import { DesktopDevice, keyTurnPerTick } from './desktop.ts';
import { handsWith, swingShape } from '../hands/shapes.ts';
import type { HandName } from '../walk/contract.ts';
import { makeState, setBackPresets } from '../walk/state.ts';
import { SLOW_TEST_MS } from '../walk/testworld.ts';
import { refusedIn, SEED, sources, tick } from '../../tests/scenes/checks.ts';
import { Walk } from '../../tests/scenes/hands-walk.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sill = 'logrun.sill';
const { walk: motion, clock, engine } = sources.config;
const { build } = sources.config.hands as unknown as {
  build: { bladeThing: string; lightThing: string; stowReachM: number };
};
const tools = { main: build.bladeThing, other: build.lightThing };
const keys = { main: 'KeyF', other: 'KeyG' };
const hands = ['main', 'other'] as const;

function visibleDesk() {
  const number = (name: string): number => {
    const value: unknown = Reflect.get(engine, name);
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Missing engine.${name}`);
    return value;
  };
  return new DesktopDevice({
    eyeHeightM: motion.eyeHeightM,
    keyTurnDegreesPerTick: keyTurnPerTick(motion.turn.smoothDegreesPerSecond, clock.tickHz),
    mouseDegreesPerPixel: number('desktopMouseDegreesPerPixel'),
    pitchLimitDegrees: number('desktopPitchLimitDegrees'),
    loweredHeadM: number('desktopLoweredHeadM'),
    handSideM: number('desktopHandSideM'), handDownM: number('desktopHandDownM'),
    handNearM: number('desktopHandNearM'), handFarM: number('desktopHandFarM'),
    handWheelStepM: number('desktopHandWheelStepM'),
    handRestDownM: number('desktopHandRestDownM'), handRestNearM: number('desktopHandRestNearM'),
  });
}

function atBelt() {
  const walk = new Walk({ page: true, desk: true });
  const preset = setBackPresets(walk.of).find(({ row }) => row.to === sill);
  if (!preset) throw new Error(`No set-back on ${sill}`);
  walk.now = makeState(walk.of, SEED, preset.name);
  const desk = visibleDesk();
  const tap = (key: string) => { desk.key(key, true); desk.key(key, false); };
  const grip = (hand: HandName) => tap(keys[hand]);
  const log: [string, string, boolean][] = [];
  const held = { main: false, other: false };
  function check() {
    expect(walk.at).toBe(sill);
    expect(walk.now.slots.logrun).toMatchObject({ down: [] });
    expect(refusedIn(walk.events)).toEqual([]);
    expect(walk.events.some(e => e.kind === 'setBack')).toBe(false);
    expect(walk.log.map(({ input, ok }) => [input.verb, input.thing, ok])).toEqual(log);
    expect(walk.now.walker.grip).toEqual(held);
    for (const hand of hands) {
      const id = tools[hand];
      expect(walk.tools[id]).toBe(held[hand] ? 'hand' : 'rides');
      expect(walk.hands.things[id].place).toBe(walk.tools[id]);
      expect(handsWith(walk.hands, id)).toEqual(held[hand] ? [hand] : []);
    }
  }
  function sample(stroke = false) {
    const input = desk.take();
    walk.now = tick(walk.now, input, walk.events, walk.of);
    check();
    const swing = swingShape(walk.hands, walk.of);
    if (stroke) expect(swing).not.toBeNull();
    else expect(swing).toBeNull();
    return input;
  }
  const distance = (hand: HandName) => {
    const belt = walk.hands.rides[tools[hand]];
    return Math.hypot(...walk.hands.hands[hand].pose.p.map((v, i) => v - belt[i]));
  };
  // The button has already changed. Require exactly one act on this tick,
  // then sample once more: the scene reads the previous hands.
  function edge(hand: HandName, verb: 'hold' | 'stow') {
    held[hand] = verb === 'hold';
    log.push([verb, tools[hand], true]);
    sample();
    expect(distance(hand)).toBeLessThanOrEqual(build.stowReachM);
    sample();
  }
  function aside(hand: HandName) {
    const key = hand === 'main' ? 'KeyE' : 'KeyQ';
    desk.key(key, true);
    desk.mouseMove(hand === 'main' ? 750 : -750, -750);
    desk.key(key, false);
    // The deliberate stroke points sideways, away from the ropes.
    sample(hand === 'main' && held.main);
    expect(distance(hand)).toBeGreaterThan(build.stowReachM);
  }
  check();
  sample();
  return { desk, tap, grip, sample, edge, distance, aside };
}

describe('the two desktop belt grips', () => {
  for (const hand of hands) {
    it(`takes the ${tools[hand]} on the first grip with R and a full downward look`, () => {
      const { desk, tap, grip, edge } = atBelt();
      tap('KeyR');
      if (hand === 'other') grip(hand);
      desk.mouseMove(0, 750);
      if (hand === 'main') grip(hand);
      edge(hand, 'hold');
    });

    it(`stows the ${tools[hand]} during the return and draws again on the next press`, () => {
      const { desk, tap, grip, sample, edge, distance, aside } = atBelt();
      desk.mouseMove(0, 750);
      sample();
      grip(hand);
      edge(hand, 'hold');
      aside(hand);
      tap('KeyR');
      sample();
      expect(distance(hand)).toBeGreaterThan(build.stowReachM);
      grip(hand);
      edge(hand, 'stow');
      grip(hand);
      edge(hand, 'hold');
    });

    it(`uses the sampled ${hand} grip when a reset falls between two presses`, () => {
      const { desk, tap, grip, sample, edge, distance, aside } = atBelt();
      desk.mouseMove(0, 750);
      sample();
      aside(hand); // An open manual reach. Closing before R must not lock it out.
      grip(hand);
      tap('KeyR');
      edge(hand, 'hold');
      aside(hand);
      grip(hand);
      tap('KeyR');
      grip(hand); // Net grip unchanged: the quiet return must not snap.
      sample();
      expect(distance(hand)).toBeGreaterThan(build.stowReachM);
      sample();
      grip(hand);
      tap('KeyR'); // A real release, this time before R on the same tick.
      edge(hand, 'stow');
    });
  }

  it('keeps both hands independent through a keyboard look, duck and rise', () => {
    const { desk, tap, grip, sample, edge, distance } = atBelt();
    tap('KeyR');
    desk.key('KeyK', true);
    for (let i = 0; i < clock.tickHz; ++i) sample();
    desk.key('KeyK', false);
    for (const hand of hands) {
      grip(hand);
      edge(hand, 'hold');
    }
    for (const down of [true, false]) {
      desk.key('KeyC', down);
      tap('KeyR');
      const input = sample();
      expect(input.head.p[1]).toBe(down ? Reflect.get(engine, 'desktopLoweredHeadM') : motion.eyeHeightM);
      sample();
    }
    for (const hand of ['other', 'main'] as const) {
      expect(distance(hand)).toBeLessThanOrEqual(build.stowReachM);
      grip(hand);
      edge(hand, 'stow');
    }
  });
});
