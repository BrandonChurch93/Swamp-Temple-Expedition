// The reader of the `texels` view (tools/lib/texels-core.mjs, tools/lib/texels-run.mjs; the lead's rulings TX-1,
// rule 7, and TX-2 of Dec 14, 2026), on pixels made here by the one code module: its counts, its least number, its
// share under the bar, its parts named through the ids view with their three things, the held things at arm's
// length, and its one pass line. Nothing is drawn and no page is opened: the page is a stand-in of this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { measuresTable } from '../../tools/measure.mjs';
import { AT_LEAST_WORDS, EDGE_SAID_SHARE, HELD_PARTS, ID_LEAST_SHARE, ID_SLACK, NO_PART, WORDS_LIMIT, WORDS_ROW, idBytesOf, idColourOf, kindName, linesOf, partsByColour, readKinds, readTexels, shown } from '../../tools/lib/texels-core.mjs';
import { TEXELS_FLAGS, heldWordOf, runTexels, walkerStillOf } from '../../tools/lib/texels-run.mjs';
import { heldAtOf, heldWord } from '../../src/world/texels.ts';
import { colourOfName } from '../../src/core/standins.ts';
import { NO_PATTERN, NO_PATTERN_NAMED, TEXEL_KINDS, TEXEL_LEAST, TEXEL_MEASURED, TEXEL_NO_PATTERN, TEXEL_NO_SURFACE, TEXEL_STAND_IN, TEXEL_WATER_SHARE, bytesOf, encodeNumber, focalPx } from '../../src/world/texel-code.mjs';

const config = readConfig();

/** A picture of pixels given one by one: each `[code bytes, part name or null]`. */
function made(pixels, width = pixels.length, height = 1) {
  const texels = Buffer.alloc(pixels.length * 3);
  const ids = Buffer.alloc(pixels.length * 3);
  pixels.forEach(([code, part], i) => {
    texels.set(code, i * 3);
    if (part) ids.set(idBytesOf(part), i * 3);
  });
  return { texels, ids, width, height };
}
const many = (count, code, part) => Array.from({ length: count }, () => [code, part]);

describe('the colour of a part in the ids view', () => {
  it('is the page\'s own colour of the name, as it is written into 8 bits', () => {
    for (const name of ['boardwalk-planks', 'swamp water', 'Murals on the right wall', 'a', '']) {
      expect(idColourOf(name)).toEqual(colourOfName(name));
      expect(idBytesOf(name)).toEqual(colourOfName(name).map((v) => Math.round(255 * v)));
    }
  });

  it('names a pixel by its part under any grey of the face (one share of all three), and names none where no part has the colour', () => {
    const partOf = partsByColour(['planks', 'rail', 'vines']);
    const [r, g, b] = idBytesOf('rail');
    expect(partOf(r, g, b)).toBe('rail');
    for (const share of [0.93, 0.61, 0.37, 0.2]) expect(partOf(...idColourOf('rail').map((v) => Math.round(255 * v * share)))).toBe('rail');
    expect(partOf(0, 0, 0)).toBeNull();
    // A colour that is no share of a part's: one byte moved by more than the write into 8 bits can move it.
    expect(partOf(r, g, b > 128 ? b - 40 : b + 40)).toBeNull();
  });

  it('names two parts together where one colour is a share of both', () => {
    // Two names whose colours lie on one line through black cannot be told apart by a shaded pixel: the reader says both.
    const partOf = partsByColour(['planks', 'rail']);
    const dark = [3, 3, 3];
    const said = partOf(...dark);
    expect(said === null || said.split(' or ').every((name) => ['planks', 'rail'].includes(name))).toBe(true);
    expect(partOf(...dark)).toBe(said);
  });
});

