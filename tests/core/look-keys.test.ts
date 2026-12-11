// Tilting the head by keys at a desktop (the deputy's note n3831 of Dec 10, 2026, 1). The address the site is
// shown at lies inside a frame that refuses the hold on the mouse, so the mouse tilts the head only as far as the
// cursor travels over the page. Two keys tilt it up and down, held, between the stops the mouse's tilt has, at
// the rate the two turn keys have: the same tilt of the device that the mouse moves, no new state, and nothing
// of a kept take moves, which holds inputs and never a key. Four keys in all: turn left, turn right (see
// ./turn-keys.test.ts), look up, look down.
//
// What is read here, by name:
//   - the config's keys `walk.turn.smoothDegreesPerSecond`, `clock.tickHz`, `engine.desktopPitchLimitDegrees` and
//     `engine.desktopMouseDegreesPerPixel` (config/showcase.json). No key is new;
//   - the engine's `DesktopDevice`, `DESKTOP_KEYS`, `keyLines`, `LOOK_UP_KEY`, `LOOK_DOWN_KEY` and `keyTurnPerTick`
//     of src/capture/desktop.ts: the device is handed `keyTurnDegreesPerTick` and reads no clock.
// What a key does is read against what the mouse does: a second device, moved by the mouse alone by as many
// degrees, must give the same head and the same hands. No page, nothing drawn.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { DESKTOP_KEYS, DesktopDevice, keyLines, keyTurnPerTick, LOOK_DOWN_KEY, LOOK_UP_KEY, type DesktopNumbers } from '../../src/capture/desktop.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { walk: { eyeHeightM: number; turn: { smoothDegreesPerSecond: number } }; clock: { tickHz: number }; engine: Record<string, number | string> };
const engine = config.engine as Record<string, number>;
const STEP = config.walk.turn.smoothDegreesPerSecond / config.clock.tickHz;
const LIMIT = engine.desktopPitchLimitDegrees;
const PER_PIXEL = engine.desktopMouseDegreesPerPixel;
const old: DesktopNumbers = {
  eyeHeightM: config.walk.eyeHeightM,
  mouseDegreesPerPixel: engine.desktopMouseDegreesPerPixel,
  pitchLimitDegrees: engine.desktopPitchLimitDegrees,
  loweredHeadM: engine.desktopLoweredHeadM,
  handSideM: engine.desktopHandSideM,
  handDownM: engine.desktopHandDownM,
  handNearM: engine.desktopHandNearM,
  handFarM: engine.desktopHandFarM,
  handWheelStepM: engine.desktopHandWheelStepM,
  handRestDownM: engine.desktopHandRestDownM,
  handRestNearM: engine.desktopHandRestNearM,
};
const numbers = { ...old, keyTurnDegreesPerTick: keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, config.clock.tickHz) } as DesktopNumbers;
const device = () => new DesktopDevice(numbers);
/** A device whose head the mouse alone tilted up by so many degrees (the mouse moves up as its y falls), and the tick it then makes. */
const byMouse = (upDeg: number) => {
  const d = device();
  if (upDeg !== 0) d.mouseMove(0, -upDeg / PER_PIXEL);
  return d.take();
};
/** The numbers of a tick's head and hands, in one row. */
const row = (t: ReturnType<DesktopDevice['take']>): number[] => [...t.head.p, ...t.head.q, ...t.hands.main.p, ...t.hands.main.q, ...t.hands.other.p, ...t.hands.other.q];
const same = (a: ReturnType<DesktopDevice['take']>, b: ReturnType<DesktopDevice['take']>): void => {
  const [x, y] = [row(a), row(b)];
  expect(x.length).toBe(y.length);
  for (let i = 0; i < x.length; i += 1) expect(x[i]).toBeCloseTo(y[i], 9);
};
const differs = (a: ReturnType<DesktopDevice['take']>, b: ReturnType<DesktopDevice['take']>): boolean => row(a).some((v, i) => Math.abs(v - row(b)[i]) > 1e-6);

