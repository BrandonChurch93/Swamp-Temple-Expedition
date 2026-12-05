// The start messages in the headset emulator's view (kit/08-BUILD-ORDER.md, Phase 2: "stills of the messages in
// both views kept"). On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by
// the browser's driver: a session is entered, the stick of the other hand walks the walker in from the boat until
// the words of the first thing are messages.readDistanceM from his eyes, and the page is read back as a picture.
// The letters are read as a pair: the same page, in the same session at the same tick, is then told to leave the
// floating words out (`setWords(false)`, the engine's call for capture) and is read back once more, and a pixel is
// of the words where the two pictures differ (./lines.mjs, held by ./lines.test.mjs). So the reading holds on grey
// stand-ins and under a look alike: what the world's own colours are, and what a look does to a session's
// picture, is in both pictures and falls out.
// Before each of the two pictures the page's own word is waited for that no file of a built model is on its way
// (info().scene.modelsDrawn.loading): a session's frames, unlike a still, are drawn without waiting for them, and a
// model that came between the two pictures would be read as words. Waited for is that word and the session's next
// frames, never a time.
// One session serves both pictures (the lead's word of Dec 3, 2026, 6:10 PM MT): the walk is walked once.
// Held of the picture drawn here: both pictures are of the same tick with the same eyes; the letters of every
// start message that shows stand in it, each line in rows of its own, and brighter than the ground they float
// before (every other pixel of the box the line fills: the rims, and what shows between the letters). Held of the pair of stills kept beside this test
// (tests/hands/stills/messages-emulator.png and messages-emulator.ground.png), read the same way: they are as
// large, have as many lines, and each line stands in the same rows and columns as in the picture drawn here.
// Where no look draws the session (the page says so: info().scene.lookDraws), the kept still's letters and their
// ground are as bright as in the picture drawn here too, so a still drawn before the greys of a session changed
// fails. Not held where a look draws: how bright a look leaves the
// ground is the look's own. The pictures drawn here are written, unmarked, to out/work/hands/reading/.
// Not held here: how high a capital stands in an eye (the emulator's own lens is not this test's to measure).
// The walk is asked of the page in runs of ticks, not tick by tick.
// A session draws the world into each eye at every frame of the display, and on a machine that draws by its
// processor alone such a frame takes long and holds every question to the page back behind it. So this test hands
// the frames out itself, as tests/hands/page.test.mjs does: from the entering of the session on, the page's display
// frames wait until the test asks for one, and the test asks for one after each change of the emulator or of the
// page and reads from the page that the device read it. It waits for that frame itself, never for a time, and it
// draws no frame that it does not read.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { HANDS, HAND_NAMES } from '../../src/hands/numbers.ts';
import { glideTicks } from './glide.mjs';
import { linesOf } from './lines.mjs';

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
/** How often the driver asks the page for its word on the models while the test holds the display's frames, in milliseconds: the file's own, no number of the world. */
const ASK_MS = 50;
/** How far the brightness of the kept still may stand from the picture drawn here, of 1: the file's own bound. */
const AS_BRIGHT = 0.02;
/**
 * How far an edge of a line of the kept still may stand from the same line drawn here, in pixels: the file's own
 * bound. A look leaves a faint edge a pixel wide around a letter (MEASURED on Dec 4, 2026, with every differing
 * pixel read as of the words: 1 px between the kept pair, the grey stand-ins under batch 19's look, and
 * scenes_near's dock before a lit haze); a still drawn from another place is tens of pixels off.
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
      // From here on the test hands out the page's display frames: a frame that the page or the emulator asks for
      // waits in a list, and `frame()` runs the list once, as the display would. Nothing is in flight when the
      // emulator or the page is changed, so the one frame asked after a change is a frame that holds the change.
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
      // The emulator's next frame, read by the page: asked of the page and counted by the page, never slept for.
      // The device says how many frames of the session it has read; the frame asked here is one more.
      const seen = async () => {
        const read = await page.evaluate(() => {
          const from = window.showcase.info().world.device.frames;
          const ran = window.frame();
          return { from, ran, now: window.showcase.info().world.device.frames };
        });
        expect(read.ran, 'a frame of the session waited to be run').toBeGreaterThan(0);
        expect(read.now, 'the device read the frame the test asked for').toBe(read.from + 1);
      };
      // The page's word that every built model of the picture is there (or has failed, and is named as left out),
      // and then one frame of the session, which draws it; and once more if that frame sent for another file.
      // The word is asked of the page by the driver's own clock, since the display's frames are held by the test.
      const loading = () => { const models = window.showcase.info().scene?.modelsDrawn; return models ? models.loading : 0; };
      const whole = async () => {
        do {
          await page.waitForFunction(`(${loading})() === 0`, undefined, { polling: ASK_MS });
          await seen();
        } while (await page.evaluate(`(${loading})()`) !== 0);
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
      await whole();
      const first = await info();
      expect(first.words.drawn, 'the floating words are drawn in the first picture').toBe(true);
      const png = await page.screenshot({ type: 'png' });
      const lookDraws = Boolean(first.scene?.lookDraws);

      // The same session at the same tick, the floating words turned off by the engine's call, and read back once
      // more when the session has drawn its next frames: the ground alone.
      where = 'the picture without the words';
      expect(await page.evaluate(() => window.showcase.setWords(false))).toEqual({ words: false });
      await whole();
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
      // device's frames that stands still over two frames of the page, handed out by the test as the others are.
      where = 'the session is left';
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      expect((await info()).world.device.inSession, 'the page says that the session is left').toBe(false);
      const framesAtItsEnd = (await info()).world.device.frames;
      await page.evaluate(() => { window.frame(); window.frame(); });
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
    expect(drawn.lines.length, 'each start message in rows of its own (a run of rows more is a place where the two pictures differ and no words are)').toBe(showing.length);
    for (const line of drawn.lines) expect(line.lettersBrightness, `the letters of rows ${line.fromRow} to ${line.toRow}`).toBeGreaterThan(line.groundBrightness);

    // The stills kept beside this test are that picture.
    const kept = linesOf(readFileSync(KEPT), readFileSync(KEPT_GROUND));
    expect([kept.width, kept.height]).toEqual([drawn.width, drawn.height]);
    expect(kept.lines.length, 'the lines of the kept still').toBe(drawn.lines.length);
    for (const [i, line] of kept.lines.entries()) {
      for (const edge of ['fromRow', 'toRow', 'fromColumn', 'toColumn']) expect(Math.abs(line[edge] - drawn.lines[i][edge]), `the kept still's line ${i}, ${edge}`).toBeLessThanOrEqual(AS_PLACED_PX);
      // How bright: only where no look draws the session. The kept pair of Dec 4, 2026, 7:08 PM MT is drawn under the
      // look, with the words' soft dark before a bright ground (the engine's head 9a265e37, the lead's note n2610,
      // point 4: each line's rows and columns reach 3 to 5 pixels further out by it than in the pair of 5:10 PM MT,
      // its letters as bright); on a page that no look draws it is not as bright as the picture, and the pair is
      // drawn again there.
      if (lookDraws) continue;
      expect(Math.abs(line.lettersBrightness - drawn.lines[i].lettersBrightness), `the kept still's letters, line ${i}`).toBeLessThan(AS_BRIGHT);
      expect(Math.abs(line.groundBrightness - drawn.lines[i].groundBrightness), `the kept still's ground, line ${i}`).toBeLessThan(AS_BRIGHT);
    }
    writeOut(out('messages-emulator.json'), `${JSON.stringify({ view: 'headset emulator', tick: s.tick, eyes: s.walker.head.p, readDistanceM: read, firstThingWordsAwayM: reach, showing: showing.map((m) => m.id), lookDraws, drawn, kept }, null, 2)}\n`);
    expect(said).toEqual([]);
  }, TEST_MS);
});