describe('the reader of the texels view', () => {
  const bar = config.quality.measures.texelsPerPixelMin;

  it('reads the bar from the config', () => {
    expect(bar).toBe(1);
  });

  it('counts every pixel by its class, and a blended pixel as edge and as no number', () => {
    const a = encodeNumber(2);
    const b = bytesOf(TEXEL_STAND_IN, 0);
    const blend = a.map((v, k) => Math.round((v + b[k]) / 2));
    const got = readTexels({ ...made([...many(5, a, 'planks'), ...many(3, bytesOf(TEXEL_NO_SURFACE, 0), null), ...many(2, b, 'crate'), ...many(4, bytesOf(TEXEL_NO_PATTERN, 1), 'spray'), [blend, 'planks']]), parts: ['planks', 'crate', 'spray'], bar });
    expect(got.counts).toEqual({ measured: 5, noSurface: 3, standIn: 2, noPattern: 4, edge: 1 });
    expect(got.pixels).toBe(15);
    // The rows the lead has named: water that flies (TX-3, point 1 a) and the words shown to the walker (TX-7, point 3):
    // let through, counted, with their share of the view.
    expect(NO_PATTERN_NAMED).toEqual([1, 3]);
    expect(NO_PATTERN[1]).toMatch(/^water that flies/);
    expect(NO_PATTERN[3]).toMatch(/^the words shown to the walker/);
    expect(got.noPattern).toEqual([{ row: 1, name: NO_PATTERN[1], pixels: 4, ruled: true }]);
    expect(got.named).toBe(4);
    expect(got.namedShare).toBe(4 / 15);
    expect(got.unruled).toBe(0);
    // The stand-in pixels fail it still.
    expect(got.pass).toBe(false);
  });

  it('gives the least number, the share under the bar, and the parts by their middle value, lowest first, each with its pixels', () => {
    const got = readTexels({
      ...made([
        ...many(6, encodeNumber(4), 'far wall'),
        ...many(3, encodeNumber(0.25), 'near post'), ...many(2, encodeNumber(3), 'near post'),
        ...many(1, encodeNumber(0.1), 'rail'), ...many(4, encodeNumber(1.5), 'rail'),
        ...many(2, encodeNumber(0.5), null),
      ]),
      parts: ['far wall', 'near post', 'rail'], bar,
    });
    expect(got.counts.measured).toBe(18);
    expect(got.least.number).toBeLessThanOrEqual(0.1);
    expect(got.least.number).toBeGreaterThan(0.099);
    expect(got.underBar).toBe(6);
    expect(got.underShare).toBeCloseTo(6 / 18, 12);
    expect(got.lowest.map((row) => [row.part, row.pixels, row.under])).toEqual([['near post', 5, 3], [NO_PART, 2, 2], ['rail', 5, 1], ['far wall', 6, 0]]);
    // The middle of 0.25, 0.25, 0.25, 3, 3 is 0.25; of 0.1 and four of 1.5 it is 1.5: each read back at or under itself, within 1 part in 100.
    expect(got.lowest[0].middle).toBeLessThanOrEqual(0.25);
    expect(got.lowest[0].middle).toBeGreaterThan(0.25 * 0.99);
    expect(got.lowest[2].middle).toBeLessThanOrEqual(1.5);
    expect(got.lowest[2].middle).toBeGreaterThan(1.5 * 0.99);
    expect(got.pass).toBe(false);
  });

  it('names ten parts and no more', () => {
    const pixels = [];
    for (let i = 0; i < 14; i += 1) pixels.push(...many(3, encodeNumber(0.2 + i), `part ${String(i).padStart(2, '0')}`));
    const got = readTexels({ ...made(pixels), parts: pixels.map((p) => p[1]), bar });
    expect(got.parts.length).toBe(14);
    expect(got.lowest.map((row) => row.part)).toEqual(Array.from({ length: 10 }, (_, i) => `part ${String(i).padStart(2, '0')}`));
  });

  it('gives three things for a part (TX-2, point 4): the middle, the value under which 1 in 100 of its pixels lie, and apart from both the count at the code\'s least, which still counts under the bar', () => {
    // 400 pixels of one part: 3 at the least the code carries, 4 at 0.5, 196 at 2 and 197 at 8.
    const got = readTexels({ ...made([...many(3, encodeNumber(0), 'hide'), ...many(4, encodeNumber(0.5), 'hide'), ...many(196, encodeNumber(2), 'hide'), ...many(197, encodeNumber(8), 'hide'), ...many(40, encodeNumber(3), 'post')]), parts: ['hide', 'post'], bar });
    const hide = got.parts.find((row) => row.part === 'hide');
    expect(hide.pixels).toBe(400);
    expect(hide.atLeast).toBe(3);
    // Of the 397 that carry a number: the 4th lowest (3 of the others, a hundredth rounded down, lie under it) is 0.5; the middle one is 2.
    expect(hide.low).toBeLessThanOrEqual(0.5);
    expect(hide.low).toBeGreaterThan(0.5 * 0.99);
    expect(hide.middle).toBeLessThanOrEqual(2);
    expect(hide.middle).toBeGreaterThan(2 * 0.99);
    // The pixels at the code's least count under the bar with the 4 at 0.5.
    expect(hide.under).toBe(7);
    expect(got.underBar).toBe(7);
    expect(got.atLeast).toBe(3);
    // The least number that is one is the 0.5; the code's least is counted apart from it.
    expect(got.least.number).toBeLessThanOrEqual(0.5);
    expect(got.least.number).toBeGreaterThan(0.5 * 0.99);
    // A part of 100 pixels or fewer: the value is its lowest pixel's.
    const post = got.parts.find((row) => row.part === 'post');
    expect(post.low).toBe(post.middle);
    expect(post.atLeast).toBe(0);
    // A part with no pixel that carries a number has neither value, stands first, and fails the bar by its count.
    const none = readTexels({ ...made([...many(5, encodeNumber(0), 'hide'), ...many(5, encodeNumber(3), 'post')]), parts: ['hide', 'post'], bar });
    expect(none.parts[0]).toMatchObject({ part: 'hide', middle: null, low: null, pixels: 5, under: 5, atLeast: 5 });
    expect(none.pass).toBe(false);
    const all = readTexels({ ...made(many(5, encodeNumber(0), 'hide')), parts: ['hide'], bar });
    expect(all.least).toBeNull();
    expect(all.atLeast).toBe(5);
    expect(linesOf(all, { view: 'v', tier: 'film', format: { name: 'f', width: 5, height: 1, fovWidthDegrees: 70, focalPx: 3.6 }, drawn: { width: 5, height: 1, fovWidthDegrees: 70 } }).find((line) => line.startsWith('texels: the least number'))).toBe(`texels: the least number: none above the least the code carries; apart from it 5 measured pixels are at the least the code carries (${TEXEL_LEAST} or less: ${AT_LEAST_WORDS}), and count under the bar.`);
    expect(AT_LEAST_WORDS).toBe('a mapping that gives a texture point no area');
  });

  it('gives a held thing at arm\'s length as well as where the view has it, from the same pixels of the still drawn at the set distance (TX-2, point 7)', () => {
    expect(HELD_PARTS).toEqual(['hands.main', 'hands.other', 'hands.machete', 'hands.lantern', 'hands.disc', 'hands.idol']);
    const parts = JSON.parse(readFileSync(rootPath('src/hands/parts.json'), 'utf8')).parts.map((row) => row.id);
    for (const part of HELD_PARTS) expect(parts).toContain(part);
    const pixels = [...many(6, encodeNumber(0.4), 'hands.lantern'), ...many(4, encodeNumber(3), 'wall'), ...many(2, bytesOf(TEXEL_NO_SURFACE, 0), null)];
    const picture = made(pixels);
    // The same still at the set distance: the lantern's pixels read 0.25 there, the wall's 0.3 (which is not asked).
    const held = made([...many(6, encodeNumber(0.25), 'hands.lantern'), ...many(4, encodeNumber(0.3), 'wall'), ...many(2, bytesOf(TEXEL_NO_SURFACE, 0), null)]).texels;
    const got = readTexels({ ...picture, parts: ['hands.lantern', 'wall'], bar, held });
    expect(got.held.map((row) => row.part)).toEqual(['hands.lantern']);
    const lantern = got.held[0];
    expect(lantern.middle).toBeLessThanOrEqual(0.4);
    expect(lantern.middle).toBeGreaterThan(0.4 * 0.99);
    expect(lantern.held.middle).toBeLessThanOrEqual(0.25);
    expect(lantern.held.middle).toBeGreaterThan(0.25 * 0.99);
    expect(lantern.held).toMatchObject({ pixels: 6, under: 6, atLeast: 0 });
    expect(got.parts.find((row) => row.part === 'wall').held).toBeUndefined();
    // The pass line is of where the view has it: the numbers at arm's length are beside it, not in it.
    expect(got.underBar).toBe(6);
    const far = readTexels({ ...made([...many(6, encodeNumber(2), 'hands.lantern')]), parts: ['hands.lantern'], bar, held: made(many(6, encodeNumber(0.25), 'hands.lantern')).texels });
    expect(far.pass).toBe(true);
    expect(far.held[0].held.under).toBe(6);
    // With no draw at the set distance the held part is named and carries no second row.
    const plain = readTexels({ ...picture, parts: ['hands.lantern', 'wall'], bar });
    expect(plain.held.map((row) => row.part)).toEqual(['hands.lantern']);
    expect(plain.held[0].held).toBeUndefined();
    // A picture at the set distance that is not of the still is refused.
    expect(() => readTexels({ ...picture, parts: ['hands.lantern', 'wall'], bar, held: Buffer.alloc(3) })).toThrow(/not one still/);
    expect(() => readTexels({ ...picture, parts: ['hands.lantern', 'wall'], bar, held: made(many(12, bytesOf(TEXEL_NO_SURFACE, 0), null)).texels })).toThrow(/not one still/);
    const format = { name: 'formats.sceneStill', width: 2720, height: 1530, fovWidthDegrees: 70, focalPx: focalPx(2720, 70) };
    const lines = linesOf(got, { view: 'hands.test', tier: 'film', format, drawn: { width: 2720, height: 1530, fovWidthDegrees: 70 }, heldAtM: 0.6 });
    const at = lines.findIndex((line) => line.startsWith('texels: the held things seen'));
    expect(lines[at]).toContain('quality.measures.texelsHeldAtM: 0.6 m from the eye, straight on; one pixel of the format is then 0.308 mm wide on it');
    expect(lines[at + 1]).toMatch(/^texels: {3}hands\.lantern, where the view has it: 0\.39\d; 0\.39\d; 6; 6; 0$/);
    expect(lines[at + 2]).toMatch(/^texels: {3}hands\.lantern, at arm's length: 0\.24\d; 0\.24\d; 6; 6; 0$/);
    const noneSeen = linesOf(readTexels({ ...made(many(4, encodeNumber(3), 'wall')), parts: ['wall'], bar }), { view: 'v', tier: 'film', format, drawn: { width: 2720, height: 1530, fovWidthDegrees: 70 }, heldAtM: 0.6 });
    expect(noneSeen).toContain('texels: held things (hands.main, hands.other, hands.machete, hands.lantern, hands.disc, hands.idol): none is seen measured in this view.');
  });

  it('brings a number of the picture as drawn to the format by the one factor: a picture of half the size reads half', () => {
    const picture = made(many(4, encodeNumber(1.6), 'wall'));
    expect(readTexels({ ...picture, parts: ['wall'], bar, times: 1 }).underBar).toBe(0);
    const half = readTexels({ ...picture, parts: ['wall'], bar, times: 0.5 });
    expect(half.underBar).toBe(4);
    expect(half.least.number).toBeLessThanOrEqual(0.8);
    expect(half.least.number).toBeGreaterThan(0.8 * 0.99);
    // The count under the bar as drawn, with no factor, stands beside it (TX-2, point 3).
    expect(half.underBarDrawn).toBe(0);
  });

  it('passes only where every measured pixel meets the bar and no pixel is a stand-in or of a surface with no pattern that no ruling names', () => {
    const sky = many(3, bytesOf(TEXEL_NO_SURFACE, 0), null);
    const good = many(5, encodeNumber(1), 'wall');
    const pass = (pixels, more = {}) => readTexels({ ...made(pixels), parts: ['wall', 'crate', 'spray'], bar, ...more }).pass;
    // A number of exactly the bar meets it; sky and air fail nothing; an edge pixel is read as no number.
    expect(pass([...good, ...sky])).toBe(true);
    expect(pass([...good, ...sky, [[1, 2, 3], 'wall']])).toBe(true);
    expect(pass([...good, ...many(1, encodeNumber(0.99), 'wall')])).toBe(false);
    expect(pass([...good, ...many(1, bytesOf(TEXEL_STAND_IN, 0), 'crate')])).toBe(false);
    // The lead's ruling TX-3, point 1: water that flies (row 1) is named: let through and counted. A material the
    // view has no row for (row 0) is never named and fails; the plain tone of a sheet of water (row 2) fails.
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 1), 'spray')])).toBe(true);
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 0), 'spray')])).toBe(false);
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 2), 'spray')])).toBe(false);
    // The lead's ruling TX-7, point 3: the words shown to the walker (row 3) are no stand-in: named, let through and
    // counted, and never under the count of stand-ins. A row the list does not hold fails.
    expect(pass([...good, ...many(2, bytesOf(TEXEL_NO_PATTERN, 3), 'spray')])).toBe(true);
    const worded = readTexels({ ...made([...good, ...many(2, bytesOf(TEXEL_NO_PATTERN, 3), 'spray')]), parts: ['wall', 'crate', 'spray'], bar });
    expect(worded.counts.standIn).toBe(0);
    expect(worded.noPattern).toEqual([{ row: 3, name: NO_PATTERN[3], pixels: 2, ruled: true }]);
    expect(worded.named).toBe(2);
    expect(worded.unruled).toBe(0);
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 4), 'spray')])).toBe(false);
    // With no row named, water that flies fails as the others do.
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 1), 'spray')], { ruled: [] })).toBe(false);
    // A view of water that flies alone holds nothing measured, and does not pass.
    expect(pass(many(6, bytesOf(TEXEL_NO_PATTERN, 1), 'spray'))).toBe(false);
    // A picture with nothing measured in it holds nothing to pass.
    expect(pass(sky)).toBe(false);
    // A number at the least the code carries is under any bar.
    expect(pass([...good, ...many(1, encodeNumber(0), 'wall')])).toBe(false);
  });

  it('refuses pictures that are not one still, and a bar that is none', () => {
    const picture = made(many(4, encodeNumber(2), 'wall'));
    expect(() => readTexels({ ...picture, width: 5, bar })).toThrow(/bytes/);
    expect(() => readTexels({ ...picture, ids: Buffer.alloc(3), bar })).toThrow(/not one still/);
    expect(() => readTexels({ ...picture, bar: undefined })).toThrow(/bar/);
  });
});

