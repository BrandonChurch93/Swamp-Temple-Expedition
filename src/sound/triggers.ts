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
//   `at its end` (A19). "the bed starts at the event that the wave has passed the boat, or at the state escape.away
//   if a walk reaches that first, and holds to the end of the walk." Once it holds it holds: the caller keeps what
//   this file gives back and hands it in at the next tick.
//
// Sums alone: nothing is played, no clock of the machine is read, no chance is drawn, and no number is held here.
import { BEDS, BED_ASKS, type Bed } from './beds.ts';

/** The row of the table of beds whose units are the outside: the one list. */
export const OUTSIDE_BED = 'A01';
/** The states from which A06 runs in the escape, in their order: the walk's own ids (src/walk/areas/09-escape.ts). */
export const BOAT_STATES: readonly string[] = ['escape.flight', 'escape.boat', 'escape.away'];
/** The state at which A19 starts where no walk has heard the wave pass before it. */
export const END_STATE = 'escape.away';
/** The words with which the walk's table begins the row of the wave that has passed the boat (the same file, its mechanism of the wave). */
export const WAVE_PASSED = 'the wave has passed the boat';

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

/** A row of a mechanism of the walk's table, as far as this file reads it. */
export interface WaveRow { changes: string; cues?: readonly string[]; cuesLater?: true }

/**
 * The cue the escape gives at the moment the wave has passed the boat: the one cue of the one row of the walk's
 * table whose words begin with WAVE_PASSED and whose cues the unit's system gives later. None, or more than one, is
 * refused: nothing is picked by a guess.
 */
export function wavePassedCue(mechanisms: readonly WaveRow[]): string {
  const rows = mechanisms.filter((m) => m.cuesLater === true && m.changes.startsWith(WAVE_PASSED));
  if (rows.length !== 1) throw new Error(`the walk's table has ${rows.length} rows of a wave that has passed the boat; the bed of the end waits for the one`);
  const cues = rows[0].cues ?? [];
  if (cues.length !== 1) throw new Error(`the row of the wave that has passed the boat names ${cues.length} cues; the bed of the end waits for the one`);
  return cues[0];
}

/**
 * Whether the bed of the end holds after a tick: it held before; or a cue of this tick is the wave's that has passed
 * the boat; or the walker stands at the state after the last look back. It never ends.
 */
export function atTheEnd(held: boolean, stands: Stands, cues: readonly string[], passedCue: string): boolean {
  if (typeof passedCue !== 'string' || passedCue === '') throw new Error('the cue of the wave that has passed the boat is not handed in');
  return held || stands.at === END_STATE || cues.includes(passedCue);
}

/** What the walk gives at a tick, for the words the beds wait for. */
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
