// The dark test piece of the carried light (kit/03-METHOD.md, Light and the carried light; kit/08-BUILD-ORDER.md,
// Phase 3, the method test "The carried light", its second part): one bay of the log run, lit by the lantern
// alone. Nothing of stone is built for it: the far bay of the standing log run is named the test piece.
//
// No view of config/showcase.json stands for it (the lead's ruling of Dec 14, 2026, 5:27 PM MT, mail DB-2, point
// 3). The camera lives here, in the test's own take (`TAKE`, below): from the preset `roots` the walker walks back
// into the far bay, turns to its right wall and holds the lantern, lit, at three places before it. Every frame the
// measures read is a frame of that take, drawn from the walker's own eyes.
//
// The pass is by numbers, and the numbers are made here, by code, on the bytes of frames the page draws:
//
//   (i)   the lantern alone: how bright the bay's wall and floor are in a frame with the lantern out, against the
//         same frame with it lit;
//   (ii)  the pool moves with the hand: two frames with the hand at two places; how far and which way the pool's
//         middle moves against the hand's move;
//   (iii) the shading follows the normals the look bends (the log run's walls wear no normal map: their relief is
//         the made file's own shape and the look's made grain): the lantern's light on the wall as the site ships,
//         against the same on a wall whose faces are lit flat, in both frames of (ii);
//   (iv)  no seam where live light meets baked light: no baked sheet of the log run is found today, so there is no
//         join to measure. One case is the tripwire for that: it reads the made files and the table of the log run
//         for images, sheets and unwraps, and turns red the day one arrives: the measure is owed then. It is no
//         proof that no light is baked: light in the points' colours, in another table, as a glow number or in code
//         is not read by it.
//
// What (ii) holds (the lead's mail DB-6, Dec 14, 2026, point 3): the pool's MOVE, where the wall's own part falls
// away between two frames; the pool's PLACE along the wall well, and its height only loosely (a level pair of
// frames lies in a flat valley of height, and the wall has a step in brightness of its own at about 0.95 m). What
// the state names as the lantern's place is the lantern's MIDDLE: its flame and its light stand 0.046 m under it.
//
// The bounds are the lead's (mail DB-2, point 6) and stand below as `RULED`, each with its ground. Every number is
// printed, and written to out/work/dark-bay/numbers.json beside the frames it was made from.
//
// Four sites are built: the site as it ships, and the three builds of tests/world/dark-bay-page (the lantern out
// in the log run; the wall's made relief laid flat; both at once). The lantern is put out by the look's own key
// for a room's share of the carried light, in the test's builds alone, which are written under
// out/work/test-dark-bay and never into dist: no group of light is put out in the plain picture of the site as it
// ships. One page is open at a time.
//
// The view of the light with the group lantern alone is not the lantern alone to the last byte: a faint light of
// no group stands in the view whatever group is asked (about a tenth of the view's light on the wall). The same
// frame with the lantern out is that light alone. (ii) and (iii) are read with it taken off, cell by cell
// (`lanternOnly`), and once more as the view draws it (`asDrawn`). Its source is not settled: the wet stone's
// mirror of the room's lit mist (src/world/surfaces.ts, GLOW) is of no group, but a scratch run of Dec 14, 2026
// with the wall made matte (no gloss of the wet) left most of it standing (a mean of 0.46 of 255 for 0.51).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng } from '../../tools/lib/capture.mjs';
import { rootPath, ROOT } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { brightness, cellsOf, colourAt, faceOf, headOf, lumaAt, moveAgainst, ownPixels, pixelsOf, poolsOf, roundingOf, spreadOf } from './dark-bay-core.mjs';

const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const LOOK = JSON.parse(readFileSync(rootPath(...CONFIG.look.file.split('/')), 'utf8'));

/** The group of the light the companion view (the view of the light) shows alone: the carried light. */
const LANTERN = 'lantern';
/** The area of world/layout.json the bay stands in: the log run. */
const AREA = '5';
/** The group of the daylight that comes in through a hole or a door: what must not reach the bay. */
const DAYLIGHT = 'openings';

// The constants of this file. They are constants of the test, not settings of the world.
/** The frames are drawn at the preview's size and at the tier that runs in tests (config/showcase.json, tiers.rough). */
const SIZE = { width: CONFIG.formats.preview.width, height: CONFIG.formats.preview.height };
const TIER = 'rough';
/** How long one answer of the page is waited for, and how long the builds and a page's frames may take in all. */
const PAGE_WAIT_MS = 182000;
const ALL_MS = 8 * PAGE_WAIT_MS;
/**
 * The bay, in the frame of world/layout.json: the 1.5 m of the log run under the far roof slabs, between the hole
 * in the roof and the door to the hall of roots; of its right wall the part from 0.15 m to 1.6 m over the floor
 * (the view's frame ends at eye height), of its floor the strip before that wall.
 */
const BAY = { z: [-12.6, -11.1], wallY: [0.15, 1.6], floorX: [0.3, 1.2] };
/** The made files of the bay's wall and floor (public/models/boardwalk/logrun.models.json), and the boxes their faces are sought in. */
const WALL_FILE = rootPath('public', 'models', 'boardwalk', 'logrun-right-wall.glb');
const FLOOR_FILE = rootPath('public', 'models', 'boardwalk', 'logrun-floor-slabs.glb');
const WALL_BOX = { min: [1.0, BAY.wallY[0], BAY.z[0]], max: [1.6, BAY.wallY[1], BAY.z[1]] };
const FLOOR_BOX = { min: [BAY.floorX[0], -0.3, BAY.z[0]], max: [BAY.floorX[1], 0.3, BAY.z[1]] };
/** The side of a cell the wall's pixels are gathered into for (ii) and (iii): 0.05 m, under half the width of a block's worn edge (the look's `wearM`). */
const CELL_M = 0.05;
/** A cell is read only where the rounding to whole bytes alone moves its number by no more than this (a share of the number: 0.02 is 2 in 100). */
const ROUNDING_MOST = 0.02;

/**
 * The bounds, as the lead ruled them (mail DB-2 of Dec 14, 2026, 5:27 PM MT, point 6). They are the lead's: a
 * change of one is the lead's word, not a tuning of this file. Each ground comes from the kit or from the build,
 * not from the number measured.
 */
