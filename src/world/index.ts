// The look, as the page finds it (src/core/look-hook.ts: `makeLook(facts)`, found by this file's place). The
// page calls it once at its start with the folders' cut of the config, the two world files and the look file,
// and is handed the hook: the light by group, the grade, the dressing of a built model, and the drawing of a
// sample of the outside (the water's mirror, the world, the fog with the sun's shafts) in the drawer's place.
//
// The shapes below say what this file takes and hands over, by structure: they are the engine's `LookFacts`,
// `LookScene` and `LookHook`, written out here so that this folder stands on a tree that has no hook yet.
//
// Where the walker's eyes stand in no area of the outside (an area of world/layout.json with a fog), the look
// draws the drawer's own plain pass and hands in no grade, and lights it with the inside's first light
// (./inside.ts) in the place of the drawer's own lights: the daylight through the openings the layout gives.
import type * as THREE from 'three';
import type { BuiltWater } from '../core/draw.ts';
import type { LookWithout } from '../core/look-hook.ts';
import type { FrameRenderer, GradeNumbers, SampleContext } from '../core/renderer.ts';
import type { WorldPicture } from '../core/standins.ts';
import { configPaths } from './config-paths.ts';
import { FlyingWater, isSourceMesh, sourceDrawn as lookDrawsSource } from './flying.ts';
import { InsideAir, floorsOf, roomMurkOf } from './air.ts';
import { InsideLook } from './inside.ts';
import { lanternTimesAt, marchStepsOf, readLook, type LookNumbers, type Triple } from './look.ts';
import { Sheets, pageSheets, type SheetLoader } from './maps.ts';
import { LIGHT_VIEW, OutsideLook, outsideAtOf, placeShare, skyDomeOf, type Ring, type Wake } from './outside.ts';
import { TEXELS_KEY, TEXELS_SKY, TEXELS_VIEW, TexelsPass, heldAtOf } from './texels.ts';
import { RoomWater, coneFactsOf, feetOf, risenOf, roomPartsOf, thrownPoolsOf } from './pool.ts';
import { shoreFeet } from './shore.ts';
import { GLOW_BEAMS, THROWN_POOLS, roomSoftOf, setGlow, setThrown, sidePlacesOf, softPlacesOf } from './surfaces.ts';
import { attach, during, protect } from './restore.ts';
import { SecondaryFault, SecondarySheets, boundedSheet, duplicate, flatOf, type Resolution } from './secondary.ts';
import { sheetOf, waterDrawnOf, type SheetDrawn, type WaterFacts } from './water-drawn.ts';

/** What the page hands the look at its start. */
export interface LookFactsIn {
  config: Record<string, unknown>;
  layout: unknown;
  inventory: unknown;
  lookFile: unknown | null;
}

/** The light of one group, as the drawer of models takes it (src/core/draw.ts, GroupLight). */
export type GroupLightOut =
  | { kind: 'far'; to: Triple; colour: Triple; strength: number }
  | { kind: 'dome'; above: Triple; below: Triple; strength: number }
  | { kind: 'point'; at: Triple; colour: Triple; strength: number; reachM: number; leastM?: number };

/** What the look is handed to draw a sample from. */
export interface LookSceneIn {
  group: THREE.Object3D;
  camera: THREE.PerspectiveCamera;
  picture: WorldPicture;
}

/**
 * The wakes of a tick's picture: of the marks on the water (the drawing contract's `marks`, laid into the picture
 * as `waterMarks`), those that move. A mark heads as the walk reads a turn (0 degrees looks down -z, a turn to the
 * left counts up), so its way in plan is (-sin, -cos) of that turn. A mark with no heading or no speed is a ring's
 * and draws no wake; a picture without the field has none.
 */
export function wakesOf(marks: WorldPicture['waterMarks']): Wake[] {
  return (marks ?? []).filter((mark) => mark.headingDeg !== undefined && (mark.speedMps ?? 0) > 0).map((mark): Wake => {
    const turn = ((mark.headingDeg as number) * Math.PI) / 180;
    return { x: mark.at[0], z: mark.at[2], heading: [-Math.sin(turn), -Math.cos(turn)], speedMps: mark.speedMps as number, strong01: mark.strength };
  });
}

/** A ring's mark of a tick's picture: where it started, how many ticks ago, and how strong. */
export interface RingMark { x: number; z: number; ageTicks: number; strength: number }

/**
 * The rings of a tick's picture: of the marks on the water, those that do not move (a mark with no heading or no
 * speed) and were born before the picture's own tick, each with its age in ticks at that tick. A mark born at the
 * picture's own tick is the thing itself where it stands in the water now (the walk hands a standing walker's mark
 * anew at every tick, src/walk/marks.ts, marksOf): no ring has left it yet, and one that is born this tick is seen
 * from the next. A picture that names no tick has none: a ring without an age would start anew at every picture.
 */
export function ringMarksOf(marks: WorldPicture['waterMarks'], tick: number | undefined): RingMark[] {
  if (tick === undefined) return [];
  return (marks ?? []).filter((mark) => !(mark.headingDeg !== undefined && (mark.speedMps ?? 0) > 0) && mark.bornTick < tick)
    .map((mark): RingMark => ({ x: mark.at[0], z: mark.at[2], ageTicks: tick - mark.bornTick, strength: mark.strength }));
}

/** Those rings as the water takes them at a time of the drawing: each was born its age before that time, at `tickHz` ticks a second. */
export function ringsAt(marks: readonly RingMark[], seconds: number, tickHz: number): Ring[] {
  return marks.map((mark): Ring => ({ x: mark.x, z: mark.z, bornSeconds: seconds - mark.ageTicks / tickHz, strength: mark.strength }));
}

