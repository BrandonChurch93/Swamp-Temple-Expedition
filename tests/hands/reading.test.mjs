// The reading test of the pick-up messages in the desktop view (kit/08-BUILD-ORDER.md, Phase 2, step 4): on the
// site as it is built, the walker walks in from the boat, stops where a start message is messages.readDistanceM
// from his eyes and looks at it; the frame is read back as pixels. Held, for each start message: the whole line
// is inside the frame; its letters are drawn where the state has the line, from end to end, so nothing stands
// before them; a capital is as many pixels high as engine.wordsLetterHeightM gives at that distance; the letters
// are brighter than the ground they float before. The dropped words are read the same way: he takes every thing
// at the dock, lets one down on the floor ahead of him, stands until its words show above it and looks down at
// them. The ground is measured too, and the brightest and the darkest of the places are written, with every
// number, to out/work/hands/reading/ beside the unmarked frames.
// Not read here: the words at the shut way forward, the dropped words that show once for a walker gone far,
// and the emulator's view (the page draws nothing into a headset session yet).
// It fails on a broken copy of what it guards: words handed in at another place or another height of a letter,
// and the words above a dropped thing not handed in.
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng, writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld, lookOf, turnOf } from '../../src/capture/hand-rest.ts';
import { headingOf, turnedBy } from '../../src/walk/geometry.ts';
import { HANDS, HAND_NAMES, buildOf } from '../../src/hands/numbers.ts';
import { gripPoint } from '../../src/hands/places.ts';
import { lineLengthM } from '../../src/hands/messages.ts';
import { Walk, inRig } from '../../src/hands/testing.ts';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-reading', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 240000;
const DEG = 180 / Math.PI;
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

