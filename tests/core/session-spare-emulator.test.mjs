// What a frame of a session spares, counted on the headset emulator (the lead's rulings SS-26, SS-27 and SS-28 of
// Dec 15, 2026). The rules stand in src/core/session-spare.ts and are held, with no drawing, in
// tests/core/session-spare.test.ts; here the built site draws, in mode live at the rough tier, with the emulator
// (iwer, a dev dependency) put into the page by the browser's driver and asked for two eyes, as
// tests/core/session-measures-emulator.test.mjs does it. The page's clock is stepped and the test hands the page's
// display frames out itself, one at a time, as tests/core/flash-session-emulator.test.mjs does: every frame of the
// session is read, and no wall time is waited on.
// By what it is read: the page's own report, info().world.device: `drew` (the draw calls and the triangles of the
// frame, whole and eye by eye) and `spared` (the values in force, how many models the far limit left out of the
// eyes, and whether the frame drew the sun's shadow map). Never from a picture: this file takes none and opens none.
// The savings are set on the open page by window.showcase.spareHeadset(), which nothing but a test calls.
// Held:
//   1. On a page nothing was set on, the config's four keys are in force, and the shadow map is drawn in the frames
//      the shadow key names (src/core/session-spare.ts, shadowDueAt) and in no other frame at rest.
//   2. Each saving alone, on one page, against the frame with none (no limit, the map in every frame, the mirror
//      drawn): the far limit leaves models out of the eyes and none out of the shadow map; the kept map is drawn
//      once, without the things that move, and no more at rest; the mirror left out lightens each eye and leaves
//      the map as it was; the map every 4th and every 2nd frame is drawn in those frames and no others. A saving
//      taken back gives the first frame again, count for count. Two savings together spare more than either.
//      A value a key would not hold is refused, and nothing changes then.
//   3. The kept map is drawn anew in the frame after the run is made anew (startRun in src/capture/interface.ts,
//      which the start-again of the end calls; here by a take of the start's preset), and in no frame at rest
//      after it.
//   4. The flat view is drawn as before: the same state at the same tick draws the same flat frame before a
//      session with every saving on and after it (the first frame of a take, drawn by window.showcase.frame).
// What is measured is printed, one line a set, for the hand-in that names it. No number of a count is held: the
// world's models change the counts.
// NOT held here, and not to be read from this file: how any of it looks or feels in a real headset (UNKNOWN); the
// time of a frame in a real headset (the emulator's time is this machine's, which draws with no graphics card);
// that the kept map is drawn anew at a set-back and where the eyes come into another area (the rule is held in
// tests/core/session-spare.test.ts; the page's report does not say why a frame drew the map, so no case here
// tells those two from a model that moved for the first time); the lighter models (no thing names such a file).
// A page whose graphics context the machine lost is taken once more, and no third time (tests/hands/once-more.mjs).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { shadowDueAt, spareValuesOf } from '../../src/core/session-spare.ts';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-core-session-spare', 'dist');
/** How long the build may take, and one case: the file's own bounds, no numbers of the world. */
const BUILD_MS = 600000;
const TEST_MS = 1800000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 4;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The tier the page is opened at: the lightest. */
const TIER = 'rough';
/** The preset the run is made anew at: the walk's start, where a page with no preset stands. */
const START = 'start';
/** The far limit this file sets, in metres: the file's own number. Models stand further than it from the walk's start. */
const FAR_M = 40;
/** How many frames at rest a set is read over: the file's own number. */
const REST_FRAMES = 3;
/** How often the page is asked whether it is ready, in milliseconds: the file's own number. */
const ASK_MS = 100;
/** The frame with no saving, as spareHeadset() takes it. */
const NONE = { farLimitM: 0, shadowEveryFrames: 1, mirror: 1 };
/** The values the config's keys give: what a page stands at that nothing was set on. */
const OF_CONFIG = spareValuesOf(config.engine);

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
 * Put into the page before any script of the site: the frames the page asks of the browser wait, and
 * `window.frame()` runs the ones that wait, once. So the test hands out every frame, of the flat view and of the
 * session. Nothing of the page is changed by it.
 */