/** Where the flame of the carried light is, by the picture of a tick: null where the picture names none. */
export function carriedPlaceOf(picture: WorldPicture): Triple | null {
  const at = (picture as { carriedLight?: readonly number[] | null }).carriedLight;
  return Array.isArray(at) && at.length === 3 && at.every((n) => Number.isFinite(n)) ? [at[0], at[1], at[2]] : null;
}

/**
 * The carried light as the drawer of models takes it: a point light at the flame, colour, strength and reach from
 * the look's file, and its least distance where the file has one (a surface nearer the flame than `leastM` metres is
 * lit as if it stood that far away). With no least distance the light is handed as it was before the key stood.
 * Inside, where the lantern is the walker's own light, its strength is the file's times `inside.lanternTimes`, or
 * times the number of the room the flame stands in where `inside.lanternTimesByArea` has a row for it (`areaId`), and
 * its least distance is `inside.lanternLeastM`: nearer than outside, so that the light falls off across a wall
 * beside him and leaves a pool, not an even flood.
 */
export function carriedLightOf(look: LookNumbers, at: Triple, inside = false, areaId: string | null = null): GroupLightOut {
  const light = { kind: 'point' as const, at, colour: look.lantern.colour, strength: look.lantern.strength * (inside ? lanternTimesAt(look, areaId) : 1), reachM: look.lantern.reachM };
  const leastM = inside ? look.inside.lanternLeastM : look.lantern.leastM;
  return leastM > 0 ? { ...light, leastM } : light;
}

/** The hook the page is handed. */
/** Check phase before interpreting rows. Submission is not proof of visibility or GPU success. */
export interface WaterSample {
  diagnostic: string | null; phase: string; rows: Resolution[];
}
export interface LookOut {
  readonly waterSample: WaterSample;
  readonly grade?: GradeNumbers;
  readonly views: readonly string[];
  /**
   * The light groups at a tick. `carriedLight` is where the flame of the carried light is in the world, in metres:
   * with a place the group of the carried light is handed too, as a point light with the look file's numbers; with
   * none (left out, or null) the list is the one of a world where no light is carried, the same object every time.
   */
  lights(tick: number, world: unknown, carriedLight?: Triple | null): Readonly<Record<string, GroupLightOut>>;
  /** Takes the picture of a tick. Its `carriedLight`, where it has one, is where the flame is: the look lights from there. */
  setPicture(picture: WorldPicture): void;
  beginFrame(frame: FrameRenderer, seconds: number, tierSamples: number, tier?: string): void;
  drawSample(ctx: SampleContext, scene: LookSceneIn): void;
  dressModel(thing: unknown, object: THREE.Object3D): void;
  /** Warm sheets for a parsed spare, without changing or placing its meshes. */
  prepareModel(file: string, source: THREE.Object3D, signal?: AbortSignal): void | Promise<void>;
  /** Resolves once no sheet of a dressed model is on its way (./maps.ts). It never rejects. */
  settled(): Promise<void>;
  /**
   * Whether the look draws a surface of water for a built sheet (src/core/look-hook.ts, `surfaceOf`): a word on the
   * sheet alone, asked with the eyes at the sheet's own place (./water-drawn.ts).
   */
  surfaceOf(sheet: BuiltWater): boolean;
  /**
   * Whether the look draws a source of particles with its own line (./flying.ts): a word on the source alone, by
   * the name of the surface it asks for and the look file the look was made from. A source it answers false for
   * is left as the drawer draws it.
   */
  sourceDrawn(source: unknown): boolean;
  /**
   * Every sheet or table of sheets that could not be read, with why: its surface keeps the look's own made grain.
   * And every built sheet of water of the picture set last that the look draws no surface for, by its part.
   */
  readonly without: readonly LookWithout[];
}

type Box = { min: Triple; max: Triple };
interface AreaIn { id: string; bounds: Box; outside: boolean; waterY: number | null; /** The height of the bed under its water, where the layout names one. */ bedY?: number | null; /** The height of its floor, where the layout names one. */ floorY?: number | null }

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const isTriple = (v: unknown): v is Triple => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));

/** A key of the page's cut of the config, by its path: a miss is loud, with the path and the file that names it. */
function configAt(config: Record<string, unknown>, path: string): unknown {
  if (!configPaths.includes(path)) throw new Error(`src/world/index.ts reads \`${path}\`, which src/world/config-paths.ts does not name.`);
  let at: unknown = config;
  for (const key of path.split('.')) {
    if (!isRecord(at) || !Object.hasOwn(at, key)) throw new Error(`The page's cut of config/showcase.json has no key \`${path}\` (src/world/config-paths.ts names it).`);
    at = at[key];
  }
  return at;
}

/**
 * What ./water-drawn.ts needs to say which sheet of water has a surface: the areas, the height of the open swamp's
 * water, the middle it is laid about (the box that the areas of the outside fill) and the two numbers of the look file.
 */
export function waterFactsOf(areas: readonly AreaIn[], look: Pick<LookNumbers, 'water'>): WaterFacts {
  const outsideAreas = areas.filter((a) => a.outside);
  const wet = outsideAreas.find((a) => a.waterY !== null);
  if (!wet || wet.waterY === null) throw new Error('No area of world/layout.json has a fog and a water line: the look of the outside has nowhere to stand.');
  const middle = (i: number) => (Math.min(...outsideAreas.map((a) => a.bounds.min[i])) + Math.max(...outsideAreas.map((a) => a.bounds.max[i]))) / 2;
  return { areas, waterY: wet.waterY, middle: [middle(0), middle(2)], reachM: look.water.reachM, nearM: look.water.mirrorKeepUnderM };
}

/**
 * Whether the look hides a shape of the drawer's in the sample it draws because it is the flat shape of a built
 * sheet of water (`userData.water`, src/core/standins.ts) that the look draws a surface for: `drawn` is the record
 * of the picture's built sheets (./water-drawn.ts). A built sheet without a surface keeps its flat shape in sight.
 */
