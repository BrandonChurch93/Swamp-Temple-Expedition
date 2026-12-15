// Whether the words a bed waits for hold at a tick (src/sound/beds.ts, BED_ASKS: "whether that holds at a moment is
// HANDED IN by the caller"). This file is that caller's sums, by the lead's ruling of Dec 14, 2026, 3:57 PM MT:
//
//   `outside` (A08). "Outside means: the unit of the state the walker stands at, or its room where the row has one,
//   is a unit of A01. Take that from the one list A01 uses, not from a second copy, so that the two cannot drift
//   apart." The list is read from the table of beds itself (BEDS), from the row of A01.
//
//   `Head under` (A13). "the walk's own field with its band": the walker's `headUnder`, as the walk sets it.
//
//   `at the causeway, where the walker reaches it` (A06). "From the state escape.flight on, through escape.boat and
//   escape.away, placed at the boat's place of that tick; at the landing as built." The three states are named below
//   by their ids in the walk's table; the place is handed in.
//
//   `at its end` (A19), and the other beds of the escape (A15 to A18). The lead's ruling of Dec 14, 2026 (SB-12, row
//   12), which takes the place of the earlier one for A19: "the escape's five beds: by the walk, not by the unit
//   alone. The kit's table names the unit; the walk's rows (src/walk/areas/09-escape.ts rows 130 to 132) name the
//   acts at which each bed begins and ends, and they are the nearer word: Flood roar, Rising water and Falling grit
//   from take to squeeze; Collapse rumble from take to look; After from look to the end. Build that where the state
//   the voice is handed shows those acts; for an act it does not show, tell me which, and that bed runs by the unit
//   until I rule."
//   A bed row of the walk's table names the act the bed starts at and the acts that end it. The state shows an act
//   by where the walker stands: an act leads from one state of the table to another. So a bed runs while the walker
//   stands at a state the walk comes to after the act it starts at (the state that act leads to, and every state the
//   table's acts lead on to from there), and not at one it comes to after an act that ends it. That needs no memory
//   of the ticks before: a voice begun in the middle of a walk gives the same beds.
//
// Sums alone: nothing is played, no clock of the machine is read, no chance is drawn, and no number is held here.
import { BEDS, BED_ASKS, type Bed } from './beds.ts';

/** The row of the table of beds whose units are the outside: the one list. */
export const OUTSIDE_BED = 'A01';
/** The states from which A06 runs in the escape, in their order: the walk's own ids (src/walk/areas/09-escape.ts). */
export const BOAT_STATES: readonly string[] = ['escape.flight', 'escape.boat', 'escape.away'];
/** Where the walker stands, as the walk's table has the state: its id, its unit, and its room where the row has one. */
export interface Stands { at: string; unit: string; room?: string }

/** The units that are outside: the units of the row of A01, read from the table handed in. */
export function outsideUnits(beds: readonly Bed[] = BEDS): readonly string[] {
  const row = beds.find((b) => b.id === OUTSIDE_BED);
  if (!row) throw new Error(`the table of beds has no row ${OUTSIDE_BED}: what is outside is read from it`);
  return row.units;
}

/** Whether the walker stands outside: the room of his state where the row has one, else its unit, is a unit of A01. */
export function isOutside(stands: Stands, beds: readonly Bed[] = BEDS): boolean {
  if (typeof stands.unit !== 'string' || stands.unit === '') throw new Error('the unit of the state is not handed in');
  return outsideUnits(beds).includes(stands.room ?? stands.unit);
}

/** Whether A06 runs in the escape: the walker stands at the flight where the boat waits, in the boat, or after the last look back. */
export function atTheBoat(stands: Stands): boolean {
  return BOAT_STATES.includes(stands.at);
}

/** An act of the walk's table, as far as this file reads it: its id, and the two states it leads between. */
export interface ActOf { id: string; from: string; to: string }
/** A bed row of the walk's table: the cue of the bed, the act it starts at, and the acts that end it. */
export interface WalkBedRow { cue: string; starts: string; ends: readonly string[] }

/** The states the walk comes to after an act: the state it leads to, and every state the table's acts lead on to from there. */
export function statesAfter(act: string, acts: readonly ActOf[]): Set<string> {
  const first = acts.find((a) => a.id === act);
  if (!first) throw new Error(`the walk's table has no act ${act}`);
  const seen = new Set<string>([first.to]);
  const open = [first.to];
  while (open.length > 0) {
    const at = open.pop()!;
    for (const a of acts) if (a.from === at && !seen.has(a.to)) { seen.add(a.to); open.push(a.to); }
  }
  return seen;
}

/** The states at which a bed runs by its row of the walk's table: after the act it starts at, and not after an act that ends it. */
export function runsAtOf(row: WalkBedRow, acts: readonly ActOf[]): Set<string> {
  const runs = statesAfter(row.starts, acts);
  for (const end of row.ends) for (const state of statesAfter(end, acts)) runs.delete(state);
  return runs;
}

/**
 * Whether a bed runs where the walker stands, by the walk's own row for it. A bed the walk's rows were not handed
 * in for runs by the unit alone (the ruling: "that bed runs by the unit until I rule").
 */
export function runsByTheWalk(bed: string, stands: Stands, runsAt: ReadonlyMap<string, ReadonlySet<string>>): boolean {
  const at = runsAt.get(bed);
  return at === undefined || at.has(stands.at);
}

/** What the walk gives at a tick, for the words the beds wait for. `atTheEnd`: the bed of the end runs by its row of the walk (runsByTheWalk). */
export interface BedFacts { stands: Stands; headUnder: boolean; atTheEnd: boolean }

/** The words the beds wait for, each with whether it holds: what `bedsFor` (./beds.ts) is handed as `holds`. */
export function bedHolds(facts: BedFacts, beds: readonly Bed[] = BEDS): Record<string, boolean> {
  return {
    [BED_ASKS.outside]: isOutside(facts.stands, beds),
    [BED_ASKS.headUnder]: facts.headUnder === true,
    [BED_ASKS.atTheBoat]: atTheBoat(facts.stands),
    [BED_ASKS.atTheEnd]: facts.atTheEnd === true,
  };
}
