// The `texels` view (kit/04-LOOK.md, 9: texture detail for each pixel; kit/07-QUALITY-BAR.md, the measure
// "Texture detail"; the lead's ruling TX-1 of Dec 14, 2026). The look draws it: the world stands as the clean
// picture holds it, and every shape is drawn once, opaque, by one small program in the place of its own material.
// What the program writes is a code, not a colour (./texel-code.mjs): no light, no fog, no tone and no smoothing
// touches it.
//
// THE NUMBER of a pixel that shows a surface: the narrow width, in metres on the surface, of what the pixel covers,
// over the size in metres of one texture point there. It is how many texture points lie across one pixel.
//
//   THE PIXEL'S WIDTH. The pixel is a square of the picture; on the surface it covers a four-sided patch. The
//   program reckons the patch from the pixel's own ray and the plane of the surface there (the plane's direction
//   from the steps of the surface's place, which lie in it; nothing else is taken from a neighbour): the two sides
//   of the patch are how far the place moves on that plane when the ray moves one pixel across and one pixel
//   down. The width asked is the LEAST distance on the surface that a step of one pixel covers, over every
//   direction of the picture (the lead's ruling TX-2 of Dec 14, 2026, point 1: the bar asks whether a step of one
//   pixel in ANY direction is short of texture points): the smaller singular value of the two sides laid side by
//   side, which is the patch's area over the longest distance a step of one pixel covers. It is never under the
//   distance times the angle the pixel takes there the narrower way, and equal to it where the surface faces the
//   ray. The program's own sums are of 32 bits: the number is written less TEXELS_SUMS_SHARE of itself, so that
//   what is read back is at or under the exact one. It is written for the picture AS IT IS DRAWN (its focal
//   length in its own pixels: the camera's and the picture's height); the reader turns it into the number of a
//   named format by one factor (./texel-code.mjs, formatTimes).
//
//   AT A SET DISTANCE (TX-2, point 7): where the look is asked for the view with a word that begins TEXELS_HELD
//   and names a distance in metres (the reader hands it `quality.measures.texelsHeldAtM` of the config), the
//   pixel's width is not the one of the place the surface stands at but that of a surface straight on to the eye
//   at that distance: the distance over the picture's focal length, the same every way. One texture point is as
//   the surface has it. It is the number a held thing would have at arm's length.
//
//   ONE TEXTURE POINT, where the surface wears a sheet (a colour, a normal or a height sheet that the look draws
//   on it): one point of the finest of those sheets as it lies on the surface, the coarser of its two ways.
//     Where the unit's table says how large the sheet lies (`tileM` of its row), that over the picture's own size
//     in points gives it (TILE_KEY, laid on the material where the sheets are read: ./maps.ts).
//     Where the table's row names no `tileM` (a sheet that does not tile: hands, cards, the causeway's height
//     sheets; or a row that names none), it is taken for each pixel from the mesh's own mapping: the steps of the
//     mapping from this pixel to the next give the two sides of one point on the surface, and the longer is taken.
//   ONE TEXTURE POINT, where the surface wears no sheet: the smallest width in metres of any pattern that its own
//   drawing code lays over the whole of it, as the code that makes the material names it (TEXELS_KEY: `pointM`
//   and, in `from`, the key or the code row it is read from).
//
// THE CLASS of a pixel, exactly: measured; no surface (the sky, the air: nothing is drawn there, or the sky's own
// dome); stand-in (a thing the stand-in drawer still draws: a grey stand-in of the look, or any shape whose
// material the look did not make); no pattern (a surface of the look whose code lays no pattern at all: each by
// its row of NO_PATTERN, for the lead's ruling). This file decides no exemption: a surface is what the code that
// makes its material says of it.
//
// THE KIND OF A MARK (the lead's ruling TX-7 of Dec 14, 2026, point 5, way 1): where the look is asked for the view
// with the word TEXELS_KINDS, each measured pixel carries the kind of its mark (TEXEL_KINDS of ./texel-code.mjs: a
// sheet laid by the table's tileM, a sheet laid by the mesh's own mapping, or which pattern of the surface's code)
// in the place of its number. Every other pixel, and the cut of a card, are as in any draw of the view, so the two
// draws of one frame cover the same pixels and are read pixel for pixel (tools/lib/texels-core.mjs, readKinds).
//
// THE WORDS SHOWN TO THE WALKER (the lead's ruling TX-7 of Dec 14, 2026, point 3) are no stand-in. The drawer of
// stand-ins leaves their sheets in the scene for a view of the look's (src/core/standins.ts), one mesh for each
// line (src/core/words.ts, WordsDrawer); the look did not make their material and lays no mark on it. The view
// knows a sheet of words by what it is (isWordsSheet) and writes it as a row of its own among the surfaces of no
// pattern, the whole sheet as the drawer lays it, never as a stand-in.
import * as THREE from 'three';
import { NO_PATTERN, TEXEL_CODE_GLSL, TEXEL_KINDS, TEXEL_KIND_FINE, TEXEL_KIND_GRAIN, TEXEL_KIND_SHEET_MAPPED, TEXEL_KIND_SHEET_TILED, TEXEL_KIND_UNNAMED, TEXEL_KIND_WATER, TEXEL_MEASURED, TEXEL_NO_PATTERN, TEXEL_NO_SURFACE, TEXEL_STAND_IN, TEXEL_WATER_SHARE, bytesOf } from './texel-code.mjs';