export function hidesBuiltWater(userData: unknown, drawn: readonly SheetDrawn[]): boolean {
  if (!isRecord(userData) || userData.particles === true || userData.water !== true || typeof userData.part !== 'string') return false;
  const piece = typeof userData.piece === 'string' ? userData.piece : null;
  return drawn.some((row) => row.built && row.by !== null && row.part === userData.part && row.piece === piece);
}

// Two motions are not described by a single room box at the sheet's current height.
// Compile their exact plan from the same layout as the drawing. Never turn the
// enclosing escape area into a room, or accept an arbitrary face across a gap.
function templeSheets(layout: unknown, areas: readonly AreaIn[]): (s: BuiltWater) => boolean {
  const none = () => false;
  if (!isRecord(layout) || !Array.isArray(layout.areas)) return none;
  const source = layout.areas.filter(isRecord);
  const entries = source.filter(a => a.unit === 'escape');
  const water = entries[0]?.water;
  if (entries.length !== 1 || !isRecord(water) || !isRecord(water.temple_goes_down)) return none;
  const { areas: ids, settled_m: limit } = water.temple_goes_down;
  if (!Array.isArray(ids) || typeof limit !== 'number' || !Number.isFinite(limit) || limit <= 0) return none;
  // As in sinkingOf, a qualified entry (only the front of the gate) is not a whole room.
  const whole = ids.filter((id): id is string => typeof id === 'string' && /^\S+$/.test(id));
  const rooms = areas.filter(a => whole.includes(a.id));
  if (!whole.length || rooms.length !== whole.length || new Set(whole).size !== whole.length ||
      whole.some(id => rooms.filter(a => a.id === id).length !== 1) || rooms.some(a => a.outside)) return none;

  type Plan = { unit: string; x: number; z: number; hx: number; hz: number };
  const beds = new Map<string, Plan & { y: number; depth: number }>();
  for (const room of rooms) {
    const data = source.find(a => a.id === room.id);
    if (!data || typeof data.unit !== 'string' || !data.unit || !Array.isArray(data.solids)) return none;
    for (const solid of data.solids.filter(isRecord)) {
      if (solid.kind !== 'water' || solid.shape !== 'box' || solid.moves !== false || solid.turn_y_deg !== 0 ||
          typeof solid.name !== 'string' || !isTriple(solid.centre) || !isTriple(solid.size) || !solid.size.every(n => n > 0)) continue;
      const [x, cy, z] = solid.centre, [w, depth, d] = solid.size;
      const name = solid.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const part = data.unit + '.' + name;
      if (!name || beds.has(part)) return none;
      beds.set(part, { unit: data.unit, x, y: cy + depth / 2, z, hx: w / 2, hz: d / 2, depth });
    }
  }
  // waterOf uses one rectangle over the escape route and the other whole
  // rooms. Recognise only that rectangle and its bed, never its bounding box alone.
  const levels = water.inside_levels;
  const spanning = Array.isArray(levels) && levels.length > 0 &&
    levels.every(l => isRecord(l) && typeof l.area === 'string' && whole.includes(l.area));
  const lo = (i: number) => Math.min(...rooms.map(a => a.bounds.min[i]));
  const hi = (i: number) => Math.max(...rooms.map(a => a.bounds.max[i]));
  const flood = { unit: 'escape', x: (lo(0) + hi(0)) / 2, z: (lo(2) + hi(2)) / 2,
    hx: (hi(0) - lo(0)) / 2, hz: (hi(2) - lo(2)) / 2 };
  const floor = lo(1), ceiling = hi(1);
  return s => {
    const [x, y, z] = s.pose.p, [a, b, c, w] = s.pose.q;
    if (s.piece !== undefined || a !== 0 || b !== 0 || c !== 0 || w !== 1) return false;
    const { depthM, outline: p } = s.shape;
    const matches = (t: Plan) => s.unit === t.unit && x === t.x && z === t.z && p.length === 4 &&
      p[0][0] === -t.hx && p[0][1] === -t.hz && p[1][0] === t.hx && p[1][1] === -t.hz &&
      p[2][0] === t.hx && p[2][1] === t.hz && p[3][0] === -t.hx && p[3][1] === t.hz;
    if (s.part === 'escape.the-rising-water') {
      // The sum of the box centre and half its depth may round at the last bit.
      return spanning && matches(flood) && depthM !== null && y > floor && y <= ceiling &&
        Math.abs(y - (floor + depthM)) <= Number.EPSILON * (Math.abs(floor) + depthM);
    }
    const bed = beds.get(s.part);
    if (!bed || !matches(bed) || depthM !== bed.depth || y >= bed.y || y < bed.y - limit) return false;
    // Check the entire unsunk rectangle (including the side passage across
    // the seam). Only the proof uses the old pose. Both drawers get the real one.
    const rest: BuiltWater = { ...s, pose: { p: [x, bed.y, z], q: s.pose.q } };
    return boundedSheet(rest, areaAt(areas, rest.pose.p), rooms);
  };
}

/** The areas of world/layout.json, as the look needs them: the box, whether the area has a fog (the outside), and its water. */
export function areasOf(layout: unknown): AreaIn[] {
  if (!isRecord(layout) || !Array.isArray(layout.areas)) throw new Error('world/layout.json has no list `areas`.');
  return layout.areas.map((a: unknown) => {
    if (!isRecord(a) || !isRecord(a.bounds) || !isTriple(a.bounds.min) || !isTriple(a.bounds.max)) throw new Error('An area of world/layout.json has no box `bounds`.');
    return { id: String(a.id), bounds: { min: a.bounds.min, max: a.bounds.max }, outside: typeof a.fog_end_m === 'number', waterY: typeof a.water_level_y === 'number' ? a.water_level_y : null, bedY: typeof a.bed_y === 'number' ? a.bed_y : null, floorY: typeof a.floor_y === 'number' ? a.floor_y : null };
  });
}

