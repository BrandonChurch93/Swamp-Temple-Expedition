// The reading of the other pick-up messages in the headset emulator: every line that the desktop readings
// hold (tests/hands/reading.test.mjs on the landing, tests/hands/reading-places.test.mjs along the way) and
// that tests/hands/reading-emulator.test.mjs does not read. That file reads the far words of each thing let go
// and the words of each thing left behind at the shut way, and stays as it is; this one is a second file beside
// it (the lead's ruling of Dec 9, 2026, 8:33 PM MT: "hands reads the other 22 lines in the emulator now, on its
// machine, with the site it kept, its free disk read first. That is the baseline before the mend."; the
// deputy's note n3655 of 8:42 PM MT: the second builds nothing and serves the kept site, and the least it holds
// is the same 4.5).
//
// Which lines. On the landing: each thing's start message at its reading place and past it; each thing's
// dropped words above it where it lies; and, at the shut way, the two lines of each pair that the first file
// does not read (a thing let go there beside a thing never taken; both things let go there). Along the way:
// the dropped words above a thing let go at the start of every unit where a hand holds one. Which units and
// hands those are is read from the desktop record of that reading (out/work/hands/reading/places.json) where
// it lies on the machine; where it does not, every unit is entered with each hand, and a hand that holds
// nothing there is written down as that.
//
// The sum is the first file's, copied whole (`readingsOf`): the same tick is read back twice, with the floating
// words and without them; a pixel of a letter's face is one that is lighter than the same pixel without the
// words by more than half of the most any is there; the shadow round the letters is read two pixels from a
// face and not one; the reading is (letters + 0.05) / (shadow + 0.05), each the middle value of its pixels, and
// it is held at 4.5 to 1 or more. Written beside each reading, and not held: the letters against the bare
// ground under the line.
//
// What differs from the first file: nothing is built (the site that file built is served as it lies, and the
// run stops where it does not lie); he looks at a line with his head turned and tilted to it, as a desktop's
// reading does, since a line above a thing at his feet lies under his eyes; a session that fails is written
// down as failed and the next is taken, so that one fault does not cost the other lines, and the run is red by
// it at its end; the sessions to take may be named (SHOWCASE_READ_ONLY, names parted by commas), and the record
// keeps what an earlier run read of the sessions not taken, each with the time it was read.
// The record: out/work/hands/reading/reading-emulator-others.json, and the two pictures of each line beside
// it, unmarked. It is written after every session, so a run that stops says how far it came.
import { existsSync, readFileSync, statfsSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { decodePng } from '../../tools/lib/png.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld, lookOf, turnOf } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { headingOf, quatTimes, turnedBy } from '../../src/walk/geometry.ts';
import { HANDS, HAND_NAMES, buildOf, fadeTicksOf } from '../../src/hands/numbers.ts';
import { nearestOn, shutSolid, shutWay } from '../../src/hands/messages.ts';
import { gripPoint } from '../../src/hands/places.ts';
import { insideSolid } from '../../src/hands/sight.ts';
import { Walk, inRig, sources } from '../../src/hands/testing.ts';
import { glideTicks } from './glide.mjs';
import { bright, linesOf } from './lines.mjs';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
/** The site tests/hands/reading-emulator.test.mjs built: served as it lies, never built here. */
const dir = rootPath('out', 'work', 'test-hands-reading-emulator', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
const RECORD = 'reading-emulator-others.json';
/** The desktop record of the dropped words along the way, where it lies on the machine. */
const DESKTOP_PLACES = out('places.json');
/** How long the whole run of the sessions may take: the file's own bound, no number of the world. */
const TEST_MS = 5400000;
/** How often the driver asks the page for its word on the models while the test holds the display's frames, in milliseconds. The file's own. */
const ASK_MS = 50;
/** The least a line's letters stand against the shadow round them: the first file's, and the desktop readings' (the lead's note n2550; the deputy's note n3655: "the same 4.5, not a figure of its own"). */
const WORDS_LEAST = 4.5;
/** How near his look stands to the line he looks at, in degrees, to the side and up or down. The file's own. */
const LOOKS_AT_DEG = 1;
/** How far the hand is tilted down where it lets a thing go along the way, as tests/hands/reading-places.test.mjs has it. */
const LET_GO_PITCH_DEG = -35;
const RAD = Math.PI / 180;
const size = config.formats.preview;
const share = (list, at) => (list.length === 0 ? null : [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * at))]);
const r4 = (v) => (v === null || v === undefined ? v : Math.round(v * 10000) / 10000);
/** The least free room on the disk, in MB, under which no page is opened: the run's own bound, given by whoever runs the file (SHOWCASE_FREE_LEAST_MB); none where it is not given. */
const FREE_LEAST_MB = Number(process.env.SHOWCASE_FREE_LEAST_MB ?? 0);
/** The sessions to take, by name; every one where none is named. */
const ONLY = (process.env.SHOWCASE_READ_ONLY ?? '').split(',').map((name) => name.trim()).filter(Boolean);
const freeMb = () => { const disk = statfsSync(rootPath()); return Math.floor((disk.bavail * disk.bsize) / (1024 * 1024)); };
const free = { atTheStartMb: null, leastSeenMb: null, leastMb: FREE_LEAST_MB };
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  free.atTheStartMb = freeMb();
  free.leastSeenMb = free.atTheStartMb;
  if (!existsSync(rootPath('out', 'work', 'test-hands-reading-emulator', 'dist', 'index.html'))) throw new Error(`The site that tests/hands/reading-emulator.test.mjs builds does not lie at ${dir}: this file builds nothing. Run that file first.`);
  if (free.atTheStartMb < FREE_LEAST_MB) throw new Error(`The disk has ${free.atTheStartMb} MB free, under the ${FREE_LEAST_MB} MB this run was given as its least: no page is opened.`);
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