/** The view's name among the diagnostic views (src/capture/interface.ts, DIAGNOSTICS). */
export const TEXELS_VIEW = 'texels';

/** The key of `userData`, on a material or on a mesh, under which the code that makes it says what it is in this view. */
export const TEXELS_KEY = 'texels';
/** The key of `userData` on a material under which the table's `tileM` of its sheets lies, where the row names one. */
export const TILE_KEY = 'texelsTileM';

/**
 * How the word that asks the look for the view at a set distance begins (TX-2, point 7); the distance in metres
 * follows it. The word is the second one of the page's `setDiagnostic('texels', word)`, which the page hands on to
 * the look as it was given (src/capture/interface.ts: "a group is the look's to know").
 */
export const TEXELS_HELD = 'held:';

/** The word that asks for the view at `metres`. */
export function heldWord(metres: number): string {
  if (!(typeof metres === 'number' && metres > 0 && Number.isFinite(metres))) throw new Error(`The set distance of the texels view is a length above 0 in metres, and was given ${String(metres)}.`);
  return `${TEXELS_HELD}${metres}`;
}

/**
 * The word that asks the look for the kind of each measured pixel's mark in the place of its number (the lead's
 * ruling TX-7 of Dec 14, 2026, point 5, way 1). It is handed on as the word of a set distance is.
 */
export const TEXELS_KINDS = 'kinds';

/** What heldAtOf gives for the word TEXELS_KINDS, and what the pass's draw takes for it. */
export const TEXELS_KINDS_ASKED = Object.freeze({ kinds: true as const });

/** What a word of the view asks of a draw: nothing (null), a set distance in metres, or the kinds of the marks. */
export type TexelsAsked = number | typeof TEXELS_KINDS_ASKED | null;

/**
 * What a word asks of the draw: the set distance in metres; null where no word was given (each surface is then
 * reckoned at the place it stands at); TEXELS_KINDS_ASKED for the word TEXELS_KINDS. The look hands what this gives
 * to the pass's draw as it is (./index.ts), so the second word needs no row of the look's. A word that is none of
 * the view's throws: the view draws nothing it was not asked for.
 */
export function heldAtOf(word: string | null | undefined): TexelsAsked {
  if (word === null || word === undefined || word === '') return null;
  if (word === TEXELS_KINDS) return TEXELS_KINDS_ASKED;
  const metres = word.startsWith(TEXELS_HELD) && /^[0-9]+(\.[0-9]+)?$/.test(word.slice(TEXELS_HELD.length)) ? Number(word.slice(TEXELS_HELD.length)) : NaN;
  if (!(metres > 0 && Number.isFinite(metres))) throw new Error(`The texels view was asked for with the word "${word}", which is none of its own. Its words are ${TEXELS_HELD} and a distance above 0 in metres, as in ${TEXELS_HELD}0.6 (every surface is then reckoned straight on at that distance), and ${TEXELS_KINDS} (each measured pixel then carries the kind of its mark).`);
  return metres;
}

/**
 * The share taken off a pixel's number before it is written (TX-2, point 1: the read is kept at or under the exact
 * one). The program's sums are of 32 bits: the direction of the surface, and the size of a texture point where the
 * mesh's own mapping gives it, come from the steps of places that are themselves whole metres large, and at the
 * format's focal length that leaves about 2 parts in 10000 of the number unsure (tests/world/texels-truth.test.mjs
 * read 2.3 in 10000 over its hand number before the share was taken). The code's own shape, as its steps are: no
 * number of the kit's.
 */
export const TEXELS_SUMS_SHARE = 0.001;

