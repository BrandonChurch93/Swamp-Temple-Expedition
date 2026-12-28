import { expect, it } from 'vitest';
import { DesktopDevice } from './desktop.ts';

// UNRUN. The callback supplies only a direction, never a game outcome.
const cfg = {
  eyeHeightM: 1.65, loweredHeadM: .60, mouseDegreesPerPixel: .12, pitchLimitDegrees: 85,
  handSideM: .22, handDownM: .30, handNearM: .30, handFarM: .90, handWheelStepM: .05,
  handRestDownM: .15, handRestNearM: .45, keyTurnDegreesPerTick: 1.5,
};
type Frame = ReturnType<DesktopDevice['take']>;
type Vec = readonly number[];
const hands = ['main', 'other'] as const;
const gap = (a: Vec, b: Vec) => Math.hypot(...a.map((x, i) => x - b[i]!));
const chord = (a: Vec, b: Vec) => Math.min(gap(a, b), gap(a, b.map(x => -x)));
const eps = 1e-9, step = cfg.handWheelStepM / 4;
// Allow normalization of an intermediate point within the quaternion step ball.
const wrist = 2 * Math.sin(Math.asin(step / cfg.handFarM) / 2);

function same(a: Frame, b: Frame, at: string) {
  for (const h of hands) {
    expect(gap(a.hands[h].p, b.hands[h].p), at + ' ' + h).toBeLessThan(eps);
    expect(chord(a.hands[h].q, b.hands[h].q), at + ' ' + h).toBeLessThan(eps);
  }
}

function device() {
  let direction: 0 | 1 = 0;
  const calls: number[] = [];
  const d = new DesktopDevice(cfg, () => { calls.push(direction); return direction; });
  function tap(keys: string) {
    for (const k of keys) {
      expect(d.key('Key' + k, true)).toBe(true);
      expect(d.key('Key' + k, false)).toBe(true);
    }
  }
  const rest = d.take(); // visible, level, open; corresponds to 8552
  expect(rest.grip).toEqual({ main: false, other: false });
  let prev = rest;
  function read(tick: number, main: boolean, other = main, limit = true) {
    const t = d.take(), label = String(tick);
    expect(t.grip, label).toEqual({ main, other });
    expect(t.head).toEqual(rest.head);
    expect(t.move).toEqual({ forward: 0, right: 0, run: false });
    expect(t.turnDeg).toBe(0);
    for (const h of hands) {
      const a = prev.hands[h], b = t.hands[h], at = label + ' ' + h;
      expect([...b.p, ...b.q].every(Number.isFinite), at).toBe(true);
      expect(Math.hypot(...b.q), at).toBeCloseTo(1, 9);
      if (limit) {
        expect(gap(a.p, b.p), at + ' travel').toBeLessThanOrEqual(step + eps);
        expect(chord(a.q, b.q), at + ' wrist').toBeLessThanOrEqual(wrist + eps);
      }
    }
    prev = t;
    return t;
  }
  function turn() {
    tap('G'); same(read(8553, false, true), rest, 'G');
    tap('F'); same(read(8554, true), rest, 'F');
    same(read(8555, true), rest, 'registration');
    expect(calls).toEqual([]);
    direction = 1;
    expect(d.key('KeyT', true)).toBe(true);
    for (let i = 1; i <= 61; i++) {
      const t = read(8555 + i, true), a = i * cfg.keyTurnDegreesPerTick * Math.PI / 180;
      for (const h of hands) {
        const [r, y, z] = rest.hands[h].p;
        expect(gap(t.hands[h].p, [r * Math.cos(a), y + r * Math.sin(a), z])).toBeLessThan(eps);
        expect(chord(t.hands[h].q, [0, 0, Math.sin(a / 2), Math.cos(a / 2)])).toBeLessThan(eps);
      }
    }
    expect(calls).toEqual(Array(62).fill(1)); // admission plus 61 steps
    direction = 0;
    const turned = prev;
    for (let t = 8617; t <= 8682; t++) {
      if (t === 8682) expect(d.key('KeyT', false)).toBe(false);
      same(read(t, true), turned, String(t));
    }
    expect(calls).toEqual([...Array(62).fill(1), 0]);
    return turned;
  }
  function release() {
    const turned = turn();
    tap('FG'); same(read(8683, false), turned, 'sampled release');
    tap('R'); // next read is 8684
    return turned;
  }
  return { d, calls, rest, read, tap, turn, release };
}

it.each(['F', 'G', 'FG'])('keeps the released return continuous across %s edges', keys => {
  const live = device(), control = device();
  live.release();
  const start = control.release();
  const remaining = (t: Frame) => gap(t.hands.main.p, control.rest.hands.main.p);
  // No look, height or aim input: only grip bits differ, not the palm targets.
  // Interrupt both together later, based on progress, not an assumed duration.
  let close = keys === 'FG' ? Infinity : 8685;
  for (let t = 8684; t <= 8984; t++) {
    const ref = control.read(t, false);
    if (close === Infinity && remaining(ref) <= remaining(start) / 2) close = t;
    if (t === close || t === close + 4) live.tap(keys);
    const held = t >= close && t < close + 4;
    if (t === close) for (const h of hands)
      expect(gap(ref.hands[h].p, control.rest.hands[h].p)).toBeGreaterThan(step);
    const now = live.read(t, held && keys.includes('F'), held && keys.includes('G'));
    same(now, ref, String(t));
    if (t === 8984) same(now, live.rest, 'settled');
  }
  expect(close + 4).toBeLessThan(8984);
  for (const f of [live, control]) {
    expect(f.calls).toHaveLength(63);
    expect(f.d.hasKeysDown).toBe(false);
  }
});

it('still resets immediately when R is requested with the turned grips closed', () => {
  const f = device();
  f.turn(); f.tap('R');
  same(f.read(8683, true, true, false), f.rest, 'closed R');
});

it('keeps a real visible-rest grip edge immediate outside a released turn', () => {
  const f = device();
  f.tap('F'); f.read(1, true, false);
  f.tap('N'); // main is the initial reach hand
  const near = Math.hypot(cfg.handRestDownM - cfg.handDownM, cfg.handRestNearM - cfg.handNearM);
  const n = Math.ceil(near / step);
  for (let i = 1; i <= n; i++) f.read(1 + i, true, false);
  f.tap('R');
  const returning = f.read(2 + n, true, false);
  expect(gap(returning.hands.main.p, f.rest.hands.main.p)).toBeGreaterThan(step);
  f.tap('F');
  same(f.read(3 + n, false, false, false), f.rest, 'ordinary edge');
  expect(f.calls).toEqual([]);
});

it.each(['F', 'G'])('keeps the open palm on course when R follows a sampled %s regrip', key => {
  const live = device(), quiet = device();
  const open = key === 'F' ? 'other' : 'main';
  live.release(); quiet.release();
  for (let t = 8684; t <= 8984; t++) {
    if (t === 8685 || t === 8689) live.tap(key);
    if (t === 8686) live.tap('R');
    const held = t >= 8685 && t < 8689;
    const ref = quiet.read(t, false).hands[open];
    // Isolate the untouched palm: the closing edge has its own regression.
    const now = live.read(t, held && key === 'F', held && key === 'G', false).hands[open];
    if (t === 8686) expect(gap(ref.p, quiet.rest.hands[open].p)).toBeGreaterThan(step);
    expect(gap(now.p, ref.p), t + ' ' + open).toBeLessThan(eps);
    expect(chord(now.q, ref.q), t + ' ' + open).toBeLessThan(eps);
  }
  expect(live.calls).toHaveLength(63);
});