const RULED = {
  // (i) With the lantern out, the bay's wall and its floor stand at no more than this share of their brightness
  // with it lit, in the plain picture. Ground: kit/02-SUBJECT.md, SP10: inside, the lantern is the walker's own
  // light everywhere the daylight of a roof hole does not reach; the main light is more than half.
  outOverLitMost: 0.5,
  // (ii) The pool's move lies within this many metres of the hand's move, along it, across it and as one distance
  // on the wall (the lead's word of mail DB-4, Dec 14, 2026, 6:19 PM MT, point 1: two bounds held one by one admit
  // a move near 0.17 m off), and each pool's middle within as many of the foot of the lantern's middle. Ground: `wearM` of the
  // wall's stone in config/look.json (surfaces.coursesByName), the width of a block's worn edge: the scale at which
  // the wall itself bends the light.
  poolWithinM: 0.12,
  // (iii) Each of the three spreads is at least this many times its own rounding. Ground: a wall whose faces the
  // lantern lit flat gives the rounding itself.
  spreadOverRoundingLeast: 3,
  // (iii) The relief's spread in each of the two frames is at least this. Ground: `reliefM` 0.015 over `grainM`
  // 0.15 of the wall's stone in config/look.json is a slope of 0.1, which under light that falls at 30 degrees
  // changes the shading by 0.058.
  reliefLeast: 0.05,
};

/**
 * The take of the test, and with it the place of its camera. From the preset `roots` at tick 0 (the lantern in
 * the other hand and lit; the world made anew with the config's seed), the walker turns round, walks back into
 * the far bay, turns to the right wall and steps back from it to [-0.91, -11.827]; from walk.eyeHeightM he looks
 * down at the wall and the floor at its foot (21.57 degrees under level), and holds the lantern before him at
 * three places: 0.2 m to the left of his middle; 0.2 m to the right of it (the hand moves 0.4 m along the wall,
 * at one height and one distance from it: (ii) and (iii)); and held up before his face ((i)). An input stands
 * until the next one, and each says the whole of what it holds.
 */
const PRESET = 'roots';
const TURN_BACK_DEG = 209.744881296942214;
const HEAD = { p: [0, CONFIG.walk.eyeHeightM, 0], q: [-0.18713, 0, 0, 0.98234] };
const HAND_FIRST = [-0.2, 1.25, -0.6];
const HAND_SECOND = [0.2, 1.25, -0.6];
const HAND_HELD = [-0.243, 1.704, -0.685];
const TAKE = {
  preset: PRESET,
  seed: CONFIG.seed,
  frames: 114,
  inputs: [
    { tick: 0, turnDeg: TURN_BACK_DEG },
    { tick: 1, turnDeg: 0, move: { forward: 1 } },
    { tick: 129, move: { forward: 0 }, turnDeg: 90 },
    { tick: 130, turnDeg: 0, move: { forward: -1 } },
    { tick: 172, move: { forward: 0 }, head: HEAD, hands: { other: { p: HAND_FIRST } } },
    { tick: 190, head: HEAD, hands: { other: { p: HAND_SECOND } } },
    { tick: 210, head: HEAD, hands: { other: { p: HAND_HELD } } },
  ],
};
/** The three frames of the take: the hand at its first place, at its second, and held up (a frame is two ticks). */
const FRAME_FIRST = 90;
const FRAME_SECOND = 100;
const FRAME_HELD = 110;
const FRAMES_OF = { first: FRAME_FIRST, second: FRAME_SECOND, held: FRAME_HELD };

/** Where the build that ships writes its site: no build of this test may write there. */
const DIST = rootPath('dist');
/** Words of the note the build `out` gives its one number (tests/world/dark-bay-page/vite.config.ts, OUT_NOTE): a site that holds them was built with the lantern out. */
const OUT_MARK = 'tests/world/dark-bay-page alone';
/** The table of the log run's made files (public/models/boardwalk/logrun.models.json). */
const TABLE_FILE = rootPath(...CONFIG.units.logrun.build.models.split('/'));
/**
 * The kinds of sheet the log run's table may name: the three of the fourth case's title (the lead's ruling of mail
 * DB-4, Dec 14, 2026, 6:19 PM MT, point 4). Any other word turns the case red, the words alpha and second among
 * them, which stood in this list before: a part that needs another kind is the lead's ruling then.
 */
const SHEET_WORDS = ['colour', 'normal', 'height'];

/** The frames and the numbers: they stay when the test has ended. */
const WORK = rootPath('out', 'work', 'dark-bay');
const FRAMES = join(WORK, 'frames');
/** The test's builds of the site: a folder of the test's own, which the reporter of `npm test` removes when the file ends green (tools/lib/test-builds.mjs). */
const BUILT = rootPath('out', 'work', 'test-dark-bay');
const sites = { shipped: join(BUILT, 'site-shipped'), out: join(BUILT, 'site-out'), flat: join(BUILT, 'site-flat'), flatOut: join(BUILT, 'site-flat-out') };

let launched = null;
/** What each site's page drew: frames by name, each { rgb, width, height, record, state }. */
const drawn = { shipped: {}, out: {}, flat: {}, flatOut: {} };
const said = [];
/** The numbers of the test, as they are printed. */
const numbers = { size: SIZE, tier: TIER, frames: {} };
const round = (n, places = 4) => (Number.isFinite(n) ? Number(n.toFixed(places)) : n);

/** One page of a site: opened, handed to `work`, and closed again before the next is opened. */
async function onPage(site, work) {
  const server = await serveDist({ dir: sites[site] });
  const { context, page } = await openPage(launched.browser, SIZE);
  page.setDefaultTimeout(PAGE_WAIT_MS);
  page.on('pageerror', (error) => said.push(`${site}: ${error.message}`));
  try {
    await page.goto(`${server.url}?mode=capture&tier=${TIER}&scene=world`, { waitUntil: 'load', timeout: PAGE_WAIT_MS });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: PAGE_WAIT_MS });
    await page.evaluate(async ({ size, tier }) => { await window.showcase.ready; window.showcase.setFormat(size); window.showcase.setTier(tier); }, { size: SIZE, tier: TIER });
    await work(page);
  } finally {
    await context.close().catch(() => undefined);
    await server.close();
  }
}

