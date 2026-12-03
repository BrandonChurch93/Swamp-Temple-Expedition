// The small geometry both creatures share: points, turns and the solving of a leg of two bones.
// Plain numbers in, plain numbers out: no clock and no chance. The frame is the walk's (src/walk/contract.ts):
// +y up, an angle about y in degrees, counter-clockwise from above; at 0 a thing faces -z, at 90 it faces -x.
import type { Quat, Vec3 } from '../walk/contract.ts';

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const dist = (a: Vec3, b: Vec3): number => len(sub(a, b));
/** The distance of two points seen from above. */
export const distFlat = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const mix3 = (a: Vec3, b: Vec3, k: number): Vec3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
/** A way from 0 to 1 that starts and ends at rest. */
export const ease = (x: number): number => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };

export function unit(a: Vec3, fallback: Vec3): Vec3 {
  const l = len(a);
  return l > 0 ? scale(a, 1 / l) : fallback;
}

/** The heading, in degrees, of a way seen from above. */
export function headingOf(dx: number, dz: number): number {
  return (Math.atan2(-dx, -dz) * 180) / Math.PI;
}

/** The way a heading faces, seen from above, as [x, 0, z]. */
export function facing(yawDeg: number): Vec3 {
  const a = (yawDeg * Math.PI) / 180;
  return [-Math.sin(a), 0, -Math.cos(a)];
}

/** The shortest turn from one heading to another, in degrees, from -180 to 180. */
export function turnBetween(fromDeg: number, toDeg: number): number {
  let d = (toDeg - fromDeg) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function quatTimes(a: Quat, b: Quat): Quat {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

/** A turn about one of the axes, in degrees. */
export function quatAbout(axis: 'x' | 'y' | 'z', degrees: number): Quat {
  const h = (degrees * Math.PI) / 360;
  const s = Math.sin(h);
  return [axis === 'x' ? s : 0, axis === 'y' ? s : 0, axis === 'z' ? s : 0, Math.cos(h)];
}

/** A point turned by a quaternion. */
export function turned(q: Quat, v: Vec3): Vec3 {
  const u: Vec3 = [q[0], q[1], q[2]];
  const t = scale(cross(u, v), 2);
  return add(add(v, scale(t, q[3])), cross(u, t));
}

/** The turn of a body: its heading about y, then its pitch (the front up) and its roll in its own frame. */
export function bodyTurn(yawDeg: number, pitchDeg: number, rollDeg: number): Quat {
  return quatTimes(quatTimes(quatAbout('y', yawDeg), quatAbout('x', pitchDeg)), quatAbout('z', rollDeg));
}

/** The turn that lays a box's own z along a way, its own y as near to up as that leaves. */
export function quatAlong(way: Vec3): Quat {
  const z = unit(way, [0, 0, 1]);
  const ref: Vec3 = Math.abs(z[1]) > 0.999 ? [1, 0, 0] : [0, 1, 0];
  const x = unit(cross(ref, z), [1, 0, 0]);
  const y = cross(z, x);
  // From the three axes as the columns of a turn.
  const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
  const trace = m00 + m11 + m22;
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4];
  }
  if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
  return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
}

/** The limits of a knee: the least and the greatest angle between the two bones of a leg, in degrees. */
export interface KneeLimits { minDeg: number; maxDeg: number }

/** A leg of two bones, solved from its hip to its foot: the knee, where the tip of the leg comes to, and by how much it misses the foot. */
export interface LegSolved { knee: Vec3; tip: Vec3; missM: number }

/**
 * Solves a leg of two bones. The knee lies in the plane of the hip, the foot and `pole`, on the pole's side. A foot
 * that is farther than both bones reach, or nearer than their difference, is not reached: the tip stops short of it
 * and `missM` says by how much. Nothing is hidden: the tip is where the bones end, never the foot it was asked for.
 * With `limits`, the angle between the two bones stays within those two limits as well: a foot that only a knee bent
 * or stretched past them would reach is missed in the same way.
 */
export function solveLeg(hip: Vec3, foot: Vec3, upperM: number, lowerM: number, pole: Vec3, limits?: KneeLimits): LegSolved {
  const way = sub(foot, hip);
  const far = len(way);
  const dir = unit(way, [0, -1, 0]);
  // From the hip to the tip at a knee's angle: the third side of the triangle of the two bones.
  const across = (deg: number): number => Math.sqrt(Math.max(0, upperM * upperM + lowerM * lowerM - 2 * upperM * lowerM * Math.cos((deg * Math.PI) / 180)));
  const least = limits ? Math.max(Math.abs(upperM - lowerM), across(limits.minDeg)) : Math.abs(upperM - lowerM);
  const most = limits ? Math.min(upperM + lowerM, across(limits.maxDeg)) : upperM + lowerM;
  const d = clamp(far, least, most);
  const along = d > 0 ? (upperM * upperM - lowerM * lowerM + d * d) / (2 * d) : 0;
  const out = Math.sqrt(Math.max(0, upperM * upperM - along * along));
  const side = unit(sub(pole, scale(dir, dot(pole, dir))), Math.abs(dir[1]) > 0.999 ? [1, 0, 0] : [0, 1, 0]);
  const knee = add(hip, add(scale(dir, along), scale(side, out)));
  const tip = add(knee, scale(unit(sub(add(hip, scale(dir, d)), knee), dir), lowerM));
  return { knee, tip, missM: dist(tip, foot) };
}
