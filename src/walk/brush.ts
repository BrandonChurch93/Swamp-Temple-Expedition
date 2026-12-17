// Two brief disturbances in the crossing. No body, touch, sound or mark handed to the walk.
import { hash01, hashText } from '../core/random.ts';
import { areaOf, shapeOf, solidOf } from '../scenes/area.ts';
import type { TickContext, Vec3, World } from './contract.ts';
import { inside, topOf } from './geometry.ts';

type Lane = 1 | 2;
interface Passage { lane: Lane; born: number; x: number; z: number; surface: number; side: number }
/** Null until the walk takes the wade. The two low bits survive a return over the same ground. */
export type BrushSlot = null | { spent: number; active?: Passage };

const salt = hashText('crossing/brush');
const duration = (lane: Lane, world: World) => Math.max(1, Math.round((lane === 1 ? .9 : 1) / world.tickSeconds));

export function stepBrush(slot: BrushSlot, t: TickContext): BrushSlot {
  const { walker, before, world } = t;
  const quiet = slot?.active ? { spent: slot.spent } : slot;
  if (walker.table.at !== 'crossing.water' || t.table().at !== 'crossing.water'
    || walker.waterYM === null || walker.depthM <= 0) return quiet;
  const entering = before.walker.table.at === 'crossing.climb';
  if (!slot && !entering) return null;
  const [x, y, z] = walker.feet;
  const area = areaOf(world.sources, 'crossing');
  const water = shapeOf(solidOf(area, 'Swamp water, crossing'));
  if (!inside(water, x, z) || walker.waterYM !== topOf(water) || y >= walker.waterYM) return quiet;

  if (slot?.active && t.tick - slot.active.born <= duration(slot.active.lane, world)) return slot;
  const ready = quiet ?? { spent: 0 };
  // Head movement counts too. Keep the opportunity if he stood still on entry.
  if (z >= before.walker.feet[2] || ready.spent === 3) return ready;
  const bend = (area.path[1].p[2] + area.path[2].p[2]) / 2;
  let lane: Lane;
  if (Math.abs(x) <= .9 && z >= 38.65 && z <= 38.92) lane = 1;
  else if (!entering && Math.abs(x) <= 1.25 && z >= bend - .14 && z <= bend) lane = 2;
  else return ready;
  if (ready.spent & lane) return ready;
  const firstSide = hash01(t.seed, salt) < .5 ? -1 : 1;
  const side = lane === 1 ? firstSide : -firstSide;
  return { spent: ready.spent | lane, active: { lane, born: t.tick, x, z, surface: walker.waterYM, side } };
}

/** Only sample sites, fixed to the onset rather than following the legs as they move on. */
export function brushAt(slot: BrushSlot, tick: number, world: World): { lane: Lane; shadow: Vec3; ripple: Vec3 } | undefined {
  const a = slot?.active;
  if (!a) return;
  const u = (tick - a.born) / duration(a.lane, world);
  if (u < 0 || u > 1) return;
  const across = 1 - 2 * u;
  const bow = across * across;
  const x = a.x + a.side * .82 * across;
  const z = a.z - (a.lane === 1 ? .64 + .25 * bow : .73 + .19 * bow);
  return { lane: a.lane, shadow: [x, a.surface - (.09 + .08 * bow), z], ripple: [x, a.surface, z] };
}
