// The misty jungle beyond the heart's wall: the trunks and crowns that stand outside the round chamber, seen over
// the wall's top (the deputy's note n4818 of Dec 13, 2026, 5:13 PM MT, the lead's order: a fresh reader of the
// unit's view beside its picture S12 named "no jungle behind the wall"). One part of the heart's own and no thing
// of world/layout.json: no point and no solid moves, it stops nobody, it carries no state and is never cut. One
// made file, written by the script that the recipe beside the bake names
// (pipeline/blender/heart/RECIPE.md, The misty jungle beyond the wall), with a table of its own beside it; the
// file lies in a folder of its own under the folder of the table that the config names for the unit
// (`units.heart.build.models`), so the look dresses it by that table as it dresses the tree's crown
// (src/world/maps.ts: the nearest table above a file). The page draws it where this folder's `parts.json` names
// the file in the part's row, and not before. It has no stand-in. It stands on the swamp's ground outside the
// temple, so it does not go down with the temple: it is drawn at the layout's origin in every state (the
// builder's reading, said in the hand-in; the lead rules). Nothing here is judged: his eye judges.
import { NO_TURN, type BuiltModel } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import table from '../../../public/models/heart/beyond/models.json';
import rows from './parts.json';

/** The folder of the part's file and table, under the folder of the unit's own table. */
export const FOLDER = 'beyond';

/** One trunk as the bake stood it: its ring, its foot in the layout's frame, how far its axis is from the wall's middle, its radius and its top, in metres. */
export interface Stood { layer: string; at: number[]; fromWallMiddleM: number; radiusM: number; topM: number }

/** One mesh of the made file: its surface by the look's name, its points and triangles, and the least and the most of the maker's tone. */
export interface MeshOf { surface: string; points: number; triangles: number; toneLeast: number; toneMost: number }

/** The row of the made file. */
export interface Made { part: string; name: string; file: string; materials: string[]; triangles: number; points: number; bytes: number; sha256: string; meshes: MeshOf[] }

/** What the bake measured of the part, in the layout's frame, in metres. */
export interface BeyondFacts { part: string; wallMiddle: number[]; wallOuterM: number; wallTopM: number; nearestM: number; trunks: Record<string, number>; smallTrees: number; leftOutOfTheLight: number; min: number[]; max: number[]; stood: Stood[] }

/** The bake's table: the made file and what the script measured of it. */
export const bake: { unit: string; seed: number; take: number; by: string; frame: string; parts: Made[]; maps: Record<string, never>; beyond: BeyondFacts } = table;

/** The part: the one the table names. */
export const PART = bake.beyond.part;

/** The row of the bake's table that a list of parts hands in: the one whose made file the part's row names among the files it is made of. */
export const handedInBy = (list: { parts: readonly { id: string; madeOf: { files: readonly string[] } }[] } = rows): Made | undefined =>
  bake.parts.find((m) => m.part === PART && list.parts.some((row) => row.id === m.part && row.madeOf.files.some((f) => f.endsWith(`/${FOLDER}/${m.file}`))));

/** The made file as this folder's own list hands it in: one row, or none. */
export const beyondHandedIn: Made[] = [handedInBy()].filter((m): m is Made => m !== undefined);

/** The part as a row of the unit's list is asked for it: no thing of the layout, under the heading of the places. */
export const beyondOwn = { part: PART, name: bake.parts[0].name, method: 'The places' };

/** The jungle beyond the wall as the page draws it, where its file is handed in: at the layout's origin, in every state. */
export function beyondOf(sources: WalkSources, list: Parameters<typeof handedInBy>[0] = rows): BuiltModel[] {
  const row = handedInBy(list);
  if (!row) return [];
  const { models } = buildOf<UnitBuild & { models: string }>(sources, bake.unit);
  return [{ is: 'model', part: row.part, unit: bake.unit, standIn: false, file: `${models.slice(0, models.lastIndexOf('/'))}/${FOLDER}/${row.file}`, pose: { p: [0, 0, 0], q: [...NO_TURN] } }];
}
