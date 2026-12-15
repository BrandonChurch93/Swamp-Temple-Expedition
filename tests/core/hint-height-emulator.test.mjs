// The height of the line of the next owed act in a session of the headset emulator (the lead's ruling SS-3 of
// Dec 14, 2026, thing 5: "New tests on the emulator: a head at 1.20 m and a head at 1.80 m each get the line at
// their own height"). On the site as it is built, in mode live, with the emulator (iwer, a dev dependency) put
// into the page by the browser's driver, as tests/core/hint-session-emulator.test.mjs does it: a walker whose head
// stands at a height of his own enters a session, the stick of the other hand walks him from the boat to the dock,
// and he stands there until the sentence of that state is owed. What is held, for a head at 1.20 m, at 1.80 m and
// at walk.eyeHeightM:
//   - the line stands at his own head's height over his rig, as the device has it at the tick the line appears
//     (src/core/hint-session.ts, sessionWordsHeightM; the keys messages.headsetLineLowestM, headsetLineHighestM
//     and headsetLineDropM), and in plan where it stands today: before his rig at messages.readDistanceM;
//   - it does not follow the head afterwards: he raises and lowers his head, and the line keeps its height;
//   - a head at walk.eyeHeightM has the line where it stands today; how near, in the emulator, is written out.
// Read from the page's state and from the drawer's own list of the lines it drew (info().scene.wordsDrawn),
// never from a picture: this file draws its page small, takes no picture and opens none. The clock is stepped,
// and the test hands the page's display frames out itself. A page whose graphics context the machine lost is
// taken once more, and no third time (tests/hands/once-more.mjs).
// NOT held here: whether a line at that height is comfortable to read in a real headset (UNKNOWN; the three keys
// are starting numbers); the flat page and the captures, which the tests that pin them hold unchanged.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { liftFor } from '../../src/capture/headset.ts';
import { HINT_WORDS_ID, hintWordsAt, sessionWordsHeightM } from '../../src/core/hint-session.ts';
import { turnAboutY } from '../../src/core/draw.ts';
import { glideTicks } from '../hands/glide.mjs';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const hints = JSON.parse(readFileSync(rootPath('src', 'core', 'hints.json'), 'utf8'));
const dir = rootPath('out', 'work', 'test-core-hint-height', 'dist');
/** How long the build, or one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 600000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The state the walker is walked to: the first of the table that a row of the hints is owed in. */
const DOCK = 'landing.dock';
const HEIGHTS = { lowestM: config.messages.headsetLineLowestM, highestM: config.messages.headsetLineHighestM, dropM: config.messages.headsetLineDropM };
/** How far he raises and lowers his head once the line stands: the file's own number. */
const MOVES_M = 0.25;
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

const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);

/** One walker of a head's height, from the session's start to the line at the dock and after. */
async function walkerOf(opened, headM) {
  const hz = config.clock.tickHz;
  const afterTicks = hints.afterSeconds * hz;
  const owed = hints.rows.find((row) => row.states.includes(DOCK));
  expect(owed, `a row of src/core/hints.json is owed in ${DOCK}`).toBeDefined();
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
  const headTo = (y) => page.evaluate((h) => window.emulator.position.set(0, h, 0), y);

  // A walker of this head's height enters the session, the controllers before him.
  const rest = Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
  await page.evaluate((at) => {
    const e = window.emulator;
    e.primaryInputMode = 'controller';
    for (const c of Object.keys(at)) e.controllers[c].position.set(at[c][0], at[c][1], at[c][2]);
  }, rest);
  await headTo(headM);
  expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
  await seen();
  await step(1);
  let s = await state();
  expect(s.walker.table.at).toBe('landing.boat');
  if (glideTicks(config) > 0) { await step(glideTicks(config)); s = await state(); }

  // The stick walks him to the dock; there he stands until the sentence is owed.
  const walkBound = s.tick + hz * config.messages.returnSeconds;
  await stick(sideOfHand('other'), 0, -1);
  await seen();
  s = await stepUntilAt(page, DOCK, walkBound);
  expect(s.walker.table.at).toBe(DOCK);
  const cameAt = s.tick;
  await stick(sideOfHand('other'), 0, 0);
  await seen();
  await step(cameAt + afterTicks - 1 - s.tick);
  await seen();
  expect(await hintDrawn(), `${DOCK}, one tick short of hints.afterSeconds`).toEqual([]);
  await step(1);
  s = await state();
  expect(s.tick).toBe(cameAt + afterTicks);
  await seen();
  const drawn = await hintDrawn();
  expect(drawn.map((line) => line.text)).toEqual([owed.words]);
  const overRig = drawn[0].at[1] - s.walker.rig.p[1];
  /** The lift the page says of the session at this read, before he moves his head (src/capture/headset.ts). */
  const raisedM = (await info()).world.device.raisedM;
  // In plan it stands where it stands today: before his rig, messages.readDistanceM from it.
  const today = hintWordsAt({ p: s.walker.rig.p, q: turnAboutY(s.walker.rig.yawDeg) }, { readDistanceM: config.messages.readDistanceM, eyeHeightM: config.walk.eyeHeightM, letterHeightM: config.engine.wordsLetterHeightM });
  for (const i of [0, 2]) expect(drawn[0].at[i], `the line's place in plan, axis ${i}`).toBeCloseTo(today[i], 6);

  // It does not follow the head afterwards: he raises his head, then lowers it under where it was; the line keeps its height.
  const kept = [];
  /** The lift the page says of the session after each of the two moves (src/capture/headset.ts). */
  const liftsAfter = [];
  for (const y of [headM + MOVES_M, headM - MOVES_M]) {
    await headTo(y);
    await seen();
    await step(hz);
    await seen();
    const now = await hintDrawn();
    const t = await state();
    expect(Math.abs(t.walker.head.p[1] - s.walker.head.p[1]), 'the walk has his head at its new height').toBeGreaterThan(MOVES_M / 2);
    kept.push(now.length === 1 ? now[0].at[1] - t.walker.rig.p[1] : null);
    liftsAfter.push((await info()).world.device.lift);
  }
  expect(said).toEqual([]);
  return { overRig, kept, todayOverRig: today[1] - s.walker.rig.p[1], eyesOverRig: s.walker.head.p[1] - s.walker.rig.p[1], raisedM, liftsAfter };
}

