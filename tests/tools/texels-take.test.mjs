// The texture detail over a whole take (tools/lib/texels-take.mjs; the lead's ruling TX-2 of Dec 14, 2026, point 9):
// its two passes, each part's lowest with its frame, and the record it goes on from; beside each lowest, the lowest
// over the frames where the part holds enough pixels, and the print from the record alone (TX-6 of Dec 14, 2026,
// point 8). The page is a stand-in of this file: nothing is drawn, no page is opened, and the record is written to a
// folder of the test's own.
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { HandsAtHead, PresetNotBuilt } from '../../tools/lib/preset-core.mjs';
import { KINDS_WORD, MISSED_UNDER_PX, TAKE_FLAGS, framesOfPassOne, framesOfPassTwo, keptOfFrame, kindsOver, kindsPathOf, lowestHoldingOf, lowestOf, recordPathOf, runTexelsTake, runsOf, underSumOf } from '../../tools/lib/texels-take.mjs';
import { WORDS_LIMIT, idBytesOf, readTexels } from '../../tools/lib/texels-core.mjs';
import { TEXEL_KINDS, TEXEL_MEASURED, TEXEL_STAND_IN, bytesOf, encodeNumber, focalPx, numberOfStep, stepOf } from '../../src/world/texel-code.mjs';
import { TEXELS_KINDS, TEXELS_KINDS_ASKED, heldAtOf } from '../../src/world/texels.ts';

const config = readConfig();
const folder = mkdtempSync(join(tmpdir(), 'texels-take-'));
afterAll(() => rmSync(folder, { recursive: true, force: true }));

describe('the numbers of the take\'s two passes', () => {
  it('stand in the config under quality.measures, each with a note that names the ruling', () => {
    const m = config.quality.measures;
    expect(m.texelsTakeEveryFrames).toBe(10);
    expect(m.texelsTakeRoundFrames).toBe(20);
    expect(m.texelsTakeSizePx).toEqual([544, 306]);
    for (const key of ['texelsTakeEveryFramesNote', 'texelsTakeRoundFramesNote', 'texelsTakeSizePxNote']) expect(m[key].startsWith('A starting number of the lead\'s ruling TX-2 of Dec 14, 2026')).toBe(true);
    // The small frame has the shape of the format: one factor serves both sides.
    expect(m.texelsTakeSizePx[0] * config.formats.sceneStill.height).toBe(m.texelsTakeSizePx[1] * config.formats.sceneStill.width);
  });

  it('the least count of pixels for a part\'s second lowest stands there too, with a note that names its ruling (TX-6, point 8)', () => {
    const m = config.quality.measures;
    expect(m.texelsTakeLeastPx).toBe(100);
    expect(m.texelsTakeLeastPxNote.startsWith('A starting number of the lead\'s ruling TX-6 of Dec 14, 2026')).toBe(true);
  });

  it('keeps its record under out/work, which git ignores', () => {
    expect(recordPathOf('whole')).toBe(rootPath('out', 'work', 'texels-take', 'whole.json'));
    expect(readFileSync(rootPath('.gitignore'), 'utf8').split('\n')).toContain('out/work/');
    expect(MISSED_UNDER_PX).toBe(20);
  });
});

describe('the frames of the two passes', () => {
  it('pass 1 is every Nth frame from the first', () => {
    expect(framesOfPassOne(25, 10)).toEqual([0, 10, 20]);
    expect(framesOfPassOne(21, 10)).toEqual([0, 10, 20]);
    expect(framesOfPassOne(20, 10)).toEqual([0, 10]);
    expect(framesOfPassOne(3, 1)).toEqual([0, 1, 2]);
  });

  it('pass 2 is every frame of the round each lowest frame, inside the take, once each, without the frames read', () => {
    expect(framesOfPassTwo([10], 2, 30, new Set([0, 10, 20]))).toEqual([8, 9, 11, 12]);
    // Two runs that overlap are joined; the ends of the take cut a run.
    expect(framesOfPassTwo([0, 3, 29], 2, 30, new Set([0]))).toEqual([1, 2, 3, 4, 5, 27, 28, 29]);
    expect(runsOf([1, 2, 3, 4, 5, 27, 28, 29])).toEqual([[1, 5], [27, 29]]);
    expect(runsOf([])).toEqual([]);
    expect(framesOfPassTwo([], 20, 30)).toEqual([]);
  });
});

