// One of the camp's "old tools" (kit/02-SUBJECT.md, Loose things). Like a stone this
// belongs to the hands, not the inventory of required tools. Only the two free acts
// of the cell are reported: no progress, messages, collisions or use of its own.
import type { Pose, TickContext, Vec3, World } from '../walk/contract.ts';
import { gapTo, inside, topOf, turnedBy } from '../walk/geometry.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { apart } from './places.ts';
import type { HandsSlot } from './slot.ts';
import { entryOf, meetableAt, stoneIn } from './stones.ts';

export interface Spanner {
  /** Last good resting place, kept while carried so an invalid release cannot lose it. */
  rest: Vec3;
  pose: Pose;
  hand: HandName | null;
}

const thing = 'old tools';
const row = (world: World, verb: string) => world.table.free.find((f) => f.verb === verb && f.thing === thing);

/** Only the clear strip between the far edge of the slab and the far wall.
 * Stay a whole hand reach off the slab (journal and cans), jambs and walls. */
function strip(world: World) {
  const solids = world.sources.layout.areas.find((a) => a.unit === 'sideroom')?.solids;
  const floor = solids?.find((s) => s.name === 'Cell floor' && s.kind === 'floor');
  const slab = solids?.find((s) => s.name === 'Raised slab' && s.kind === 'platform');
  if (!floor?.size || !slab?.size || floor.turn_y_deg || slab.turn_y_deg) return null;
  const { oldToolSizeM: size, reachM } = buildOf(world);
  const x = floor.centre[0];
  const low = floor.centre[2] - floor.size[2] / 2;
  const high = slab.centre[2] - slab.size[2] / 2;
  const y = floor.centre[1] + floor.size[1] / 2;
  const half = (floor.size[0] - size[0]) / 2 - reachM;
  const inset = reachM + size[2] / 2;
  if (half <= 0 || low + inset >= high - inset) return null;
  return { x, z: (low + high) / 2, y, half, low: low + inset, high: high - inset, centreY: y + size[1] / 2, floor };
}

export function resting(rest: Vec3): Spanner {
  return { rest, hand: null, pose: { p: [...rest], q: [0, 0, 0, 1] } };
}

export function spannerMade(world: World): Spanner | undefined {
  if (!row(world, 'pick up') || !row(world, 'drop')) return undefined;
  const cell = strip(world);
  if (!cell) return undefined;
  // A path through the cell is not its floor. Match the static box the room hands in,
  // and require that same surface to support all four corners of the resting tool.
  const { floor, x, z } = cell;
  if (floor.moves || floor.shape !== 'box' || !floor.size) return undefined;
  const same = (actual: Vec3, expected: number[]) => Array.isArray(actual) && actual.length === 3 &&
    expected.length === 3 && [0, 1, 2].every((i) => Number.isFinite(actual[i]) && actual[i] === expected[i]);
  const [length, , width] = buildOf(world).oldToolSizeM;
  const size = floor.size;
  if (!world.ground.floors.some(({ id, shape }) => id === floor.name && shape?.kind === 'box' &&
    same(shape.centre, floor.centre) && same(shape.size, size) && shape.size.every((v) => v > 0) &&
    shape.turnYDeg === (floor.turn_y_deg ?? 0) && topOf(shape) === cell.y &&
    [x - length / 2, x + length / 2].every((cx) => [z - width / 2, z + width / 2].every((cz) => inside(shape, cx, cz))))) return undefined;
  return resting([cell.x, cell.centreY, cell.z]);
}

/** A reach may neither pass a wall nor start with the palm already through one.
 * A release projects straight down. The whole box must fit on dry cell floor. */
function reachable(tick: TickContext, palm: Vec3, at: Vec3): boolean {
  const cell = strip(tick.world);
  const [x, , z] = at;
  if (!cell || Math.abs(x - cell.x) > cell.half || z < cell.low || z > cell.high || palm[1] < cell.y) return false;
  const { oldToolSizeM: [length, , width] } = buildOf(tick.world);
  const ground = meetableAt(tick);
  const radius = Math.hypot(length, width) / 2;
  if (ground.waters.some(({ shape }) => topOf(shape) >= cell.y && gapTo(shape, x, z) <= radius)) return false;
  if (ground.solids.some(({ shape }) => entryOf(shape, 0, tick.walker.head.p, palm) !== null ||
    entryOf(shape, 0, palm, at) !== null || entryOf(shape, radius, at, at) !== null)) return false;
  if (ground.floors.some(({ shape }) => topOf(shape) > cell.y + Number.EPSILON && gapTo(shape, x, z) <= radius)) return false;
  return ground.floors.some(({ shape }) => Math.abs(topOf(shape) - cell.y) <= Number.EPSILON &&
    [x - length / 2, x + length / 2].every((cx) => [z - width / 2, z + width / 2].every((cz) => inside(shape, cx, cz))));
}

export function spannerHeld(world: World, rest: Vec3, hand: HandName, palm: Pose): Spanner {
  const n = buildOf(world);
  const offset = turnedBy([0, -(n.handSizeM[1] + n.oldToolSizeM[1]) / 2, 0], palm.q);
  const [x, y, z] = palm.p;
  return { rest, hand, pose: { p: [x + offset[0], y + offset[1], z + offset[2]], q: [...palm.q] } };
}

/** Last claimant, after both hands have finished taking table things and stones. */
export function spannerStep(old: Spanner, slot: HandsSlot, tick: TickContext, nearTool: (hand: HandName) => boolean): Spanner {
  const { world, walker } = tick;
  const free = (h: HandName) => slot.hands[h].holds === null && !stoneIn(slot.stones, h) && slot.journal?.hand !== h;
  const allowed = (verb: string) => {
    const states = row(world, verb)?.holds;
    return states === 'every state' || states?.includes(tick.table().at);
  };
  if (old.hand !== null) {
    const h = old.hand;
    // Outside the cell the drop row no longer exists. Restore the last rest silently.
    if (!allowed('drop')) return resting(old.rest);
    const palm = walker.hands[h];
    if (free(h) && walker.grip[h] && !tick.letGo[h]) return spannerHeld(world, old.rest, h, palm);
    const down: Vec3 = [palm.p[0], old.rest[1], palm.p[2]];
    const rest = tick.letGo[h] && reachable(tick, palm.p, down) ? down : old.rest;
    tick.act({ verb: 'drop', thing }, { p: rest });
    return resting(rest);
  }
  for (const h of HAND_NAMES) {
    if (!tick.gripped[h] || !walker.grip[h] || !free(h)) continue;
    const palm = walker.hands[h];
    if (apart(palm.p, old.rest) > buildOf(world).reachM || !allowed('pick up')) continue;
    if (tick.table().at !== tick.before.walker.table.at || nearTool(h) || !reachable(tick, palm.p, old.rest)) continue;
    if (tick.act({ verb: 'pick up', thing }, { p: palm.p }).ok) return spannerHeld(world, old.rest, h, palm);
  }
  return old;
}