/** What a material, or a mesh whole, is in the view. */
export type TexelsMark =
  | { is: 'noSurface' }
  | { is: 'standIn' }
  /** `row`: the surface's row of NO_PATTERN. */
  | { is: 'noPattern'; row: number }
  /**
   * `pointM`: the smallest width of a pattern its code lays over the whole of it, in metres; `from`: the key or the
   * code row; `kind`: which pattern of the code that is, a row of TEXEL_KINDS (none: the row of no named kind).
   */
  | { is: 'measured'; pointM: number; from: string; kind?: number };

export const TEXELS_SKY: TexelsMark = Object.freeze({ is: 'noSurface' });
export const TEXELS_STAND_IN: TexelsMark = Object.freeze({ is: 'standIn' });
/** The mark of a surface with no pattern, by its name in NO_PATTERN: a name that is not there throws. */
export function noPatternMark(startsWith: string): TexelsMark {
  const row = NO_PATTERN.findIndex((name, i) => i > 0 && name.startsWith(startsWith));
  if (row < 0) throw new Error(`NO_PATTERN of src/world/texel-code.mjs has no row that begins "${startsWith}".`);
  return { is: 'noPattern', row };
}

/** The mark of the words shown to the walker in the world (TX-7, point 3): their own row of NO_PATTERN. */
export const TEXELS_WORDS: TexelsMark = Object.freeze(noPatternMark('the words shown to the walker'));

/**
 * Whether a material is the sheet of a line of the words shown to the walker, as the words' own drawer makes it
 * (src/core/words.ts, WordsDrawer.build: a raw program of its own that reads the line's letters from the sheet
 * `uLetters`). The look did not make it and lays no mark on it, so the view knows it by this alone;
 * tests/world/texel-code.test.ts holds the two together with a line made by that drawer.
 */
export function isWordsSheet(material: THREE.Material): boolean {
  const raw = material as THREE.RawShaderMaterial;
  if (raw.isRawShaderMaterial !== true) return false;
  const letters = (raw.uniforms as Record<string, { value: unknown } | undefined> | undefined)?.uLetters?.value as { isTexture?: unknown } | null | undefined;
  return letters?.isTexture === true;
}

/**
 * The mark of a surface of the look file that wears no sheet (TX-1, rule 4): the smallest width of a pattern that
 * the surface's own code lays over the whole of it. The code (./surfaces.ts, SURFACE_BODY) lays two over every
 * named surface's colour: the fine speckle (`sfFine`, one cell of noise each `surfaces.fineM`) and the grain
 * (`sfN1`, one cell each `grainM[0]` along the grain and each `grainM[1]` across it). The least of the three is
 * the mark, named by its key. The larger patterns (moss, lichen, stains, courses, pits) and the single lines (a
 * seam, a joint) are not asked.
 */
export function recipeMark(name: string, fineM: number, grainM: readonly [number, number]): TexelsMark {
  let pointM = fineM;
  let from = 'surfaces.fineM of config/look.json (src/world/surfaces.ts, SURFACE_BODY, sfFine)';
  let kind: number = TEXEL_KIND_FINE;
  grainM.forEach((length, i) => {
    if (length < pointM) {
      pointM = length;
      kind = TEXEL_KIND_GRAIN;
      from = `surfaces.byName.${name}.grainM[${i}] of config/look.json, ${i === 0 ? 'along' : 'across'} the grain (src/world/surfaces.ts, SURFACE_BODY, sfN1)`;
    }
  });
  return { is: 'measured', pointM, from, kind };
}

/** One wave of a water's recipe (an octave of it): its length in metres, how strongly the recipe draws it (one unit for the whole recipe: the slope it gives the water's top), and the key of the look file it is read from. */
export interface WaterWave {
  lengthM: number;
  strength: number;
  from: string;
}

/**
 * The mark of a water (TX-2, point 6 e): one texture point of it is the finest length its recipe draws over the
 * whole sheet at TEXEL_WATER_SHARE of its strongest or more, octaves counted. `waves` are the octaves of the recipe
 * in its own order, `recipe` the code that draws them. The mark names the key and the octave. What lies on a water
 * in specks and leaves is not asked: it does not lie everywhere. What a water mirrors is no pattern of its own and
 * is not counted. A wave that the recipe lets go out where the picture cannot hold it is still the recipe's.
 */
