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
import { attachDesktop } from '../../src/capture/desktop.ts';
import { mouseHold as freeMouse } from '../../src/capture/mouse-free.ts';
import { turnedBy } from '../../src/walk/geometry.ts';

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

describe('sweeping one hand by key on the flat page', () => {
  const distance = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));

  it('moves just the chosen hand one notch sideways each tick at each reach, even under key repeat', () => {
    for (const [choose, hand, still, code, sign] of [
      ['KeyE', 'main', 'other', 'KeyJ', -1], ['KeyQ', 'other', 'main', 'KeyL', 1],
    ] as const) {
      for (const steps of [0, 6, 12]) {
        const d = device();
        d.key(choose, true);
        d.wheel(1);
        for (let i = 0; i < steps; ++i) d.wheel(-1);
        d.key(hand === 'main' ? 'KeyF' : 'KeyG', true);
        let last = d.take();
        expect(last.grip[hand]).toBe(true);
        d.key(code, true);
        for (let i = 0; i < 4; ++i) {
          for (let k = 0; k < 6; ++k) d.key(code, true, true);
          const now = d.take();
          expect(distance(now.hands[hand].p, last.hands[hand].p)).toBeCloseTo(numbers.handWheelStepM, 11);
          expect((now.hands[hand].p[0] - last.hands[hand].p[0]) * sign).toBeGreaterThan(0);
          expect(now.hands[still]).toEqual(last.hands[still]);
          expect({ ...now, hands: last.hands }).toEqual(last);
          last = now;
        }
        d.key(code, false);
        expect(d.take()).toEqual(last);
      }
    }
  });

  it('waits for a still hand on reversal, even with wheel travel in the gap, and never replays a tap', () => {
    const d = device();
    d.key('KeyE', true);
    d.key('KeyJ', true);
    const left = d.take();
    d.key('KeyJ', false);
    d.key('KeyL', true);
    d.wheel(-1);
    const farther = d.take();
    expect(distance(farther.hands.main.p, left.hands.main.p)).toBeCloseTo(numbers.handWheelStepM, 11);
    expect(d.take()).toEqual(farther);
    const right = d.take();
    expect(right.hands.main.p[0]).toBeGreaterThan(farther.hands.main.p[0]);
    d.key('KeyL', false);
    d.key('KeyJ', true);
    d.key('KeyJ', false);
    expect(d.take()).toEqual(right);
    expect(d.take()).toEqual(right);
  });

  it('requires the hand first and cancels conflicting directions, conflicting hands and a hand switch', () => {
    const d = device();
    const initial = d.take();
    d.key('KeyL', true);
    d.key('KeyQ', true);
    expect(d.take()).toEqual(initial);
    d.key('KeyL', false);
    d.key('KeyJ', true);
    const one = d.take();
    expect(one.hands.other).not.toEqual(initial.hands.other);
    d.key('KeyL', true);
    d.key('KeyL', false);
    d.key('KeyJ', true, true);
    expect(d.take()).toEqual(one);
    d.key('KeyJ', false);
    d.key('KeyL', true);
    d.key('KeyE', true);
    d.key('KeyQ', false);
    d.key('KeyL', true, true);
    expect(d.take()).toEqual(one);
    d.key('KeyL', false);
    d.key('KeyQ', true);
    d.key('KeyJ', true);
    d.key('KeyQ', false);
    expect(d.take()).toEqual(one);
    d.key('KeyJ', false);
    d.key('KeyJ', true);
    d.key('KeyE', false);
    d.key('KeyQ', true);
    expect(d.take()).toEqual(one);
    d.key('KeyJ', false);
    d.key('KeyL', true);
    expect(d.take().hands.other).not.toEqual(one.hands.other);
  });

  it('cancels on shortcut release, losing the keyboard, rest, pause and starting over', () => {
    for (const reason of ['shortcut', 'blur', 'reset', 'pause', 'again', 'session']) {
      const d = device();
      const before = d.take();
      d.key('KeyE', true);
      d.key('KeyJ', true);
      const one = d.take();
      if (reason === 'shortcut') d.letGoOfKey('KeyE');
      if (reason === 'blur') d.letGoOfKeys();
      if (reason === 'reset') { d.key('KeyR', true); d.key('KeyR', false); }
      if (reason === 'pause') {
        d.held = true;
        d.key('KeyL', true);
        d.held = false;
      }
      if (reason === 'again') d.restart();
      if (reason === 'session') d.returnFromSession();
      d.key('KeyE', true, true);
      d.key('KeyJ', true, true);
      const unchanged = ['again', 'session', 'reset'].includes(reason) ? before : one;
      expect(d.take()).toEqual(unchanged);
      expect(d.take()).toEqual(unchanged);
      d.key('KeyE', false);
      d.key('KeyJ', false);
      d.key('KeyE', true);
      d.key('KeyL', true);
      expect(d.take().hands.main).not.toEqual(unchanged.hands.main);
    }
  });

  it('respects the mouse stops and shortens a tilted sweep instead of boosting it', () => {
    const d = device(), m = device();
    for (const v of [d, m]) {
      v.key('KeyE', true);
      v.mouseMove(0, -60 / numbers.mouseDegreesPerPixel);
    }
    const a = d.take();
    d.key('KeyJ', true);
    const b = d.take();
    expect(distance(a.hands.main.p, b.hands.main.p)).toBeCloseTo(numbers.handWheelStepM / 2, 11);
    for (let i = 0; i < TICK_HZ; ++i) d.take();
    m.mouseMove(-10000, 0);
    expect(d.take()).toEqual(m.take());
    expect(d.take()).toEqual(m.take());
  });

  it('lists the alternate gesture both on the page and in the written controls', () => {
    const readme = readFileSync(resolve(ROOT, 'README.md'), 'utf8');
    for (const row of DESKTOP_KEYS.filter(row => /^(E|Q),/.test(row.with))) {
      expect(row.does).toMatch(/J.*L/);
      expect(readme.toLowerCase()).toContain(row.does.toLowerCase());
    }
    expect(DESKTOP_KEYS.filter(row => /^(E|Q),/.test(row.with))).toHaveLength(2);
  });
});

