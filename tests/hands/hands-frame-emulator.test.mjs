// The hands of a session drawn where the device has them at each drawn frame, in the headset emulator (the lead's
// brief SS-1 of Dec 14, 2026, thing 2: "In a session the hands, and what they hold, are to be drawn where the device
// says they are at each drawn frame, not only at each tick. The walk's own state still moves by ticks alone").
// On the site as it is built, in mode live, with the emulator (iwer, a dev dependency) put into the page by the
// browser's driver, as ./emulator.test.mjs and ../core/hint-session-emulator.test.mjs do it: the page is opened at
// a preset where the walker has the blade in one hand and the light in the other, a session is entered, and the
// clock is stepped by the test, so that the test alone says when a tick is made. The test hands the page's display
// frames out itself: a controller of the emulator is moved, one frame of the session is drawn with NO tick made,
// and the page is asked what that frame drew.
// By what the drawn hands are read: the page's own reading of a frame of the session, `window.showcase.
// headsetEyes()` (src/capture/interface.ts), which beside the eyes names `hands`: the slots that frame drew from
// the device's own poses, those poses, and for each part of those slots the ball it fills as that frame drew it
// (src/core/standins.ts, partsOfList). Numbers, never a picture: no picture is opened here.
// Held:
//   - a frame drawn after a tick, the device as it was at that tick: the frame names the hands' slot as drawn from
//     the device, and the device's poses, laid on the rig of the state, are the walker's own hands of that tick;
//   - a controller moved and a frame drawn with no tick made: the state is the same bytes as before (its tick, the
//     walker's hands, the hands' slot), and the hand of that controller and the thing in it are drawn moved by
//     as far as the controller moved, turned into the world by the rig's heading; the other hand and the thing in
//     it are drawn where they were, number for number;
//   - the tick made next, the device unmoved: the walker's hand of the state has now moved by that much, and the
//     frame after the tick draws every part of the hands in the same ball as the frame before the tick drew it:
//     the frame drew, a tick early, what the tick draws;
//   - the same for the other hand, with the light.
//   - outside a session (the lead's ruling SS-2 of Dec 14, 2026, 2c): the session left, a controller moved: every
//     part of the hands is drawn where the state has it, in the ball the frame of the tick drew it, and the state is
//     the same bytes;
//   - under a take that autopilot plays (the same ruling), a session entered: no frame draws a slot from the device,
//     a controller moved changes no ball of the hands and no byte of the state, and at the take's end the state is
//     the one `npm run walk` gives for the take, the controllers moved all the while.
// NOT held here: how any of it looks or feels in a headset (UNKNOWN on a real headset, kit/02-SUBJECT.md); a real
// headset's own rate of frames; bare hands (the emulator's controllers are moved here).
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { HANDS, HAND_NAMES } from '../../src/hands/numbers.ts';
import { INPUT_LIST_FORMAT } from '../../src/walk/inputs.ts';
import { runWalk } from '../../src/walk/play-node.ts';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-frame-emulator', 'dist');
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 900000;
/** The page is drawn small: what is read of the session's frame is numbers, not looked at. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The preset the page is opened at: the boardwalk's own, where the walker has the blade in one hand and the light in the other. */
const PRESET = 'boardwalk';
/** How far a controller is moved between two ticks, in metres of the rig's frame: right, up, ahead. The file's own numbers, none of the world's. */
const MOVES = { main: [0.12, 0.1, -0.08], other: [-0.1, 0.14, -0.06] };
/** How near the device's move stands to the controller's, in metres: the emulator hands poses on in single precision. The file's own bound. */
const DEVICE_M = 1e-5;
/** How near a held thing's ball follows its hand, in metres: single precision of the device, summed. The file's own bound. */
const THING_M = 1e-4;
/** How near the ball of a hand follows the controller, in metres: the hand's arm turns as the hand moves, and its ball with it. The file's own bound. */
const HAND_M = 0.06;

