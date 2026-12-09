/**
 * Scratch, never committed. One frame of the dropped words of the thing the first hand lets go at the start of
 * the unit PAIR_PRESET, as tests/hands/reading-places.test.mjs draws it (the same page, tier, size, take and
 * letting go). So that two trees give the same camera, he looks at the place written as lookedAt in the record
 * PAIR_AIM names (the other tree's), or at this tree's own line where none is named. The frame is written
 * lossless and unmarked to PAIR_OUT (a .png), its record beside it (.json). No expectation of a place.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng, sha256, writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld, lookOf, turnOf } from '../../src/capture/hand-rest.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { HANDS, HAND_NAMES, buildOf, fadeTicksOf } from '../../src/hands/numbers.ts';
import { sources } from '../../src/hands/testing.ts';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-pair', 'dist');
const outPng = process.env.PAIR_OUT ?? '';
const TEST_MS = 1800000;
const LET_GO_PITCH_DEG = -35;
const LET_GO_TICKS = { out: 6, open: 26, back: 30, down: 36 };
const DEG = 180 / Math.PI;
const size = config.formats.preview;
const eye = config.walk.eyeHeightM;
const frameOf = (tick) => Math.ceil((tick / config.clock.tickHz) * config.clock.captureFps);
const held = (hold) => Object.fromEntries(HAND_NAMES.map((hand) => [hand, handHeld(hand, [0, eye, 0], 0, config.engine, hold)]));
const atRest = () => held({ yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM });
const heldOut = () => held({ yawDeg: 0, pitchDeg: LET_GO_PITCH_DEG, reachM: config.engine.desktopHandFarM });
const grips = (open) => Object.fromEntries(HAND_NAMES.map((hand) => [hand, !open.includes(hand)]));
let server;
let launched;
let context;

beforeAll(async () => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

afterAll(async () => {
  await context?.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

it('draws the frame of the dropped words of the first thing let go in the crossing', async () => {
  expect(outPng).not.toBe('');
  const opened = await openPage(launched.browser, size);
  context = opened.context;
  context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world' }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  await page.evaluate((format) => window.showcase.setFormat(format), size);
  const real = makeWorld(sources, gatherSystems());
  const n = buildOf(real);
  const fade = fadeTicksOf(real);
  const dropTicks = Math.ceil(config.messages.dropSeconds * config.clock.tickHz);
  const preset = process.env.PAIR_PRESET ?? '';
  expect(Object.keys(config.units)).toContain(preset);
  const aimFrom = process.env.PAIR_AIM ? JSON.parse(readFileSync(process.env.PAIR_AIM, 'utf8')).lookedAt : null;
  let record = null;
  {
    const load = (inputs) => page.evaluate((take) => window.showcase.loadTake(take), { preset, seed: config.seed, inputs });
    const to = (tick) => page.evaluate((t) => { const at = window.showcase.state().tick; if (t > at) window.showcase.step(t - at); return window.showcase.state(); }, tick);
    const start = { tick: 1, hands: atRest(), grip: grips([]) };
    expect((await load([start])).presetBuilt).toBe(true);
    const first = await to(4);
    const inHand = Object.keys(first.walker.table.tools).filter((thing) => first.walker.table.tools[thing] === 'hand');
    expect(inHand.length).toBeGreaterThan(0);
    const [hand] = HAND_NAMES;
    const t0 = first.tick;
    const lets = [start, { tick: t0 + LET_GO_TICKS.out, hands: heldOut(), grip: grips([]) }, { tick: t0 + LET_GO_TICKS.open, hands: heldOut(), grip: grips([hand]) }, { tick: t0 + LET_GO_TICKS.back, hands: atRest(), grip: grips([hand]) }];
    await load(lets);
    const after = await to(t0 + LET_GO_TICKS.down);
    const things = inHand.filter((thing) => after.walker.table.tools[thing] !== 'hand');
    expect(things.length).toBe(1);
    const [thing] = things;
    const id = `${thing}.dropped`;
    const most = t0 + LET_GO_TICKS.down + dropTicks + fade.comes + 1;
    const waited = await page.evaluate(([slot, lineId, bound]) => {
      let s = window.showcase.state();
      const shows = () => s.slots[slot].messages.some((m) => m.id === lineId && m.showing);
      while (!shows() && s.tick < bound) { window.showcase.step(1); s = window.showcase.state(); }
      return s;
    }, [HANDS, id, most]);
    const line = waited.slots[HANDS].messages.find((m) => m.id === id);
    expect(line?.showing).toBe(true);
    const pose = waited.slots[HANDS].things[thing].pose;
    // He looks at the place the tree named by PAIR_AIM gave its line; without it, at this tree's own line.
    const aim = aimFrom ?? line.at;
    const stopTick = waited.tick;
    const eyes = waited.walker.head.p;
    const turnDeg = headingOf(aim[0] - eyes[0], aim[2] - eyes[2]) - lookOf(waited.walker.head.q).yawDeg;
    const tilt = Math.atan2(aim[1] - eyes[1], Math.hypot(aim[0] - eyes[0], aim[2] - eyes[2])) * DEG;
    const head = { p: [0, eye, 0], q: turnOf(0, tilt) };
    const still = { hands: atRest(), grip: grips([hand]) };
    await load([...lets, { tick: stopTick, ...still, head, turnDeg }, { tick: stopTick + 1, ...still, head }]);
    const readFrame = frameOf(stopTick + 1 + fade.comes) + 1;
    const got = await page.evaluate(async (f) => { await window.showcase.frame(f); return { state: window.showcase.state(), drawn: window.showcase.info().scene.wordsDrawn.map((w) => w.id), pixels: window.showcase.pixels() }; }, readFrame);
    const gotBare = await page.evaluate(async (f) => {
      window.showcase.setWords(false);
      try { await window.showcase.frame(f); return { state: window.showcase.state(), pixels: window.showcase.pixels() }; } finally { window.showcase.setWords(true); }
    }, readFrame);
    const rgb = Buffer.from(got.pixels.base64, 'base64');
    const rgbBare = Buffer.from(gotBare.pixels.base64, 'base64');
    expect([got.pixels.width, got.pixels.height]).toEqual([size.width, size.height]);
    let differ = 0;
    for (let i = 0; i < rgb.length; i += 3) if (rgb[i] !== rgbBare[i] || rgb[i + 1] !== rgbBare[i + 1] || rgb[i + 2] !== rgbBare[i + 2]) differ += 1;
    const png = encodePng(rgb, size.width, size.height);
    writeOut(outPng, png);
    const now = got.state.slots[HANDS].messages.find((m) => m.id === id);
    record = {
      tree: rootPath(), view: 'desktop', tier: 'rough', scene: 'world', format: size, preset, thing, hand, id, text: now?.text ?? null, showing: now?.showing ?? null,
      wordsAt: now?.at ?? null, thingAt: pose.p, waterAtHisFeetYM: waited.walker.waterYM ?? null, wordsAboveM: n.wordsAboveM, lookedAt: aim, eyes: got.state.walker.head.p, headTurn: got.state.walker.head.q,
      tick: got.state.tick, frame: readFrame, linesDrawn: got.drawn, pixelsTheWordsChange: differ, sameTickWithoutWords: gotBare.state.tick === got.state.tick,
      file: outPng, bytes: png.length, sha256: sha256(png), rgbSha256: sha256(rgb), rgbWithoutWordsSha256: sha256(rgbBare), pageErrors: said,
    };
    writeOut(outPng.replace(/\.png$/, '.json'), `${JSON.stringify(record, null, 2)}\n`);
  }
  expect(record).not.toBeNull();
  console.log(JSON.stringify(record));
}, TEST_MS);
