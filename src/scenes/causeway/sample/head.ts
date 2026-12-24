// The sample causeway head (kit/03-METHOD.md, Hero things; kit/08-BUILD-ORDER.md, Phase 3, One hero thing):
// one head of the causeway as a built model, sculpted by Blender script from its sheet, placed where
// world/layout.json has the head it stands for. It draws nothing itself: it returns the thing the
// causeway's own drawing hands to the engine (src/core/draw.ts, `BuiltModel`). Which thing of the layout
// it is, the model's file and how light it is at a lighter tier are the config's
// (`units.<unit>.build.sampleHead`); the table of the made files, one record a tier, is the one the
// config names (`units.<unit>.build.models`), written by the bake; it lies beside the files it names, where
// the look reads the same table for the sheets of a material (`maps`: none, the head's maps lie in its files).
import { turnAboutY, type BuiltModel, type Quat, type Vec3 } from '../../../core/draw.ts';
import type { LayoutSolid, WalkSources } from '../../../walk/sources.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { standInOf } from '../../standins.ts';
import { UNIT } from '../system.ts';
import rows from '../parts.json';
import table from '../../../../public/models/causeway/models.json';
import headData from '../../../../pipeline/blender/causeway/sample/head.json';

/** One made file of the head, as the bake recorded it. */
export interface HeadRecord {
  tier: string; file: string; bytes: number; sha256: string; layoutSolid: string;
  meshes: { material: string; triangles: number; points: number }[];
  mapSize: number;
  /** A fallen head's alone: the head's own height, width and depth in metres, upright as its file holds it. */
  lying?: { tall: number; wide: number; deep: number };
  /** A plinth's alone: its own width, height and depth in metres, those of its box of the layout. */
  plinth?: { wide: number; tall: number; deep: number };
  /** A stone floor's or wall's alone: its own width, height and depth in metres, those of its box of the layout. */
  stone?: { wide: number; tall: number; deep: number };
}

/** The made file of a mound under a fallen head, as `mound.py` recorded it: one file for every tier. */
export interface MoundRecord {
  tier: string; file: string; bytes: number; sha256: string; layoutSolid: string;
  meshes: { material: string; triangles: number; points: number }[];
  /** How high its flat top stands over the bed, how far its plan reaches along and across the head's box, how far its rim lies under the bed's top: metres. */
  mound: { highM: number; halfM: [number, number]; sunkM: number; stones: number };
}

/** The made file of a bed under the unit's water, as `bed.py` or, since Dec 11, 2026, `bed_bake.py` of the bake branch recorded it: one file for every tier. */
export interface BedRecord {
  tier: string; file: string; bytes: number; sha256: string; layoutSolid: string;
  meshes: { material: string; triangles: number; points: number }[];
  /** How thick the layout's box is and how far its plan reaches along x and z; by how much at most the silt falls under the box's top; within which distances of a thing that stands on it the silt lies at the top and is free to fall; beside how many things and under how many laid heads it lies at the top; its broken stones and how far under the top they stay: metres and counts. */
  bed: { tallM: number; halfM: [number, number]; dipMostM: number; nearM: number; farM: number; flatBeside: number; flatUnder: number; stones: number; stoneUnderTopM: number };
}

