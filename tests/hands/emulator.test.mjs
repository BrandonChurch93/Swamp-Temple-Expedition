// The start messages in the headset emulator's view (kit/08-BUILD-ORDER.md, Phase 2: "stills of the messages in
// both views kept"). On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by
// the browser's driver: a session is entered, the stick of the other hand walks the walker in from the boat until
// the words of the first thing are messages.readDistanceM from his eyes, and the page is read back as a picture.
// The letters are read as a pair: the same page, in the same session at the same tick, is then told to leave the
// floating words out (`setWords(false)`, the engine's call for capture) and is read back once more, and a pixel is
// of the words where the two pictures differ. So the reading holds on grey stand-ins and under a look alike: what
// the world's own colours are, and what a look does to a session's picture, is in both pictures and falls out.
// One session serves both pictures (the lead's word of Dec 3, 2026, 6:10 PM MT): the walk is walked once.
// Held of the picture drawn here: both pictures are of the same tick with the same eyes; the letters of every
// start message that shows stand in it, each line in rows of its own, and brighter than the ground they float
// before (every other pixel of the box the line fills: the rims, and what shows between the letters). Held of the pair of stills kept beside this test
// (tests/hands/stills/messages-emulator.png and messages-emulator.ground.png), read the same way: they are as
// large, have as many lines, and each line stands in the same rows and columns as in the picture drawn here.
// Where no look draws the session (the page says so: info().scene.lookDraws), the kept still's letters and their
// ground are as bright as in the picture drawn here too, so a still drawn before the greys of a session changed
// fails. Not held where a look draws: the kept pair was drawn without one, and how bright a look leaves the
// ground is the look's own. The pictures drawn here are written, unmarked, to out/work/hands/reading/.
// Not held here: how high a capital stands in an eye (the emulator's own lens is not this test's to measure).
// The walk is asked of the page in runs of ticks, not tick by tick: a session draws while it is asked, and a
// drawn frame under a look is slow where the picture is drawn by the processor alone.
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
import { glideTicks } from './glide.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-emulator', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** The pair of stills kept beside this test: the picture, and the same tick without the floating words. */
const KEPT = fileURLToPath(new URL('./stills/messages-emulator.png', import.meta.url));
const KEPT_GROUND = fileURLToPath(new URL('./stills/messages-emulator.ground.png', import.meta.url));
/**
 * How long the build, or the one test, may take in all: the file's own bound, no number of the world. The test
 * draws one page in one session; under a look, where the processor alone draws, that takes about a minute.
 */
const TEST_MS = 600000;
/** How far the brightness of the kept still may stand from the picture drawn here, of 1: the file's own bound. */
const AS_BRIGHT = 0.02;
/**
 * How far an edge of a line of the kept still may stand from the same line drawn here, in pixels: the file's own
 * bound. On a dark ground the rim of a letter is read a pixel or two wider than on a light one (MEASURED: 2 px
 * between the grey stand-ins and the look of batch 12); a still drawn from another place is tens of pixels off.
 */
const AS_PLACED_PX = 4;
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
 * The lines of letters in a picture, read against the same tick drawn without the floating words. The words are
 * drawn light with a dark rim. A pixel of the words, rim and all, is one that differs from the same pixel of the
 * picture without them, either way, by more than a quarter of the most any pixel differs. Each run of rows that
 * hold pixels of the words is a line. A pixel of a letter's face is one of the words that is lighter than without
 * them (a line with none has letters of brightness 0, which no ground is under); the line's ground is every other
 * pixel of the box its words fill: the rims, and what shows between the letters.
 */