describe('tilting the head by keys at a desktop', () => {
  it('reads the stops the mouse has and the rate the turn keys have, and the two stand in the config', () => {
    expect(STEP).toBeGreaterThan(0);
    expect(LIMIT).toBeGreaterThan(STEP);
    expect(PER_PIXEL).toBeGreaterThan(0);
    expect(LOOK_UP_KEY).not.toBe(LOOK_DOWN_KEY);
  });

  it('the up key tilts the head up by the rate over the tick rate at every tick it is held, as the mouse does by as many degrees, and the down key down', () => {
    const d = device();
    expect(d.key(LOOK_UP_KEY, true)).toBe(true);
    expect(d.touched).toBe(true);
    for (let i = 1; i <= 5; i += 1) same(d.take(), byMouse(i * STEP));
    expect(differs(byMouse(5 * STEP), byMouse(0))).toBe(true);
    d.key(LOOK_UP_KEY, false);
    same(d.take(), byMouse(5 * STEP));
    d.key(LOOK_DOWN_KEY, true);
    for (let i = 1; i <= 9; i += 1) same(d.take(), byMouse((5 - i) * STEP));
    d.key(LOOK_UP_KEY, true);
    same(d.take(), byMouse(-4 * STEP));
    d.letGoOfKeys();
    same(d.take(), byMouse(-4 * STEP));
  });

  it('a key held stops where the mouse stops, up and down, and comes back from there', () => {
    const ticks = Math.ceil(LIMIT / STEP) + 20;
    const d = device();
    d.key(LOOK_UP_KEY, true);
    let t = d.take();
    for (let i = 0; i < ticks; i += 1) t = d.take();
    same(t, byMouse(LIMIT));
    same(t, byMouse(LIMIT * 10));
    d.key(LOOK_UP_KEY, false);
    d.key(LOOK_DOWN_KEY, true);
    same(d.take(), byMouse(LIMIT - STEP));
    for (let i = 0; i < 2 * ticks; i += 1) t = d.take();
    same(t, byMouse(-LIMIT));
    same(t, byMouse(-LIMIT * 10));
  });

  it('turns nobody and walks nobody: the tilt keys leave the turn and the steps of the tick alone', () => {
    const d = device();
    d.key(LOOK_UP_KEY, true);
    const up = d.take();
    expect(up.turnDeg).toBe(0);
    expect(up.move).toEqual({ forward: 0, right: 0, run: false });
    expect(up.grip).toEqual({ main: false, other: false });
    d.key(LOOK_UP_KEY, false);
    d.key(LOOK_DOWN_KEY, true);
    const down = d.take();
    expect(down.turnDeg).toBe(0);
    expect(down.move).toEqual({ forward: 0, right: 0, run: false });
  });

  it('a device made without the number tilts by no key: the mouse alone, as before', () => {
    const d = new DesktopDevice(old);
    d.key(LOOK_UP_KEY, true);
    same(d.take(), byMouse(0));
    d.key(LOOK_UP_KEY, false);
    d.key(LOOK_DOWN_KEY, true);
    same(d.take(), byMouse(0));
  });

  it('has one line in the list of keys, in plain words, and README.md has it', () => {
    const lines = DESKTOP_KEYS.filter((k) => /tilt/i.test(k.does) && /held/i.test(k.with));
    expect(lines.length).toBe(1);
    expect(lines[0].does).toMatch(/up/i);
    expect(lines[0].does).toMatch(/down/i);
    expect(keyLines().length).toBe(DESKTOP_KEYS.length);
    for (const line of keyLines()) {
      expect(line).not.toMatch(/game|level|player/i);
      expect(line).toMatch(/^[\x20-\x7e]+$/);
    }
    expect(readFileSync(resolve(ROOT, 'README.md'), 'utf8')).toContain(lines[0].with);
  });
});
