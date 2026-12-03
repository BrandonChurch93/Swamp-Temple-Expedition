// The start messages in the headset emulator's view (kit/08-BUILD-ORDER.md, Phase 2: "stills of the messages in
// both views kept"). On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by
// the browser's driver: a session is entered, the stick of the other hand walks the walker in from the boat until
// the words of the first thing are messages.readDistanceM from his eyes, and the page is read back as a picture.
// Held of the picture drawn here: the letters of every start message that shows stand in it, each line in rows of
// its own, and brighter than the ground they float before. Held of the still kept beside this test
// (tests/hands/stills/messages-emulator.png), read the same way: it is as large, has as many lines, and its
// letters and their ground are as bright as in the picture drawn here, so a still drawn before the greys of a
// session changed fails. The picture drawn here is written, unmarked, to out/work/hands/reading/.
// Not held here: how high a capital stands in an eye (the emulator's own lens is not this test's to measure).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { decodePng } from '../../tools/lib/png.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { HANDS, HAND_NAMES } from '../../src/hands/numbers.ts';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-emulator', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** The still kept beside this test. */
const KEPT = fileURLToPath(new URL('./stills/messages-emulator.png', import.meta.url));
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 240000;
/** How far the brightness of the kept still may stand from the picture drawn here, of 1: the file's own bound. */
const AS_BRIGHT = 0.02;
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

