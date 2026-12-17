// The crossing for the walk (src/walk/HANDING-IN.md): its bed, solids, water and places from world/layout.json,
// the way of steps down off the broken end, and the fall into the water beside it (src/walk/WALK.md, area 2a).
// The stone disc that lies in the shallows is the hands' in every state: the hands draw it and take it by their
// own measure, and the scene keeps nothing of it and hands over no shape for it (the lead's rulings of Dec 3,
// 2026, 6:01 and 7:25 AM MT). Only the two passages in the water have state. No drawing.
import { stepBrush, type BrushSlot } from '../../walk/brush.ts';
import type { GroundKind, System, World } from '../../walk/contract.ts';
import { allSetBacks, allStates } from '../../walk/table.ts';
import { groundOf } from '../area.ts';
import { named, stepIds } from '../named.ts';

export const UNIT = 'crossing';
export { brushAt, type BrushSlot as CrossingSlot } from '../../walk/brush.ts';

/**
 * What the steps of the way down off the broken end are made of: the boardwalk's own broken boards, which slant into the
 * water there (the lead's note n2260 of Dec 4, 2026, 2:11 AM MT, point 2; kit/12-SOUND.md, Footsteps by surface: "Old planks.
 * Steps on wet boards. Dock and boardwalk."). The bed names no kind: he wades on it, and the depth of the water picks the row.
 */
export const STEPS: GroundKind = 'planks';

/** What the scene says to the walk when it asks for the set-back. */
export const FALL = 'a fall off the broken end';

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

export const system: System<BrushSlot> = {
  name: UNIT,
  ground: (sources) => {
    const steps = stepIds(sources, UNIT);
    return named(groundOf(sources, UNIT), (floor) => (steps.has(floor.id) ? STEPS : undefined));
  },
  make: () => null,
  step: (slot, tick) => {
    // A drop of more than a step is a fall: off the broken end, or off the side of the way down.
    const dropped = tick.before.walker.feet[1] - tick.walker.feet[1];
    if (dropped > tick.world.sources.config.walk.build.stepRiseM + 1e-6 && statesOfTheFall(tick.world).has(tick.table().at)) tick.setBack(FALL);
    return stepBrush(slot, tick);
  },
  putBack: (slot, back) => back.row.obstacle.includes('crossing.climb') ? null : slot,
};