/** The table of the made models, as the bake wrote it: a record for each tier. */
export const headTable = table as unknown as {
  maps: Record<string, unknown>; mapsByFile?: Record<string, Record<string, unknown>>; tiers: Record<string, HeadRecord>;
  /**
   * The other heads of the causeway (the lead's note n2500, Dec 4, 2026, point 2), by their names in the layout:
   * for each, the record of the file drawn at each tier. A far head may name a lighter tier's file at a heavier tier.
   */
  others?: Record<string, { tiers: Record<string, HeadRecord> }>;
  /**
   * The fallen heads of the causeway (the same note): the things of the sample head's kind that the layout turns.
   * Each file holds the stone alone, upright; `fallenHead` lays it on its side inside its box of the layout.
   */
  fallen?: Record<string, { tiers: Record<string, HeadRecord> }>;
  /**
   * The fallen heads of the unit before the causeway on the route (the lead's note n2940, Dec 5, 2026, point 6; the
   * bake's data, `fallenBefore`): the same form, their files in this folder; `fallenBeforeHead` lays each over its
   * own box in that unit's area.
   */
  fallenBefore?: Record<string, { tiers: Record<string, HeadRecord> }>;
  /**
   * The mounds of silt and broken stone those heads rest on (the lead's note n3010, Dec 5, 2026, point 3; the
   * bake's data, `fallenBeforeMound`), by the heads' names: one record each, its one file drawn at every tier;
   * `fallenBeforeMound` sets it on the bed under the head's box.
   */
  fallenBeforeMounds?: Record<string, MoundRecord>;
  /**
   * The beds under the causeway's water (`bed.py`): the things of the layout that are the bottom seen through the
   * water beside the paved way (the config's `noFloor`: drawn, never walked), by their names: one record each, its
   * one file drawn at every tier; `bed` sets it at the foot of its own box.
   */
  beds?: Record<string, BedRecord>;
  /**
   * The plinths of the causeway's heads (the same note, point 3): the things of the layout an upright head stands
   * on. Each file holds courses of cut stone inside the layout's box, the stone alone; `plinth` sets it at the box's foot.
   */
  plinths?: Record<string, { tiers: Record<string, HeadRecord> }>;
  /**
   * The stone floors and walls of the causeway (the lead's notes n2550 and n2570, Dec 4, 2026): the steps of the
   * flight, the paved way, the kerbs, the side walls and the wings of the platform that have a built form. Each
   * file holds cut stone inside the layout's box, the stone alone; `stone` sets it at the box's foot.
   */
  stones?: Record<string, { tiers: Record<string, HeadRecord> }>;
};

/** What the config holds of the sample head. */
export interface SampleHeadKeys {
  /** The path of the table of the made models, from the root of the repo. */
  models: string;
  /** The thing of the layout the head stands for, by its name there. */
  solid: string;
  /** The file of the heaviest tier, from the root of the repo. */
  file: string;
  /** The most triangles of the whole model at each lighter tier. */
  triangles: Record<string, number>;
  /** The side of the maps at each tier, in pixels. */
  mapSide: Record<string, number>;
}

function fail(what: string): never {
  throw new Error(`src/scenes/${UNIT}/sample: ${what}`);
}

/** The keys of the sample head, read from the config. */
export function sampleHeadKeys(sources: WalkSources): SampleHeadKeys {
  const build = (sources.config.units as unknown as Record<string, { build?: { models?: string; sampleHead?: Omit<SampleHeadKeys, 'models'> } }>)[UNIT]?.build;
  if (!build?.models || !build.sampleHead) return fail(`the config has no units.${UNIT}.build.models or no units.${UNIT}.build.sampleHead.`);
  return { models: build.models, ...build.sampleHead };
}

/**
 * The tiers, by name: the names under which the config gives the side of the head's maps, one for each tier
 * (`units.<unit>.build.sampleHead.mapSide`). The page carries the unit's build keys and not the config's
 * `tiers` (src/build/page-cut.ts), so the names are read here; the test beside this file holds them to the
 * tiers of the whole config, name for name.
 */
export function tierNames(sources: WalkSources): string[] {
  return Object.keys(sampleHeadKeys(sources).mapSide);
}

/** The tier whose model is the heaviest: the one tier the config gives no count of triangles. */
export function fullTier(sources: WalkSources): string {
  const keys = sampleHeadKeys(sources);
  const full = tierNames(sources).filter((name) => !(name in keys.triangles));
  if (full.length !== 1) return fail(`the config leaves ${full.length} tiers without a count of triangles; it must be one.`);
  return full[0];
}

