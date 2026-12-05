// The built models of the boardwalk, as the table of the bake names them (`models.json` beside the files).
// A model stands in the frame of `world/layout.json`, at its place, so each is drawn with no turn at the layout's origin.
// `draw.ts` hands them in; a part that has a model hands in no stand-in.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';
import { poseOfNode } from './moves.ts';

/** A row of the bake's table: one file of one part, and the piece of the part it is where a part has more than one. */
export interface ModelRow { part: string; piece?: string; file: string; materials: string[]; triangles: number; bytes: number; nodes?: NodeRow[]; post?: PostRow }

/**
 * The drawn faces of a squared post, where the bake writes them into the post's row (the lead's note n2610 of Dec 4,
 * 2026, 6:51 PM MT, point 5: the near mooring post, for the lantern's hook), in the frame of the layout: `along` is
 * the way the post runs up (it leans a little), `topM` the height of its top, and each face has `at`, the middle of
 * the face at the height of the top of the post's solid of the layout, and `facing`, the way it looks, out of the wood.
 * A place lower on a face lies from `at` back along `along`.
 */
export interface PostRow { along: number[]; topM: number; faces: { at: number[]; facing: number[] }[] }

/**
 * A node of a file that is in pieces: its name in the file, and where it rests there (`at`: its place and its turn
 * as x, y, z, w, in the frame of the layout). A piece that moves says how: a stub that hangs swings about an axis
 * through its place and comes to rest; a length that fell stood at `from`, drops on its foot to `drop` and topples
 * to its rest. The shares are parts of the time the config gives the fall.
 */
export interface NodeRow { node: string; at: { p: number[]; q: number[] }; moves?: SwingRow | FallRow }
export interface SwingRow { kind: 'swing'; startShare: number; axis: number[]; deg: number; turns: number }
export interface FallRow { kind: 'fall'; startShare: number; dropShare: number; from: number[]; drop: number[] }

/** The box of one sprig on a sheet of cards: `uv` as u0, v0, u1, v1 (row 0 of the file is v = 1), `px` its width and height. */
export interface CardRow { uv: number[]; px: number[] }
/**
 * The sheets of one surface kind, by the material's name: its colour, its normal map and its height, each where
 * the bake laid one. `sizePx` is the side of the colour sheet (width and height where the sheet is no square),
 * `reliefSizePx` that of the normal map and the height where it differs. `alpha`: the colour sheet's alpha cuts
 * the shape (a card). `from`: the generated picture the sheets were made out of, in `pipeline/generated/<unit>/`.
 * `sheetsOf`: the surface whose sheets this one wears (its row names the same files): a second surface of the same
 * stuff, which the look dresses apart by its name.
 */
export interface MapRow {
  colour?: string; normal?: string; height?: string; alpha?: boolean; sizePx: number | number[]; reliefSizePx?: number;
  tileM?: number[]; reliefM?: number; bytes: { colour?: number; normal?: number; height?: number }; from?: string; sheetsOf?: string; cards?: CardRow[]; reads: string;
}

/** The bake's table. */
export interface ModelTable { unit: string; seed: number; blender: string; frame: string; vertexColour: string; parts: ModelRow[]; maps: Record<string, MapRow> }

/** The pieces of a part that is cut, as the bake's table names them: the one that stands before the cut and the one that stands from it on. */
export const PIECES = { whole: 'whole', cut: 'cut' } as const;

const made = new WeakMap<ModelTable, Map<string, BuiltModel[]>>();

/** The folder a table lies in, from the root of the repo: the files a table names lie beside it. The path of the table is the config's (`units.<unit>.build.models`). */
export function modelsFolder(tablePath: string): string {
  return tablePath.slice(0, tablePath.lastIndexOf('/'));
}

/** The things to draw for the rows of the table: every piece of every part, each where the layout has it. The mechanism says which piece of a part stands. */
export function builtModels(table: ModelTable, tablePath: string): BuiltModel[] {
  let of = made.get(table);
  if (!of) made.set(table, (of = new Map()));
  let list = of.get(tablePath);
  if (!list) of.set(tablePath, (list = modelsOf(table, tablePath)));
  return list;
}

/** The models that stand at a state of the cut: every model that is the whole of its part, and of a part in pieces the piece the state names. */
export function standingModels(models: readonly BuiltModel[], cut: boolean): BuiltModel[] {
  const standing = cut ? PIECES.cut : PIECES.whole;
  return models.filter((model) => model.piece === undefined || model.piece === standing);
}

/**
 * The models that stand while the cut pieces move (`share` of the fall's time, 0 at the tick of the cut, below 1):
 * every model that is the whole of its part, and of the cut file each node the table names as a model of its own,
 * placed where that share has it (`./moves.ts`). A cut file whose row names no node stands whole, as at rest.
 */
