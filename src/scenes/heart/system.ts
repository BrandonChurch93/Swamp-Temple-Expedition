// The heart (area 8): the steps up, the round chamber under the tree, the altar. The roots round the idol stand
// until the machete cuts them and are gone from then on; the slot keeps the tick of that cut, so that the cut
// pieces of the made roots fall from it (./roots.ts). The idol stands on the altar until the hands take it:
// that act is the hands' folder's to report (the lead's ruling of Dec 3, 2026, 2:43 AM MT), and from the state
// the table then hands over the idol is no longer drawn here.
import type { Place, System } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import type { WalkTable } from '../../walk/types.ts';
import { areaOf, boundsOf, buildOf, span, walkedInto } from '../logrun/blockout.ts';
import { goneMechanism, goneReach, goneSystem, type GoneSlot } from '../logrun/takes.ts';
import { ROOTS } from './roots.ts';
import { gritNext, gritOff } from '../escape/grit.ts';
import { rattleNext, rattleOff } from '../escape/shudder.ts';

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

/** The heart's slot: what is gone, and the tick at which the roots round the idol were cut, where this slot saw the cut (the cut pieces fall from that tick: ./roots.ts). */
export type HeartSlot = GoneSlot & { cutAt?: number };
export const mechanism = goneMechanism(UNIT);

const plain = goneSystem(UNIT, placesOf);

/** The slot with the tick of the roots' cut: set at the tick the roots go, and kept from then on. */
function withCut(slot: HeartSlot, before: HeartSlot, tick: number): HeartSlot {
  if (ROOTS === undefined || !slot.gone.includes(ROOTS)) return slot;
  if (!before.gone.includes(ROOTS)) return { ...slot, cutAt: tick };
  return before.cutAt === undefined || slot.cutAt === before.cutAt ? slot : { ...slot, cutAt: before.cutAt };
}

/** The heart's system: the plain one of ../logrun/takes.ts, and with it the tick of the roots' cut in the slot. The table's states, the reports, the shapes and the set-back are the plain system's. */
export const system: System<HeartSlot> = {
  ...plain,
  // With the mark of the escape's shudder while the heart's named things rattle (../escape/shudder.ts); a set-back takes the mark away.
  // And with the marks of the bursts of grit that fall in the heart (../escape/grit.ts); a set-back takes them away as well.
  step: (before, tick) => gritNext(rattleNext(withCut(plain.step(before, tick), before, tick.tick), before, UNIT, tick), UNIT, tick),
  putBack: (slot, back) => gritOff(rattleOff(withCut(plain.putBack!(slot, back), slot, back.tick))),
};
/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach = goneReach(UNIT);