const HAND_FRAMES = `;(() => {
  const waiting = new Map();
  let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; waiting.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { waiting.delete(which); };
  window.frame = () => {
    const asked = [...waiting.values()];
    waiting.clear();
    const now = performance.now();
    for (const each of asked) each(now);
    return asked.length;
  };
})();`;

/** Opens the site with the emulator in the page, its frames in the test's hand and its clock stepped; the emulator is asked for two eyes, the head at the walk's own height. */
async function opened(open) {
  open.context.setDefaultTimeout(TEST_MS);
  const { page } = open;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await open.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });
${HAND_FRAMES}`);
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier: TIER, device: 'headset' }).toString()}`, { waitUntil: 'load' });
  // Asked by the clock: the page's frames wait in the test's hand, and would never ask.
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { polling: ASK_MS });
  await page.evaluate(async () => { await window.showcase.ready; });
  await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
  // The clock is stepped from here on: it follows real time no more, and a frame at rest is a frame of the same tick.
  await page.evaluate(() => window.showcase.step(0));
  expect(await page.evaluate(() => window.showcase.info().scene.modelsDrawn.loading), 'no built model of the start is still on its way').toBe(0);
  await page.evaluate((y) => { window.emulator.stereoEnabled = true; window.emulator.primaryInputMode = 'controller'; window.emulator.position.set(0, y, 0); }, config.walk.eyeHeightM);

  /** Enters the session. */
  const enter = async () => expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
  /** One frame of the session, handed out and read: what it drew and what it spared. */
  const frame = async () => {
    const got = await page.evaluate(() => {
      const from = window.showcase.info().world.device.framesDrawn;
      const ran = window.frame();
      const device = window.showcase.info().world.device;
      return { from, ran, framesDrawn: device.framesDrawn, passes: device.passes, drew: device.drew, spared: device.spared };
    });
    expect(got.ran, 'a frame of the session waited to be run').toBeGreaterThan(0);
    expect(got.framesDrawn, 'the frame the test handed out was drawn').toBe(got.from + 1);
    const { drew, spared } = got;
    expect(drew.eyes.length, 'two eyes').toBe(2);
    // No cover is laid in these frames: what the frame drew is what its eyes drew.
    expect(drew.eyes[0].calls + drew.eyes[1].calls, 'the eyes\' draw calls together are the whole frame\'s').toBe(drew.calls);
    expect(drew.eyes[0].triangles + drew.eyes[1].triangles, 'the eyes\' triangles together are the whole frame\'s').toBe(drew.triangles);
    return {
      index: got.framesDrawn - 1,
      calls: drew.calls,
      triangles: drew.triangles,
      first: { calls: drew.eyes[0].calls, triangles: drew.eyes[0].triangles },
      second: { calls: drew.eyes[1].calls, triangles: drew.eyes[1].triangles },
      // What the first eye drew over the second: what is drawn once for both, the sun's shadow map.
      once: { calls: drew.eyes[0].calls - drew.eyes[1].calls, triangles: drew.eyes[0].triangles - drew.eyes[1].triangles },
      hidden: spared.hidden,
      shadowDrawn: spared.shadowDrawn,
      values: { farLimitM: spared.farLimitM, shadowEveryFrames: spared.shadowEveryFrames, mirror: spared.mirror, lighterModels: spared.lighterModels },
    };
  };
  /** So many frames, one after the other. */
  const frames = async (n) => {
    const list = [];
    for (let i = 0; i < n; i += 1) list.push(await frame());
    return list;
  };
  /** Sets savings on the open page; the values then in force. */
  const set = (to) => page.evaluate((t) => window.showcase.spareHeadset(t), to);
  /** What the page answers a setting it refuses: its words; null where it took it. */
  const refused = (to) => page.evaluate((t) => { try { window.showcase.spareHeadset(t); return null; } catch (e) { return String(e.message); } }, to);
  /** The values in force, as the report has them. */
  const inForce = () => page.evaluate(() => { const s = window.showcase.info().world.device.spared; return { farLimitM: s.farLimitM, shadowEveryFrames: s.shadowEveryFrames, mirror: s.mirror, lighterModels: s.lighterModels }; });
  /** The run made anew at the walk's start, at tick 0: a take of the start's preset, with the page's seed and no inputs. */
  const anew = () => page.evaluate(async (preset) => { await window.showcase.loadTake({ preset, seed: window.showcase.state().seed, inputs: [] }); return window.showcase.state().tick; }, START);
  /** The first frame of the take the run was made anew by, drawn flat (window.showcase.frame): its draw calls and triangles. Only while no session runs. */
  const flatFrame = () => page.evaluate(async () => {
    const record = await window.showcase.frame(0);
    const i = window.showcase.info();
    return { tick: record.tick, calls: i.lastFrame.calls, triangles: i.lastFrame.triangles };
  });
  return { page, said, enter, frame, frames, set, refused, inForce, anew, flatFrame };
}