export function fallingModels(models: readonly BuiltModel[], table: ModelTable, share: number): BuiltModel[] {
  return standingModels(models, true).flatMap((model) => {
    const nodes = model.piece === undefined ? undefined : table.parts.find((row) => row.part === model.part && row.piece === model.piece)?.nodes;
    if (nodes === undefined || nodes.length === 0) return [model];
    return nodes.map((node) => ({ ...model, piece: `${model.piece}:${node.node}`, node: node.node, pose: poseOfNode(node, share) }));
  });
}

/**
 * The models of a curtain that is being cut, swing by swing (the lead's note n2400 of Dec 4, 2026, 5:47 AM MT, point
 * 4): as `fallingModels`, but each node of the cut file at a share of its own. A node at share 0 stands where it
 * hung in the whole curtain; one at 1 lies at its rest.
 */
export function cutModels(models: readonly BuiltModel[], table: ModelTable, shareOf: (node: NodeRow) => number): BuiltModel[] {
  return standingModels(models, true).flatMap((model) => {
    const nodes = model.piece === undefined ? undefined : table.parts.find((row) => row.part === model.part && row.piece === model.piece)?.nodes;
    if (nodes === undefined || nodes.length === 0) return [model];
    return nodes.map((node) => ({ ...model, piece: `${model.piece}:${node.node}`, node: node.node, pose: poseOfNode(node, shareOf(node)) }));
  });
}

/** The nodes of the cut file of the table: of every part that is in pieces, the rows of its cut piece. */
export function cutNodes(table: ModelTable): NodeRow[] {
  return table.parts.filter((row) => row.piece === PIECES.cut).flatMap((row) => row.nodes ?? []);
}

/**
 * The strand a node of the cut file is of: the bake names the stub of strand k `hang-<k>` and each lower length of
 * it `fall-<k>`, with a word after it where a strand falls in two (pipeline/blender/boardwalk/build.py on the bake
 * branch, `cut_stems`), and each chip struck from it `chip-<k>` with a word after it: a chip sits inside its strand's
 * cut end until the strand is cut and flies to where it lies with that swing. Null for a node that is of no strand
 * (the one that stays still).
 */
export function strandOf(node: string): number | null {
  const found = /^[a-z]+-(\d+)(?:-[a-z]+)?$/.exec(node);
  return found === null ? null : Number(found[1]);
}

/** A strand of the curtain: its number, and where it hangs across the curtain (the place its stub hangs from, through `across`). */
export interface Strand { strand: number; across: number }

/** The strands of the cut file, by their numbers: each where its stub hangs from, or, where it has none, where its first length hung. */
export function strandsOf(nodes: readonly NodeRow[], across: (p: readonly number[]) => number): Strand[] {
  const out = new Map<number, Strand>();
  for (const node of nodes) {
    const strand = strandOf(node.node);
    if (strand === null || node.moves === undefined) continue;
    const hangs = node.moves.kind === 'swing';
    if (!out.has(strand) || hangs) out.set(strand, { strand, across: across(hangs ? node.at.p : (node.moves as FallRow).from) });
  }
  return [...out.values()].sort((a, b) => a.strand - b.strand);
}

/**
 * Which swing takes which strand: each swing, in its order, takes of the strands that still hang the ones nearest
 * across the curtain to where the blade's hand was, an even share of them for the swings still to come (rounded
 * up), and the last of `swings` takes all that are left. From a strand's number to the index of its swing; a
 * strand that no swing has taken yet is not in it.
 */
export function takenBy(strands: readonly Strand[], passes: readonly { across: number }[], swings: number): Map<number, number> {
  const taken = new Map<number, number>();
  let left = [...strands];
  passes.slice(0, swings).forEach((pass, i) => {
    const share = i === swings - 1 ? left.length : Math.ceil(left.length / (swings - i));
    left.sort((a, b) => Math.abs(a.across - pass.across) - Math.abs(b.across - pass.across) || a.strand - b.strand);
    for (const strand of left.slice(0, share)) taken.set(strand.strand, i);
    left = left.slice(share);
  });
  return taken;
}

function modelsOf(table: ModelTable, tablePath: string): BuiltModel[] {
  return table.parts.map((row) => ({
    is: 'model' as const,
    part: row.part,
    unit: table.unit,
    standIn: false as const,
    ...(row.piece === undefined ? {} : { piece: row.piece }),
    file: `${modelsFolder(tablePath)}/${row.file}`,
    pose: { p: [0, 0, 0], q: NO_TURN },
  }));
}
