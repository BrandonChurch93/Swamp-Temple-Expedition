// What a frame of a session costs, measured on the headset emulator at each tier of the config (the lead's rulings
// of Dec 14 and 15, 2026: SS-10, point C5, and SS-23, point 5 (i)). On the site as it is built, in mode live, with
// the emulator (iwer, a dev dependency) put into the page by the browser's driver and asked for two eyes, as
// tests/core/controls-emulator.test.mjs does it. While the page loads its models the frames it asks for wait
// (HOLD_FRAMES below, with its reason); once it is ready they run, and the flat view and the session run in real
// time. Four measures, each read from the page's own report and never from a picture:
//   1. THE PASSES of a session's frame: info().world.device.passes.
//   2. THE DRAW CALLS AND THE TRIANGLES of a session's frame, whole and eye by eye (info().world.device.drew), beside
//      those of the flat view's frame of the same page before the session (info().lastFrame).
//   3. THE BUFFERS an eye is drawn through: their size and their count, and what each holds
//      (info().world.device.eyeBuffers).
//   4. THE TIME from one frame of a session to the next (info().world.device.frameTimes), in real time. Beside
//      it, the time of each of the flat view's first frames of the same page: no steady time of the flat view.
// Held, at each tier: the passes are the look's two; a count is said for the whole frame and for each of two eyes,
// each eye of half the window's width; the eyes' counts together are not over the whole frame's; what is drawn once
// for both eyes (the sun's shadow map) is drawn with the first, so, by the report's own word (spared.shadowDrawn):
// in a frame that drew the map the second eye draws fewer calls and fewer triangles than the first, and in a frame
// that drew none it draws the same. Asked of the frame that is measured and, at each tier, of a frame of each kind
// (the lead's ruling SS-33 of Dec 15, 2026, row 4: nothing is asked more loosely than before a session spared the
// map; the config's key engine.headsetShadowEveryFrames says in which frames the map is drawn, and the shadow key is
// set on the open page for the two kinds and set back); where no cover is laid the whole frame's counts are
// the eyes' together, count for count, and with the clock stopped two frames at rest draw the same (the reader's
// mend, SS-24 of Dec 15, 2026: the last case says at which shadow keys);
// the buffers are three of the eye's size (two of half floats, the first of them with a
// depth; one of 8 bits); the times are counted, each over nought, the least not over the mean and the mean not over
// the greatest; the flat frame says its count and the samples of its tier.
// What is measured is printed, one line a tier, for the hand-in that names it; no number of a count or of a time
// is held here, since the world's models change the counts and the machine makes the times.
// NOT held here, and not to be read from this file: how long a frame takes in a real headset (UNKNOWN). The
// emulator's time is the time of the machine the browser runs on, and this machine draws with no graphics card.
// Nor the size of a real headset's eye: the emulator's eye is half the page's window. This file draws its page
// small, takes no picture and opens none. A page whose graphics context the machine lost is taken once more, and
// no third time (tests/hands/once-more.mjs).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { SESSION_PASSES_LOOK } from '../../src/core/standins.ts';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-core-session-measures', 'dist');
/** How long the build may take, one case, and one wait on the page inside a case: the file's own bounds, no numbers of the world. A frame of the flat view at the heaviest tier takes about a minute on a machine with no graphics card. */
const BUILD_MS = 600000;
const TEST_MS = 1800000;
const WAIT_MS = 900000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 4;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** An eye of the emulator asked for two: half the window's width, and its height. */
const EYE = { width: small.width / 2, height: small.height };
/** How many times from frame to frame of the session a case waits for: the file's own number. */
const TIMES = 3;
/** Over how many frames of the flat view their time is read, after the first: the file's own number. */
const FLAT_FRAMES = 2;
/** How often the page is asked while real time runs, in milliseconds: the file's own number. */
const ASK_MS = 250;
/** The tiers of the config, by their names: every key of `tiers` that names samples. */
const TIERS = Object.keys(config.tiers).filter((name) => typeof config.tiers[name] === 'object' && typeof config.tiers[name].samples === 'number');
/** The buffers an eye of a session is drawn through where a look draws it (src/core/renderer.ts, drawEye). */
const BUFFERS = [
  { name: 'scene', holds: 'half floats', depth: true },
  { name: 'accum', holds: 'half floats', depth: false },
  { name: 'final', holds: '8 bits', depth: false },
];
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, BUILD_MS);