describe('the reader of the kinds of the marks (TX-7, point 5, way 1)', () => {
  const bar = config.quality.measures.texelsPerPixelMin;
  const kindOf = (kind) => bytesOf(TEXEL_MEASURED, kind);
  /** Pixels given one by one: each `[code of the numbers draw, code of the kinds draw, part or null]`. */
  const three = (pixels) => {
    const of = made(pixels.map(([code, , part]) => [code, part]));
    const kinds = Buffer.alloc(pixels.length * 3);
    pixels.forEach(([, kind], i) => kinds.set(kind, i * 3));
    return { ...of, kinds };
  };

  it('counts for each part its measured pixels and those under the bar by the kind of their mark, the kind with the most pixels first', () => {
    const got = readKinds({ ...three([
      [encodeNumber(0.5), kindOf(1), 'wall'], [encodeNumber(0.5), kindOf(1), 'wall'], [encodeNumber(3), kindOf(1), 'wall'],
      [encodeNumber(0.25), kindOf(3), 'wall'], [encodeNumber(4), kindOf(3), 'wall'],
      [encodeNumber(2), kindOf(5), 'water'], [encodeNumber(0.1), kindOf(4), null],
      // What is not measured is in no row, where the two draws agree.
      [bytesOf(TEXEL_STAND_IN, 0), bytesOf(TEXEL_STAND_IN, 0), 'wall'], [bytesOf(TEXEL_NO_SURFACE, 0), bytesOf(TEXEL_NO_SURFACE, 0), null], [bytesOf(TEXEL_NO_PATTERN, 1), bytesOf(TEXEL_NO_PATTERN, 1), 'wall'],
    ]), parts: ['wall', 'water'], bar });
    expect(got).toMatchObject({ pixels: 10, measured: 7, differ: 0 });
    expect(got.parts).toEqual([
      { part: NO_PART, pixels: 1, under: 1, kinds: [{ kind: 4, name: TEXEL_KINDS[4], pixels: 1, under: 1 }] },
      { part: 'wall', pixels: 5, under: 3, kinds: [{ kind: 1, name: TEXEL_KINDS[1], pixels: 3, under: 2 }, { kind: 3, name: TEXEL_KINDS[3], pixels: 2, under: 1 }] },
      { part: 'water', pixels: 1, under: 0, kinds: [{ kind: 5, name: TEXEL_KINDS[5], pixels: 1, under: 0 }] },
    ]);
    // Under the bar is of the number brought to the format, as the reader of the view has it.
    const half = readKinds({ ...three([[encodeNumber(1.5), kindOf(2), 'wall']]), parts: ['wall'], bar, times: 0.5 });
    expect(half.parts[0]).toMatchObject({ pixels: 1, under: 1 });
    const same = readTexels({ ...made([[encodeNumber(1.5), 'wall']]), parts: ['wall'], bar, times: 0.5 });
    expect(same.parts[0]).toMatchObject({ pixels: 1, under: 1 });
  });

  it('counts apart the pixels where the two draws are not of one class or of one row, and gives them to no part; names a kind the list does not hold', () => {
    const got = readKinds({ ...three([
      [encodeNumber(0.5), bytesOf(TEXEL_STAND_IN, 0), 'wall'],
      [bytesOf(TEXEL_NO_PATTERN, 1), bytesOf(TEXEL_NO_PATTERN, 3), 'wall'],
      [encodeNumber(0.5), [1, 2, 3], 'wall'],
      [[1, 2, 3], [1, 2, 3], 'wall'],
      [encodeNumber(0.5), kindOf(9), 'wall'],
    ]), parts: ['wall'], bar });
    expect(got).toMatchObject({ measured: 1, differ: 3 });
    expect(got.parts).toEqual([{ part: 'wall', pixels: 1, under: 1, kinds: [{ kind: 9, name: 'kind 9, which the list does not hold', pixels: 1, under: 1 }] }]);
    expect(kindName(1)).toBe(TEXEL_KINDS[1]);
  });

  it('refuses pictures that are not one still, and a bar that is none', () => {
    const of = three([[encodeNumber(0.5), kindOf(1), 'wall']]);
    expect(() => readKinds({ ...of, kinds: Buffer.alloc(6), parts: ['wall'], bar })).toThrow(/picture of the kinds holds 6 bytes/);
    expect(() => readKinds({ ...of, kinds: null, parts: ['wall'], bar })).toThrow(/picture of the kinds holds no bytes/);
    expect(() => readKinds({ ...of, ids: null, parts: ['wall'], bar })).toThrow(/ids picture holds no bytes/);
    expect(() => readKinds({ ...of, width: 2, parts: ['wall'], bar })).toThrow(/texels picture holds 3 bytes/);
    expect(() => readKinds({ ...of, parts: ['wall'], bar: 0 })).toThrow(/bar .* is no number above 0/);
    expect(() => readKinds({ ...of, parts: ['wall'], bar, times: 0 })).toThrow(/factor to the format/);
  });
});

