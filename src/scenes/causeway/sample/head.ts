// The sample causeway head (kit/03-METHOD.md, Hero things; kit/08-BUILD-ORDER.md, Phase 3, One hero thing):
// one head of the causeway as a built model, sculpted by Blender script from its sheet, placed where
// world/layout.json has the head it stands for. It draws nothing itself: it returns the thing the
// causeway's own drawing hands to the engine (src/core/draw.ts, `BuiltModel`). Which thing of the layout
// it is, the model's file and how light it is at a lighter tier are the config's
// (`units.<unit>.build.sampleHead`); the table of the made files, one record a tier, is the one the
// config names (`units.<unit>.build.models`), written by the bake; it lies beside the files it names, where
// the look reads the same table for the sheets of a material (`maps`: none, the head's maps lie in its files).
import { turnAboutY, type BuiltModel } from '../../../core/draw.ts';
import type { LayoutSolid, WalkSources } from '../../../walk/sources.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import table from '../../../../public/models/causeway/models.json';

/** One made file of the head, as the bake recorded it. */
export interface HeadRecord {
  tier: string; file: string; bytes: number; sha256: string; layoutSolid: string;
  meshes: { material: string; triangles: number; points: number }[];
  mapSize: number;
}

/** The table of the made models, as the bake wrote it: a record for each tier. */
export const headTable = table as unknown as {
  maps: Record<string, unknown>; mapsByFile?: Record<string, Record<string, unknown>>; tiers: Record<string, HeadRecord>;
  /**
   * The other heads of the causeway (the lead's note n2500, Dec 4, 2026, point 2), by their names in the layout:
   * for each, the record of the file drawn at each tier. A far head may name a lighter tier's file at a heavier tier.
   */
  others?: Record<string, { tiers: Record<string, HeadRecord> }>;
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

/** Every head of the causeway that has a built form, the sample head first: what the causeway's drawing hands in. */
export function builtHeads(sources: WalkSources, tier?: string): BuiltModel[] {
  return [sampleHead(sources, tier), ...otherHeadSolids(sources).map((solid) => otherHead(sources, solid.name, tier))];
}

/** The record of the file a built head draws at a tier, by the head's part: the sample head's, or another head's. */
function recordOfPart(sources: WalkSources, part: string, tier: string): HeadRecord {
  const other = otherHeadSolids(sources).find((solid) => partOf(UNIT, solid.name) === part);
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