/** The record of the file made for a tier; left out, the heaviest tier's. A tier the config or the table does not hold stops the build. */
export function headRecord(sources: WalkSources, tier: string = fullTier(sources)): HeadRecord {
  if (!tierNames(sources).includes(tier)) return fail(`"${tier}" is not a tier of the config.`);
  return headTable.tiers[tier] ?? fail(`the table of the made models has no record for the tier "${tier}".`);
}

/** The thing of the layout the sample head stands for. */
export function sampleHeadSolid(sources: WalkSources): LayoutSolid {
  return solidOf(areaOf(sources, UNIT), sampleHeadKeys(sources).solid);
}

/**
 * The sample head as a thing to draw: standing with the middle of its foot on the middle of the foot of the
 * layout's box, turned as the layout turns it. A tier changes how heavy the file is, never where the head
 * stands. The model is in true metres and the pose never scales it.
 *
 * With no tier named it is the thing a scene hands in at every tier: `file` is the heaviest and `files` names
 * the file of each tier, from the table of the made models, so that the drawer draws the one of the page's
 * tier (src/core/draw.ts, `BuiltModel.files`). With a tier named it is that tier's file alone, and no list.
 */
export function sampleHead(sources: WalkSources, tier?: string): BuiltModel {
  return headAt(sources, sampleHeadSolid(sources), (name) => headRecord(sources, name), tier);
}

/** A head as a thing to draw at its thing of the layout, its files those of `record`, tier by tier. */
function headAt(sources: WalkSources, solid: LayoutSolid, record: (tier?: string) => HeadRecord, tier?: string): BuiltModel {
  const [x, y, z] = solid.centre;
  const tall = solid.size?.[1];
  if (tall === undefined) return fail(`"${solid.name}" of world/layout.json has no size.`);
  return {
    is: 'model',
    part: partOf(UNIT, solid.name),
    unit: UNIT,
    standIn: false,
    file: record(tier).file,
    ...(tier === undefined ? { files: Object.fromEntries(tierNames(sources).map((name) => [name, record(name).file])) } : {}),
    pose: { p: [x, y - tall / 2, z], q: turnAboutY(solid.turn_y_deg ?? 0) },
  };
}

/**
 * The other heads of the causeway that have a built form (the lead's note n2500, Dec 4, 2026, point 2): the
 * things of the layout the table of the made models names under `others`, in the table's order. Each is a
 * variant of the sample head, baked by the same script from a data file of its own
 * (pipeline/blender/causeway/sample/variants.py). A name the layout does not hold stops the build.
 */
export function otherHeadSolids(sources: WalkSources): LayoutSolid[] {
  const area = areaOf(sources, UNIT);
  return Object.keys(headTable.others ?? {}).map((name) => solidOf(area, name));
}

/** The record of the file drawn for another head at a tier; left out, the heaviest tier's. */
export function otherHeadRecord(sources: WalkSources, name: string, tier: string = fullTier(sources)): HeadRecord {
  if (!tierNames(sources).includes(tier)) return fail(`"${tier}" is not a tier of the config.`);
  return headTable.others?.[name]?.tiers[tier] ?? fail(`the table of the made models has no record of "${name}" for the tier "${tier}".`);
}

/** Another head as a thing to draw, placed as the sample head is: the middle of its foot on the middle of the foot of its own box of the layout. */
export function otherHead(sources: WalkSources, name: string, tier?: string): BuiltModel {
  return headAt(sources, solidOf(areaOf(sources, UNIT), name), (t) => otherHeadRecord(sources, name, t), tier);
}

/** The fallen heads that have a built form: the things of the layout the table names under `fallen`, in the table's order. */
export function fallenHeadSolids(sources: WalkSources): LayoutSolid[] {
  const area = areaOf(sources, UNIT);
  return Object.keys(headTable.fallen ?? {}).map((name) => solidOf(area, name));
}

/** The record of the file drawn for a fallen head at a tier; left out, the heaviest tier's. */
export function fallenHeadRecord(sources: WalkSources, name: string, tier: string = fullTier(sources)): HeadRecord {
  if (!tierNames(sources).includes(tier)) return fail(`"${tier}" is not a tier of the config.`);
  return headTable.fallen?.[name]?.tiers[tier] ?? fail(`the table of the made models has no record of the fallen head "${name}" for the tier "${tier}".`);
}

