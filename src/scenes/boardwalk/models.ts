// The built models of the boardwalk, as the table of the bake names them (`models.json` beside the files).
// A model stands in the frame of `world/layout.json`, at its place, so each is drawn with no turn at the layout's origin.
// Nothing here is handed to the page yet: `draw.ts` still hands in the stand-ins, until the drawer of built models stands on `main`.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';

/** A row of the bake's table: one file of one part, and the piece of the part it is where a part has more than one. */
export interface ModelRow { part: string; piece?: string; file: string; materials: string[]; triangles: number; bytes: number; nodes?: NodeRow[] }

/**
 * A node of a file that is in pieces: its name in the file, and where it rests there (`at`: its place and its turn
 * as x, y, z, w, in the frame of the layout). A piece that moves says how: a stub that hangs swings about an axis
 * through its place and comes to rest; a length that fell stood at `from`, drops on its foot to `drop` and topples
 * to its rest. The shares are parts of the time the config gives the fall.
 */
export interface NodeRow { node: string; at: { p: number[]; q: number[] }; moves?: SwingRow | FallRow }
export interface SwingRow { kind: 'swing'; startShare: number; axis: number[]; deg: number; turns: number }
export interface FallRow { kind: 'fall'; startShare: number; dropShare: number; from: number[]; drop: number[] }

/** The maps of one surface kind, by the material's name. */
export interface MapRow { normal: string; height: string; sizePx: number; tileM: number[]; reliefM: number; bytes: { normal: number; height: number }; reads: string }

/** The bake's table. */
export interface ModelTable { unit: string; seed: number; blender: string; frame: string; vertexColour: string; parts: ModelRow[]; maps: Record<string, MapRow> }

/** The folder a table lies in, from the root of the repo: the files a table names lie beside it. The path of the table is the config's (`units.<unit>.build.models`). */
export function modelsFolder(tablePath: string): string {
  return tablePath.slice(0, tablePath.lastIndexOf('/'));
}

/** The things to draw for the rows of the table: every piece of every part, each where the layout has it. The mechanism says which piece of a part stands. */
export function builtModels(table: ModelTable, tablePath: string): BuiltModel[] {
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