/** How bright a pixel is, from 0 to 1: the relative luminance of sRGB. */
const bright = (r, g, b) => {
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

describe('the pick-up messages read on the built page, in the desktop view', () => {
  it('stand whole in the frame, the start messages at messages.readDistanceM and the dropped words above their thing, their letters drawn from end to end where the state has them, as high as the engine\'s key gives, and brighter than their ground', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    const size = config.formats.preview;
    const opened = await openPage(launched.browser, size);
    contexts.push(opened.context);
    opened.context.setDefaultTimeout(TEST_MS);
    const { page } = opened;
    const said = [];
    page.on('pageerror', (e) => said.push(e.message));
    await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world' }).toString()}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    await page.evaluate((format) => window.showcase.setFormat(format), size);
    const info = await page.evaluate(() => window.showcase.info());
    expect(info.words.fixedToScreen).toBe(false);
    expect(info.words.readDistanceM).toBe(config.messages.readDistanceM);

    const preset = (await page.evaluate(() => window.showcase.state())).preset;
    const load = (inputs) => page.evaluate((take) => window.showcase.loadTake(take), { preset, seed: config.seed, inputs });
    const frameOf = (tick) => Math.ceil((tick / config.clock.tickHz) * config.clock.captureFps);
    const tickOf = (frame) => (frame * config.clock.tickHz) / config.clock.captureFps;
    const drawn = (frame) => page.evaluate(async (f) => { await window.showcase.frame(f); return { state: window.showcase.state(), pixels: window.showcase.pixels() }; }, frame);
    const stateAt = (frame) => page.evaluate(async (f) => { await window.showcase.frame(f); return window.showcase.state(); }, frame);
    // The hands rest where a desktop rests them, before and below the eyes, so that the eyes are in neither.
    const eye = config.walk.eyeHeightM;
    const hands = Object.fromEntries(HAND_NAMES.map((hand) => [hand, handHeld(hand, [0, eye, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM })]));
    const walk = { tick: 0, hands, move: { forward: 1 } };
    const apartOf = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const read = config.messages.readDistanceM;
    const perM = size.width / 2 / Math.tan((config.formats.captureFovDegrees * Math.PI) / 360);

    const records = [];
    /** He stands and looks at the middle of a line of words, the rig turned and the head tilted to it, and the frame is read back. `base` is the inputs up to `stopTick`, `was` the state there. */
    const lookAndRead = async (id, text, base, stopTick, was, held = { hands }) => {
      // There he stops and looks at the middle of the line: the rig turns, the head tilts.
      const wordsOf = (s) => s.slots[HANDS].messages.find((m) => m.id === id);
      const at = wordsOf(was).at;
      const eyes = was.walker.head.p;
      const turnDeg = headingOf(at[0] - eyes[0], at[2] - eyes[2]) - lookOf(was.walker.head.q).yawDeg;
      const tilt = Math.atan2(at[1] - eyes[1], Math.hypot(at[0] - eyes[0], at[2] - eyes[2])) * DEG;
      const head = { p: [0, eye, 0], q: turnOf(0, tilt) };
      const looks = [...base, { tick: stopTick, ...held, head, turnDeg }, { tick: stopTick + 1, ...held, head }];
      await load(looks);
      const got = await drawn(frameOf(stopTick + 1) + 1);
      const state = got.state;
      const far = apartOf(state.walker.head.p, wordsOf(state).at);
      expect(wordsOf(state).showing).toBe(true);
      expect(wordsOf(state).at).toEqual(at);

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

      // The pixels. The grey stand-ins and the sky are without colour: a pixel of a letter is warm, redder than blue.
      const rgb = Buffer.from(got.pixels.base64, 'base64');
      // The frame is kept, unmarked, whether the reading holds or not.
      writeOut(out(`${id}.png`), encodePng(rgb, size.width, size.height));
      expect([got.pixels.width, got.pixels.height]).toEqual([size.width, size.height]);
      const px = (x, y) => { const i = (y * size.width + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
      const box = { x0: Math.max(0, Math.floor(cx - halfPx - 2 * capitalPx)), x1: Math.min(size.width - 1, Math.ceil(cx + halfPx + 2 * capitalPx)), y0: Math.max(0, Math.floor(cy - 3 * capitalPx)), y1: Math.min(size.height - 1, Math.ceil(cy + 3 * capitalPx)) };
      let warmest = 0;
      for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) { const [r, , b] = px(x, y); warmest = Math.max(warmest, r - b); }
      expect(warmest, `${id}: no warm pixel where the state has the line`).toBeGreaterThan(0);
      const letters = [];
      const ground = [];
      let [left, right, top, low] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) {
        const [r, g, b] = px(x, y);
        if (r - b > warmest / 2) {
          letters.push(bright(r, g, b));
          [left, right, top, low] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(low, y)];
        } else if (Math.abs(x - cx) > halfPx + capitalPx || Math.abs(y - cy) > 2 * capitalPx) ground.push(bright(r, g, b));
      }
      // Drawn from end to end where the state has the line: the first and the last letter are there, and no letter beyond.
      expect(Math.abs(left - (cx - halfPx)), `${id}: the first letter`).toBeLessThan(capitalPx);
      expect(Math.abs(right - (cx + halfPx)), `${id}: the last letter`).toBeLessThan(capitalPx);
      // As high as the engine's key gives: a capital and the tall small letters, and no more than twice a capital.
      const highPx = low - top + 1;
      expect(highPx, `${id}: the height of the letters`).toBeGreaterThanOrEqual(Math.floor(capitalPx));
      expect(highPx).toBeLessThan(2 * capitalPx);
      expect(Math.abs((top + low) / 2 - cy)).toBeLessThan(capitalPx);
      // Brighter than the ground they float before.
      expect(ground.length).toBeGreaterThan(0);
      const [lettersAre, groundIs] = [middle(letters), middle(ground)];
      expect(lettersAre, `${id}: letters ${lettersAre} on ground ${groundIs}`).toBeGreaterThan(groundIs);
      const record = {
        message: id, text, tick: state.tick, eyes: state.walker.head.p, at, distanceM: far, letterHeightM: letterM,
        capitalPx, lettersHighPx: highPx, lineFromPx: left, lineToPx: right, lettersBrightness: lettersAre, groundBrightness: groundIs,
        groundDarkest: Math.min(...ground), groundBrightest: Math.max(...ground), contrast: (lettersAre + 0.05) / (groundIs + 0.05), still: `${id}.png`,
      };
      return record;
    };

    for (const item of config.messages.items) {
      const id = `${item.thing}.take`;
      // He walks ahead from the boat until the words are at reading distance from his eyes.
      expect((await load([walk])).presetBuilt).toBe(true);
      let frame = 0;
      let state = await stateAt(frame);
      const wordsOf = (s) => s.slots[HANDS].messages.find((m) => m.id === id);
      expect(wordsOf(state).showing, id).toBe(true);
      expect(wordsOf(state).text).toBe(item.take);
      expect(apartOf(state.walker.head.p, wordsOf(state).at), `${id} at the start`).toBeGreaterThan(read);
      let step = 0;
      const bound = frameOf(config.clock.tickHz * config.messages.returnSeconds);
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
    }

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
      let state = await stateAt(0);
      const bound = config.clock.tickHz * config.messages.returnSeconds;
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
      while (!wordsOf(state).showing && state.tick < until) state = await stateAtTick(state.tick + 1);
      expect(wordsOf(state).showing, id).toBe(true);
      expect(wordsOf(state).text).toBe(item.dropped);
      // Above the thing where it lies, and nowhere beside it.
      const lies = state.slots[HANDS].things[tool.id].pose.p;
      expect(wordsOf(state).at[1]).toBeGreaterThan(lies[1]);
      expect([wordsOf(state).at[0], wordsOf(state).at[2]]).toEqual([lies[0], lies[2]]);
      records.push(await lookAndRead(id, item.dropped, base, state.tick + 1, state, held));
    }
    // The brightest and the darkest place a start message floats in, of those read here.
    const byGround = [...records].sort((a, b) => a.groundBrightness - b.groundBrightness);
    writeOut(out('reading.json'), `${JSON.stringify({ view: 'desktop', format: size, widthOfViewDegrees: config.formats.captureFovDegrees, readDistanceM: read, letterHeightM: config.engine.wordsLetterHeightM, darkestPlace: byGround[0].message, brightestPlace: byGround.at(-1).message, emulator: 'not read: the page draws nothing into a headset session yet', messages: records }, null, 2)}\n`);
    expect(records.length).toBe(2 * config.messages.items.length);
    expect(said).toEqual([]);
  }, TEST_MS);
});
