// The reading test of the pick-up messages in the desktop view (kit/08-BUILD-ORDER.md, Phase 2, step 4): on the
// site as it is built, the walker walks in from the boat, stops where a start message is messages.readDistanceM
// from his eyes and looks at it; the frame is read back as pixels. Held, for each start message: the whole line
// is inside the frame; its letters are drawn where the state has the line, from end to end, so nothing stands
// before them; a capital is as many pixels high as engine.wordsLetterHeightM gives at that distance; the letters
// stand at 4.5 to 1 or more against the shadow round them, in the frame with the words (the lead's note n2550,
// point 2, Dec 4, 2026). Each line is read once it is whole: the engine lets a line come softly, by the ticks the
// state counts for it, and the frame read is the one where the line has stood for all of them. The dropped words are read the same way: he takes every thing
// at the dock, lets one down on the floor ahead of him, stands until its words show above it and looks down at
// them. The ground is measured too, and the brightest and the darkest of the places are written, with every
// number, to out/work/hands/reading/ beside the unmarked frames.
// Read the same way, further: a start message at a tick past its reading place, where its letters may stand
// no higher in the frame than at the reading place; the dropped words that show once, at reading distance, for
// a walker gone more than messages.dropFarM from the thing; and the lines at the shut way forward, for a walker
// who took nothing, which stand one over the other with empty rows between them.
// A letter's pixel is found by drawing the same frame of the same take once more on the same page with the
// floating words turned off (`setWords(false)`, the engine's call for capture) and taking what differs: so the
// reading holds on grey stand-ins and under a look alike (the lead's word of Dec 3, 2026, 11:18 AM MT), and one
// page serves both pictures (the lead's word of Dec 3, 2026, 6:10 PM MT).
// Both pictures of a reading come from a settled scene: away from every line of words they are one picture,
// pixel for pixel, or both are drawn again and the record says so (`unsettled`; the lead's note n3043, Dec 5,
// 2026). Past its reading place a start message is read where the words are half as far from his eyes, or,
// where a solid stops him before that, at the nearest place of that walk (`nearestOnTheWay` in the record).
// Not read here: the emulator's view (the page draws nothing into a headset session yet).
// A run that the machine ended (the browser closed under it, or the graphics context lost while a frame was
// drawn) is run once more, on pages opened anew, and says so; every other failure stands as it came
// (tests/hands/once-more.mjs; the lead's note n2770).
// It fails on a broken copy of what it guards: words handed in at another place or another height of a letter,
// the words above a dropped thing not handed in, the far words handed in at another distance or not at all,
// and the lines at the shut way not stacked.
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng, writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld, lookOf, turnOf } from '../../src/capture/hand-rest.ts';
import { headingOf, turnedBy } from '../../src/walk/geometry.ts';
import { HANDS, HAND_NAMES, buildOf, fadeTicksOf } from '../../src/hands/numbers.ts';
import { gripPoint } from '../../src/hands/places.ts';
import { lineLengthM, nearestOn, shutSolid, shutWay } from '../../src/hands/messages.ts';
import { Walk, inRig, sources } from '../../src/hands/testing.ts';
import { glideTicks } from './glide.mjs';
import { onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-reading', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/**
 * How long the build, or the one test, may take in all: the file's own bound, no number of the world. Wide, so that
 * a busy machine does not turn it red by time alone: alone it ends in about a sixth of it (MEASURED, Dec 3, 2026).
 */
const TEST_MS = 1800000;
/**
 * How often the two frames of a reading are drawn again where they stand apart away from every line of words:
 * the file's own bound, no number of the world.
 */
const DRAWN_AGAIN = 2;
const DEG = 180 / Math.PI;
/**
 * The page that walks the way to each reading is opened this many times smaller each way than the preview's. Of the
 * way to a reading only the state is read, and what the state says does not hang on how large the picture is, nor
 * on whether a picture is drawn: so a tick ahead of the page's own is reached by the page's `step`, which makes the
 * ticks from the take's inputs and draws nothing, and only a tick behind it by `frame`, which draws (MEASURED on
 * this machine, Dec 3, 2026, 5:30 PM MT, on the page with the built hands and things: a frame of the small page
 * 314 ms, a step to the same tick 16 ms, and the state the same in every key). The page whose pictures are
 * read stays at the preview's size and draws the frame of a reading alone, twice. At each reading the small page stands at
 * the same frame of the same take, and its state must be theirs. The file's own, no number of the world.
 */
const SMALLER = 8;
/**
 * While the walker stands and waits for words that are due, the small page is asked for its state once in this
 * many ticks, not at every tick: what is read is that the words show, and of the tick they first show nothing is
 * asked here (src/hands/messages.test.ts holds them to messages.dropSeconds, tick for tick). The file's own.
 */
const STANDING_TICKS = 12;
/**
 * The least a line's letters stand against the shadow round them, as (letters + 0.05) / (shadow + 0.05), read in
 * the frame with the words: the lead's notes n2540 and n2550, point 2, of Dec 4, 2026, and the same number and the
 * same reading as tests/core/page.test.mjs has for the engine's own lines. A constant of the tests.
 */
const WORDS_LEAST = 4.5;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

afterAll(async () => {
  for (const context of contexts) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

/**
 * Makes ready anew for a second run, after the machine ended the first (tests/hands/once-more.mjs): the pages of
 * the first run are closed, and a browser that is gone is started again.
 */
const readyAnew = async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  if (!launched?.browser.isConnected()) launched = await launchBrowser();
};

/** How bright a pixel is, from 0 to 1: the relative luminance of sRGB. */
const bright = (r, g, b) => {
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

describe('the pick-up messages read on the built page, in the desktop view', () => {
  it('stand whole in the frame, the start messages at messages.readDistanceM and the dropped words above their thing, their letters drawn from end to end where the state has them, as high as the engine\'s key gives, and at 4.5 to 1 or more against the shadow round them', () => onceMore(async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    // How many ticks the engine takes to let a line come and go: its two keys, counted as the state counts them.
    const fade = fadeTicksOf(node.world);
    const size = config.formats.preview;
    const opened = await openPage(launched.browser, size);
    contexts.push(opened.context);
    opened.context.setDefaultTimeout(TEST_MS);
    const { page } = opened;
    const said = [];
    page.on('pageerror', (e) => said.push(e.message));
    const asked = { mode: 'capture', tier: 'rough', scene: 'world' };
    await page.goto(`${server.url}?${new URLSearchParams(asked).toString()}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    await page.evaluate((format) => window.showcase.setFormat(format), size);
    // The page that walks: small, the state alone is read from it.
    const openedWalker = await openPage(launched.browser, small);
    contexts.push(openedWalker.context);
    openedWalker.context.setDefaultTimeout(TEST_MS);
    const walker = openedWalker.page;
    walker.on('pageerror', (e) => said.push(e.message));
    await walker.goto(`${server.url}?${new URLSearchParams(asked).toString()}`, { waitUntil: 'load' });
    await walker.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    await walker.evaluate((format) => window.showcase.setFormat(format), small);
    const info = await page.evaluate(() => window.showcase.info());
    expect(info.words.fixedToScreen).toBe(false);
    expect(info.words.readDistanceM).toBe(config.messages.readDistanceM);

    const preset = (await page.evaluate(() => window.showcase.state())).preset;
    /**
     * What each part of this test takes on the clock, and each kind of call to a page: written beside the readings
     * (times.json), so that what is slow in it is read and not guessed. No check hangs on a time.
     */
    const times = { parts: [], calls: {} };
    let partFrom = Date.now();
    let callsFrom = {};
    const part = (name) => {
      const calls = Object.fromEntries(Object.entries(times.calls).map(([kind, row]) => [kind, { calls: row.calls - (callsFrom[kind]?.calls ?? 0), seconds: Math.round((row.seconds - (callsFrom[kind]?.seconds ?? 0)) * 10) / 10 }]));
      times.parts.push({ part: name, seconds: (Date.now() - partFrom) / 1000, calls });
      callsFrom = JSON.parse(JSON.stringify(times.calls));
      partFrom = Date.now();
    };
    const timed = (kind, call) => async (...args) => {
      const from = Date.now();
      try { return await call(...args); } finally { const row = (times.calls[kind] ??= { calls: 0, seconds: 0 }); row.calls += 1; row.seconds += (Date.now() - from) / 1000; }
    };
    const loadOn = timed('loadTake', (on, inputs) => on.evaluate((take) => window.showcase.loadTake(take), { preset, seed: config.seed, inputs }));
    /** A take for the way to a reading: loaded on the small page. */
    const load = (inputs) => loadOn(walker, inputs);
    const frameOf = (tick) => Math.ceil((tick / config.clock.tickHz) * config.clock.captureFps);
    const tickOf = (frame) => (frame * config.clock.tickHz) / config.clock.captureFps;
    const drawnOn = timed('frame read', (on, frame) => on.evaluate(async (f) => { await window.showcase.frame(f); return { state: window.showcase.state(), pixels: window.showcase.pixels() }; }, frame));
    const drawn = (frame) => drawnOn(page, frame);
    /**
     * The same frame of the same take once more on the same page, the floating words turned off for it by the
     * engine's call (`setWords`, src/capture/interface.ts) and on again after it: the ground alone. The two
     * pictures differ by the letters alone, whatever the world's own colours are and whatever a look does to the
     * frame. A letter is read as a pixel that differs, not by its colour.
     */
    const drawnBare = timed('frame read without the words', (frame) => page.evaluate(async (f) => {
      const off = window.showcase.setWords(false);
      try {
        await window.showcase.frame(f);
        return { off, wordsDrawn: window.showcase.info().words.drawn, state: window.showcase.state(), pixels: window.showcase.pixels() };
      } finally {
        window.showcase.setWords(true);
      }
    }, frame));
    /**
     * The state at a frame of the take on the small page: every step of a way is asked here, and no picture of it is
     * read. A tick ahead is stepped to and nothing is drawn; a tick behind, or one that is no whole tick, is asked as
     * a frame.
     */
    const stateAt = timed('state of the small page', (frame) => walker.evaluate(async ({ f, tick }) => {
      const at = window.showcase.state().tick;
      if (Number.isInteger(tick) && tick >= at) window.showcase.step(tick - at);
      else await window.showcase.frame(f);
      return window.showcase.state();
    }, { f: frame, tick: tickOf(frame) }));
    // The hands rest where a desktop rests them, before and below the eyes, so that the eyes are in neither.
    const eye = config.walk.eyeHeightM;
    const hands = Object.fromEntries(HAND_NAMES.map((hand) => [hand, handHeld(hand, [0, eye, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM })]));
    // The walker stands in the boat until it lies at the dock (from tick 0 where no glide is built), then walks:
    // every way to a reading begins at that frame.
    const startFrame = frameOf(glideTicks(config));
    const start = tickOf(startFrame);
    const walk = { tick: start, hands, move: { forward: 1 } };
    const apartOf = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const read = config.messages.readDistanceM;
    const perM = size.width / 2 / Math.tan((config.formats.captureFovDegrees * Math.PI) / 360);

    part('the two pages opened');
    const records = [];
    /** The frame read last, for what is read across more than one line of it. */
    let lastRead = null;
    /**
     * He stands and looks at the middle of a line of words, the rig turned and the head tilted to it, and the frame
     * is read back. `base` is the inputs up to `stopTick`, `was` the state there. `rowsUp` is how many capitals'
     * heights above and below the line's middle the letters are looked for: less where another line stands near.
     * `name` is what the record and the kept frame are called, where one message is read more than once.
     */
    const lookAndRead = async (id, text, base, stopTick, was, held = { hands }, rowsUp = 3, name = id, early = false) => {
      // There he stops and looks at the middle of the line: the rig turns, the head tilts.
      const wordsOf = (s) => s.slots[HANDS].messages.find((m) => m.id === id);
      const at = wordsOf(was).at;
      const eyes = was.walker.head.p;
      const turnDeg = headingOf(at[0] - eyes[0], at[2] - eyes[2]) - lookOf(was.walker.head.q).yawDeg;
      const tilt = Math.atan2(at[1] - eyes[1], Math.hypot(at[0] - eyes[0], at[2] - eyes[2])) * DEG;
      const head = { p: [0, eye, 0], q: turnOf(0, tilt) };
      const looks = [...base, { tick: stopTick, ...held, head, turnDeg }, { tick: stopTick + 1, ...held, head }];
      expect((await loadOn(page, looks)).presetBuilt, `${name}: the take on the page that is read`).toBe(true);
      // The frame that is read: he has stood and looked for as long as the engine takes to let a line come, so
      // that a line that came at the tick he stopped is whole in it.
      const readFrame = frameOf(stopTick + 1 + fade.comes) + 1;
      // The small page that walked here goes to the same frame of the same take meanwhile: a page of its own.
      const walkedThere = load(looks).then(() => stateAt(readFrame));
      // Where asked, the frame at which he has only just stopped is drawn first: a line that came then is still coming in it.
      const gotEarly = early ? await drawn(frameOf(stopTick + 1) + 1) : null;
      const got = await drawn(readFrame);
      const state = got.state;
      // The same frame once more without the words, on the same page, which draws the words again after it.
      const gotBare = await drawnBare(readFrame);
      expect(gotBare.off, `${name}: the floating words turned off`).toEqual({ words: false });
      expect(gotBare.wordsDrawn, `${name}: the floating words in the second picture`).toBe(false);
      expect((await page.evaluate(() => window.showcase.info())).words.drawn, `${name}: the floating words are drawn again`).toBe(true);
      // The small page's state is the state of the page that is read.
      const walked = await walkedThere;
      expect(walked.tick, `${name}: the small page's tick`).toBe(state.tick);
      expect(walked.walker, `${name}: the small page's walker`).toEqual(state.walker);
      expect(walked.slots[HANDS], `${name}: the small page's hands`).toEqual(state.slots[HANDS]);
      // The ground alone, at the same tick of the same take: the state is the same, the lines are in it and none is drawn.
      expect(gotBare.state.tick).toBe(state.tick);
      expect(gotBare.state.walker.head).toEqual(state.walker.head);
      expect(gotBare.state.slots[HANDS].messages).toEqual(state.slots[HANDS].messages);
      const far = apartOf(state.walker.head.p, wordsOf(state).at);
      expect(wordsOf(state).showing).toBe(true);
      expect(wordsOf(state).at).toEqual(at);
      // Whole: it has stood for all the ticks the engine takes to let it come, and it is not yet going (the words
      // that show once count their own time down, and are farther from its end than the engine takes to let one go).
      expect(wordsOf(state).shownTicks, `${name}: how long the line has stood`).toBe(fade.comes);
      if (wordsOf(state).goesInTicks !== null) expect(wordsOf(state).goesInTicks, `${name}: in how many ticks the line goes`).toBeGreaterThan(fade.goes);

      // Where the state has the line in the frame: from the eyes' own turn and the width of the view.
      const inFrame = (p) => {
        const q = state.walker.head.q;
        const v = turnedBy([p[0] - state.walker.head.p[0], p[1] - state.walker.head.p[1], p[2] - state.walker.head.p[2]], [-q[0], -q[1], -q[2], q[3]]);
        return [size.width / 2 + (perM * v[0]) / -v[2], size.height / 2 - (perM * v[1]) / -v[2]];
      };
      const [cx, cy] = inFrame(at);
      // The height of a capital as the state has it for this line: the engine's, or less nearer than reading distance.
      const letterM = wordsOf(state).letterHeightM;
      expect(letterM).toBeGreaterThan(0);
      expect(letterM).toBeLessThanOrEqual(config.engine.wordsLetterHeightM);
      const capitalPx = (perM * letterM) / far;
      const halfPx = (perM * lineLengthM(node.world, text, letterM)) / 2 / far;
      // The whole line is inside the frame, with a capital's height to spare all round.
      expect(cx - halfPx - capitalPx, `${id} left`).toBeGreaterThan(0);
      expect(cx + halfPx + capitalPx, `${id} right`).toBeLessThan(size.width);
      expect(cy - 2 * capitalPx).toBeGreaterThan(0);
      expect(cy + 2 * capitalPx).toBeLessThan(size.height);

      // The pixels. The words are drawn light with a dark rim, so that on a dark ground the letters' faces differ
      // most from the frame without the words and on a light ground their rims do. A pixel of the line, rim and
      // all, is one that differs from the same pixel of that frame, either way, by more than a quarter of the most
      // any pixel differs where the state has the line: where the line stands, from end to end, is read from those.
      // A pixel of a letter's face is one that is lighter than there by more than half of the most any is: how
      // bright the letters are is read from those.
      let rgb = Buffer.from(got.pixels.base64, 'base64');
      let rgbBare = Buffer.from(gotBare.pixels.base64, 'base64');
      expect([gotBare.pixels.width, gotBare.pixels.height]).toEqual([size.width, size.height]);
      // The frame is kept, unmarked, whether the reading holds or not.
      writeOut(out(`${name}.png`), encodePng(rgb, size.width, size.height));
      writeOut(out(`${name}.ground.png`), encodePng(rgbBare, size.width, size.height));
      expect([got.pixels.width, got.pixels.height]).toEqual([size.width, size.height]);
      const px = (x, y) => { const i = (y * size.width + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
      /** How much lighter a pixel is than the same pixel without the words: the greatest of its three channels' gains. */
      const lighter = (x, y) => { const i = (y * size.width + x) * 3; return Math.max(rgb[i] - rgbBare[i], rgb[i + 1] - rgbBare[i + 1], rgb[i + 2] - rgbBare[i + 2]); };
      /** How far a pixel is from the same pixel without the words, either way. */
      const differs = (x, y) => { const i = (y * size.width + x) * 3; return Math.max(Math.abs(rgb[i] - rgbBare[i]), Math.abs(rgb[i + 1] - rgbBare[i + 1]), Math.abs(rgb[i + 2] - rgbBare[i + 2])); };
      // Where the state has the other lines that show in this view: their letters are not this line's, and their
      // pixels are left out of what is read for it.
      const eyesNow = state.walker.head.p;
      const aheadOfHim = (p) => (p[0] - eyesNow[0]) * (at[0] - eyesNow[0]) + (p[1] - eyesNow[1]) * (at[1] - eyesNow[1]) + (p[2] - eyesNow[2]) * (at[2] - eyesNow[2]) > 0;
      const others = state.slots[HANDS].messages.filter((m) => (m.showing || m.goesInTicks !== null) && m.id !== id && m.at && aheadOfHim(m.at)).map((m) => {
        const away = apartOf(state.walker.head.p, m.at);
        const [x, y] = inFrame(m.at);
        const capital = (perM * m.letterHeightM) / away;
        return { x, y, half: (perM * lineLengthM(node.world, m.text, m.letterHeightM)) / 2 / away + capital, up: capital };
      });
      const anothers = (x, y) => others.some((o) => Math.abs(x - o.x) <= o.half && Math.abs(y - o.y) <= o.up);
      // Both frames come from a settled scene (the lead's note n3043, Dec 5, 2026): away from every line of words
      // that shows, the frame with the words and the frame without them are one picture, pixel for pixel. Where
      // they are not (something of the world that came between the two draws, on a busy machine), the pair is no
      // reading of the words: it is kept as it came (`<name>.apart.png`, `<name>.apart.ground.png`), both frames
      // are drawn again, DRAWN_AGAIN times at most, and the record says how many pixels stood apart, in which
      // columns and rows, and how often the pair was drawn again (`unsettled`). A line's own place is taken
      // wide for this: two capitals past each end, three above and below.
      const linesHere = [{ x: cx, y: cy, half: halfPx + 2 * capitalPx, up: Math.max(rowsUp, 3) * capitalPx }, ...others.map((o) => ({ x: o.x, y: o.y, half: o.half + o.up, up: 3 * o.up }))];
      const apartAway = () => {
        let [pixels, x0, x1, y0, y1] = [0, Infinity, -Infinity, Infinity, -Infinity];
        for (let y = 0; y < size.height; y += 1) for (let x = 0; x < size.width; x += 1) {
          if (differs(x, y) === 0 || linesHere.some((o) => Math.abs(x - o.x) <= o.half && Math.abs(y - o.y) <= o.up)) continue;
          pixels += 1;
          [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
        }
        return pixels === 0 ? null : { pixels, fromColumn: x0, toColumn: x1, fromRow: y0, toRow: y1 };
      };
      // Apart in the very same pixels on the next draw: that is of the words themselves (a rim that reaches past
      // the place taken for a line), no unsettled scene: `steady`, and nothing more is drawn for it.
      const apart = [];
      let apartStill = apartAway();
      let steady = false;
      while (apartStill !== null && !steady && apart.length < DRAWN_AGAIN) {
        apart.push(apartStill);
        writeOut(out(`${name}.apart.png`), encodePng(rgb, size.width, size.height));
        writeOut(out(`${name}.apart.ground.png`), encodePng(rgbBare, size.width, size.height));
        rgb = Buffer.from((await drawn(readFrame)).pixels.base64, 'base64');
        rgbBare = Buffer.from((await drawnBare(readFrame)).pixels.base64, 'base64');
        writeOut(out(`${name}.png`), encodePng(rgb, size.width, size.height));
        writeOut(out(`${name}.ground.png`), encodePng(rgbBare, size.width, size.height));
        apartStill = apartAway();
        steady = apartStill !== null && JSON.stringify(apartStill) === JSON.stringify(apart[apart.length - 1]);
      }
      const unsettled = apart.length === 0 ? null : { drawnAgain: apart.length, apart, apartStill, steady };
      if (unsettled && !steady) console.warn(`${name}: the frame with the words and the frame without them stood apart away from every line: ${JSON.stringify(unsettled)}`);
      const apartSays = apartStill === null || steady ? '' : ` (no settled scene: the two frames stand apart at ${apartStill.pixels} pixels away from every line, columns ${apartStill.fromColumn} to ${apartStill.toColumn}, rows ${apartStill.fromRow} to ${apartStill.toRow}, after ${apart.length} more draws)`;
      const box = { x0: Math.max(0, Math.floor(cx - halfPx - 2 * capitalPx)), x1: Math.min(size.width - 1, Math.ceil(cx + halfPx + 2 * capitalPx)), y0: Math.max(0, Math.floor(cy - rowsUp * capitalPx)), y1: Math.min(size.height - 1, Math.ceil(cy + rowsUp * capitalPx)) };
      let [most, mostEitherWay] = [0, 0];
      for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) { if (anothers(x, y)) continue; most = Math.max(most, lighter(x, y)); mostEitherWay = Math.max(mostEitherWay, differs(x, y)); }
      expect(most, `${id}: no pixel is lighter than in the frame without the words where the state has the line`).toBeGreaterThan(0);
      /** Whether a pixel of this frame is of a letter's face. */
      const letter = (x, y) => lighter(x, y) > most / 2;
      /** Whether a pixel of this frame is of a line of words, its rim too. */
      const ofWords = (x, y) => differs(x, y) > mostEitherWay / 4;
      lastRead = { ofWords, letter, cx, cy, capitalPx, halfPx };
      const letters = [];
      const ground = [];
      let [left, right, top, low] = [Infinity, -Infinity, Infinity, -Infinity];
      // The rows the letters' own faces stand in, without the rim and the shadow round them.
      let [faceTop, faceLow] = [Infinity, -Infinity];
      for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) {
        if (anothers(x, y)) continue;
        const [r, g, b] = px(x, y);
        if (letter(x, y)) { letters.push(bright(r, g, b)); [faceTop, faceLow] = [Math.min(faceTop, y), Math.max(faceLow, y)]; }
        if (ofWords(x, y)) {
          [left, right, top, low] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(low, y)];
        } else if (Math.abs(x - cx) > halfPx + capitalPx || Math.abs(y - cy) > 2 * capitalPx) ground.push(bright(r, g, b));
      }
      // Drawn from end to end where the state has the line: the first and the last letter are there, and no letter beyond.
      expect(Math.abs(left - (cx - halfPx)), `${id}: the first letter${apartSays}`).toBeLessThan(capitalPx);
      expect(Math.abs(right - (cx + halfPx)), `${id}: the last letter${apartSays}`).toBeLessThan(capitalPx);
      // As high as the engine's key gives: a capital and the tall small letters, and no more than twice a capital.
      const highPx = low - top + 1;
      expect(highPx, `${id}: the height of the letters`).toBeGreaterThanOrEqual(Math.floor(capitalPx));
      expect(highPx).toBeLessThan(2 * capitalPx);
      expect(Math.abs((top + low) / 2 - cy)).toBeLessThan(capitalPx);
      // The ground they float before, read beside the line: written down, and held to nothing (a shadow cannot
      // move that number; the lead's note n2550, point 2).
      expect(ground.length).toBeGreaterThan(0);
      const [lettersAre, groundIs] = [middle(letters), middle(ground)];
      // The shadow round the letters, in the frame with the words, read as the engine's own test reads it: every
      // pixel that is no letter's and no neighbour of one, and has a letter two pixels from it.
      const [wide, high] = [box.x1 - box.x0 + 1, box.y1 - box.y0 + 1];
      const face = new Uint8Array(wide * high);
      for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) if (!anothers(x, y) && letter(x, y)) face[(y - box.y0) * wide + (x - box.x0)] = 1;
      const nearFace = (x, y, by) => {
        for (let dy = -by; dy <= by; dy += 1) for (let dx = -by; dx <= by; dx += 1) {
          const [u, v] = [x + dx - box.x0, y + dy - box.y0];
          if (u >= 0 && u < wide && v >= 0 && v < high && face[v * wide + u] === 1) return true;
        }
        return false;
      };
      const round = [];
      for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) {
        if (anothers(x, y) || nearFace(x, y, 1) || !nearFace(x, y, 2)) continue;
        const [r, g, b] = px(x, y);
        round.push(bright(r, g, b));
      }
      expect(round.length, `${name}: pixels round the letters`).toBeGreaterThan(letters.length / 4);
      const shadowIs = middle(round);
      const toShadow = (lettersAre + 0.05) / (shadowIs + 0.05);
      expect(toShadow, `${name}: letters ${lettersAre} against ${shadowIs} round them (ground ${groundIs})`).toBeGreaterThanOrEqual(WORDS_LEAST);
      const record = {
        unsettled,
        message: name, text, tick: state.tick, eyes: state.walker.head.p, at, distanceM: far, letterHeightM: letterM,
        shownTicks: wordsOf(state).shownTicks, goesInTicks: wordsOf(state).goesInTicks,
        capitalPx, lettersHighPx: highPx, facesHighPx: faceLow - faceTop + 1, lineFromPx: left, lineToPx: right, lettersBrightness: lettersAre,
        shadowBrightness: shadowIs, contrastToShadow: toShadow, pixelsRoundTheLetters: round.length,
        groundBrightness: groundIs, groundDarkest: Math.min(...ground), groundBrightest: Math.max(...ground), contrast: (lettersAre + 0.05) / (groundIs + 0.05), still: `${name}.png`,
      };
      if (gotEarly) {
        // The line that came as he stopped: in the frame drawn then it has stood for fewer ticks than the engine
        // takes, and its letters, at the pixels where they stand whole, are less bright than they are whole.
        const earlyLine = gotEarly.state.slots[HANDS].messages.find((m) => m.id === id);
        expect(earlyLine.showing, `${name}: shows as he stops`).toBe(true);
        expect(earlyLine.shownTicks, `${name}: still coming as he stops`).toBeLessThan(fade.comes / 2);
        expect(gotEarly.state.walker.head).toEqual(state.walker.head);
        const rgbEarly = Buffer.from(gotEarly.pixels.base64, 'base64');
        const earlyLetters = [];
        for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) {
          if (face[(y - box.y0) * wide + (x - box.x0)] !== 1) continue;
          const i = (y * size.width + x) * 3;
          earlyLetters.push(bright(rgbEarly[i], rgbEarly[i + 1], rgbEarly[i + 2]));
        }
        const earlyAre = middle(earlyLetters);
        expect(earlyAre, `${name}: letters ${earlyAre} while the line comes, ${lettersAre} once it is whole`).toBeLessThan(lettersAre);
        writeOut(out(`${name}.coming.png`), encodePng(rgbEarly, size.width, size.height));
        record.coming = { tick: gotEarly.state.tick, shownTicks: earlyLine.shownTicks, lettersBrightness: earlyAre, still: `${name}.coming.png` };
      }
      return record;
    };

    for (const item of config.messages.items) {
      const id = `${item.thing}.take`;
      // He walks ahead from the boat until the words are at reading distance from his eyes.
      expect((await load([walk])).presetBuilt).toBe(true);
      let frame = startFrame;
      let state = await stateAt(frame);
      const wordsOf = (s) => s.slots[HANDS].messages.find((m) => m.id === id);
      expect(wordsOf(state).showing, id).toBe(true);
      expect(wordsOf(state).text).toBe(item.take);
      expect(apartOf(state.walker.head.p, wordsOf(state).at), `${id} at the start`).toBeGreaterThan(read);
      let step = 0;
      const bound = startFrame + frameOf(config.clock.tickHz * config.messages.returnSeconds);
      while (apartOf(state.walker.head.p, wordsOf(state).at) > read && frame < bound) {
        const before = state.walker.head.p;
        frame += 1;
        state = await stateAt(frame);
        step = Math.max(step, apartOf(before, state.walker.head.p));
      }
      expect(frame, id).toBeLessThan(bound);
      // There he stops and looks at the middle of the line.
      const record = await lookAndRead(id, item.take, [walk], tickOf(frame), state);
      // At reading distance, within what he walks between two frames.
      expect(Math.abs(record.distanceM - read), `${id} is ${record.distanceM} m from the eyes`).toBeLessThanOrEqual(step);
      // The engine's own sum of a capital at reading distance is the same size, and no larger: nearer than
      // reading distance the state makes the letters smaller by as much as the words are nearer.
      expect(record.capitalPx / info.words.capitalPxAtReadDistance).toBeCloseTo(1, 9);
      expect(record.letterHeightM).toBeCloseTo((config.engine.wordsLetterHeightM * record.distanceM) / read, 12);
      records.push(record);

      // Past the reading place (the lead's ruling, Dec 3, 2026, 5:30 AM MT): he walks on until the words are half
      // as far from his eyes, stops and looks at them. They are whole in the frame, beside their thing, and their
      // letters stand no higher in it than at the reading place.
      // Where the way ahead never brings them that near (the lantern hangs on its post under his eyes, and the
      // post stops him before it: with it `hands.build.postHookBelowTopM` under the post's top or lower, the
      // words stay farther from his eyes than half the reading distance), he stops at the frame of that walk
      // at which they were nearest, and the record says so (`nearestOnTheWay`). What is held of that place is
      // the same either way.
      await load([walk]);
      state = await stateAt(frame);
      const apartAt = (s) => apartOf(s.walker.head.p, wordsOf(s).at);
      let nearest = { frame, state };
      while (apartAt(state) > read / 2 && frame < bound) {
        frame += 1;
        state = await stateAt(frame);
        if (apartAt(state) < apartAt(nearest.state)) nearest = { frame, state };
      }
      const halfAsFar = apartAt(state) <= read / 2;
      if (!halfAsFar) ({ frame, state } = nearest);
      expect(frame, `${id} past the reading place`).toBeLessThan(bound);
      expect(wordsOf(state).showing, `${id} past the reading place`).toBe(true);
      const past = await lookAndRead(id, item.take, [walk], tickOf(frame), state, { hands }, 3, `${id}.past`);
      past.nearestOnTheWay = !halfAsFar;
      expect(past.distanceM, `${id} past the reading place`).toBeLessThan(record.distanceM - step);
      expect(past.letterHeightM).toBeLessThan(record.letterHeightM);
      expect(past.capitalPx, `${id}: a capital past the reading place`).toBeLessThanOrEqual(record.capitalPx * (1 + 1e-9));
      // By pixel: no higher than at the reading place, within the one pixel at each edge that a frame's raster gives.
      // Read on the letters' own faces. The rows of their rim and shadow say nothing of the letters' height: the
      // shadow is stronger over a brighter ground (the engine's key for it; the lead's note n2810, point 3, of
      // Dec 5, 2026), so its rows differ from place to place under the same letters (MEASURED by engine_builder,
      // Dec 5, 2026, 1:16 AM MT: 34 and 35 rows with the rim past the place against 32 at it).
      expect(past.facesHighPx, `${id}: the letters' faces are ${past.facesHighPx} px high past the reading place, ${record.facesHighPx} px at it`).toBeLessThanOrEqual(record.facesHighPx + 2);
      records.push(past);
      part(`${id}: at and past its reading place`);
    }
    /** Every point of the walker's path, area after area, as the layout has it. */
    const route = sources.layout.areas.flatMap((area) => area.path.map((point) => point.p));
    /** The inputs that turn him at `state` toward a point of the path and walk him on. */
    const toward = (state, p, held) => {
      const turnDeg = headingOf(p[0] - state.walker.feet[0], p[2] - state.walker.feet[2]) - lookOf(state.walker.head.q).yawDeg;
      return [{ tick: state.tick, ...held, move: { forward: 1 }, turnDeg }, { tick: state.tick + 1, ...held, move: { forward: 1 } }];
    };
    const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

    // The dropped words, above the thing where it lies: he walks to the dock and takes every thing in its hand,
    // so that no words to take one float there; he lets one down on the floor ahead of him, keeps the others
    // where he took them, and stands until its words show; then he looks down at them.
    const stateAtTick = (tick) => stateAt(frameOf(tick));
    for (const item of config.messages.items) {
      const id = `${item.thing}.dropped`;
      const tool = node.world.table.tools.find((t) => t.id === item.thing);
      const hand = config.hands.items[item.thing].hand;
      expect(HAND_NAMES).toContain(hand);
      expect((await load([walk])).presetBuilt).toBe(true);
      let state = await stateAt(startFrame);
      const bound = start + config.clock.tickHz * config.messages.returnSeconds;
      while (state.walker.table.at !== tool.foundIn && state.tick < bound) state = await stateAtTick(state.tick + 1);
      expect(state.walker.table.at, id).toBe(tool.foundIn);
      const stand = { tick: state.tick + 1, hands };
      await load([walk, stand]);
      state = await stateAtTick(stand.tick + 1);
      const taken = Object.fromEntries(config.messages.items.map((other) => [config.hands.items[other.thing].hand, inRig(state, gripPoint(node.world, node.world.table.tools.find((t) => t.id === other.thing), state.slots[HANDS].things[other.thing].pose))]));
      expect(Object.keys(taken).sort()).toEqual([...HAND_NAMES].sort());
      const reach = (point) => ({ ...taken, [hand]: inRig(state, point) });
      const grip = (closed) => Object.fromEntries(HAND_NAMES.map((name) => [name, closed || name !== hand]));
      const take = { tick: state.tick + 1, hands: taken, grip: grip(true) };
      await load([walk, stand, take]);
      state = await stateAtTick(take.tick + 1);
      for (const other of config.messages.items) expect(state.walker.table.tools[other.thing], `${id}: the ${other.thing}`).toBe('hand');
      // Down ahead of him, a reach above the floor and as far ahead as the words are read from.
      const feet = state.walker.feet;
      const way = lookOf(state.walker.head.q).yawDeg;
      const aheadM = read / 2;
      const down = [feet[0] - Math.sin((way * Math.PI) / 180) * aheadM, feet[1] + n.reachM * 2, feet[2] - Math.cos((way * Math.PI) / 180) * aheadM];
      const carry = { tick: state.tick + 1, hands: reach(down), grip: grip(true) };
      const open = { ...carry, tick: carry.tick + 2, grip: grip(false) };
      const held = { hands: { ...taken, [hand]: hands[hand] }, grip: grip(false) };
      const rest = { tick: open.tick + 2, ...held };
      const base = [walk, stand, take, carry, open, rest];
      await load(base);
      state = await stateAtTick(rest.tick + 1);
      expect(state.walker.table.tools[tool.id], id).toBe('down');
      const wordsOf = (s) => s.slots[HANDS].messages.find((m) => m.id === id);
      expect(wordsOf(state).showing, `${id} at once`).toBe(false);
      const until = state.tick + bound;
      while (!wordsOf(state).showing && state.tick < until) state = await stateAtTick(state.tick + STANDING_TICKS);
      expect(wordsOf(state).showing, id).toBe(true);
      expect(wordsOf(state).text).toBe(item.dropped);
      // Above the thing where it lies, and nowhere beside it.
      const lies = state.slots[HANDS].things[tool.id].pose.p;
      expect(wordsOf(state).at[1]).toBeGreaterThan(lies[1]);
      expect([wordsOf(state).at[0], wordsOf(state).at[2]]).toEqual([lies[0], lies[2]]);
      records.push(await lookAndRead(id, item.dropped, base, state.tick + 1, state, held));

      // The same words once more for a walker gone far: he walks on along his path, to its first point more than
      // messages.dropFarM from the thing, until the words show at reading distance, toward the thing; there he
      // stops, turns to them and looks.
      const farId = `${id}.far`;
      const farOf = (s) => s.slots[HANDS].messages.find((m) => m.id === farId);
      expect(farOf(state).showing, `${farId} near the thing`).toBe(false);
      const on = route.find((p) => onPlan(p, lies) > config.messages.dropFarM && onPlan(p, route[0]) > onPlan(lies, route[0]));
      expect(on, farId).toBeDefined();
      const going = [...base, ...toward(state, on, held)];
      await load(going);
      const farBound = state.tick + bound;
      let walked = 0;
      while (!farOf(state).showing && state.tick < farBound) {
        const before = state.walker.head.p;
        state = await stateAtTick(state.tick + 1);
        walked = Math.max(walked, apartOf(before, state.walker.head.p));
      }
      expect(farOf(state).showing, farId).toBe(true);
      expect(farOf(state).text).toBe(item.dropped);
      expect(farOf(state).floats).toBe('far');
      expect(onPlan(state.walker.head.p, lies), `${farId}: the walker from the thing`).toBeGreaterThan(config.messages.dropFarM);
      // Toward the thing: the line's middle lies on the plan between his eyes and the thing.
      const [toWords, toThing] = [farOf(state).at, lies].map((p) => headingOf(p[0] - state.walker.head.p[0], p[2] - state.walker.head.p[2]));
      expect(Math.abs(((toWords - toThing + 540) % 360) - 180), `${farId}: toward the thing`).toBeLessThan((Math.atan2(walked, read) * DEG) + 1e-6);
      // The far words came at this tick or the one before (asked tick by tick): they are still coming when he
      // stops, and that frame is read too, for the first thing.
      expect(farOf(state).shownTicks, `${farId}: just come`).toBeLessThanOrEqual(1);
      const far = await lookAndRead(farId, item.dropped, going, state.tick, state, held, 3, farId, item === config.messages.items[0]);
      // At reading distance from his eyes, within what he walks between two frames, with the engine's own capital.
      expect(Math.abs(far.distanceM - read), `${farId} is ${far.distanceM} m from the eyes`).toBeLessThanOrEqual(walked);
      expect(far.letterHeightM).toBe(config.engine.wordsLetterHeightM);
      records.push(far);
      part(`${id}: above its thing and far`);
    }

    // The lines at the shut way forward (kit/02-SUBJECT.md, The pick-up messages): he takes nothing and walks his
    // path, point after point, until the table has him at the way that is shut for want of his things. A line for
    // each thing he left shows there; he stops, turns to each and looks. The lines stand one over the other.
    const way = shutWay(node.world);
    expect(way).not.toBeNull();
    let shutWayRecord = null;
    {
      let state = await (async () => { await load([walk]); return stateAt(startFrame); })();
      const steps = [];
      // No longer than the whole of his path takes twice over at a walk.
      const bound = start + (2 * config.clock.tickHz * route.slice(1).reduce((sum, p, i) => sum + onPlan(p, route[i]), 0)) / config.walk.walkSpeedMps;
      const perFrameM = config.walk.walkSpeedMps / config.clock.captureFps;
      const curtain = shutSolid(node.world);
      expect(curtain, 'the solid that shuts the way').not.toBeNull();
      const offCurtain = (s) => nearestOn(curtain, s.walker.head.p).awayM;
      const shutShows = (s) => s.slots[HANDS].messages.some((m) => m.floats === 'shut way' && m.showing);
      // The first tick read at which the table has him in the state before the shut way, and how far from the solid he is then.
      let stepped = null;
      for (const p of route.slice(1)) {
        if (shutShows(state)) break;
        steps.push(...toward(state, p, { hands }));
        await load(steps);
        let apart = Infinity;
        // On toward the point until he is as near to it as he gets.
        while (!shutShows(state) && onPlan(state.walker.feet, p) < apart && state.tick < bound) {
          apart = onPlan(state.walker.feet, p);
          if (stepped === null && state.walker.table.at === way.from) stepped = { tick: state.tick, offM: offCurtain(state) };
          // No line of the shut way while he is farther from its solid than reading distance, whatever the table's state.
          expect(offCurtain(state), `no line of the shut way at tick ${state.tick}`).toBeGreaterThan(read);
          // As many frames at once as he can walk without coming within reading distance of the solid or passing
          // the point, and frame by frame from there: a line that showed too soon stays (it goes only when the
          // table leaves the state), so it is found at the next state read, farther from the solid than it may be.
          const frames = Math.max(1, Math.floor(Math.min(offCurtain(state) - read, apart) / perFrameM) - 1);
          state = await stateAtTick(tickOf(frameOf(state.tick) + frames));
        }
      }
      expect(state.walker.table.at, 'the walker at the shut way').toBe(way.from);
      // The table stepped into that state well before the solid; the lines waited until he was within reading distance of it.
      expect(stepped, 'the table in the state before the shut way, and no line yet').not.toBeNull();
      expect(stepped.offM).toBeGreaterThan(read);
      expect(offCurtain(state)).toBeLessThanOrEqual(read);
      expect(offCurtain(state)).toBeGreaterThan(read - perFrameM);
      shutWayRecord = { tableSeenSteppedAtTick: stepped.tick, tableSeenSteppedOffSolidM: stepped.offM, linesShowAtTick: state.tick, linesShowOffSolidM: offCurtain(state), solid: curtain.name };
      const lines = config.messages.items.map((item) => ({ item, id: `${item.thing}.leftBehind` }));
      const lineOf = (id) => state.slots[HANDS].messages.find((m) => m.id === id);
      for (const { item, id } of lines) {
        expect(way.wants).toContain(item.thing);
        expect(lineOf(id).showing, id).toBe(true);
        expect(lineOf(id).text).toBe(item.leftBehind);
        expect(lineOf(id).floats).toBe('shut way');
      }
      const lineM = config.engine.wordsLetterHeightM + n.wordsLineGapM;
      const perLinePx = (perM * lineM) / read;
      // Each line is read with the rows of its neighbours left out: a line stands a letter and a gap from the next.
      const rowsUp = lineM / config.engine.wordsLetterHeightM / 2 + 0.25;
      const stacked = [...lines].sort((a, b) => lineOf(a.id).at[1] - lineOf(b.id).at[1]);
      for (const [i, { item, id }] of stacked.entries()) {
        // Nearer to his eyes than reading distance a line is as large in his view as at that distance (the lead's ruling of Dec 3, 2026, 9:26 AM MT): its letters, and the step to the line over it, shrink with its distance.
        const shareOf = (at) => Math.min(1, Math.hypot(at[0] - state.walker.head.p[0], at[1] - state.walker.head.p[1], at[2] - state.walker.head.p[2]) / read);
        // The step between two lines: no less than a line's step as his view has it there, no more than the step at reading distance.
        if (i > 0) {
          const stepM = lineOf(id).at[1] - lineOf(stacked[i - 1].id).at[1];
          expect(stepM, `${id} over ${stacked[i - 1].id}`).toBeGreaterThanOrEqual(lineM * Math.min(shareOf(lineOf(id).at), shareOf(lineOf(stacked[i - 1].id).at)) - 1e-9);
          expect(stepM, `${id} over ${stacked[i - 1].id}`).toBeLessThanOrEqual(lineM + 1e-9);
        }
        // Before the solid that shuts the way, where he looks as he comes: nearer to his eyes than the solid is, and not in it.
        const lineAt = lineOf(id).at;
        expect(nearestOn(curtain, lineAt).awayM, `${id} before the solid`).toBeGreaterThan(0);
        expect(onPlan(lineAt, state.walker.head.p), `${id} nearer than the solid`).toBeLessThan(offCurtain(state) + perFrameM);
        const record = await lookAndRead(id, item.leftBehind, steps, state.tick, state, { hands }, rowsUp);
        // At reading distance from his eyes or a letter's height before the solid's face, within what he walks in a frame and the lift of a stacked line.
        expect(record.distanceM, `${id} is ${record.distanceM} m from the eyes`).toBeGreaterThan(read - config.engine.wordsLetterHeightM - 2 * perFrameM);
        expect(record.distanceM).toBeLessThan(Math.hypot(read + perFrameM, lineM * i) + 1e-9);
        expect(record.letterHeightM).toBeCloseTo(config.engine.wordsLetterHeightM * shareOf(lineAt), 12);
        expect(record.letterHeightM).toBeLessThanOrEqual(config.engine.wordsLetterHeightM);
        records.push(record);
        if (i > 0) continue;
        // In the frame that looks at the lowest line: the rows that hold letters, from its middle up to the middle
        // of the highest, fall into as many runs as there are lines, with rows that hold none between them. No
        // line lies across another. A row holds letters where it holds a pixel of a letter's face, one lighter
        // than without the words: before a bright ground the words' soft dark lies over the rows between two
        // lines and past a line's first and last row (engine.wordsStrongerShadowReachLetterHeights, the lead's
        // note n2610 of Dec 4, 2026, point 4), so a row that only differs from the frame without the words holds
        // dark and no letter, and is no row of a line.
        const { letter, cx, cy, capitalPx, halfPx } = lastRead;
        const rows = [];
        for (let y = Math.round(cy); y >= Math.max(0, Math.round(cy - perLinePx * (stacked.length - 1))); y -= 1) {
          let warm = false;
          for (let x = Math.max(0, Math.floor(cx - halfPx - 2 * capitalPx)); x <= Math.min(size.width - 1, Math.ceil(cx + halfPx + 2 * capitalPx)) && !warm; x += 1) warm = letter(x, y);
          rows.push(warm);
        }
        const runs = rows.filter((warm, at) => warm && (at === 0 || !rows[at - 1])).length;
        expect(runs, `the lines at the shut way stand in ${runs} runs of rows`).toBe(stacked.length);
      }
      part('the shut way, nothing taken');
    }
    // Every pair of lines at the shut way stands one over the other with empty rows between (the lead's ruling of
    // Dec 3, 2026, 6:51 AM MT). Left behind with left behind is read above. Here: dropped with left behind (he
    // takes the first thing only, carries it to the solid that shuts the way and lets it down before it), and
    // dropped with dropped (he takes every thing, carries all there and lets all down before it). Each line is
    // read, and in each frame the rows that hold pixels of words, over the whole frame, fall into as many runs as
    // lines stand there. That count of runs is a second check: no broken copy fails it alone. In each of the four
    // broken copies of a pair (both lines at the height of his eyes, for each of the three pairs; every line
    // lifted by a sixth of its step) this test failed before it, at the reading of the line itself, whose letters
    // are not found from end to end where the state has them when another line lies across them.
    const pairs = [];
    for (const carried of [config.messages.items.slice(0, 1), config.messages.items]) {
      const pair = carried.length < config.messages.items.length ? 'dropped-leftBehind' : 'dropped-dropped';
      const handOf = (item) => config.hands.items[item.thing].hand;
      const toolOfItem = (item) => node.world.table.tools.find((t) => t.id === item.thing);
      expect((await load([walk])).presetBuilt).toBe(true);
      let state = await stateAt(startFrame);
      const dockBound = start + config.clock.tickHz * config.messages.returnSeconds;
      while (state.walker.table.at !== toolOfItem(carried[0]).foundIn && state.tick < dockBound) state = await stateAtTick(state.tick + 1);
      expect(state.walker.table.at, pair).toBe(toolOfItem(carried[0]).foundIn);
      const stand = { tick: state.tick + 1, hands };
      await load([walk, stand]);
      state = await stateAtTick(stand.tick + 1);
      const closed = Object.fromEntries(HAND_NAMES.map((name) => [name, carried.some((item) => handOf(item) === name)]));
      const open = Object.fromEntries(HAND_NAMES.map((name) => [name, false]));
      const take = { tick: state.tick + 1, hands: { ...hands, ...Object.fromEntries(carried.map((item) => [handOf(item), inRig(state, gripPoint(node.world, toolOfItem(item), state.slots[HANDS].things[item.thing].pose))])) }, grip: closed };
      await load([walk, stand, take]);
      state = await stateAtTick(take.tick + 1);
      for (const item of config.messages.items) expect(state.walker.table.tools[item.thing], `${pair}: the ${item.thing}`).toBe(carried.includes(item) ? 'hand' : 'found');

      // On along his path, what he took in his hands, until his eyes are within reading distance of the solid.
      const carry = { hands, grip: closed };
      const steps = [walk, stand, take];
      const curtain = shutSolid(node.world);
      const offCurtain = (s) => nearestOn(curtain, s.walker.head.p).awayM;
      const bound = state.tick + (2 * config.clock.tickHz * route.slice(1).reduce((sum, p, i) => sum + onPlan(p, route[i]), 0)) / config.walk.walkSpeedMps;
      const stridePerFrameM = config.walk.walkSpeedMps / config.clock.captureFps;
      // From the point of his path he stands nearest, on.
      const nearest = route.reduce((best, p, i) => (onPlan(p, state.walker.feet) < onPlan(route[best], state.walker.feet) ? i : best), 0);
      for (const p of route.slice(nearest + 1)) {
        if (offCurtain(state) <= read) break;
        steps.push(...toward(state, p, carry));
        await load(steps);
        let apart = Infinity;
        while (offCurtain(state) > read && onPlan(state.walker.feet, p) < apart && state.tick < bound) {
          apart = onPlan(state.walker.feet, p);
          // As many frames at once as he can walk without coming within reading distance of the solid or passing the point.
          const frames = Math.max(1, Math.floor(Math.min(offCurtain(state) - read, apart) / stridePerFrameM) - 1);
          state = await stateAtTick(tickOf(frameOf(state.tick) + frames));
        }
      }
      expect(offCurtain(state), `${pair}: at the solid`).toBeLessThanOrEqual(read);
      expect(state.walker.table.at, pair).toBe(way.from);

      // He stops there and lets down what he carries: before the solid, half the reading distance ahead, each thing on its hand's side.
      const stop = { tick: state.tick + 1, ...carry };
      await load([...steps, stop]);
      state = await stateAtTick(stop.tick + 1);
      const feet = state.walker.feet;
      const wayRad = (lookOf(state.walker.head.q).yawDeg * Math.PI) / 180;
      const downOf = (i) => {
        const side = (i - (carried.length - 1) / 2) * config.walk.bodyWidthM;
        return [feet[0] - Math.sin(wayRad) * (read / 2) + Math.cos(wayRad) * side, feet[1] + n.reachM * 2, feet[2] - Math.cos(wayRad) * (read / 2) - Math.sin(wayRad) * side];
      };
      const reached = { ...hands, ...Object.fromEntries(carried.map((item, i) => [handOf(item), inRig(state, downOf(i))])) };
      const reach = { tick: state.tick + 1, hands: reached, grip: closed };
      const lets = { tick: reach.tick + 2, hands: reached, grip: open };
      const rest = { tick: lets.tick + 2, hands, grip: open };
      const base = [...steps, stop, reach, lets, rest];
      await load(base);
      state = await stateAtTick(rest.tick + 1);
      for (const item of carried) {
        expect(state.walker.table.tools[item.thing], `${pair}: the ${item.thing}`).toBe('down');
        // Before the solid, not in it or past it.
        expect(nearestOn(curtain, state.slots[HANDS].things[item.thing].pose.p).awayM, `${pair}: the ${item.thing} lies before the solid`).toBeGreaterThan(0);
        // At once: its words above it are not yet due.
        expect(state.slots[HANDS].messages.find((m) => m.id === `${item.thing}.dropped`).showing).toBe(false);
      }
      const standing = state.slots[HANDS].messages.filter((m) => m.floats === 'shut way' && m.showing);
      expect(standing.map((m) => m.id).sort(), pair).toEqual(config.messages.items.map((item) => (carried.includes(item) ? `${item.thing}.dropped.shutWay` : `${item.thing}.leftBehind`)).sort());
      expect(standing.length).toBe(config.messages.items.length);
      const rowsUp = (config.engine.wordsLetterHeightM + n.wordsLineGapM) / config.engine.wordsLetterHeightM / 2 + 0.25;
      for (const m of standing) {
        const record = await lookAndRead(m.id, m.text, base, state.tick + 1, state, { hands, grip: open }, rowsUp, `pair.${pair}.${m.id}`);
        // The rows that hold letters are those with a pixel of a letter's face, as at the shut way above: the soft
        // dark round a line before a bright ground is no letter (MEASURED Dec 4, 2026, 7:10 PM MT, on the engine's
        // head 9a265e37: two pixels of that dark, two rows under the second line and darker than the ground by more
        // than a quarter of the most any pixel differs, were read as a third run of rows).
        const { letter } = lastRead;
        const rows = [];
        for (let y = 0; y < size.height; y += 1) {
          let warm = false;
          for (let x = 0; x < size.width && !warm; x += 1) warm = letter(x, y);
          rows.push(warm);
        }
        const runs = rows.filter((warm, at) => warm && (at === 0 || !rows[at - 1])).length;
        expect(runs, `${pair}, looking at ${m.id}: the lines stand in ${runs} runs of rows`).toBe(standing.length);
        pairs.push({ pair, ...record, runsOfRows: runs, firstWarmRow: rows.indexOf(true), lastWarmRow: rows.lastIndexOf(true), emptyRowsBetween: rows.slice(rows.indexOf(true), rows.lastIndexOf(true) + 1).filter((warm) => !warm).length });
      }
      part(`the shut way, ${pair}`);
    }

    // The brightest and the darkest place a start message floats in, of those read here.
    const byGround = [...records].sort((a, b) => a.groundBrightness - b.groundBrightness);
    writeOut(out('reading.json'), `${JSON.stringify({ view: 'desktop', format: size, contrastRead: 'the letters against the shadow round them, in the frame with the words, as (letters + 0.05) / (shadow + 0.05)', leastContrast: WORDS_LEAST, lineComesInTicks: fade.comes, lineGoesInTicks: fade.goes, widthOfViewDegrees: config.formats.captureFovDegrees, readDistanceM: read, letterHeightM: config.engine.wordsLetterHeightM, darkestPlace: byGround[0].message, brightestPlace: byGround.at(-1).message, emulator: 'not read by this test', shutWay: shutWayRecord, pairsAtTheShutWay: pairs, messages: records }, null, 2)}\n`);
    // Each thing's start message at and past its reading place, its dropped words above it and far, its line at the shut way.
    expect(records.length).toBe(5 * config.messages.items.length);
    writeOut(out('times.json'), `${JSON.stringify(times, null, 2)}\n`);
    expect(said).toEqual([]);
  }, readyAnew), TEST_MS);
});
