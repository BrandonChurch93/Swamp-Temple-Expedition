// A desktop sample contains grip states, not a queue of key presses.
import { describe, expect, it, vi } from 'vitest';
import { DesktopDevice, keyTurnPerTick } from './desktop.ts';
import { bladeEnds, gapToThing } from '../hands/places.ts';
import { HAND_NAMES, bladeShape, handsWith, holding, swingShape, swingSpeedMps } from '../hands/shapes.ts';
import { reachOf, type LogRunSlot } from '../scenes/logrun/system.ts';
import type { HandName, Vec3 } from '../walk/contract.ts';
import { makeState, setBackPresets, slotOf } from '../walk/state.ts';
import { SLOW_TEST_MS } from '../walk/testworld.ts';
import { refusedIn, SEED, sources, tick } from '../../tests/scenes/checks.ts';
import { Walk } from '../../tests/scenes/hands-walk.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sill = 'logrun.sill';
const { walk: motion, clock, engine } = sources.config;
const { build } = sources.config.hands as unknown as {
  build: { reachM: number; stowReachM: number; swingMinSpeedMps: number };
};
const distance = (a: Vec3, b: Vec3) => Math.hypot(...a.map((v, i) => v - b[i]));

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

// With Q moved vertically only, both boxes are axis-aligned. Check the
// blade against the scene's first rope reach even on a quiet tick.
function overlap(walk: Walk) {
  const blade = bladeShape(walk.hands, walk.of);
  const rope = reachOf(slotOf<LogRunSlot>(walk.now, 'logrun'), walk.of)[0]?.shape;
  if (blade?.kind !== 'box' || rope?.kind !== 'box') throw new Error('Expected blade and first rope boxes');
  expect(blade.turnYDeg).toBeCloseTo(0, 8);
  expect(rope.turnYDeg).toBeCloseTo(0, 8);
  const depth = blade.centre.map((v, i) => (blade.size[i] + rope.size[i]) / 2 - Math.abs(v - rope.centre[i]));
  expect(depth[0]).toBeGreaterThan(0);
  expect(depth[1]).toBeGreaterThan(0);
  return depth[2];
}

function atSill() {
  const walk = new Walk({ page: true, desk: true });
  const preset = setBackPresets(walk.of).find(({ row }) => row.to === sill);
  if (!preset) throw new Error('No Log Run sill set-back');
  walk.now = makeState(walk.of, SEED, preset.name);
  const desk = visibleDesk();
  const feet: Vec3 = [...walk.now.walker.feet];
  const tap = (key: string) => { desk.key(key, true); desk.key(key, false); };
  function aim(key: 'KeyE' | 'KeyQ', dx: number, dy: number) {
    desk.key(key, true);
    desk.mouseMove(dx, dy);
    desk.key(key, false);
  }
  function gap(hand: HandName, id: string) {
    const tool = walk.of.table.tools.find(t => t.id === id);
    const pose = walk.hands.things[id].pose;
    if (!tool || !pose) throw new Error('Missing ' + id);
    return gapToThing(walk.of, tool, pose, walk.hands.hands[hand].pose.p);
  }
  const acts: [number, string, string, boolean][] = [];
  function sample(main: boolean, other: boolean, owner: HandName | null, speed = 0, cut = false) {
    const input = desk.take();
    expect(input.grip).toEqual({ main, other });
    expect(input.move).toEqual({ forward: 0, right: 0, run: false });
    expect(input.turnDeg).toBeCloseTo(0, 8);
    expect(input.head.p).toEqual([0, motion.eyeHeightM, 0]);
    walk.now = tick(walk.now, input, walk.events, walk.of);
    expect(walk.now.walker.feet).toEqual(feet);
    expect(walk.now.walker.rig.yawDeg).toBeCloseTo(0, 8);
    expect(walk.now.walker.grip).toEqual({ main, other });
    expect(walk.log.map(e => [e.tick, e.input.verb, e.input.thing, e.ok])).toEqual(acts);
    expect(refusedIn(walk.events)).toEqual([]);
    expect(walk.events.some(e => e.kind === 'setBack')).toBe(false);
    expect(walk.at).toBe(cut ? 'logrun.cut1' : sill);
    expect(walk.now.slots.logrun).toMatchObject({ down: cut ? [0] : [] });
    const place = owner ? 'hand' : 'rides';
    expect(walk.tools).toMatchObject({ machete: place, lantern: 'rides' });
    expect(walk.hands.things.lantern.place).toBe('rides');
    expect(walk.hands.things.machete).toMatchObject({ place, loose: false });
    expect(holding(walk.hands)).toEqual({
      main: owner === 'main' ? 'machete' : null, other: owner === 'other' ? 'machete' : null,
    });
    expect(handsWith(walk.hands, 'machete')).toEqual(owner ? [owner] : []);
    const swings = speed >= build.swingMinSpeedMps;
    if (owner) {
      expect(walk.hands.things.machete.lastHand).toBe(owner);
      expect(walk.hands.blade).toMatchObject({ hand: owner, swings });
    } else expect(walk.hands.blade).toBeNull();
    if (speed === 0) expect(swingSpeedMps(walk.hands)).toBe(0);
    else expect(swingSpeedMps(walk.hands)).toBeCloseTo(speed, 7);
    if (swings) expect(swingShape(walk.hands, walk.of)).not.toBeNull();
    else expect(swingShape(walk.hands, walk.of)).toBeNull();
  }
  expect(HAND_NAMES).toEqual(['main', 'other']);
  expect(feet).toEqual([0, 0, -0.6]);
  expect(walk.tools).toMatchObject({ machete: 'rides', lantern: 'rides' });
  return { walk, desk, acts, tap, aim, sample, gap };
}

