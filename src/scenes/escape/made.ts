// What the escape has made by script, a first built pass in place of grey stand-ins (the lead's note n2500 of
// Dec 4, 2026, 2:38 PM MT): the block that falls from the roof of the hall of roots (kit/03-METHOD.md, Rooms that
// break: "the pieces are broken ahead of time by script in Blender: wall blocks, roof slabs") and the flat boat
// (kit/03-METHOD.md, Hero things: by Blender script). The bake's table names one made file for each such thing,
// under the thing's own part id; each file stands in the layout's own frame, inside its thing's box where the
// layout has it, so it is drawn with no turn, moved by what the escape has moved the thing from its place in the
// layout: the block up into the hole of the roof, down along its fall and lower with the room that goes down, the
// boat along its line. The files lie in the folder of the table that the config names
// (`units.escape.build.stone.models`), a smaller set of the same files in the folder of the table that
// `units.escape.build.stone.files` names for a tier, both written by the script that the recipe beside the bake
// names (`made.test.ts` holds this file's import to the config's path). The page draws a thing as its made file
// where this folder's `parts.json` names that file in the part's row; a made file whose row does not name it is
// not handed in, and its thing keeps its stand-in (the lead's note of Dec 3, 2026, 6:45 PM MT, point 2: no row is
// written before the page draws its part). The fall and the boat's way are the escape's own, stepped by
// ./system.ts: this file moves nothing. Nothing here is judged: his eye judges.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import table from '../../../public/models/escape/made/models.json';
import rows from './parts.json';

/** One row of the bake's table: a part and its made file. */
export interface Made { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string }

/** The bake's table of the made things: the unit, and a made file for each thing. */
export const bake: { unit: string; parts: Made[]; triangles: number } = table;

/** The unit's key of the config that names the made things (`stone`, the key the lead's note n2530 of Dec 4, 2026, 3:35 PM MT gives the escape; its table holds the boat too): the full set's table, and a smaller set's table by the name of its tier. */
export type MadeBuild = UnitBuild & { stone: { models: string; files?: Record<string, string> } };

/** The folder a table lies in, from the root of the repo: the files a table names lie beside it. */
const folderOf = (tablePath: string): string => tablePath.slice(0, tablePath.lastIndexOf('/'));

/** The rows of the bake's table that a list of parts hands in: those whose part's row names the made file among the files it is made of. */
export const handedInBy = (list: { parts: readonly { id: string; madeOf: { files: readonly string[] } }[] }, made: readonly Made[] = bake.parts): Made[] =>
  made.filter((m) => list.parts.some((row) => row.id === m.part && row.madeOf.files.some((f) => f.endsWith(`/${m.file}`))));

/** The made files that the page draws: the rows of the bake's table that this folder's `parts.json` hands in. */
export const handedIn: Made[] = handedInBy(rows);

/** The made file of one part as the page draws it, where a file is handed in for it: moved from its place in the layout by `by` metres, with the same file of a smaller set for each tier the config names one for. */
export function madeOf(sources: WalkSources, part: string, by: readonly number[] = [0, 0, 0]): BuiltModel | undefined {
  const row = handedIn.find((r) => r.part === part);
  if (!row) return undefined;
  const made = buildOf<MadeBuild>(sources, bake.unit).stone;
  const files = Object.fromEntries(Object.entries(made.files ?? {}).map(([tier, path]) => [tier, `${folderOf(path)}/${row.file}`]));
  return { is: 'model', part, unit: bake.unit, standIn: false, file: `${folderOf(made.models)}/${row.file}`, files, pose: { p: [by[0], by[1], by[2]], q: [...NO_TURN] } };
}
