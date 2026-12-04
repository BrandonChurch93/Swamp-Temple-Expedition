// The made shapes of the hall of roots, and its dressing. The bake's table names a made file for each thing of the
// layout that the script built and for each part of the dressing: the strands that picture 07 shows down both wall
// faces, at the piers and clinging to the left wall (the manager's ruling of Dec 3, 2026, 6:21 PM MT; the lead's
// notes of 6:23 and 6:45 PM MT), and the arched head, the broken jambs, the broken edges of the two roof holes and
// the roots through them (the lead's note of Dec 3, 2026, 9:48 PM MT, point 1). The dressing is no thing of the
// layout: no point and no solid moves, it carries no state, is never cut and stops nobody. The files lie in the
// folder of the table that the config names (`units.roots.build.models`), a smaller set of the same files in the
// folder of the table that `units.roots.build.files` names for a tier, written by the script that the recipe
// beside the bake names (`dressing.test.ts` holds this file's import to the config's path). The page draws each
// as its made file (the lead's note of Dec 3, 2026, 11:53 PM MT, point 1), where this folder's `parts.json` names
// that file in the part's row. A made file whose row does not name it is not handed in, and its thing keeps its
// stand-in: no row is written before the page draws its part (the lead's note of Dec 3, 2026, 6:45 PM MT, point 2).
// So stand the webs across the far end: the bake made their file, the look has no surface of its material's name
// yet, the page leaves such a file out, and the webs stay grey until it has one. A part of the dressing whose
// surface the look does not hold yet waits the same way (the lead's note of Dec 4, 2026, 5:01 AM MT, point 2: the
// pale mushrooms and the surface `pale-fungus`): the script holds its file out of the set (no file may lie under
// public/models/ with a material the look does not dress), the bake's table names the part under `held` and says
// in its dressing row which surface it waits for, it has no row in `parts.json` until the page draws it (the lead's
// note of Dec 4, 2026, 5:47 AM MT, point 1), and the page draws nothing of it, for dressing has no stand-in.
// The murals' paint shows the order of the rings (kit/02-SUBJECT.md, line 100). That order is the walk's: the bake
// read it from the walk's table and its table says what it painted; `orderFaults` holds the two together.
import { NO_TURN, type BuiltModel, type DrawList, type DrawThing } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import { areaOf, boundsOf, METHOD, partId, wayOf, type OwnPart } from '../logrun/blockout.ts';
import { KIND } from '../logrun/words.ts';
import table from '../../../public/models/roots/models.json';
import rows from './parts.json';

/** The unit of this folder, as the bake's table names it (the unit's `system.ts` holds the same word; the test holds the two together). */
const UNIT = table.unit;

/** One part of the dressing as the bake built it: its id and name, the layout's solid it lies against, and its box in the layout's frame, in metres. */
export interface Dressed {
  part: string; name: string; at: string; min: number[]; max: number[];
  /** Where the part stands in groups on a floor: the box of each group. Such a part is held to its groups, not to one box against a wall. */
  groups?: { where?: string; min: number[]; max: number[] }[];
  /** The surface of the part's made file that the look did not hold when the bake made it: while the look has none of that name, the file is not handed in. */
  waitsFor?: string;
}

/** How far over or under the top of the floor's box a group of the dressing may stand, in metres: a stone of the paving lies a little under that top as it is laid. */
export const ON_FLOOR_M = 0.03;

/** The bake's table: every made file of the hall, and where each part of the dressing lies. */
export const bake: {
  unit: string; parts: { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string }[]; maps: Record<string, never>; triangles: number; dressing: Dressed[];
  /** The parts the script built and held out of the set: each wears a material that the look file held no surface for, so no file of it lies in the set yet. */
  held?: { part: string; file: string; materials: string[]; triangles: number; bytes: number; sha256: string; waitsFor: string[] }[];
} = table;

/** One row of the bake's table: a part and its made file. */
export type Made = (typeof bake.parts)[number];

/** The rows of the bake's table that a list of parts hands in: those whose part's row names the made file among the files it is made of. */
export const handedInBy = (list: { parts: readonly { id: string; madeOf: { files: readonly string[] } }[] }, made: readonly Made[] = bake.parts): Made[] =>
  made.filter((m) => list.parts.some((row) => row.id === m.part && row.madeOf.files.some((f) => f.endsWith(`/${m.file}`))));