/**
 * The page's clock stepped a tick at a time until a message of the hands is no farther from his eyes than a
 * distance, or the bound of ticks; and, where it is asked, no further than the tick at which he came no nearer.
 */
const stepUntilNear = (page, slot, id, withinM, bound, whileNearer) => page.evaluate(([name, which, within, most, nearer]) => {
  const apartOf = (s) => { const at = s.slots[name].messages.find((m) => m.id === which).at; const e = s.walker.head.p; return Math.hypot(at[0] - e[0], at[1] - e[1], at[2] - e[2]); };
  let s = window.showcase.state();
  let was = Infinity;
  while (apartOf(s) > within && s.tick < most && (!nearer || apartOf(s) < was)) { was = apartOf(s); window.showcase.step(1); s = window.showcase.state(); }
  return s;
}, [slot, id, withinM, bound, whileNearer]);

/** The page's clock stepped by some ticks, and the state after them. */
const stepOn = (page, ticks) => page.evaluate((t) => { window.showcase.step(t); return window.showcase.state(); }, ticks);

/** The page's clock stepped a tick at a time until his feet are within a distance of a point of the plan, he has come no nearer for some ticks, or the bound of ticks. */
const stepUntilBy = (page, point, withinM, still, bound) => page.evaluate(([to, within, stillFor, most]) => {
  const off = (s) => Math.hypot(s.walker.feet[0] - to[0], s.walker.feet[2] - to[2]);
  let s = window.showcase.state();
  let same = 0;
  while (off(s) > within && same < stillFor && s.tick < most) {
    const was = off(s);
    window.showcase.step(1);
    s = window.showcase.state();
    same = off(s) < was ? 0 : same + 1;
  }
  return s;
}, [point, withinM, still, bound]);

