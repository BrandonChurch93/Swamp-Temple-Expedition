import { expect, it } from 'vitest';
import { DesktopDevice } from './desktop.ts';

// UNRUN. Public device inputs only. A direction is not a world outcome.
const cfg = {
  eyeHeightM: 1.65, loweredHeadM: .60, mouseDegreesPerPixel: .12, pitchLimitDegrees: 85,
  handSideM: .22, handDownM: .30, handNearM: .30, handFarM: .90, handWheelStepM: .05,
  handRestDownM: .15, handRestNearM: .45, keyTurnDegreesPerTick: 1.5,
};
const names = ['main', 'other'] as const;
type Frame = ReturnType<DesktopDevice['take']>;
type Vec = readonly number[];
const rad = Math.PI / 180;
const step = cfg.handWheelStepM / 4;
const eps = 1e-9;
const distance = (a: Vec, b: Vec) => Math.hypot(...a.map((x, i) => x - b[i]!));
const chord = (a: Vec, b: Vec) => Math.min(distance(a, b), distance(a, b.map(x => -x)));
// A chord-limited intermediate quaternion can lengthen slightly on normalization:
// the tangent from the origin to the step ball bounds the resulting angle.
const qStep = 2 * Math.sin(Math.asin(step / cfg.handFarM) / 2);
const tilt = (a: number) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
const centreY = cfg.eyeHeightM - cfg.handRestDownM;

function bounded(a: Frame, b: Frame, label: string) {
  for (const h of names) {
    const u = a.hands[h], v = b.hands[h];
    expect(distance(u.p, v.p), label + ' ' + h + ' travel').toBeLessThanOrEqual(step + eps);
    expect(chord(u.q, v.q), label + ' ' + h + ' wrist').toBeLessThanOrEqual(qStep + eps);
  }
}
function unchanged(a: Frame, b: Frame) {
  for (const h of names) {
    expect(distance(a.hands[h].p, b.hands[h].p)).toBeLessThan(eps);
    expect(chord(a.hands[h].q, b.hands[h].q)).toBeLessThan(eps);
  }
}

function fixture() {
  let direction: 0 | 1 = 0;
  const queries: number[] = [];
  const d = new DesktopDevice(cfg, () => { queries.push(direction); return direction; });
  const key = (code: string, down: boolean) => expect(d.key(code, down), code).toBe(true);
  const tap = (code: string) => { key(code, true); key(code, false); };
  function read(main: boolean, other = main, a = 0) {
    const t = d.take();
    expect(t.grip).toEqual({ main, other });
    expect(t.move).toEqual({ forward: 0, right: 0, run: false });
    expect(t.turnDeg).toBe(0);
    expect(distance(t.head.p, [0, cfg.eyeHeightM, 0])).toBeLessThan(eps);
    expect(chord(t.head.q, tilt(a))).toBeLessThan(eps);
    for (const part of [t.head, t.hands.main, t.hands.other]) {
      expect(part.p).toHaveLength(3);
      expect(part.q).toHaveLength(4);
      expect([...part.p, ...part.q].every(Number.isFinite)).toBe(true);
      expect(Math.abs(Math.hypot(...part.q) - 1)).toBeLessThan(eps);
    }
    return t;
  }
  const open = read(false); // visible rest corresponding to 8552
  const side = Math.sign(open.hands.main.p[0]);
  expect(Math.abs(side)).toBe(1);
  const radius = (h: typeof names[number]) => (h === 'main' ? side : -side) * cfg.handSideM;
  function rest(t: Frame, a = 0) {
    for (const h of names) {
      const p = [radius(h), centreY + cfg.handRestNearM * Math.sin(a),
                 -cfg.handRestNearM * Math.cos(a)];
      expect(distance(t.hands[h].p, p)).toBeLessThan(eps);
      expect(chord(t.hands[h].q, tilt(a))).toBeLessThan(eps);
    }
  }
  rest(open);
  function register() {
    tap('KeyG'); rest(read(false, true)); // 8553
    tap('KeyF'); rest(read(true));        // 8554
    const ready = read(true); rest(ready); // 8555
    expect(queries).toEqual([]);
    direction = 1;
    return ready;
  }
  function rotated(i: number) {
    const t = read(true), a = i * cfg.keyTurnDegreesPerTick * rad;
    for (const h of names) {
      const r = radius(h);
      expect(distance(t.hands[h].p, [r * Math.cos(a), centreY + r * Math.sin(a),
        -cfg.handRestNearM]), 'turn ' + i + ' ' + h).toBeLessThan(eps);
    }
    return t;
  }
  function refuse() { direction = 0; }
  return { d, key, tap, read, rest, register, rotated, refuse, queries };
}