/** The made files that the page draws: the rows of the bake's table that this folder's `parts.json` hands in. */
export const handedIn: Made[] = handedInBy(rows);

/**
 * The dressing as parts of the unit's own: no things of the layout, shapes of the place made under "The places".
 * A part that waits for a surface of the look and is not handed in is none yet: the page draws nothing of it, and
 * no row is written before the page draws its part.
 */
export const dressing: OwnPart[] = bake.dressing.filter((d) => d.waitsFor === undefined || handedIn.some((m) => m.part === d.part)).map((d) => ({ part: d.part, name: d.name, method: METHOD.place }));

/** One ring's sign on the murals as the bake painted it: the layout's name of the ring, its turn, and the dots that count it. */
export interface RingSign { ring: string; turn: number; dots: number }

/** What the bake's table says of the murals' paint: the surface it wears, the rings in the order painted, and each ring's sign. */
export interface MuralPaint { surface: string; order: string[]; signs: RingSign[] }

/** The murals' paint as the bake's table has it, or nothing where the bake made none. */
export function muralPaint(of: unknown = table): MuralPaint | undefined {
  const paint = (of as { stone?: { murals?: { paint?: Partial<MuralPaint> | string } } }).stone?.murals?.paint;
  return typeof paint === 'object' && Array.isArray(paint.order) && Array.isArray(paint.signs) && typeof paint.surface === 'string' ? { surface: paint.surface, order: paint.order, signs: paint.signs } : undefined;
}

/**
 * What is wrong between the order of the rings as the walk pulls them (the names of the layout's rings, first
 * pulled first: `ringsOf` of the flooded room's system) and the order the murals' paint shows: no fault where the
 * paint shows each ring of the walk once, in the walk's order, its sign counting its turn in dots. The walk's
 * order is written in no file of this folder; where the walk changes it, this names the bake to be run again.
 */
export function orderFaults(walks: readonly string[], paint: MuralPaint | null = muralPaint() ?? null, made: readonly Made[] = bake.parts): string[] {
  if (!paint) return ['the murals: the bake painted no order of the rings'];
  const faults: string[] = [];
  if (!made.some((m) => m.materials.includes(paint.surface))) faults.push(`the murals: no made file of the set wears the paint's surface \"${paint.surface}\"`);
  if (paint.order.length !== walks.length || paint.order.some((name, i) => name !== walks[i])) faults.push(`the murals show the rings as ${paint.order.join('; ')}, and the walk pulls them as ${walks.join('; ')}: the bake is to be run again`);
  if (paint.signs.length !== paint.order.length) faults.push(`the murals: ${paint.signs.length} signs for ${paint.order.length} rings`);
  paint.signs.forEach((s, i) => {
    if (s.ring !== paint.order[i] || s.turn !== i + 1) faults.push(`the murals: the sign of ${s.ring} stands for turn ${s.turn} where the order has ${paint.order[i]} at turn ${i + 1}`);
    if (s.dots !== s.turn) faults.push(`the murals: the sign of ${s.ring} counts ${s.dots} dots at turn ${s.turn}`);
  });
  return faults;
}

/** The folder a table lies in, from the root of the repo: the files a table names lie beside it. */
const folderOf = (tablePath: string): string => tablePath.slice(0, tablePath.lastIndexOf('/'));

/** The unit's keys of the config that name the made files: the full set's table, and a smaller set's table by the name of its tier. */
type MadeBuild = UnitBuild & { models: string; files?: Record<string, string> };

/**
 * The made shape of one part as the page draws it, or nothing where no made file is handed in for the part.
 * The file stands in the layout's own frame: it is drawn with no turn at the layout's origin, lower by the metres
 * the temple is down. A tier that the config names a smaller set for takes the file of the same name from that set.
 */
export function builtOf(sources: WalkSources, part: string, downM = 0): BuiltModel | undefined {
  const row = handedIn.find((r) => r.part === part);
  if (!row) return undefined;
  const build = buildOf<MadeBuild>(sources, UNIT);
  const files = Object.fromEntries(Object.entries(build.files ?? {}).map(([tier, path]) => [tier, `${folderOf(path)}/${row.file}`]));
  return { is: 'model', part, unit: UNIT, standIn: false, file: `${folderOf(build.models)}/${row.file}`, files, pose: { p: [0, 0 - downM, 0], q: [...NO_TURN] } };
}

