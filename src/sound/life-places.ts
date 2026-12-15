// The places of the life of the swamp, as the voice is handed them (the lead's ruling SB-40 of Dec 14, 2026,
// point 7). The list itself stands in a file of its own, ./life-places.json: fifteen places and twelve cues of
// group L, each point the centre of a thing the layout names. This file makes of the list and of the layout what
// ./life.ts and ./voice.ts take:
//
// - WHERE A PLACE MAY SOUND FROM (point 7 (b)): "a place may sound only while the walker stands in its own area or
//   in an area the layout joins to it. A sound that has begun plays to its end." The areas the layout joins are read
//   from the layout's own rows of doors, both ways; a door of an area to itself joins nothing. No join is written in
//   the list or here.
// - RARE (point 7 (d)): "a cue the sound list calls rare ... sounds about a fifth as often at its place as a cue not
//   called rare would." The way is a weight of the cue, by lots. ./life.ts draws one lot of a place at each of its
//   times, every lot as likely as the next. Every cue of a place is given as many lots as the next; of the lots of
//   a rare cue one in `oneIn` names the cue and the others are silent (./life.ts, NO_SOUND). So a cue that is not
//   rare sounds as often as it did with no rare cue beside it, and a rare cue a fifth as often as it would: also
//   where it is the one cue of its place, and where both cues of a place are rare. A gap of the place's own would
//   have made the cue beside a rare one rare with it.
//
// THE LIST'S FILE HOLDS NAMES AND NUMBERS ALONE: the page loads it whole, so what it holds rides into the built
// site. The words that explain it stand beside it in ./life-places.notes.json, which nothing loads.
//
// Sums alone: nothing is played, no clock is read, no chance is drawn here, and no number is held here: the list
// holds its own, and the gap between two sounds is the config's.
import type { Vec3 } from '../walk/contract.ts';
import { NO_SOUND, type LifePlace } from './life.ts';
import list from './life-places.json';

/** A thing the layout names: the area it is named under, by the area's unit, and its name there. */
export interface NamedThing { area: string; name: string }
/** A row of the list. */
export interface ListedPlace {
  n: number;
  /** Its name, never used twice: the stream of its times is named by it. */
  name: string;
  /** The area it is counted to, by the area's unit. */
  area: string;
  /** The thing whose centre is the point. */
  thing: NamedThing;
  /** Where the point lies at a water's height: the water. */
  water?: NamedThing;
  p: readonly number[];
  cues: readonly string[];
}
export interface LifeList {
  rare: { cues: readonly string[]; oneIn: number };
  places: readonly ListedPlace[];
}
/** The list as it is written (./life-places.json). */
export const LIFE_LIST: LifeList = list;

/** What is read of an area of the layout: its unit and its rows of doors. */
export interface AreaJoins { unit: string; doors?: readonly { from_unit?: unknown; to_unit?: unknown }[] }

/** For each area of the layout, by its unit: the areas the layout joins to it by a door, either way, in the layout's order. */
export function joinedBy(areas: readonly AreaJoins[]): Map<string, string[]> {
  const joined = new Map<string, string[]>(areas.map((a) => [a.unit, []]));
  const join = (from: string, to: string): void => {
    const row = joined.get(from);
    if (row === undefined) throw new Error(`a door of the layout names the area ${JSON.stringify(from)}, which the layout does not have`);
    if (!row.includes(to)) row.push(to);
  };
  for (const area of areas) {
    for (const door of area.doors ?? []) {
      const { from_unit: from, to_unit: to } = door;
      if (typeof from !== 'string' || typeof to !== 'string') throw new Error(`a door of the area ${area.unit} does not say from which area to which it leads`);
      if (from === to) continue;
      join(from, to);
      join(to, from);
    }
  }
  return joined;
}

/** The lots of a place: every cue as many as the next; of a rare cue's lots one names it and the others are silent. */
export function lotsOf(cues: readonly string[], rare: { cues: readonly string[]; oneIn: number }): string[] {
  if (!Number.isInteger(rare.oneIn) || rare.oneIn < 1) throw new Error('the lots of life: `oneIn` is a whole number, 1 or more');
  if (!cues.some((cue) => rare.cues.includes(cue))) return [...cues];
  const lots: string[] = [];
  for (const cue of cues) {
    for (let lot = 0; lot < rare.oneIn; lot += 1) lots.push(rare.cues.includes(cue) && lot > 0 ? NO_SOUND : cue);
  }
  return lots;
}

/** The places as the voice takes them: each with its lots and the areas the walker may stand in for it to sound. */
export function lifeOf(areas: readonly AreaJoins[], from: LifeList = LIFE_LIST): LifePlace[] {
  const joined = joinedBy(areas);
  return from.places.map((place) => {
    const beside = joined.get(place.area);
    if (beside === undefined) throw new Error(`the place ${JSON.stringify(place.name)} is counted to the area ${JSON.stringify(place.area)}, which the layout does not have`);
    if (place.p.length !== 3 || !place.p.every((v) => typeof v === 'number' && Number.isFinite(v))) throw new Error(`the place ${JSON.stringify(place.name)} has no point of three numbers`);
    const p: Vec3 = [place.p[0], place.p[1], place.p[2]];
    return { name: place.name, p, cues: lotsOf(place.cues, from.rare), heardFrom: [place.area, ...beside] };
  });
}