describe('a stroke from the visible rest', () => {
  const dist = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
  const rules = readRawConfig(ROOT) as {
    units: { boardwalk: { build: { cut: { swingMps: number } } } };
    hands: { build: { macheteGripM: number[]; macheteBladeM: number[]; swingMinSpeedMps: number } };
  };
  const tools = rules.hands.build;
  const reach = tools.macheteGripM[2] / 2 + tools.macheteBladeM[2];
  const tip = (hand: ReturnType<DesktopDevice['take']>['hands']['main']) => {
    const f = turnedBy([0, 0, -reach], hand.q);
    return hand.p.map((v, i) => v + f[i]);
  };

  it('starts at the visible place without a wheel nudge, stops at any sample, then reverses from that place', () => {
    for (const [choose, hand, other, go, back, sign] of [
      ['KeyE', 'main', 'other', 'KeyJ', 'KeyL', -1],
      ['KeyQ', 'other', 'main', 'KeyL', 'KeyJ', 1],
    ] as const) {
      for (let n = 1; n <= 12; ++n) {
        const d = device();
        let prev = d.take();
        d.key(choose, true);
        d.key(go, true);
        for (let k = 0; k < n; ++k) {
          const now = d.take();
          const step = dist(now.hands[hand].p, prev.hands[hand].p);
          expect(step).toBeLessThanOrEqual(numbers.handWheelStepM + 1e-10);
          if (k === 0) expect(step).toBeCloseTo(numbers.handWheelStepM, 11);
          expect(now.hands[other]).toEqual(prev.hands[other]);
          expect((now.hands[hand].p[0] - prev.hands[hand].p[0]) * sign).toBeGreaterThan(0);
          prev = now;
        }
        d.key(go, false);
        d.key(back, true);
        expect(d.take()).toEqual(prev);
        const reversed = d.take();
        expect((reversed.hands[hand].p[0] - prev.hands[hand].p[0]) * sign).toBeLessThan(0);
        d.key(back, false);
        for (let i = 0; i < 4; ++i) expect(d.take()).toEqual(reversed);
      }
    }
  });

  it('returns a closed hand and its tip below their swing speeds even after a complete stroke', () => {
    for (const [select, grip, hand, code] of [
      ['KeyE', 'KeyF', 'main', 'KeyJ'], ['KeyQ', 'KeyG', 'other', 'KeyL'],
    ] as const) {
      for (const ticks of [1, 3, TICK_HZ]) {
        const d = device();
        d.key(grip, true);
        const initial = d.take();
        d.key(select, true);
        d.key(code, true);
        for (let k = 0; k < ticks; ++k) d.take();
        d.key(code, false);
        let last = d.take().hands[hand];
        expect(last).not.toEqual(initial.hands[hand]);
        d.key('KeyR', true);
        d.key('KeyR', false);
        for (let k = 0; k < 2 * TICK_HZ; ++k) {
          const sample = d.take(), now = sample.hands[hand];
          expect(sample.grip).toEqual(initial.grip);
          expect(dist(last.p, now.p) * TICK_HZ).toBeLessThan(rules.units.boardwalk.build.cut.swingMps);
          expect(dist(tip(last), tip(now)) * TICK_HZ).toBeLessThan(tools.swingMinSpeedMps);
          expect(Math.hypot(...now.q)).toBeCloseTo(1, 11);
          last = now;
        }
        expect(d.take()).toEqual(initial);
      }
    }
  });

  it('never stores a stroke requested during a return or while the return is paused', () => {
    const d = device();
    d.key('KeyF', true);
    const rest = d.take();
    d.key('KeyE', true);
    d.key('KeyL', true);
    for (let i = 0; i < TICK_HZ; ++i) d.take();
    d.key('KeyL', false);
    d.key('KeyE', false);
    d.key('KeyR', true);
    d.key('KeyR', false);
    const part = d.take();
    expect(part).not.toEqual(rest);
    d.held = true;
    d.key('KeyE', true);
    d.key('KeyJ', true);
    expect(d.take()).toEqual(part);
    d.held = false;
    d.key('KeyE', true);
    d.key('KeyJ', true);
    for (let i = 0; i < 2 * TICK_HZ; ++i) {
      d.key('KeyJ', true, true);
      d.take();
    }
    expect(d.take()).toEqual(rest);
    d.key('KeyJ', false);
    d.key('KeyJ', true);
    expect(d.take()).not.toEqual(rest);
  });

  it('drops a live chord when the page is hidden, a control gains focus, or the page is unwired', () => {
    for (const why of ['hidden', 'focus', 'off']) {
      const d = device();
      const win = new EventTarget();
      const doc = Object.assign(new EventTarget(), { defaultView: win, hidden: false, isContentEditable: false });
      const canvas = Object.assign(new EventTarget(), { ownerDocument: doc });
      const off = attachDesktop(d, canvas as unknown as HTMLCanvasElement, { free: true, hold: freeMouse, onList() {} });
      const send = (type: string, code: string, repeat = false) =>
        win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat }));
      send('keydown', 'KeyE');
      send('keydown', 'KeyJ');
      const first = d.take();
      const moved = d.take();
      expect(moved.hands.main).not.toEqual(first.hands.main);
      if (why === 'hidden') {
        doc.hidden = true;
        doc.dispatchEvent(new Event('visibilitychange'));
        doc.hidden = false;
      } else if (why === 'focus') {
        doc.isContentEditable = true;
        doc.dispatchEvent(new Event('focusin'));
        doc.isContentEditable = false;
      } else off();
      send('keydown', 'KeyJ', true);
      expect(d.take()).toEqual(moved);
      send('keyup', 'KeyJ');
      expect(d.take()).toEqual(moved);
      if (why !== 'off') off();
    }
  });
});

