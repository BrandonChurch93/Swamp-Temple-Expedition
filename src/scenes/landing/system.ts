// The landing for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, the boat at its rest as a floor, and the bow as the step onto the platform. The machete
// and the lantern that are found here (src/walk/WALK.md, area 1: "Machete in the mooring post", "Lantern
// hooks") are the hands' in every state: the hands draw them and take them by their own measure, and the scene
// keeps nothing of them and hands over no shape for them (the lead's rulings of Dec 3, 2026, 6:01 and 7:25 AM
// MT). The scene draws the boat, so it sets off the cue of the start of the walk, the bow against the dock, at
// the bow (the lead's ruling of Dec 3, 2026, 5:08 AM MT: a cue is set off by the one who draws its source, at
// the source's place). It keeps no state of its own, and it imports no drawing.
import type { Floor, System, Vec3 } from '../../walk/contract.ts';
import { topOf, turned } from '../../walk/geometry.ts';
import { beginsWalk } from '../../walk/timing.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, groundOf, partOf, pointAt, shapeOf, thingOf, type UnitBuild } from '../area.ts';

export const UNIT = 'landing';

export interface LandingBuild extends UnitBuild { boatFloorPoint: number }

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

export const system: System<null> = {
  name: UNIT,
  ground: (sources) => {
    const ground = groundOf(sources, UNIT);
    return { ...ground, floors: [...ground.floors, boatFloor(sources)] };
  },
  make: () => null,
  step: (slot, tick) => {
    // The boat stands at its rest from the first tick (its drifting in is not built): the bow meets the dock at
    // the one tick that begins the walk (src/walk/timing.ts), and at no other.
    if (beginsWalk(tick.world, tick.before)) for (const cue of tick.world.table.start.cues) tick.cue(cue, bowPoint(tick.world.sources));
    return slot;
  },
};
