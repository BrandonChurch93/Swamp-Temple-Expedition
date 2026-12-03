// The landing for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, the boat at its rest as a floor, the bow as the step onto the platform, and the machete
// and the lantern where they are found (src/walk/WALK.md, area 1: "Machete in the mooring post", "Lantern
// hooks"). The hands report the taking; the scene hands over where a hand reaches them. The scene draws the
// boat, so it sets off the cue of the start of the walk, the bow against the dock, at the bow (the lead's ruling
// of Dec 3, 2026, 5:08 AM MT: a cue is set off by the one who draws its source, at the source's place). It
// imports no drawing.
import type { Floor, Shape, System, Vec3, World } from '../../walk/contract.ts';
import { topOf, turned } from '../../walk/geometry.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, grown, groundOf, partOf, pointAt, shapeOf, thingOf, type UnitBuild } from '../area.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'landing';

export interface ToolBuild { verb: string; sizeM: number[]; fromTopM: number[]; reachM: number }
export interface LandingBuild extends UnitBuild { boatFloorPoint: number; tools: Record<string, ToolBuild> }

/**
 * `found`: for each tool of `units.landing.build.tools`, whether it is still where it is found, at the post.
 * `nudged`: whether the bow has met the dock in this walk, and the cue of the start has been set off.
 */
export interface LandingSlot { found: Record<string, boolean>; nudged: boolean }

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

/** Where a tool is while it is found: a box of its size, placed from the centre of the top of the mooring post. */
export function toolShape(sources: WalkSources, tool: string): Shape {
  const post = thingOf(sources, UNIT, 'post');
  const t = build(sources).tools[tool];
  const top = post.centre[1] + (post.size?.[1] ?? 0) / 2;
  return { kind: 'box', centre: [post.centre[0] + t.fromTopM[0], top + t.fromTopM[1], post.centre[2] + t.fromTopM[2]], size: [t.sizeM[0], t.sizeM[1], t.sizeM[2]], turnYDeg: post.turn_y_deg ?? 0 };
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

const found = (world: World, tools: Record<string, string>): Record<string, boolean> =>
  Object.fromEntries(Object.keys(build(world.sources).tools).map((tool) => [tool, tools[tool] === 'found']));

export const system: System<LandingSlot> = {
  name: UNIT,
  ground: (sources) => {
    const ground = groundOf(sources, UNIT);
    return { ...ground, floors: [...ground.floors, boatFloor(sources)] };
  },
  // The boat stands at its rest from the first tick (its drifting in is not built): a walk that starts in the
  // table's first state, before the walker's first act, has the bow meet the dock at its first tick, once.
  make: (at) => ({ found: found(at.world, at.table.tools), nudged: at.table.at !== at.world.table.first }),
  step: (slot, tick) => {
    if (!slot.nudged) for (const cue of tick.world.table.start.cues) tick.cue(cue, bowPoint(tick.world.sources));
    const now = found(tick.world, tick.table().tools);
    return slot.nudged && Object.keys(now).every((tool) => now[tool] === slot.found[tool]) ? slot : { found: now, nudged: true };
  },
};

export const reach: ReachOf<LandingSlot> = (slot, world) => {
  const post = thingOf(world.sources, UNIT, 'post');
  return Object.entries(build(world.sources).tools)
    .filter(([tool]) => slot.found[tool])
    .map(([tool, t]) => ({ unit: UNIT, part: partOf(UNIT, post.name), verb: t.verb, thing: tool, by: 'hands' as const, shape: grown(toolShape(world.sources, tool), t.reachM) }));
};
