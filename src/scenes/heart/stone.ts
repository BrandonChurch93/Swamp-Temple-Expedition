// The made stone of the heart: the things of world/layout.json that the bake lays as stone (the steps up, the
// passage's walls, roof and landing, the round chamber's wall and paving, the two piers, the altar, the stepping
// slabs and the two fallen carved pieces; kit/03-METHOD.md, The places and Hero things: by Blender script; the
// two fallen pieces' rows name Scenery from the pictures, which is off, and whose named fallback is The places),
// and with them, since the same day, the giant tree's root flare and trunk, which the same run of the script
// writes into the same table (two files of bark, drawn by the same key; their rows keep their method too),
// a first built pass in place of their grey stand-ins (the lead's note n2500 of Dec 4, 2026, 2:38 PM MT). The
// bake's table names one made file for each such thing, under the thing's own part id; each file stands in the
// layout's own frame, inside its thing's box, so it is drawn with no turn at the layout's origin, and it goes
// down with the temple as the stand-ins do. The files lie in the folder of the table that the config names
// (`units.heart.build.stone.models`), a smaller set of the same files in the folder of the table that
// `units.heart.build.stone.files` names for a tier, both written by the script that the recipe beside the bake
// names (`stone.test.ts` holds this file's import to the config's path). The page draws a thing as its made file
// where this folder's `parts.json` names that file in the part's row; a made file whose row does not name it is
// not handed in, and its thing keeps its stand-in (the lead's note of Dec 3, 2026, 6:45 PM MT, point 2: no row is
// written before the page draws its part). The stone is the walk's solid and floor as the layout has it: no
// point and no solid moves. Nothing here is judged: his eye judges.
// With them, since take 2 of the tree (the lead's note n2590 of Dec 4, 2026, 5:14 PM MT, point 4a), stands the
// tree's dressing: the roots down its trunk and over the altar, one made file that is no thing of the layout (the
// table names it under `dressing` too). No point and no solid moves for it, it carries no state, is never cut and
// stops nobody; it has no stand-in, and it goes down with the temple as the tree does.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import table from '../../../public/models/heart/stone/models.json';
import rows from './parts.json';

/** One row of the bake's table: a part and its made file. */
export interface Made { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string }

/** One part of the dressing as the bake built it: its id and name, the layout's solid it clings to, the solids it keeps clear of, and its box in the layout's frame, in metres. */
export interface Dressed { part: string; name: string; at: string; clearOf: string[]; min: number[]; max: number[] }

/** The bake's table of the made stone: the unit, a made file for each thing it laid and for each part of the dressing, and where each part of the dressing lies. A thing in pieces (the roots round the idol: one file whole, one cut) is not among them; `./roots.ts` reads its rows. */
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

/** The made stone of one part as the page draws it, where a file is handed in for it: at the layout's origin, lower by what the temple took it down, with the same file of a smaller set for each tier the config names one for. */
export function stoneOf(sources: WalkSources, part: string, downM = 0): BuiltModel | undefined {
  const row = handedIn.find((r) => r.part === part);
  if (!row) return undefined;
  const { stone } = buildOf<StoneBuild>(sources, bake.unit);
  const files = Object.fromEntries(Object.entries(stone.files ?? {}).map(([tier, path]) => [tier, `${folderOf(path)}/${row.file}`]));
  return { is: 'model', part, unit: bake.unit, standIn: false, file: `${folderOf(stone.models)}/${row.file}`, files, pose: { p: [0, 0 - downM, 0], q: [...NO_TURN] } };
}

/** The dressing as the page draws it: each part of the table's `dressing` whose file is handed in, as the stone is drawn. */
export const dressingOf = (sources: WalkSources, downM = 0): BuiltModel[] =>
  bake.dressing.flatMap((d) => { const m = stoneOf(sources, d.part, downM); return m ? [m] : []; });