/** Two turns as one: first `b`, then `a`. */
function turnsOf(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
}

/** A direction as a turn leaves it. */
export function turnedBy(q: Quat, v: Vec3): Vec3 {
  const [x, y, z, w] = q;
  const t: Vec3 = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]];
}

/**
 * How a fallen head is raised and tilted out of its box of the layout (the lead's note n2570 of Dec 4, 2026,
 * ASK 2: a dressed shape may pass its rough solid while the walker's path stays clear). Numbers of the bake's
 * data file, one for the head left of the walker's way and one for the head right of it: `fallenTiltDeg`, how far
 * the crown is lifted from lying flat, and `fallenRiseM`, how far the middle of the head's height stands over
 * the middle of its box; and `fallenOutM` and `fallenAlongM`, how far that middle stands from the box's middle along x
 * (counted outward of the walker's way in the data; `outXM`, signed in the world's x) and along z (`outZM`); and `fallenTurnDeg`,
 * how far the dressed head is turned about the upright beyond the layout's turn of its thing (`turnDeg`); and `fallenFaceUpDeg`, how far it is first turned about its own long line so that its face looks up (`rollDeg`). No point and no solid of the layout moves: the box stays what the walk reads.
 */
export function fallenPose(outward: number, own?: Record<string, unknown>): { tiltDeg: number; riseM: number; outXM: number; outZM: number; turnDeg: number; rollDeg: number } {
  const numbers = headData.numbers as unknown as Record<string, { v: unknown } | undefined>;
  const of = (name: string): number => {
    // `own`: the numbers of a head that has its own in the place of the ones a side (the data's `fallenBefore`)
    const v = own !== undefined ? own[name] : (numbers[name]?.v as number[] | undefined)?.[outward < 0 ? 0 : 1];
    return typeof v === 'number' && Number.isFinite(v) ? v : fail(`the bake's data file has no number ${name} for a fallen head on that side.`);
  };
  // a standing head's size laid over the middle of its box reaches into the far head's box and its plinth's: the dressed shape stands off the box's middle, by the data's `fallenOutM` along x and `fallenAlongM` along z (the lead's note n2620, point 1); the box does not move
  // take 7: before it is laid over, the head is turned about its own long line by the data's `fallenFaceUpDeg`, toward the side that lies up, so that its face looks up to the light and to the camera (`rollDeg`, signed as a turn about the file's upright)
  // take 6: the dressed head is turned about the upright beyond the layout's own turn of its thing, by the data's `fallenTurnDeg`, so that its face shows to the camera of the unit's picture; the box does not turn
  return { tiltDeg: of('fallenTiltDeg'), riseM: of('fallenRiseM'), outXM: (outward < 0 ? -1 : 1) * of('fallenOutM'), outZM: of('fallenAlongM'), turnDeg: of('fallenTurnDeg'), rollDeg: -outward * of('fallenFaceUpDeg') };
}

/**
 * A fallen head as a thing to draw. Its file holds the head upright, its foot at the origin. Here it is laid
 * over: turned about its own line from back to front until its crown points away from the middle of the walker's
 * way (the mean x of the area's path points), lifted from flat by the data's tilt, its face looking where
 * an upright head looks and up by the data's `fallenFaceUpDeg`; then turned as the layout turns its thing and on by the data's turn; and set so that the middle of its height
 * stands over the middle of the layout's box, raised by the data's rise (`fallenPose`). The pose never scales it.
 */
export function fallenHead(sources: WalkSources, name: string, tier?: string): BuiltModel {
  return laid(sources, UNIT, name, (t) => fallenHeadRecord(sources, name, t), tier);
}

