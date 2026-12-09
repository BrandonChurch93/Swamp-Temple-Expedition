// The made shapes of the flooded room. The bake's table names a made file for each thing of the layout that the
// script built: first what the hall of roots shows through its way on, the stair mouth and what stands behind it
// (the lead's note n2482 of Dec 4, 2026, 1:35 PM MT, points 1 and 2). The files lie in the folder of the table that
// the config names (`units.flooded.build.models`), a smaller set of the same files in the folder of the table that
// `units.flooded.build.files` names for a tier, written by the script that the recipe beside the bake names
// (`made.test.ts` holds this file's import to the config's path). The page draws a thing as its made file where
// this folder's `parts.json` names that file in the thing's row; every other thing keeps its grey stand-in. A made
// file stands in the layout's own frame, so it is drawn with no turn, moved by what the state has moved its thing
// from the layout's place: the far door by its travel as it sinks, every thing by the metres the temple is down.
// No point and no solid of the layout moves; what stops the walker is the layout's box as before.
// The floors that the walk joins where the layout lists none (../logrun/blockout.ts, `joinsOf`) are no things of
// the layout: each is read here by its own box, as the walk makes it that day, and is drawn as its made file the
// same way, moved by what the state has moved its stand-in.
import { NO_TURN, type BuiltModel, type DrawList, type StandIn } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import { joinsOf, joinStandIn, poseOf, shapeOf, thingsOf, type Thing } from '../logrun/blockout.ts';
import table from '../../../public/models/flooded/models.json';
import rows from './parts.json';

/** The unit of this folder, as the bake's table names it (the unit's `system.ts` holds the same word; the test holds the two together). */
const UNIT = table.unit;

/** The bake's table: every made file of the room. */
export const bake: { unit: string; parts: { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string }[]; triangles: number } = table;

/** One row of the bake's table: a part and its made file. */
export type Made = (typeof bake.parts)[number];

/** The rows of the bake's table that a list of parts hands in: those whose part's row names the made file among the files it is made of. */
export const handedInBy = (list: { parts: readonly { id: string; madeOf: { files: readonly string[] } }[] }, made: readonly Made[] = bake.parts): Made[] =>
  made.filter((m) => list.parts.some((row) => row.id === m.part && row.madeOf.files.some((f) => f.endsWith(`/${m.file}`))));

/** The made files that the page draws: the rows of the bake's table that this folder's `parts.json` hands in. */
export const handedIn: Made[] = handedInBy(rows);

/** The folder a table lies in, from the root of the repo: the files a table names lie beside it. */
const folderOf = (tablePath: string): string => tablePath.slice(0, tablePath.lastIndexOf('/'));

/** The unit's keys of the config that name the made files: the full set's table, and a smaller set's table by the name of its tier. */
type MadeBuild = UnitBuild & { models: string; files?: Record<string, string> };

/** The thing of the layout a part is, or nothing. */
const thingOf = (sources: WalkSources, part: string): Thing | undefined => thingsOf(sources, UNIT).find((t) => t.part === part);

/** The grey stand-in of a floor that the walk joins where the layout lists none, at the floor's own place, or nothing where the part is no such floor. */
export const joinedOf = (sources: WalkSources, part: string): StandIn | undefined => {
  const join = joinsOf(sources, UNIT).find((j) => j.part === part);
  return join && joinStandIn(UNIT, join);
};

/**
 * The made shape of one part as the page draws it, moved by `by` from where the bake built it, or nothing where no
 * made file is handed in for the part. A tier that the config names a smaller set for takes the file of the same
 * name from that set.
 */
export function builtOf(sources: WalkSources, part: string, by: readonly number[] = [0, 0, 0]): BuiltModel | undefined {
  const row = handedIn.find((r) => r.part === part);
  if (!row) return undefined;
  const build = buildOf<MadeBuild>(sources, UNIT);
  const files = Object.fromEntries(Object.entries(build.files ?? {}).map(([tier, path]) => [tier, `${folderOf(path)}/${row.file}`]));
  return { is: 'model', part, unit: UNIT, standIn: false, file: `${folderOf(build.models)}/${row.file}`, files, pose: { p: [by[0], by[1], by[2]], q: [...NO_TURN] } };
}

/**
 * A drawing with each stand-in of a thing that a made file is handed in for drawn as that file, moved by what
 * the stand-in is moved from the layout's place (a joined floor: from the walk's place for it). Every other thing is drawn as it was.
 */
export function withMade(sources: WalkSources, list: DrawList): DrawList {
  return list.map((t) => {
    if (t.is !== 'standin') return t;
    const thing = thingOf(sources, t.part);
    const at = thing ? poseOf(thing.solid).p : joinedOf(sources, t.part)?.pose.p;
    return (at && builtOf(sources, t.part, [t.pose.p[0] - at[0], t.pose.p[1] - at[1], t.pose.p[2] - at[2]])) || t;
  });
}

/**
 * The same drawing as the checks that every folder shares read it: each made shape swapped for the grey stand-in
 * of its thing, moved as the made shape is moved. A made shape that is not drawn brings no stand-in back.
 */
export function greyOf(sources: WalkSources, list: DrawList): DrawList {
  return list.flatMap((t) => {
    if (t.is !== 'model' || t.unit !== UNIT) return [t];
    const thing = thingOf(sources, t.part);
    if (!thing) {
      const joined = joinedOf(sources, t.part);
      return joined ? [{ ...joined, pose: { p: [joined.pose.p[0] + t.pose.p[0], joined.pose.p[1] + t.pose.p[1], joined.pose.p[2] + t.pose.p[2]], q: joined.pose.q } }] : [];
    }
    const grey: StandIn = { is: 'standin', part: thing.part, unit: thing.unit, standIn: true, shape: shapeOf(thing.solid), pose: poseOf(thing.solid, t.pose.p) };
    return [grey];
  });
}

/**
 * The faults of the made shapes as drawn: each part that a made file is handed in for is drawn once, as that file
 * and as no stand-in, with no turn, from the file the table names; it is a thing of the layout; and no made shape
 * is drawn that is not handed in.
 */
export function madeFaults(sources: WalkSources, drawn: DrawList): string[] {
  const faults: string[] = [];
  for (const row of handedIn) {
    const mine = drawn.filter((t) => 'part' in t && t.part === row.part);
    if (mine.length !== 1) { faults.push(`${row.part}: drawn ${mine.length} times`); continue; }
    const [t] = mine;
    const want = builtOf(sources, row.part)!;
    if (t.is !== 'model' || t.standIn !== false) { faults.push(`${row.part}: it is not drawn as its made file`); continue; }
    if (!thingOf(sources, row.part) && !joinedOf(sources, row.part)) faults.push(`${row.part}: it is no thing of the layout and no floor the walk joins`);
    if (t.unit !== UNIT) faults.push(`${row.part}: its unit is ${t.unit}, not ${UNIT}`);
    if (t.file !== want.file || JSON.stringify(t.files ?? {}) !== JSON.stringify(want.files)) faults.push(`${row.part}: it is not drawn from the file the table names`);
    if (t.pose.q.some((v, k) => v !== NO_TURN[k])) faults.push(`${row.part}: it is drawn turned`);
  }
  for (const t of drawn) if (t.is === 'model' && !handedIn.some((row) => row.part === t.part)) faults.push(`${t.part}: a made shape that is not handed in`);
  return faults;
}
