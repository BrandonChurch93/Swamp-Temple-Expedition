// Where a session's picture has NO sign of a set-back (the lead's ruling SS-12 of Dec 14, 2026, point 12, on row 15
// of the builder's SS-11 mail: "the case by addition: in capture and under a take the frame names no such pass").
// The set-back's sign in a session is a cover the drawer lays over the eyes (src/core/session-flash.ts), handed by
// the page where the flat page is handed a strength and nowhere else: on a visitor's own walk, and not under a take
// that autopilot plays (src/capture/interface.ts, the session's frame). A film frame and a still are drawn by the
// flat view with no session at all, so no sign of a session can be in one; what this file holds by measure is the
// nearer thing: even a session entered on a page in capture, or on a page whose walk a handed take plays, names no
// pass of the sign and darkens no eye when the walk sets the walker back.
// On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by the browser's driver,
// as tests/core/flash-session-emulator.test.mjs does it, at the log run's own preset, where a walker who goes
// straight ahead from the sill is touched by a log and set back (src/walk/logs.test.ts, "on the axis no start gets
// through"):
//   - in capture: a session is entered and the stick of the other hand walks him into the logs;
//   - under a take: the page is opened in autopilot with a take of this file's own, written beside the built site,
//     that walks straight ahead from the same preset; a session is entered while the take plays.
// Held, in both: the walk sets him back and lays the whole count of the flash into the state; at that tick and at
// each count read while it falls, the session's frame names no pass of the sign (SESSION_PASS_FLASH), no eye is
// the session's own dark whole, and no eye is the white of the flat page's flash; the flat page's cover is handed no
// strength either. Read from the page's state and from its own reading of the session's layer (headsetEyes),
// never from a picture: this file draws its page small, takes no picture and opens none. The clock is stepped,
// and the test hands the page's display frames out itself. A page whose graphics context the machine lost is
// taken once more, and no third time (tests/hands/once-more.mjs).
// The dark this file watches for is the colour the line lays (src/capture/flash.ts, SESSION_FLASH_COLOUR), read
// from that constant where it was read from the rule of `html, body` in index.html: the lead's ruling SS-35 of
// Dec 15, 2026, point 3. The eye of a session covered whole is no surface of the page.
// NOT held here: a film frame or a still itself (they are made with no session); a real headset (UNKNOWN).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { SESSION_FLASH_COLOUR } from '../../src/capture/flash.ts';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { SESSION_PASS_FLASH } from '../../src/core/session-flash.ts';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-core-flash-none', 'dist');
/** How long the build, or one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 900000;
/**
 * How long the page may take to stand ready, and a take to be loaded or refused, in milliseconds: the two waits'
 * own bound (the lead's ruling SS-17 of Dec 14, 2026, point 8), where before they ran to the page's bound of
 * TEST_MS. 120 seconds. The reason: on the machine this was written on, whose browser draws without a graphics
 * card, the page stood ready in 0.7 s and 0.9 s and the take was loaded in 3.1 s (measured once, Dec 14, 2026);
 * 120 s is some forty times the longest of those, room for a slower machine, and less than a seventh of TEST_MS,
 * so that a page that never stands ready is told of in two minutes and by its own wait.
 */
const OPEN_MS = 120000;
/** How often a wait asks the page, in milliseconds: by time and not by the display's frames, which this file holds back. The file's own number. */
const ASK_EVERY_MS = 100;
/** The page is drawn small: what is read of the session's layer is counted, not looked at. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The preset the page is opened at: the log run's own, where the walker stands on the sill before the first log. */
const PRESET = 'logrun';
/** The state of the table the log run's set-back puts him back to. */
const SILL = 'logrun.sill';
const HZ = config.clock.tickHz;
/** The ticks a set-back's flash lasts: danger.flashSeconds at the clock's rate, as the walk sets it (src/walk/state.ts). */
const WHOLE = Math.round(config.danger.flashSeconds * HZ);
/** The most ticks he walks before a log must have touched him: the bound tests/core/flash-session-emulator.test.mjs walks by. */
const WALK_TICKS = HZ * config.messages.returnSeconds;
/** The take of this file's own, as a file of the site: straight ahead from the preset, long enough for the set-back and its whole flash. */
const TAKE_FILE = 'takes/flash-none.json';
const TAKE = { preset: PRESET, frames: Math.ceil(((WALK_TICKS + 2 * WHOLE) * config.clock.captureFps) / HZ) + 2, inputs: [{ tick: 0, move: { forward: 1 } }] };

