// The set-back's sign in a session of the headset emulator (the lead's brief SS-1 of Dec 14, 2026, thing 1;
// kit/02-SUBJECT.md, How danger works: "the picture flashes and the walker is set back", and "The flash is one short
// flash of the whole picture, never a strobe"; kit/09-QA-GAUNTLET.md, row 20, The view).
// On the flat page the sign is a cover laid over the page (index.html, the rule of `#flash`; src/main.ts, flash):
// the page is handed a strength at each tick where it changed (src/capture/flash.ts) and sets the cover's opacity to
// it. A cover of the flat page is no part of what a session draws into its own layer. This file reads whether the
// session's own picture shows the sign.
// The sign's colour in a session (the lead's ruling SS-12 of Dec 14, 2026, points 10 and 11): "in a session the sign
// is a dip to the page's own dark, never white ... The flat page's flash stays white." This file was moved with that
// ruling: the colour it expects of the eyes became the dark, the session's own by the lead's ruling SS-35, it asks no less than before, and it holds
// besides that no colour brighter than a cover of that strength leaves stands in an eye, and that no eye is ever
// the white of the flat page's flash.
// Changed with the lead's ruling SS-35 of Dec 15, 2026, points 2 and 3: the eye of a session covered whole is no
// surface of the page, and its dark is the session's own, whatever ground the flat page keeps. The colour this file
// expects of the eyes is read from the line's constant (src/capture/flash.ts, SESSION_FLASH_COLOUR) where it was
// read from the rule of `html, body` in index.html; it is typed nowhere here.
// On the site as it is built, in mode live, with the emulator (iwer, a dev dependency) put into the page by the
// browser's driver, as tests/core/hint-session-emulator.test.mjs does it: the page is opened at the log run's own
// preset, a session is entered, and the stick of the other hand walks the walker straight ahead from the sill. On
// that line no start gets through (src/walk/logs.test.ts, "on the axis no start gets through"): a log touches him,
// and the walk sets him back to the sill with `walker.flashTicks` at the ticks of danger.flashSeconds.
// By what the sign is read: the page's own reading of the session's layer, `window.showcase.headsetEyes()`
// (src/capture/interface.ts): for each eye the bytes of its part of the layer as the session's frame left them,
// told as the colours that fill most of it, each with its count of pixels, beside the count of all its pixels.
// Never from a screenshot of the page, which would hold the flat page's cover too, and never from the cover itself.
// Held of the session's picture:
//   - before the set-back no eye is the cover's colour whole (the reading is not blind);
//   - at the tick of the set-back, where the strength is 1, every pixel of every eye that has a size is the page's
//     own dark (read from the line's constant, SESSION_FLASH_COLOUR): one colour, as many pixels as the eye has;
//   - while the walk counts down, at the strength the flat page's own sum gives for the state's count
//     (flashStrength of src/capture/flash.ts: no new strength), every colour the reading names stands no further
//     from the cover's colour than a cover of that strength leaves it: (1 - strength) of 255 in each of red, green
//     and blue. The cover's colour being the dark, that is: no colour the reading names is brighter than a cover of
//     that strength leaves the brightest it could be;
//   - from the set-back to the end of the flash no eye is the white of the flat page's flash (the rule of `#flash`),
//     and at the set-back no colour of an eye is that white;
//   - when the count is at nought the eyes are the world's again, and they stay so through as many ticks again as
//     the flash lasted: one flash, never repeated. The state's count stays at nought through them.
// The greatest strength of the sign in a session is the config's engine.headsetFlashStrength01 (the lead's ruling
// SS-2 of Dec 14, 2026, 1a), 1 today: the case reads it. At 1 the session's sign has the flat page's own strength, as
// above; were it lower, the session's strength is the flat page's times it, and the bounds here follow it.
// Held of the flat page beside it: its cover is handed the same strengths as before (1 at the set-back, 0 at the end),
// and its colour stays the white of its own rule.
// The clock is stepped (window.showcase.step), so no wall time is waited on; the test hands the page's display
// frames out itself and waits for the frame the device read, never for a time. A page whose graphics context the
// machine lost is taken once more, and no third time (tests/hands/once-more.mjs).
// NOT held here: how the sign looks or feels in a headset (no picture is opened or judged; comfort on a real
// headset is UNKNOWN, kit/02-SUBJECT.md); a real headset; the pixels of an eye that the reading does not name
// while the strength is under 1 (it names the colours that fill most of the eye).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { SESSION_FLASH_COLOUR, flashStrength } from '../../src/capture/flash.ts';
import { SESSION_PASS_FLASH } from '../../src/core/session-flash.ts';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-core-flash-session', 'dist');
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 900000;
/** The page is drawn small: what is read of the session's layer is counted, not looked at. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The preset the page is opened at: the log run's own, where the walker stands on the sill before the first log. */
const PRESET = 'logrun';
/** The state of the table the log run's set-back puts him back to. */
const SILL = 'logrun.sill';
/** The ticks a set-back's flash lasts: danger.flashSeconds at the clock's rate, as the walk sets it (src/walk/state.ts). */
const WHOLE = Math.round(config.danger.flashSeconds * config.clock.tickHz);
/** The greatest strength of the sign in a session, as a share of the flat page's own: the config's number, 1 today (the lead's ruling SS-2 of Dec 14, 2026, 1a). */
const MOST = config.engine.headsetFlashStrength01;
/** How far a byte of the layer may stand from the sum of a cover laid over it: the rounding of one byte. The file's own bound. */
const A_BYTE = 1;

