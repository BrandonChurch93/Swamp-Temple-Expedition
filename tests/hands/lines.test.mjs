// The reading of the lines of floating words in a pair of pictures (tests/hands/lines.mjs), held on a pair made
// in code: one line of light letters, each with a dark rim one pixel wide, floats before a ground that is dark
// under its first letters and nearly as light as the letters under its last ones (the first start message before
// a lit haze, as scenes_near's run of Dec 4, 2026 drew it). Held: the line is read from the rim of its first
// letter to the rim of its last, on the dark ground and on the light one alike, in rows of its own, and its
// letters are read brighter than its ground. The greys and sizes of the made pair are this file's own: no number
// of the world.
import { describe, expect, it } from 'vitest';
import { encodePng } from '../../tools/lib/png.mjs';
import { linesOf } from './lines.mjs';

/** The made picture: its size, the rows and the columns of the letters, and its greys from 0 to 255. */
const MADE = {
  width: 160, height: 48,
  /** The letters' faces: rows from..to, each letter as wide as `wide`, a gap of `gap` between two. */
  rows: [20, 27], firstColumn: 12, wide: 5, gap: 4, letters: 16,
  /** The ground: dark up to the column `lightFrom`, light from there on. */
  lightFrom: 120, dark: [38, 36, 30], light: [236, 233, 222],
  face: [238, 232, 205], rim: [24, 22, 18],
  /** How much of a pixel the thin rim covers, of 1: it is drawn thinner than a pixel at reading distance. */
  rimCover: 0.2,
};
const lastColumn = MADE.firstColumn + MADE.letters * MADE.wide + (MADE.letters - 1) * MADE.gap - 1;
const groundAt = (x) => (x < MADE.lightFrom ? MADE.dark : MADE.light);
const inALetter = (x, y, grow) => {
  if (y < MADE.rows[0] - grow || y > MADE.rows[1] + grow) return false;
  const along = x - MADE.firstColumn + grow;
  if (along < 0 || x > lastColumn + grow) return false;
  return along % (MADE.wide + MADE.gap) < MADE.wide + 2 * grow;
};
const mixed = (over, under, cover) => over.map((v, i) => Math.round(v * cover + under[i] * (1 - cover)));
const withWords = (x, y) => (inALetter(x, y, 0) ? MADE.face : inALetter(x, y, 1) ? mixed(MADE.rim, groundAt(x), MADE.rimCover) : groundAt(x));

describe('the lines of floating words read from a pair of pictures', () => {
  it('stand from the rim of the first letter to the rim of the last, before a dark ground and before a light one alike', () => {
    const png = encodePng(MADE.width, MADE.height, (x, y) => [...withWords(x, y), 255]);
    const ground = encodePng(MADE.width, MADE.height, (x) => [...groundAt(x), 255]);
    // The made pair is what it is meant to be: letters stand on both grounds, and the last ones differ from the
    // light ground by less than a quarter of the most a pixel differs.
    expect(MADE.firstColumn).toBeLessThan(MADE.lightFrom);
    expect(lastColumn).toBeGreaterThan(MADE.lightFrom + 2 * (MADE.wide + MADE.gap));
    const differs = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    const most = differs(MADE.face, MADE.dark);
    expect(differs(MADE.face, MADE.light), 'a face before the light ground').toBeLessThan(most / 4);
    expect(differs(mixed(MADE.rim, MADE.light, MADE.rimCover), MADE.light), 'a rim before the light ground').toBeLessThan(most / 4);
    expect(differs(MADE.face, MADE.light), 'a face before the light ground differs').toBeGreaterThan(0);

    const read = linesOf(png, ground);
    expect(read.lines.length, 'one line').toBe(1);
    const [line] = read.lines;
    expect([line.fromColumn, line.toColumn], 'its columns, rim and all').toEqual([MADE.firstColumn - 1, lastColumn + 1]);
    expect([line.fromRow, line.toRow], 'its rows, rim and all').toEqual([MADE.rows[0] - 1, MADE.rows[1] + 1]);
    expect(line.faces, 'the faces of its letters').toBeGreaterThan(0);
    expect(line.lettersBrightness, 'its letters').toBeGreaterThan(line.groundBrightness);
    // The same picture twice has no line: nothing of the words is read where nothing differs.
    expect(linesOf(ground, ground).lines).toEqual([]);
  });
});
