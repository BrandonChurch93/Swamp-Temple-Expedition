// The walk's own geometry: plain numbers, in the frame of world/layout.json (./contract.ts, The frame).
import type { Quat, Shape, Vec3 } from './contract.ts';

const RAD = Math.PI / 180;

/** A vector of the floor plan turned about y by `deg`, counter-clockwise seen from above. */
export function turned(x: number, z: number, deg: number): [number, number] {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [x * c + z * s, -x * s + z * c];
}

/** The direction on the floor plan that a thing faces at a heading: at 0 it is -z. */
export const facing = (yawDeg: number): [number, number] => turned(0, -1, yawDeg);

/** The heading of a direction on the floor plan. */
export const headingOf = (x: number, z: number): number => Math.atan2(-x, -z) / RAD;

/** A turn about y as a quaternion. */
export function quatOfYaw(deg: number): Quat {
  return [0, Math.sin((deg * RAD) / 2), 0, Math.cos((deg * RAD) / 2)];
}

/** a then b, as one turn: b * a. */
export function quatTimes(b: Quat, a: Quat): Quat {
  const [bx, by, bz, bw] = b;
  const [ax, ay, az, aw] = a;
  return [
    bw * ax + bx * aw + by * az - bz * ay,
    bw * ay - bx * az + by * aw + bz * ax,
    bw * az + bx * ay - by * ax + bz * aw,
    bw * aw - bx * ax - by * ay - bz * az,
  ];
}

/** A vector turned by a quaternion. */
export function turnedBy(v: Vec3, q: Quat): Vec3 {
  const [x, y, z] = v;
  const [qx, qy, qz, qw] = q;
  const tx = 2 * (qy * z - qz * y);
  const ty = 2 * (qz * x - qx * z);
  const tz = 2 * (qx * y - qy * x);
  return [x + qw * tx + (qy * tz - qz * ty), y + qw * ty + (qz * tx - qx * tz), z + qw * tz + (qx * ty - qy * tx)];
}

/** The heading a pose faces, from its quaternion: where its -z points, seen from above. Straight up or down gives 0. */
export function yawOf(q: Quat): number {
  const f = turnedBy([0, 0, -1], q);
  return Math.hypot(f[0], f[2]) < 1e-9 ? 0 : headingOf(f[0], f[2]);
}

/** The top of a shape. */
/** The length of a line of points seen from above, in metres. */
export function lineLengthM(line: readonly (readonly number[])[]): number {
  let m = 0;
  for (let i = 1; i < line.length; i++) m += Math.hypot(line[i][0] - line[i - 1][0], line[i][2] - line[i - 1][2]);
  return m;
}

export const topOf = (s: Shape): number => (s.kind === 'box' ? s.centre[1] + s.size[1] / 2 : s.centre[1] + s.heightM / 2);
/** The underside of a shape. */
export const bottomOf = (s: Shape): number => (s.kind === 'box' ? s.centre[1] - s.size[1] / 2 : s.centre[1] - s.heightM / 2);

/** Whether a point of the floor plan lies inside a shape, seen from above. */
export function inside(s: Shape, x: number, z: number): boolean {
  const dx = x - s.centre[0];
  const dz = z - s.centre[2];
  if (s.kind === 'round') return dx * dx + dz * dz <= s.radiusM * s.radiusM;
  const [lx, lz] = turned(dx, dz, -s.turnYDeg);
  return Math.abs(lx) <= s.size[0] / 2 && Math.abs(lz) <= s.size[2] / 2;
}

/** How far a point of the floor plan lies from a shape, seen from above: 0 inside it. */
export function gapTo(s: Shape, x: number, z: number): number {
  const dx = x - s.centre[0];
  const dz = z - s.centre[2];
  if (s.kind === 'round') return Math.max(0, Math.hypot(dx, dz) - s.radiusM);
  const [lx, lz] = turned(dx, dz, -s.turnYDeg);
  return Math.hypot(Math.max(0, Math.abs(lx) - s.size[0] / 2), Math.max(0, Math.abs(lz) - s.size[2] / 2));
}

/**
 * How far a point of the floor plan lies from the outline of a shape, seen from above: as gapTo outside it, and
 * inside it less than 0 by as much as the nearest side is away. A move that makes it smaller goes further in.
 */
export function gapOrDepth(s: Shape, x: number, z: number): number {
  const dx = x - s.centre[0];
  const dz = z - s.centre[2];
  if (s.kind === 'round') return Math.hypot(dx, dz) - s.radiusM;
  if (!inside(s, x, z)) return gapTo(s, x, z);
  const [lx, lz] = turned(dx, dz, -s.turnYDeg);
  return -Math.min(s.size[0] / 2 - Math.abs(lx), s.size[2] / 2 - Math.abs(lz));
}