/** The take the last case hands autopilot: its file in the site, and how long the walker stands in it, in seconds. The file's own numbers, none of the world's. */
const TAKE_FILE = 'takes/hands-frame.take.json';
const TAKE_SECONDS = 20;

let server;
let launched;
/** The take of TAKE_FILE as `npm run walk` makes it, with its report: made once, after the site is built. */
let walked;
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  // A take on the world as it ships, made by the code of `npm run walk` and laid in a folder of the built site, as
  // ../core/page.test.mjs lays one: the walker stands at the preset, a thing in each hand.
  const list = join(mkdtempSync(join(tmpdir(), 'hands-frame-')), 'stand.json');
  writeFileSync(list, JSON.stringify({ format: INPUT_LIST_FORMAT, what: 'A test of the hands of a frame: stand.', preset: PRESET, steps: [{ do: 'wait', seconds: TAKE_SECONDS }] }));
  walked = runWalk(rootPath(), list, false);
  mkdirSync(join(dir, 'takes'), { recursive: true });
  writeFileSync(join(dir, ...TAKE_FILE.split('/')), JSON.stringify(walked.take));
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

/** The eyes of a reading that have a size: an eye the device gives no width holds no pixel and shows nothing. */
const sized = (read) => read.eyes.filter((eye) => eye.pixels > 0);

const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
const partOf = (name) => `${HANDS}.${name}`;
/** By how far the rig's heading turns a move of the rig's frame into the world (src/walk/geometry.ts, turned). */
const inWorld = (move, yawDeg) => {
  const [c, k] = [Math.cos((yawDeg * Math.PI) / 180), Math.sin((yawDeg * Math.PI) / 180)];
  return [move[0] * c + move[2] * k, move[1], move[2] * c - move[0] * k];
};
const minus = (a, b) => a.map((v, i) => v - b[i]);
const far = (a, b) => Math.hypot(...minus(a, b));

/**
 * Opens the site with the emulator in the page at what the address asks, stops its clock, takes the page's display
 * frames into the test's own hand, lays the emulator's controllers before a walker of the config's eye height and
 * enters a session, one frame of it read. Gives what a case reads the page by.
 */
