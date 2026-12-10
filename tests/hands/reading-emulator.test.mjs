// The reading of the pick-up messages in the headset emulator, at the brightest and at the darkest place a
// message shows (kit/03-METHOD.md, Words in the world, the verification test: "at a desktop and in the emulator
// with the Quest 3 profile ... The same run is the reading test that sets the letter size: each line is read at
// `messages.readDistanceM`, against the brightest and the darkest place a message shows"; the lead's ruling of
// Dec 9, 2026, 7:25 PM MT: "an emulator reading test by the same sum, least 4.5, at the brightest and at the
// darkest place").
//
// Which places. The desktop readings of every line (tests/hands/reading.test.mjs on the landing, 14 lines;
// tests/hands/reading-places.test.mjs along the way, 12 lines) give each line's ground. In their records of
// Dec 9, 2026 the brightest ground of all is under the far words of a thing let go (`<thing>.dropped.far`: the
// words that show once at reading distance, toward the thing, for a walker gone further than
// messages.dropFarM; he looks back over the open water), and the darkest is under the words at the shut way
// (`<thing>.leftBehind`, before the solid that shuts the way). This file reads those lines, for each thing of
// messages.items, in a session of the emulator, and writes down the ground it finds under each, so that the
// record says which of them is the brightest and which the darkest in this view.
//
// The sum is the one of the desktop readings (tests/hands/reading-places.test.mjs): the same tick is read back
// twice, with the floating words and without them (`setWords(false)`, the engine's call for capture); a pixel
// of a letter's face is one that is lighter than the same pixel without the words by more than half of the most
// any is there; the shadow round the letters is read two pixels from a face and not one; the reading is
// (letters + 0.05) / (shadow + 0.05), each the middle value of its pixels, and it is held at 4.5 to 1 or more.
// What differs from the desktop is the tool alone: the picture is the page of the session read back by the
// browser's driver (as tests/hands/emulator.test.mjs reads it), and where a line stands in it is read from the
// pixels that differ (./lines.mjs), not worked out from the eyes: the emulator's lens is not this file's to
// measure. Written beside each reading, and not held: the letters against the bare ground under the line.
//
// The walks are the ones of tests/hands/dropped-emulator.test.mjs (pick up, let go before him, walk on past
// messages.dropFarM) and of tests/hands/arrive-emulator.test.mjs (take nothing and walk the path to the shut
// way); what those files hold of the state is held there and not again here. Here he then turns his head to
// the line, waits until it has come whole, and the pair is read.
// The test hands the page's display frames out itself, as tests/hands/page.test.mjs does. A page whose graphics
// context the machine lost is taken once more, and no third time (tests/hands/once-more.mjs).
// The record: out/work/hands/reading/reading-emulator.json, and the two pictures of each place beside it,
// unmarked. The record is written before the readings are held, so a run that reads under the bound says by
// how much.
import { execFileSync } from 'node:child_process';
import { readFileSync, statfsSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { decodePng } from '../../tools/lib/png.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld, lookOf } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { headingOf, turnedBy } from '../../src/walk/geometry.ts';
import { HANDS, buildOf, fadeTicksOf } from '../../src/hands/numbers.ts';
import { shutSolid, shutWay } from '../../src/hands/messages.ts';
import { gripPoint } from '../../src/hands/places.ts';
import { Walk, inRig, sources } from '../../src/hands/testing.ts';
import { glideTicks } from './glide.mjs';
import { bright, linesOf } from './lines.mjs';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-reading-emulator', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** How long the build, or the whole run of the sessions, may take: the file's own bound, no number of the world. */
const TEST_MS = 2400000;
/** How often the driver asks the page for its word on the models while the test holds the display's frames, in milliseconds. The file's own. */
const ASK_MS = 50;
/** The least a line's letters stand against the shadow round them, as the desktop readings hold it (the lead's note n2550; his ruling of Dec 9, 2026, 7:25 PM MT). */
const WORDS_LEAST = 4.5;
/** How near his look stands to the line he turned to, in degrees. The file's own. */
const LOOKS_AT_DEG = 1;
const RAD = Math.PI / 180;
const size = config.formats.preview;
const share = (list, at) => (list.length === 0 ? null : [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * at))]);
const r4 = (v) => (v === null || v === undefined ? v : Math.round(v * 10000) / 10000);
/** The least free room on the disk, in MB, under which no page is opened: the run's own bound, given by whoever runs the file (SHOWCASE_FREE_LEAST_MB); none where it is not given. */
const FREE_LEAST_MB = Number(process.env.SHOWCASE_FREE_LEAST_MB ?? 0);
const freeMb = () => { const disk = statfsSync(rootPath()); return Math.floor((disk.bavail * disk.bsize) / (1024 * 1024)); };
const free = { beforeTheBuildMb: null, afterTheBuildMb: null, leastMb: FREE_LEAST_MB };
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  free.beforeTheBuildMb = freeMb();
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  free.afterTheBuildMb = freeMb();
  if (free.afterTheBuildMb < FREE_LEAST_MB) throw new Error(`The disk has ${free.afterTheBuildMb} MB free after the build (${free.beforeTheBuildMb} MB before it), under the ${FREE_LEAST_MB} MB this run was given as its least: no page is opened.`);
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
  while (s.walker.table.at !== to && s.tick < most) { window.showcase.step(1); s = window.showcase.state(); }
  return s;
}, [place, bound]);

