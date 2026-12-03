// The shapes a hand or a tool can reach in the scenes, each with the verb and the thing of the table's row
// (the lead's ruling of Dec 3, 2026, 2:43 AM MT, point 2). A scene exports them here.
// Each unit's `system.ts` may export `reach(slot, world, at)`: what can be reached as its slot stands and where
// the table stands (`at`, the id of its state; a unit that needs only its slot leaves it unread). A shape is
// in the layout's frame, in metres; a point is in reach where `within(shape, point)` of ./area.ts holds.
//
// WHO REPORTS WHAT (the same ruling, point 1). The scene reports the acts on its own mechanisms: `cut`, `fit`,
// `turn`. The hands report the acts of gripping: `take`, `stow`, `hold`, `set down`, `pick up`, `let go`. A row
// here says who by its `by`: 'scene' is reported by the unit's own system and is given for the hands to know
// (a hand that lets go of a thing inside such a shape reports no `let go`); 'hands' is the hands' to report.
// The three things that are found in the near half (the machete, the lantern, the disc) have no row here: they
// are taken by the hands' own measure from where the hands have them (the lead's ruling of Dec 3, 2026, 6:01 AM MT).
import type { Shape, World, WorldState } from '../walk/contract.ts';

export interface Reach {
  /** The unit whose scene hands it in. */
  unit: string;
  /** The part of the thing that is reached, as its stand-in carries it. */
  part: string;
  /** The verb and the thing of the table's row. */
  verb: string;
  thing: string;
  /** Who reports the act to the table. */
  by: 'scene' | 'hands';
  shape: Shape;
}

export type ReachOf<S = unknown> = (slot: S, world: World, at?: string) => Reach[];

const found = import.meta.glob<{ reach?: ReachOf }>('./*/system.ts', { eager: true });

/** Everything within the scenes that a hand or a tool can reach as the state stands, in the order of the folders. */
export function reachAt(world: World, state: WorldState): Reach[] {
  return Object.keys(found).sort().flatMap((path) => {
    const unit = path.split('/')[1];
    const reach = found[path].reach;
    return reach && unit in state.slots ? reach(state.slots[unit], world, state.walker.table.at) : [];
  });
}
