// A thing that lies at rest on still water (a cut length of the vines beside the causeway: kit/FAULTS.md,
// causeway-2; kit/02-SUBJECT.md: "Cut pieces fall, and float where there is water"): where it stands at a tick.
// Its middle goes round a small circle, it turns a little to both sides about the upright line through its
// middle, and it rises and sinks a little about its rest: slow and small, as wood lies on still swamp water.
// A pure reading of the tick, the seed and the thing's name (kit/05-ARCHITECTURE.md: "The picture is a function
// of that state and the tick"; kit/03-METHOD.md: "Mechanisms are functions of the tick wherever they can be"):
// nothing is kept from one tick to the next, no clock of the wall is read, and the same tick gives the same
// place on every run. Every size is the caller's, from config/showcase.json. Nothing here knows of a solid, of
// the water's level or of what the thing is: the bounds are the caller's, held by the caller's tests.
import type { Pose, Quat, Vec3 } from '../core/draw.ts';
import { hash01, hashText } from '../core/random.ts';

/** The sizes of the motion of one thing afloat. A period that is not over nought stops that part where the seed starts it. */
export interface AfloatSizes {
  /** The radius of the circle the thing's middle goes round, in metres. */
  driftM: number;
  /** The seconds of one round. */
  driftSeconds: number;
  /** How far the thing turns to either side of its rest about the upright line through its middle, in degrees. */
  turnDeg: number;
  /** The seconds of one turn to both sides and back. */
  turnSeconds: number;
  /** How far the thing rises over its rest and sinks under it, in metres. */
  bobM: number;
  /** The seconds of one rise and fall. */
  bobSeconds: number;
}

/** How a thing afloat stands off its rest at a tick: the way its middle has gone, in metres, and its turn about the upright line through its middle, in radians. */
export interface Adrift {
  by: Vec3;
  turn: number;
}

const ROUND = Math.PI * 2;
const rounds = (seconds: number, period: number): number => (period > 0 ? seconds / period : 0);

/**
 * How a thing afloat stands off its rest at a tick. Where on its circle it starts, which way round it goes, and
 * where in its turn and in its rise it starts come from the seed and the thing's name (src/core/random.ts,
 * `hash01`): two things with the same sizes do not move in step, and another seed starts each elsewhere.
 */
export function adriftAt(sizes: AfloatSizes, seed: number, name: string, tick: number, tickSeconds: number): Adrift {
  const of = hashText(name);
  const seconds = tick * tickSeconds;
  const way = hash01(seed, of, 3) < 0.5 ? -1 : 1;
  const round = ROUND * (hash01(seed, of, 0) + way * rounds(seconds, sizes.driftSeconds));
  const turn = ((sizes.turnDeg * Math.PI) / 180) * Math.sin(ROUND * (hash01(seed, of, 1) + rounds(seconds, sizes.turnSeconds)));
  const bob = sizes.bobM * Math.sin(ROUND * (hash01(seed, of, 2) + rounds(seconds, sizes.bobSeconds)));
  return { by: [sizes.driftM * Math.cos(round), bob, sizes.driftM * Math.sin(round)], turn };
}

/**
 * How much of the drift is in while a thing comes to its rest, by the share of its way it has gone: none up to
 * `from`, all of it at the end, and smoothly between, so that the thing jumps nowhere as it comes to rest.
 */
export function letIn(share: number, from: number): number {
  if (share >= 1) return 1;
  if (share <= from) return 0;
  const s = (share - from) / (1 - from);
  return s * s * (3 - 2 * s);
}

/** A point turned by a turn (x, y, z, w). */
function turned(q: readonly number[], v: readonly number[]): Vec3 {
  const [x, y, z, w] = q;
  const [a, b, c] = v;
  const tx = 2 * (y * c - z * b);
  const ty = 2 * (z * a - x * c);
  const tz = 2 * (x * b - y * a);
  return [a + w * tx + (y * tz - z * ty), b + w * ty + (z * tx - x * tz), c + w * tz + (x * ty - y * tx)];
}

/** Where the middle of a thing is while the thing stands at `now`, from where that middle is while it stands at `rest`. */
export function middleAt(rest: Pose, middle: readonly number[], now: Pose): Vec3 {
  const own = turned([-rest.q[0], -rest.q[1], -rest.q[2], rest.q[3]], [middle[0] - rest.p[0], middle[1] - rest.p[1], middle[2] - rest.p[2]]);
  const at = turned(now.q, own);
  return [at[0] + now.p[0], at[1] + now.p[1], at[2] + now.p[2]];
}

/**
 * A pose moved by a drift: turned about the upright line through `middle` (the thing's middle as the pose has
 * it, in the world), then carried by the drift's way. `share` is how much of the drift is in (`letIn`): 1 at
 * rest. With no drift, or none of it in, the pose is handed back as it came, number for number.
 */
export function afloatPose(pose: Pose, middle: readonly number[], adrift: Adrift, share = 1): Pose {
  const k = Math.min(1, Math.max(0, share));
  const by: Vec3 = [adrift.by[0] * k, adrift.by[1] * k, adrift.by[2] * k];
  const turn = adrift.turn * k;
  if (turn === 0 && by[0] === 0 && by[1] === 0 && by[2] === 0) return pose;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const rx = pose.p[0] - middle[0];
  const rz = pose.p[2] - middle[2];
  const p: Vec3 = [pose.p[0] + by[0] + (c - 1) * rx + s * rz, pose.p[1] + by[1], pose.p[2] + by[2] - s * rx + (c - 1) * rz];
  // The turn about the upright line, (0, h, 0, w), after the pose's own turn.
  const h = Math.sin(turn / 2);
  const w = Math.cos(turn / 2);
  const [x, y, z, qw] = pose.q;
  const q: Quat = [w * x + h * z, w * y + h * qw, w * z - h * x, w * qw - h * y];
  return { p, q };
}
