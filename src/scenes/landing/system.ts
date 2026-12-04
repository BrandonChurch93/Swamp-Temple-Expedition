// The landing for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, the boat at its rest as a floor, and the bow as the step onto the platform. The machete
// and the lantern that are found here (src/walk/WALK.md, area 1: "Machete in the mooring post", "Lantern
// hooks") are the hands' in every state: the hands draw them and take them by their own measure, and the scene
// keeps nothing of them and hands over no shape for them (the lead's rulings of Dec 3, 2026, 6:01 and 7:25 AM
// MT). The scene draws the boat, so it sets off the cue of the start of the walk, the bow against the dock, at
// the bow (the lead's ruling of Dec 3, 2026, 5:08 AM MT: a cue is set off by the one who draws its source, at
// the source's place). There is one flat boat (kit/addenda/009-the-layouts-seventh-pass.md, rule 12): it lies here
// on the way in, and from the moment the escape's folder has it at the foot of the flight the landing draws
// none. Both folders ask the same function of the escape's, so the two switch in one tick. The boat's floor
// stays a floor of the ground: the walk stands the walker at a preset by the ground's floors alone
// (src/walk/state.ts), and the walk begins in the boat. The scene keeps of its own only the table's state it
// stands in, to ask that; it imports no drawing.
import type { Floor, System, Vec3, Water, World } from '../../walk/contract.ts';
import { inside, topOf, turned } from '../../walk/geometry.ts';
import { beginsWalk } from '../../walk/timing.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, groundOf, partOf, pointAt, shapeOf, thingOf, type UnitBuild } from '../area.ts';
import { boatLeftLanding } from '../escape/system.ts';

export const UNIT = 'landing';

export interface LandingBuild extends UnitBuild { boatFloorPoint: number }

/** What the landing keeps: the state of the table it stands in, and nothing else. */
export interface LandingSlot { at: string }

/** Whether the boat lies at the landing: until the escape's folder has it at the foot of the flight, and never after. */
export function boatHere(slot: LandingSlot, world: Pick<World, 'sources' | 'table'>): boolean {
  return !boatLeftLanding(slot, world);
}

const build = (sources: WalkSources) => buildOf<LandingBuild>(sources, UNIT);

/** The floor of the boat at its rest: the boat's outline, from its underside up to the height the walker stands at in it. */
export function boatFloor(sources: WalkSources): Floor {
  const boat = thingOf(sources, UNIT, 'boat');
  const hull = shapeOf(boat);
  if (hull.kind !== 'box') throw new Error('src/scenes/landing: the boat of the layout is no box.');
  const top = pointAt(sources, UNIT, build(sources).boatFloorPoint)[1];
  const bottom = hull.centre[1] - hull.size[1] / 2;
  return { id: partOf(UNIT, boat.name), shape: { ...hull, centre: [hull.centre[0], (top + bottom) / 2, hull.centre[2]], size: [hull.size[0], top - bottom, hull.size[2]] } };
}

/**
 * The bow of the boat at its rest: the middle of the end of its hull that lies nearest the platform of the dock,
 * at the height of its rim (world/layout.json: "Rest: bow against the near corner of the platform").
 */
export function bowPoint(sources: WalkSources): Vec3 {
  const hull = shapeOf(thingOf(sources, UNIT, 'boat'));
  if (hull.kind !== 'box') throw new Error('src/scenes/landing: the boat of the layout is no box.');
  const dock = thingOf(sources, UNIT, 'platform').centre;
  const [x, z] = hull.size[0] > hull.size[2] ? turned(hull.size[0] / 2, 0, hull.turnYDeg) : turned(0, hull.size[2] / 2, hull.turnYDeg);
  const ends = [1, -1].map((side): Vec3 => [hull.centre[0] + side * x, topOf(hull), hull.centre[2] + side * z]);
  const far = (p: Vec3) => Math.hypot(p[0] - dock[0], p[2] - dock[2]);
  return far(ends[0]) <= far(ends[1]) ? ends[0] : ends[1];
}

/**
 * Whether a floor is the bed of a water: its top lies under the surface of a water of the unit that lies over its
 * middle. The landing's water is no floor of the walk (the manager's mail of Dec 3, 2026, 5:49 PM MT; the lead's
 * note of 7:19 PM MT, point 4): no fall ends in this area (`falls` of the unit is empty), so the bed under it
 * holds nobody. It stays drawn.
 */
export function underWater(floor: Floor, waters: readonly Water[]): boolean {
  const [x, , z] = floor.shape.centre;
  return waters.some((water) => inside(water.shape, x, z) && topOf(floor.shape) < topOf(water.shape));
}

export const system: System<LandingSlot> = {
  name: UNIT,
  ground: (sources) => {
    const ground = groundOf(sources, UNIT);
    return { ...ground, floors: [...ground.floors.filter((floor) => !underWater(floor, ground.waters)), boatFloor(sources)] };
  },
  make: (at) => ({ at: at.table.at }),
  step: (before, tick) => {
    const at = tick.table().at;
    const slot = before.at === at ? before : { at };
    // The boat stands at its rest from the first tick (its drifting in is not built): the bow meets the dock at
    // the one tick that begins the walk (src/walk/timing.ts), and at no other.
    if (beginsWalk(tick.world, tick.before)) for (const cue of tick.world.table.start.cues) tick.cue(cue, bowPoint(tick.world.sources));
    return slot;
  },
};
