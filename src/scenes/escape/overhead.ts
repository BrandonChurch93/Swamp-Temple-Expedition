// The roots overhead in the rooms of the escape: where the cue of the roots that whip and snap overhead (E10) is
// heard from (the lead's order EC-1 of Dec 14, 2026, rider 3: "only in a room whose parts hold roots overhead, at
// such a root's place; in a room with none, E10 has no event"; EC-3, U6: "Read the two bake tables, so that the
// places follow a new bake by themselves"). The two tables are the hall's and the log run's, read through those
// folders' own modules: a part of their dressing whose name says roots and whose box lies wholly over the eyes of
// a walker on the highest floor of the way out in its room. The heart and the flooded room have no table here,
// and so no such root and no such cue (EC-3, U4: "no E10 in the heart").
import type { WalkSources } from '../../walk/sources.ts';
import { kept } from '../logrun/blockout.ts';
import { dressed as logRunDressed } from '../logrun/dressing.ts';
import { bake as logRunBake } from '../logrun/stone.ts';
import { bake as hallBake } from '../roots/dressing.ts';
import { wayFloorOf } from './shudder.ts';

/** A part of a room's dressing that is roots overhead: its id and name in the bake's table, and its box in the layout's frame. */
export interface OverheadRoot { unit: string; part: string; name: string; min: readonly number[]; max: readonly number[] }

/** The two bake tables that are read: the unit of each, and the rows of its dressing. */
const TABLES: { unit: string; rows: readonly { part: string; name: string; min: number[]; max: number[] }[] }[] = [
  { unit: hallBake.unit, rows: hallBake.dressing },
  { unit: logRunBake.unit, rows: logRunDressed },
];

/** A name that says roots: the word root, roots, rootlet or rootlets, as a word of its own. */
export const saysRoots = (name: string): boolean => /\broot(let)?s?\b/i.test(name);

/** The roots overhead in a unit's room as the bake's table has them today: none for a unit with no table here. */
export function overheadRoots(sources: WalkSources, unit: string): OverheadRoot[] {
  return kept(sources, `escape/roots overhead/${unit}`, () => {
    const table = TABLES.find((t) => t.unit === unit);
    if (!table) return [];
    const eyes = wayFloorOf(sources, unit) + sources.config.walk.eyeHeightM;
    return table.rows.filter((row) => saysRoots(row.name) && row.min[1] > eyes).map((row) => ({ unit, part: row.part, name: row.name, min: row.min, max: row.max }));
  });
}
