// The landing for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, the boat at its rest as a floor, the bow as the step onto the platform, and the machete
// and the lantern where they are found (src/walk/WALK.md, area 1: "Machete in the mooring post", "Lantern
// hooks"). The hands report the taking; the scene hands over where a hand reaches them. It imports no drawing.
import type { Floor, Shape, System, World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, grown, groundOf, partOf, pointAt, shapeOf, thingOf, type UnitBuild } from '../area.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'landing';

export interface ToolBuild { verb: string; sizeM: number[]; fromTopM: number[]; reachM: number }
export interface LandingBuild extends UnitBuild { boatFloorPoint: number; tools: Record<string, ToolBuild> }

/** For each tool of `units.landing.build.tools`: whether it is still where it is found, at the post. */
export type LandingSlot = Record<string, boolean>;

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

const found = (world: World, tools: Record<string, string>): LandingSlot =>
  Object.fromEntries(Object.keys(build(world.sources).tools).map((tool) => [tool, tools[tool] === 'found']));

export const system: System<LandingSlot> = {
  name: UNIT,
  ground: (sources) => {
    const ground = groundOf(sources, UNIT);
    return { ...ground, floors: [...ground.floors, boatFloor(sources)] };
  },
  make: (at) => found(at.world, at.table.tools),
  step: (slot, tick) => {
    const now = found(tick.world, tick.table().tools);
    return Object.keys(now).every((tool) => now[tool] === slot[tool]) ? slot : now;
  },
};

export const reach: ReachOf<LandingSlot> = (slot, world) => {
  const post = thingOf(world.sources, UNIT, 'post');
  return Object.entries(build(world.sources).tools)
    .filter(([tool]) => slot[tool])
    .map(([tool, t]) => ({ unit: UNIT, part: partOf(UNIT, post.name), verb: t.verb, thing: tool, by: 'hands' as const, shape: grown(toolShape(world.sources, tool), t.reachM) }));
};