/** The part a drawn thing is of, where it is of one. */
const partOf = (t: DrawThing): string | undefined => ('part' in t ? t.part : undefined);

/**
 * The faults of the made shapes as drawn: each part that a made file is handed in for and the state has not taken
 * away (`gone`) is drawn once, as that file and as no stand-in, with no turn and nowhere but under the layout's
 * origin; one that the state took away is not drawn; and no made shape is drawn that is not handed in.
 */
export function madeFaults(sources: WalkSources, drawn: DrawList, gone: readonly string[] = []): string[] {
  const faults: string[] = [];
  for (const row of handedIn) {
    const mine = drawn.filter((t) => partOf(t) === row.part);
    if (gone.includes(row.part)) { if (mine.length > 0) faults.push(`${row.part}: it is gone and is drawn`); continue; }
    if (mine.length !== 1) { faults.push(`${row.part}: drawn ${mine.length} times`); continue; }
    const [t] = mine;
    const want = builtOf(sources, row.part)!;
    if (t.is !== 'model' || t.standIn !== false) { faults.push(`${row.part}: it is not drawn as its made file`); continue; }
    if (t.unit !== UNIT) faults.push(`${row.part}: its unit is ${t.unit}, not ${UNIT}`);
    if (t.file !== want.file || JSON.stringify(t.files ?? {}) !== JSON.stringify(want.files)) faults.push(`${row.part}: it is not drawn from the file the table names`);
    if (t.pose.p[0] !== 0 || t.pose.p[2] !== 0 || t.pose.p[1] > 0 || t.pose.q.some((v, k) => v !== NO_TURN[k])) faults.push(`${row.part}: it is not drawn where the bake built it`);
  }
  for (const t of drawn) if (t.is === 'model' && !handedIn.some((row) => row.part === t.part)) faults.push(`${t.part}: a made shape that is not handed in`);
  return faults;
}

/** How far a box stands from a leg of the way, seen from above, in metres: 0 where the leg runs through it. */
export function clearOf(d: Dressed, a: readonly number[], b: readonly number[]): number {
  const far = (x: number, z: number): number => Math.hypot(Math.max(d.min[0] - x, 0, x - d.max[0]), Math.max(d.min[2] - z, 0, z - d.max[2]));
  // The distance to a box along a straight leg has one lowest place: a search by thirds finds it.
  let lo = 0;
  let hi = 1;
  const at = (t: number): number => far(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t);
  for (let i = 0; i < 60; i += 1) {
    const one = lo + (hi - lo) / 3;
    const two = hi - (hi - lo) / 3;
    if (at(one) < at(two)) hi = two; else lo = one;
  }
  return at((lo + hi) / 2);
}

/**
 * The faults of the dressing: each part is drawn once as its made file (`madeFaults` holds how); its box, as the
 * bake's table has it, stands inside the hall, on the hall's side of the layout's solid it names and no further
 * from that solid's face than it is deep; a part whose box passes the hall's bounds (the far end's arch and jambs
 * on the far wall, which the layout lays past the hall's bounds, and what lies in a hole of the roof), and a part
 * that names an open place of the layout (the veil of web that hangs from a hole of the roof), meets the box of
 * the layout's entry it names instead; and the walker's way through the hall stays clear of every part by
 * half a body or more, but for one that hangs wholly over the walker's eyes. A part that stands in groups on a
 * floor is held group by group: each inside the hall, over the floor's solid it names, its foot on that floor's
 * top, and the walker's way clear of each. A part that waits for a surface of the look (`waitsFor`) need not be
 * handed in, and is then drawn as nothing; any other part with no made file handed in is a fault.
 */