describe('the lowest of each part', () => {
  it('is the least over the frames of its value in a frame, with the first frame of it, and counts the pixels at the code\'s least apart', () => {
    const frames = {
      0: { counts: [6, 0, 0, 0, 0], noPattern: [], parts: [['wall', 900, 4, 0, 0], ['post', 700, 2, 2, 0]] },
      10: { counts: [6, 0, 0, 0, 0], noPattern: [], parts: [['wall', 800, 5, 1, 3], ['post', 700, 1, 1, 0]] },
      20: { counts: [6, 0, 0, 0, 0], noPattern: [], parts: [['wall', 800, 6, 2, 1], ['rope', null, 2, 2, 2]] },
    };
    const rows = lowestOf(frames);
    expect(rows.map((row) => row.part)).toEqual(['rope', 'post', 'wall']);
    expect(rows[2]).toEqual({ part: 'wall', lowStep: 800, frame: 10, pixels: 5, under: 1, framesSeen: 3, atLeastMost: 3, atLeastFrame: 10, atLeastFrames: 2 });
    expect(rows[1]).toMatchObject({ lowStep: 700, frame: 0, pixels: 2, under: 2, framesSeen: 2, atLeastMost: 0, atLeastFrame: null });
    // A part with no pixel that carries a number has no lowest and no frame of it; its pixels at the least are told.
    expect(rows[0]).toMatchObject({ lowStep: null, frame: null, framesSeen: 1, atLeastMost: 2, atLeastFrame: 20 });
  });

  it('beside it, over the frames alone where a part holds a least count of pixels: its lowest there, the frame of it and the count of such frames (TX-6, point 8)', () => {
    const frames = {
      0: { counts: [9, 0, 0, 0, 0], noPattern: [], parts: [['wall', 900, 4, 0, 0], ['post', 700, 2, 2, 0], ['rope', null, 5, 5, 5]] },
      10: { counts: [9, 0, 0, 0, 0], noPattern: [], parts: [['wall', 300, 2, 2, 0], ['post', 600, 3, 3, 0]] },
      20: { counts: [9, 0, 0, 0, 0], noPattern: [], parts: [['wall', 800, 6, 2, 1], ['wall-far', 800, 4, 4, 0]] },
      30: { counts: [9, 0, 0, 0, 0], noPattern: [], parts: [['wall', 800, 5, 3, 0]] },
    };
    const holding = lowestHoldingOf(frames, 4);
    // The wall's lowest over all frames is of 2 pixels at frame 10; holding 4 or more it is 800, first at frame 20.
    expect(lowestOf(frames).find((row) => row.part === 'wall')).toMatchObject({ lowStep: 300, frame: 10, pixels: 2 });
    expect(holding.get('wall')).toEqual({ part: 'wall', lowStep: 800, frame: 20, pixels: 6, under: 2, frames: 3 });
    // A count that is just the least counts; one under it does not.
    expect(holding.get('wall-far')).toEqual({ part: 'wall-far', lowStep: 800, frame: 20, pixels: 4, under: 4, frames: 1 });
    expect(holding.has('post')).toBe(false);
    // A part that holds so many and has no pixel that carries a number has a row and no lowest.
    expect(holding.get('rope')).toEqual({ part: 'rope', lowStep: null, frame: null, pixels: 0, under: 0, frames: 1 });
    // The lowest over all frames is not moved by it: the same rows with and without.
    expect(lowestOf(frames).map((row) => [row.part, row.lowStep, row.frame])).toEqual([['rope', null, null], ['wall', 300, 10], ['post', 600, 10], ['wall-far', 800, 20]]);
    expect(lowestHoldingOf(frames, 1).size).toBe(4);
    expect(lowestHoldingOf(frames, 7).size).toBe(0);
  });

  it('sums each part\'s pixels under the bar over the frames it is handed, the most first, and counts the parts that hold half of them (TX-7, point 6)', () => {
    // A frame's row of a part: its name, the step of its value, its pixels, of them under the bar, of them at the least.
    const frames = {
      0: { parts: [['wall', 5, 100, 60, 0], ['post', 9, 10, 10, 0]] },
      10: { parts: [['wall', 4, 80, 30, 0], ['door', 7, 50, 0, 0], ['step', 2, 20, 20, 0]] },
      20: { parts: [['post', 3, 30, 20, 0], ['beam', 3, 40, 30, 0]] },
    };
    const sum = underSumOf(frames);
    expect(sum).toMatchObject({ frames: 3, pixels: 330, under: 170 });
    // The most first; two of one count stand by name. A part with none under the bar keeps its row, last.
    expect(sum.parts).toEqual([
      { part: 'wall', under: 90, pixels: 180, frames: 2 },
      { part: 'beam', under: 30, pixels: 40, frames: 1 },
      { part: 'post', under: 30, pixels: 40, frames: 2 },
      { part: 'step', under: 20, pixels: 20, frames: 1 },
      { part: 'door', under: 0, pixels: 50, frames: 1 },
    ]);
    // Half of 170 is 85: the wall alone holds 90.
    expect(sum.half).toBe(1);
    // Where the first holds less than half, the next are counted until half is held: 30 of 80, then 60.
    expect(underSumOf({ 0: frames[20], 10: { parts: [['step', 2, 20, 20, 0]] } }).half).toBe(2);
    // Nothing under the bar: no part holds half of nothing.
    expect(underSumOf({ 0: { parts: [['door', 7, 50, 0, 0]] } })).toMatchObject({ pixels: 50, under: 0, half: 0 });
    expect(underSumOf({})).toEqual({ frames: 0, pixels: 0, under: 0, parts: [], half: 0 });
  });

  it('keeps of a frame what the reader gave: the 1-in-100 step of each part, its pixels, those under the bar, those at the least', () => {
    const texels = Buffer.alloc(6 * 3);
    const ids = Buffer.alloc(6 * 3);
    [[encodeNumber(2), 'wall'], [encodeNumber(0.5), 'wall'], [bytesOf(0, 0), 'wall'], [encodeNumber(4), 'post'], [bytesOf(TEXEL_STAND_IN, 0), null], [encodeNumber(4), 'post']].forEach(([code, part], i) => {
      texels.set(code, i * 3);
      if (part) ids.set(idBytesOf(part), i * 3);
    });
    const kept = keptOfFrame(readTexels({ texels, ids, width: 6, height: 1, parts: ['wall', 'post'], times: 1, bar: 1 }));
    expect(kept.counts).toEqual([5, 0, 1, 0, 0]);
    expect(kept.parts).toEqual(expect.arrayContaining([['wall', stepOf(0.5), 3, 2, 1], ['post', stepOf(4), 2, 0, 0]]));
    expect(kept.parts).toHaveLength(2);
  });
});

