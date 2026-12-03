// The sums of the performer's motion: plain numbers, no state, no clock. Every time here is a count of ticks
// times the length of a tick, handed in by the caller.
import type { Vec3 } from '../walk/contract.ts';
import type { Stream } from '../core/random.ts';

const TURN = Math.PI * 2;

/** An angle in degrees brought into -180 to 180. */
export const wrap = (deg: number): number => ((((deg % 360) + 540) % 360) - 180);

export const clamp = (x: number, low: number, high: number): number => Math.min(high, Math.max(low, x));

/** A value moved toward another by no more than `by`. */
export const toward = (x: number, to: number, by: number): number => (Math.abs(to - x) <= by ? to : x + Math.sign(to - x) * by);

/**
 * One tick of a spring that comes to rest without swinging past (critically damped): the value eases out of
 * its rest and eases into its aim. `settleSeconds` is the time in which it has all but arrived.
 */
export function eased(x: number, v: number, aim: number, settleSeconds: number, dt: number): [number, number] {
  const w = SETTLE / settleSeconds;
  const next = (v + w * w * dt * (aim - x)) / (1 + 2 * w * dt + w * w * dt * dt);
  return [x + next * dt, next];
}
/** A critically damped spring is within a hundredth of its aim after about this many of its own times. */
const SETTLE = 6.6;

/** The share of a way done at a share of its time, with no speed and no gain at either end (the least jerk). */
export const glide = (s: number): number => { const t = clamp(s, 0, 1); return t * t * t * (10 - 15 * t + 6 * t * t); };

/** A point of a curve from `a` to `b` that bows toward `a`'s and `b`'s middle moved by `bow`. */
export function bowed(a: Vec3, b: Vec3, bow: Vec3, s: number): Vec3 {
  const u = 1 - s;
  const out: Vec3 = [0, 0, 0];
  for (let i = 0; i < 3; i += 1) out[i] = u * u * a[i] + 2 * u * s * ((a[i] + b[i]) / 2 + bow[i]) + s * s * b[i];
  return out;
}

/** A slow drift between -1 and 1 that never repeats soon: three waves whose times and starts the seed draws. */
export function driftOf(stream: Stream, slowSeconds: number): (seconds: number) => number {
  const waves = [1, 1.83, 3.17].map((k) => ({ every: (slowSeconds / k) * (0.8 + 0.4 * stream.next()), at: stream.next(), share: 1 / k }));
  const whole = waves.reduce((sum, w) => sum + w.share, 0);
  return (seconds) => waves.reduce((sum, w) => sum + w.share * Math.sin(TURN * (seconds / w.every + w.at)), 0) / whole;
}

export const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const less = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const times = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const lengthOf = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const apart = (a: Vec3, b: Vec3): number => lengthOf(less(a, b));