/** A fallen head of a unit laid over its box of the layout, as `fallenHead` says; `own`: its own numbers in the place of the ones a side. */
function laid(sources: WalkSources, unit: string, name: string, record: (tier?: string) => HeadRecord, tier?: string, own?: Record<string, unknown>): BuiltModel {
  const area = areaOf(sources, unit);
  const solid = solidOf(area, name);
  // the head's own height, upright as its file holds it: a fallen head is a standing head's size, larger than its box (the lead's note n2620)
  const long = record(tier).lying?.tall;
  if (long === undefined) return fail(`the record of the fallen head "${solid.name}" does not say how tall the head is.`);
  if (area.path.length === 0) return fail(`the area of the unit ${unit} has no path.`);
  const way = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
  const outward = solid.centre[0] < way ? -1 : 1;
  const { tiltDeg, riseM, outXM, outZM, turnDeg, rollDeg } = fallenPose(outward, own);
  const over = (-outward * (Math.PI / 2 - (tiltDeg * Math.PI) / 180)) / 2;
  const lie: Quat = [0, 0, Math.sin(over), Math.cos(over)];
  const q = turnsOf(turnAboutY((solid.turn_y_deg ?? 0) + turnDeg), turnsOf(lie, turnAboutY(rollDeg)));
  const half = turnedBy(q, [0, long / 2, 0]);
  return {
    is: 'model',
    part: partOf(unit, solid.name),
    unit,
    standIn: false,
    file: record(tier).file,
    ...(tier === undefined ? { files: Object.fromEntries(tierNames(sources).map((t) => [t, record(t).file])) } : {}),
    pose: { p: [solid.centre[0] + outXM - half[0], solid.centre[1] + riseM - half[1], solid.centre[2] + outZM - half[2]], q },
  };
}

/**
 * The unit before the causeway on the route: the one named before it among the config's units. Its fallen head
 * is built from the causeway's fallen-head form (the lead's note n2940, Dec 5, 2026, point 6).
 */
export function unitBefore(sources: WalkSources): string {
  const names = Object.keys(sources.config.units as Record<string, unknown>);
  const at = names.indexOf(UNIT);
  return at > 0 ? names[at - 1] : fail(`the config names no unit before ${UNIT}.`);
}

/** The fallen heads of the unit before the causeway that have a built form: the things of the layout the table names under `fallenBefore`, in the table's order. */
export function fallenBeforeSolids(sources: WalkSources): LayoutSolid[] {
  const area = areaOf(sources, unitBefore(sources));
  return Object.keys(headTable.fallenBefore ?? {}).map((name) => solidOf(area, name));
}

/** The record of the file drawn for such a head at a tier; left out, the heaviest tier's. */
export function fallenBeforeRecord(sources: WalkSources, name: string, tier: string = fullTier(sources)): HeadRecord {
  if (!tierNames(sources).includes(tier)) return fail(`"${tier}" is not a tier of the config.`);
  return headTable.fallenBefore?.[name]?.tiers[tier] ?? fail(`the table of the made models has no record of the fallen head "${name}" of the unit before for the tier "${tier}".`);
}

/**
 * A fallen head of the unit before the causeway as a thing to draw: a part of that unit, laid over its own box
 * there as `fallenHead` lays the causeway's, by the data's `fallenBefore` in the place of the numbers a side.
 * That unit's drawing hands it in, in the place of the part's stand-in.
 */
export function fallenBeforeHead(sources: WalkSources, name: string, tier?: string): BuiltModel {
  const own = (headData.numbers as unknown as Record<string, { v: Record<string, unknown> } | undefined>).fallenBefore?.v;
  if (own === undefined) return fail("the bake's data file has no fallenBefore.");
  return laid(sources, unitBefore(sources), name, (t) => fallenBeforeRecord(sources, name, t), tier, own);
}

/** The record of the mound under a fallen head of the unit before the causeway: one file for every tier. */
export function fallenBeforeMoundRecord(name: string): MoundRecord {
  return headTable.fallenBeforeMounds?.[name] ?? fail(`the table of the made models has no record of the mound under the fallen head "${name}" of the unit before.`);
}

