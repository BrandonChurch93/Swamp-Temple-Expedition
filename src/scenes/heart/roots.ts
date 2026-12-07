// The roots round the idol as made files (kit/03-METHOD.md, The hands and the tools, Using: made by script in
// short lengths, so that each parts at the cut, and the cut pieces fall; the lead's notes n2610 of Dec 4, 2026,
// 6:51 PM MT, point 2, and n2620 of Dec 4, 2026, 7:54 PM MT, point 3). The bake's table of the heart's made things
// (`units.heart.build.stone.models`, the one table `./stone.ts` reads) names two files for the one thing of the
// layout: `whole`, every root as it grips, and `cut`, the same roots in pieces, each piece a node with its rest
// and its way there (a stub that swings, a length that drops and topples), as the gate's vines have them
// (../gate/vines.ts). The heart's roots go at one cut, so every strand parts at the same tick: the tick the
// slot names (`cutAt`, ./system.ts). Before the cut the whole file stands; from the cut on the cut file, node by
// node until the fall's time is over, then at rest. Read from the slot and the tick alone, never from a clock.
// The fall's time is the heart's own key (`units.heart.build.rootsFallSeconds`; the lead's note n2690 of
// Dec 4, 2026, 9:38 PM MT, point 2). The walk's solid and the reach stay as ../logrun/takes.ts has
// them: no point and no solid moves. The files are handed in where this folder's `parts.json` names them in the
// thing's row; else the thing keeps its grey stand-in. Nothing here is judged: his eye judges.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf } from '../area.ts';
import { cutModels, standingModels, type ModelTable, type NodeRow } from '../boardwalk/models.ts';
import { buildOf as numbersOf } from '../logrun/blockout.ts';
import table from '../../../public/models/heart/stone/models.json';
import rows from './parts.json';
import { handedInBy, type Made, type StoneBuild } from './stone.ts';

/** A row of the bake's table that is one piece of a thing in pieces: the piece's name, and the nodes of a file that is in pieces. */
export interface Piece extends Made { piece: string; nodes?: NodeRow[] }

/** The rows of the roots round the idol in the bake's table: the pieces of the one thing. */
export const pieces: Piece[] = (table.parts as (Made & { piece?: string })[]).filter((row): row is Piece => row.piece !== undefined);

/** The part that is in pieces: the roots round the idol, by the id the bake's table gives them. Undefined where the table names no piece. */
export const ROOTS: string | undefined = pieces[0]?.part;

/** The pieces the page draws: those this folder's `parts.json` names in the thing's row. */
export const handedInPieces = (list: Parameters<typeof handedInBy>[0] = rows): Piece[] => handedInBy(list, pieces) as Piece[];

/** The table as the boardwalk's readers of a cut file take it: the rows of the pieces alone. */
const cutTable = { unit: table.unit, parts: pieces } as unknown as ModelTable;

const made = new WeakMap<WalkSources, BuiltModel[]>();

/** The roots' made files, each piece under the thing's part id at the layout's origin, with the same file of a smaller set for each tier the config names one for. None where the row hands none in. */
export function rootsOf(sources: WalkSources, list: Parameters<typeof handedInBy>[0] = rows): BuiltModel[] {
  const own = list === rows;
  let models = own ? made.get(sources) : undefined;
  if (!models) {
    const { stone } = buildOf<StoneBuild>(sources, table.unit);
    const folderOf = (path: string): string => path.slice(0, path.lastIndexOf('/'));
    models = handedInPieces(list).map((row) => ({
      is: 'model' as const, part: row.part, unit: table.unit, standIn: false as const, piece: row.piece, file: `${folderOf(stone.models)}/${row.file}`,
      files: Object.fromEntries(Object.entries(stone.files ?? {}).map(([tier, path]) => [tier, `${folderOf(path)}/${row.file}`])),
      pose: { p: [0, 0, 0], q: [...NO_TURN] },
    }));
    if (own) made.set(sources, models);
  }
  return models;
}

/** The heart's own number of the config that this file reads (`units.heart.build`). */
const FALL_KEYS = ['rootsFallSeconds'] as const;

/** The ticks the cut pieces take to their rest: the heart's own time (`units.heart.build.rootsFallSeconds`), one tick at the least. */
export const rootsFallTicks = (world: World): number => Math.max(1, Math.round(numbersOf(world.sources, table.unit, FALL_KEYS).rootsFallSeconds / world.tickSeconds));

/** What of the slot the roots are drawn by: whether they are cut, and the tick of the cut where the slot saw it. */
export interface RootsState { cut: boolean; cutAt?: number }

/**
 * The roots as the slot has them at a tick, lower by what the temple took them down. Before the cut the whole
 * file. From the cut on the cut file: while the fall's time runs since the tick of the cut, every node a model of
 * its own at that share of its way; after it, and in a state that was made with the roots already cut, at rest.
 */
export function rootsModels(models: readonly BuiltModel[], roots: RootsState, tick: number, world: World, downM = 0): BuiltModel[] {
  const total = rootsFallTicks(world);
  const since = roots.cutAt === undefined ? total : tick - roots.cutAt;
  const drawn = !roots.cut || since >= total || since < 0
    ? standingModels(models, roots.cut)
    : cutModels(models, cutTable, () => since / total);
  return downM === 0 ? drawn : drawn.map((m) => ({ ...m, pose: { p: [m.pose.p[0], m.pose.p[1] - downM, m.pose.p[2]], q: m.pose.q } }));
}