afterEach(async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
}, BUILD_MS);

afterAll(async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, BUILD_MS);

/** Whether a page's graphics context is lost. */
const lostOn = (page) => page.evaluate(() => window.contextLost === true || [...document.querySelectorAll('canvas')].some((canvas) => {
  const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
  return Boolean(gl && gl.isContextLost());
})).catch(() => null);

/** One page of the site for a case, and once more on a page of its own where the machine ended the first (../hands/once-more.mjs). */
const onAPage = (onPage) => onceMore(async (before) => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  if (!launched?.browser.isConnected()) launched = await launchBrowser();
  const opened = await openPage(launched.browser, small);
  contexts.push(opened.context);
  try {
    return await onPage(opened);
  } catch (error) {
    if (!(await lostOn(opened.page))) throw error;
    throw new Error(`${MACHINE_ENDS[1]}: page ${before + 1} of 2 at most. The failure it made: ${String(error?.message ?? error).split('\n')[0]}`, { cause: error });
  }
}, async () => undefined);

/**
 * Put into the page before any script of the site: the frames the page asks of the browser wait until
 * `window.letFramesRun()` is called, and from then on every frame is the browser's own again, the waiting ones
 * first. While the built models load, a page of the heaviest tier would draw frame after frame on a machine with no
 * graphics card, a minute each, and its loading would wait between them (MEASURED on this machine, Dec 15, 2026: the
 * case at film took 41 minutes with the frames running through the load; with the frames held the page is ready in
 * 8 s). Nothing of the page is changed by it:
 * once the frames run, the flat view and the session run in real time as on any page.
 */
const HOLD_FRAMES = `;(() => {
  const real = window.requestAnimationFrame.bind(window);
  const realCancel = window.cancelAnimationFrame.bind(window);
  const held = new Map();
  let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; held.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { if (!held.delete(which)) realCancel(which); };
  window.letFramesRun = () => {
    window.requestAnimationFrame = real;
    window.cancelAnimationFrame = realCancel;
    const waiting = [...held.values()];
    held.clear();
    for (const each of waiting) real(each);
    return waiting.length;
  };
})();`;

/**
 * Opens the site at a tier with the emulator in the page, lets the flat view draw and reads its frames, enters a
 * session of two eyes in real time and reads the session's frame once `TIMES` times from frame to frame are counted.
 */
async function measured(opened, tier) {
  opened.context.setDefaultTimeout(WAIT_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });
