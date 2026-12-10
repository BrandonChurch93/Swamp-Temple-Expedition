// The made stone of the gate: the things of world/layout.json that the bake lays as stone (the temple front's
// tiers, top blocks, jambs, lintel and the wall above it, the forecourt's paving and the sill; kit/03-METHOD.md,
// The places and Hero things: by Blender script; and with them, since the same day, the two trunks in the fog
// beside the front, two files of bark that the same run writes into the same table), a first built pass in place of their grey stand-ins (the lead's
// note n2500 of Dec 4, 2026, 2:38 PM MT). The bake's table names one made file for each such thing, under the
// thing's own part id; each file stands in the layout's own frame, inside its thing's box, so it is drawn with no
// turn at the layout's origin. The files lie in the folder of the table that the config names
// (`units.gate.build.stone.models`), a smaller set of the same files in the folder of the table that
// `units.gate.build.stone.files` names for a tier, both written by the script that the recipe beside the bake
// names (`stone.test.ts` holds this file's import to the config's path). The page draws a thing as its made file
// where this folder's `parts.json` names that file in the part's row; a made file whose row does not name it is
// not handed in, and its thing keeps its stand-in (the lead's note of Dec 3, 2026, 6:45 PM MT, point 2: no row is
// written before the page draws its part). The stone is the walk's solid and floor as the layout has it
// (src/scenes/area.ts): no point and no solid moves. Nothing here is judged: his eye judges.
// With them stands the front's dressing: the roots and the moss over the edges of the tiers, one made file that
// is no thing of the layout (the table names it under `dressing` too, with its box and what it keeps clear of).
// No point and no solid moves for it, it carries no state, is never cut and stops nobody; it has no stand-in.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import table from '../../../public/models/gate/stone/models.json';
import rows from './parts.json';

/** One row of the bake's table: a part and its made file. */
export interface Made { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string }

/** One part of the dressing as the bake built it: its id and name, the layout's solid it clings to, the things it keeps clear of, and its box in the layout's frame, in metres. */
export interface Dressed { part: string; name: string; at: string; clearOf: string[]; min: number[]; max: number[] }

/** The bake's table of the made stone: the unit, a made file for each thing it laid and for each part of the dressing, and where each part of the dressing lies. A thing in pieces (the vines over the door: one file whole, one cut) is not among them; `./vines.ts` reads its rows. */
export const bake: { unit: string; parts: Made[]; triangles: number; dressing: Dressed[] } = { ...table, parts: (table.parts as (Made & { piece?: string })[]).filter((row) => row.piece === undefined) };

/** The unit's keys of the config that name the made stone: the full set's table, and a smaller set's table by the name of its tier. */
export type StoneBuild = UnitBuild & { stone: { models: string; files?: Record<string, string> } };

/** The folder a table lies in, from the root of the repo: the files a table names lie beside it. */
const folderOf = (tablePath: string): string => tablePath.slice(0, tablePath.lastIndexOf('/'));

/** The rows of the bake's table that a list of parts hands in: those whose part's row names the made file among the files it is made of. */
export const handedInBy = (list: { parts: readonly { id: string; madeOf: { files: readonly string[] } }[] }, made: readonly Made[] = bake.parts): Made[] =>
  made.filter((m) => list.parts.some((row) => row.id === m.part && row.madeOf.files.some((f) => f.endsWith(`/${m.file}`))));

/** The made files that the page draws: the rows of the bake's table that this folder's `parts.json` hands in. */
export const handedIn: Made[] = handedInBy(rows);

/**
 * True where a part's row reads stand-in in a list of parts: this folder's `parts.json`, the rows that
 * `parts/PARTS.json` is written from. A made file that the page draws for such a part carries the flag of a
 * stand-in (`BuiltModel.standIn`, src/core/draw.ts): the `standins` view marks it and the picture's flag counts
 * it, while the picture draws the file as before. No row's word is changed here: the word is the lead's (the
 * deputy's note n3641 of Dec 9, 2026, 7:40 PM MT). The word is the first state of `tools.parts.madeBy` in the
 * config; `stone.test.ts` holds the two together.
 */
export const readsStandIn = (part: string, list: { parts: readonly { id: string; state: string }[] } = rows): boolean =>
  list.parts.some((row) => row.id === part && row.state === 'stand-in');

/** The made files of a thing that moves (the round door, once its file is handed in): each drawn where the thing has moved to, its own place and the thing's way from its rest. Where the list holds no file under that part, nothing: the thing keeps its stand-in. */
export const carriedBy = (stone: readonly BuiltModel[], part: string, by: readonly number[]): BuiltModel[] =>
  stone.filter((model) => model.part === part).map((model) => ({ ...model, pose: { p: [model.pose.p[0] + by[0], model.pose.p[1] + by[1], model.pose.p[2] + by[2]], q: [...model.pose.q] } }));

const made = new WeakMap<WalkSources, BuiltModel[]>();

/** The made stone as the page draws it: each handed-in file under its thing's part id, at the layout's origin, with the same file of a smaller set for each tier the config names one for. */
export function stoneOf(sources: WalkSources): BuiltModel[] {
  let list = made.get(sources);
  if (!list) {
    const { stone } = buildOf<StoneBuild>(sources, bake.unit);
    list = handedIn.map((row) => ({
      is: 'model' as const, part: row.part, unit: bake.unit, standIn: readsStandIn(row.part), file: `${folderOf(stone.models)}/${row.file}`,
      files: Object.fromEntries(Object.entries(stone.files ?? {}).map(([tier, path]) => [tier, `${folderOf(path)}/${row.file}`])),
      pose: { p: [0, 0, 0], q: [...NO_TURN] },
    }));
    made.set(sources, list);
  }
  return list;
}
