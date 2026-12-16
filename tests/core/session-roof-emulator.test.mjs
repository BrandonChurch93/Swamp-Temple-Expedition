// What a frame of a session spares under the roof, counted on the headset emulator (the lead's rulings SS-31 of
// Dec 15, 2026, rows 7 and 8, and SS-33, row 2). The rules stand in src/core/session-spare-roof.ts and are held,
// with no drawing, in tests/core/session-spare-roof.test.ts; here the built site draws, in mode live at the rough
// tier, with the emulator (iwer, a dev dependency) put into the page by the browser's driver and asked for two eyes,
// the page's clock stepped and its display frames handed out by the test one at a time, as
// tests/core/session-spare-emulator.test.mjs does it for the open sky. The page is opened at a preset of the walk:
// the escape, where the walker stands at the altar, and the flooded room.
// By what it is read: the page's own report, info().world.device: `drew` (the draw calls and the triangles of the
// frame, whole and eye by eye), `spared.hidden` (how many models the room's far limit left out of the eyes) and
// `sparedUnderRoof` (the two values in force). Never from a picture: this file takes none and opens none.
// The savings are set on the open page by window.showcase.spareUnderRoof(), which nothing but a test calls.
// Held:
//   1. On a page nothing was set on, the config's two keys are in force in a session at the escape; a frame at rest
//      draws no map of the sun's shadow, and two frames at rest draw the same.
//   2. At the escape, each saving alone against the frame with none (no limit, the mirror drawn): the mirror left
//      out lightens each eye and leaves no model out; the far limit leaves models out and lightens each eye. A
//      saving taken back gives the first frame again, count for count. Both together spare more than either. A
//      value a key would not hold is refused, and nothing changes then.
//   3. In the flooded room the config's values draw fewer than the frame with none, and taken back the same again.
//   4. Under the open sky (the walk's start) the two savings change nothing: the frame of a session draws the same,
//      count for count, whatever they hold.
//   5. The flat view is drawn as before: at the escape the same state at the same tick draws the same flat frame
//      before a session with both savings on and after it.
// What is measured is printed, one line a set, for the hand-in that names it. No number of a count is held: the
// world's models change the counts.
// NOT held here, and not to be read from this file: how any of it looks or feels in a real headset (UNKNOWN), the
// look of a room's water without its mirror and of a model left out at the limit among them; the time of a frame in
// a real headset; the other rooms under the roof (the roots, the side room, the heart), which the same rows of the
// look draw and no case here opens.
// A page whose graphics context the machine lost is taken once more, and no third time (tests/hands/once-more.mjs).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { roofValuesOf } from '../../src/core/session-spare-roof.ts';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-core-session-roof', 'dist');
/** How long the build may take, and one case: the file's own bounds, no numbers of the world. */
const BUILD_MS = 600000;
const TEST_MS = 1800000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 4;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The tier the page is opened at: the lightest. */
const TIER = 'rough';
/** The presets a page is opened at: the escape (the walker at the altar), the flooded room, and the walk's start under the open sky. */
const ESCAPE = 'escape';
const FLOODED = 'flooded';
const START = 'start';
/** The far limit this file sets, in metres: the file's own number. Models stand further than it from the altar. */
const FAR_M = 40;
/** How many frames at rest a set is read over: the file's own number. */
const REST_FRAMES = 3;
/** How often the page is asked whether it is ready, in milliseconds: the file's own number. */
const ASK_MS = 100;
/** The frame with no saving under the roof, as spareUnderRoof() takes it. */
const NONE = { farLimitM: 0, mirror: 1 };
/** The values the config's keys give: what a page stands at that nothing was set on. */
const OF_CONFIG = roofValuesOf(config.engine);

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

/** Opens the site at a preset with the emulator in the page, its frames in the test's hand and its clock stepped; the emulator is asked for two eyes, the head at the walk's own height. */
async function opened(open, preset) {
  open.context.setDefaultTimeout(TEST_MS);
  const { page } = open;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await open.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });
