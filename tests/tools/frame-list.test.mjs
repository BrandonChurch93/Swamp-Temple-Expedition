// A frame's record tells the stand-in parts of its own list (the lead's rulings of Dec 10, 2026, 12:17 AM MT, on the
// one page): what the tools read out of the object the page lays into the record of a frame, `standInsOfDraw`
// (src/capture/record-list.ts). Held here: the sum's text and two sums, equal to the page's own test as literals;
// listOfFrame, which gives the frame's rows only where they come out at the object's counts and its sum; a still of
// a frame; the frames of a take that seq keeps. The preset kind of the parts register is held in parts.test.mjs.
// No page is opened and nothing is drawn: the page of the still is a stand-in of this test's own, and the objects
// are made by the page's own function, in node.
//
// The tools' library is read as a whole (`lists`), so that on a tree from before this work every case is red by
// itself, and none by a name that cannot be loaded.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { openingListOf, sha256Hex, STAND_INS_OF_DRAW_CAP_BYTES, standInsOfDraw, sumTextOf } from '../../src/capture/record-list.ts';
import * as lists from '../../tools/lib/record-list.mjs';
import { runStill } from '../../tools/still.mjs';

// One fixed list with the text its sum is taken over and that sum, as literals: the same three as in the page's own
// test (tests/core/frame-list.test.ts), so that the two texts cannot drift apart unseen. The rows stand out of order.
const FIXED = [
  { part: 'fix.pool', unit: 'fix', pieces: 1 },
  { part: 'fix.arch', unit: 'fix', pieces: 3 },
  { part: 'fix.bank', unit: 'fix', pieces: 2 },
];
const FIXED_TEXT = '[{"part":"fix.arch","unit":"fix","pieces":3},{"part":"fix.bank","unit":"fix","pieces":2},{"part":"fix.pool","unit":"fix","pieces":1}]';
const FIXED_SHA256 = '90bca9b8ee7ec9a7bfa1f5bda83d23fa04859bd035fc16cfcc6c4292c49132a4';
// The same list with one more row, whose id holds a letter of more than one byte (e with an acute accent, two bytes
// in UTF-8, written by its number): the text is 177 letters and 178 bytes, and its sum is over the bytes. The page's
// own test holds the same two lines, letter for letter (the lead's ruling of Dec 10, 2026, 1:32 AM MT, point 4).
const ACCENT = [...FIXED, { part: 'fix.caf\u00e9', unit: 'fix', pieces: 1 }];
const ACCENT_TEXT = '[{"part":"fix.arch","unit":"fix","pieces":3},{"part":"fix.bank","unit":"fix","pieces":2},{"part":"fix.caf\u00e9","unit":"fix","pieces":1},{"part":"fix.pool","unit":"fix","pieces":1}]';
const ACCENT_SHA256 = 'f8020a87b6b1e4ebd8bc28a003ddf2033efd824d30ba2833271c8819d0ee635c';
// The same list after one part left (fix.bank) and one joined (fix.idol): its sum, a literal too.
const MOVED = [
  { part: 'fix.idol', unit: 'fix', pieces: 1 },
  { part: 'fix.arch', unit: 'fix', pieces: 3 },
  { part: 'fix.pool', unit: 'fix', pieces: 1 },
];
const MOVED_SHA256 = 'd0c3c62ccb4279cd75a1e3a196b696cb42bf2ba92bfa8726d86df0c87ec208c9';

const byPart = (rows) => [...rows].sort((a, b) => (a.part < b.part ? -1 : a.part > b.part ? 1 : 0));
/** The object as the page makes it: this draw's rows against the page's one copy of its opening list. */
const toldBy = async (opening, drawn, sum = sha256Hex) => standInsOfDraw(drawn, await openingListOf(opening, sum), sum);
const noSum = async () => null;