/** The area a point stands in: of the areas whose box holds it, the smallest (the escape's box holds all the others). Null where none holds it. */
export function areaAt(areas: readonly AreaIn[], p: readonly number[]): AreaIn | null {
  const size = (b: Box) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
  let found: AreaIn | null = null;
  for (const area of areas) {
    const b = area.bounds;
    if ([0, 1, 2].some((i) => p[i] < b.min[i] || p[i] > b.max[i])) continue;
    if (found === null || size(b) < size(found.bounds)) found = area;
  }
  return found;
}

/**
 * The area the carried light burns by, at the place of its flame: the area the flame stands in. A box that holds
 * another area's box whole (the escape's, which spans the swamp and the rooms alike) is no room of its own: where
 * that box alone holds the flame, the light burns by the nearest of the other areas, by the distance from the flame
 * to their boxes. So a flame held over the side of an outdoor area burns as outside, and one in the strip between
 * two rooms as inside. Null where no box holds the flame.
 */
export function flameAreaAt(areas: readonly AreaIn[], p: readonly number[]): AreaIn | null {
  const found = areaAt(areas, p);
  if (found === null) return null;
  const within = (outer: Box, inner: Box) => [0, 1, 2].every((i) => outer.min[i] <= inner.min[i] && outer.max[i] >= inner.max[i]);
  const others = areas.filter((a) => a !== found);
  if (!others.some((a) => within(found.bounds, a.bounds))) return found;
  const away = (b: Box) => Math.hypot(...[0, 1, 2].map((i) => Math.max(b.min[i] - p[i], 0, p[i] - b.max[i])));
  return others.reduce((near, a) => (away(a.bounds) < away(near.bounds) ? a : near));
}

/**
 * The exposure where the eyes stand in the outside area `area`: a function of the place alone, so a frame drawn alone
 * has the exposure of the same frame in a run. With `exposure.blendM` of the look file at 0 it is that area's own
 * number, as it was before the key: a switch at the area's wall. Over 0 the switch is a stretch of that width astride
 * each side wall: of the outside areas, the smallest first, each takes of what is left the share its box has at the
 * place (none from half the width outside its side walls, all of it from half the width inside them, smooth
 * between: `placeShare`), and the exposure is the areas' numbers by those shares. Where one area holds its whole
 * share its own number stands, to the last bit.
 */
export function exposureAt(look: LookNumbers, areas: readonly AreaIn[], area: AreaIn, p: readonly number[]): number {
  const own = look.exposure.byArea[area.id];
  const width = look.exposure.blendM;
  if (!(width > 0)) return own;
  const size = (b: Box) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
  const boxes = areas.filter((a) => a.outside && p[1] >= a.bounds.min[1] && p[1] <= a.bounds.max[1]).sort((a, b) => size(a.bounds) - size(b.bounds));
  let left = 1;
  let shares = 0;
  let more = 0;
  for (const a of boxes) {
    const take = left * placeShare(a.bounds, [-width / 2, width / 2], p);
    if (take === 0) continue;
    more += take * (look.exposure.byArea[a.id] - own);
    shares += take;
    left -= take;
  }
  return shares > 0 ? own + more / shares : own;
}

/** The direction to the sun on arrival: the first entry of `sun` in world/layout.json. */
function sunOf(layout: unknown): Triple {
  const sun = isRecord(layout) && isRecord(layout.sun) ? Object.values(layout.sun)[0] : null;
  if (!isRecord(sun) || !isTriple(sun.direction_to_sun)) throw new Error('world/layout.json has no `sun` with a `direction_to_sun`.');
  return sun.direction_to_sun;
}

/** Only the escape names its unit table under build.stone instead of directly under build. */
const UNIT_TABLE = /^units\.(?:[^.]+\.build|escape\.build\.stone)\.models$/;

/**
 * The tables the units name for their built models: each unit table path of ./config-paths.ts,
 * read from the config. A unit whose path is not named there is read by the look
 * file's own table name (./maps.ts).
 */
export function unitTablesOf(config: Record<string, unknown>, paths: readonly string[] = configPaths): string[] {
  return paths.filter((path) => UNIT_TABLE.test(path)).map((path) => {
    const table = path.split('.').reduce<unknown>((at, key) => (isRecord(at) ? at[key] : undefined), config);
    if (typeof table !== 'string') throw new Error(`\`${path}\` of the config is no path of a table of models.`);
    return table;
  });
}

/**
 * The sky's dome over each room that stands open to the sky, by the area's id: the rows of `inside.openSkyByArea`
 * of the look file, on the outside's dome (its radius, its sides, the sun's glow at the row's share) and under the outside's sun. A
 * dome stands at the middle of its area, from the area's lowest height up.
 */
export function openSkiesOf(look: LookNumbers, areas: readonly AreaIn[], directionToSun: Triple, sunGroup: string): Map<string, THREE.Mesh> {
  const domes = new Map<string, THREE.Mesh>();
  for (const area of areas) {
    const row = look.inside.openSkyByArea[area.id];
    if (!row) continue;
    if (area.outside) throw new Error(`\`inside.openSkyByArea\` of the look file names the area "${area.id}", and that area is of the outside in world/layout.json: it has the outside's own sky.`);
    // The sun's glow in this sky: the outside's three lobes, each at the row's share of its brightness.
    const sunGlow = look.skySeen.sunGlow.map((n, i) => (i % 2 === 0 ? n * row.sunGlow01 : n));
    const dome = skyDomeOf({ ...look.skySeen, ...row, sunGlow }, directionToSun, look.lightGroups[sunGroup].colour);
    dome.name = `the sky over the area ${area.id}`;
    dome.position.set((area.bounds.min[0] + area.bounds.max[0]) / 2, area.bounds.min[1], (area.bounds.min[2] + area.bounds.max[2]) / 2);
    domes.set(area.id, dome);
  }
  return domes;
}

