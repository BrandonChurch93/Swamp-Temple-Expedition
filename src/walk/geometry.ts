// The walk's own geometry: plain numbers, in the frame of world/layout.json (./contract.ts, The frame).
import type { Quat, Shape, Vec3 } from './contract.ts';

const RAD = Math.PI / 180;

/** A vector of the floor plan turned about y by `deg`, counter-clockwise seen from above. */
export function turned(x: number, z: number, deg: number): [number, number] {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [x * c + z * s, -x * s + z * c];
}

/** The rig that carries the walker's head and hands at a tick, and how far they are laid lower under a low roof (./contract.ts, WalkerPart). */
export interface Carrier {
  rig: { p: Vec3; yawDeg: number };
  sunkM?: number;
  head?: { p: Vec3 };
  hands?: Record<'main' | 'other', { p: Vec3 }>;
}

/**
 * A point of the world in the frame of the rig that carries it: what the laying of the inputs on the rig and the
 * lowering under a low roof (./state.ts, placed) did to a place of the inputs, undone. A hand's place comes back
 * as the inputs gave it, wherever the rig stands, whichever way it heads and however high its floor is.
 */
export function inRig(p: Vec3, by: Carrier): Vec3 {
  const [x, z] = turned(p[0] - by.rig.p[0], p[2] - by.rig.p[2], -by.rig.yawDeg);
  return [x, p[1] - by.rig.p[1] + (by.sunkM ?? 0), z];
}

/**
 * How far a point of the hands moved by itself from one tick to the next, in metres: its move against the body
 * that carries it, not its move in the world. The walker's going, his run, the step of a floor or of a stair under
 * him, a turn of the rig, a ride and a set-back move the point in the world and are no move of its own (the lead's
 * word of Dec 12, 2026, 1:44 AM MT: "At rest or walking the carried tool cuts nothing; only a stroke cuts.").
 * `now` and `was` are places in the world; `by` and `wasBy` the walker's part at each of the two ticks.
 */
