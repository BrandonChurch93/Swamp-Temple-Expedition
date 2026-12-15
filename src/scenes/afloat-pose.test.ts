// A thing afloat at a tick (./afloat-pose.ts), by itself: no file, no layout and no config is read here. The
// sizes are numbers of the test. Held: the drift stays within its sizes at every tick; it is a reading of the
// tick, the seed and the name and of nothing else; its circle closes; with no size it leaves a pose as it came;
// a pose is turned about the upright line through the middle it is given and carried by the drift's way; and
// the drift comes in smoothly, from none to all.
import { describe, expect, it } from 'vitest';
import type { Pose } from '../core/draw.ts';
import { adriftAt, afloatPose, letIn, middleAt, type AfloatSizes } from './afloat-pose.ts';

// Numbers of the test, no measure of the world.
const SIZES: AfloatSizes = { driftM: 0.05, driftSeconds: 40, turnDeg: 3, turnSeconds: 25, bobM: 0.01, bobSeconds: 7 };
const STILL: AfloatSizes = { ...SIZES, driftM: 0, turnDeg: 0, bobM: 0 };
const SEED = 1936;
const HZ = 60;
const TICKS = 60 * HZ * 3;
// A rest and a middle of the test. The turn is brought to length one: a turn written to six places is not one to the last bit.
const TURN = [-0.048423, 0.455312, 0.657318, 0.598564];
const REST: Pose = { p: [-2.4, -1.18, 16.04], q: [TURN[0] / Math.hypot(...TURN), TURN[1] / Math.hypot(...TURN), TURN[2] / Math.hypot(...TURN), TURN[3] / Math.hypot(...TURN)] };
const MIDDLE = [-2.94, -1.19, 16.49];

/** A point turned by a turn (x, y, z, w). */
function turned(q: readonly number[], v: readonly number[]): number[] {
  const [x, y, z, w] = q; const [a, b, c] = v; const tx = 2 * (y * c - z * b); const ty = 2 * (z * a - x * c); const tz = 2 * (x * b - y * a);
  return [a + w * tx + (y * tz - z * ty), b + w * ty + (z * tx - x * tz), c + w * tz + (x * ty - y * tx)];
}
/** Where a point that a thing holds at its rest stands while the thing stands at a pose. */
const carried = (rest: Pose, now: Pose, point: readonly number[]): number[] =>
  turned(now.q, turned([-rest.q[0], -rest.q[1], -rest.q[2], rest.q[3]], point.map((v, i) => v - rest.p[i]))).map((v, i) => v + now.p[i]);
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** What is wrong with a drift against its sizes: off its circle, turned or risen further than they say. */
function sizeFaults(sizes: AfloatSizes, by: readonly number[], turn: number): string[] {
  const out: string[] = [];
  if (Math.abs(Math.hypot(by[0], by[2]) - sizes.driftM) > 1e-12) out.push(`its middle is ${Math.hypot(by[0], by[2])} m from its rest, not ${sizes.driftM}`);
  if (Math.abs(turn) > (sizes.turnDeg * Math.PI) / 180 + 1e-12) out.push(`turned ${(turn * 180) / Math.PI} degrees, over ${sizes.turnDeg}`);
  if (Math.abs(by[1]) > sizes.bobM + 1e-12) out.push(`risen ${by[1]} m, over ${sizes.bobM}`);
  return out;
}