/** The page's clock stepped a tick at a time until a message of the hands shows, or the bound of ticks. */
const stepUntilWords = (page, slot, id, bound) => page.evaluate(([name, which, most]) => {
  const of = (s) => s.slots[name].messages.find((m) => m.id === which);
  let s = window.showcase.state();
  while (!of(s).showing && s.tick < most) { window.showcase.step(1); s = window.showcase.state(); }
  return s;
}, [slot, id, bound]);

/** The page's clock stepped a tick at a time until a line of the shut way shows, he comes no nearer to a point, or the bound of ticks. */
const walkTo = (page, slot, point, bound) => page.evaluate(([name, to, most]) => {
  const shut = (s) => s.slots[name].messages.some((m) => m.showing && m.floats === 'shut way');
  const apartOf = (s) => Math.hypot(s.walker.feet[0] - to[0], s.walker.feet[2] - to[2]);
  let s = window.showcase.state();
  let apart = Infinity;
  while (!shut(s) && apartOf(s) < apart && s.tick < most) { apart = apartOf(s); window.showcase.step(1); s = window.showcase.state(); }
  return s;
}, [slot, point, bound]);

/**
 * The lines of a pair of pictures, each read by the sum of the desktop readings. Where a line stands is read
 * from the pixels that differ (./lines.mjs): a run of rows is a line; and where the soft dark of two lines, one
 * above the other, meets, so that they are one run, the run is parted in the middle of each stretch of its rows
 * that has no pixel of a letter's face between rows that have (a line of letters has none within itself: the
 * rows of its small letters are filled from end to end). A pixel of a letter's face is one of the
 * line's box that is lighter than without the words by more than half of the most any pixel of that box is; the
 * shadow round the letters is every pixel two pixels from a face of the line and not one pixel from any face,
 * in the picture with the words; the ground is the box of the line in the picture without the words, grown by
 * its own height above and below and by as much to each side.
 */
