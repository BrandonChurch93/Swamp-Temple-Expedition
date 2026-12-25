// A table place alone cannot prove a grip across a border. Only the hands' close, after its
// distance and free-hand checks, has a palm and a thing on the ground to check against it.
import { buildOf, HAND_NAMES } from '../hands/numbers.ts';
import { gapToThing, sizeOf } from '../hands/places.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { systems as hands } from '../hands/systems.ts';
import type { Floor, Shape, System, TickContext, Vec3, Water } from './contract.ts';
import { bottomOf, inside, topOf, turned } from './geometry.ts';
import type { ToolRow } from './types.ts';

// The span of a segment inside a box, including its ends. A round obstruction can only
// shorten the reach: use its enclosing box. Only flat box tops supply support here.
function span(shape: Shape, a: Vec3, b: Vec3): [number, number] | null {
  const turn = shape.kind === 'box' ? -shape.turnYDeg : 0;
  const start = turned(a[0] - shape.centre[0], a[2] - shape.centre[2], turn);
  const delta = turned(b[0] - a[0], b[2] - a[2], turn);
  let lo = 0, hi = 1;
  for (const i of [0, 1]) {
    const half = shape.kind === 'box' ? shape.size[2 * i] / 2 : shape.radiusM;
    if (delta[i] === 0) {
      if (Math.abs(start[i]) > half) return null;
    } else {
      const u = (-half - start[i]) / delta[i], v = (half - start[i]) / delta[i];
      lo = Math.max(lo, Math.min(u, v));
      hi = Math.min(hi, Math.max(u, v));
      if (lo > hi) return null;
    }
  }
  return [lo, hi];
}

export interface FloorGrip {
  system: System;
  tick: TickContext;
  palm: Vec3;
  floors: readonly Floor[];
  stops: readonly Shape[];
  holes: readonly Shape[];
  waters: readonly Water[];
}

/** The walker's feet are back in the water at the flight or the shallows. The lower treads
 * are themselves under water. The label alone is not a position or proof of a grip. */
export function backInWater({ walker, world }: TickContext): boolean {
  const [x, , z] = walker.feet;
  return walker.waterYM !== null && world.ground.places.some(({ state, shape }) =>
    (state === 'crossing.shallows' || state === 'causeway.flight') && inside(shape, x, z));
}

/** Only close in the real hands system can report this. It already checks both empty
 * palms, loose stones, the journal and the nearer objects. Recheck the closing edge
 * and both grips against the untouched found pose, not a point supplied by a scene. */
export function gripsFoundDisc({ system, tick, palm }: FloorGrip, disc: ToolRow): boolean {
  if (!hands.includes(system) || disc.id !== 'disc' || disc.hands !== 2) return false;
  const found = (tick.before.slots[system.name] as HandsSlot).things.disc;
  const pose = found?.pose;
  if (!pose || found.place !== 'found') return false;
  const { walker, world } = tick;
  if (!HAND_NAMES.some(h => tick.gripped[h] && walker.hands[h].p.every((x, i) => x === palm[i]))) return false;
  return HAND_NAMES.every(h => walker.grip[h] && !tick.claimedGrip?.[h] &&
    gapToThing(world, disc, pose, walker.hands[h].p) <= buildOf(world).reachM);
}

// Use the actual state ids, not their movement aliases. The uncovered murals are on
// the same slab as the approach to the thin roots, but only the forward label exists.
function joins(from: string, to: string): boolean {
  const besideRun = (id: string) => id === 'landing.dock' || id === 'boardwalk.curtain';
  return (from === 'landing.run' && besideRun(to)) || (to === 'landing.run' && besideRun(from))
    || (from === 'roots.murals' && to === 'roots.thin');
}

/** One fresh grip, on the unchanged down pose which the hands read at this tick. */
export function acrossFloor(ground: FloorGrip, tool: ToolRow): boolean {
  const { system, tick, palm } = ground;
  const w = tick.table();
  if (!hands.includes(system) || !joins(w.lies[tool.id], w.at)) return false;
  const { walker, world, before } = tick;
  const hand = HAND_NAMES.find((h) => tick.gripped[h] && walker.hands[h].p.every((x, i) => x === palm[i]));
  const down = (before.slots[system.name] as HandsSlot).things[tool.id];
  if (!hand || down?.place !== 'down' || !down.pose || walker.waterYM !== null) return false;
  const item = down.pose.p, feet = walker.feet, y = feet[1];
  const eps = 1e-9; // Floating point seams only, never extra grip distance.
  if (Math.abs(item[1] - sizeOf(world, tool)[1] / 2 - y) > eps) return false;

  function clear(a: Vec3, b: Vec3): boolean {
    const meets = (shape: Shape) => span(shape, a, b) !== null;
    if (ground.holes.some(meets) || ground.waters.some(({ shape }) => topOf(shape) > y + eps && meets(shape))) return false;
    const high = Math.max(walker.head.p[1], a[1], b[1]);
    if (ground.stops.some((s) => topOf(s) > y + eps && bottomOf(s) <= high && meets(s))) return false;
    const support: [number, number][] = [];
    for (const { shape, fall } of ground.floors) {
      const height = topOf(shape) - y;
      if (height < -eps) continue;
      const part = span(shape, a, b);
      if (!part) continue;
      if (height > eps || fall) return false;
      if (shape.kind === 'box') support.push(part);
    }
    let through = 0;
    for (const [start, end] of support.sort((l, r) => l[0] - r[0])) {
      if (start > through + eps) return false;
      through = Math.max(through, end);
    }
    return through >= 1 - eps;
  }

  if (!clear(feet, item)) return false;
  for (const h of tool.hands > 1 ? HAND_NAMES : [hand]) {
    const p = walker.hands[h].p;
    if (!walker.grip[h] || !(p[1] >= y) || !(gapToThing(world, tool, down.pose, p) <= buildOf(world).reachM)) return false;
    if (!clear(feet, p) || !clear(p, item)) return false;
  }
  return true;
}