/** Draws one frame of the loaded take and keeps it: in the plain picture, or in a view of `diagnostic` (with the group of the light shown alone, or with every group where none is named). */
async function draw(page, site, name, frame, diagnostic = null, group = null) {
  const got = await page.evaluate(async ({ frame, diagnostic, group }) => {
    const s = window.showcase;
    s.setDiagnostic(diagnostic, group);
    const record = await s.frame(frame);
    const state = s.state();
    return { ...s.pixels(), record, tick: state.tick, preset: state.preset, head: state.walker?.head ?? null, light: state.slots?.hands?.light ?? null };
  }, { frame, diagnostic, group });
  const rgb = Buffer.from(got.base64, 'base64');
  expect(rgb.length, `${site}, ${name}: the frame's bytes`).toBe(got.width * got.height * 3);
  const file = `${site}-${name}-${got.width}x${got.height}.png`;
  const png = encodePng(rgb, got.width, got.height);
  writeFileSync(join(FRAMES, file), png);
  numbers.frames[`${site}-${name}`] = { file: `out/work/dark-bay/frames/${file}`, width: got.width, height: got.height, bytes: png.length, sha256: createHash('sha256').update(png).digest('hex') };
  drawn[site][name] = { rgb, width: got.width, height: got.height, record: got.record, tick: got.tick, preset: got.preset, head: got.head, light: got.light };
}

/** What stands in a folder, as one sum: every file's path, size and time of writing; null where the folder is not there. */
function standOf(dir) {
  if (!existsSync(dir)) return null;
  const hash = createHash('sha256');
  let files = 0;
  const walk = (at) => {
    for (const entry of readdirSync(at, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = join(at, entry.name);
      if (entry.isDirectory()) { walk(path); continue; }
      const stat = statSync(path);
      hash.update(`${relative(dir, path)} ${stat.size} ${stat.mtimeMs}\n`);
      files += 1;
    }
  };
  walk(dir);
  return { files, sum: hash.digest('hex') };
}
const sumOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
/** Whether a script of a built site holds some words. */
function siteHolds(dir, words) {
  const walk = (at) => readdirSync(at, { withFileTypes: true }).some((entry) => (entry.isDirectory() ? walk(join(at, entry.name)) : /\.(js|mjs|json|html)$/.test(entry.name) && readFileSync(join(at, entry.name)).includes(words)));
  return walk(dir);
}
/** What stood before the test's builds and after them: the folder of the build that ships, and the look file. */
const stood = { before: null, after: null };

/** The camera a frame of the take was drawn from: the walker's own head, as the state says it, the view as wide as every capture's. */
function eyesOf(frame) {
  const tan = Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360) * (frame.height / frame.width);
  return { p: frame.head.p, q: frame.head.q, viewHeightDegrees: (Math.atan(tan) * 360) / Math.PI };
}

beforeAll(async () => {
  mkdirSync(FRAMES, { recursive: true });
  const vite = rootPath('node_modules', 'vite', 'bin', 'vite.js');
  const build = (dir, more = [], env = {}) => execFileSync(process.execPath, [vite, 'build', ...more, '--outDir', dir, '--emptyOutDir', '--logLevel', 'error', '--bypass-lock'], { cwd: ROOT, stdio: 'pipe', env: { ...process.env, ...env } });
  const page = ['--config', rootPath('tests', 'world', 'dark-bay-page', 'vite.config.ts')];
  const look = rootPath(...CONFIG.look.file.split('/'));
  stood.before = { dist: standOf(DIST), look: sumOf(look) };
  build(sites.shipped);
  build(sites.out, page, { DARK_BAY_BUILD: 'out' });
  build(sites.flat, page, { DARK_BAY_BUILD: 'flat' });
  build(sites.flatOut, page, { DARK_BAY_BUILD: 'flat-out' });
  stood.after = { dist: standOf(DIST), look: sumOf(look) };
  launched = await launchBrowser();

  // The frames of the take, in the views the measures read. `plain` is the plain picture with its surfaces;
  // `light` the view of the light with every group; `light-<group>` the same with one group alone.
  const takeFrames = async (page, site, views) => {
    const take = await page.evaluate((take) => window.showcase.loadTake(take), TAKE);
    if (site === 'shipped') numbers.take = take;
    for (const [name, list] of Object.entries(views)) {
      for (const view of ['ids', ...list]) {
        if (view === 'plain') await draw(page, site, `${name}-plain`, FRAMES_OF[name]);
        else if (view === 'ids') await draw(page, site, `${name}-ids`, FRAMES_OF[name], 'ids');
        else if (view === 'light') await draw(page, site, `${name}-light`, FRAMES_OF[name], 'light');
        else await draw(page, site, `${name}-${view}`, FRAMES_OF[name], 'light', view.slice('light-'.length));
      }
    }
  };
  const lamp = `light-${LANTERN}`;
  // The site as it ships: the lantern lit.
  await onPage('shipped', (page) => takeFrames(page, 'shipped', { held: ['plain', 'light', lamp], first: ['plain', lamp], second: ['plain', lamp] }));
  // The lantern out in the log run: the same frames, and the daylight alone.
  await onPage('out', (page) => takeFrames(page, 'out', { held: ['plain', 'light', lamp, `light-${DAYLIGHT}`], first: ['plain', lamp], second: ['plain', lamp] }));
  // The wall's faces lit flat, with the lantern lit and with it out: the two frames of (ii) and (iii).
  await onPage('flat', (page) => takeFrames(page, 'flat', { first: [lamp], second: [lamp] }));
  await onPage('flatOut', (page) => takeFrames(page, 'flatOut', { first: [lamp], second: [lamp] }));
}, ALL_MS);

afterAll(async () => {
  writeFileSync(join(WORK, 'numbers.json'), `${JSON.stringify(numbers, null, 2)}\n`);
  await launched?.browser.close().catch(() => undefined);
});