// Keep entry continuity independent of the return regression: a first-T
// wrist jump must not prevent the second case from reaching the R edge.
function throughRelease(checkRoll: boolean) {
  const f = fixture();
  let prev = f.register();
  f.key('KeyT', true);
  expect(f.queries).toEqual([1]); // admission is not a movement sample
  for (let i = 1; i <= 61; i++) { // 8556..8616, including the step past 90 degrees
    const t = f.rotated(i);
    if (checkRoll) bounded(prev, t, 'T ' + i);
    prev = t;
  }
  expect(f.queries).toEqual(Array(62).fill(1));
  f.refuse();
  const expected = [...Array(62).fill(1), 0];
  unchanged(prev, f.read(true)); // 8617: refusal drops the latched T
  expect(f.queries).toEqual(expected);
  for (let i = 8618; i <= 8681; i++) unchanged(prev, f.read(true));
  expect(f.d.key('KeyT', false)).toBe(false); // 8682: already forgotten
  unchanged(prev, f.read(true));
  f.tap('KeyF'); f.tap('KeyG');
  const released = f.read(false); // 8683, a real both-open sample BEFORE R
  unchanged(prev, released);
  expect(f.queries).toEqual(expected);
  return { f, released, expected };
}

it('enters and continues T without a shoulder-aim jump, then stops querying on refusal', () => {
  throughRelease(true);
});

it('returns both sampled-open palms gradually after a turn, even if roll alone was fixed', () => {
  const { f, released, expected } = throughRelease(false);
  f.tap('KeyR'); // 8684
  let prev = released;
  // Use the available quiet window, not a prescribed interpolation or duration.
  for (let i = 0; i <= 300; i++) {
    const t = f.read(false);
    bounded(prev, t, 'R +' + i);
    if (i === 0) for (const h of names) {
      expect(distance(t.hands[h].p, released.hands[h].p)).toBeGreaterThan(eps);
    }
    prev = t;
  }
  f.rest(prev);
  expect(f.queries).toEqual(expected);
  expect(f.d.hasKeysDown).toBe(false);
});

it.each(['neither', 'F', 'G', 'unsampled FG'])(
  'keeps tilted R immediate without sampled both-open evidence: opened %s', mode => {
    const f = fixture();
    f.register(); f.key('KeyT', true);
    const turned = f.rotated(1);
    f.key('KeyT', false);
    const main = mode === 'neither' || mode === 'G';
    const other = mode === 'neither' || mode === 'F';
    if (!main) f.tap('KeyF');
    if (!other) f.tap('KeyG');
    if (mode !== 'unsampled FG') unchanged(turned, f.read(main, other));
    // In the last case both key toggles precede R but no take separates them.
    f.key('KeyK', true); f.tap('KeyR');
    const a = -cfg.keyTurnDegreesPerTick * rad;
    f.rest(f.read(main, other, a), a);
    f.key('KeyK', false);
    f.rest(f.read(main, other, a), a);
    expect(f.queries).toEqual([1, 1]);
  },
);

it('does not turn a normal open manual reset into a post-turn return', () => {
  const f = fixture();
  f.key('KeyE', true); f.tap('KeyN'); f.key('KeyE', false);
  const near = f.read(false);
  expect(near.hands.main.p[1]).toBeCloseTo(cfg.eyeHeightM - cfg.handDownM, 10);
  expect(near.hands.main.p[2]).toBeCloseTo(-cfg.handNearM, 10);
  // Even a sampled closed-to-open history alone is not proof of a turn.
  f.tap('KeyG'); unchanged(near, f.read(false, true));
  f.tap('KeyF'); unchanged(near, f.read(true));
  f.tap('KeyF'); f.tap('KeyG'); unchanged(near, f.read(false));
  f.tap('KeyR'); f.rest(f.read(false));
  expect(f.queries).toEqual([]);
});

it('preserves the sampled turn through physical T release and a fresh press', () => {
  const f = fixture();
  f.register(); f.key('KeyT', true);
  const first = f.rotated(1);
  f.key('KeyT', false);
  unchanged(first, f.read(true));
  expect(f.queries).toEqual([1, 1]);
  f.key('KeyT', true);
  const next = f.rotated(2);
  bounded(first, next, 'repress');
  f.key('KeyT', false);
  unchanged(next, f.read(true));
  expect(f.queries).toEqual([1, 1, 1, 1]);
});
