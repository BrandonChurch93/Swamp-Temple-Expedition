// A person at the desktop by keys alone, no mouse: the view's four keys of the desktop device
// (src/capture/desktop.ts: the two turn keys, the two tilt keys) reach the world through the numbers this
// folder hands the device (./person.ts, desktopNumbersOf), as the page hands them (src/capture/interface.ts).
// With a turn key held and the mouse never moved he turns the full circle, a share each tick; with a tilt key
// held his head tilts to the device's stop. A copy of the numbers without the share turns nothing.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { DesktopDevice, LOOK_DOWN_KEY, LOOK_UP_KEY, TURN_LEFT_KEY, TURN_RIGHT_KEY, keyTurnPerTick } from '../capture/desktop.ts';
import { lookOf } from '../capture/hand-rest.ts';
import { START_PRESET } from '../capture/presets.ts';
import type { WorldState } from './contract.ts';
import { desktopNumbersOf } from './person.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState } from './state.ts';
import { gatherSystems } from './systems.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config as unknown as { seed: number; walk: { turn: { smoothDegreesPerSecond: number } }; clock: { tickHz: number }; engine: { desktopPitchLimitDegrees: number } };
const world = makeWorld(sources, gatherSystems());
const n = desktopNumbersOf(world);
const share = keyTurnPerTick(cfg.walk.turn.smoothDegreesPerSecond, cfg.clock.tickHz);
/** The ticks a key is held for the full circle. */
const circleTicks = Math.round(360 / share);
const wrap = (deg: number): number => ((((deg + 180) % 360) + 360) % 360) - 180;

/** A device nobody moves the mouse of: only keys go down and come up. The yaw of the rig after each tick. */
function held(device: DesktopDevice, code: string, ticks: number, from: WorldState): { yaws: number[]; end: WorldState } {
  let state = from;
  const yaws: number[] = [];
  device.key(code, true);
  for (let k = 0; k < ticks; k++) {
    state = stepState(world, state, device.take()).state;
    yaws.push(state.walker.rig.yawDeg);
  }
  device.key(code, false);
  return { yaws, end: state };
}

describe('a person at the desktop by keys alone, no mouse', () => {
  it('is handed the share of a turn key by the numbers of this folder: walk.turn.smoothDegreesPerSecond over clock.tickHz, as the page hands it', () => {
    expect(share).toBeGreaterThan(0);
    expect(n.keyTurnDegreesPerTick).toBe(share);
  });

  it('turns the full circle to the left with the left turn key held: a share each tick, through every quarter, and back to where he faced', () => {
    const start = makeState(world, cfg.seed, START_PRESET);
    const yaw0 = start.walker.rig.yawDeg;
    const { yaws } = held(new DesktopDevice(n), TURN_LEFT_KEY, circleTicks, start);
    // Each tick turns him by the share, to the left (the yaw grows).
    let before = yaw0;
    for (const yaw of yaws) {
      expect(wrap(yaw - before)).toBeCloseTo(share, 9);
      before = yaw;
    }
    // He has faced every quarter on the way, and faces again where he began.
    for (const quarter of [90, 180, 270]) expect(wrap(yaws[Math.round(quarter / share) - 1] - yaw0 - quarter)).toBeCloseTo(0, 6);
    expect(wrap(yaws[yaws.length - 1] - yaw0)).toBeCloseTo(0, 6);
  });

  it('turns the full circle to the right with the right turn key held, and nowhere with both held or with none', () => {
    const start = makeState(world, cfg.seed, START_PRESET);
    const yaw0 = start.walker.rig.yawDeg;
    const { yaws, end } = held(new DesktopDevice(n), TURN_RIGHT_KEY, circleTicks, start);
    expect(wrap(yaws[0] - yaw0)).toBeCloseTo(-share, 9);
    expect(wrap(yaws[Math.round(90 / share) - 1] - yaw0 + 90)).toBeCloseTo(0, 6);
    expect(wrap(yaws[yaws.length - 1] - yaw0)).toBeCloseTo(0, 6);
    // Both of the pair down: nothing. None down: nothing.
    const both = new DesktopDevice(n);
    both.key(TURN_LEFT_KEY, true);
    const stood = held(both, TURN_RIGHT_KEY, 10, end);
    expect(stood.yaws.every((yaw) => wrap(yaw - end.walker.rig.yawDeg) === 0)).toBe(true);
    const none = new DesktopDevice(n);
    expect(stepState(world, end, none.take()).state.walker.rig.yawDeg).toBe(end.walker.rig.yawDeg);
  });

  it('tilts his head up and down by the two tilt keys, a share each tick, as far as the device\'s stop and no farther', () => {
    const start = makeState(world, cfg.seed, START_PRESET);
    const limit = cfg.engine.desktopPitchLimitDegrees;
    const device = new DesktopDevice(n);
    const ticks = Math.ceil(limit / share) + 5;
    device.key(LOOK_UP_KEY, true);
    const tilts: number[] = [];
    let state = start;
    for (let k = 0; k < ticks; k++) {
      state = stepState(world, state, device.take()).state;
      tilts.push(lookOf(state.walker.head.q).pitchDeg);
    }
    device.key(LOOK_UP_KEY, false);
    expect(tilts[0]).toBeCloseTo(share, 6);
    expect(tilts[tilts.length - 1]).toBeCloseTo(limit, 6);
    device.key(LOOK_DOWN_KEY, true);
    for (let k = 0; k < 2 * ticks; k++) state = stepState(world, state, device.take()).state;
    expect(lookOf(state.walker.head.q).pitchDeg).toBeCloseTo(-limit, 6);
    // The tilt turns him nowhere.
    expect(state.walker.rig.yawDeg).toBe(start.walker.rig.yawDeg);
  });

  it('a broken copy fails: with numbers that lack the share, as this folder handed them before, the turn keys turn nothing', () => {
    const { keyTurnDegreesPerTick: _share, ...lacking } = n;
    const start = makeState(world, cfg.seed, START_PRESET);
    const { yaws } = held(new DesktopDevice(lacking), TURN_LEFT_KEY, circleTicks, start);
    expect(yaws.every((yaw) => yaw === start.walker.rig.yawDeg)).toBe(true);
  });
});