/**
 * The top of the bed under a place of a unit's area: the highest top, at that place seen from above, of the things
 * of the unit's kinds of floor that lie under the unit's water (`units.<unit>.build.kinds`).
 */
export function bedTopUnder(sources: WalkSources, unit: string, at: readonly number[]): number {
  const kinds = (sources.config.units as unknown as Record<string, { build?: { kinds?: { floors?: string[]; waters?: string[] } } }>)[unit]?.build?.kinds;
  if (!kinds?.floors || !kinds.waters) return fail(`the config has no units.${unit}.build.kinds.floors or no units.${unit}.build.kinds.waters.`);
  const solids = areaOf(sources, unit).solids;
  const top = (s: LayoutSolid): number => s.centre[1] + (s.size?.[1] ?? 0) / 2;
  const waters = solids.filter((s) => kinds.waters!.includes(s.kind)).map(top);
  if (waters.length === 0) return fail(`the area of the unit ${unit} has no water.`);
  const water = Math.min(...waters);
  const beds = solids.filter((s) => kinds.floors!.includes(s.kind) && s.size !== undefined && top(s) < water && Math.abs(at[0] - s.centre[0]) <= s.size[0] / 2 && Math.abs(at[2] - s.centre[2]) <= s.size[2] / 2).map(top);
  return beds.length > 0 ? Math.max(...beds) : fail(`the area of the unit ${unit} has no bed under ${at[0]}, ${at[2]}.`);
}

/**
 * The mound of silt and broken stone a fallen head of the unit before the causeway rests on (the lead's note
 * n3010, Dec 5, 2026, point 3), as a thing to draw: a piece of the head's own part, the middle of its foot on the
 * top of the bed under the middle of the head's box of the layout, turned as the layout turns the box, never
 * scaled. Its one file serves every tier. The box stays what the walk reads.
 */
export function fallenBeforeMound(sources: WalkSources, name: string): BuiltModel {
  const unit = unitBefore(sources);
  const solid = solidOf(areaOf(sources, unit), name);
  return {
    is: 'model',
    part: partOf(unit, solid.name),
    unit,
    standIn: false,
    piece: 'mound',
    file: fallenBeforeMoundRecord(name).file,
    pose: { p: [solid.centre[0], bedTopUnder(sources, unit, solid.centre), solid.centre[2]], q: turnAboutY(solid.turn_y_deg ?? 0) },
  };
}

/** Every thing of the unit before the causeway that this folder has built: its fallen heads, then the mound each rests on. */
export function builtBefore(sources: WalkSources, tier?: string): BuiltModel[] {
  const solids = fallenBeforeSolids(sources);
  return [...solids.map((solid) => fallenBeforeHead(sources, solid.name, tier)), ...solids.filter((solid) => headTable.fallenBeforeMounds?.[solid.name] !== undefined).map((solid) => fallenBeforeMound(sources, solid.name))];
}

/** The plinths that have a built form: the things of the layout the table names under `plinths`, in the table's order. */
export function plinthSolids(sources: WalkSources): LayoutSolid[] {
  const area = areaOf(sources, UNIT);
  return Object.keys(headTable.plinths ?? {}).map((name) => solidOf(area, name));
}

/** The record of the file drawn for a plinth at a tier; left out, the heaviest tier's. */
export function plinthRecord(sources: WalkSources, name: string, tier: string = fullTier(sources)): HeadRecord {
  if (!tierNames(sources).includes(tier)) return fail(`"${tier}" is not a tier of the config.`);
  return headTable.plinths?.[name]?.tiers[tier] ?? fail(`the table of the made models has no record of the plinth "${name}" for the tier "${tier}".`);
}

/** A plinth as a thing to draw: the middle of its foot on the middle of the foot of its own box of the layout, turned as the layout turns it, never scaled. */
export function plinth(sources: WalkSources, name: string, tier?: string): BuiltModel {
  return headAt(sources, solidOf(areaOf(sources, UNIT), name), (t) => plinthRecord(sources, name, t), tier);
}

