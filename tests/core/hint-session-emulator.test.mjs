// The page's line of the next owed act in a session of the headset emulator (the lead's ruling of Dec 10, 2026,
// 10:51 PM MT, the deputy's note n3927: "a case on the emulator, red first, that a session shows the line").
// On the site as it is built, in mode live, with the emulator (iwer, a dev dependency) put into the page by the
// browser's driver, as tests/hands/dropped-emulator.test.mjs does it: a session is entered, the stick of the
// other hand walks the walker from the boat to the dock, and he stands there. The sentence of the first row of
// src/core/hints.json owed in that state is not drawn before hints.afterSeconds have gone since he came there;
// from that tick on the page's drawer draws it in the session's frame as one line of words in the world
// (src/core/hint-session.ts): before his rig at messages.readDistanceM, at walk.eyeHeightM over it, its letters
// engine.wordsLetterHeightM tall. On the boat, where a desktop is told of its keys at once, a session is told
// nothing: no tell that names keys shows in a headset (the lead's ruling of 7:43 PM MT). Once the session is
// left the line is no longer handed to the drawer.
// Read from the page's state and from the drawer's own list of the lines it drew (info().scene.wordsDrawn),
// never from a picture: this file draws its page small, takes no picture and opens none. The clock is stepped
// (window.showcase.step), so no wall time is waited on; the test hands the page's display frames out itself and
// waits for the frame the device read, never for a time. A page whose graphics context the machine lost is
// taken once more, and no third time (tests/hands/once-more.mjs).
// NOT held here: how the letters read in a headset (no picture is judged); a real headset; the flat page's line,
// which tests/core/hint-tell-form.test.ts, tests/core/hint-tell.test.ts and src/core/hint-line.test.ts hold.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { HINT_WORDS_ID, hintWordsAt } from '../../src/core/hint-session.ts';
import { turnAboutY } from '../../src/core/draw.ts';
import { glideTicks } from '../hands/glide.mjs';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const hints = JSON.parse(readFileSync(rootPath('src', 'core', 'hints.json'), 'utf8'));
const dir = rootPath('out', 'work', 'test-core-hint-session', 'dist');
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 600000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The state the walker is walked to: the first of the table that a row of the hints is owed in. */
const DOCK = 'landing.dock';
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

afterEach(async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
}, TEST_MS);

