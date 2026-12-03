// The crossing for the walk (src/walk/HANDING-IN.md): its bed, solids, water and places from world/layout.json,
// the way of steps down off the broken end, the fall into the water beside it, and the stone disc where it
// lies in the shallows (src/walk/WALK.md, area 2a). The hands draw the disc and take it by their own measure; the
// scene keeps only whether the table has it still found, and hands over no shape for it (the lead's ruling of
// Dec 3, 2026, 6:01 AM MT). It imports no drawing.
import type { System, World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { allSetBacks, allStates } from '../../walk/table.ts';
import { buildOf, groundOf, type UnitBuild } from '../area.ts';

export const UNIT = 'crossing';

/** What the scene says to the walk when it asks for the set-back. */
export const FALL = 'a fall off the broken end';

export interface CrossingBuild extends UnitBuild { disc: { tool: string; verb: string } }

export interface CrossingSlot {
  /** The stone disc lies in the shallows, where the layout has it. */
  disc: boolean;
}

const build = (sources: WalkSources) => buildOf<CrossingBuild>(sources, UNIT);

const fallStates = new WeakMap<object, Set<string>>();

/** The states in which a fall is the crossing's: the obstacle of its set-back and the state that set-back returns to. */
export function statesOfTheFall(world: World): Set<string> {
  let states = fallStates.get(world.table);
  if (!states) {
    const units = new Map(allStates(world.table).map((s) => [s.id, s.unit]));
    states = new Set(allSetBacks(world.table).filter((row) => row.obstacle.some((s) => units.get(s) === UNIT)).flatMap((row) => [...row.obstacle, row.to]));
    fallStates.set(world.table, states);
  }
  return states;
}

export const system: System<CrossingSlot> = {
  name: UNIT,
  ground: (sources) => groundOf(sources, UNIT),
  make: (at) => ({ disc: at.table.tools[build(at.world.sources).disc.tool] === 'found' }),
  step: (slot, tick) => {
    // A drop of more than a step is a fall: off the broken end, or off the side of the way down.
    const dropped = tick.before.walker.feet[1] - tick.walker.feet[1];
    if (dropped > tick.world.sources.config.walk.build.stepRiseM + 1e-6 && statesOfTheFall(tick.world).has(tick.table().at)) tick.setBack(FALL);
    const disc = tick.table().tools[build(tick.world.sources).disc.tool] === 'found';
    return disc === slot.disc ? slot : { disc };
  },
};
