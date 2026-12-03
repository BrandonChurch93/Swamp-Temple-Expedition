// The hall of roots (area 6): its ground, and what the machete and the lantern do in it. The thick roots, the thin
// roots across the hall and the webs at the far end stand in the way until their act of the table is taken, and are
// gone from then on: what was cut stays cut, through a set-back and in the escape. The murals are lit and stand.
// The spider and the acts on it are the creatures' folder's (the lead's ruling of Dec 3, 2026, 2:43 AM MT).
import type { Place } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { actsFrom } from '../../walk/step.ts';
import type { WalkTable } from '../../walk/types.ts';
import { areaOf, boundsOf, span, statesOf, withShared, type Thing } from '../logrun/blockout.ts';
import { placesOf as logRunPlaces } from '../logrun/system.ts';
import { goneMechanism, goneReach, goneSystem, takesOf, type GoneSlot } from '../logrun/takes.ts';
import { BY_WALKER } from '../logrun/words.ts';

export const UNIT = 'roots';

const nearFace = (parts: readonly Thing[]): number => Math.max(...parts.map((p) => p.solid.centre[2] + p.solid.size![2] / 2));
const farFace = (parts: readonly Thing[]): number => Math.min(...parts.map((p) => p.solid.centre[2] - p.solid.size![2] / 2));

/**
 * The places of the table's states that are places of their own and are walked into. The near end reaches from
 * the way in to the far face of the roots cut there; a state before a thing to cut reaches from there to that
 * thing's near face; the state at the way on lies behind the last thing cut.
 */
function ownPlaces(sources: WalkSources, table: WalkTable): Place[] {
  const area = areaOf(sources, UNIT);
  const b = boundsOf(area);
  const takes = takesOf(sources, table, UNIT).filter((t) => t.gone);
  const states = statesOf(table, sources, UNIT).filter((s) => s.place === undefined);
  const cutFrom = (state: string) => takes.find((t) => actsFrom(table, state).some((r) => r.by === BY_WALKER && r.verb === t.verb && r.thing === t.thing));
  const first = states[0];
  const nearEnd = cutFrom(first.id);
  if (!nearEnd || takes.length === 0) throw new Error('The hall of roots: the walk\'s table has no cut at its near end.');
  const places: Place[] = [{ state: first.id, shape: span(area, b.max[2], farFace(nearEnd.parts)) }];
  for (const state of states.slice(1)) {
    const walkedInto = table.areas.some((a) => a.acts.some((r) => r.to === state.id && r.by === BY_WALKER && r.thing === undefined));
    if (!walkedInto) continue;
    const cut = cutFrom(state.id);
    if (cut) places.push({ state: state.id, shape: span(area, farFace(nearEnd.parts), nearFace(cut.parts)) });
    else places.push({ state: state.id, shape: span(area, Math.min(...takes.map((t) => farFace(t.parts))), b.min[2]) });
  }
  return places;
}

/** The places of every state of the hall that is walked into: its own, those that share one, and the one back in the log run. */
export const placesOf = (sources: WalkSources, table: WalkTable): Place[] => withShared(table, sources, UNIT, ownPlaces(sources, table), logRunPlaces(sources, table));

export type RootsSlot = GoneSlot;
export const mechanism = goneMechanism(UNIT);
export const system = goneSystem(UNIT, placesOf);
/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach = goneReach(UNIT);