export function waterMark(waves: readonly WaterWave[], recipe: string): TexelsMark {
  const drawn = waves.filter((wave) => wave.lengthM > 0 && wave.strength > 0 && Number.isFinite(wave.lengthM) && Number.isFinite(wave.strength));
  if (drawn.length === 0) throw new Error(`The recipe of a water (${recipe}) names no wave with a length and a strength above 0: the texels view has no texture point for it.`);
  const strongest = Math.max(...drawn.map((wave) => wave.strength));
  let finest: WaterWave | null = null;
  for (const wave of drawn) if (wave.strength >= TEXEL_WATER_SHARE * strongest && (finest === null || wave.lengthM < finest.lengthM)) finest = wave;
  const octave = waves.indexOf(finest!) + 1;
  return { is: 'measured', pointM: finest!.lengthM, from: `${finest!.from}: octave ${octave} of ${waves.length} of the water's recipe (${recipe}), the finest it draws over the whole sheet at ${TEXEL_WATER_SHARE} of its strongest or more`, kind: TEXEL_KIND_WATER };
}

/** The numbers of the look file's `water` that the waves of its two recipes are read from. */
export interface WaterNumbers {
  rippleCount: number;
  rippleLengthM: readonly [number, number];
  rippleSlope: number;
  underRippleEveryM: number;
  underRippleSlope: number;
  roomRippleSlope: number;
  roomRippleSecond: readonly [number, number, number];
}

/**
 * The mark of the swamp's water. It wears no sheet: its code (./outside.ts, waterFrag) lays its ripples over the
 * whole of it, `rippleCount` waves whose lengths run in equal ratios from `rippleLengthM[0]` to `rippleLengthM[1]`
 * (./outside.ts, ripples), each with the one slope `rippleSlope` (a wave's height is the slope over its turns a
 * metre, and the code sums the slopes). Its weed, scum and leaves lie in patches and one by one, and are not asked.
 */
export function swampWaterMark(w: WaterNumbers): TexelsMark {
  const [shortest, longest] = w.rippleLengthM;
  const waves = Array.from({ length: w.rippleCount }, (_, i): WaterWave => {
    const share = w.rippleCount === 1 ? 0 : i / (w.rippleCount - 1);
    return { lengthM: shortest * Math.pow(longest / shortest, share), strength: w.rippleSlope, from: i === 0 ? 'water.rippleLengthM[0] of config/look.json' : `water.rippleLengthM of config/look.json, ${i} of ${w.rippleCount - 1} equal ratios from its first length to its second` };
  });
  return waterMark(waves, 'src/world/outside.ts, ripples and waterFrag: water.rippleCount waves, each of the slope water.rippleSlope');
}

/**
 * The marks of a room's water. It wears no sheet: its code (./pool.ts, poolFrag) lays three waves over the whole of
 * it for an eye over the water. The long swell (`g`): one each `rippleLengthM[1]`, of the slope `rippleSlope`. The
 * small ripples (`wave`): one each `underRippleEveryM`; and laid over them a second pattern of them (`wave2`)
 * `roomRippleSecond[0]` times as long with the share `roomRippleSecond[2]`: the two together are of the slope
 * `roomRippleSlope`, the first with what the second's share leaves. `over` is the mark of the sheets seen from over
 * the water. The top seen from under the water keeps the first small ripples alone (`underRippleSlope`): `under`.
 */
export function roomWaterMarks(w: WaterNumbers): { over: TexelsMark; under: TexelsMark } {
  const [times, , share] = w.roomRippleSecond;
  return {
    over: waterMark([
      { lengthM: w.rippleLengthM[1], strength: w.rippleSlope, from: 'water.rippleLengthM[1] of config/look.json (the long swell, of the slope water.rippleSlope)' },
      { lengthM: w.underRippleEveryM, strength: w.roomRippleSlope * (1 - share), from: 'water.underRippleEveryM of config/look.json (the small ripples, of the slope water.roomRippleSlope less the share water.roomRippleSecond[2])' },
      { lengthM: w.underRippleEveryM * times, strength: w.roomRippleSlope * share, from: 'water.underRippleEveryM times water.roomRippleSecond[0] of config/look.json (the second pattern of the small ripples, of the slope water.roomRippleSlope times the share water.roomRippleSecond[2])' },
    ], 'src/world/pool.ts, poolFrag: g, wave and wave2, for an eye over the water'),
    under: waterMark([
      { lengthM: w.underRippleEveryM, strength: w.underRippleSlope, from: 'water.underRippleEveryM of config/look.json (the small ripples, of the slope water.underRippleSlope)' },
    ], 'src/world/pool.ts, poolFrag: wave alone, for an eye under the water'),
  };
}

