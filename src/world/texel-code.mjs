// The code in a pixel of the `texels` view (kit/04-LOOK.md, 9; kit/07-QUALITY-BAR.md, the measure "Texture detail";
// the lead's ruling TX-1 of Dec 14, 2026, rule 6). ONE module for the page that writes the pixel (./texels.ts lays
// TEXEL_CODE_GLSL into its pass) and for the reader that reads it (tools/lib/texels-core.mjs): plain JavaScript,
// so that node runs it as it stands and the page's build takes the same file.
//
// A pixel is three bytes, 24 bits, most significant first: red, green, blue.
//
//   bits 23..22   the class of the pixel, exactly (TEXEL_CLASSES): measured, no surface, stand-in, no pattern
//   bits 21..11   for a measured pixel the number, texture points across one pixel, in equal steps of its
//                 logarithm from TEXEL_LEAST to TEXEL_MOST (2047 steps: one step is a factor of 1.00904). The
//                 number is read back as the LOWER end of its step: never higher than the one written, and
//                 lower by at most 0.91 parts in 100. For every other class the 11 bits are an
//                 index: 0, or for a surface with no pattern its row in NO_PATTERN
//   bits 10..0    a check: a sum of the 13 bits above, mixed. A pixel whose check does not fit its upper bits
//                 was not written by this code: it is a blend of two pixels (an edge that was smoothed), or a
//                 picture that light, fog or tone touched. The reader counts it as edge and reads no number
//                 from it. A blend of two codes fits by chance about once in 2048 (tests/world/texel-code.test.ts
//                 counts it); the page itself draws the view with one sample in the middle of each pixel and no
//                 smoothing (src/core/renderer.ts), so that it blends none.
//
// A number at or under TEXEL_LEAST is written as TEXEL_LEAST and one at or over TEXEL_MOST as TEXEL_MOST: the
// reader says of such a pixel that its number is at the end of the code (`end`: -1 or 1), never a number of its own.
// These are the code's own shape, as a file format has one, and no number of the kit's: the bar the numbers are
// held to is the config's (quality.measures.texelsPerPixelMin).
//
// Where a surface wears no sheet, one texture point of it is the smallest width of any pattern its own drawing code
// lays over the whole of it. Near to, such a surface reads far under 1, though code has no sheet to run out of: that
// is meant (the lead's ruling TX-3 of Dec 14, 2026, point 2): the number then says what the eye says, a surface
// smooth at arm's length.

/** The classes, by the two bits that carry them. */
export const TEXEL_CLASSES = Object.freeze(['measured', 'noSurface', 'standIn', 'noPattern']);
export const TEXEL_MEASURED = 0;
export const TEXEL_NO_SURFACE = 1;
export const TEXEL_STAND_IN = 2;
export const TEXEL_NO_PATTERN = 3;

/** The least and the most number the code carries. */
export const TEXEL_LEAST = 1e-4;
export const TEXEL_MOST = 1e4;
/** The steps of the number: 11 bits. */
export const TEXEL_STEPS = 2047;
const CHECK_MASK = 0x7ff;
const LOG_LEAST = Math.log2(TEXEL_LEAST);
const LOG_MOST = Math.log2(TEXEL_MOST);

/**
 * The surfaces whose own drawing code lays no pattern at all, by name: the index of a row is what a pixel of the
 * class `noPattern` carries. Row 0 is a material the view has no row for. The lead's ruling TX-3 of Dec 14, 2026,
 * point 1, on each row: row 0 is never named: it fails until the material has a row, a gap of the instrument that
 * a row mends and no ruling; row 1, water that flies (drops, spray, the torrents' flying water), is named
 * (NO_PATTERN_NAMED); row 2 is not named: it fails, since a sheet of water with no pattern in a judged view is
 * unfinished work, and a finished water that reads so only because the view does not know its drawing program is
 * given a row for that program. Row 3, the words shown to the walker in the world, is named by the lead's ruling TX-7
 * of Dec 14, 2026, point 3: they are no stand-in and are never counted as one; a row of their own among the
 * surfaces of no pattern, treated as those are.
 */
