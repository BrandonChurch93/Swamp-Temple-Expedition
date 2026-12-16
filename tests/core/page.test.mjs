// The page itself, in the workspace's own browser (kit/05-ARCHITECTURE.md, The frame interface; Tests):
// window.showcase answers as the kit says, a frame is the same pixels alone, in a run and out of order,
// the clock is stepped by the test, a stand-in says it is one, and a browser with no WebGL2 is told so.
// The test builds the site into out/work/ itself, so it never reads a stale dist/. Rough tier, small pictures.
//
// It builds the site twice. `shipped` is the site as `npm run build` makes it, with the heavy test scene.
// `light` is the same page, style, start and engine with the light scene of these tests in the heavy
// scene's place (tests/core/light-page/). A test that needs a window and a picture, and not the heavy
// scene, opens `light`; one test opens `shipped` in a window, so the heavy scene in a window stays proven.
//
// No test here waits on wall time: each waits on what the page itself reports (its ready state, its count
// of shown frames, its notice). The one timeout below only decides when a page that never answers is given up.
//
// The file is cut into parts, each named below where it begins, so that one part can be run alone:
//   PAGE_PART=world.ships npx vitest run tests/core/page.test.mjs
// runs the tests of that part and no other; several parts are given with commas between them, and `world` alone is
// every part whose name begins with `world.`. With no part named the whole file runs, as before, and every test has
// the name it had. A word that names no part stops the file and lists the parts.
// Why parts of one file and not files: in a whole run the runner lays files side by side on the machine's
// processors, and two of these parts side by side are two browsers, each with the whole world drawn by the
// processor alone (MEASURED Dec 5, 2026: under a whole run's load the browser of this one file ended, 58 reds).
// As one file its parts run one after the other in a whole run, and alone each is run by its name.
// A part run alone builds the two sites only where what they are built of has changed since they were built
// (`builtOf` below says what that is); the whole file builds both anew, always.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { RIG_WORD, SMALL_RIG } from './small-world/small-world.ts';
import { TURN_WORD, TURNS } from '../../src/capture/headset.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import { LOOK_MARK, LOOK_WORD, PART_WORD, WORDS_OFF, WORDS_WORD } from '../../src/capture/interface.ts';
import { PACKS_ADDRESS } from '../../src/capture/cue-sound.ts';
import { MAKE_LOOK } from '../../src/core/look-hook.ts';
import { SESSION_PASSES, SESSION_PASSES_LOOK } from '../../src/core/standins.ts';
import { BOX } from './small-world/system.ts';
import { madeStandInRows, partAskedLine } from './page-lines.ts';

// The timeouts of this file, in one place. They are constants of the tests, not settings of the world.
// Sized from the measured time of a frame, not picked: MEASURED Dec 2, 2026 on the lead's machine
// (2 processors, drawn by software), `probe` gave 3.03 seconds a frame of the heavy test scene.
const SLOWEST_FRAME_SECONDS = 3.03;
/** A loaded machine is given this many times the slowest measured frame. */
const UNDER_LOAD = 10;
/** The longest single wait of a test, in shown frames. MEASURED Dec 2, 2026: a resize took 5.2 frames, a picture of the page 4.3. */
const FRAMES_A_WAIT = 6;
/** How long one answer of the page is waited for before the page is given up: 182 seconds. */
const PAGE_WAIT_MS = Math.ceil(SLOWEST_FRAME_SECONDS * UNDER_LOAD * FRAMES_A_WAIT) * 1000;
/** How long one test, or the build before them, may take in all. */
const TEST_MS = 2 * PAGE_WAIT_MS;
/** How often the page is asked while a test waits on it. */
const ASK_EVERY_MS = 50;
/** How many times a test is run at most: once, and once more where its browser ended under it. */
const TWO_RUNS = 2;
/** The sites the file builds before its tests: each is given a test's time. */
const SITES = 2;

/** The parts the file is cut into, by name, as each begins: `part` below fills it. */
const PARTS = [];
/** The parts asked for in `PAGE_PART`; none is the whole file. */
const ASKED = (process.env.PAGE_PART ?? '').split(',').map((word) => word.trim()).filter(Boolean);
/** Whether a part runs: every part where none is asked for; else the part asked for by its name or by the word before its dot. */
const runs = (name) => ASKED.length === 0 || ASKED.some((word) => name === word || name.startsWith(`${word}.`));
/**
 * A part of the file: a group of tests under the name it had, registered only where the part runs.
 * Two parts may carry the same group's name; the tests of both then stand under that one name.
 */
const part = (name, group, tests) => {
  if (!PARTS.includes(name)) PARTS.push(name);
  if (runs(name)) describe(group, tests);
};

/**
 * A test with the file's timeout, run once more where the browser ended under it.
 *
 * A browser or a page of it that ends under a test (the machine's memory beside a whole run) is no word on the
 * page: by the build's rule such a red is no red and no green. Left as it was, one ended browser took every test
 * after it with it: MEASURED Dec 5, 2026, in the near builder's whole run 58 tests of this file were red, 1 at
 * `page.evaluate` and 57 at `browser.newContext`, each with "Target page, context or browser has been closed", and
 * the file alone was green, 69 of 69. So a test under which the browser ended, or a page of it crashed, is run
 * once more in a browser started anew, and the run's own text names it. A test that fails with its browser and
 * its pages alive fails as before: nothing is tried twice for an answer of the page.
 *
 * `pages` is how many pages of the site as it ships the test opens one after the other, where that is more than
 * one: each such page draws the whole world for the first time, and the test is given a test's time for each.
 * MEASURED Dec 6, 2026 on the trial merge 129f7d09, the file alone: such a page took 28 s on the engine builder's
 * machine (4 processors) and over 243 s on the lead's in a slow hour, where a test of three pages ran into the
 * limit of one.
 */
const test = (name, run, pages = 1) =>
  it(
    name,
    async () => {
      const endedBefore = ended;
      try {
        await run();
      } catch (error) {
        if (ended === endedBefore && launched?.browser.isConnected()) throw error;
        const first = String(error?.message ?? error).split('\n')[0];
        console.warn(`tests/core/page.test.mjs: the browser or a page of it ended under "${name}" (${first}); the test is run once more in a browser started anew.`);
        for (const context of open.splice(0)) await context.close().catch(() => undefined);
        await launched?.browser.close().catch(() => undefined);
        launched = await launchBrowser();
        await run();
      }
    },
    pages * TWO_RUNS * TEST_MS,
  );

/** Waits until the page itself says so: `ask` runs in the page and answers true. */
const waitOnPage = (page, ask, arg) => page.waitForFunction(ask, arg, { polling: ASK_EVERY_MS, timeout: PAGE_WAIT_MS });

// A session draws the world into each eye at every frame of the display, and on a machine that draws by its
// processor alone such a frame takes long and holds every question to the page back behind it. So a test of a
// session hands the display's frames out itself, as the tests hand out the ticks: from `handOutFrames` on, a frame
// that the page or the emulator asks for waits in a list, and `window.frame()` runs that list once, as the display
// would. Nothing is in flight when the emulator is changed, so the one frame asked after a change is a frame that
// holds the change. A test waits for that frame itself, never for a time, and draws no frame that it does not read.
// The list is laid once a page. A page of the whole world is opened with `framesHeld` as its first script (see
// `holdFrames`), and a second laying there would drop the ask that already waits.
const framesHeld = () => {
  if (window.framesWaiting) return;
  const waiting = new Map();
  let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; waiting.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { waiting.delete(which); };
  // The time a frame is handed out with is the display's own; a test that holds the page to its ticks gives the
  // milliseconds since the frame handed out before, and the page's clock runs the ticks of just that long.
  let handed = performance.now();
  window.frame = (after) => {
    const asked = [...waiting.values()];
    waiting.clear();
    const now = after === undefined ? performance.now() : handed + after;
    handed = now;
    for (const each of asked) each(now);
    return asked.length;
  };
  window.framesWaiting = () => waiting.size;
};
const handOutFrames = (page) => page.evaluate(framesHeld);
// The emulator's next frame, read by the page: asked of the page and counted by the page. The device says how many
// frames of the session it has read; the frame asked here is one more.
const seenOn = async (page) => {
  const read = await page.evaluate(() => {
    const from = window.showcase.info().world.device.frames;
    const ran = window.frame();
    return { from, ran, now: window.showcase.info().world.device.frames };
  });
  expect(read.ran, 'a frame of the session waited to be run').toBeGreaterThan(0);
  expect(read.now, 'the device read the frame the test asked for').toBe(read.from + 1);
};
// The eyes of the session as its next frame draws them: asked, and that one frame handed out in the same step.
const eyesOn = (page) => page.evaluate(() => {
  const asked = window.showcase.headsetEyes();
  window.frame();
  return asked;
});

// A page that draws on its own, live or in autopilot, draws its scene anew at every frame of the display, and goes
// on doing so behind every question of its test. MEASURED Dec 4, 2026 on the site as it ships, the whole world drawn
// by the processor alone: 5 frames shown in 27.9 s, a question to the page answered up to 11.9 s later, behind the
// frame that was being drawn; with the display's frames held in the test's list an empty question took 1 to 31 ms.
// So the test of such a page holds the display's frames as soon as the page is open and hands out the frames it
// reads. That the page asks the display for its next frame by itself is not lost with it: that ask is the frame
// that waits in the list, and the last line here holds it.
// On the site as it ships "as soon as the page is open" can be too late: a frame the page asked of the display before
// the list was laid is still drawn after it, and where the world's models are in by then it is a frame of the whole
// world. MEASURED Dec 8, 2026 on batch 92 (autopilot, tier rough, 320 x 180, one page after another): the list laid
// at once after the open, 5 frames drawn before the models were in and the page done with in 4.9 to 5.4 s; laid 15 s
// after the open, 19.1 and 11.4 s of waiting to lay it and 30.7 and 38.4 s more behind the frame after it; laid by
// the page's first script, one frame and 3.6 to 4.5 s. So a page of the site as it ships that is to be held is opened
// with `framesHeld` as its first script (`openAt(query, framesHeld)`): no frame is drawn that the test does not hand
// out, on a quick machine and on a slow one alike.
const holdFrames = async (page) => {
  await handOutFrames(page);
  // Where no frame comes to wait, the line below says so, and not the wait's own words.
  await waitOnPage(page, () => window.framesWaiting() > 0).catch(() => {});
  expect(await page.evaluate(() => window.framesWaiting()), 'the frame the page asked of the display by itself waits in the list').toBeGreaterThan(0);
};
// Hands the page one frame after another until it says what is waited for, and says how many frames that took. It
// waits for the frames and for no time: the one limit is the file's own for an answer of the page.
const framesUntil = async (page, ask, arg) => {
  const until = Date.now() + PAGE_WAIT_MS;
  for (let handed = 0; ; handed += 1) {
    if (await page.evaluate(ask, arg)) return handed;
    expect(Date.now(), `the page said what was waited for within the ${handed} frames handed to it`).toBeLessThan(until);
    expect(await page.evaluate(() => window.frame()), 'a frame of the page waited to be run').toBeGreaterThan(0);
  }
};

// Two test files build the site at the same time, each into a folder of its own; the bundler would refuse
// the second build of one project while the first runs, so each build is told that it may run alongside.
const ALONGSIDE = ['--bypass-lock'];
const dirs = { shipped: rootPath('out', 'work', 'test-page', 'dist'), light: rootPath('out', 'work', 'test-page', 'dist-light') };
const SIZE = { width: 320, height: 180 };
const servers = {};
let launched;
const open = [];
/** How many times a page of this file crashed so far: a test reads it before and after itself. */
let ended = 0;

/** The picture on a page's canvas, three bytes a pixel. The bytes come over as one word, as the interface
 * hands its own pixels over: a list of as many numbers costs seconds each time it is handed from the page. */
const shownOn = async (which) => {
  const got = await which.evaluate(() => {
    const view = document.getElementById('view');
    const flat = document.createElement('canvas');
    [flat.width, flat.height] = [view.width, view.height];
    const pen = flat.getContext('2d');
    pen.drawImage(view, 0, 0);
    const px = pen.getImageData(0, 0, flat.width, flat.height).data;
    let word = '';
    for (let y = 0; y < flat.height; y += 1) {
      const row = [];
      for (let i = 4 * y * flat.width; i < 4 * (y + 1) * flat.width; i += 4) row.push(px[i], px[i + 1], px[i + 2]);
      word += String.fromCharCode(...row);
    }
    return { width: flat.width, height: flat.height, base64: btoa(word) };
  });
  return { width: got.width, height: got.height, rgb: Buffer.from(got.base64, 'base64') };
};

/** The file's browser, started anew where the one before has ended, so that one ended browser takes one test at most. */
async function theBrowser() {
  if (!launched?.browser.isConnected()) launched = await launchBrowser();
  return launched.browser;
}

async function openAt(query, init, size = SIZE, site = 'shipped') {
  const { context, page } = await openPage(await theBrowser(), size);
  open.push(context);
  page.on('crash', () => {
    ended += 1;
  });
  // Every call that waits on this page (its load, its answers, a picture of it) takes the file's one timeout.
  context.setDefaultTimeout(PAGE_WAIT_MS);
  const said = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  if (init) await context.addInitScript(init);
  await page.goto(`${servers[site].url}?${new URLSearchParams(query).toString()}`, { waitUntil: 'load' });
  await waitOnPage(page, () => Boolean(window.showcase && window.showcase.ready));
  return { page, said };
}

/**
 * Closes a page as soon as its last question is asked, where a test opens another after it. A page that draws by
 * itself (in a session, live, autopilot) goes on drawing while it is open, and takes the processors from the next:
 * MEASURED Dec 3, 2026 on the site as it ships at the preview's size, the second page of a test opened in 8.7 s and
 * drew its first frame in 20.6 s beside a first page left in its session; in 3.4 s and 1.3 s with the first closed.
 * No check is left out for it: every question of the page is asked before.
 */
async function done(page) {
  const context = page.context();
  const at = open.indexOf(context);
  if (at >= 0) open.splice(at, 1);
  await context.close().catch(() => undefined);
}

async function capturePage() {
  const { page, said } = await openAt({ mode: 'capture', tier: 'rough' });
  await page.evaluate(async (size) => {
    await window.showcase.ready;
    window.showcase.setFormat(size);
  }, SIZE);
  return { page, said };
}

/** Draws one frame of the loaded take and gives the sha256 of its raw pixels. */
async function frameHash(page, index) {
  const got = await page.evaluate(async (i) => {
    await window.showcase.frame(i);
    return window.showcase.pixels();
  }, index);
  expect([got.width, got.height]).toEqual([SIZE.width, SIZE.height]);
  return createHash('sha256').update(Buffer.from(got.base64, 'base64')).digest('hex');
}

const TAKE = { preset: START_PRESET, seed: 1936, inputs: [] };

/** Where the two built sites say what they were built of. */
const BUILT = rootPath('out', 'work', 'test-page', 'built.json');
/**
 * What the two sites are built of, as one word: every file of the project that git knows or would take up (so
 * nothing under a folder git ignores: not `out/`, not `node_modules/`, whose packages `package-lock.json` names),
 * each by its path, its size and the time it was last written. A file changed, added or gone gives another word.
 */
function builtOf() {
  const listed = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  const hash = createHash('sha256');
  for (const file of listed.toString('utf8').split('\0').filter(Boolean).sort()) {
    const is = statSync(join(ROOT, file), { throwIfNoEntry: false });
    hash.update(`${file}\0${is ? `${is.size} ${is.mtimeMs}` : 'gone'}\n`);
  }
  return hash.digest('hex');
}

beforeAll(async () => {
  // The whole file builds both sites anew. A part run alone takes the two that stand where they were built of
  // just what the project holds now, and says so; where they were not, or do not stand, it builds them.
  const of = builtOf();
  const stands = ASKED.length > 0 && existsSync(BUILT) && Object.values(dirs).every((dir) => existsSync(join(dir, 'index.html'))) && JSON.parse(readFileSync(BUILT, 'utf8')).of === of;
  if (stands) console.log(`tests/core/page.test.mjs, part ${ASKED.join(', ')}: the two sites under out/work/test-page are used as they stand; nothing they were built of has changed.`);
  else {
    // The word is taken away before the build and written after it: a build that ends halfway leaves none.
    rmSync(BUILT, { force: true });
    const vite = rootPath('node_modules', 'vite', 'bin', 'vite.js');
    execFileSync(process.execPath, [vite, 'build', '--outDir', dirs.shipped, '--emptyOutDir', '--logLevel', 'error', ...ALONGSIDE], { cwd: ROOT, stdio: 'pipe' });
    execFileSync(process.execPath, [vite, 'build', '--config', rootPath('tests', 'core', 'light-page', 'vite.config.ts'), '--outDir', dirs.light, '--emptyOutDir', '--logLevel', 'error', ...ALONGSIDE], { cwd: ROOT, stdio: 'pipe' });
    writeFileSync(BUILT, JSON.stringify({ of }));
  }
  servers.shipped = await serveDist({ dir: dirs.shipped });
  servers.light = await serveDist({ dir: dirs.light });
  launched = await launchBrowser();
}, SITES * TEST_MS);

// A page is closed when its test ends: each holds a process of its own and a drawing context, and a file of
// many tests that kept them all to its end took the machine's memory (MEASURED Dec 3: 180 processes, 7.8 of 7.9 GB).
afterEach(async () => {
  for (const context of open.splice(0)) await context.close().catch(() => undefined);
}, TEST_MS);

afterAll(async () => {
  for (const context of open.splice(0)) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await servers.shipped?.close();
  await servers.light?.close();
}, TEST_MS);

part('capture', 'the page in capture mode', () => {
  test('answers with every call of the frame interface, and says what stands in', async () => {
    const { page, said } = await capturePage();
    const got = await page.evaluate(() => ({ keys: Object.keys(window.showcase), info: window.showcase.info(), film: window.showcase.film(), filmState: window.showcase.filmState(0), events: window.showcase.events() }));
    for (const name of ['ready', 'info', 'setFormat', 'setTier', 'setDiagnostic', 'setWords', 'loadTake', 'frame', 'still', 'step', 'state', 'inputs', 'events', 'film', 'filmState']) expect(got.keys).toContain(name);
    expect(got.info.mode).toBe('capture');
    expect(got.info.frameRate).toEqual({ film: 30, preview: 30, capture: 30 });
    expect(got.info.tickHz).toBe(60);
    expect(got.info.seed).toBe(1936);
    expect(got.info.preset).toBe(START_PRESET);
    expect(got.info.tier.name).toBe('rough');
    expect([got.info.format.width, got.info.format.height]).toEqual([SIZE.width, SIZE.height]);
    expect(got.info.standIns.length).toBeGreaterThan(0);
    expect(got.info.hashes.config).toMatch(/^[0-9a-f]{64}$/);
    expect(got.info.versions.three).toBeTruthy();
    // The SDK is installed and is not in the page: the page reports it so, and not beside what it is built from.
    expect(got.info.versions.iwsdk).toBeUndefined();
    expect(Object.keys(got.info.installedNotInPage)).toEqual(['@iwsdk/core']);
    expect(got.info.installedNotInPage['@iwsdk/core']).toMatch(/^\d+\.\d+\.\d+/);
    // Only the extensions proved portable are given to the render path; what three.js asks for besides is refused.
    for (const name of got.info.graphics.extensionsUsed) expect(['EXT_color_buffer_float', 'EXT_color_buffer_half_float']).toContain(name);
    expect(got.info.graphics.extensionsUsed.length).toBeGreaterThan(0);
    for (const name of got.info.graphics.extensionsRefused) expect(got.info.graphics.extensionsUsed).not.toContain(name);
    expect(got.info.graphics.extensionsRefused).toContain('WEBGL_clip_cull_distance');
    // What is not built says so, and gives no made-up number.
    expect(got.film.placeholder).toBe(true);
    expect(got.film.frameCount).toBeNull();
    expect(got.filmState.camera).toBeNull();
    expect(got.events.events).toEqual([]);
    expect(got.events.placeholder).toBe(true);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('draws a frame as the same pixels alone, in a run and out of order, and a take made twice is the same take', async () => {
    const first = await capturePage();
    await expect(first.page.evaluate(() => window.showcase.frame(0))).rejects.toThrow(/No take is loaded/);
    const idA = (await first.page.evaluate((t) => window.showcase.loadTake(t), TAKE)).id;
    const inRun = [await frameHash(first.page, 0), await frameHash(first.page, 3), await frameHash(first.page, 7)];
    const outOfOrder = [await frameHash(first.page, 7), await frameHash(first.page, 0), await frameHash(first.page, 3)];
    expect(outOfOrder).toEqual([inRun[2], inRun[0], inRun[1]]);
    expect(new Set(inRun).size).toBe(3);

    const second = await capturePage();
    const idB = (await second.page.evaluate((t) => window.showcase.loadTake(t), TAKE)).id;
    expect(idB).toBe(idA);
    expect(await frameHash(second.page, 3)).toBe(inRun[1]);
    expect(first.said.concat(second.said).filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('is stepped by the test: the same tick one at a time or in groups, and a reload starts at the start', async () => {
    const { page } = await capturePage();
    const one = await page.evaluate(() => {
      for (let i = 0; i < 12; i += 1) window.showcase.step(1);
      return window.showcase.state();
    });
    expect(one.tick).toBe(12);
    expect(one.followsRealTime).toBe(false);
    await page.reload({ waitUntil: 'load' });
    await waitOnPage(page, () => Boolean(window.showcase && window.showcase.ready));
    const fresh = await page.evaluate(async () => {
      await window.showcase.ready;
      return window.showcase.state();
    });
    expect(fresh.tick).toBe(0);
    expect(fresh.preset).toBe(START_PRESET);
    const grouped = await page.evaluate(() => {
      window.showcase.step(5);
      window.showcase.step(7);
      return window.showcase.state();
    });
    expect(grouped).toEqual(one);
    await expect(page.evaluate(() => window.showcase.step(1.5))).rejects.toThrow();
  });

  test('flags the still of a view that is not built, and refuses a view of the world that cannot be drawn yet', async () => {
    const { page } = await capturePage();
    const views = await page.evaluate(() => window.showcase.info().diagnostics);
    for (const name of ['standins', 'ids', 'albedo', 'normals', 'depth', 'texels', 'light', 'fires', 'water', 'colliders', 'path', 'messages']) expect(views.names).toContain(name);
    expect(views.built).toEqual(['standins', 'ids', 'albedo', 'normals', 'depth', 'water']);
    expect(views.notBuilt).toEqual(['texels', 'light', 'fires', 'colliders', 'path', 'messages']);
    const still = await page.evaluate(async () => {
      window.showcase.setDiagnostic('depth');
      const record = await window.showcase.still('testscene');
      const px = window.showcase.pixels();
      window.showcase.setDiagnostic(null);
      return { record, base64: px.base64 };
    });
    expect(still.record.standIn).toBe(true);
    // The depth view is a ramp of greys and nothing else: no colour, more than a few steps.
    const rgb = Buffer.from(still.base64, 'base64');
    const greys = new Set();
    for (let i = 0; i < rgb.length; i += 3) {
      expect(rgb[i] === rgb[i + 1] && rgb[i + 1] === rgb[i + 2]).toBe(true);
      greys.add(rgb[i]);
    }
    expect(greys.size).toBeGreaterThan(40);
    await expect(page.evaluate(() => window.showcase.setDiagnostic('light'))).rejects.toThrow(/not built/);
    await expect(page.evaluate(() => window.showcase.setDiagnostic('no-such-view'))).rejects.toThrow();
    await expect(page.evaluate(() => window.showcase.still('no-such-view'))).rejects.toThrow(/not a view/);
  });
});

/**
 * Where the canvas lies in the window, in CSS pixels, with its buffer and the window's own size, read once
 * the page is ready. With `trySetFormat` it also asks for a format and gives what the page answered.
 */
async function canvasInWindow(page, { trySetFormat = false } = {}) {
  return page.evaluate(async (tryFormat) => {
    await window.showcase.ready;
    const canvas = document.getElementById('view');
    const r = canvas.getBoundingClientRect();
    const info = window.showcase.info();
    let setFormatSaid = null;
    if (tryFormat) {
      try {
        window.showcase.setFormat('preview');
        setFormatSaid = 'setFormat answered';
      } catch (e) {
        setFormatSaid = e.message;
      }
    }
    return {
      box: [r.left, r.top, r.width, r.height],
      buffer: [canvas.width, canvas.height],
      window: [window.innerWidth, window.innerHeight],
      ratio: window.devicePixelRatio,
      format: info.format,
      fills: info.window.fills,
      mode: info.mode,
      shown: info.shown,
      scene: window.showcase.testscene.describe().name,
      stats: document.getElementById('stats').textContent,
      setFormatSaid,
    };
  }, trySetFormat);
}

/** Waits, on the page's own count of shown frames, for a frame drawn in buffers of this size after the frames counted so far. */
const shownAt = ({ size: want, after: n }) => {
  const shown = window.showcase.info().shown;
  return shown.frames > n && shown.width === want.width && shown.height === want.height;
};
async function frameShownAt(page, size, after) {
  await waitOnPage(page, shownAt, { size, after });
}

/**
 * What a page that fills its window must do, whatever the scene: lie over the whole window, be drawn at the
 * size it is shown, show a picture, follow a resize with new buffers and a frame in them, and take no format.
 */
async function fillsItsWindow(page, size, { held = false } = {}) {
  // Where the test holds the display's frames (`holdFrames`), it hands out the frames this reads: none where the
  // page has shown one already, and after the resize as many as it takes until one stands in the new buffers.
  if (held) await framesUntil(page, () => window.showcase.info().shown.frames > 0);
  const first = await canvasInWindow(page);
  expect(first.mode).toBe('live');
  expect(first.window).toEqual([size.width, size.height]);
  expect(first.box).toEqual([0, 0, size.width, size.height]);
  // Drawn at the size it is shown: buffer pixels are CSS pixels times the device pixel ratio. Nothing is stretched.
  expect(first.buffer).toEqual([size.width * first.ratio, size.height * first.ratio]);
  expect(first.format).toEqual({ name: 'window', width: first.buffer[0], height: first.buffer[1] });
  expect(first.fills).toBe(true);
  // The page counts the frames it has shown, and the first is in buffers of the window's size.
  expect(first.shown.frames).toBeGreaterThan(0);
  expect([first.shown.width, first.shown.height]).toEqual(first.buffer);
  // The picture is a picture: more than a few colours across the whole window, read from the page as shown.
  const shot = await page.screenshot({ type: 'png' });
  expect(shot.length).toBeGreaterThan(20000);

  const next = { width: size.height, height: size.width - 200 };
  await page.setViewportSize(next);
  if (held) await framesUntil(page, shownAt, { size: next, after: first.shown.frames });
  // A frame is drawn in the new buffers, with the camera's shape following the window.
  await frameShownAt(page, next, first.shown.frames);
  const second = await canvasInWindow(page, { trySetFormat: true });
  expect(second.box).toEqual([0, 0, next.width, next.height]);
  expect(second.buffer).toEqual([next.width, next.height]);
  expect(second.format).toEqual({ name: 'window', width: next.width, height: next.height });
  expect(second.shown.frames).toBeGreaterThan(first.shown.frames);
  expect(second.setFormatSaid).toMatch(/follows the window/);
  return { first, second, next };
}

part('window', 'the page in a window', () => {
  for (const size of [{ width: 1356, height: 848 }, { width: 800, height: 600 }]) {
    test(`fills a window of ${size.width}x${size.height} in live mode, at the size it is shown, and again after a resize`, async () => {
      const { page, said } = await openAt({ mode: 'live', tier: 'rough', stats: '1', scene: 'testscene' }, undefined, size, 'light');
      // The loading line stands over this page too until the first frame after the world is ready, and a picture
      // taken under it is the line's and not the scene's (the case of the two sides, below). So the case waits
      // until the line is gone, at both sizes; the page draws on its own, and the wait hands out no frames. By
      // the start page builder's measure of Dec 15, 2026 the line was gone already at the picture in 3 runs of 3
      // at each size without this row, and the row cost about a second: whether the line can stand there is not
      // known, and the row is laid so that it cannot (the lead's ruling SP-38 of Dec 15, 2026).
      await waitOnPage(page, () => document.getElementById('loading').hidden);
      const { first, second, next } = await fillsItsWindow(page, size);
      expect(first.scene).toBe('lightscene');
      // The line of ?stats=1 names the size of the frame it speaks of.
      expect(second.stats).toContain(` ${next.width}x${next.height} `);
      expect(second.stats).toMatch(/from one shown frame to the next/);
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      // A page that draws on its own is closed when its test ends: it would keep the graphics side busy for the tests after it.
      await page.context().close();
    });
  }

  test('fills the window when the page is opened with no parameters', async () => {
    const { page } = await openAt({}, undefined, { width: 640, height: 400 }, 'light');
    const got = await canvasInWindow(page);
    expect(got.box).toEqual([0, 0, 640, 400]);
    expect(got.buffer).toEqual([640, 400]);
    expect(got.mode).toBe('live');
    await page.context().close();
  });

  // Which scene a page stands on when its address names none is the page's own code to say (sceneByDefault,
  // src/capture/world.ts): the heavy test scene while no folder hands in a drawing, the world once one does.
  // Both sides are held on the tests' own build, by a seam given no drawing and a seam given one, so neither
  // rests on which folders of units the repo holds today.
  for (const side of [
    { given: 'no drawing', query: { drawings: 'none' }, drawings: 0, scene: 'lightscene', byDefault: 'testscene' },
    { given: 'one drawing', query: {}, drawings: 1, scene: 'world', byDefault: 'world' },
  ]) {
    test(`a page whose seam is given ${side.given}, opened with no word on the scene, fills its window with ${side.drawings ? 'the world' : 'the test scene'}, and again after a resize`, async () => {
      const size = { width: 800, height: 600 };
      const { page, said } = await openAt({ tier: 'rough', ...side.query }, undefined, size, 'light');
      // The loading line stands over the page until the first frame after the world is ready, and a picture taken
      // under it is the line's and not the scene's: the session builder saw this case red once that way, a picture
      // of 13909 bytes against the floor of 20000 (STATED by it; its two probes gave 385.5 to 680.6 ms and 3 to 4
      // frames between the page's ready and the line's going). So the case waits until the line is gone, as three
      // cases of this file do since ee24a19f4d183bf180ea5606021266b14f7001f4; this page draws on its own, so the
      // wait hands out no frames. It ends by the file's one limit, and ends the case red, where the line never
      // goes. The lead's ruling named the side given no drawing first (SP-33 of Dec 14 and SP-34 of Dec 15, 2026)
      // and then both (SP-38 of Dec 15, 2026): on the side given one drawing the line stood at the picture in 1
      // run of 3 without the wait, by the start page builder's measure of Dec 15, 2026. Both sides of this loop
      // wait now.
      await waitOnPage(page, () => document.getElementById('loading').hidden); // the walk holds its start under the loading line (src/capture/loading.ts, StartHold)
      const { first } = await fillsItsWindow(page, size);
      const world = await page.evaluate(() => window.showcase.info().world);
      expect(world.drawings.length).toBe(side.drawings);
      expect(first.scene).toBe(side.scene);
      expect(world.drawn).toBe(side.drawings > 0);
      expect(world.byDefault).toEqual({ live: side.byDefault, autopilot: side.byDefault, capture: 'testscene', probe: 'testscene' });
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      await page.context().close();
    });
  }

  // A known thing of this case, said plainly (the lead's ruling SP-38 of Dec 15, 2026, from the start page
  // builder's measure of that day on a copy outside its clone). At the picture that fillsItsWindow takes, the
  // world of the site as it ships is still loading (the page's own line said 22 of 329 model files) and the
  // first view with its still stands over the page: so the floor of 20000 speaks here for the first view over
  // the page and not for the scene. In the one run that went on until the line was gone, the first view still
  // stood over the covered page at its picture. What this case holds of the scene it holds by the page's own
  // word: the frames it has shown, the scene it names, whether the world is drawn, and the defaults. No wait for
  // the loading line is laid here: it is a wait for the whole world, about 150 s on that machine against a case
  // of about 70 s, and with the frames handed back to back it ran into the limit of framesUntil in 2 runs of 2.
  test('the site as it ships, opened with no parameters, fills its window and stands, by the page\'s own word, on the scene its own list of drawings names, and again after a resize; the picture it takes is of the first view over the page while the world loads, not of the scene', async () => {
    const size = { width: 800, height: 600 };
    const { page, said } = await openAt({}, framesHeld, size, 'shipped');
    await holdFrames(page);
    const { first } = await fillsItsWindow(page, size, { held: true });
    // The folders the repo holds are the repo's to say: the page names the drawings it gathered, and stands on the scene that follows from them.
    const world = await page.evaluate(() => window.showcase.info().world);
    const stands = world.drawings.length > 0 ? 'world' : 'testscene';
    expect(first.scene).toBe(stands);
    expect(world.drawn).toBe(stands === 'world');
    expect(world.byDefault).toEqual({ live: stands, autopilot: stands, capture: 'testscene', probe: 'testscene' });
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await page.context().close();
  });

  test('keeps a capture at its fixed size: centred and fitted inside the window, never larger than its own pixels', async () => {
    const { page } = await openAt({ mode: 'capture', tier: 'rough' }, undefined, { width: 800, height: 600 });
    const fitted = await canvasInWindow(page);
    // The preview format, 1280x720, in a window of 800x600: reduced to 800x450 and centred.
    expect(fitted.buffer).toEqual([1280, 720]);
    expect(fitted.fills).toBe(false);
    // In capture the display loop does not run: the page has shown no frame of its own.
    expect(fitted.shown.frames).toBe(0);
    expect(fitted.box).toEqual([0, 75, 800, 450]);
    await page.evaluate(() => window.showcase.setFormat({ width: 320, height: 180 }));
    const small = await canvasInWindow(page);
    expect(small.buffer).toEqual([320, 180]);
    expect(small.box).toEqual([240, 210, 320, 180]);
  });

  test('a page that draws by itself gathers its frames in the flat view: each frame is laid into the frames before it, over the samples of the film tier; the gathered picture is smoother than a frame alone; a still asked through the interface is drawn alone and what was gathered is forgotten; a capture gathers nothing', async () => {
    const over = CONFIG.tiers.film.samples;
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'world' }, undefined, SIZE, 'light');
    await holdFrames(page);
    // How rough the picture on the canvas is: the mean step of the light from a pixel to the two beside it, each way.
    const rough = () => page.evaluate(() => {
      const view = document.getElementById('view');
      const flat = document.createElement('canvas');
      [flat.width, flat.height] = [view.width, view.height];
      const pen = flat.getContext('2d');
      pen.drawImage(view, 0, 0);
      const px = pen.getImageData(0, 0, flat.width, flat.height).data;
      const light = (x, y) => { const i = 4 * (y * flat.width + x); return px[i] + px[i + 1] + px[i + 2]; };
      let sum = 0;
      let count = 0;
      for (let y = 1; y < flat.height - 1; y += 1) {
        for (let x = 1; x < flat.width - 1; x += 1) {
          sum += Math.abs(light(x - 1, y) - 2 * light(x, y) + light(x + 1, y)) + Math.abs(light(x, y - 1) - 2 * light(x, y) + light(x, y + 1));
          count += 2;
        }
      }
      return sum / count;
    });
    const gathered = () => page.evaluate(() => window.showcase.info().shown.gathered);
    const frame = async () => expect(await page.evaluate(() => window.frame()), 'a frame of the page waited to be run').toBeGreaterThan(0);
    // The frame the page draws as it opens is drawn alone; each frame of the display after it is one more gathered.
    const from = await gathered();
    await frame();
    expect(await gathered()).toBe(from + 1);
    // A still asked through the interface is a frame of its own tick alone: the next frame of the display begins anew.
    const still = await page.evaluate((view) => window.showcase.still(view), Object.keys(CONFIG.views)[0]);
    expect(still.gathersOver).toBeUndefined();
    await frame();
    expect(await gathered()).toBe(1);
    const alone = await rough();
    // Once round the samples of a film frame, the picture stands smoother than the frame that began it.
    await framesUntil(page, (n) => window.showcase.info().shown.gathered >= n, over);
    expect(await gathered()).toBe(over);
    const evened = await rough();
    expect(alone).toBeGreaterThan(0);
    expect(evened).toBeLessThan(alone);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await done(page);
    // A capture draws each frame from its own tick alone: its record names no gathering.
    const capture = await openAt({ mode: 'capture', tier: 'rough', scene: 'world' }, undefined, SIZE, 'light');
    const record = await capture.page.evaluate((view) => window.showcase.still(view), Object.keys(CONFIG.views)[0]);
    expect(record.gathersOver).toBeUndefined();
    expect((await capture.page.evaluate(() => window.showcase.info())).shown).toMatchObject({ frames: 0, gathered: 0 });
  });

  test('a turn of the head leaves no trail in what a page gathers: the picture gathered through a turn there and back stands nearer to the picture gathered at rest than a frame drawn alone does', async () => {
    const over = CONFIG.tiers.film.samples;
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'world', device: 'desktop' }, undefined, SIZE, 'light');
    await holdFrames(page);
    await framesUntil(page, () => document.getElementById('loading').hidden); // the walk holds its start under the loading line (src/capture/loading.ts, StartHold)
    // The light of each pixel of the picture on the canvas.
    const lights = () => page.evaluate(() => {
      const view = document.getElementById('view');
      const flat = document.createElement('canvas');
      [flat.width, flat.height] = [view.width, view.height];
      const pen = flat.getContext('2d');
      pen.drawImage(view, 0, 0);
      const px = pen.getImageData(0, 0, flat.width, flat.height).data;
      const out = [];
      for (let i = 0; i < px.length; i += 4) out.push(px[i] + px[i + 1] + px[i + 2]);
      return out;
    });
    const apart = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
    const gathered = () => page.evaluate(() => window.showcase.info().shown.gathered);
    // The page is held to its ticks, for the walker turns at a tick by what the mouse moved since the tick before:
    // a frame handed out by the time of day runs no tick where it comes sooner than a tick lasts, and the turn of
    // the move before it would wait. Each frame is handed out so long after the one before as so many ticks last.
    const tickMs = 1000 / CONFIG.clock.tickHz;
    const frameAfter = async (ticks) => expect(await page.evaluate((ms) => window.frame(ms), ticks * tickMs), 'a frame of the page waited to be run').toBeGreaterThan(0);
    const tick = () => page.evaluate(() => window.showcase.state().tick);
    // Longer than the clock runs in one frame: it runs its most and carries nothing over. Then half a tick is
    // carried, so that a frame of one tick runs just that one whatever the last bit of the sum says.
    await frameAfter(2 * CONFIG.clock.maxCatchUpTicks);
    await frameAfter(1.5);
    const frame = async () => {
      const at = await tick();
      await frameAfter(1);
      expect(await tick(), 'a frame of the page runs one tick').toBe(at + 1);
    };
    const facing = () => page.evaluate(() => window.showcase.state().walker.rig.yawDeg);
    // The mouse is used once; then the picture gathers at rest, once round the samples of a film frame.
    const [midX, midY] = [SIZE.width / 2, SIZE.height / 2];
    await page.mouse.move(midX, midY);
    await frame();
    const from = await gathered();
    for (let k = 0; k < over; k += 1) await frame();
    expect(await gathered()).toBe(from + over);
    const faced = await facing();
    const rest = await lights();
    // A turn there and back, a frame after each move of the mouse, and one frame more: the walker faces as before.
    // Each move is the width of the picture over the samples of a film frame: what stood at an edge leaves the picture.
    const moves = [1, 2, 3, 4, 3, 2, 1, 0];
    const step = Math.round(SIZE.width / over);
    for (const k of moves) {
      await page.mouse.move(midX + k * step, midY);
      await frame();
    }
    await frame();
    expect(await facing()).toBeCloseTo(faced, 9);
    expect(await gathered()).toBe(from + over + moves.length + 1);
    const turned = await lights();
    // A frame drawn alone where the walker stands now: a still asked through the interface begins the gathering anew.
    await page.evaluate((view) => window.showcase.still(view), Object.keys(CONFIG.views)[0]);
    await frameAfter(1);
    expect(await gathered()).toBe(1);
    const alone = await lights();
    expect(apart(turned, rest)).toBeLessThan(apart(alone, rest));
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await done(page);
  });

  test('what moves by itself leaves no second outline in what a page gathers: where the post of the tests\' scene stood a frame before and its ground stands now, the picture stands nearer to a frame drawn alone than to the post\'s past held within the nine pixels round the place', async () => {
    const over = CONFIG.tiers.film.samples;
    const size = { width: 2 * SIZE.width, height: 2 * SIZE.height };
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'testscene' }, undefined, size, 'light');
    await holdFrames(page);
    await framesUntil(page, () => document.getElementById('loading').hidden); // the walk holds its start under the loading line (src/capture/loading.ts, StartHold)
    // The page is held to its ticks: a frame is handed out so long after the one before as so many ticks last.
    const tickMs = 1000 / CONFIG.clock.tickHz;
    const most = CONFIG.clock.maxCatchUpTicks;
    const aFrame = CONFIG.clock.tickHz / CONFIG.clock.captureFps;
    const step = most - (most % aFrame);
    expect(step).toBeGreaterThan(0);
    const frameAfter = async (ticks) => expect(await page.evaluate((ms) => window.frame(ms), ticks * tickMs), 'a frame of the page waited to be run').toBeGreaterThan(0);
    const tick = () => page.evaluate(() => window.showcase.state().tick);
    // Longer than the clock runs in one frame: it runs its most and carries nothing over. Then half a tick is
    // carried, so that a frame of whole ticks runs just those whatever the last bit of the sum says.
    await frameAfter(2 * most);
    await frameAfter(aFrame + 0.5);
    // A capture draws its frames at every `aFrame` ticks: the page is brought to such a tick.
    while ((await tick()) % aFrame !== 0) await frameAfter(1);
    // Once round the samples of a film frame the gathering stands; then five frames, the tick and the picture of each.
    for (let i = 0; i < over; i += 1) await frameAfter(step);
    const run = [];
    for (let i = 0; i < 5; i += 1) {
      await frameAfter(step);
      run.push({ tick: await tick(), ...(await shownOn(page)) });
    }
    expect(run.map((r) => r.tick - run[0].tick)).toEqual(run.map((_, i) => i * step));
    expect(run[0].tick % aFrame).toBe(0);
    expect(await page.evaluate(() => window.showcase.info().shown.gathered)).toBeGreaterThan(over);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await done(page);
    // The same ticks drawn alone, and one frame more: a capture draws each frame from its own tick.
    const capture = await openAt({ mode: 'capture', tier: 'rough', scene: 'testscene' }, undefined, size, 'light');
    await capture.page.evaluate(async ({ format, take }) => {
      window.showcase.setFormat(format);
      await window.showcase.loadTake(take);
    }, { format: size, take: TAKE });
    const alone = [];
    for (let i = 0; i <= run.length; i += 1) {
      await capture.page.evaluate((index) => window.showcase.frame(index), (run[0].tick + i * step) / aFrame);
      alone.push(await shownOn(capture.page));
    }
    const { width, height } = run[0];
    expect([width, height]).toEqual([size.width, size.height]);
    for (const picture of [...run, ...alone]) expect(picture.rgb.length).toBe(3 * width * height);
    // A ground that stands keeps its bytes from one frame drawn alone to the next; what moves by itself does not.
    const same = (a, b, p) => a.rgb[3 * p] === b.rgb[3 * p] && a.rgb[3 * p + 1] === b.rgb[3 * p + 1] && a.rgb[3 * p + 2] === b.rgb[3 * p + 2];
    // The page draws each of its frames a part of a pixel aside (the place of its sample): a place counts where
    // the thing stood a frame before at every pixel up to two away.
    const round = 2;
    const sums = { shown: [0, 0, 0], alone: [0, 0, 0], past: [0, 0, 0] };
    let places = 0;
    for (let j = 1; j < run.length; j += 1) {
      const [before, now, after] = [alone[j - 1], alone[j], alone[j + 1]];
      for (let y = round; y < height - round; y += 1) {
        for (let x = round; x < width - round; x += 1) {
          const p = y * width + x;
          // Its ground stands there now and in the frame after.
          if (!same(now, after, p)) continue;
          // A frame before, the thing stood there and all round.
          let stood = true;
          for (let dy = -round; dy <= round && stood; dy += 1) {
            for (let dx = -round; dx <= round && stood; dx += 1) stood = !same(before, now, p + dy * width + dx);
          }
          if (!stood) continue;
          places += 1;
          for (let c = 0; c < 3; c += 1) {
            // The thing's past, as the page showed it a frame before, held within the new frame's nine pixels.
            let lo = now.rgb[3 * p + c];
            let hi = lo;
            for (let dy = -1; dy <= 1; dy += 1) {
              for (let dx = -1; dx <= 1; dx += 1) {
                const v = now.rgb[3 * (p + dy * width + dx) + c];
                lo = Math.min(lo, v);
                hi = Math.max(hi, v);
              }
            }
            sums.shown[c] += run[j].rgb[3 * p + c];
            sums.alone[c] += now.rgb[3 * p + c];
            sums.past[c] += Math.min(hi, Math.max(lo, run[j - 1].rgb[3 * p + c]));
          }
        }
      }
    }
    expect(places, 'places the post left between two frames').toBeGreaterThan(0);
    const apart = (a, b) => Math.hypot(...a.map((v, c) => (v - b[c]) / places));
    console.log(`What moves by itself: ${places} places; the picture stands ${apart(sums.shown, sums.alone).toFixed(2)} from a frame alone and ${apart(sums.shown, sums.past).toFixed(2)} from the past held within nine pixels (mean colour, 0 to 255).`);
    expect(apart(sums.shown, sums.alone)).toBeLessThan(apart(sums.shown, sums.past));
  });

  /**
   * The strand of the tests' scene in a visitor's page at rest, in a window of a size: how many frames the page
   * keeps whole there, at how many places a frame drawn alone meets the strand, how far a frame alone and the
   * page's worst frame of a round stand from the frame of the film tier there, and at how many of the places the
   * page's bytes change within a round. `init`, where given, runs in the page before its own code; the page then
   * also tells how many times the graphics side refused the kept frames and how many buffers `init` left empty.
   * Under `leaf` the same four numbers for the leaf of the tests' scene, which a frame of one sample draws whole
   * and a frame of more draws at its cover.
   */
  const strandAtRest = async (size, init) => {
    const over = CONFIG.tiers.film.samples;
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'testscene' }, init, size, 'light');
    await holdFrames(page);
    const frame = async () => expect(await page.evaluate(() => window.frame()), 'a frame of the page waited to be run').toBeGreaterThan(0);
    // Twice round the samples of a film frame the gathering stands; then once round, the picture of each frame.
    for (let i = 0; i < 2 * over; i += 1) await frame();
    const run = [];
    for (let i = 0; i < over; i += 1) {
      await frame();
      run.push(await shownOn(page));
    }
    expect(await page.evaluate(() => window.showcase.info().shown.gathered)).toBeGreaterThan(2 * over);
    const whole = await page.evaluate(() => window.showcase.info().shown.whole);
    const refused = await page.evaluate(() => window.showcase.info().shown.refused);
    const empty = await page.evaluate(() => window.__empty ?? 0);
    // What the page says aloud where the graphics side refuses the kept frames is its one line on that.
    expect(said.filter((line) => !line.includes('silent-world') && !line.includes('frames kept whole'))).toEqual([]);
    await done(page);
    // The same scene drawn alone, a frame of one sample and a frame of the film tier's samples: the strand and the
    // ground behind it stand still, so any frame of a capture shows them as the page's frames do.
    const drawnAt = async (tier, index) => {
      const capture = await openAt({ mode: 'capture', tier, scene: 'testscene' }, undefined, size, 'light');
      await capture.page.evaluate(async ({ format, take }) => {
        window.showcase.setFormat(format);
        await window.showcase.loadTake(take);
      }, { format: size, take: TAKE });
      await capture.page.evaluate((frameIndex) => window.showcase.frame(frameIndex), index);
      const picture = await shownOn(capture.page);
      await done(capture.page);
      return picture;
    };
    const alone = await drawnAt('rough', 0);
    const later = await drawnAt('rough', 1);
    const film = await drawnAt('film', 0);
    const { width, height } = alone;
    expect([width, height]).toEqual([size.width, size.height]);
    for (const picture of [...run, later, film]) expect(picture.rgb.length).toBe(3 * width * height);
    const light = (picture, p) => picture.rgb[3 * p] + picture.rgb[3 * p + 1] + picture.rgb[3 * p + 2];
    const same = (a, p, b, q) => a.rgb[3 * p] === b.rgb[3 * q] && a.rgb[3 * p + 1] === b.rgb[3 * q + 1] && a.rgb[3 * p + 2] === b.rgb[3 * q + 2];
    // The strand is the lightest thing of the scene and of one colour: where a frame alone meets it, the pixel has
    // the bytes of the frame's lightest pixel, in the next frame too.
    let lightest = 0;
    for (let p = 1; p < width * height; p += 1) if (light(alone, p) > light(alone, lightest)) lightest = p;
    let places = 0;
    let worst = 0;
    let lone = 0;
    let stirred = 0;
    for (let p = 0; p < width * height; p += 1) {
      if (!same(alone, p, alone, lightest) || !same(later, p, alone, lightest)) continue;
      places += 1;
      if (run.some((shown) => !same(shown, p, run[0], p))) stirred += 1;
      lone += Math.abs(light(alone, p) - light(film, p));
      worst += Math.max(...run.map((shown) => Math.abs(light(shown, p) - light(film, p))));
    }
    // The leaf is the darkest thing of the scene and of one colour: where a frame alone meets it, the pixel has
    // the bytes of the frame's darkest pixel, in the next frame too.
    let darkest = 0;
    for (let p = 1; p < width * height; p += 1) if (light(alone, p) < light(alone, darkest)) darkest = p;
    const leaf = { places: 0, lone: 0, worst: 0, stirred: 0 };
    for (let p = 0; p < width * height; p += 1) {
      if (!same(alone, p, alone, darkest) || !same(later, p, alone, darkest)) continue;
      leaf.places += 1;
      if (run.some((shown) => !same(shown, p, run[0], p))) leaf.stirred += 1;
      leaf.lone += Math.abs(light(alone, p) - light(film, p));
      leaf.worst += Math.max(...run.map((shown) => Math.abs(light(shown, p) - light(film, p))));
    }
    return { over, whole, places, height, lone, worst, stirred, refused, empty, leaf };
  };

  /**
   * What holds of the leaf (`strandAtRest`) in a page at rest that keeps frames whole: a frame of one sample draws
   * it whole, the frame of the film tier at its cover, and the page stands near the film frame and stands still.
   */
  const leafAtItsCover = (size, whole, leaf) => {
    // The leaf is a square of many pixels, and no more than a small part of the picture.
    expect(leaf.places, 'places where a frame alone draws the leaf').toBeGreaterThan(100);
    expect(leaf.places).toBeLessThan((size.width * size.height) / 20);
    console.log(`A card of less than a whole cover (${size.width} x ${size.height}, ${whole} frames kept): ${leaf.places} places; a frame alone stands ${(leaf.lone / leaf.places).toFixed(2)} from the film frame there, the picture at its worst frame of a round ${(leaf.worst / leaf.places).toFixed(2)} (sum of three colours, 0 to 765).`);
    // The film frame shows the wall through the leaf, in the share of its samples that are cut over the leaf's cover.
    expect(leaf.lone / leaf.places, 'how far a frame alone stands from the film frame at the leaf').toBeGreaterThan(30);
    // The page at rest is cut at every step of its round once, as the film frame is: it stands within a quarter of that.
    expect(leaf.worst).toBeLessThan(leaf.lone / 4);
    // And it is the plain mean of the round kept whole: the same bytes at the leaf in every frame.
    expect(leaf.stirred, 'places of the leaf whose bytes change within a round of frames at rest').toBe(0);
  };

  test('a thing thinner than a pixel stands still in what a page gathers: where a frame drawn alone meets the strand of the tests\' scene, no frame of a round of the samples stands as far from the frame of the film tier as the frame drawn alone does', async () => {
    const { over, whole, places, height, lone, worst, stirred } = await strandAtRest({ width: 2 * SIZE.width, height: 2 * SIZE.height });
    // A picture of this size keeps one whole round of frames at rest beside what it gathers.
    expect(whole, 'frames at rest kept whole').toBe(over);
    // The strand crosses the picture from near its top to near its foot, and a frame alone meets it in a part of the rows.
    expect(places, 'places where a frame alone meets the strand').toBeGreaterThan(0);
    expect(places).toBeLessThan(height);
    console.log(`A thing thinner than a pixel: ${places} places; a frame alone stands ${(lone / places).toFixed(2)} from the film frame there, the picture at its worst frame of a round ${(worst / places).toFixed(2)} (sum of three colours, 0 to 765).`);
    expect(lone).toBeGreaterThan(0);
    expect(worst).toBeLessThan(lone);
    // The picture is the plain mean of the round kept whole: at the strand it has the same bytes in every frame.
    expect(stirred, 'places of the strand whose bytes change within a round of frames at rest').toBe(0);
  });

  test('in a window so large that a whole round of frames lies over the megabytes given, half a round is kept and the frame\'s place in the pixel goes round that half: the strand stands still there too', async () => {
    const over = CONFIG.tiers.film.samples;
    const most = CONFIG.engine.windowKeptFramesMostMb * 1024 * 1024;
    // The smallest tall window, as wide as three of the tests' own, whose whole round lies over the bound: four half floats a pixel.
    const width = 3 * SIZE.width;
    const height = Math.floor(most / (8 * over * width)) + 1;
    expect(width * height).toBeLessThanOrEqual(CONFIG.formats.window.maxPixels);
    expect(over % 2).toBe(0);
    expect(over / 2).toBeGreaterThanOrEqual(CONFIG.tiers.preview.samples);
    const found = await strandAtRest({ width, height });
    expect(found.whole, 'frames at rest kept whole').toBe(over / 2);
    expect(found.places, 'places where a frame alone meets the strand').toBeGreaterThan(0);
    expect(found.places).toBeLessThan(height);
    console.log(`Half a round kept (${width} x ${height}): ${found.places} places; a frame alone stands ${(found.lone / found.places).toFixed(2)} from the film frame there, the picture at its worst frame ${(found.worst / found.places).toFixed(2)}.`);
    expect(found.worst).toBeLessThan(found.lone);
    // Twice round the half: the same bytes at the strand in every frame.
    expect(found.stirred, 'places of the strand whose bytes change within a round of frames at rest').toBe(0);
    // Half a round is cut at every step of the half once: the leaf stands at its cover there too.
    leafAtItsCover({ width, height }, found.whole, found.leaf);
  });

  test('a card of less than a whole cover is shown at its cover by a page at rest: where a frame drawn alone draws the leaf of the tests\' scene whole, the page stands near the frame of the film tier, which draws it in a share of its samples, and stands still', async () => {
    const size = { width: 2 * SIZE.width, height: 2 * SIZE.height };
    const { over, whole, leaf } = await strandAtRest(size);
    expect(whole, 'frames at rest kept whole').toBe(over);
    leafAtItsCover(size, whole, leaf);
  });

  test('where the graphics side cannot hold the frames kept whole, the page at rest shows what it gathers, as it did before it kept any, and says so: the strand does not go dark', async () => {
    // As on a graphics side out of memory: a texture of layers (the kept frames are the page's only one in the
    // tests' scene) gets no storage, so nothing can be drawn into it and every read of it gives nothing.
    const noStorage = () => {
      const P = WebGL2RenderingContext.prototype;
      for (const name of ['texStorage3D', 'texImage3D']) {
        const real = P[name];
        P[name] = function (target, ...rest) {
          if (target === this.TEXTURE_2D_ARRAY) {
            window.__empty = (window.__empty ?? 0) + 1;
            return undefined;
          }
          return real.call(this, target, ...rest);
        };
      }
    };
    const size = { width: 2 * SIZE.width, height: 2 * SIZE.height };
    const found = await strandAtRest(size, noStorage);
    expect(found.empty, 'buffers of layers left without storage').toBeGreaterThan(0);
    // The page asked once for this size, was refused, and keeps none: through three rounds of frames at rest it
    // asked no second time (how many calls one buffer of layers takes is the drawing library's own; two here).
    expect(found.refused, 'times the graphics side refused the kept frames').toBe(1);
    expect(found.whole, 'frames at rest kept whole').toBe(0);
    expect(found.places, 'places where a frame alone meets the strand').toBeGreaterThan(0);
    console.log(`The kept frames refused: ${found.places} places; a frame alone stands ${(found.lone / found.places).toFixed(2)} from the film frame there, the picture at its worst frame of a round ${(found.worst / found.places).toFixed(2)}.`);
    // What it gathers stands nearer the film frame at the strand than a frame alone does: no place went dark.
    expect(found.worst).toBeLessThan(found.lone);
  });

  test('the light scene of these tests is in their own build only: the site as it ships does not hold it', () => {
    const holds = (dir) => readdirSync(join(dir, 'assets')).some((name) => readFileSync(join(dir, 'assets', name), 'utf8').includes('lightscene'));
    expect(holds(dirs.light)).toBe(true);
    expect(holds(dirs.shipped)).toBe(false);
  });
});

/** The numbers of the config these tests reckon with, read from the file. */
const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const HZ = CONFIG.clock.tickHz;

/** A page that draws the world in capture mode: the small world of the tests, in their own build. */
async function worldPage(query = {}, site = 'light') {
  const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', ...query }, undefined, SIZE, site);
  await page.evaluate(async (size) => {
    await window.showcase.ready;
    window.showcase.setFormat(size);
  }, SIZE);
  return { page, said };
}

/**
 * The most of a frame that the one line of the small world may change, sheet and letters. A constant of the tests.
 * MEASURED Dec 3, 2026 at 320 by 180: the page with the line and the page without it differ in 320 of 57,600 pixels,
 * a 180th of the frame; the bound is a fiftieth.
 */
const LETTERS_SHARE = 0.02;

/** The exposure of the small look's own grade in the test of the eyes of a session: a constant of the tests. */
const EYE_GRADE = '0.5';
/** How far the blue of the small look's sky stands over its red in a finished picture, of 255, at the least: no grey has it. */
const SKY_BLUE_OVER_RED = 40;

/** Walk in for two seconds, stop by the box, close the main hand, open it and turn, then lower the head. */
const WALK_TAKE = {
  preset: START_PRESET,
  frames: 2 * CONFIG.clock.captureFps * 2,
  inputs: [
    { tick: 0, move: { forward: 1 } },
    { tick: 2 * HZ, move: { forward: 0 } },
    { tick: 2 * HZ + 5, grip: { main: true } },
    { tick: 2 * HZ + 20, grip: { main: false }, turnDeg: 0.5 },
    { tick: 3 * HZ, head: { p: [0, 0.4, 0] } },
  ],
};

part('world.state', 'the world on the page', () => {
  test('state() after a refused drawing: from the tick at which the contract refuses a folder\'s list, state() gives the walk\'s state as at any other tick and beside it the fault (the refusal\'s words, its tick, the part\'s name); a still asked there is refused as before', async () => {
    const { FAULT_WORD, FAULT_PART } = await import('./small-world/small-world.ts');
    const FROM = 5;
    const view = Object.keys(CONFIG.views)[0];
    const faulty = await worldPage({ [FAULT_WORD]: FROM });
    const whole = await worldPage();
    const at = (page, ticks) => page.evaluate((t) => {
      window.showcase.step(t);
      return window.showcase.state();
    }, ticks);
    const stillOf = (page) => page.evaluate((v) => window.showcase.still(v).then((r) => ({ drawn: r.drawCalls > 0 }), (e) => ({ refused: e.message })), view);
    // Before the tick of the fault the two pages say the same, and neither names a fault.
    const before = [await at(faulty.page, FROM - 1), await at(whole.page, FROM - 1)];
    expect(before[0].tick).toBe(FROM - 1);
    expect('fault' in before[0]).toBe(false);
    expect(before[0]).toEqual(before[1]);
    expect(await stillOf(faulty.page)).toEqual({ drawn: true });
    // At the tick of the fault and after it: the walk's state, tick for tick that of the page whose list is whole.
    for (const ticks of [1, 3]) {
      const [got, want] = [await at(faulty.page, ticks), await at(whole.page, ticks)];
      const { fault, standIn, ...state } = got;
      const { standIn: wholeStandIn, ...wanted } = want;
      expect(got.tick).toBe(want.tick);
      expect(got.tick).toBeGreaterThanOrEqual(FROM);
      expect(state).toEqual(wanted);
      expect('fault' in want).toBe(false);
      expect(typeof wholeStandIn).toBe('boolean');
      // Whether a stand-in is drawn is not known where no list was taken.
      expect(standIn).toBeNull();
      // The fault beside it: the words of the refusal as the page always said them, its tick, the part's name.
      expect(fault.tick).toBe(got.tick);
      expect(fault.part).toBe(FAULT_PART);
      expect(fault.parts).toEqual([FAULT_PART]);
      expect(fault.slot).toBe('small');
      expect(fault.words).toMatch(new RegExp(`^The drawing of the slot "small" hands over a list the drawing contract finds fault in at tick ${got.tick}:`));
      expect(fault.words).toContain(`"${FAULT_PART}" stand twice in the list`);
      // A still asked at a tick with a fault is refused as before, by the same words: no picture of a frame the page did not draw whole.
      expect(await stillOf(faulty.page)).toEqual({ refused: fault.words });
      expect(await stillOf(whole.page)).toEqual({ drawn: true });
    }
    expect(faulty.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await done(faulty.page);
    await done(whole.page);
  });

  test('state(), step(ticks), inputs(list) and events() answer from the one state, made and stepped by src/walk/', async () => {
    const { page, said } = await worldPage();
    const got = await page.evaluate((hz) => {
      const s = window.showcase;
      const info = s.info();
      const start = s.state();
      s.step(hz);
      const stood = s.state();
      const ran = s.inputs([{ tick: hz, move: { forward: 1 } }, { tick: 3 * hz, move: { forward: 0 } }, { tick: 3 * hz + 5, grip: { main: true } }]);
      const stepped = s.step(hz);
      let past = null;
      try {
        s.inputs([{ tick: 3 }]);
      } catch (e) {
        past = e.message;
      }
      return { world: info.world, presets: info.presets, standIns: info.standIns, notBuilt: info.notBuilt, diagnostics: info.diagnostics, start, stood, ran, stepped, end: s.state(), events: s.events(), past };
    }, HZ);
    expect(got.world.drawn).toBe(true);
    expect(got.world.state).toBe(true);
    expect(got.world.drawings).toEqual(['small']);
    expect(got.world.byDefault).toEqual({ live: 'world', autopilot: 'world', capture: 'testscene', probe: 'testscene' });
    expect(got.presets.find((p) => p.name === START_PRESET).built).toBe(true);
    // Every stand-in of the list the picture is drawn from, by its flag.
    expect(got.standIns.map((s) => s.part)).toContain('small.floor');
    expect(got.standIns.find((s) => s.part === 'small.log').pieces).toBe(2);
    expect([...got.diagnostics.built].sort()).toEqual(['colliders', 'ids', 'messages', 'path', 'standins', 'water']);
    expect(got.notBuilt.performer).toMatch(/not built/);
    expect(got.start.tick).toBe(0);
    expect(got.start.scene).toBe('world');
    expect(got.start.standIn).toBe(true);
    expect(got.start.preset).toBe(START_PRESET);
    expect(got.start.walker.feet).toEqual([0, 0, 0]);
    expect(got.start.walker.head.p[1]).toBe(CONFIG.walk.eyeHeightM);
    expect(got.start.slots.small.taken).toBe(false);
    expect(got.stood.tick).toBe(HZ);
    expect(got.stood.walker.feet).toEqual([0, 0, 0]);
    expect(got.ran).toMatchObject({ ran: 3, handled: 3, unhandled: 0, tick: 3 * HZ + 5, placeholder: false });
    expect(got.stepped.tick).toBe(4 * HZ + 5);
    expect(got.end.tick).toBe(4 * HZ + 5);
    // Two seconds straight in at walk.walkSpeedMps, in whole ticks.
    expect(got.end.walker.feet[2]).toBeCloseTo(-2 * CONFIG.walk.walkSpeedMps, 9);
    expect(got.end.walker.grip.main).toBe(true);
    expect(got.end.slots.small.taken).toBe(true);
    expect(got.events.placeholder).toBe(false);
    // A cue is set off by the one who draws its source, at the source's place: here the small system, where its box
    // lies, in the tick the hand closed on it. The walk itself sets off none, at the first tick or at any other.
    expect(got.events.events.map((e) => [e.tick, e.event.kind, e.event.from, e.event.p])).toEqual([[3 * HZ + 6, 'cue', 'small', BOX]]);
    expect(got.past).toMatch(/cannot run in the past/);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('the set-back points are presets by the names the walk gives them: listed, taken from the address and named by a take, and not built where no floor lies', async () => {
    // The names, from the walk's own code and the repo's sources: none is written here. The walk's code is loaded
    // here and not at the head of the file, so that this file starts as light as it did.
    const { readWalkSources } = await import('../../src/walk/sources-node.ts');
    const { floorAt, makeWorld, setBackPresets } = await import('../../src/walk/state.ts');
    const { smallSources, smallSystem } = await import('./small-world/system.ts');
    const names = setBackPresets(makeWorld(readWalkSources(ROOT), [])).map((b) => b.name);
    expect(names.length).toBeGreaterThan(0);
    // Which set-back points the floors of the small world reach, asked of the walk's own code: both kinds are there.
    // The cue the small system would set off plays no part in where its floors lie.
    const small = makeWorld(smallSources(readWalkSources(ROOT)), [smallSystem('')]);
    const onFloor = new Set(setBackPresets(small).filter((b) => floorAt(small.ground, b.row.point[0], b.row.point[2]) !== null).map((b) => b.name));
    const first = names.find((n) => !onFloor.has(n));
    const last = names.findLast((n) => onFloor.has(n));
    expect(first).toBeDefined();
    expect(last).toBeDefined();
    const { page, said } = await worldPage({ preset: last });
    const got = await page.evaluate(async (name) => {
      const s = window.showcase;
      const presets = s.info().presets;
      const at = s.state();
      const loaded = await s.loadTake({ preset: name, inputs: [] });
      return { presets, at, loaded, then: s.state() };
    }, first);
    const listed = got.presets.filter((p) => names.includes(p.name));
    expect(listed.map((p) => p.name)).toEqual(names);
    // A set-back point is built only where a floor of the small world lies under it; one that is not says why.
    for (const p of listed) {
      expect(p.built).toBe(onFloor.has(p.name));
      if (p.built) expect(p.why).toBeUndefined();
      else expect(p.why).toMatch(/No folder hands in a floor/);
    }
    expect(got.presets.find((p) => p.name === START_PRESET)).toMatchObject({ built: true });
    expect(got.presets.find((p) => p.name === START_PRESET).why).toBeUndefined();
    expect(got.at.preset).toBe(last);
    expect(got.at.presetBuilt).toBe(true);
    expect(got.at.presetLacks).toBe(null);
    expect(got.loaded).toMatchObject({ preset: first, presetBuilt: false, scene: 'world' });
    expect(got.loaded.presetLacks).toMatch(/No folder hands in a floor/);
    expect(got.then.preset).toBe(first);
    expect(said.filter((line) => line.includes('is not a preset'))).toEqual([]);
  });

  test('the words of the list are drawn as letters in the world: turned to the walker, and gone when their line leaves the list', async () => {
    const { page, said } = await worldPage();
    const got = await page.evaluate(async (take) => {
      const s = window.showcase;
      await s.loadTake(take);
      await s.frame(0);
      const start = { state: s.state(), scene: s.info().scene };
      await s.frame(take.frames / 2 - 1);
      const walked = { state: s.state(), scene: s.info().scene };
      await s.frame(take.frames - 1);
      const end = { state: s.state(), scene: s.info().scene };
      s.setDiagnostic('messages');
      await s.frame(0);
      const marked = s.info().scene;
      s.setDiagnostic(null);
      return { start, walked, end, marked };
    }, WALK_TAKE);
    // At the start the one line of the small world is drawn where the list puts it, and it faces the walker's eyes.
    for (const at of [got.start, got.walked]) {
      expect(at.state.slots.small.taken).toBe(false);
      expect(at.scene.words).toBe(1);
      expect(at.scene.wordsDrawn.map((w) => [w.id, w.text])).toEqual([['small.take', 'Take the box.']]);
      const [w] = at.scene.wordsDrawn;
      const eyes = at.state.walker.head.p;
      const to = [0, 1, 2].map((i) => eyes[i] - w.at[i]);
      const far = Math.hypot(...to);
      for (const i of [0, 1, 2]) expect(w.faces[i]).toBeCloseTo(to[i] / far, 9);
      // The line is as long as its letters, and a capital is as high as the list says: nothing of it is sized by the screen.
      expect(w.lineM).toBeGreaterThan(4 * 0.06);
      expect(w.lineM).toBeLessThan(13 * 0.06);
      expect(w.sheetM[0]).toBeGreaterThan(w.lineM);
    }
    // The walker has moved, so the line has turned with him: it is turned about its own place, not carried by the view.
    expect(got.walked.state.walker.feet).not.toEqual(got.start.state.walker.feet);
    expect(got.walked.scene.wordsDrawn[0].faces).not.toEqual(got.start.scene.wordsDrawn[0].faces);
    expect(got.walked.scene.wordsDrawn[0].at).toEqual(got.start.scene.wordsDrawn[0].at);
    // The letters of a line are filled once, however often it is turned.
    expect(got.walked.scene.wordsFilled).toBe(1);
    // The box is taken: its line has left the list, and nothing of it is drawn.
    expect(got.end.state.slots.small.taken).toBe(true);
    expect(got.end.scene.words).toBe(0);
    expect(got.end.scene.wordsDrawn).toEqual([]);
    expect(got.marked.words).toBe(1);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('a capture asked for the picture without the floating words draws the same tick without them: the list still counts its line, nothing of it is drawn, and the two pictures differ by the letters alone', async () => {
    const draw = async (query) => {
      const { page, said } = await worldPage(query);
      const got = await page.evaluate(async (take) => {
        const s = window.showcase;
        await s.loadTake(take);
        await s.frame(0);
        const start = { state: s.state(), scene: s.info().scene, px: s.pixels() };
        await s.frame(take.frames - 1);
        return { start, end: { scene: s.info().scene, px: s.pixels() } };
      }, WALK_TAKE);
      return { got, said: said.filter((line) => !line.includes('silent-world')) };
    };
    const withWords = await draw({});
    const without = await draw({ [WORDS_WORD]: WORDS_OFF });
    expect(withWords.said).toEqual([]);
    expect(without.said).toEqual([]);
    // The same state on both pages: the word of the address changes the picture, never the world.
    expect(without.got.start.state).toEqual(withWords.got.start.state);
    expect(withWords.got.start.scene.wordsDrawn.map((w) => w.id)).toEqual(['small.take']);
    expect(without.got.start.scene.words).toBe(1);
    expect(without.got.start.scene.wordsDrawn).toEqual([]);
    const bytes = (px) => Buffer.from(px.base64, 'base64');
    // While the line is in the list the pictures differ, and only inside the sheet of the line.
    const [a, b] = [bytes(withWords.got.start.px), bytes(without.got.start.px)];
    expect(a.length).toBe(b.length);
    const { width, height } = withWords.got.start.px;
    const perPixel = a.length / (width * height);
    let differ = 0;
    for (let i = 0; i < width * height; i++) {
      for (let c = 0; c < perPixel; c++) if (a[i * perPixel + c] !== b[i * perPixel + c]) { differ++; break; }
    }
    expect(differ).toBeGreaterThan(0);
    expect(differ).toBeLessThan(width * height * LETTERS_SHARE);
    // Once the line has left the list the two pages draw the same bytes.
    expect(withWords.got.end.scene.words).toBe(0);
    expect(bytes(without.got.end.px).equals(bytes(withWords.got.end.px))).toBe(true);
    // Outside a capture the word does nothing but a note.
    const live = await openAt({ mode: 'live', tier: 'rough', [WORDS_WORD]: WORDS_OFF }, undefined, SIZE, 'light');
    expect(live.said.filter((line) => line.includes(WORDS_WORD)).length).toBe(1);
  });

  test('a capture turns the floating words off and on at a call: with the call off the picture is the bytes of the page opened without them, and on again the bytes of the page with them, on either page; the state is the same; outside a capture and on the test scene the call is refused', async () => {
    const bytes = (px) => Buffer.from(px.base64, 'base64');
    // One tick of the take while its line is in the list, drawn as the page stands, then with the call off, on, and off again.
    const draw = async (query) => {
      const { page, said } = await worldPage(query);
      const got = await page.evaluate(async (take) => {
        const s = window.showcase;
        await s.loadTake(take);
        const one = async () => {
          await s.frame(0);
          return { px: s.pixels(), scene: s.info().scene, drawn: s.info().words.drawn, state: s.state() };
        };
        const asOpened = await one();
        const saidOff = s.setWords(false);
        const off = await one();
        const saidOn = s.setWords(true);
        const on = await one();
        s.setWords(false);
        const offAgain = await one();
        let refused = null;
        try { s.setWords('off'); } catch (e) { refused = e.message; }
        return { asOpened, saidOff, off, saidOn, on, offAgain, refused };
      }, WALK_TAKE);
      return { got, said: said.filter((line) => !line.includes('silent-world')) };
    };
    const withWords = await draw({});
    const without = await draw({ [WORDS_WORD]: WORDS_OFF });
    expect(withWords.said).toEqual([]);
    expect(without.said).toEqual([]);
    const [shown, hidden] = [bytes(withWords.got.asOpened.px), bytes(without.got.asOpened.px)];
    // The two pages as opened differ: the line is in the list at this tick, or the test would tell nothing.
    expect(withWords.got.asOpened.scene.wordsDrawn.map((w) => w.id)).toEqual(['small.take']);
    expect(shown.equals(hidden)).toBe(false);
    expect([withWords.got.asOpened.drawn, without.got.asOpened.drawn]).toEqual([true, false]);
    for (const [name, { got }] of [['opened with the words', withWords], ['opened without them', without]]) {
      expect(got.saidOff, name).toEqual({ words: false });
      expect(got.saidOn, name).toEqual({ words: true });
      // Off: the bytes of the page opened with `words=off`; the line is counted and not drawn.
      expect(bytes(got.off.px).equals(hidden), `${name}: off`).toBe(true);
      expect(bytes(got.offAgain.px).equals(hidden), `${name}: off again`).toBe(true);
      expect([got.off.drawn, got.off.scene.words, got.off.scene.wordsDrawn], name).toEqual([false, 1, []]);
      // On: the bytes of the page opened with the words.
      expect(bytes(got.on.px).equals(shown), `${name}: on`).toBe(true);
      expect([got.on.drawn, got.on.scene.wordsDrawn.map((w) => w.id)], name).toEqual([true, ['small.take']]);
      // The call changes the picture, never the world.
      for (const at of [got.off, got.on, got.offAgain]) expect(at.state, name).toEqual(withWords.got.asOpened.state);
      expect(got.refused, name).toMatch(/setWords takes true/);
    }
    // Outside a capture, and on the test scene, the call is refused and says why.
    const live = await openAt({ mode: 'live', tier: 'rough', scene: 'world' }, undefined, SIZE, 'light');
    const inLive = await live.page.evaluate(() => { try { return window.showcase.setWords(false); } catch (e) { return e.message; } });
    expect(inLive).toMatch(/holds in capture mode only/);
    await done(live.page);
    const heavy = await openAt({ mode: 'capture', tier: 'rough', scene: 'testscene' }, undefined, SIZE, 'light');
    const onTestScene = await heavy.page.evaluate(() => { try { return window.showcase.setWords(false); } catch (e) { return e.message; } });
    expect(onTestScene).toMatch(/test scene, which has none/);
  });

  test('the reading test on the grey world: a line at messages.readDistanceM in the desktop view stands where the world puts it, warm white on its shadow, and turns out of the view with the world', async () => {
    const size = CONFIG.formats.preview;
    const E = CONFIG.engine;
    const { page, said } = await worldPage({ reading: 1 });
    const got = await page.evaluate(async ({ size, preset }) => {
      const s = window.showcase;
      s.setFormat({ width: size.width, height: size.height });
      await s.loadTake({ preset, frames: 8, inputs: [{ tick: 0, turnDeg: 1 }, { tick: 8, turnDeg: 0 }] });
      await s.frame(0);
      const still = { state: s.state(), info: s.info(), px: s.pixels() };
      await s.frame(4);
      const turned = { state: s.state(), px: s.pixels() };
      return { still, turned };
    }, { size, preset: START_PRESET });
    const [W, H] = [size.width, size.height];
    expect([got.still.px.width, got.still.px.height]).toEqual([W, H]);
    const rgbOf = (px) => Buffer.from(px.base64, 'base64');
    // Light as the screen shows it, from a byte of the picture; and the light of a pixel, the eye's weights on its three.
    const light = (byte) => (byte <= 10 ? byte / 3294.6 : ((byte / 255 + 0.055) / 1.055) ** 2.4);
    const lightAt = (rgb, x, y) => 0.2126 * light(rgb[3 * (y * W + x)]) + 0.7152 * light(rgb[3 * (y * W + x) + 1]) + 0.0722 * light(rgb[3 * (y * W + x) + 2]);
    // The grey world has no colour: a pixel that is warmer than grey is a letter's.
    const warm = (rgb, x, y) => rgb[3 * (y * W + x)] - rgb[3 * (y * W + x) + 2] > 12;
    const boxOfWarm = (rgb, y0, y1) => {
      const box = { x0: W, x1: -1, y0: H, y1: -1, count: 0 };
      for (let y = Math.max(0, y0); y < Math.min(H, y1); y += 1) {
        for (let x = 0; x < W; x += 1) {
          if (!warm(rgb, x, y)) continue;
          box.count += 1;
          if (x < box.x0) box.x0 = x;
          if (x > box.x1) box.x1 = x;
          if (y < box.y0) box.y0 = y;
          if (y > box.y1) box.y1 = y;
        }
      }
      return box;
    };
    // Where a point of the world falls in the picture, for eyes that look along -z: the view is formats.captureFovDegrees wide.
    const perM = W / 2 / Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360);
    const eyes = got.still.state.walker.head.p;
    const fall = (p) => [W / 2 + (perM * (p[0] - eyes[0])) / (eyes[2] - p[2]), H / 2 - (perM * (p[1] - eyes[1])) / (eyes[2] - p[2])];
    const lines = got.still.info.scene.wordsDrawn.filter((w) => w.id.startsWith('small.read.'));
    expect(lines.map((w) => w.id)).toEqual(['small.read.dark', 'small.read.bright']);
    const info = got.still.info.words;
    expect(info).toMatchObject({ letterHeightM: E.wordsLetterHeightM, readDistanceM: CONFIG.messages.readDistanceM, fixedToScreen: false });
    const rgb = rgbOf(got.still.px);
    const measured = {};
    for (const w of lines) {
      // The line is at the reading distance from the eyes, at the letter size of the config.
      expect(Math.hypot(...[0, 1, 2].map((i) => w.at[i] - eyes[i]))).toBeCloseTo(CONFIG.messages.readDistanceM, 9);
      const [cx, cy] = fall(w.at);
      const far = eyes[2] - w.at[2];
      const band = (perM * w.sheetM[1]) / far;
      const box = boxOfWarm(rgb, Math.floor(cy - band), Math.ceil(cy + band));
      expect(box.count).toBeGreaterThan(200);
      // The letters lie where the world puts the line: about its middle, as long as the line is at that distance.
      const long = (perM * w.lineM) / far;
      expect(Math.abs((box.x0 + box.x1 + 1) / 2 - cx)).toBeLessThan(4);
      expect(Math.abs(box.x1 + 1 - box.x0 - long)).toBeLessThan(0.04 * long);
      expect(box.x0).toBeGreaterThan(0);
      expect(box.x1).toBeLessThan(W - 1);
      // The light of the letters, of the shadow close round them and of what lies behind the line.
      const lights = [];
      for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) lights.push(lightAt(rgb, x, y));
      lights.sort((a, b) => a - b);
      const letter = lights[Math.floor(lights.length * 0.98)];
      const shadow = lights[Math.floor(lights.length * 0.02)];
      // What lies behind the line: the picture just past the line's sheet, on the side of the picture's middle.
      const behind = lightAt(rgb, Math.round(cx), Math.round(cy + (cy < H / 2 ? 1.2 : -1.2) * band));
      const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      measured[w.id] = { box, capitalPx: info.capitalPxAtReadDistance, linePx: long, letter, shadow, behind, letterToBehind: ratio(letter, behind), letterToShadow: ratio(letter, shadow) };
      // Warm white: the letter's own pixels are the brightest of the picture here, and brighter than what lies behind.
      expect(letter).toBeGreaterThan(behind);
      expect(letter).toBeGreaterThan(0.6);
      // The shadow is never lighter than what lies behind the line: it is a shadow, and nothing glows.
      expect(shadow).toBeLessThanOrEqual(behind + 1e-3);
    }
    // Against the dark the letters stand by themselves; against the bright floor it is the shadow that carries them.
    expect(measured['small.read.dark'].behind).toBeLessThan(0.01);
    expect(measured['small.read.bright'].behind).toBeGreaterThan(0.3);
    expect(measured['small.read.bright'].letterToShadow).toBeGreaterThan(measured['small.read.bright'].letterToBehind);
    // The floor of the reading: against the bright floor the letters stand three times as light as the shadow round them, and more.
    expect(measured['small.read.bright'].letterToShadow).toBeGreaterThan(3);
    // Never fixed to the screen: the walker turns, and the letters move across the picture as the world does.
    const yaw = (q) => (2 * Math.atan2(q[1], q[3]) * 180) / Math.PI;
    const turnedBy = yaw(got.turned.state.walker.head.q) - yaw(got.still.state.walker.head.q);
    expect(Math.abs(turnedBy)).toBeGreaterThan(2);
    expect(Math.abs(turnedBy)).toBeLessThan(15);
    const [, cy] = fall(lines[0].at);
    const band = (perM * lines[0].sheetM[1]) / (eyes[2] - lines[0].at[2]);
    const before = boxOfWarm(rgb, Math.floor(cy - band), Math.ceil(cy + band));
    const after = boxOfWarm(rgbOf(got.turned.px), Math.floor(cy - 3 * band), Math.ceil(cy + 3 * band));
    const moved = (after.x0 + after.x1) / 2 - (before.x0 + before.x1) / 2;
    if (process.env.WORDS_DUMP) {
      mkdirSync(process.env.WORDS_DUMP, { recursive: true });
      writeFileSync(join(process.env.WORDS_DUMP, 'reading-rough.rgb'), rgb);
      writeFileSync(join(process.env.WORDS_DUMP, 'reading-rough.json'), JSON.stringify({ width: W, height: H, turnedBy, moved, measured, head: got.still.state.walker.head, lines }, null, 1));
    }
    // A turn to the left (the head's turn about the upright grows) carries the world, and the letters with it, to the right.
    expect(Math.abs(moved)).toBeGreaterThan(0.8 * perM * Math.tan((Math.abs(turnedBy) * Math.PI) / 180));
    expect(Math.abs(moved)).toBeLessThan(1.3 * perM * Math.tan((Math.abs(turnedBy) * Math.PI) / 180));
    expect(Math.sign(moved)).toBe(Math.sign(turnedBy));
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('under a look whose last pass lays air by the depth it reads, a line of words takes the air of its own place: the same before nothing and before the floor, never the air of what lies behind it, and the look is handed no words', async () => {
    const { LOOK_WORD, LOOK_SEEN, AIR, AIR_SHARE } = await import('./small-world/small-look.ts');
    const size = CONFIG.formats.preview;
    const [W, H] = [size.width, size.height];
    const drawn = async (query) => {
      const { page, said } = await worldPage({ reading: 1, [LOOK_WORD.draws]: 1, ...query });
      const got = await page.evaluate(async ({ size, preset, seen }) => {
        const s = window.showcase;
        s.setFormat({ width: size.width, height: size.height });
        await s.loadTake({ preset, frames: 2, inputs: [] });
        await s.frame(0);
        return { state: s.state(), info: s.info(), px: s.pixels(), seen: window[seen] };
      }, { size, preset: START_PRESET, seen: LOOK_SEEN });
      return { ...got, rgb: Buffer.from(got.px.base64, 'base64'), said: said.filter((line) => !line.includes('silent-world')) };
    };
    const plain = await drawn({});
    const aired = await drawn({ [LOOK_WORD.air]: 1 });
    const bare = await drawn({ [LOOK_WORD.air]: 1, [WORDS_WORD]: WORDS_OFF });
    for (const one of [plain, aired, bare]) expect(one.said).toEqual([]);
    expect(aired.state).toEqual(plain.state);
    // The look is handed no words in a sample of the clean picture, with its air or without, and what it set on its last pass stands after.
    expect(plain.seen.samples).toBeGreaterThan(0);
    expect(plain.seen.wordsShown.every((shown) => shown === false)).toBe(true);
    expect(aired.seen.wordsShown.every((shown) => shown === false)).toBe(true);
    expect(aired.seen.airReads.length).toBe(aired.seen.samples);
    expect(aired.seen.airReads.every((stood) => stood === true)).toBe(true);
    const at = (rgb, x, y) => [rgb[3 * (y * W + x)], rgb[3 * (y * W + x) + 1], rgb[3 * (y * W + x) + 2]];
    const perM = W / 2 / Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360);
    const eyes = aired.state.walker.head.p;
    const fall = (p) => [W / 2 + (perM * (p[0] - eyes[0])) / (eyes[2] - p[2]), H / 2 - (perM * (p[1] - eyes[1])) / (eyes[2] - p[2])];
    const lines = aired.info.scene.wordsDrawn.filter((w) => w.id.startsWith('small.read.'));
    expect(lines.map((w) => w.id)).toEqual(['small.read.dark', 'small.read.bright']);
    // What a line changed: where the picture with the words is not the same picture without them. (The plain look has no such pair here: its whole band is read.)
    const faceOf = (one, w) => {
      const [cx, cy] = fall(w.at);
      const far = eyes[2] - w.at[2];
      const band = (perM * w.sheetM[1]) / far;
      const half = (perM * w.sheetM[0]) / far / 2;
      const found = [];
      for (let y = Math.max(0, Math.floor(cy - band)); y < Math.min(H, Math.ceil(cy + band)); y += 1) {
        for (let x = Math.max(0, Math.floor(cx - half)); x < Math.min(W, Math.ceil(cx + half)); x += 1) {
          const [r, g, b] = at(one.rgb, x, y);
          const [r0, , b0] = at(bare.rgb, x, y);
          if (one !== plain && r - r0 < 12 && Math.abs(b - b0) < 12) continue;
          found.push({ red: r, rgb: [r, g, b] });
        }
      }
      // The face of a letter is the reddest hundredth of that: the shadow, the air and the floor all have less red than a letter. Its middle one stands for it.
      found.sort((p, q) => q.red - p.red);
      const faces = found.slice(0, Math.max(1, Math.floor(found.length / 100)));
      const middle = (i) => faces.map((f) => f.rgb[i]).sort((p, q) => p - q)[Math.floor(faces.length / 2)];
      // What lies behind the line, on the page without the words: just past the sheet, on the side away from the picture's middle;
      // where the sheet's edge lies past the picture's (a sheet is as high as the wide part of the stronger shadow needs), the picture's last row.
      const behind = at(bare.rgb, Math.round(cx), Math.min(H - 1, Math.max(0, Math.round(cy + (cy < H / 2 ? -1.2 : 1.2) * band))));
      return { changed: found.length, face: [middle(0), middle(1), middle(2)], behind };
    };
    const byte = (linear) => Math.round(255 * (linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055));
    const [dark, bright] = lines.map((w) => faceOf(aired, w));
    const [darkPlain, brightPlain] = lines.map((w) => faceOf(plain, w));
    if (process.env.WORDS_DUMP) {
      mkdirSync(process.env.WORDS_DUMP, { recursive: true });
      writeFileSync(join(process.env.WORDS_DUMP, 'words-air.json'), JSON.stringify({ dark, bright, darkPlain, brightPlain, air: AIR.map(byte) }, null, 1));
    }
    expect(dark.changed).toBeGreaterThan(200);
    expect(bright.changed).toBeGreaterThan(200);
    // Behind the upper line nothing was drawn, and there the air is all there is; behind the lower one lies the floor, in a share of it.
    const greenOver = (rgb) => rgb[1] - Math.max(rgb[0], rgb[2]);
    expect(greenOver(dark.behind)).toBeGreaterThan(100);
    expect(greenOver(bright.behind)).toBeLessThan(greenOver(dark.behind) - 40);
    // The ruling: both lines stand at the same distance, and their letters are of one colour whatever lies behind.
    for (const i of [0, 1, 2]) expect(Math.abs(dark.face[i] - bright.face[i]), `the face of the two lines, colour ${i}: ${dark.face} and ${bright.face}`).toBeLessThanOrEqual(2);
    // It is the air of the line's own place, and not no air: the letter gives up a share of its red and its blue to the air's green, as the look's last pass has it for anything nearer than nothing.
    // MEASURED Dec 3, 2026 on the built page: the face reads 232, 227, 210 under the plain look and 223, 223, 196 in this air, on both lines.
    for (const [face, plainFace] of [[dark.face, darkPlain.face], [bright.face, brightPlain.face]]) {
      expect(plainFace[0] - face[0], `red: ${plainFace} without the air, ${face} in it`).toBeGreaterThanOrEqual(5);
      expect(plainFace[2] - face[2], `blue: ${plainFace} without the air, ${face} in it`).toBeGreaterThanOrEqual(8);
      expect(plainFace[1] - face[1], `green: ${plainFace} without the air, ${face} in it`).toBeLessThan(plainFace[2] - face[2]);
    }
    expect(AIR_SHARE).toBeGreaterThan(0);
    expect(AIR_SHARE).toBeLessThan(0.5);
    // A letter is still a letter: warmer than the air it stands in.
    expect(dark.face[0] - dark.face[2]).toBeGreaterThan(12);
    // Outside the lines' sheets the picture with the words is the picture without them, byte for byte: the words change no pixel they do not cover.
    const outside = (withWords, without) => {
      // Every line the page draws, the small world's own with the two of the reading.
      const sheets = aired.info.scene.wordsDrawn.map((w) => {
        const [cx, cy] = fall(w.at);
        const far = eyes[2] - w.at[2];
        // Three pixels more than the sheet as it falls from its middle: a sheet off the picture's middle stands a little turned, and a sample's own shift moves its edge by up to a pixel.
        // MEASURED Dec 4, 2026: with the stronger shadow one pixel a row below the box's line (962, 546, by one step of 255) lay outside a margin of two.
        const [halfW, halfH] = [(perM * w.sheetM[0]) / far / 2 + 3, (perM * w.sheetM[1]) / far / 2 + 3];
        return [cx - halfW, cy - halfH, cx + halfW, cy + halfH];
      });
      let [differing, inside] = [0, 0];
      for (let y = 0; y < H; y += 1) {
        for (let x = 0; x < W; x += 1) {
          const same = [0, 1, 2].every((i) => withWords.rgb[3 * (y * W + x) + i] === without.rgb[3 * (y * W + x) + i]);
          if (sheets.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)) inside += same ? 0 : 1;
          else differing += same ? 0 : 1;
        }
      }
      return { differing, inside };
    };
    expect(outside(aired, bare)).toMatchObject({ differing: 0 });
    expect(outside(aired, bare).inside).toBeGreaterThan(200);
    // And so where a frame is the sum of many samples, each a share of it.
    const many = await drawn({ [LOOK_WORD.air]: 1, tier: 'preview' });
    const manyBare = await drawn({ [LOOK_WORD.air]: 1, tier: 'preview', [WORDS_WORD]: WORDS_OFF });
    expect(many.said).toEqual([]);
    expect(many.seen.samples).toBeGreaterThan(aired.seen.samples);
    expect(outside(many, manyBare)).toMatchObject({ differing: 0 });
    expect(outside(many, manyBare).inside).toBeGreaterThan(200);
  });

  // The three tests of the words in the world (the lead's note n2540, Dec 4, 2026), each on the small world's two
  // lines at messages.readDistanceM, under the small look, where a line is laid over the look's picture.
  const wordsUnderLook = async (query, ticks) => {
    const { LOOK_WORD } = await import('./small-world/small-look.ts');
    const size = CONFIG.formats.preview;
    const { page, said } = await worldPage({ [LOOK_WORD.draws]: 1, ...query });
    const frames = await page.evaluate(async ({ size, preset, ticks, perFrame }) => {
      const s = window.showcase;
      s.setFormat({ width: size.width, height: size.height });
      await s.loadTake({ preset, frames: Math.max(...ticks) / perFrame + 2, inputs: [] });
      const out = [];
      for (const tick of ticks) {
        await s.frame(tick / perFrame);
        out.push({ tick: s.state().tick, state: s.state(), words: s.info().scene.wordsDrawn, px: s.pixels() });
      }
      return out;
    }, { size, preset: START_PRESET, ticks, perFrame: HZ / CONFIG.clock.captureFps });
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    expect(frames.map((f) => f.tick)).toEqual(ticks);
    await done(page);
    return frames.map((f) => ({ ...f, rgb: Buffer.from(f.px.base64, 'base64') }));
  };
  /** The readers of a preview picture of those lines: the light of a pixel as the screen shows it, where a point of the world falls, and the band of a line. */
  const readerOf = (state) => {
    const [W, H] = [CONFIG.formats.preview.width, CONFIG.formats.preview.height];
    const light = (byte) => (byte <= 10 ? byte / 3294.6 : ((byte / 255 + 0.055) / 1.055) ** 2.4);
    const lightAt = (rgb, x, y) => 0.2126 * light(rgb[3 * (y * W + x)]) + 0.7152 * light(rgb[3 * (y * W + x) + 1]) + 0.0722 * light(rgb[3 * (y * W + x) + 2]);
    const perM = W / 2 / Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360);
    const eyes = state.walker.head.p;
    const fall = (p) => [W / 2 + (perM * (p[0] - eyes[0])) / (eyes[2] - p[2]), H / 2 - (perM * (p[1] - eyes[1])) / (eyes[2] - p[2])];
    // The pixels of the rectangle that lies `wideM` by `highM` about a point of the world, at that point's distance.
    const boxAbout = (p, wideM, highM) => {
      const [cx, cy] = fall(p);
      const far = eyes[2] - p[2];
      return { x0: Math.max(0, Math.floor(cx - (perM * wideM) / far / 2)), x1: Math.min(W, Math.ceil(cx + (perM * wideM) / far / 2)), y0: Math.max(0, Math.floor(cy - (perM * highM) / far / 2)), y1: Math.min(H, Math.ceil(cy + (perM * highM) / far / 2)) };
    };
    // How many pixels of a box differ between two pictures by more than a rounding, and by how much in all.
    const differ = (a, b, box) => {
      let count = 0;
      let sum = 0;
      for (let y = box.y0; y < box.y1; y += 1) {
        for (let x = box.x0; x < box.x1; x += 1) {
          const by = Math.abs(a[3 * (y * W + x)] - b[3 * (y * W + x)]) + Math.abs(a[3 * (y * W + x) + 1] - b[3 * (y * W + x) + 1]) + Math.abs(a[3 * (y * W + x) + 2] - b[3 * (y * W + x) + 2]);
          if (by > 6) count += 1;
          sum += by;
        }
      }
      return { count, sum };
    };
    return { W, H, lightAt, fall, boxAbout, differ };
  };
  /** The least a line's letters stand against what is round them, as (letters + 0.05) / (ground + 0.05): the lead's note n2540 of Dec 4, 2026. A constant of the tests. */
  const WORDS_LEAST = 4.5;
  const dumpWords = (name, frame, json) => {
    if (!process.env.WORDS_DUMP) return;
    mkdirSync(process.env.WORDS_DUMP, { recursive: true });
    writeFileSync(join(process.env.WORDS_DUMP, `${name}.rgb`), frame.rgb);
    writeFileSync(join(process.env.WORDS_DUMP, `${name}.json`), JSON.stringify(json, null, 1));
  };

  test('before a bright ground a line of words gets the stronger shadow, by the light that lies behind it: its letters stand at 4.5 to 1 or more against what is round them, and before the dark the shadow is the look\'s own', async () => {
    const { LOOK_WORD } = await import('./small-world/small-look.ts');
    const E = CONFIG.engine;
    // The upper line stands before the small look's sky: once as bright as a white wall in the sun, once black.
    const [bright] = await wordsUnderLook({ reading: 1, [LOOK_WORD.sky]: '1,1,1' }, [0]);
    const [dark] = await wordsUnderLook({ reading: 1, [LOOK_WORD.sky]: '0,0,0' }, [0]);
    const [bare] = await wordsUnderLook({ reading: 1, [LOOK_WORD.sky]: '1,1,1', [WORDS_WORD]: WORDS_OFF }, [0]);
    const { W, lightAt, boxAbout } = readerOf(bright.state);
    const upper = bright.words.find((w) => w.id === 'small.read.dark');
    const band = boxAbout(upper.at, upper.lineM, upper.sheetM[1]);
    // The letters are the brightest of the band where the ground is dark; on both pages they stand at the same pixels.
    const measure = (frame, ground) => {
      const face = [];
      for (let y = band.y0; y < band.y1; y += 1) for (let x = band.x0; x < band.x1; x += 1) if (lightAt(dark.rgb, x, y) > 0.35) face.push([x, y]);
      const isFace = new Set(face.map(([x, y]) => y * W + x));
      // Round them: every pixel that is no letter's and no neighbour of one, and has a letter two pixels from it.
      const near = (x, y, by) => { for (let dy = -by; dy <= by; dy += 1) for (let dx = -by; dx <= by; dx += 1) if (isFace.has((y + dy) * W + x + dx)) return true; return false; };
      const round = [];
      for (let y = band.y0; y < band.y1; y += 1) for (let x = band.x0; x < band.x1; x += 1) if (!near(x, y, 1) && near(x, y, 2)) round.push(lightAt(frame.rgb, x, y));
      const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
      const letters = middle(face.map(([x, y]) => lightAt(frame.rgb, x, y)));
      const shadow = middle(round);
      return { faces: face.length, round: round.length, letters, shadow, ground, ratio: (letters + 0.05) / (shadow + 0.05), toGround: (letters + 0.05) / (ground + 0.05) };
    };
    // The ground behind the line, read on the page without the words, in the middle of the band.
    const groundOf = (frame) => lightAt(frame.rgb, Math.round((band.x0 + band.x1) / 2), Math.round((band.y0 + band.y1) / 2));
    const onBright = measure(bright, groundOf(bare));
    const onDark = measure(dark, 0);
    dumpWords('stronger-bright', bright, { onBright, onDark, band });
    dumpWords('stronger-dark', dark, { onBright, onDark, band });
    expect(onBright.faces).toBeGreaterThan(400);
    expect(onBright.round).toBeGreaterThan(400);
    // The ground is brighter than the letters: without a shadow the line could not be read at all.
    expect(onBright.ground).toBeGreaterThan(onBright.letters);
    expect(onBright.ratio, `letters ${onBright.letters} against ${onBright.shadow} round them before a ground of ${onBright.ground}`).toBeGreaterThanOrEqual(WORDS_LEAST);
    // The shadow of the look alone leaves that much light of a ground: the stronger one leaves less than half of it.
    expect(onBright.shadow).toBeLessThan(0.5 * (1 - E.wordsShadowStrength01) * onBright.ground);
    // Before the dark the letters are as bright as before the bright ground: the shadow takes nothing from them.
    expect(Math.abs(onDark.letters - onBright.letters)).toBeLessThan(0.05);
    expect(onDark.ratio).toBeGreaterThanOrEqual(WORDS_LEAST);
    // A shadow that lies under the letters, and no line drawn round them (the lead's note n2590 of Dec 4, 2026): outward
    // from a stroke the light before the bright ground comes back little by little. The middle light of the pixels that
    // lie 2, 3, 4 ... pixels from the nearest letter, out to half a capital's height: it never falls, from one pixel
    // to the next it rises by less than a third of the ground, and a third of a capital's height out the ground is
    // not yet whole.
    const capitalPx = (band.y1 - band.y0) * (upper.pixelsPerLetterHeight / upper.picturePx[1]);
    const far = Math.round(capitalPx / 2);
    const third = Math.round(capitalPx / 3);
    const isFace = new Set();
    for (let y = band.y0; y < band.y1; y += 1) for (let x = band.x0; x < band.x1; x += 1) if (lightAt(dark.rgb, x, y) > 0.35) isFace.add(y * W + x);
    const rings = [[...isFace]];
    const seen = new Set(isFace);
    for (let r = 1; r <= far; r += 1) {
      const next = [];
      for (const at of rings[r - 1]) {
        for (const dy of [-W, 0, W]) for (const dx of [-1, 0, 1]) if (!seen.has(at + dy + dx)) { seen.add(at + dy + dx); next.push(at + dy + dx); }
      }
      rings.push(next);
    }
    const lights = rings.map((ring) => [...ring.map((at) => lightAt(bright.rgb, at % W, Math.floor(at / W)))].sort((a, b) => a - b)[Math.floor(ring.length / 2)]);
    dumpWords('stronger-rings', bright, { capitalPx, far, third, lights, sizes: rings.map((ring) => ring.length) });
    expect(third).toBeGreaterThanOrEqual(5);
    for (let r = 3; r <= far; r += 1) {
      expect(lights[r], `the light ${r} pixels from a stroke against ${r - 1} pixels: ${lights.map((l) => l.toFixed(3)).join(', ')}`).toBeGreaterThanOrEqual(lights[r - 1] - 0.01);
      expect(lights[r] - lights[r - 1], `the step from ${r - 1} to ${r} pixels from a stroke: ${lights.map((l) => l.toFixed(3)).join(', ')}`).toBeLessThan(onBright.ground / 3);
    }
    expect(lights[third], `the light ${third} pixels from a stroke before a ground of ${onBright.ground}: ${lights.map((l) => l.toFixed(3)).join(', ')}`).toBeLessThan(0.85 * onBright.ground);
  });

  test('a line of words comes and goes softly: it shows by how long it has stood and by how soon it is gone, over engine.wordsFadeInSeconds and engine.wordsFadeOutSeconds, and whole it is the same picture as a line that says neither', async () => {
    const { READING_ASK, READING_GONE_AT } = await import('./small-world/small-world.ts');
    const E = CONFIG.engine;
    const [inTicks, outTicks] = [E.wordsFadeInSeconds * HZ, E.wordsFadeOutSeconds * HZ];
    const whole = Math.ceil(inTicks / 2) * 2;
    expect(whole).toBeLessThanOrEqual(READING_GONE_AT - outTicks);
    // The upper line comes at tick 0; the lower one is gone at READING_GONE_AT.
    const halfIn = Math.round(inTicks / 4) * 2;
    const halfOut = READING_GONE_AT - Math.round(outTicks / 4) * 2;
    const ticks = [0, halfIn, whole, halfOut, READING_GONE_AT];
    const fading = await wordsUnderLook({ reading: READING_ASK.fade }, ticks);
    const plain = await wordsUnderLook({ reading: 1 }, [whole]);
    const bare = await wordsUnderLook({ reading: 1, [WORDS_WORD]: WORDS_OFF }, [whole]);
    const { boxAbout, differ } = readerOf(fading[0].state);
    const [upper, lower] = ['small.read.dark', 'small.read.bright'].map((id) => fading[0].words.find((w) => w.id === id));
    const [upBox, lowBox] = [upper, lower].map((w) => boxAbout(w.at, w.sheetM[0], w.sheetM[1]));
    // How much of a line is in a picture: by how much its box differs from the page without the words (the small world stands still there).
    const shown = fading.map((f) => ({ tick: f.tick, upper: differ(f.rgb, bare[0].rgb, upBox).sum, lower: differ(f.rgb, bare[0].rgb, lowBox).sum, says: Object.fromEntries(f.words.filter((w) => w.id.startsWith('small.read.')).map((w) => [w.id, w.shows01])) }));
    const wholeOf = { upper: differ(plain[0].rgb, bare[0].rgb, upBox).sum, lower: differ(plain[0].rgb, bare[0].rgb, lowBox).sum };
    dumpWords('fade-coming', fading[1], { shown, wholeOf, ticks });
    dumpWords('fade-whole', fading[2], { shown, wholeOf, ticks });
    expect(wholeOf.upper).toBeGreaterThan(10000);
    expect(wholeOf.lower).toBeGreaterThan(10000);
    // Coming: nothing, a part, whole; and it stays whole while the other goes.
    expect(shown[0].upper).toBe(0);
    expect(shown[0].says['small.read.dark']).toBe(0);
    expect(shown[1].upper).toBeGreaterThan(0.15 * wholeOf.upper);
    expect(shown[1].upper).toBeLessThan(0.85 * wholeOf.upper);
    expect(shown[1].says['small.read.dark']).toBeGreaterThan(0);
    expect(shown[1].says['small.read.dark']).toBeLessThan(1);
    for (const i of [2, 3, 4]) expect(shown[i].upper).toBe(wholeOf.upper);
    // Going: whole, a part, nothing.
    for (const i of [0, 1, 2]) expect(shown[i].lower).toBe(wholeOf.lower);
    expect(shown[3].lower).toBeGreaterThan(0.15 * wholeOf.lower);
    expect(shown[3].lower).toBeLessThan(0.85 * wholeOf.lower);
    expect(shown[4].lower).toBe(0);
    expect(shown[4].says['small.read.bright']).toBe(0);
    // Whole, the two lines are the picture of two lines that say nothing of a fade, byte for byte.
    expect(fading[2].rgb.equals(plain[0].rgb)).toBe(true);
  });

  test('a line of words is not cut by a thing beside it: it is drawn over what stands within engine.desktopHandFarM before it, and a wall further off before it still hides it', async () => {
    const { READING_ASK, READING_BESIDE, READING_OFF_M, READING_POST_BEFORE_M, READING_WALL_BEFORE_M } = await import('./small-world/small-world.ts');
    expect(READING_POST_BEFORE_M).toBeLessThan(CONFIG.engine.desktopHandFarM);
    expect(READING_WALL_BEFORE_M).toBeGreaterThan(CONFIG.engine.desktopHandFarM);
    // The drawer measures the arm along the view, and the wall stands on a line that slants from the eyes down to the
    // lower line of words and to its side: so the wall is held further than an arm along the view too.
    const readM = CONFIG.messages.readDistanceM;
    const alongView = Math.sqrt(readM * readM - READING_OFF_M * READING_OFF_M) / Math.hypot(READING_BESIDE.wallX, readM);
    expect(READING_WALL_BEFORE_M * alongView).toBeGreaterThan(CONFIG.engine.desktopHandFarM + 0.1);
    const [beside] = await wordsUnderLook({ reading: READING_ASK.beside }, [0]);
    const [bare] = await wordsUnderLook({ reading: READING_ASK.beside, [WORDS_WORD]: WORDS_OFF }, [0]);
    const [free] = await wordsUnderLook({ reading: 1 }, [0]);
    const [freeBare] = await wordsUnderLook({ reading: 1, [WORDS_WORD]: WORDS_OFF }, [0]);
    const { boxAbout, differ } = readerOf(beside.state);
    const lower = beside.words.find((w) => w.id === 'small.read.bright');
    // The inner part of where each thing covers the line: the letters behind it, and not its edge.
    const inner = 0.7;
    const at = (x) => boxAbout([lower.at[0] + x, lower.at[1], lower.at[2]], inner * READING_BESIDE.wideM, Math.min(lower.sheetM[1], inner * READING_BESIDE.highM));
    const [postBox, wallBox] = [at(READING_BESIDE.postX), at(READING_BESIDE.wallX)];
    // The thing stands there: the page without the words differs there from the page that has neither words nor things.
    const stands = { post: differ(bare.rgb, freeBare.rgb, postBox).count, wall: differ(bare.rgb, freeBare.rgb, wallBox).count };
    const size = (box) => (box.x1 - box.x0) * (box.y1 - box.y0);
    expect(stands.post).toBe(size(postBox));
    expect(stands.wall).toBe(size(wallBox));
    // The letters a free line has at each place, and the letters this line has there.
    const letters = { freePost: differ(free.rgb, freeBare.rgb, postBox).count, freeWall: differ(free.rgb, freeBare.rgb, wallBox).count, post: differ(beside.rgb, bare.rgb, postBox).count, wall: differ(beside.rgb, bare.rgb, wallBox).count };
    dumpWords('beside', beside, { stands, letters, postBox, wallBox });
    expect(letters.freePost).toBeGreaterThan(100);
    expect(letters.freeWall).toBeGreaterThan(100);
    // Over the post, an arm or less before it, the line is whole; behind the wall there is nothing of it.
    expect(letters.post).toBeGreaterThan(0.9 * letters.freePost);
    expect(letters.wall).toBe(0);
  });


  test('a frame of a run of a list of inputs is drawn from the state at its tick: in any order, and frame B after frame A equals B on a fresh load', async () => {
    const [A, B] = [20, 100];
    const first = await worldPage();
    const loaded = await first.page.evaluate((t) => window.showcase.loadTake(t), WALK_TAKE);
    expect(loaded).toMatchObject({ preset: START_PRESET, presetBuilt: true, presetLacks: null, inputs: 5, inputsHandled: 5, standIn: true, scene: 'world' });
    const a = await frameHash(first.page, A);
    const bAfterA = await frameHash(first.page, B);
    const atB = await first.page.evaluate(() => window.showcase.state());
    expect(atB.tick).toBe((B * HZ) / CONFIG.clock.captureFps);
    expect(atB.slots.small.taken).toBe(true);
    expect(atB.walker.head.p[1]).toBeCloseTo(0.4, 12);
    expect(await frameHash(first.page, A)).toBe(a);
    expect(a).not.toBe(bAfterA);
    // The picture is no flat field: the grey of a face goes by the way it looks.
    const shades = await first.page.evaluate(() => new Set(atob(window.showcase.pixels().base64)).size);
    expect(shades).toBeGreaterThan(8);
    // What happened in the take, through its last frame, wherever the run stands.
    const events = await first.page.evaluate(() => window.showcase.events());
    // The one cue of the take is the small system's, at its box: none comes from the walk at the first tick.
    expect(events.events.map((e) => [e.tick, e.event.kind, e.event.from, e.event.p])).toEqual([[2 * HZ + 6, 'cue', 'small', BOX]]);
    expect(events.through).toBe(((WALK_TAKE.frames - 1) * HZ) / CONFIG.clock.captureFps);

    const second = await worldPage();
    const again = await second.page.evaluate((t) => window.showcase.loadTake(t), WALK_TAKE);
    expect(again.id).toBe(loaded.id);
    expect(await frameHash(second.page, B)).toBe(bAfterA);
    expect(first.said.concat(second.said).filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('the views of the blockout are drawn from the same data, each its own picture, and a view of a surface says it is not built', async () => {
    const { page } = await worldPage();
    await page.evaluate((t) => window.showcase.loadTake(t), WALK_TAKE);
    const plain = await frameHash(page, 20);
    const seen = new Set([plain]);
    for (const view of ['standins', 'ids', 'colliders', 'water', 'path', 'messages']) {
      const said = await page.evaluate((name) => window.showcase.setDiagnostic(name), view);
      expect(said).toEqual({ diagnostic: view, standIn: true });
      seen.add(await frameHash(page, 20));
    }
    expect(seen.size).toBe(7);
    await expect(page.evaluate(() => window.showcase.setDiagnostic('albedo'))).rejects.toThrow(/not built yet[\s\S]*grey world/);
    await page.evaluate(() => window.showcase.setDiagnostic(null));
    expect(await frameHash(page, 20)).toBe(plain);
  });

  test('a rig that moves by itself reads against floor and wall from the walker\'s eyes at 2.5 m, by the pixels; drawn as a thing like any other, its top is the floor\'s grey', async () => {
    const size = CONFIG.formats.preview;
    const [W, H] = [size.width, size.height];
    const drawn = async (word) => {
      const { page } = await worldPage({ [RIG_WORD.key]: word });
      const got = await page.evaluate(async ({ size, preset }) => {
        const s = window.showcase;
        s.setFormat({ width: size.width, height: size.height });
        await s.loadTake({ preset, frames: 2, inputs: [] });
        await s.frame(0);
        return { state: s.state(), scene: s.info().scene, px: s.pixels() };
      }, { size, preset: START_PRESET });
      expect([got.px.width, got.px.height]).toEqual([W, H]);
      return { ...got, rgb: Buffer.from(got.px.base64, 'base64') };
    };
    const told = await drawn(RIG_WORD.told);
    const untold = await drawn(RIG_WORD.untold);
    expect(told.scene.rigParts).toEqual([SMALL_RIG.part]);
    expect(untold.scene.rigParts).toEqual([]);
    // Where a point of the world falls in the picture, for eyes that look along -z: the view is formats.captureFovDegrees wide.
    const eyes = told.state.walker.head.p;
    expect(untold.state.walker.head.p).toEqual(eyes);
    const perM = W / 2 / Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360);
    const fall = (p) => [Math.round(W / 2 + (perM * (p[0] - eyes[0])) / (eyes[2] - p[2])), Math.round(H / 2 - (perM * (p[1] - eyes[1])) / (eyes[2] - p[2]))];
    // The grey world has no colour: a pixel's three bytes are one grey.
    const greyAt = (rgb, p) => {
      const [x, y] = fall(p);
      expect(x >= 0 && x < W && y >= 0 && y < H, `the point ${p} falls in the picture`).toBe(true);
      const at = 3 * (y * W + x);
      expect([rgb[at + 1], rgb[at + 2]]).toEqual([rgb[at], rgb[at]]);
      return rgb[at];
    };
    // The rig's box stands with its near face 2.5 m ahead of the eyes. Its top and its near face, just under the top edge;
    // the floor behind it; the far wall and the left wall, at the height of the eyes.
    const [at, box] = [SMALL_RIG.at, SMALL_RIG.size];
    const nearFace = at[2] + box[2] / 2;
    expect(eyes[2] - nearFace).toBeCloseTo(2.5, 6);
    const points = {
      top: [at[0], at[1] + box[1] / 2, at[2]],
      near: [at[0], at[1] + box[1] / 2 - 0.1, nearFace],
      floor: [0.2, 0, -5.5],
      farWall: [0, eyes[1], -9.5],
      leftWall: [-3.7, eyes[1], -6],
    };
    const grey = (side) => Object.fromEntries(Object.entries(points).map(([name, p]) => [name, greyAt(side.rgb, p)]));
    const [is, was] = [grey(told), grey(untold)];
    // The room is the same room in both pictures.
    expect([is.floor, is.farWall, is.leftWall]).toEqual([was.floor, was.farWall, was.leftWall]);
    // Drawn as a thing like any other, the rig's top is the floor's grey (the finding of creatures_builder, MEASURED by it at 209 to 210 of 255).
    expect(Math.abs(was.top - was.floor)).toBeLessThanOrEqual(1);
    // In its own greys each face of the rig that the eyes see stands apart from the floor and from both walls by a
    // tenth of the way from black to white, and more (the test's own bar, in words), and it is no black shape.
    const tenth = 255 / 10;
    for (const face of ['top', 'near']) {
      for (const room of ['floor', 'farWall', 'leftWall']) expect(Math.abs(is[face] - is[room]), `${face} ${is[face]} against ${room} ${is[room]}`).toBeGreaterThanOrEqual(tenth);
      expect(is[face], face).toBeGreaterThan(tenth);
    }
    // And its faces differ among themselves, by the way each looks: its shape still reads.
    expect(is.top).not.toBe(is.near);
    if (process.env.RIG_DUMP) {
      mkdirSync(process.env.RIG_DUMP, { recursive: true });
      writeFileSync(join(process.env.RIG_DUMP, 'rig-told.rgb'), told.rgb);
      writeFileSync(join(process.env.RIG_DUMP, 'rig-untold.rgb'), untold.rgb);
      writeFileSync(join(process.env.RIG_DUMP, 'rig.json'), JSON.stringify({ width: W, height: H, is, was, share: CONFIG.engine.standInRigGreyShare01, points: Object.fromEntries(Object.entries(points).map(([n, p]) => [n, fall(p)])) }));
    }
  });

  test('live draws the world when a folder hands over a thing to draw, steps it in real time, and autopilot says the performer is not built', async () => {
    const live = await openAt({ tier: 'rough' }, undefined, { width: 480, height: 320 }, 'light');
    const first = await canvasInWindow(live.page);
    expect(first.mode).toBe('live');
    expect(first.scene).toBe('world');
    expect(first.box).toEqual([0, 0, 480, 320]);
    await waitOnPage(live.page, () => window.showcase.state().tick > 0);
    const state = await live.page.evaluate(() => window.showcase.state());
    expect(state.followsRealTime).toBe(true);
    expect(state.walker.feet).toEqual([0, 0, 0]);
    expect(live.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await live.page.context().close();

    const auto = await openAt({ mode: 'autopilot', tier: 'rough' }, undefined, { width: 480, height: 320 }, 'light');
    expect((await canvasInWindow(auto.page)).scene).toBe('world');
    expect(auto.said.filter((line) => line.includes('performer') && line.includes('not built')).length).toBe(1);
    await auto.page.context().close();
  });

  test('the site as it ships makes the one state from its own cut of the config and the world files, and names what its folders hand in to draw', async () => {
    const { page } = await worldPage({}, 'shipped');
    const got = await page.evaluate(() => ({ world: window.showcase.info().world, notBuilt: window.showcase.info().notBuilt, standIns: window.showcase.info().standIns, scene: window.showcase.info().scene, state: (window.showcase.step(30), window.showcase.state()) }));
    // Which folders hand over a drawing is the repo's own to say: the page names them, and what a visitor's page stands on follows from the list.
    expect(Array.isArray(got.world.drawings)).toBe(true);
    const stands = got.world.drawings.length > 0 ? 'world' : 'testscene';
    expect(got.world).toMatchObject({ drawn: true, state: true, byDefault: { live: stands, autopilot: stands, capture: 'testscene', probe: 'testscene' } });
    if (got.world.drawings.length === 0) {
      expect(got.notBuilt.things).toMatch(/No folder hands over a thing to draw yet/);
      expect(got.standIns).toEqual([]);
      expect(got.state.standIn).toBe(false);
    } else expect(got.notBuilt.things).toBeUndefined();
    // The rigs that move by themselves: where a creature's folder holds a drawing, the site names the parts of it to
    // the drawer, each one a part that stands in the picture as a stand-in or as a built model, and the rooms' and the
    // hands' parts are not among them.
    const creatures = rootPath('src', 'creatures');
    const rigFolders = readdirSync(creatures, { withFileTypes: true }).filter((entry) => entry.isDirectory() && existsSync(join(creatures, entry.name, 'draw.ts')));
    expect(got.scene.rigParts.length > 0).toBe(rigFolders.length > 0);
    // A rig's part is a stand-in's or a built model's (the lead's ruling of 11:18 AM MT, Dec 3, 2026: a rig's part may be a built model).
    const partsDrawn = [...new Set([...got.scene.standInParts, ...got.scene.modelParts])];
    expect(got.scene.rigParts.filter((part) => !partsDrawn.includes(part))).toEqual([]);
    if (got.world.drawings.length > rigFolders.length) expect(got.scene.rigParts.length).toBeLessThan(partsDrawn.length);
    expect(got.state.tick).toBe(30);
    expect(got.state.walker.head.p.length).toBe(3);
    expect(got.state.preset).toBe(START_PRESET);
  });

  test('a world that no folder draws says so and is empty; a world that one folder draws names it, and a visitor is shown it', async () => {
    const read = () => ({ world: window.showcase.info().world, notBuilt: window.showcase.info().notBuilt, standIns: window.showcase.info().standIns, state: (window.showcase.step(30), window.showcase.state()) });
    // A seam given no drawing: the world can be asked for, and it is empty and says why. A visitor would get the test scene.
    const empty = await worldPage({ drawings: 'none' });
    const none = await empty.page.evaluate(read);
    expect(none.world).toMatchObject({ drawn: true, state: true, drawings: [], byDefault: { live: 'testscene', autopilot: 'testscene', capture: 'testscene', probe: 'testscene' } });
    expect(none.notBuilt.things).toMatch(/No folder hands over a thing to draw yet/);
    expect(none.standIns).toEqual([]);
    expect(none.state.standIn).toBe(false);
    expect(none.state.tick).toBe(30);
    // A seam given one: the same state, with something to draw, and a visitor gets the world.
    const full = await worldPage();
    const one = await full.page.evaluate(read);
    expect(one.world).toMatchObject({ drawn: true, state: true, byDefault: { live: 'world', autopilot: 'world', capture: 'testscene', probe: 'testscene' } });
    expect(one.world.drawings.length).toBe(1);
    expect(one.notBuilt.things).toBeUndefined();
    expect(one.standIns.length).toBeGreaterThan(0);
    expect(one.state.tick).toBe(30);
    expect(one.state.walker.head.p).toEqual(none.state.walker.head.p);
  });
});

part('world.autopilot', 'the world on the page', () => {
  // The four tests that follow were one test until Dec 4, 2026: nine pages of the site as it ships, opened one after
  // the other, 276 s and 292 s of its 364 s in two whole runs alone and over them in batch 24's. Each part is a test of
  // its own now, with the expectations it had; the limit of a test is what it was.
  /** The take those tests hand the site: made once, by the code of `npm run walk`, and laid in a folder of the site as the lead hands one in. */
  let turnTake = null;
  const turnTakeOnTheSite = async () => {
    if (turnTake !== null) return turnTake;
    const { runWalk } = await import('../../src/walk/play-node.ts');
    const { INPUT_LIST_FORMAT } = await import('../../src/walk/inputs.ts');
    const { tickHz, captureFps } = CONFIG.clock;
    const scratch = mkdtempSync(join(tmpdir(), 'core-autopilot-'));
    // A short list on the world as it ships: stand, turn, stand. A tick more where it would not end on a frame's tick: a list's take names its frames and not its ticks.
    const played = (more) => {
      const file = join(scratch, `turn-${more}.json`);
      writeFileSync(file, JSON.stringify({ format: INPUT_LIST_FORMAT, what: 'A test of the engine: stand, turn, stand.', preset: START_PRESET, steps: [{ do: 'wait', seconds: 0.25 }, { do: 'turn to', yawDeg: 25 }, { do: 'wait', seconds: 0.25 + more / tickHz }] }));
      return runWalk(ROOT, file, false);
    };
    let walked = played(0);
    for (let more = 1; walked.report.take.ticks % (tickHz / captureFps) !== 0; more += 1) walked = played(more);
    const { ticks } = walked.report.take;
    const ended = walked.report.endedIn;
    // The turn took ticks of its own: the take is more than its two waits.
    expect(ticks).toBeGreaterThan(tickHz / 2 + 1);
    // Handed in as the lead hands one in: a copy of the take's file in a folder of the site.
    mkdirSync(join(dirs.shipped, 'takes'), { recursive: true });
    const plainText = JSON.stringify(walked.take);
    writeFileSync(join(dirs.shipped, 'takes', 'core-test.take.json'), plainText);
    // The same take packed with gzip (the lead's ruling of 7:46 AM MT, Dec 3, 2026: a whole take is over the size a
    // hosted file may have), under its own name, under a plain name, and cut short.
    const packedBytes = gzipSync(Buffer.from(plainText));
    writeFileSync(join(dirs.shipped, 'takes', 'core-test.take.json.gz'), packedBytes);
    writeFileSync(join(dirs.shipped, 'takes', 'core-test-packed.take.json'), packedBytes);
    writeFileSync(join(dirs.shipped, 'takes', 'core-test-cut.take.json.gz'), packedBytes.subarray(0, Math.floor(packedBytes.length / 2)));
    // A file of the site that holds no take.
    writeFileSync(join(dirs.shipped, 'takes', 'core-test-none.json'), JSON.stringify({ format: walked.take.format, take: { preset: START_PRESET, inputs: [] } }));
    turnTake = { walked, ticks, ended, tickHz, plainText, packedBytes, playedId: null };
    return turnTake;
  };
  /** Opens the site in autopilot with a file as its take, steps it past the take's end and says what the page holds. */
  const idAndEndOf = async (file, ticks) => {
    const opened = await openAt({ mode: 'autopilot', tier: 'rough', take: file }, framesHeld);
    // The clock is stepped by the test here: no frame of the display is read, and none is handed out.
    await holdFrames(opened.page);
    const answer = await opened.page.evaluate(async (t) => {
      const ready = await window.showcase.ready;
      if (!ready.world.autopilot.loaded) return { autopilot: ready.world.autopilot, id: ready.take ? ready.take.id : null };
      window.showcase.step(0);
      window.showcase.step(t);
      const info = window.showcase.info();
      const state = window.showcase.state();
      return { autopilot: info.world.autopilot, id: info.take.id, tick: state.tick, feet: state.walker.feet, yawDeg: state.walker.rig.yawDeg };
    }, ticks);
    await done(opened.page);
    return answer;
  };

  test('autopilot plays a take that is handed in as a file of the site named in the address: it ends in the state and at the tick that `npm run walk` gives for its inputs, and holds there; the page makes no take', async () => {
    const take = await turnTakeOnTheSite();
    const { ticks, ended, tickHz } = take;
    const { page, said } = await openAt({ mode: 'autopilot', tier: 'rough', take: 'takes/core-test.take.json', stats: '1' }, framesHeld);
    await holdFrames(page);
    await page.evaluate(() => window.showcase.ready);
    // Played in real time to its end, in whole ticks, frame after frame as the display would hand them out. The line of `?stats=1` says the take and its end, on the page itself.
    await framesUntil(page, () => window.showcase.info().world.autopilot.ended);
    expect((await page.evaluate(() => window.showcase.state())).tick).toBe(ticks);
    await framesUntil(page, (words) => document.getElementById('stats').textContent.includes(words), `take takes/core-test.take.json: ended at tick ${ticks}`);
    // In a test its clock is stepped like any other: past the take's end the state holds.
    const state = await page.evaluate((t) => {
      window.showcase.step(0);
      window.showcase.step(t);
      return window.showcase.state();
    }, tickHz);
    expect(state.tick).toBe(ticks);
    expect(state.walker.feet).toEqual(ended.feet);
    expect(state.walker.rig.yawDeg).toBe(ended.headingDeg);
    expect(state.walker.gait).toBe(ended.gait);
    expect(state.walker.table.at).toBe(ended.tableState);
    const info = await page.evaluate(() => window.showcase.info());
    expect(info.world.autopilot).toMatchObject({ take: 'takes/core-test.take.json', loaded: true, endTick: ticks, ended: true, fault: null });
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    // The take is known by the hash of what it holds; the packed copies' test holds its own to this one.
    expect(info.take.id).toMatch(/^[0-9a-f]{64}$/);
    take.playedId = info.take.id;
    await done(page);
  });

  test('autopilot with a take that is not there, or a word that is no file of the site: the page says that it is not played, and the walker stands at the start', async () => {
    const { ended } = await turnTakeOnTheSite();
    const words = ['takes/none.take.json', 'https://elsewhere.invalid/a.json', '../a.json'];
    for (const word of words) {
      const other = await openAt({ mode: 'autopilot', tier: 'rough', take: word, stats: '1' }, framesHeld);
      await holdFrames(other.page);
      await other.page.evaluate(() => window.showcase.ready);
      // The line of `?stats=1` says it on the page itself: read for the first word alone. The line is written from
      // what info() holds of the take (src/capture/handed.ts, handedText, with a test of its own for a word that is
      // refused), and that is asked of every word below; a page of the whole world that draws a frame pays the cost
      // of its first frame, and one that draws none does not (the seconds stand in src/core/REPORT.md).
      if (word === words[0]) await framesUntil(other.page, (said) => document.getElementById('stats').textContent.includes(said), `take ${word}: not played`);
      const got = await other.page.evaluate(async () => {
        await window.showcase.ready;
        window.showcase.step(0);
        const stood = window.showcase.state().tick;
        window.showcase.step(30);
        return { info: window.showcase.info(), state: window.showcase.state(), stood };
      });
      expect(got.info.world.autopilot).toMatchObject({ take: word, loaded: false, ended: false });
      expect(got.info.world.autopilot.fault, word).toMatch(/is not played/);
      expect(got.state.tick).toBe(got.stood + 30);
      expect(got.state.walker.rig.yawDeg).not.toBe(ended.headingDeg);
      await done(other.page);
    }
  }, 3);

  test('autopilot plays a take that is packed with gzip: told by its bytes, under its own name and under a plain one, unpacked by the browser, and the same take inside, by its id and its end', async () => {
    const { ticks, tickHz, plainText, packedBytes, playedId } = await turnTakeOnTheSite();
    const idAndEnd = (file) => idAndEndOf(file, ticks + tickHz);
    const plain = await idAndEnd('takes/core-test.take.json');
    expect(plain.autopilot).toMatchObject({ loaded: true, ended: true, endTick: ticks, packed: false, bytes: Buffer.byteLength(plainText) });
    // The id is the one the page gave the take it played in real time, where that test ran ahead of this one (in a run of the whole file it does).
    expect(plain.id).toMatch(/^[0-9a-f]{64}$/);
    expect(plain.id).toBe(playedId ?? plain.id);
    for (const file of ['takes/core-test.take.json.gz', 'takes/core-test-packed.take.json']) {
      const packed = await idAndEnd(file);
      expect(packed.autopilot, file).toMatchObject({ loaded: true, ended: true, endTick: ticks, packed: true, bytes: packedBytes.length, fault: null });
      expect({ ...packed, autopilot: null }, file).toEqual({ ...plain, autopilot: null });
    }
    expect(packedBytes.length).toBeLessThan(Buffer.byteLength(plainText));
  }, 3);

  test('autopilot with a file of the site that cannot be played, a packed file cut short or a file that holds no take: the page says the fault and plays nothing', async () => {
    const { ticks, tickHz } = await turnTakeOnTheSite();
    const cut = await idAndEndOf('takes/core-test-cut.take.json.gz', ticks + tickHz);
    expect(cut.autopilot).toMatchObject({ loaded: false, ended: false, packed: true });
    expect(cut.autopilot.fault).toMatch(/is not played: it is packed with gzip and cannot be unpacked/);
    expect(cut.id).toBeNull();
    // A file of the site that holds no take is said too.
    const empty = await openAt({ mode: 'autopilot', tier: 'rough', take: 'takes/core-test-none.json' }, framesHeld);
    await holdFrames(empty.page);
    const none = await empty.page.evaluate(async () => (await window.showcase.ready).world.autopilot);
    expect(none.loaded).toBe(false);
    expect(none.fault).toMatch(/is not played: its take names no count of frames and holds no input/);
  }, 2);
});

part('world.look', 'the world on the page', () => {
  test('a look is given its part in the address, as `npm run look -- --part` gives it: the page draws the world for it and the still says what the picture holds of the part', async () => {
    // A part by its row in the register, and the view the look draws it at: both read, none written here.
    const register = JSON.parse(readFileSync(rootPath('parts', 'PARTS.json'), 'utf8'));
    const [unit, rows] = Object.entries(register.units).map(([name, u]) => [name, u.parts]).find(([name, parts]) => parts.length > 0 && Object.keys(CONFIG.views).includes(`${name}.test`));
    const part = rows[0].id;
    const view = `${unit}.test`;
    const look = async (query) => {
      const { page } = await openAt({ mode: 'capture', tier: 'rough', ...query });
      const got = await page.evaluate(async (v) => {
        await window.showcase.ready;
        const record = await window.showcase.still(v);
        const info = window.showcase.info();
        return { record, scene: info.scene.name, part: info.world.part, parts: window.showcase.testscene.parts() };
      }, view);
      // One page at a time, as in the look test of the shipped site below: closed before the next is opened.
      await done(page);
      return got;
    };
    // As the helper opens it: capture, the part, and the mark of a look.
    const given = await look({ part, look: '1' });
    const { ownPixels, ofPixels, ...listed } = given.record.part;
    // The row may be a stand-in's or a built thing's, as the register has it today: the list holds it either way. It is said
    // a stand-in where a stand-in piece of it is drawn or a built model of it carries the stand-in flag (partsOfList, flaggedModels).
    const flagged = given.parts.find((p) => p.part === part)?.flaggedModels ?? 0;
    // What is asked and what the page says of it, as one line of the log (the deputy's note n3723 of Dec 10, 2026, point 1): before the expect, so that a red run holds the line too.
    console.log(partAskedLine({ where: `the part and the mark of a look at ${view}, the site as it ships`, id: part, row: given.parts.find((p) => p.part === part), from: 'the page\'s list after the still', standIn: listed.standIn }));
    expect(listed).toEqual({ id: part, inList: true, unit, pieces: expect.any(Number), standIn: listed.pieces > 0 || flagged > 0, ...(listed.models === undefined ? {} : { models: expect.any(Number) }), ...(listed.sheets === undefined ? {} : { sheets: expect.any(Number) }) });
    // A part is drawn as stand-in pieces, as built models or as built sheets of water (src/core/draw.ts, BuiltWater): the record tells each, and one of them holds it
    // (the deputy's note n4089 of Dec 11, 2026, 3:47 AM MT: the first row of the landing's rows became a built sheet, which is neither a piece nor a model).
    expect(listed.pieces + (listed.models ?? 0) + (listed.sheets ?? 0)).toBeGreaterThan(0);
    // Which kind the still holds for this row is pinned by the register's own row, so that the sum above cannot hide an empty part: a row that is built by code
    // is a sheet of water, told as sheets and as no piece and no model; every other row is told as no sheet, and then pieces and models hold it by themselves.
    const builtByCode = rows[0].state === 'built' && rows[0].madeOf?.by === 'code';
    if (builtByCode) {
      expect(listed.sheets).toBeGreaterThan(0);
      expect(listed.pieces + (listed.models ?? 0)).toBe(0);
      expect(listed.standIn).toBe(false);
    } else {
      expect(listed.sheets).toBeUndefined();
      expect(listed.pieces + (listed.models ?? 0)).toBeGreaterThan(0);
    }
    // What info() says of the part is what the list holds; the pixels belong to a picture, so to the still's record.
    expect(given.part).toEqual(listed);
    // The part's own pixels in this picture, counted by code: some of it shows from where its unit starts, and not the whole picture is it.
    expect(ofPixels).toBe(given.record.width * given.record.height);
    expect(ownPixels).toBeGreaterThan(0);
    expect(ownPixels).toBeLessThan(ofPixels);
    expect(given.record.preset).toBe(unit);
    expect(given.record.view).toBe(view);
    expect(given.record.drawCalls).toBeGreaterThan(0);
    // With no part the page in capture draws the heavy test scene, as before, and its still names no part.
    const none = await look({});
    expect(none.record.part).toBeUndefined();
    expect(none.scene).not.toBe(given.scene);
    expect(none.record.scene).toBe(none.scene);
    expect(given.record.scene).toBe(given.scene);
    // A word that is no part of the world is drawn all the same and said by the still: that is the page's own rule
    // whatever world it draws, and the test of the look's camera below asks it on the small world, where a page does
    // not pay the first frame of the whole world a second time.
    // The address may still ask for the test scene, which holds no part of the world.
    const other = await look({ part, look: '1', scene: 'testscene' });
    expect(other.record.scene).toBe(none.scene);
    expect(other.record.part).toMatchObject({ id: part, inList: false });
    expect(other.record.part.why).toMatch(/heavy test scene/);
    expect(other.record.part.ownPixels).toBeUndefined();
  }, 3);

  // The most pages the test below opens, one after the other: each row it tries is a page of the whole world.
  const FLAGGED_TRIES = 3;
  test('a part that is still a stand-in and is drawn as its made file says it is one: a row the register has as a stand-in whose made file lies under public/, asked by its id at its unit\'s view, has a flagged model in the list of the draw, and the still\'s record says standIn true', async () => {
    // The deputy's note n3723 of Dec 10, 2026, 5:17 AM MT, point 2 (the lead's words of 4:59 AM, point 7: "one case
    // asks a flagged row"). The test above holds `standIn` for the first row of a unit, whatever that row is, by
    // `pieces > 0 || flagged > 0`, which is green for any count. Here the flag's half is asked by itself.
    // The row is found by code and no name is typed: the register's rows whose state is the stand-in word (the first
    // state of tools.parts.madeBy in the config) and that name a file under public/ which is no table
    // (./page-lines.ts, madeStandInRows), in the register's order; the first of them that the list of the draw holds
    // at its unit's view is the row asked.
    const register = JSON.parse(readFileSync(rootPath('parts', 'PARTS.json'), 'utf8'));
    const rows = madeStandInRows(register, Object.keys(CONFIG.tools.parts.madeBy)[0], Object.keys(CONFIG.views));
    // The case counts on a row and never ends green without asking (the deputy's note n3725 of Dec 10, 2026): where the register has no such row any more, it fails and says what is then to be done.
    expect(rows.length, 'the register has no stand-in row with a made file under public/: this case has nothing left to ask, and it is to be taken out on the lead\'s word, never left to end green without asking').toBeGreaterThan(0);
    const tried = [];
    let opened = 0;
    let asked = null;
    for (const row of rows) {
      if (asked !== null) break;
      if (row.view === null) {
        tried.push(`${row.id}: the config has no view ${row.unit}.test`);
        continue;
      }
      if (opened === FLAGGED_TRIES) {
        tried.push(`${row.id}: not asked, ${FLAGGED_TRIES} pages were opened before it`);
        continue;
      }
      opened += 1;
      // Capture and the part, without the mark of a look: the view is drawn whole, from its own camera, in its own state.
      const { page } = await openAt({ mode: 'capture', tier: 'rough', [PART_WORD]: row.id });
      const record = await page.evaluate(async (v) => {
        await window.showcase.ready;
        return window.showcase.still(v);
      }, row.view);
      // One page at a time: closed before the next is opened.
      await done(page);
      // The page's list of this very draw, which the still's record carries (src/capture/record-list.ts, listOfDraw):
      // the counts and the record's word are of one state.
      const listed = record.partsOfList?.find((p) => p.part === row.id);
      console.log(partAskedLine({ where: `a flagged row, the part alone at ${row.view}, the site as it ships`, id: row.id, row: listed, from: 'the list of the draw in the still\'s record', standIn: record.part?.standIn }));
      if (listed === undefined) {
        tried.push(`${row.id}: the list of the draw at ${row.view} holds no row of it (${record.part?.why ?? 'the record says no why'})`);
        continue;
      }
      asked = { row, record, listed };
    }
    expect(asked, `no stand-in row with a made file under public/ could be asked at its unit's view; tried: ${tried.join('; ')}`).not.toBeNull();
    expect(asked.record.listOf).toBe('draw');
    // MEASURED in node Dec 10, 2026 on main 6bb775351 (the list the page's seam hands over at each such row's view;
    // no page): each of the nine such rows has pieces 0, models 1, flaggedModels 1 there. Where the row asked has
    // pieces 0, as each has today, the record's standIn is held by the flag alone: with the flag gone it reads false.
    expect(asked.listed.flaggedModels, `${asked.row.id}: its built models that carry the stand-in flag`).toBeGreaterThanOrEqual(1);
    expect(asked.record.part).toMatchObject({ id: asked.row.id, inList: true, unit: asked.row.unit, standIn: true });
  }, FLAGGED_TRIES);

  // The pages the test below opens, one after the other: one that draws every unit's view to find the row, and the
  // one that asks it.
  const SOURCE_PAGES = 2;
  test('a part that holds sources of particles is said by the still as the register has its row: a row whose part the list of the draw at its unit\'s view gives a source, a stand-in\'s row before a built one, asked as a look asks it, has its sources told and reads a stand-in exactly where the register has it as one', async () => {
    // The deputy's notes n4143 and n4150 of Dec 11, 2026 (the lead's yes to one added case, and his word of 8:31 AM MT:
    // the stand-in's side of the first test of this part is run on a row that is a stand-in and holds sources, and the
    // case does not go red when that row is turned to built by the command). The first test of this part asks the
    // first row of the first unit, whatever that row is: today a built sheet of water, so the stand-in's side of what
    // it asks is run by no row.
    // The row is found by code and no name is typed. One page draws the view of every unit of the register that has
    // rows and a test view, in the register's order, each in the view's own state, and the list of each of those
    // draws (src/capture/record-list.ts, listOfDraw) says which rows of the unit hold a source there. The row asked is
    // the first of them the register has in the stand-in's state (the first state of tools.parts.madeBy in the
    // config), and where it has none so, the first of them. So the case asks a stand-in's row while there is one that
    // holds sources, and the same row or another when it is built: which side it ran is said in its line of the log.
    const register = JSON.parse(readFileSync(rootPath('parts', 'PARTS.json'), 'utf8'));
    const standInWord = Object.keys(CONFIG.tools.parts.madeBy)[0];
    const units = Object.entries(register.units)
      .map(([unit, { parts }]) => ({ unit, view: `${unit}.test`, rows: parts }))
      .filter(({ view, rows }) => rows.length > 0 && Object.keys(CONFIG.views).includes(view));
    expect(units.length, 'the register has no unit with rows and a test view').toBeGreaterThan(0);
    // Capture and a part of the world, without the mark of a look: each view is drawn whole, from its own camera.
    const finder = await openAt({ mode: 'capture', tier: 'rough', [PART_WORD]: units[0].rows[0].id });
    await finder.page.evaluate(() => window.showcase.ready);
    const holding = [];
    const tried = [];
    for (const { unit, view, rows } of units) {
      let sourcesOf;
      try {
        sourcesOf = await finder.page.evaluate(async (v) => {
          const record = await window.showcase.still(v);
          return { listOf: record.listOf, parts: (record.partsOfList ?? []).filter((p) => (p.sources ?? 0) > 0).map((p) => p.part) };
        }, view);
      } catch (error) {
        // A view whose still the page refuses holds no row to ask; it is said, and the others are drawn all the same.
        tried.push(`${unit}: the still of ${view} was refused (${String(error?.message ?? error).split('\n')[0]})`);
        continue;
      }
      expect(sourcesOf.listOf, `the list in the record of the still of ${view}`).toBe('draw');
      const here = rows.filter((row) => sourcesOf.parts.includes(row.id));
      if (here.length === 0) tried.push(`${unit}: no row of it holds a source in the list of the draw at ${view}`);
      for (const row of here) holding.push({ unit, view, id: row.id, state: row.state });
    }
    // One page at a time: closed before the next is opened.
    await done(finder.page);
    // The case counts on a row and never ends green without asking: where no row of the register holds a source at
    // its unit's view any more, it fails and says what is then to be done.
    expect(holding.length, `no row of the register holds a source of particles at its unit's view: this case has nothing left to ask, and it is to be taken out on the lead's word, never left to end green without asking; drawn: ${tried.join('; ')}`).toBeGreaterThan(0);
    const found = holding.find((row) => row.state === standInWord) ?? holding[0];
    const side = found.state === standInWord ? 'the stand-in\'s side' : `the side of a row in the state ${found.state}: no stand-in's row holds a source`;
    // The asking, as the first test of this part asks its row: capture, the part, and the mark of a look.
    const { page } = await openAt({ mode: 'capture', tier: 'rough', [PART_WORD]: found.id, look: '1' });
    const given = await page.evaluate(async (v) => {
      await window.showcase.ready;
      const record = await window.showcase.still(v);
      return { record, scene: window.showcase.info().scene.name };
    }, found.view);
    await done(page);
    expect(given.record.listOf).toBe('draw');
    // The counts are of the list this still was drawn from, which its record carries.
    const row = given.record.partsOfList?.find((p) => p.part === found.id);
    const { ownPixels, ofPixels, ...listed } = given.record.part;
    console.log(`A part asked of the page, a row that holds sources (${side}; ${holding.length} such row(s) of ${units.length} unit(s) drawn), the part and the mark of a look at ${found.view}, the site as it ships: ${found.id}; ${row ? `pieces ${row.pieces}, models ${row.models}, flaggedModels ${row.flaggedModels}, sources ${row.sources ?? 0}, undrawnSources ${row.undrawnSources ?? 0}` : 'no row of it'} (the list of the draw in the still's record); the register's state ${found.state}; the record's standIn ${listed.standIn === undefined ? 'not said' : String(listed.standIn)}; its own pixels ${ownPixels} of ${ofPixels}.`);
    expect(row, `${found.id}: the list of the draw of its look holds no row of it`).toBeDefined();
    expect(row.sources, `${found.id}: its sources of particles in the list of the draw of its look`).toBeGreaterThanOrEqual(1);
    // What the still says of the part is what the list holds, each count told where the list names one and left out
    // where it names none (src/capture/interface.ts, partNow). It is said a stand-in where a stand-in piece of it is
    // drawn, a built model of it carries the stand-in flag, or a source of it is drawn by no look line.
    const undrawn = row.undrawnSources ?? 0;
    expect(listed).toEqual({
      id: found.id,
      inList: true,
      unit: found.unit,
      pieces: row.pieces,
      standIn: row.pieces > 0 || row.flaggedModels > 0 || undrawn > 0,
      ...(row.models > 0 ? { models: row.models } : {}),
      ...(row.sheets > 0 ? { sheets: row.sheets } : {}),
      sources: row.sources,
      ...(undrawn > 0 ? { undrawnSources: undrawn } : {}),
    });
    // The side itself: the page says a stand-in of what it draws exactly where the register has the row as one. A row
    // the command has turned to built is asked the same way, and then reads no stand-in: no piece, no flag, and every
    // source drawn by a look line.
    expect(listed.standIn, `${found.id}: the register has it in the state ${found.state}; the still's record of its look says standIn ${listed.standIn}`).toBe(found.state === standInWord);
    // The pixels belong to the picture: some of the part shows where the look stands, and not the whole picture is it.
    expect(ofPixels).toBe(given.record.width * given.record.height);
    expect(ownPixels).toBeGreaterThan(0);
    expect(ownPixels).toBeLessThan(ofPixels);
    expect(given.record.view).toBe(found.view);
    expect(given.record.drawCalls).toBeGreaterThan(0);
    expect(given.record.scene).toBe(given.scene);
  }, SOURCE_PAGES);

  test('a look of a part is of that part: with the part and the mark of a look in the address the still\'s camera is turned to the part\'s middle and stands where the part just fills the picture; with the part alone, and for a part the list does not hold, the view is drawn whole', async () => {
    const view = Object.keys(CONFIG.views)[0];
    const draw = async (query) => {
      const { page, said } = await worldPage(query);
      const got = await page.evaluate(async (v) => {
        const record = await window.showcase.still(v);
        return { record, things: window.showcase.testscene.pieces().things };
      }, view);
      return { ...got, said };
    };
    const turned = ([x, y, z, w], [vx, vy, vz]) => {
      const [tx, ty, tz] = [2 * (y * vz - z * vy), 2 * (z * vx - x * vz), 2 * (x * vy - y * vx)];
      return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
    };
    const bare = await draw({});
    // The smallest thing of the small world that is one box: its corners are plain from the list the picture is drawn from.
    const boxes = bare.things.filter((t) => t.is === 'standin' && t.shape.kind === 'box' && bare.things.filter((o) => o.part === t.part).length === 1);
    const [thing] = boxes.sort((a, b) => Math.hypot(...a.shape.size) - Math.hypot(...b.shape.size));
    const corners = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) corners.push(turned(thing.pose.q, [(a * thing.shape.size[0]) / 2, (b * thing.shape.size[1]) / 2, (c * thing.shape.size[2]) / 2]).map((v, i) => v + thing.pose.p[i]));
    // The part's ball: around the box, along the world's axes, that holds every corner.
    const [low, high] = [[0, 1, 2].map((i) => Math.min(...corners.map((c) => c[i]))), [0, 1, 2].map((i) => Math.max(...corners.map((c) => c[i])))];
    const middle = low.map((v, i) => (v + high[i]) / 2);
    const radiusM = Math.hypot(...high.map((v, i) => v - low[i])) / 2;
    const away = (p) => Math.hypot(...p.map((v, i) => v - middle[i]));
    const eyes = bare.record.drawnFrom;
    const half = (eyes.viewHeightDegrees * Math.PI) / 360;
    const fitsFromM = radiusM / Math.sin(half);
    // The small world's own premise: the walker's eyes stand farther from the box than the box fills the picture from.
    expect(away(eyes.p)).toBeGreaterThan(fitsFromM);

    // The part alone, with no mark of a look: the view whole, from the same camera as with no part.
    const whole = await draw({ [PART_WORD]: thing.part });
    expect(whole.record.look).toBeUndefined();
    expect(whole.record.drawnFrom).toEqual(eyes);
    expect(whole.record.part).toMatchObject({ id: thing.part, inList: true });

    // The part and the mark of a look, as `npm run look -- --part` gives them.
    const look = await draw({ [PART_WORD]: thing.part, [LOOK_WORD]: LOOK_MARK });
    expect(look.record.look).toMatchObject({ part: thing.part, drawn: true, moved: true, turned: true, from: 'the walker\'s eyes' });
    expect(look.record.look.radiusM).toBeCloseTo(radiusM, 5);
    for (const i of [0, 1, 2]) expect(look.record.look.middle[i]).toBeCloseTo(middle[i], 5);
    const from = look.record.drawnFrom;
    // The same height of view, from where the part's ball just fills the picture's height, on the line from the eyes to the part.
    expect(from.viewHeightDegrees).toBeCloseTo(eyes.viewHeightDegrees, 9);
    expect(away(from.p)).toBeCloseTo(fitsFromM, 5);
    const line = (p) => p.map((v, i) => (middle[i] - v) / away(p));
    const along = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    expect(along(line(from.p), line(eyes.p))).toBeCloseTo(1, 9);
    // It looks at the part's middle: a camera looks along its own -z.
    expect(along(turned(from.q, [0, 0, -1]), line(from.p))).toBeCloseTo(1, 9);
    // Every corner of the box falls inside the picture, and more of the picture is the part's own than in the whole view.
    const inverse = [-from.q[0], -from.q[1], -from.q[2], from.q[3]];
    for (const corner of corners) {
      const c = turned(inverse, corner.map((v, i) => v - from.p[i]));
      expect(c[2]).toBeLessThan(0);
      expect(Math.abs(c[1] / (-c[2] * Math.tan(half)))).toBeLessThan(1);
      expect(Math.abs(c[0] / (-c[2] * Math.tan(half) * (look.record.width / look.record.height)))).toBeLessThan(1);
    }
    expect(look.record.part.ownPixels).toBeGreaterThan(whole.record.part.ownPixels);
    expect(look.record.part.ownPixels).toBeLessThan(look.record.part.ofPixels);
    // The view, its state and the walker are the view's own: a look moves the camera of one still and nothing else.
    expect(look.record.view).toBe(view);
    expect(look.record.tick).toBe(whole.record.tick);

    // A word that is no part of the list: the view whole, and the record says why.
    const none = await draw({ [PART_WORD]: `${thing.part}-no-such-part`, [LOOK_WORD]: LOOK_MARK });
    expect(none.record.look).toMatchObject({ drawn: false });
    expect(none.record.look.why).toMatch(/draws nothing of this part/);
    expect(none.record.drawnFrom).toEqual(eyes);
    // The still says of such a word that the list does not hold it, and counts its pixels all the same, from the same list: no pixel is a thing's that the list does not hold.
    expect(none.record.part).toMatchObject({ id: `${thing.part}-no-such-part`, inList: false, ownPixels: 0, ofPixels: none.record.width * none.record.height });
    expect(none.record.part.why).toMatch(/holds no stand-in and no built model of this part/);
    expect(none.record.scene).toBe(whole.record.scene);
    // A part that lies around the camera (the walker stands inside its ball): the view whole, and the record says why.
    const around = bare.things.find((t) => t.is === 'standin' && t.shape.kind === 'floor');
    const wide = await draw({ [PART_WORD]: around.part, [LOOK_WORD]: LOOK_MARK });
    expect(wide.record.look).toMatchObject({ part: around.part, drawn: true, moved: false, turned: false });
    expect(wide.record.look.why).toMatch(/inside the part's ball/);
    expect(wide.record.drawnFrom).toEqual(eyes);
    for (const got of [bare, whole, look, none, wide]) expect(got.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });
});

part('world.models', 'the world on the page', () => {
  test('a built model is drawn: its .glb is loaded with its colour and normal maps and stands under the light groups, the same picture on every load', async () => {
    const { sheetGlb } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { SMALL_MODEL, MODEL_WORD } = await import('./small-world/small-world.ts');
    // Two files of one sheet in one colour, warm: one whose surface faces straight out, one whose normal map leans it to its right, towards the far light.
    const colour = [0.9, 0.5, 0.1];
    const folder = 'models-of-the-tests';
    mkdirSync(join(dirs.light, folder), { recursive: true });
    writeFileSync(join(dirs.light, folder, `straight${MODEL_ENDING}`), sheetGlb({ colour, normal: [0, 0, 1] }));
    writeFileSync(join(dirs.light, folder, `leaning${MODEL_ENDING}`), sheetGlb({ colour, normal: [0.6, 0, 0.8] }));
    const file = (name) => `${PUBLIC_DIR}/${folder}/${name}${MODEL_ENDING}`;
    // The groups by the names of the config: the kit's first two are the sun and the sky.
    const [far, dome] = CONFIG.look.lightGroups;
    const drawn = async (query) => {
      const { page, said } = await worldPage(query);
      const got = await page.evaluate(async (view) => {
        const record = await window.showcase.still(view);
        const pixels = window.showcase.pixels();
        return { record, pixels, scene: window.showcase.info().scene };
      }, Object.keys(CONFIG.views)[0]);
      // Each page is closed once its still is taken: the test asks a fresh page for every still, and kept to its end
      // they stood open together (MEASURED Dec 6, 2026, 11:17 PM MT: 33 renderer processes where one open page shows
      // as 3, and 5,408 MB over the browser's processes; closed in turn, 3 and 1,087 MB).
      await done(page);
      return { ...got, rgb: Buffer.from(got.pixels.base64, 'base64'), said };
    };
    const bare = await drawn({});
    const lit = await drawn({ [MODEL_WORD.key]: file('straight'), [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome });
    // The list names one model, and it is drawn, under the two groups.
    expect(bare.scene.models).toBe(0);
    expect(lit.scene.models).toBe(1);
    expect(lit.scene.modelsDrawn).toEqual({ named: 1, drawn: 1, loading: 0, failed: [], lightGroups: [far, dome], lookWithout: [] });
    expect(lit.record.drawCalls).toBe(bare.record.drawCalls + 1);
    expect(lit.record.triangles).toBe(bare.record.triangles + 2);
    expect(lit.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    // The page names the parts that stand in the picture as built models, apart from the stand-ins' parts.
    expect(lit.scene.modelParts).toEqual([SMALL_MODEL.part]);
    expect(bare.scene.modelParts).toEqual([]);
    expect(lit.scene.standInParts).not.toContain(SMALL_MODEL.part);
    // A rig that moves by itself may hand in a built model for its part (the lead's ruling of 11:18 AM MT, Dec 3, 2026):
    // the page names the part as a rig's and as a built model's, and the model is drawn as the model it is, pixel for pixel.
    const rigged = await drawn({ [MODEL_WORD.key]: file('straight'), [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome, [RIG_WORD.key]: RIG_WORD.model });
    expect(rigged.scene.rigParts).toEqual([SMALL_MODEL.part]);
    expect(rigged.scene.modelParts).toEqual([SMALL_MODEL.part]);
    expect(rigged.scene.modelsDrawn).toEqual(lit.scene.modelsDrawn);
    expect(rigged.rgb.equals(lit.rgb)).toBe(true);
    expect(lit.scene.rigParts).toEqual([]);
    // Where the picture changed is where the sheet stands: a good share of the picture, and not the whole of it.
    const changed = [];
    for (let i = 0; i < lit.rgb.length; i += 3) if (lit.rgb[i] !== bare.rgb[i] || lit.rgb[i + 1] !== bare.rgb[i + 1] || lit.rgb[i + 2] !== bare.rgb[i + 2]) changed.push(i);
    const all = lit.rgb.length / 3;
    expect(changed.length).toBeGreaterThan(all / 200);
    expect(changed.length).toBeLessThan(all / 2);
    const mean = (rgb) => [0, 1, 2].map((c) => changed.reduce((sum, i) => sum + rgb[i + c], 0) / changed.length);
    // The colour of its map: warm, where the stand-ins behind it are grey.
    const [r, g, b] = mean(lit.rgb);
    const [r0, g0, b0] = mean(bare.rgb);
    expect(Math.abs(r0 - b0)).toBeLessThan(3);
    expect(r).toBeGreaterThan(g + 20);
    expect(g).toBeGreaterThan(b + 20);
    // The light is the groups': with none it is dark, the far light alone lights it, and the soft light adds to that.
    const dark = await drawn({ [MODEL_WORD.key]: file('straight') });
    const farOnly = await drawn({ [MODEL_WORD.key]: file('straight'), [MODEL_WORD.far]: far });
    expect(dark.scene.modelsDrawn.lightGroups).toEqual([]);
    expect(farOnly.scene.modelsDrawn.lightGroups).toEqual([far]);
    expect(Math.max(...mean(dark.rgb))).toBeLessThan(4);
    expect(mean(farOnly.rgb)[0]).toBeGreaterThan(40);
    expect(mean(lit.rgb)[0]).toBeGreaterThan(mean(farOnly.rgb)[0] + 5);
    // The normal map: the sheet whose surface leans towards the far light is brighter under it than the one that faces straight out.
    const leaning = await drawn({ [MODEL_WORD.key]: file('leaning'), [MODEL_WORD.far]: far });
    expect(mean(leaning.rgb)[0]).toBeGreaterThan(mean(farOnly.rgb)[0] + 10);
    // The same picture on a fresh load, byte for byte: a still waits for the model's file.
    const again = await drawn({ [MODEL_WORD.key]: file('straight'), [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome });
    expect(again.rgb.equals(lit.rgb)).toBe(true);
    // A look of the model's part counts its own pixels: about as many as the picture changed by (one sample against the tier's).
    const looked = await drawn({ [MODEL_WORD.key]: file('straight'), [MODEL_WORD.far]: far, part: SMALL_MODEL.part });
    // A built part is in the list as a stand-in is: the record names it, with no stand-in piece and its one model.
    expect(looked.record.part).toMatchObject({ id: SMALL_MODEL.part, inList: true, pieces: 0, standIn: false, models: 1 });
    expect(looked.record.look).toBeUndefined();
    expect(Math.abs(looked.record.part.ownPixels - changed.length)).toBeLessThan(changed.length / 10);
    // And a look is of a built part as of a stand-in: with the mark of a look the camera is turned to the middle of the
    // model as it is drawn, which is the place the list gives the sheet, and brought to where its ball fills the picture.
    const turnedTo = await drawn({ [MODEL_WORD.key]: file('straight'), [MODEL_WORD.far]: far, [PART_WORD]: SMALL_MODEL.part, [LOOK_WORD]: LOOK_MARK });
    expect(turnedTo.record.part).toMatchObject({ id: SMALL_MODEL.part, inList: true, standIn: false, models: 1 });
    expect(turnedTo.record.look).toMatchObject({ part: SMALL_MODEL.part, drawn: true, turned: true, moved: true });
    for (const i of [0, 1, 2]) expect(turnedTo.record.look.middle[i]).toBeCloseTo(SMALL_MODEL.at[i], 6);
    const lookLine = turnedTo.record.look.middle.map((v, i) => v - turnedTo.record.drawnFrom.p[i]);
    const [qx, qy, qz, qw] = turnedTo.record.drawnFrom.q;
    const ahead = [-2 * (qx * qz + qw * qy), -2 * (qy * qz - qw * qx), -(1 - 2 * (qx * qx + qy * qy))];
    expect((ahead[0] * lookLine[0] + ahead[1] * lookLine[1] + ahead[2] * lookLine[2]) / Math.hypot(...lookLine)).toBeCloseTo(1, 9);
    expect(Math.hypot(...lookLine)).toBeCloseTo(turnedTo.record.look.radiusM / Math.sin((turnedTo.record.drawnFrom.viewHeightDegrees * Math.PI) / 360), 6);
    expect(turnedTo.record.part.ownPixels).toBeGreaterThan(looked.record.part.ownPixels);
    expect(turnedTo.record.part.ownPixels).toBeLessThan(turnedTo.record.part.ofPixels);
    // A file that is not there, and a path that is no model's: said, with the reason, and the world is drawn without it.
    const missing = await drawn({ [MODEL_WORD.key]: file('none'), [MODEL_WORD.far]: far });
    expect(missing.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 0, loading: 0, failed: [{ file: file('none'), why: expect.stringMatching(/404/) }] });
    expect(missing.rgb.equals(bare.rgb)).toBe(true);
    // The record of that still names the model left out, with the reason; and so does the record of a frame of a take.
    expect(missing.record.modelsLeftOut).toEqual([{ file: file('none'), why: expect.stringMatching(/404/) }]);
    expect(lit.record.modelsLeftOut).toEqual([]);
    const framed = await worldPage({ [MODEL_WORD.key]: file('none'), [MODEL_WORD.far]: far });
    const frame = await framed.page.evaluate(async (take) => {
      await window.showcase.loadTake(take);
      return window.showcase.frame(0);
    }, TAKE);
    expect(frame.kind).toBe('frame');
    expect(frame.modelsLeftOut).toEqual(missing.record.modelsLeftOut);
    // The record of a still carries the list its picture was drawn from, with the one word that says which state the
    // list is of (src/capture/record-list.ts): the built part is a row of it with its one model and no ball, and is
    // no stand-in part. The record of a frame of a take says by the same word that its list is of the page as it
    // opened, and carries none.
    expect(looked.record.listOf).toBe('draw');
    expect(looked.record.partsOfList.find((row) => row.part === SMALL_MODEL.part)).toMatchObject({ pieces: 0, models: 1, flaggedModels: 0, sheets: 0 });
    expect(looked.record.partsOfList.every((row) => !('ball' in row))).toBe(true);
    expect(looked.record.standIns.map((row) => row.part)).not.toContain(SMALL_MODEL.part);
    expect(frame.listOf).toBe('opening');
    expect(frame.standIns).toBeUndefined();
    expect(frame.partsOfList).toBeUndefined();
    // A frame tells the stand-in parts of its own list in one object of its own word, held by two sums (standInsOfDraw).
    expect(frame.standInsOfDraw).toMatchObject({ listOf: 'draw', sha256: expect.stringMatching(/^[0-9a-f]{64}$/), openingSha256: expect.stringMatching(/^[0-9a-f]{64}$/) });
    // A body in parts: a file of two nodes, each resting away from the file's origin and one of them turned. A thing that
    // names a node draws that node alone at its pose, the rest place in the file unread: the very picture of
    // the one sheet. A thing that names none draws the whole file, with or without a piece, which is a label of
    // the scene's own and names nothing in the file; a node the file lacks is said.
    writeFileSync(join(dirs.light, folder, `parts${MODEL_ENDING}`), sheetGlb({ colour, normal: [0, 0, 1], nodes: [{ name: 'piece-0', at: [0.6, 0.4, 0], turn: [0, Math.SQRT1_2, 0, Math.SQRT1_2] }, { name: 'piece.1 of two', at: [-0.3, -0.5, 0.2] }] }));
    const lights = { [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome };
    for (const piece of ['piece-0', 'piece.1 of two']) {
      const one = await drawn({ [MODEL_WORD.key]: file('parts'), [MODEL_WORD.node]: piece, ...(piece === 'piece-0' ? { [MODEL_WORD.piece]: 'left' } : {}), ...lights });
      expect(one.scene.modelsDrawn, piece).toMatchObject({ named: 1, drawn: 1, failed: [] });
      expect(one.record.drawCalls, piece).toBe(bare.record.drawCalls + 1);
      expect(one.rgb.equals(lit.rgb), piece).toBe(true);
    }
    const whole = await drawn({ [MODEL_WORD.key]: file('parts'), ...lights });
    expect(whole.record.drawCalls).toBe(bare.record.drawCalls + 2);
    expect(whole.rgb.equals(lit.rgb)).toBe(false);
    const labelled = await drawn({ [MODEL_WORD.key]: file('parts'), [MODEL_WORD.piece]: 'piece-0', ...lights });
    expect(labelled.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 1, failed: [] });
    expect(labelled.rgb.equals(whole.rgb)).toBe(true);
    const lacking = await drawn({ [MODEL_WORD.key]: file('parts'), [MODEL_WORD.node]: 'piece-9', ...lights });
    expect(lacking.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 0, failed: [{ file: file('parts'), node: 'piece-9', why: 'it holds no node named "piece-9"' }] });
    expect(lacking.rgb.equals(bare.rgb)).toBe(true);
    // The colours a file gives its corners are the look's masks, never a colour: a sheet with a red mask and no look on it is the very picture of the plain sheet.
    writeFileSync(join(dirs.light, folder, `masked${MODEL_ENDING}`), sheetGlb({ colour, normal: [0, 0, 1], mask: [1, 0, 0] }));
    const masked = await drawn({ [MODEL_WORD.key]: file('masked'), ...lights });
    expect(masked.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 1, failed: [] });
    expect(masked.rgb.equals(lit.rgb)).toBe(true);
    const outside = await drawn({ [MODEL_WORD.key]: `${folder}/straight${MODEL_ENDING}`, [MODEL_WORD.far]: far });
    expect(outside.scene.modelsDrawn.failed).toEqual([{ file: `${folder}/straight${MODEL_ENDING}`, why: expect.stringMatching(new RegExp(`under ${PUBLIC_DIR}/`)) }]);
    expect(outside.rgb.equals(bare.rgb)).toBe(true);
  });

  test('a built model with a skin is drawn with it: at rest the picture of the same shape with no skeleton, bent where a bone is set by its name, the same frame for the same tick in any order', async () => {
    const { stripGlb, STRIP } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { SMALL_MODEL, MODEL_WORD, BONE_WITH_TICK } = await import('./small-world/small-world.ts');
    const { LOOK_WORD, LOOK_SEEN, DRESS } = await import('./small-world/small-look.ts');
    const folder = 'models-of-the-tests';
    mkdirSync(join(dirs.light, folder), { recursive: true });
    const colour = [0.2, 0.6, 0.9];
    const mask = [0.5, 0.25, 1];
    writeFileSync(join(dirs.light, folder, `skinned${MODEL_ENDING}`), stripGlb({ colour, mask }));
    writeFileSync(join(dirs.light, folder, `unskinned${MODEL_ENDING}`), stripGlb({ colour, skin: false }));
    const file = (name) => `${PUBLIC_DIR}/${folder}/${name}${MODEL_ENDING}`;
    const [far, dome] = CONFIG.look.lightGroups;
    const lights = { [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome };
    const [, tip] = STRIP.bones;
    // The still of the first view, or the frames of a resting take in the order given, each from one fresh page.
    const drawn = async (query, frames = null) => {
      const { page } = await worldPage(query);
      const got = await page.evaluate(async ({ view, frames, preset, seen }) => {
        const out = [];
        if (frames === null) {
          const record = await window.showcase.still(view);
          out.push({ record, base64: window.showcase.pixels().base64 });
        } else {
          await window.showcase.loadTake({ preset, frames: Math.max(...frames) + 1, inputs: [] });
          for (const index of frames) {
            const record = await window.showcase.frame(index);
            out.push({ record, base64: window.showcase.pixels().base64 });
          }
        }
        return { out, scene: window.showcase.info().scene, seen: window[seen] ?? null };
      }, { view: Object.keys(CONFIG.views)[0], frames, preset: START_PRESET, seen: LOOK_SEEN });
      // One page at a time: each is closed once its pictures are taken.
      await done(page);
      const all = got.out.map((one) => ({ ...one, rgb: Buffer.from(one.base64, 'base64') }));
      return { ...all[0], all, scene: got.scene, seen: got.seen };
    };
    const count = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 3) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n += 1; return n; };
    const bare = await drawn({});
    const plain = await drawn({ [MODEL_WORD.key]: file('unskinned'), ...lights });
    expect(count(plain.rgb, bare.rgb)).toBeGreaterThan(500);
    // At rest a skinned strip stands where the thing's pose puts it: the very picture of the same shape with no skeleton.
    const rest = await drawn({ [MODEL_WORD.key]: file('skinned'), ...lights });
    expect(rest.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 1, failed: [] });
    expect(rest.rgb.equals(plain.rgb)).toBe(true);
    // A bone set by its name bends the strip: its upper edge swings about the strip's middle, and the lower half stays.
    const bent = await drawn({ [MODEL_WORD.key]: file('skinned'), [MODEL_WORD.bones]: `${tip}:90`, ...lights });
    expect(bent.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 1, failed: [] });
    expect(count(bent.rgb, rest.rgb)).toBeGreaterThan(300);
    expect(count(bent.rgb, bare.rgb)).toBeGreaterThan(500);
    const straight = await drawn({ [MODEL_WORD.key]: file('skinned'), [MODEL_WORD.bones]: `${tip}:0`, ...lights });
    expect(straight.rgb.equals(rest.rgb)).toBe(true);
    // A bone the skeleton does not hold, and a bone of a file with no skin: not drawn, and said.
    const lacking = await drawn({ [MODEL_WORD.key]: file('skinned'), [MODEL_WORD.bones]: 'elbow:90', ...lights });
    expect(lacking.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 0, failed: [{ file: file('skinned'), why: 'its skeleton holds no bone named "elbow"' }] });
    expect(lacking.rgb.equals(bare.rgb)).toBe(true);
    const boneless = await drawn({ [MODEL_WORD.key]: file('unskinned'), [MODEL_WORD.bones]: `${tip}:90`, ...lights });
    expect(boneless.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 0, failed: [{ file: file('unskinned'), why: `it carries no skin, and the thing sets the bone "${tip}"` }] });
    expect(boneless.rgb.equals(bare.rgb)).toBe(true);
    // The tick alone bends it: a frame is the same bytes alone, in a run and out of order, and a bone the list
    // leaves out is back at its rest whatever was drawn before.
    const byTick = { [MODEL_WORD.key]: file('skinned'), [MODEL_WORD.bones]: `${tip}:${BONE_WITH_TICK}`, ...lights };
    const run = await drawn(byTick, [0, 4, 8]);
    const back = await drawn(byTick, [8, 4, 0]);
    const alone = await drawn(byTick, [4]);
    expect(run.all[1].record.tick).toBeGreaterThan(0);
    expect(count(run.all[0].rgb, run.all[1].rgb)).toBeGreaterThan(50);
    expect(count(run.all[1].rgb, run.all[2].rgb)).toBeGreaterThan(50);
    [0, 1, 2].forEach((i) => expect(back.all[2 - i].rgb.equals(run.all[i].rgb), `frame ${i * 4}`).toBe(true));
    expect(alone.rgb.equals(run.all[1].rgb)).toBe(true);
    // The look dresses a skinned model as any other: by the material name of the file, with the masks on its shapes, and it bends in the look's material.
    const painted = await drawn({ [MODEL_WORD.key]: file('skinned'), [MODEL_WORD.bones]: `${tip}:90`, [LOOK_WORD.dress]: DRESS.paint });
    expect(painted.seen.dressed).toEqual([{ part: SMALL_MODEL.part, materials: ['sheet'], userData: expect.objectContaining({ part: SMALL_MODEL.part, standIn: false }), mask: [...mask, 1] }]);
    expect(count(painted.rgb, bare.rgb)).toBe(count(bent.rgb, bare.rgb));
    expect(count(painted.rgb, bent.rgb)).toBeGreaterThan(500);
  });

  test('a still of a judged view is drawn from the view\'s own camera, as the layout carries it; a view with none stays at the walker\'s eyes', async () => {
    const { viewCameras } = await import('../../src/build/view-cameras.ts');
    const { VIEW_CAMERAS } = await import('./small-world/small-world.ts');
    const layout = JSON.parse(readFileSync(rootPath(...CONFIG.world.layout.path.split('/')), 'utf8'));
    const { cameras } = viewCameras(CONFIG, layout);
    const [judged, other] = Object.keys(cameras);
    const plain = Object.keys(CONFIG.views).find((view) => !cameras[view]);
    expect(judged && other && plain).toBeTruthy();
    // The stills of some views in their order, and after them the first frame of a take that starts at the start.
    const stills = async (query, views) => {
      const { page } = await worldPage(query);
      return page.evaluate(async ({ views, preset }) => {
        const out = [];
        for (const view of views) {
          const record = await window.showcase.still(view);
          out.push({ record, camera: record.drawnFrom, base64: window.showcase.pixels().base64 });
        }
        await window.showcase.loadTake({ preset, frames: 2, inputs: [] });
        await window.showcase.frame(0);
        out.push({ base64: window.showcase.pixels().base64 });
        return out;
      }, { views, preset: START_PRESET });
    };
    const [before, first, second, after] = await stills({ [VIEW_CAMERAS]: '1' }, [plain, judged, other, plain]);
    const [, , frameAfterJudged] = await stills({ [VIEW_CAMERAS]: '1' }, [plain, judged]);
    // The way the drawer's camera looks: its own -z, turned by the quaternion it has.
    const ahead = ([x, y, z, w]) => [-2 * (x * z + w * y), -2 * (y * z - w * x), -(1 - 2 * (x * x + y * y))];
    for (const [view, got] of [[judged, first], [other, second]]) {
      const camera = cameras[view];
      // The record names the camera of the layout, and the drawer stood there, looked at its point and had its height of view.
      expect(got.record.camera).toEqual(camera);
      expect(got.record.note).toContain(`the camera of ${camera.key}`);
      camera.p.forEach((n, i) => expect(got.camera.p[i]).toBeCloseTo(n, 5));
      const way = camera.lookAt.map((n, i) => n - camera.p[i]);
      const length = Math.hypot(...way);
      ahead(got.camera.q).forEach((n, i) => expect(n).toBeCloseTo(way[i] / length, 5));
      expect(got.camera.viewHeightDegrees).toBeCloseTo(camera.vfovDeg, 5);
    }
    expect(first.base64).not.toBe(before.base64);
    // A view with no camera in the layout is seen from the walker's eyes, at the width of view of the config, before and after.
    expect(before.record.camera).toBeNull();
    expect(before.record.note).toContain('from the walker\'s eyes');
    expect(after.base64).toBe(before.base64);
    expect(after.camera).toEqual(before.camera);
    expect(Math.abs(before.camera.viewHeightDegrees - cameras[judged].vfovDeg)).toBeGreaterThan(0.01);
    // Where the build hands the seam no cameras, the judged view is seen from the walker's eyes too.
    const [bare, frameOfBare] = await stills({}, [judged]);
    // And a frame of a take that follows a judged still is seen from the walker's eyes: the camera is the still's alone.
    expect(frameAfterJudged.base64).toBe(frameOfBare.base64);
    expect(frameAfterJudged.base64).not.toBe(first.base64);
    expect(bare.record.camera).toBeNull();
    expect(bare.base64).toBe(before.base64);
    expect(bare.camera).toEqual(before.camera);
  });

  test('a still that sits beside a picture is drawn without what the hands\' folder hands in, and its record names it; every other still and a frame of a take hold it as before', async () => {
    const { HANDS_OUT_OF, WAITS_WORD } = await import('./small-world/small-world.ts');
    const [view, other] = Object.keys(CONFIG.views);
    // The still of the view, of another view and of the view again, and after them the first frame of a take.
    const drawn = async (query) => {
      const { page } = await worldPage(query);
      return page.evaluate(async ({ views, preset }) => {
        const s = window.showcase;
        const out = [];
        for (const view of views) {
          const record = await s.still(view);
          out.push({ record, base64: s.pixels().base64 });
        }
        await s.loadTake({ preset, frames: 2, inputs: [] });
        const record = await s.frame(0);
        out.push({ record, base64: s.pixels().base64 });
        return out;
      }, { views: [view, other, view], preset: START_PRESET });
    };
    // The small rig stands in for the hands: the seam is told its slot is theirs, as the site tells it of the hands' folder.
    const rig = { [RIG_WORD.key]: RIG_WORD.untold };
    const [without, others, again, frame] = await drawn({ ...rig, [HANDS_OUT_OF]: view });
    const [held, othersHeld, , frameHeld] = await drawn(rig);
    const [bare] = await drawn({});
    // The rig shows in the view where nothing leaves it out.
    expect(held.base64).not.toBe(bare.base64);
    expect(held.record.handsLeftOut).toBeNull();
    // The still beside a picture holds nothing of it: the same bytes as a page on which no such thing stands.
    expect(without.base64).toBe(bare.base64);
    expect(without.record.handsLeftOut).toEqual({ parts: [SMALL_RIG.part], words: 0, waiting: [], why: expect.stringMatching(/sits beside a picture[\s\S]*hands, the tools and the messages are not drawn[\s\S]*own light is/) });
    expect(again.base64).toBe(without.base64);
    expect(again.record.handsLeftOut).toEqual(without.record.handsLeftOut);
    // Every other view and the frames of a take hold it as before, also right after such a still.
    expect(others.base64).toBe(othersHeld.base64);
    expect(others.record.handsLeftOut).toBeNull();
    expect(frame.base64).toBe(frameHeld.base64);
    expect(frame.base64).not.toBe(bare.base64);
    expect(frame.record.handsLeftOut).toBeUndefined();
    // What the hands' folder says is not on the walker (the contract's `waiting`: a tool on its post, on its hook,
    // lying) stays in the still beside a picture, as the picture shows it there, and the record names it as waiting.
    const [waits] = await drawn({ ...rig, [HANDS_OUT_OF]: view, [WAITS_WORD]: '1' });
    expect(waits.base64).toBe(held.base64);
    expect(waits.record.handsLeftOut).toMatchObject({ parts: [], words: 0, waiting: [SMALL_RIG.part] });
  });

  test('a still beside no picture whose view names a place is the eyes of a walker who stands there, with the hands\' things and the light as they are on him; every other still and a frame of a take stay as they were', async () => {
    const { CARRIED_WORD, CARRIED_AT, carriedBy, STANDS_WORD, VIEW_PLACE } = await import('./small-world/small-world.ts');
    const { headingOf } = await import('../../src/walk/geometry.ts');
    const [view, other] = Object.keys(CONFIG.views);
    const drawn = async (query, views = [view, other, view]) => {
      const { page } = await worldPage(query);
      return page.evaluate(async ({ views, preset }) => {
        const s = window.showcase;
        const out = [];
        for (const view of views) {
          const record = await s.still(view);
          out.push({ record, base64: s.pixels().base64 });
        }
        await s.loadTake({ preset, frames: 2, inputs: [] });
        const record = await s.frame(0);
        out.push({ record, base64: s.pixels().base64 });
        return out;
      }, { views, preset: START_PRESET });
    };
    // The small rig stands in for the hands' folder: it knows `stand`, and hands in the place of a light.
    const rig = { [RIG_WORD.key]: RIG_WORD.untold, [CARRIED_WORD.key]: CARRIED_WORD.lit, [STANDS_WORD]: '1' };
    const at = [1, -1];
    const [placed, others, again, frame] = await drawn({ ...rig, [VIEW_PLACE]: `${view}:${at.join(':')}` });
    const [held, othersHeld, , frameHeld] = await drawn(rig);
    // Without a place the still is the walker's own eyes, and its record names no place.
    expect('place' in held.record).toBe(false);
    expect(held.record.carriedLight.at).toEqual(CARRIED_AT);
    // With it, the eyes are a walker's at the place: at the config's eye height over the floor there, facing as the state's walker does.
    const { standing, feet } = placed.record.place;
    expect([standing.x, standing.z]).toEqual(at);
    expect(feet[0]).toBe(at[0]);
    expect(feet[2]).toBe(at[1]);
    expect(placed.record.drawnFrom.p[0]).toBeCloseTo(at[0], 9);
    expect(placed.record.drawnFrom.p[1]).toBeCloseTo(feet[1] + CONFIG.walk.eyeHeightM, 9);
    expect(placed.record.drawnFrom.p[2]).toBeCloseTo(at[1], 9);
    expect(placed.record.note).toMatch(/From the eyes of a walker who stands at the view's place[\s\S]*the hands, the tools and the light are his/);
    expect(placed.base64).not.toBe(held.base64);
    // The hands' light is where their part has it on him: the lantern that is seen, not where the state has it.
    expect(placed.record.carriedLight).toEqual({ at: carriedBy(standing), from: expect.stringMatching(/walker standing at the view's place/) });
    // And their things are on him: a page whose rig knows no `stand` keeps its box where the state has it, and draws other bytes from the same place.
    const { [STANDS_WORD]: _, ...knowsNone } = rig;
    const [unmoved] = await drawn({ ...knowsNone, [VIEW_PLACE]: `${view}:${at.join(':')}` }, [view]);
    expect(unmoved.record.place.standing).toEqual(standing);
    expect(unmoved.record.carriedLight.at).toEqual(CARRIED_AT);
    expect(unmoved.base64).not.toBe(placed.base64);
    // The same still twice is the same bytes; every other view and the frames of a take are as they were, right after it too.
    expect(again.base64).toBe(placed.base64);
    expect(again.record.place).toEqual(placed.record.place);
    expect(others.base64).toBe(othersHeld.base64);
    expect('place' in others.record).toBe(false);
    expect(frame.base64).toBe(frameHeld.base64);
    expect('place' in frame.record).toBe(false);
    // A place may name a point to look at: he faces it in plan, and the eyes are turned to it.
    const point = [-0.9, 0.45, -3];
    const [looking] = await drawn({ ...rig, [VIEW_PLACE]: `${view}:${at.join(':')}:${point.join(':')}` }, [view]);
    expect(looking.record.place.lookAt).toEqual(point);
    expect(looking.record.place.standing.yawDeg).toBeCloseTo(headingOf(point[0] - at[0], point[2] - at[1]), 9);
    expect(looking.record.drawnFrom.p[1]).toBeCloseTo(feet[1] + CONFIG.walk.eyeHeightM, 9);
    expect(looking.base64).not.toBe(placed.base64);
    // No still is taken from where nobody could stand.
    const { page } = await worldPage({ ...rig, [VIEW_PLACE]: `${view}:30:30` });
    await expect(page.evaluate((v) => window.showcase.still(v), view)).rejects.toThrow(/No floor lies under the place the still is taken from \(x 30, z 30\)/);
  });

  test('a still beside no picture whose view names a folder\'s own unit shows that folder\'s things held up, where its drawing knows how, and its record says so; every other still and a frame of a take stay as they were', async () => {
    const { CARRIED_WORD, CARRIED_AT, carriedBy, HOLDS_WORD, HELD_AT, OWN_VIEW } = await import('./small-world/small-world.ts');
    const [view, other] = Object.keys(CONFIG.views);
    const [unit] = Object.keys(CONFIG.units);
    const drawn = async (query, views = [view, other, view]) => {
      const { page } = await worldPage(query);
      return page.evaluate(async ({ views, preset }) => {
        const s = window.showcase;
        const out = [];
        for (const view of views) {
          const record = await s.still(view);
          out.push({ record, base64: s.pixels().base64 });
        }
        await s.loadTake({ preset, frames: 2, inputs: [] });
        const record = await s.frame(0);
        out.push({ record, base64: s.pixels().base64 });
        return out;
      }, { views, preset: START_PRESET });
    };
    // The small rig stands in for the hands' folder: it knows `heldUp`, and hands in the place of a light.
    const rig = { [RIG_WORD.key]: RIG_WORD.untold, [CARRIED_WORD.key]: CARRIED_WORD.lit, [HOLDS_WORD]: '1' };
    const [shown, others, again, frame] = await drawn({ ...rig, [OWN_VIEW]: view });
    const [plain, othersPlain, , framePlain] = await drawn(rig);
    // A page that is told of no view of the rig's own draws it as the state has it, and its record has no such field.
    expect('heldUp' in plain.record).toBe(false);
    expect(plain.record.carriedLight.at).toEqual(CARRIED_AT);
    // In the still of its own view the rig's part is the one its drawing gives as held up: its box and its light are there, and the record names the slot, the unit and why.
    expect(shown.record.heldUp).toEqual({ slots: [SMALL_RIG.slot], unit, why: expect.stringMatching(/held up into the walker's own view/) });
    expect(shown.record.carriedLight).toEqual({ at: carriedBy(HELD_AT), from: expect.stringMatching(/held up into the walker's own view/) });
    expect(plain.record.carriedLight.from).not.toMatch(/held up/);
    expect(shown.base64).not.toBe(plain.base64);
    expect(shown.record.tick).toBe(plain.record.tick);
    // A rig that knows no `heldUp` is drawn as the state has it in its own view too: the same bytes, no field.
    const { [HOLDS_WORD]: _, ...knowsNone } = rig;
    const [unmoved] = await drawn({ ...knowsNone, [OWN_VIEW]: view }, [view]);
    expect('heldUp' in unmoved.record).toBe(false);
    expect(unmoved.record.carriedLight.at).toEqual(CARRIED_AT);
    expect(unmoved.base64).toBe(plain.base64);
    // The same still twice is the same bytes; every other view and the frames of a take are as they were, right after it too.
    expect(again.base64).toBe(shown.base64);
    expect(again.record.heldUp).toEqual(shown.record.heldUp);
    expect(others.base64).toBe(othersPlain.base64);
    expect('heldUp' in others.record).toBe(false);
    expect(frame.base64).toBe(framePlain.base64);
    expect('heldUp' in frame.record).toBe(false);
  });

  test('the light the walker carries: a seam whose folders hand none in gives a picture without the field and asks its look as before; where a folder hands one in, the look is handed its place, from the state in a frame and in a still that holds the hands, and in a still that sits beside a picture on a walker standing at the camera\'s place in plan', async () => {
    const { sheetGlb } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { viewCameras } = await import('../../src/build/view-cameras.ts');
    const { eyesLookingAt } = await import('../../src/core/view-camera.ts');
    const { yawOf } = await import('../../src/walk/geometry.ts');
    const { HANDS_OUT_OF, CARRIED_WORD, CARRIED_AT, carriedOn, MODEL_WORD, VIEW_CAMERAS } = await import('./small-world/small-world.ts');
    const { LOOK_WORD, LOOK_SEEN } = await import('./small-world/small-look.ts');
    const folder = 'models-of-the-tests';
    mkdirSync(join(dirs.light, folder), { recursive: true });
    writeFileSync(join(dirs.light, folder, `carried${MODEL_ENDING}`), sheetGlb({ colour: [0.9, 0.5, 0.1], normal: [0, 0, 1] }));
    const [view, other] = Object.keys(CONFIG.views);
    // A sheet that only a light can show, the flame of the small look by its group, and the small rig in the hands' place.
    const lit = { [MODEL_WORD.key]: `${PUBLIC_DIR}/${folder}/carried${MODEL_ENDING}`, [LOOK_WORD.point]: CONFIG.look.lightGroups[3], [RIG_WORD.key]: RIG_WORD.untold };
    // The still of the view and of another view, and after them the first frame of a take; after each, what the look was handed.
    const drawn = async (query) => {
      const { page } = await worldPage({ ...lit, ...query });
      return page.evaluate(async ({ views, preset, seen }) => {
        const s = window.showcase;
        const out = [];
        for (const view of views) {
          const record = await s.still(view);
          out.push({ record, base64: s.pixels().base64, seen: { ...window[seen] } });
        }
        await s.loadTake({ preset, frames: 2, inputs: [] });
        const record = await s.frame(0);
        out.push({ record, base64: s.pixels().base64, seen: { ...window[seen] } });
        return out;
      }, { views: [view, other], preset: START_PRESET, seen: LOOK_SEEN });
    };
    const rgb = (one) => Buffer.from(one.base64, 'base64');
    const mean = (bytes, of) => {
      let sum = 0;
      let all = 0;
      for (let i = 0; i < bytes.length; i += 3) if (of(i)) { all += 1; sum += bytes[i]; }
      return all === 0 ? 0 : sum / all;
    };
    // No folder hands a carried light in: the record has no such field, and the look is asked with the tick and the world alone.
    const asToday = await drawn({});
    for (const one of asToday) {
      expect('carriedLight' in one.record).toBe(false);
      expect(one.seen.lightsHanded).toBe(2);
      expect(one.seen.carried).toBe('none');
    }
    const asTodayOut = await drawn({ [HANDS_OUT_OF]: view });
    expect('carriedLight' in asTodayOut[0].record).toBe(false);
    expect(asTodayOut[0].seen.lightsHanded).toBe(2);
    // The rig hands one in, at the place where the small look's own flame stands: the look is handed that place, and the bytes are the same.
    const carried = await drawn({ [CARRIED_WORD.key]: CARRIED_WORD.lit });
    carried.forEach((one, i) => {
      expect(one.seen.lightsHanded).toBe(3);
      expect(one.seen.carried).toEqual(CARRIED_AT);
      expect(one.base64).toBe(asToday[i].base64);
    });
    expect(carried[0].record.carriedLight).toEqual({ at: CARRIED_AT, from: expect.stringMatching(/state/) });
    expect(carried[1].record.carriedLight).toEqual(carried[0].record.carriedLight);
    // In the still beside a picture it rides on a walker whose eyes are where the still is drawn from: here the walker's own eyes.
    const [out, othersOut, frameOut] = await drawn({ [CARRIED_WORD.key]: CARRIED_WORD.lit, [HANDS_OUT_OF]: view });
    const { standing } = out.record.carriedLight;
    expect(standing).toEqual({ x: out.record.drawnFrom.p[0], z: out.record.drawnFrom.p[2], yawDeg: expect.any(Number), eyesY: out.record.drawnFrom.p[1] });
    expect(out.record.carriedLight).toEqual({ at: expect.any(Array), from: expect.stringMatching(/a walker whose eyes are at the camera/), standing, by: 'eyes' });
    // His eyes are at the walk's eye height over the floor he stands on: the place is the one the rig gives for a walker standing there.
    carriedOn(standing).forEach((n, i) => expect(out.record.carriedLight.at[i]).toBeCloseTo(n, 9));
    expect(out.seen.carried).toEqual(out.record.carriedLight.at);
    expect(out.record.carriedLight.at).not.toEqual(CARRIED_AT);
    // The sheet is lit from there and no longer from before it: where the two stills differ, the flame before the sheet was the brighter.
    const [near, far] = [rgb(asTodayOut[0]), rgb(out)];
    const moved = (i) => near[i] !== far[i] || near[i + 1] !== far[i + 1] || near[i + 2] !== far[i + 2];
    expect(mean(near, moved)).toBeGreaterThan(mean(far, moved) + 10);
    // Every other still and the frames of a take have it from the state, also right after such a still.
    expect(othersOut.record.carriedLight).toEqual({ at: CARRIED_AT, from: expect.stringMatching(/state/) });
    expect(othersOut.base64).toBe(asToday[1].base64);
    expect(frameOut.seen.carried).toEqual(CARRIED_AT);
    expect(frameOut.base64).toBe(asToday[2].base64);
    // None carried or lit: the look is handed null, and its flame is off.
    const [dark] = await drawn({ [CARRIED_WORD.key]: CARRIED_WORD.out });
    expect(dark.record.carriedLight).toEqual({ at: null, from: expect.stringMatching(/state/) });
    expect(dark.seen.lightsHanded).toBe(3);
    expect(dark.seen.carried).toBeNull();
    const [lightless, lighted] = [rgb(dark), rgb(asToday[0])];
    const flame = (i) => lightless[i] !== lighted[i] || lightless[i + 1] !== lighted[i + 1] || lightless[i + 2] !== lighted[i + 2];
    expect(mean(lighted, flame)).toBeGreaterThan(mean(lightless, flame) + 10);
    // From the camera of a judged view, as the layout carries it: the walker stands at the camera's x and z and faces as it looks.
    const layout = JSON.parse(readFileSync(rootPath(...CONFIG.world.layout.path.split('/')), 'utf8'));
    const { cameras } = viewCameras(CONFIG, layout);
    const judged = Object.keys(cameras)[0];
    const { page } = await worldPage({ ...lit, [VIEW_CAMERAS]: '1', [CARRIED_WORD.key]: CARRIED_WORD.lit, [HANDS_OUT_OF]: judged });
    const record = await page.evaluate((still) => window.showcase.still(still), judged);
    const camera = cameras[judged];
    const stands = record.carriedLight.standing;
    expect([stands.x, stands.z]).toEqual([camera.p[0], camera.p[2]]);
    // The heading is worked out on the page: the same as here but for the last place of the number.
    expect(stands.yawDeg).toBeCloseTo(yawOf(eyesLookingAt(camera.p, camera.lookAt).q), 9);
    expect(Object.keys(stands).sort()).toEqual(['eyesY', 'x', 'yawDeg', 'z']);
    expect(stands.eyesY).toBe(camera.p[1]);
    // The camera is taken as his eyes: the light is as far under the camera as the rig holds it under the eyes of
    // a walker on a floor, whatever lies under the camera in plan (here no floor of the small world at all).
    const underEyes = out.record.drawnFrom.p[1] - carriedOn(standing)[1];
    expect(record.carriedLight.by).toBe('eyes');
    expect(record.carriedLight.at[0]).toBeCloseTo(camera.p[0], 9);
    expect(record.carriedLight.at[1]).toBeCloseTo(camera.p[1] - underEyes + (carriedOn(stands)[1] - carriedOn(standing)[1]), 9);
    expect(record.carriedLight.at[2]).toBeCloseTo(camera.p[2], 9);
    expect(record.handsLeftOut.parts).toEqual([SMALL_RIG.part]);
  });

  test('a still of a view that names a state is drawn of the world in that state: made anew from the state\'s preset, at its tick; the page\'s own run stands as it was after it; a state that cannot be reached stops the still', async () => {
    const { stripGlb, STRIP } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { MODEL_WORD, BONE_WITH_TICK, VIEW_STATE } = await import('./small-world/small-world.ts');
    const folder = join(...PUBLIC_DIR.split('/'), 'test-state');
    mkdirSync(join(dirs.light, folder), { recursive: true });
    writeFileSync(join(dirs.light, folder, `skinned${MODEL_ENDING}`), stripGlb({ colour: [0.2, 0.9, 0.3] }));
    const [far, dome] = CONFIG.look.lightGroups;
    // A strip whose second bone bends with the tick: a picture of it tells the tick it was drawn at.
    const strip = { [MODEL_WORD.key]: `${PUBLIC_DIR}/test-state/skinned${MODEL_ENDING}`, [MODEL_WORD.bones]: `${STRIP.bones[1]}:${BONE_WITH_TICK}`, [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome };
    const view = Object.keys(CONFIG.views)[0];
    const frameOfState = 3;
    const tick = frameOfState * CONFIG.clock.tickHz / CONFIG.clock.captureFps;
    expect(Number.isInteger(tick) && tick > 0).toBe(true);
    // On one fresh page: the first frame of a take, the still of the view, the same frame again, and the frame of the state's tick.
    const drawn = async (query) => {
      const { page } = await worldPage({ ...strip, ...query });
      return page.evaluate(async ({ view, preset, frameOfState }) => {
        const bytes = () => window.showcase.pixels().base64;
        await window.showcase.loadTake({ preset, frames: frameOfState + 1, inputs: [] });
        await window.showcase.frame(0);
        const before = bytes();
        const tickBefore = window.showcase.state().tick;
        let record = null;
        let refused = null;
        let still = null;
        try {
          record = await window.showcase.still(view);
          still = bytes();
        } catch (error) {
          refused = String(error.message);
        }
        const tickAfter = window.showcase.state().tick;
        await window.showcase.frame(0);
        const after = bytes();
        await window.showcase.frame(frameOfState);
        return { before, record, refused, still, after, later: bytes(), tickBefore, tickAfter };
      }, { view, preset: START_PRESET, frameOfState });
    };
    const stated = await drawn({ [VIEW_STATE]: `${view}:${START_PRESET}:${tick}` });
    // The still is the world at the state's tick, not at the page's: the very bytes of the take's frame at that tick.
    expect(stated.refused).toBeNull();
    expect(stated.record.state).toEqual({ preset: START_PRESET, tick });
    expect(stated.record.tick).toBe(tick);
    expect(stated.record.note).toContain(`the preset "${START_PRESET}" with the config's seed and no inputs, at tick ${tick}`);
    expect(stated.later).not.toBe(stated.before);
    expect(stated.still).toBe(stated.later);
    // And the page's own run is where it was: its tick, and its frame, the same bytes as before the still.
    expect(stated.tickBefore).toBe(0);
    expect(stated.tickAfter).toBe(0);
    expect(stated.after).toBe(stated.before);
    // A view that names no state is drawn of the world as it stands, and its record says so.
    const unstated = await drawn({});
    expect(unstated.record.state).toBeNull();
    expect(unstated.record.note).toContain('names no state');
    expect(unstated.still).toBe(unstated.before);
    expect(unstated.before).toBe(stated.before);
    // No still is drawn of another state in the place of one that cannot be reached.
    const nowhere = await drawn({ [VIEW_STATE]: `${view}:nowhere:${tick}` });
    expect(nowhere.record).toBeNull();
    expect(nowhere.refused).toMatch(/names the preset "nowhere" for its state, which is not a preset/);
    expect(nowhere.after).toBe(stated.before);
    const unread = await drawn({ [VIEW_STATE]: `${view}:${START_PRESET}:soon` });
    expect(unread.refused).toMatch(/The state of the view .* cannot be read: the tick of its `state` is null, no whole number of 0 or more/);
  });

  test('a still takes a tick in capture mode: the world of the view\'s state at the tick asked for in place of the state\'s, said in the record as a working still; the page\'s own run stands; a tick that is none, a word it does not know, and a view with no state are refused', async () => {
    const { stripGlb, STRIP } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { MODEL_WORD, BONE_WITH_TICK, VIEW_STATE } = await import('./small-world/small-world.ts');
    const folder = join(...PUBLIC_DIR.split('/'), 'test-state');
    mkdirSync(join(dirs.light, folder), { recursive: true });
    writeFileSync(join(dirs.light, folder, `skinned${MODEL_ENDING}`), stripGlb({ colour: [0.2, 0.9, 0.3] }));
    const [far, dome] = CONFIG.look.lightGroups;
    // A strip whose second bone bends with the tick: a picture of it tells the tick it was drawn at.
    const strip = { [MODEL_WORD.key]: `${PUBLIC_DIR}/test-state/skinned${MODEL_ENDING}`, [MODEL_WORD.bones]: `${STRIP.bones[1]}:${BONE_WITH_TICK}`, [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome };
    const view = Object.keys(CONFIG.views)[0];
    const frameOfState = 3;
    const frameAsked = 5;
    const perFrame = CONFIG.clock.tickHz / CONFIG.clock.captureFps;
    const tick = frameOfState * perFrame;
    const other = frameAsked * perFrame;
    expect(Number.isInteger(tick) && Number.isInteger(other) && other !== tick).toBe(true);
    const drawn = async (query, asks) => {
      const { page } = await worldPage({ ...strip, ...query });
      return page.evaluate(async ({ view, preset, frames, asks }) => {
        const bytes = () => window.showcase.pixels().base64;
        await window.showcase.loadTake({ preset, frames: Math.max(...frames) + 1, inputs: [] });
        const ofFrame = {};
        for (const frame of frames) {
          await window.showcase.frame(frame);
          ofFrame[frame] = bytes();
        }
        await window.showcase.frame(0);
        const answers = [];
        for (const at of asks) {
          try {
            const record = await window.showcase.still(view, ...(at === undefined ? [] : [at]));
            answers.push({ record: { tick: record.tick, state: record.state, tickAsked: record.tickAsked, ofState: record.ofState, note: record.note }, still: bytes(), tickAfter: window.showcase.state().tick });
          } catch (error) {
            answers.push({ refused: String(error.message), tickAfter: window.showcase.state().tick });
          }
        }
        await window.showcase.frame(0);
        return { ofFrame, answers, after: bytes() };
      }, { view, preset: START_PRESET, frames: [0, frameOfState, frameAsked], asks });
    };
    const got = await drawn({ [VIEW_STATE]: `${view}:${START_PRESET}:${tick}` }, [undefined, { tick: other }, { tick: 0 }, { tick }, {}, { tick: -1 }, { tick: 1.5 }, { tick: 'soon' }, { tick: other, frame: 2 }, null, [other]]);
    const [plain, asked, first, same, empty, under, between, word, strange, none, list] = got.answers;
    const frames = got.ofFrame;
    expect(new Set([frames[0], frames[frameOfState], frames[frameAsked]]).size).toBe(3);
    // With no tick, and with nothing in the braces, the still is the view's state, as before.
    for (const answer of [plain, empty]) {
      expect(answer.refused).toBeUndefined();
      expect(answer.record).toMatchObject({ tick, state: { preset: START_PRESET, tick }, tickAsked: null, ofState: true });
      expect(answer.still).toBe(frames[frameOfState]);
      expect(answer.record.note).not.toContain('working still');
    }
    // With a tick, it is the world from the state's preset at that tick: the very bytes of the take's frame there. The record keeps the view's state and says that this is not it.
    expect(asked.refused).toBeUndefined();
    expect(asked.record).toMatchObject({ tick: other, state: { preset: START_PRESET, tick }, tickAsked: other, ofState: false });
    expect(asked.still).toBe(frames[frameAsked]);
    expect(asked.record.note).toContain(`NOT the state the view names: the preset "${START_PRESET}" with the config's seed and no inputs, at tick ${other}, the tick asked for; the view's state is at tick ${tick}. A working still, never the view's judged one.`);
    expect(first.record).toMatchObject({ tick: 0, tickAsked: 0, ofState: false });
    expect(first.still).toBe(frames[0]);
    // The state's own tick, asked for by its number, is the state: the same bytes, and the record says both.
    expect(same.record).toMatchObject({ tick, tickAsked: tick, ofState: true });
    expect(same.still).toBe(frames[frameOfState]);
    expect(same.record.note).toContain('The world in the state the view names');
    // What is no tick, and a word the still does not know, are refused, and nothing is drawn of them.
    expect(under.refused).toMatch(/takes a whole number of 0 or more for the tick, and was given -1/);
    expect(between.refused).toMatch(/takes a whole number of 0 or more for the tick, and was given 1\.5/);
    expect(word.refused).toMatch(/takes a whole number of 0 or more for the tick, and was given soon/);
    expect(strange.refused).toMatch(/knows `tick` alone, and was given: frame/);
    expect(none.refused).toMatch(/takes `at` as \{ tick \}, or nothing/);
    expect(list.refused).toMatch(/takes `at` as \{ tick \}, or nothing/);
    // The page's own run stands where it was through all of it.
    for (const answer of got.answers) expect(answer.tickAfter).toBe(0);
    expect(got.after).toBe(frames[0]);
    // A view that names no state has no preset to take a tick of.
    const stateless = await drawn({}, [{ tick: other }]);
    expect(stateless.answers[0].refused).toMatch(/names no state: a tick is taken from the preset of a view's state/);
    // And a page that follows a clock keeps its own run.
    const live = await openAt({ mode: 'live', tier: 'rough', scene: 'world', ...strip, [VIEW_STATE]: `${view}:${START_PRESET}:${tick}` }, undefined, SIZE, 'light');
    const refused = await live.page.evaluate(async ({ view, other }) => {
      await window.showcase.ready;
      try {
        await window.showcase.still(view, { tick: other });
        return null;
      } catch (error) {
        return String(error.message);
      }
    }, { view, other });
    expect(refused).toMatch(/answers in capture mode only/);
  });
});

part('world.ships', 'the world on the page', () => {
  test('on the site as it ships, every view of the config that names a state is drawn in it, from its camera or, beside no picture, from a walker\'s eyes; the views the look sample is judged by are not blind: no one part fills most of their frame', async () => {
    // What "most of a frame" is here: a camera that stands behind one stand-in sees that part and little else.
    const MOST_OF_A_FRAME = 0.5;
    const stated = Object.entries(CONFIG.views).filter(([, described]) => described.state);
    // The views the look sample is judged by name one: its camera stands behind the vine curtain until the walker has cut it.
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    const judged = Object.entries(CONFIG.views).filter(([, described]) => described.unit === sample && CONFIG.keys[described.beside]).map(([name]) => name);
    for (const view of judged) expect(stated.map(([name]) => name), view).toContain(view);
    const { viewCameras } = await import('../../src/build/view-cameras.ts');
    const layoutCameras = viewCameras(CONFIG, JSON.parse(readFileSync(rootPath(...CONFIG.world.layout.path.split('/')), 'utf8'))).cameras;
    // In the view of the parts, where every part has one colour of its own and nothing is black but the empty frame.
    const { page, said } = await worldPage({ view: 'ids' }, 'shipped');
    const filled = [];
    for (const [view, described] of stated) {
      const got = await page.evaluate(async (view) => {
        const record = await window.showcase.still(view);
        return { record, base64: window.showcase.pixels().base64, tick: window.showcase.state().tick, preset: window.showcase.state().preset };
      }, view);
      expect(got.record.state, view).toEqual({ preset: described.state.preset, tick: described.state.tick });
      expect(got.record.tick, view).toBe(described.state.tick);
      // From the camera the layout carries for it; a view without one sits beside no picture and is a walker's eyes.
      if (layoutCameras[view]) expect(got.record.camera, view).not.toBeNull();
      else {
        expect(got.record.camera, view).toBeNull();
        expect(CONFIG.keys[described.beside], `${view}: a view beside a picture has a camera of the layout`).toBeUndefined();
      }
      // The page's own run is not moved by it.
      expect(got.tick, view).toBe(0);
      expect(got.preset, view).toBe(START_PRESET);
      const rgb = Buffer.from(got.base64, 'base64');
      const counted = new Map();
      for (let i = 0; i < rgb.length; i += 3) {
        const colour = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
        if (colour !== 0) counted.set(colour, (counted.get(colour) ?? 0) + 1);
      }
      const most = Math.max(...counted.values()) / (rgb.length / 3);
      expect(counted.size, view).toBeGreaterThan(0);
      // Held for the views the look sample is judged by, as before the other views named a state (the lead's
      // notes n2160 and n2205, Dec 4, 2026). Of every other view the test says, and does not hold, where one part
      // fills its frame: a walker's still may stand close before the one thing it shows (causeway.head), and a
      // camera of the layout that sees one part alone in its view's state is a finding for the lead, not a mend here.
      if (!judged.includes(view)) {
        if (counted.size <= 2 || most >= MOST_OF_A_FRAME) filled.push(`${view}: ${counted.size} part${counted.size === 1 ? '' : 's'} seen, the largest fills ${most.toFixed(3)} of the frame`);
        continue;
      }
      expect(counted.size, view).toBeGreaterThan(2);
      expect(most, `${view}: one part fills ${most} of the frame`).toBeLessThan(MOST_OF_A_FRAME);
    }
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    if (filled.length) console.log(`Views that name a state and in which one part fills the frame, in the view of the parts (said, not held):\n${filled.join('\n')}`);
  });

  test('on the site as it ships, the still of the landing keeps what waits on the hands\' post and names it: the machete, the lantern on its hook and the hook on the post stay in the still beside its picture, and what is on the walker is left out; where he carries the two things, they are left out and wait no more', async () => {
    // The lead's note n2160 (Dec 4, 2026, 12:30 AM MT, point 1a): what waits on the hands' post stays in the
    // landing's test, marked as waiting. The hands' `waiting` is on main since batch 20 (the lead's note n2310).
    const POST = ['hands.machete', 'hands.lantern', 'hands.postHook'];
    // The view the note names. Its state is the start with no inputs (the lead's note n2340, point 2: the boat at
    // its rest), so the walker has not acted in it and both things still wait on the post.
    const landing = 'landing.test';
    expect(CONFIG.keys[CONFIG.views[landing].beside]).toBeDefined();
    expect(CONFIG.views[landing].state?.preset ?? START_PRESET).toBe(START_PRESET);
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    const carried = Object.entries(CONFIG.views).find(([, described]) => described.unit === sample && CONFIG.keys[described.beside] && described.state)[0];
    const { page, said } = await worldPage({}, 'shipped');
    const record = (view) => page.evaluate(async (view) => (await window.showcase.still(view)).handsLeftOut, view);
    const first = await record(landing);
    expect(first.why).toMatch(/sits beside a picture/);
    for (const part of POST) expect(first.waiting, part).toContain(part);
    // Nothing is both left out and kept, and what is left out is on him: his hands, the sheath, the hook on his belt.
    for (const part of first.waiting) expect(first.parts, part).not.toContain(part);
    expect(first.parts.length).toBeGreaterThan(0);
    for (const part of POST) expect(first.parts, part).not.toContain(part);
    // Where he carries both, neither waits: they are of the hands and are left out of the still beside its picture.
    const later = await record(carried);
    for (const part of POST.slice(0, 2)) {
      expect(later.waiting, part).not.toContain(part);
      expect(later.parts, part).toContain(part);
    }
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    console.log(`What waits in the still of ${landing} on the site as it ships: ${first.waiting.join(', ')}; left out: ${first.parts.join(', ')}. In ${carried}: waiting ${later.waiting.join(', ') || 'nothing'}; left out: ${later.parts.join(', ')}.`);
  });

  test('on the site as it ships, a look is of the part it is given: with the two words `npm run look -- --part <id>` puts in the address, the still of the unit\'s view is drawn from that view\'s own camera turned to the part\'s middle, and with the part alone the view is whole', async () => {
    // kit/05-ARCHITECTURE.md, The helper commands: "`npm run look -- --part <id>` draws one look", and "A look is a
    // low-tier still that an agent draws to see what it is tuning". The tool (tools/lib/look-run.mjs) opens the page
    // with the part and the mark of a look and asks the still of the view <unit>.test.
    const [sample] = Object.entries(CONFIG.units).find(([, unit]) => unit.lookSample === true);
    const view = `${sample}.test`;
    expect(CONFIG.views[view], view).toBeDefined();
    const { viewCameras } = await import('../../src/build/view-cameras.ts');
    const camera = viewCameras(CONFIG, JSON.parse(readFileSync(rootPath(...CONFIG.world.layout.path.split('/')), 'utf8'))).cameras[view];
    expect(camera, `${view}: the layout carries its camera`).toBeDefined();
    const draw = async (query) => {
      const { page, said } = await worldPage(query, 'shipped');
      const got = await page.evaluate(async (v) => {
        const record = await window.showcase.still(v);
        return { record, parts: window.showcase.testscene.parts() };
      }, view);
      // One page of the whole world at a time: its lines are taken and it is closed before the next is opened.
      // MEASURED Dec 6, 2026 on this test alone: with the three pages (bare, the part, the part's look) left open
      // together the browser's graphics process held 3127 MB and the machine had 1849 MB left; closed one by one,
      // 1243 MB and 4898 MB. A machine with less to give takes a context away from an older page (the browser's own
      // console line "CONTEXT_LOST_WEBGL: loseContext: context lost"), which no line of the page calls for.
      const lines = [...said];
      await done(page);
      return { ...got, said: lines };
    };
    const along = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (v) => v.map((x) => x / Math.hypot(...v));
    const turned = ([x, y, z, w], [vx, vy, vz]) => {
      const [tx, ty, tz] = [2 * (y * vz - z * vy), 2 * (z * vx - x * vz), 2 * (x * vy - y * vx)];
      return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
    };
    const bare = await draw({});
    expect(bare.record.look).toBeUndefined();
    expect(bare.record.part).toBeUndefined();
    // The parts, taken by code and not by a name, from the list as it stands at the view's state: a unit's stand-ins
    // leave as it is built, so the test rests on neither kind. Of the unit's parts, stand-in or built, those whose
    // ball as it is drawn (src/core/standins.ts, partsOfList) lies before the view's camera, off its axis and far
    // enough to be brought nearer: a camera that is turned to such a part is plainly turned.
    const axis = unit(camera.lookAt.map((v, i) => v - camera.p[i]));
    const halfHeight = (camera.vfovDeg * Math.PI) / 360;
    const half = Math.min(halfHeight, Math.atan(Math.tan(halfHeight) * (bare.record.width / bare.record.height)));
    const before = bare.parts
      .filter((p) => p.unit === sample && p.ball !== null && p.ball.radiusM > 0)
      .map((p) => ({ ...p, off: Math.acos(Math.min(1, along(axis, unit(p.ball.middle.map((v, i) => v - camera.p[i]))))), awayM: Math.hypot(...p.ball.middle.map((v, i) => v - camera.p[i])) }))
      .filter((p) => p.off > 0.02 && p.off < half && p.awayM > p.ball.radiusM / Math.sin(half))
      .sort((a, b) => b.off - a.off);
    expect(before.length, `the parts of ${sample}, stand-in or built, whose ball lies before the camera of ${view} and off its axis`).toBeGreaterThan(0);
    // One of each kind the unit has there today, the farthest off the axis that shows in the whole view: the part alone
    // in the address draws the view whole, from the view's own camera, and counts the part's own pixels.
    const kinds = { 'a stand-in': (p) => p.pieces > 0 && p.models === 0, built: (p) => p.models > 0 };
    const held = [];
    for (const [kind, is] of Object.entries(kinds)) {
      const hidden = [];
      for (const thing of before.filter(is)) {
        const whole = await draw({ [PART_WORD]: thing.part });
        expect(whole.record.look).toBeUndefined();
        expect(whole.record.drawnFrom).toEqual(bare.record.drawnFrom);
        // The same line of the log for each part asked here (the deputy's note n3723, point 1): the counts are the ones the expect below reads.
        console.log(partAskedLine({ where: `the part alone at ${view}, the site as it ships`, id: thing.part, row: thing, from: 'the list of the page opened with no part', standIn: whole.record.part?.standIn }));
        expect(whole.record.part).toMatchObject({ id: thing.part, inList: true, unit: sample, pieces: thing.pieces, standIn: thing.pieces > 0 || thing.flaggedModels > 0, ...(thing.models > 0 ? { models: thing.models } : {}) });
        if (whole.record.part.ownPixels > 0) {
          held.push({ kind, thing, whole, hidden });
          break;
        }
        hidden.push(thing.part);
      }
    }
    expect(held.length, `the parts of ${sample} before the camera of ${view} that show in the whole view: ${before.map((p) => p.part).join(', ')}`).toBeGreaterThan(0);

    for (const { kind, thing, whole, hidden } of held) {
      for (const i of [0, 1, 2]) expect(whole.record.drawnFrom.p[i]).toBeCloseTo(camera.p[i], 6);
      expect(along(turned(whole.record.drawnFrom.q, [0, 0, -1]), axis)).toBeCloseTo(1, 6);

      // The part and the mark of a look: the same view, state and tick, the camera turned to the part's middle as the list draws it.
      const look = await draw({ [PART_WORD]: thing.part, [LOOK_WORD]: LOOK_MARK });
      expect(look.record.look).toMatchObject({ part: thing.part, drawn: true, turned: true, from: `the camera of ${camera.key}` });
      expect(look.record.view).toBe(view);
      expect(look.record.state).toEqual(whole.record.state);
      expect(look.record.tick).toBe(whole.record.tick);
      for (const i of [0, 1, 2]) expect(look.record.look.middle[i], `${thing.part}: the middle of its ball`).toBeCloseTo(thing.ball.middle[i], 6);
      expect(look.record.look.radiusM).toBeCloseTo(thing.ball.radiusM, 6);
      const from = look.record.drawnFrom;
      const line = unit(look.record.look.middle.map((v, i) => v - from.p[i]));
      expect(along(turned(from.q, [0, 0, -1]), line)).toBeCloseTo(1, 9);
      expect(along(turned(from.q, [0, 0, -1]), axis)).toBeLessThan(Math.cos(0.02));
      expect(from.viewHeightDegrees).toBeCloseTo(camera.vfovDeg, 9);
      // On the line from the view's camera to the part, no farther from it than that camera stands.
      const toPart = unit(look.record.look.middle.map((v, i) => v - camera.p[i]));
      expect(along(line, toPart)).toBeCloseTo(1, 6);
      expect(Math.hypot(...look.record.look.middle.map((v, i) => v - from.p[i]))).toBeLessThanOrEqual(Math.hypot(...look.record.look.middle.map((v, i) => v - camera.p[i])) + 1e-6);
      // More of the picture is the part's own than in the whole view, and not all of it.
      console.log(partAskedLine({ where: `the part and the mark of a look at ${view}, the site as it ships`, id: thing.part, row: thing, from: 'the list of the page opened with no part', standIn: look.record.part?.standIn }));
      expect(look.record.part).toMatchObject({ id: thing.part, inList: true, unit: sample, standIn: thing.pieces > 0 || thing.flaggedModels > 0 });
      expect(look.record.part.ownPixels, `${thing.part}, ${kind}: its own pixels in the look, over the whole view's ${whole.record.part.ownPixels}`).toBeGreaterThan(whole.record.part.ownPixels);
      expect(look.record.part.ownPixels).toBeLessThan(look.record.part.ofPixels);
      console.log(`The look of ${thing.part} (${kind}: ${thing.pieces} stand-in, ${thing.models} built) at ${view} on the site as it ships: ${look.record.part.ownPixels} of ${look.record.part.ofPixels} pixels are the part's own (${whole.record.part.ownPixels} in the whole view); moved ${look.record.look.moved}, turned ${look.record.look.turned}.${hidden.length ? ` Passed over, hidden in the whole view: ${hidden.join(', ')}.` : ''}`);
      for (const got of [whole, look]) expect(got.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    }
    console.log(`The parts of ${sample} before the camera of ${view} as the list stands: ${before.filter(kinds['a stand-in']).length} stand-in, ${before.filter(kinds.built).length} built; a look held of ${held.map((h) => h.kind).join(' and of ')}.`);
    expect(bare.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  }, 5);
});

part('world.hook', 'the world on the page', () => {
  test('the look reaches the drawer through one hook: it is handed the picture, the frame and the drawer\'s group, draws the sample and its own views, dresses a model and grades the frame', async () => {
    const { sheetGlb } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { SMALL_MODEL, MODEL_WORD } = await import('./small-world/small-world.ts');
    const { LOOK_WORD, LOOK_SEEN, LOOK_VIEW, DRESS, LOST } = await import('./small-world/small-look.ts');
    const folder = 'models-of-the-tests';
    mkdirSync(join(dirs.light, folder), { recursive: true });
    // The file gives its corners a mask (`COLOR_0`): the look's, never a colour (src/core/draw.ts, BuiltModel).
    const mask = [0.25, 0.5, 0.75];
    writeFileSync(join(dirs.light, folder, `hooked${MODEL_ENDING}`), sheetGlb({ colour: [0.9, 0.5, 0.1], normal: [0, 0, 1], mask }));
    const file = `${PUBLIC_DIR}/${folder}/hooked${MODEL_ENDING}`;
    const group = CONFIG.look.lightGroups[3];
    const drawn = async (query, view = null, lightGroup = null) => {
      const { page, said } = await worldPage(query);
      const got = await page.evaluate(async ({ still, view, lightGroup, seen }) => {
        let refused = null;
        try {
          if (view !== null) window.showcase.setDiagnostic(view, lightGroup);
        } catch (e) {
          refused = e.message;
        }
        const record = await window.showcase.still(still);
        const info = window.showcase.info();
        return { record, refused, pixels: window.showcase.pixels().base64, scene: info.scene, built: info.diagnostics.built, seen: window[seen] ?? null };
      }, { still: Object.keys(CONFIG.views)[0], view, lightGroup, seen: LOOK_SEEN });
      // One page at a time: each is closed once its still is taken.
      await done(page);
      return { ...got, rgb: Buffer.from(got.pixels, 'base64'), said };
    };
    const share = (rgb, of, is) => {
      let all = 0;
      let hit = 0;
      for (let i = 0; i < rgb.length; i += 3) if (of(i)) { all += 1; if (is(i)) hit += 1; }
      return hit / all;
    };
    const mean = (rgb, of = () => true) => {
      const sum = [0, 0, 0];
      let all = 0;
      for (let i = 0; i < rgb.length; i += 3) if (of(i)) { all += 1; for (let c = 0; c < 3; c += 1) sum[c] += rgb[i + c]; }
      return sum.map((v) => v / all);
    };
    // No look: the drawer draws the sample itself, and the view of the light is not built.
    const bare = await drawn({});
    expect(bare.seen).toBeNull();
    expect(bare.built).not.toContain(LOOK_VIEW);
    expect((await drawn({}, LOOK_VIEW)).refused).toMatch(/is not built yet/);
    const empty = (i) => bare.rgb[i] === 0 && bare.rgb[i + 1] === 0 && bare.rgb[i + 2] === 0;
    const filled = (i) => bare.rgb[i] > 100;
    // A look that draws: the sample is its own. Its sky stands where the drawer left black, and the drawer's things stand in it as they were.
    const looked = await drawn({ [LOOK_WORD.draws]: '1' });
    expect(share(looked.rgb, empty, (i) => looked.rgb[i + 2] > looked.rgb[i] + 40 && looked.rgb[i + 2] > looked.rgb[i + 1] + 40)).toBeGreaterThan(0.99);
    expect(share(looked.rgb, filled, (i) => looked.rgb[i] === bare.rgb[i] && looked.rgb[i + 1] === bare.rgb[i + 1] && looked.rgb[i + 2] === bare.rgb[i + 2])).toBeGreaterThan(0.9);
    // It was handed the picture of the tick, the frame before its samples, and the group with every stand-in of the list, each told by its part.
    expect(looked.seen.pictures).toBeGreaterThan(0);
    expect(looked.seen.lastTick).toBe(looked.record.tick);
    expect(looked.seen.frames).toBeGreaterThan(0);
    expect(looked.seen.samples).toBeGreaterThanOrEqual(looked.seen.frames);
    expect([...new Set(looked.seen.views)]).toEqual([null]);
    expect(looked.seen.things.length).toBe(looked.scene.standIns);
    expect(looked.seen.things.every((thing) => thing.standIn === true && typeof thing.part === 'string')).toBe(true);
    expect(looked.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    // Its own view is built with it, and the group asked for reaches it; a view of the drawer's own stays the drawer's.
    expect(looked.built).toContain(LOOK_VIEW);
    const light = await drawn({ [LOOK_WORD.draws]: '1' }, LOOK_VIEW, group);
    expect(light.refused).toBeNull();
    expect(light.seen.views.at(-1)).toBe(LOOK_VIEW);
    expect(light.seen.groups.at(-1)).toBe(group);
    expect(share(light.rgb, () => true, (i) => light.rgb[i] === light.rgb[0] && light.rgb[i + 1] === light.rgb[1] && light.rgb[i + 2] === light.rgb[2])).toBe(1);
    const ids = await drawn({}, 'ids');
    const idsLooked = await drawn({ [LOOK_WORD.draws]: '1' }, 'ids');
    expect(idsLooked.rgb.equals(ids.rgb)).toBe(true);
    expect(idsLooked.seen.views).not.toContain('ids');
    // A model is dressed by the look as it is placed: its meshes come with the material name of the file, and wear the look's material after.
    const plain = await drawn({ [MODEL_WORD.key]: file });
    const sheet = (i) => plain.rgb[i] !== bare.rgb[i] || plain.rgb[i + 1] !== bare.rgb[i + 1] || plain.rgb[i + 2] !== bare.rgb[i + 2];
    expect(Math.max(...mean(plain.rgb, sheet))).toBeLessThan(4);
    const painted = await drawn({ [MODEL_WORD.key]: file, [LOOK_WORD.dress]: DRESS.paint });
    // The look is handed the file's masks on the shapes it dresses.
    expect(painted.seen.dressed).toEqual([{ part: SMALL_MODEL.part, materials: ['sheet'], userData: expect.objectContaining({ part: SMALL_MODEL.part, standIn: false }), mask: [...mask, 1] }]);
    const [pr, pg, pb] = mean(painted.rgb, sheet);
    expect(pg).toBeGreaterThan(pr + 100);
    expect(pg).toBeGreaterThan(pb + 60);
    // A surface the look has no material for: the model is not drawn, and the look's own words say why.
    const undressed = await drawn({ [MODEL_WORD.key]: file, [LOOK_WORD.dress]: DRESS.none });
    expect(undressed.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 0, failed: [{ file, why: 'the look does not dress it: no recipe for the material "sheet"' }] });
    // The still's own record names each model left out of its picture, with the reason; a picture that holds them all names none.
    expect(undressed.record.modelsLeftOut).toEqual([{ file, why: 'the look does not dress it: no recipe for the material "sheet"' }]);
    expect(painted.record.modelsLeftOut).toEqual([]);
    expect(bare.record.modelsLeftOut).toEqual([]);
    expect(undressed.rgb.equals(bare.rgb)).toBe(true);
    // What the look loads for itself (a sheet it binds to a model) is waited for: a still asked for while such a
    // load is on its way is drawn when it has ended, and is the still of the look that paints at once.
    const late = await drawn({ [MODEL_WORD.key]: file, [LOOK_WORD.dress]: DRESS.late });
    expect(late.rgb.equals(painted.rgb)).toBe(true);
    expect(late.scene.modelsDrawn.lookWithout).toEqual([]);
    expect(late.record.lookLeftOut).toEqual([]);
    // A load of the look's that fails: the page shows what the look says it lacks, and the model wears what the look gave it first.
    const lost = await drawn({ [MODEL_WORD.key]: file, [LOOK_WORD.dress]: DRESS.lost });
    expect(lost.scene.modelsDrawn).toMatchObject({ named: 1, drawn: 1, failed: [], lookWithout: [LOST] });
    // The still's own record names it too, beside the models left out: the model is drawn, so it is none of those.
    expect(lost.record.lookLeftOut).toEqual([LOST]);
    expect(lost.record.modelsLeftOut).toEqual([]);
    const [lr, lg] = mean(lost.rgb, sheet);
    expect(lr).toBeGreaterThan(lg + 100);
    // A light from one place, by its group: the flame in front of the sheet lights it.
    const flame = await drawn({ [MODEL_WORD.key]: file, [LOOK_WORD.point]: group });
    expect(flame.scene.modelsDrawn.lightGroups).toEqual([group]);
    expect(mean(flame.rgb, sheet)[0]).toBeGreaterThan(40);
    // The flame's least distance (`leastM` of a light from one place): left out or 0, the same bytes; at a metre,
    // twice the half metre the flame stands from the sheet, the sheet is lit as if the flame stood a metre off:
    // less, and still lit.
    const leastNone = await drawn({ [MODEL_WORD.key]: file, [LOOK_WORD.point]: group, [LOOK_WORD.least]: '0' });
    expect(leastNone.rgb.equals(flame.rgb)).toBe(true);
    const leastOne = await drawn({ [MODEL_WORD.key]: file, [LOOK_WORD.point]: group, [LOOK_WORD.least]: '1' });
    expect(mean(leastOne.rgb, sheet)[0]).toBeLessThan(mean(flame.rgb, sheet)[0] - 10);
    expect(mean(leastOne.rgb, sheet)[0]).toBeGreaterThan(mean(plain.rgb, sheet)[0] + 10);
    // The grade is the look's: half the exposure, a darker frame.
    const graded = await drawn({ [LOOK_WORD.grade]: '0.5' });
    expect(mean(graded.rgb, filled)[0]).toBeLessThan(mean(bare.rgb, filled)[0] - 20);
  });

  test('the last pass turns its contrast about the middle and cuts no channel that held light to nothing: a dark colour with red over green and blue keeps all three through it, at a mild contrast, at a stronger one and at the look file\'s own where that is over 1', async () => {
    const { LOOK_WORD } = await import('./small-world/small-look.ts');
    // The two contrasts and the colour are the tests' own: the mild one is the number the look file held on Dec 3,
    // 2026 when the dark water was cut to black, and the test does not hang on what the look file holds now. The
    // look file's own number, read by code, is 1 or more, and is turned too where it is over 1.
    const contrast = JSON.parse(readFileSync(rootPath(...CONFIG.look.file.split('/')), 'utf8')).grade.contrast;
    expect(contrast).toBeGreaterThanOrEqual(1);
    const MILD = 1.04;
    const STRONGER = 1.5;
    // Linear light, as the dark water of the world's start has it: red over green over blue, all three small.
    // Through the filmic curve the green and the blue lie under the 0.02 that a straight line about the middle
    // takes from every channel at the mild contrast, and the red over it.
    const DARK = [0.06, 0.025, 0.012];
    const drawn = async (query) => {
      const { page, said } = await worldPage(query);
      const pixels = await page.evaluate(async (still) => {
        await window.showcase.still(still);
        return window.showcase.pixels().base64;
      }, Object.keys(CONFIG.views)[0]);
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      await done(page);
      return Buffer.from(pixels, 'base64');
    };
    // Where the drawer alone leaves black, the look's sky stands: the colour of the test, through the last pass.
    const bare = await drawn({});
    const sky = [];
    for (let i = 0; i < bare.length; i += 3) if (bare[i] === 0 && bare[i + 1] === 0 && bare[i + 2] === 0) sky.push(i);
    // MEASURED Dec 3, 2026 at 320 by 180: 22741 of 57600 pixels; the bound is a quarter of the frame.
    expect(sky.length).toBeGreaterThan(bare.length / 3 / 4);
    const least = (rgb) => [0, 1, 2].map((c) => Math.min(...sky.map((i) => rgb[i + c])));
    const most = (rgb) => [0, 1, 2].map((c) => Math.max(...sky.map((i) => rgb[i + c])));
    const at = (k) => drawn({ [LOOK_WORD.draws]: '1', [LOOK_WORD.sky]: DARK.join(','), [LOOK_WORD.grade]: '1', ...(k === null ? {} : { [LOOK_WORD.contrast]: String(k) }) });
    const plain = await at(null);
    // With no contrast the colour holds light in all three channels, red over green over blue.
    expect(Math.min(...least(plain))).toBeGreaterThan(0);
    expect(least(plain)[0]).toBeGreaterThan(most(plain)[1]);
    expect(least(plain)[1]).toBeGreaterThan(most(plain)[2]);
    // A contrast of 1 leaves it as it is, byte for byte.
    expect((await at(1)).equals(plain)).toBe(true);
    for (const k of [...new Set([MILD, STRONGER, contrast])].filter((k) => k > 1)) {
      const turned = await at(k);
      // It is another picture: the contrast reached the last pass.
      expect(turned.equals(plain), `contrast ${k}`).toBe(false);
      // No channel is cut to nothing, and the three keep their order.
      expect(Math.min(...least(turned)), `contrast ${k}: the least of each channel over the sky ${least(turned)}`).toBeGreaterThan(0);
      expect(least(turned)[0], `contrast ${k}`).toBeGreaterThan(most(turned)[1]);
      expect(least(turned)[1], `contrast ${k}`).toBeGreaterThan(most(turned)[2]);
      // Under the middle a contrast over 1 makes a dark colour darker, and never brighter.
      for (let c = 0; c < 3; c += 1) expect(most(turned)[c], `contrast ${k}, channel ${c}`).toBeLessThanOrEqual(most(plain)[c]);
    }
  });

  test('a built model that names a file for a tier is drawn from the file of the page\'s tier, and from the new tier\'s once the tier is changed; at a tier it does not name it is drawn from its own file, and a tier\'s file that is not there is said by its own name', async () => {
    const { sheetGlb } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { MODEL_WORD } = await import('./small-world/small-world.ts');
    const folder = 'models-of-the-tests';
    mkdirSync(join(dirs.light, folder), { recursive: true });
    // Three files of one sheet, told apart by their colour: the thing's own file warm, one tier's blue, one tier's green.
    const sheets = { own: [0.9, 0.5, 0.1], blue: [0.1, 0.3, 0.9], green: [0.1, 0.9, 0.2] };
    for (const [name, colour] of Object.entries(sheets)) writeFileSync(join(dirs.light, folder, `tier-${name}${MODEL_ENDING}`), sheetGlb({ colour, normal: [0, 0, 1] }));
    const file = (name) => `${PUBLIC_DIR}/${folder}/tier-${name}${MODEL_ENDING}`;
    const [far, dome] = CONFIG.look.lightGroups;
    const tiers = Object.keys(CONFIG.tiers).filter((name) => typeof CONFIG.tiers[name] === 'object');
    expect(tiers.length).toBeGreaterThanOrEqual(3);
    // The first two tiers of the config get a file of their own; the last is not named and is drawn from the thing's file.
    const [first, second] = tiers;
    const last = tiers[tiers.length - 1];
    const lights = { [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome };
    const view = Object.keys(CONFIG.views)[0];
    const at = async (query, order) => {
      const { page, said } = await worldPage(query);
      const got = await page.evaluate(async ({ view, order }) => {
        const out = [];
        for (const tier of order) {
          if (tier !== null) window.showcase.setTier(tier);
          await window.showcase.still(view);
          out.push({ tier, base64: window.showcase.pixels().base64, drawn: window.showcase.info().scene.modelsDrawn, models: window.showcase.info().scene.models });
        }
        return out;
      }, { view, order });
      return { frames: got.map((one) => ({ ...one, rgb: Buffer.from(one.base64, 'base64') })), said };
    };
    // The largest of the three channels over the pixels the model changes: which sheet stands there.
    const sheetOf = (rgb, bare) => {
      const sum = [0, 0, 0];
      let count = 0;
      for (let i = 0; i < rgb.length; i += 3) {
        if (rgb[i] === bare[i] && rgb[i + 1] === bare[i + 1] && rgb[i + 2] === bare[i + 2]) continue;
        count += 1;
        for (let c = 0; c < 3; c += 1) sum[c] += rgb[i + c];
      }
      return { count, most: count === 0 ? null : ['red', 'green', 'blue'][sum.indexOf(Math.max(...sum))] };
    };
    const order = [first, last, second, first];
    const bare = await at({}, order);
    const byTier = await at({ [MODEL_WORD.key]: file('own'), [MODEL_WORD.files]: `${first}:${file('blue')},${second}:${file('green')}`, ...lights }, order);
    const seen = byTier.frames.map((frame, i) => ({ tier: frame.tier, ...sheetOf(frame.rgb, bare.frames[i].rgb) }));
    for (const one of seen) expect(one.count, one.tier).toBeGreaterThan(SIZE.width * SIZE.height * 0.005);
    // The tier's own file, the thing's file where the tier names none, and the first tier's again when the page comes back to it.
    expect(seen.map((one) => [one.tier, one.most])).toEqual([[first, 'blue'], [last, 'red'], [second, 'green'], [first, 'blue']]);
    // One thing in the list at every tier, drawn each time, nothing failed.
    for (const frame of byTier.frames) {
      expect(frame.models, frame.tier).toBe(1);
      expect(frame.drawn, frame.tier).toEqual({ named: 1, drawn: 1, loading: 0, failed: [], lightGroups: [far, dome], lookWithout: [] });
    }
    expect(byTier.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    // A thing that names no file by tier is drawn from its file at every tier.
    const plain = await at({ [MODEL_WORD.key]: file('own'), ...lights }, order);
    expect(plain.frames.map((frame, i) => sheetOf(frame.rgb, bare.frames[i].rgb).most)).toEqual(['red', 'red', 'red', 'red']);
    // A tier's file that is not there: at that tier the thing is not drawn and the file is said by its own name; at another tier it is drawn.
    const missing = await at({ [MODEL_WORD.key]: file('own'), [MODEL_WORD.files]: `${first}:${file('none')}`, ...lights }, [first, last]);
    expect(missing.frames[0].drawn).toMatchObject({ named: 1, drawn: 0, loading: 0, failed: [{ file: file('none'), why: expect.stringMatching(/404/) }] });
    expect(missing.frames[0].rgb.equals(bare.frames[0].rgb)).toBe(true);
    expect(missing.frames[1].drawn).toMatchObject({ named: 1, drawn: 1, loading: 0, failed: [] });
    expect(sheetOf(missing.frames[1].rgb, bare.frames[1].rgb).most).toBe('red');
  });

  test('built models are drawn in the order of the list, whichever file was read first: two sheets that lie in one plane give the same frame with the first file held back and with the second, and the later of the list shows', async () => {
    const { sheetGlb } = await import('./small-world/glb.mjs');
    const { PUBLIC_DIR, MODEL_ENDING } = await import('../../src/core/models.ts');
    const { MODEL_WORD } = await import('./small-world/small-world.ts');
    const folder = 'models-of-the-tests';
    mkdirSync(join(dirs.light, folder), { recursive: true });
    // Two files of one sheet, told apart by their colour, handed in at one place: the first of the list warm, the second blue.
    const sheets = { first: [0.9, 0.5, 0.1], second: [0.1, 0.3, 0.9] };
    for (const [name, colour] of Object.entries(sheets)) writeFileSync(join(dirs.light, folder, `order-${name}${MODEL_ENDING}`), sheetGlb({ colour, normal: [0, 0, 1] }));
    const file = (name) => `${PUBLIC_DIR}/${folder}/order-${name}${MODEL_ENDING}`;
    const [far, dome] = CONFIG.look.lightGroups;
    const query = { mode: 'capture', tier: 'rough', scene: 'world', [MODEL_WORD.key]: file('first'), [MODEL_WORD.also]: file('second'), [MODEL_WORD.far]: far, [MODEL_WORD.dome]: dome };
    // Runs in the page before its own code: the file whose name ends as told is asked of the site only after the
    // other model's file has come in and has had time to be read through. The page keeps the order they came in.
    const holdBack = (held, ending, waitMs) => {
      const ask = window.fetch.bind(window);
      const came = [];
      let otherIsIn = () => {};
      const other = new Promise((done) => { otherIsIn = done; });
      window.modelsCame = came;
      window.fetch = async (what, ...more) => {
        const address = String(typeof what === 'string' ? what : what.url ?? what);
        if (!address.endsWith(ending)) return ask(what, ...more);
        if (address.endsWith(held)) {
          await other;
          await new Promise((done) => setTimeout(done, waitMs));
        }
        const answer = await ask(what, ...more);
        came.push(address.slice(address.lastIndexOf('/') + 1));
        if (!address.endsWith(held)) otherIsIn();
        return answer;
      };
    };
    const view = Object.keys(CONFIG.views)[0];
    const drawn = async (held) => {
      const init = held === null ? undefined : `(${holdBack.toString()})(${JSON.stringify(`order-${held}${MODEL_ENDING}`)}, ${JSON.stringify(MODEL_ENDING)}, 400)`;
      const { page, said } = await openAt(query, init, SIZE, 'light');
      const got = await page.evaluate(async ({ view, size }) => {
        await window.showcase.ready;
        window.showcase.setFormat(size);
        await window.showcase.still(view);
        return { base64: window.showcase.pixels().base64, scene: window.showcase.info().scene, came: window.modelsCame ?? null };
      }, { view, size: SIZE });
      return { ...got, rgb: Buffer.from(got.base64, 'base64'), said };
    };
    const { page: barePage } = await worldPage({});
    const bare = Buffer.from(await barePage.evaluate(async (view) => {
      await window.showcase.still(view);
      return window.showcase.pixels().base64;
    }, view), 'base64');
    // The largest of the three channels over the pixels the models change: which sheet shows.
    const sheetOf = (rgb) => {
      const sum = [0, 0, 0];
      let count = 0;
      for (let i = 0; i < rgb.length; i += 3) {
        if (rgb[i] === bare[i] && rgb[i + 1] === bare[i + 1] && rgb[i + 2] === bare[i + 2]) continue;
        count += 1;
        for (let c = 0; c < 3; c += 1) sum[c] += rgb[i + c];
      }
      return { count, most: count === 0 ? null : ['red', 'green', 'blue'][sum.indexOf(Math.max(...sum))] };
    };
    const firstLate = await drawn('first');
    const secondLate = await drawn('second');
    const free = await drawn(null);
    // The holding back held: the files came in the two orders.
    expect(firstLate.came).toEqual([`order-second${MODEL_ENDING}`, `order-first${MODEL_ENDING}`]);
    expect(secondLate.came).toEqual([`order-first${MODEL_ENDING}`, `order-second${MODEL_ENDING}`]);
    for (const one of [firstLate, secondLate, free]) {
      expect(one.scene.modelsDrawn).toMatchObject({ named: 2, drawn: 2, loading: 0, failed: [] });
      expect(one.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    }
    // The second of the list is drawn later and shows, whichever file came first; and the frames are the same bytes.
    expect(sheetOf(firstLate.rgb), 'with the first file held back').toMatchObject({ most: 'blue' });
    expect(sheetOf(secondLate.rgb), 'with the second file held back').toMatchObject({ most: 'blue' });
    expect(sheetOf(firstLate.rgb).count).toBeGreaterThan(100);
    expect(firstLate.rgb.equals(secondLate.rgb), 'the frame with the first file held back is the frame with the second held back').toBe(true);
    expect(free.rgb.equals(secondLate.rgb), 'the frame with the files left free is the same frame').toBe(true);
  });

  test('the look is told the tier by its name before every frame: the page\'s tier with its count of samples, and the same name with one sample where a diagnostic view is drawn, so that a number kept by tier is never found by the count', async () => {
    const { LOOK_WORD, LOOK_SEEN } = await import('./small-world/small-look.ts');
    const tiers = Object.keys(CONFIG.tiers).filter((name) => typeof CONFIG.tiers[name] === 'object');
    expect(tiers.length).toBeGreaterThan(1);
    const { page } = await worldPage({ [LOOK_WORD.draws]: '1' });
    const told = await page.evaluate(async ({ seen, preset, tiers }) => {
      const s = window.showcase;
      const since = async (draw) => {
        const from = window[seen].tiers.length;
        await draw();
        return window[seen].tiers.slice(from);
      };
      await s.loadTake({ preset, frames: 2, inputs: [] });
      const out = [];
      for (const tier of tiers) {
        s.setTier(tier);
        const plain = await since(() => s.frame(0));
        s.setDiagnostic('ids');
        const diagnostic = await since(() => s.frame(0));
        s.setDiagnostic(null);
        out.push({ tier, plain, diagnostic });
      }
      return out;
    }, { seen: LOOK_SEEN, preset: START_PRESET, tiers });
    expect(told.map((t) => t.tier)).toEqual(tiers);
    for (const { tier, plain, diagnostic } of told) {
      expect(plain.length, tier).toBeGreaterThan(0);
      for (const got of plain) expect(got).toEqual([tier, CONFIG.tiers[tier].samples]);
      // A diagnostic view is one sample at every tier: the count no longer tells the tier, the name does.
      expect(diagnostic.length, tier).toBeGreaterThan(0);
      for (const got of diagnostic) expect(got).toEqual([tier, 1]);
    }
  });

  test('the small world of these tests is in their own build only: the site as it ships does not hold it', () => {
    const holds = (dir) => readdirSync(join(dir, 'assets')).some((name) => readFileSync(join(dir, 'assets', name), 'utf8').includes('smallworld-of-the-tests'));
    expect(holds(dirs.light)).toBe(true);
    expect(holds(dirs.shipped)).toBe(false);
  });
  test('a desktop walks the world: the keys and the mouse become the inputs of a tick, and state() shows what they did', async () => {
    const { page, said } = await worldPage({ device: 'desktop' });
    const state = () => page.evaluate(() => window.showcase.state());
    const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
    const E = CONFIG.engine;
    const turnBetween = (a, b) => ((((b.walker.rig.yawDeg - a.walker.rig.yawDeg) % 360) + 540) % 360) - 180;
    const info = await page.evaluate(() => window.showcase.info());
    const device = info.world.device;
    expect(device.name).toBe('desktop');
    expect(device.used).toBe(false);
    // The page no longer says that mouse and keys move no walker.
    expect(info.notBuilt.controls).toBeUndefined();
    // The page lists the keys: the same lines as the device's own list.
    expect(await page.evaluate(() => document.getElementById('keys').textContent.split('\n'))).toEqual(device.keys);
    expect(device.keys.length).toBeGreaterThan(8);

    // Until a key or the mouse is used, the walker stands.
    await step(5);
    expect((await state()).walker.feet).toEqual([0, 0, 0]);

    // W held for two seconds of ticks: straight in at walk.walkSpeedMps, to beside the box.
    await page.keyboard.down('KeyW');
    await step(2 * HZ);
    await page.keyboard.up('KeyW');
    const walked = await state();
    expect(walked.walker.feet[2]).toBeCloseTo(-2 * CONFIG.walk.walkSpeedMps, 9);
    expect(walked.walker.feet[0]).toBeCloseTo(0, 9);
    await step(HZ / 2);
    expect((await state()).walker.feet[2]).toBeCloseTo(-2 * CONFIG.walk.walkSpeedMps, 9);
    expect((await page.evaluate(() => window.showcase.info())).world.device.used).toBe(true);

    // The mouse turns the walker: 100 pixels to the right is a turn to the right in one tick, and then it is over.
    await page.mouse.move(100, 90);
    await step(1);
    const before = await state();
    await page.mouse.move(200, 70);
    await step(1);
    const turned = await state();
    expect(turnBetween(before, turned)).toBeCloseTo(-100 * E.desktopMouseDegreesPerPixel, 9);
    // And 20 pixels up tilts the head up: it looks higher than straight ahead.
    expect(turned.walker.head.q).not.toEqual(before.walker.head.q);
    await step(1);
    expect(turnBetween(turned, await state())).toBeCloseTo(0, 9);

    // A press closes the main hand, which takes the box it stands by; the next press opens it.
    expect(turned.slots.small.taken).toBe(false);
    await page.mouse.down();
    await page.mouse.up();
    await step(1);
    const took = await state();
    expect(took.walker.grip).toEqual({ main: true, other: false });
    expect(took.slots.small.taken).toBe(true);
    // Its cue is the only event so far: set off by the system that draws the box, where the box lies, in this tick.
    expect((await page.evaluate(() => window.showcase.events())).events.map((e) => [e.tick, e.event.kind, e.event.from, e.event.p])).toEqual([[took.tick, 'cue', 'small', BOX]]);
    await page.mouse.down();
    await page.mouse.up();
    await page.mouse.down({ button: 'right' });
    await page.mouse.up({ button: 'right' });
    await step(1);
    expect((await state()).walker.grip).toEqual({ main: false, other: true });

    // C held lowers the head; let go, it is back at the eye height.
    await page.keyboard.down('KeyC');
    await step(1);
    expect((await state()).walker.head.p[1]).toBeCloseTo(E.desktopLoweredHeadM, 9);
    await page.keyboard.up('KeyC');
    await step(1);
    const stood = await state();
    expect(stood.walker.head.p[1]).toBeCloseTo(CONFIG.walk.eyeHeightM, 9);

    // E held: the mouse aims the main hand and the view stays.
    await page.keyboard.down('KeyE');
    await page.mouse.move(150, 70);
    await step(1);
    await page.keyboard.up('KeyE');
    const aimed = await state();
    expect(turnBetween(stood, aimed)).toBeCloseTo(0, 9);
    expect(aimed.walker.head.q).toEqual(stood.walker.head.q);
    expect(aimed.walker.hands.main.p).not.toEqual(stood.walker.hands.main.p);
    expect(aimed.walker.hands.other.p).toEqual(stood.walker.hands.other.p);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });
});

/** Makes the graphics side report one refused call, once, after the page has started. */
// The headset emulator (iwer, a dev dependency) is put into the page by the browser's driver before the page's
// own code runs, so the page these tests enter is the page as it is built: no file of a site holds the emulator
// (tests/core/site.test.mjs measures that on the site as it ships). Every run below is an emulator run.
// The browser of the tests has a WebXR of its own with no device behind it; the emulator is installed over it.
const EMULATOR = `${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`;

part('emulator', 'the page in the headset emulator', () => {
  test('an emulator run: a session is entered, and the head, a hand, a squeeze and the sticks become the inputs of a tick', async () => {
    const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }, EMULATOR, SIZE, 'light');
    const state = () => page.evaluate(() => window.showcase.state());
    const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
    const device = async () => (await page.evaluate(() => window.showcase.info())).world.device;
    // The emulator's next frame, read by the page: handed out by the test and counted by the page, never slept for.
    const seen = () => seenOn(page);
    const E = CONFIG.engine;
    const T = CONFIG.walk.turn;
    const turnBetween = (a, b) => ((((b.walker.rig.yawDeg - a.walker.rig.yawDeg) % 360) + 540) % 360) - 180;

    expect(await device()).toMatchObject({ name: 'headset', used: false, inSession: false, drawnInto: false });
    // The page says how far the headset is built, and no longer that no device moves a walker.
    const said0 = (await page.evaluate(() => window.showcase.info())).notBuilt;
    expect(said0.headset).toMatch(/imports nothing of @iwsdk\/core/);
    expect(said0.headset).toMatch(/through WebXR itself/);
    expect(said0.headset).toMatch(/Walking and turning take a controller's sticks; bare hands reach and grab/);
    expect(said0.headset).toMatch(/installed and is not in the page/);
    expect(said0.headset).toMatch(/iwer\) is a dev dependency of its own/);
    expect(said0.headset).toMatch(/no full-screen pass/);
    expect(said0.controls).toBeUndefined();
    // Before a session the walker stands.
    await step(3);
    expect((await state()).walker.rig.p).toEqual([0, 0, 0]);

    // The emulator's head and right controller are set, and the session is entered.
    await page.evaluate(() => {
      const e = window.emulator;
      e.primaryInputMode = 'controller';
      e.position.set(0.1, 1.5, 0.05);
      e.controllers.right.position.set(0.25, 1.1, -0.4);
      e.controllers.left.position.set(-0.25, 1.0, -0.3);
    });
    await handOutFrames(page);
    expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
    await seen();
    expect(await device()).toMatchObject({ used: true, inSession: true });
    await step(1);
    const entered = await state();
    const near = (got, want, digits = 5) => got.forEach((v, i) => expect(v).toBeCloseTo(want[i], digits));
    // The head of the state is where the emulator has it, and each hand is at its controller: the grip of a
    // controller sits a little off the point the emulator places, so the hands are held to 5 cm here and to
    // the exact move below.
    near(entered.walker.head.p, [0.1, 1.5, 0.05]);
    near(entered.walker.hands.main.p, [0.25, 1.1, -0.4], 1);
    near(entered.walker.hands.other.p, [-0.25, 1.0, -0.3], 1);
    expect(entered.walker.grip.main).toBe(false);
    expect(entered.walker.rig.p).toEqual([0, 0, 0]);

    // The head and the hand are moved: the state follows them at the next tick, and the rig stays.
    await page.evaluate(() => {
      window.emulator.position.set(-0.2, 1.2, 0);
      window.emulator.controllers.right.position.set(0.3, 0.9, -0.55);
    });
    await seen();
    await step(1);
    const moved = await state();
    near(moved.walker.head.p, [-0.2, 1.2, 0]);
    const by = [0.3 - 0.25, 0.9 - 1.1, -0.55 - -0.4];
    near(moved.walker.hands.main.p, entered.walker.hands.main.p.map((v, i) => v + by[i]));
    near(moved.walker.hands.other.p, entered.walker.hands.other.p);
    expect(moved.walker.rig.p).toEqual([0, 0, 0]);

    // A squeeze past engine.headsetGripClosed01 closes the main hand; let go, it opens.
    await page.evaluate(() => window.emulator.controllers.right.updateButtonValue('squeeze', 1));
    await seen();
    await step(1);
    expect((await state()).walker.grip.main).toBe(true);
    expect((await state()).walker.grip.other).toBe(false);
    await page.evaluate(() => window.emulator.controllers.right.updateButtonValue('squeeze', 0));
    await seen();
    await step(1);
    expect((await state()).walker.grip.main).toBe(false);

    // The other hand's stick, pushed away, walks: the tick of src/walk/ moves the walker, one second of ticks.
    const from = await state();
    await page.evaluate(() => window.emulator.controllers.left.updateAxes('thumbstick', 0, -1));
    await seen();
    await step(HZ);
    await page.evaluate(() => window.emulator.controllers.left.updateAxes('thumbstick', 0, 0));
    await seen();
    const walked = await state();
    expect(walked.walker.rig.p[2] - from.walker.rig.p[2]).toBeCloseTo(0 - CONFIG.walk.walkSpeedMps, 6);
    expect(walked.walker.rig.p[0]).toBeCloseTo(from.walker.rig.p[0], 6);
    await step(5);
    expect((await state()).walker.rig.p).toEqual(walked.walker.rig.p);

    // The main hand's stick, flicked right, turns as walk.turn has it: one snap a flick, however long it is held.
    expect(T.headset).toBe('snap');
    expect(Math.abs(1)).toBeGreaterThanOrEqual(E.headsetSnapStick01);
    const before = await state();
    await page.evaluate(() => window.emulator.controllers.right.updateAxes('thumbstick', 1, 0));
    await seen();
    await step(10);
    const turned = await state();
    expect(turnBetween(before, turned)).toBeCloseTo(0 - T.snapDegrees, 9);
    await page.evaluate(() => window.emulator.controllers.right.updateAxes('thumbstick', 0, 0));
    await seen();
    await step(2);
    expect(turnBetween(turned, await state())).toBeCloseTo(0, 9);

    expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('an emulator run with smooth turning switched on by the page\'s address: the main hand\'s stick turns the walker a tick\'s share of walk.turn.smoothDegreesPerSecond each tick; with no word it snaps; a word that is no way to turn is repaired, with a note', async () => {
    const T = CONFIG.walk.turn;
    const HZ = CONFIG.clock.tickHz;
    const TICKS = 20;
    const turnBetween = (a, b) => ((((b.walker.rig.yawDeg - a.walker.rig.yawDeg) % 360) + 540) % 360) - 180;
    // One run: the page is opened with the word or without it, a session is entered in the emulator, the main hand's
    // stick is pushed right and held, and TICKS ticks are made.
    const run = async (word) => {
      const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', ...(word === null ? {} : { [TURN_WORD]: word }) }, EMULATOR, SIZE, 'light');
      const state = () => page.evaluate(() => window.showcase.state());
      const device = async () => (await page.evaluate(() => window.showcase.info())).world.device;
      // The emulator's next frame, read by the page: handed out by the test and counted by the page, never slept for.
      const seen = () => seenOn(page);
      await page.evaluate(() => {
        window.emulator.primaryInputMode = 'controller';
        window.emulator.position.set(0, 1.6, 0);
      });
      await handOutFrames(page);
      expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
      await seen();
      await page.evaluate(() => window.showcase.step(1));
      const before = await state();
      await page.evaluate(() => window.emulator.controllers.right.updateAxes('thumbstick', 1, 0));
      await seen();
      await page.evaluate((t) => window.showcase.step(t), TICKS);
      const turned = turnBetween(before, await state());
      const told = await device();
      await page.evaluate(() => window.showcase.leaveHeadset());
      return { turned, told, said: said.filter((line) => !line.includes('silent-world')) };
    };
    const smoothShare = (T.smoothDegreesPerSecond * TICKS) / HZ;
    // The two ways must turn the walker by different angles over these ticks, or the test would tell nothing.
    expect(Math.abs(smoothShare - T.snapDegrees)).toBeGreaterThan(1);
    const [snap, smooth] = TURNS;
    expect(T.headset).toBe(snap);
    // No word: the config's way, one snap however long the stick is held.
    const plain = await run(null);
    expect(plain.told).toMatchObject({ turn: snap });
    expect(plain.turned).toBeCloseTo(0 - T.snapDegrees, 9);
    expect(plain.said).toEqual([]);
    // Switched on: the stick held right for TICKS ticks turns the walker by their share of a second's turn.
    const on = await run(smooth);
    expect(on.told).toMatchObject({ turn: smooth });
    expect(on.told.turnWord).toContain(TURN_WORD);
    expect(on.turned).toBeCloseTo(0 - smoothShare, 9);
    expect(on.said).toEqual([]);
    // A word that is no way to turn is repaired to the nearest, and the page says so.
    const mended = await run(smooth.slice(0, 3));
    expect(mended.told).toMatchObject({ turn: smooth });
    expect(mended.turned).toBeCloseTo(0 - smoothShare, 9);
    expect(mended.said.length).toBe(1);
    expect(mended.said[0]).toMatch(/is not a way to turn/);
  });

  test('an emulator run on the site as it ships: the same page a visitor gets enters a session, and the head and a squeeze reach state()', async () => {
    const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }, EMULATOR, SIZE, 'shipped');
    const state = () => page.evaluate(() => window.showcase.state());
    const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
    // The emulator's next frame, read by the page: handed out by the test and counted by the page, never slept for.
    const seen = () => seenOn(page);
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    // The head read from the rig's point: where the world's start has the walker on a floor that moves (a boat that
    // glides in), the floor carries the rig and the head with it from tick to tick, and the head's own move is what
    // is left of it over the rig.
    const over = (s) => less(s.walker.head.p, s.walker.rig.p);
    await page.evaluate(() => {
      window.emulator.primaryInputMode = 'controller';
      window.emulator.position.set(0, 1.6, 0);
    });
    await handOutFrames(page);
    expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
    await seen();
    await step(1);
    const before = await state();
    await step(1);
    const entered = await state();
    // What the world carried the rig in a tick with the head still: nothing on a floor that lies still.
    const carried = less(entered.walker.rig.p, before.walker.rig.p);
    expect(entered.walker.grip.main).toBe(false);
    // The head is 1.6 m over the rig's point on the floor, wherever the world's start has the rig.
    expect(over(entered)[1]).toBeCloseTo(1.6, 5);
    expect(far(over(entered), over(before))).toBeCloseTo(0, 5);
    // The head goes 0.4 m down, and the head in the world with it. It goes to no side here: a step of the head to a
    // side is a step of the body, which the walk lets onto a floor only (src/walk/state.ts), and the world as it ships
    // has a floor only once a folder hands one in. The step to a side is played in the run on the small world, above.
    await page.evaluate(() => {
      window.emulator.position.set(0, 1.2, 0);
      window.emulator.controllers.right.updateButtonValue('squeeze', 1);
    });
    await seen();
    await step(1);
    const moved = await state();
    expect(far(over(moved), over(entered))).toBeCloseTo(0.4, 5);
    expect(over(entered)[1] - over(moved)[1]).toBeCloseTo(0.4, 5);
    // The head's move moves no rig: the rig goes on as the world carried it the tick before, to under a millimetre
    // (a floor that slows or gathers way changes its step a little from tick to tick), and stays where it was on a
    // floor that lies still.
    expect(far(less(moved.walker.rig.p, entered.walker.rig.p), carried)).toBeLessThan(0.001);
    if (far(carried, [0, 0, 0]) === 0) expect(moved.walker.rig.p).toEqual(entered.walker.rig.p);
    expect(moved.walker.grip.main).toBe(true);
    expect(moved.walker.grip.other).toBe(false);
    const info = await page.evaluate(() => window.showcase.info());
    // The world as it ships is drawn into the session by what the site hands in. Where src/world/ hands in no look
    // (the file the page finds it by is not there, or does not export the name), no look draws and the scene is drawn
    // alone, with no pass after it. Where a look that draws is handed in, each eye is drawn by the look's own sample
    // and the last pass with its grade, as the flat view is (the lead's ruling of 11:35 AM MT, Dec 3, 2026).
    const lookFile = rootPath('src', 'world', 'index.ts');
    const looked = existsSync(lookFile) && new RegExp(`\\bexport\\b[^;\\n]*\\b${MAKE_LOOK}\\b`).test(readFileSync(lookFile, 'utf8'));
    if (!looked) expect(info.scene.lookDraws).toBe(false);
    expect(info.world.device).toMatchObject({ name: 'headset', used: true, inSession: true, drawnInto: true });
    expect(info.world.device.passes).toEqual(info.scene.lookDraws ? [...SESSION_PASSES_LOOK] : [...SESSION_PASSES]);
    // On the site as it ships a preset is built only where a folder hands in its floor; one that is not says why.
    expect(info.presets.length).toBeGreaterThan(0);
    for (const p of info.presets) expect(p.built ? p.why === undefined : typeof p.why === 'string' && p.why.length > 0).toBe(true);
    expect(moved.presetBuilt).toBe(info.presets.find((p) => p.name === moved.preset).built);
    await page.evaluate(() => window.showcase.leaveHeadset());
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('an emulator run: the world is drawn into the session, both eyes; each eye holds drawn pixels, the two differ, the picture follows the rig of the state, and only the scene\'s pass ran', async () => {
    const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }, EMULATOR, SIZE, 'light');
    const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
    const eyes = () => eyesOn(page);
    await page.evaluate(() => {
      window.emulator.stereoEnabled = true;
      window.emulator.primaryInputMode = 'controller';
      window.emulator.position.set(0, 1.6, 0);
    });
    const flat = () => page.evaluate((view) => window.showcase.still(view).then((r) => ({ width: r.width, height: r.height, drawCalls: r.drawCalls > 0 })), Object.keys(CONFIG.views)[0]);
    const flatBefore = await flat();
    expect(flatBefore.drawCalls).toBe(true);
    await handOutFrames(page);
    await page.evaluate(() => window.showcase.enterHeadset());
    const first = await eyes();
    expect(first.eyes.length).toBe(2);
    for (const eye of first.eyes) {
      expect(eye.pixels).toBeGreaterThan(0);
      // The small world stands all round the walker: more than half of an eye is drawn.
      expect(eye.drawn).toBeGreaterThan(eye.pixels / 2);
    }
    // Two eyes a little apart see two pictures; and each has its own part of the layer.
    expect(first.eyes[0].mark).not.toBe(first.eyes[1].mark);
    expect(first.eyes[0].part).not.toEqual(first.eyes[1].part);
    expect(first.passes).toEqual(['scene']);
    // With the head held still, the same tick is the same picture; the other hand's stick walks the walker, and
    // the picture goes with the rig of the state.
    const again = await eyes();
    expect(again.eyes.map((e) => e.mark)).toEqual(first.eyes.map((e) => e.mark));
    await page.evaluate(() => window.emulator.controllers.left.updateAxes('thumbstick', 0, -1));
    await seenOn(page);
    await step(HZ);
    const walked = await eyes();
    expect(walked.tick).toBe(first.tick + HZ);
    expect((await page.evaluate(() => window.showcase.state())).walker.rig.p[2]).toBeLessThan(-0.5);
    expect(walked.eyes[0].mark).not.toBe(first.eyes[0].mark);
    expect(walked.eyes[1].mark).not.toBe(first.eyes[1].mark);
    // Each eye stands where the device has it on the rig of the state: the two a little apart, and their middle
    // at the head of the state, before the walk and after it.
    const middle = (two) => [0, 1, 2].map((i) => (two.eyes[0].at[i] + two.eyes[1].at[i]) / 2);
    const head = (await page.evaluate(() => window.showcase.state())).walker.head.p;
    expect(head[2]).toBeLessThan(-0.5);
    middle(walked).forEach((v, i) => expect(v).toBeCloseTo(head[i], 4));
    middle(first).forEach((v, i) => expect(v).toBeCloseTo([0, 1.6, 0][i], 4));
    expect(Math.abs(walked.eyes[0].at[0] - walked.eyes[1].at[0])).toBeGreaterThan(0.01);
    const told = (await page.evaluate(() => window.showcase.info())).world.device;
    expect(told).toMatchObject({ name: 'headset', inSession: true, drawnInto: true, passes: ['scene'] });
    expect(told.framesDrawn).toBeGreaterThan(1);
    // The flat view still draws beside the session, at its own size, from the same state.
    expect(await flat()).toEqual(flatBefore);
    await page.evaluate(() => window.showcase.leaveHeadset());
    expect((await page.evaluate(() => window.showcase.info())).world.device.inSession).toBe(false);
    // And after the session the flat view draws as before it.
    expect(await flat()).toEqual(flatBefore);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('an emulator run: the words that float are drawn into the session too, each eye: a line against the dark adds drawn pixels, and the pictures are not the ones without it', async () => {
    const size = CONFIG.formats.preview;
    const eyesOf = async (query) => {
      const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', ...query }, EMULATOR, size, 'light');
      await page.evaluate((eyeHeightM) => {
        window.emulator.stereoEnabled = true;
        window.emulator.primaryInputMode = 'controller';
        window.emulator.position.set(0, eyeHeightM, 0);
      }, CONFIG.walk.eyeHeightM);
      await handOutFrames(page);
      await page.evaluate(() => window.showcase.enterHeadset());
      const got = await eyesOn(page);
      const scene = (await page.evaluate(() => window.showcase.info())).scene;
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      return { ...got, words: scene.words, drawnWords: scene.wordsDrawn.length };
    };
    const plain = await eyesOf({});
    const read = await eyesOf({ reading: 1 });
    // The two lines of the reading test, over what the small world says by itself.
    expect(read.words - plain.words).toBe(2);
    expect(read.drawnWords - plain.drawnWords).toBe(2);
    expect(read.passes).toEqual(['scene']);
    expect(read.eyes.length).toBe(2);
    read.eyes.forEach((eye, i) => {
      expect(eye.part).toEqual(plain.eyes[i].part);
      // The upper line floats against the dark above the walls, where nothing else is drawn.
      expect(eye.drawn).toBeGreaterThan(plain.eyes[i].drawn);
      expect(eye.mark).not.toBe(plain.eyes[i].mark);
    });
  });

  test('an emulator run: the call that turns the floating words off and on holds in the session too: each eye with the call off is the eye of the page opened without them, and on again the eye it was', async () => {
    const size = CONFIG.formats.preview;
    const eyesOf = async (query, calls) => {
      const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', reading: 1, ...query }, EMULATOR, size, 'light');
      await page.evaluate((eyeHeightM) => {
        window.emulator.stereoEnabled = true;
        window.emulator.primaryInputMode = 'controller';
        window.emulator.position.set(0, eyeHeightM, 0);
      }, CONFIG.walk.eyeHeightM);
      await handOutFrames(page);
      await page.evaluate(() => window.showcase.enterHeadset());
      const seen = [];
      const marks = async () => (await eyesOn(page)).eyes.map((eye) => ({ mark: eye.mark, drawn: eye.drawn }));
      seen.push(await marks());
      for (const on of calls) {
        expect(await page.evaluate((to) => window.showcase.setWords(to), on)).toEqual({ words: on });
        seen.push(await marks());
      }
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      await done(page);
      return seen;
    };
    const [shown, off, onAgain] = await eyesOf({}, [false, true]);
    const [hidden, on] = await eyesOf({ [WORDS_WORD]: WORDS_OFF }, [true]);
    expect(shown.length).toBe(2);
    // The lines of the reading test are in each eye of the page opened with the words, or the test would tell nothing.
    shown.forEach((eye, i) => {
      expect(eye.mark).not.toBe(hidden[i].mark);
      expect(eye.drawn).toBeGreaterThan(hidden[i].drawn);
    });
    expect(off).toEqual(hidden);
    expect(onAgain).toEqual(shown);
    expect(on).toEqual(shown);
  });

  test('an emulator run: the greys of the stand-ins in a session are the flat view\'s, within one step of 255: the drawer applies the flat view\'s curve and the display\'s transfer itself where no last pass runs', async () => {
    const size = CONFIG.formats.preview;
    // The two presets the greys were measured at on the site as it ships: the start, and the hall of roots.
    const hall = Object.keys(CONFIG.units).find((unit) => unit === 'roots');
    // Where a preset stands the walker is the walk's word and no number of this test. An eye's field is taller than
    // the flat frame's, so what lies at his feet is in an eye and under the frame of the head held straight: MEASURED Dec 4, 2026 from the
    // start place of agent/walk 8fd6d429 (1.611 m further back on the boat): the deck before him fills 20,769 pixels
    // of an eye, none of that frame, and 112,592 of the frame with the head bowed. So the flat view is read
    // three times in the same state: the head straight as the state is made, and bowed and raised by half the flat
    // frame's own field in a take of the test's own, which together hold an eye's field up and down from any place.
    const { readWalkSources } = await import('../../src/walk/sources-node.ts');
    const { makeWorld, stillInputs } = await import('../../src/walk/state.ts');
    const still = stillInputs(makeWorld(readWalkSources(ROOT), []));
    const halfField = CONFIG.formats.captureFovDegrees / 2;
    expect(halfField).toBeGreaterThan(0);
    /** The inputs of a few ticks with the head turned about its own axis from ear to ear: under 0 bowed, over 0 raised. */
    const headHeld = (deg) => {
      const half = (deg * Math.PI) / 360;
      return [0, 1, 2, 3].map((tick) => ({ tick, ...still, head: { p: still.head.p, q: [Math.sin(half), 0, 0, Math.cos(half)] } }));
    };
    for (const preset of [START_PRESET, hall]) {
      const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', preset }, EMULATOR, size);
      await page.evaluate((eyeHeightM) => {
        window.emulator.stereoEnabled = true;
        window.emulator.primaryInputMode = 'controller';
        window.emulator.position.set(0, eyeHeightM, 0);
      }, CONFIG.walk.eyeHeightM);
      // The flat view of the same state, through its last pass: bowed, raised, and last straight, at tick 0 with no
      // inputs, as the page stands when the session is entered.
      const counted = new Map();
      const newColours = [];
      for (const [inputs, index] of [[headHeld(-halfField), 1], [headHeld(halfField), 1], [[], 0]]) {
        const flat = await page.evaluate(async ({ take, index }) => {
          await window.showcase.loadTake(take);
          await window.showcase.frame(index);
          return { ...window.showcase.pixels(), tick: window.showcase.state().tick };
        }, { take: { preset, seed: CONFIG.seed, inputs }, index });
        // A frame with the head turned is drawn after its inputs were read; the straight one is the state as made.
        if (index > 0) expect(flat.tick, preset).toBeGreaterThan(0);
        else expect(flat.tick, preset).toBe(0);
        const rgb = Buffer.from(flat.base64, 'base64');
        expect(rgb.length).toBe(flat.width * flat.height * 3);
        const before = counted.size;
        for (let i = 0; i < rgb.length; i += 3) {
          const colour = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
          counted.set(colour, (counted.get(colour) ?? 0) + 1);
        }
        newColours.push(counted.size - before);
      }
      // Each turn of the head showed what the others did not, or the three frames would be one frame.
      expect(newColours.every((n) => n > 0), `${preset}: new colours of each of the three flat frames: ${newColours.join(', ')}`).toBe(true);
      // A colour of the flat view counts where it fills more than a speck of the picture.
      const flatColours = [...counted.entries()].filter(([, n]) => n >= 16).map(([c]) => [c >> 16, (c >> 8) & 255, c & 255]);
      await handOutFrames(page);
      await page.evaluate(() => window.showcase.enterHeadset());
      const got = await eyesOn(page);
      // Where a look draws the flat view it draws the eyes too (the test above); without one the scene is drawn plain.
      const lookDraws = (await page.evaluate(() => window.showcase.info())).scene.lookDraws;
      expect(got.passes).toEqual(lookDraws ? [...SESSION_PASSES_LOOK] : [...SESSION_PASSES]);
      expect(got.eyes.length).toBe(2);
      for (const eye of got.eyes) {
        // The four colours that fill most of the eye, the dark where nothing stands left out.
        const main = eye.colours.filter(([r, g, b]) => r + g + b > 0).slice(0, 4);
        expect(main.length, preset).toBe(4);
        for (const [r, g, b, n] of main) {
          const nearest = Math.min(...flatColours.map((f) => Math.max(Math.abs(f[0] - r), Math.abs(f[1] - g), Math.abs(f[2] - b))));
          expect(nearest, `${preset}: ${r},${g},${b} fills ${n} pixels of an eye and is no colour of the flat view`).toBeLessThanOrEqual(1);
        }
      }
      expect((await page.evaluate(() => window.showcase.info())).world.device.colour).toMatch(/filmic curve and the display's transfer/);
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      await done(page);
    }
  }, 2);

  test('an emulator run: where a look draws the sample of the flat view it draws each eye of a session too, through its own passes and the last pass with its grade: an eye shows the look\'s sky and the stand-ins in the flat view\'s colours', async () => {
    const { LOOK_WORD, LOOK_SEEN } = await import('./small-world/small-look.ts');
    const size = CONFIG.formats.preview;
    const skies = [];
    // The small look, plain and with a grade of its own: the eye follows the flat view in both. The words that float
    // are left out of these pictures: a pixel is counted as drawn here where it is not black, and the shadow under a
    // letter may be black. MEASURED Dec 5, 2026 with engine.wordsSheetSharperSteps at 1: one pixel of 460,800 of an
    // eye stood black under the line of the small world (460,799 counted), and none with the words left out. The
    // words in a session are read by their own tests above.
    for (const grade of [null, EYE_GRADE]) {
      const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', [WORDS_WORD]: WORDS_OFF, [LOOK_WORD.draws]: '1', ...(grade === null ? {} : { [LOOK_WORD.grade]: grade }) }, EMULATOR, size, 'light');
      await page.evaluate((eyeHeightM) => {
        window.emulator.stereoEnabled = true;
        window.emulator.primaryInputMode = 'controller';
        window.emulator.position.set(0, eyeHeightM, 0);
      }, CONFIG.walk.eyeHeightM);
      const flat = await page.evaluate(async (take) => {
        await window.showcase.loadTake(take);
        await window.showcase.frame(0);
        return window.showcase.pixels();
      }, { preset: START_PRESET, seed: CONFIG.seed, inputs: [] });
      const rgb = Buffer.from(flat.base64, 'base64');
      const counted = new Map();
      for (let i = 0; i < rgb.length; i += 3) {
        const colour = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
        counted.set(colour, (counted.get(colour) ?? 0) + 1);
      }
      const byCount = [...counted.entries()].sort((p, q) => q[1] - p[1]);
      const flatColours = byCount.filter(([, n]) => n >= 16).map(([c]) => [c >> 16, (c >> 8) & 255, c & 255]);
      // The look's sky fills most of the flat view, and it is no grey.
      const sky = flatColours[0];
      expect(sky[2] - sky[0], `the flat view's first colour ${sky}`).toBeGreaterThan(SKY_BLUE_OVER_RED);
      skies.push(sky);
      const before = await page.evaluate((seen) => ({ ...window[seen] }), LOOK_SEEN);
      await handOutFrames(page);
      await page.evaluate(() => window.showcase.enterHeadset());
      const got = await eyesOn(page);
      const after = await page.evaluate((seen) => ({ ...window[seen] }), LOOK_SEEN);
      expect(got.passes).toEqual([...SESSION_PASSES_LOOK]);
      expect(got.eyes.length).toBe(2);
      // The look began each frame of the session once and drew a sample for each of its two eyes; the session
      // goes on by itself while the test asks, so the count is at least the frames the answer names.
      expect(after.frames - before.frames).toBeGreaterThanOrEqual(got.framesDrawn);
      expect(after.samples - before.samples).toBe(2 * (after.frames - before.frames));
      // Each frame of the session it was told the page's tier by its name, and one sample an eye.
      const toldInSession = after.tiers.slice(before.tiers.length);
      expect(toldInSession.length).toBe(after.frames - before.frames);
      for (const got of toldInSession) expect(got).toEqual(['rough', 1]);
      for (const eye of got.eyes) {
        // Every pixel of the eye is drawn: the sky stands where nothing else does.
        expect(eye.drawn).toBe(eye.pixels);
        const main = eye.colours.slice(0, 4);
        const near = ([r, g, b], f) => Math.max(Math.abs(f[0] - r), Math.abs(f[1] - g), Math.abs(f[2] - b));
        // The sky of the flat view, grade and all, is one of the colours that fill most of the eye.
        expect(Math.min(...main.map((m) => near(m, sky))), `grade ${grade}: the eye's first colours ${main.join(' | ')} against the flat view's sky ${sky}`).toBeLessThanOrEqual(1);
        for (const [r, g, b, n] of main) {
          const nearest = Math.min(...flatColours.map((f) => near([r, g, b], f)));
          expect(nearest, `grade ${grade}: ${r},${g},${b} fills ${n} pixels of an eye and is no colour of the flat view`).toBeLessThanOrEqual(1);
        }
      }
      // The two eyes stand apart, each where the device has it on the rig.
      expect(got.eyes[0].at).not.toEqual(got.eyes[1].at);
      expect(got.eyes[0].mark).not.toBe(got.eyes[1].mark);
      const colour = (await page.evaluate(() => window.showcase.info())).world.device.colour;
      expect((await page.evaluate(() => window.showcase.info())).scene.lookDraws).toBe(true);
      expect(colour).toMatch(/the look's own sample for each eye/);
      expect(colour).toMatch(/filmic curve and the display's transfer/);
      // The flat view draws as before once the frame of the session is over.
      const again = await page.evaluate(async () => {
        await window.showcase.frame(0);
        return window.showcase.pixels().base64;
      });
      expect(again).toBe(flat.base64);
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      await done(page);
    }
    // The grade reaches the eye: the two skies differ, as the two flat views do.
    expect(skies[0]).not.toEqual(skies[1]);
  });

  test('an emulator run: an eye the device gives no size is not drawn: where one eye is laid over the whole layer and the other has no width, a look draws the one alone, and the page says nothing', async () => {
    const { LOOK_WORD, LOOK_SEEN } = await import('./small-world/small-look.ts');
    // The emulator as it starts shows one eye: the first over the whole layer, the second with no width. So does the
    // site as it ships when a test enters a session on it without asking for two.
    const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', [LOOK_WORD.draws]: '1' }, EMULATOR, SIZE, 'light');
    await page.evaluate((eyeHeightM) => {
      window.emulator.primaryInputMode = 'controller';
      window.emulator.position.set(0, eyeHeightM, 0);
    }, CONFIG.walk.eyeHeightM);
    const before = await page.evaluate((seen) => ({ ...window[seen] }), LOOK_SEEN);
    await handOutFrames(page);
    await page.evaluate(() => window.showcase.enterHeadset());
    const got = await eyesOn(page);
    const after = await page.evaluate((seen) => ({ ...window[seen] }), LOOK_SEEN);
    expect(got.passes).toEqual([...SESSION_PASSES_LOOK]);
    expect(got.eyes.length).toBe(2);
    const sized = got.eyes.filter((eye) => eye.part[2] > 0 && eye.part[3] > 0);
    expect(sized.length).toBe(1);
    expect(sized[0].part).toEqual([0, 0, SIZE.width, SIZE.height]);
    expect(sized[0].drawn).toBe(sized[0].pixels);
    expect(sized[0].pixels).toBe(SIZE.width * SIZE.height);
    // One sample of the look a frame: the eye that has a size, and no buffer of no size made for the other.
    expect(after.frames - before.frames).toBeGreaterThanOrEqual(got.framesDrawn);
    expect(after.samples - before.samples).toBe(after.frames - before.frames);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('an emulator run: a session the device ends by itself is over for the page too; the flat view draws as before, the ticks go on, and the page enters again', async () => {
    // The session the page was given is kept by the test, so that it can be ended from outside the page's own code, as a device does.
    const kept = `${EMULATOR}
;(() => { const xr = navigator.xr; const ask = xr.requestSession.bind(xr); xr.requestSession = async (...a) => { const s = await ask(...a); window.sessionGiven = s; return s; }; })();`;
    const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }, kept, SIZE, 'light');
    const device = async () => (await page.evaluate(() => window.showcase.info())).world.device;
    const flat = () => page.evaluate((view) => window.showcase.still(view).then((r) => ({ width: r.width, height: r.height, drawCalls: r.drawCalls > 0 })), Object.keys(CONFIG.views)[0]);
    await page.evaluate(() => {
      window.emulator.stereoEnabled = true;
      window.emulator.primaryInputMode = 'controller';
    });
    const flatBefore = await flat();
    await page.evaluate(() => window.showcase.enterHeadset());
    const first = await page.evaluate(() => window.showcase.headsetEyes());
    expect(first.eyes.length).toBe(2);
    expect(await device()).toMatchObject({ inSession: true, drawnInto: true });
    await page.evaluate(() => window.sessionGiven.end());
    await waitOnPage(page, () => window.showcase.info().world.device.inSession === false);
    const drawnTill = (await device()).framesDrawn;
    expect(await flat()).toEqual(flatBefore);
    const tick = (await page.evaluate(() => window.showcase.state())).tick;
    await page.evaluate(() => window.showcase.step(3));
    expect((await page.evaluate(() => window.showcase.state())).tick).toBe(tick + 3);
    // No frame of the ended session was drawn after its end.
    expect((await device()).framesDrawn).toBe(drawnTill);
    // And the page enters again: a new session is asked, and both eyes are drawn.
    await page.evaluate(() => window.showcase.enterHeadset());
    const again = await page.evaluate(() => window.showcase.headsetEyes());
    expect(again.eyes.length).toBe(2);
    for (const eye of again.eyes) expect(eye.drawn).toBeGreaterThan(eye.pixels / 2);
    expect(await device()).toMatchObject({ inSession: true });
    expect((await device()).framesDrawn).toBeGreaterThan(drawnTill);
    await page.evaluate(() => window.showcase.leaveHeadset());
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('an emulator run: the same inputs give the same state with a session and without one', async () => {
    const address = { mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' };
    const TICKS = HZ;
    // With a session: the emulator's head and hands stand, one tick is made, then the other hand's stick walks.
    const { page } = await openAt(address, EMULATOR, SIZE, 'light');
    const state = (on) => on.evaluate(() => window.showcase.state());
    // The emulator's next frame, read by the page: handed out by the test and counted by the page, never slept for.
    const seen = () => seenOn(page);
    await page.evaluate(() => {
      const e = window.emulator;
      e.primaryInputMode = 'controller';
      e.position.set(0.1, 1.5, 0.05);
      e.controllers.right.position.set(0.25, 1.1, -0.4);
      e.controllers.left.position.set(-0.25, 1.0, -0.3);
    });
    await handOutFrames(page);
    await page.evaluate(() => window.showcase.enterHeadset());
    await seen();
    await page.evaluate(() => window.showcase.step(1));
    const stood = await state(page);
    // The rig stands at the world's origin and looks straight in, so the poses of the state are the device's own.
    expect(stood.walker.rig).toEqual({ p: [0, 0, 0], yawDeg: 0 });
    await page.evaluate(() => window.emulator.controllers.left.updateAxes('thumbstick', 0, -1));
    await seen();
    await page.evaluate((t) => window.showcase.step(t), TICKS);
    const within = await state(page);
    expect(within.walker.rig.p[2]).toBeLessThan(-0.5);

    // Without a session: the same poses and the same push, as a list of inputs (inputs() plays up to its last input's tick).
    const other = await openAt(address, EMULATOR, SIZE, 'light');
    const poses = { head: stood.walker.head, hands: stood.walker.hands };
    await other.page.evaluate(({ list, ticks }) => {
      window.showcase.inputs(list);
      window.showcase.step(ticks);
    }, { list: [{ tick: 0, ...poses }, { tick: 1, ...poses, move: { forward: 1, right: 0 } }], ticks: TICKS });
    const without = await state(other.page);
    expect((await other.page.evaluate(() => window.showcase.info())).world.device.inSession).toBe(false);
    expect(without.tick).toBe(within.tick);
    expect(JSON.stringify(without.walker)).toBe(JSON.stringify(within.walker));
    expect(JSON.stringify(without.slots)).toBe(JSON.stringify(within.slots));
    await page.evaluate(() => window.showcase.leaveHeadset());
  });

  test('an emulator run: the start panel shows one button where the browser can give a session, a session is asked only from its press, and the control beside it switches smooth turning on', async () => {
    // The page's own asking is counted: the browser's requestSession is wrapped before the page's code runs.
    const COUNTED = `${EMULATOR};(() => { const xr = navigator.xr; const real = xr.requestSession.bind(xr); window.sessionsAsked = 0; xr.requestSession = (...a) => { window.sessionsAsked += 1; return real(...a); }; })();`;
    const { page } = await openAt({ mode: 'live', tier: 'rough', scene: 'world' }, COUNTED, SIZE, 'light');
    const headset = async () => (await page.evaluate(() => window.showcase.info())).world.headset;
    await waitOnPage(page, () => !document.getElementById('startPanel').hidden);
    expect(await page.evaluate(() => document.querySelectorAll('#startPanel button').length)).toBe(1);
    // The panel is there and no session was asked for; nor is one after frames of the flat view.
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(0);
    await waitOnPage(page, () => window.showcase.info().shown.frames >= 3);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(0);
    expect(await headset()).toMatchObject({ inSession: false, drawnInto: false, turn: CONFIG.walk.turn.headset });
    // The control beside the button: smooth turning on, and off again.
    await page.check('#smooth');
    expect((await headset()).turn).toBe(TURNS[1]);
    await page.uncheck('#smooth');
    expect((await headset()).turn).toBe(TURNS[0]);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(0);
    // The press.
    await page.click('#enter');
    await waitOnPage(page, () => window.showcase.info().world.headset.framesDrawn >= 2);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(1);
    expect(await headset()).toMatchObject({ inSession: true, drawnInto: true, passes: ['scene'] });
    await page.evaluate(() => window.showcase.leaveHeadset());

    // A browser with no WebXR: the panel stays away.
    const bare = await openAt({ mode: 'live', tier: 'rough', scene: 'world' }, 'delete Navigator.prototype.xr;', SIZE, 'light');
    await waitOnPage(bare.page, () => window.showcase.info().shown.frames >= 3);
    expect(await bare.page.evaluate(() => document.getElementById('startPanel').hidden)).toBe(true);
  });

  test('in a browser with no WebXR the page has no session to enter, and says s', async () => {
    const { page } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }, 'delete Navigator.prototype.xr;', SIZE, 'light');
    const error = await page.evaluate(() => window.showcase.enterHeadset().then(() => null, (e) => String(e.message)));
    expect(error).toMatch(/no WebXR/);
  });

  test('an emulator run: an eye the passes lay over half its part alone is counted as half drawn, and as whole where they lay it whole, its black pixels with it: a pixel nothing drew is told from one drawn black', async () => {
    const { LOOK_WORD } = await import('./small-world/small-look.ts');
    // The test can hold what is drawn into the session's layer to the layer's left part: every draw into it is
    // cut there (a scissor of the test's own round the draw, and the state it found put back), and no clear is.
    // So the right part keeps the colour of the layer's clear: pixels that nothing drew, as an eye left out has.
    const halved = `${EMULATOR}
;(() => { const P = WebGL2RenderingContext.prototype; window.layerDraws = 0;
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
    const draw = P[name];
    P[name] = function (...a) {
      if (!window.layOver || this.getParameter(this.DRAW_FRAMEBUFFER_BINDING) !== null) return draw.apply(this, a);
      const was = this.isEnabled(this.SCISSOR_TEST);
      const box = this.getParameter(this.SCISSOR_BOX);
      this.enable(this.SCISSOR_TEST);
      this.scissor(0, 0, window.layOver, this.drawingBufferHeight);
      window.layerDraws += 1;
      try { return draw.apply(this, a); } finally { this.scissor(box[0], box[1], box[2], box[3]); if (!was) this.disable(this.SCISSOR_TEST); }
    };
  } })();`;
    const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', [LOOK_WORD.draws]: '1' }, halved, SIZE, 'light');
    await page.evaluate((eyeHeightM) => {
      window.emulator.primaryInputMode = 'controller';
      window.emulator.position.set(0, eyeHeightM, 0);
    }, CONFIG.walk.eyeHeightM);
    await handOutFrames(page);
    await page.evaluate(() => window.showcase.enterHeadset());
    const sizedOf = (got) => got.eyes.filter((eye) => eye.part[2] > 0 && eye.part[3] > 0);
    // Laid whole, with the floating words: the eye is counted whole. The stronger shadow of the small world's
    // line is 0, 0, 0 at a pixel of it (MEASURED Dec 10, 2026: x 185, y 71 from the bottom): drawn, and counted.
    const whole = await eyesOn(page);
    expect(sizedOf(whole).length).toBe(1);
    expect(sizedOf(whole)[0].part).toEqual([0, 0, SIZE.width, SIZE.height]);
    expect(sizedOf(whole)[0].drawn).toBe(SIZE.width * SIZE.height);
    // Laid over the left half alone: just the left half is counted, to the pixel.
    await page.evaluate((over) => { window.layOver = over; }, SIZE.width / 2);
    const half = await eyesOn(page);
    expect(await page.evaluate(() => window.layerDraws)).toBeGreaterThan(0);
    expect(sizedOf(half)[0].pixels).toBe(SIZE.width * SIZE.height);
    expect(sizedOf(half)[0].drawn).toBe((SIZE.width / 2) * SIZE.height);
    expect(sizedOf(half)[0].mark).not.toBe(sizedOf(whole)[0].mark);
    // Laid over nothing but the first column: one column is counted.
    await page.evaluate(() => { window.layOver = 1; });
    expect(sizedOf(await eyesOn(page))[0].drawn).toBe(SIZE.height);
    // And whole again, the very picture it was.
    await page.evaluate(() => { window.layOver = 0; });
    const again = await eyesOn(page);
    expect(sizedOf(again)[0].drawn).toBe(SIZE.width * SIZE.height);
    expect(sizedOf(again)[0].mark).toBe(sizedOf(whole)[0].mark);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  test('an emulator run: an eye nothing drew reads 0 of its pixels, through the look as the session draws it: the clear\'s mark comes through to the read unchanged at every pixel, and the eye is whole again after', async () => {
    const { LOOK_WORD } = await import('./small-world/small-look.ts');
    // The test can cut every draw into the session's layer away (a scissor of no size round the draw, and the
    // state it found put back); no clear is cut. So the whole eye keeps the colour of the layer's clear: an eye
    // that nothing drew. It is counted as 0 only if every pixel of the first read holds the mark to the byte.
    const none = `${EMULATOR}
;(() => { const P = WebGL2RenderingContext.prototype; window.layerDraws = 0;
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
    const draw = P[name];
    P[name] = function (...a) {
      if (!window.layNothing || this.getParameter(this.DRAW_FRAMEBUFFER_BINDING) !== null) return draw.apply(this, a);
      const was = this.isEnabled(this.SCISSOR_TEST);
      const box = this.getParameter(this.SCISSOR_BOX);
      this.enable(this.SCISSOR_TEST);
      this.scissor(0, 0, 0, 0);
      window.layerDraws += 1;
      try { return draw.apply(this, a); } finally { this.scissor(box[0], box[1], box[2], box[3]); if (!was) this.disable(this.SCISSOR_TEST); }
    };
  } })();`;
    const { page, said } = await openAt({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', [LOOK_WORD.draws]: '1' }, none, SIZE, 'light');
    await page.evaluate((eyeHeightM) => {
      window.emulator.primaryInputMode = 'controller';
      window.emulator.position.set(0, eyeHeightM, 0);
    }, CONFIG.walk.eyeHeightM);
    await handOutFrames(page);
    await page.evaluate(() => window.showcase.enterHeadset());
    const sizedOf = (got) => got.eyes.filter((eye) => eye.part[2] > 0 && eye.part[3] > 0);
    const PIXELS = SIZE.width * SIZE.height;
    expect(PIXELS).toBe(57600);
    // As the session draws it, the look and the floating words with it: whole.
    const whole = await eyesOn(page);
    expect(sizedOf(whole).length).toBe(1);
    expect(sizedOf(whole)[0].part).toEqual([0, 0, SIZE.width, SIZE.height]);
    expect(sizedOf(whole)[0].pixels).toBe(PIXELS);
    expect(sizedOf(whole)[0].drawn).toBe(PIXELS);
    // Nothing drawn into the layer, the same passes asked: 0 of 57,600.
    await page.evaluate(() => { window.layNothing = true; });
    const empty = await eyesOn(page);
    expect(await page.evaluate(() => window.layerDraws), 'the passes asked their draws, and each was cut away').toBeGreaterThan(0);
    expect(empty.passes).toEqual(whole.passes);
    expect(sizedOf(empty).length).toBe(1);
    expect(sizedOf(empty)[0].pixels).toBe(PIXELS);
    expect(sizedOf(empty)[0].drawn, 'an eye nothing drew').toBe(0);
    // The eye as the frame leaves it is the black of the layer's own clear, at every pixel.
    expect(sizedOf(empty)[0].colours[0]).toEqual([0, 0, 0, PIXELS]);
    expect(sizedOf(empty)[0].mark).not.toBe(sizedOf(whole)[0].mark);
    // And whole again, the very picture it was.
    await page.evaluate(() => { window.layNothing = false; });
    const again = await eyesOn(page);
    expect(sizedOf(again)[0].drawn).toBe(PIXELS);
    expect(sizedOf(again)[0].mark).toBe(sizedOf(whole)[0].mark);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });
});

function refuseOneCall() {
  const real = WebGL2RenderingContext.prototype.getError;
  window.refuseNext = false;
  WebGL2RenderingContext.prototype.getError = function getError() {
    if (window.refuseNext) {
      window.refuseNext = false;
      return this.INVALID_OPERATION;
    }
    return real.call(this);
  };
}

part('faults', 'a call the graphics side refused', () => {
  test('is thrown by the frame in capture, as before', async () => {
    const { page } = await openAt({ mode: 'capture', tier: 'rough' }, refuseOneCall);
    await page.evaluate(async (size) => {
      await window.showcase.ready;
      window.showcase.setFormat(size);
    }, SIZE);
    await page.evaluate(async (t) => {
      await window.showcase.loadTake(t);
      await window.showcase.frame(0);
    }, TAKE);
    await expect(page.evaluate(() => {
      window.refuseNext = true;
      return window.showcase.frame(1);
    })).rejects.toThrow(/refused a call.*WebGL error 0x502/);
  });

  test('stops the drawing in a window and says so on the page, after a resize too', async () => {
    const { page } = await openAt({ mode: 'live', tier: 'rough', scene: 'testscene' }, refuseOneCall, { width: 480, height: 320 }, 'light');
    await page.evaluate(async () => {
      await window.showcase.ready;
      window.refuseNext = true;
    });
    await page.setViewportSize({ width: 400, height: 300 });
    await waitOnPage(page, () => {
      const el = document.getElementById('notice');
      return el && !el.hidden && /refused a call/.test(el.textContent);
    });
    const notice = await page.evaluate(() => document.getElementById('notice').textContent);
    expect(notice).toMatch(/stopped drawing.*WebGL error 0x502/);
    await page.context().close();
  });
});

part('faults', 'a graphics context that is taken from the page for a while', () => {
  test('holds the world and says so, and the drawing goes on when it is given back: while it is lost no tick runs, no frame is counted and the page tells the visitor; given back, the words are gone, the ticks go on from where they stood, the gathering starts anew and the picture stands nearer to the one before than to an empty one', async () => {
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'testscene' }, undefined, { width: 2 * SIZE.width, height: 2 * SIZE.height }, 'light');
    await holdFrames(page);
    await framesUntil(page, () => document.getElementById('loading').hidden); // the walk holds its start under the loading line (src/capture/loading.ts, StartHold)
    // The page is held to its ticks: a frame is handed out so long after the one before as so many ticks last.
    const tickMs = 1000 / CONFIG.clock.tickHz;
    const most = CONFIG.clock.maxCatchUpTicks;
    const frameAfter = async (ticks) => expect(await page.evaluate((ms) => window.frame(ms), ticks * tickMs), 'a frame of the page waited to be run').toBeGreaterThan(0);
    const now = () => page.evaluate(() => {
      const notice = document.getElementById('notice');
      return { tick: window.showcase.state().tick, shown: window.showcase.info().shown, notice: notice.hidden ? null : notice.textContent };
    });
    // The picture on the page's canvas, three bytes a pixel.
    const picture = () => page.evaluate(() => {
      const view = document.getElementById('view');
      const flat = document.createElement('canvas');
      [flat.width, flat.height] = [view.width, view.height];
      const pen = flat.getContext('2d');
      pen.drawImage(view, 0, 0);
      const px = pen.getImageData(0, 0, flat.width, flat.height).data;
      const rgb = [];
      for (let i = 0; i < px.length; i += 4) rgb.push(px[i], px[i + 1], px[i + 2]);
      return rgb;
    });
    // Longer than the clock runs in one frame: it runs its most and carries nothing over. Then half a tick is
    // carried, so that a frame of whole ticks runs just those whatever the last bit of the sum says.
    await frameAfter(2 * most);
    await frameAfter(1.5);
    for (let i = 0; i < most; i += 1) await frameAfter(1);
    const before = await now();
    const pictureBefore = await picture();
    expect(before.shown.lost, 'no context was lost yet').toBe(0);
    expect(before.notice, 'the page says nothing yet').toBe(null);
    expect(before.shown.gathered, 'the page gathers its frames').toBeGreaterThan(1);

    // The page's own context gives its render path only the extensions proved portable, so the one that takes a
    // context away and gives it back is asked of the browser itself.
    await page.evaluate(() => {
      const view = document.getElementById('view');
      window.contextSaid = [];
      view.addEventListener('webglcontextlost', () => window.contextSaid.push('lost'));
      view.addEventListener('webglcontextrestored', () => window.contextSaid.push('back'));
      window.taker = WebGL2RenderingContext.prototype.getExtension.call(view.getContext('webgl2'), 'WEBGL_lose_context');
      window.taker.loseContext();
    });
    await waitOnPage(page, () => window.contextSaid.includes('lost'));
    for (let i = 0; i < most; i += 1) await frameAfter(1);
    const lost = await now();
    expect(lost.tick, 'the world waits at its tick while nothing can be drawn').toBe(before.tick);
    expect(lost.shown.frames, 'no frame is counted as shown while nothing can be drawn').toBe(before.shown.frames);
    expect(lost.shown.lost).toBe(1);
    expect(lost.notice).toMatch(/picture is lost.*the world waits/);

    await page.evaluate(() => window.taker.restoreContext());
    await waitOnPage(page, () => window.contextSaid.includes('back'));
    await frameAfter(1);
    const back = await now();
    expect(back.notice, 'the words are taken away when the picture is back').toBe(null);
    expect(back.tick, 'the ticks go on from where they stood').toBe(before.tick + 1);
    expect(back.shown.frames).toBe(before.shown.frames + 1);
    expect(back.shown.lost).toBe(1);
    expect(back.shown.gathered, 'what was gathered went with the old buffers').toBeLessThan(before.shown.gathered);
    const pictureBack = await picture();
    expect(pictureBack.length).toBe(pictureBefore.length);
    let fromBefore = 0;
    let fromEmpty = 0;
    for (let i = 0; i < pictureBefore.length; i += 1) {
      fromBefore += Math.abs(pictureBack[i] - pictureBefore[i]);
      fromEmpty += pictureBefore[i];
    }
    console.log(`a context lost and given back: the picture after it stands ${(fromBefore / pictureBefore.length).toFixed(2)} of 255 from the one before, an empty one ${(fromEmpty / pictureBefore.length).toFixed(2)}`);
    expect(fromEmpty, 'the picture before is not empty').toBeGreaterThan(0);
    expect(fromBefore).toBeLessThan(fromEmpty);
    // The drawing goes on: more frames are shown and gathered, and the page named no fault.
    for (let i = 0; i < most; i += 1) await frameAfter(1);
    const on = await now();
    expect(on.tick).toBe(back.tick + most);
    expect(on.shown.gathered).toBeGreaterThan(back.shown.gathered);
    expect(on.notice).toBe(null);
    expect(await page.evaluate(() => window.showcase.state().fault ?? null), 'state() names no fault').toBe(null);
    // A window of another size after it: the buffers of the old size were made before the loss, and three.js
    // deletes them by handles of the context that is gone. The graphics side refuses that, and it is no fault
    // of a frame: the page draws on in the new buffers and names none.
    const next = { width: 3 * SIZE.width, height: 3 * SIZE.height };
    await page.setViewportSize(next);
    await framesUntil(page, shownAt, { size: next, after: on.shown.frames });
    for (let i = 0; i < most; i += 1) await frameAfter(1);
    const resized = await now();
    expect([resized.shown.width, resized.shown.height]).toEqual([next.width, next.height]);
    expect(resized.shown.frames).toBeGreaterThan(on.shown.frames + most);
    expect(resized.notice, 'no words on the page after the resize').toBe(null);
    expect(await page.evaluate(() => window.showcase.state().fault ?? null), 'state() names no fault after the resize').toBe(null);
    const refused = await page.evaluate(() => {
      const gl = document.getElementById('view').getContext('webgl2');
      const codes = [];
      for (let e = gl.getError(); e !== gl.NO_ERROR && codes.length < 8; e = gl.getError()) codes.push(`0x${e.toString(16)}`);
      return codes;
    });
    console.log(`a context lost and given back, then a resize: the graphics side refused ${refused.length === 0 ? 'nothing' : refused.join(', ')} of the old buffers' dropping`);
    expect(said.filter((line) => /error/i.test(line)), 'the page said no error').toEqual([]);
    await page.context().close();
  });

  test('counts a context that was taken and given back between two frames, where no frame met it lost: a tab laid aside draws no frame, so the page learns of it from the canvas alone; it is one loss like any other, the window may take a new size before the next frame, and the page draws on and names no fault', async () => {
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'testscene' }, undefined, { width: 2 * SIZE.width, height: 2 * SIZE.height }, 'light');
    await holdFrames(page);
    const tickMs = 1000 / CONFIG.clock.tickHz;
    const most = CONFIG.clock.maxCatchUpTicks;
    const frameAfter = async (ticks) => expect(await page.evaluate((ms) => window.frame(ms), ticks * tickMs), 'a frame of the page waited to be run').toBeGreaterThan(0);
    const now = () => page.evaluate(() => {
      const notice = document.getElementById('notice');
      return { tick: window.showcase.state().tick, shown: window.showcase.info().shown, notice: notice.hidden ? null : notice.textContent };
    });
    await frameAfter(2 * most);
    await frameAfter(1.5);
    for (let i = 0; i < most; i += 1) await frameAfter(1);
    const before = await now();
    expect(before.shown.lost, 'no context was lost yet').toBe(0);
    expect(before.shown.gathered, 'the page gathers its frames').toBeGreaterThan(1);

    // Taken and given back, and no frame of the page between the two.
    await page.evaluate(() => {
      const view = document.getElementById('view');
      window.contextSaid = [];
      view.addEventListener('webglcontextlost', () => window.contextSaid.push('lost'));
      view.addEventListener('webglcontextrestored', () => window.contextSaid.push('back'));
      window.taker = WebGL2RenderingContext.prototype.getExtension.call(view.getContext('webgl2'), 'WEBGL_lose_context');
      window.taker.loseContext();
    });
    await waitOnPage(page, () => window.contextSaid.includes('lost'));
    await page.evaluate(() => window.taker.restoreContext());
    await waitOnPage(page, () => window.contextSaid.includes('back'));
    const unseen = await now();
    expect(unseen.shown.frames, 'no frame was drawn meanwhile').toBe(before.shown.frames);
    expect(unseen.shown.lost, 'and so none has met it yet').toBe(0);

    // A window of another size before the next frame: the buffers of the old size and what was gathered were made
    // in the context that is gone.
    const next = { width: 3 * SIZE.width, height: 3 * SIZE.height };
    await page.setViewportSize(next);
    await framesUntil(page, shownAt, { size: next, after: before.shown.frames });
    for (let i = 0; i < most; i += 1) await frameAfter(1);
    const on = await now();
    expect(on.shown.lost, 'the loss no frame met is counted once').toBe(1);
    expect([on.shown.width, on.shown.height]).toEqual([next.width, next.height]);
    expect(on.shown.frames).toBeGreaterThan(before.shown.frames + most);
    expect(on.tick, 'the ticks went on').toBeGreaterThan(before.tick);
    expect(on.shown.gathered, 'the gathering goes on in the new buffers').toBeGreaterThan(1);
    expect(on.notice, 'no words on the page').toBe(null);
    expect(await page.evaluate(() => window.showcase.state().fault ?? null), 'state() names no fault').toBe(null);
    expect(said.filter((line) => /error/i.test(line)), 'the page said no error').toEqual([]);
    await page.context().close();
  });

  test('after a context was given back, a thing made before the loss may be dropped in any frame, the first one too: the graphics side refuses that delete, which says nothing about the frame, and the page draws on; a call of a frame itself that is refused still stops the drawing, and is told with its own number', async () => {
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'testscene' }, undefined, { width: 2 * SIZE.width, height: 2 * SIZE.height }, 'light');
    await holdFrames(page);
    const tickMs = 1000 / CONFIG.clock.tickHz;
    const most = CONFIG.clock.maxCatchUpTicks;
    const frameAfter = async (ticks) => expect(await page.evaluate((ms) => window.frame(ms), ticks * tickMs), 'a frame of the page waited to be run').toBeGreaterThan(0);
    const now = () => page.evaluate(() => {
      const notice = document.getElementById('notice');
      return { tick: window.showcase.state().tick, shown: window.showcase.info().shown, notice: notice.hidden ? null : notice.textContent, dropped: window.dropped, fault: window.showcase.state().fault ?? null };
    });
    await frameAfter(2 * most);
    await frameAfter(1.5);
    for (let i = 0; i < most; i += 1) await frameAfter(1);

    // Two things of the context that will be gone, as a stand-in or a line of words is one; then the loss, met by a frame.
    await page.evaluate(() => {
      const view = document.getElementById('view');
      const gl = view.getContext('webgl2');
      window.old = [gl.createTexture(), gl.createTexture()];
      window.dropped = 0;
      window.contextSaid = [];
      view.addEventListener('webglcontextlost', () => window.contextSaid.push('lost'));
      view.addEventListener('webglcontextrestored', () => window.contextSaid.push('back'));
      window.taker = WebGL2RenderingContext.prototype.getExtension.call(gl, 'WEBGL_lose_context');
      window.taker.loseContext();
    });
    await waitOnPage(page, () => window.contextSaid.includes('lost'));
    await frameAfter(1);
    await page.evaluate(() => window.taker.restoreContext());
    await waitOnPage(page, () => window.contextSaid.includes('back'));
    // At the first call that draws in the next frame the test does what three.js does when a thing is dropped: it
    // deletes through the context, by a handle of the context that is gone; and where it is told to, it first
    // makes a call that the graphics side refuses for its own sake (a switch that does not exist).
    await page.evaluate(() => {
      const gl = document.getElementById('view').getContext('webgl2');
      window.atDraw = null;
      for (const name of ['drawArrays', 'drawElements']) {
        const draw = gl[name].bind(gl);
        gl[name] = (...given) => {
          const what = window.atDraw;
          window.atDraw = null;
          if (what === 'refused') gl.enable(0);
          if (what) {
            gl.deleteTexture(window.old.pop());
            window.dropped += 1;
          }
          return draw(...given);
        };
      }
      window.atDraw = 'drop';
    });
    await frameAfter(1);
    const back = await now();
    expect(back.dropped, 'the old thing was dropped while the first frame in the given-back context was drawn').toBe(1);
    expect(back.shown.lost).toBe(1);
    expect(back.notice, 'the page draws on and says nothing').toBe(null);
    expect(back.fault, 'state() names no fault').toBe(null);
    for (let i = 0; i < most; i += 1) await frameAfter(1);
    const on = await now();
    expect(on.shown.frames).toBe(back.shown.frames + most);
    expect(on.fault).toBe(null);
    expect(said.filter((line) => /error/i.test(line)), 'the page said no error').toEqual([]);

    // A window of another size: its first frame is checked as ever. A call of that frame which the graphics side
    // refuses is told, though a delete of an old thing comes after it in the same frame.
    await page.evaluate(() => {
      window.atDraw = 'refused';
    });
    const next = { width: 3 * SIZE.width, height: 3 * SIZE.height };
    await page.setViewportSize(next);
    await expect(framesUntil(page, shownAt, { size: next, after: on.shown.frames })).rejects.toThrow(/stopped drawing.*refused a call.*0x500/);
    const stopped = await now();
    expect(stopped.dropped).toBe(2);
    expect(stopped.notice).toMatch(/stopped drawing.*0x500/);
    expect(stopped.fault, 'state() names the fault').not.toBe(null);
    await page.context().close();
  });
});

part('faults', 'the page where it cannot draw', () => {
  test('says so loudly in a browser with no WebGL2, and its ready fails instead of hanging', async () => {
    const { page } = await openAt({ mode: 'capture' }, () => {
      const real = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function getContext(kind, ...rest) {
        return /webgl/i.test(String(kind)) ? null : real.call(this, kind, ...rest);
      };
    });
    const failed = await page.evaluate(() => window.showcase.ready.then(() => null, (e) => String(e && e.message ? e.message : e)));
    expect(failed).toMatch(/WebGL2/);
    const notice = await page.evaluate(() => {
      const el = document.getElementById('notice');
      return el && !el.hidden ? el.textContent : null;
    });
    expect(notice).toMatch(/WebGL2/);
  });
});

// A source of particles (src/core/draw.ts, Particles; the lead's word of Dec 11, 2026, on the plan of n4070): water
// that flies. The drawer fills one mesh a source from the source and the tick alone (src/core/particles.ts), so a
// frame is the same bytes alone, in a run and out of order. The small world hands one source where the address asks.
part('world.particles', 'the world on the page', () => {
  test('a source of particles is drawn from the tick alone: a frame is the same bytes alone, in a run and out of order, the page says how many fly, and they are the part\'s own pixels', async () => {
    const { PARTICLES_WORD, SMALL_SOURCE, smallSourceOf } = await import('./small-world/small-world.ts');
    const { countOf, particlesAt } = await import('../../src/core/particles.ts');
    const source = smallSourceOf(Object.keys(CONFIG.units)[0]);
    const drawn = async (query, frames = null) => {
      const { page, said } = await worldPage(query);
      const got = await page.evaluate(async ({ view, frames, preset }) => {
        const out = [];
        if (frames === null) {
          const record = await window.showcase.still(view);
          out.push({ record, base64: window.showcase.pixels().base64, scene: window.showcase.info().scene });
        } else {
          await window.showcase.loadTake({ preset, frames: Math.max(...frames) + 1, inputs: [] });
          for (const index of frames) {
            const record = await window.showcase.frame(index);
            out.push({ record, base64: window.showcase.pixels().base64, scene: window.showcase.info().scene });
          }
        }
        return out;
      }, { view: Object.keys(CONFIG.views)[0], frames, preset: START_PRESET });
      // One page at a time: each is closed once its pictures are taken.
      await done(page);
      const all = got.map((one) => ({ ...one, rgb: Buffer.from(one.base64, 'base64') }));
      return { ...all[0], all, said };
    };
    const count = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 3) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n += 1; return n; };
    const asked = { [PARTICLES_WORD]: '1' };
    const FRAMES = [0, 10, 20];
    const bare = await drawn({}, FRAMES);
    const run = await drawn(asked, FRAMES);
    // The page names the part as a source's, apart from the stand-ins', the models' and the sheets', and nothing is said against the list.
    expect(run.said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    FRAMES.forEach((frame, i) => {
      const flying = countOf(particlesAt(source, run.all[i].record.tick, HZ));
      expect(bare.all[i].scene.particleParts, `frame ${frame}`).toEqual([]);
      expect(bare.all[i].scene.particlesInTheAir, `frame ${frame}`).toBe(0);
      expect(run.all[i].scene.particleParts, `frame ${frame}`).toEqual([SMALL_SOURCE.part]);
      // No look line draws a source yet: the part reads a stand-in's by the count alone (the lead's ruling of Dec 11, 2026, 4:54 AM MT).
      expect(run.all[i].scene.standInParts, `frame ${frame}`).toContain(SMALL_SOURCE.part);
      expect(run.all[i].scene.sourcesWithout, `frame ${frame}`).toEqual([{ part: SMALL_SOURCE.part, piece: null }]);
      expect(bare.all[i].scene.sourcesWithout, `frame ${frame}`).toEqual([]);
      expect(bare.all[i].scene.standInParts, `frame ${frame}`).not.toContain(SMALL_SOURCE.part);
      expect(run.all[i].scene.modelParts, `frame ${frame}`).not.toContain(SMALL_SOURCE.part);
      expect(run.all[i].scene.waterParts, `frame ${frame}`).not.toContain(SMALL_SOURCE.part);
      // How many fly is what the pure reckoning gives for the frame's own tick: nothing is stepped or kept on the page.
      expect(run.all[i].scene.particlesInTheAir, `frame ${frame}`).toBe(flying);
      // One mesh a source: one draw call more than the page without it, and two triangles a particle.
      expect(run.all[i].record.drawCalls, `frame ${frame}`).toBe(bare.all[i].record.drawCalls + 1);
      expect(run.all[i].record.triangles, `frame ${frame}`).toBe(bare.all[i].record.triangles + 2 * flying);
    });
    expect(run.all[1].record.tick).toBeGreaterThan(0);
    expect(run.all[2].scene.particlesInTheAir).toBeGreaterThan(30);
    // They are drawn: the picture is another than the one without the source, and another at another tick.
    expect(count(run.all[1].rgb, bare.all[1].rgb)).toBeGreaterThan(100);
    expect(count(run.all[2].rgb, bare.all[2].rgb)).toBeGreaterThan(100);
    expect(count(run.all[1].rgb, run.all[2].rgb)).toBeGreaterThan(count(bare.all[1].rgb, bare.all[2].rgb));
    // The tick alone places them: a frame is the same bytes in a run, out of order and alone on a fresh page.
    const back = await drawn(asked, [...FRAMES].reverse());
    FRAMES.forEach((frame, i) => expect(back.all[FRAMES.length - 1 - i].rgb.equals(run.all[i].rgb), `frame ${frame}`).toBe(true));
    const alone = await drawn(asked, [FRAMES[1]]);
    expect(alone.rgb.equals(run.all[1].rgb)).toBe(true);
    // A look of the source's part: the record names it in the list with its one source, no stand-in piece, no model and no sheet, and counts its own pixels.
    const looked = await drawn({ ...asked, part: SMALL_SOURCE.part });
    expect(looked.record.part).toMatchObject({ id: SMALL_SOURCE.part, inList: true, pieces: 0, standIn: true, sources: 1, undrawnSources: 1 });
    expect(looked.record.standIns.find((row) => row.part === SMALL_SOURCE.part)).toEqual({ part: SMALL_SOURCE.part, unit: looked.record.part.unit, pieces: 1 });
    expect(looked.record.part.models).toBeUndefined();
    expect(looked.record.part.sheets).toBeUndefined();
    expect(looked.scene.particlesInTheAir).toBe(countOf(particlesAt(source, looked.record.tick, HZ)));
    expect(looked.scene.particlesInTheAir).toBeGreaterThan(0);
    expect(looked.record.part.ownPixels).toBeGreaterThan(0);
    expect(looked.record.part.ownPixels).toBeLessThan(looked.record.part.ofPixels);
    // A part of the small world that is no source is told as it was: its row carries no such field.
    const other = await drawn({ ...asked, part: 'small.box' });
    expect(other.record.part.inList).toBe(true);
    expect(other.record.part.sources).toBeUndefined();
    expect(other.record.part.undrawnSources).toBeUndefined();
  });
});

part('world.sound', 'the world on the page', () => {
  test('a walk page of a repo that holds a pack index: every placed sound is traced to its row of the ledger and to its hash on the allow list, a cue with no piece plays nothing, no audio piece lies in the tree, and the page on which no cue has sounded asks for no address under audio/ and warns of nothing but the config\'s own line that the world is silent', async () => {
    // The deputy's notes n4122, point 3, and n4180 of Dec 11, 2026, with the lead's term of 11:52 AM MT: "It turns to
    // the page that has an index: placed cues traced to row and hash, silent cues still silent, no audio piece in the
    // tree; it asserts no less than before." A sound at a cue is a slice of a pack that the index names
    // (src/capture/cue-sound.ts); the index is audio/packs.json, text, taken into the code at build time (src/main.ts).
    // The repo holds one now, and the case stands on that: it never ends green without asking.
    expect(existsSync(rootPath('audio', 'packs.json')), 'the repo holds no pack index (audio/packs.json): this case asks the page that has one, and is never left to fail or taken out without the lead\'s word').toBe(true);
    const indexText = readFileSync(rootPath('audio', 'packs.json'), 'utf8');
    const index = JSON.parse(indexText);
    // The engine's own reader takes the index whole, and it names a slice: the world it tells of is not silent.
    const { CueSounds, readPackIndex } = await import('../../src/capture/cue-sound.ts');
    const slices = readPackIndex(index);
    expect(slices.size).toBeGreaterThan(0);
    // Placed sounds, traced to row and hash. A sound of the index is a take (`id`, as the packer writes it: the cue,
    // a point, the take's number) of the cue it sounds at, and that is a cue of the sound list (sound/cues.json). Its
    // row of the ledger (audio/LEDGER.csv, text) is there once and is kept. The allow list (ALLOWED, text, landed
    // before any piece was placed; its form is the one of batch S1, the deputy's note n4196: head lines begin with #,
    // two of them name the private repo and its head; then the columns, then one line a take) names it on one line,
    // with the same row and cue and with its hash: the sum of the take as it was bought, the first of the line's sums.
    // The index says the same row and the same hash of the sound, and names it a placeholder, mended or not: nothing
    // else is said of a sound. A take that is not on the list is in no pack.
    const ALLOWED = ['audio', 'ALLOW-LIST.csv'];
    const { parseLedger, OUTCOME } = await import('../../pipeline/sound/lib/ledger.mjs');
    const rows = parseLedger(readFileSync(rootPath('audio', 'LEDGER.csv'), 'utf8'));
    const cueIds = JSON.parse(readFileSync(rootPath('sound', 'cues.json'), 'utf8')).cues.map((cue) => cue.id);
    expect(existsSync(rootPath(...ALLOWED)), `the allow list (${ALLOWED.join('/')}) is not there: no piece is placed without it`).toBe(true);
    const allowLines = readFileSync(rootPath(...ALLOWED), 'utf8').split('\n').filter((line) => line.trim() !== '');
    const headLine = (word) => allowLines.filter((line) => line.startsWith(`# ${word}: `)).map((line) => line.slice(`# ${word}: `.length).trim());
    const [columns, ...lines] = allowLines.filter((line) => !line.startsWith('#')).map((line) => line.split(','));
    expect(columns).toEqual(['ledger_row', 'cue', 'take', 'sha256', 'ship_sha256']);
    const allowed = lines.map(([row, cue, take, sha256, shipSha256]) => ({ row: Number(row), cue, take, sha256, shipSha256 }));
    expect(allowed.length).toBeGreaterThan(0);
    expect(new Set(allowed.map((line) => line.take)).size, 'a take stands on the allow list twice').toBe(allowed.length);
    for (const line of allowed) expect(line.sha256, `${line.take}: its sum on the allow list`).toMatch(/^[0-9a-f]{64}$/);
    // The index names the list it was placed by: this file, by its own sum, and the private repo and head the list names.
    expect(headLine('repo').length).toBe(1);
    expect(headLine('head').map((head) => /^[0-9a-f]{40}$/.test(head))).toEqual([true]);
    expect(index.placing).toEqual({ status: 'placeholder', repo: headLine('repo')[0], head: headLine('head')[0], allowList: ALLOWED.join('/'), allowListSha256: createHash('sha256').update(readFileSync(rootPath(...ALLOWED))).digest('hex') });
    const placed = index.packs.flatMap((pack) => pack.sounds.map((sound) => ({ ...sound, file: pack.file })));
    expect(placed.length).toBeGreaterThan(0);
    expect(new Set(placed.map((sound) => sound.id)).size, 'a take lies in the packs twice').toBe(placed.length);
    for (const sound of placed) {
      expect(sound.id, `a sound of ${sound.file}`).toMatch(/^[^./]+\.[1-9][0-9]*$/);
      expect(sound.id.slice(0, sound.id.lastIndexOf('.')), sound.id).toBe(sound.cue);
      expect(cueIds, sound.id).toContain(sound.cue);
      expect(rows.filter((row) => row.cue_file === sound.id).map((row) => row.outcome), `${sound.id}: its row of the ledger`).toEqual([OUTCOME.kept]);
      const row = rows.findIndex((line) => line.cue_file === sound.id) + 1;
      const onList = allowed.filter((line) => line.take === sound.id);
      expect(onList.map((line) => [line.row, line.cue]), `${sound.id}: its one line of the allow list, with its row and its cue`).toEqual([[row, sound.cue]]);
      expect([sound.row, sound.takeSha256], `${sound.id}: its row and its hash, as the index says them`).toEqual([row, onList[0].sha256]);
      expect(sound.status, `${sound.id}: what the index names it`).toBe('placeholder');
      expect(['unfixed', 'mended before the placing'], `${sound.id}: its fix`).toContain(sound.fix);
      expect(slices.get(sound.cue).some((slice) => slice.file === sound.file), sound.id).toBe(true);
    }
    // The page has this index: the script of the built site holds every pack's name, and none of a pack the index does not name.
    const scripts = readdirSync(join(dirs.light, 'assets')).filter((name) => name.endsWith('.js')).map((name) => readFileSync(join(dirs.light, 'assets', name), 'utf8')).join('\n');
    for (const pack of index.packs) expect(scripts.includes(pack.file), `${pack.file} in the page's scripts`).toBe(true);
    expect([...new Set(scripts.match(/\bpack-[0-9]+\.[a-z0-9]+\b/g) ?? [])].sort()).toEqual(index.packs.map((pack) => pack.file).sort());
    // Silent cues stay silent, by the engine's own rule: a cue of the sound list that has no piece in a pack plays
    // nothing when it happens, a cue with one plays one slice of a pack the index names, and nothing but a cue plays.
    const silentCues = cueIds.filter((id) => !slices.has(id));
    expect(silentCues.length).toBe(cueIds.length - slices.size);
    expect(silentCues.length).toBeGreaterThan(0);
    // Silent, listed: the index's own list of the silent cues is this one, and every take of the allow list is placed
    // or stands in the index's list of the silent takes with its reason, its row and its cue, and no take stands in
    // both or twice. (The placing may name there a kept take that the list lacks: it is in no pack, as asked above.)
    expect([...index.silentCues].sort()).toEqual([...silentCues].sort());
    for (const entry of index.silent) expect(typeof entry.why === 'string' && entry.why !== '', `${entry.take}: why it stays silent`).toBe(true);
    const told = [...placed.map((sound) => sound.id), ...index.silent.map((entry) => entry.take)];
    expect(new Set(told).size, 'a take is placed and silent, or named twice').toBe(told.length);
    expect(allowed.filter((line) => !told.includes(line.take)).map((line) => line.take), 'takes of the allow list that the index does not tell of').toEqual([]);
    for (const entry of index.silent) for (const line of allowed.filter((one) => one.take === entry.take)) expect([entry.row, entry.cue], `${entry.take}: silent, with its row and its cue`).toEqual([line.row, line.cue]);
    const sounds = new CueSounds(slices);
    for (const id of silentCues) expect(sounds.after([{ kind: 'cue', cue: id }]), id).toEqual([]);
    for (const id of slices.keys()) expect(sounds.after([{ kind: 'cue', cue: id }]).map((slice) => [slice.cue, index.packs.some((pack) => pack.file === slice.file)]), id).toEqual([[id, true]]);
    expect(sounds.after([{ kind: 'step', cue: [...slices.keys()][0] }, { cue: [...slices.keys()][0] }])).toEqual([]);
    // No audio piece in the tree: of every file git knows here or would take up, none is named as a sound is, and
    // none that lies here begins as a sound file does (WAVE, Ogg, FLAC, an MP3 with its tag or bare, AIFF, an M4A).
    // The index tells of packs and holds none: it is text, and no line of it is long enough to hold a piece.
    const { closeSync, openSync, readSync } = await import('node:fs');
    const tree = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString('utf8').split('\0').filter(Boolean);
    expect(tree).toContain('audio/packs.json');
    expect(tree.filter((file) => /\.(wav|wave|mp3|ogg|oga|opus|flac|m4a|aac|aif|aiff|aifc|wma|weba|caf|ac3|amr|mka)$/i.test(file))).toEqual([]);
    const begins = (file) => {
      const first = Buffer.alloc(12);
      const from = openSync(join(ROOT, file), 'r');
      try {
        readSync(from, first, 0, 12, 0);
      } finally {
        closeSync(from);
      }
      const at = (start, word) => first.toString('latin1', start, start + word.length) === word;
      return (at(0, 'RIFF') && at(8, 'WAVE')) || at(0, 'OggS') || at(0, 'fLaC') || at(0, 'ID3') || (at(0, 'FORM') && (at(8, 'AIFF') || at(8, 'AIFC'))) || (at(4, 'ftyp') && at(8, 'M4A')) || (first[0] === 0xff && (first[1] & 0xe6) === 0xe2);
    };
    const lying = tree.filter((file) => statSync(join(ROOT, file), { throwIfNoEntry: false })?.isFile());
    expect(lying.length).toBeGreaterThan(0);
    expect(lying.filter(begins)).toEqual([]);
    expect(Math.max(...indexText.split('\n').map((line) => line.length))).toBeLessThan(400);
    // The page keeps the address of every file it asks for from its first script on (the browser's own list of them),
    // and every address handed to fetch, which is how a pack would be asked for (src/capture/cue-voice.ts).
    // How many addresses the page keeps is said in the page's first script itself (a first script is handed no word of
    // the test's): far over what a page of the small world asks for, and asked back below.
    const { page, said } = await openAt({ mode: 'live', tier: 'rough', scene: 'world' }, () => {
      window.addressesKept = 4096;
      performance.setResourceTimingBufferSize(window.addressesKept);
      window.fetched = [];
      const fetchOf = window.fetch;
      window.fetch = (...all) => {
        window.fetched.push(String(all[0] && all[0].url ? all[0].url : all[0]));
        return fetchOf.apply(window, all);
      };
    }, SIZE, 'light');
    // Asked after the page is open as well, by the browser's own word of each request.
    const after = [];
    page.on('request', (request) => after.push(request.url()));
    // The visitor's walk runs: a second of ticks at the least, in real time.
    await waitOnPage(page, (ticks) => window.showcase.state().tick >= ticks, HZ);
    const got = await page.evaluate(() => ({
      mode: window.showcase.info().mode,
      scene: window.showcase.info().scene.name,
      tick: window.showcase.state().tick,
      here: location.href,
      files: performance.getEntriesByType('resource').map((entry) => entry.name),
      fetched: window.fetched,
      kept: window.addressesKept,
    }));
    expect([got.mode, got.scene]).toEqual(['live', 'world']);
    expect(got.tick).toBeGreaterThanOrEqual(HZ);
    // The list is of this page and is not full: the page's own script is in it, and it holds fewer than it may.
    expect(got.files.some((name) => new URL(name).pathname.endsWith('.js'))).toBe(true);
    expect(got.kept).toBe(4096);
    expect(got.files.length).toBeLessThan(got.kept);
    // Where the packs would stand: the engine's own address, under the page.
    const packs = new URL(PACKS_ADDRESS, got.here).pathname;
    expect(packs).toMatch(/\/audio\/$/);
    const under = (address) => new URL(address, got.here).pathname.startsWith(packs);
    expect([...got.files, ...got.fetched, ...after].filter(under)).toEqual([]);
    // Every address of the three lists has the page's own origin: the open page asks no other host. An address
    // with no host (`data:`, `blob:`) is no ask to another host and is let by.
    const own = new URL(got.here).origin;
    const elsewhere = (address) => !['data:', 'blob:'].includes(new URL(address, got.here).protocol) && new URL(address, got.here).origin !== own;
    expect([...got.files, ...got.fetched, ...after].filter(elsewhere)).toEqual([]);
    // Nothing else is said: no wrong index, no pack that could not be played, no fault of the page. The config's own
    // line that the world is silent (`silent-world`) is no fault; it is the one line let by, as in the tests above, and
    // it is said once at the most.
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    expect(said.length).toBeLessThanOrEqual(1);
  });
});

// The sizes of the window at which a white band was told of the page, at about y 694 to 745 (the deputy's notes
// n4190 and n4193 of Dec 11, 2026), in both states of the page: a headset offered, which shows the start panel,
// and not offered. And the list of the keys in its two columns (n4190: the P row left them).
part('window', 'the page in a window', () => {
  /** The canvas, its box (#stage) and the window, in CSS pixels: the gap on every edge between each and the next. */
  const edges = (page) => page.evaluate(() => {
    const of = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; };
    const [canvas, box] = [of(document.getElementById('view')), of(document.getElementById('stage'))];
    const all = { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
    const gaps = (inner, outer) => ({ left: inner.left - outer.left, top: inner.top - outer.top, right: outer.right - inner.right, bottom: outer.bottom - inner.bottom });
    const view = document.getElementById('view');
    const info = window.showcase.info();
    return { window: [window.innerWidth, window.innerHeight], canvasInBox: gaps(canvas, box), boxInWindow: gaps(box, all), buffer: [view.width, view.height], frames: info.shown.frames, mode: info.mode, panelHidden: document.getElementById('startPanel').hidden };
  });
  /** The start panel, its button, the control beside it and the list of the keys: their boxes and what they are painted with. */
  const panelOf = (page) => page.evaluate(() => {
    const of = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
    const paint = (e) => { const s = getComputedStyle(e); return { background: s.backgroundColor, colour: s.color, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`, appearance: s.appearance }; };
    const [panel, button, list] = ['startPanel', 'enter', 'keys'].map((id) => document.getElementById(id));
    return {
      window: [window.innerWidth, window.innerHeight],
      hidden: panel.hidden,
      shown: getComputedStyle(panel).display !== 'none' && getComputedStyle(panel).visibility === 'visible' && Number(getComputedStyle(panel).opacity) === 1,
      panel: of(panel),
      button: of(button),
      within: [...panel.children].map((e) => of(e)),
      list: list.hidden ? null : of(list),
      paint: { panel: paint(panel), button: paint(button) },
    };
  });
  // A headset offered, by a stub set before any script of the page runs: navigator.xr answers that it can give the
  // session and gives none. The page's own code then shows the panel; the test takes nothing off by hand.
  const OFFERED = `(() => { const xr = { isSessionSupported: async () => true, requestSession: async () => { throw new Error('the stub gives no session'); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); })();`;
  const STATES = [{ name: 'no headset offered', init: undefined, offered: false }, { name: 'a headset offered by a stub', init: OFFERED, offered: true }];
  const NO_GAP = { left: 0, top: 0, right: 0, bottom: 0 };
  const WIDE = 1280;
  const TALL = [745, 768, 800];
  const WORLD = { mode: 'live', tier: 'rough', scene: 'world' };
  /** The page's own showing of the panel: shown where a headset is offered, away where none is. */
  const panelSettled = async (page, offered) => {
    await waitOnPage(page, () => window.showcase.info().shown.frames >= 3);
    if (offered) await waitOnPage(page, () => !document.getElementById('startPanel').hidden);
  };
  for (const state of STATES) {
    TALL.forEach((height, i) => {
      const size = { width: WIDE, height };
      const next = { width: WIDE, height: TALL[(i + 1) % TALL.length] };
      test(`${state.name}: in a window of ${size.width} by ${size.height} the canvas fills its box and its box fills the window, no gap on any edge: at load, at once after a resize to ${next.width} by ${next.height}, and when a frame stands in the new buffers`, async () => {
        const { page } = await openAt(WORLD, state.init, size, 'light');
        await frameShownAt(page, size, 0);
        await panelSettled(page, state.offered);
        const atLoad = await edges(page);
        expect(atLoad.mode).toBe('live');
        expect(atLoad.panelHidden, 'the start panel is away where no headset is offered, and shown where one is').toBe(!state.offered);
        expect(atLoad.window).toEqual([size.width, size.height]);
        expect(atLoad.canvasInBox, 'the canvas in its box, at load').toEqual(NO_GAP);
        expect(atLoad.boxInWindow, 'the box in the window, at load').toEqual(NO_GAP);
        expect(atLoad.buffer).toEqual([size.width, size.height]);
        await page.setViewportSize(next);
        // At once: the buffers follow only when the window has rested, and the canvas lies over the whole window meanwhile.
        const atOnce = await edges(page);
        expect(atOnce.window).toEqual([next.width, next.height]);
        expect(atOnce.canvasInBox, 'the canvas in its box, at once after the resize').toEqual(NO_GAP);
        expect(atOnce.boxInWindow, 'the box in the window, at once after the resize').toEqual(NO_GAP);
        await frameShownAt(page, next, atOnce.frames);
        const after = await edges(page);
        expect(after.window).toEqual([next.width, next.height]);
        expect(after.canvasInBox, 'the canvas in its box, with a frame in the new buffers').toEqual(NO_GAP);
        expect(after.boxInWindow, 'the box in the window, with a frame in the new buffers').toEqual(NO_GAP);
        expect(after.buffer).toEqual([next.width, next.height]);
        expect(after.panelHidden).toBe(!state.offered);
        await page.context().close();
      });
    });
  }

  // The numbers the page's style gives the start panel and its button (index.html): pinned here, no look judged.
  const PANEL = { foot: 24, height: 56, widest: 360, background: 'rgba(0, 0, 0, 0.7)', colour: 'rgb(216, 210, 192)' };
  const BUTTON = { height: 36, widest: 200, background: 'rgb(42, 40, 32)', colour: 'rgb(216, 210, 192)', border: '1px solid rgb(154, 148, 127)', appearance: 'none' };
  test(`a headset offered by a stub: at ${WIDE} by ${TALL.join(', ')} the start panel is shown and lies inside the window on its foot, bounded, clear of the list of the keys; its button lies inside it, bounded, and both are painted as the page's style says, not as the browser paints a bare button`, async () => {
    const { page } = await openAt(WORLD, OFFERED, { width: WIDE, height: TALL[0] }, 'light');
    await panelSettled(page, true);
    for (const height of TALL) {
      const size = { width: WIDE, height };
      await page.setViewportSize(size);
      const got = await panelOf(page);
      const at = `at ${WIDE} by ${height}`;
      expect(got.window, at).toEqual([WIDE, height]);
      // Shown, by the page's own code: not hidden, not taken off the window, not made to be seen through.
      expect(got.hidden, at).toBe(false);
      expect(got.shown, at).toBe(true);
      // Inside the window, on its foot and at its right edge, bounded in height and in width.
      expect(got.panel.right, at).toBe(WIDE);
      expect(got.panel.bottom, at).toBe(height - PANEL.foot);
      expect(got.panel.height, at).toBe(PANEL.height);
      expect(got.panel.width, at).toBeLessThanOrEqual(PANEL.widest);
      expect(got.panel.left, at).toBeGreaterThanOrEqual(0);
      expect(got.panel.top, at).toBeGreaterThanOrEqual(0);
      // Beside the list of the keys, not over it.
      expect(got.list, at).not.toBe(null);
      expect(got.panel.left, at).toBeGreaterThanOrEqual(got.list.right);
      // The button, and all else the panel holds, inside the panel.
      expect(got.button.height, at).toBe(BUTTON.height);
      expect(got.button.width, at).toBeLessThanOrEqual(BUTTON.widest);
      expect(got.within.length, at).toBeGreaterThanOrEqual(2);
      for (const box of got.within) {
        expect(box.left, at).toBeGreaterThanOrEqual(got.panel.left);
        expect(box.top, at).toBeGreaterThanOrEqual(got.panel.top);
        expect(box.right, at).toBeLessThanOrEqual(got.panel.right);
        expect(box.bottom, at).toBeLessThanOrEqual(got.panel.bottom);
      }
      // Painted by the page's style.
      expect(got.paint.panel.background, at).toBe(PANEL.background);
      expect(got.paint.panel.colour, at).toBe(PANEL.colour);
      expect({ background: got.paint.button.background, colour: got.paint.button.colour, border: got.paint.button.border, appearance: got.paint.button.appearance }, at).toEqual({ background: BUTTON.background, colour: BUTTON.colour, border: BUTTON.border, appearance: BUTTON.appearance });
    }
    await page.context().close();
  });

  test('every row of the list of the keys begins what its key does in the second column, the P row of the pause among them; a line that goes on begins there too, and no line is blank', async () => {
    const { page } = await openAt({ mode: 'live', tier: 'rough', scene: 'world', device: 'desktop' }, undefined, SIZE, 'light');
    const got = await page.evaluate(() => {
      const list = document.getElementById('keys');
      return { hidden: list.hidden, lines: list.textContent.split('\n') };
    });
    expect(got.hidden, 'the list is shown on the visitor\'s own walk').toBe(false);
    // A row begins with its key at the line's first letter, then two spaces or more, then what the key does.
    // A line that begins with spaces goes on from the row above it.
    const rows = got.lines.filter((line) => /^\S/.test(line)).map((line) => {
      const found = /^(\S.*?) {2,}(?=\S)/.exec(line);
      return { line, key: found ? found[1] : null, column: found ? found[0].length : null };
    });
    expect(rows.length).toBeGreaterThan(8);
    for (const row of rows) expect(row.key, `the row "${row.line}" has no key, two spaces and words`).not.toBe(null);
    // The second column: two spaces after the longest key.
    const second = Math.max(...rows.map((row) => row.key.length)) + 2;
    const pause = rows.find((row) => row.key === 'P');
    expect(pause, 'the P row of the pause stands in the list of the visitor\'s own walk').toBeDefined();
    expect(pause.column, `the P row "${pause.line}" begins what it does after ${pause.column} characters; the second column begins after ${second}`).toBe(second);
    for (const row of rows) expect(row.column, `the row "${row.line}" begins what it does after ${row.column} characters; the second column begins after ${second}`).toBe(second);
    for (const line of got.lines) {
      expect(line.trim(), 'a blank line in the list').not.toBe('');
      if (!/^\S/.test(line)) expect(line.length - line.trimStart().length, `the line "${line}" goes on from its row`).toBe(second);
    }
    await page.context().close();
  });

  // The phone and the wide window, and the states of the headset question that no case held (the deputy's note n4207
  // of Dec 11, 2026; the lead: "CASES, phone, wide and any state found missing: additions only, none red as the page
  // stands"). At the phone's width the start panel lies over the foot of the list of the keys (MEASURED Dec 11, 2026
  // at 390 by 844: the panel x 76.67 to 390, y 764 to 820, the list x 0 to 390, y 80 to 820). That stands on the end
  // list and is not mended here: the phone's panel case holds only that the panel lies inside the window.
  const MORE = [{ name: 'a phone', width: 390, height: 844, clearOfTheList: false }, { name: 'a wide window', width: 1920, height: 1080, clearOfTheList: true }];
  for (const state of STATES) {
    MORE.forEach((more, i) => {
      const size = { width: more.width, height: more.height };
      const other = MORE[(i + 1) % MORE.length];
      const next = { width: other.width, height: other.height };
      test(`${state.name}: in ${more.name}, a window of ${size.width} by ${size.height}, the canvas fills its box and its box fills the window, no gap on any edge: at load, at once after a resize to ${next.width} by ${next.height}, and when a frame stands in the new buffers`, async () => {
        const { page } = await openAt(WORLD, state.init, size, 'light');
        await frameShownAt(page, size, 0);
        await panelSettled(page, state.offered);
        const atLoad = await edges(page);
        expect(atLoad.mode).toBe('live');
        expect(atLoad.panelHidden, 'the start panel is away where no headset is offered, and shown where one is').toBe(!state.offered);
        expect(atLoad.window).toEqual([size.width, size.height]);
        expect(atLoad.canvasInBox, 'the canvas in its box, at load').toEqual(NO_GAP);
        expect(atLoad.boxInWindow, 'the box in the window, at load').toEqual(NO_GAP);
        expect(atLoad.buffer).toEqual([size.width, size.height]);
        await page.setViewportSize(next);
        const atOnce = await edges(page);
        expect(atOnce.window).toEqual([next.width, next.height]);
        expect(atOnce.canvasInBox, 'the canvas in its box, at once after the resize').toEqual(NO_GAP);
        expect(atOnce.boxInWindow, 'the box in the window, at once after the resize').toEqual(NO_GAP);
        await frameShownAt(page, next, atOnce.frames);
        const after = await edges(page);
        expect(after.window).toEqual([next.width, next.height]);
        expect(after.canvasInBox, 'the canvas in its box, with a frame in the new buffers').toEqual(NO_GAP);
        expect(after.boxInWindow, 'the box in the window, with a frame in the new buffers').toEqual(NO_GAP);
        expect(after.buffer).toEqual([next.width, next.height]);
        expect(after.panelHidden).toBe(!state.offered);
        await page.context().close();
      });
    });
  }

  for (const more of MORE) {
    const size = { width: more.width, height: more.height };
    const at = `at ${size.width} by ${size.height}`;
    test(`a headset offered by a stub: in ${more.name}, a window of ${size.width} by ${size.height}, the start panel is shown and lies inside the window${more.clearOfTheList ? ' on its foot, bounded, clear of the list of the keys; its button lies inside it, bounded, and both are painted as the page\'s style says' : ' (that it lies clear of the list of the keys is not held at this width: it does not, and that stands on the end list)'}`, async () => {
      const { page } = await openAt(WORLD, OFFERED, size, 'light');
      await panelSettled(page, true);
      const got = await panelOf(page);
      expect(got.window, at).toEqual([size.width, size.height]);
      expect(got.hidden, at).toBe(false);
      expect(got.shown, at).toBe(true);
      // Inside the window.
      expect(got.panel.left, at).toBeGreaterThanOrEqual(0);
      expect(got.panel.top, at).toBeGreaterThanOrEqual(0);
      expect(got.panel.right, at).toBeLessThanOrEqual(size.width);
      expect(got.panel.bottom, at).toBeLessThanOrEqual(size.height);
      expect(got.panel.width, at).toBeGreaterThan(0);
      expect(got.panel.height, at).toBeGreaterThan(0);
      if (more.clearOfTheList) {
        // As at 1280 wide: on its foot and at the right edge, bounded, beside the list, its button inside it, painted by the page's style.
        expect(got.panel.right, at).toBe(size.width);
        expect(got.panel.bottom, at).toBe(size.height - PANEL.foot);
        expect(got.panel.height, at).toBe(PANEL.height);
        expect(got.panel.width, at).toBeLessThanOrEqual(PANEL.widest);
        expect(got.list, at).not.toBe(null);
        expect(got.panel.left, at).toBeGreaterThanOrEqual(got.list.right);
        expect(got.button.height, at).toBe(BUTTON.height);
        expect(got.button.width, at).toBeLessThanOrEqual(BUTTON.widest);
        expect(got.within.length, at).toBeGreaterThanOrEqual(2);
        for (const box of got.within) {
          expect(box.left, at).toBeGreaterThanOrEqual(got.panel.left);
          expect(box.top, at).toBeGreaterThanOrEqual(got.panel.top);
          expect(box.right, at).toBeLessThanOrEqual(got.panel.right);
          expect(box.bottom, at).toBeLessThanOrEqual(got.panel.bottom);
        }
        expect(got.paint.panel.background, at).toBe(PANEL.background);
        expect(got.paint.panel.colour, at).toBe(PANEL.colour);
        expect({ background: got.paint.button.background, colour: got.paint.button.colour, border: got.paint.button.border, appearance: got.paint.button.appearance }, at).toEqual({ background: BUTTON.background, colour: BUTTON.colour, border: BUTTON.border, appearance: BUTTON.appearance });
      }
      await page.context().close();
    });

    test(`no headset offered: in ${more.name}, a window of ${size.width} by ${size.height}, the start panel is away: hidden by the page's own word, and it takes no room in the window`, async () => {
      const { page } = await openAt(WORLD, undefined, size, 'light');
      await panelSettled(page, false);
      const got = await panelOf(page);
      expect(got.window, at).toEqual([size.width, size.height]);
      expect(got.hidden, at).toBe(true);
      expect(got.shown, at).toBe(false);
      expect([got.panel.width, got.panel.height], at).toEqual([0, 0]);
      await page.context().close();
    });
  }

  // The states of the headset question in which the panel must stay away (the lead's pointer of Dec 11, 2026: "the
  // headset question pending, refused, thrown inside a frame, and no WebXR object"), at 1280 by 768, where the panel
  // would fill rows 688 to 744. Each is set by a stub before any script of the page runs, and the stub counts the
  // questions the page asks of it: the page's own code leaves the panel away, the test takes nothing off by hand.
  const ASKED_STUB = (answer) => `(() => { window.xrAsked = 0; const xr = { isSessionSupported: () => { window.xrAsked += 1; return ${answer}; }, requestSession: async () => { throw new Error('the stub gives no session'); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); })();`;
  const AWAY = [
    { name: 'pending: the browser never answers', init: ASKED_STUB('new Promise(() => {})'), asked: 1 },
    { name: 'refused: the browser answers no', init: ASKED_STUB('Promise.resolve(false)'), asked: 1 },
    { name: 'thrown: the browser\'s answer is a fault', init: ASKED_STUB('Promise.reject(new DOMException(\'the stub throws\', \'SecurityError\'))'), asked: 1 },
    { name: 'no WebXR object: navigator.xr is undefined', init: `(() => { window.xrAsked = 0; Object.defineProperty(Navigator.prototype, 'xr', { get: () => undefined, configurable: true }); })();`, asked: 0 },
  ];
  const AT_768 = { width: WIDE, height: 768 };
  for (const away of AWAY) {
    test(`the headset question ${away.name}: at ${AT_768.width} by ${AT_768.height} the start panel stays away and takes no room, the canvas fills its box and its box fills the window, and the page says no fault of it`, async () => {
      const { page, said } = await openAt(WORLD, away.init, AT_768, 'light');
      await frameShownAt(page, AT_768, 0);
      await panelSettled(page, false);
      // Frames more, so that a late answer would have landed.
      const frames = (await edges(page)).frames;
      await waitOnPage(page, (n) => window.showcase.info().shown.frames >= n + 3, frames);
      expect(await page.evaluate(() => [typeof navigator.xr, window.xrAsked])).toEqual([away.asked === 0 ? 'undefined' : 'object', away.asked]);
      const got = await panelOf(page);
      expect(got.window).toEqual([AT_768.width, AT_768.height]);
      expect(got.hidden).toBe(true);
      expect(got.shown).toBe(false);
      expect([got.panel.width, got.panel.height]).toEqual([0, 0]);
      const lies = await edges(page);
      expect(lies.canvasInBox).toEqual(NO_GAP);
      expect(lies.boxInWindow).toEqual(NO_GAP);
      expect(lies.buffer).toEqual([AT_768.width, AT_768.height]);
      // The page's own word of a silent world is no fault (as in the part of the sound); nothing else is said.
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      await page.context().close();
    });
  }

  /**
   * The page inside a frame that fills the window of an outer page of another origin: the outer page is made here, on
   * another port of 127.0.0.1, with the leave it gives the frame (`allow`), and the page itself is not changed. A stub
   * handed in is set in the frame before any script of the page runs. Answers the frame and the way to close both.
   */
  const openInFrame = async (query, init, size, allow) => {
    const inner = `${servers.light.url}?${new URLSearchParams(query).toString()}`;
    const outer = createServer((request, response) => {
      response.writeHead(200, { 'content-type': 'text/html' });
      response.end(`<!doctype html><html><head><style>html, body { margin: 0; height: 100%; overflow: hidden; background: #000; } iframe { position: fixed; left: 0; top: 0; width: 100%; height: 100%; border: 0; }</style></head><body><iframe src="${inner.replace(/&/g, '&amp;')}"${allow ? ` allow="${allow}"` : ''}></iframe></body></html>`);
    });
    await new Promise((listening) => outer.listen(0, '127.0.0.1', listening));
    const close = async (context) => {
      await context?.close().catch(() => undefined);
      await new Promise((closed) => outer.close(closed));
    };
    let context;
    try {
      const opened = await openPage(await theBrowser(), size);
      context = opened.context;
      open.push(context);
      opened.page.on('crash', () => {
        ended += 1;
      });
      context.setDefaultTimeout(PAGE_WAIT_MS);
      const said = [];
      opened.page.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`);
      });
      opened.page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
      if (init) await context.addInitScript(init);
      await opened.page.goto(`http://127.0.0.1:${outer.address().port}/`, { waitUntil: 'load' });
      const frame = opened.page.frames().find((one) => one !== opened.page.mainFrame());
      await waitOnPage(frame, () => Boolean(window.showcase && window.showcase.ready));
      return { frame, said, close: () => close(context) };
    } catch (error) {
      await close(context);
      throw error;
    }
  };
  /** Where the page stands, by its own reading (src/capture/host.ts), and the questions the stub was asked. */
  const hostOf = (frame) => frame.evaluate(() => { const host = window.showcase.info().host; return { topPage: host.topPage, allowed: host.xr.allowed, asked: window.xrAsked }; });
  const LEAVE = CONFIG.host.xrCheck;
  const FRAMES = [
    { name: 'given no leave for a headset, where a headset would be offered: the page does not ask the browser', allow: '', init: ASKED_STUB('Promise.resolve(true)'), allowed: false, asked: 0, shown: false },
    { name: `given the leave (allow="${LEAVE}"), the headset question thrown: the browser's answer is a fault`, allow: LEAVE, init: ASKED_STUB('Promise.reject(new DOMException(\'the stub throws\', \'SecurityError\'))'), allowed: true, asked: 1, shown: false },
    { name: `given the leave (allow="${LEAVE}"), a headset offered by a stub`, allow: LEAVE, init: ASKED_STUB('Promise.resolve(true)'), allowed: true, asked: 1, shown: true },
  ];
  for (const inFrame of FRAMES) {
    test(`inside a frame of another origin, ${inFrame.name}: at ${AT_768.width} by ${AT_768.height} the start panel ${inFrame.shown ? 'is shown and lies inside the frame on its foot, bounded, clear of the list of the keys' : 'stays away and takes no room'}, and the canvas fills its box and its box fills the frame`, async () => {
      const { frame, close } = await openInFrame(WORLD, inFrame.init, AT_768, inFrame.allow);
      try {
        await frameShownAt(frame, AT_768, 0);
        await panelSettled(frame, inFrame.shown);
        const frames = (await edges(frame)).frames;
        await waitOnPage(frame, (n) => window.showcase.info().shown.frames >= n + 3, frames);
        expect(await hostOf(frame)).toEqual({ topPage: false, allowed: inFrame.allowed, asked: inFrame.asked });
        const got = await panelOf(frame);
        expect(got.window).toEqual([AT_768.width, AT_768.height]);
        expect(got.hidden).toBe(!inFrame.shown);
        expect(got.shown).toBe(inFrame.shown);
        if (inFrame.shown) {
          expect(got.panel.right).toBe(AT_768.width);
          expect(got.panel.bottom).toBe(AT_768.height - PANEL.foot);
          expect(got.panel.height).toBe(PANEL.height);
          expect(got.panel.width).toBeLessThanOrEqual(PANEL.widest);
          expect(got.panel.left).toBeGreaterThanOrEqual(0);
          expect(got.panel.top).toBeGreaterThanOrEqual(0);
          expect(got.list).not.toBe(null);
          expect(got.panel.left).toBeGreaterThanOrEqual(got.list.right);
          expect(got.paint.panel.background).toBe(PANEL.background);
          expect({ background: got.paint.button.background, colour: got.paint.button.colour, border: got.paint.button.border, appearance: got.paint.button.appearance }).toEqual({ background: BUTTON.background, colour: BUTTON.colour, border: BUTTON.border, appearance: BUTTON.appearance });
        } else {
          expect([got.panel.width, got.panel.height]).toEqual([0, 0]);
        }
        const lies = await edges(frame);
        expect(lies.canvasInBox).toEqual(NO_GAP);
        expect(lies.boxInWindow).toEqual(NO_GAP);
        expect(lies.buffer).toEqual([AT_768.width, AT_768.height]);
      } finally {
        await close();
      }
    });
  }
});

// The cover of the scene while the loading line stands (the deputy's notes n4212 and n4214 of Dec 11, 2026; the
// lead's ruling of that day: "nothing of the scene shows while the loading line stands; the first frame shown after
// it goes is whole"). The fault: the page drew what it had of the world behind the line. MEASURED Dec 11, 2026 on
// main b111ee8da, this site at 1,280 by 745 with the load held as below: 22 files waited, and in each of the 4 frames
// drawn meanwhile 419 to 424 of the canvas's 745 rows were over half pale. So the load is held by code (every file
// the page fetches waits until the test lets it go) and the display's frames are handed out by the test, and the
// window is read as the browser paints it, as numbers: the picture is decoded in memory and kept nowhere.
// One case, added to the part `window` and its group; it opens one page of the site as it ships.
part('window', 'the page in a window', () => {
  const WINDOW = { width: 1280, height: 835 };
  /** A pixel is pale where each of its three channels is this or more; a row is pale where over half of it is. */
  const PALE = 200;
  // Runs in the page before its own code: a file the page fetches is asked of the site only when the test lets the load go.
  const loadHeld = () => {
    const ask = window.fetch.bind(window);
    let go = () => {};
    const let_ = new Promise((done) => { go = done; });
    window.loadWaits = 0;
    window.fetch = async (...all) => { window.loadWaits += 1; await let_; return ask(...all); };
    window.letLoad = () => go();
  };
  /** The line, the cover, the page's own words that are shown, and the canvas under them, as the page has them now. */
  const pageNow = (page) => page.evaluate(() => {
    const [line, stage, view] = ['loading', 'stage', 'view'].map((id) => document.getElementById(id));
    const seen = (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return !e.hidden && s.display !== 'none' && s.visibility === 'visible' && Number(s.opacity) > 0 && r.width > 0 && r.height > 0; };
    const box = (e) => { const r = e.getBoundingClientRect(); return [Math.floor(r.left), Math.floor(r.top), Math.ceil(r.right), Math.ceil(r.bottom)]; };
    const own = [...document.body.children].filter((e) => e !== stage && e !== line && e.tagName !== 'SCRIPT' && e.tagName !== 'NOSCRIPT' && seen(e));
    const flat = document.createElement('canvas');
    [flat.width, flat.height] = [view.width, view.height];
    const pen = flat.getContext('2d');
    pen.drawImage(view, 0, 0);
    const px = pen.getImageData(0, 0, flat.width, flat.height).data;
    let lit = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] > 0 || px[i + 1] > 0 || px[i + 2] > 0) lit += 1;
    return {
      window: [window.innerWidth, window.innerHeight],
      lineStands: seen(line),
      line: box(line),
      covered: stage.classList.contains('covered'),
      own: own.map((e) => ({ id: e.id, box: box(e) })),
      canvas: { size: [flat.width, flat.height], litShare: lit / (flat.width * flat.height) },
      frames: window.showcase.info().shown.frames,
      waited: window.loadWaits,
      worldCame: window.worldCame === true,
    };
  });
  /**
   * The window as the browser paints it, read by code. `line` is the line's own box where it stands and `own` the
   * boxes of the page's own words: the rows that cross the line's box are left out of the pale rows, and the pixels
   * inside any of the boxes out of the count of those that are not the page's ground (page.colours.ground of the config; the count keeps its name). `under` is the canvas's own picture,
   * where the two are to be compared outside the boxes.
   */
  const windowNow = async (page, { line, own, under }) => {
    const { decodePng } = await import('../../tools/lib/png.mjs');
    const png = decodePng(await page.screenshot({ type: 'png' }));
    const boxes = [...(line ? [line] : []), ...own];
    const inBox = (x, y) => boxes.some(([left, top, right, bottom]) => x >= left && x < right && y >= top && y < bottom);
    const paleRows = [];
    let [outside, notBlack, lineLit, differ] = [0, 0, 0, 0];
    for (let y = 0; y < png.height; y += 1) {
      const crossesLine = Boolean(line) && y >= line[1] && y < line[3];
      let pale = 0;
      for (let x = 0; x < png.width; x += 1) {
        const i = (y * png.width + x) * png.channels;
        const [r, g, b] = [png.data[i], png.data[i + 1], png.data[i + 2]];
        if (r >= PALE && g >= PALE && b >= PALE) pale += 1;
        if (inBox(x, y)) {
          if (crossesLine && x >= line[0] && x < line[2] && (r >= 128 || g >= 128 || b >= 128)) lineLit += 1;
          continue;
        }
        outside += 1;
        if (r !== parseInt(CONFIG.page.colours.ground.slice(1, 3), 16) || g !== parseInt(CONFIG.page.colours.ground.slice(3, 5), 16) || b !== parseInt(CONFIG.page.colours.ground.slice(5, 7), 16)) notBlack += 1;
        if (under) {
          const j = (y * under.width + x) * 3;
          if (r !== under.rgb[j] || g !== under.rgb[j + 1] || b !== under.rgb[j + 2]) differ += 1;
        }
      }
      if (!crossesLine && 2 * pale > png.width) paleRows.push(y);
    }
    return { size: [png.width, png.height], paleRows, outside, notBlack, lineLit, differ };
  };
  /** While the line stands: it is seen, and outside it and the page's own words the window is the page's ground, each pixel that one colour and no other, whatever the canvas under the cover holds. */
  const nothingShows = async (page, when) => {
    const before = await pageNow(page);
    const seen = await windowNow(page, { line: before.line, own: before.own.map((each) => each.box) });
    const after = await pageNow(page);
    expect([before.lineStands, after.lineStands], `${when}: the loading line stands before and after the window is read`).toEqual([true, true]);
    expect(seen.size, `${when}: the window is read at its own size`).toEqual(before.window);
    expect(before.canvas.size, `${when}: the canvas is as large as the window`).toEqual(before.window);
    // The page has drawn, and what it drew is not black: the cover hides a picture, not an empty canvas.
    expect(before.frames, `${when}: the page has shown a frame`).toBeGreaterThan(0);
    expect(before.canvas.litShare, `${when}: the share of the canvas under the cover that is not black`).toBeGreaterThan(0.5);
    expect(seen.paleRows.length, `${when}: rows of the window over half pale (each channel ${PALE} or more) outside the line's own box, of ${seen.size[1]}: the first ${seen.paleRows[0]}, the last ${seen.paleRows[seen.paleRows.length - 1]}`).toBe(0);
    expect(seen.outside, `${when}: more than half of the window lies outside the line and the page's own words (${before.own.map((each) => each.id).join(', ')})`).toBeGreaterThan((seen.size[0] * seen.size[1]) / 2);
    expect(seen.notBlack, `${when}: pixels of the window that are not the page's ground (${CONFIG.page.colours.ground} of config/showcase.json, page.colours.ground), of the ${seen.outside} outside the line and the page's own words (${before.own.map((each) => each.id).join(', ')})`).toBe(0);
    expect(seen.lineLit, `${when}: the line's words are painted in its box`).toBeGreaterThan(0);
    expect([before.covered, after.covered], `${when}: the canvas's box carries the cover`).toEqual([true, true]);
    return before;
  };

  test(`while the loading line stands nothing of the scene shows, in a window of ${WINDOW.width} by ${WINDOW.height} through a load held by code: with the world part loaded and with it ready and drawn the window is the line and the page's own words on the page's ground, no row of it over half pale; when the line goes the cover goes with it and the window shows the canvas`, async () => {
    const { page, said } = await openAt({ mode: 'live', tier: 'rough' }, `(${framesHeld})();(${loadHeld})();`, WINDOW);
    await page.evaluate(() => { window.showcase.ready.then(() => { window.worldCame = true; }, () => { window.worldCame = false; }); });
    await waitOnPage(page, () => window.framesWaiting() > 0 && window.loadWaits > 0);
    // The world part loaded: its files wait, and the page draws what it has, two frames more.
    for (const frame of [1, 2]) {
      expect(await page.evaluate(() => window.frame()), 'a frame of the page waited to be run').toBeGreaterThan(0);
      const held = await nothingShows(page, `the load held, frame ${frame} handed out`);
      expect(held.waited, 'files of the world wait on the test').toBeGreaterThan(0);
      expect(held.worldCame, 'the world is not ready while its files wait').toBe(false);
    }
    // The load let go: the world comes ready, and its first two frames are drawn. The line waits for the third at least.
    await page.evaluate(() => window.letLoad());
    await waitOnPage(page, () => window.worldCame === true);
    for (let frame = 0; frame < 2; frame += 1) expect(await page.evaluate(() => window.frame()), 'a frame of the page waited to be run').toBeGreaterThan(0);
    const ready = await nothingShows(page, 'the world ready and two frames of it drawn');
    expect(ready.worldCame).toBe(true);
    // The line goes with a frame of the ready world drawn through, and the cover with it: the window shows the canvas.
    await framesUntil(page, () => document.getElementById('loading').hidden);
    const gone = await pageNow(page);
    expect([gone.lineStands, gone.covered], 'the line is gone and the cover with it').toEqual([false, false]);
    expect(gone.frames, 'frames of the ready world were drawn before the line went').toBeGreaterThanOrEqual(ready.frames + 1);
    const under = await shownOn(page);
    const shows = await windowNow(page, { line: null, own: gone.own.map((each) => each.box), under });
    expect([under.width, under.height]).toEqual(shows.size);
    expect(shows.outside).toBeGreaterThan((shows.size[0] * shows.size[1]) / 2);
    expect(shows.differ, `pixels of the window that differ from the canvas, of the ${shows.outside} outside the page's own words (${gone.own.map((each) => each.id).join(', ')})`).toBe(0);
    expect(shows.notBlack / shows.outside, 'the share of the window outside the page\'s own words that is not black: the scene is there').toBeGreaterThan(0.5);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await page.context().close();
  }, 1);
});

// The walk's start under the loading line (the deputy's notes n4268, n4278 and n4310 of Dec 11, 2026; the lead's
// word of that day, 8:37 PM MT: "The mend shows the walk holding its start until the loading line is gone, by a
// test red on the old behaviour and green after"). The fault: the page's clock followed real time from the
// display's first frame, under the line. MEASURED Dec 11, 2026 on a local page of the working build of 966f09e80,
// its load held by code: the walker's rig went by itself from z 75.611 at tick 0 to z 67.611 at tick 604 while the
// line stood. So here the load is held by code and the display's frames are handed out by the test, each a tenth
// of a second after the one before it, which the old page answered with ticks at once: while the line stands the
// walk is at tick 0 and the walker where the page was opened; when the line is found gone the walk is still at
// that start; and the frames after it run their ticks, no more of them than their own time holds.
// One case, added to the part `window` and its group; it opens one page of the site as it ships.
part('window', 'the page in a window', () => {
  const WINDOW = { width: 1280, height: 835 };
  /** The milliseconds a frame is handed out after the one before it, and the ticks of the page's clock in that long. */
  const STEP_MS = 100;
  const STEP_TICKS = Math.round((CONFIG.clock.tickHz * STEP_MS) / 1000);
  // Runs in the page before its own code: a file the page fetches is asked of the site only when the test lets the load go.
  const loadHeld = () => {
    const ask = window.fetch.bind(window);
    let go = () => {};
    const let_ = new Promise((done) => { go = done; });
    window.loadWaits = 0;
    window.fetch = async (...all) => { window.loadWaits += 1; await let_; return ask(...all); };
    window.letLoad = () => go();
  };
  /** The walk as the page has it now: its tick and the walker's rig, and whether the line and the cover stand. */
  const walkNow = (page) => page.evaluate(() => {
    const state = window.showcase.state();
    return {
      tick: state.tick,
      rig: state.walker?.rig ?? null,
      lineStands: !document.getElementById('loading').hidden,
      covered: document.getElementById('stage').classList.contains('covered'),
      worldCame: window.worldCame === true,
    };
  });
  /** One frame of the display, handed out STEP_MS after the one before it; how many asks of the page it ran. */
  const frame = (page) => page.evaluate((ms) => window.frame(ms), STEP_MS);

  test(`while the loading line stands the walk holds its start, in a window of ${WINDOW.width} by ${WINDOW.height} through a load held by code, each frame handed out ${STEP_MS} ms after the one before: with the world's files waiting and with the world ready the walk is at tick 0 and the walker where the page was opened; when the line is gone the walk is still at that start, and the frames after it run their ticks`, async () => {
    const { page, said } = await openAt({ mode: 'live', tier: 'rough' }, `(${framesHeld})();(${loadHeld})();`, WINDOW);
    await page.evaluate(() => { window.showcase.ready.then(() => { window.worldCame = true; }, () => { window.worldCame = false; }); });
    await waitOnPage(page, () => window.framesWaiting() > 0 && window.loadWaits > 0);
    const start = await walkNow(page);
    expect([start.lineStands, start.covered], 'the page is opened under its loading line and the cover').toEqual([true, true]);
    expect(start.tick, 'the walk is at tick 0 before a frame is handed out').toBe(0);
    expect(start.rig, 'the page names the walker\'s rig').not.toBe(null);
    // The world's files wait: three frames, each a tenth of a second after the one before.
    for (const n of [1, 2, 3]) {
      expect(await frame(page), 'a frame of the page waited to be run').toBeGreaterThan(0);
      const held = await walkNow(page);
      expect([held.lineStands, held.covered, held.worldCame], `the load held, frame ${n}: the line and the cover stand and the world is not ready`).toEqual([true, true, false]);
      expect(held.tick, `the load held, frame ${n} handed out ${STEP_MS} ms after the one before: the tick of the walk under the loading line`).toBe(0);
      expect(held.rig, `the load held, frame ${n}: the walker stands where the page was opened`).toEqual(start.rig);
    }
    // The load let go: the world comes ready, and the line waits for a frame of it drawn through.
    await page.evaluate(() => window.letLoad());
    await waitOnPage(page, () => window.worldCame === true);
    const until = Date.now() + PAGE_WAIT_MS;
    let handed = 0;
    for (;;) {
      const now = await walkNow(page);
      expect(now.tick, `the world ready, ${handed} frames handed out: the tick of the walk, the loading line ${now.lineStands ? 'standing' : 'gone'}`).toBe(0);
      expect(now.rig, `the world ready, ${handed} frames handed out: the walker stands where the page was opened`).toEqual(start.rig);
      expect(now.covered, 'the cover stands and goes with the line').toBe(now.lineStands);
      if (!now.lineStands) break;
      expect(Date.now(), `the line went within the ${handed} frames handed to the page`).toBeLessThan(until);
      expect(await frame(page), 'a frame of the page waited to be run').toBeGreaterThan(0);
      handed += 1;
    }
    expect(handed, 'frames of the ready world were drawn before the line went').toBeGreaterThan(0);
    // The line is gone: the walk begins by itself. The frame that first finds the cover gone may still show the
    // start; the one after it runs the ticks of its own time, and so does the next.
    expect(await frame(page), 'a frame of the page waited to be run').toBeGreaterThan(0);
    let begun = await walkNow(page);
    if (begun.tick === 0) {
      expect(await frame(page), 'a frame of the page waited to be run').toBeGreaterThan(0);
      begun = await walkNow(page);
    }
    expect(begun.tick, `the tick of the walk at its first frame with ticks after the line went: more than 0, and no more than the ${STEP_TICKS} ticks of ${STEP_MS} ms`).toBeGreaterThan(0);
    expect(begun.tick).toBeLessThanOrEqual(STEP_TICKS);
    expect(await frame(page), 'a frame of the page waited to be run').toBeGreaterThan(0);
    const on = await walkNow(page);
    expect(on.tick, 'the walk goes on at the next frame').toBeGreaterThan(begun.tick);
    expect(on.tick).toBeLessThanOrEqual(2 * STEP_TICKS);
    expect([on.lineStands, on.covered], 'the line and the cover stay gone').toEqual([false, false]);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await page.context().close();
  }, 1);
});

// A word of `PAGE_PART` that names no part stops the file here, where every part has said its name.
for (const word of ASKED) if (!PARTS.some((name) => name === word || name.startsWith(`${word}.`))) throw new Error(`tests/core/page.test.mjs has no part "${word}". Its parts: ${PARTS.join(', ')}.`);