/** The colour a rule of index.html names, red, green and blue of 255: `found` finds the rule's body, `name` is the rule's for a failure's words. */
function colourOfRule(found, name) {
  const page = readFileSync(rootPath('index.html'), 'utf8');
  const rule = found.exec(page);
  if (!rule) throw new Error(`index.html holds no rule of ${name}: there is no colour to read.`);
  const hex = /background:\s*#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\s*;/.exec(rule[1]);
  if (!hex) throw new Error(`The rule of ${name} in index.html names no colour this test reads: ${rule[1].trim()}`);
  const digits = hex[1].length === 3 ? [...hex[1]].map((d) => d + d) : [hex[1].slice(0, 2), hex[1].slice(2, 4), hex[1].slice(4, 6)];
  return digits.map((d) => Number.parseInt(d, 16));
}
/** The colour of the flat page's cover, read from the rule of `#flash` in index.html: the white no eye of a session is ever. */
const FLAT = colourOfRule(/#flash\s*\{([^}]*)\}/, '#flash');
/** The colour of the session's cover: the session's own dark, read from the line's constant and typed nowhere here (the lead's rulings SS-12 of Dec 14, 2026, point 10, and SS-35 of Dec 15, 2026, point 3). */
const COVER = [...SESSION_FLASH_COLOUR];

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
/** True where an eye is the cover's colour whole: one colour, the cover's, on as many pixels as the eye has. */
const isCoverWhole = (eye) => eye.colours.length === 1 && eye.colours[0][3] === eye.pixels && COVER.every((c, i) => eye.colours[0][i] === c);
/** True where an eye is the white of the flat page's flash whole. */
const isFlatWhole = (eye) => eye.colours.length === 1 && eye.colours[0][3] === eye.pixels && FLAT.every((c, i) => eye.colours[0][i] === c);
/** True where a colour of a reading is the white of the flat page's flash. */
const isFlat = (colour) => FLAT.every((c, i) => colour[i] === c);

describe('the set-back\'s sign in a session of the headset emulator', () => {
  it('stands in the session\'s own picture as a dip to the session\'s own dark: at the set-back every pixel of each eye is the dark, it falls with the walk\'s own count at the flat page\'s own strength, no eye is ever the white of the flat page\'s flash, and it is one sign, never repeated', async () => {
    expect(COVER, 'the session\'s cover is not the flat page\'s: the dark and the white are two colours').not.toEqual(FLAT);
    for (const c of [0, 1, 2]) expect(COVER[c], 'the dark is darker than the white in every part').toBeLessThan(FLAT[c]);
    const hz = config.clock.tickHz;
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    expect(WHOLE, 'the flash lasts more than a tick').toBeGreaterThan(3);
    /** The counts of the walk at which the session's picture is read while the flash falls: two thirds, one third, and its last tick. */
    const falling = [...new Set([Math.round((WHOLE * 2) / 3), Math.round(WHOLE / 3), 1])].filter((n) => n > 0 && n < WHOLE);

    const onPage = async (opened) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      const said = [];
      page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier: 'rough', device: 'headset', preset: PRESET }).toString()}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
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
      /** How strongly the flat page's cover stands, as the page set it; null where the page has no cover. */
      const coverOfPage = () => page.evaluate(() => { const e = document.getElementById('flash'); return e ? e.style.opacity : null; });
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

      // Before the set-back: he stands on the sill, the walk counts no flash, and no eye is the cover's colour whole.
      expect(s.walker.table.at).toBe(SILL);
      expect(s.walker.flashTicks).toBe(0);
      const before = await eyes();
      expect(before.tick).toBe(s.tick);
      for (const [i, eye] of sized(before).entries()) expect(isCoverWhole(eye), `before the set-back, eye ${i}: the world is drawn, not the cover's colour whole`).toBe(false);
      // The dark is also what an eye holds that nothing drew: so the frame's own list of passes is read beside the colours. Before the set-back it names no pass of the sign.
      expect(before.passes, 'before the set-back the frame names no pass of the sign').not.toContain(SESSION_PASS_FLASH);

      // The stick of the other hand, pushed away, walks him straight ahead into the logs: one touches him.
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      s = await stepUntilSetBack(page, s.tick + hz * config.messages.returnSeconds);
      await stick(sideOfHand('other'), 0, 0);
      expect(s.walker.flashTicks, 'a log touched him: the walk set him back and laid the whole count of the flash').toBe(WHOLE);
      expect(s.walker.table.at).toBe(SILL);
      const setBackTick = s.tick;

      // The tick of the set-back, the strength whole: every pixel of every eye is the session's own dark, and none is the flat page's white.
      expect(flashStrength(s.walker.flashTicks, WHOLE)).toBe(1);
      const whole = await eyes();
      expect(whole.tick).toBe(setBackTick);
      expect(whole.passes, 'at the set-back the frame names the pass of the sign: the dark was laid, it is not an eye nothing drew').toContain(SESSION_PASS_FLASH);
      for (const [i, eye] of sized(whole).entries()) {
        if (MOST === 1) {
          // The config's number at 1, as it stands today: the session's sign is whole, at the flat page's own strength.
          expect(eye.colours.map((c) => c.slice(0, 3)), `at the set-back, eye ${i}: the session's own picture is one colour, the cover's`).toEqual([COVER]);
          expect(eye.colours[0][3], `at the set-back, eye ${i}: every pixel of the eye`).toBe(eye.pixels);
        } else {
          // Eased by the config's number: no colour stands further from the cover's than a cover of that strength leaves it.
          for (const colour of eye.colours) for (const c of [0, 1, 2]) expect(Math.abs(colour[c] - COVER[c]), `at the set-back eased to ${MOST}, eye ${i}`).toBeLessThanOrEqual((1 - MOST) * 255 + A_BYTE);
        }
        // Never the white of the flat page's flash: not the eye whole, and no colour of it.
        expect(isFlatWhole(eye), `at the set-back, eye ${i}: not the white of the flat page's flash`).toBe(false);
        for (const colour of eye.colours) expect(isFlat(colour), `at the set-back, eye ${i}: the colour ${colour.slice(0, 3).join(' ')} is not the flat page's white`).toBe(false);
      }
      // The flat page's cover was handed the same: whole.
      expect(Number(await coverOfPage()), 'the flat page\'s cover at the set-back').toBe(1);

      // While the walk counts down: at the flat page's own strength for the state's count, no colour the reading
      // names stands further from the cover's colour than a cover of that strength leaves it.
      for (const count of falling) {
        s = await state();
        await step(s.walker.flashTicks - count);
        s = await state();
        expect(s.walker.flashTicks, 'the walk counts the flash down by one a tick').toBe(count);
        expect(s.tick).toBe(setBackTick + (WHOLE - count));
        const strength = flashStrength(count, WHOLE);
        // In the session: the flat page's own strength, times the config's greatest strength of a session.
        const inSession = strength * MOST;
        const read = await eyes();
        expect(read.tick).toBe(s.tick);
        expect(read.passes, `count ${count} of ${WHOLE}: the frame names the pass of the sign`).toContain(SESSION_PASS_FLASH);
        for (const [i, eye] of sized(read).entries()) {
          for (const colour of eye.colours) {
            for (const c of [0, 1, 2]) expect(Math.abs(colour[c] - COVER[c]), `count ${count} of ${WHOLE} (strength ${inSession}), eye ${i}, the colour ${colour.slice(0, 3).join(' ')} on ${colour[3]} pixels`).toBeLessThanOrEqual((1 - inSession) * 255 + A_BYTE);
            // The same bound said of brightness: no part of a colour stands brighter than a dark cover of that strength leaves the brightest part there could be.
            for (const c of [0, 1, 2]) expect(colour[c], `count ${count} of ${WHOLE} (strength ${inSession}), eye ${i}: no brighter than the cover leaves`).toBeLessThanOrEqual(COVER[c] + (1 - inSession) * 255 + A_BYTE);
          }
          expect(isFlatWhole(eye), `count ${count} of ${WHOLE}, eye ${i}: not the white of the flat page's flash`).toBe(false);
        }
        // The frame's own report of the cover it laid (the lead's ruling SS-17 of Dec 14, 2026, point 7): the bound
        // above holds a cover's strength from one side only where the world behind it is dark, so the number the
        // shader was handed is held itself, to the bit: the walk's strength for this count times the config's
        // greatest strength of a session, under the name of the pass and in the cover's colour. Asked softly, so
        // that one run names every count that fails.
        expect.soft(read.cover, `count ${count} of ${WHOLE}: the frame says how strong the pass it names was laid`).toEqual({ pass: SESSION_PASS_FLASH, strength: inSession, colour: COVER });
        // The browser states an element's opacity in six digits: the flat page's cover is held to the strength to five.
        expect(Number(await coverOfPage()), `the flat page's cover at count ${count}`).toBeCloseTo(strength, 5);
      }

      // The same report at the frames read before the fall: no cover before the set-back, and at the tick of the
      // set-back the cover at the config's greatest strength of a session whole (the walk's strength there is 1).
      expect.soft(before.cover, 'before the set-back the frame says no cover was laid').toBeNull();
      expect.soft(whole.cover, 'at the tick of the set-back the frame says the pass it names was laid at the greatest strength of a session').toEqual({ pass: SESSION_PASS_FLASH, strength: MOST, colour: COVER });

      // The count at nought: the eyes are the world's again.
      s = await state();
      await step(s.walker.flashTicks);
      s = await state();
      expect(s.walker.flashTicks).toBe(0);
      expect(s.tick).toBe(setBackTick + WHOLE);
      const after = await eyes();
      expect(after.passes, 'the flash over: the frame names no pass of the sign').not.toContain(SESSION_PASS_FLASH);
      expect.soft(after.cover, 'the flash over: the frame says no cover was laid').toBeNull();
      for (const [i, eye] of sized(after).entries()) {
        expect(isCoverWhole(eye), `the flash over, eye ${i}: the world is drawn again`).toBe(false);
        expect(isFlatWhole(eye), `the flash over, eye ${i}: not the white of the flat page's flash`).toBe(false);
      }
      expect(Number(await coverOfPage()), 'the flat page\'s cover, the flash over').toBe(0);

      // One flash, never repeated: he stands, and through as many ticks again the count stays at nought and the
      // eyes stay the world's, at the tick where a second flash would stand whole and at the tick it would end.
      for (const later of [WHOLE, WHOLE]) {
        const counts = await page.evaluate((ticks) => {
          const read = [];
          for (let n = 0; n < ticks; n += 1) { window.showcase.step(1); read.push(window.showcase.state().walker.flashTicks); }
          return read;
        }, later);
        expect(counts.every((n) => n === 0), 'he stands on the sill: the walk lays no second count').toBe(true);
        const read = await eyes();
        for (const [i, eye] of sized(read).entries()) expect(isCoverWhole(eye), `${later} ticks on, eye ${i}: no second flash`).toBe(false);
        expect(Number(await coverOfPage()), 'the flat page\'s cover stays away').toBe(0);
      }

      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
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