function linesOf(png, groundPng) {
  const got = decodePng(png);
  const bare = decodePng(groundPng);
  const { width, height, channels, data } = got;
  expect([bare.width, bare.height, bare.channels], 'the picture without the words is as large').toEqual([width, height, channels]);
  const px = (from, x, y) => { const p = (y * width + x) * channels; return [from.data[p], from.data[p + 1], from.data[p + 2]]; };
  const gain = (x, y) => { const [a, b] = [px(got, x, y), px(bare, x, y)]; return Math.max(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  const differs = (x, y) => { const [a, b] = [px(got, x, y), px(bare, x, y)]; return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); };
  let [most, mostEitherWay] = [0, 0];
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) { most = Math.max(most, gain(x, y)); mostEitherWay = Math.max(mostEitherWay, differs(x, y)); }
  const ofWords = (x, y) => differs(x, y) > mostEitherWay / 4;
  const rows = [];
  for (let y = 0; y < height; y += 1) { let any = false; for (let x = 0; x < width && !any; x += 1) any = ofWords(x, y); rows.push(any); }
  const lines = [];
  for (let y = 0; y < height; y += 1) {
    if (!rows[y] || (y > 0 && rows[y - 1])) continue;
    let to = y;
    while (to + 1 < height && rows[to + 1]) to += 1;
    let [from, till] = [width, -1];
    for (let row = y; row <= to; row += 1) for (let x = 0; x < width; x += 1) if (ofWords(x, row)) { from = Math.min(from, x); till = Math.max(till, x); }
    // The faces of this line's letters are its pixels of the words that are lighter than without them; every other
    // pixel of the box is its ground: the rims, and what shows between the letters.
    const [letters, ground] = [[], []];
    for (let row = y; row <= to; row += 1) for (let x = from; x <= till; x += 1) (ofWords(x, row) && gain(x, row) > 0 ? letters : ground).push(bright(...px(got, x, row)));
    lines.push({ fromRow: y, toRow: to, fromColumn: from, toColumn: till, lettersBrightness: letters.length > 0 ? middle(letters) : 0, groundBrightness: middle(ground) });
  }
  return { width, height, lightest: most, lines };
}