export const NO_PATTERN = Object.freeze([
  'a material the texels view has no row for',
  'water that flies (src/world/flying.ts: one plain tone a surface, no pattern)',
  'the plain tone of a sheet of water that no room\'s water holds (src/world/pool.ts, wearPlain)',
  'the words shown to the walker in the world (src/core/words.ts: one sheet for each line; letters, and no pattern of a surface)',
]);

/**
 * The rows of NO_PATTERN that the lead has named (TX-3 of Dec 14, 2026, point 1 a: water that flies; TX-7 of
 * Dec 14, 2026, point 3: the words shown to the walker). A pixel of a named row is let through and counted: it
 * fails nothing, and the reader prints the count of such pixels and their share of the view, so that a view made
 * mostly of them shows it.
 */
export const NO_PATTERN_NAMED = Object.freeze([1, 3]);

/**
 * The kinds of mark a measured surface has (the lead's ruling TX-7 of Dec 14, 2026, point 5, way 1): what one
 * texture point of it is the size of. Where the view is asked for with its word `kinds` (./texels.ts, TEXELS_KINDS),
 * a measured pixel carries in its 11 bits the index of its row here in place of its number; every other pixel is
 * written as it always is. Rows 1 and 2 are of a surface that wears a sheet: a number under the bar there says the
 * sheet has too few points for the place it lies on. Rows 3 to 5 are of a surface that wears none: one texture point
 * of it is the smallest width of a pattern its own drawing code lays over the whole of it. Row 0 is a measured mark
 * whose maker names no kind.
 */
export const TEXEL_KINDS = Object.freeze([
  'a pattern of the surface\'s code whose mark names no kind',
  'a sheet, laid as large as the table\'s tileM says',
  'a sheet, laid by the mesh\'s own mapping',
  'no sheet: the fine speckle of the surface\'s code (surfaces.fineM of config/look.json)',
  'no sheet: the grain of the surface\'s code (surfaces.byName, grainM, of config/look.json)',
  'no sheet: a wave of a water\'s recipe (water of config/look.json)',
]);
export const TEXEL_KIND_UNNAMED = 0;
export const TEXEL_KIND_SHEET_TILED = 1;
export const TEXEL_KIND_SHEET_MAPPED = 2;
export const TEXEL_KIND_FINE = 3;
export const TEXEL_KIND_GRAIN = 4;
export const TEXEL_KIND_WATER = 5;

/**
 * The share of a water's strongest wave at or over which a wave of its recipe counts as drawn (the lead's ruling
 * TX-2 of Dec 14, 2026, point 6 e): one texture point of a water is the finest length its recipe draws over the
 * whole sheet at this share of its strongest or more, octaves counted. Named here, in the one file the view and its
 * reader share, so that the reader prints the number the view marked by.
 */
export const TEXEL_WATER_SHARE = 0.1;

/** The check of the 13 upper bits (class and number): 11 bits. The same sum as `texelCheck` of TEXEL_CODE_GLSL. */
export function checkOf(data) {
  let h = Math.imul((data + 1) >>> 0, 0x9e3779b1) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca77) >>> 0;
  h ^= h >>> 13;
  return h & CHECK_MASK;
}

/** The step of a number: 0 to TEXEL_STEPS. A number that is none (not above 0, not a number) is the least. */
export function stepOf(number) {
  if (!(number > 0)) return 0;
  const t = (Math.log2(number) - LOG_LEAST) / (LOG_MOST - LOG_LEAST);
  return Math.min(TEXEL_STEPS, Math.max(0, Math.floor(t * TEXEL_STEPS + 0.5)));
}

/**
 * The number a step is read back as: the lower end of the step (every number written into it is that or more), and
 * for step 0, which holds everything at or under the least, the least itself.
 */
export function numberOfStep(step) {
  return step <= 0 ? TEXEL_LEAST : 2 ** (LOG_LEAST + ((step - 0.5) / TEXEL_STEPS) * (LOG_MOST - LOG_LEAST));
}

