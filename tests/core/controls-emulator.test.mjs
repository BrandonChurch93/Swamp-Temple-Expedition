// The buttons of a headset's session, the lift, and the line of the next owed act before a turned head, in a
// session of the headset emulator (the lead's rulings of Dec 14, 2026: SS-10, points 2 to 6 and 8; SS-12, points
// 5, 7 and 8; SS-13, point 2). On the site as it is built, in mode live, with the emulator (iwer, a dev
// dependency) put into the page by the browser's driver, as tests/core/hint-height-emulator.test.mjs does it.
// Held, each on a page of its own:
//   1. THE BUTTONS. The emulator's face buttons are buttons 4 and 5 of each controller. The other hand's upper
//      button holds the walk while real time goes on (no tick in many frames of the session) and lets it go on
//      from its tick; while it is held the rest's line stands in the world. The main hand's lower button, held,
//      lowers the head a tick's share a tick to engine.desktopLoweredHeadM, the hands with it and the eyes of the
//      picture with it, and let go it comes up at the same speed; the other hand's lower button lowers nothing.
//      The main hand's upper button changes the turn, and a line names the new way for
//      engine.headsetTurnLineSeconds. The triggers, pulled in the middle of the walk, change nothing.
//   2. THE HINT LINE BEFORE A TURNED HEAD. A walker who stands on the dock with his head turned away from his
//      rig's facing gets the line of the next owed act before his HEAD, not before his rig, and it is laid anew
//      before his head at the tick that makes engine.headsetEndingAwaySeconds of a head turned more than
//      engine.headsetEndingAwayDegrees away from it, and at no tick before.
//   3. THE LIFT. A wearer whose head stands at 1.20 m: through the read (engine.headsetLiftSeconds) nothing is
//      lifted and a line of words laid then stands at HIS eyes, 1.20 m; then the lift comes, and once it rests
//      the walk reads his eyes at walk.eyeHeightM, the eyes of the picture stand there, and the line is laid anew
//      at that height. The room's water then sets him back at the same tick as a wearer at walk.eyeHeightM.
//   4. THE STONE. The lifted wearer beside the loose stone: out of reach with a hand near his real floor, in
//      reach with the button held, and in his hand.
// Read from the page's state, from the drawer's own list of the lines it drew (info().scene.wordsDrawn) and from
// the page's reading of where each eye stood (headsetEyes().eyes[].at), never from a picture: this file draws its
// page small, takes no picture and opens none. Except in the part of case 1 that needs real time, the clock is
// stepped and the test hands the page's display frames out itself. A page whose graphics context the machine lost
// is taken once more, and no third time (tests/hands/once-more.mjs).
// NOT held here: how any of it feels in a real headset (UNKNOWN); whether a real controller's buttons lie where
// the emulator's do; the flat page, which the tests that pin it hold unchanged.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { SESSION_SNAP_TURNING_WORDS, sessionRestingWords } from '../../src/capture/ending.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { FACE_BUTTONS, TURNS } from '../../src/capture/headset.ts';
import { ESCAPE_START_PRESET } from '../../src/capture/presets.ts';
import { SMOOTH_TURNING_WORDS } from '../../src/copy.ts';
import { turnAboutY } from '../../src/core/draw.ts';
import { beforeHead, inRig, SESSION_SAYS, standingOf, ticksOfSeconds } from '../../src/core/ending-session.ts';
import { HINT_WORDS_ID, hintWordsAt, sessionWordsHeightM } from '../../src/core/hint-session.ts';
import { HANDS } from '../../src/hands/numbers.ts';
import { glideTicks } from '../hands/glide.mjs';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const hints = JSON.parse(readFileSync(rootPath('src', 'core', 'hints.json'), 'utf8'));
const dir = rootPath('out', 'work', 'test-core-controls', 'dist');
/** How long the build, or one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 600000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
const HZ = config.clock.tickHz;
const EYES = config.walk.eyeHeightM;
const LOWERED = config.engine.desktopLoweredHeadM;
const SHARE = config.engine.headsetLowerMps / HZ;
const LIFT_TICKS = Math.round(config.engine.headsetLiftSeconds * HZ);
const TURN_LINE_TICKS = ticksOfSeconds(config.engine.headsetTurnLineSeconds, HZ);
const BACK_TICKS = ticksOfSeconds(config.engine.headsetLiftBackSeconds, HZ);
const AWAY_TICKS = ticksOfSeconds(config.engine.headsetEndingAwaySeconds, HZ);
const HEIGHTS = { lowestM: config.messages.headsetLineLowestM, highestM: config.messages.headsetLineHighestM, dropM: config.messages.headsetLineDropM };
const DOCK = 'landing.dock';
/** The emulator's own names of a controller's face buttons, by its side (iwer, the Meta Quest 3). */
const FACE_IDS = { right: { lower: 'a-button', upper: 'b-button' }, left: { lower: 'x-button', upper: 'y-button' } };
/** A head that gets no lift and is not walk.eyeHeightM: the file's own number. */
const TALL_M = 1.7;
/** The low head of the lift's cases (the lead's SS-10, point 8). */
const LOW_M = 1.2;
/** How much higher the wearer of the lift's case stands for a while once the lift rests: the file's own number. */
const STANDS_M = 0.2;
/** Through how many frames of the session, in real time, the case watches a walk that rests; and through how many it holds the lowering button down then. The file's own numbers: a frame of the emulator's session takes seconds on this machine. */
const REST_FRAMES = 12;
const LOWER_FRAMES = 4;
/** How often the page is asked while real time runs, in milliseconds: the file's own number. */
const ASK_MS = 100;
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

const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** A turn about the upright by so many degrees, to the left, as the emulator's head takes it. */
const yawOf = (deg) => turnAboutY(deg);

/**
 * Opens the site with the emulator in the page at what the address asks, lays the emulator's head at a height and
 * its controllers before the walker. `realTime`: the clock is left to follow real time and the page's own frames
 * run (the caller stops both with `stepped`); else the clock is stopped and the frames are the test's before the
 * session is entered. Gives what a case reads the page by.
 */