async function entered(opened, asked) {
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
  await page.goto(`${server.url}?${new URLSearchParams(asked).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  // Ready: the world stands, and a take the address names is loaded by then (../core/page.test.mjs reads it so).
  await page.evaluate(async () => { await window.showcase.ready; });
  await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
  // The clock is stepped from here on: it follows real time no more.
  await page.evaluate(() => window.showcase.step(0));
  const state = () => page.evaluate(() => window.showcase.state());
  const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);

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
  /** The eyes of the session as its next frame draws them: asked, and that one frame handed out in the same step. */
  const eyes = async () => {
    const read = await page.evaluate(() => {
      const asked = window.showcase.headsetEyes();
      window.frame();
      return asked;
    });
    expect(sized(read).length, 'an eye of the session has a size').toBeGreaterThan(0);
    return read;
  };

  // A walker of the config's eye height enters the session, the controllers before him.
  const rest = Object.fromEntries(HAND_NAMES.map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
  const place = (at) => page.evaluate((to) => { for (const c of Object.keys(to)) window.emulator.controllers[c].position.set(to[c][0], to[c][1], to[c][2]); }, at);
  await page.evaluate((eye) => {
    const e = window.emulator;
    e.primaryInputMode = 'controller';
    e.position.set(0, eye, 0);
  }, config.walk.eyeHeightM);
  await place(rest);
  expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
  await seen();
  return { page, said, state, step, seen, eyes, place, rest };
}

/** One page of the site for a case, and once more on a page of its own where the machine ended the first (./once-more.mjs). */
const onAPage = (onPage) => onceMore(async (before) => {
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

describe('the hands of a session in the headset emulator, between two ticks', () => {
  it('are drawn where the device has them at a frame with no tick made, with what they hold; the state stays the same bytes until the tick; and the tick then draws what the frame drew', async () => {
    const onPage = async (opened) => {
      const { page, said, state, step, eyes, place, rest } = await entered(opened, { mode: 'live', tier: 'rough', device: 'headset', preset: PRESET });
      await step(1);
      let s = await state();

      // He stands with a thing in each hand, as the preset has it; the table has both in a hand.
      const held = Object.fromEntries(HAND_NAMES.map((hand) => [hand, s.slots[HANDS].hands[hand].holds]));
      for (const hand of HAND_NAMES) expect(held[hand], `the ${hand} hand holds a thing at the preset ${PRESET}`).toEqual(expect.any(String));
      expect(held.main, 'a thing of its own in each hand').not.toBe(held.other);
      for (const hand of HAND_NAMES) expect(s.slots[HANDS].things[held[hand]].place).toBe('hand');
      const parts = [...HAND_NAMES.map((hand) => partOf(hand)), ...HAND_NAMES.map((hand) => partOf(held[hand]))];
      const ballsOf = (read) => Object.fromEntries(parts.map((part) => [part, read.hands.parts.find((p) => p.part === part)?.ball ?? null]));

      // The frame after the tick, the device as the tick read it: drawn from the device, at the emulator's own poses.
      let at = { ...rest };
      let read = await eyes();
      expect(read.tick).toBe(s.tick);
      expect(read.hands.slots, 'the frame of a session draws the hands\' slot from the device').toEqual([HANDS]);
      // The device's pose of a hand is its grip's, which the emulator holds a fixed way off the controller's own place:
      // laid on the rig of the state it is the walker's own hand of the tick that read it.
      for (const hand of HAND_NAMES) {
        const onRig = inWorld(read.hands.device[hand].p, s.walker.rig.yawDeg).map((v, i) => v + s.walker.rig.p[i] - (i === 1 ? s.walker.sunkM ?? 0 : 0));
        expect(far(onRig, s.walker.hands[hand].p), `the device's ${hand} hand, laid on the rig, is the walker's hand of the tick`).toBeLessThan(1e-9);
      }
      let device = read.hands.device;
      let balls = ballsOf(read);
      for (const part of parts) expect(balls[part], `the frame draws ${part}`).not.toBeNull();

      for (const hand of HAND_NAMES) {
        const other = HAND_NAMES.find((h) => h !== hand);
        const before = JSON.stringify(s);
        const move = MOVES[hand];
        const went = inWorld(move, s.walker.rig.yawDeg);

        // The controller of this hand moves; one frame of the session is drawn, and no tick is made.
        at = { ...at, [sideOfHand(hand)]: at[sideOfHand(hand)].map((v, i) => v + move[i]) };
        await place(at);
        const frame = await eyes();
        const unmoved = await state();
        expect(JSON.stringify(unmoved), `the ${hand} hand moved and a frame drawn: the state is the same bytes, no tick was made`).toBe(before);
        expect(frame.tick).toBe(s.tick);
        expect(frame.framesDrawn).toBeGreaterThan(read.framesDrawn);
        expect(frame.hands.slots).toEqual([HANDS]);
        expect(far(minus(frame.hands.device[hand].p, device[hand].p), move), `the device's ${hand} hand at the frame moved as the controller moved`).toBeLessThan(DEVICE_M);
        expect(frame.hands.device[other], `the device's ${other} hand at the frame is where it was`).toEqual(device[other]);
        const drawn = ballsOf(frame);
        // The hand and the thing in it are drawn moved by as far as the controller moved, turned into the world.
        expect(far(minus(drawn[partOf(held[hand])].middle, balls[partOf(held[hand])].middle), went), `the ${held[hand]} in the ${hand} hand is drawn moved with the controller, before any tick`).toBeLessThan(THING_M);
        expect(far(minus(drawn[partOf(hand)].middle, balls[partOf(hand)].middle), went), `the ${hand} hand is drawn moved with the controller, before any tick`).toBeLessThan(HAND_M);
        expect(far(drawn[partOf(hand)].middle, balls[partOf(hand)].middle), `the ${hand} hand is drawn moved`).toBeGreaterThan(Math.hypot(...move) - HAND_M);
        // The other hand and the thing in it: where they were, number for number.
        expect(drawn[partOf(other)], `the ${other} hand is drawn where it was`).toEqual(balls[partOf(other)]);
        expect(drawn[partOf(held[other])], `the ${held[other]} in the ${other} hand is drawn where it was`).toEqual(balls[partOf(held[other])]);
        // The walker's own hand of the state has not moved: it is the tick's.
        expect(unmoved.walker.hands[hand]).toEqual(s.walker.hands[hand]);

        // The tick made next, the device unmoved: the state's hand moves by that much, and the frame after it draws what the frame before it drew.
        await step(1);
        const ticked = await state();
        expect(ticked.tick).toBe(s.tick + 1);
        expect(far(minus(ticked.walker.hands[hand].p, s.walker.hands[hand].p), went), `the tick lays the ${hand} hand of the state where the device has it`).toBeLessThan(THING_M);
        expect(ticked.walker.hands[other]).toEqual(s.walker.hands[other]);
        expect(ticked.walker.rig, 'he stands: the rig is where it was').toEqual(s.walker.rig);
        const after = await eyes();
        expect(after.tick).toBe(ticked.tick);
        const then = ballsOf(after);
        for (const part of parts) {
          expect(far(then[part].middle, drawn[part].middle), `${part}: the frame before the tick drew it where the tick draws it`).toBeLessThan(1e-9);
          expect(Math.abs(then[part].radiusM - drawn[part].radiusM), `${part}: and as large`).toBeLessThan(1e-9);
        }
        s = ticked;
        read = after;
        device = after.hands.device;
        balls = then;
      }

      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      expect(said).toEqual([]);
    };

    await onAPage(onPage);
  }, TEST_MS);
});