describe('the pick-up messages in the headset emulator\'s view', () => {
  it('stand in the picture of a session, each start message in rows of its own and brighter than its ground, and the stills kept beside this test are that picture', async () => {
    const sideOfHand = (hand) => (hand === HAND_NAMES[0] ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const first = config.messages.items[0];
    const takeId = `${first.thing}.take`;
    const read = config.messages.readDistanceM;
    const aTick = config.walk.walkSpeedMps / config.clock.tickHz;
    const bound = glideTicks(config) + config.clock.tickHz * config.messages.returnSeconds;
    const said = [];

    /** One page of the site in a session of the emulator, walked in to reading distance and read back twice at the same tick: with the floating words, then without them. */
    const session = async () => {
      const opened = await openPage(launched.browser, config.formats.preview);
      contexts.push(opened.context);
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      // What the page throws, each line with the step of the session at which it came: a red run names its place.
      let where = 'the page opens';
      page.on('pageerror', (e) => said.push(`${where}: ${e.message}`));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      const asked = { mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' };
      await page.goto(`${server.url}?${new URLSearchParams(asked).toString()}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
      const state = () => page.evaluate(() => window.showcase.state());
      const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
      const info = () => page.evaluate(() => window.showcase.info());
      // The emulator's next frames, read by the page: asked of the page, never slept for.
      const seen = async () => {
        const from = (await info()).world.device.frames;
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
      where = 'the session is entered';
      expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
      await seen();
      await step(1);
      let s = await state();

      // He stands in the boat until it lies at the dock (no tick where no glide is built).
      if (glideTicks(config) > 0) { await step(glideTicks(config)); s = await state(); }

      // The stick of the other hand, pushed away, walks ahead until the words of the first thing are at reading
      // distance: in runs of as many ticks as he is sure to be short of it by, then tick by tick.
      const wordsOf = (id) => s.slots[HANDS].messages.find((m) => m.id === id);
      const far = (m) => Math.hypot(...m.at.map((v, i) => v - s.walker.head.p[i]));
      const stick = (x, y) => page.evaluate(([c, ax, ay]) => window.emulator.controllers[c].updateAxes('thumbstick', ax, ay), [sideOfHand(HAND_NAMES[1]), x, y]);
      where = 'the walk to the words';
      expect(wordsOf(takeId).showing).toBe(true);
      expect(far(wordsOf(takeId))).toBeGreaterThan(read);
      await stick(0, -1);
      await seen();
      while (far(wordsOf(takeId)) > read && s.tick < bound) { await step(Math.max(1, Math.floor((far(wordsOf(takeId)) - read) / aTick) - 1)); s = await state(); }
      await stick(0, 0);
      await seen();
      await step(1);
      s = await state();
      const reach = far(wordsOf(takeId));
      expect(reach).toBeLessThanOrEqual(read);
      expect(reach).toBeGreaterThan(read - 2 * aTick);
      const showing = s.slots[HANDS].messages.filter((m) => m.showing);
      expect(showing.map((m) => m.id).sort()).toEqual(config.messages.items.map((item) => `${item.thing}.take`).sort());

      // The page as the session draws it, read back: the floating words are drawn.
      where = 'the picture with the words';
      await seen();
      const first = await info();
      expect(first.words.drawn, 'the floating words are drawn in the first picture').toBe(true);
      const png = await page.screenshot({ type: 'png' });
      const lookDraws = Boolean(first.scene?.lookDraws);

      // The same session at the same tick, the floating words turned off by the engine's call, and read back once
      // more when the session has drawn its next frames: the ground alone.
      where = 'the picture without the words';
      expect(await page.evaluate(() => window.showcase.setWords(false))).toEqual({ words: false });
      await seen();
      const second = await info();
      expect(second.words.drawn, 'the floating words are not drawn in the second picture').toBe(false);
      const ground = await page.screenshot({ type: 'png' });
      const after = await state();

      // The session is left before the page is closed, and the page itself says that it is left. A page closed
      // under a running session still gets frames of the emulator while its graphics context is already gone,
      // and each such frame throws in the emulator's own clear (iwer, XRSession: the clear colour it reads from a
      // lost context is null, and it reads its first number): on a loaded machine the closing takes many frames
      // (perform_builder's run of Dec 4, 2026: 23 lines "Cannot read properties of null (reading '0')").
      // Waited for is the thing itself, never a time: the page's word that no session runs, and a count of the
      // device's frames that stands still over two frames of the page.
      where = 'the session is left';
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      await page.waitForFunction(() => window.showcase.info().world.device.inSession === false);
      const framesAtItsEnd = (await info()).world.device.frames;
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
      expect((await info()).world.device.frames, 'no frame of the session comes after its end').toBe(framesAtItsEnd);
      where = 'the page is closed';
      await opened.context.close();
      return { png, s, reach, showing, lookDraws, without: { png: ground, s: after, showing: after.slots[HANDS].messages.filter((m) => m.showing), lookDraws: Boolean(second.scene?.lookDraws) } };
    };

    const withWords = await session();
    const { without } = withWords;
    writeOut(out('messages-emulator.png'), withWords.png);
    writeOut(out('messages-emulator.ground.png'), without.png);
    // The pair shows the same tick of the same walk: the state is the same, the lines are in it, and one picture draws none.
    expect(without.s.tick, 'the picture without the words is of the same tick').toBe(withWords.s.tick);
    expect(without.s.walker.head.p, 'the picture without the words has the same eyes').toEqual(withWords.s.walker.head.p);
    expect(without.showing.map((m) => [m.id, m.at]), 'the picture without the words has the same lines in its state').toEqual(withWords.showing.map((m) => [m.id, m.at]));
    expect(without.lookDraws).toBe(withWords.lookDraws);
    const { s, reach, showing, lookDraws } = withWords;

    const drawn = linesOf(withWords.png, without.png);
    expect(drawn.lightest, 'letters in the picture').toBeGreaterThan(0);
    expect(drawn.lines.length, 'each start message in rows of its own').toBe(showing.length);
    for (const line of drawn.lines) expect(line.lettersBrightness, `the letters of rows ${line.fromRow} to ${line.toRow}`).toBeGreaterThan(line.groundBrightness);

    // The stills kept beside this test are that picture.
    const kept = linesOf(readFileSync(KEPT), readFileSync(KEPT_GROUND));
    expect([kept.width, kept.height]).toEqual([drawn.width, drawn.height]);
    expect(kept.lines.length, 'the lines of the kept still').toBe(drawn.lines.length);
    for (const [i, line] of kept.lines.entries()) {
      for (const edge of ['fromRow', 'toRow', 'fromColumn', 'toColumn']) expect(Math.abs(line[edge] - drawn.lines[i][edge]), `the kept still's line ${i}, ${edge}`).toBeLessThanOrEqual(AS_PLACED_PX);
      // How bright: only where no look draws the session, as none drew the kept pair.
      if (lookDraws) continue;
      expect(Math.abs(line.lettersBrightness - drawn.lines[i].lettersBrightness), `the kept still's letters, line ${i}`).toBeLessThan(AS_BRIGHT);
      expect(Math.abs(line.groundBrightness - drawn.lines[i].groundBrightness), `the kept still's ground, line ${i}`).toBeLessThan(AS_BRIGHT);
    }
    writeOut(out('messages-emulator.json'), `${JSON.stringify({ view: 'headset emulator', tick: s.tick, eyes: s.walker.head.p, readDistanceM: read, firstThingWordsAwayM: reach, showing: showing.map((m) => m.id), lookDraws, drawn, kept }, null, 2)}\n`);
    expect(said).toEqual([]);
  }, TEST_MS);
});