${HAND_FRAMES}`);
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier: TIER, device: 'headset', preset }).toString()}`, { waitUntil: 'load' });
  // Asked by the clock: the page's frames wait in the test's hand, and would never ask.
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { polling: ASK_MS });
  await page.evaluate(async () => { await window.showcase.ready; });
  await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
  // The clock is stepped from here on: it follows real time no more, and a frame at rest is a frame of the same tick.
  await page.evaluate(() => window.showcase.step(0));
  expect(await page.evaluate(() => window.showcase.info().scene.modelsDrawn.loading), 'no built model is still on its way').toBe(0);
  await page.evaluate((y) => { window.emulator.stereoEnabled = true; window.emulator.primaryInputMode = 'controller'; window.emulator.position.set(0, y, 0); }, config.walk.eyeHeightM);

  /** Enters the session. */
  const enter = async () => expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
  /** One frame of the session, handed out and read: what it drew and what it spared. */
  const frame = async () => {
    const got = await page.evaluate(() => {
      const from = window.showcase.info().world.device.framesDrawn;
      const ran = window.frame();
      const device = window.showcase.info().world.device;
      return { from, ran, framesDrawn: device.framesDrawn, drew: device.drew, spared: device.spared, roof: device.sparedUnderRoof };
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
      hidden: spared.hidden,
      shadowDrawn: spared.shadowDrawn,
      values: got.roof,
    };
  };
  /** So many frames, one after the other. */
  const frames = async (n) => {
    const list = [];
    for (let i = 0; i < n; i += 1) list.push(await frame());
    return list;
  };
  /** Sets savings under the roof on the open page; the values then in force. */
  const set = (to) => page.evaluate((t) => window.showcase.spareUnderRoof(t), to);
  /** What the page answers a setting it refuses: its words; null where it took it. */
  const refused = (to) => page.evaluate((t) => { try { window.showcase.spareUnderRoof(t); return null; } catch (e) { return String(e.message); } }, to);
  /** The values in force, as the report has them. */
  const inForce = () => page.evaluate(() => window.showcase.info().world.device.sparedUnderRoof);
  /** The run made anew at a preset, at tick 0: a take of the preset, with the page's seed and no inputs. */
  const anew = (at) => page.evaluate(async (name) => { await window.showcase.loadTake({ preset: name, seed: window.showcase.state().seed, inputs: [] }); return window.showcase.state().tick; }, at);
  /** The first frame of the take the run was made anew by, drawn flat (window.showcase.frame): its draw calls and triangles. Only while no session runs. */
  const flatFrame = () => page.evaluate(async () => {
    const record = await window.showcase.frame(0);
    const i = window.showcase.info();
    return { tick: record.tick, calls: i.lastFrame.calls, triangles: i.lastFrame.triangles };
  });
  return { page, said, enter, frame, frames, set, refused, inForce, anew, flatFrame };
}

/** What a set is printed as: one line. */
const measure = (preset, set, frame) => console.log(`MEASURE ${JSON.stringify({ preset, set, window: small, tier: TIER, values: frame.values, calls: frame.calls, triangles: frame.triangles, first: frame.first, second: frame.second, hidden: frame.hidden })}`);
/** True where two frames drew the same: whole, and eye by eye. */
const same = (a, b) => a.calls === b.calls && a.triangles === b.triangles && a.first.calls === b.first.calls && a.first.triangles === b.first.triangles && a.second.calls === b.second.calls && a.second.triangles === b.second.triangles;
/** A frame draws fewer than another: fewer draw calls and fewer triangles, whole. */
const fewer = (a, b, why) => {
  expect(a.calls, `${why}: fewer draw calls`).toBeLessThan(b.calls);
  expect(a.triangles, `${why}: fewer triangles`).toBeLessThan(b.triangles);
};
/**
 * A room's frame draws no map of the sun's shadow. The two eyes need not draw the same: each eye draws what stands
 * in its own view (seen in the flooded room on the first run of this file, Dec 15, 2026: 269 draw calls with the
 * one eye and 267 with the other), so no case here holds the one eye to the other.
 */
const aRoomsFrame = (f, why) => {
  expect(f.shadowDrawn, `${why}: a room draws no map of the sun's shadow`).toBe(false);
};