describe('the hands outside a session and under a take, in the headset emulator: the state\'s own', () => {
  it('the session left and a controller moved: every part of the hands is drawn where the state has it, in the ball the frame of the tick drew, and the state is the same bytes', async () => {
    await onAPage(async (opened) => {
      const { page, said, state, step, eyes, place, rest } = await entered(opened, { mode: 'live', tier: 'rough', device: 'headset', preset: PRESET });
      await step(1);
      const s = await state();
      const held = Object.fromEntries(HAND_NAMES.map((hand) => [hand, s.slots[HANDS].hands[hand].holds]));
      const parts = [...HAND_NAMES.map((hand) => partOf(hand)), ...HAND_NAMES.map((hand) => partOf(held[hand]))];
      /** The balls of the hands' parts as the page's own list holds them now, drawn anew (window.showcase.testscene.parts()). */
      const flat = async () => {
        const list = await page.evaluate(() => window.showcase.testscene.parts());
        return Object.fromEntries(parts.map((part) => [part, list.find((p) => p.part === part)?.ball ?? null]));
      };

      // In the session, the device as the tick read it: the frame draws the hands' slot from the device.
      const read = await eyes();
      expect(read.hands.slots).toEqual([HANDS]);
      const atTick = Object.fromEntries(parts.map((part) => [part, read.hands.parts.find((p) => p.part === part)?.ball ?? null]));
      for (const part of parts) expect(atTick[part], `the frame draws ${part}`).not.toBeNull();
      // A controller of each hand moves and a frame is drawn: in the session the hands are drawn moved.
      const moved = Object.fromEntries(HAND_NAMES.map((hand) => [sideOfHand(hand), rest[sideOfHand(hand)].map((v, i) => v + MOVES[hand][i])]));
      await place(moved);
      const frame = await eyes();
      for (const hand of HAND_NAMES) expect(far(frame.hands.parts.find((p) => p.part === partOf(held[hand])).ball.middle, atTick[partOf(held[hand])].middle), `in the session the ${held[hand]} is drawn moved`).toBeGreaterThan(Math.hypot(...MOVES[hand]) - THING_M);

      // The session is left, the controllers where they were moved to: no tick was made, the state is the same bytes.
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      expect(JSON.stringify(await state()), 'the session left: the state is the same bytes').toBe(JSON.stringify(s));
      // Drawn anew outside the session, every part of the hands stands where the state has it: in the ball the frame
      // of the tick drew, and not where the device has the hands now.
      const left = await flat();
      for (const part of parts) {
        expect(far(left[part].middle, atTick[part].middle), `${part}: outside the session it is drawn where the state has it`).toBeLessThan(1e-9);
        expect(Math.abs(left[part].radiusM - atTick[part].radiusM)).toBeLessThan(1e-9);
      }
      // A controller moves again, outside the session: not a number of the hands' parts changes, and no byte of the state.
      await place(rest);
      await page.evaluate(() => window.frame());
      expect(await flat(), 'a controller moved outside a session: the hands are drawn as they were, number for number').toEqual(left);
      expect(JSON.stringify(await state())).toBe(JSON.stringify(s));
      expect(said).toEqual([]);
    });
  }, TEST_MS);

  it('under a take that autopilot plays, a session entered: no frame draws a slot from the device, a controller moved changes no ball of the hands and no byte of the state, and the take ends in the state the walk gives for it', async () => {
    await onAPage(async (opened) => {
      const { page, said, state, step, eyes, place, rest } = await entered(opened, { mode: 'autopilot', tier: 'rough', device: 'headset', take: TAKE_FILE });
      const info = await page.evaluate(() => window.showcase.info().world.autopilot);
      expect(info, 'the take is loaded and autopilot plays it').toMatchObject({ take: TAKE_FILE, loaded: true, fault: null });
      const end = walked.report.take.ticks;
      expect(info.endTick).toBe(end);
      await step(1);
      const s = await state();
      expect(s.tick, 'the take has not ended yet').toBeLessThan(end);
      const held = Object.fromEntries(HAND_NAMES.map((hand) => [hand, s.slots[HANDS].hands[hand].holds]));
      for (const hand of HAND_NAMES) expect(held[hand], `the ${hand} hand holds a thing in the take`).toEqual(expect.any(String));
      const parts = [...HAND_NAMES.map((hand) => partOf(hand)), ...HAND_NAMES.map((hand) => partOf(held[hand]))];
      const flat = async () => {
        const list = await page.evaluate(() => window.showcase.testscene.parts());
        return Object.fromEntries(parts.map((part) => [part, list.find((p) => p.part === part)?.ball ?? null]));
      };

      // A frame of the session under the take: no slot is drawn from the device.
      const read = await eyes();
      expect(read.tick).toBe(s.tick);
      expect(read.hands, 'under a take no frame draws the hands from the device').toEqual({ slots: [], device: null, parts: [] });
      const before = await flat();
      for (const part of parts) expect(before[part], `the page draws ${part}`).not.toBeNull();

      // A controller of each hand moves and a frame is drawn: not a number of the hands changes, and no byte of the state.
      const moved = Object.fromEntries(HAND_NAMES.map((hand) => [sideOfHand(hand), rest[sideOfHand(hand)].map((v, i) => v + MOVES[hand][i])]));
      await place(moved);
      const frame = await eyes();
      expect(frame.framesDrawn).toBeGreaterThan(read.framesDrawn);
      expect(frame.hands).toEqual({ slots: [], device: null, parts: [] });
      expect(await flat(), 'under a take a controller moved: the hands are drawn as they were, number for number').toEqual(before);
      expect(JSON.stringify(await state())).toBe(JSON.stringify(s));

      // The take played to its end, the controllers moved all the while: the state is the one the walk gives for it.
      await step(end - s.tick);
      const ended = await state();
      expect(ended.tick).toBe(end);
      expect((await eyes()).hands).toEqual({ slots: [], device: null, parts: [] });
      expect(ended.walker, 'the walker of the take\'s end is the walk\'s own').toEqual(JSON.parse(JSON.stringify(walked.report.state.walker)));
      expect(ended.slots[HANDS], 'the hands\' slot of the take\'s end is the walk\'s own').toEqual(JSON.parse(JSON.stringify(walked.report.state.slots[HANDS])));
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      expect(said).toEqual([]);
    });
  }, TEST_MS);
});

