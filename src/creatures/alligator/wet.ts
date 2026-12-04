// Whether a walker is one the alligator gives way to (kit/addenda/013, rule 1): he is in the water when his feet
// are under its surface, and on the way down while his feet are on the dry treads of the way of steps off the
// broken end, whichever way he goes. Both are read from his feet and never from the table.
//
// This is the alligator's own reading until the walk's one function for it stands (the lead's note of Dec 3, 2026,
// 8:03 PM MT); it then gives place to that function.
import type { Floor, WalkerPart, World } from '../../walk/contract.ts';
import { inside } from '../../walk/geometry.ts';
import { allStates } from '../../walk/table.ts';
import { alligatorNumbers } from './rig.ts';

export interface Wet { inWater: boolean; onWayDown: boolean }

const treads = new WeakMap<World, Floor[]>();

/** The treads of the way down: the steps of the ways of steps of the unit whose water the alligator's eyes shine in. */
export function wayDown(world: World): Floor[] {
  let list = treads.get(world);
  if (!list) {
    const n = alligatorNumbers(world);
    const unit = allStates(world.table).find((s) => s.id === n.states.eyes)?.unit;
    const keys = unit === undefined ? [] : Object.keys((world.sources.config.units[unit]?.build?.stairs ?? {}) as object);
    list = world.ground.floors.filter((f) => keys.some((key) => f.id.startsWith(`${unit}.${key}/`)));
    treads.set(world, list);
  }
  return list;
}

/** How high a floor's top lies. */
const topOf = (f: Floor): number => f.shape.centre[1] + (f.shape.kind === 'box' ? f.shape.size[1] : f.shape.heightM) / 2;

/** How far over or under a tread's top feet may be and still stand on it, in metres: a rounding's worth. */
const ON_M = 1e-6;

export function wetOf(world: World, walker: Pick<WalkerPart, 'feet' | 'waterYM'>): Wet {
  const [x, y, z] = walker.feet;
  const inWater = walker.waterYM !== null && y < walker.waterYM;
  const onWayDown = !inWater && wayDown(world).some((f) => Math.abs(topOf(f) - y) <= ON_M && inside(f.shape, x, z));
  return { inWater, onWayDown };
}
