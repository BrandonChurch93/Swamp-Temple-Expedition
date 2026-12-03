// Whether a point of the world is in clear sight, and where the words of a thing that waits are read from.
// The words that tell the walker to take a thing stand beside it as the walker sees it from the place where he
// reads them (./messages.ts): that place is on the path of the thing's area, messages.readDistanceM before the
// thing, and from there neither a solid of world/layout.json nor a thing that waits may stand before the line.
// Plain numbers in the frame of world/layout.json; every size and place is read from the layout and the config.
import type { Vec3, World } from '../walk/contract.ts';
import { turned } from '../walk/geometry.ts';
import type { LayoutSolid } from '../walk/sources.ts';
import type { ToolRow } from '../walk/types.ts';
import { areaOf, foundPose, gripPoint, postHook, sizeOf, solidOf, topOfThing } from './places.ts';
import { buildOf } from './numbers.ts';

/** An upright round: its middle on the plan, its radius, and its lowest and highest point. */
export interface Round { x: number; z: number; radiusM: number; low: number; top: number }

/** A thing where it waits, as an upright round that holds all of it. A thing stuck in by its blade stands along its length. */
export function foundRound(world: World, tool: ToolRow): Round {
  const pose = foundPose(world, tool);
  const size = sizeOf(world, tool);
  const top = topOfThing(world, tool, pose);
  if (buildOf(world).foundAt[tool.id] === 'top') return { x: pose.p[0], z: pose.p[2], radiusM: Math.max(size[0], size[1]) / 2, low: top - size[2], top };
  return { x: pose.p[0], z: pose.p[2], radiusM: Math.hypot(size[0], size[2]) / 2, low: pose.p[1] - size[1] / 2, top };
}

/** The part of the way from `from` to `to` (0 at `from`, 1 at `to`) that lies inside an upright round, or null. */
function insideRound(from: Vec3, to: Vec3, r: Round): [number, number] | null {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const [ex, ez] = [from[0] - r.x, from[2] - r.z];
  let [a, b] = [0, 1];
  const along = dx * dx + dz * dz;
  if (along === 0) {
    if (ex * ex + ez * ez > r.radiusM * r.radiusM) return null;
  } else {
    const half = dx * ex + dz * ez;
    const root = half * half - along * (ex * ex + ez * ez - r.radiusM * r.radiusM);
    if (root < 0) return null;
    [a, b] = [Math.max(a, (-half - Math.sqrt(root)) / along), Math.min(b, (-half + Math.sqrt(root)) / along)];
  }
  if (dy === 0) {
    if (from[1] < r.low || from[1] > r.top) return null;
  } else {
    const [t0, t1] = [(r.low - from[1]) / dy, (r.top - from[1]) / dy];
    [a, b] = [Math.max(a, Math.min(t0, t1)), Math.min(b, Math.max(t0, t1))];
  }
  return a <= b ? [a, b] : null;
}

/** The same for a box of the layout: its centre, its size along x, y and z, and its turn about y. */
function insideBox(from: Vec3, to: Vec3, centre: readonly number[], size: readonly number[], turnDeg: number): [number, number] | null {
  // Into the box's own frame, where its sides lie along the axes.
  const own = (p: Vec3): Vec3 => { const [x, z] = turned(p[0] - centre[0], p[2] - centre[2], -turnDeg); return [x, p[1] - centre[1], z]; };
  const [f, t] = [own(from), own(to)];
  let [a, b] = [0, 1];
  for (const i of [0, 1, 2]) {
    const d = t[i] - f[i];
    const half = size[i] / 2;
    if (d === 0) {
      if (f[i] < -half || f[i] > half) return null;
    } else {
      const [t0, t1] = [(-half - f[i]) / d, (half - f[i]) / d];
      [a, b] = [Math.max(a, Math.min(t0, t1)), Math.min(b, Math.max(t0, t1))];
    }
  }
  return a <= b ? [a, b] : null;
}

/** The part of the way from `from` to `to` that lies inside a solid of the layout, or null. A solid without a size is no solid here. */
export function insideSolid(from: Vec3, to: Vec3, solid: LayoutSolid): [number, number] | null {
  const size = solid.size;
  if (!size || size.length !== 3) return null;
  if (solid.shape === 'cylinder') return insideRound(from, to, { x: solid.centre[0], z: solid.centre[2], radiusM: Math.max(size[0], size[2]) / 2, low: solid.centre[1] - size[1] / 2, top: solid.centre[1] + size[1] / 2 });
  return insideBox(from, to, solid.centre, size, solid.turn_y_deg ?? 0);
}

