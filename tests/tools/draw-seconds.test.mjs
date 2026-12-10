// The seconds of a draw and their two parts (the lead's word of Dec 10, 2026, 5:13 AM MT; tools/lib/capture.mjs, the
// comment at its head): `pageDrawSeconds`, the page's call `frame` or `still` whole by the page's own clock (going to
// the tick, the wait for the models, the draw and the read of the pixels off the graphics card), and
// `handBackSeconds`, the rest of `seconds` (the pixels packed as a text, and the answer's way to node).
// No page is opened and nothing of the world is drawn: the page is a stand-in of this test's own, its frames are
// made by code, and the tool's own lines for the page are run in node against it, as tests/core/capture-lib.test.mjs
// runs them. The library is read as a whole (`capture`), so that on a tree from before this work every case is red
// by itself, and none by a name that cannot be loaded.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import * as capture from '../../tools/lib/capture.mjs';
import { runStill } from '../../tools/still.mjs';

const config = readConfig();
const scratch = rootPath('out', 'work', 'scratch', 'draw-seconds-test');
beforeEach(() => rmSync(scratch, { recursive: true, force: true }));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const unit = Object.keys(config.units)[0];
const RESTING = { tick: 0, walker: { head: { p: [1.5, 0.95, 49] }, hands: { main: { p: [1.7, 0.7, 48.6] }, other: { p: [1.3, 0.7, 48.6] } } } };
const WIDTH = 8;
const HEIGHT = 4;
/** A frame made by code: 8 by 4 pixels of 8-bit RGB, each byte from its place. */
const FRAME = Buffer.from(Array.from({ length: WIDTH * HEIGHT * 3 }, (_, i) => (i * 7) % 256));

// THE BOUND, and why. The record rounds `seconds` and each of its two parts to three places, each by itself. As they
// are handed on (not rounded) the parts sum to the whole, since the second is what is left of it: there the bound is
// that of the numbers themselves, SUM_AS_HANDED_ON. In the record each of the three is off by at most 0.0005 and
// each is a whole count of thousandths, so the two parts miss `seconds` by at most one thousandth: 0.001 s.
const BOUND_IN_RECORD = 0.001;
const SUM_AS_HANDED_ON = 1e-9;
const wholeThousandths = (s) => Math.abs(s * 1000 - Math.round(s * 1000)) < 1e-6;

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
/** Keeps the thread for `ms` milliseconds: work that no wait gives away, as the packing of pixels is. */
const work = (ms) => { const until = performance.now() + ms; while (performance.now() < until); };

/**
 * A page of this test's own. `drawMs`: how long its `frame` or `still` takes; `packMs`: how long its `pixels()`
 * keeps the thread; `wayMs`: how long the answer is under way to node after the tool's lines have ended.
 * Its `evaluate` runs the tool's own lines for the page where they ask for the pixels, as a browser would, with what
 * goes in carried by value; every other ask is answered with the state or the list, as the stand-ins of the other tests do.
 * `runs: false` makes it a page that answers a draw without running the tool's lines, as those stand-ins do.
 */
function pageOf({ drawMs = 0, packMs = 0, wayMs = 0, runs = true, record = { kind: 'frame', index: 0, tick: 0, samples: 1, standIn: true, listOf: 'opening' } } = {}) {
  const calls = [];
  const showcase = {
    frame: async (...a) => { calls.push(['frame', a]); if (drawMs) await wait(drawMs); },
    still: async (...a) => { calls.push(['still', a]); if (drawMs) await wait(drawMs); },
    setFormat: () => undefined, setTier: () => undefined, setDiagnostic: () => undefined,
    pixels: () => { calls.push(['pixels', []]); if (packMs) work(packMs); return { base64: FRAME.toString('base64'), width: WIDTH, height: HEIGHT, record }; },
  };
  const evaluate = async (run, arg) => {
    const text = String(run);
    if (/testscene\?\.parts/.test(text)) return [];
    if (!/\.pixels\(\)/.test(text) && !/setFormat/.test(text)) return RESTING;
    if (!runs) return /\.pixels\(\)/.test(text) ? { base64: FRAME.toString('base64'), width: WIDTH, height: HEIGHT, record } : undefined;
    const had = Object.getOwnPropertyDescriptor(globalThis, 'window');
    globalThis.window = { showcase };
    let answer;
    try {
      answer = await run(arg === undefined ? undefined : JSON.parse(JSON.stringify(arg)));
    } finally {
      if (had) Object.defineProperty(globalThis, 'window', had); else delete globalThis.window;
    }
    if (wayMs && /\.pixels\(\)/.test(text)) await wait(wayMs);
    return answer;
  };
  return { calls, session: { page: { evaluate } } };
}