/** The `tileM` of a table's row of sheets, where it is two lengths above 0: else null (the sheet's size on the surface is then read from the mesh's own mapping). */
export function tileOfRow(row: unknown): [number, number] | null {
  const tile = (row as { tileM?: unknown } | null)?.tileM;
  if (!Array.isArray(tile) || tile.length !== 2) return null;
  const [u, v] = tile as unknown[];
  return typeof u === 'number' && typeof v === 'number' && u > 0 && v > 0 && Number.isFinite(u) && Number.isFinite(v) ? [u, v] : null;
}

/** The size of a sheet's picture in points, or null where it is not read yet. */
function sizeOf(sheet: THREE.Texture | null | undefined): [number, number] | null {
  const image = sheet?.image as { width?: unknown; height?: unknown } | null | undefined;
  const w = image?.width;
  const h = image?.height;
  return typeof w === 'number' && typeof h === 'number' && w > 0 && h > 0 ? [w, h] : null;
}

/** The sheets a material of the look draws on its surface: colour, normal, height, and the second set where it has one. */
export function sheetsDrawn(material: THREE.Material): THREE.Texture[] {
  const m = material as THREE.MeshStandardMaterial;
  // The second set, where the surface was made for a mesh with the field (./surfaces.ts, SECOND_SHEETS: the same key).
  const second = (material.userData as { lookSecondSheets?: { has?: { value?: { x: number; y: number; z: number } }; colour?: { value: THREE.Texture }; normal?: { value: THREE.Texture }; height?: { value: THREE.Texture } } }).lookSecondSheets;
  const has = second?.has?.value;
  const all = [m.map, m.normalMap, m.bumpMap, has && has.x > 0 ? second?.colour?.value : null, has && has.y > 0 ? second?.normal?.value : null, has && has.z > 0 ? second?.height?.value : null];
  return all.filter((sheet): sheet is THREE.Texture => Boolean(sheet) && sizeOf(sheet) !== null);
}

/**
 * How a material is written in the view, from its mark and its sheets as they stand now.
 *   `fixed`: one code for every pixel (a class that is not measured);
 *   `point`: one size of a texture point in metres for the whole surface;
 *   `mapped`: the size of a texture point from the mesh's own mapping, with the picture's size in points.
 * `kind`, of a measured way: the kind of its mark, a row of TEXEL_KINDS (TX-7, point 5, way 1).
 */
export type TexelsWay =
  | { way: 'fixed'; cls: number; bits: number }
  | { way: 'point'; pointM: number; from: string; kind: number }
  | { way: 'mapped'; sizePx: [number, number]; sheet: THREE.Texture; from: string; kind: number };

export function wayOf(material: THREE.Material, meshMark: TexelsMark | null): TexelsWay {
  const mark = meshMark ?? ((material.userData as Record<string, unknown>)[TEXELS_KEY] as TexelsMark | undefined) ?? null;
  // The sheet of a line of words carries no mark: it is told by what it is, and is no stand-in (TX-7, point 3).
  if (mark === null && isWordsSheet(material)) return { way: 'fixed', cls: TEXEL_NO_PATTERN, bits: (TEXELS_WORDS as { row: number }).row };
  // Any other material the look did not make and did not mark is the stand-in drawer's own.
  if (mark === null || mark.is === 'standIn') return { way: 'fixed', cls: TEXEL_STAND_IN, bits: 0 };
  if (mark.is === 'noSurface') return { way: 'fixed', cls: TEXEL_NO_SURFACE, bits: 0 };
  if (mark.is === 'noPattern') return { way: 'fixed', cls: TEXEL_NO_PATTERN, bits: mark.row };
  const sheets = sheetsDrawn(material);
  if (sheets.length === 0) return { way: 'point', pointM: mark.pointM, from: mark.from, kind: Number.isInteger(mark.kind) && mark.kind! > 0 && mark.kind! < TEXEL_KINDS.length ? mark.kind! : TEXEL_KIND_UNNAMED };
  const tile = (material.userData as Record<string, unknown>)[TILE_KEY] as [number, number] | undefined;
  if (tile) {
    // The finest sheet drawn: the least of the sheets' points, each the coarser of its two ways.
    let pointM = Infinity;
    for (const sheet of sheets) {
      const [w, h] = sizeOf(sheet)!;
      pointM = Math.min(pointM, Math.max(tile[0] / w, tile[1] / h));
    }
    return { way: 'point', pointM, from: 'the table\'s tileM over the size of the finest sheet drawn', kind: TEXEL_KIND_SHEET_TILED };
  }
  // No tileM: the mesh's own mapping, with the size of the finest sheet (the most points each way).
  let finest = sheets[0];
  for (const sheet of sheets) if (sizeOf(sheet)![0] * sizeOf(sheet)![1] > sizeOf(finest)![0] * sizeOf(finest)![1]) finest = sheet;
  return { way: 'mapped', sizePx: sizeOf(finest)!, sheet: finest, from: 'the mesh\'s own mapping and the size of the finest sheet drawn', kind: TEXEL_KIND_SHEET_MAPPED };
}