function readingsOf(png, groundPng) {
  const got = decodePng(png);
  const bare = decodePng(groundPng);
  const { width, height, channels } = got;
  const at = (x, y) => (y * width + x) * channels;
  const lum = (from, x, y) => { const i = at(x, y); return bright(from.data[i], from.data[i + 1], from.data[i + 2]); };
  const lighter = (x, y) => { const i = at(x, y); return Math.max(got.data[i] - bare.data[i], got.data[i + 1] - bare.data[i + 1], got.data[i + 2] - bare.data[i + 2]); };
  const differs = (x, y) => { const i = at(x, y); return got.data[i] !== bare.data[i] || got.data[i + 1] !== bare.data[i + 1] || got.data[i + 2] !== bare.data[i + 2]; };
  const boxes = linesOf(png, groundPng).lines.flatMap((run) => {
    let mostOfRun = 0;
    for (let y = run.fromRow; y <= run.toRow; y += 1) for (let x = run.fromColumn; x <= run.toColumn; x += 1) mostOfRun = Math.max(mostOfRun, lighter(x, y));
    const hasFace = [];
    for (let y = run.fromRow; y <= run.toRow; y += 1) { let any = false; for (let x = run.fromColumn; x <= run.toColumn && !any; x += 1) any = mostOfRun > 0 && lighter(x, y) > mostOfRun / 2; hasFace.push(any); }
    const [firstFace, lastFace] = [hasFace.indexOf(true), hasFace.lastIndexOf(true)];
    const cuts = [];
    for (let i = firstFace + 1; firstFace >= 0 && i < lastFace; i += 1) {
      if (hasFace[i] || !hasFace[i - 1]) continue;
      let till = i;
      while (!hasFace[till + 1]) till += 1;
      cuts.push(run.fromRow + Math.floor((i + till) / 2));
      i = till;
    }
    const edges = [run.fromRow - 1, ...cuts, run.toRow];
    return edges.slice(1).map((toRow, k) => {
      const fromRow = edges[k] + 1;
      let [fromColumn, toColumn] = [width, -1];
      for (let y = fromRow; y <= toRow; y += 1) for (let x = run.fromColumn; x <= run.toColumn; x += 1) if (differs(x, y)) { fromColumn = Math.min(fromColumn, x); toColumn = Math.max(toColumn, x); }
      return { fromRow, toRow, fromColumn, toColumn, partOfRun: cuts.length > 0 ? [run.fromRow, run.toRow] : null };
    });
  });
  /** For every pixel: 0, or the number of the line whose face it is, counted from 1. */
  const face = new Uint16Array(width * height);
  const most = boxes.map((box) => {
    let m = 0;
    for (let y = box.fromRow; y <= box.toRow; y += 1) for (let x = box.fromColumn; x <= box.toColumn; x += 1) m = Math.max(m, lighter(x, y));
    return m;
  });
  boxes.forEach((box, k) => {
    for (let y = box.fromRow; y <= box.toRow; y += 1) for (let x = box.fromColumn; x <= box.toColumn; x += 1) if (most[k] > 0 && lighter(x, y) > most[k] / 2) face[y * width + x] = k + 1;
  });
  const nearFace = (x, y, by, of) => {
    for (let dy = -by; dy <= by; dy += 1) for (let dx = -by; dx <= by; dx += 1) {
      const [u, v] = [x + dx, y + dy];
      if (u < 0 || u >= width || v < 0 || v >= height) continue;
      const is = face[v * width + u];
      if (is !== 0 && (of === null || is === of)) return true;
    }
    return false;
  };
  return boxes.map((box, k) => {
    const letters = [];
    for (let y = box.fromRow; y <= box.toRow; y += 1) for (let x = box.fromColumn; x <= box.toColumn; x += 1) if (face[y * width + x] === k + 1) letters.push(lum(got, x, y));
    const round = [];
    for (let y = Math.max(0, box.fromRow - 2); y <= Math.min(height - 1, box.toRow + 2); y += 1) for (let x = Math.max(0, box.fromColumn - 2); x <= Math.min(width - 1, box.toColumn + 2); x += 1) {
      if (!nearFace(x, y, 1, null) && nearFace(x, y, 2, k + 1)) round.push(lum(got, x, y));
    }
    const grow = box.toRow - box.fromRow + 1;
    const ground = [];
    for (let y = Math.max(0, box.fromRow - grow); y <= Math.min(height - 1, box.toRow + grow); y += 1) for (let x = Math.max(0, box.fromColumn - grow); x <= Math.min(width - 1, box.toColumn + grow); x += 1) ground.push(lum(bare, x, y));
    const [lettersAre, shadowIs, groundIs] = [share(letters, 0.5), share(round, 0.5), share(ground, 0.5)];
    return {
      rows: [box.fromRow, box.toRow], columns: [box.fromColumn, box.toColumn], partOfRun: box.partOfRun, mostLighter: most[k], letterPixels: letters.length, shadowPixels: round.length,
      ground: r4(groundIs), groundLow: r4(share(ground, 0.05)), groundHigh: r4(share(ground, 0.95)), letters: r4(lettersAre), shadow: r4(shadowIs),
      contrastToShadow: lettersAre === null || shadowIs === null ? null : r4((lettersAre + 0.05) / (shadowIs + 0.05)),
      contrastToGround: lettersAre === null || groundIs === null ? null : r4((lettersAre + 0.05) / (groundIs + 0.05)),
    };
  });
}