/** One page of the site for a case, and once more on a page of its own where the machine ended the first (./once-more.mjs). */
const onAPage = (onPage) => onceMore(async (before) => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  if (!launched?.browser.isConnected()) launched = await launchBrowser();
  const opened = await openPage(launched.browser, small);
  contexts.push(opened.context);
  try {
    return await onPage(opened);
  } catch (error) {
    const asked = await lostOn(opened.page);
    if (!asked?.lost) throw error;
    throw new Error(`${MACHINE_ENDS[1]}: page ${before + 1} of 2 at most, after ${asked.frames} frames of the session read by the device. The failure it made: ${String(error?.message ?? error).split('\n')[0]}`, { cause: error });
  }
}, async () => undefined);

describe('the height of the line of the next owed act in a session of the headset emulator', () => {
  for (const headM of [1.2, 1.8]) {
    it(`a head at ${headM.toFixed(2)} m gets the line at its own height over the rig, and the line does not follow the head afterwards`, async () => {
      let got;
      await onAPage(async (opened) => { got = await walkerOf(opened, headM); });
      expect(sessionWordsHeightM(headM, HEIGHTS)).toBe(headM);
      // His eyes as the walk has them: his head as the device has it and the lift of a session with it (the keys
      // engine.headsetLiftSeconds and engine.headsetLiftMarginM), which the page says of itself and the walk's state holds.
      const liftM = liftFor(headM, config.walk.eyeHeightM, config.engine.headsetLiftMarginM);
      expect(liftM, 'the lift this head gets').toBeCloseTo({ 1.2: config.walk.eyeHeightM - 1.2, 1.8: 0 }[headM], 9);
      expect(got.raisedM, 'the lift the page says of the session').toBeCloseTo(liftM, 6);
      expect(got.eyesOverRig, 'his eyes over his rig as the walk has them').toBeCloseTo(headM + liftM, 5);
      expect(got.overRig, 'the line over his rig').toBeCloseTo(headM + liftM, 5);
      expect(got.overRig, 'the line at his eyes as the walk has them').toBeCloseTo(got.eyesOverRig, 5);
      // A head no lift raises tells his eyes from a fixed number as before. A lifted head's eyes are at walk.eyeHeightM
      // itself; that its line is laid at HIS eyes all the same is held where it shows: before the lift, and when he
      // stands higher afterwards (tests/core/controls-emulator.test.mjs).
      if (liftM === 0) expect(Math.abs(got.overRig - config.walk.eyeHeightM), 'not at walk.eyeHeightM, where it stood before this rule').toBeGreaterThan(0.1);
      else expect(got.overRig, 'a lifted head has its eyes, and its line, at walk.eyeHeightM').toBeCloseTo(config.walk.eyeHeightM, 5);
      if (liftM === 0) {
        for (const kept of got.kept) expect(kept, 'the head moved: the line keeps its height').toBe(got.overRig);
      } else {
        // A lifted head (the lead's rulings SS-19 of Dec 14, 2026, point 2 (b), and SS-21, point 1). The first move
        // is a higher head of his own held for one second: at its read the line keeps its height, exactly, and the
        // lift's size has become what keeps that head at walk.eyeHeightM. Through the second move, under where he
        // was, the lift comes down to that size and rests, and the line is laid anew at his eyes as the walk has
        // them then: his head and the lift the page says of itself.
        expect(got.kept[0], 'the head moved: the line keeps its height').toBe(got.overRig);
        expect(got.liftsAfter.map((lift) => lift.toM), 'the lift went down to 0.20 m and did not grow when he bent under').toEqual([expect.closeTo(liftM - MOVES_M, 6), expect.closeTo(liftM - MOVES_M, 6)]);
        expect(got.liftsAfter[1], 'the lift rests at 0.20 m').toEqual({ toM: expect.closeTo(0.2, 6), nowM: expect.closeTo(0.2, 6), rests: true });
        expect(got.kept[1], 'the lift came down and rests: the line stands at his eyes as the walk has them then').toBeCloseTo(headM - MOVES_M + got.liftsAfter[1].nowM, 5);
        expect(got.kept[1]).toBeCloseTo(1.15, 5);
      }
    }, TEST_MS);
  }

  it('a head at walk.eyeHeightM has the line where it stands today', async () => {
    let got;
    await onAPage(async (opened) => { got = await walkerOf(opened, config.walk.eyeHeightM); });
    expect(got.overRig).toBeCloseTo(config.walk.eyeHeightM, 6);
    expect(got.overRig).toBeCloseTo(got.todayOverRig, 6);
    for (const kept of got.kept) expect(kept).toBe(got.overRig);
    console.log(`a head at walk.eyeHeightM (${config.walk.eyeHeightM} m) in the emulator: the line stands ${got.overRig} m over the rig; today's rule has it at ${got.todayOverRig} m; apart by ${Math.abs(got.overRig - got.todayOverRig)} m`);
  }, TEST_MS);
});