const VERT = /* glsl */ `
#include <common>
#include <batching_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
uniform mat3 uTxUv;
varying vec3 vTxEye;
varying vec2 vTxUv;
void main() {
  #include <batching_vertex>
  #include <skinbase_vertex>
  #include <morphinstance_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  // The place in the eye's space, in metres: its steps from pixel to pixel are the sides of what a pixel covers.
  vTxEye = mvPosition.xyz;
  vTxUv = (uTxUv * vec3(uv, 1.0)).xy;
}
`;

const FRAG = /* glsl */ `
#include <common>
uniform float uTxWay;    // 0: one code for the whole; 1: one size of a texture point; 2: the size from the mapping
uniform vec3 uTxFixed;   // the code of way 0, three bytes as shares of 255
uniform float uTxPointM; // way 1: one texture point, in metres
uniform vec2 uTxSizePx;  // way 2: the sheet's size in points
uniform float uTxFocalPx; // the focal length of the picture as it is drawn, in its own pixels
uniform float uTxHeldM;   // above 0: the set distance, in metres, at which the surface is reckoned straight on
#ifdef TEXELS_CUT
uniform sampler2D uTxCut;
uniform float uTxCutAt;
#endif
varying vec3 vTxEye;
varying vec2 vTxUv;
${TEXEL_CODE_GLSL}
void main() {
  #ifdef TEXELS_CUT
  // A card is there where its sheet's alpha says so, at the one cut the clean picture of one sample cuts at.
  if (texture2D(uTxCut, vTxUv).a < uTxCutAt) discard;
  #endif
  if (uTxWay < 0.5) {
    gl_FragColor = vec4(uTxFixed, 1.0);
    return;
  }
  // The plane of the surface here: the steps of its place from pixel to pixel lie in it, and their cross is its
  // direction (only the direction is asked: the length of the steps is not used for the pixel's width).
  vec3 px = dFdx(vTxEye);
  vec3 py = dFdy(vTxEye);
  vec3 n = cross(px, py);
  // The ray through the pixel's middle, one metre deep; and how far the place on the plane moves when the ray
  // moves one pixel across (sx) and one pixel down (sy): the two sides of what the pixel covers.
  float deep = -vTxEye.z;
  vec3 ray = vTxEye / deep;
  float nn = length(n) * length(ray);
  // A shape with no plane here (its steps stand still) is taken as facing the eye.
  if (!(nn > 0.0)) { n = vec3(0.0, 0.0, 1.0); nn = length(ray); }
  float nr = dot(n, ray);
  // A plane that lies along the ray has no end to its patch: its long side is held to a million times its narrow one.
  nr = (nr < 0.0 ? -1.0 : 1.0) * max(abs(nr), 1e-6 * nn);
  vec3 sx = (vec3(1.0, 0.0, 0.0) - ray * (n.x / nr)) * (deep / uTxFocalPx);
  vec3 sy = (vec3(0.0, 1.0, 0.0) - ray * (n.y / nr)) * (deep / uTxFocalPx);
  // The least distance a step of one pixel covers, over every direction of the picture: the smaller singular
  // value of the two sides laid side by side. Its square times the larger one's is the square of the patch's area.
  float a = dot(sx, sx);
  float b = dot(sx, sy);
  float c = dot(sy, sy);
  float longest = 0.5 * (a + c + sqrt((a - c) * (a - c) + 4.0 * b * b));
  float narrowM = sqrt(max(a * c - b * b, 0.0) / max(longest, 1e-30));
  // At a set distance, straight on: the same width every way.
  if (uTxHeldM > 0.0) narrowM = uTxHeldM / uTxFocalPx;
  float pointM = uTxPointM;
  if (uTxWay > 1.5) {
    // The mapping's steps, in points of the sheet; the two sides of one point on the surface; the longer of them.
    vec2 ux = dFdx(vTxUv) * uTxSizePx;
    vec2 uy = dFdy(vTxUv) * uTxSizePx;
    float det = ux.x * uy.y - uy.x * ux.y;
    vec3 t1 = (px * uy.y - py * ux.y) / det;
    vec3 t2 = (py * ux.x - px * uy.x) / det;
    // A mapping that stands still here has no size of a point: the number is then the least the code carries.
    pointM = abs(det) > 1e-20 ? sqrt(max(dot(t1, t1), dot(t2, t2))) : 1e30;
  }
  // The number, less the share of it that sums of 32 bits leave unsure: what is read back is at or under the exact one.
  gl_FragColor = vec4(texelBytes(${TEXEL_MEASURED}u, texelStep((narrowM / pointM) * ${String(1 - TEXELS_SUMS_SHARE)})), 1.0);
}
`;