export function dressingFaults(sources: WalkSources, drawn: DrawList, bodyWidthM: number, list: readonly Dressed[] = bake.dressing): string[] {
  const faults: string[] = [];
  const area = areaOf(sources, UNIT);
  const bounds = boundsOf(area);
  const way = wayOf(sources, UNIT);
  const eyesM = sources.config.walk.eyeHeightM;
  const hallMiddle = (bounds.min[0] + bounds.max[0]) / 2;
  if (new Set(list.map((d) => d.part)).size !== list.length) faults.push('a part of the dressing stands twice in the bake\'s table');
  const made = madeFaults(sources, drawn);
  for (const d of list) {
    if (d.part !== partId(UNIT, d.name)) faults.push(`${d.part}: its id is not the id of its name`);
    const mine = made.filter((fault) => fault.startsWith(`${d.part}: `));
    const handed = handedIn.some((row) => row.part === d.part);
    if (mine.length > 0 || (!handed && d.waitsFor === undefined)) { faults.push(...mine, ...(mine.length > 0 ? [] : [`${d.part}: no made file is handed in for it`])); continue; }
    if (!handed && drawn.some((t) => partOf(t) === d.part)) faults.push(`${d.part}: it waits for the surface \"${d.waitsFor}\" and is drawn`);
    if (d.groups !== undefined) {
      const floor = area.solids.find((s) => s.name === d.at);
      if (!floor || floor.size === undefined || floor.kind !== KIND.floor) { faults.push(`${d.part}: world/layout.json has no floor \"${d.at}\" for its groups to stand on`); continue; }
      if (d.groups.length === 0) faults.push(`${d.part}: it stands in groups and has none`);
      const top = floor.centre[1] + floor.size[1] / 2;
      d.groups.forEach((g, n) => {
        if ([0, 1, 2].some((k) => g.min[k] < bounds.min[k] - 1e-6 || g.max[k] > bounds.max[k] + 1e-6)) faults.push(`${d.part}: its group ${n} stands outside the hall`);
        if ([0, 2].some((k) => g.min[k] < floor.centre[k] - floor.size![k] / 2 - 1e-6 || g.max[k] > floor.centre[k] + floor.size![k] / 2 + 1e-6)) faults.push(`${d.part}: its group ${n} does not stand over \"${d.at}\"`);
        if (Math.abs(g.min[1] - top) > ON_FLOOR_M) faults.push(`${d.part}: the foot of its group ${n} is ${g.min[1] - top} m off the top of \"${d.at}\"`);
        if ([0, 1, 2].some((k) => g.min[k] < d.min[k] - 1e-6 || g.max[k] > d.max[k] + 1e-6)) faults.push(`${d.part}: its group ${n} passes the part's own box`);
        const least = Math.min(...way.slice(1).map((p, i) => clearOf({ ...d, min: g.min, max: g.max }, way[i], p)));
        if (least < bodyWidthM / 2) faults.push(`${d.part}: the walker's way passes its group ${n} at ${least} m, nearer than half a body (${bodyWidthM / 2} m)`);
      });
      continue;
    }
    const lo = d.min;
    const hi = d.max;
    const at = area.solids.find((s) => s.name === d.at);
    if (!at || at.size === undefined) { faults.push(`${d.part}: world/layout.json has no solid \"${d.at}\" for it to lie against`); continue; }
    const atLo = [0, 1, 2].map((k) => at.centre[k] - at.size![k] / 2);
    const atHi = [0, 1, 2].map((k) => at.centre[k] + at.size![k] / 2);
    if (at.kind === KIND.void || [0, 1, 2].some((k) => lo[k] < bounds.min[k] - 1e-6 || hi[k] > bounds.max[k] + 1e-6)) {
      // Past the hall's bounds, or hung from an open place of the layout (a void is no stone and has no face to lie
      // against): it lies where the entry it names lies, and nowhere else.
      if ([0, 1, 2].some((k) => lo[k] >= atHi[k] || hi[k] <= atLo[k])) faults.push(`${d.part}: it stands outside the hall and does not meet \"${d.at}\"`);
    } else {
      const left = at.centre[0] < hallMiddle;
      const face = left ? atHi[0] : atLo[0];
      const gap = left ? lo[0] - face : face - hi[0];
      if (gap < -1e-6) faults.push(`${d.part}: it reaches ${-gap} m into \"${d.at}\"`);
      if (gap > hi[0] - lo[0]) faults.push(`${d.part}: it stands ${gap} m off the face of \"${d.at}\", further than it is deep`);
    }
    if (lo[1] > eyesM) continue;
    const least = Math.min(...way.slice(1).map((p, i) => clearOf(d, way[i], p)));
    if (least < bodyWidthM / 2) faults.push(`${d.part}: the walker's way passes it at ${least} m, nearer than half a body (${bodyWidthM / 2} m)`);
  }
  return faults;
}