/**
 * The beds of the causeway that have a built form: the things of the layout the table of the made models names
 * under `beds`, in the table's order. A bed is the bottom that is seen through the water beside the paved way
 * (the config's `noFloor`: drawn, never walked).
 */
export function bedSolids(sources: WalkSources): LayoutSolid[] {
  const area = areaOf(sources, UNIT);
  return Object.keys(headTable.beds ?? {}).map((name) => solidOf(area, name));
}

/** The record of a bed's one file, which serves every tier. */
export function bedRecord(name: string): BedRecord {
  return headTable.beds?.[name] ?? fail(`the table of the made models has no record of the bed "${name}".`);
}

/**
 * True where a part's row reads stand-in in a list of parts: this unit's `parts.json`, the rows that
 * `parts/PARTS.json` is written from. A made file that the page draws for such a part carries the flag of a
 * stand-in (`BuiltModel.standIn`, src/core/draw.ts): the `standins` view marks it and the picture's flag counts
 * it, while the picture draws the file as it draws any other. No row's word is changed here: the word is the
 * lead's. The word is the first state of `tools.parts.madeBy` in the config; `bed.test.ts` holds the two together.
 */
export const readsStandIn = (part: string, list: { parts: readonly { id: string; state: string }[] } = rows): boolean =>
  list.parts.some((row) => row.id === part && row.state === 'stand-in');

/**
 * A bed as a thing to draw: the middle of its foot on the middle of the foot of its own box of the layout, turned
 * as the layout turns it, never scaled; its one file at every tier. The layout's box stays what the world reads.
 * It carries the flag of a stand-in while its row reads so (`readsStandIn`): the bed beside the causeway was a
 * recorded stand-in (the lead's ruling of Dec 9, 2026, 7:18 PM MT; the deputy's note n3729 of Dec 10, 2026)
 * while `bed.py` made its file: a script without Blender that bakes no height or normal map, which is not the way
 * kit/03-METHOD.md plans a place (The places), so its file was drawn and marked, and its row did not read built.
 * Since the take of Dec 11, 2026 (the deputy's notes n4119 and n4121) the file is modelled and baked by
 * `bed_bake.py`, a headless Blender script on the bake branch that the row names; the flag follows the row's word
 * as before, and nothing here reads which script made the file.
 */
export function bed(sources: WalkSources, name: string, tier?: string): BuiltModel {
  const solid = solidOf(areaOf(sources, UNIT), name);
  return { ...headAt(sources, solid, () => bedRecord(name) as unknown as HeadRecord, tier), standIn: readsStandIn(partOf(UNIT, solid.name)) };
}

/**
 * What the config says of the unit's kinds of things (`units.<unit>.build.kinds`, `noFloor`): the kinds it counts
 * among the unit's floors and solids, and the things it names as no floor. The stone floors and walls are told by them.
 */
export function stoneKeys(sources: WalkSources): { kinds: string[]; floors: string[]; noFloor: string[] } {
  const build = (sources.config.units as unknown as Record<string, { build?: { kinds?: { floors?: string[]; solids?: string[] }; noFloor?: string[] } }>)[UNIT]?.build;
  if (!build?.kinds?.floors || !build.kinds.solids) return fail(`the config has no units.${UNIT}.build.kinds.floors or no units.${UNIT}.build.kinds.solids.`);
  return { kinds: [...build.kinds.floors, ...build.kinds.solids], floors: [...build.kinds.floors], noFloor: build.noFloor ?? [] };
}

/** The stone floors and walls that have a built form: the things of the layout the table names under `stones`, in the table's order. */
export function stoneSolids(sources: WalkSources): LayoutSolid[] {
  const area = areaOf(sources, UNIT);
  return Object.keys(headTable.stones ?? {}).map((name) => solidOf(area, name));
}