/**
 * The lines of a pair of pictures, each read by the sum of the desktop readings: tests/hands/reading-emulator.test.mjs,
 * `readingsOf`, copied whole. Where a line stands is read from the pixels that differ (./lines.mjs): a run of
 * rows is a line; and where the soft dark of two lines, one above the other, meets, so that they are one run,
 * the run is parted in the middle of each stretch of its rows that has no pixel of a letter's face between rows
 * that have. A pixel of a letter's face is one of the line's box that is lighter than without the words by more
 * than half of the most any pixel of that box is; the shadow round the letters is every pixel two pixels from a
 * face of the line and not one pixel from any face, in the picture with the words; the ground is the box of the
 * line in the picture without the words, grown by its own height above and below and by as much to each side.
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

describe('the other pick-up messages read in a session of the headset emulator, each where the desktop readings read it', () => {
  it('stand at 4.5 to 1 or more against the shadow round them: the start messages at and past their reading place, the dropped words above their thing on the landing and along the way, and the pairs at the shut way', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    const fade = fadeTicksOf(node.world);
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const toolOf = (thing) => node.world.table.tools.find((t) => t.id === thing);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const read = config.messages.readDistanceM;
    const dropTicks = Math.ceil(config.clock.tickHz * config.messages.dropSeconds);
    const perTickM = config.walk.walkSpeedMps / config.clock.tickHz;
    const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    /** Every point of the walker's path, area after area, as the layout has it. */
    const route = sources.layout.areas.flatMap((area) => area.path.map((point) => point.p));
    const way = shutWay(node.world);
    expect(way, 'the way forward that is shut for want of a thing').not.toBeNull();
    const curtain = shutSolid(node.world);
    expect(curtain, 'the solid that shuts the way').not.toBeNull();
    const said = [];

    /** A page of the site in a session of the emulator, as large as the preview, its frames handed out by the test; at a preset where one is named, his hands closed there. */
    const enter = async (opened, name, preset = null) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      page.on('pageerror', (e) => said.push(`${name}: ${String(e.stack ?? e.message)}`));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', ...(preset === null ? {} : { preset }) }).toString()}`, { waitUntil: 'load' });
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
      const headTo = async (q) => {
        await page.evaluate((to) => { window.emulator.quaternion.set(to[0], to[1], to[2], to[3]); }, q);
        await seen();
      };
      /** He turns his head, in the session, toward a point of the plan, with no tilt. */
      const turnTo = (s, p) => headTo(inRig(s, s.walker.head.p, headingOf(p[0] - s.walker.head.p[0], p[2] - s.walker.head.p[2])).q);
      /** He turns his head, in the session, to a heading, with no tilt. */
      const turnToward = (s, yawDeg) => headTo(inRig(s, s.walker.head.p, yawDeg).q);
      /** He turns and tilts his head, in the session, to a point of the world. */
      const lookAt = (s, p) => {
        const eyes = s.walker.head.p;
        const tilt = Math.atan2(p[1] - eyes[1], Math.hypot(p[0] - eyes[0], p[2] - eyes[2])) / RAD;
        return headTo(quatTimes(inRig(s, eyes, headingOf(p[0] - eyes[0], p[2] - eyes[2])).q, turnOf(0, tilt)));
      };

      // A walker of the config's eye height enters the session, the controllers before him.
      const rest = Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
      /** Where a hand is held out and down before him, as a desktop's hand is where it lets a thing go along the way. */
      const heldOut = Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: LET_GO_PITCH_DEG, reachM: config.engine.desktopHandFarM }).p]));
      await page.evaluate(({ eye, at, closed }) => {
        const e = window.emulator;
        e.primaryInputMode = 'controller';
        e.position.set(0, eye, 0);
        for (const c of Object.keys(at)) {
          e.controllers[c].position.set(at[c][0], at[c][1], at[c][2]);
          if (closed) e.controllers[c].updateButtonValue('squeeze', 1);
        }
      }, { eye: config.walk.eyeHeightM, at: rest, closed: preset !== null });
      expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
      await seen();
      await step(1);
      if (glideTicks(config) > 0) await step(glideTicks(config));

      /**
       * He stands and looks at the first of the lines named; when they have come whole the same tick is read
       * back with the floating words and without them, and every line of the pair is read. A row for each line
       * named goes into the record under the names given; a line that shows beside them is written down with
       * it and not held. The words are drawn again after, so that the session may go on.
       */
      const readAt = async (ids, names, picture, atReadDistance) => {
        let s = await state();
        const lineOf = (which) => s.slots[HANDS].messages.find((m) => m.id === which);
        for (const id of ids) expect(lineOf(id)?.showing, `${id} shows before he looks at it`).toBe(true);
        await lookAt(s, lineOf(ids[0]).at);
        await step(fade.comes + 1);
        s = await state();
        // The line may have gone with his eyes or his look; he looks at it where it stands now.
        await lookAt(s, lineOf(ids[0]).at);
        await step(1);
        s = await state();
        const eyes = s.walker.head.p;
        const first = lineOf(ids[0]).at;
        const toLine = headingOf(first[0] - eyes[0], first[2] - eyes[2]);
        const tilt = Math.atan2(first[1] - eyes[1], Math.hypot(first[0] - eyes[0], first[2] - eyes[2])) / RAD;
        const look = lookOf(s.walker.head.q);
        expect(Math.abs(((look.yawDeg - toLine + 540) % 360) - 180), `${ids[0]}: his look stands toward the line`).toBeLessThan(LOOKS_AT_DEG);
        expect(Math.abs(look.pitchDeg - tilt), `${ids[0]}: his look is tilted to the line (${look.pitchDeg} against ${tilt})`).toBeLessThan(LOOKS_AT_DEG);
        for (const id of ids) {
          const line = lineOf(id);
          expect(line.showing, `${id} shows in the tick that is read`).toBe(true);
          expect(line.shownTicks, `${id} has come whole`).toBeGreaterThanOrEqual(fade.comes);
          if (line.goesInTicks !== null) expect(line.goesInTicks, `${id} is not going yet`).toBeGreaterThan(fade.goes);
          if (atReadDistance) expect(apart(line.at, eyes), `${id} from his eyes`).toBeLessThanOrEqual(read + perTickM);
        }
        await whole();
        const withWords = await info();
        expect(withWords.words.drawn, 'the floating words are drawn in the first picture').toBe(true);
        const drawn = withWords.scene.wordsDrawn.map((line) => line.id);
        for (const id of ids) expect(drawn, `the lines the page's drawer drew: ${drawn}`).toContain(id);
        const png = await page.screenshot({ type: 'png' });
        expect(await page.evaluate(() => window.showcase.setWords(false))).toEqual({ words: false });
        await whole();
        const without = await info();
        expect(without.words.drawn, 'the floating words are not drawn in the second picture').toBe(false);
        const ground = await page.screenshot({ type: 'png' });
        const after = await state();
        expect(after.tick, 'the picture without the words is of the same tick').toBe(s.tick);
        expect(after.walker.head, 'the picture without the words has the same eyes').toEqual(s.walker.head);
        expect(await page.evaluate(() => window.showcase.setWords(true))).toEqual({ words: true });
        writeOut(out(`reading-emulator-others.${picture}.png`), png);
        writeOut(out(`reading-emulator-others.${picture}.ground.png`), ground);

        // Which line of the picture is which line of the state, as the first file has it: the lines of the state
        // that stand before his eyes, from the highest in his view to the lowest, are the runs of rows from the
        // top of the picture down. Where the state has more lines before him than the picture has runs, the
        // lines farthest above or below the middle of his view are the ones outside the picture, and are left
        // out, each named in the record. The line he looks at stands across the middle column of the picture.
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
        const lookedAt = readings[shown.findIndex((m) => m.id === ids[0])];
        expect(lookedAt.columns[0], `${ids[0]}: the line he looks at begins left of the middle of the picture`).toBeLessThan(size.width / 2);
        expect(lookedAt.columns[1], `${ids[0]}: the line he looks at ends right of the middle of the picture`).toBeGreaterThan(size.width / 2);
        return shown.map((m, i) => ({
          line: ids.includes(m.id) ? names[ids.indexOf(m.id)] : `${m.id} (beside ${names[0]})`, id: m.id, held: ids.includes(m.id), thing: m.thing, text: m.text, floats: m.floats, at: m.at.map(r4), eyes: eyes.map(r4),
          distanceM: r4(apart(m.at, eyes)), lookTiltDeg: r4(look.pitchDeg), letterHeightM: m.letterHeightM, tick: s.tick, tableAt: s.walker.table.at, shownTicks: m.shownTicks, lookDraws: Boolean(withWords.scene?.lookDraws),
          pictures: [`reading-emulator-others.${picture}.png`, `reading-emulator-others.${picture}.ground.png`], linesOutsideThePicture: outside, ...readings[i],
        }));
      };
      const leave = async () => {
        // The session is left before the page is closed, as tests/hands/emulator.test.mjs leaves it.
        expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
        expect((await info()).world.device.inSession, 'the page says that the session is left').toBe(false);
      };
      return { page, state, step, seen, stick, put, squeeze, turnTo, turnToward, rest, heldOut, readAt, leave };
    };

    /** He walks ahead to where the things wait and takes those named, each in its hand; the others stay where they are found. */
    const takeThere = async ({ page, state, step, seen, stick, put, squeeze, rest }, taken) => {
      const foundIn = tools[0].foundIn;
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      let s = await stepUntilAt(page, foundIn, glideTicks(config) + config.clock.tickHz * config.messages.returnSeconds);
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      s = await state();
      expect(s.walker.table.at).toBe(foundIn);
      await put(Object.fromEntries(taken.map((t) => [sideOfHand(handOf(t)), inRig(s, gripPoint(node.world, t, s.slots[HANDS].things[t.id].pose)).p])));
      await seen();
      await step(1);
      await squeeze(taken.map((t) => sideOfHand(handOf(t))), 1);
      await seen();
      await step(1);
      s = await state();
      for (const t of tools) expect(s.walker.table.tools[t.id], t.id).toBe(taken.includes(t) ? 'hand' : 'found');
      await put(Object.fromEntries(taken.map((t) => [sideOfHand(handOf(t)), rest[sideOfHand(handOf(t))]])));
      await seen();
      await step(1);
      return state();
    };

    /** A thing's start message: he walks ahead until the words are at reading distance from his eyes, and reads; then on until they are half as far, or as near as that walk brings them, and reads again. */
    const takeWords = (item) => async (opened) => {
      const id = `${item.thing}.take`;
      const session = await enter(opened, id);
      const { page, state, step, seen, stick, turnToward, readAt, leave } = session;
      const wordsOf = (s) => s.slots[HANDS].messages.find((m) => m.id === id);
      const off = (s) => apart(s.walker.head.p, wordsOf(s).at);
      let s = await state();
      expect(wordsOf(s).showing, id).toBe(true);
      expect(wordsOf(s).text).toBe(item.take);
      expect(off(s), `${id} at the start`).toBeGreaterThan(read);
      const ahead = lookOf(s.walker.head.q).yawDeg;
      const bound = s.tick + config.clock.tickHz * config.messages.returnSeconds;
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      s = await stepUntilNear(page, HANDS, id, read, bound, false);
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      s = await state();
      expect(off(s), `${id}: at reading distance at tick ${s.tick}`).toBeLessThanOrEqual(read);
      const rows = await readAt([id], [id], id, true);
      const atPlace = rows.find((row) => row.held);
      // Past the reading place: ahead again, until the words are half as far or he comes no nearer.
      s = await state();
      await turnToward(s, ahead);
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      s = await stepUntilNear(page, HANDS, id, read / 2, bound, true);
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      s = await state();
      const halfAsFar = off(s) <= read / 2;
      const past = await readAt([id], [`${id}.past`], `${id}.past`, false);
      for (const row of past.filter((r) => r.held)) {
        row.nearestOnTheWay = !halfAsFar;
        expect(row.distanceM, `${id} past the reading place`).toBeLessThan(atPlace.distanceM);
      }
      await leave();
      return [...rows.map((row) => ({ place: `${row.line}: the start message of the ${item.thing}, at its reading place`, ...row })), ...past.map((row) => ({ place: `${row.line}: the start message of the ${item.thing}, past its reading place`, ...row }))];
    };

    /** A thing's dropped words above it: he takes his things, lets this one go before him, stands until its words show, and looks down at them. */
    const droppedWords = (item) => async (opened) => {
      const tool = tools.find((t) => t.id === item.thing);
      expect(tool, `the ${item.thing} is a thing he must carry`).toBeDefined();
      const side = sideOfHand(handOf(tool));
      const id = `${item.thing}.dropped`;
      const session = await enter(opened, id);
      const { page, state, step, seen, put, squeeze, rest, readAt, leave } = session;
      let s = await takeThere(session, tools);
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
      const line = s.slots[HANDS].messages.find((m) => m.id === id);
      expect(line.showing, id).toBe(true);
      expect(line.text).toBe(item.dropped);
      expect(line.floats).toBe('above');
      const rows = await readAt([id], [id], id, false);
      await leave();
      return rows.map((row) => ({ place: `${row.line}: the dropped words above the ${item.thing} let go on the ${tools[0].foundIn}`, thingLies: lies.map(r4), ...row }));
    };

    /** A pair at the shut way: he takes the things named, walks his path until his eyes are within reading distance of the solid that shuts the way, and lets down there what he carries; the lines of the shut way show at once. */
    const pairAtTheShutWay = (pair, carried) => async (opened) => {
      const taken = carried.map((item) => toolOf(item.thing));
      const ids = config.messages.items.map((item) => (carried.includes(item) ? `${item.thing}.dropped.shutWay` : `${item.thing}.leftBehind`));
      const session = await enter(opened, pair);
      const { page, state, step, seen, stick, put, squeeze, turnTo, rest, readAt, leave } = session;
      let s = await takeThere(session, taken);
      const off = (st) => nearestOn(curtain, st.walker.head.p).awayM;
      const bound = s.tick + Math.ceil((2 * config.clock.tickHz * route.slice(1).reduce((sum, p, i) => sum + onPlan(p, route[i]), 0)) / config.walk.walkSpeedMps);
      const nearest = route.reduce((best, p, i) => (onPlan(p, s.walker.feet) < onPlan(route[best], s.walker.feet) ? i : best), 0);
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      for (const p of route.slice(nearest + 1)) {
        if (off(s) <= read) break;
        await turnTo(s, p);
        let toPoint = Infinity;
        while (off(s) > read && onPlan(s.walker.feet, p) < toPoint && s.tick < bound) {
          toPoint = onPlan(s.walker.feet, p);
          // As many ticks at once as he can walk without coming within reading distance of the solid or passing the point.
          s = await stepOn(page, Math.max(1, Math.floor(Math.min(off(s) - read, toPoint) / perTickM) - 1));
        }
      }
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      s = await state();
      expect(off(s), `${pair}: at the solid`).toBeLessThanOrEqual(read);
      expect(s.walker.table.at, pair).toBe(way.from);
      for (const t of taken) expect(s.walker.table.tools[t.id], `${pair}: the ${t.id} came with him`).toBe('hand');
      // He lets down what he carries: before the solid, half the reading distance ahead, each thing on its hand's side.
      const feet = s.walker.feet;
      const wayRad = lookOf(s.walker.head.q).yawDeg * RAD;
      const downOf = (i) => {
        const aside = (i - (carried.length - 1) / 2) * config.walk.bodyWidthM;
        return [feet[0] - Math.sin(wayRad) * (read / 2) + Math.cos(wayRad) * aside, feet[1] + n.reachM * 2, feet[2] - Math.cos(wayRad) * (read / 2) - Math.sin(wayRad) * aside];
      };
      await put(Object.fromEntries(taken.map((t, i) => [sideOfHand(handOf(t)), inRig(s, downOf(i)).p])));
      await seen();
      await step(1);
      await squeeze(taken.map((t) => sideOfHand(handOf(t))), 0);
      await seen();
      await step(2);
      s = await state();
      const lie = {};
      for (const t of taken) {
        expect(s.walker.table.tools[t.id], `${pair}: the ${t.id}`).toBe('down');
        lie[t.id] = s.slots[HANDS].things[t.id].pose.p.map(r4);
        expect(nearestOn(curtain, s.slots[HANDS].things[t.id].pose.p).awayM, `${pair}: the ${t.id} lies before the solid`).toBeGreaterThan(0);
      }
      await put(Object.fromEntries(taken.map((t) => [sideOfHand(handOf(t)), rest[sideOfHand(handOf(t))]])));
      await seen();
      await step(1);
      s = await state();
      expect(s.slots[HANDS].messages.filter((m) => m.showing && m.floats === 'shut way').map((m) => m.id).sort(), `${pair}: the lines of the shut way at tick ${s.tick}`).toEqual([...ids].sort());
      const rows = await readAt(ids, ids.map((id) => `${pair}: ${id}`), `pair.${pair}`, false);
      await leave();
      return rows.map((row) => ({ place: `${row.line}: the pair at the shut way, before ${curtain.name}`, pair, thingsLie: lie, ...row }));
    };

    /** The dropped words along the way: at the start of a unit a hand that holds a thing goes out and down before him and opens; he stands until the thing's words show, and looks at them. */
    const alongTheWay = (preset, hand) => async (opened) => {
      const name = `${preset}.${hand}`;
      const session = await enter(opened, name, preset);
      const { page, state, step, seen, stick, put, squeeze, turnTo, rest, heldOut, readAt, leave } = session;
      let s = await state();
      expect(s.preset, name).toBe(preset);
      if (!s.presetBuilt) { await leave(); return [{ line: name, preset, hand, note: 'no such preset is built' }]; }
      const inHand = Object.keys(s.walker.table.tools).filter((thing) => s.walker.table.tools[thing] === 'hand');
      const thing = inHand.find((each) => (HAND_NAMES.includes(config.hands.items[each].hand) ? config.hands.items[each].hand === hand : hand === HAND_NAMES[0]));
      if (thing === undefined) { await leave(); return [{ line: name, preset, hand, at: s.walker.table.at, inHand, note: 'this hand holds no thing here' }]; }
      const line = `${preset}.${thing}`;
      const id = `${thing}.dropped`;
      const side = sideOfHand(hand);
      // His eyes inside a solid of the layout that does not move and is no water: he walks on along the area's path first, as the desktop's reading does.
      const area = sources.layout.areas.find((a) => a.unit === preset);
      // In a session the state may hold his head lower than the device holds his eyes (MEASURED at the start of the
      // side room, Dec 9, 2026: his head in the state 1.45 m over his feet, under the passage's roof, where the
      // config's eye height puts the device's eyes inside it; the page's own picture there showed no pixel of the
      // words). So the eyes that are asked about are the higher of the two.
      const eyesOf = (st) => [st.walker.head.p[0], Math.max(st.walker.head.p[1], st.walker.feet[1] + config.walk.eyeHeightM), st.walker.head.p[2]];
      const headIn = (st) => (area?.solids ?? []).filter((solid) => !solid.moves && solid.kind !== 'water').find((solid) => {
        const inIt = insideSolid(st.walker.feet, eyesOf(st), solid);
        return inIt !== null && inIt[1] >= 1;
      });
      let walkedOn = null;
      const roof = headIn(s);
      if (roof) {
        const first = s;
        const fromFeet = (p) => onPlan(p, first.walker.feet);
        const nearest = area.path.reduce((best, point, i) => (fromFeet(point.p) < fromFeet(area.path[best].p) ? i : best), 0);
        const next = area.path[nearest + 1]?.p;
        expect(next, `${preset}: the area's path goes on from where he stands inside ${roof.name}`).toBeDefined();
        await turnTo(s, next);
        await stick(sideOfHand('other'), 0, -1);
        await seen();
        s = await stepUntilBy(page, next, config.walk.bodyWidthM / 2, config.clock.tickHz, s.tick + Math.ceil((fromFeet(next) / config.walk.wadeSpeedMps + 2) * config.clock.tickHz));
        await stick(sideOfHand('other'), 0, 0);
        await seen();
        await step(1);
        s = await state();
        walkedOn = { outOf: roof.name, toward: next.map(r4), from: first.walker.feet.map(r4), headInTheStateAtFirst: first.walker.head.p.map(r4), eyesOfTheDeviceAtFirst: eyesOf(first).map(r4), feet: s.walker.feet.map(r4), tick: s.tick };
        expect(headIn(s), `${preset}: his eyes are out of every solid where he stands after walking on (feet ${s.walker.feet.map(r4)})`).toBeUndefined();
        expect(s.walker.table.tools[thing], `${line}: the ${thing} came with him`).toBe('hand');
      }
      // The hand goes out and down before him, opens, and comes back open.
      await put({ [side]: heldOut[side] });
      await seen();
      await step(1);
      const held = (await state()).tick;
      await squeeze([side], 0);
      await seen();
      await step(2);
      await put({ [side]: rest[side] });
      await seen();
      s = await stepUntilWords(page, HANDS, id, held + dropTicks + fade.comes + config.clock.tickHz);
      const place = s.walker.table.tools[thing];
      const row = { preset, thing, hand, startsAt: s.walker.table.at, thingIs: place, feet: s.walker.feet.map(r4), ...(walkedOn ? { walkedOn } : {}) };
      if (place !== 'down') {
        expect(s.slots[HANDS].messages.filter((m) => m.thing === thing && m.showing).map((m) => m.id), `${line}: a thing that is ${place} has no words`).toEqual([]);
        await leave();
        return [{ line, ...row, note: `the thing is ${place}, not down: no words` }];
      }
      const words = s.slots[HANDS].messages.find((m) => m.id === id);
      expect(words?.showing, `${line}: the dropped words show (tick ${s.tick})`).toBe(true);
      expect(words.floats).toBe('above');
      const lies = s.slots[HANDS].things[thing].pose.p;
      const rows = await readAt([id], [line], line, false);
      await leave();
      return rows.map((each) => ({ place: `${each.line}: the dropped words above the ${thing} let go at the start of ${preset} (${row.startsAt})`, ...row, thingLies: lies.map(r4), ...each }));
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

    // The sessions, each with the lines it must read (none named where they are only known in the session).
    const plan = [];
    for (const item of config.messages.items) plan.push({ name: `take.${item.thing}`, lines: [`${item.thing}.take`, `${item.thing}.take.past`], work: takeWords(item) });
    for (const item of config.messages.items) plan.push({ name: `dropped.${item.thing}`, lines: [`${item.thing}.dropped`], work: droppedWords(item) });
    for (const carried of [config.messages.items.slice(0, 1), config.messages.items]) {
      const pair = carried.length < config.messages.items.length ? 'dropped-leftBehind' : 'dropped-dropped';
      plan.push({ name: `pair.${pair}`, lines: config.messages.items.map((item) => `${pair}: ${carried.includes(item) ? `${item.thing}.dropped.shutWay` : `${item.thing}.leftBehind`}`), work: pairAtTheShutWay(pair, carried) });
    }
    const desktop = existsSync(DESKTOP_PLACES) ? JSON.parse(readFileSync(DESKTOP_PLACES, 'utf8')).records.filter((r) => r.preset && r.thing && r.hand && r.place === 'down') : null;
    if (desktop) for (const r of desktop) plan.push({ name: `way.${r.preset}.${r.hand}`, lines: [r.name], work: alongTheWay(r.preset, r.hand) });
    else for (const preset of Object.keys(config.units)) for (const hand of HAND_NAMES) plan.push({ name: `way.${preset}.${hand}`, lines: [], work: alongTheWay(preset, hand) });
    const taken = plan.filter((each) => ONLY.length === 0 || ONLY.includes(each.name));
    expect(taken.length, `the sessions named (${ONLY}) among ${plan.map((each) => each.name)}`).toBeGreaterThan(0);

    // What an earlier run read of the sessions not taken now is kept, each with its own time.
    const sessions = {};
    if (existsSync(out(RECORD))) {
      const earlier = JSON.parse(readFileSync(out(RECORD), 'utf8')).sessions ?? {};
      for (const each of plan) if (earlier[each.name] && !taken.includes(each)) sessions[each.name] = earlier[each.name];
    }
    const write = () => {
      const rows = plan.flatMap((each) => sessions[each.name]?.rows ?? []);
      const heldRows = rows.filter((row) => row.held && row.contrastToShadow !== null && row.contrastToShadow !== undefined);
      const byGround = [...heldRows].sort((a, b) => a.ground - b.ground);
      const named = (row) => (row ? { line: row.line, ground: row.ground, letters: row.letters, shadow: row.shadow, contrastToShadow: row.contrastToShadow, contrastToGround: row.contrastToGround } : null);
      const wanted = plan.flatMap((each) => each.lines);
      writeOut(out(RECORD), `${JSON.stringify({
        view: 'headset emulator', profile: 'metaQuest3 (iwer)', format: size, tier: 'rough',
        contrastRead: 'the letters against the shadow round them, in the picture with the words, as (letters + 0.05) / (shadow + 0.05)', leastContrast: WORDS_LEAST,
        notHeld: 'contrastToGround: the letters against the bare ground under the line, by the same sum; a line that shows beside the lines named (held: false)',
        readDistanceM: read, lineComesInTicks: fade.comes, freeDisk: free, site: 'the site built by tests/hands/reading-emulator.test.mjs, served as it lies; nothing built by this file',
        linesToRead: wanted, linesRead: heldRows.map((row) => row.line), linesNotRead: wanted.filter((line) => !heldRows.some((row) => row.line === line)),
        darkest: named(byGround[0]), brightest: named(byGround[byGround.length - 1]), least: named([...heldRows].sort((a, b) => a.contrastToShadow - b.contrastToShadow)[0]),
        under: heldRows.filter((row) => row.contrastToShadow < WORDS_LEAST).map(named),
        sessionsFailed: plan.filter((each) => sessions[each.name]?.failed).map((each) => ({ name: each.name, failed: sessions[each.name].failed })),
        sessionsNotTaken: plan.filter((each) => !sessions[each.name]).map((each) => each.name),
        sessions,
      }, null, 2)}\n`);
    };

    for (const each of taken) {
      const now = freeMb();
      free.leastSeenMb = Math.min(free.leastSeenMb, now);
      if (now < FREE_LEAST_MB) { write(); throw new Error(`The disk has ${now} MB free before the session ${each.name}, under the ${FREE_LEAST_MB} MB this run was given as its least: no further page is opened.`); }
      const began = Date.now();
      try {
        const rows = await session(each.work);
        sessions[each.name] = { readAt: new Date().toISOString(), seconds: Math.round((Date.now() - began) / 1000), failed: null, rows };
      } catch (error) {
        sessions[each.name] = { readAt: new Date().toISOString(), seconds: Math.round((Date.now() - began) / 1000), failed: String(error?.message ?? error).split('\n').slice(0, 6).join(' / '), rows: [] };
      }
      write();
      const got = sessions[each.name];
      console.log(got.failed ? `${each.name} | FAILED | ${got.failed}` : got.rows.map((row) => (row.note ? [each.name, row.line, row.note] : [each.name, row.line, row.held ? 'held' : 'beside', row.distanceM, row.ground, row.letters, row.shadow, row.letterPixels, row.contrastToShadow, row.contrastToGround]).join(' | ')).join('\n'));
    }

    // What the run must have read, so that a line that is lost does not hide in a green.
    const failed = taken.filter((each) => sessions[each.name].failed);
    expect(failed.map((each) => `${each.name}: ${sessions[each.name].failed}`), 'the sessions that failed').toEqual([]);
    const rows = taken.flatMap((each) => sessions[each.name].rows);
    for (const line of taken.flatMap((each) => each.lines)) {
      const row = rows.find((r) => r.line === line && r.held);
      expect(row, `${line} was read`).toBeDefined();
      expect(row.letterPixels, `${line}: the pixels of the letters' faces`).toBeGreaterThan(0);
      expect(row.shadowPixels, `${line}: the pixels of the shadow round the letters`).toBeGreaterThan(0);
    }
    for (const row of rows.filter((r) => r.held)) expect(row.contrastToShadow, `${row.line}: letters ${row.letters} against ${row.shadow} round them (ground ${row.ground}), in the emulator`).toBeGreaterThanOrEqual(WORDS_LEAST);
    expect(said, 'what the pages said in errors').toEqual([]);
  }, TEST_MS);
});
