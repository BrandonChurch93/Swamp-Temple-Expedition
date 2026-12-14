// Which bed runs in which area (kit/12-SOUND.md, 8. In the world, the table "Beds by area"), and how beds cross over
// at the edge of two areas. "Each area plays the beds the table gives it, all at once, each of a different length,
// so the pattern does not come round. A bed the list calls placed plays from its place; the others are everywhere in
// their area. Beds cross over at the edges of areas with no cut."
//
// THE TABLE below is the kit's table, copied row for row: the bed's id and name, the list's words, and the words
// after "Units:" as they stand. tests/sound/beds.test.ts reads the kit's file and holds every row of this table
// against the kit's words, so the two cannot drift apart unseen.
//
// What the kit's words make a bed wait for is kept as the kit's own words (`asks`), and whether that holds at a
// moment is HANDED IN by the caller: this file does not decide what "outside" is, when the walker's head is under,
// when the walker reaches the boat, or when the escape is at its end. A word asked for and not handed in is
// refused, never guessed.
//
// Sums and one table: nothing is played, no clock of the machine is read, no chance is drawn, and the one number
// (how wide a cross-over is) is an argument.

/** Where a bed plays from: its own place in the area, the lantern, or everywhere in its area. */
export type BedFrom = 'its place' | 'the lantern' | 'everywhere in its area';

export interface Bed {
  id: string;
  name: string;
  /** The list's words, as the kit's table has them, up to "Units:". */
  words: string;
  /** The kit's words after "Units:", as they stand. */
  unitsWords: string;
  /** The units those words name, in their order. */
  units: readonly string[];
  from: BedFrom;
  /** What the kit's words make the bed wait for, by unit: the kit's own words. A unit not named here waits for nothing. */
  asks: Readonly<Record<string, string>>;
}

/** The unit that is no area: what it carries goes with the walker (the lantern's beds). */
export const CARRIED_UNIT = 'hands';

/** The words the table's rows wait for. Whether each holds is the caller's to hand in. */
export const BED_ASKS = Object.freeze({
  outside: 'outside',
  headUnder: 'Head under',
  atTheBoat: 'at the causeway, where the walker reaches it',
  atTheEnd: 'at its end',
} as const);

const row = (id: string, name: string, words: string, unitsWords: string, units: readonly string[], from: BedFrom, asks: Record<string, string> = {}): Bed =>
  Object.freeze({ id, name, words, unitsWords, units: Object.freeze([...units]), from, asks: Object.freeze({ ...asks }) });

const OUTSIDE = ['landing', 'boardwalk', 'crossing', 'causeway', 'gate'] as const;
const INSIDE = ['logrun', 'roots', 'flooded', 'sideroom', 'heart'] as const;
const OUTSIDE_WORDS = '`landing`, `boardwalk`, `crossing`, `causeway`, `gate`';
const INSIDE_WORDS = '`logrun`, `roots`, `flooded`, `sideroom`, `heart`';

/** The kit's table, kit/12-SOUND.md rows 155 to 173. */
export const BEDS: readonly Bed[] = Object.freeze([
  row('A01', 'Swamp at dusk', 'Frogs and insects in chorus, steady and wide, no single call standing out. Outside, all the way to the gate. Two takes joined into one long bed.', OUTSIDE_WORDS, OUTSIDE, 'everywhere in its area'),
  row('A02', 'Insect layer', 'Crickets and katydids, higher and closer. Outside, over A01.', OUTSIDE_WORDS, OUTSIDE, 'everywhere in its area'),
  row('A03', 'Canopy air', 'Light wind through leaves and hanging moss. Outside.', OUTSIDE_WORDS, OUTSIDE, 'everywhere in its area'),
  row('A04', 'Water on wood', 'Slow lapping against posts, planks and roots. Placed at the dock, the boardwalk and the causeway edge.', '`landing`, `boardwalk`, `causeway`', ['landing', 'boardwalk', 'causeway'], 'its place'),
  row('A05', 'Open water', 'Soft surface movement all round you. The crossing.', '`crossing`', ['crossing'], 'everywhere in its area'),
  row('A06', 'Boat hull', 'Water slapping under a flat wooden hull. Placed at the boat.', '`landing`, and `escape` at the causeway, where the walker reaches it', ['landing', 'escape'], 'its place', { escape: BED_ASKS.atTheBoat }),
  row('A07', 'Lantern flame', 'Soft hiss of an oil lantern, close. On the lantern, always.', '`hands`, everywhere', [CARRIED_UNIT], 'the lantern'),
  row('A08', 'Insects at the lantern', 'A small swarm circling the glass. On the lantern, outside.', '`hands`, outside', [CARRIED_UNIT], 'the lantern', { [CARRIED_UNIT]: BED_ASKS.outside }),
  row('A09', 'Temple air', 'Big wet stone rooms, slow air, no events. Inside.', INSIDE_WORDS, INSIDE, 'everywhere in its area'),
  row('A10', 'Drips', 'Irregular drips in a stone chamber. Inside, placed.', INSIDE_WORDS, INSIDE, 'its place'),
  row('A11', 'Log run ropes', 'Thick ropes and timber creaking under load. Placed in the log run.', '`logrun`', ['logrun'], 'its place'),
  row('A12', 'Flooded room', 'Water lapping on stone walls, hollow. The flooded room.', '`flooded`', ['flooded'], 'everywhere in its area'),
  row('A13', 'Under the water', 'Muffled pressure, slow low movement, a few bubbles. Head under.', '`crossing`, `flooded`', ['crossing', 'flooded'], 'everywhere in its area', { crossing: BED_ASKS.headUnder, flooded: BED_ASKS.headUnder }),
  row('A14', 'The heart', 'Open roof, evening air, the leaves of the great tree high above. The heart.', '`heart`', ['heart'], 'everywhere in its area'),
  row('A15', 'Flood roar', 'A great volume of water rushing through stone corridors. The escape.', '`escape`', ['escape'], 'everywhere in its area'),
  row('A16', 'Rising water', 'Churning water close around the legs. The escape.', '`escape`', ['escape'], 'everywhere in its area'),
  row('A17', 'Collapse rumble', 'Deep continuous rumble with grit falling. The escape.', '`escape`', ['escape'], 'everywhere in its area'),
  row('A18', 'Falling grit', 'Grit and dust pouring from the ceiling. The escape, placed.', '`escape`', ['escape'], 'its place'),
  row('A19', 'After', 'Night swamp settling, disturbed water going calm. The last look back.', '`escape`, at its end', ['escape'], 'everywhere in its area', { escape: BED_ASKS.atTheEnd }),
]);