/** What a set is printed as: one line. */
const measure = (set, frame) => console.log(`MEASURE ${JSON.stringify({ set, window: small, tier: TIER, values: frame.values, calls: frame.calls, triangles: frame.triangles, first: frame.first, second: frame.second, hidden: frame.hidden, shadowDrawn: frame.shadowDrawn })}`);
/** True where two frames drew the same: whole, and eye by eye. */
const same = (a, b) => a.calls === b.calls && a.triangles === b.triangles && a.first.calls === b.first.calls && a.first.triangles === b.first.triangles && a.second.calls === b.second.calls && a.second.triangles === b.second.triangles;
/** A frame draws fewer than another: fewer draw calls and fewer triangles, whole. */
const fewer = (a, b, why) => {
  expect(a.calls, `${why}: fewer draw calls`).toBeLessThan(b.calls);
  expect(a.triangles, `${why}: fewer triangles`).toBeLessThan(b.triangles);
};

describe('what a frame of a session spares on the headset emulator', () => {
  it('on a page nothing was set on, the config\'s keys are in force: the sun\'s shadow map is drawn in the frames the shadow key names and in no other frame at rest, and the report says the limit and the mirror', async () => {
    await onAPage(async (open) => {
      const w = await opened(open);
      expect(await w.inForce(), 'the values in force before a session: the config\'s').toEqual(OF_CONFIG);
      await w.enter();
      const read = await w.frames(2 * Math.max(OF_CONFIG.shadowEveryFrames, 1) + REST_FRAMES);
      for (const [i, f] of read.entries()) {
        expect(f.index, 'the frames of the session are counted from its first').toBe(i);
        expect(f.values, `frame ${i}: the config's values`).toEqual(OF_CONFIG);
        // The first frame of a session draws the map whatever the key; after it, at rest, the key alone says.
        expect(f.shadowDrawn, `frame ${i}: whether it drew the shadow map`).toBe(shadowDueAt(OF_CONFIG.shadowEveryFrames, i, i === 0));
        expect(Number.isInteger(f.hidden) && f.hidden >= 0, `frame ${i}: how many models the limit left out, a whole number: ${f.hidden}`).toBe(true);
        if (OF_CONFIG.farLimitM === 0) expect(f.hidden, 'no limit: no model is left out').toBe(0);
        // What is drawn once for both eyes is drawn with the first: the second eye never draws more.
        expect(f.second.calls, `frame ${i}: the second eye draws no more calls than the first`).toBeLessThanOrEqual(f.first.calls);
        expect(f.second.triangles, `frame ${i}: the second eye draws no more triangles than the first`).toBeLessThanOrEqual(f.first.triangles);
        if (f.shadowDrawn) expect(f.once.calls, `frame ${i} drew the map: with its first eye`).toBeGreaterThan(0);
        else expect(f.once, `frame ${i} drew no map: both eyes draw the same`).toEqual({ calls: 0, triangles: 0 });
      }
      const drewMap = read.find((f) => f.shadowDrawn);
      const drewNone = read.find((f) => !f.shadowDrawn);
      if (drewMap) measure('the config\'s keys, a frame that draws the shadow map', drewMap);
      if (drewNone) measure('the config\'s keys, a frame that draws none', drewNone);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);

  it('each saving alone spares draw calls and triangles against the frame with none, a saving taken back gives that frame again, two together spare more than either, and a value a key would not hold is refused', async () => {
    await onAPage(async (open) => {
      const w = await opened(open);
      await w.enter();
      // The first frame of the session, whatever the config's keys: it is not one of the frames compared below.
      await w.frame();

      // No saving: no limit, the map in every frame, the mirror drawn.
      expect(await w.set(NONE)).toMatchObject({ farLimitM: 0, shadowEveryFrames: 1, mirror: true });
      const none = await w.frames(REST_FRAMES);
      for (const f of none) {
        expect(f.hidden, 'no limit: no model is left out').toBe(0);
        expect(f.shadowDrawn, 'the shadow key at 1: the map is drawn in every frame').toBe(true);
        expect(same(f, none[0]), 'at rest every frame with no saving draws the same').toBe(true);
        expect(f.second.calls, 'the second eye draws fewer calls than the first, which draws the map').toBeLessThan(f.first.calls);
        expect(f.second.triangles, 'the second eye draws fewer triangles than the first').toBeLessThan(f.first.triangles);
      }
      const today = none[0];
      measure('no saving', today);

      // The far limit alone: models are left out of the eyes, and none out of the shadow map.
      await w.set({ farLimitM: FAR_M });
      const far = await w.frames(2);
      for (const f of far) {
        expect(f.hidden, `models stand further than ${FAR_M} m from the walk's start: the limit leaves them out`).toBeGreaterThan(0);
        expect(f.shadowDrawn).toBe(true);
        fewer(f, today, 'the far limit alone');
        fewer(f.second, today.second, 'the far limit alone, an eye');
        expect(f.once, 'the models beyond the limit are in the shadow map as before').toEqual(today.once);
        expect(same(f, far[0])).toBe(true);
      }
      measure(`the far limit alone, ${FAR_M} m`, far[0]);
      // Taken back: every model is drawn again.
      await w.set({ farLimitM: 0 });
      for (const f of await w.frames(2)) {
        expect(f.hidden).toBe(0);
        expect(same(f, today), 'the limit taken back: the frame with no saving again, count for count').toBe(true);
      }

      // The kept map alone: drawn once, without the things that move, and no more at rest.
      await w.set({ shadowEveryFrames: 0 });
      const kept = await w.frames(1 + REST_FRAMES);
      expect(kept[0].shadowDrawn, 'the frame after the key is set draws the map that is kept').toBe(true);
      expect(kept[0].second, 'the eye is drawn as before').toEqual(today.second);
      expect(kept[0].once.calls, 'the things that move cast nothing into the kept map: its pass draws fewer calls').toBeLessThan(today.once.calls);
      expect(kept[0].once.triangles, 'and fewer triangles').toBeLessThan(today.once.triangles);
      for (const f of kept.slice(1)) {
        expect(f.shadowDrawn, 'at rest the kept map is not drawn again').toBe(false);
        expect(f.first, 'with no map to draw the first eye draws what the second draws').toEqual(f.second);
        expect(f.second, 'the eye is drawn as before').toEqual(today.second);
        fewer(f, today, 'the kept map alone, a frame at rest');
      }
      measure('the kept map alone, the frame that draws it', kept[0]);
      measure('the kept map alone, a frame at rest', kept[1]);

      // The mirror left out, alone: each eye is lighter, and the map is as it was.
      await w.set({ shadowEveryFrames: 1, mirror: 0 });
      const noMirror = await w.frames(2);
      for (const f of noMirror) {
        expect(f.shadowDrawn).toBe(true);
        expect(f.hidden).toBe(0);
        fewer(f, today, 'the mirror left out, alone');
        fewer(f.second, today.second, 'the mirror left out, an eye');
        expect(f.once, 'the shadow map is drawn as before').toEqual(today.once);
      }
      measure('the mirror left out, alone', noMirror[0]);
      await w.set({ mirror: 1 });
      expect(same(await w.frame(), today), 'the mirror drawn again: the frame with no saving again, count for count').toBe(true);

      // The map every 4th frame, then every 2nd: in the frames whose count is a multiple, and in no other.
      for (const every of [4, 2]) {
        await w.set({ shadowEveryFrames: every });
        const read = await w.frames(2 * every + 1);
        for (const f of read) {
          const due = shadowDueAt(every, f.index, false);
          expect(f.shadowDrawn, `the shadow key at ${every}, frame ${f.index} of the session`).toBe(due);
          if (due) expect(same(f, today), 'a frame that draws the map is the frame with no saving').toBe(true);
          else {
            expect(same(f, kept[1]), 'a frame that draws none is the kept map\'s frame at rest').toBe(true);
            fewer(f, today, `the map every ${every} frames, a frame between`);
          }
        }
        expect(read.filter((f) => f.shadowDrawn).length, `of ${2 * every + 1} frames in a row, at least two and at most three draw the map`).toBeGreaterThanOrEqual(2);
        measure(`the map every ${every} frames, a frame that draws it`, read.find((f) => f.shadowDrawn));
        measure(`the map every ${every} frames, a frame between`, read.find((f) => !f.shadowDrawn));
      }

      // Two together, and all three: the frames at rest, each lighter than with one saving fewer.
      const rest = async (name, to) => {
        expect(await w.set(to)).toMatchObject({ farLimitM: to.farLimitM, shadowEveryFrames: to.shadowEveryFrames, mirror: to.mirror === 1 });
        const read = await w.frames(3);
        const last = read[read.length - 1];
        expect(same(last, read[read.length - 2]), `${name}: at rest two frames in a row draw the same`).toBe(true);
        measure(name, last);
        return last;
      };
      const farKept = await rest('the far limit and the kept map, a frame at rest', { farLimitM: FAR_M, shadowEveryFrames: 0, mirror: 1 });
      const farNoMirror = await rest('the far limit and the mirror left out', { farLimitM: FAR_M, shadowEveryFrames: 1, mirror: 0 });
      const keptNoMirror = await rest('the kept map and the mirror left out, a frame at rest', { farLimitM: 0, shadowEveryFrames: 0, mirror: 0 });
      const all = await rest('the far limit, the kept map and the mirror left out, a frame at rest', { farLimitM: FAR_M, shadowEveryFrames: 0, mirror: 0 });
      fewer(farKept, far[0], 'the far limit and the kept map, against the far limit alone');
      fewer(farKept, kept[1], 'the far limit and the kept map, against the kept map alone');
      fewer(farNoMirror, far[0], 'the far limit and the mirror left out, against the far limit alone');
      fewer(farNoMirror, noMirror[0], 'the far limit and the mirror left out, against the mirror left out alone');
      fewer(keptNoMirror, kept[1], 'the kept map and the mirror left out, against the kept map alone');
      fewer(keptNoMirror, noMirror[0], 'the kept map and the mirror left out, against the mirror left out alone');
      for (const [two, name] of [[farKept, 'the far limit and the kept map'], [farNoMirror, 'the far limit and the mirror left out'], [keptNoMirror, 'the kept map and the mirror left out']]) fewer(all, two, `all three, against ${name}`);
      expect(all.hidden).toBe(far[0].hidden);
      expect(all.shadowDrawn).toBe(false);

      // What a key would not hold is refused, by its name, and nothing changes.
      const before = await w.inForce();
      for (const [bad, names] of [
        [{ farLimitM: -1 }, 'headsetFarLimitM'],
        [{ shadowEveryFrames: 1.5 }, 'headsetShadowEveryFrames'],
        [{ shadowEveryFrames: -2 }, 'headsetShadowEveryFrames'],
        [{ mirror: 2 }, 'headsetMirror'],
        [{ lighterModels: 1 }, 'lighterModels'],
        [{ farLimitM: 10, shadow: 1 }, 'shadow'],
        ['40', 'spareHeadset()'],
        [null, 'spareHeadset()'],
      ]) {
        const words = await w.refused(bad);
        expect(words, `${JSON.stringify(bad)} is refused`).not.toBeNull();
        expect(words, `the refusal of ${JSON.stringify(bad)} names what is wrong`).toContain(names);
        expect(await w.inForce(), `after ${JSON.stringify(bad)} nothing is changed`).toEqual(before);
      }
      expect(same(await w.frame(), all), 'and the frame draws as before the refusals').toBe(true);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);

  it('the kept map is drawn anew in the frame after the run is made anew, and in no frame at rest after it', async () => {
    await onAPage(async (open) => {
      const w = await opened(open);
      await w.set({ farLimitM: FAR_M, shadowEveryFrames: 0, mirror: 0 });
      await w.enter();
      const first = await w.frames(1 + REST_FRAMES);
      expect(first[0].shadowDrawn, 'the first frame of the session draws the map').toBe(true);
      for (const f of first.slice(1)) expect(f.shadowDrawn, 'at rest the kept map is not drawn again').toBe(false);
      // The run is made anew, as the start-again of the end makes it: the same state, the same tick.
      expect(await w.anew(), 'the run made anew stands at its first tick').toBe(0);
      const again = await w.frames(1 + REST_FRAMES);
      expect(again[0].shadowDrawn, 'the frame after the run is made anew draws the map anew').toBe(true);
      expect(same(again[0], first[0]), 'and draws what the first frame of the session drew: the same state').toBe(true);
      for (const f of again.slice(1)) {
        expect(f.shadowDrawn, 'at rest after it the kept map is not drawn again').toBe(false);
        expect(same(f, first[1]), 'and the frame at rest is as before').toBe(true);
      }
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);

  it('the flat view is drawn as before: the same state at the same tick draws the same flat frame before a session with every saving on and after it', async () => {
    await onAPage(async (open) => {
      const w = await opened(open);
      // Every saving the page can set, set before the flat view draws.
      await w.set({ farLimitM: FAR_M, shadowEveryFrames: 0, mirror: 0 });
      expect(await w.anew()).toBe(0);
      const before = await w.flatFrame();
      expect(before.calls, 'the flat frame\'s draw calls').toBeGreaterThan(0);
      await w.enter();
      const inSession = await w.frames(1 + REST_FRAMES);
      const rest = inSession[inSession.length - 1];
      expect(rest.hidden, 'the session\'s frame leaves models out of the eyes').toBeGreaterThan(0);
      // The flat frame draws once what a session draws for each of two eyes; with the savings on, the whole frame of
      // the session at rest is lighter than the one flat frame.
      fewer(rest, before, 'the session\'s frame at rest with every saving on, against the flat frame');
      await w.page.evaluate(() => window.showcase.leaveHeadset());
      // The same state at the same tick, after the session: the run made anew, and its first frame drawn flat.
      expect(await w.anew()).toBe(0);
      const after = await w.flatFrame();
      expect(after, 'after the session the flat view draws what it drew before it: no model stays left out, and the mirror is drawn').toEqual(before);
      console.log(`MEASURE ${JSON.stringify({ set: 'the flat frame before and after a session with every saving on', window: small, tier: TIER, before, after })}`);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);
});