describe('the sum of a list of stand-in parts, the same in the page and in the tools', () => {
  it('is taken over the same text and comes to the same sums as the page\'s, held as the same literals in both tests', async () => {
    expect(lists.sumTextOf(FIXED)).toBe(FIXED_TEXT);
    expect(lists.sumOfRows(FIXED)).toBe(FIXED_SHA256);
    expect(lists.sumOfRows(MOVED)).toBe(MOVED_SHA256);
    // The page's own, in node: the same text and the same sum.
    expect(sumTextOf(FIXED)).toBe(FIXED_TEXT);
    expect(await sha256Hex(FIXED_TEXT)).toBe(FIXED_SHA256);
    // The order of the rows and any further key of a row change nothing.
    expect(lists.sumTextOf(byPart(FIXED).reverse().map((row) => ({ ball: null, pieces: row.pieces, unit: row.unit, part: row.part })))).toBe(FIXED_TEXT);
    // The cap, the same number on both sides.
    expect(lists.STAND_INS_OF_DRAW_CAP_BYTES).toBe(2000);
    expect(STAND_INS_OF_DRAW_CAP_BYTES).toBe(2000);
    // And the page's test holds these very literals: read as text.
    const pages = readFileSync(rootPath('tests', 'core', 'frame-list.test.ts'), 'utf8');
    for (const literal of [`const FIXED_TEXT = '${FIXED_TEXT}';`, `const FIXED_SHA256 = '${FIXED_SHA256}';`, `const MOVED_SHA256 = '${MOVED_SHA256}';`]) expect(pages, literal).toContain(literal);
  });

  it('is taken over the bytes of the text in UTF-8: an id with a letter of two bytes comes to the same text and the same sum as the page\'s, held as the same two lines in both tests', async () => {
    expect(ACCENT_TEXT).toHaveLength(177);
    expect(Buffer.byteLength(ACCENT_TEXT, 'utf8')).toBe(178);
    expect(lists.sumTextOf(ACCENT)).toBe(ACCENT_TEXT);
    expect(lists.sumOfRows(ACCENT)).toBe(ACCENT_SHA256);
    // The page's own, in node: the same text and the same sum.
    expect(sumTextOf(ACCENT)).toBe(ACCENT_TEXT);
    expect(await sha256Hex(ACCENT_TEXT)).toBe(ACCENT_SHA256);
    // The literal is the sum over the bytes: a sum that takes one byte for each letter comes to another.
    expect(createHash('sha256').update(ACCENT_TEXT, 'utf8').digest('hex')).toBe(ACCENT_SHA256);
    expect(createHash('sha256').update(ACCENT_TEXT, 'latin1').digest('hex')).not.toBe(ACCENT_SHA256);
    // Through the gate: the page's object for a frame whose own list holds that part is read, and its sum is the literal.
    const object = await toldBy(FIXED, ACCENT);
    expect(object).toMatchObject({ parts: 4, pieces: 7, sha256: ACCENT_SHA256, openingSha256: FIXED_SHA256, joined: [{ part: 'fix.caf\u00e9', unit: 'fix', pieces: 1 }], left: [] });
    expect(lists.frameListOf(FIXED, object)).toEqual({ there: true, rows: byPart(ACCENT), why: null });
    // The two lines stand in this file once each, the letter written by its number, and the page's test holds each
    // of them letter for letter: both read as text.
    const own = readFileSync(rootPath('tests', 'tools', 'frame-list.test.mjs'), 'utf8').split('\n');
    const pages = readFileSync(rootPath('tests', 'core', 'frame-list.test.ts'), 'utf8').split('\n');
    const lines = { ACCENT_TEXT: `const ACCENT_TEXT = '${ACCENT_TEXT.replace('\u00e9', '\\u00e9')}';`, ACCENT_SHA256: `const ACCENT_SHA256 = '${ACCENT_SHA256}';` };
    for (const [name, line] of Object.entries(lines)) {
      expect(own.filter((text) => text.startsWith(`const ${name} = `)), name).toEqual([line]);
      expect(pages.filter((text) => text.startsWith(`const ${name} = `)), name).toEqual([line]);
    }
  });
});