describe('the pick-up messages read in a session of the headset emulator, at the brightest and at the darkest place a message shows', () => {
  it('stand at 4.5 to 1 or more against the shadow round them: the far words of each thing let go, and the words of each thing left behind at the shut way', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    const fade = fadeTicksOf(node.world);
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const read = config.messages.readDistanceM;
    const dropTicks = config.clock.tickHz * config.messages.dropSeconds;
    const perTickM = config.walk.walkSpeedMps / config.clock.tickHz;
    const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    /** Every point of the walker's path, area after area, as the layout has it. */
    const route = sources.layout.areas.flatMap((area) => area.path.map((point) => point.p));
    const way = shutWay(node.world);
    expect(way, 'the way forward that is shut for want of a thing').not.toBeNull();
    const curtain = shutSolid(node.world);
    expect(curtain, 'the solid that shuts the way').not.toBeNull();
    const places = [];
    const seenBeside = [];
    const said = [];

    /** A page of the site in a session of the emulator, as large as the preview, its frames handed out by the test. */
    const enter = async (opened, name) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      page.on('pageerror', (e) => said.push(`${name}: ${String(e.stack ?? e.message)}`));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }).toString()}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
      await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
      const state = () => page.evaluate(() => window.showcase.state());
      const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
      const info = () => page.evaluate(() => window.showcase.info());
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
      // The page's word that every built model of the picture is there, and then one frame of the session, which
      // draws it; and once more if that frame sent for another file (tests/hands/emulator.test.mjs).
      const loading = () => { const models = window.showcase.info().scene?.modelsDrawn; return models ? models.loading : 0; };
      const whole = async () => {
        do {
          await page.waitForFunction(`(${loading})() === 0`, undefined, { polling: ASK_MS });
          await seen();
        } while (await page.evaluate(`(${loading})()`) !== 0);
      };
      const stick = (c, x, y) => page.evaluate(([which, ax, ay]) => window.emulator.controllers[which].updateAxes('thumbstick', ax, ay), [c, x, y]);
      const put = (to) => page.evaluate((at) => { for (const c of Object.keys(at)) window.emulator.controllers[c].position.set(at[c][0], at[c][1], at[c][2]); }, to);
      const squeeze = (list, value) => page.evaluate(([cs, v]) => { for (const c of cs) window.emulator.controllers[c].updateButtonValue('squeeze', v); }, [list, value]);
      /** He turns his head, in the session, toward a point of the plan. */
      const turnTo = async (s, p) => {
        const { q } = inRig(s, s.walker.head.p, headingOf(p[0] - s.walker.head.p[0], p[2] - s.walker.head.p[2]));
        await page.evaluate((to) => { window.emulator.quaternion.set(to[0], to[1], to[2], to[3]); }, q);
        await seen();
      };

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
      if (glideTicks(config) > 0) await step(glideTicks(config));

      /**
       * He stands, his head turned to the first of the lines named; when they have come whole the same tick is
       * read back with the floating words and without them, and every line of the pair is read. A row for each
       * line named goes into the record; a line that shows beside them is written down with it and not held.
       */
      const readAt = async (ids) => {
        let s = await state();
        const lineOf = (which) => s.slots[HANDS].messages.find((m) => m.id === which);
        for (const id of ids) expect(lineOf(id)?.showing, `${id} shows before he turns to it`).toBe(true);
        await turnTo(s, lineOf(ids[0]).at);
        await step(fade.comes + 1);
        s = await state();
        const eyes = s.walker.head.p;
        const toLine = headingOf(lineOf(ids[0]).at[0] - eyes[0], lineOf(ids[0]).at[2] - eyes[2]);
        expect(Math.abs(((lookOf(s.walker.head.q).yawDeg - toLine + 540) % 360) - 180), `${ids[0]}: his look stands toward the line`).toBeLessThan(LOOKS_AT_DEG);
        for (const id of ids) {
          const line = lineOf(id);
          expect(line.showing, `${id} shows in the tick that is read`).toBe(true);
          expect(line.shownTicks, `${id} has come whole`).toBeGreaterThanOrEqual(fade.comes);
          if (line.goesInTicks !== null) expect(line.goesInTicks, `${id} is not going yet`).toBeGreaterThan(fade.goes);
          expect(apart(line.at, eyes), `${id} from his eyes`).toBeLessThanOrEqual(read + perTickM);
        }
        await whole();
        const first = await info();
        expect(first.words.drawn, 'the floating words are drawn in the first picture').toBe(true);
        const drawn = first.scene.wordsDrawn.map((line) => line.id);
        for (const id of ids) expect(drawn, `the lines the page's drawer drew: ${drawn}`).toContain(id);
        const png = await page.screenshot({ type: 'png' });
        expect(await page.evaluate(() => window.showcase.setWords(false))).toEqual({ words: false });
        await whole();
        const second = await info();
        expect(second.words.drawn, 'the floating words are not drawn in the second picture').toBe(false);
        const ground = await page.screenshot({ type: 'png' });
        const after = await state();
        expect(after.tick, 'the picture without the words is of the same tick').toBe(s.tick);
        expect(after.walker.head, 'the picture without the words has the same eyes').toEqual(s.walker.head);
        writeOut(out(`reading-emulator.${ids[0]}.png`), png);
        writeOut(out(`reading-emulator.${ids[0]}.ground.png`), ground);

        // Which line of the picture is which line of the state: the lines of the state that stand before his
        // eyes, from the highest in his view to the lowest, are the runs of rows from the top of the picture down.
        // Where the state has more lines before him than the picture has runs, the lines farthest above or below
        // the middle of his view are the ones outside the picture, and are left out, each named in the record.
        // The line he turned to stands across the middle column of the picture: held below.
        const q = s.walker.head.q;
        const inView = (p) => { const v = turnedBy([p[0] - eyes[0], p[1] - eyes[1], p[2] - eyes[2]], [-q[0], -q[1], -q[2], q[3]]); return { up: v[1] / -v[2], before: -v[2] }; };
        const shown = s.slots[HANDS].messages.filter((m) => m.showing && m.at && drawn.includes(m.id) && inView(m.at).before > 0).sort((a, b) => inView(b.at).up - inView(a.at).up);
        const readings = readingsOf(png, ground);
        const before = shown.map((m) => m.id);
        const outside = [];
        while (shown.length > readings.length) {
          const farthest = shown.reduce((worst, m) => (Math.abs(inView(m.at).up) > Math.abs(inView(worst.at).up) ? m : worst));
          outside.push(farthest.id);
          shown.splice(shown.indexOf(farthest), 1);
        }
        expect(readings.length, `the runs of rows where the two pictures differ (${readings.map((r) => r.rows.join(' to ')).join('; ')}) beside the lines of the state before his eyes (${before.join(', ')})`).toBe(shown.length);
        for (const id of ids) expect(shown.map((m) => m.id), `${id} is in the picture (outside it: ${outside})`).toContain(id);
        const turnedTo = readings[shown.findIndex((m) => m.id === ids[0])];
        expect(turnedTo.columns[0], `${ids[0]}: the line he turned to begins left of the middle of the picture`).toBeLessThan(size.width / 2);
        expect(turnedTo.columns[1], `${ids[0]}: the line he turned to ends right of the middle of the picture`).toBeGreaterThan(size.width / 2);
        seenBeside.push(...outside.map((id) => ({ id, besideOf: ids[0], outsideThePicture: true })));
        return shown.map((m, i) => ({
          id: m.id, held: ids.includes(m.id), thing: m.thing, text: m.text, floats: m.floats, at: m.at.map(r4), eyes: eyes.map(r4), distanceM: r4(apart(m.at, eyes)), letterHeightM: m.letterHeightM,
          tick: s.tick, tableAt: s.walker.table.at, shownTicks: m.shownTicks, lookDraws: Boolean(first.scene?.lookDraws), ...readings[i],
        }));
      };
      const leave = async () => {
        // The session is left before the page is closed, as tests/hands/emulator.test.mjs leaves it.
        expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
        expect((await info()).world.device.inSession, 'the page says that the session is left').toBe(false);
      };
      return { page, state, step, seen, stick, put, squeeze, turnTo, rest, readAt, leave };
    };

    /** The far words of a thing let go: he takes his things, lets this one go before him, and walks on past messages.dropFarM. */
    const farWords = (item) => async (opened) => {
      const tool = tools.find((t) => t.id === item.thing);
      expect(tool, `the ${item.thing} is a thing he must carry`).toBeDefined();
      const side = sideOfHand(handOf(tool));
      const id = `${item.thing}.dropped`;
      const farId = `${id}.far`;
      const { page, state, step, seen, stick, put, squeeze, rest, readAt, leave } = await enter(opened, farId);
      const wordsOf = (s, which) => s.slots[HANDS].messages.find((m) => m.id === which);
      // The pick-up, as tests/hands/page.test.mjs holds it.
      const foundIn = tools[0].foundIn;
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      let s = await stepUntilAt(page, foundIn, glideTicks(config) + config.clock.tickHz * config.messages.returnSeconds);
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      s = await state();
      expect(s.walker.table.at).toBe(foundIn);
      await put(Object.fromEntries(tools.map((t) => [sideOfHand(handOf(t)), inRig(s, gripPoint(node.world, t, s.slots[HANDS].things[t.id].pose)).p])));
      await seen();
      await step(1);
      await squeeze(tools.map((t) => sideOfHand(handOf(t))), 1);
      await seen();
      await step(1);
      s = await state();
      for (const t of tools) expect(s.walker.table.tools[t.id], t.id).toBe('hand');
      // Let go before him, as tests/hands/dropped-emulator.test.mjs holds it.
      const feet = s.walker.feet;
      const look = lookOf(s.walker.head.q).yawDeg * RAD;
      const down = [feet[0] - Math.sin(look) * (read / 2), feet[1] + n.reachM * 2, feet[2] - Math.cos(look) * (read / 2)];
      await put({ [side]: inRig(s, down).p });
      await seen();
      await step(1);
      const held = (await state()).tick;
      await squeeze([side], 0);
      await seen();
      await step(2);
      s = await state();
      expect(s.walker.table.tools[tool.id], `${tool.id} let go before him`).toBe('down');
      const lies = s.slots[HANDS].things[tool.id].pose.p;
      await put({ [side]: rest[side] });
      await seen();
      s = await stepUntilWords(page, HANDS, id, held + dropTicks + config.clock.tickHz);
      expect(wordsOf(s, id).showing, id).toBe(true);
      // He walks on toward the first point of his path that lies more than messages.dropFarM from the thing,
      // aimed anew every second of the walk, until the far words show.
      const on = route.find((p) => onPlan(p, lies) > config.messages.dropFarM && onPlan(p, route[0]) > onPlan(lies, route[0]));
      expect(on, farId).toBeDefined();
      const farBound = s.tick + (2 * config.clock.tickHz * onPlan(on, s.walker.feet)) / config.walk.walkSpeedMps;
      while (!wordsOf(s, farId).showing && s.tick < farBound) {
        const turn = (headingOf(on[0] - s.walker.feet[0], on[2] - s.walker.feet[2]) - lookOf(s.walker.head.q).yawDeg) * RAD;
        const aside = Math.abs(Math.sin(turn)) < config.engine.headsetStickDeadZone01 ? 0 : Math.sin(turn);
        await stick(sideOfHand('other'), 0 - aside, 0 - Math.cos(turn));
        await seen();
        s = await stepUntilWords(page, HANDS, farId, Math.min(farBound, s.tick + config.clock.tickHz));
      }
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      expect(wordsOf(s, farId).showing, `${farId}: he is ${onPlan(s.walker.head.p, lies)} m from the thing at tick ${s.tick}`).toBe(true);
      expect(wordsOf(s, farId).text).toBe(item.dropped);
      const rows = await readAt([farId]);
      await leave();
      return rows.map((row) => ({ place: `${farId}: the far words of the ${item.thing} let go on the ${foundIn}`, thingLies: lies.map(r4), ...row }));
    };

    /** The words at the shut way: he takes nothing and walks his path until the lines of the shut way show. */
    const leftBehind = async (opened) => {
      const ids = config.messages.items.map((item) => `${item.thing}.leftBehind`);
      const { page, state, step, seen, stick, turnTo, readAt, leave } = await enter(opened, ids[0]);
      let s = await state();
      const bound = s.tick + Math.ceil((2 * config.clock.tickHz * route.slice(1).reduce((sum, p, i) => sum + onPlan(p, route[i]), 0)) / config.walk.walkSpeedMps);
      const shut = () => s.slots[HANDS].messages.filter((m) => m.showing && m.floats === 'shut way').map((m) => m.id);
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      for (const p of route.slice(1)) {
        if (shut().length > 0) break;
        await turnTo(s, p);
        s = await walkTo(page, HANDS, p, bound);
      }
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      expect([...shut()].sort(), `the lines of the shut way at tick ${s.tick}, in ${s.walker.table.at}`).toEqual([...ids].sort());
      expect(s.walker.table.at, 'the walker at the shut way').toBe(way.from);
      await step(1);
      s = await state();
      for (const item of config.messages.items) expect(s.slots[HANDS].messages.find((m) => m.id === `${item.thing}.leftBehind`).text).toBe(item.leftBehind);
      const rows = await readAt(ids);
      await leave();
      return rows.map((row) => ({ place: `${row.id}: the words at the shut way, before ${curtain.name}`, ...row }));
    };

    /** One session on a page of its own; a page whose graphics context the machine lost is taken once more. */
    const session = (work) => onceMore(async (before) => {
      for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
      if (!launched?.browser.isConnected()) launched = await launchBrowser();
      const opened = await openPage(launched.browser, size);
      contexts.push(opened.context);
      try {
        return await work(opened);
      } catch (error) {
        const asked = await lostOn(opened.page);
        if (!asked?.lost) throw error;
        throw new Error(`${MACHINE_ENDS[1]}: page ${before + 1} of 2 at most, after ${asked.frames} frames of the session read by the device. The failure it made: ${String(error?.message ?? error).split('\n')[0]}`, { cause: error });
      }
    }, async () => undefined);

    const write = () => {
      const heldRows = places.filter((row) => row.held && row.contrastToShadow !== null);
      const byGround = [...heldRows].sort((a, b) => a.ground - b.ground);
      const named = (row) => (row ? { id: row.id, ground: row.ground, contrastToShadow: row.contrastToShadow, contrastToGround: row.contrastToGround } : null);
      writeOut(out('reading-emulator.json'), `${JSON.stringify({
        view: 'headset emulator', profile: 'metaQuest3 (iwer)', format: size, tier: 'rough',
        contrastRead: 'the letters against the shadow round them, in the picture with the words, as (letters + 0.05) / (shadow + 0.05)', leastContrast: WORDS_LEAST,
        notHeld: 'contrastToGround: the letters against the bare ground under the line, by the same sum; a line that shows beside the lines named (held: false)',
        readDistanceM: read, lineComesInTicks: fade.comes, freeDisk: free,
        darkest: named(byGround[0]), brightest: named(byGround[byGround.length - 1]), least: named([...heldRows].sort((a, b) => a.contrastToShadow - b.contrastToShadow)[0]),
        places, linesOutsideThePicture: seenBeside,
      }, null, 2)}\n`);
    };

    try {
      for (const item of config.messages.items) places.push(...await session(farWords(item)));
      places.push(...await session(leftBehind));
    } finally {
      write();
    }
    console.log(places.map((row) => [row.id, row.held ? 'held' : 'beside', row.distanceM, row.ground, row.letters, row.shadow, row.letterPixels, row.contrastToShadow, row.contrastToGround].join(' | ')).join('\n'));

    // What the run must have read, so that a line that is lost does not hide in a green: the far words and the
    // words at the shut way of each thing of messages.items.
    for (const item of config.messages.items) for (const id of [`${item.thing}.dropped.far`, `${item.thing}.leftBehind`]) {
      const row = places.find((r) => r.id === id && r.held);
      expect(row, `${id} was read`).toBeDefined();
      expect(row.letterPixels, `${id}: the pixels of the letters' faces`).toBeGreaterThan(0);
      expect(row.shadowPixels, `${id}: the pixels of the shadow round the letters`).toBeGreaterThan(0);
    }
    for (const row of places.filter((r) => r.held)) expect(row.contrastToShadow, `${row.id}: letters ${row.letters} against ${row.shadow} round them (ground ${row.ground}), in the emulator`).toBeGreaterThanOrEqual(WORDS_LEAST);
    expect(said, 'what the pages said in errors').toEqual([]);
  }, TEST_MS);
});