async function entered(opened, asked, headM, realTime = false) {
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier: 'rough', device: 'headset', ...asked }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { polling: ASK_MS });
  await page.evaluate(async () => { await window.showcase.ready; });
  await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
  const state = () => page.evaluate(() => window.showcase.state());
  const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
  const info = () => page.evaluate(() => window.showcase.info());
  const headset = async () => (await info()).world.device;
  /** From here on the clock is stepped and the test hands out the page's display frames. */
  const stepped = async () => {
    await page.evaluate(() => {
      window.showcase.step(0);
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
      window.framesWaiting = () => waiting.size;
    });
    // A frame the browser was asked for before the frames became the test's runs once more by itself; the frame it asks for next waits for the test.
    await page.waitForFunction(() => window.framesWaiting() > 0, null, { polling: ASK_MS });
  };
  /** One frame of the session, handed out by the test: the device reads what the emulator has now. */
  const seen = async () => {
    const got = await page.evaluate(() => {
      const from = window.showcase.info().world.device.frames;
      const ran = window.frame();
      return { from, ran, now: window.showcase.info().world.device.frames };
    });
    expect(got.ran, 'a frame of the session waited to be run').toBeGreaterThan(0);
    expect(got.now, 'the device read the frame the test asked for').toBe(got.from + 1);
  };
  /** The eyes of the session as its next frame draws them: asked, and that one frame handed out in the same step. */
  const eyes = async () => {
    const read = await page.evaluate(() => {
      const asked = window.showcase.headsetEyes();
      window.frame();
      return asked;
    });
    const sized = read.eyes.filter((eye) => eye.pixels > 0);
    expect(sized.length, 'an eye of the session has a size').toBeGreaterThan(0);
    return sized;
  };
  /** The lines of words the page's drawer drew in the session's newest frame, by the id of the line. */
  const drawn = async (id) => (await info()).scene.wordsDrawn.filter((line) => line.id === id);
  const button = (side, id, value) => page.evaluate(([c, b, v]) => window.emulator.controllers[c].updateButtonValue(b, v), [side, id, value]);
  const face = (hand, which, down) => button(sideOfHand(hand), FACE_IDS[sideOfHand(hand)][which], down ? 1 : 0);
  /** The buttons of a controller that the session's own input source says are pressed, by their numbers. */
  const pressedOf = (side) => page.evaluate((c) => [...window.emulator.controllers[c].inputSource.gamepad.buttons].map((b, i) => (b && b.pressed ? i : null)).filter((i) => i !== null), side);
  const stick = (hand, x, y) => page.evaluate(([c, ax, ay]) => window.emulator.controllers[c].updateAxes('thumbstick', ax, ay), [sideOfHand(hand), x, y]);
  const headTo = (y) => page.evaluate((h) => window.emulator.position.set(0, h, 0), y);
  const headTurned = (deg) => page.evaluate((q) => window.emulator.quaternion.set(q[0], q[1], q[2], q[3]), yawOf(deg));
  const place = (at) => page.evaluate((to) => { for (const c of Object.keys(to)) window.emulator.controllers[c].position.set(to[c][0], to[c][1], to[c][2]); }, at);
  /** The page's clock stepped a tick at a time, and after each tick what a case reads of the walker: one call for many ticks. */
  const stepRead = (ticks) => page.evaluate((n) => {
    const rows = [];
    for (let i = 0; i < n; i += 1) {
      window.showcase.step(1);
      const s = window.showcase.state();
      const h = window.showcase.info().world.device;
      rows.push({ tick: s.tick, headM: s.walker.head.p[1] - s.walker.rig.p[1], mainM: s.walker.hands.main.p[1] - s.walker.rig.p[1], otherM: s.walker.hands.other.p[1] - s.walker.rig.p[1], raisedM: h.raisedM, lift: h.lift });
    }
    return rows;
  }, ticks);

  // A walker of this head's height, the controllers before him where a hand rests.
  const rest = Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, EYES, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
  await page.evaluate(() => { window.emulator.primaryInputMode = 'controller'; });
  await headTo(headM);
  await place(rest);
  if (!realTime) await stepped();
  expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
  if (!realTime) await seen();
  return { page, said, state, step, info, headset, stepped, seen, eyes, drawn, button, face, pressedOf, stick, headTo, headTurned, place, rest, stepRead };
}

/** One page of the site for a case, and once more on a page of its own where the machine ended the first (../hands/once-more.mjs). */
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

/** The page's clock stepped a tick at a time until the walk's count of the flash stands over nought, or the bound of ticks. */
const stepUntilSetBack = (page, bound) => page.evaluate((most) => {
  let s = window.showcase.state();
  while (!(s.walker.flashTicks > 0) && s.tick < most) {
    window.showcase.step(1);
    s = window.showcase.state();
  }
  return s;
}, bound);

