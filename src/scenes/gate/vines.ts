// The vines and roots over the door as made files (kit/03-METHOD.md, The hands and the tools, Using: made by
// script in short lengths, so that each parts at the cut, and the cut pieces fall; the lead's note n2610 of
// Dec 4, 2026, 6:51 PM MT, point 4). The bake's table of the gate's made things (`units.gate.build.stone.models`,
// the one table `./stone.ts` reads) names two files for the one thing of the layout: `whole`, every strand as it
// hangs, and `cut`, the same strands in pieces, each piece a node with its rest and its way there (a stub that
// swings, a length that drops and topples). Before the first swing the whole file stands; when the fall is over,
// the cut file; between them the cut file is drawn node by node, as the boardwalk draws its curtain
// (src/scenes/boardwalk/draw.ts, `curtainModels`): the strands a swing took move from that swing's tick, the
// others hang. Read from the slot and the tick alone, never from a clock. The walk's solid stays the layout's
// box (src/scenes/cut.ts). The files are handed in where this folder's `parts.json` names them in the thing's
// row; else the thing keeps its grey stand-ins. Nothing here is judged: his eye judges.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, partOf, thingOf } from '../area.ts';
import { PIECES, cutModels, cutNodes, standingModels, strandOf, strandsOf, takenBy, type ModelTable, type NodeRow } from '../boardwalk/models.ts';
import { standInOf } from '../standins.ts';
import { CUT, acrossOf, cutBuildOf, fallTicks, type CutSlot } from '../cut.ts';
import table from '../../../public/models/gate/stone/models.json';
import rows from './parts.json';
import { handedInBy, type Made, type StoneBuild } from './stone.ts';

/** A row of the bake's table that is one piece of a thing in pieces: the piece's name, and the nodes of a file that is in pieces. */
export interface Piece extends Made { piece: string; nodes?: NodeRow[] }

/** The rows of the vines in the bake's table: the pieces of the one thing. */
export const pieces: Piece[] = (table.parts as (Made & { piece?: string })[]).filter((row): row is Piece => row.piece !== undefined);

/** The pieces the page draws: those this folder's `parts.json` names in the thing's row. */
export const handedInPieces = (list: Parameters<typeof handedInBy>[0] = rows): Piece[] => handedInBy(list, pieces) as Piece[];

/** The table as the boardwalk's readers of a cut file take it: the rows of the pieces alone. */
const cutTable = { unit: table.unit, parts: pieces } as unknown as ModelTable;

const made = new WeakMap<WalkSources, BuiltModel[]>();

/** The vines' made files, each piece under the thing's part id at the layout's origin, with the same file of a smaller set for each tier the config names one for. None where the row hands none in. */
export function vinesOf(sources: WalkSources, list: Parameters<typeof handedInBy>[0] = rows): BuiltModel[] {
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

/**
 * The vines as the slot has them at a tick. Before the first swing the whole file; when the last swing's fall is
 * over, the cut file. Between them every node of the cut file is a model of its own: the strands a swing took
 * (the ones nearest across the vines to where the blade's hand was) swing and fall from that swing's tick by the
 * share of the fall's time since; a strand no counted swing took hangs where it hung, and falls with the cut
 * itself where the table went on without the swings.
 */
export function vinesModels(models: readonly BuiltModel[], vines: CutSlot, tick: number, world: World): BuiltModel[] {
  const total = fallTicks(world, table.unit);
  const passes = vines.passes ?? [];
  if (vines.cut && vines.fallenTicks >= total) return standingModels(models, true);
  const thing = thingOf(world.sources, table.unit, CUT);
  const part = partOf(table.unit, thing.name);
  if (!vines.cut && passes.length === 0) {
    return standingModels(models, false).map((model) =>
      model.unit === table.unit && model.part === part && model.piece === PIECES.whole
        // A solid door stands immediately behind these strands. They slide left, never into the stone.
        ? { ...model, yieldsToCarry: 'left' as const, failedStandIn: standInOf(table.unit, thing, { piece: model.piece }) }
        : model);
  }
  const taken = takenBy(strandsOf(cutNodes(cutTable), (p) => acrossOf(thing, p)), passes, cutBuildOf(world.sources, table.unit).swings);
  const untaken = vines.cut ? vines.fallenTicks / total : 0;
  const drawn = cutModels(models, cutTable, (node) => {
    const strand = strandOf(node.node);
    const by = strand === null ? undefined : taken.get(strand);
    return by === undefined ? untaken : Math.min(1, Math.max(0, (tick - passes[by].tick) / total));
  });
  if (!vines.cut) {
    // All nodes share one file. Only one can stand for the still-solid vines.
    for (const [i, model] of drawn.entries()) {
      if (model.unit !== table.unit || model.part !== part || model.node === undefined || model.piece !== PIECES.cut + ':' + model.node) continue;
      const failedStandIn = standInOf(table.unit, thing, { piece: model.piece });
      drawn[i] = { ...model, keepPieceWhileLoading: PIECES.whole, failedStandIn };
      break;
    }
  }
  return drawn;
}
