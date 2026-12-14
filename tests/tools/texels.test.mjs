// The reader of the `texels` view (tools/lib/texels-core.mjs, tools/lib/texels-run.mjs; the lead's ruling TX-1 of
// Dec 14, 2026, rule 7), on pixels made here by the one code module: its counts, its least number, its share under
// the bar, its parts named through the ids view, and its one pass line. Nothing is drawn and no page is opened: the
// page is a stand-in of this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { measuresTable } from '../../tools/measure.mjs';
import { NO_PART, idBytesOf, idColourOf, linesOf, partsByColour, readTexels, shown } from '../../tools/lib/texels-core.mjs';
import { TEXELS_FLAGS, runTexels } from '../../tools/lib/texels-run.mjs';
import { colourOfName } from '../../src/core/standins.ts';
import { NO_PATTERN, TEXEL_NO_PATTERN, TEXEL_NO_SURFACE, TEXEL_STAND_IN, bytesOf, encodeNumber, focalPx } from '../../src/world/texel-code.mjs';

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
    expect(got.noPattern).toEqual([{ row: 1, name: NO_PATTERN[1], pixels: 4, ruled: false }]);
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

  it('brings a number of the picture as drawn to the format by the one factor: a picture of half the size reads half', () => {
    const picture = made(many(4, encodeNumber(1.6), 'wall'));
    expect(readTexels({ ...picture, parts: ['wall'], bar, times: 1 }).underBar).toBe(0);
    const half = readTexels({ ...picture, parts: ['wall'], bar, times: 0.5 });
    expect(half.underBar).toBe(4);
    expect(half.least.number).toBeLessThanOrEqual(0.8);
    expect(half.least.number).toBeGreaterThan(0.8 * 0.99);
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
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 1), 'spray')])).toBe(false);
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 0), 'spray')])).toBe(false);
    // A row that a ruling names does not fail it; the reader is handed no ruling today.
    expect(pass([...good, ...many(1, bytesOf(TEXEL_NO_PATTERN, 1), 'spray')], { ruled: [1] })).toBe(true);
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
    expect(lines[1]).toBe('texels: 11 pixels: measured 8, no surface 0, stand-in 2, no pattern 1; edge 0 (blended, read as no number).');
    expect(lines[2]).toMatch(/^texels: the least number: 0\.24\d texture points per pixel\.$/);
    expect(lines[3]).toBe('texels: under the bar of 1: 2 of 8 measured pixels (25.00 in 100).');
    expect(lines[4]).toContain('the 2 parts with the lowest middle value of 2 seen');
    expect(lines[5]).toMatch(/^texels: {3}1\. near post: 0\.24\d; 2; 2$/);
    expect(lines[6]).toMatch(/^texels: {3}2\. far wall: 3\.9\d; 6; 0$/);
    expect(lines[7]).toBe(`texels: no pattern, which no ruling names yet: ${NO_PATTERN[2]}: 1 pixels.`);
    const last = lines.filter((line) => /^texels: (PASS|FAIL)/.test(line));
    expect(last.length).toBe(1);
    expect(lines.at(-1)).toBe('texels: FAIL: not 1 texture points per pixel, or more, on everything in a judged view (quality.measures.texelsPerPixelMin): 2 measured pixels are under it; 2 pixels are of a stand-in; 1 pixels are of a surface with no pattern that no ruling names.');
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
  function pageOf({ texels, ids, width, height, built = ['ids', 'texels'], commit = 'a'.repeat(40), fovHeight = null, state = { preset: 'p', tick: 3 } }) {
    const asked = [];
    const heightDegrees = fovHeight ?? (2 * Math.atan((Math.tan((config.formats.captureFovDegrees * Math.PI) / 360) * height) / width) * 180) / Math.PI;
    const record = { view: 'boardwalk.look', state, tick: state?.tick, listOf: 'draw', standIns: [], partsOfList: [{ part: 'wall', unit: 'boardwalk', pieces: 1 }, { part: 'post', unit: 'boardwalk', pieces: 1 }], drawnFrom: { p: [0, 0, 0], q: [0, 0, 0, 1], viewHeightDegrees: heightDegrees } };
    let closed = 0;
    const session = {
      info: { hashes: { commit }, world: { drawn: true }, diagnostics: { built } },
      page: { evaluate: async (_fn, arg) => { asked.push(arg); return { base64: (arg.diagnostic === 'texels' ? texels : ids).toString('base64'), width, height, record }; } },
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