describe('desktop machete handoff at the Log Run sill', () => {
  for (const dy of [60, 160]) {
    for (const order of ['FG', 'GF', 'F/G', 'G/F']) {
      it(`Q +${dy}, ${order} (/ separates samples): only a held stroke can cut`, () => {
        const { walk, acts, tap, aim, sample, gap } = atSill();
        aim('KeyE', -325, 300);
        aim('KeyQ', 0, dy);
        sample(false, false, null);
        const parked = walk.hands.hands.other.pose.p;
        const sheathed = gap('other', 'machete');
        expect(sheathed).toBeCloseTo(dy === 60 ? 0.592017 : 0.556942, 5);
        expect(sheathed).toBeGreaterThan(build.reachM);
        expect(gap('main', 'machete')).toBeCloseTo(0.277144, 5);
        expect(gap('main', 'machete')).toBeLessThan(build.reachM);
        for (const h of HAND_NAMES) expect(gap(h, 'lantern')).toBeGreaterThan(build.reachM);
        tap('KeyF');
        acts.push([2, 'hold', 'machete', true]);
        sample(true, false, 'main');

        // Only F's sample moves the giver. No intermediate take for FG or GF.
        if (order === 'G/F') {
          tap('KeyG');
          sample(true, true, 'main');
        }
        const from = walk.hands.blade?.tip;
        if (!from) throw new Error('Missing drawn blade');
        aim('KeyE', -50, 0);
        if (order === 'GF') tap('KeyG');
        tap('KeyF');
        if (order === 'FG') tap('KeyG');
        const split = order.includes('/');
        const owner = split ? null : 'other';
        acts.push([order === 'G/F' ? 4 : 3, 'stow', 'machete', true]);
        if (!split) acts.push([3, 'hold', 'machete', true]);
        sample(false, order !== 'F/G', owner);
        const giver = walk.hands.hands.main.pose.p;
        const released = bladeEnds(walk.of, walk.hands.hands.main.pose).tip;
        expect(distance(from, released) / walk.of.tickSeconds).toBeCloseTo(4.166323, 5);
        expect(distance(from, released) / walk.of.tickSeconds).toBeGreaterThan(build.swingMinSpeedMps);
        for (const h of HAND_NAMES) expect(gap(h, 'lantern')).toBeGreaterThan(build.reachM);
        const mouth = distance(giver, walk.hands.rides.machete);
        expect(mouth).toBeCloseTo(0.320104, 5);
        expect(mouth).toBeLessThan(build.stowReachM);
        expect(distance(giver, parked)).toBeCloseTo(dy === 60 ? 0.327347 : 0.300895, 5);
        expect(distance(giver, parked)).toBeLessThan(build.reachM);
        expect(walk.hands.hands.other.pose.p).toEqual(parked);
        if (order === 'F/G') {
          expect(gap('other', 'machete')).toBeCloseTo(sheathed, 8);
          tap('KeyG');
          sample(false, true, null);
        }
        if (owner) expect(overlap(walk)).toBeCloseTo(dy === 60 ? 0.013534 : -0.025611, 5);
        else expect(gap('other', 'machete')).toBeCloseTo(sheathed, 8);

        sample(false, true, owner); // Scene now reads the preceding hands.
        aim('KeyQ', 0, -dy);
        // A 30 cm reach plus 7 cm half-grip and 45 cm blade turn to level.
        const speed = 2 * 0.82 * Math.sin(dy * 0.12 * Math.PI / 360) / walk.of.tickSeconds;
        expect(speed).toBeGreaterThan(build.swingMinSpeedMps);
        sample(false, true, owner, owner ? speed : 0);
        if (owner) {
          expect(overlap(walk)).toBeCloseTo(0.02, 8);
          acts.push([6, 'cut', 'rope', true]);
        }
        sample(false, true, owner, 0, !split);
        sample(false, true, owner, 0, !split);
      });
    }
  }

  // The opposite geometry: the waiting palm can reach the sheathed
  // handle but cannot reach the grip as the right hand lets go.
  for (const same of [true, false]) {
    it(same ? 'does not queue a grab at the belt during release' : 'draws from the belt one sample after release', () => {
      const { walk, desk, acts, tap, aim, sample, gap } = atSill();
      desk.mouseMove(0, 500);
      aim('KeyE', 0, 130);
      sample(false, false, null);
      const sheath = walk.hands.things.machete.pose;
      if (!sheath) throw new Error('Missing sheathed machete');
      expect(gap('main', 'machete')).toBeCloseTo(0.086721, 5);
      expect(gap('main', 'machete')).toBeLessThan(build.reachM);
      tap('KeyF');
      acts.push([2, 'hold', 'machete', true]);
      sample(true, false, 'main');

      // M extends the last aimed hand. A closed hand takes four ticks
      // per notch; it moves the blade, but never at swinging speed.
      for (let i = 0; i < 8; i++) tap('KeyM');
      expect(0.75).toBeLessThan(build.swingMinSpeedMps);
      for (let i = 0; i < 32; i++) sample(true, false, 'main', 0.75);
      sample(true, false, 'main');
      aim('KeyQ', 700, -200);
      for (let i = 0; i < 4; i++) tap('KeyM');
      sample(true, false, 'main');
      const giver = walk.hands.hands.main.pose.p;
      const waiting = walk.hands.hands.other.pose.p;
      const stow = distance(giver, walk.hands.rides.machete);
      expect(stow).toBeCloseTo(0.328624, 5);
      expect(stow).toBeLessThan(build.stowReachM);
      expect(gap('other', 'machete')).toBeCloseTo(0.407845, 5);
      expect(gap('other', 'machete')).toBeGreaterThan(build.reachM);
      expect(distance(waiting, sheath.p)).toBeCloseTo(0.058353, 5);
      expect(distance(waiting, sheath.p)).toBeLessThan(build.reachM);
      expect(gap('other', 'lantern')).toBeCloseTo(0.407996, 5);
      expect(gap('other', 'lantern')).toBeGreaterThan(build.reachM);

      tap('KeyF');
      if (same) tap('KeyG');
      acts.push([37, 'stow', 'machete', true]);
      sample(false, same, null);
      expect(walk.hands.things.machete.pose).toEqual(sheath);
      expect(gap('other', 'machete')).toBeCloseTo(0.058353, 5);
      if (same) {
        sample(false, true, null); // Still closed over the returned grip.
        tap('KeyG');
        sample(false, false, null);
      }
      tap('KeyG');
      acts.push([same ? 40 : 38, 'hold', 'machete', true]);
      sample(false, true, 'other');
      sample(false, true, 'other');
      expect(walk.hands.hands.main.pose.p).toEqual(giver);
      expect(walk.hands.hands.other.pose.p).toEqual(waiting);
    });
  }
});
