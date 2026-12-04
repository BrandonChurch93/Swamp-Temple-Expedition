// The lines of floating words in a picture, read against the same tick drawn without them. Shared by the tests of
// the start messages that read a pair of pictures (tests/hands/emulator.test.mjs), and held by a test of its own
// (tests/hands/lines.test.mjs) on a pair made in code.
// A pixel is of the words where the two pictures differ at all: the pair is of the same tick with the same eyes,
// so every other pixel is the same in both (MEASURED on three pairs, Dec 4, 2026: with and without a look, none
// of the pixels outside the lines differs). Where a line stands, in rows and in columns, is read from those
// pixels and so does not hang on what the words float before. It did before Dec 4, 2026: a pixel was of the words
// only where it differed by more than a quarter of the most any pixel differs, and the last letters of a line that
// float before a light ground differ from it by less than that, so the line was read short by them (scenes_near's
// run of Dec 4, 2026: the first line 6 px short at its far end before a lit haze, every letter drawn).
// How bright the letters are is read as before, from their faces alone: the pixels that differ by more than that
// quarter and are lighter than without the words.
import { decodePng } from '../../tools/lib/png.mjs';

/** How bright a pixel is, from 0 to 1: the relative luminance of sRGB. */
export const bright = (r, g, b) => {
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
/** The share of the most any pixel differs above which a lighter pixel is of a letter's face: the reading's own bound, no number of the world. */
const FACE_SHARE = 1 / 4;

/**
 * The lines of letters in a picture (`png`), read against the same tick drawn without the floating words
 * (`groundPng`). The words are drawn light with a dark rim. A pixel of the words, rim and all, is one that differs
 * at all from the same pixel of the picture without them. Each run of rows that hold pixels of the words is a
 * line, and its columns run from its first such pixel to its last. A pixel of a letter's face is one that is
 * lighter than without the words by more than FACE_SHARE of the most any pixel differs (a line with none has
 * letters of brightness 0, which no ground is under, and `faces` 0); the line's ground is every other pixel of the
 * box its words fill: the rims, and what shows between the letters.
 */
export function linesOf(png, groundPng) {
  const got = decodePng(png);
  const bare = decodePng(groundPng);
  const { width, height, channels } = got;
  if (bare.width !== width || bare.height !== height || bare.channels !== channels) throw new Error(`The picture without the words is not as large: ${bare.width} by ${bare.height} of ${bare.channels}, beside ${width} by ${height} of ${channels}.`);
  const px = (from, x, y) => { const p = (y * width + x) * channels; return [from.data[p], from.data[p + 1], from.data[p + 2]]; };
  const gain = (x, y) => { const [a, b] = [px(got, x, y), px(bare, x, y)]; return Math.max(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  const differs = (x, y) => { const [a, b] = [px(got, x, y), px(bare, x, y)]; return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); };
  let [most, mostEitherWay] = [0, 0];
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) { most = Math.max(most, gain(x, y)); mostEitherWay = Math.max(mostEitherWay, differs(x, y)); }
  const ofWords = (x, y) => differs(x, y) > 0;
  const ofAFace = (x, y) => differs(x, y) > mostEitherWay * FACE_SHARE && gain(x, y) > 0;
  const rows = [];
  for (let y = 0; y < height; y += 1) { let any = false; for (let x = 0; x < width && !any; x += 1) any = ofWords(x, y); rows.push(any); }
  const lines = [];
  for (let y = 0; y < height; y += 1) {
    if (!rows[y] || (y > 0 && rows[y - 1])) continue;
    let to = y;
    while (to + 1 < height && rows[to + 1]) to += 1;
    let [from, till] = [width, -1];
    for (let row = y; row <= to; row += 1) for (let x = 0; x < width; x += 1) if (ofWords(x, row)) { from = Math.min(from, x); till = Math.max(till, x); }
    const [letters, ground] = [[], []];
    for (let row = y; row <= to; row += 1) for (let x = from; x <= till; x += 1) (ofAFace(x, row) ? letters : ground).push(bright(...px(got, x, row)));
    lines.push({ fromRow: y, toRow: to, fromColumn: from, toColumn: till, faces: letters.length, lettersBrightness: letters.length > 0 ? middle(letters) : 0, groundBrightness: middle(ground) });
  }
  return { width, height, lightest: most, lines };
}