describe('the reader\'s text', () => {
  const format = { name: 'formats.sceneStill', width: 2720, height: 1530, fovWidthDegrees: 70, focalPx: focalPx(2720, 70) };
  const drawn = { width: 2720, height: 1530, fovWidthDegrees: 70 };
  const bar = config.quality.measures.texelsPerPixelMin;

  it('says the format, the counts, the least, the share under the bar, the parts and one pass line in the kit\'s words', () => {
    const got = readTexels({ ...made([...many(6, encodeNumber(4), 'far wall'), ...many(2, encodeNumber(0.25), 'near post'), ...many(2, bytesOf(TEXEL_STAND_IN, 0), 'crate'), ...many(1, bytesOf(TEXEL_NO_PATTERN, 2), 'pool')]), parts: ['far wall', 'near post', 'crate', 'pool'], bar });
    const lines = linesOf(got, { view: 'boardwalk.look', tier: 'film', format, drawn });
    expect(lines.every((line) => line.startsWith('texels: '))).toBe(true);
    expect(lines[0]).toContain('boardwalk.look at the film tier, read for the format formats.sceneStill: 2720x1530, 70 degrees wide');
    expect(lines[0]).toContain('1 part in 1942.3');
    expect(lines[1]).toBe('texels: 11 pixels: measured 8, no surface 0, stand-in 2, no pattern 1; edge 0 (blended, read as no number). Of the pixels of no pattern, 0 are of a surface the lead has named (water that flies; the words shown to the walker in the world), let through and counted: 0.00 in 100 of the view.');
    expect(lines[2]).toMatch(/^texels: the least number: 0\.24\d texture points per pixel\.$/);
    expect(lines[3]).toBe('texels: under the bar of 1: 2 of 8 measured pixels (25.00 in 100).');
    expect(lines[4]).toBe(`texels: the 2 parts with the lowest middle value of 2 seen (the part named by the ids view; middle; the value under which 1 in 100 of its pixels lie; pixels; of them under the bar; of them at the least the code carries, ${AT_LEAST_WORDS}. The two values are reckoned over the part's pixels that carry a number; those at the least are in neither value, are counted apart, and still count under the bar):`);
    expect(lines[5]).toMatch(/^texels: {3}1\. near post: 0\.24\d; 0\.24\d; 2; 2; 0$/);
    expect(lines[6]).toMatch(/^texels: {3}2\. far wall: 3\.9\d; 3\.9\d; 6; 0; 0$/);
    // The two numbers of the match stand in the tool's own file, and the output names them (TX-2, point 6 d).
    expect([ID_SLACK, ID_LEAST_SHARE]).toEqual([0.6, 0.05]);
    expect(lines[7]).toBe('texels: a pixel is given to a part where one share of the part\'s colour in the ids view gives the pixel\'s three bytes, each within 0.6 of a count (ID_SLACK), at a share of 0.05 or more (ID_LEAST_SHARE): tools/lib/texels-core.mjs.');
    expect(lines[8]).toBe(`texels: no pattern, which no ruling names: it fails: ${NO_PATTERN[2]}: 1 pixels (9.09 in 100 of the view).`);
    const last = lines.filter((line) => /^texels: (PASS|FAIL)/.test(line));
    expect(last.length).toBe(1);
    // What the pass line does today (TX-2, point 6 a): a stand-in pixel fails it, a pixel of a surface with no pattern fails it, each with its count.
    expect(lines.at(-1)).toBe('texels: FAIL: not 1 texture points per pixel, or more, on everything in a judged view (quality.measures.texelsPerPixelMin): 2 measured pixels are under it; 2 pixels are of a stand-in; 1 pixels are of a surface with no pattern that no ruling names.');
    // The picture was drawn as the format is: no line of a factor.
    expect(lines.some((line) => line.includes('as drawn, with no factor'))).toBe(false);
    // The pass line's words are the kit's own, of its table of measures.
    const kit = readFileSync(rootPath('kit/07-QUALITY-BAR.md'), 'utf8').split('\n').find((row) => row.startsWith('| Texture detail'));
    expect(kit).toContain('`quality.measures.texelsPerPixelMin` texture points per pixel, or more, on everything in a judged view');
  });

  it('says PASS in one line where the measure holds', () => {
    const got = readTexels({ ...made(many(6, encodeNumber(4), 'far wall')), parts: ['far wall'], bar });
    const lines = linesOf(got, { view: 'boardwalk.look', tier: 'film', format, drawn });
    expect(lines.at(-1)).toBe('texels: PASS: 1 texture points per pixel, or more, on everything in a judged view (quality.measures.texelsPerPixelMin).');
    expect(lines.filter((line) => /PASS|FAIL/.test(line)).length).toBe(1);
  });

  it('says the factor and the count under the bar as drawn where the picture is not the format\'s, and keeps one pass line (TX-2, point 3)', () => {
    // Twelve pixels at 1.2 drawn with a factor of 0.7 to the format: 0.84 for the format, under the bar; as drawn none is.
    const got = readTexels({ ...made(many(12, encodeNumber(1.2), 'wall')), parts: ['wall'], bar, times: 0.7 });
    const lines = linesOf(got, { view: 'boardwalk.look', tier: 'film', format, drawn: { width: 2720, height: 1530, fovWidthDegrees: 52.596 } });
    expect(lines[1]).toBe('texels: the picture as drawn is not the format\'s (its size or its camera\'s width of view): the factor to the format is 0.7; as drawn, with no factor, 0 of 12 measured pixels are under the bar (0.00 in 100). The pass line is reckoned for the format alone.');
    expect(lines.filter((line) => /^texels: (PASS|FAIL)/.test(line))).toEqual(['texels: FAIL: not 1 texture points per pixel, or more, on everything in a judged view (quality.measures.texelsPerPixelMin): 12 measured pixels are under it.']);
  });

  it('says in a line where edge pixels pass 1 in 1000 of the picture, and fails nothing by them (TX-2, point 6 b)', () => {
    expect(EDGE_SAID_SHARE).toBe(0.001);
    const good = many(1996, encodeNumber(2), 'wall');
    const edge = [[1, 2, 3], 'wall'];
    const few = readTexels({ ...made([...good, edge, edge, ...many(2, encodeNumber(2), 'wall')]), parts: ['wall'], bar });
    expect(few.counts.edge).toBe(2);
    expect(linesOf(few, { view: 'v', tier: 'film', format, drawn }).some((line) => line.startsWith('texels: edge pixels are more'))).toBe(false);
    const more = readTexels({ ...made([...good, edge, edge, edge, ...many(1, encodeNumber(2), 'wall')]), parts: ['wall'], bar });
    const lines = linesOf(more, { view: 'v', tier: 'film', format, drawn });
    expect(lines[2]).toBe('texels: edge pixels are more than 1 in 1000 of the picture: 3 of 2000 (1.50 in 1000). They fail nothing; no number is read from them.');
    expect(more.pass).toBe(true);
    expect(lines.at(-1)).toMatch(/^texels: PASS/);
  });

  it('says of a water that its number is of its ripple pattern alone and that what it mirrors is not counted (TX-2, point 6 e)', () => {
    const got = readTexels({ ...made([...many(6, encodeNumber(4), 'far wall'), ...many(3, encodeNumber(0.2), 'swamp water')]), parts: ['far wall', 'swamp water', 'pool'], bar, waters: ['swamp water', 'pool'] });
    // Only a water that is seen is named.
    expect(got.waters).toEqual(['swamp water']);
    const line = linesOf(got, { view: 'v', tier: 'film', format, drawn }).find((l) => l.startsWith('texels: water'));
    expect(line).toBe(`texels: water (swamp water): the number of a water is of its ripple pattern alone: one texture point of it is the finest length its recipe draws over the whole sheet at ${TEXEL_WATER_SHARE} of its strongest or more (TEXEL_WATER_SHARE of src/world/texel-code.mjs). What a water mirrors is not counted. The mark takes no account of water.rippleFade (config/look.json), by which a recipe lets a ripple go out where the picture cannot hold it.`);
    expect(linesOf(readTexels({ ...made(many(6, encodeNumber(4), 'far wall')), parts: ['far wall'], bar }), { view: 'v', tier: 'film', format, drawn }).some((l) => l.startsWith('texels: water'))).toBe(false);
  });

  it('prints a number in three figures that count, cut off and never rounded up', () => {
    expect([shown(1), shown(0.123456), shown(123.456), shown(0.00098765), shown(0.9996), shown(2), shown(null)]).toEqual(['1', '0.123', '123', '0.000987', '0.999', '2', 'none']);
  });
});