describe('a run over a take', () => {
  const width = 4;
  const height = 3;
  const frames = 30;
  const small = { ...config, quality: { ...config.quality, measures: { ...config.quality.measures, texelsTakeEveryFrames: 10, texelsTakeRoundFrames: 2, texelsTakeSizePx: [width, height], texelsTakeLeastPx: 5 } } };
  // The wall holds 8 pixels of a frame and the post 4: with a least count of 5 the wall alone has a second lowest.
  // The wall is lowest at frame 11, which pass 1 does not read; the post is lowest at frame 20, which it reads.
  const wallAt = (index) => (index === 11 ? 0.25 : index === 10 ? 0.5 : 2);
  const postAt = (index) => (index === 20 ? 0.125 : 4);
  const take = Buffer.from(JSON.stringify({ take: { preset: 'p', seed: 1, inputs: [], frames } }));

  // The page's own interface, stood in for (window.showcase): the tool's page calls, the engine's drawing of a frame
  // and the door's reading of the state run against it as they are written. `handAtHead(index)` says whether the
  // main hand stands exactly at the head once frame `index` is drawn (null: after the load, before any frame).
  function pageOf({ commit = 'a'.repeat(40), built = ['ids', 'texels'], third = 'post', partsAfterIds = ['wall', third], wordTaken = (word) => word, handAtHead = () => false, presetLacks = null, sumOf = (bytes) => createHash('sha256').update(bytes).digest('hex') } = {}) {
    const drawn = [];
    const words = [];
    const head = [1.5, 0.95, 49];
    let size = { width: 0, height: 0 };
    let view = null;
    let word = null;
    let index = null;
    let rgb = null;
    const showcase = {
      setFormat: (format) => { size = { width: format.width, height: format.height }; },
      setTier: () => undefined,
      setDiagnostic: (name, second = null) => {
        view = name;
        word = second;
        if (second !== null) words.push(second);
        return { lightGroup: second === null ? null : wordTaken(second) };
      },
      frame: async (at) => {
        index = at;
        // One row of `drawn` a frame asked of the tool: its first draw, the texels view with no word.
        if (view === 'texels' && word === null) drawn.push(at);
        rgb = Buffer.alloc(width * height * 3);
        for (let i = 0; i < width * height; i += 1) {
          const wall = i < 8;
          if (view === 'ids') rgb.set(idBytesOf(wall ? 'wall' : third), i * 3);
          else if (word === null) rgb.set(encodeNumber(wall ? wallAt(at) : postAt(at)), i * 3);
          // At the set distance every pixel reads one number, whatever the frame.
          // Asked for the kinds: six pixels of the wall are of kind 1 and two of kind 3; the post is of kind 4.
          else rgb.set(word === 'kinds' ? bytesOf(TEXEL_MEASURED, i < 6 ? 1 : i < 8 ? 3 : 4) : encodeNumber(1500), i * 3);
        }
        return {};
      },
      pixels: () => ({ base64: rgb.toString('base64'), width: size.width, height: size.height, record: null }),
      testscene: { parts: () => (view === 'ids' ? partsAfterIds : ['wall', third]).map((part) => ({ part })) },
      state: () => ({ tick: index ?? 0, walker: { head: { p: [...head] }, hands: { main: { p: handAtHead(index) ? [...head] : [1.7, 0.7, 48.6] }, other: { p: [1.3, 0.7, 48.6] } } } }),
    };
    const session = {
      info: { hashes: { commit }, world: { drawn: true }, diagnostics: { built } },
      page: {
        evaluate: async (fn, arg) => {
          const had = globalThis.window;
          globalThis.window = { showcase };
          try { return await fn(arg); } finally {
            if (had === undefined) delete globalThis.window;
            else globalThis.window = had;
          }
        },
      },
      close: async () => undefined,
    };
    const capture = {
      openShowcase: async (options) => { session.options = options; return session; },
      loadTake: async (_session, t) => ({ frames: t.frames, preset: t.preset, presetBuilt: presetLacks === null, presetLacks }),
      // As the engine draws a frame of the take (tools/lib/capture.mjs): the page's frame, then the sum of its pixels.
      drawFrame: async (of, at) => {
        const got = await of.page.evaluate(async (i) => { await window.showcase.frame(i); return window.showcase.pixels(); }, at);
        return { pixelSha256: sumOf(Buffer.from(got.base64, 'base64')), width: got.width, height: got.height };
      },
    };
    return { drawn, words, session, capture };
  }
  const run = (page, more = {}) => runTexelsTake({ flags: { texels: true, take: 'whole' }, config: small, capture: page.capture, readHead: () => 'a'.repeat(40), readTake: () => take, recordPath: join(folder, 'whole.json'), ...more });

  it('reads every Nth frame, then every frame round each part\'s lowest, and gives each part its lowest with its frame', async () => {
    const page = pageOf();
    const { lines, record } = await run(page);
    expect(page.session.options).toMatchObject({ mode: 'capture', tier: 'film', width, height, query: { scene: 'world' } });
    // Pass 1: 0, 10, 20. Pass 2: round 10 (the wall's lowest of pass 1) and round 20 (the post's), without those.
    expect(page.drawn).toEqual([0, 10, 20, 8, 9, 11, 12, 18, 19, 21, 22]);
    const times = focalPx(width, config.formats.captureFovDegrees) / focalPx(config.formats.sceneStill.width, config.formats.captureFovDegrees);
    const wall = record.parts.find((row) => row.part === 'wall');
    const post = record.parts.find((row) => row.part === 'post');
    expect(wall).toMatchObject({ lowStep: stepOf(0.25), frame: 11, pixels: 8, framesSeen: 11 });
    expect(post).toMatchObject({ lowStep: stepOf(0.125), frame: 20, pixels: 4, framesSeen: 11 });
    expect(record.key).toMatchObject({ commit: 'a'.repeat(40), tier: 'film', width, height, every: 10, round: 2, bar: 1 });
    expect(record.key.times).toBeCloseTo(times, 12);
    const text = lines.join('\n');
    expect(text).toContain('STATED');
    expect(text).toContain('formats.captureFovDegrees');
    expect(text).toContain('window.showcase.testscene.parts()');
    expect(text).toContain(`a part of fewer than ${MISSED_UNDER_PX} pixels at the format may be missed`);
    expect(text).toContain('This is no gate and gives no pass line.');
    expect(text).toContain('held things (hands.main, hands.other, hands.machete, hands.lantern, hands.disc, hands.idol): none is seen measured in a frame read.');
    expect(text).toContain('pass 1: every 10th frame (quality.measures.texelsTakeEveryFrames): 3 frames, 3 drawn');
    expect(text).toContain('2 runs after joining, without the frames of pass 1: 8 frames, 8 drawn');
    expect(text).toMatch(/1\. post: [0-9.]+; frame 20; 4; 4; seen in 11; at the least 0; holding 5 pixels or more: in no frame$/m);
    expect(text).toMatch(/2\. wall: [0-9.]+; frame 11; 8; 8; seen in 11; at the least 0; holding 5 pixels or more: [0-9.]+; frame 11; 8; 8; in 11 frames$/m);
    // Both totals are printed, the second beside the first and never in its place (TX-6, point 8).
    expect(text).toContain('2 parts seen; the lowest of 2 of them is under the bar of 1 (quality.measures.texelsPerPixelMin)');
    expect(text).toContain(`over the frames alone where a part holds 5 pixels as drawn or more (quality.measures.texelsTakeLeastPx; ${5 * (config.formats.sceneStill.width / width) * (config.formats.sceneStill.height / height)} at the format): 1 parts hold`);
    expect(text).toContain('1 parts hold so many in some frame; the lowest of 1 of them is under the bar of 1. This too is no gate and gives no pass line.');
    // The sum over pass 1 alone (TX-7, point 6): frames 0, 10 and 20, the wall's 8 pixels and the post's 4, all under the bar at this size.
    expect(text).toContain('over the 3 frames of pass 1 alone: 36 of 36 part pixels as drawn lie under the bar of 1 (100.00 in 100); 1 of 2 parts hold half of them.');
    expect(text).toContain('Pass 1 is every 10th frame, an even tenth of the take');
    expect(text).toContain('Pixels in no part\'s row (a stand-in, a surface with no pattern, no surface, an edge) are not in the sum. This is no gate and gives no pass line.');
    expect(text).toMatch(/^texels take: {3}sum 1\. wall: 24; 24; 3; 66\.66 in 100$/m);
    expect(text).not.toMatch(/sum 2\./);
    // What a value is reckoned over, and what the water's mark leaves out, in the output's own words (TX-6, points 3 and 4).
    expect(text).toContain('is reckoned over its pixels that carry a number; its pixels at the least the code carries (a mapping that gives a texture point no area) are in no value, are counted apart, and still count under the bar.');
    expect(text).toContain('the mark takes no account of water.rippleFade');
    expect(numberOfStep(wall.lowStep) * times).toBeLessThan(1);
    expect(existsSync(join(folder, 'whole.json'))).toBe(true);
    expect(Object.keys(JSON.parse(readFileSync(join(folder, 'whole.json'), 'utf8')).frames)).toHaveLength(11);
  });

  it('goes on from its record: a second run of the same site, take, tier and size draws no frame again and gives the same parts', async () => {
    const first = pageOf();
    const one = await run(first);
    const again = pageOf();
    const two = await run(again);
    expect(again.drawn).toEqual([]);
    expect(two.record.parts).toEqual(one.record.parts);
    expect(two.lines.join('\n')).toContain('the record held 11 frames of an earlier run');
    // A site of another commit is another record: every frame is drawn again.
    const other = pageOf({ commit: 'b'.repeat(40) });
    await run(other, { readHead: () => 'b'.repeat(40) });
    expect(other.drawn).toHaveLength(11);
    // --fresh draws every frame again too.
    const fresh = pageOf({ commit: 'b'.repeat(40) });
    await runTexelsTake({ flags: { texels: true, take: 'whole', fresh: true }, config: small, capture: fresh.capture, readHead: () => 'b'.repeat(40), readTake: () => take, recordPath: join(folder, 'whole.json') });
    expect(fresh.drawn).toHaveLength(11);
  });

  it('--record prints the same text from the kept record alone: no page is opened, nothing is drawn, the record is not written (TX-6, point 8)', async () => {
    const path = join(folder, 'record.json');
    const made = await run(pageOf({ third: 'hands.lantern' }), { recordPath: path });
    const before = readFileSync(path);
    const closed = { openShowcase: async () => { throw new Error('a page was opened'); }, loadTake: async () => { throw new Error('a take was loaded'); } };
    const fromRecord = (more = {}, flags = {}) => runTexelsTake({ flags: { texels: true, take: 'whole', record: true, ...flags }, config: small, capture: closed, readHead: () => { throw new Error('the head was asked'); }, readTake: () => { throw new Error('the take was read'); }, recordPath: path, ...more });
    const { lines, record } = await fromRecord();
    expect(readFileSync(path).equals(before)).toBe(true);
    expect(record.key.commit).toBe('a'.repeat(40));
    expect(lines[0]).toContain('printed from the kept record alone');
    expect(lines[0]).toContain(`The record is of the site of commit ${'a'.repeat(40)}`);
    expect(lines.at(-1)).toContain('nothing was drawn and the record was not written');
    // The take's sha256 in the print is the record's own: the take file is not read, and the first line says so
    // (the lead's ruling TX-8 of Dec 14, 2026, point 3 a). A run reads the take and does not say it.
    expect(lines[0]).toContain(`The take's sha256 in this print (${record.key.take.sha256}) is the record's own: the take file is not read.`);
    expect(made.lines.join('\n')).not.toContain('is the record\'s own');
    // The second lowest has no pass of its own, and both prints say so (the same ruling, point 3 b).
    for (const all of [lines, made.lines]) expect(all.find((line) => line.includes('parts hold so many'))).toContain('The second lowest has no pass of its own: it is read over the frames of pass 1 and those pass 2 read round each part\'s lowest of pass 1, so its true lowest may lie in a frame that was never read.');
    // Every row of a part and both totals are the run's own; the rows of the held things too.
    const rowsOf = (all) => all.filter((line) => /^texels take: {3}/.test(line) || /^texels take: \d+ parts seen;|parts hold so many/.test(line));
    expect(rowsOf(lines)).toEqual(rowsOf(made.lines));
    expect(rowsOf(lines).length).toBeGreaterThanOrEqual(5);
    expect(lines.join('\n')).toContain('3 frames, 3 drawn by the run that made the record in');
    // The least count is the config's of now, not the record's: another count gives other rows from the same record.
    const two = await fromRecord({ config: { ...small, quality: { ...small.quality, measures: { ...small.quality.measures, texelsTakeLeastPx: 4 } } } });
    expect(two.lines.join('\n')).toContain('2 parts hold so many in some frame; the lowest of 2 of them is under the bar of 1.');
    // What it cannot print truly it refuses.
    await expect(fromRecord({ recordPath: join(folder, 'no-such.json') })).rejects.toThrow(/There is no record at .*no-such\.json\. Make it first: npm run measure -- --texels --take whole\. Nothing was read\./);
    await expect(fromRecord({}, { fresh: true })).rejects.toThrow(/--record draws nothing and --fresh draws every frame again/);
    await expect(fromRecord({}, { record: 'x' })).rejects.toThrow(/--record takes no word/);
    await expect(fromRecord({}, { tier: 'preview' })).rejects.toThrow(/is of other numbers than the config and the flags give now \(tier\)/);
    await expect(fromRecord({ config: { ...small, quality: { ...small.quality, measures: { ...small.quality.measures, texelsTakeRoundFrames: 3 } } } })).rejects.toThrow(/is of other numbers than the config and the flags give now \(round\)/);
    // A record of another tier with no tier typed: the print takes the film tier where none is typed, as the run does
    // (the lead's ruling TX-8 of Dec 14, 2026, point 2), and so refuses it; with its own tier typed it is printed.
    const preview = JSON.parse(before.toString('utf8'));
    preview.key.tier = 'preview';
    writeFileSync(join(folder, 'preview.json'), JSON.stringify(preview));
    await expect(fromRecord({ recordPath: join(folder, 'preview.json') })).rejects.toThrow(/is of other numbers than the config and the flags give now \(tier\)/);
    expect((await fromRecord({ recordPath: join(folder, 'preview.json') }, { tier: 'preview' })).lines.join('\n')).toContain('at the preview tier');
    // A record of a run that did not end: a frame of pass 2 is not in it.
    const cut = JSON.parse(before.toString('utf8'));
    delete cut.frames[12];
    writeFileSync(join(folder, 'cut.json'), JSON.stringify(cut));
    await expect(fromRecord({ recordPath: join(folder, 'cut.json') })).rejects.toThrow(/is of a run that did not end\. Nothing was printed of it\./);
    writeFileSync(join(folder, 'broken.json'), '{');
    await expect(fromRecord({ recordPath: join(folder, 'broken.json') })).rejects.toThrow(/cannot be read/);
  });

  it('says in one row that a frame\'s record does not say which sheet of water is plain in that frame, where the take holds the plain tone (TX-7, point 4)', async () => {
    const path = join(folder, 'plain.json');
    const made = await run(pageOf(), { recordPath: path });
    const row = 'a frame\'s record does not say which sheet of water is plain in that frame';
    // A take with no pixel of the plain tone has no such row.
    expect(made.lines.join('\n')).not.toContain(row);
    // The same record with the plain tone of a sheet of water (row 2 of NO_PATTERN) in one frame.
    const record = JSON.parse(readFileSync(path, 'utf8'));
    record.frames[10].noPattern = [[2, 3]];
    record.frames[10].counts[3] = 3;
    writeFileSync(path, JSON.stringify(record));
    const { lines } = await runTexelsTake({ flags: { texels: true, take: 'whole', record: true }, config: small, capture: {}, recordPath: path });
    const said = lines.filter((line) => line.includes(row));
    expect(said).toHaveLength(1);
    expect(said[0]).toContain('STATED (the lead\'s ruling TX-7 of Dec 14, 2026, point 4)');
    expect(said[0]).toContain('lookLeftOut');
    expect(said[0]).toContain('src/world/pool.ts, wearPlain');
    expect(said[0]).toContain('names no sheet');
    // It stands under the row of the plain tone itself.
    expect(lines[lines.indexOf(said[0]) - 1]).toContain('the plain tone of a sheet of water');
  });

  it('says in one line, after the row of the stand-in pixels in every print of a take, how the words shown to the walker are counted and what is not measured behind them (TX-10, point 1)', async () => {
    const path = join(folder, 'words-line.json');
    const made = await run(pageOf(), { recordPath: path });
    const { lines } = await runTexelsTake({ flags: { texels: true, take: 'whole', record: true }, config: small, capture: {}, recordPath: path });
    // The line as the lead took it, letter for letter (TX-9, row 4 (i), built on the word of TX-10, point 1).
    const line = 'texels take: STATED (the lead\'s rulings TX-7, point 3, and TX-9, row 2, of Dec 14, 2026): the words shown to the walker are counted in a row of their own, of no pattern, named and let through, only on a site whose commit holds that row. A record does not say whether its site held it: read the commit named above. On a site without it each sheet of words is counted among the stand-in pixels. The whole sheet of a line of words is counted, its clear parts with its letters: what stands behind a sheet is not measured in those pixels.';
    expect(line.endsWith(WORDS_LIMIT)).toBe(true);
    for (const print of [made.lines, lines]) {
      // Once, and straight after the row of the stand-in pixels: a run that draws and a print from the record alike.
      expect(print.filter((row) => row === line)).toHaveLength(1);
      expect(print[print.indexOf(line) - 1]).toMatch(/^texels take: over the \d+ frames read: stand-in pixels in \d+ frames/);
      // The commit it sends the reader to stands above it.
      expect(print.slice(0, print.indexOf(line)).some((row) => row.includes('on the site of commit'))).toBe(true);
    }
  });

  it('gives a held thing at arm\'s length as well: its lowest frame once more, with the word of the set distance', async () => {
    const page = pageOf({ third: 'hands.lantern' });
    const { lines, record } = await run(page, { recordPath: join(folder, 'held.json') });
    // The eleven frames of the two passes, then the lantern's lowest frame once more.
    expect(page.drawn).toEqual([0, 10, 20, 8, 9, 11, 12, 18, 19, 21, 22, 20]);
    expect(page.words).toEqual([`held:${config.quality.measures.texelsHeldAtM}`]);
    expect(record.held).toHaveLength(1);
    expect(record.held[0]).toMatchObject({ part: 'hands.lantern', frame: 20, lowStep: stepOf(0.125), seen: true, pixels: 4, under: 0, atLeast: 0 });
    const times = focalPx(width, config.formats.captureFovDegrees) / focalPx(config.formats.sceneStill.width, config.formats.captureFovDegrees);
    expect(record.held[0].low).toBeCloseTo(numberOfStep(stepOf(1500)) * times, 9);
    const text = lines.join('\n');
    expect(text).toContain(`at arm's length (quality.measures.texelsHeldAtM: ${config.quality.measures.texelsHeldAtM} m from the eye, straight on)`);
    expect(text).toMatch(/hands\.lantern: frame 20; where the take has it [0-9.]+; at arm's length [0-9.]+; 4; 0$/m);
    // A second run draws it no more.
    const again = pageOf({ third: 'hands.lantern' });
    const two = await run(again, { recordPath: join(folder, 'held.json') });
    expect(again.drawn).toEqual([]);
    expect(two.record.held).toEqual(record.held);
    // A page that does not take the word is refused.
    await expect(run(pageOf({ third: 'hands.lantern', wordTaken: () => null }), { recordPath: join(folder, 'held-none.json') })).rejects.toThrow(/was asked for the `texels` view of frame 20 with the word "held:/);
  });

  it('--kinds draws each part\'s lowest frame alone, from the kept record, and gives each part the kinds of its mark (TX-7, point 5, way 1)', async () => {
    // The word is the one the look reads.
    expect(KINDS_WORD).toBe(TEXELS_KINDS);
    expect(heldAtOf(KINDS_WORD)).toBe(TEXELS_KINDS_ASKED);
    expect(kindsPathOf('/x/whole.json')).toBe('/x/whole.kinds.json');
    expect(kindsPathOf(recordPathOf('whole'))).toBe(rootPath('out', 'work', 'texels-take', 'whole.kinds.json'));
    const path = join(folder, 'of-kinds.json');
    await run(pageOf(), { recordPath: path });
    const before = readFileSync(path);
    // The record is of the site of commit a…; the kinds are drawn on the head of now, b….
    const head = 'b'.repeat(40);
    const kindsRun = (page, more = {}, flags = {}) => runTexelsTake({ flags: { texels: true, take: 'whole', kinds: true, ...flags }, config: small, capture: page.capture, readHead: () => head, readTake: () => take, recordPath: path, ...more });
    const page = pageOf({ commit: head });
    const { lines, kinds, record } = await kindsRun(page);
    // The wall is lowest at frame 11 and the post at frame 20: those two alone are drawn, each with the word.
    expect(page.drawn).toEqual([11, 20]);
    expect(page.words).toEqual(['kinds', 'kinds']);
    expect(page.session.options).toMatchObject({ mode: 'capture', tier: 'film', width, height, query: { scene: 'world' } });
    // The record is not written; what the draws read lies beside it, with the site's commit and the record's key.
    expect(readFileSync(path).equals(before)).toBe(true);
    const keptAt = kindsPathOf(path);
    expect(JSON.parse(readFileSync(keptAt, 'utf8'))).toEqual(kinds);
    expect(kinds.key).toEqual({ commit: head, of: record.key });
    expect(Object.keys(kinds.frames)).toEqual(['11', '20']);
    // Every pixel of these small frames is under the bar at the format.
    expect(kinds.frames[11]).toEqual({ differ: 0, parts: [['post', 4, 4, [[4, 4, 4]]], ['wall', 8, 8, [[1, 6, 6], [3, 2, 2]]]] });
    const text = lines.join('\n');
    expect(lines.every((line) => line.startsWith('texels take kinds: '))).toBe(true);
    expect(lines[0]).toContain(`of the site of commit ${'a'.repeat(40)}): its frames are not drawn again and it is not written. The lowest frames of 2 of its 2 parts are 2 frames; each is drawn three times on the site of commit ${head}, at the film tier, ${width}x${height}`);
    expect(lines[0]).toContain('2 frames drawn in this run in');
    expect(lines[0]).toContain('0 kept from an earlier run of the same site and record');
    expect(lines[0]).toContain('This is no gate and gives no pass line.');
    TEXEL_KINDS.forEach((name, i) => expect(lines).toContain(`texels take kinds:   kind ${i}: ${name}`));
    expect(text).toContain('are not of one class: 0 over the 2 frames');
    expect(text).toContain('2 of 2 parts hold there the pixels and the count under the bar that the record holds.');
    expect(lines).toContain(`texels take kinds:   kind 1, ${TEXEL_KINDS[1]}: 6; 6; 1`);
    expect(lines).toContain(`texels take kinds:   kind 3, ${TEXEL_KINDS[3]}: 2; 2; 1`);
    expect(lines).toContain(`texels take kinds:   kind 4, ${TEXEL_KINDS[4]}: 4; 4; 1`);
    // The sum over pass 1 (frames 0, 10, 20): the wall 24 under the bar, the post 12. The wall is of two kinds.
    expect(text).toContain('36 of 36 part pixels under the bar over 3 frames');
    expect(lines).toContain(`texels take kinds:   given. kind 4, ${TEXEL_KINDS[4]}: 12; 33.33 in 100; 12; 1`);
    expect(lines).toContain('texels take kinds:   given. parts of more than one kind: 24; 66.66 in 100; 24; 1');
    expect(lines).toContain('texels take kinds:   half 1. wall: 24; frame 11; kind 1: 6, 6; kind 3: 2, 2; over the frames drawn: kinds 1, 3');
    expect(lines).toContain('texels take kinds:   1. post: frame 20; kind 4: 4, 4');
    expect(lines).toContain('texels take kinds:   2. wall: frame 11; kind 1: 6, 6; kind 3: 2, 2');
    expect(lines.at(-1)).toContain('apart from the record');
    // Over the frames drawn, a part's kinds summed.
    const over = kindsOver(kinds.frames);
    expect([...over.get('wall').kinds.entries()]).toEqual([[1, { pixels: 12, under: 12 }], [3, { pixels: 4, under: 4 }]]);
    expect(over.get('post')).toMatchObject({ frames: 2 });
    // A second run of the same site and record draws no frame again and says the same of each part.
    const again = pageOf({ commit: head });
    const two = await kindsRun(again);
    expect(again.drawn).toEqual([]);
    expect(two.lines[0]).toContain('0 frames drawn in this run');
    expect(two.lines[0]).toContain('2 kept from an earlier run of the same site and record');
    expect(two.lines.slice(1, -1)).toEqual(lines.slice(1, -1));
    // Where the record holds other pixels of a part at its lowest frame than this run reads, the print names the part.
    const moved = JSON.parse(before.toString('utf8'));
    moved.frames[11].parts = moved.frames[11].parts.map((row) => (row[0] === 'wall' ? [row[0], row[1], 7, 7, row[4]] : row));
    writeFileSync(join(folder, 'moved.json'), JSON.stringify(moved));
    const other = await kindsRun(pageOf({ commit: head }), { recordPath: join(folder, 'moved.json') });
    expect(other.lines.join('\n')).toContain('1 of 2 parts hold there the pixels and the count under the bar that the record holds; 1 do not');
    expect(other.lines).toContain('texels take kinds:   other. wall: frame 11; 7, 7; 8, 8');
    // What it cannot read truly it refuses.
    await expect(kindsRun(pageOf({ commit: head }), {}, { record: true })).rejects.toThrow(/--kinds reads the kept record and draws each part's lowest frame alone: it goes with neither --record .* nor --fresh/);
    await expect(kindsRun(pageOf({ commit: head }), {}, { fresh: true })).rejects.toThrow(/it goes with neither --record/);
    await expect(kindsRun(pageOf({ commit: head }), {}, { kinds: 'x' })).rejects.toThrow(/--kinds takes no word/);
    await expect(kindsRun(pageOf({ commit: head }), { recordPath: join(folder, 'no-such.json') })).rejects.toThrow(/There is no record at .*no-such\.json/);
    await expect(kindsRun(pageOf({ commit: head }), { readTake: () => Buffer.from(JSON.stringify({ take: { preset: 'q', seed: 2, inputs: [], frames } })) })).rejects.toThrow(/is not the take the record at .* is of \(sha256 [0-9a-f]{64}\)\. Nothing was drawn\./);
    await expect(kindsRun(pageOf({ commit: head }), { readTake: () => null })).rejects.toThrow(/There is no take at/);
    await expect(kindsRun(pageOf({ commit: 'c'.repeat(40) }), { kindsPath: join(folder, 'k1.json') })).rejects.toThrow(/nothing was drawn: dist\/ was built from the commit c{40}/);
    await expect(kindsRun(pageOf({ commit: head, built: ['ids'] }), { kindsPath: join(folder, 'k2.json') })).rejects.toThrow(/draws no `texels` view/);
    await expect(kindsRun(pageOf({ commit: head, wordTaken: () => null }), { kindsPath: join(folder, 'k3.json') })).rejects.toThrow(/was asked for the `texels` view of frame 11 with the word "kinds"/);
    expect(readFileSync(path).equals(before)).toBe(true);
  });

  it('passes the door between the load and the first draw and behind each draw, and where the door says no gives its one line, which names the frame, and leaves no record (TX-25)', async () => {
    // A hand at the head once the take is loaded: the door's no before any frame, and no frame is drawn.
    const atLoad = pageOf({ handAtHead: (index) => index === null });
    const pathLoad = join(folder, 'door-load.json');
    const noLoad = await run(atLoad, { recordPath: pathLoad }).catch((error) => error);
    expect(noLoad).toBeInstanceOf(HandsAtHead);
    expect(noLoad.frame).toBe(null);
    expect(noLoad.message).toMatch(/^the hands stand at the head and hide the place, so nothing is drawn or recorded of the preset "p"\. After the take is loaded the page gives the hand "main"/);
    expect(atLoad.drawn).toEqual([]);
    expect(existsSync(pathLoad)).toBe(false);
    // A preset the page says is not built: the door's other no, with the page's line, before any frame.
    const notBuilt = pageOf({ presetLacks: 'No floor is laid under it.' });
    const noPreset = await run(notBuilt, { recordPath: pathLoad }).catch((error) => error);
    expect(noPreset).toBeInstanceOf(PresetNotBuilt);
    expect(noPreset.message).toBe('the preset "p" is not built, so nothing is drawn or recorded of it. No floor is laid under it.');
    expect(notBuilt.drawn).toEqual([]);
    expect(existsSync(pathLoad)).toBe(false);
    // A hand at the head at a later frame, though the load and the first frame are clear: one line that names the
    // frame; the frame is drawn and not read, no frame is drawn after it, and no record stands.
    const later = pageOf({ handAtHead: (index) => index === 10 });
    const pathLater = join(folder, 'door-later.json');
    const noLater = await run(later, { recordPath: pathLater }).catch((error) => error);
    expect(noLater).toBeInstanceOf(HandsAtHead);
    expect(noLater.frame).toBe(10);
    expect(noLater.message).toMatch(/^the hands stand at the head and hide the place, so nothing is drawn or recorded of the preset "p"\. At frame 10 of the take the page gives the hand "main"/);
    expect(noLater.message).not.toContain('\n');
    expect(later.drawn).toEqual([0, 10]);
    expect(existsSync(pathLater)).toBe(false);
    // What the run wrote before the frame is removed: a take of 300 frames, each one read, keeps its record at the
    // 100th frame drawn; the door says no at frame 150.
    const long = Buffer.from(JSON.stringify({ take: { preset: 'p', seed: 1, inputs: [], frames: 300 } }));
    const each = { ...small, quality: { ...small.quality, measures: { ...small.quality.measures, texelsTakeEveryFrames: 1 } } };
    const pathLong = join(folder, 'door-long.json');
    const said = [];
    const wrote = pageOf({ handAtHead: (index) => index === 150 });
    const noLong = await run(wrote, { config: each, readTake: () => long, recordPath: pathLong, say: (line) => { said.push([line, existsSync(pathLong)]); } }).catch((error) => error);
    expect(noLong).toBeInstanceOf(HandsAtHead);
    expect(noLong.frame).toBe(150);
    expect(said).toHaveLength(1);
    expect(said[0][1]).toBe(true);
    expect(wrote.drawn).toHaveLength(151);
    expect(existsSync(pathLong)).toBe(false);
    expect(existsSync(`${pathLong}.part`)).toBe(false);
    // What the run went on from is removed as well: a whole record of the same site and take, then the door's no.
    const pathOn = join(folder, 'door-on.json');
    await run(pageOf(), { recordPath: pathOn });
    expect(existsSync(pathOn)).toBe(true);
    const on = pageOf({ handAtHead: (index) => index === null });
    await expect(run(on, { recordPath: pathOn })).rejects.toBeInstanceOf(HandsAtHead);
    expect(on.drawn).toEqual([]);
    expect(existsSync(pathOn)).toBe(false);
    // A record of another site is not this run's: the door's no leaves it as it lay.
    await run(pageOf(), { recordPath: pathOn });
    const before = readFileSync(pathOn);
    await expect(run(pageOf({ commit: 'b'.repeat(40), handAtHead: (index) => index === null }), { recordPath: pathOn, readHead: () => 'b'.repeat(40) })).rejects.toBeInstanceOf(HandsAtHead);
    expect(readFileSync(pathOn).equals(before)).toBe(true);
    // The kinds run takes the same door: at the load, and behind each draw of each part's lowest frame.
    const pathKinds = join(folder, 'door-on.kinds.json');
    const kindsOf = (page) => runTexelsTake({ flags: { texels: true, take: 'whole', kinds: true }, config: small, capture: page.capture, readHead: () => 'a'.repeat(40), readTake: () => take, recordPath: pathOn, kindsPath: pathKinds });
    const kindsLoad = pageOf({ handAtHead: (index) => index === null });
    await expect(kindsOf(kindsLoad)).rejects.toBeInstanceOf(HandsAtHead);
    expect(kindsLoad.drawn).toEqual([]);
    const kindsLater = pageOf({ handAtHead: (index) => index === 20 });
    const noKinds = await kindsOf(kindsLater).catch((error) => error);
    expect(noKinds).toBeInstanceOf(HandsAtHead);
    expect(noKinds.message).toMatch(/At frame 20 of the take the page gives the hand "main"/);
    expect(kindsLater.drawn).toEqual([11, 20]);
    expect(existsSync(pathKinds)).toBe(false);
    // The record the kinds run reads is not its own, and stands.
    expect(readFileSync(pathOn).equals(before)).toBe(true);
    // The pixels read behind the door are those of the draw: a draw whose sum is another is refused.
    await expect(run(pageOf({ sumOf: () => '0'.repeat(64) }), { recordPath: join(folder, 'door-sum.json') })).rejects.toThrow(/The pixels the page hands on after the `texels` draw of frame 0 are not those of that draw/);
  });

  it('removes on the door\'s no the kinds a run went on from, and on a preset that is not built the record a run went on from; kinds of another site stand (TX-26, point 3)', async () => {
    const path = join(folder, 'gap.json');
    const pathKinds = join(folder, 'gap.kinds.json');
    const kindsOf = (page, head = 'a'.repeat(40)) => runTexelsTake({ flags: { texels: true, take: 'whole', kinds: true }, config: small, capture: page.capture, readHead: () => head, readTake: () => take, recordPath: path, kindsPath: pathKinds });
    await run(pageOf(), { recordPath: path });
    const record = readFileSync(path);
    // A whole kinds run keeps its file; a second run of the same site and record goes on from it. A hand at the head
    // once the take is loaded: the door's no before any frame, and the kinds that run went on from are removed.
    await kindsOf(pageOf());
    expect(existsSync(pathKinds)).toBe(true);
    const atLoad = pageOf({ handAtHead: (index) => index === null });
    const noLoad = await kindsOf(atLoad).catch((error) => error);
    expect(noLoad).toBeInstanceOf(HandsAtHead);
    expect(noLoad.frame).toBe(null);
    expect(atLoad.drawn).toEqual([]);
    expect(existsSync(pathKinds)).toBe(false);
    expect(existsSync(`${pathKinds}.part`)).toBe(false);
    // The door's other no removes them the same way: a preset the page says is not built.
    await kindsOf(pageOf());
    expect(existsSync(pathKinds)).toBe(true);
    const notBuilt = pageOf({ presetLacks: 'No floor is laid under it.' });
    await expect(kindsOf(notBuilt)).rejects.toBeInstanceOf(PresetNotBuilt);
    expect(notBuilt.drawn).toEqual([]);
    expect(existsSync(pathKinds)).toBe(false);
    // Kinds of another site are not this run's: the door's no leaves them as they lay.
    await kindsOf(pageOf());
    const kinds = readFileSync(pathKinds);
    const other = 'b'.repeat(40);
    await expect(kindsOf(pageOf({ commit: other, handAtHead: (index) => index === null }), other)).rejects.toBeInstanceOf(HandsAtHead);
    expect(readFileSync(pathKinds).equals(kinds)).toBe(true);
    expect(existsSync(pathKinds)).toBe(true);
    // An error that is not the door's removes nothing, though the kinds are this run's: a page that loads the take
    // with another count of frames, behind the door.
    const short = pageOf();
    await expect(kindsOf({ capture: { ...short.capture, loadTake: async (session, t) => ({ ...(await short.capture.loadTake(session, t)), frames: 1 }) } })).rejects.toThrow(/The page loaded the take with 1 frames, and the record names 30/);
    expect(readFileSync(pathKinds).equals(kinds)).toBe(true);
    // The record the kinds runs read is not theirs, and stands through each of them.
    expect(readFileSync(path).equals(record)).toBe(true);
    // The run over the take: a record gone on from is removed where the page says the preset is not built.
    await expect(run(pageOf({ presetLacks: 'No floor is laid under it.' }), { recordPath: path })).rejects.toBeInstanceOf(PresetNotBuilt);
    expect(existsSync(path)).toBe(false);
  });

  it('refuses loudly what it cannot read truly', async () => {
    expect(TAKE_FLAGS).toEqual(['texels', 'take', 'tier', 'fresh', 'record', 'kinds']);
    await expect(run(pageOf(), { readTake: () => null })).rejects.toThrow(/There is no take at .*whole\.take\.json\. Make it first: npm run perform -- --take whole/);
    await expect(run(pageOf({ commit: 'c'.repeat(40) }))).rejects.toThrow(/nothing was drawn: dist\/ was built from the commit c{40}/);
    await expect(run(pageOf({ built: ['ids'] }))).rejects.toThrow(/draws no `texels` view/);
    await expect(run(pageOf({ partsAfterIds: ['wall'] }), { recordPath: join(folder, 'other.json') })).rejects.toThrow(/list of parts after the texels draw of frame 0 is not its list after the ids draw/);
    await expect(runTexelsTake({ flags: { texels: true, take: 'whole', still: 'x' }, config: small, capture: pageOf().capture, readTake: () => take })).rejects.toThrow(/does not know --still/);
    await expect(runTexelsTake({ flags: { texels: true, take: true }, config: small, capture: pageOf().capture, readTake: () => take })).rejects.toThrow(/Give --texels --take/);
    await expect(runTexelsTake({ flags: { texels: true, take: 'whole' }, config, capture: pageOf().capture, readHead: () => 'a'.repeat(40), readTake: () => Buffer.from('{"take":{}}'), recordPath: join(folder, 'none.json') })).rejects.toThrow(/holds no take with a count of frames/);
  });
});
