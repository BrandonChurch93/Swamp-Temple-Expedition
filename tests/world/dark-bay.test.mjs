// The dark test piece of the carried light (kit/03-METHOD.md, Light and the carried light; kit/08-BUILD-ORDER.md,
// Phase 3, the method test "The carried light", its second part): one bay of the log run, lit by the lantern
// alone. Nothing of stone is built for it: the far bay of the standing log run is named the test piece, and the
// view `hands.bay` of config/showcase.json stands in it with the lantern in the hand and lit.
//
// The pass is by numbers, and the numbers are made here, by code, on the bytes of frames the page draws:
//
//   (i)   the lantern alone: how bright the bay's wall and floor are in the view's frame with the lantern out,
//         against the same frame with it lit;
//   (ii)  the pool moves with the hand: two frames of one take with the hand at two places; how far and which way
//         the pool's middle moves against the hand's move;
//   (iii) the shading follows the normals the look bends: the lantern's light on the wall as the site ships,
//         against the same on a wall whose faces are lit flat, in both frames of (ii).
//
// A fourth measure, across a join of live light and baked light, has no object: no light of the log run is baked
// (no light map, no map of shade and no baked group is read anywhere in src/, tools/ or pipeline/; the inside's
// light is all live: src/world/inside.ts).
//
// The bounds of the measures are the lead's to rule and are not held here yet. This file holds only what cannot
// be tuned: the view is drawn; the two frames of (i) differ; the pool's middle moves the way the hand moves.
// Every number is printed, and written to out/work/dark-bay/numbers.json beside the frames it was made from.
//
// Four sites are built: the site as it ships, and the three builds of tests/world/dark-bay-page (the lantern out
// in the log run; the wall's made relief laid flat; both at once). The lantern is put out by the look's own key
// for a room's share of the carried light, in the test's builds alone: no group of light is put out in the plain
// picture of the site as it ships. One page is open at a time.
//
// The view of the light with the group lantern alone is not the lantern alone to the last byte: the wet stone of
// the wall mirrors the room's lit mist (src/world/surfaces.ts, GLOW), and that mirror is of no group and stands
// in the view whatever group is asked. The same frame with the lantern out is that mirror alone. (ii) and (iii)
// are read with it taken off, cell by cell (`lanternOnly`), and once more as the view draws it (`asDrawn`).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng } from '../../tools/lib/capture.mjs';
import { rootPath, ROOT } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { brightness, cellsOf, colourAt, faceOf, lumaAt, moveAgainst, ownPixels, pixelsOf, poolsOf, roundingOf, spreadOf } from './dark-bay-core.mjs';

const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const LOOK = JSON.parse(readFileSync(rootPath(...CONFIG.look.file.split('/')), 'utf8'));

/** The view under test, and the group of the light its companion view shows alone. */
const VIEW = 'hands.bay';
const LANTERN = 'lantern';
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
 * The take of (ii) and (iii): from the view's own state (the preset `roots`, the lantern in the other hand and
 * lit), the walker turns round, walks back into the far bay, turns to the right wall and steps back from it to
 * the view's place; he looks down at the wall as the view does and holds the lantern before him, first 0.2 m to
 * the left of his middle, then 0.2 m to the right of it: the hand moves 0.4 m along the wall, at one height and
 * one distance from it. An input stands until the next one, and each says the whole of what it holds.
 */
const TURN_BACK_DEG = 209.744881296942214;
const HEAD = { p: [0, CONFIG.walk.eyeHeightM, 0], q: [-0.18713, 0, 0, 0.98234] };
const HAND_FIRST = [-0.2, 1.25, -0.6];
const HAND_SECOND = [0.2, 1.25, -0.6];
const TAKE = {
  preset: CONFIG.views[VIEW].state.preset,
  seed: CONFIG.seed,
  frames: 104,
  inputs: [
    { tick: 0, turnDeg: TURN_BACK_DEG },
    { tick: 1, turnDeg: 0, move: { forward: 1 } },
    { tick: 129, move: { forward: 0 }, turnDeg: 90 },
    { tick: 130, turnDeg: 0, move: { forward: -1 } },
    { tick: 172, move: { forward: 0 }, head: HEAD, hands: { other: { p: HAND_FIRST } } },
    { tick: 190, head: HEAD, hands: { other: { p: HAND_SECOND } } },
  ],
};
/** The two frames of the take: the hand at its first place, and at its second (a frame is two ticks). */
const FRAME_FIRST = 90;
const FRAME_SECOND = 100;