describe('a thing afloat at a tick', () => {
  it('stays within its sizes at every tick, goes round its whole circle, and turns and rises to both sides', () => {
    let low = Infinity; let high = -Infinity; let left = Infinity; let right = -Infinity; const seen = new Set<number>();
    for (let tick = 0; tick <= TICKS; tick += 1) {
      const { by, turn } = adriftAt(SIZES, SEED, 'a-length', tick, 1 / HZ);
      expect(sizeFaults(SIZES, by, turn), `tick ${tick}`).toEqual([]);
      low = Math.min(low, by[1]); high = Math.max(high, by[1]); left = Math.min(left, turn); right = Math.max(right, turn);
      seen.add(Math.floor(((Math.atan2(by[2], by[0]) + Math.PI) / (2 * Math.PI)) * 8) % 8);
    }
    expect(seen.size).toBe(8);
    expect(high).toBeGreaterThan(SIZES.bobM * 0.99); expect(low).toBeLessThan(-SIZES.bobM * 0.99);
    expect(right).toBeGreaterThan(((SIZES.turnDeg * Math.PI) / 180) * 0.99); expect(left).toBeLessThan(((-SIZES.turnDeg * Math.PI) / 180) * 0.99);
    // Each broken copy is found: a drift twice as wide, turned twice as far, risen twice as high.
    const { by, turn } = adriftAt({ ...SIZES, driftM: SIZES.driftM * 2, turnDeg: SIZES.turnDeg * 2, bobM: SIZES.bobM * 2 }, SEED, 'a-length', 0, 1 / HZ);
    expect(sizeFaults(SIZES, by, 0)).toContain(sizeFaults(SIZES, by, 0).find((f) => f.startsWith('its middle')) ?? 'no fault of the circle');
    expect(sizeFaults(SIZES, [SIZES.driftM, 0, 0], ((SIZES.turnDeg * 2) * Math.PI) / 180)).not.toEqual([]);
    expect(sizeFaults(SIZES, [SIZES.driftM, SIZES.bobM * 2, 0], 0)).not.toEqual([]);
    expect(Math.abs(turn)).toBeLessThanOrEqual(((SIZES.turnDeg * 2) * Math.PI) / 180);
  });

  it('is a reading of the tick, the seed and the name alone: the same again from the same, another start from another seed or another name', () => {
    for (const tick of [0, 1, 59, 600, 9727, 41393]) {
      const a = adriftAt(SIZES, SEED, 'a-length', tick, 1 / HZ);
      expect(adriftAt(SIZES, SEED, 'a-length', tick, 1 / HZ)).toEqual(a);
      // Asked out of order and after other things, it is the same: nothing is kept between two readings.
      adriftAt(SIZES, SEED + 1, 'another', tick + 7, 1 / HZ);
      expect(adriftAt({ ...SIZES }, SEED, 'a-length', tick, 1 / HZ)).toEqual(a);
    }
    const a = adriftAt(SIZES, SEED, 'a-length', 0, 1 / HZ);
    expect(adriftAt(SIZES, SEED + 1, 'a-length', 0, 1 / HZ)).not.toEqual(a);
    expect(adriftAt(SIZES, SEED, 'b-length', 0, 1 / HZ)).not.toEqual(a);
    // Over many seeds a thing goes round both ways, and starts all round its circle.
    const ways = new Set<number>(); const starts = new Set<number>();
    for (let seed = 0; seed < 64; seed += 1) {
      const at = (tick: number): number => { const { by } = adriftAt(SIZES, seed, 'a-length', tick, 1 / HZ); return Math.atan2(by[2], by[0]); };
      ways.add(Math.sign(Math.sin(at(1) - at(0))));
      starts.add(Math.floor(((at(0) + Math.PI) / (2 * Math.PI)) * 4) % 4);
    }
    expect([...ways].sort()).toEqual([-1, 1]);
    expect(starts.size).toBe(4);
  });

  it('closes its circle after its seconds, and each part comes back after its own', () => {
    const at = (seconds: number) => adriftAt(SIZES, SEED, 'a-length', Math.round(seconds * HZ), 1 / HZ);
    const start = at(0);
    const round = at(SIZES.driftSeconds);
    expect(round.by[0]).toBeCloseTo(start.by[0], 9); expect(round.by[2]).toBeCloseTo(start.by[2], 9);
    expect(at(SIZES.turnSeconds).turn).toBeCloseTo(start.turn, 9);
    expect(at(SIZES.bobSeconds).by[1]).toBeCloseTo(start.by[1], 9);
    // Half way round, its middle stands across the circle from where it started.
    const half = at(SIZES.driftSeconds / 2);
    expect(half.by[0]).toBeCloseTo(-start.by[0], 9); expect(half.by[2]).toBeCloseTo(-start.by[2], 9);
    // From tick to tick it goes no faster than its sizes and seconds allow.
    const most = (2 * Math.PI * SIZES.driftM) / SIZES.driftSeconds / HZ;
    for (let tick = 0; tick < TICKS; tick += 1) {
      const a = adriftAt(SIZES, SEED, 'a-length', tick, 1 / HZ).by; const b = adriftAt(SIZES, SEED, 'a-length', tick + 1, 1 / HZ).by;
      expect(Math.hypot(b[0] - a[0], b[2] - a[2]), `tick ${tick}`).toBeLessThanOrEqual(most * (1 + 1e-6));
    }
    // A part whose seconds are not over nought stands where the seed starts it, at every tick.
    const stopped = { ...SIZES, driftSeconds: 0, turnSeconds: 0, bobSeconds: 0 };
    expect(adriftAt(stopped, SEED, 'a-length', 12345, 1 / HZ)).toEqual(adriftAt(stopped, SEED, 'a-length', 0, 1 / HZ));
  });

  it('leaves a pose as it came, number for number, where no size is set or none of the drift is in', () => {
    for (const tick of [0, 1, 9727, 41393]) {
      const none = adriftAt(STILL, SEED, 'a-length', tick, 1 / HZ);
      expect(afloatPose(REST, MIDDLE, none)).toBe(REST);
      expect(JSON.stringify(afloatPose(REST, MIDDLE, none))).toBe(JSON.stringify(REST));
      expect(afloatPose(REST, MIDDLE, adriftAt(SIZES, SEED, 'a-length', tick, 1 / HZ), 0)).toBe(REST);
      // With a size set, it does not stand at its rest.
      expect(afloatPose(REST, MIDDLE, adriftAt(SIZES, SEED, 'a-length', tick, 1 / HZ))).not.toEqual(REST);
    }
  });

  it('turns a pose about the upright line through the middle it is given, and carries it by the way of the drift', () => {
    for (const tick of [0, 137, 9727, 41393]) {
      const adrift = adriftAt(SIZES, SEED, 'a-length', tick, 1 / HZ);
      const now = afloatPose(REST, MIDDLE, adrift);
      // The middle goes by the drift's way and by nothing else: the turn is about the line through it.
      const middle = carried(REST, now, MIDDLE);
      expect(far(middle, MIDDLE.map((v, i) => v + adrift.by[i]))).toBeLessThan(1e-9);
      expect(far(middleAt(REST, MIDDLE, now), middle)).toBeLessThan(1e-12);
      // A point beside the middle keeps its distance from it and its height over it: the thing is carried whole, turned about an upright line.
      for (const off of [[0.7, 0, 0], [0, 0, -0.7], [0.3, 0.05, 0.4]]) {
        const point = MIDDLE.map((v, i) => v + off[i]); const at = carried(REST, now, point);
        expect(far(at, middle)).toBeCloseTo(Math.hypot(...off), 9);
        expect(at[1] - middle[1]).toBeCloseTo(off[1], 9);
        // It is turned by the drift's turn, the way a turn about the upright line goes (src/core/draw.ts, turnAboutY).
        const c = Math.cos(adrift.turn); const s = Math.sin(adrift.turn);
        expect(at[0] - middle[0]).toBeCloseTo(off[0] * c + off[2] * s, 9);
        expect(at[2] - middle[2]).toBeCloseTo(-off[0] * s + off[2] * c, 9);
        // So no point within a reach of the middle stands farther off its rest than the way plus the turn's chord at that reach.
        expect(far(at, point)).toBeLessThanOrEqual(Math.hypot(...adrift.by) + 2 * Math.hypot(...off) * Math.sin(Math.abs(adrift.turn) / 2) + 1e-9);
      }
      // The turn it hands back is a turn: of length one.
      expect(Math.hypot(...now.q)).toBeCloseTo(1, 5);
      // A share of the drift is that share of its way and of its turn.
      const half = afloatPose(REST, MIDDLE, adrift, 0.5);
      expect(far(carried(REST, half, MIDDLE), MIDDLE.map((v, i) => v + adrift.by[i] / 2))).toBeLessThan(1e-9);
      // A share over one is one, and a share under nought is nought.
      expect(afloatPose(REST, MIDDLE, adrift, 2)).toEqual(now);
      expect(afloatPose(REST, MIDDLE, adrift, -1)).toBe(REST);
    }
    // The middle of a thing is found wherever the thing stands: carried with it.
    const moved: Pose = { p: [1, 2, 3], q: [0, Math.sin(0.4), 0, Math.cos(0.4)] };
    expect(far(middleAt(REST, MIDDLE, moved), carried(REST, moved, MIDDLE))).toBeLessThan(1e-12);
    expect(far(middleAt(REST, MIDDLE, REST), MIDDLE)).toBeLessThan(1e-6);
  });

  it('comes in smoothly while a thing comes to its rest: none up to the share it starts from, all at the end, never back', () => {
    expect(letIn(0, 0.3)).toBe(0); expect(letIn(0.3, 0.3)).toBe(0); expect(letIn(1, 0.3)).toBe(1); expect(letIn(1.5, 0.3)).toBe(1);
    expect(letIn(0.65, 0.3)).toBeCloseTo(0.5, 12);
    // A thing that starts from the end takes all of it there and none before.
    expect(letIn(0.999, 1)).toBe(0); expect(letIn(1, 1)).toBe(1);
    let was = 0; let step = 0;
    for (let i = 0; i <= 1000; i += 1) {
      const now = letIn(i / 1000, 0.3);
      expect(now).toBeGreaterThanOrEqual(was); expect(now).toBeLessThanOrEqual(1);
      step = Math.max(step, now - was); was = now;
    }
    // No step of a thousandth of the way lets in more than the steepest of a smooth step allows (1.5 over the way that is left).
    expect(step).toBeLessThanOrEqual((1.5 / 0.7) / 1000 + 1e-9);
    // The first and the last step are small against the steepest: it begins and ends gently.
    expect(letIn(0.301, 0.3)).toBeLessThan(step / 10); expect(1 - letIn(0.999, 0.3)).toBeLessThan(step / 10);
  });
});