${HOLD_FRAMES}`);
  const began = Date.now();
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier, device: 'headset' }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { polling: ASK_MS });
  await page.evaluate(async () => { await window.showcase.ready; });
  await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
  const readySeconds = (Date.now() - began) / 1000;
  // The flat view: its frames run from here, and their count and the clock are read once a frame of the display, in
  // the page, after the page's own frame. The first frame after the load is not timed. The next ones are, each by
  // itself, and they are the FIRST frames of a page: slower than a frame of a page that has run a while (MEASURED
  // on this machine, Dec 15, 2026, at rough: about 21 s each here, 2.9 s after a dozen frames). So they are no
  // steady time of the flat view, which the page's own stats line gives; they stand beside the session's as they are.
  const marks = await page.evaluate((frames) => new Promise((resolve) => {
    const read = [];
    const each = () => {
      read.push({ frames: window.showcase.info().shown.frames, ms: performance.now() });
      if (read.length > frames) resolve(read);
      else window.requestAnimationFrame(each);
    };
    window.letFramesRun();
    window.requestAnimationFrame(each);
  }), FLAT_FRAMES);
  const flatNow = await page.evaluate(() => { const i = window.showcase.info(); return { shown: i.shown, lastFrame: i.lastFrame, tier: i.tier, lookDraws: i.scene.lookDraws, modelsDrawn: i.scene.modelsDrawn }; });
  const flat = {
    ...flatNow,
    framesTimed: marks[marks.length - 1].frames - marks[0].frames,
    secondsEach: marks.slice(1).map((mark, at) => (mark.ms - marks[at].ms) / 1000),
  };
  const flatSeconds = (Date.now() - began) / 1000 - readySeconds;
  // The session, two eyes, the head at the walk's own height: real time goes on and the session's own frames run.
  await page.evaluate((y) => { window.emulator.stereoEnabled = true; window.emulator.primaryInputMode = 'controller'; window.emulator.position.set(0, y, 0); }, config.walk.eyeHeightM);
  expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
  await page.waitForFunction((n) => window.showcase.info().world.device.frameTimes.count >= n, TIMES, { polling: ASK_MS });
  const session = await page.evaluate(() => { const i = window.showcase.info(); return { device: i.world.device, lastFrame: i.lastFrame }; });
  return { flat, session, said, seconds: { ready: readySeconds, flat: flatSeconds, session: (Date.now() - began) / 1000 - readySeconds - flatSeconds } };
}

/** How many frames after a setting a frame of a kind is waited for at most: the file's own number. */
const KIND_FRAMES = 6;

/**
 * A frame of each kind, on the open page of a session, after its measures are read (the lead's ruling SS-33 of Dec
 * 15, 2026, row 4): one that drew the sun's shadow map, with the shadow key set to 1 (the map in every frame), and
 * one that drew none, with the shadow key set to 0 (the map is kept), each drawn whole after the key was set and read
 * in the page with the frame's own report. The key the page held is set back.
 */
async function ofEachKind(page) {
  const held = await page.evaluate(() => window.showcase.info().world.device.spared.shadowEveryFrames);
  const setAt = (every) => page.evaluate((n) => { window.showcase.spareHeadset({ shadowEveryFrames: n }); return window.showcase.info().world.device.framesDrawn; }, every);
  /**
   * A frame drawn whole after the setting, read where it is found: the first, two or more after the setting, whose
   * report says the map drawn or not, as asked; and the frame so many after the setting whatever it says, so that a
   * page that never draws such a frame is told by its case and not by a wait that runs out.
   */
  const frameThat = async (from, drewMap) => (await page.waitForFunction(([n, asked, most]) => {
    const d = window.showcase.info().world.device;
    return d.framesDrawn >= n + 2 && (d.spared.shadowDrawn === asked || d.framesDrawn >= n + most) ? { framesDrawn: d.framesDrawn, passes: d.passes, drew: d.drew, spared: d.spared } : null;
  }, [from, drewMap, KIND_FRAMES], { polling: ASK_MS })).jsonValue();
  const withMap = await frameThat(await setAt(1), true);
  const withNone = await frameThat(await setAt(0), false);
  await setAt(held);
  return { held, withMap, withNone };
}

describe('what a frame of a session costs on the headset emulator, at each tier', () => {
  it('the config names the three tiers this file measures', () => {
    expect(TIERS).toEqual(['rough', 'preview', 'film']);
  });

  for (const tier of TIERS) {
    it(`at ${tier}: the passes, the draw calls and triangles whole and eye by eye beside the flat frame's, the buffers of an eye, and the times of the session's frames`, async () => {
      let got;
      await onAPage(async (opened) => {
        const read = await measured(opened, tier);
        got = { ...read, kinds: await ofEachKind(opened.page) };
      });
      const { flat, session, said, seconds, kinds } = got;
      const device = session.device;

      // The flat view's frame of the same page, before the session: its count, and the samples of its tier.
      expect(flat.tier).toEqual({ name: tier, samples: config.tiers[tier].samples });
      expect(flat.lookDraws, 'a look draws the world').toBe(true);
      expect([flat.shown.width, flat.shown.height]).toEqual([small.width, small.height]);
      expect(flat.lastFrame.calls, 'the flat frame\'s draw calls').toBeGreaterThan(0);
      expect(flat.lastFrame.triangles, 'the flat frame\'s triangles').toBeGreaterThan(0);
      expect(flat.lastFrame.samples, 'the flat frame\'s samples: its tier\'s').toBe(config.tiers[tier].samples);
      // The flat frame set beside the session's is the last one the flat view drew before the session took the page.
      const flatLast = session.lastFrame;
      expect(flatLast.calls, 'the last flat frame\'s draw calls').toBeGreaterThan(0);
      expect(flatLast.triangles, 'the last flat frame\'s triangles').toBeGreaterThan(0);
      expect(flatLast.samples).toBe(config.tiers[tier].samples);
      expect(flat.framesTimed, 'frames of the flat view were shown while their time was read').toBeGreaterThan(0);
      expect(flat.modelsDrawn.loading, 'no built model of the start is still on its way').toBe(0);
      expect(flat.secondsEach.length).toBe(FLAT_FRAMES);
      for (const seconds of flat.secondsEach) expect(seconds, 'the time of one of the flat view\'s first frames, over nought').toBeGreaterThan(0);

      // 1. The passes of a session's frame: the look's sample for each eye, and the frame's last pass.
      expect(device.inSession).toBe(true);
      expect(device.passes).toEqual([...SESSION_PASSES_LOOK]);

      // 2. What the frame drew, whole and eye by eye.
      const drew = device.drew;
      expect(drew.eyes.map((eye) => [eye.width, eye.height]), 'two eyes, each half the window').toEqual([[EYE.width, EYE.height], [EYE.width, EYE.height]]);
      for (const eye of drew.eyes) {
        expect(Number.isInteger(eye.calls) && eye.calls > 0, `an eye's draw calls, a whole number over nought: ${eye.calls}`).toBe(true);
        expect(Number.isInteger(eye.triangles) && eye.triangles > 0, `an eye's triangles, a whole number over nought: ${eye.triangles}`).toBe(true);
      }
      expect(drew.eyes[0].calls + drew.eyes[1].calls, 'the eyes\' draw calls together are not over the whole frame\'s').toBeLessThanOrEqual(drew.calls);
      expect(drew.eyes[0].triangles + drew.eyes[1].triangles, 'the eyes\' triangles together are not over the whole frame\'s').toBeLessThanOrEqual(drew.triangles);
      // No cover is laid in this frame: its passes, held above, are the look's two. So what the frame drew is what its
      // eyes drew, count for count (the reader's mend, SS-24 of Dec 15, 2026): a count that ran on from the frame
      // before would stand over the eyes' own.
      expect(drew.calls, 'no cover is laid: the whole frame\'s draw calls are the eyes\' together').toBe(drew.eyes[0].calls + drew.eyes[1].calls);
      expect(drew.triangles, 'no cover is laid: the whole frame\'s triangles are the eyes\' together').toBe(drew.eyes[0].triangles + drew.eyes[1].triangles);
      // What is drawn once for both eyes is drawn with the first. By the report's own word (the lead's ruling SS-33 of
      // Dec 15, 2026, row 4): in a frame that drew the map the second eye draws fewer, in a frame that drew none the same.
      const byTheWord = (frame, which) => {
        expect(typeof frame.spared.shadowDrawn, `${which}: the report says whether the frame drew the shadow map`).toBe('boolean');
        expect(frame.drew.eyes.length, `${which}: two eyes`).toBe(2);
        if (frame.spared.shadowDrawn) {
          expect(frame.drew.eyes[1].calls, `${which} drew the map: the second eye draws fewer calls than the first`).toBeLessThan(frame.drew.eyes[0].calls);
          expect(frame.drew.eyes[1].triangles, `${which} drew the map: the second eye draws fewer triangles than the first`).toBeLessThan(frame.drew.eyes[0].triangles);
        } else {
          expect(frame.drew.eyes[1].calls, `${which} drew no map: the second eye draws the same calls as the first`).toBe(frame.drew.eyes[0].calls);
          expect(frame.drew.eyes[1].triangles, `${which} drew no map: the second eye draws the same triangles as the first`).toBe(frame.drew.eyes[0].triangles);
        }
      };
      byTheWord({ drew, spared: device.spared }, 'the frame that is measured');
      // A frame of each kind at this tier: one that drew the map, one that drew none.
      expect(kinds.withMap.spared.shadowDrawn, 'with the shadow key at 1 the frame drew the shadow map').toBe(true);
      expect(kinds.withNone.spared.shadowDrawn, 'with the shadow key at 0 a later frame drew no map').toBe(false);
      for (const [frame, which] of [[kinds.withMap, 'the frame with the shadow key at 1'], [kinds.withNone, 'the frame with the shadow key at 0']]) {
        expect(frame.passes, `${which}: the look's two passes, no cover`).toEqual([...SESSION_PASSES_LOOK]);
        byTheWord(frame, which);
      }

      // 3. The buffers of an eye: three of the eye's size.
      expect(device.eyeBuffers).toEqual({ width: EYE.width, height: EYE.height, buffers: BUFFERS });

      // 4. The times from frame to frame of the session, in real time.
      const times = device.frameTimes;
      expect(times.count).toBeGreaterThanOrEqual(TIMES);
      expect(device.framesDrawn, 'a frame more was drawn than times were counted: the first has no frame before it').toBeGreaterThan(times.count);
      expect(times.leastSeconds).toBeGreaterThan(0);
      expect(times.leastSeconds).toBeLessThanOrEqual(times.meanSeconds);
      expect(times.meanSeconds).toBeLessThanOrEqual(times.greatestSeconds);
      expect(times.lastSeconds).toBeGreaterThanOrEqual(times.leastSeconds);
      expect(times.lastSeconds).toBeLessThanOrEqual(times.greatestSeconds);
      expect(said).toEqual([]);

      // What was measured, for the hand-in: one line a tier. The seconds are this machine's and no headset's.
      console.log(`MEASURE ${JSON.stringify({ tier, window: small, flat: flatLast, flatFirstFramesSeconds: flat.secondsEach, flatFramesTimed: flat.framesTimed, modelsDrawn: { named: flat.modelsDrawn.named, drawn: flat.modelsDrawn.drawn }, passes: device.passes, drew, eyeBuffers: device.eyeBuffers, frameTimes: times, framesDrawn: device.framesDrawn, caseSeconds: seconds })}`);
    }, TEST_MS);
  }

  // With the shadow key set to 1 on the open page (window.showcase.spareHeadset) the map is drawn in every frame,
  // with the first eye, and the second eye draws fewer (asked at each tier above as well: the lead's ruling SS-33 of
  // Dec 15, 2026, row 4).
  // With it, the reader's mend (SS-24 of Dec 15, 2026; the lead's ruling SS-28, row 5): two frames at rest draw the
  // same, whole and eye by eye. At rest: the page's clock is stopped (window.showcase.step(0)), so that no tick runs
  // between two frames of the session. Held at the shadow key 1, where every frame draws the map, and at the shadow
  // key 0, where the map is kept, from the frame after the one that drew it. NOT held at a shadow key of 2 or more:
  // there one frame in so many draws the map and the frames between do not, so two frames at rest need not draw the same.
  it('at rough, with the shadow key set to 1 on the open page: the frame draws the shadow map, and the second eye draws fewer calls and fewer triangles than the first', async () => {
    let got;
    await onAPage(async (opened) => {
      const before = await measured(opened, 'rough');
      const { page } = opened;
      const set = await page.evaluate(() => ({ at: window.showcase.info().world.device.framesDrawn, values: window.showcase.spareHeadset({ shadowEveryFrames: 1 }) }));
      // Two frames more: the second of them was drawn whole after the key was set.
      await page.waitForFunction((n) => window.showcase.info().world.device.framesDrawn >= n + 2, set.at, { polling: ASK_MS });
      const device = await page.evaluate(() => window.showcase.info().world.device);
      // At rest: the clock is stopped. A frame is read, and the next one after it, each once it was drawn whole after
      // the stop or the setting: `from` is the count of frames drawn when that was done.
      const twoAtRest = async (from) => {
        await page.waitForFunction((n) => window.showcase.info().world.device.framesDrawn >= n + 2, from, { polling: ASK_MS });
        const one = await page.evaluate(() => { const d = window.showcase.info().world.device; return { framesDrawn: d.framesDrawn, passes: d.passes, drew: d.drew, spared: d.spared }; });
        await page.waitForFunction((n) => window.showcase.info().world.device.framesDrawn > n, one.framesDrawn, { polling: ASK_MS });
        const next = await page.evaluate(() => { const d = window.showcase.info().world.device; return { framesDrawn: d.framesDrawn, passes: d.passes, drew: d.drew, spared: d.spared }; });
        return [one, next];
      };
      const stopped = await page.evaluate(() => { window.showcase.step(0); return { at: window.showcase.info().world.device.framesDrawn, followsRealTime: window.showcase.state().followsRealTime }; });
      const everyFrame = await twoAtRest(stopped.at);
      const kept = await twoAtRest(await page.evaluate(() => { window.showcase.spareHeadset({ shadowEveryFrames: 0 }); return window.showcase.info().world.device.framesDrawn; }));
      got = { before, set, device, stopped, everyFrame, kept };
    });
    const { before, set, device, stopped, everyFrame, kept } = got;
    expect(set.values.shadowEveryFrames, 'the page answers the value in force').toBe(1);
    expect(device.inSession).toBe(true);
    expect(device.spared.shadowEveryFrames, 'the frame\'s report: the shadow key in force').toBe(1);
    expect(device.spared.shadowDrawn, 'the frame drew the shadow map').toBe(true);
    const drew = device.drew;
    expect(drew.eyes.length).toBe(2);
    expect(drew.eyes[1].calls, 'the second eye draws fewer calls than the first').toBeLessThan(drew.eyes[0].calls);
    expect(drew.eyes[1].triangles, 'the second eye draws fewer triangles than the first').toBeLessThan(drew.eyes[0].triangles);
    // Two frames at rest draw the same (the reader's mend): at the shadow key 1, then at the shadow key 0.
    expect(stopped.followsRealTime, 'the clock is stopped').toBe(false);
    for (const [key, drawsMap, [one, next]] of [[1, true, everyFrame], [0, false, kept]]) {
      expect(next.framesDrawn, `the shadow key at ${key}: a frame, and one drawn after it`).toBeGreaterThan(one.framesDrawn);
      for (const frame of [one, next]) {
        expect(frame.spared.shadowEveryFrames, 'the shadow key in force').toBe(key);
        expect(frame.spared.shadowDrawn, `the shadow key at ${key}, at rest: whether the frame drew the map`).toBe(drawsMap);
        expect(frame.passes).toEqual([...SESSION_PASSES_LOOK]);
        expect(frame.drew.calls, 'no cover is laid: the whole frame\'s draw calls are the eyes\' together').toBe(frame.drew.eyes[0].calls + frame.drew.eyes[1].calls);
        expect(frame.drew.triangles, 'no cover is laid: the whole frame\'s triangles are the eyes\' together').toBe(frame.drew.eyes[0].triangles + frame.drew.eyes[1].triangles);
      }
      expect(next.drew, `the shadow key at ${key}: two frames at rest draw the same, whole and eye by eye`).toEqual(one.drew);
    }
    expect(before.said).toEqual([]);
    console.log(`MEASURE ${JSON.stringify({ tier: 'rough', window: small, set: 'the shadow key at 1 on the open page', spared: device.spared, drew })}`);
    console.log(`MEASURE ${JSON.stringify({ tier: 'rough', window: small, set: 'two frames at rest, the clock stopped', atShadowKey1: everyFrame.map((f) => f.drew), atShadowKey0: kept.map((f) => f.drew) })}`);
  }, TEST_MS);
});
