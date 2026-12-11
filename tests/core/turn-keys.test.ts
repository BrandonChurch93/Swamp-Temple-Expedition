// Turning by keys at a desktop (the deputy's note n3818 of Dec 10, 2026, 3b). The address the site is shown at
// lies inside a frame that refuses the hold on the mouse, so the mouse turns the view only while it moves over
// the page, and a person turns no farther than his cursor travels. Two keys turn the view left and right, at a
// rate from the config, through the input the mouse's turn goes through (`turnDeg` of the tick's inputs): no new
// state, and nothing of a kept take moves, which holds inputs and never a key.
//
// What is read here, by name:
//   - the config's key `walk.turn.smoothDegreesPerSecond` (config/showcase.json), the rate of the walker's
//     smooth turning, and `clock.tickHz`. No key is new: a key of its own would be one more in the cut of the
//     config the page carries, which the bound of src/core/page-config.test.ts has no room for;
//   - the engine's `DesktopDevice`, `DESKTOP_KEYS`, `keyLines`, `TURN_LEFT_KEY`, `TURN_RIGHT_KEY` and
//     `keyTurnPerTick` of src/capture/desktop.ts: the device is handed `keyTurnDegreesPerTick`, the rate over the
//     tick rate, and reads no clock;
//   - the page's cut of the config (src/core/page-config.ts), which must carry the key.
// No page, nothing drawn.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { DESKTOP_KEYS, DesktopDevice, keyLines, keyTurnPerTick, TURN_LEFT_KEY, TURN_RIGHT_KEY, type DesktopNumbers } from '../../src/capture/desktop.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { walk: { eyeHeightM: number; turn: { smoothDegreesPerSecond: number } }; clock: { tickHz: number }; engine: Record<string, number | string> };
const engine = config.engine as Record<string, number>;
const RATE = config.walk.turn.smoothDegreesPerSecond;
const TICK_HZ = config.clock.tickHz;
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
const numbers = { ...old, keyTurnDegreesPerTick: keyTurnPerTick(RATE, TICK_HZ) } as DesktopNumbers;
const device = () => new DesktopDevice(numbers);

describe('turning by keys at a desktop', () => {
  it('reads its rate from one key of the config, a number above 0 that the page carries: the rate of smooth turning', () => {
    expect(typeof RATE).toBe('number');
    expect(RATE).toBeGreaterThan(0);
    expect(readFileSync(resolve(ROOT, 'src/core/page-config.ts'), 'utf8')).toContain("'walk.turn.smoothDegreesPerSecond': 'number'");
    expect(keyTurnPerTick(RATE, TICK_HZ)).toBeCloseTo(RATE / TICK_HZ, 12);
    expect(readFileSync(resolve(ROOT, 'src/capture/interface.ts'), 'utf8')).toContain('keyTurnDegreesPerTick: keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, config.clock.tickHz)');
  });

  it('the left key turns the view to the left by the rate over the tick rate at every tick it is held, and the right key to the right', () => {
    const d = device();
    expect(d.key(TURN_LEFT_KEY, true)).toBe(true);
    expect(d.touched).toBe(true);
    for (let i = 0; i < 5; i += 1) expect(d.take().turnDeg).toBeCloseTo(RATE / TICK_HZ, 12);
    d.key(TURN_LEFT_KEY, false);
    expect(d.take().turnDeg).toBe(0);
    d.key(TURN_RIGHT_KEY, true);
    for (let i = 0; i < 5; i += 1) expect(d.take().turnDeg).toBeCloseTo(-RATE / TICK_HZ, 12);
    d.key(TURN_LEFT_KEY, true);
    expect(d.take().turnDeg).toBe(0);
    d.letGoOfKeys();
    expect(d.take().turnDeg).toBe(0);
  });

  it('a key held turns him all the way round, in the seconds the rate gives, and on round again', () => {
    for (const [code, sign] of [[TURN_LEFT_KEY, 1], [TURN_RIGHT_KEY, -1]] as const) {
      const d = device();
      d.key(code, true);
      const ticksRound = Math.ceil((360 * TICK_HZ) / RATE);
      let turned = 0;
      for (let i = 0; i < ticksRound; i += 1) turned += d.take().turnDeg;
      expect(sign * turned).toBeGreaterThanOrEqual(360 - 1e-9);
      expect(sign * turned).toBeLessThan(360 + RATE / TICK_HZ);
      expect(ticksRound / TICK_HZ).toBeLessThanOrEqual(12);
      for (let i = 0; i < ticksRound; i += 1) turned += d.take().turnDeg;
      expect(sign * turned).toBeGreaterThanOrEqual(720 - 1e-9);
    }
  });

  it('goes through the input the mouse turns by: the two add up in one tick, and the inputs of a tick have no new part', () => {
    const d = device();
    const still = d.take();
    d.key(TURN_LEFT_KEY, true);
    d.mouseMove(-100, 0);
    const both = d.take();
    expect(both.turnDeg).toBeCloseTo(100 * numbers.mouseDegreesPerPixel + RATE / TICK_HZ, 12);
    expect(Object.keys(both).sort()).toEqual(['grip', 'hands', 'head', 'move', 'turnDeg']);
    expect(Object.keys(both).sort()).toEqual(Object.keys(still).sort());
    // Nothing else of the tick moves with the key: the head, the hands, the grip and the walk are as they stood.
    expect({ ...both, turnDeg: 0 }).toEqual({ ...still, turnDeg: 0 });
  });

  it('the two keys walk nowhere; forward and back keep their arrows, and A and D step to the side as before', () => {
    const d = device();
    d.key(TURN_LEFT_KEY, true);
    expect(d.take().move).toEqual({ forward: 0, right: 0, run: false });
    d.key(TURN_LEFT_KEY, false);
    d.key('ArrowUp', true);
    expect(d.take().move.forward).toBe(1);
    d.key('ArrowUp', false);
    d.key('ArrowDown', true);
    expect(d.take().move.forward).toBe(-1);
    d.key('ArrowDown', false);
    d.key('KeyA', true);
    expect(d.take().move.right).toBe(-1);
    d.key('KeyA', false);
    d.key('KeyD', true);
    expect(d.take().move.right).toBe(1);
  });

  it('a device made without the number turns by no key: the mouse alone, as before', () => {
    const d = new DesktopDevice(old);
    d.key(TURN_LEFT_KEY, true);
    d.key(TURN_RIGHT_KEY, false);
    expect(d.take().turnDeg).toBe(0);
    expect(d.take().move).toEqual({ forward: 0, right: 0, run: false });
  });

  it('has one line in the list of keys, in plain words, and no line still says the two keys walk', () => {
    const lines = DESKTOP_KEYS.filter((k) => /turn/i.test(k.does) && /arrow/i.test(k.with));
    expect(lines.length).toBe(1);
    expect(lines[0].with).toMatch(/left/i);
    expect(lines[0].with).toMatch(/right/i);
    const walk = DESKTOP_KEYS.filter((k) => /^walk/i.test(k.does));
    expect(walk.length).toBe(1);
    expect(walk[0].with).not.toMatch(/the arrow keys/);
    expect(keyLines().length).toBe(DESKTOP_KEYS.length);
    for (const line of keyLines()) {
      expect(line).not.toMatch(/game|level|player/i);
      expect(line).toMatch(/^[\x20-\x7e]+$/);
    }
    const readme = readFileSync(resolve(ROOT, 'README.md'), 'utf8');
    expect(readme).toContain(lines[0].with);
  });
});
