// What the floors of a unit are made of, for the walker's steps (src/walk/contract.ts, Floor.ground; the walk
// gives one step cue for every walk.stepLengthM he covers on a floor that names its kind: src/walk/steps.ts;
// kit/12-SOUND.md, Footsteps by surface). The unit that hands a floor in names it (the lead's note n2440 of
// Dec 4, 2026, 10:24 AM MT, point 5): each of the walk's kinds as world/layout.json and the cue list say, and
// none where neither says. Water he wades in needs no kind: its depth at his feet picks the row.
// It imports no drawing: a unit's system.ts may import it (src/walk/HANDING-IN.md, 1).
import type { Floor, Ground, GroundKind } from '../walk/contract.ts';
import { inside, topOf } from '../walk/geometry.ts';
import type { WalkSources } from '../walk/sources.ts';
import { stairsOf } from './area.ts';

/** How `groundOf` in ./area.ts names a seam: the id of the floor it was found from, this, and its number. */
const SEAM = '/join/';

/** The floor a floor of the ground is of: a seam is of the floor it was found from, every other floor is its own. */
export const floorOf = (id: string): string => id.split(SEAM)[0];

/** The ids of the steps of the unit's own ways of steps (`units.<unit>.build.stairs`), as `groundOf` hands them in. */
export function stepIds(sources: WalkSources, unit: string): Set<string> {
  return new Set(stairsOf(sources, unit).map((s) => `${unit}.${s.key}/${s.index}`));
}

/** Whether a floor lies dry: no water of the ground stands over its middle. A bed under the water does not. */
export function dry(ground: Pick<Ground, 'waters'>, floor: Floor): boolean {
  const [x, , z] = floor.shape.centre;
  return !ground.waters.some((water) => inside(water.shape, x, z) && topOf(water.shape) > topOf(floor.shape));
}

/**
 * The unit's ground with the kinds of its floors named. `kindOf` says the kind of a floor, or none; it is asked
 * of the floor a seam was found from in the seam's stead, so that a seam is of the stuff of its floor; a floor
 * a fall ends on is the bed under the water and names none. Nothing else of the ground changes: no floor is
 * added, left out or moved.
 */
export function named(ground: Ground, kindOf: (floor: Floor) => GroundKind | undefined): Ground {
  const byId = new Map(ground.floors.map((floor) => [floor.id, floor]));
  return {
    ...ground,
    floors: ground.floors.map((floor) => {
      const kind = floor.fall ? undefined : kindOf(byId.get(floorOf(floor.id)) ?? floor);
      return kind === undefined ? floor : { ...floor, ground: kind };
    }),
  };
}