/** The record of the file drawn for a stone floor or wall at a tier; left out, the heaviest tier's. */
export function stoneRecord(sources: WalkSources, name: string, tier: string = fullTier(sources)): HeadRecord {
  if (!tierNames(sources).includes(tier)) return fail(`"${tier}" is not a tier of the config.`);
  return headTable.stones?.[name]?.tiers[tier] ?? fail(`the table of the made models has no record of the stone floor or wall "${name}" for the tier "${tier}".`);
}

/**
 * A stone floor or wall as a thing to draw: the middle of its foot on the middle of the foot of its own box of
 * the layout, turned as the layout turns it, never scaled. The walker's floor stays the layout's: this is what is drawn.
 */
export function stone(sources: WalkSources, name: string, tier?: string): BuiltModel {
  const solid = solidOf(areaOf(sources, UNIT), name);
  return { ...headAt(sources, solid, (t) => stoneRecord(sources, name, t), tier), failedStandIn: standInOf(UNIT, solid) };
}

/**
 * Every thing of the causeway that has a built form, the sample head first, then the other upright heads, the
 * plinths, the beds under the water, the fallen heads, and the stone floors and walls last: what the causeway's drawing hands in.
 */
export function builtHeads(sources: WalkSources, tier?: string): BuiltModel[] {
  return [
    sampleHead(sources, tier),
    ...otherHeadSolids(sources).map((solid) => otherHead(sources, solid.name, tier)),
    ...plinthSolids(sources).map((solid) => plinth(sources, solid.name, tier)),
    ...bedSolids(sources).map((solid) => bed(sources, solid.name, tier)),
    ...fallenHeadSolids(sources).map((solid) => fallenHead(sources, solid.name, tier)),
    ...stoneSolids(sources).map((solid) => stone(sources, solid.name, tier)),
  ];
}

/** The record of the file a built head draws at a tier, by the head's part: the sample head's, or another head's. */
function recordOfPart(sources: WalkSources, part: string, tier: string): HeadRecord {
  const other = otherHeadSolids(sources).find((solid) => partOf(UNIT, solid.name) === part);
  const lies = fallenHeadSolids(sources).find((solid) => partOf(UNIT, solid.name) === part);
  if (lies) return fallenHeadRecord(sources, lies.name, tier);
  const before = fallenBeforeSolids(sources).find((solid) => partOf(unitBefore(sources), solid.name) === part);
  if (before) return fallenBeforeRecord(sources, before.name, tier);
  const bears = plinthSolids(sources).find((solid) => partOf(UNIT, solid.name) === part);
  if (bears) return plinthRecord(sources, bears.name, tier);
  const paves = stoneSolids(sources).find((solid) => partOf(UNIT, solid.name) === part);
  if (paves) return stoneRecord(sources, paves.name, tier);
  const lower = bedSolids(sources).find((solid) => partOf(UNIT, solid.name) === part);
  if (lower) return bedRecord(lower.name) as unknown as HeadRecord;
  return other ? otherHeadRecord(sources, other.name, tier) : headRecord(sources, tier);
}

/**
 * What is wrong with the list of files by tier a thing hands in for a built head (the sample head, or another
 * head by its part): nothing where it names every tier of the config, each under the file the table of the
 * made models has for that head at that tier, and no other name.
 */
export function filesFaults(thing: BuiltModel, sources: WalkSources): string[] {
  const faults: string[] = [];
  const tiers = tierNames(sources);
  if (thing.files === undefined) return [`"${thing.part}" hands in no list of files by tier.`];
  for (const tier of tiers) {
    const want = recordOfPart(sources, thing.part, tier).file;
    if (!Object.hasOwn(thing.files, tier)) faults.push(`"${thing.part}" names no file for the tier "${tier}".`);
    else if (thing.files[tier] !== want) faults.push(`"${thing.part}" names "${thing.files[tier]}" for the tier "${tier}": not the file the table has, "${want}".`);
  }
  for (const name of Object.keys(thing.files)) if (!tiers.includes(name)) faults.push(`"${thing.part}" names a file under "${name}", which is no tier of the config.`);
  return faults;
}