describe('changing inputs during a keyboard stroke', () => {
  const distance = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
  const facts = readRawConfig(ROOT) as {
    units: { boardwalk: { build: { cut: { swingMps: number } } } };
    hands: { build: { macheteGripM: number[]; macheteBladeM: number[]; swingMinSpeedMps: number } };
  };
  const gear = facts.hands.build;
  const tip = (h: ReturnType<DesktopDevice['take']>['hands']['main']) => {
    const length = gear.macheteGripM[2] / 2 + gear.macheteBladeM[2];
    const blade = turnedBy([0, 0, -length], h.q);
    return h.p.map((x, i) => x + blade[i]);
  };
  const choices = [
    ['main', 'KeyE', 'KeyF', 'KeyJ', 'other', 'KeyQ', 'KeyL', 1],
    ['other', 'KeyQ', 'KeyG', 'KeyL', 'main', 'KeyE', 'KeyJ', -1],
  ] as const;

  it('retargets an unfinished return without a jump, even when the very first movement is a one-pixel correction', () => {
    for (const [hand, aim, grip, go, other, , , sign] of choices) {
      for (const input of ['mouse', 'wheel', 'KeyM', 'KeyN', 'both']) {
        for (const delay of [0, 1, 8, 37]) {
          const d = device(), compare = device();
          for (const k of [d, compare]) {
            k.key(grip, true);
            k.key(aim, true);
          }
          const start = compare.take();
          d.key(go, true);
          for (let i = 0; i < TICK_HZ; ++i) d.take();
          d.key(go, false);
          let before = d.take().hands[hand];
          d.key('KeyR', true);
          d.key('KeyR', false);
          const read = () => {
            const frame = d.take(), next = frame.hands[hand];
            expect(frame.hands[other]).toEqual(start.hands[other]);
            expect(frame.grip).toEqual(start.grip);
            expect(distance(next.p, before.p) * TICK_HZ).toBeLessThan(facts.units.boardwalk.build.cut.swingMps);
            expect(distance(tip(next), tip(before)) * TICK_HZ).toBeLessThan(gear.swingMinSpeedMps);
            expect(Math.hypot(...next.q)).toBeCloseTo(1, 11);
            before = next;
          };
          for (let i = 0; i < delay; ++i) read();
          for (const k of [d, compare]) {
            if (input === 'mouse' || input === 'both') k.mouseMove(sign, 0);
            if (input === 'wheel' || input === 'both') k.wheel(-1);
            if (input.startsWith('Key')) { k.key(input, true); k.key(input, false); }
          }
          const expected = compare.take();
          expect(expected.hands[hand]).not.toEqual(start.hands[hand]);
          for (let i = 0; i < 2 * TICK_HZ; ++i) read();
          expect(d.take()).toEqual(expected);
          expect(d.take()).toEqual(expected);
        }
      }
    }
  });

  it('hands over to the mouse or wheel once, without starting a second stroke on key repeat', () => {
    for (const [hand, aim, , go, , , , sign] of choices) {
      for (const input of ['mouse', 'wheel']) {
        const d = device();
        d.key(aim, true);
        d.wheel(1);
        d.take();
        d.key(go, true);
        for (let i = 0; i < 4; ++i) d.take();
        const first = d.take();
        if (input === 'wheel') d.wheel(-1);
        else d.mouseMove(sign * 80, 0);
        const last = d.take();
        expect(last.hands[hand]).not.toEqual(first.hands[hand]);
        for (let i = 0; i < 5; ++i) {
          d.key(go, true, true);
          expect(d.take()).toEqual(last);
        }
        d.key(go, false);
        d.key(go, true);
        expect(d.take().hands[hand]).not.toEqual(last.hands[hand]);
      }
    }
  });

  it('lets the second hand begin immediately while the first one is still returning', () => {
    for (const [hand, aim, grip, go, other, select, back] of choices) {
      const d = device();
      d.key(grip, true);
      const initial = d.take();
      d.key(aim, true);
      d.key(go, true);
      for (let i = 0; i < 10; ++i) d.take();
      d.key(go, false);
      d.key(aim, false);
      d.key('KeyR', true);
      d.key('KeyR', false);
      const before = d.take();
      d.key(select, true);
      d.key(back, true);
      const after = d.take();
      expect(after.hands[hand]).not.toEqual(initial.hands[hand]);
      expect(distance(before.hands[hand].p, after.hands[hand].p)).toBeLessThanOrEqual(numbers.handWheelStepM / 4 + 1e-10);
      expect(distance(before.hands[other].p, after.hands[other].p)).toBeCloseTo(numbers.handWheelStepM, 11);
      d.key(back, false);
      for (let i = 0; i < 2 * TICK_HZ; ++i) expect(d.take().hands[other]).toEqual(after.hands[other]);
      expect(d.take().hands[hand]).toEqual(initial.hands[hand]);
    }
  });

  it('still cancels the stroke on losing focus after a different shortcut was released', () => {
    for (const [, aim, , go, , , shortcut] of choices) {
      for (const why of ['hidden', 'focus']) {
        const d = device(), win = new EventTarget();
        const doc = Object.assign(new EventTarget(), { defaultView: win, hidden: false, isContentEditable: false });
        const canvas = Object.assign(new EventTarget(), { ownerDocument: doc });
        const off = attachDesktop(d, canvas as unknown as HTMLCanvasElement, { free: true, hold: freeMouse, onList() {} });
        const send = (type: string, code: string, ctrlKey = false) =>
          win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, ctrlKey }));
        send('keydown', aim);
        send('keydown', go);
        const first = d.take();
        send('keydown', shortcut, true);
        send('keyup', shortcut, true);
        const second = d.take();
        expect(second).not.toEqual(first);
        if (why === 'hidden') {
          doc.hidden = true;
          doc.dispatchEvent(new Event('visibilitychange'));
        } else {
          doc.isContentEditable = true;
          doc.dispatchEvent(new Event('focusin'));
        }
        expect(d.take()).toEqual(second);
        expect(d.take()).toEqual(second);
        off();
      }
    }
  });
});