/** How `before` names the hook a thing hangs on where it waits. */
export const hookName = (tool: ToolRow): string => `the hook of the ${tool.name}`;

/** What stands on the way from the eyes to a point: the names of the solids of the thing's area, of the things that wait there and of the hooks they hang on. Empty: the point is in clear sight. */
export function before(world: World, tool: ToolRow, waiting: readonly ToolRow[], eyes: Vec3, point: Vec3): string[] {
  const names: string[] = [];
  for (const solid of solidOf(world, tool)?.area.solids ?? []) if (insideSolid(eyes, point, solid)) names.push(solid.name);
  for (const other of waiting) if (insideRound(eyes, point, foundRound(world, other))) names.push(other.name);
  // The hook a thing of the area hangs on stays on its post when the thing is taken: it hides as a solid does.
  for (const other of world.table.tools) {
    const hook = areaOf(world, other) === areaOf(world, tool) ? postHook(world, other) : null;
    if (hook && insideBox(eyes, point, hook.centre, hook.size, hook.turnYDeg)) names.push(hookName(other));
  }
  return names;
}

/** Where the words of a thing that waits are read from, and the way the walker walks there: one metre long on the plan, x and z. */
export interface ReadPlace { eyes: Vec3; ahead: [number, number] }

/**
 * The eyes of a walker who reads the words of a thing that waits: on the path of its area, on the way in to the
 * path's point nearest the thing, where the thing is messages.readDistanceM away on the plan; the start of the
 * path where the whole way in is nearer than that. The eyes are walk.eyeHeightM above the path. `ahead` is the
 * way the path runs there, on toward the thing.
 */
export function readPlace(world: World, tool: ToolRow): ReadPlace {
  const path = solidOf(world, tool)?.area.path ?? [];
  const grip = gripPoint(world, tool, foundPose(world, tool));
  const eyeM = world.sources.config.walk.eyeHeightM;
  if (path.length === 0) throw new Error(`The hands: the area where the ${tool.name} waits has no path in world/layout.json to read its words from.`);
  const far = (p: readonly number[]): number => Math.hypot(p[0] - grip[0], p[2] - grip[2]);
  /** The way from one point of the path to the next, one metre long; the way to the thing where the path has no other point. */
  const run = (from: number, to: number): [number, number] => {
    const [a, b] = [path[Math.max(0, Math.min(from, to))].p, path[Math.min(path.length - 1, Math.max(from, to, 1))].p];
    const [x, z] = a === b ? [grip[0] - a[0], grip[2] - a[2]] : [b[0] - a[0], b[2] - a[2]];
    const length = Math.hypot(x, z);
    return length > 0 ? [x / length, z / length] : [0, -1];
  };
  let at = 0;
  for (const [i, point] of path.entries()) if (far(point.p) < far(path[at].p)) at = i;
  const read = world.table.numbers.readDistanceM;
  for (let k = at; k >= 0; k -= 1) {
    const a = path[k].p;
    // At a point of the path: the way runs on to the next point toward the thing, or came in from the one before.
    if (far(a) >= read || k === 0) return { eyes: [a[0], a[1] + eyeM, a[2]], ahead: k < at ? run(k, k + 1) : run(k - 1, k) };
    // Back along the way in, to where the thing is at reading distance.
    const b = path[k - 1].p;
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
    const [ex, ez] = [a[0] - grip[0], a[2] - grip[2]];
    const along = dx * dx + dz * dz;
    const half = dx * ex + dz * ez;
    const t = along === 0 ? Infinity : (-half + Math.sqrt(half * half - along * (ex * ex + ez * ez - read * read))) / along;
    if (t <= 1) return { eyes: [a[0] + dx * t, a[1] + (b[1] - a[1]) * t + eyeM, a[2] + dz * t], ahead: run(k - 1, k) };
  }
  return { eyes: [path[0].p[0], path[0].p[1] + eyeM, path[0].p[2]], ahead: run(0, 1) };
}

/** The eyes of `readPlace`. */
export function readFrom(world: World, tool: ToolRow): Vec3 {
  return readPlace(world, tool).eyes;
}
