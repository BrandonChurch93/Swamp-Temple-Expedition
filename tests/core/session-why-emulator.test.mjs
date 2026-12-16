// Why a frame of a session drew the sun's shadow map, as the page's report says it in one word, on the headset
// emulator (the lead's rulings SS-31 of Dec 15, 2026, row 4, and SS-33, row 10). The word and its order stand in
// src/core/session-spare.ts (MapWhy) and are held, with no page, in tests/core/session-spare-why.test.ts; here the
// built site draws, in mode live at the rough tier, with the emulator (iwer, a dev dependency) put into the page by
// the browser's driver, the page's clock stepped and its display frames handed out by the test one at a time, as
// tests/core/session-spare-emulator.test.mjs does it.
// By what it is read: the page's own report, info().world.device.spared: `shadowDrawn` (whether the frame drew the
// map) and `why` (the word); and the state's own walker (where his head is, the count of the flash). Never from a
// picture: this file takes none and opens none.
// Held, in one case, with the kept map (the shadow key at 0, set by the case, whatever the config holds):
//   - the first frame of a session says `first`, and a frame at rest says nothing and draws no map;
//   - the three wirings of the page that make a kept map be drawn anew, each by its own word in the frame after it
//     and by no word in the frames at rest after that:
//       the run made anew (a take loaded, as the start-again of the end makes it) says `runAnew`;
//       a set-back of the walk under the open sky (the stick pushed to one side, the walk sets him back) says
//       `setBack`, the first of the words that hold in that frame;
//       the walker's eyes come into another area of the open sky, by his own walk straight on with no set-back on
//       the way, and the frame says `area`;
//   - a walk that stays in its area and is not set back says none of those three.
// NOT held here: how any of it looks or feels in a real headset (UNKNOWN); the words `key`, `count` and `changed`
// on the page (the quick file holds the rule; tests/core/session-spare-emulator.test.mjs holds the frames the
// shadow key names); the rooms under the roof, where no map is drawn and the word is null.
// A page whose graphics context the machine lost is taken once more, and no third time (tests/hands/once-more.mjs).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { unitBoxes } from '../../src/build/view-cameras.ts';
import { OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { boxNameAt } from '../../src/core/session-spare.ts';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-core-session-why', 'dist');
/** How long the build may take, and the one case: the file's own bounds, no numbers of the world. */
const BUILD_MS = 600000;
const TEST_MS = 1800000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 4;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The tier the page is opened at: the lightest. */
const TIER = 'rough';
/**
 * The preset the page is opened at and the run is made anew at, a unit under the open sky. Found by a walk on the
 * emulator, Dec 15, 2026, and held by the case itself, which fails where it is no longer so: from here the stick
 * pushed to one side walks him to where the walk sets him back, and the stick pushed away walks him into the next
 * area with no set-back on the way.
 */
const AT = 'crossing';
/** The stick of the other hand, pushed to the side on which the walk sets him back from here, and pushed away. */
const TO_THE_SIDE = [-1, 0];
const AWAY = [0, -1];
/** The stick let go. */
const LET_GO = [0, 0];
/** How many frames at rest are read after a frame that drew the map: the file's own number. */
const REST_FRAMES = 2;
/** How often the page is asked whether it is ready, in milliseconds: the file's own number. */
const ASK_MS = 100;
/** The most seconds of the walk's clock a walk straight on is stepped for before the case gives up: the file's own bound. */
const WALK_SECONDS = 60;
const hz = config.clock.tickHz;
/** The areas' boxes, one a unit, as the page finds the area of the walker's eyes (src/core/session-spare.ts, boxNameAt). */
const boxes = unitBoxes(JSON.parse(readFileSync(rootPath('world', 'layout.json'), 'utf8')));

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

/** One page of the site for the case, and once more on a page of its own where the machine ended the first (../hands/once-more.mjs). */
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
 * `window.frame()` runs the ones that wait, once. So the test hands out every frame of the session. Nothing of the
 * page is changed by it.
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
  /** One frame of the session, handed out and read: whether it drew the map, and the word. */
  const frame = async () => {
    const got = await page.evaluate(() => {
      const from = window.showcase.info().world.device.framesDrawn;
      const ran = window.frame();
      const device = window.showcase.info().world.device;
      return { from, ran, framesDrawn: device.framesDrawn, spared: device.spared, tick: window.showcase.state().tick };
    });
    expect(got.ran, 'a frame of the session waited to be run').toBeGreaterThan(0);
    expect(got.framesDrawn, 'the frame the test handed out was drawn').toBe(got.from + 1);
    return { index: got.framesDrawn - 1, tick: got.tick, shadowDrawn: got.spared.shadowDrawn, why: got.spared.why };
  };
  /** So many frames at rest, one after the other: each draws no map and says no word. */
  const atRest = async (after) => {
    for (let i = 0; i < REST_FRAMES; i += 1) {
      const f = await frame();
      expect(f.shadowDrawn, `${after}: frame ${i + 1} at rest draws no map`).toBe(false);
      expect(f.why, `${after}: frame ${i + 1} at rest says no word`).toBeNull();
    }
  };
  /** The run made anew at a preset, at tick 0: a take of the preset, with the page's seed and no inputs. */
  const anew = (at) => page.evaluate(async (name) => { await window.showcase.loadTake({ preset: name, seed: window.showcase.state().seed, inputs: [] }); return window.showcase.state().tick; }, at);
  /** The stick of the other hand: pushed away it walks the walker straight ahead. The device is read at a frame. */
  const stick = (x, y) => page.evaluate(([which, ax, ay]) => window.emulator.controllers[which].updateAxes('thumbstick', ax, ay), [OTHER_HAND_SIDE, x, y]);
  /** Where the walker stands: the tick, his head, the count of the flash, and the area his head stands in by the layout's boxes. */
  const walker = async (ticks = 0) => {
    const s = await page.evaluate((t) => { if (t > 0) window.showcase.step(t); const state = window.showcase.state(); return { tick: state.tick, head: state.walker.head.p, flashTicks: state.walker.flashTicks }; }, ticks);
    return { ...s, area: boxNameAt(boxes, s.head) };
  };
  /** The walk stepped a tick at a time until `until` says so of the walker, or the bound of ticks: the walker then. */
  const walkUntil = async (until) => {
    let w = await walker();
    const most = w.tick + hz * WALK_SECONDS;
    while (!until(w) && w.tick < most) w = await walker(1);
    return w;
  };
  return { page, said, enter, frame, atRest, anew, stick, walker, walkUntil };
}