describe('losing the keyboard, including when there is no keyup', () => {
  class WatchedDocument extends EventTarget {
    readonly calls: string[] = [];

    private record(change: string, name: string, options?: boolean | EventListenerOptions) {
      if (!['focusin', 'visibilitychange', 'keydown', 'keyup'].includes(name)) return;
      const capture = typeof options === 'boolean' ? options : options?.capture;
      this.calls.push(change + name + (capture ? ':capture' : ':bubble'));
    }

    override addEventListener(...args: Parameters<EventTarget['addEventListener']>) {
      this.record('+', args[0], args[2]);
      super.addEventListener(...args);
    }

    override removeEventListener(...args: Parameters<EventTarget['removeEventListener']>) {
      this.record('-', args[0], args[2]);
      super.removeEventListener(...args);
    }
  }

  function page() {
    const d = device(), win = new EventTarget(), root = new EventTarget();
    const doc = Object.assign(new WatchedDocument(), {
      defaultView: win, documentElement: root, hidden: false, isContentEditable: false,
      parentElement: { isContentEditable: false }, matches: (_s: string): boolean => false,
      closest: (_s: string): object | null => null,
    });
    const canvas = Object.assign(new EventTarget(), { ownerDocument: doc });
    let lists = 0;
    const off = attachDesktop(d, canvas as unknown as HTMLCanvasElement, { free: true, hold: freeMouse, onList() { ++lists; } });
    const fire = (target: EventTarget, name: string, fields = {}) =>
      !target.dispatchEvent(Object.assign(new Event(name, { cancelable: true }), fields));
    const key = (code: string, down = true, flags = {}) =>
      fire(win, down ? 'keydown' : 'keyup', { code, ...flags });
    const move = () => fire(doc, 'mousemove', { movementX: 10, movementY: 0 });
    return { d, win, root, doc, canvas, fire, key, move, off, lists: () => lists };
  }
  const sides = [['main', 'KeyE', 'KeyJ', 'KeyF'], ['other', 'KeyQ', 'KeyL', 'KeyG']] as const;

  it('stops W on its own and walking, turning and aiming together, before, during and after a stroke', () => {
    for (const reason of ['edit', 'parent', 'button', 'child', 'hidden', 'blur', 'off']) {
      for (const [hand, aim, sweep, grip] of sides) for (const when of ['walking', 'before', 'during', 'after']) {
        const { d, win, doc, fire, key, move, off } = page();
        const codes = when === 'walking' ? ['KeyW'] : ['KeyW', 'ArrowRight', 'ShiftRight', grip, aim];
        for (const code of codes) expect(key(code)).toBe(true);
        if (when === 'during' || when === 'after') {
          key(sweep);
          d.take();
          if (when === 'after') key(sweep, false);
          else codes.push(sweep);
        }
        const before = d.take();
        expect(before.move.forward).toBe(1);
        if (reason === 'off') off();
        else if (reason === 'hidden') {
          doc.hidden = true;
          fire(doc, 'visibilitychange');
          doc.hidden = false;
        } else if (reason === 'blur') fire(win, 'blur');
        else {
          if (reason === 'edit') doc.isContentEditable = true;
          if (reason === 'parent') doc.parentElement.isContentEditable = true;
          if (reason === 'button') doc.matches = s => s.includes('button');
          if (reason === 'child') doc.closest = s => s.includes('a[href]') ? {} : null;
          fire(doc, 'focusin');
          doc.isContentEditable = doc.parentElement.isContentEditable = false;
          doc.matches = () => false;
          doc.closest = () => null;
        }
        for (const code of codes) expect(key(code, true, { repeat: true })).toBe(false);
        const still = { ...before, turnDeg: 0, move: { forward: 0, right: 0, run: false } };
        expect(d.take()).toEqual(still);
        expect(d.take()).toEqual(still);
        expect(d.hasKeysDown).toBe(false);
        if (reason === 'off') continue;
        move();
        expect(d.take().turnDeg).toBeCloseTo(-10 * numbers.mouseDegreesPerPixel, 12);
        key(sweep);
        expect(d.take().hands).toEqual(still.hands);
        key(sweep, false);
        key(aim);
        key(sweep);
        expect(d.take().hands[hand]).not.toEqual(still.hands[hand]);
        key(grip);
        expect(d.take().grip[hand]).toBe(!before.grip[hand]);
        off();
        expect(d.hasKeysDown).toBe(false);
      }
    }
  });

  it('hears the first press and last release only, including resets and latches set behind a pause', () => {
    for (const reason of ['restart', 'session', 'pause', 'hidden', 'off']) {
      const { d, doc, fire, key, off } = page();
      const changes: boolean[] = [];
      const stop = d.onKeysDown(held => changes.push(held));
      key('KeyJ');
      key('KeyJ', true, { repeat: true });
      if (reason === 'pause') d.held = true;
      else {
        key('KeyW');
        key('KeyJ', false);
        if (reason === 'restart') d.restart();
        if (reason === 'session') d.returnFromSession({ main: true, other: true });
        if (reason === 'off') off();
        if (reason === 'hidden') {
          doc.hidden = true;
          fire(doc, 'visibilitychange');
          doc.hidden = false;
        }
      }
      expect(changes).toEqual([true, false]);
      expect(d.hasKeysDown).toBe(false);
      if (reason === 'off') { stop(); continue; }
      const prior = d.take();
      d.held = true;
      for (const code of ['KeyF', 'KeyG', 'KeyN', 'KeyM']) expect(key(code)).toBe(false);
      doc.parentElement.isContentEditable = true;
      fire(doc, 'focusin');
      doc.parentElement.isContentEditable = false;
      d.held = false;
      expect(changes).toEqual([true, false, true, false]);
      stop();
      expect(d.take()).toEqual(prior);
      expect(key('KeyF')).toBe(true);
      expect(key('KeyG')).toBe(true);
      expect(d.take().grip).toEqual({ main: !prior.grip.main, other: !prior.grip.other });
      off();
      expect(changes).toHaveLength(4);
    }
  });

  it('keeps the turn already made and a hand already aimed, then accepts new input once', () => {
    const { d, win, key, move, fire, off } = page();
    move();
    key('KeyE');
    move();
    key('KeyM');
    key('KeyG');
    fire(win, 'blur');
    const at = d.take();
    expect(at.hands.main).not.toEqual(device().take().hands.main);
    expect(at.turnDeg).toBeCloseTo(-10 * numbers.mouseDegreesPerPixel, 12);
    expect(at.grip.other).toBe(true);
    for (const code of ['KeyE', 'KeyM', 'KeyG']) expect(key(code, true, { repeat: true })).toBe(false);
    expect(d.take()).toEqual({ ...at, turnDeg: 0 });
    expect(key('KeyM')).toBe(true);
    const reached = d.take();
    expect(reached.hands.main).not.toEqual(at.hands.main);
    expect(reached.hands.other).toEqual(at.hands.other);
    expect(key('KeyM', true, { repeat: true })).toBe(false);
    expect(d.take()).toEqual(reached);
    off();
  });

  it('ignores keys, wheel, buttons and motion while hidden, including after the watch has ended', () => {
    const { d, doc, canvas, key, move, fire, lists, off } = page();
    doc.hidden = true;
    for (const code of ['KeyF', 'KeyG', 'KeyM', 'KeyN', 'KeyW', 'KeyE', 'KeyJ', 'KeyH', 'ArrowLeft']) {
      expect(key(code)).toBe(false);
    }
    expect(fire(canvas, 'wheel', { deltaY: -100 })).toBe(false);
    expect(fire(canvas, 'mousedown', { button: 0 })).toBe(false);
    move();
    doc.hidden = false;
    expect([d.touched, d.hasKeysDown, lists()]).toEqual([false, false, 0]);
    expect(d.take()).toEqual(device().take());
    expect(key('KeyW')).toBe(true);
    expect(d.take().move.forward).toBe(1);
    off();
  });

  it('releases only the shortcut key on a modified press or repeat, even if its keyup never arrives', () => {
    for (const flag of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }]) for (const repeat of [false, true]) {
      for (const [hand, aim, sweep, grip] of sides) {
        const { d, key, off } = page();
        for (const code of ['KeyW', 'ShiftLeft', aim, grip, sweep]) key(code);
        const first = d.take();
        const shortcut = (code: string) => expect(key(code, true, { ...flag, repeat })).toBe(false);
        shortcut(sweep === 'KeyJ' ? 'KeyL' : 'KeyJ');
        const second = d.take();
        expect(second.hands[hand]).not.toEqual(first.hands[hand]);
        shortcut(sweep);
        expect(key(sweep, true, { repeat: true })).toBe(false);
        expect(d.take()).toEqual(second);
        shortcut('KeyW');
        expect(d.take().move).toEqual({ forward: 0, right: 0, run: true });
        key(sweep);
        expect(d.take().hands[hand]).not.toEqual(second.hands[hand]);
        shortcut(grip);
        expect(d.take().grip[hand]).toBe(true);
        key(grip);
        expect(d.take().grip[hand]).toBe(false);
        off();
      }
    }
  });

  it('does not mistake pause, canvas focus, visible or ordinary pointer return for losing the keyboard', () => {
    const { d, doc, root, key, move, fire, lists, off } = page();
    key('KeyW');
    key('ShiftRight');
    key('KeyQ');
    key('KeyL');
    const first = d.take();
    fire(doc, 'focusin');
    fire(doc, 'visibilitychange');
    expect(d.take().hands.other).not.toEqual(first.hands.other);
    d.held = true;
    key('KeyF');
    d.held = false;
    const resumed = d.take();
    expect(resumed.move).toEqual({ forward: 1, right: 0, run: true });
    expect(resumed.grip.main).toBe(false);
    expect(key('KeyL', true, { repeat: true })).toBe(false);
    expect(d.take()).toEqual(resumed);
    fire(root, 'mouseleave');
    move();
    expect(d.take()).toEqual(resumed);
    move();
    const aimed = d.take();
    expect(aimed.hands.other).not.toEqual(resumed.hands.other);
    expect(aimed.turnDeg).toBe(0);
    expect(key('KeyH', true, { altKey: true })).toBe(true);
    expect(key('KeyH', false, { altKey: true })).toBe(true);
    expect(lists()).toBe(1);
    doc.hidden = true;
    fire(doc, 'visibilitychange');
    doc.hidden = false;
    key('KeyF');
    expect(d.take().grip.main).toBe(true);
    off();
  });

  it('stops on a press or repeat that discovers a new owner, even without a focus or visibility event', () => {
    for (const reason of ['edit', 'parent', 'control', 'hidden', 'unfocused']) {
      for (const [hand, aim, sweep, grip] of sides) for (const repeat of [false, true]) {
        const { d, doc, win, key, move, off } = page();
        let elsewhere = false;
        Object.assign(doc, { hasFocus: () => !(elsewhere && reason === 'unfocused') });
        const target = Object.assign(win, {
          isContentEditable: false, parentElement: { isContentEditable: false },
          closest: (s: string) => elsewhere && reason === 'control' && s.includes('textarea') ? {} : null,
        });
        const codes = ['KeyW', 'ShiftRight', 'ArrowLeft', grip, aim, sweep];
        for (const code of codes) expect(key(code)).toBe(true);
        const first = d.take(), before = d.take();
        expect(before.hands[hand]).not.toEqual(first.hands[hand]);
        expect(before.move).toEqual({ forward: 1, right: 0, run: true });
        expect(before.grip[hand]).toBe(true);
        elsewhere = true;
        target.isContentEditable = reason === 'edit';
        target.parentElement.isContentEditable = reason === 'parent';
        doc.hidden = reason === 'hidden';
        expect(key(repeat ? sweep : 'KeyH', true, { repeat })).toBe(false);
        expect(d.hasKeysDown).toBe(false);
        elsewhere = target.isContentEditable = target.parentElement.isContentEditable = doc.hidden = false;
        for (const code of codes) expect(key(code, true, { repeat: true })).toBe(false);
        const stopped = { ...before, turnDeg: 0, move: { forward: 0, right: 0, run: false } };
        expect(d.take()).toEqual(stopped);
        move();
        expect(d.take()).toEqual({ ...stopped, turnDeg: -10 * numbers.mouseDegreesPerPixel });
        expect(key('KeyW')).toBe(true);
        expect(d.take().move).toEqual({ forward: 1, right: 0, run: false });
        off();
      }
    }
  });

  it('stops only hand control when the browser takes E or Q without a release', () => {
    for (const flag of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }]) for (const repeat of [false, true]) {
      for (const [hand, aim, sweep, grip] of sides) {
        const { d, key, move, off } = page();
        for (const code of ['KeyW', 'ShiftLeft', grip, aim, sweep]) expect(key(code)).toBe(true);
        const first = d.take(), last = d.take();
        expect(last.hands[hand]).not.toEqual(first.hands[hand]);
        expect(last.move).toEqual({ forward: 1, right: 0, run: true });
        expect(key(aim, true, { ...flag, repeat })).toBe(false);
        expect(key(aim, true, { repeat: true })).toBe(false);
        expect(d.take()).toEqual(last);
        move();
        expect(d.take()).toEqual({ ...last, turnDeg: -10 * numbers.mouseDegreesPerPixel });
        expect(key(aim)).toBe(true);
        key(sweep, true, { repeat: true });
        expect(d.take()).toEqual(last);
        key(sweep, false);
        key(sweep);
        expect(d.take().hands[hand]).not.toEqual(last.hands[hand]);
        off();
      }
    }
  });

  it('does not infer lost focus from the loading cover, composition or a single guarded release', () => {
    const { d, doc, win, key, off } = page();
    let covered = false;
    Object.assign(doc, { getElementById: () => ({ classList: { contains: () => covered } }) });
    const target = Object.assign(win, { isContentEditable: false });
    key('KeyW');
    key('ShiftLeft');
    key('KeyC');
    const held = d.take();
    covered = true;
    expect(key('KeyW', true, { repeat: true })).toBe(false);
    covered = false;
    expect(key('KeyW', true, { repeat: true, isComposing: true })).toBe(false);
    expect(d.take()).toEqual(held);
    d.held = true;
    target.isContentEditable = true;
    expect(key('KeyC', false)).toBe(false);
    target.isContentEditable = false;
    d.held = false;
    const resumed = d.take();
    expect(resumed.head.p[1]).toBe(numbers.eyeHeightM);
    expect(resumed.move).toEqual({ forward: 1, right: 0, run: true });
    off();
  });

  it('balances capture on last release and detach, then leaves a reused device to its new page', () => {
    const { d, doc, win, key, fire, off } = page();
    const add = ['+focusin:capture', '+visibilitychange:capture', '+keydown:capture', '+keyup:capture'];
    const remove = ['-focusin:capture', '-visibilitychange:capture', '-keydown:capture', '-keyup:capture'];
    expect(doc.calls).toEqual([]);
    key('KeyW');
    key('KeyW', true, { repeat: true });
    key('KeyE');
    key('KeyW', false);
    expect(doc.calls).toEqual(add);
    key('KeyE', false);
    expect(doc.calls).toEqual([...add, ...remove]);
    key('KeyW');
    key('KeyQ');
    key('KeyL');
    expect(doc.calls).toEqual([...add, ...remove, ...add]);
    off();
    expect(d.hasKeysDown).toBe(false);
    const all = [...add, ...remove, ...add, ...remove];
    expect(doc.calls).toEqual(all);
    expect(d.key('KeyW', true)).toBe(true);
    doc.isContentEditable = doc.hidden = true;
    fire(doc, 'focusin');
    fire(doc, 'visibilitychange');
    fire(win, 'blur');
    expect(key('KeyW', false)).toBe(false);
    expect(d.take().move.forward).toBe(1);
    expect(d.key('KeyW', false)).toBe(true);
    expect(doc.calls).toEqual(all);
  });

  it('notices a field taking the keyboard even if the event never reaches the window', () => {
    for (const [hand, aim, sweep, grip] of sides) for (const repeat of [false, true]) {
      const { d, doc, key, fire, off, lists } = page();
      const codes = ['KeyW', 'ArrowRight', grip, aim, sweep];
      for (const code of codes) expect(key(code)).toBe(true);
      d.take();
      const before = d.take();
      expect(before.grip[hand]).toBe(true);
      doc.isContentEditable = true;
      // The two targets are separate; only the document sees this event.
      expect(fire(doc, 'keydown', { code: repeat ? 'KeyW' : 'KeyH', repeat })).toBe(false);
      doc.isContentEditable = false;
      expect([lists(), d.hasKeysDown]).toEqual([0, false]);
      for (const code of codes) expect(key(code, true, { repeat: true })).toBe(false);
      expect(d.take()).toEqual({ ...before, move: { forward: 0, right: 0, run: false }, turnDeg: 0 });
      expect(key('KeyW')).toBe(true);
      expect(d.take().move.forward).toBe(1);
      off();
    }
  });

  it('hears a trapped release or shortcut without taking it or releasing any other key', () => {
    for (const how of ['field', 'plain', 'ctrlKey', 'metaKey', 'altKey']) {
      const { d, doc, key, fire, off } = page();
      key('KeyW');
      key('KeyC');
      expect(d.take().move.forward).toBe(1);
      doc.isContentEditable = how === 'field';
      const up = how === 'field' || how === 'plain';
      expect(fire(doc, up ? 'keyup' : 'keydown', { code: 'KeyW', ...(up ? {} : { [how]: true }) })).toBe(false);
      doc.isContentEditable = false;
      expect(key('KeyW', true, { repeat: true })).toBe(false);
      const crouched = d.take();
      expect(crouched.move.forward).toBe(0);
      expect(crouched.head.p[1]).toBeLessThan(numbers.eyeHeightM);
      key('KeyC', false);
      expect(d.hasKeysDown).toBe(false);
      off();
    }
  });

  it('leaves fresh keys for the window and does not release a re-press on the same event twice', () => {
    const { d, doc, win, key, fire, off, lists } = page();
    key('KeyW');
    for (const code of ['KeyF', 'KeyH', 'KeyA']) expect(fire(doc, 'keydown', { code })).toBe(false);
    expect(lists()).toBe(0);
    const before = d.take();
    expect(before.grip.main).toBe(false);
    expect(before.move).toEqual({ forward: 1, right: 0, run: false });
    // Dispatch the very same release first at the document, then at the window.
    const up = (code: string) => Object.assign(new Event('keyup', { cancelable: true }), { code });
    const walk = up('KeyW');
    expect(doc.dispatchEvent(walk)).toBe(true);
    expect(d.hasKeysDown).toBe(false);
    expect(key('KeyW')).toBe(true);
    expect(win.dispatchEvent(walk)).toBe(false);
    expect(d.take()).toEqual(before);
    key('KeyF');
    const grip = up('KeyF');
    expect(doc.dispatchEvent(grip)).toBe(true);
    expect(win.dispatchEvent(grip)).toBe(true);
    expect(d.take().grip.main).toBe(true);
    key('KeyF');
    expect(d.take().grip.main).toBe(false);
    off();
  });

  it('stops on the first mouse report from an unfocused or hidden page, even without blur', () => {
    for (const hidden of [false, true]) for (const kind of ['move', 'return', 'wheel', 'modified', 'press']) {
      const { d, doc, win, canvas, root, fire, key, move, off } = page();
      let focus = true, requests = 0;
      Object.assign(doc, { hasFocus: () => focus });
      Object.assign(win, { focus: () => { ++requests; } });
      for (const code of ['KeyW', 'KeyF', 'KeyE', 'KeyJ']) key(code);
      d.take();
      const held = d.take();
      if (kind === 'return') fire(root, 'mouseleave');
      expect(d.hasKeysDown).toBe(true);
      doc.hidden = hidden;
      focus = hidden;
      if (kind === 'press') expect(fire(canvas, 'mousedown', { button: 0 })).toBe(false);
      else if (kind === 'wheel' || kind === 'modified') {
        expect(fire(canvas, 'wheel', { deltaY: -1, ctrlKey: kind === 'modified' })).toBe(false);
      } else move();
      expect(requests).toBe(kind === 'press' && !hidden ? 1 : 0);
      expect(d.hasKeysDown).toBe(false);
      doc.hidden = false;
      focus = true;
      expect(key('KeyW', true, { repeat: true })).toBe(false);
      expect(d.take()).toEqual({ ...held, move: { forward: 0, right: 0, run: false } });
      expect(key('KeyW')).toBe(true);
      expect(d.take().move.forward).toBe(1);
      off();
    }
  });

  it('does not let an old shortcut release cancel a new press between document and window', () => {
    for (const code of ['KeyW', 'KeyF', 'KeyG'] as const) {
      const { d, doc, win, key, off, lists } = page();
      expect(key('KeyC')).toBe(true); // Keep the watch open without relying on this key's release.
      expect(key(code)).toBe(true);
      expect(key(code, true, { ctrlKey: true, repeat: true })).toBe(false);
      expect(key(code, true, { repeat: true })).toBe(false);
      const afterShortcut = d.take();
      expect(afterShortcut.move.forward).toBe(0);
      expect(afterShortcut.grip).toEqual({ main: code === 'KeyF', other: code === 'KeyG' });
      const old = Object.assign(new Event('keyup', { cancelable: true }), { code });
      expect(doc.dispatchEvent(old)).toBe(true);
      expect(key(code)).toBe(true);
      expect(win.dispatchEvent(old)).toBe(true);
      const fresh = d.take();
      expect(fresh.move.forward).toBe(code === 'KeyW' ? 1 : 0);
      expect(fresh.grip).toEqual({ main: false, other: false });
      // A second down without release must still meet the same latch.
      expect(key(code)).toBe(true);
      expect(d.take()).toEqual(fresh);
      const listUp = Object.assign(new Event('keyup', { cancelable: true }), { code: 'KeyH' });
      expect(doc.dispatchEvent(listUp)).toBe(true);
      expect(win.dispatchEvent(listUp)).toBe(false);
      expect(lists()).toBe(0);
      key('KeyC', false);
      expect(d.hasKeysDown).toBe(true);
      key(code, false);
      expect(d.hasKeysDown).toBe(false);
      off();
    }
  });

  it('drops only the mouse packet crossing the edge, even on an unfocused return', () => {
    for (const hidden of [false, true]) {
      const { d, doc, canvas, root, key, fire, move, off } = page();
      let focus = true;
      Object.assign(doc, { hasFocus: () => focus });
      expect(key('KeyW')).toBe(true);
      fire(root, 'mouseleave');
      expect(d.take().move.forward).toBe(1);
      doc.hidden = hidden;
      focus = hidden;
      move();
      expect(d.hasKeysDown).toBe(false);
      const quiet = d.take();
      expect([quiet.move.forward, quiet.turnDeg]).toEqual([0, 0]);
      doc.hidden = false;
      focus = true;
      move();
      expect(d.take().turnDeg).toBeCloseTo(-10 * numbers.mouseDegreesPerPixel, 12);
      expect(fire(canvas, 'contextmenu')).toBe(true);
      expect(key('KeyW')).toBe(true);
      doc.hidden = hidden;
      focus = hidden;
      expect(fire(canvas, 'contextmenu')).toBe(false);
      expect(d.hasKeysDown).toBe(false);
      expect(d.take()).toEqual(quiet);
      off();
    }
  });
});