describe('the buttons of a session of the headset emulator', () => {
  it('the other hand\'s upper button holds the walk and lets it go on; the main hand\'s lower button lowers the head, the hands and the eyes and lets them up; its upper button changes the turn and a line names it; the triggers change nothing', async () => {
    await onAPage(async (opened) => {
      const w = await entered(opened, {}, TALL_M, true);
      const { page } = w;
      const poll = { polling: ASK_MS };
      const tickNow = () => page.evaluate(() => window.showcase.state().tick);
      const framesNow = () => page.evaluate(() => window.showcase.info().world.device.frames);

      // REAL TIME. The walk runs by the session's own frames.
      const t0 = await tickNow();
      await page.waitForFunction((t) => window.showcase.state().tick > t + 5 && window.showcase.info().world.device.framesDrawn > 2, t0, poll);
      expect(await w.headset()).toMatchObject({ inSession: true, resting: false, says: null, mainSide: MAIN_HAND_SIDE });

      // The numbers of the face buttons, as the session's own input sources have them.
      expect(FACE_BUTTONS).toEqual({ lower: 4, upper: 5 });
      for (const side of ['left', 'right']) {
        for (const which of ['lower', 'upper']) {
          await w.button(side, FACE_IDS[side][which], 1);
          await page.waitForFunction(([c, n]) => window.emulator.controllers[c].inputSource.gamepad.buttons[n].pressed === true, [side, FACE_BUTTONS[which]], poll);
          expect(await w.pressedOf(side), `${side} ${which}`).toEqual([FACE_BUTTONS[which]]);
          await w.button(side, FACE_IDS[side][which], 0);
          await page.waitForFunction(([c, n]) => window.emulator.controllers[c].inputSource.gamepad.buttons[n].pressed === false, [side, FACE_BUTTONS[which]], poll);
        }
      }
      // Those presses were real ones: the other hand's upper button held the walk, the main hand's changed the turn. Each is put back as it was.
      let h = await w.headset();
      if (h.resting) {
        await w.face('other', 'upper', true);
        await page.waitForFunction(() => window.showcase.info().world.device.resting === false, null, poll);
        await w.face('other', 'upper', false);
      }
      h = await w.headset();
      if (h.turn !== config.walk.turn.headset) {
        await w.face('main', 'upper', true);
        await page.waitForFunction((turn) => window.showcase.info().world.device.turn === turn, config.walk.turn.headset, poll);
        await w.face('main', 'upper', false);
      }
      await page.waitForFunction(([c, n]) => window.emulator.controllers[c].inputSource.gamepad.buttons[n].pressed === false, [sideOfHand('main'), FACE_BUTTONS.upper], poll);
      // The line that names the turn stands for its time of the walk's ticks; the case waits it out, and a head that a press lowered is up again.
      await page.waitForFunction(() => { const h = window.showcase.info().world.device; return h.says === null && h.raisedM === 0 && h.resting === false; }, null, poll);
      const t1 = await tickNow();
      await page.waitForFunction((t) => window.showcase.state().tick > t + 5, t1, poll);

      // THE REST. The other hand's upper button, pressed once, holds the walk: frames of the session go on, and no tick is made.
      await w.face('other', 'upper', true);
      await page.waitForFunction(() => window.showcase.info().world.device.resting === true, null, poll);
      await w.face('other', 'upper', false);
      const heldAt = await tickNow();
      const framesAt = await framesNow();
      const heldFrom = Date.now();
      await page.waitForFunction(([f, more]) => window.showcase.info().world.device.frames >= f + more, [framesAt, REST_FRAMES], poll);
      expect(await tickNow(), `no tick while the walk rests, through ${REST_FRAMES} frames of the session`).toBe(heldAt);
      h = await w.headset();
      const restWords = sessionRestingWords(OTHER_HAND_SIDE);
      expect(restWords).toBe(`The walk is held still. Press the upper button on the ${OTHER_HAND_SIDE} controller to go on.`);
      expect(h).toMatchObject({ resting: true, says: { kind: 'rest', text: restWords } });
      // The line stands in the world, drawn by the session's frames while the walk rests: before the head, at his eyes' height.
      let line = await w.drawn(SESSION_SAYS.rest.id);
      expect(line.map((l) => l.text)).toEqual([restWords]);
      let s = await w.state();
      let stands = standingOf(s);
      expect(line[0].at[1] - stands.floorY).toBeCloseTo(sessionWordsHeightM(TALL_M, HEIGHTS), 5);
      expect(far(line[0].at, h.says.at)).toBeLessThan(1e-6);
      // The page's own words, which name a key, are not told in a session.
      expect(await page.evaluate(() => document.body.innerText)).not.toContain('Press P to go on');
      // The main hand's button that lowers the head does nothing while the walk rests: no tick, nothing lowered.
      await w.face('main', 'lower', true);
      await page.waitForFunction(([f, more]) => window.showcase.info().world.device.frames >= f + more, [await framesNow(), LOWER_FRAMES], poll);
      expect((await w.headset()).raisedM).toBe(0);
      await w.face('main', 'lower', false);
      await page.waitForFunction(([c, n]) => window.emulator.controllers[c].inputSource.gamepad.buttons[n].pressed === false, [sideOfHand('main'), FACE_BUTTONS.lower], poll);
      await page.waitForFunction((f) => window.showcase.info().world.device.frames >= f + 3, await framesNow(), poll);
      // Pressed once more, it lets the walk go on from the tick it stood at: the time held is not made up.
      await page.evaluate(() => { window.tickAtGo = null; });
      await w.face('other', 'upper', true);
      await page.waitForFunction(() => {
        if (window.showcase.info().world.device.resting) return false;
        window.tickAtGo ??= window.showcase.state().tick;
        return true;
      }, null, poll);
      await w.face('other', 'upper', false);
      const heldSeconds = (Date.now() - heldFrom) / 1000;
      const atGo = await page.evaluate(() => window.tickAtGo);
      expect(atGo).toBeGreaterThanOrEqual(heldAt);
      expect(atGo - heldAt, `held ${heldSeconds.toFixed(1)} s: the ticks of that time are not made up`).toBeLessThan((heldSeconds * HZ) / 2);
      await page.waitForFunction((t) => window.showcase.state().tick > t + 5, atGo, poll);
      expect(await w.headset()).toMatchObject({ resting: false, says: null });
      expect(await w.drawn(SESSION_SAYS.rest.id)).toEqual([]);
      console.log(`the rest in the emulator: held at tick ${heldAt} for ${heldSeconds.toFixed(2)} s of real time and ${REST_FRAMES} frames or more; ${atGo - heldAt} ticks later when the page was first asked after it was let go`);

      // STEPPED from here: the clock follows real time no more, and the frames are the test's.
      await w.stepped();
      await w.seen();
      await w.step(LIFT_TICKS);
      h = await w.headset();
      expect(h.lift, `a head of ${TALL_M} m gets no lift`).toEqual({ toM: 0, nowM: 0, rests: true });
      s = await w.state();
      const headOverRig = s.walker.head.p[1] - s.walker.rig.p[1];
      expect(headOverRig).toBeCloseTo(TALL_M, 5);
      const handsBefore = { main: s.walker.hands.main.p[1], other: s.walker.hands.other.p[1] };
      let looked = await w.eyes();
      for (const eye of looked) expect(eye.at[1], 'the picture\'s eye stands at the head the walk reads').toBeCloseTo(s.walker.head.p[1], 4);

      // THE LOWERING. While the button is not pressed nothing changes: tick after tick the head is the wearer's own.
      for (const row of await w.stepRead(30)) expect([row.headM, row.raisedM]).toEqual([expect.closeTo(headOverRig, 9), 0]);
      // The other hand's lower button lowers nothing.
      await w.face('other', 'lower', true);
      await w.seen();
      for (const row of await w.stepRead(30)) expect([row.headM, row.raisedM]).toEqual([expect.closeTo(headOverRig, 9), 0]);
      await w.face('other', 'lower', false);
      await w.seen();
      // The main hand's, held: down a tick's share a tick, to the desktop's lowered head and no lower, the hands with it.
      await w.face('main', 'lower', true);
      await w.seen();
      const whole = headOverRig - LOWERED;
      const downTicks = Math.ceil(whole / SHARE);
      let rows = await w.stepRead(downTicks + 20);
      rows.forEach((row, i) => {
        const lowered = Math.min(whole, (i + 1) * SHARE);
        expect(row.headM, `tick ${i + 1} of the lowering`).toBeCloseTo(headOverRig - lowered, 6);
        expect(row.raisedM, `tick ${i + 1}`).toBeCloseTo(0 - lowered, 6);
        expect(row.mainM, `tick ${i + 1}: the main hand`).toBeCloseTo(handsBefore.main - s.walker.rig.p[1] - lowered, 6);
        expect(row.otherM, `tick ${i + 1}: the other hand`).toBeCloseTo(handsBefore.other - s.walker.rig.p[1] - lowered, 6);
      });
      expect(rows.at(-1).headM).toBeCloseTo(LOWERED, 6);
      // What the wearer sees is what the walk reads: each eye of the picture stands at the lowered head.
      let low = await w.state();
      looked = await w.eyes();
      for (const eye of looked) expect(eye.at[1]).toBeCloseTo(low.walker.head.p[1], 4);
      expect(low.walker.head.p[1] - low.walker.rig.p[1]).toBeCloseTo(LOWERED, 6);
      // Let go: up at the same speed, to his own height, exactly.
      await w.face('main', 'lower', false);
      await w.seen();
      rows = await w.stepRead(downTicks + 20);
      rows.forEach((row, i) => expect(row.headM, `tick ${i + 1} of the coming up`).toBeCloseTo(LOWERED + Math.min(whole, (i + 1) * SHARE), 6));
      expect([rows.at(-1).headM, rows.at(-1).raisedM]).toEqual([expect.closeTo(headOverRig, 9), 0]);
      looked = await w.eyes();
      s = await w.state();
      for (const eye of looked) expect(eye.at[1]).toBeCloseTo(s.walker.head.p[1], 4);

      // THE TURN. The main hand's upper button changes it, and a line names the new way for engine.headsetTurnLineSeconds.
      expect(config.walk.turn.headset).toBe(TURNS[0]);
      expect((await w.headset()).turn).toBe(TURNS[0]);
      const box = () => page.evaluate(() => document.getElementById('smooth').checked);
      expect(await box()).toBe(false);
      await w.face('main', 'upper', true);
      await w.seen();
      h = await w.headset();
      expect(h).toMatchObject({ turn: TURNS[1], says: { kind: 'turn', text: SMOOTH_TURNING_WORDS } });
      expect(await box(), 'the start panel\'s box follows').toBe(true);
      line = await w.drawn(SESSION_SAYS.turn.id);
      expect(line.map((l) => l.text)).toEqual(['Smooth turning']);
      s = await w.state();
      stands = standingOf(s);
      // Laid before the head, at his eyes' height, messages.readDistanceM from him.
      const numbers = { readDistanceM: config.messages.readDistanceM, eyeHeightM: sessionWordsHeightM(TALL_M, HEIGHTS), letterHeightM: config.engine.wordsLetterHeightM };
      expect(far(line[0].at, beforeHead(stands.head, stands.floorY, numbers))).toBeLessThan(1e-4);
      // Held down, the button is one press.
      for (let i = 0; i < 3; i += 1) await w.seen();
      expect((await w.headset()).turn).toBe(TURNS[1]);
      await w.face('main', 'upper', false);
      await w.seen();
      await w.step(TURN_LINE_TICKS - 1);
      await w.seen();
      expect((await w.drawn(SESSION_SAYS.turn.id)).map((l) => l.text), 'one tick short of the line\'s time').toEqual(['Smooth turning']);
      await w.step(1);
      await w.seen();
      expect(await w.drawn(SESSION_SAYS.turn.id), 'the line\'s time is over').toEqual([]);
      expect((await w.headset()).says).toBeNull();
      // The smooth turn is the device's way now: the main hand's stick turns him a little at each tick.
      const yaw0 = (await w.state()).walker.rig.yawDeg;
      await w.stick('main', 1, 0);
      await w.seen();
      await w.step(10);
      expect((await w.state()).walker.rig.yawDeg - yaw0).toBeCloseTo((0 - 10 * config.walk.turn.smoothDegreesPerSecond) / HZ, 6);
      await w.stick('main', 0, 0);
      await w.seen();
      await w.step(1);
      // Pressed again: the snap, and the session's own words for it.
      await w.face('main', 'upper', true);
      await w.seen();
      expect(await w.headset()).toMatchObject({ turn: TURNS[0], says: { kind: 'turn', text: SESSION_SNAP_TURNING_WORDS } });
      expect((await w.drawn(SESSION_SAYS.turn.id)).map((l) => l.text)).toEqual(['Snap turning']);
      expect(await box()).toBe(false);
      await w.face('main', 'upper', false);
      await w.seen();
      await w.step(TURN_LINE_TICKS);
      await w.seen();
      expect(await w.drawn(SESSION_SAYS.turn.id)).toEqual([]);

      // THE TRIGGERS, pulled whole in the middle of the walk for longer than the end's hold: nothing changes.
      const before = await w.state();
      for (const hand of ['main', 'other']) await w.button(sideOfHand(hand), 'trigger', 1);
      await w.seen();
      const pulledTicks = Math.round(config.engine.headsetAgainHoldSeconds * HZ) + HZ;
      await w.step(pulledTicks);
      await w.seen();
      const after = await w.state();
      expect(after.tick).toBe(before.tick + pulledTicks);
      expect([after.walker.table.at, after.walker.rig, after.walker.head.p, after.preset]).toEqual([before.walker.table.at, before.walker.rig, before.walker.head.p, before.preset]);
      expect(JSON.stringify(after.slots[HANDS].hands)).toBe(JSON.stringify(before.slots[HANDS].hands));
      expect(await w.headset()).toMatchObject({ resting: false, says: null, turn: TURNS[0], raisedM: 0 });
      for (const hand of ['main', 'other']) await w.button(sideOfHand(hand), 'trigger', 0);
      await w.seen();
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);
});

describe('the line of the next owed act in a session of the headset emulator, and a head that is turned', () => {
  it('is laid before the HEAD and not before the rig, and laid anew before the head once it has looked away for the end\'s two keys, and at no tick before', async () => {
    await onAPage(async (opened) => {
      const w = await entered(opened, {}, TALL_M);
      const { page } = w;
      const afterTicks = hints.afterSeconds * HZ;
      const owed = hints.rows.find((row) => row.states.includes(DOCK));
      expect(owed, `a row of src/core/hints.json is owed in ${DOCK}`).toBeDefined();
      expect([config.engine.headsetEndingAwayDegrees, AWAY_TICKS]).toEqual([60, 120]);
      await w.step(1);
      let s = await w.state();
      expect(s.walker.table.at).toBe('landing.boat');
      if (glideTicks(config) > 0) { await w.step(glideTicks(config)); s = await w.state(); }
      // The stick walks him to the dock.
      const walkBound = s.tick + HZ * config.messages.returnSeconds;
      await w.stick('other', 0, -1);
      await w.seen();
      s = await page.evaluate(([to, most]) => {
        let t = window.showcase.state();
        while (t.walker.table.at !== to && t.tick < most) { window.showcase.step(1); t = window.showcase.state(); }
        return t;
      }, [DOCK, walkBound]);
      expect(s.walker.table.at).toBe(DOCK);
      const cameAt = s.tick;
      await w.stick('other', 0, 0);
      // There he turns his head 120 degrees to the left of his rig's facing, and stands until the sentence is owed.
      await w.headTurned(120);
      await w.seen();
      await w.step(cameAt + afterTicks - 1 - s.tick);
      await w.seen();
      expect(await w.drawn(HINT_WORDS_ID), `${DOCK}, one tick short of hints.afterSeconds`).toEqual([]);
      await w.step(1);
      await w.seen();
      s = await w.state();
      let line = await w.drawn(HINT_WORDS_ID);
      expect(line.map((l) => l.text)).toEqual([owed.words]);
      const numbers = { readDistanceM: config.messages.readDistanceM, eyeHeightM: sessionWordsHeightM(TALL_M, HEIGHTS), letterHeightM: config.engine.wordsLetterHeightM };
      let stands = standingOf(s);
      const beforeTheHead = beforeHead(stands.head, stands.floorY, numbers);
      const beforeTheRig = hintWordsAt({ p: s.walker.rig.p, q: turnAboutY(s.walker.rig.yawDeg) }, numbers);
      expect(far(line[0].at, beforeTheHead), 'before the head').toBeLessThan(1e-4);
      // 120 degrees apart at messages.readDistanceM: far from where the rig's facing would have it.
      expect(far(line[0].at, beforeTheRig), 'not before the rig').toBeGreaterThan(config.messages.readDistanceM);
      expect(far((await w.headset()).hintAt, line[0].at)).toBeLessThan(1e-6);
      const first = line[0].at;

      // He looks 50 degrees away from it, for twice the time: the line stays.
      await w.headTurned(120 - 50);
      await w.seen();
      await w.step(2 * AWAY_TICKS);
      await w.seen();
      expect((await w.drawn(HINT_WORDS_ID))[0].at).toEqual(first);
      // He looks 90 degrees away, one tick short of the time, then back at it for a tick: the count starts again.
      await w.headTurned(120 - 90);
      await w.seen();
      await w.step(AWAY_TICKS - 1);
      await w.headTurned(120);
      await w.seen();
      await w.step(1);
      await w.headTurned(120 - 90);
      await w.seen();
      await w.step(AWAY_TICKS - 1);
      await w.seen();
      expect((await w.drawn(HINT_WORDS_ID))[0].at, 'one tick short of the time').toEqual(first);
      // The tick that makes the time: laid anew, before the head as it is turned now.
      await w.step(1);
      await w.seen();
      s = await w.state();
      stands = standingOf(s);
      line = await w.drawn(HINT_WORDS_ID);
      expect(line.map((l) => l.text)).toEqual([owed.words]);
      expect(far(line[0].at, beforeHead(stands.head, stands.floorY, numbers)), 'laid anew before the head').toBeLessThan(1e-4);
      expect(far(line[0].at, first)).toBeGreaterThan(1);
      // Its height is the one read when the line appeared.
      expect(line[0].at[1]).toBeCloseTo(first[1], 6);
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);
});

describe('the lift of a wearer whose head stands low, in a session of the headset emulator', () => {
  /** A wearer of a head's height at the start of the escape, standing still: what the lift did, and the tick the room's water set him back at. */
  async function wearer(opened, headM) {
    const w = await entered(opened, { preset: ESCAPE_START_PRESET }, headM);
    const { page } = w;
    const lifts = headM < EYES - config.engine.headsetLiftMarginM;
    expect(await w.headset()).toMatchObject({ lift: { toM: null, nowM: 0, rests: false }, raisedM: 0 });
    // Most of the read: his head is his own.
    let rows = await w.stepRead(LIFT_TICKS - 20);
    for (const row of rows) expect([row.headM, row.lift.toM, row.raisedM], `tick ${row.tick}`).toEqual([expect.closeTo(headM, 6), null, 0]);
    // A line of words laid now, before the lift: at HIS eyes.
    await w.face('main', 'upper', true);
    await w.seen();
    let line = await w.drawn(SESSION_SAYS.turn.id);
    expect(line.length).toBe(1);
    let s = await w.state();
    const floorY = standingOf(s).floorY;
    const lineBefore = line[0].at[1] - floorY;
    expect(lineBefore, 'the line before the lift: at his own head\'s height').toBeCloseTo(sessionWordsHeightM(headM, HEIGHTS), 5);
    await w.face('main', 'upper', false);
    await w.seen();
    // The rest of the read; at its last tick the lift is decided.
    rows = await w.stepRead(20);
    for (const row of rows.slice(0, -1)) expect([row.headM, row.lift.toM], `tick ${row.tick}`).toEqual([expect.closeTo(headM, 6), null]);
    const toM = lifts ? EYES - headM : 0;
    expect(rows.at(-1).lift).toEqual({ toM: expect.closeTo(toM, 6), nowM: 0, rests: !lifts });
    expect(rows.at(-1).headM).toBeCloseTo(headM, 6);
    // The lift comes, a tick's share a tick; the line of words does not chase it.
    const coming = Math.ceil(toM / SHARE);
    if (lifts) {
      rows = await w.stepRead(coming - 1);
      rows.forEach((row, i) => {
        expect(row.headM, `tick ${i + 1} of the lift`).toBeCloseTo(headM + (i + 1) * SHARE, 6);
        expect(row.mainM - row.headM, 'the hands come with the head').toBeCloseTo(rows[0].mainM - rows[0].headM, 6);
        expect(row.lift.rests).toBe(false);
      });
      await w.seen();
      line = await w.drawn(SESSION_SAYS.turn.id);
      expect(line[0].at[1] - floorY, 'while the lift comes the line stands where it was laid').toBeCloseTo(lineBefore, 6);
      // The tick at which the lift rests.
      rows = await w.stepRead(1);
      expect(rows[0].lift).toEqual({ toM: expect.closeTo(toM, 6), nowM: expect.closeTo(toM, 6), rests: true });
      expect(rows[0].headM, 'the walk reads his eyes at walk.eyeHeightM').toBeCloseTo(EYES, 6);
    }
    await w.seen();
    s = await w.state();
    expect(s.walker.head.p[1] - s.walker.rig.p[1]).toBeCloseTo(lifts ? EYES : headM, 6);
    // The eyes of the picture stand where the walk reads them.
    for (const eye of await w.eyes()) expect(eye.at[1], 'an eye of the picture').toBeCloseTo(s.walker.head.p[1], 4);
    // The line that stood through the lift is laid anew at the height of his eyes as the walk now has them.
    line = await w.drawn(SESSION_SAYS.turn.id);
    expect(line.length, 'the turn\'s line still stands').toBe(1);
    const lineAfter = line[0].at[1] - floorY;
    expect(lineAfter).toBeCloseTo(sessionWordsHeightM(lifts ? EYES : headM, HEIGHTS), 5);
    // He stands still, and the first line's time goes over: nothing of the lift changes.
    rows = await w.stepRead(TURN_LINE_TICKS);
    for (const row of rows) expect([row.lift.nowM, row.lift.rests, row.headM], `tick ${row.tick}`).toEqual([expect.closeTo(toM, 6), true, expect.closeTo(headM + toM, 6)]);
    await w.seen();
    expect(await w.drawn(SESSION_SAYS.turn.id), 'the first line\'s time is over').toEqual([]);
    // He stands still; the room's water rises and sets him back.
    s = await w.state();
    const back = await stepUntilSetBack(page, s.tick + 4000);
    expect(back.walker.flashTicks, 'the water set him back').toBeGreaterThan(0);
    await w.seen();
    expect((await w.headset()).lift, 'the set-back leaves the lift as it was').toEqual({ toM: expect.closeTo(toM, 6), nowM: expect.closeTo(toM, 6), rests: true });

    // The way back down (the lead's ruling SS-19 of Dec 14, 2026, point 2 (b)). He stands up, STANDS_M higher, and
    // a line is laid while he stands: at HIS eyes as the walk has them at that frame, his own head and the lift,
    // and at no fixed number.
    await w.headTo(headM + STANDS_M);
    await w.seen();
    await w.face('main', 'upper', true);
    await w.seen();
    line = await w.drawn(SESSION_SAYS.turn.id);
    expect(line.length).toBe(1);
    // The floor of his rig where the set-back laid him.
    const floorBack = standingOf(await w.state()).floorY;
    const lineHigher = line[0].at[1] - floorBack;
    expect(lineHigher).toBeCloseTo(sessionWordsHeightM(headM + STANDS_M + toM, HEIGHTS), 5);
    await w.face('main', 'upper', false);
    await w.seen();
    // One tick short of engine.headsetLiftBackSeconds the lift is whole, and the walk has his eyes above.
    rows = await w.stepRead(BACK_TICKS - 1);
    for (const row of rows) expect([row.lift.toM, row.lift.nowM, row.headM], `tick ${row.tick}`).toEqual([expect.closeTo(toM, 6), expect.closeTo(toM, 6), expect.closeTo(headM + STANDS_M + toM, 6)]);
    // The tick that makes the second: the lift's size becomes what keeps his head at walk.eyeHeightM, or none.
    const backToM = lifts ? Math.max(0, toM - STANDS_M) : 0;
    rows = await w.stepRead(1);
    expect(rows[0].lift).toEqual({ toM: expect.closeTo(backToM, 6), nowM: expect.closeTo(toM, 6), rests: !lifts });
    const going = Math.ceil((toM - backToM) / SHARE - 1e-6);
    if (lifts) {
      expect(backToM).toBeGreaterThan(0);
      // Down a tick's share a tick; the line of words does not chase it.
      rows = await w.stepRead(going - 1);
      rows.forEach((row, i) => {
        expect(row.headM, `tick ${i + 1} of the way down`).toBeCloseTo(headM + STANDS_M + toM - (i + 1) * SHARE, 6);
        expect(row.mainM - row.headM, 'the hands go with the head').toBeCloseTo(rows[0].mainM - rows[0].headM, 6);
        expect(row.lift.rests).toBe(false);
      });
      await w.seen();
      line = await w.drawn(SESSION_SAYS.turn.id);
      expect(line[0].at[1] - floorBack, 'while the lift goes down the line stands where it was laid').toBeCloseTo(lineHigher, 6);
      rows = await w.stepRead(1);
      expect(rows[0].lift).toEqual({ toM: expect.closeTo(backToM, 6), nowM: expect.closeTo(backToM, 6), rests: true });
      expect(rows[0].headM, 'his eyes are not left above the height the lift first gave him').toBeCloseTo(EYES, 6);
    }
    await w.seen();
    // The line that stood through the way down is laid anew at the height of his eyes as the walk now has them; a wearer nobody lifted keeps his line where it was laid.
    line = await w.drawn(SESSION_SAYS.turn.id);
    expect(line.length, 'the turn\'s line still stands').toBe(1);
    const lineBack = line[0].at[1] - floorBack;
    expect(lineBack).toBeCloseTo(lifts ? sessionWordsHeightM(EYES, HEIGHTS) : lineHigher, lifts ? 5 : 9);
    // The eyes of the picture stand where the walk reads them: at walk.eyeHeightM over his rig, and not above.
    s = await w.state();
    expect(s.walker.head.p[1] - s.walker.rig.p[1]).toBeCloseTo(lifts ? EYES : headM + STANDS_M, 6);
    for (const eye of await w.eyes()) expect(eye.at[1], 'an eye of the picture').toBeCloseTo(s.walker.head.p[1], 4);
    // He sits again: the lift does not rise. His eyes are his own head and what is left of the lift.
    await w.headTo(headM);
    await w.seen();
    rows = await w.stepRead(TURN_LINE_TICKS);
    for (const row of rows) expect([row.lift.toM, row.lift.nowM, row.lift.rests, row.headM], `tick ${row.tick}`).toEqual([expect.closeTo(backToM, 6), expect.closeTo(backToM, 6), true, expect.closeTo(headM + backToM, 6)]);
    await w.seen();
    expect(await w.drawn(SESSION_SAYS.turn.id), 'the second line\'s time is over').toEqual([]);

    // Down to none (the lead's ruling SS-21 of Dec 14, 2026, point 6). He stands taller than walk.eyeHeightM, and a
    // line is laid while he stands: at his eyes as the walk has them at that frame, his own head and what is left
    // of the lift, as high as a line of a session is laid at all (messages.headsetLineHighestM).
    await w.headTo(TALL_M);
    await w.seen();
    await w.face('main', 'upper', true);
    await w.seen();
    line = await w.drawn(SESSION_SAYS.turn.id);
    expect(line.length).toBe(1);
    const lineTall = line[0].at[1] - floorBack;
    expect(lineTall).toBeCloseTo(sessionWordsHeightM(TALL_M + backToM, HEIGHTS), 5);
    await w.face('main', 'upper', false);
    await w.seen();
    // One tick short of the second what is left of the lift is whole; at the tick that makes it the size is none.
    rows = await w.stepRead(BACK_TICKS - 1);
    for (const row of rows) expect([row.lift.toM, row.lift.nowM], `tick ${row.tick}`).toEqual([expect.closeTo(backToM, 6), expect.closeTo(backToM, 6)]);
    rows = await w.stepRead(1);
    expect(rows[0].lift).toEqual({ toM: 0, nowM: expect.closeTo(backToM, 6), rests: !lifts });
    if (lifts) {
      // Down a tick's share a tick, to none; the line of words does not chase it.
      const goingNone = Math.ceil(backToM / SHARE - 1e-6);
      rows = await w.stepRead(goingNone - 1);
      for (const row of rows) expect(row.lift.rests, `tick ${row.tick}`).toBe(false);
      await w.seen();
      line = await w.drawn(SESSION_SAYS.turn.id);
      expect(line[0].at[1] - floorBack, 'while the lift goes down to none the line stands where it was laid').toBeCloseTo(lineTall, 6);
      rows = await w.stepRead(1);
      expect(rows[0].lift, 'the lift has come down to none and rests').toEqual({ toM: 0, nowM: 0, rests: true });
      expect(rows[0].headM, 'his eyes are his own').toBeCloseTo(TALL_M, 6);
    }
    await w.seen();
    // The line that stood through the way down to none is laid anew at his own eyes; a wearer nobody lifted keeps his line where it was laid.
    line = await w.drawn(SESSION_SAYS.turn.id);
    expect(line.length, 'the turn\'s line still stands').toBe(1);
    const lineNone = line[0].at[1] - floorBack;
    expect(lineNone).toBeCloseTo(lifts ? sessionWordsHeightM(TALL_M, HEIGHTS) : lineTall, lifts ? 5 : 9);
    s = await w.state();
    expect(s.walker.head.p[1] - s.walker.rig.p[1]).toBeCloseTo(TALL_M, 6);
    expect(w.said).toEqual([]);
    return { setBackTick: back.tick, toM, backToM, lineBefore, lineAfter, lineHigher, lineBack, lineTall, lineNone };
  }

  it('a head of 1.20 m is lifted by 0.45 m once the read is over, his eyes stand at walk.eyeHeightM after, a line laid before the lift stands at his own height and is laid anew at the new one, the room\'s water sets him back at the same tick as a wearer at walk.eyeHeightM, and when he stands up the lift comes down so that his eyes are not left above walk.eyeHeightM and does not rise again when he sits', async () => {
    let low;
    let standing;
    await onAPage(async (opened) => { low = await wearer(opened, LOW_M); });
    await onAPage(async (opened) => { standing = await wearer(opened, EYES); });
    expect(low.toM).toBeCloseTo(0.45, 6);
    expect(standing.toM).toBe(0);
    // A line at HIS eyes and not at a fixed number: before the lift the low head has it at 1.20 m, the standing head at 1.65 m.
    expect(low.lineBefore).toBeCloseTo(LOW_M, 5);
    expect(standing.lineBefore).toBeCloseTo(EYES, 5);
    expect(low.lineAfter).toBeCloseTo(EYES, 5);
    expect(standing.lineAfter).toBeCloseTo(EYES, 5);
    // And after the lift: the lifted head that stands 0.20 m higher has its line 0.20 m over walk.eyeHeightM, 0.45 m over his real head.
    expect(low.lineHigher).toBeCloseTo(EYES + STANDS_M, 5);
    expect(low.lineHigher - (LOW_M + STANDS_M)).toBeCloseTo(low.toM, 5);
    expect(standing.lineHigher).toBeCloseTo(EYES + STANDS_M, 5);
    // The way back down: after one second of standing the lift is 0.25 m, what keeps 1.40 m at walk.eyeHeightM, and the line that stood is laid anew there.
    expect(low.backToM).toBeCloseTo(0.25, 6);
    expect(low.lineBack).toBeCloseTo(EYES, 5);
    expect(standing.backToM).toBe(0);
    expect(standing.lineBack).toBeCloseTo(EYES + STANDS_M, 5);
    // Down to none: a line laid while he stands 1.70 m with 0.25 m of lift left stands as high as a session's line is laid, 1.90 m; once the lift has come down to none and rests it is laid anew at his own eyes, 1.70 m. The wearer nobody lifted has it at 1.70 m throughout.
    expect(low.lineTall).toBeCloseTo(config.messages.headsetLineHighestM, 5);
    expect(low.lineNone).toBeCloseTo(TALL_M, 5);
    expect(low.lineTall - low.lineNone).toBeGreaterThan(0.1);
    expect(standing.lineTall).toBeCloseTo(TALL_M, 5);
    expect(standing.lineNone).toBeCloseTo(TALL_M, 5);
    expect(low.setBackTick, 'the same tick of the water\'s set-back').toBe(standing.setBackTick);
    console.log(`the lift in the emulator: a head of ${LOW_M} m lifted by ${low.toM} m; the room's water set both wearers back at tick ${low.setBackTick} (${standing.setBackTick})`);
  }, TEST_MS);

  it('the lifted wearer beside the loose stone: out of reach with a hand near his real floor, in reach with the button held, and in his hand', async () => {
    await onAPage(async (opened) => {
      const stoneUnit = config.hands.build.stones.lie[0].unit;
      const w = await entered(opened, { preset: stoneUnit }, LOW_M);
      const stoneOf = (state) => state.slots[HANDS].stones.stones[0];
      const mainSide = sideOfHand('main');
      const squeeze = (value) => w.button(mainSide, 'squeeze', value);
      await w.step(LIFT_TICKS + Math.ceil((EYES - LOW_M) / SHARE));
      expect((await w.headset()).lift).toEqual({ toM: expect.closeTo(0.45, 6), nowM: expect.closeTo(0.45, 6), rests: true });
      let s = await w.state();
      expect(stoneOf(s).is).toBe('lies');
      // The main hand sets down what it holds, away from the stone: it grips it and opens.
      if (s.slots[HANDS].hands.main.holds !== null) {
        await squeeze(1);
        await w.seen();
        await w.step(1);
        await squeeze(0);
        await w.seen();
        await w.step(1);
        s = await w.state();
      }
      expect(s.slots[HANDS].hands.main.holds, 'the main hand is free').toBeNull();
      expect(stoneOf(s).is).toBe('lies');
      const lies = stoneOf(s).at;
      const floorY = s.walker.rig.p[1];
      const local = inRig({ p: s.walker.rig.p, yawDeg: s.walker.rig.yawDeg }, lies);
      /** The main hand's controller over the stone, at a height over his real floor: open for a tick, then closed for one. */
      const closeAt = async (realM, raisedM) => {
        // The walk's hand is not where the emulator has the controller's own place: it stands off it by the grip. So the
        // controller is put, the walk's hand is read, and the controller is put again by what was missing, twice: the
        // hand of the walk then stands over the stone, `realM` over his real floor and raised by `raisedM` with his head.
        let put = [local[0], realM, local[2]];
        for (let again = 0; again < 3; again += 1) {
          await w.place({ [mainSide]: put });
          await w.seen();
          await w.step(1);
          if (again === 2) break;
          const t = await w.state();
          const rig = { p: t.walker.rig.p, yawDeg: t.walker.rig.yawDeg };
          const wanted = inRig(rig, [lies[0], floorY + realM + raisedM, lies[2]]);
          const has = inRig(rig, t.walker.hands.main.p);
          put = [put[0] + wanted[0] - has[0], put[1] + wanted[1] - has[1], put[2] + wanted[2] - has[2]];
        }
        await squeeze(1);
        await w.seen();
        await w.step(1);
        return w.state();
      };
      const open = async () => {
        await squeeze(0);
        await w.seen();
        await w.step(1);
      };
      const reach = config.hands.build.reachM;
      const half = config.hands.build.stones.acrossM / 2;
      // A hand as near to his real floor as a hand with a controller comes (the file's own number): the lift has it out of reach.
      const NEAR_FLOOR_M = 0.1;
      s = await closeAt(NEAR_FLOOR_M, 0.45);
      expect(Math.hypot(s.walker.hands.main.p[0] - lies[0], s.walker.hands.main.p[2] - lies[2]), 'the hand stands over the stone in plan').toBeLessThan(1e-4);
      expect(s.walker.hands.main.p[1] - floorY).toBeCloseTo(NEAR_FLOOR_M + 0.45, 5);
      expect(s.walker.hands.main.p[1] - lies[1] - half, 'further from the stone\'s side than hands.build.reachM').toBeGreaterThan(reach);
      expect(stoneOf(s).is, 'out of reach').toBe('lies');
      await open();
      // The button held: head and hands go down, to the desktop's lowered head.
      await w.face('main', 'lower', true);
      await w.seen();
      await w.step(Math.ceil((EYES - LOWERED) / SHARE));
      s = await w.state();
      expect(s.walker.head.p[1] - floorY).toBeCloseTo(LOWERED, 5);
      // A hand where a standing child's hand hangs (the file's own number) is in reach of the stone now.
      const HANGS_M = 0.7;
      s = await closeAt(HANGS_M, LOWERED - LOW_M);
      expect(Math.hypot(s.walker.hands.main.p[0] - lies[0], s.walker.hands.main.p[2] - lies[2]), 'the hand stands over the stone in plan').toBeLessThan(1e-4);
      expect(s.walker.hands.main.p[1] - floorY).toBeCloseTo(HANGS_M + LOWERED - LOW_M, 5);
      expect(Math.abs(s.walker.hands.main.p[1] - lies[1]) - half, 'within hands.build.reachM of the stone\'s side').toBeLessThan(reach);
      expect(stoneOf(s).is, 'in reach by the button').toBe('held');
      expect(stoneOf(s).hand).toBe('main');
      // He lets the button go with the stone in his hand: he comes up, and the stone with him.
      await w.face('main', 'lower', false);
      await w.seen();
      await w.step(Math.ceil((EYES - LOWERED) / SHARE) + 5);
      s = await w.state();
      expect(s.walker.head.p[1] - floorY).toBeCloseTo(EYES, 5);
      expect(stoneOf(s).is).toBe('held');
      expect(w.said).toEqual([]);
    });
  }, TEST_MS);
});
