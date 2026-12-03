// The heart (area 8): the steps up, the round chamber under the tree, the altar. The roots round the idol stand
// until the machete cuts them and are gone from then on. The idol stands on the altar until the hands take it:
// that act is the hands' folder's to report (the lead's ruling of Dec 3, 2026, 2:43 AM MT), and from the state
// the table then hands over the idol is no longer drawn here.
import type { Place } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import type { WalkTable } from '../../walk/types.ts';
import { areaOf, boundsOf, buildOf, span, walkedInto } from '../logrun/blockout.ts';
import { goneMechanism, goneReach, goneSystem, type GoneSlot } from '../logrun/takes.ts';

export const UNIT = 'heart';

/** The heart's own numbers of the config (`units.heart.build`). */
const HEART_KEYS = ['altarPlaceFromShare'] as const;

/**
 * The places of the table's states that a going leads into, in the order of the way in: the last is at the altar,
 * from the share of the way between the last two points of the layout's path that the config gives
 * (`units.heart.build.altarPlaceFromShare`) on; the others share what lies before it.
 */
export function placesOf(sources: WalkSources, table: WalkTable): Place[] {
  const area = areaOf(sources, UNIT);
  const b = boundsOf(area);
  const [before, last] = area.path.slice(-2).map((x) => x.p[2]);
  const into = walkedInto(table, sources, UNIT);
  const split = before + (last - before) * buildOf(sources, UNIT, HEART_KEYS).altarPlaceFromShare;
  return into.map((state, i) => ({ state: state.id, shape: i === into.length - 1 ? span(area, split, b.min[2]) : span(area, b.max[2], split) }));
}

export type HeartSlot = GoneSlot;
export const mechanism = goneMechanism(UNIT);
export const system = goneSystem(UNIT, placesOf);
/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach = goneReach(UNIT);
