// The side room (area 7a): the passage up out of the water and the cell with the journal. The journal is read by a
// hand that closes on it where it lies on the raised slab; the folder reports the reading, and the walk's table
// keeps which way the walker came. The cell is one shape and stands as the place of each state that leads into it.
import type { Place, TickContext } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import type { WalkTable } from '../../walk/types.ts';
import { areaOf, boundsOf, boxBetween, journalHand, walkedInto } from '../logrun/blockout.ts';
import { goneMechanism, goneReach, goneSystem, type GoneSlot } from '../logrun/takes.ts';

export const UNIT = 'sideroom';

/** The places of the table's states: the whole of the side room, once for each state a going leads into. */
export function placesOf(sources: WalkSources, table: WalkTable): Place[] {
  const b = boundsOf(areaOf(sources, UNIT));
  return walkedInto(table, sources, UNIT).map((state) => ({ state: state.id, shape: boxBetween(b.min, b.max) }));
}

export type SideRoomSlot = GoneSlot;
export const mechanism = goneMechanism(UNIT);
export const system = { ...goneSystem(UNIT, placesOf), journalGrip };
/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach = goneReach(UNIT);

/** Reading doesn't consume the reach. Later grips use it without reporting a second read. */
export function journalGrip(tick: TickContext) {
  const room = tick.before.slots[UNIT] as SideRoomSlot | undefined;
  if (!room || !Array.isArray(room.gone)) return;
  const book = reach(room, tick.world).find((r) => r.verb === 'read' && r.thing === 'journal');
  return book && journalHand(tick, book.shape);
}