/** The three bytes of a class (0 to 3) with its 11 bits (a step, or an index). */
export function bytesOf(cls, bits) {
  if (!Number.isInteger(cls) || cls < 0 || cls > 3) throw new Error(`A class of the texels code is 0 to 3, and was given ${String(cls)}.`);
  if (!Number.isInteger(bits) || bits < 0 || bits > TEXEL_STEPS) throw new Error(`The 11 bits of the texels code are 0 to ${TEXEL_STEPS}, and were given ${String(bits)}.`);
  const data = (cls << 11) | bits;
  const word = ((data << 11) | checkOf(data)) >>> 0;
  return [(word >>> 16) & 255, (word >>> 8) & 255, word & 255];
}

/** The three bytes of a measured pixel with this number. */
export function encodeNumber(number) {
  return bytesOf(TEXEL_MEASURED, stepOf(number));
}

/**
 * Reads three bytes. `edge: true` where the check does not fit: no class and no number is read from such a pixel.
 * Else `cls` (0 to 3) and `bits`; for a measured pixel `number`, and `end` (-1 at the least the code carries, 1 at
 * the most, else 0).
 */
export function decode(r, g, b) {
  const word = ((r << 16) | (g << 8) | b) >>> 0;
  const data = word >>> 11;
  if (checkOf(data) !== (word & CHECK_MASK)) return { edge: true };
  const cls = data >>> 11;
  const bits = data & TEXEL_STEPS;
  if (cls !== TEXEL_MEASURED) return { edge: false, cls, bits };
  return { edge: false, cls, bits, number: numberOfStep(bits), end: bits === 0 ? -1 : bits === TEXEL_STEPS ? 1 : 0 };
}

/**
 * The focal length of a picture in its own pixels: half its width over the tangent of half its width of view
 * (square pixels: the same both ways).
 */
export function focalPx(widthPx, fovWidthDegrees) {
  return widthPx / 2 / Math.tan((fovWidthDegrees * Math.PI) / 360);
}

/** The same from a picture's height and its height of view. */
export function focalPxOfHeight(heightPx, fovHeightDegrees) {
  return heightPx / 2 / Math.tan((fovHeightDegrees * Math.PI) / 360);
}

/**
 * What a number written for the picture as it was drawn is multiplied by to be the number of a named format
 * (TX-1, rule 2: the pixel's width is reckoned for a named format, whatever size the view is drawn at). The view
 * writes each pixel for the picture it draws; one pixel of the format takes, at the same point, the drawn pixel's
 * angle times the drawn focal length over the format's.
 */
export function formatTimes(drawnFocalPx, formatFocalPx) {
  return drawnFocalPx / formatFocalPx;
}

const glslFloat = (n) => (Number.isInteger(n) ? `${n}.0` : String(n));

/**
 * The same code for the pixel's own program (GLSL ES 3.00): `texelBytes(cls, bits)` is the colour to write, three
 * bytes as shares of 255; `texelStep(number)` the step of a number.
 */
export const TEXEL_CODE_GLSL = /* glsl */ `
uint texelCheck(uint data) {
  uint h = (data + 1u) * 2654435761u;
  h ^= h >> 15;
  h *= 2246822519u;
  h ^= h >> 13;
  return h & 2047u;
}
vec3 texelBytes(uint cls, uint bits) {
  uint data = (cls << 11) | bits;
  uint word = (data << 11) | texelCheck(data);
  return vec3(float(word >> 16), float((word >> 8) & 255u), float(word & 255u)) / 255.0;
}
uint texelStep(float number) {
  if (!(number > 0.0)) return 0u;
  float t = (log2(number) - (${glslFloat(LOG_LEAST)})) / ${glslFloat(LOG_MOST - LOG_LEAST)};
  return uint(clamp(floor(t * ${glslFloat(TEXEL_STEPS)} + 0.5), 0.0, ${glslFloat(TEXEL_STEPS)}));
}
`;