describe('the command of the measure', () => {
  it('stands in the table of tools/measure.mjs for the kit\'s measure whose title begins "Texture detail"', () => {
    const rows = measuresTable(readFileSync(rootPath('kit/07-QUALITY-BAR.md'), 'utf8'));
    const row = rows.find((r) => /^Texture detail/.test(r.measure));
    expect(row.takenBy).toBe('npm run measure -- --texels --view <view>');
    expect(row.waitsFor).toBeNull();
  });

  /** A stand-in of the page: it draws nothing; `pixels()` hands on what this file made for the view asked last. */
  function pageOf({ texels, ids, width, height, built = ['ids', 'texels'], commit = 'a'.repeat(40), fovHeight = null, state = { preset: 'p', tick: 3 }, held = null, list = null, wordTaken = (word) => word }) {
    const asked = [];
    const heightDegrees = fovHeight ?? (2 * Math.atan((Math.tan((config.formats.captureFovDegrees * Math.PI) / 360) * height) / width) * 180) / Math.PI;
    const record = { view: 'boardwalk.look', state, tick: state?.tick, listOf: 'draw', standIns: [], partsOfList: list ?? [{ part: 'wall', unit: 'boardwalk', pieces: 1 }, { part: 'post', unit: 'boardwalk', pieces: 1 }], drawnFrom: { p: [0, 0, 0], q: [0, 0, 0, 1], viewHeightDegrees: heightDegrees } };
    let closed = 0;
    const session = {
      info: { hashes: { commit }, world: { drawn: true }, diagnostics: { built } },
      page: { evaluate: async (_fn, arg) => { asked.push(arg); return { base64: (arg.diagnostic === 'texels' ? (arg.word ? held : texels) : ids).toString('base64'), width, height, record, word: wordTaken(arg.word ?? null) }; } },
      close: async () => { closed += 1; },
    };
    return { capture: { openShowcase: async (options) => { session.options = options; return session; } }, asked, session, closed: () => closed };
  }

  it('draws the view twice at the film tier in the format of the scene stills, reads both, and writes no file', async () => {
    const picture = made([...many(8, encodeNumber(2), 'wall'), ...many(4, encodeNumber(0.5), 'post')], 4, 3);
    const page = pageOf(picture);
    const { lines, got } = await runTexels({ flags: { texels: true, view: 'boardwalk.look' }, config, capture: page.capture, readHead: () => 'a'.repeat(40) });
    expect(page.session.options).toMatchObject({ mode: 'capture', tier: 'film', width: config.formats.sceneStill.width, height: config.formats.sceneStill.height, query: { scene: 'world' } });
    expect(page.asked.map((a) => [a.view, a.tier, a.diagnostic])).toEqual([['boardwalk.look', 'film', 'texels'], ['boardwalk.look', 'film', 'ids']]);
    expect(page.closed()).toBe(1);
    expect(got.counts.measured).toBe(12);
    // The stand-in's picture is 4 pixels wide, not the format's 2720: each of its pixels takes 680 times the angle,
    // and a number written for it is 680 times the format's. The reader brings it to the format.
    expect(got.times).toBeCloseTo(4 / 2720, 9);
    expect(got.underBar).toBe(12);
    expect(lines.at(-1)).toMatch(/^texels: FAIL/);
    expect(lines[0]).toContain('Drawn at 4x3');
    // No held thing is seen: the still is not drawn a third time, and the text says that none is seen.
    expect(lines.some((line) => line.startsWith('texels: held things (') && line.endsWith('none is seen measured in this view.'))).toBe(true);
    expect(lines[1]).toContain('as drawn, with no factor, 4 of 12 measured pixels are under the bar');
  });

  it('draws the view a third time at arm\'s length where a held thing is seen, with the word the look reads and the config\'s distance (TX-2, point 7)', async () => {
    const heldAtM = config.quality.measures.texelsHeldAtM;
    expect(heldAtM).toBe(0.6);
    expect(config.quality.measures.texelsHeldAtMNote).toMatch(/^A starting number of the lead's ruling TX-2 of Dec 14, 2026/);
    expect(config.quality.measures.texelsHeldAtMNote).toContain('kit/04-LOOK.md row 101 names no length');
    expect(config.quality.measures.texelsHeldAtMNote).toContain('performer.build.armReachM');
    // The tool's word is the one the look reads.
    expect(heldWordOf(heldAtM)).toBe(heldWord(heldAtM));
    expect(heldAtOf(heldWordOf(heldAtM))).toBe(heldAtM);
    const list = [{ part: 'wall', unit: 'boardwalk', pieces: 1, sheets: 0 }, { part: 'hands.lantern', unit: 'hands', pieces: 0, models: 1, sheets: 0 }, { part: 'pool', unit: 'boardwalk', pieces: 0, sheets: 1 }];
    const picture = made([...many(6, encodeNumber(2000), 'wall'), ...many(4, encodeNumber(700), 'hands.lantern'), ...many(2, encodeNumber(900), 'pool')], 4, 3);
    const held = made([...many(6, encodeNumber(300), 'wall'), ...many(4, encodeNumber(340), 'hands.lantern'), ...many(2, encodeNumber(100), 'pool')], 4, 3).texels;
    const page = pageOf({ ...picture, held, list });
    const { lines, got } = await runTexels({ flags: { texels: true, view: 'boardwalk.look' }, config, capture: page.capture, readHead: () => 'a'.repeat(40) });
    expect(page.asked.map((a) => [a.diagnostic, a.word])).toEqual([['texels', null], ['ids', null], ['texels', `held:${heldAtM}`]]);
    expect(got.heldRead).toBe(true);
    // 700 and 340 for a picture 4 wide are 1.03 and 0.5 for the format.
    expect(got.held[0].middle).toBeGreaterThan(1);
    expect(got.held[0].held.middle).toBeLessThan(0.5);
    expect(got.held[0].held.middle).toBeGreaterThan(0.49);
    expect(got.waters).toEqual(['pool']);
    expect(lines.some((line) => /^texels: {3}hands\.lantern, at arm's length: 0\.49\d; 0\.49\d; 4; 4; 0$/.test(line))).toBe(true);
    expect(lines.some((line) => line.startsWith('texels: water (pool)'))).toBe(true);
    // The pass line is of where the view has the held thing.
    expect(got.pass).toBe(true);
    // A page that does not hand the word on is not read.
    await expect(runTexels({ flags: { texels: true, view: 'boardwalk.look' }, config, capture: pageOf({ ...picture, held, list, wordTaken: () => null }).capture, readHead: () => 'a'.repeat(40) })).rejects.toThrow(/was asked for the `texels` view with the word "held:0\.6" and took none/);
    // A config with no such key draws nothing.
    await expect(runTexels({ flags: { texels: true, view: 'boardwalk.look' }, config: { ...config, quality: { ...config.quality, measures: { texelsPerPixelMin: 1 } } }, capture: page.capture, readHead: () => 'a'.repeat(40) })).rejects.toThrow(/quality\.measures\.texelsHeldAtM/);
  });

  it('refuses a site that was not built from the tree\'s head, a page with no texels view, a view that is none, and a flag it does not know', async () => {
    const picture = made(many(12, encodeNumber(2), 'wall'), 4, 3);
    await expect(runTexels({ flags: { texels: true, view: 'boardwalk.look' }, config, capture: pageOf({ ...picture, commit: 'b'.repeat(40) }).capture, readHead: () => 'a'.repeat(40) })).rejects.toThrow(/nothing was drawn: dist\/ was built from the commit b{40}/);
    await expect(runTexels({ flags: { texels: true, view: 'boardwalk.look' }, config, capture: pageOf({ ...picture, built: ['ids'] }).capture, readHead: () => 'a'.repeat(40) })).rejects.toThrow(/draws no `texels` view/);
    await expect(runTexels({ flags: { texels: true, view: 'no.such' }, config, capture: pageOf(picture).capture, readHead: () => 'a'.repeat(40) })).rejects.toThrow(/Give --texels --view/);
    await expect(runTexels({ flags: { texels: true, view: 'boardwalk.look', still: 'x.png' }, config, capture: pageOf(picture).capture, readHead: () => 'a'.repeat(40) })).rejects.toThrow(/does not know --still/);
    await expect(runTexels({ flags: { texels: true, view: 'boardwalk.look' }, config, capture: pageOf({ ...picture, state: null }).capture, readHead: () => 'a'.repeat(40) })).rejects.toThrow(/names no state/);
    expect(TEXELS_FLAGS).toEqual(['texels', 'view', 'tier', 'width', 'height']);
  });
});

describe('the rulings TX-3 of Dec 14, 2026, in the reader', () => {
  const format = { name: 'formats.sceneStill', width: 2720, height: 1530, fovWidthDegrees: 70, focalPx: focalPx(2720, 70) };
  const drawn = { width: 2720, height: 1530, fovWidthDegrees: 70 };
  const bar = config.quality.measures.texelsPerPixelMin;

  it('says beside the share of the words shown to the walker that what stands behind a sheet of words is not measured, and says it of no other row (TX-10, point 1)', () => {
    const got = readTexels({ ...made([...many(2, encodeNumber(4), 'far wall'), ...many(3, bytesOf(TEXEL_NO_PATTERN, WORDS_ROW), 'sign'), ...many(3, bytesOf(TEXEL_NO_PATTERN, 1), 'spray')]), parts: ['far wall', 'sign', 'spray'], bar });
    const lines = linesOf(got, { view: 'gate.walker', tier: 'film', format, drawn });
    expect(WORDS_ROW).toBe(3);
    expect(NO_PATTERN[WORDS_ROW].startsWith('the words shown to the walker')).toBe(true);
    expect(WORDS_LIMIT).toBe('The whole sheet of a line of words is counted, its clear parts with its letters: what stands behind a sheet is not measured in those pixels.');
    // The row of the words: its name, its pixels, its share, and the limit as the last sentence.
    expect(lines).toContain(`texels: no pattern, named by the lead's ruling and let through: ${NO_PATTERN[WORDS_ROW]}: 3 pixels (37.50 in 100 of the view). ${WORDS_LIMIT}`);
    // The row of water that flies stands as it stood, and the limit is said once in the print.
    expect(lines).toContain(`texels: no pattern, named by the lead's ruling and let through: ${NO_PATTERN[1]}: 3 pixels (37.50 in 100 of the view).`);
    expect(lines.filter((line) => line.includes(WORDS_LIMIT))).toHaveLength(1);
    // A view of words alone still fails: it holds no measured pixel.
    expect(readTexels({ ...made(many(6, bytesOf(TEXEL_NO_PATTERN, WORDS_ROW), 'sign')), parts: ['sign'], bar }).pass).toBe(false);
  });

  it('lets water that flies through and prints its count and its share of the view, so that a view made mostly of it shows it', () => {
    const got = readTexels({ ...made([...many(2, encodeNumber(4), 'far wall'), ...many(6, bytesOf(TEXEL_NO_PATTERN, 1), 'spray')]), parts: ['far wall', 'spray'], bar });
    expect(got.pass).toBe(true);
    const lines = linesOf(got, { view: 'escape.walker', tier: 'film', format, drawn });
    expect(lines[1]).toBe('texels: 8 pixels: measured 2, no surface 0, stand-in 0, no pattern 6; edge 0 (blended, read as no number). Of the pixels of no pattern, 6 are of a surface the lead has named (water that flies; the words shown to the walker in the world), let through and counted: 75.00 in 100 of the view.');
    expect(lines).toContain(`texels: no pattern, named by the lead's ruling and let through: ${NO_PATTERN[1]}: 6 pixels (75.00 in 100 of the view).`);
    expect(lines.at(-1)).toBe('texels: PASS: 1 texture points per pixel, or more, on everything in a judged view (quality.measures.texelsPerPixelMin); 6 pixels of a surface with no pattern that the lead has named are let through (75.00 in 100 of the view).');
  });

  it('says in the code\'s own file that a surface with no sheet reads far under 1 near to, and that this is meant', () => {
    const text = readFileSync(rootPath('src/world/texel-code.mjs'), 'utf8');
    expect(text).toContain('that\n// is meant (the lead\'s ruling TX-3 of Dec 14, 2026, point 2): the number then says what the eye says, a surface\n// smooth at arm\'s length.');
  });

  it('names the walker\'s still that is read in place of a test view, from the config, for the kit\'s three units and no other', () => {
    expect(walkerStillOf(config.views, 'roots.test')).toBe('roots.walker');
    expect(walkerStillOf(config.views, 'spider.test')).toBe('spider.walker');
    expect(walkerStillOf(config.views, 'escape.test')).toBe('escape.walker');
    const others = Object.keys(config.views).filter((view) => !['roots.test', 'spider.test', 'escape.test'].includes(view));
    expect(others.length).toBeGreaterThan(10);
    for (const view of others) expect(walkerStillOf(config.views, view)).toBeNull();
    // The kit's row names the three.
    const kit = readFileSync(rootPath('kit/07-QUALITY-BAR.md'), 'utf8').split('\n').find((row) => row.startsWith('| Texture detail'));
    expect(kit).toContain('For `roots`, `spider` and `escape` the walker\'s still, `<unit>.walker`, is read in place of the test view');
  });

  it('asked for such a test view, says so in its first words and prints no PASS, whatever the picture holds', () => {
    const got = readTexels({ ...made(many(6, encodeNumber(4), 'far wall')), parts: ['far wall'], bar });
    expect(got.pass).toBe(true);
    const lines = linesOf({ ...got, pass: false, readAt: 'roots.walker' }, { view: 'roots.test', tier: 'film', format, drawn, readAt: 'roots.walker' });
    expect(lines[0]).toMatch(/^texels: roots\.test is not the view this measure is read at: for its unit the walker's still, roots\.walker, is read in place of the test view \(kit\/07-QUALITY-BAR\.md, Measures, Texture detail\)/);
    expect(lines.some((line) => /PASS:/.test(line))).toBe(false);
    expect(lines.some((line) => /FAIL:/.test(line))).toBe(false);
    expect(lines.at(-1)).toBe('texels: NO PASS LINE: roots.test is not the view the measure is read at; it is read at roots.walker.');
  });
});