describe('what a frame of a session spares under the roof on the headset emulator', () => {
  it('on a page nothing was set on, the config\'s two keys are in force at the escape: the report says them, a frame at rest draws no map of the sun\'s shadow, and two frames at rest draw the same', async () => {
    await onAPage(async (open) => {
      const w = await opened(open, ESCAPE);
      expect(await w.inForce(), 'the values in force before a session: the config\'s').toEqual(OF_CONFIG);
      await w.enter();
      // The first frame of the session is not one of the frames compared.
      await w.frame();
      const read = await w.frames(REST_FRAMES);
      for (const [i, f] of read.entries()) {
        expect(f.values, `frame ${i}: the config's values`).toEqual(OF_CONFIG);
        expect(Number.isInteger(f.hidden) && f.hidden >= 0, `frame ${i}: how many models the limit left out, a whole number: ${f.hidden}`).toBe(true);
        if (OF_CONFIG.farLimitM === 0) expect(f.hidden, 'no limit: no model is left out').toBe(0);
        aRoomsFrame(f, `frame ${i}`);
        expect(same(f, read[0]), 'at rest every frame draws the same').toBe(true);
      }
      measure(ESCAPE, 'the config\'s keys', read[0]);
      // Against the frame with none, on the same page: the config's keys spare where either saving is on.
      await w.set(NONE);
      const none = (await w.frames(2))[1];
      measure(ESCAPE, 'no saving under the roof', none);
      if (OF_CONFIG.farLimitM > 0 || !OF_CONFIG.mirror) fewer(read[0], none, 'the config\'s keys against the frame with none');
      else expect(same(read[0], none), 'the config\'s keys spare nothing: the frame with none').toBe(true);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);

  it('at the escape each saving alone spares draw calls and triangles against the frame with none, a saving taken back gives that frame again, both together spare more than either, and a value a key would not hold is refused', async () => {
    await onAPage(async (open) => {
      const w = await opened(open, ESCAPE);
      await w.enter();
      await w.frame();

      // No saving: no limit, the mirror drawn.
      expect(await w.set(NONE)).toEqual({ farLimitM: 0, mirror: true });
      const none = await w.frames(REST_FRAMES);
      for (const f of none) {
        expect(f.hidden, 'no limit: no model is left out').toBe(0);
        aRoomsFrame(f, 'no saving');
        expect(same(f, none[0]), 'at rest every frame with no saving draws the same').toBe(true);
      }
      const today = none[0];
      measure(ESCAPE, 'no saving under the roof', today);

      // The mirror left out, alone: each eye is lighter, and no model is left out.
      expect(await w.set({ mirror: 0 })).toEqual({ farLimitM: 0, mirror: false });
      const noMirror = await w.frames(2);
      for (const f of noMirror) {
        expect(f.hidden).toBe(0);
        aRoomsFrame(f, 'the mirror left out');
        fewer(f, today, 'the mirror left out, alone');
        fewer(f.second, today.second, 'the mirror left out, an eye');
        expect(same(f, noMirror[0])).toBe(true);
      }
      measure(ESCAPE, 'the mirror left out, alone', noMirror[0]);
      await w.set({ mirror: 1 });
      for (const f of await w.frames(2)) expect(same(f, today), 'the mirror drawn again: the frame with no saving again, count for count').toBe(true);

      // The far limit alone: models are left out of both eyes, and of the mirror with them.
      expect(await w.set({ farLimitM: FAR_M })).toEqual({ farLimitM: FAR_M, mirror: true });
      const far = await w.frames(2);
      for (const f of far) {
        expect(f.hidden, `models stand further than ${FAR_M} m from the altar: the limit leaves them out`).toBeGreaterThan(0);
        aRoomsFrame(f, 'the far limit');
        fewer(f, today, 'the far limit alone');
        fewer(f.second, today.second, 'the far limit alone, an eye');
        expect(same(f, far[0])).toBe(true);
      }
      measure(ESCAPE, `the far limit alone, ${FAR_M} m`, far[0]);
      // A nearer limit leaves more out, and draws fewer.
      await w.set({ farLimitM: FAR_M / 2 });
      const nearer = (await w.frames(2))[1];
      expect(nearer.hidden, 'a limit half as far leaves more models out').toBeGreaterThan(far[0].hidden);
      fewer(nearer, far[0], 'a limit half as far');
      measure(ESCAPE, `the far limit alone, ${FAR_M / 2} m`, nearer);
      // Taken back: every model is drawn again.
      await w.set({ farLimitM: 0 });
      for (const f of await w.frames(2)) {
        expect(f.hidden).toBe(0);
        expect(same(f, today), 'the limit taken back: the frame with no saving again, count for count').toBe(true);
      }

      // Both together: lighter than either alone, and the limit leaves out what it left out alone.
      expect(await w.set({ farLimitM: FAR_M, mirror: 0 })).toEqual({ farLimitM: FAR_M, mirror: false });
      const both = await w.frames(3);
      expect(same(both[2], both[1]), 'both: at rest two frames in a row draw the same').toBe(true);
      aRoomsFrame(both[2], 'both savings');
      expect(both[2].hidden).toBe(far[0].hidden);
      fewer(both[2], far[0], 'both, against the far limit alone');
      fewer(both[2], noMirror[0], 'both, against the mirror left out alone');
      measure(ESCAPE, `the far limit at ${FAR_M} m and the mirror left out`, both[2]);

      // What a key would not hold is refused, by its name, and nothing changes.
      const before = await w.inForce();
      for (const [bad, names] of [
        [{ farLimitM: -1 }, 'headsetRoomFarLimitM'],
        [{ farLimitM: '40' }, 'headsetRoomFarLimitM'],
        [{ mirror: 2 }, 'headsetRoomMirror'],
        [{ farLimitM: 10, shadowEveryFrames: 1 }, 'shadowEveryFrames'],
        ['40', 'spareUnderRoof()'],
        [null, 'spareUnderRoof()'],
      ]) {
        const words = await w.refused(bad);
        expect(words, `${JSON.stringify(bad)} is refused`).not.toBeNull();
        expect(words, `the refusal of ${JSON.stringify(bad)} names what is wrong`).toContain(names);
        expect(await w.inForce(), `after ${JSON.stringify(bad)} nothing is changed`).toEqual(before);
      }
      expect(same(await w.frame(), both[2]), 'and the frame draws as before the refusals').toBe(true);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);

  it('in the flooded room the mirror left out and the far limit draw fewer than the frame with none, and taken back the same again', async () => {
    await onAPage(async (open) => {
      const w = await opened(open, FLOODED);
      await w.enter();
      await w.frame();
      await w.set(NONE);
      const none = await w.frames(REST_FRAMES);
      for (const f of none) {
        expect(f.hidden).toBe(0);
        aRoomsFrame(f, 'no saving');
        expect(same(f, none[0]), 'at rest every frame with no saving draws the same').toBe(true);
      }
      measure(FLOODED, 'no saving under the roof', none[0]);
      await w.set({ mirror: 0 });
      const noMirror = (await w.frames(2))[1];
      fewer(noMirror, none[0], 'the mirror left out, alone');
      measure(FLOODED, 'the mirror left out, alone', noMirror);
      await w.set({ farLimitM: FAR_M });
      const both = (await w.frames(2))[1];
      aRoomsFrame(both, 'both savings');
      // The limit may leave no model out of this room's eyes: no more is drawn than with the mirror left out alone.
      expect(both.calls, 'with the far limit as well, no more draw calls').toBeLessThanOrEqual(noMirror.calls);
      expect(both.triangles, 'with the far limit as well, no more triangles').toBeLessThanOrEqual(noMirror.triangles);
      measure(FLOODED, `the far limit at ${FAR_M} m and the mirror left out`, both);
      await w.set(NONE);
      for (const f of await w.frames(2)) expect(same(f, none[0]), 'taken back: the frame with no saving again, count for count').toBe(true);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);

  it('under the open sky the two savings change nothing: at the walk\'s start a frame of a session draws the same, count for count, whatever they hold', async () => {
    await onAPage(async (open) => {
      const w = await opened(open, START);
      await w.enter();
      await w.frame();
      await w.set(NONE);
      const none = await w.frames(REST_FRAMES);
      // The open sky's own savings are the config's: at rest the last frames draw the same.
      expect(same(none[REST_FRAMES - 1], none[REST_FRAMES - 2]), 'at rest two frames in a row draw the same').toBe(true);
      const today = none[REST_FRAMES - 1];
      for (const to of [{ mirror: 0 }, { farLimitM: FAR_M }, { farLimitM: 1 }, { farLimitM: 0, mirror: 1 }]) {
        await w.set(to);
        for (const f of await w.frames(2)) {
          expect(same(f, today), `${JSON.stringify(to)}: the open sky's frame is drawn as before, count for count`).toBe(true);
          expect(f.hidden, `${JSON.stringify(to)}: the open sky's own limit leaves out what it left out`).toBe(today.hidden);
        }
      }
      measure(START, 'the open sky, whatever the two keys hold', today);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);

  it('the flat view is drawn as before: at the escape the same state at the same tick draws the same flat frame before a session with both savings on and after it', async () => {
    await onAPage(async (open) => {
      const w = await opened(open, ESCAPE);
      // Both savings, set before the flat view draws.
      await w.set({ farLimitM: FAR_M, mirror: 0 });
      expect(await w.anew(ESCAPE)).toBe(0);
      const before = await w.flatFrame();
      expect(before.calls, 'the flat frame\'s draw calls').toBeGreaterThan(0);
      await w.enter();
      const inSession = await w.frames(1 + REST_FRAMES);
      const rest = inSession[inSession.length - 1];
      expect(rest.hidden, 'the session\'s frame leaves models out of the eyes').toBeGreaterThan(0);
      // The flat frame draws once what a session draws for each of two eyes; with both savings on, the whole frame of
      // the session at rest is lighter than the one flat frame.
      fewer(rest, before, 'the session\'s frame at rest with both savings on, against the flat frame');
      await w.page.evaluate(() => window.showcase.leaveHeadset());
      // The same state at the same tick, after the session: the run made anew, and its first frame drawn flat.
      expect(await w.anew(ESCAPE)).toBe(0);
      const after = await w.flatFrame();
      expect(after, 'after the session the flat view draws what it drew before it: no model stays left out, and the mirror is drawn').toEqual(before);
      console.log(`MEASURE ${JSON.stringify({ preset: ESCAPE, set: 'the flat frame before and after a session with both savings on', window: small, tier: TIER, before, after })}`);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);
});