/** The preset whose floor carries the walker from its first tick: the boat of the start. */
const CARRIED_PRESET = 'start';
/** How many ticks the carried walker is read through, how near a hand stays against his rig, and how far the floor carries him in a tick at the least, in metres. The file's own numbers. */
const CARRIED = { ticks: 12, stillM: 1e-6, movedM: 0.005 };

describe('the hands of a session on a floor that carries the walker, in the headset emulator (the lead\'s ruling of 4:39 PM MT, Dec 14, 2026)', () => {
  it('at the preset start, the device held still while the boat moves: in every frame each hand stands at the same place against the rig the eyes stand on; the state\'s own slot stands behind by the floor\'s move, and a frame that drew that slot instead is caught', async () => {
    await onAPage(async (opened) => {
      const { page, said, state, step, eyes } = await entered(opened, { mode: 'live', tier: 'rough', device: 'headset', preset: CARRIED_PRESET });
      const ballOf = (list, hand) => list.find((p) => p.part === partOf(hand)).ball.middle;
      const frames = [];
      for (let t = 0; t < CARRIED.ticks; t += 1) {
        await step(1);
        const s = await state();
        const read = await eyes();
        expect(read.hands.slots, `tick ${s.tick}: the frame draws the hands' slot from the device`).toEqual([HANDS]);
        // The hand's ball against the rig of this tick, in the rig's own frame: the rig's turn undone.
        frames.push({ rig: s.walker.rig, balls: read.hands.parts, onRig: Object.fromEntries(HAND_NAMES.map((hand) => [hand, inWorld(minus(ballOf(read.hands.parts, hand), s.walker.rig.p), -s.walker.rig.yawDeg)])) });
      }
      const went = frames.slice(1).map((f, i) => far(f.rig.p, frames[i].rig.p));
      expect(Math.min(...went), 'the floor carried the walker in every tick').toBeGreaterThan(CARRIED.movedM);
      const off = Math.max(...HAND_NAMES.flatMap((hand) => frames.map((f) => far(f.onRig[hand], frames[0].onRig[hand]))));
      expect(off, 'each hand against the rig of the eyes, in every frame').toBeLessThan(CARRIED.stillM);
      // The session left with no tick made, the flat page draws the state's own slot: one tick's floor move behind.
      // A frame of the session that drew that slot instead would stand there too, and not where the last frame drew the hand.
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      const flat = await page.evaluate(() => window.showcase.testscene.parts());
      const last = frames[frames.length - 1];
      const behind = HAND_NAMES.map((hand) => far(ballOf(last.balls, hand), ballOf(flat, hand)));
      for (const b of behind) expect(b, 'the frame drew the hand ahead of the state\'s slot by the floor\'s move').toBeGreaterThan(went[went.length - 1] / 2);
      console.log(`the hands on the boat of the start, ${CARRIED.ticks} ticks: the floor carried the rig ${Math.min(...went).toFixed(4)} to ${Math.max(...went).toFixed(4)} m a tick; a hand against the rig moved ${off.toExponential(2)} m at the most; the state's slot stands ${behind.map((b) => b.toFixed(4)).join(' and ')} m behind the frame's hands`);
      expect(said).toEqual([]);
    });
  }, TEST_MS);
});