/**
 * The loader of the page the look stands on: tables and sheets from the folder of the page's own address. Null
 * where it stands on no page (a test, the build).
 */
export function sheetsOfThePage(): SheetLoader | null {
  const page = (globalThis as { location?: { href?: unknown } }).location;
  return typeof page?.href === 'string' && typeof fetch === 'function' ? pageSheets(new URL('.', page.href).href) : null;
}

/**
 * The look of the world. `sheetLoader` is how the makers' sheets beside the models are read (./maps.ts); where
 * it is left out it is the page's own (`sheetsOfThePage`), and where the look stands on no page (a test, the
 * build) no sheet is bound and every surface is the look's own made grain. The drawer awaits `settled()` before
 * it draws, so a frame never shows a surface before its sheets.
 */
export function makeLook(facts: LookFactsIn, sheetLoader: SheetLoader | null = sheetsOfThePage()): LookOut {
  if (facts.lookFile === null) throw new Error('The look file that `look.file` of config/showcase.json names is not there: the look has no numbers.');
  const seed = configAt(facts.config, 'seed');
  const groups = configAt(facts.config, 'look.lightGroups');
  const roundSides = configAt(facts.config, 'engine.standInRoundSidesCount');
  if (typeof seed !== 'number' || typeof roundSides !== 'number' || !Array.isArray(groups) || !groups.every((g) => typeof g === 'string')) throw new Error('`seed`, `look.lightGroups` or `engine.standInRoundSidesCount` of the config is not what the look reads.');
  const areas = areasOf(facts.layout);
  const look = readLook(facts.lookFile, groups, areas.map((a) => a.id));
  const outsideAreas = areas.filter((a) => a.outside);
  const wet = outsideAreas.find((a) => a.waterY !== null);
  if (!wet || wet.waterY === null) throw new Error('No area of world/layout.json has a fog and a water line: the look of the outside has nowhere to stand.');
  // The sun's shadow map covers every area of the outside.
  const at = (i: number, pick: (...n: number[]) => number, side: 'min' | 'max') => pick(...outsideAreas.map((a) => a.bounds[side][i]));
  const covers: Box = { min: [at(0, Math.min, 'min'), at(1, Math.min, 'min'), at(2, Math.min, 'min')], max: [at(0, Math.max, 'max'), at(1, Math.max, 'max'), at(2, Math.max, 'max')] };
  // The far trunks stand beyond the box that every area fills, the inside's too.
  const every = (i: number, pick: (...n: number[]) => number, side: 'min' | 'max') => pick(...areas.map((a) => a.bounds[side][i]));
  const around: Box = { min: [every(0, Math.min, 'min'), every(1, Math.min, 'min'), every(2, Math.min, 'min')], max: [every(0, Math.max, 'max'), every(1, Math.max, 'max'), every(2, Math.max, 'max')] };
  const directionToSun = sunOf(facts.layout);
  // The groups the outside draws are found by their place in the config's list, as ./look.ts finds them.
  const [sun, sky, openings, lantern] = groups as string[];
  const inside = new InsideLook({ look, layout: facts.layout, openings });
  // The record of the waters (./water-drawn.ts): the built sheets of the picture set last, and for each whether a
  // surface is drawn for it from that picture's eyes.
  const waterFacts = waterFactsOf(areas, look);
  let builtSheets: BuiltWater[] = [];
  let builtDrawn: SheetDrawn[] = [];
  const other = new SecondarySheets(look, roundSides, areas, templeSheets(facts.layout, areas));
  const missed = new Map<BuiltWater, string>();
  const structural = new Map<BuiltWater, string>();
  let record: WaterSample = { diagnostic: null, phase: 'no picture', rows: [] };
  const outside = new OutsideLook({ seed, look, groups: { sun, sky, lantern }, directionToSun, waterY: wet.waterY, covers, around, roundSides, exposure: look.exposure.byArea[wet.id], shore: shoreFeet(facts.layout, look.water.weedShoreUnderM, look.water.weedShoreRiseM), soft: softPlacesOf(facts.layout, look.surround.softLightByPlace), rooms: roomSoftOf(facts.layout, look.inside.bounceTimesByArea, look.inside.wetFloorByArea, look.inside.bounceTintByArea, look.inside.bounceRoofByArea), side: sidePlacesOf(facts.layout, look.surround.sideLightByPlace) });
  outside.shadowWithSample = true;
  // The rooms that stand open to the sky (`inside.openSkyByArea` of the look file): each has the sky's dome over it,
  // from its own floor up, with the outside's sun.
  const openSkies = openSkiesOf(look, areas, directionToSun, sun);
  // The water that stands in a room (./pool.ts): the room's own mirror and the water's hue on what lies under it.
  const roomWater = new RoomWater(look, roundSides, inside.cones.length, inside.shafts);
  // What flies (./flying.ts): the look's own line for the meshes of the sources of particles.
  const flying = new FlyingWater(look);
  // The view of the texture detail (./texels.ts): its own pass, one for the look.
  const texels = new TexelsPass();
  // The air of the rooms: the mist with the shafts in it, and the dust (./air.ts). It reads the fog's own drifting noise.
  const air = new InsideAir({ look, seed, shafts: inside.shafts, floors: floorsOf(facts.layout), noise: outside.noise, openings, steps: marchStepsOf(look.fog) });
  // The units' tables are read from the config whether or not sheets are bound, so that a cut that lacks one says so.
  const unitTables = unitTablesOf(facts.config);
  const sheets = sheetLoader ? new Sheets(sheetLoader, look.surfaces.sheets, unitTables) : null;

  // The fixed clock's ticks a second (`clock.tickHz` of the config, read by code): by it a ring's age in ticks is
  // an age in seconds. A config that names none draws no ring.
  const hz = configAt(facts.config, 'clock.tickHz');
  const tickHz = typeof hz === 'number' && hz > 0 ? hz : null;
  let ringMarks: RingMark[] = [];
  let area: AreaIn | null = null;
  let exposure = 0;
  let thingsKey = '';
  const lights: Readonly<Record<string, GroupLightOut>> = {
    [sun]: { kind: 'far', to: directionToSun, colour: look.lightGroups[sun].colour, strength: look.lightGroups[sun].strength },
    [sky]: { kind: 'dome', above: look.sky.colour, below: look.sky.groundColour, strength: look.sky.strength },
  };

  // The word on one built sheet (the hook's `surfaceOf`) rests on the sheet alone: for a sheet whose own place
  // stands in a room, the parts of that room's water as the sheet alone makes it (a picture of nothing else).
  const roomPartsAlone = (sheet: BuiltWater): string[] => {
    const at = areaAt(areas, sheet.pose.p);
    return at && !at.outside ? roomPartsOf({ things: [sheet] } as unknown as WorldPicture, roundSides, at, look.water.mirrorKeepUnderM) : [];
  };

  const owner = (s: BuiltWater) => s.pose?.p ? areaAt(areas, s.pose.p) : null;
  const issue = (s: BuiltWater): string | null => {
    // Preserve the outside's own-triangle predicate, including a tilted sheet.
    const at = owner(s);
    if (at?.outside && sheetOf(s)) {
      const [out] = waterDrawnOf([s], s.pose.p, waterFacts);
      if (!out.by) return out.why;
      return flatOf(s, roundSides, false) ? null : 'invalid outdoor water face or pose';
    }
    if (!flatOf(s, roundSides)) return 'invalid water face or pose';
    const [row] = waterDrawnOf([s], s.pose.p, waterFacts, at?.outside ? [] : roomPartsAlone(s));
    if (at?.outside || row.by !== null) return row.by === null ? row.why : null;
    if (!other.holds(s, at)) return row.why;
    return other.supported ? null : 'secondary water shader stages unavailable';
  };

  return {
    get waterSample() { return { ...record, rows: record.rows.map(row => ({ ...row })) }; },
    views: [LIGHT_VIEW, TEXELS_VIEW],
    get grade(): GradeNumbers | undefined {
      return area?.outside ? { ...outside.grade, exposure } : undefined;
    },
    // The flame is inside where it stands in an area of the layout that is not outside; where only the box that
    // spans other areas holds it, it burns by the nearest of them (`flameAreaAt`); in no box it burns as outside.
    lights: (_tick: number, _world: unknown, carriedLight?: Triple | null) => carriedLight ? { ...lights, [lantern]: carriedLightOf(look, carriedLight, flameAreaAt(areas, carriedLight)?.outside === false, flameAreaAt(areas, carriedLight)?.id ?? null) } : lights,
    setPicture(picture: WorldPicture): void {
      // The carried light moves with the walker, tick by tick, while the list of stand-ins stays: its place is
      // taken before anything below returns early. A picture without the field is one where no light is carried.
      outside.setLantern(carriedPlaceOf(picture));
      air.setLantern(carriedPlaceOf(picture));
      // A room's water takes the flame as the drawer of models is handed it (`lights` above: the same place, light,
      // reach and least distance), for its shine on a wake; a look without `water.wakeLampShine01` keeps none of it.
      const flame = carriedPlaceOf(picture);
      roomWater.setLantern(flame ? carriedLightOf(look, flame, flameAreaAt(areas, flame)?.outside === false, flameAreaAt(areas, flame)?.id ?? null) as { at: Triple; colour: Triple; strength: number; reachM: number; leastM?: number } : null);
      // The wakes: what moves through the water leaves its mark in the tick's picture (the drawing contract's
      // `marks`), and the water's own surface draws the V behind each. A picture without the field has none.
      outside.setWakes(wakesOf(picture.waterMarks));
      // The water of a room takes the same wakes: a mark that lies far from it fades before it reaches the room.
      roomWater.setWakes(wakesOf(picture.waterMarks));
      // The rings: a mark that does not move is where something met the water (the walker who stands in it); the
      // swamp's water draws a ring from each, as old as the mark is at this picture's tick (`beginFrame`).
      ringMarks = ringMarksOf(picture.waterMarks, picture.tick);
      area = areaAt(areas, picture.eyes.p);
      if (area?.outside) exposure = exposureAt(look, areas, area, picture.eyes.p);
      // The outside's air and sky by place: a function of where the eyes stand (`fog.byArea`, `sky.byArea`).
      outside.setPlace(outsideAtOf(look, areas, picture.eyes.p));
      builtSheets = picture.things.filter((thing): thing is BuiltWater => thing.is === 'water');
      structural.clear();
      missed.clear();
      record = { diagnostic: null, phase: 'picture set', rows: [] };
      for (const s of builtSheets) {
        const why = issue(s) ?? (duplicate(picture, s) ? 'ambiguous sheet key' : null);
        if (why) structural.set(s, why);
      }
      if (!area?.outside) return;
      // Feed exactly the admitted sheets to OutsideLook, its cache and the
      // guest mask. Non-water entries and their stable order are unchanged.
      const daylight = new Set<BuiltWater>();
      builtDrawn = [];
      for (const sheet of builtSheets) {
        if (structural.has(sheet)) continue;
        const [row] = waterDrawnOf([sheet], picture.eyes.p, waterFacts);
        if (!row?.by) continue;
        daylight.add(sheet);
        builtDrawn.push(row);
      }
      const shown = { ...picture, things: picture.things.filter(t => t.is !== 'water' || daylight.has(t)) };
      const key = JSON.stringify(shown.things.filter(t => t.is === 'standin' || t.is === 'water'));
      if (key === thingsKey) return;
      outside.setPicture(shown);
      thingsKey = key;
    },
    beginFrame(frame: FrameRenderer, seconds: number, tierSamples: number, tier?: string): void {
      // The one thing the tier's name changes in the look, inside as outside: how many steps the air's march takes.
      air.setSteps(marchStepsOf(look.fog, tier));
      if (!area?.outside) return;
      // The rings are handed in before the time: the water places them at the time it is given.
      outside.setRings(tickHz === null ? [] : ringsAt(ringMarks, seconds, tickHz));
      outside.setTime(seconds);
      outside.beginFrame(frame, seconds, tierSamples, tier);
    },
    drawSample(ctx: SampleContext, scene: LookSceneIn): void {
      const r = ctx.frame.renderer;
      if (ctx.diagnostic === null) missed.clear();
      record = { diagnostic: ctx.diagnostic, phase: 'setup', rows: builtSheets.map(s => ({
        part: s.part, piece: s.piece ?? null, by: 'unresolved', why: 'not submitted', triangles: 0, submitted: false, matteSubmitted: false,
      })) };
      if (!area?.outside) {
        const coded = ctx.diagnostic === TEXELS_VIEW;
        const room = area && (ctx.diagnostic === null || coded) ? area : null;
        const { group, picture } = scene;
        const light = (ctx as { lightGroup?: string | null }).lightGroup;
        const sample = record;
        const priorTarget = r.getRenderTarget?.();
        let stage = 'room setup';
        let under: number | null = null;
        try {
          during(defer => {
            protect(group, defer);
            // Reserve cleanup before setup, including errors before a helper hands back its undo.
            const found = room && picture ? other.assemble(picture, group, ctx.camera, room, ctx.time, owner, issue) : null;
            if (found) {
              sample.rows = found.rows;
              if (!coded) for (const [i, row] of found.rows.entries()) {
                if (row.by === 'fallback' && builtSheets[i] && !owner(builtSheets[i])?.outside)
                  missed.set(builtSheets[i], row.why);
              }
            } else {
              for (const row of sample.rows) {
                row.by = ctx.diagnostic === null ? 'fallback' : 'diagnostic';
                row.why = ctx.diagnostic === null ? 'no room holds the eye' : 'drawer light view';
              }
            }
            group.traverse(o => {
              // Hide the drawer's sun and sky, never the walker's own point light.
              if ((o as THREE.Light).isLight === true && o.visible && (o as THREE.PointLight).isPointLight !== true) {
                o.visible = false;
              }
            });
            defer(() => inside.showAlone(null));
            defer(() => roomWater.showLantern(true));
            inside.showAlone(ctx.diagnostic === LIGHT_VIEW ? light ?? null : null);
            roomWater.showLantern(ctx.diagnostic !== LIGHT_VIEW || (light ?? lantern) === lantern);
            defer(inside.lightStandIns(group, ctx.diagnostic === LIGHT_VIEW));
            const specks = room && !coded ? air.dustOf(room.id, room.bounds, ctx) : null;
            const sky = room ? openSkies.get(room.id) ?? null : null;
            attach(group, inside.rig, defer);
            if (specks) attach(group, specks, defer);
            if (sky) attach(group, sky, defer);
            const pool = found?.pool ?? null;
            defer(() => roomWater.releaseSelection());
            const stands = pool && found && roomWater.set(found.admitted, pool, found.primary) ? pool : null;
            if (pool && !stands) throw new Error('Room water admission and geometry disagree');
            const risen = !!stands && !!room && !!found && risenOf(found.admitted, roundSides, stands, room, areas, look.water.mirrorKeepUnderM);
            roomWater.wear(risen, stands, stands && picture ? feetOf(picture, stands, look.water.mirrorKeepUnderM) : []);
            const pooled = stands && ctx.camera.position.y > stands.waterY ? stands : null;
            const sunk = stands && !pooled ? stands : null;
            under = sunk?.waterY ?? null;
            if (found) defer(roomWater.wearPlain(group, picture, !!stands, found.matte));
            if (picture) defer(flying.wear(group, picture.things, ctx.diagnostic === LIGHT_VIEW));
            setThrown(outside.thrown, stands ? thrownPoolsOf(coneFactsOf(inside), stands, look.water.roomThrow01, THROWN_POOLS, look.water.roomThrowTint) : [], look.water.roomThrowM, look.water.roomThrowEveryM, look.water.underRippleTurnsPerS * ctx.time, look.water.roomThrowWall01);
            const glow = room ? air.glowOf(room.id, room.bounds, GLOW_BEAMS) : null;
            setGlow(outside.glow, glow ? glow.beams : [], glow ? glow.mist : [0, 0, 1, 0], look.inside.wetGlow01);
            if (found) {
              if (found.spare) attach(group, found.spare, defer);
              for (const mesh of found.replace) mesh.visible = false;
            }
            // These belong to RoomWater. If begin throws after add but before returning
            // dry, the two attachments and the under-pass uniform still unwind.
            for (const node of [roomWater.sheets, roomWater.lid])
              defer(() => { if (node.parent === group) group.remove(node); });
            const see = outside.under.uLookSee.value;
            defer(() => { outside.under.uLookSee.value = see; });
            stage = pooled ? 'mirror' : 'room surface';
            if (pooled) defer(roomWater.begin(ctx, group, pooled, inside, outside.under, outside.thrown.uSfThrowTurned,
              risen && room ? (mirror, into, turned) => air.onMirror(room.id, room.bounds, ctx, mirror, into, turned, pooled.waterY) : null));
            else if (sunk) defer(roomWater.beginUnder(ctx, group, inside, roomMurkOf(look, openings)));
            stage = 'main setup';
            const submit = () => {
              stage = 'main draw';
              for (const row of sample.rows) {
                row.submitted = row.by === 'primary' || row.by === 'secondary';
                row.matteSubmitted = found?.plain.has(row) === true;
              }
            };
            if (coded) {
              roomWater.markTexels(defer);
              if (sky) {
                const data = (sky.material as THREE.Material).userData;
                const prior = data[TEXELS_KEY];
                defer(() => { if (prior === undefined) delete data[TEXELS_KEY]; else data[TEXELS_KEY] = prior; });
                data[TEXELS_KEY] = TEXELS_SKY;
              }
              texels.draw(ctx, group, heldAtOf(light), submit);
            } else {
              r.setRenderTarget(ctx.sceneTarget);
              r.setClearColor(0x000000, 1);
              r.clear();
              submit();
              r.render(group, ctx.camera);
            }
            sample.phase = 'returned';
            stage = 'cleanup';
          });
          stage = 'accumulation';
          if (coded || !room) ctx.accumulate();
          else ctx.accumulate(air.passOf(room.id, room.bounds, ctx, under));
        } catch (error) {
          // This exit also covers a throwing undo or accumulation after main returned.
          if (priorTarget !== undefined) {
            try { r.setRenderTarget(priorTarget); } catch { /* retain the first error */ }
          }
          sample.phase = stage + ' failed';
          for (const row of sample.rows) if (row.by === 'covered') row.why = 'coverage unconfirmed: ' + sample.phase;
          if (error instanceof SecondaryFault && !coded) {
            sample.rows.forEach((row, i) => {
              if (row.by === 'secondary') {
                row.why = error.message;
                if (builtSheets[i]) missed.set(builtSheets[i], error.message);
              }
            });
          }
          throw error;
        }
        return;
      }
      // The drawer's things stand in the look's world for this sample: its stand-ins and its own lights are hidden
      // (the look draws the stand-ins from the picture and lights everything itself), its built models are drawn.
      // The existing outdoor renderer owns the pass; no per-piece GPU result is inferred.
      for (const row of record.rows) {
        const by = builtDrawn.find(x => x.part === row.part && x.piece === row.piece);
        row.by = by?.by ? 'outside' : 'fallback';
        row.why = by?.why ?? 'not an outdoor sheet';
      }
      const hidden: THREE.Object3D[] = [];
      scene.group.traverse((o) => {
        // The flat shape of a built sheet of water is hidden too, where the look draws a surface for that sheet.
        // The mesh of a source of particles is never hidden as a stand-in, however it counts: the look draws no
        // source from the picture itself, so it is seen here in the look's line or as the drawer draws it.
        const own = ((o.userData as { standIn?: unknown }).standIn === true && !isSourceMesh(o.userData)) || (o as THREE.Light).isLight === true || hidesBuiltWater(o.userData, builtDrawn);
        if (own && o.visible) {
          o.visible = false;
          hidden.push(o);
        }
      });
      const group = (ctx as { lightGroup?: string | null }).lightGroup ?? null;
      outside.showAlone(ctx.diagnostic === LIGHT_VIEW ? group : null);
      // Under the open sky no room's water throws its light up.
      setThrown(outside.thrown, [], look.water.roomThrowM, look.water.roomThrowEveryM, 0);
      setGlow(outside.glow, [], [0, 0, 1, 0], look.inside.wetGlow01);
      outside.setGuest(scene.group);
      // What flies under the open sky is drawn by the look's own line, in the sun and the sky (./flying.ts).
      const asSourcesWere = scene.picture ? flying.wear(scene.group, scene.picture.things, ctx.diagnostic === LIGHT_VIEW) : (): void => undefined;
      try {
        if (ctx.diagnostic === TEXELS_VIEW) {
          // The view of the texture detail (./texels.ts): the look's own scene, each shape by the view's program.
          texels.draw(ctx, outside.texelsScene(), heldAtOf((ctx as { lightGroup?: string | null }).lightGroup));
          ctx.accumulate();
        } else outside.drawSample(ctx);
        record.phase = 'outside returned';
      } catch (error) {
        record.phase = 'outside failed';
        throw error;
      } finally {
        asSourcesWere();
        outside.setGuest(null);
        for (const o of hidden) o.visible = true;
      }
    },
    dressModel(thing: unknown, object: THREE.Object3D): void {
      const file = isRecord(thing) && typeof thing.file === 'string' ? thing.file : null;
      // The unit's own row of `surfaces.wearByUnit`, where the look file has one: its names are dressed in the surfaces it gives them.
      const unit = isRecord(thing) && typeof thing.unit === 'string' ? thing.unit : null;
      const wear = unit !== null && Object.hasOwn(look.surfaces.wearByUnit, unit) ? look.surfaces.wearByUnit[unit] : null;
      outside.dressModel(object, sheets && file !== null ? { dress: (material, named) => sheets.dress(file, material, named) } : null, wear);
    },
    prepareModel(file, source, signal) {
      return sheets?.warm(file, source, signal);
    },
    settled(): Promise<void> {
      return sheets ? sheets.settled() : Promise.resolve();
    },
    sourceDrawn(source: unknown): boolean {
      return lookDrawsSource(source, look);
    },
    surfaceOf(sheet: BuiltWater): boolean {
      return issue(sheet) === null;
    },
    get without(): readonly LookWithout[] {
      // The files the look could not load, and the built sheets of the picture set last that it draws no surface
      // for: each asked as `surfaceOf` asks it, with the function's own reason.
      const dry: LookWithout[] = [];
      for (const sheet of builtSheets) {
        const why = structural.get(sheet) ?? missed.get(sheet);
        if (why) dry.push({ part: sheet.part, ...(sheet.piece === undefined ? {} : { piece: sheet.piece }), why });
      }
      return [...(sheets ? sheets.without : []), ...dry];
    },
  };
}