describe('listOfFrame: the frame\'s own rows from the list beside the record and the object the page laid into it', () => {
  it('gives the rows where they come out at the object\'s count of parts, its count of pieces and its sum', async () => {
    const object = await toldBy(FIXED, MOVED);
    expect(object).toMatchObject({ listOf: 'draw', parts: 3, pieces: 5, sha256: MOVED_SHA256, openingSha256: FIXED_SHA256, joined: [{ part: 'fix.idol', unit: 'fix', pieces: 1 }], left: ['fix.bank'] });
    expect(lists.listOfFrame(FIXED, object)).toEqual(byPart(MOVED));
    expect(lists.frameListOf(FIXED, object)).toEqual({ there: true, rows: byPart(MOVED), why: null });
    // A frame whose list is the opening's: nothing joined, nothing left, the opening's rows.
    const same = await toldBy(FIXED, FIXED);
    expect(same).toMatchObject({ joined: [], left: [], sha256: FIXED_SHA256, openingSha256: FIXED_SHA256 });
    expect(lists.listOfFrame(FIXED, same)).toEqual(byPart(FIXED));
    // Another count of pieces of a part that stays is a joined row, laid over the opening's.
    const more = FIXED.map((row) => (row.part === 'fix.arch' ? { ...row, pieces: 4 } : row));
    const counted = await toldBy(FIXED, more);
    expect(counted.joined).toEqual([{ part: 'fix.arch', unit: 'fix', pieces: 4 }]);
    expect(lists.listOfFrame(FIXED, counted)).toEqual(byPart(more));
    // A frame with no stand-in part at all: an empty list, which is rows and no refusal.
    expect(lists.frameListOf(FIXED, await toldBy(FIXED, []))).toEqual({ there: true, rows: [], why: null });
    // A list beside the record that is the frame's own already comes out as itself.
    expect(lists.listOfFrame(MOVED, object)).toEqual(byPart(MOVED));
    // A further key of a row beside the record (the page's list holds more) is not carried into the rows.
    expect(lists.listOfFrame(FIXED.map((row) => ({ ...row, ball: null })), object)).toEqual(byPart(MOVED));
  });

  it('gives null and says what did not agree: a sum, a count, a row, a null sum, the cap, an object that is not of the draw', async () => {
    const object = await toldBy(FIXED, MOVED);
    const refused = (list, told, why) => {
      const read = lists.frameListOf(list, told);
      expect(read.there, JSON.stringify(told)).toBe(true);
      expect(read.rows, JSON.stringify(told)).toBeNull();
      expect(read.why, JSON.stringify(told)).toMatch(why);
      expect(lists.listOfFrame(list, told), JSON.stringify(told)).toBeNull();
    };
    // The sum: one digit of it.
    refused(FIXED, { ...object, sha256: `${MOVED_SHA256.slice(0, 63)}${MOVED_SHA256.endsWith('0') ? '1' : '0'}` }, /^the object's sum of the frame's list is [0-9a-f]{64} and the rows come to d0c3c62c[0-9a-f]{56}; /);
    // A count of parts and a count of pieces, each alone.
    refused(FIXED, { ...object, parts: 4 }, /^the object says 4 stand-in parts and the rows come to 3; /);
    refused(FIXED, { ...object, pieces: 6 }, /^the object says 6 pieces and the rows come to 5; /);
    // A row: the joined one dropped, the one that left kept, a changed count of pieces that the object does not tell.
    refused(FIXED, { ...object, joined: [] }, /^the object says 3 stand-in parts and the rows come to 2; the object says 5 pieces and the rows come to 4; the object's sum/);
    refused(FIXED, { ...object, left: [] }, /^the object says 3 stand-in parts and the rows come to 4; the object says 5 pieces and the rows come to 7; the object's sum/);
    refused(FIXED, { ...object, joined: [{ part: 'fix.idol', unit: 'fix', pieces: 2 }] }, /^the object says 5 pieces and the rows come to 6; the object's sum/);
    refused(FIXED.map((row) => (row.part === 'fix.arch' ? { ...row, pieces: 4 } : row)), object, /^the object says 5 pieces and the rows come to 6; the object's sum/);
    // The same count of parts and pieces and another part: the sum alone tells it.
    refused(FIXED, { ...object, joined: [{ part: 'fix.idle', unit: 'fix', pieces: 1 }] }, /^the object's sum of the frame's list is d0c3c62c[0-9a-f]{56} and the rows come to [0-9a-f]{64}; /);
    // A page with no sum, as the page writes it: both sums null.
    const sumless = await toldBy(FIXED, MOVED, noSum);
    expect(sumless).toMatchObject({ parts: 3, pieces: 5, sha256: null, openingSha256: null, joined: [{ part: 'fix.idol', unit: 'fix', pieces: 1 }], left: ['fix.bank'] });
    refused(FIXED, sumless, /^the page had no sum for the frame's list \(`sha256` is null\): it was not opened at a safe address$/);
    refused(FIXED, { ...object, sha256: 'd0c3' }, /^`sha256` is no sum of 64 hex digits$/);
    // Over the cap, as the page writes it: joined and left null, the counts and both sums stay.
    const many = Array.from({ length: 400 }, (_, i) => ({ part: `fix.many.${String(i).padStart(3, '0')}`, unit: 'fix', pieces: 1 }));
    const capped = await toldBy(FIXED, many);
    expect(capped).toMatchObject({ parts: 400, pieces: 400, joined: null, left: null, openingSha256: FIXED_SHA256 });
    expect(capped.sha256).toBe(lists.sumOfRows(many));
    refused(FIXED, capped, /^the object names no part: `joined` and `left` are null, as the page writes them where the object would weigh more than 2000 bytes \(the cap\)$/);
    // Also where the list beside the record is the very list of the draw: the cap is never passed by a guess.
    refused(many, capped, /the cap/);
    refused(FIXED, { ...object, left: null }, /the cap/);
    // An object that does not say draw, or is no object; rows that are none; no list beside the record.
    refused(FIXED, { ...object, listOf: 'opening' }, /^the object does not say that it is of the frame's own draw \(`listOf`: draw\)$/);
    refused(FIXED, { ...object, listOf: undefined }, /^the object does not say that it is of the frame's own draw/);
    refused(FIXED, 'draw', /^the object does not say that it is of the frame's own draw/);
    refused(FIXED, [object], /^the object does not say that it is of the frame's own draw/);
    refused(FIXED, { ...object, joined: [{ part: 'fix.idol', pieces: 1 }] }, /^`joined` is no list of rows \(part, unit, pieces\) or `left` no list of ids$/);
    refused(FIXED, { ...object, left: [7] }, /^`joined` is no list of rows/);
    refused(undefined, object, /^no list of stand-in parts \(part, unit, pieces\) lies beside the record to lay the object over$/);
    refused(null, object, /^no list of stand-in parts/);
    refused([{ part: 'fix.pool' }], object, /^no list of stand-in parts/);
  });

  it('says by the sum of the page\'s opening copy which side is off, and never takes that sum for a gate', async () => {
    const object = await toldBy(FIXED, MOVED);
    // The list beside the record is the page's copy of its opening list: what the object tells of the draw is off.
    expect(lists.frameListOf(FIXED, { ...object, pieces: 6 }).why).toBe(`the object says 6 pieces and the rows come to 5; the list beside the record is the page's copy of its opening list (both sums are ${FIXED_SHA256}), so the side that is off is what the object tells of the draw`);
    // The list beside the record is another than the page's copy: that list is off, and the line names both sums.
    const other = [...FIXED, { part: 'fix.wall', unit: 'fix', pieces: 1 }];
    expect(lists.frameListOf(other, object).why).toBe(`the object says 3 stand-in parts and the rows come to 4; the object says 5 pieces and the rows come to 6; the object's sum of the frame's list is ${MOVED_SHA256} and the rows come to ${lists.sumOfRows([...MOVED, other[3]])}; the list beside the record is not the page's copy of its opening list (its sum is ${lists.sumOfRows(other)}, the page's \`openingSha256\` is ${FIXED_SHA256}), so the side that is off is the list beside the record`);
    // No sum of the opening copy told: which side is not told. A list said to be the frame's own: the sum tells nothing.
    expect(lists.frameListOf(FIXED, { ...object, pieces: 6, openingSha256: null }).why).toMatch(/; the page told no sum of its copy of the opening list \(`openingSha256`\), so which side is off is not told$/);
    expect(lists.frameListOf(MOVED, { ...object, pieces: 6 }, { listOf: 'draw' }).why).toMatch(/; the list beside the record says it is the frame's own \(`listOf`: draw\), so the opening's sum tells nothing of it$/);
    // NO SECOND GATE: where parts, pieces and the draw's sum hold, the rows are given whatever the opening's sum says.
    for (const openingSha256 of ['0'.repeat(64), null, undefined, 7]) expect(lists.frameListOf(FIXED, { ...object, openingSha256 }), String(openingSha256)).toEqual({ there: true, rows: byPart(MOVED), why: null });
    // And where they do not hold, an opening's sum that agrees opens nothing.
    expect(lists.listOfFrame(FIXED, { ...object, parts: 2 })).toBeNull();
  });

  it('reads nothing and refuses nothing where the record holds no object', () => {
    for (const none of [undefined, null]) {
      expect(lists.frameListOf(FIXED, none)).toEqual({ there: false, rows: null, why: null });
      expect(lists.listOfFrame(FIXED, none)).toBeNull();
    }
  });
});

// The page of the still: a stand-in of this test's own. It starts no browser. `opening` is the list the page gives
// as it opened (info().standIns); `told` is what its record of the frame holds as standInsOfDraw (left out where
// undefined); `after` is what it answers where it is asked for its list after the draw.
const config = readConfig();
const scratch = rootPath('out', 'work', 'scratch', 'frame-list-test');
beforeEach(() => rmSync(scratch, { recursive: true, force: true }));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const unit = Object.keys(config.units)[0];
const RESTING = { tick: 0, walker: { head: { p: [1.5, 0.95, 49] }, hands: { main: { p: [1.7, 0.7, 48.6] }, other: { p: [1.3, 0.7, 48.6] } } } };

function pageOf({ opening, told, after }) {
  const calls = [];
  return {
    calls,
    async openShowcase({ mode, width, height, tier, query = {} }) {
      calls.push({ call: 'openShowcase', mode, width, height, tier, query });
      return {
        scene: WORLD_ADDRESS.scene, width, height, loadSeconds: 0,
        page: { evaluate: async (fn) => { const list = /testscene\?\.parts/.test(String(fn)); calls.push({ call: 'evaluate', asks: list ? 'parts' : 'state' }); return list ? after : RESTING; } },
        info: { standIns: opening, presets: [START_PRESET, ...Object.keys(config.units)].map((name) => ({ name })), world: { drawn: true, state: true, drawings: [], reachedBy: { world: 'scene=world', testscene: 'scene=testscene' } } },
        async close() {},
      };
    },
    async loadTake(session, take) { return { id: 'c'.repeat(64), preset: take.preset, presetBuilt: true, presetLacks: null, seed: config.seed, inputs: 0, inputsHandled: 0, frames: take.frames ?? null, standIn: true, scene: session.scene }; },
    async drawFrame(session, index) { calls.push({ call: 'drawFrame', index }); return { png: Buffer.from('pixels made by code'), sha256: 'a'.repeat(64), pixelSha256: 'b'.repeat(64), seconds: 0, width: session.width, height: session.height, record: { kind: 'frame', index, tick: 0, samples: 1, standIn: true, listOf: 'opening', ...(told === undefined ? {} : { standInsOfDraw: told }) } }; },
    async drawStill() { throw new Error('a frame is asked for, never a still of a view'); },
    // As tools/lib/capture.mjs: the list the page gave as it opened, with its word; what the tool hands in wins.
    recordOf: (session, extra) => ({ tool: 'still', standIns: session.info.standIns, listOf: 'opening', ...extra }),
    standInTake: (c) => ({ preset: START_PRESET, seed: c.seed, inputs: [] }),
    writeOut(file, data) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, data); return file; },
  };
}
const AFTER = MOVED.map((row) => ({ ...row, models: 0, flaggedModels: 0, sheets: 0, ball: null }));
async function stillOf(page) {
  const said = [];
  const made = await runStill({ flags: { out: join(scratch, 'still.png'), scene: WORLD_ADDRESS.scene, preset: unit, tier: 'rough' }, config, capture: page, say: (line) => said.push(line) });
  return { made, said, kept: JSON.parse(readFileSync(join(scratch, 'still.json'), 'utf8')) };
}

describe('a still of a frame of a take, from a page whose record of the frame tells the stand-in parts of its own list', () => {
  it('lays the frame\'s own rows beside the record with the word draw where they come out at the object, and still asks the page once', async () => {
    const told = await toldBy(FIXED, MOVED);
    const page = pageOf({ opening: FIXED.map((row) => ({ ...row })), told, after: AFTER });
    const { made, said, kept } = await stillOf(page);
    expect(made.record.standIns).toEqual(byPart(MOVED));
    expect(made.record.listOf).toBe('draw');
    // The page's object stays in the record as the page wrote it, and the record on disk is the same.
    expect(made.record.drawn.standInsOfDraw).toEqual(told);
    expect(kept.standIns).toEqual(byPart(MOVED));
    expect(kept.listOf).toBe('draw');
    expect(kept.drawn.standInsOfDraw).toEqual(told);
    // The counts stay asked after the draw, once, and are of the frame's tick, as before.
    expect(page.calls.filter((c) => c.asks === 'parts')).toHaveLength(1);
    expect(made.record.things.listOf).toBe('tick');
    expect(made.record.things).toMatchObject({ standInPieces: 5, standInParts: 3 });
    expect(page.calls.filter((c) => c.call === 'openShowcase')).toHaveLength(1);
    expect(page.calls.filter((c) => c.call === 'drawFrame')).toEqual([{ call: 'drawFrame', index: 0 }]);
    expect(said).toContain('  the list beside the record is the frame\'s own: 3 stand-in parts, held by the counts and the sum the page\'s record of the frame tells (standInsOfDraw)');
    // What a reader of the kept record makes of it: the same rows again.
    expect(lists.listOfFrame(kept.standIns, kept.drawn.standInsOfDraw)).toEqual(byPart(MOVED));
  });

  it('keeps the list as the page opened, with the word opening, and says so, where the object does not agree: never the word draw without the gate', async () => {
    const told = await toldBy(FIXED, MOVED);
    const wrong = [
      [{ ...told, sha256: 'f'.repeat(64) }, /the object's sum of the frame's list is f{64} and the rows come to d0c3c62c[0-9a-f]{56}; the list beside the record is the page's copy of its opening list/],
      [{ ...told, parts: 9 }, /the object says 9 stand-in parts and the rows come to 3/],
      [{ ...told, joined: [] }, /the object says 3 stand-in parts and the rows come to 2/],
      [{ ...told, joined: null, left: null }, /the cap/],
      [await toldBy(FIXED, MOVED, noSum), /the page had no sum for the frame's list/],
    ];
    for (const [object, why] of wrong) {
      const { made, said, kept } = await stillOf(pageOf({ opening: FIXED.map((row) => ({ ...row })), told: object, after: AFTER }));
      expect(made.record.listOf, JSON.stringify(object)).toBe('opening');
      expect(made.record.standIns, JSON.stringify(object)).toEqual(FIXED);
      expect(kept.listOf, JSON.stringify(object)).toBe('opening');
      expect(kept.standIns, JSON.stringify(object)).toEqual(FIXED);
      expect(kept.drawn.standInsOfDraw, JSON.stringify(object)).toEqual(object);
      const line = said.filter((s) => s.startsWith('  the list beside the record is'));
      expect(line, JSON.stringify(object)).toHaveLength(1);
      expect(line[0], JSON.stringify(object)).toMatch(/^ {2}the list beside the record is NOT the frame's own, it is the page's as it opened: the page's record of the frame tells its stand-in parts \(standInsOfDraw\) and the list the page gave as it opened does not come out at it: /);
      expect(line[0], JSON.stringify(object)).toMatch(why);
    }
    // The tool's own opening copy is another list than the page's: said by the opening's sum, and nothing taken.
    const other = [...FIXED, { part: 'fix.wall', unit: 'fix', pieces: 1 }];
    const { made, said } = await stillOf(pageOf({ opening: other, told, after: AFTER }));
    expect(made.record.listOf).toBe('opening');
    expect(made.record.standIns).toEqual(other);
    expect(said.join('\n')).toContain(`the list beside the record is not the page's copy of its opening list (its sum is ${lists.sumOfRows(other)}, the page's \`openingSha256\` is ${FIXED_SHA256}), so the side that is off is the list beside the record`);
  });

  it('writes and says what it did before where the page\'s record of the frame tells no object', async () => {
    for (const told of [undefined, null]) {
      const page = pageOf({ opening: FIXED.map((row) => ({ ...row })), told, after: AFTER });
      const { made, said, kept } = await stillOf(page);
      expect(made.record.listOf).toBe('opening');
      expect(made.record.standIns).toEqual(FIXED);
      expect(kept.listOf).toBe('opening');
      expect(made.record.things.listOf).toBe('tick');
      expect(page.calls.filter((c) => c.asks === 'parts')).toHaveLength(1);
      expect(said.filter((s) => s.includes('the list beside the record'))).toEqual([]);
    }
  });
});

describe('the frames of a take: seq keeps the frames at which the stand-in parts of the draw change', () => {
  it('keeps the first frame that tells an object and then each frame whose sum is another than the last kept one\'s, each with its object', async () => {
    const [first, moved] = [await toldBy(FIXED, FIXED), await toldBy(FIXED, MOVED)];
    const seen = lists.framesOfStandIns();
    expect(seen.said()).toBeNull();
    [first, first, { ...first }, moved, moved, first, first].forEach((object, frame) => seen.see(frame, { kind: 'frame', index: frame, standInsOfDraw: object }));
    expect(seen.said()).toEqual({ framesTold: 7, changes: [{ frame: 0, standInsOfDraw: first }, { frame: 3, standInsOfDraw: moved }, { frame: 5, standInsOfDraw: first }] });
    // Frames that tell no object are not counted and keep nothing; a take none of whose frames tells one: null.
    const none = lists.framesOfStandIns();
    for (const [frame, drawn] of [{ kind: 'frame' }, { standInsOfDraw: null }, null, undefined, { standInsOfDraw: 'draw' }].entries()) none.see(frame, drawn);
    expect(none.said()).toBeNull();
    const late = lists.framesOfStandIns();
    [undefined, undefined, moved, moved].forEach((object, frame) => late.see(frame, object === undefined ? {} : { standInsOfDraw: object }));
    expect(late.said()).toEqual({ framesTold: 2, changes: [{ frame: 2, standInsOfDraw: moved }] });
    // A page with no sum: the object's whole text stands in for the sum, so a change of its counts is kept.
    const [sumless, sumlessMoved] = [await toldBy(FIXED, FIXED, noSum), await toldBy(FIXED, [...MOVED, { part: 'fix.wall', unit: 'fix', pieces: 1 }], noSum)];
    const blind = lists.framesOfStandIns();
    [sumless, { ...sumless }, sumlessMoved].forEach((object, frame) => blind.see(frame, { standInsOfDraw: object }));
    expect(blind.said()).toEqual({ framesTold: 3, changes: [{ frame: 0, standInsOfDraw: sumless }, { frame: 2, standInsOfDraw: sumlessMoved }] });
  });

  it('is handed the record of every frame seq draws, and what it kept is written into the record of the take: by the text of tools/seq.mjs', () => {
    const seq = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
    const once = (text) => expect(seq.split(text).length - 1, text).toBe(1);
    once("import { framesOfStandIns } from './lib/record-list.mjs';");
    once('  const standInsSeen = framesOfStandIns();');
    once('        standInsSeen.see(index, drawn.record);');
    once('    standInsOfFrames: standInsSeen.said(),');
    // One call of drawFrame in the tool, and the frame's record is handed on right where its row is kept.
    expect(seq.match(/\bdrawFrame\(/g)).toHaveLength(1);
    const lines = seq.split('\n');
    const at = lines.indexOf('        standInsSeen.see(index, drawn.record);');
    expect(lines[at - 1]).toBe('        frames.push(row);');
    // The object is kept at the changes alone, never in the row of every frame.
    expect(seq).not.toMatch(/standInsOfDraw\s*:/);
  });
});