export function ownMoveM(now: Vec3, by: Carrier, was: Vec3, wasBy: Carrier): number {
  const a = inRig(now, by);
  const b = inRig(was, wasBy);
  let dy = a[1] - b[1];
  if (by.head && wasBy.head && by.hands && wasBy.hands) {
    // A duck or rise carries both hands. A nod alone must not move a still hand.
    const height = (p: Vec3, c: Carrier) => p[1] - c.rig.p[1] + (c.sunkM ?? 0);
    const change = (p: Vec3, q: Vec3) => height(p, by) - height(q, wasBy);
    const rise = change(by.head.p, wasBy.head.p);
    const follows = (y: number) => Math.abs(y - rise) < Math.abs(y);
    // The blade tip can move differently from the hand: only take away shared motion there too.
    if (follows(dy) && follows(change(by.hands.main.p, wasBy.hands.main.p)) && follows(change(by.hands.other.p, wasBy.hands.other.p))) {
      dy -= rise;
    }
  }
  return Math.hypot(a[0] - b[0], dy, a[2] - b[2]);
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

/** A last-bit change in walking direction can survive thousands of ticks. The native cosine
 * differed on the same turn in the browser and in the recorded walk. Split off quarter turns,
 * keeping the whole remainder, and use the same arithmetic on both sides. On [-pi/4, pi/4]
 * the sine through degree 19 and cosine through 18 each omit less than 1e-19 before rounding. */
function strideTurn(x: number, z: number, deg: number): [number, number] {
  const phase = deg % 360;
  const quarters = Math.floor((phase + 45) / 90);
  const r = (phase - 90 * quarters) * RAD;
  const u = r * r;
  // Nested Taylor series. Take the linear and constant terms last.
  let odd = 1;
  let even = 1;
  for (let n = 18; n >= 4; n -= 2) {
    odd = 1 - (u * odd) / (n * (n + 1));
    even = 1 - (u * even) / (n * (n - 1));
  }
  const sin = r - (r * u * odd) / 6;
  const cos = 1 - (u * even) / 2;
  let c = cos;
  let s = sin;
  switch ((quarters + 4) % 4) {
    case 1: c = -sin; s = cos; break;
    case 2: c = -cos; s = -sin; break;
    case 3: c = sin; s = -cos; break;
  }
  return [x * c + z * s, -x * s + z * c];
}

/** Movement and its inverse use the same floor axes. Keep the projected direction as a vector:
 * a trip through atan2 and back can change its last bits between replay engines. */
export function moveBasis(q: Quat, rigYawDeg: number): { forward: [number, number]; right: [number, number] } {
  const [x, , z] = turnedBy([0, 0, -1], q);
  const h = Math.hypot(x, z);
  const forward = h < 1e-9 ? strideTurn(0, -1, rigYawDeg) : strideTurn(x / h, z / h, rigYawDeg);
  return { forward, right: [-forward[1], forward[0]] };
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

/**
 * Whether a point of the floor plan lies inside a shape, seen from above. This and the two below are asked many
 * times a tick, of every floor and every solid: the point is laid into the box's own frame here, by the sum that
 * `turned` makes and in its order, with no pair made for it; a box that is not turned is its own frame. The
 * answers are the ones `turned` gives, to the last bit (./geometry.test.ts).
 */
export function inside(s: Shape, x: number, z: number): boolean {
  const dx = x - s.centre[0];
  const dz = z - s.centre[2];
  if (s.kind === 'round') return dx * dx + dz * dz <= s.radiusM * s.radiusM;
  if (s.turnYDeg === 0) return Math.abs(dx) <= s.size[0] / 2 && Math.abs(dz) <= s.size[2] / 2;
  const c = Math.cos(-s.turnYDeg * RAD);
  const n = Math.sin(-s.turnYDeg * RAD);
  return Math.abs(dx * c + dz * n) <= s.size[0] / 2 && Math.abs(-dx * n + dz * c) <= s.size[2] / 2;
}

/** How far a point of the floor plan lies from a shape, seen from above: 0 inside it. */
export function gapTo(s: Shape, x: number, z: number): number {
  const dx = x - s.centre[0];
  const dz = z - s.centre[2];
  if (s.kind === 'round') return Math.max(0, Math.hypot(dx, dz) - s.radiusM);
  if (s.turnYDeg === 0) return Math.hypot(Math.max(0, Math.abs(dx) - s.size[0] / 2), Math.max(0, Math.abs(dz) - s.size[2] / 2));
  const c = Math.cos(-s.turnYDeg * RAD);
  const n = Math.sin(-s.turnYDeg * RAD);
  return Math.hypot(Math.max(0, Math.abs(dx * c + dz * n) - s.size[0] / 2), Math.max(0, Math.abs(-dx * n + dz * c) - s.size[2] / 2));
}

/**
 * How far a point of the floor plan lies from the outline of a shape, seen from above: as gapTo outside it, and
 * inside it less than 0 by as much as the nearest side is away. A move that makes it smaller goes further in.
 */
export function gapOrDepth(s: Shape, x: number, z: number): number {
  const dx = x - s.centre[0];
  const dz = z - s.centre[2];
  if (s.kind === 'round') return Math.hypot(dx, dz) - s.radiusM;
  let ax: number;
  let az: number;
  if (s.turnYDeg === 0) {
    ax = Math.abs(dx);
    az = Math.abs(dz);
  } else {
    const c = Math.cos(-s.turnYDeg * RAD);
    const n = Math.sin(-s.turnYDeg * RAD);
    ax = Math.abs(dx * c + dz * n);
    az = Math.abs(-dx * n + dz * c);
  }
  const hx = s.size[0] / 2;
  const hz = s.size[2] / 2;
  if (!(ax <= hx && az <= hz)) return Math.hypot(Math.max(0, ax - hx), Math.max(0, az - hz));
  return -Math.min(hx - ax, hz - az);
}