const WORK = rootPath('out', 'work', 'dark-bay');
const FRAMES = join(WORK, 'frames');
const sites = { shipped: join(WORK, 'site-shipped'), out: join(WORK, 'site-out'), flat: join(WORK, 'site-flat'), flatOut: join(WORK, 'site-flat-out') };

let launched = null;
/** What each site's page drew: frames by name, each { rgb, width, height, record, state }. */
const drawn = { shipped: {}, out: {}, flat: {}, flatOut: {} };
const said = [];
/** The numbers of the test, as they are printed. */
const numbers = { view: VIEW, size: SIZE, tier: TIER, frames: {} };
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

/** Draws one frame and keeps it: `ask` is { still } (a view) or { frame } (a frame of the loaded take), in the plain picture or in a view of `diagnostic` (with the group of the light shown alone). */
async function draw(page, site, name, ask, diagnostic = null, group = null) {
  const got = await page.evaluate(async ({ ask, diagnostic, group }) => {
    const s = window.showcase;
    s.setDiagnostic(diagnostic, group);
    const record = ask.still !== undefined ? await s.still(ask.still) : await s.frame(ask.frame);
    const state = s.state();
    return { ...s.pixels(), record, tick: state.tick, preset: state.preset, head: state.walker?.head ?? null, light: state.slots?.hands?.light ?? null };
  }, { ask, diagnostic, group });
  const rgb = Buffer.from(got.base64, 'base64');
  expect(rgb.length, `${site}, ${name}: the frame's bytes`).toBe(got.width * got.height * 3);
  const file = `${site}-${name}-${got.width}x${got.height}.png`;
  const png = encodePng(rgb, got.width, got.height);
  writeFileSync(join(FRAMES, file), png);
  numbers.frames[`${site}-${name}`] = { file: `out/work/dark-bay/frames/${file}`, width: got.width, height: got.height, bytes: png.length, sha256: createHash('sha256').update(png).digest('hex') };
  drawn[site][name] = { rgb, width: got.width, height: got.height, record: got.record, tick: got.tick, preset: got.preset, head: got.head, light: got.light };
}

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
  build(sites.shipped);
  build(sites.out, page, { DARK_BAY_BUILD: 'out' });
  build(sites.flat, page, { DARK_BAY_BUILD: 'flat' });
  build(sites.flatOut, page, { DARK_BAY_BUILD: 'flat-out' });
  launched = await launchBrowser();

  // The site as it ships: the view, lit; its companion; and the take's two frames.
  await onPage('shipped', async (page) => {
    await draw(page, 'shipped', 'view-plain', { still: VIEW });
    await draw(page, 'shipped', 'view-ids', { still: VIEW }, 'ids');
    await draw(page, 'shipped', 'view-light-lantern', { still: VIEW }, 'light', LANTERN);
    numbers.take = await page.evaluate((take) => window.showcase.loadTake(take), TAKE);
    for (const [name, frame] of [['first', FRAME_FIRST], ['second', FRAME_SECOND]]) {
      await draw(page, 'shipped', `${name}-plain`, { frame });
      await draw(page, 'shipped', `${name}-ids`, { frame }, 'ids');
      await draw(page, 'shipped', `${name}-light-lantern`, { frame }, 'light', LANTERN);
    }
  });
  // The take's two frames, in the views the measures read.
  const takeFrames = async (page, site) => {
    await page.evaluate((take) => window.showcase.loadTake(take), TAKE);
    for (const [name, frame] of [['first', FRAME_FIRST], ['second', FRAME_SECOND]]) {
      await draw(page, site, `${name}-ids`, { frame }, 'ids');
      await draw(page, site, `${name}-light-lantern`, { frame }, 'light', LANTERN);
    }
  };
  // The lantern out in the log run: the same frame of the view, the daylight alone, and the take's two frames.
  await onPage('out', async (page) => {
    await draw(page, 'out', 'view-plain', { still: VIEW });
    await draw(page, 'out', 'view-ids', { still: VIEW }, 'ids');
    await draw(page, 'out', 'view-light-lantern', { still: VIEW }, 'light', LANTERN);
    await draw(page, 'out', 'view-light-openings', { still: VIEW }, 'light', DAYLIGHT);
    await takeFrames(page, 'out');
  });
  // The wall's faces lit flat, with the lantern lit and with it out: the take's two frames.
  await onPage('flat', (page) => takeFrames(page, 'flat'));
  await onPage('flatOut', (page) => takeFrames(page, 'flatOut'));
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

  test(`the view ${VIEW} is drawn: in its state, from its place, with the lantern in the hand and lit, and it shows the bay's wall and floor`, () => {
    const view = CONFIG.views[VIEW];
    const frame = drawn.shipped['view-plain'];
    expect(frame.record.state).toEqual({ preset: view.state.preset, tick: view.state.tick });
    expect([frame.width, frame.height]).toEqual([SIZE.width, SIZE.height]);
    // From its place: the camera stands over the view's `p`, at the walker's eye height.
    const from = frame.record.drawnFrom;
    expect(Math.hypot(from.p[0] - view.place.p[0], from.p[2] - view.place.p[1])).toBeLessThan(1e-6);
    expect(Math.abs(from.p[1] - CONFIG.walk.eyeHeightM)).toBeLessThan(1e-6);
    // The lantern in the hand, and lit: the record names the flame's place, in the log run.
    const flame = frame.record.carriedLight?.at;
    expect(Array.isArray(flame) && flame.length === 3, 'the record names the flame\'s place').toBe(true);
    expect(frame.record.heldUp?.slots ?? frame.record.heldUp).toContain('hands');
    // Something is drawn, and the bay's wall and floor are in the frame, each as one part of the world.
    const face = faces();
    const ids = drawn.shipped['view-ids'].rgb;
    const wall = ownPixels(ids, pixelsOf(from, frame.width, frame.height, wallPatch(face.wall)));
    const floor = ownPixels(ids, pixelsOf(from, frame.width, frame.height, floorPatch(face.floor)));
    expect(wall.pixels.length).toBeGreaterThan(0);
    expect(floor.pixels.length).toBeGreaterThan(0);
    expect(wall.colour).not.toBe(floor.colour);
    expect(brightness(frame.rgb, wall.pixels).max).toBeGreaterThan(0);
    numbers.viewDrawn = {
      state: frame.record.state, drawnFrom: from, flame, heldUp: frame.record.heldUp,
      wallFace: { x: round(face.wall.at), points: face.wall.points }, floorFace: { y: round(face.floor.at), points: face.floor.points },
      wallPixels: wall.pixels.length, wallShareOfPatch: round(wall.share), floorPixels: floor.pixels.length, floorShareOfPatch: round(floor.share),
    };
    console.log(`dark bay, the view: ${JSON.stringify(numbers.viewDrawn)}`);
  });

  test('(i) the lantern alone: the two frames of the view, the lantern lit and the lantern out, differ; the bay\'s wall and floor in each, as numbers', () => {
    const lit = drawn.shipped['view-plain']; const out = drawn.out['view-plain'];
    expect(out.record.state).toEqual(lit.record.state);
    expect(out.record.drawnFrom).toEqual(lit.record.drawnFrom);
    let differ = 0;
    for (let i = 0; i < lit.width * lit.height; i += 1) if (colourAt(lit.rgb, i) !== colourAt(out.rgb, i)) differ += 1;
    // What cannot be tuned: the lantern changes the frame.
    expect(differ).toBeGreaterThan(0);

    const face = faces();
    const from = lit.record.drawnFrom;
    const patches = { wall: wallPatch(face.wall), floor: floorPatch(face.floor) };
    const rows = {};
    for (const [name, patch] of Object.entries(patches)) {
      // The pixels that show the part itself in both frames: the hand and the lantern stand before some of them.
      const own = ownPixels(drawn.shipped['view-ids'].rgb, pixelsOf(from, lit.width, lit.height, patch));
      const pixels = own.pixels.filter(({ i }) => colourAt(drawn.out['view-ids'].rgb, i) === own.colour);
      const [l, o] = [brightness(lit.rgb, pixels), brightness(out.rgb, pixels)];
      const day = brightness(drawn.out['view-light-openings'].rgb, pixels);
      const lamp = brightness(drawn.shipped['view-light-lantern'].rgb, pixels);
      const noGroup = brightness(drawn.out['view-light-lantern'].rgb, pixels);
      rows[name] = {
        pixels: pixels.length,
        litMean: round(l.mean, 2), litMax: round(l.max, 1), outMean: round(o.mean, 2), outMax: round(o.max, 1),
        outOfLit: round(o.mean / l.mean), lanternShare: round(1 - o.mean / l.mean),
        daylightAloneMean: round(day.mean, 2), daylightAloneMax: round(day.max, 1),
        lanternAloneMean: round(lamp.mean, 2), lanternAloneWithItOutMean: round(noGroup.mean, 2), lanternAloneWithItOutMax: round(noGroup.max, 1),
      };
    }
    const whole = (rgb) => { let sum = 0; for (let i = 0; i < lit.width * lit.height; i += 1) sum += lumaAt(rgb, i); return sum / (lit.width * lit.height); };
    numbers.lanternAlone = {
      note: 'Brightness of 255, Rec. 709 on the frame\'s bytes; outOfLit is the mean with the lantern out over the mean with it lit; the views of the light are not graded and stand lower than the plain picture; daylightAlone is the view of the light with the group openings alone in the build with the lantern out; lanternAloneWithItOut is the view of the light with the group lantern alone in that build: light of no group.',
      pixelsThatDiffer: differ, shareThatDiffers: round(differ / (lit.width * lit.height)),
      frameLitMean: round(whole(lit.rgb), 2), frameOutMean: round(whole(out.rgb), 2), ...rows,
    };
    console.log(`dark bay, (i) the lantern alone: ${JSON.stringify(numbers.lanternAlone)}`);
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

  test('(ii) the pool moves with the hand: between the take\'s two frames the pool\'s middle on the wall moves the way the hand moves; how far and which way, as numbers', () => {
    const { face, first, second, pixels, cells } = cellsOfTake();
    // The take stands the walker in the bay, with the same head in both frames, and moves the flame.
    expect(second.head).toEqual(first.head);
    expect(first.light?.at).toBeTruthy();
    const hand = [0, 1, 2].map((a) => second.light.at[a] - first.light.at[a]);
    expect(Math.hypot(...hand)).toBeGreaterThan(0);
    const light = { reachM: LOOK.lightGroups[LANTERN].reachM, leastM: LOOK.inside.lanternLeastM };
    const distanceM = Math.abs(face.at - first.light.at[0]);
    const start = [face.at, (BAY.wallY[0] + BAY.wallY[1]) / 2, (BAY.z[0] + BAY.z[1]) / 2];
    const rows = {};
    for (const reading of Object.keys(READINGS)) {
      rows[reading] = {};
      const of = readingOf(cells, reading);
      for (const [site, a, b] of [['shipped', 'first', 'second'], ['flat', 'flatFirst', 'flatSecond']]) {
        const read = of.filter((cell) => steady(cell, a, b, READINGS[reading].framesEach)).map((cell) => ({ point: cell.point, g: Math.log(cell.sums[b] / cell.sums[a]) }));
        expect(read.length, `${reading}, ${site}: cells to read`).toBeGreaterThan(4);
        const pools = poolsOf(read, face, distanceM, light, start);
        const move = [0, 1, 2].map((k) => pools.second[k] - pools.first[k]);
        const against = moveAgainst(move, hand);
        const off = (pool, flame) => Math.hypot(pool[1] - flame[1], pool[2] - flame[2]);
        rows[reading][site] = {
          cellsRead: read.length, cells: cells.length,
          poolFirst: pools.first.map((n) => round(n, 3)), poolSecond: pools.second.map((n) => round(n, 3)),
          poolMove: move.map((n) => round(n, 3)), poolMoveM: round(against.lengthM, 3), poolMoveOverHandMove: round(against.ratio, 3),
          cosineToHandMove: round(against.cosine, 5), degreesFromHandMove: round((Math.acos(Math.min(1, Math.max(-1, against.cosine))) * 180) / Math.PI, 2), alongHandMoveM: round(against.along, 3),
          firstPoolFromFlameFootM: round(off(pools.first, first.light.at), 3), secondPoolFromFlameFootM: round(off(pools.second, second.light.at), 3),
          unexplained: round(pools.residual), strengthLog: round(pools.strength), steps: pools.steps,
        };
      }
    }
    numbers.poolMoves = {
      note: 'The frames are the view of the light with the group lantern alone. A pool\'s middle is the foot of the flame that the law of a flat matte face fits to the ratio of the two frames (tests/world/dark-bay-core.mjs, poolsOf). `lanternOnly` is read with the same frames with the lantern out taken off, `asDrawn` without; `flat` is the same reading on the wall with its relief laid flat.',
      walkerHead: first.head, frames: [FRAME_FIRST, FRAME_SECOND], ticks: [first.tick, second.tick],
      flameFirst: first.light.at.map((n) => round(n, 3)), flameSecond: second.light.at.map((n) => round(n, 3)), handMove: hand.map((n) => round(n, 3)), handMoveM: round(Math.hypot(...hand), 3),
      flameBeforeWallM: round(distanceM, 3), wallFaceX: round(face.at), cellM: CELL_M, wallPixels: pixels,
      lightOfNoGroupOverTheView: { first: round(total(cells, 'firstOut') / total(cells, 'first')), second: round(total(cells, 'secondOut') / total(cells, 'second')) },
      ...rows,
    };
    console.log(`dark bay, (ii) the pool moves with the hand: ${JSON.stringify(numbers.poolMoves)}`);
    // What cannot be tuned: the pool's middle moves the way the hand moves, not against it and not across it alone.
    expect(rows.lanternOnly.shipped.alongHandMoveM).toBeGreaterThan(0);
  });

  test('(iii) the shading follows the normals the look bends: the lantern\'s light on the wall against the same wall lit flat, in both frames, as numbers', () => {
    const { cells, first, second } = cellsOfTake();
    const rows = {};
    for (const reading of Object.keys(READINGS)) {
      const each = READINGS[reading].framesEach;
      const read = readingOf(cells, reading).filter((cell) => steady(cell, 'first', 'flatFirst', each) && steady(cell, 'second', 'flatSecond', each));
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
    }
    // The whole frames: how many pixels the relief changes at all.
    let differ = 0;
    const [shipped, flat] = [first.rgb, drawn.flat['first-light-lantern'].rgb];
    for (let i = 0; i < first.width * first.height; i += 1) if (colourAt(shipped, i) !== colourAt(flat, i)) differ += 1;
    numbers.shadingFollows = {
      note: 'relief and turn are spreads over the wall\'s cells (the root of the mean square about the mean) of a logarithm of a ratio of light (0.1 is about 10 in 100): relief, of the wall as it ships over the wall lit flat; turn, of the second frame\'s relief less the first\'s. `rounding` is what the rounding of the frames to whole bytes alone can give. `lanternOnly` is read with the same frames with the lantern out taken off, `asDrawn` without.',
      cellM: CELL_M, ticks: [first.tick, second.tick], pixelsTheReliefChanges: differ, ...rows,
    };
    console.log(`dark bay, (iii) the shading follows the normals: ${JSON.stringify(numbers.shadingFollows)}`);
  });

  test('the frames the numbers were made from stand in out/work/dark-bay/frames, each with its size and its checksum', () => {
    for (const [name, frame] of Object.entries(numbers.frames)) {
      expect(frame.sha256, name).toMatch(/^[0-9a-f]{64}$/);
      expect([frame.width, frame.height], name).toEqual([SIZE.width, SIZE.height]);
    }
    console.log(`dark bay, the frames: ${JSON.stringify(numbers.frames)}`);
  });
});