describe('the two parts of the seconds of a draw', () => {
  it('are the page\'s call whole and the rest of the seconds; both null, never 0 and never NaN, where the page\'s time is no time', () => {
    expect(capture.partsOfSeconds(81.706, 80000)).toEqual({ pageDrawSeconds: 80, handBackSeconds: expect.closeTo(1.706, 9) });
    expect(capture.partsOfSeconds(0.25, 0)).toEqual({ pageDrawSeconds: 0, handBackSeconds: 0.25 });
    for (const none of [undefined, null, NaN, Infinity, -Infinity, -1, '12', {}, true]) {
      const parts = capture.partsOfSeconds(0.25, none);
      expect(parts, String(none)).toEqual({ pageDrawSeconds: null, handBackSeconds: null });
      expect(Object.keys(parts)).toEqual(['pageDrawSeconds', 'handBackSeconds']);
    }
  });

  it('come with every frame and every still drawn through the tool\'s own lines, and sum to the seconds as they are handed on', async () => {
    for (const draw of ['frame', 'still']) {
      const page = pageOf();
      const drawn = draw === 'frame' ? await capture.drawFrame(page.session, 0) : await capture.drawStill(page.session, { view: 'a.test', tier: 'rough', width: WIDTH, height: HEIGHT });
      expect(typeof drawn.seconds, draw).toBe('number');
      expect(typeof drawn.pageDrawSeconds, draw).toBe('number');
      expect(typeof drawn.handBackSeconds, draw).toBe('number');
      expect(drawn.pageDrawSeconds, draw).toBeGreaterThanOrEqual(0);
      expect(Math.abs(drawn.pageDrawSeconds + drawn.handBackSeconds - drawn.seconds), draw).toBeLessThanOrEqual(SUM_AS_HANDED_ON);
      // The page is asked as before: its draw, then its pixels, once each; and the picture is the frame made by code.
      expect(page.calls.map((c) => c[0]), draw).toEqual([draw, 'pixels']);
      expect(drawn.pixelSha256, draw).toBe(capture.sha256(FRAME));
      expect(drawn.sha256, draw).toBe(capture.sha256(capture.encodePng(FRAME, WIDTH, HEIGHT)));
      expect([drawn.width, drawn.height], draw).toEqual([WIDTH, HEIGHT]);
      // The page's time goes into the two parts and nowhere else: not into the page's record, and under no key of its own.
      expect(drawn.record, draw).toEqual({ kind: 'frame', index: 0, tick: 0, samples: 1, standIn: true, listOf: 'opening' });
      expect(Object.keys(drawn).sort(), draw).toEqual(['handBackSeconds', 'height', 'pageDrawSeconds', 'pixelSha256', 'png', 'record', 'seconds', 'sha256', 'width']);
    }
  });

  it('put the time of the page\'s call on the draw\'s side, and the packing of the pixels and the answer\'s way on the hand-back\'s', async () => {
    // A slow draw and nothing after it: the time is the draw's.
    const slowDraw = await capture.drawFrame(pageOf({ drawMs: 150 }).session, 0);
    expect(slowDraw.pageDrawSeconds).toBeGreaterThanOrEqual(0.14);
    expect(slowDraw.handBackSeconds).toBeLessThan(0.1);
    // A draw that takes no time and a slow packing: the time is the hand-back's, and the page's clock has stopped before it.
    const slowPack = await capture.drawFrame(pageOf({ packMs: 150 }).session, 0);
    expect(slowPack.handBackSeconds).toBeGreaterThanOrEqual(0.14);
    expect(slowPack.pageDrawSeconds).toBeLessThan(0.1);
    // A draw and a packing that take no time, and a slow way to node: the hand-back's too, by the tool's clock.
    const slowWay = await capture.drawStill(pageOf({ wayMs: 150 }).session, { view: 'a.test' });
    expect(slowWay.handBackSeconds).toBeGreaterThanOrEqual(0.14);
    expect(slowWay.pageDrawSeconds).toBeLessThan(0.1);
    for (const drawn of [slowDraw, slowPack, slowWay]) {
      expect(drawn.seconds).toBeGreaterThanOrEqual(0.14);
      expect(Math.abs(drawn.pageDrawSeconds + drawn.handBackSeconds - drawn.seconds)).toBeLessThanOrEqual(SUM_AS_HANDED_ON);
    }
  });

  it('give the slowed side the time whole and the other side none, to the millionth of a second, under a clock of this test\'s own that stands behind both clocks the tool reads', async () => {
    // The case before holds this by the wall clock, under a bound; this one holds it exactly, beside it. ONE made
    // clock stands behind the page's `performance.now` and node's `process.hrtime.bigint`, and time passes on it only
    // where the page below says so: at its draw, at its packing, on its answer's way. Under it no time of the wall
    // clock is read and nothing is waited for. Both clocks are put back as they were, also where a draw fails.
    let ms = 5000;
    const standIn = (on, key, value) => {
      const was = Object.getOwnPropertyDescriptor(on, key);
      Object.defineProperty(on, key, { value, configurable: true, writable: true, enumerable: true });
      return () => { if (was) Object.defineProperty(on, key, was); else delete on[key]; };
    };
    /** A session as pageOf's, running the tool's lines: its draw, its packing and its answer's way pass their time on the made clock. */
    const madeSessionOf = ({ drawMs = 0, packMs = 0, wayMs = 0 }) => {
      const record = { kind: 'frame', index: 0, tick: 0, samples: 1, standIn: true, listOf: 'opening' };
      const showcase = {
        frame: async () => { ms += drawMs; },
        still: async () => { ms += drawMs; },
        setFormat: () => undefined, setTier: () => undefined, setDiagnostic: () => undefined,
        pixels: () => { ms += packMs; return { base64: FRAME.toString('base64'), width: WIDTH, height: HEIGHT, record }; },
      };
      const evaluate = async (run, arg) => {
        const text = String(run);
        if (/testscene\?\.parts/.test(text)) return [];
        if (!/\.pixels\(\)/.test(text) && !/setFormat/.test(text)) return RESTING;
        const had = Object.getOwnPropertyDescriptor(globalThis, 'window');
        globalThis.window = { showcase };
        let answer;
        try {
          answer = await run(arg === undefined ? undefined : JSON.parse(JSON.stringify(arg)));
        } finally {
          if (had) Object.defineProperty(globalThis, 'window', had); else delete globalThis.window;
        }
        if (/\.pixels\(\)/.test(text)) ms += wayMs;
        return answer;
      };
      return { page: { evaluate } };
    };
    const machines = [performance.now, process.hrtime.bigint];
    const putBack = [standIn(performance, 'now', () => ms), standIn(process.hrtime, 'bigint', () => BigInt(Math.round(ms * 1e6)))];
    let drawn;
    try {
      drawn = {
        // The same three draws as the case before, and one more in which each of the three takes its own time.
        slowDraw: await capture.drawFrame(madeSessionOf({ drawMs: 150 }), 0),
        slowPack: await capture.drawFrame(madeSessionOf({ packMs: 150 }), 0),
        slowWay: await capture.drawStill(madeSessionOf({ wayMs: 150 }), { view: 'a.test' }),
        each: await capture.drawFrame(madeSessionOf({ drawMs: 60, packMs: 30, wayMs: 20 }), 0),
      };
    } finally {
      for (const back of putBack) back();
    }
    // The clocks are the machine's own again.
    expect([performance.now, process.hrtime.bigint]).toEqual(machines);
    expect(Object.hasOwn(performance, 'now')).toBe(false);
    /** [seconds, pageDrawSeconds, handBackSeconds], each to the millionth of a second. */
    const figures = (d) => [d.seconds, d.pageDrawSeconds, d.handBackSeconds].map((s) => Math.round(s * 1e6) / 1e6 + 0);
    // A slow draw: the whole is the draw's, and the hand-back holds nothing of it.
    expect(figures(drawn.slowDraw)).toEqual([0.15, 0.15, 0]);
    // A slow packing: the whole is the hand-back's, and the page's call holds nothing of it: its clock has stopped before the packing.
    expect(figures(drawn.slowPack)).toEqual([0.15, 0, 0.15]);
    // A slow way to node: the hand-back's too, and the page's call holds nothing of it.
    expect(figures(drawn.slowWay)).toEqual([0.15, 0, 0.15]);
    // Each its own: the draw's 60 ms on the one side, the packing's 30 and the way's 20 on the other.
    expect(figures(drawn.each)).toEqual([0.11, 0.06, 0.05]);
  });

  it('are both null, and the seconds stand, where the page answers a draw without running the tool\'s lines (the stand-ins of the other tests)', async () => {
    const drawn = await capture.drawFrame(pageOf({ runs: false }).session, 0);
    expect(typeof drawn.seconds).toBe('number');
    expect(drawn.pageDrawSeconds).toBe(null);
    expect(drawn.handBackSeconds).toBe(null);
    expect(drawn.pixelSha256).toBe(capture.sha256(FRAME));
  });
});