/** The colour a rule of index.html names, red, green and blue of 255. */
function colourOfRule(found, name) {
  const page = readFileSync(rootPath('index.html'), 'utf8');
  const rule = found.exec(page);
  if (!rule) throw new Error(`index.html holds no rule of ${name}: there is no colour to read.`);
  const hex = /background:\s*#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\s*;/.exec(rule[1]);
  if (!hex) throw new Error(`The rule of ${name} in index.html names no colour this test reads: ${rule[1].trim()}`);
  const digits = hex[1].length === 3 ? [...hex[1]].map((d) => d + d) : [hex[1].slice(0, 2), hex[1].slice(2, 4), hex[1].slice(4, 6)];
  return digits.map((d) => Number.parseInt(d, 16));
}
/** The white of the flat page's flash, read from its rule; and the dark a session's sign has, the colour the line lays, read from the line's constant. */
const FLAT = colourOfRule(/#flash\s*\{([^}]*)\}/, '#flash');
const DARK = [...SESSION_FLASH_COLOUR];

let server;
let launched;
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  // The take of this file's own, beside the built site: a file of the site as autopilot is handed one.
  mkdirSync(join(dir, 'takes'), { recursive: true });
  writeFileSync(join(dir, TAKE_FILE), JSON.stringify({ take: TAKE }));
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

/** The page's clock stepped a tick at a time until the walk's count of the flash stands over nought, or the bound of ticks. */
const stepUntilSetBack = (page, bound) => page.evaluate((most) => {
  let s = window.showcase.state();
  while (!(s.walker.flashTicks > 0) && s.tick < most) {
    window.showcase.step(1);
    s = window.showcase.state();
  }
  return s;
}, bound);

/** The eyes of a reading that have a size: an eye the device gives no width holds no pixel and shows nothing. */
const sized = (read) => read.eyes.filter((eye) => eye.pixels > 0);
/** True where an eye is one colour whole, that colour. */
const isWhole = (eye, colour) => eye.colours.length === 1 && eye.colours[0][3] === eye.pixels && colour.every((c, i) => eye.colours[0][i] === c);
const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
/** The counts of the walk at which the session's picture is read while the flash falls: two thirds, one third, and its last tick. */
const FALLING = [...new Set([Math.round((WHOLE * 2) / 3), Math.round(WHOLE / 3), 1])].filter((n) => n > 0 && n < WHOLE);

/**
 * One page of the site at `query`, the emulator in it and the display's frames in the test's hand from the page's
 * first script on, so that no tick and no frame runs that the test did not hand out. `walks` sets the walker
 * going once the session stands: the stick, or nothing where a take walks him. What the page said of failures is answered.
 */
async function setBackOn(opened, query, o) {
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
  // The display's frames are the test's from the first script on: a take that autopilot plays does not run ahead of the test.
  await opened.context.addInitScript(() => {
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
    window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true);
  });
  await page.goto(`${server.url}?${new URLSearchParams(query).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), undefined, { polling: ASK_EVERY_MS, timeout: OPEN_MS });
  // A take that is not played has a fault said of it: the wait ends on either, and the fault fails the case below.
  if (o.take) await page.waitForFunction(() => { const a = window.showcase.info().world.autopilot; return a.loaded === true || a.fault !== null; }, undefined, { polling: ASK_EVERY_MS, timeout: OPEN_MS });
  // The clock is stepped from here on: it follows real time no more.
  await page.evaluate(() => window.showcase.step(0));
  const state = () => page.evaluate(() => window.showcase.state());
  const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
  const info = () => page.evaluate(() => window.showcase.info());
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
  /** How strongly the flat page's cover stands, as the page set it: nothing set is no strength. */
  const coverOfPage = () => page.evaluate(() => { const e = document.getElementById('flash'); return e ? Number(e.style.opacity || 0) : 0; });
  /** What a reading of the session's frame must be where no sign is laid: no pass of it, no eye the dark whole, none the flat page's white. */
  const noSign = (read, when) => {
    expect(read.passes.length, `${when}: the frame was drawn, of passes it names`).toBeGreaterThan(0);
    expect(read.passes, `${when}: the frame names no pass of the sign`).not.toContain(SESSION_PASS_FLASH);
    expect(read.cover, `${when}: the frame says no cover was laid`).toBeNull();
    for (const [i, eye] of sized(read).entries()) {
      expect(isWhole(eye, DARK), `${when}, eye ${i}: the world is drawn, not the dark whole`).toBe(false);
      expect(isWhole(eye, FLAT), `${when}, eye ${i}: not the white of the flat page's flash`).toBe(false);
    }
  };

  const mode = (await info()).mode;
  expect(mode).toBe(query.mode);
  if (o.take) expect((await info()).world.autopilot).toMatchObject({ take: TAKE_FILE, loaded: true, fault: null });
  let s = await state();
  expect(s.walker.table.at, 'he stands on the sill, and the walk counts no flash').toBe(SILL);
  expect(s.walker.flashTicks).toBe(0);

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
  noSign(await eyes(), 'before the set-back');

  // He goes straight ahead into the logs: by the stick of the other hand, or by the take that autopilot plays.
  if (!o.take) {
    await page.evaluate(([which, ax, ay]) => window.emulator.controllers[which].updateAxes('thumbstick', ax, ay), [sideOfHand('other'), 0, -1]);
    await seen();
  }
  s = await state();
  s = await stepUntilSetBack(page, s.tick + WALK_TICKS);
  expect(s.walker.flashTicks, 'a log touched him: the walk set him back and laid the whole count of the flash').toBe(WHOLE);
  expect(s.walker.table.at).toBe(SILL);
  const setBackTick = s.tick;
  if (o.take) expect((await info()).world.autopilot.ended, 'the take still plays at the set-back').toBe(false);

  // The tick of the set-back, where a visitor's own walk has the sign whole: here the frame has none.
  const whole = await eyes();
  expect(whole.tick).toBe(setBackTick);
  noSign(whole, 'at the set-back');
  expect(await coverOfPage(), 'the flat page\'s cover at the set-back').toBe(0);

  // While the walk counts the flash down: none either.
  for (const count of FALLING) {
    s = await state();
    await step(s.walker.flashTicks - count);
    s = await state();
    expect(s.walker.flashTicks, 'the walk counts the flash down by one a tick').toBe(count);
    const read = await eyes();
    expect(read.tick).toBe(s.tick);
    noSign(read, `count ${count} of ${WHOLE}`);
    expect(await coverOfPage(), `the flat page's cover at count ${count}`).toBe(0);
  }

  expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
  expect(said).toEqual([]);
}

/** One page for a case, and once more on a page of its own where the machine ended the first (../hands/once-more.mjs). */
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

describe('where a session of the headset emulator has no sign of a set-back', () => {
  it('in capture: the walk sets him back and counts its flash, and the session\'s frame names no pass of the sign and darkens no eye', async () => {
    expect(WHOLE, 'the flash lasts more than a tick').toBeGreaterThan(3);
    expect(DARK).not.toEqual(FLAT);
    await onAPage((opened) => setBackOn(opened, { mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', preset: PRESET }, { take: false }));
  }, TEST_MS);

  it('under a take that autopilot plays: the walk sets him back and counts its flash, and the session\'s frame names no pass of the sign and darkens no eye', async () => {
    await onAPage((opened) => setBackOn(opened, { mode: 'autopilot', tier: 'rough', device: 'headset', take: TAKE_FILE }, { take: true }));
  }, TEST_MS);
});