const IDENTITY = new THREE.Matrix3();

/** The program's material for one material of the scene, kept beside it. */
interface Made {
  material: THREE.ShaderMaterial;
  cut: boolean;
}

/** What one draw of the view held: how many shapes were written in each way, and the surfaces by name. */
export interface TexelsDrawn {
  shapes: number;
  /** The focal length of the picture as it was drawn, in its own pixels: half its height times the camera's own scale of height. */
  focalPx: number;
  /** The set distance the draw reckoned every surface at, straight on, in metres: null where each was reckoned at the place it stands at. */
  heldAtM: number | null;
  /** True where the draw wrote the kind of each measured pixel's mark in the place of its number (TEXELS_KINDS). */
  kinds: boolean;
  /** By the material's name (a surface of the look file, or what the material calls itself): the way it was written. */
  surfaces: Record<string, { way: string; pointM: number | null; sizePx: [number, number] | null; from: string | null; kind: string | null; shapes: number }>;
}

/** The pass of the view. One for a look; its materials are kept from draw to draw. */
export class TexelsPass {
  private readonly made = new Map<THREE.Material, Made>();
  private readonly marked = new Map<string, THREE.ShaderMaterial>();
  private readonly clear = new THREE.Color();
  /** The focal length of the picture being drawn, in its own pixels. */
  private focalPx = 1;
  /** The set distance of the draw being made, in metres: 0 where each surface is reckoned at the place it stands at. */
  private heldM = 0;
  /** True while the draw being made writes the kind of each measured pixel's mark in the place of its number. */
  private kinds = false;
  /** What the last draw held. */
  drawn: TexelsDrawn = { shapes: 0, focalPx: 1, heldAtM: null, kinds: false, surfaces: {} };

  constructor() {
    const [r, g, b] = bytesOf(TEXEL_NO_SURFACE, 0);
    this.clear.setRGB(r / 255, g / 255, b / 255, THREE.LinearSRGBColorSpace);
  }