describe('why a frame of a session drew the shadow map, by the page\'s word, on the headset emulator', () => {
  it('says first in the first frame, and by its own word each of the three wirings of a kept map: the run made anew, a set-back, another area; at rest no word and no map', async () => {
    await onAPage(async (open) => {
      const w = await opened(open, AT);
      // The kept map, whatever the config's key holds: set before the session.
      expect(await w.page.evaluate(() => window.showcase.spareHeadset({ shadowEveryFrames: 0 }).shadowEveryFrames)).toBe(0);
      expect(await w.page.evaluate(() => window.showcase.info().world.device.spared.why), 'before a frame of a session is drawn the report says no word').toBeNull();
      await w.enter();
      const first = await w.frame();
      expect(first.shadowDrawn, 'the first frame of the session draws the map').toBe(true);
      expect(first.why, 'the first frame of the session').toBe('first');
      await w.atRest('after the first frame');

      // Wiring one, the run made anew: the same state, the same tick.
      expect(await w.anew(AT), 'the run made anew stands at its first tick').toBe(0);
      const again = await w.frame();
      expect(again.shadowDrawn, 'the frame after the run is made anew draws the map anew').toBe(true);
      expect(again.why, 'the frame after the run is made anew').toBe('runAnew');
      await w.atRest('after the run made anew');

      // Wiring two, a set-back under the open sky: the stick of the other hand, pushed to the side, walks him to
      // where the walk sets him back and lays the count of its flash.
      const from = await w.walker();
      expect(from.flashTicks).toBe(0);
      await w.stick(...TO_THE_SIDE);
      // The device is read at a frame: at rest still, one that draws no map.
      const pushed = await w.frame();
      expect(pushed.why, 'the stick pushed, no tick stepped: no word').toBeNull();
      const back = await w.walkUntil((at) => at.flashTicks > 0);
      await w.stick(...LET_GO);
      expect(back.flashTicks, `walked from tick ${from.tick} to tick ${back.tick}: the walk set him back and laid the count of its flash`).toBeGreaterThan(0);
      const setBack = await w.frame();
      expect(setBack.tick).toBe(back.tick);
      expect(setBack.shadowDrawn, 'the frame of the set-back draws the map anew').toBe(true);
      expect(setBack.why, 'the frame of the set-back').toBe('setBack');
      await w.atRest('after the set-back');

      // Wiring three, another area: the run made anew once more, and a walk straight on, which meets no set-back
      // before the next area.
      expect(await w.anew(AT)).toBe(0);
      expect((await w.frame()).why, 'the run made anew once more').toBe('runAnew');
      await w.atRest('after the run made anew once more');
      const stood = await w.walker();
      expect(stood.area, 'he stands in an area of the layout').not.toBeNull();
      await w.stick(...AWAY);
      expect((await w.frame()).why, 'the stick pushed, no tick stepped: no word').toBeNull();
      // A second of the walk within the area he stood in: none of the three words.
      const within = await w.walker(hz);
      expect(within.area, 'a second on he stands in the area he stood in').toBe(stood.area);
      expect(within.head, 'and has walked').not.toEqual(stood.head);
      expect(within.flashTicks).toBe(0);
      const walking = await w.frame();
      expect(['first', 'runAnew', 'setBack', 'area'], `a walk within an area says none of these: ${walking.why}`).not.toContain(walking.why);
      // On, until his head stands in another area; then half a second more, so that the eyes of the picture stand in it too.
      const crossed = await w.walkUntil((at) => at.area !== stood.area || at.flashTicks > 0);
      expect(crossed.flashTicks, 'no set-back on the way').toBe(0);
      expect(crossed.area, `walked from ${stood.area} at tick ${stood.tick} to tick ${crossed.tick}: another area`).not.toBe(stood.area);
      expect(crossed.area, 'an area of the layout').not.toBeNull();
      const beyond = await w.walker(Math.round(hz / 2));
      await w.stick(...LET_GO);
      expect(beyond.area, 'half a second on he stands in the area he came into').toBe(crossed.area);
      expect(beyond.flashTicks).toBe(0);
      const inNext = await w.frame();
      expect(inNext.shadowDrawn, 'the frame after his eyes came into another area draws the map anew').toBe(true);
      expect(inNext.why, 'the frame after his eyes came into another area').toBe('area');
      await w.atRest('after the other area');
      console.log(`MEASURE ${JSON.stringify({ window: small, tier: TIER, preset: AT, setBack: { stick: TO_THE_SIDE, fromTick: from.tick, atTick: back.tick, fromArea: from.area, toArea: back.area }, area: { stick: AWAY, from: stood.area, to: crossed.area, atTick: crossed.tick } })}`);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);
});