/** Where the walker is, for the beds: the unit of the area, and which of the kit's words hold there now (by the words themselves). */
export interface BedState { unit: string; holds: Readonly<Record<string, boolean>> }

/**
 * The beds that run for a walker in an area, in the table's order: those the table gives the area's unit and those
 * that go with the walker, each only while the words it waits for hold. A word a row waits for that the caller did
 * not hand in is refused.
 */
export function bedsFor(state: BedState, beds: readonly Bed[] = BEDS): Bed[] {
  if (typeof state.unit !== 'string' || state.unit === '') throw new Error('the unit of the area is not handed in');
  if (state.unit === CARRIED_UNIT) throw new Error(`\`${CARRIED_UNIT}\` is no area: its beds go with the walker`);
  const out: Bed[] = [];
  for (const bed of beds) {
    const unit = bed.units.includes(CARRIED_UNIT) ? CARRIED_UNIT : bed.units.includes(state.unit) ? state.unit : null;
    if (unit === null) continue;
    const ask = bed.asks[unit];
    if (ask !== undefined) {
      const holds = Object.prototype.hasOwnProperty.call(state.holds, ask) ? state.holds[ask] : undefined;
      if (typeof holds !== 'boolean') throw new Error(`the bed ${bed.id} waits for ${JSON.stringify(ask)}, and whether that holds is not handed in`);
      if (!holds) continue;
    }
    out.push(bed);
  }
  return out;
}

/** How far the walker is through a cross-over, and the shares of the area left and of the area entered. */
export interface Cross { share: number; leaving: number; entering: number }

/**
 * The cross-over at the edge of two areas, by the law of equal power (the two shares squared sum to 1, so two unlike
 * beds crossed keep one loudness). `pastEdgeM` is how far the walker is past the edge into the next area (under 0:
 * still before it); the cross-over is `crossM` wide, half on each side of the edge. With a width of 0 it is a step
 * at the edge.
 */
export function crossAt(pastEdgeM: number, numbers: { crossM: number }): Cross {
  if (typeof numbers.crossM !== 'number' || !Number.isFinite(numbers.crossM) || numbers.crossM < 0) throw new Error('the cross-over: the number `crossM` is not handed in, or is under 0');
  if (typeof pastEdgeM !== 'number' || !Number.isFinite(pastEdgeM)) throw new Error('how far past the edge is no number');
  const share = numbers.crossM === 0 ? (pastEdgeM >= 0 ? 1 : 0) : Math.min(1, Math.max(0, pastEdgeM / numbers.crossM + 1 / 2));
  return { share, leaving: Math.cos((share * Math.PI) / 2), entering: Math.sin((share * Math.PI) / 2) };
}

/**
 * The share of each bed through a cross-over: a bed of both areas runs on whole, with no dip; a bed of the area
 * left goes out; a bed of the area entered comes in. In the table's order of the two lists, each bed once.
 */
export function bedShares(leaving: readonly Bed[], entering: readonly Bed[], cross: Cross): { id: string; share: number }[] {
  const inLeaving = new Set(leaving.map((b) => b.id));
  const inEntering = new Set(entering.map((b) => b.id));
  const out: { id: string; share: number }[] = [];
  for (const bed of leaving) out.push({ id: bed.id, share: inEntering.has(bed.id) ? 1 : cross.leaving });
  for (const bed of entering) if (!inLeaving.has(bed.id)) out.push({ id: bed.id, share: cross.entering });
  return out;
}
