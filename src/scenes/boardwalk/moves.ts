// How the pieces of the cut curtain stand while they move: a pure reading of the bake's table (`NodeRow`) at a
// share of the time the config gives the fall (`units.boardwalk.build.cut.fallSeconds`). The share comes from
// the unit's slot (the ticks since the cut), never from a clock. At share 0 a piece stands where it hung in the
// whole curtain; at share 1 it stands at the rest the file itself holds, so that the file drawn whole takes its place.
import type { Pose, Quat, Vec3 } from '../../core/draw.ts';
import type { NodeRow } from './models.ts';

const NO_TURN: Quat = [0, 0, 0, 1];
const vec = (v: readonly number[]): Vec3 => [v[0], v[1], v[2]];
const quat = (q: readonly number[]): Quat => [q[0], q[1], q[2], q[3]];
const between = (a: readonly number[], b: readonly number[], t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** The turn by an angle, in radians, about an axis of length one. */
function about(axis: readonly number[], angle: number): Quat {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
}

/** The turn `a` and then the turn `b`, as one. */
function then(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [bw * ax + bx * aw + by * az - bz * ay, bw * ay - bx * az + by * aw + bz * ax, bw * az + bx * ay - by * ax + bz * aw, bw * aw - bx * ax - by * ay - bz * az];
}

/** A part of a turn: the same axis, the share `t` of its angle, the short way round. */
function partOf(turn: Quat, t: number): Quat {
  const q = turn[3] < 0 ? quat(turn.map((v) => -v)) : turn;
  const sinHalf = Math.hypot(q[0], q[1], q[2]);
  if (sinHalf < 1e-9) return NO_TURN;
  return about([q[0] / sinHalf, q[1] / sinHalf, q[2] / sinHalf], 2 * Math.atan2(sinHalf, q[3]) * t);
}

/**
 * Where a node of the cut file stands at a share of the fall's time (0 at the tick of the cut, 1 when all has
 * come to rest). A node that does not move stands at its rest. A stub swings about its axis through its place,
 * widest at first, less with each turn, still at the end. A length that fell waits its own start, drops on its
 * foot, then topples and slides to where it lies.
 */
export function poseOfNode(node: NodeRow, share: number): Pose {
  const rest: Pose = { p: vec(node.at.p), q: quat(node.at.q) };
  const moves = node.moves;
  if (moves === undefined || share >= 1) return rest;
  const own = Math.max(0, (share - moves.startShare) / (1 - moves.startShare));
  if (moves.kind === 'swing') {
    const angle = ((moves.deg * Math.PI) / 180) * Math.sin(2 * Math.PI * moves.turns * own) * (1 - own) ** 2;
    return { p: rest.p, q: then(rest.q, about(moves.axis, angle)) };
  }
  if (own < moves.dropShare) {
    const s = own / moves.dropShare;
    return { p: between(moves.from, moves.drop, s * s), q: NO_TURN };
  }
  const s = (own - moves.dropShare) / (1 - moves.dropShare);
  return { p: between(moves.drop, rest.p, s * (2 - s)), q: partOf(rest.q, s * s) };
}