/** A capture module for the still tool: the tool's own drawFrame, recordOf and writeOut, over a page of this test's own. `drawFrame` in its place where a test hands one in. */
function moduleOf(page, drawFrame = capture.drawFrame) {
  return {
    async openShowcase({ width, height }) {
      return {
        ...page.session, scene: WORLD_ADDRESS.scene, width, height, loadSeconds: 0, browser: 'no browser: a stand-in of this test',
        info: { hashes: {}, versions: {}, graphics: {}, seed: config.seed, scene: { name: WORLD_ADDRESS.scene }, standIns: [], presets: [START_PRESET, ...Object.keys(config.units)].map((name) => ({ name })), world: { drawn: true, state: true, drawings: [], reachedBy: { world: 'scene=world', testscene: 'scene=testscene' } } },
        async close() {},
      };
    },
    async loadTake(session, take) { return { id: 'c'.repeat(64), preset: take.preset, presetBuilt: true, presetLacks: null, seed: config.seed, inputs: 0, inputsHandled: 0, frames: take.frames ?? null, standIn: true, scene: session.scene }; },
    drawFrame,
    async drawStill() { throw new Error('a frame is asked for, never a still of a view'); },
    recordOf: capture.recordOf,
    standInTake: capture.standInTake,
    writeOut(file, data) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, data); return file; },
  };
}
async function stillOf(module) {
  const said = [];
  const made = await runStill({ flags: { out: join(scratch, 'still.png'), scene: WORLD_ADDRESS.scene, preset: unit, tier: 'rough', width: WIDTH, height: HEIGHT }, config, capture: module, say: (line) => said.push(line) });
  return { made, said, kept: JSON.parse(readFileSync(join(scratch, 'still.json'), 'utf8')), text: readFileSync(join(scratch, 'still.json'), 'utf8') };
}
/** A draw as the tool's own hands it on, with the three times a test names. */
const drawnWith = (times) => async () => ({ png: capture.encodePng(FRAME, WIDTH, HEIGHT), sha256: 'a'.repeat(64), pixelSha256: 'b'.repeat(64), width: WIDTH, height: HEIGHT, record: { kind: 'frame', index: 0, tick: 0, samples: 1, standIn: true, listOf: 'opening' }, ...times });