  private program(cut: boolean): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      defines: cut ? { TEXELS_CUT: '' } : {},
      uniforms: {
        uTxUv: { value: new THREE.Matrix3() },
        uTxWay: { value: 0 },
        uTxFixed: { value: new THREE.Vector3() },
        uTxPointM: { value: 1 },
        uTxSizePx: { value: new THREE.Vector2(1, 1) },
        uTxFocalPx: { value: 1 },
        uTxHeldM: { value: 0 },
        uTxCut: { value: null },
        uTxCutAt: { value: 0 },
      },
      blending: THREE.NoBlending,
      transparent: false,
      fog: false,
      toneMapped: false,
    });
  }

  /** The program's material for `material` (or for a mesh marked whole), with what it writes set as things stand now. */
  private materialFor(material: THREE.Material, meshMark: TexelsMark | null): THREE.ShaderMaterial {
    const way = wayOf(material, meshMark);
    const std = material as THREE.MeshStandardMaterial;
    // A shape that is cut by its sheet's alpha in the clean picture is cut the same way here.
    const cut = meshMark === null && std.alphaTest > 0 && Boolean(std.map) && sizeOf(std.map) !== null;
    let made: Made | undefined;
    if (meshMark !== null) {
      const key = `${JSON.stringify(meshMark)}/${material.side}`;
      let one = this.marked.get(key);
      if (!one) this.marked.set(key, (one = this.program(false)));
      made = { material: one, cut: false };
    } else {
      made = this.made.get(material);
      if (!made || made.cut !== cut) {
        made?.material.dispose();
        made = { material: this.program(cut), cut };
        this.made.set(material, made);
      }
    }
    const into = made.material;
    const u = into.uniforms;
    u.uTxFocalPx.value = this.focalPx;
    u.uTxHeldM.value = this.heldM;
    into.side = material.side;
    into.visible = material.visible;
    into.polygonOffset = material.polygonOffset;
    into.polygonOffsetFactor = material.polygonOffsetFactor;
    into.polygonOffsetUnits = material.polygonOffsetUnits;
    const laid = way.way === 'mapped' ? way.sheet : cut ? std.map : null;
    if (laid) {
      if (laid.matrixAutoUpdate) laid.updateMatrix();
      (u.uTxUv.value as THREE.Matrix3).copy(laid.matrix);
    } else (u.uTxUv.value as THREE.Matrix3).copy(IDENTITY);
    if (cut) {
      u.uTxCut.value = std.map;
      u.uTxCutAt.value = std.alphaTest;
    }
    if (way.way === 'fixed' || this.kinds) {
      // One code for the whole: a class that is not measured; or, asked for the kinds, the kind of a measured mark.
      const [r, g, b] = way.way === 'fixed' ? bytesOf(way.cls, way.bits) : bytesOf(TEXEL_MEASURED, way.kind);
      u.uTxWay.value = 0;
      (u.uTxFixed.value as THREE.Vector3).set(r / 255, g / 255, b / 255);
    } else if (way.way === 'point') {
      u.uTxWay.value = 1;
      u.uTxPointM.value = way.pointM;
    } else {
      u.uTxWay.value = 2;
      (u.uTxSizePx.value as THREE.Vector2).set(way.sizePx[0], way.sizePx[1]);
    }
    const name = meshMark !== null ? `(a shape marked whole: ${meshMark.is})` : material.name || `(${material.type})`;
    const row = (this.drawn.surfaces[name] ??= { way: way.way === 'fixed' ? ['measured', 'no surface', 'stand-in', `no pattern: ${NO_PATTERN[way.bits] ?? ''}`][way.cls] : way.way, pointM: way.way === 'point' ? way.pointM : null, sizePx: way.way === 'mapped' ? way.sizePx : null, from: way.way === 'fixed' ? null : way.from, kind: way.way === 'fixed' ? null : TEXEL_KINDS[way.kind], shapes: 0 });
    row.shapes += 1;
    return into;
  }

  /**
   * Draws `root` as it stands into the sample's own picture, each visible shape by the view's program. Points,
   * lines and sprites are of the air and are left out. Everything is put back as it was. The caller adds the sample
   * to the frame as it is (`ctx.accumulate()` with no last pass).
   * `asked`: what heldAtOf gives for the view's word: null; or the set distance at which every surface is reckoned
   * straight on (TEXELS_HELD); or TEXELS_KINDS_ASKED, by which each measured pixel carries the kind of its mark.
   */
  draw(ctx: { frame: { renderer: THREE.WebGLRenderer }; camera: THREE.Camera; height: number; sceneTarget: THREE.WebGLRenderTarget }, root: THREE.Object3D, asked: TexelsAsked = null): void {
    const r = ctx.frame.renderer;
    // Half the picture's height over the tangent of half the camera's height of view: the camera's own matrix holds the second.
    this.focalPx = (ctx.height / 2) * (ctx.camera as THREE.PerspectiveCamera).projectionMatrix.elements[5];
    const were: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    const hidden: THREE.Object3D[] = [];
    this.heldM = typeof asked === 'number' && asked > 0 ? asked : 0;
    this.kinds = asked === TEXELS_KINDS_ASKED;
    this.drawn = { shapes: 0, focalPx: this.focalPx, heldAtM: this.heldM > 0 ? this.heldM : null, kinds: this.kinds, surfaces: {} };
    root.traverseVisible((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh === true) {
        const meshMark = ((o.userData as Record<string, unknown>)[TEXELS_KEY] as TexelsMark | undefined) ?? null;
        const own = mesh.material;
        were.push([mesh, own]);
        this.drawn.shapes += 1;
        mesh.material = Array.isArray(own) ? own.map((m) => this.materialFor(m, meshMark)) : this.materialFor(own, meshMark);
      } else if ((o as THREE.Points).isPoints === true || (o as THREE.Line).isLine === true || (o as THREE.Sprite).isSprite === true) {
        hidden.push(o);
      }
    });
    for (const o of hidden) o.visible = false;
    const fog = (root as THREE.Scene).isScene === true ? (root as THREE.Scene).fog : null;
    try {
      if ((root as THREE.Scene).isScene === true) (root as THREE.Scene).fog = null;
      r.setRenderTarget(ctx.sceneTarget);
      r.setClearColor(this.clear, 1);
      r.clear();
      r.render(root, ctx.camera);
    } finally {
      if ((root as THREE.Scene).isScene === true) (root as THREE.Scene).fog = fog;
      for (const o of hidden) o.visible = true;
      for (const [mesh, own] of were) mesh.material = own;
      r.setClearColor(0x000000, 1);
    }
  }

  dispose(): void {
    for (const made of this.made.values()) made.material.dispose();
    for (const one of this.marked.values()) one.dispose();
    this.made.clear();
    this.marked.clear();
  }
}
