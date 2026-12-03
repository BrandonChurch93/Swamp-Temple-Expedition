// The desktop as a device (src/capture/desktop.ts): what the mouse and the keys did, as the inputs of a tick.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { DESKTOP_KEYS, DesktopDevice, keyLines, type DesktopNumbers } from '../../src/capture/desktop.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { walk: { eyeHeightM: number }; engine: Record<string, number> };
const numbers: DesktopNumbers = {
  eyeHeightM: config.walk.eyeHeightM,
  mouseDegreesPerPixel: config.engine.desktopMouseDegreesPerPixel,
  pitchLimitDegrees: config.engine.desktopPitchLimitDegrees,
  loweredHeadM: config.engine.desktopLoweredHeadM,
  handSideM: config.engine.desktopHandSideM,
  handDownM: config.engine.desktopHandDownM,
  handNearM: config.engine.desktopHandNearM,
  handFarM: config.engine.desktopHandFarM,
  handWheelStepM: config.engine.desktopHandWheelStepM,
};
const device = () => new DesktopDevice(numbers);

describe('the desktop as a device', () => {
  it('stands still until it is used, with the head at the eye height and the hands at rest before the walker', () => {
    const d = device();
    expect(d.touched).toBe(false);
    const still = d.take();
    expect(still.head).toEqual({ p: [0, numbers.eyeHeightM, 0], q: [0, 0, 0, 1] });
    expect(still.move).toEqual({ forward: 0, right: 0, run: false });
    expect(still.grip).toEqual({ main: false, other: false });
    expect(still.turnDeg).toBe(0);
    // The main hand is the right one: to the right of the head, below it and ahead of it.
    expect(still.hands.main.p[0]).toBeCloseTo(numbers.handSideM, 12);
    expect(still.hands.other.p[0]).toBeCloseTo(-numbers.handSideM, 12);
    expect(still.hands.main.p[1]).toBeCloseTo(numbers.eyeHeightM - numbers.handDownM, 12);
    expect(still.hands.main.p[2]).toBeCloseTo(-numbers.handNearM, 12);
  });

  it('walks by the keys: each way, both ways at once, running with Shift, and not at all with two that cancel', () => {
    const d = device();
    expect(d.key('KeyW', true)).toBe(true);
    expect(d.touched).toBe(true);
    expect(d.take().move).toEqual({ forward: 1, right: 0, run: false });
    d.key('KeyD', true);
    d.key('ShiftLeft', true);
    expect(d.take().move).toEqual({ forward: 1, right: 1, run: true });
    d.key('KeyS', true);
    expect(d.take().move.forward).toBe(0);
    d.key('ArrowUp', true);
    expect(d.take().move.forward).toBe(1);
    d.letGoOfKeys();
    expect(d.take().move).toEqual({ forward: 0, right: 0, run: false });
    expect(d.key('KeyZ', true)).toBe(false);
  });

  it('turns by the mouse: the turn gathered between two ticks goes into one tick and is gone, and the head tilts and stops at its limit', () => {
    const d = device();
    d.mouseMove(30, 0);
    d.mouseMove(20, -10);
    const first = d.take();
    // To the right is a turn to the right: less than nothing to the left.
    expect(first.turnDeg).toBeCloseTo(-50 * numbers.mouseDegreesPerPixel, 12);
    const up = 10 * numbers.mouseDegreesPerPixel;
    expect(first.head.q[0]).toBeCloseTo(Math.sin((up * Math.PI) / 360), 12);
    expect(d.take().turnDeg).toBe(0);
    d.mouseMove(0, -1e6);
    const top = d.take().head.q;
    expect(2 * Math.atan2(top[0], top[3]) * (180 / Math.PI)).toBeCloseTo(numbers.pitchLimitDegrees, 9);
  });

  it('lowers the head while its key is held', () => {
    const d = device();
    d.key('KeyC', true);
    const low = d.take();
    expect(low.head.p[1]).toBe(numbers.loweredHeadM);
    expect(low.hands.main.p[1]).toBeCloseTo(numbers.loweredHeadM - numbers.handDownM, 12);
    d.key('KeyC', false);
    expect(d.take().head.p[1]).toBe(numbers.eyeHeightM);
  });

  it('closes a hand at a press and opens it at the next, each button its own hand', () => {
    const d = device();
    expect(d.press(0)).toBe(true);
    expect(d.take().grip).toEqual({ main: true, other: false });
    expect(d.take().grip.main).toBe(true);
    d.press(2);
    expect(d.take().grip).toEqual({ main: true, other: true });
    d.press(0);
    expect(d.take().grip).toEqual({ main: false, other: true });
    expect(d.press(1)).toBe(false);
  });

  it('aims a hand with its key held: the mouse then moves the hand and not the view, the wheel reaches it out, and R brings it back', () => {
    const d = device();
    const rest = d.take().hands.main;
    d.key('KeyE', true);
    d.mouseMove(-100, 0);
    const aimed = d.take();
    expect(aimed.turnDeg).toBe(0);
    expect(aimed.head.q).toEqual([0, 0, 0, 1]);
    // The mouse went left: the hand is farther left than at rest, and no longer straight ahead.
    expect(aimed.hands.main.p[0]).toBeLessThan(rest.p[0]);
    expect(aimed.hands.other).toEqual(d.take().hands.other);
    d.key('KeyE', false);
    d.wheel(-100);
    d.wheel(-100);
    const reached = d.take().hands.main.p;
    const from = [numbers.handSideM, numbers.eyeHeightM - numbers.handDownM, 0];
    expect(Math.hypot(reached[0] - from[0], reached[1] - from[1], reached[2] - from[2])).toBeCloseTo(numbers.handNearM + 2 * numbers.handWheelStepM, 9);
    for (let i = 0; i < 100; i += 1) d.wheel(-100);
    const far = d.take().hands.main.p;
    expect(Math.hypot(far[0] - from[0], far[1] - from[1], far[2] - from[2])).toBeCloseTo(numbers.handFarM, 9);
    d.key('KeyR', true);
    expect(d.take().hands.main).toEqual(rest);
  });

  it('gives the same inputs for the same keys and mouse, and names every key once for the page and the README', () => {
    const play = () => {
      const d = device();
      d.key('KeyW', true);
      d.mouseMove(12, 7);
      d.press(0);
      d.wheel(-3);
      return JSON.stringify([d.take(), d.take()]);
    };
    expect(play()).toBe(play());
    expect(keyLines().length).toBe(DESKTOP_KEYS.length);
    expect(new Set(DESKTOP_KEYS.map((k) => k.with)).size).toBe(DESKTOP_KEYS.length);
    for (const line of keyLines()) expect(line).not.toMatch(/game|level|player/i);
  });
});