describe('the record of a still, and the two parts of its seconds', () => {
  it('names the two parts beside `seconds`, each in seconds to three places, and they come to `seconds` within 0.001', async () => {
    const { made, said, kept } = await stillOf(moduleOf(pageOf({ drawMs: 60, packMs: 30, wayMs: 30 })));
    for (const record of [made.record, kept]) {
      expect(Object.keys(record)).toEqual(expect.arrayContaining(['seconds', 'pageDrawSeconds', 'handBackSeconds', 'loadSeconds']));
      for (const key of ['seconds', 'pageDrawSeconds', 'handBackSeconds']) {
        expect(typeof record[key], key).toBe('number');
        expect(wholeThousandths(record[key]), key).toBe(true);
      }
      expect(Math.abs(record.pageDrawSeconds + record.handBackSeconds - record.seconds)).toBeLessThanOrEqual(BOUND_IN_RECORD + SUM_AS_HANDED_ON);
      expect(record.pageDrawSeconds).toBeGreaterThanOrEqual(0.05);
      expect(record.handBackSeconds).toBeGreaterThanOrEqual(0.05);
    }
    expect(kept).toEqual(JSON.parse(JSON.stringify(made.record)));
    // The tool says the two parts in one line of their own, with what each holds, after the line of the seconds, which stays.
    const line = said.find((l) => /^ {2}of the /.test(l));
    expect(line).toBe(`  of the ${kept.seconds.toFixed(3)} s to draw: ${kept.pageDrawSeconds.toFixed(3)} s the page's own call (to the tick, the models, the draw, the read of the pixels off the graphics card), ${kept.handBackSeconds.toFixed(3)} s the hand-back (the pixels packed as a text, and the answer's way to node)`);
    expect(said.filter((l) => / s to draw, /.test(l))).toHaveLength(1);
  });

  it('rounds each of the three by itself: the figures of a draw as handed on, to the thousandth, and the bound is reached and not passed', async () => {
    // 80.1236 + 1.5828 = 81.7064: the parts round up, the whole rounds down, and the record's parts come to 0.001 more.
    const { kept } = await stillOf(moduleOf(pageOf(), drawnWith({ seconds: 81.7064, pageDrawSeconds: 80.1236, handBackSeconds: 1.5828 })));
    expect([kept.seconds, kept.pageDrawSeconds, kept.handBackSeconds]).toEqual([81.706, 80.124, 1.583]);
    expect(Math.abs(kept.pageDrawSeconds + kept.handBackSeconds - kept.seconds)).toBeLessThanOrEqual(BOUND_IN_RECORD + SUM_AS_HANDED_ON);
    // A hand-back that the two clocks bring out a hair under nothing is written as 0, not as -0 and not as a time below 0.
    const hair = await stillOf(moduleOf(pageOf(), drawnWith({ seconds: 2, pageDrawSeconds: 2.0001, handBackSeconds: -0.0001 })));
    expect([hair.kept.seconds, hair.kept.pageDrawSeconds, hair.kept.handBackSeconds]).toEqual([2, 2, 0]);
    expect(Object.is(hair.made.record.handBackSeconds, 0)).toBe(true);
  });

  it('writes both parts as null, never 0, never NaN and never left out, where the draw comes with no time of the page\'s call; `seconds` stands and no line of the parts is said', async () => {
    // A capture module that hands on a draw with `seconds` alone, as the stand-ins of the tests that stand today do (seconds: 0).
    const bare = await stillOf(moduleOf(pageOf(), drawnWith({ seconds: 0 })));
    // The tool's own drawFrame over a page that answers without running the tool's lines.
    const unrun = await stillOf(moduleOf(pageOf({ runs: false })));
    // A draw whose parts are no times.
    const wrong = await stillOf(moduleOf(pageOf(), drawnWith({ seconds: 1.5, pageDrawSeconds: NaN, handBackSeconds: Infinity })));
    for (const [name, { made, said, kept, text }] of Object.entries({ bare, unrun, wrong })) {
      for (const record of [made.record, kept]) {
        expect(Object.keys(record), name).toEqual(expect.arrayContaining(['pageDrawSeconds', 'handBackSeconds']));
        expect(record.pageDrawSeconds, name).toBe(null);
        expect(record.handBackSeconds, name).toBe(null);
        expect(typeof record.seconds, name).toBe('number');
      }
      expect(text, name).toContain('"pageDrawSeconds": null');
      expect(text, name).toContain('"handBackSeconds": null');
      expect(text, name).not.toMatch(/NaN|Infinity/);
      expect(said.filter((l) => /^ {2}of the /.test(l)), name).toEqual([]);
      expect(said.filter((l) => / s to draw, /.test(l)), name).toHaveLength(1);
    }
    expect(bare.kept.seconds).toBe(0);
    expect(wrong.kept.seconds).toBe(1.5);
  });
});