afterAll(async () => {
  for (const context of contexts) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

/** How bright a pixel is, from 0 to 1: the relative luminance of sRGB. */
const bright = (r, g, b) => {
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

/**
 * The lines of letters in a picture. The world is grey and the letters are warm: a pixel is of a letter where its
 * red stands above its blue by more than half of the most any pixel of the picture has. Each run of rows that
 * hold such pixels is a line; its ground is every other pixel of the box the line's letters fill.
 */
function linesOf(png) {
  const got = decodePng(png);
  const { width, height, channels, data } = got;
  const px = (x, y) => { const p = (y * width + x) * channels; return [data[p], data[p + 1], data[p + 2]]; };
  let warmest = 0;
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) { const [r, , b] = px(x, y); warmest = Math.max(warmest, r - b); }
  const warm = (x, y) => { const [r, , b] = px(x, y); return r - b > warmest / 2; };
  const rows = [];
  for (let y = 0; y < height; y += 1) { let any = false; for (let x = 0; x < width && !any; x += 1) any = warm(x, y); rows.push(any); }
  const lines = [];
  for (let y = 0; y < height; y += 1) {
    if (!rows[y] || (y > 0 && rows[y - 1])) continue;
    let to = y;
    while (to + 1 < height && rows[to + 1]) to += 1;
    let [from, till] = [width, -1];
    for (let row = y; row <= to; row += 1) for (let x = 0; x < width; x += 1) if (warm(x, row)) { from = Math.min(from, x); till = Math.max(till, x); }
    const [letters, ground] = [[], []];
    for (let row = y; row <= to; row += 1) for (let x = from; x <= till; x += 1) (warm(x, row) ? letters : ground).push(bright(...px(x, row)));
    lines.push({ fromRow: y, toRow: to, fromColumn: from, toColumn: till, lettersBrightness: middle(letters), groundBrightness: middle(ground) });
  }
  return { width, height, warmest, lines };
}

describe('the pick-up messages in the headset emulator\'s view', () => {
  it('stand in the picture of a session, each start message in rows of its own and brighter than its ground, and the still kept beside this test is that picture', async () => {
    const sideOfHand = (hand) => (hand === HAND_NAMES[0] ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const opened = await openPage(launched.browser, config.formats.preview);
    contexts.push(opened.context);
    opened.context.setDefaultTimeout(TEST_MS);
    const { page } = opened;
    const said = [];
    page.on('pageerror', (e) => said.push(e.message));
    await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
    await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }).toString()}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    const state = () => page.evaluate(() => window.showcase.state());
    const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
    const device = async () => (await page.evaluate(() => window.showcase.info())).world.device;
    // The emulator's next frames, read by the page: asked of the page, never slept for.
    const seen = async () => {
      const from = (await device()).frames;
      await page.waitForFunction((count) => window.showcase.info().world.device.frames >= count + 2, from);
    };

    // A walker of the config's eye height enters the session, the controllers before him.
    const rest = Object.fromEntries(HAND_NAMES.map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
    await page.evaluate(({ eye, at }) => {
      const e = window.emulator;
      e.primaryInputMode = 'controller';
      e.position.set(0, eye, 0);
      for (const side of Object.keys(at)) e.controllers[side].position.set(at[side][0], at[side][1], at[side][2]);
    }, { eye: config.walk.eyeHeightM, at: rest });
    expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
    await seen();
    await step(1);
    let s = await state();

    // The stick of the other hand, pushed away, walks ahead until the words of the first thing are at reading distance.
    const first = config.messages.items[0];
    const wordsOf = (id) => s.slots[HANDS].messages.find((m) => m.id === id);
    const far = (m) => Math.hypot(...m.at.map((v, i) => v - s.walker.head.p[i]));
    const stick = (x, y) => page.evaluate(([c, ax, ay]) => window.emulator.controllers[c].updateAxes('thumbstick', ax, ay), [sideOfHand(HAND_NAMES[1]), x, y]);
    const takeId = `${first.thing}.take`;
    expect(wordsOf(takeId).showing).toBe(true);
    expect(far(wordsOf(takeId))).toBeGreaterThan(config.messages.readDistanceM);
    const bound = config.clock.tickHz * config.messages.returnSeconds;
    await stick(0, -1);
    await seen();
    while (far(wordsOf(takeId)) > config.messages.readDistanceM && s.tick < bound) { await step(1); s = await state(); }
    await stick(0, 0);
    await seen();
    await step(1);
    s = await state();
    const reach = far(wordsOf(takeId));
    expect(reach).toBeLessThanOrEqual(config.messages.readDistanceM);
    expect(reach).toBeGreaterThan(config.messages.readDistanceM - (2 * config.walk.walkSpeedMps) / config.clock.tickHz);
    const showing = s.slots[HANDS].messages.filter((m) => m.showing);
    expect(showing.map((m) => m.id).sort()).toEqual(config.messages.items.map((item) => `${item.thing}.take`).sort());

    // The page as the session draws it, read back.
    await seen();
    const png = await page.screenshot({ type: 'png' });
    writeOut(out('messages-emulator.png'), png);
    const drawn = linesOf(png);
    expect(drawn.warmest, 'letters in the picture').toBeGreaterThan(0);
    expect(drawn.lines.length, 'each start message in rows of its own').toBe(showing.length);
    for (const line of drawn.lines) expect(line.lettersBrightness, `the letters of rows ${line.fromRow} to ${line.toRow}`).toBeGreaterThan(line.groundBrightness);

    // The still kept beside this test is that picture.
    const kept = linesOf(readFileSync(KEPT));
    expect([kept.width, kept.height]).toEqual([drawn.width, drawn.height]);
    expect(kept.lines.length, 'the lines of the kept still').toBe(drawn.lines.length);
    for (const [i, line] of kept.lines.entries()) {
      expect(Math.abs(line.lettersBrightness - drawn.lines[i].lettersBrightness), `the kept still's letters, line ${i}`).toBeLessThan(AS_BRIGHT);
      expect(Math.abs(line.groundBrightness - drawn.lines[i].groundBrightness), `the kept still's ground, line ${i}`).toBeLessThan(AS_BRIGHT);
    }
    writeOut(out('messages-emulator.json'), `${JSON.stringify({ view: 'headset emulator', tick: s.tick, eyes: s.walker.head.p, readDistanceM: config.messages.readDistanceM, firstThingWordsAwayM: reach, showing: showing.map((m) => m.id), drawn, kept }, null, 2)}\n`);
    expect(said).toEqual([]);
  }, TEST_MS);
});