/** The wall's and the floor's faces in the bay, from their made files: where their own points lie. */
const faces = () => {
  const wall = faceOf(readFileSync(WALL_FILE), 0, WALL_BOX);
  const floor = faceOf(readFileSync(FLOOR_FILE), 1, FLOOR_BOX);
  return { wall: { axis: 0, at: wall.at, side: -1, points: wall.points }, floor: { axis: 1, at: floor.at, side: 1, points: floor.points } };
};
const wallPatch = (face) => ({ axis: 0, at: face.at, min: WALL_BOX.min, max: WALL_BOX.max });
const floorPatch = (face) => ({ axis: 1, at: face.at, min: FLOOR_BOX.min, max: FLOOR_BOX.max });

describe('the dark bay of the log run, lit by the lantern alone', () => {
  test('the pages said nothing was wrong', () => {
    expect(said).toEqual([]);
  });

  test('the lantern is put out in the test\'s own builds alone: they are written outside dist, and the build that ships still reads the look file\'s own number', () => {
    // Outside dist: every site of the test stands under out/work/test-dark-bay, and what stood in dist stands as it stood.
    for (const [site, dir] of Object.entries(sites)) {
      expect(relative(BUILT, dir).startsWith('..'), `${site} is written under out/work/test-dark-bay`).toBe(false);
      expect(dir === DIST || dir.startsWith(DIST + sep), `${site} is written into dist`).toBe(false);
    }
    expect(stood.after.dist).toEqual(stood.before.dist);
    // The look file is written by no build, and gives the log run no number of its own under 0 or at 0: the page
    // that ships burns the carried light there by the file's own number.
    expect(stood.after.look).toBe(stood.before.look);
    const own = LOOK.inside.lanternTimesByArea?.[AREA]?.times;
    const shippedTimes = own === undefined ? LOOK.inside.lanternTimes : own;
    expect(shippedTimes).toBeGreaterThan(0);
    // The site built as it ships holds nothing of the row that puts the lantern out; the builds that put it out hold it.
    const holds = Object.fromEntries(Object.entries(sites).map(([site, dir]) => [site, siteHolds(dir, OUT_MARK)]));
    expect(holds).toEqual({ shipped: false, out: true, flat: false, flatOut: true });
    // And it burns: the flame is lit in the shipped site's frame, and the frame with the lantern out is another frame.
    expect(drawn.shipped['held-plain'].light?.at).toBeTruthy();
    expect(drawn.shipped['held-plain'].rgb.equals(drawn.out['held-plain'].rgb)).toBe(false);
    numbers.builds = { sites: Object.fromEntries(Object.entries(sites).map(([site, dir]) => [site, relative(ROOT, dir).split(sep).join('/')])), dist: stood.after.dist === null ? 'not there, before and after' : { ...stood.after.dist, sameAsBefore: true }, lookFileSha256: stood.after.look, lanternTimesInTheLogRunAsShipped: shippedTimes, holdsTheRowThatPutsTheLanternOut: holds };
    console.log(`dark bay, the builds: ${JSON.stringify(numbers.builds)}`);
  });

  test('the bay is drawn: a frame of the take, from the walker\'s own eyes in the far bay, with the lantern in the hand and lit, and it shows the bay\'s wall and floor', () => {
    const frame = drawn.shipped['held-plain'];
    expect(frame.preset).toBe(PRESET);
    expect(frame.tick).toBe(2 * FRAME_HELD);
    expect([frame.width, frame.height]).toEqual([SIZE.width, SIZE.height]);
    // From the bay: the walker's eyes stand between the bay's two ends, at the walker's eye height, before its right wall.
    const face = faces();
    const from = eyesOf(frame);
    expect(from.p[2]).toBeGreaterThan(BAY.z[0]);
    expect(from.p[2]).toBeLessThan(BAY.z[1]);
    expect(from.p[0]).toBeLessThan(face.wall.at);
    expect(Math.abs(from.p[1] - (face.floor.at + CONFIG.walk.eyeHeightM))).toBeLessThan(0.05);
    // The lantern in the hand, and lit: the state names the lantern's place (its middle; the flame and the light
    // stand 0.046 m under it), in the bay, between the eyes and the wall.
    const lantern = frame.light?.at;
    expect(Array.isArray(lantern) && lantern.length === 3, 'the state names the lantern\'s place').toBe(true);
    expect(lantern[2]).toBeGreaterThan(BAY.z[0]);
    expect(lantern[2]).toBeLessThan(BAY.z[1]);
    expect(lantern[0]).toBeGreaterThan(from.p[0]);
    expect(lantern[0]).toBeLessThan(face.wall.at);
    // Something is drawn, and the bay's wall and floor are in the frame, each as one part of the world.
    const ids = drawn.shipped['held-ids'].rgb;
    const wall = ownPixels(ids, pixelsOf(from, frame.width, frame.height, wallPatch(face.wall)));
    const floor = ownPixels(ids, pixelsOf(from, frame.width, frame.height, floorPatch(face.floor)));
    expect(wall.pixels.length).toBeGreaterThan(0);
    expect(floor.pixels.length).toBeGreaterThan(0);
    expect(wall.colour).not.toBe(floor.colour);
    expect(brightness(frame.rgb, wall.pixels).max).toBeGreaterThan(0);
    numbers.bayDrawn = {
      state: { preset: frame.preset, tick: frame.tick, frame: FRAME_HELD }, drawnFrom: from, lanternMiddle: lantern,
      wallFace: { x: round(face.wall.at), points: face.wall.points }, floorFace: { y: round(face.floor.at), points: face.floor.points },
      wallPixels: wall.pixels.length, wallShareOfPatch: round(wall.share), floorPixels: floor.pixels.length, floorShareOfPatch: round(floor.share),
    };
    console.log(`dark bay, the bay as drawn: ${JSON.stringify(numbers.bayDrawn)}`);
  });

  test(`(i) the lantern alone: the same frame with the lantern lit and with it out differ, and with it out the bay's wall and floor stand at no more than ${RULED.outOverLitMost} of their brightness lit`, () => {
    const face = faces();
    const patches = { wall: wallPatch(face.wall), floor: floorPatch(face.floor) };
    const whole = (frame) => { let sum = 0; for (let i = 0; i < frame.width * frame.height; i += 1) sum += lumaAt(frame.rgb, i); return sum / (frame.width * frame.height); };
    const rows = {};
    const ratios = [];
    for (const name of Object.keys(FRAMES_OF)) {
      const lit = drawn.shipped[`${name}-plain`]; const out = drawn.out[`${name}-plain`];
      // The same frame: one tick, one head, and the lantern's place the same, lit or out.
      expect(out.tick).toBe(lit.tick);
      expect(out.head).toEqual(lit.head);
      expect(out.light?.at).toEqual(lit.light?.at);
      let differ = 0;
      for (let i = 0; i < lit.width * lit.height; i += 1) if (colourAt(lit.rgb, i) !== colourAt(out.rgb, i)) differ += 1;
      // What cannot be tuned: the lantern changes the frame.
      expect(differ, name).toBeGreaterThan(0);
      const from = eyesOf(lit);
      const row = { tick: lit.tick, lanternMiddle: lit.light.at.map((n) => round(n, 3)), pixelsThatDiffer: differ, shareThatDiffers: round(differ / (lit.width * lit.height)), frameLitMean: round(whole(lit), 2), frameOutMean: round(whole(out), 2) };
      for (const [part, patch] of Object.entries(patches)) {
        // The pixels that show the part itself in both frames: the hand and the lantern stand before some of them.
        const own = ownPixels(drawn.shipped[`${name}-ids`].rgb, pixelsOf(from, lit.width, lit.height, patch));
        const pixels = own.pixels.filter(({ i }) => colourAt(drawn.out[`${name}-ids`].rgb, i) === own.colour);
        expect(pixels.length, `${name}, ${part}: pixels`).toBeGreaterThan(0);
        const [l, o] = [brightness(lit.rgb, pixels), brightness(out.rgb, pixels)];
        const lamp = brightness(drawn.shipped[`${name}-light-${LANTERN}`].rgb, pixels);
        const noGroup = brightness(drawn.out[`${name}-light-${LANTERN}`].rgb, pixels);
        row[part] = {
          pixels: pixels.length,
          litMean: round(l.mean, 2), litMax: round(l.max, 1), outMean: round(o.mean, 2), outMax: round(o.max, 1),
          outOfLit: round(o.mean / l.mean), lanternShare: round(1 - o.mean / l.mean),
          lanternAloneMean: round(lamp.mean, 2), lanternAloneWithItOutMean: round(noGroup.mean, 2), lanternAloneWithItOutMax: round(noGroup.max, 1),
        };
        if (name === 'held') {
          // The same ratio in the view of the light with every group (recorded, no bound), and the daylight alone.
          const [ll, lo] = [brightness(drawn.shipped['held-light'].rgb, pixels), brightness(drawn.out['held-light'].rgb, pixels)];
          const day = brightness(drawn.out[`held-light-${DAYLIGHT}`].rgb, pixels);
          Object.assign(row[part], { inLightLitMean: round(ll.mean, 2), inLightOutMean: round(lo.mean, 2), outOfLitInLight: round(lo.mean / ll.mean), daylightAloneMean: round(day.mean, 2), daylightAloneMax: round(day.max, 1) });
        }
        ratios.push([`${name}, the ${part}: the lantern out over the lantern lit, in the plain picture`, o.mean / l.mean]);
      }
      rows[name] = row;
    }
    numbers.lanternAlone = {
      note: 'Brightness of 255, Rec. 709 on the frame\'s bytes; outOfLit is the mean with the lantern out over the mean with it lit, in the plain picture; outOfLitInLight is the same in the view of the light with every group, which is not graded and stands lower than the plain picture; daylightAlone is the view of the light with the group openings alone in the build with the lantern out; lanternAloneWithItOut is the view of the light with the group lantern alone in that build: light of no group. `held` is the lantern held up before the face; `first` and `second` are the frames of (ii).',
      bound: { outOfLitMost: RULED.outOverLitMost }, ...rows,
    };
    console.log(`dark bay, (i) the lantern alone: ${JSON.stringify(numbers.lanternAlone)}`);
    // The lead's bound, on every frame in which the take holds the lantern before the wall.
    for (const [what, ratio] of ratios) expect(ratio, what).toBeLessThanOrEqual(RULED.outOverLitMost);
  });

  /** The wall's cells of the take's two frames, in the four sites: what (ii) and (iii) read. */
  const cellsOfTake = () => {
    const [first, second] = [drawn.shipped['first-light-lantern'], drawn.shipped['second-light-lantern']];
    const face = faces().wall;
    const eyes = eyesOf(first);
    const own = ownPixels(drawn.shipped['first-ids'].rgb, pixelsOf(eyes, first.width, first.height, wallPatch(face)));
    // The pixels that show the wall itself in every frame read: the hand and the lantern stand before some of them.
    const others = ['shipped', 'out', 'flat', 'flatOut'].flatMap((site) => [drawn[site]['first-ids'], drawn[site]['second-ids']]);
    const pixels = own.pixels.filter(({ i }) => others.every((ids) => colourAt(ids.rgb, i) === own.colour));
    const light = (site, name) => drawn[site][`${name}-light-lantern`].rgb;
    const cells = cellsOf(pixels, CELL_M, {
      first: light('shipped', 'first'), second: light('shipped', 'second'), flatFirst: light('flat', 'first'), flatSecond: light('flat', 'second'),
      firstOut: light('out', 'first'), secondOut: light('out', 'second'), flatFirstOut: light('flatOut', 'first'), flatSecondOut: light('flatOut', 'second'),
    });
    return { face, first, second, pixels: pixels.length, cells };
  };
  const LIT = ['first', 'second', 'flatFirst', 'flatSecond'];
  /**
   * The two readings of a cell: the lantern's light alone (each frame less the same frame with the lantern out:
   * two frames stand in each number), and the view of the light as it is drawn.
   */
  const READINGS = {
    lanternOnly: { framesEach: 2, of: (cell) => Object.fromEntries(LIT.map((name) => [name, cell.sums[name] - cell.sums[`${name}Out`]])) },
    asDrawn: { framesEach: 1, of: (cell) => Object.fromEntries(LIT.map((name) => [name, cell.sums[name]])) },
  };
  const readingOf = (cells, reading) => cells.map((cell) => ({ point: cell.point, pixels: cell.pixels, sums: READINGS[reading].of(cell) }));
  const steady = (cell, a, b, framesEach) => cell.sums[a] > 0 && cell.sums[b] > 0 && roundingOf(cell.pixels, cell.sums[a], cell.sums[b], framesEach) <= ROUNDING_MOST;
  const total = (cells, name) => cells.reduce((sum, cell) => sum + cell.sums[name], 0);

  test(`(ii) the pool moves with the hand: between the take's two frames the pool's middle on the wall moves the way the hand moves, within ${RULED.poolWithinM} m of the hand's move along it, across it and as one distance on the wall, and each pool's middle stands within ${RULED.poolWithinM} m of the foot of the lantern's middle`, () => {
    const { face, first, second, pixels, cells } = cellsOfTake();
    // The take stands the walker in the bay, with the same head in both frames, and moves the lantern.
    expect(second.head).toEqual(first.head);
    expect(first.light?.at).toBeTruthy();
    const hand = [0, 1, 2].map((a) => second.light.at[a] - first.light.at[a]);
    expect(Math.hypot(...hand)).toBeGreaterThan(0);
    const light = { reachM: LOOK.lightGroups[LANTERN].reachM, leastM: LOOK.inside.lanternLeastM };
    const distanceM = Math.abs(face.at - first.light.at[0]);
    const start = [face.at, (BAY.wallY[0] + BAY.wallY[1]) / 2, (BAY.z[0] + BAY.z[1]) / 2];
    // The cells read, printed before they are held: at least half of the wall's cells, in each reading and on each
    // wall, as in (iii) (the lead's mail DB-5 of Dec 14, 2026, point 2 a). The row that holds more than 4 stays below.
    const walls = [['shipped', 'first', 'second'], ['flat', 'flatFirst', 'flatSecond']];
    const cellsRead = Object.fromEntries(Object.keys(READINGS).map((reading) => [reading, Object.fromEntries(walls.map(([site, a, b]) => [site, readingOf(cells, reading).filter((cell) => steady(cell, a, b, READINGS[reading].framesEach)).length]))]));
    console.log(`dark bay, (ii) the cells read: ${JSON.stringify({ cells: cells.length, halfOfTheCells: cells.length / 2, cellsRead })}`);
    for (const reading of Object.keys(READINGS)) for (const [site] of walls) expect(cellsRead[reading][site], `${reading}, ${site}: the cells read, of ${cells.length} cells of the wall`).toBeGreaterThanOrEqual(cells.length / 2);
    const rows = {};
    let exact = null;
    for (const reading of Object.keys(READINGS)) {
      rows[reading] = {};
      const of = readingOf(cells, reading);
      for (const [site, a, b] of [['shipped', 'first', 'second'], ['flat', 'flatFirst', 'flatSecond']]) {
        const read = of.filter((cell) => steady(cell, a, b, READINGS[reading].framesEach)).map((cell) => ({ point: cell.point, g: Math.log(cell.sums[b] / cell.sums[a]) }));
        expect(read.length, `${reading}, ${site}: cells to read`).toBeGreaterThan(4);
        const pools = poolsOf(read, face, distanceM, light, start);
        const move = [0, 1, 2].map((k) => pools.second[k] - pools.first[k]);
        const against = moveAgainst(move, hand);
        const off = (pool, lantern) => Math.hypot(pool[1] - lantern[1], pool[2] - lantern[2]);
        const acrossM = Math.sqrt(Math.max(against.lengthM ** 2 - against.along ** 2, 0));
        // The one distance between the pool's move and the hand's move, both on the wall (the wall's face stands across x: the heights and the lengths along the wall).
        const fromHandM = Math.hypot(move[1] - hand[1], move[2] - hand[2]);
        if (reading === 'lanternOnly' && site === 'shipped') exact = { alongM: against.along, acrossM, fromHandM, handM: against.handM, firstFromFootM: off(pools.first, first.light.at), secondFromFootM: off(pools.second, second.light.at) };
        rows[reading][site] = {
          cellsRead: read.length, cells: cells.length,
          poolFirst: pools.first.map((n) => round(n, 3)), poolSecond: pools.second.map((n) => round(n, 3)),
          poolMove: move.map((n) => round(n, 3)), poolMoveM: round(against.lengthM, 3), poolMoveOverHandMove: round(against.ratio, 3),
          cosineToHandMove: round(against.cosine, 5), degreesFromHandMove: round((Math.acos(Math.min(1, Math.max(-1, against.cosine))) * 180) / Math.PI, 2), alongHandMoveM: round(against.along, 3), acrossHandMoveM: round(acrossM, 3), poolMoveFromHandMoveOnTheWallM: round(fromHandM, 3),
          firstPoolFromLanternFootM: round(off(pools.first, first.light.at), 3), secondPoolFromLanternFootM: round(off(pools.second, second.light.at), 3),
          unexplained: round(pools.residual), strengthLog: round(pools.strength), steps: pools.steps,
        };
      }
    }
    numbers.poolMoves = {
      note: 'The frames are the view of the light with the group lantern alone. A pool\'s middle is the foot of the flame that the law of a flat matte face fits to the ratio of the two frames (tests/world/dark-bay-core.mjs, poolsOf); it is held beside the foot of the lantern\'s middle, the place the state names for the lantern, with the flame and the light 0.046 m under it. `lanternOnly` is read with the same frames with the lantern out taken off, `asDrawn` without; `flat` is the same reading on the wall with its relief laid flat.',
      bound: { poolWithinM: RULED.poolWithinM }, walkerHead: first.head, frames: [FRAME_FIRST, FRAME_SECOND], ticks: [first.tick, second.tick],
      lanternMiddleFirst: first.light.at.map((n) => round(n, 3)), lanternMiddleSecond: second.light.at.map((n) => round(n, 3)), handMove: hand.map((n) => round(n, 3)), handMoveM: round(Math.hypot(...hand), 3),
      lanternBeforeWallM: round(distanceM, 3), wallFaceX: round(face.at), cellM: CELL_M, wallPixels: pixels,
      lightOfNoGroupOverTheView: { first: round(total(cells, 'firstOut') / total(cells, 'first')), second: round(total(cells, 'secondOut') / total(cells, 'second')) },
      ...rows,
    };
    console.log(`dark bay, (ii) the pool moves with the hand: ${JSON.stringify(numbers.poolMoves)}`);
    // What cannot be tuned: the pool's middle moves the way the hand moves, not against it and not across it alone.
    expect(rows.lanternOnly.shipped.alongHandMoveM).toBeGreaterThan(0);
    // The lead's bounds, on the lantern's light alone on the wall as it ships.
    expect(Math.abs(exact.alongM - exact.handM), 'the pool\'s move along the hand\'s move, against the hand\'s move, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    expect(exact.acrossM, 'the pool\'s move across the hand\'s move, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    expect(exact.fromHandM, 'the distance between the pool\'s move and the hand\'s move, both on the wall, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    // THE FOOT BOUND, what is known (the lead's mail DB-3 of Dec 14, 2026, point 4; the bound stands as it is):
    // - On the wall as it ships the pool's middle stands 0.059 m and 0.051 m from the foot of the lantern's middle
    //   (rough tier, 1280 by 720).
    // - On a matte scratch wall (roughness01 1 and wetGloss01 0 for the wall's stone, in memory alone) the same
    //   reading stands 0.36 m off.
    // - The cause, as far as the chase of that day shows it: the middle is read from the ratio of two frames with a
    //   LEVEL move of the hand, and such a pair does not hold the pool's height. What the flat matte law leaves of
    //   the ratio is alike for a light anywhere from 0.8 m under to 0.4 m over its place (0.072 to 0.075, matte)
    //   and from 0.3 m under to 0.1 m over it (0.095, shipped). The two numbers hold the place ALONG the wall;
    //   their part in height is the bottom of a flat valley and no measure of height.
    // - It is not the light's place: the light stands at the drawn flame's middle (src/hands/things.json,
    //   things.light.flame.middleM; src/hands/light.ts), 0.046 m under the lantern's middle, 0 across and 0 along.
    //   The foot read against here is the lantern's middle's (the hand slot's place): 0.046 m over the flame's foot,
    //   at the same place along the wall.
    // - It is not the lantern's law: one point light, alike every way (src/world/index.ts, carriedLightOf).
    // - In ONE frame the wall under about 0.95 m gives back 3 to 4 times what the wall over it gives, with the
    //   lantern lit and with it out alike: a thing of the wall, whose made file has a ledge at that height, and
    //   which the ratio of two frames divides away. Which row of the look draws it so is not known.
    // - A second move of the hand, in height, would hold the height. It is not built: the lead rules on it.
    expect(exact.firstFromFootM, 'the first pool\'s middle from the foot of the lantern\'s middle, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    expect(exact.secondFromFootM, 'the second pool\'s middle from the foot of the lantern\'s middle, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
  });

  test(`(iii) the shading follows the normals the look bends: the relief's part of the lantern's light on the wall spreads at least ${RULED.reliefLeast} in each frame, and it and its turn with the hand at least ${RULED.spreadOverRoundingLeast} times their rounding`, () => {
    const { cells, first, second } = cellsOfTake();
    const rows = {};
    let exact = null;
    const steadyOf = (reading) => readingOf(cells, reading).filter((cell) => steady(cell, 'first', 'flatFirst', READINGS[reading].framesEach) && steady(cell, 'second', 'flatSecond', READINGS[reading].framesEach));
    // The cells read are at least half of the wall's cells (the lead's word of mail DB-4, point 6): a wall of which
    // few cells are steady would pass the spreads on those few alone. The count is printed before it is held.
    const cellsRead = Object.fromEntries(Object.keys(READINGS).map((reading) => [reading, steadyOf(reading).length]));
    console.log(`dark bay, (iii) the cells read: ${JSON.stringify({ cells: cells.length, halfOfTheCells: cells.length / 2, cellsRead })}`);
    for (const reading of Object.keys(READINGS)) expect(cellsRead[reading], `${reading}: the cells read, of ${cells.length} cells of the wall`).toBeGreaterThanOrEqual(cells.length / 2);
    for (const reading of Object.keys(READINGS)) {
      const each = READINGS[reading].framesEach;
      const read = steadyOf(reading);
      expect(read.length, `${reading}: cells to read`).toBeGreaterThan(4);
      // The relief's part of the shading, cell by cell: the logarithm of the light on the wall as it ships over the
      // light on the same wall with its faces lit flat. A wall whose faces the lantern lit flat gives 0 in every cell.
      const reliefFirst = read.map((cell) => Math.log(cell.sums.first / cell.sums.flatFirst));
      const reliefSecond = read.map((cell) => Math.log(cell.sums.second / cell.sums.flatSecond));
      // How the relief's part turns as the flame moves: a shade painted on, or lit from one fixed side, gives 0.
      const turn = reliefFirst.map((r, i) => reliefSecond[i] - r);
      const [a, b, t] = [spreadOf(reliefFirst), spreadOf(reliefSecond), spreadOf(turn)];
      const rootMean = (of) => Math.sqrt(read.reduce((sum, cell) => sum + of(cell), 0) / read.length);
      const roundingFirst = rootMean((cell) => roundingOf(cell.pixels, cell.sums.first, cell.sums.flatFirst, each) ** 2);
      const roundingSecond = rootMean((cell) => roundingOf(cell.pixels, cell.sums.second, cell.sums.flatSecond, each) ** 2);
      const roundingTurn = Math.hypot(roundingFirst, roundingSecond);
      let together = 0;
      reliefFirst.forEach((r, i) => { together += (r - a.mean) * (reliefSecond[i] - b.mean); });
      rows[reading] = {
        cellsRead: read.length, cells: cells.length,
        reliefFirst: round(a.rms), reliefFirstMean: round(a.mean), roundingFirst: round(roundingFirst), reliefFirstOverRounding: round(a.rms / roundingFirst, 1),
        reliefSecond: round(b.rms), reliefSecondMean: round(b.mean), roundingSecond: round(roundingSecond), reliefSecondOverRounding: round(b.rms / roundingSecond, 1),
        turn: round(t.rms), turnMean: round(t.mean), roundingTurn: round(roundingTurn), turnOverRounding: round(t.rms / roundingTurn, 1),
        reliefFirstWithSecond: round(together / read.length / (a.rms * b.rms), 3),
      };
      for (const n of [a.rms, b.rms, t.rms, roundingFirst, roundingSecond]) expect(Number.isFinite(n), reading).toBe(true);
      if (reading === 'lanternOnly') exact = { first: a.rms, second: b.rms, turn: t.rms, roundingFirst, roundingSecond, roundingTurn };
    }
    // The whole frames: how many pixels the relief changes at all.
    let differ = 0;
    const [shipped, flat] = [first.rgb, drawn.flat['first-light-lantern'].rgb];
    for (let i = 0; i < first.width * first.height; i += 1) if (colourAt(shipped, i) !== colourAt(flat, i)) differ += 1;
    numbers.shadingFollows = {
      note: 'relief and turn are spreads over the wall\'s cells (the root of the mean square about the mean) of a logarithm of a ratio of light (0.1 is about 10 in 100): relief, of the wall as it ships over the wall lit flat; turn, of the second frame\'s relief less the first\'s. `rounding` is what the rounding of the frames to whole bytes alone can give. `lanternOnly` is read with the same frames with the lantern out taken off, `asDrawn` without.',
      bound: { spreadOverRoundingLeast: RULED.spreadOverRoundingLeast, reliefLeast: RULED.reliefLeast }, cellM: CELL_M, ticks: [first.tick, second.tick], pixelsTheReliefChanges: differ, ...rows,
    };
    console.log(`dark bay, (iii) the shading follows the normals: ${JSON.stringify(numbers.shadingFollows)}`);
    // The lead's bounds, on the lantern's light alone.
    expect(exact.first / exact.roundingFirst, 'the relief\'s spread in the first frame, over its rounding').toBeGreaterThanOrEqual(RULED.spreadOverRoundingLeast);
    expect(exact.second / exact.roundingSecond, 'the relief\'s spread in the second frame, over its rounding').toBeGreaterThanOrEqual(RULED.spreadOverRoundingLeast);
    expect(exact.turn / exact.roundingTurn, 'the spread of the relief\'s turn with the hand, over its rounding').toBeGreaterThanOrEqual(RULED.spreadOverRoundingLeast);
    expect(exact.first, 'the relief\'s spread in the first frame').toBeGreaterThanOrEqual(RULED.reliefLeast);
    expect(exact.second, 'the relief\'s spread in the second frame').toBeGreaterThanOrEqual(RULED.reliefLeast);
  });

  test('(iv) a tripwire for sheets, images and unwraps, and no proof that no light is baked (light in the points\' colours, in another table, as a glow number or in code is not read by it): every made file the log run\'s table names is read and the folder holds no other; none holds an image, a sheet or a second unwrap; the table names no kind of sheet but colour, normal and height. No seam of live and baked light is measured while it is green', () => {
    // Where a baked sheet would stand: a map baked to a model's own unwrap cannot tile and stays inside the model's
    // file (src/world/maps.ts), as an image of the file laid by an unwrap of its own; a sheet beside the files is
    // named in the unit's table by its kind. The day one of these arrives in the log run, read whether it holds
    // light: if it does, live light meets baked light there, and the fourth measure (a measure across the join,
    // in the dark bay) is owed in this file.
    const table = JSON.parse(readFileSync(TABLE_FILE, 'utf8'));
    const folder = join(TABLE_FILE, '..');
    const files = table.parts.map((part) => part.file);
    const found = [];
    // Each made file the table names is read once.
    const read = [...new Set(files)];
    for (const file of read) {
      const head = headOf(readFileSync(join(folder, file)));
      if (head.images > 0 || head.textures > 0) found.push(`${file} holds ${head.images} image(s) and ${head.textures} sheet(s) of its own`);
      for (const set of head.unwraps) if (set !== 'TEXCOORD_0') found.push(`${file} holds a second unwrap, ${set}`);
    }
    for (const [where, rows] of [['maps', table.maps ?? {}], ...Object.entries(table.mapsByFile ?? {}).map(([file, rows]) => [`mapsByFile.${file}`, rows])]) {
      for (const [material, row] of Object.entries(rows)) {
        for (const word of Object.keys(row ?? {})) if (!SHEET_WORDS.includes(word)) found.push(`${where}.${material} names a sheet of the kind "${word}"`);
      }
    }
    // The made files of the log run that stand in the table's folder: the unit's name, a dash, and the ending of a made file.
    const inFolder = readdirSync(folder).filter((name) => name.startsWith(`${table.unit}-`) && name.endsWith('.glb')).sort();
    const notNamed = inFolder.filter((name) => !files.includes(name));
    numbers.noSeam = {
      note: 'A tripwire for sheets, images and unwraps, and no proof that no light is baked: light in the points\' colours, in another table, as a glow number or in code is not read. While `found` and `notNamedByTheTable` are empty, no baked sheet of the log run is found and no join of live and baked light is measured.',
      table: relative(ROOT, TABLE_FILE).split(sep).join('/'), parts: table.parts.length, filesRead: read.length, madeFilesOfTheLogRunInTheFolder: inFolder.length, notNamedByTheTable: notNamed,
      sheetsNamedByTheTable: Object.keys(table.maps ?? {}).length + Object.keys(table.mapsByFile ?? {}).length, kindsOfSheetAdmitted: SHEET_WORDS, found,
    };
    console.log(`dark bay, (iv) the tripwire for sheets: ${JSON.stringify(numbers.noSeam)}`);
    expect(files.length).toBeGreaterThan(0);
    expect(typeof table.unit === 'string' && table.unit.length > 0, 'the table names its unit: the folder\'s made files of the log run are found by it').toBe(true);
    expect(read.length, 'the made files read, against the parts the table names').toBe(table.parts.length);
    expect(notNamed, 'made files of the log run in the folder that the table does not name').toEqual([]);
    expect(found, 'baked light may have arrived in the log run: the fourth measure, no seam where live light meets baked light, is owed').toEqual([]);
  });

  test('the frames the numbers were made from stand in out/work/dark-bay/frames, each with its size and its checksum', () => {
    for (const [name, frame] of Object.entries(numbers.frames)) {
      expect(frame.sha256, name).toMatch(/^[0-9a-f]{64}$/);
      expect([frame.width, frame.height], name).toEqual([SIZE.width, SIZE.height]);
    }
    console.log(`dark bay, the frames: ${JSON.stringify(numbers.frames)}`);
  });
});