afterAll(async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

/** Whether a page's graphics context is lost, and how many frames of the session the device has read by then. */
const lostOn = (page) => page.evaluate(() => {
  const lost = window.contextLost === true || [...document.querySelectorAll('canvas')].some((canvas) => {
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return Boolean(gl && gl.isContextLost());
  });
  let frames = null;
  try { frames = window.showcase.info().world.device.frames; } catch { frames = null; }
  return { lost, frames };
}).catch(() => null);

/** The page's clock stepped a tick at a time until the table has the walker at a place, or the bound of ticks. */
const stepUntilAt = (page, place, bound) => page.evaluate(([to, most]) => {
  let s = window.showcase.state();
  while (s.walker.table.at !== to && s.tick < most) {
    window.showcase.step(1);
    s = window.showcase.state();
  }
  return s;
}, [place, bound]);

describe('the line of the next owed act in a session of the headset emulator', () => {
  it('is drawn as words in the world from hints.afterSeconds after he came to the dock, before his rig at reading distance, and not before; on the boat a session is told of no keys; a session left, it is drawn no more', async () => {
    const hz = config.clock.tickHz;
    const afterTicks = hints.afterSeconds * hz;
    const owed = hints.rows.find((row) => row.states.includes(DOCK));
    expect(owed, `a row of src/core/hints.json is owed in ${DOCK}`).toBeDefined();
    expect(hints.rows.some((row) => row.states.includes('landing.boat')), 'no row is owed on the boat: what a desktop is told there is a tell of its keys').toBe(false);
    const numbers = { readDistanceM: config.messages.readDistanceM, eyeHeightM: config.walk.eyeHeightM, letterHeightM: config.engine.wordsLetterHeightM };
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);

    const onPage = async (opened) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      const said = [];
      page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier: 'rough', device: 'headset' }).toString()}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
      await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
      // The clock is stepped from here on: it follows real time no more.
      await page.evaluate(() => window.showcase.step(0));
      const state = () => page.evaluate(() => window.showcase.state());
      const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
      const info = () => page.evaluate(() => window.showcase.info());

      // From here on the test hands out the page's display frames.
      await page.evaluate(() => {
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
      });
      const seen = async () => {
        const got = await page.evaluate(() => {
          const from = window.showcase.info().world.device.frames;
          const ran = window.frame();
          return { from, ran, now: window.showcase.info().world.device.frames };
        });
        expect(got.ran, 'a frame of the session waited to be run').toBeGreaterThan(0);
        expect(got.now, 'the device read the frame the test asked for').toBe(got.from + 1);
      };
      /** The lines of the hint that the page's drawer drew in the session's newest frame. */
      const hintDrawn = async () => (await info()).scene.wordsDrawn.filter((line) => line.id === HINT_WORDS_ID);
      const stick = (c, x, y) => page.evaluate(([which, ax, ay]) => window.emulator.controllers[which].updateAxes('thumbstick', ax, ay), [c, x, y]);

      // A walker of the config's eye height enters the session, the controllers before him.
      const rest = Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
      await page.evaluate(({ eye, at }) => {
        const e = window.emulator;
        e.primaryInputMode = 'controller';
        e.position.set(0, eye, 0);
        for (const c of Object.keys(at)) e.controllers[c].position.set(at[c][0], at[c][1], at[c][2]);
      }, { eye: config.walk.eyeHeightM, at: rest });
      expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
      await seen();
      await step(1);
      let s = await state();

      // On the boat, the whole glide through: a session is told nothing, of keys or of an act.
      expect(s.walker.table.at).toBe('landing.boat');
      await seen();
      expect(await hintDrawn(), 'on the boat, at the first tick of the session').toEqual([]);
      if (glideTicks(config) > 0) { await step(glideTicks(config)); s = await state(); }
      expect(s.walker.table.at).toBe('landing.boat');
      await seen();
      expect(await hintDrawn(), 'on the boat, the glide over').toEqual([]);

      // The stick walks him to the dock; there he stands.
      const walkBound = s.tick + hz * config.messages.returnSeconds;
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      s = await stepUntilAt(page, DOCK, walkBound);
      expect(s.walker.table.at).toBe(DOCK);
      const cameAt = s.tick;
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      await seen();
      expect(await hintDrawn(), `${DOCK}, a tick after he came`).toEqual([]);

      // The last tick before the sentence is owed: still nothing.
      s = await state();
      await step(cameAt + afterTicks - 1 - s.tick);
      s = await state();
      expect(s.tick).toBe(cameAt + afterTicks - 1);
      expect(s.walker.table.at).toBe(DOCK);
      await seen();
      expect(await hintDrawn(), `${DOCK}, one tick short of hints.afterSeconds`).toEqual([]);

      // The tick it is owed at: the drawer draws the row's sentence, before his rig.
      await step(1);
      s = await state();
      expect(s.tick).toBe(cameAt + afterTicks);
      await seen();
      const drawn = await hintDrawn();
      expect(drawn.map((line) => line.text), `${DOCK}, hints.afterSeconds after he came: the session shows the line`).toEqual([owed.words]);
      const at = hintWordsAt({ p: s.walker.rig.p, q: turnAboutY(s.walker.rig.yawDeg) }, numbers);
      for (const i of [0, 1, 2]) expect(drawn[0].at[i], `the line's place, axis ${i}`).toBeCloseTo(at[i], 6);
      expect(Math.hypot(drawn[0].at[0] - s.walker.rig.p[0], drawn[0].at[2] - s.walker.rig.p[2]), 'in plan, messages.readDistanceM from his rig').toBeCloseTo(config.messages.readDistanceM, 6);
      expect(drawn[0].at[1] - s.walker.rig.p[1], 'walk.eyeHeightM over his rig').toBeCloseTo(config.walk.eyeHeightM, 6);
      // The flat page's own line is not written for a headset that stands alone.
      expect(await page.evaluate(() => { const e = document.getElementById('hint'); return e === null || e.hidden; }), 'the flat page\'s line').toBe(true);

      // The session left: the line is handed to the drawer no more.
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      expect(await hintDrawn(), 'no headset hint reaches the flat page before its first tick').toEqual([]);
      expect((await state()).tick, 'leaving and reading the page ran no tick').toBe(s.tick);
      await step(1);
      await page.evaluate(() => window.frame());
      expect(await hintDrawn(), 'after the session').toEqual([]);
      expect(said).toEqual([]);
    };

    await onceMore(async (before) => {
      for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
      if (!launched?.browser.isConnected()) launched = await launchBrowser();
      const opened = await openPage(launched.browser, small);
      contexts.push(opened.context);
      try {
        await onPage(opened);
      } catch (error) {
        const asked = await lostOn(opened.page);
        if (!asked?.lost) throw error;
        throw new Error(`${MACHINE_ENDS[1]}: page ${before + 1} of 2 at most, after ${asked.frames} frames of the session read by the device. The failure it made: ${String(error?.message ?? error).split('\n')[0]}`, { cause: error });
      }
    }, async () => undefined);
  }, TEST_MS);
});
