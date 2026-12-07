// The hands on the site as it is built, with every folder's system beside them: the walker steps off the boat on
// the real floor of the landing, each hand closes on the tool that waits there, and the state of the page says
// the tools are in the hands; put to their places and let go, they ride. The page is driven by a take, the way
// a film is: inputs by tick, never wall time. The test builds the site into out/work/ itself, so it never reads
// a stale dist/. It fails on a broken copy of what it guards: a taking that the hands do not report.
// A second test does the same with no take at all: by the keys and the mouse of a desktop, as a visitor has them
// (src/capture/desktop.ts), stepped a tick at a time. It also fails where a desktop hand cannot reach a tool or
// the place where it rides.
// A third does it in the headset emulator (iwer, a dev dependency, put into the page by the browser's driver before
// the page's own code runs, as tests/core/page.test.mjs does): the stick walks, each controller is held at its
// tool, a squeeze closes the hand, and let go at the riding place it opens. A session draws the world into each
// eye at every frame of the display, and on a machine that draws by its processor alone such a frame takes long
// and holds every question to the page back behind it. So this test hands the frames out itself, as the others
// hand out the ticks: the page's display frames wait until the test asks for one, and the test asks for one
// after each change of the emulator and reads from the page that the device read it. It waits for that frame
// itself, never for a time, and it draws no frame that it does not read. Where the machine loses the page's
// graphics context under it, that test is run once more on a fresh page, and no third time (the note beside it).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { HANDS, buildOf } from '../../src/hands/numbers.ts';
import { apart, bodyOf, gripPoint, ridePoint } from '../../src/hands/places.ts';
import { Walk, inRig } from '../../src/hands/testing.ts';
import { glideTicks } from './glide.mjs';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands', 'dist');
/**
 * How long the build, or the one test, may take in all: the file's own bound, no number of the world. It stood at
 * 240,000 ms and stands at 600,000 ms since Dec 6, 2026 (the lead's note of that day, 5:13 PM MT), as the bound of
 * tests/hands/emulator.test.mjs beside it does. Why: on the builder's machine, alone, the test in the headset
 * emulator took about 28 s and the whole file about 52 s; inside a whole run of the tests it took 44 s. Its
 * seven frames of a session, drawn by the processor alone, are three quarters of that, and a slower machine
 * stretches them all alike. On the lead's machine in a slow hour the build and the two tests before it took
 * about 253 s where they take about 22 s here, eleven times as long; at that rate this test needs about 310 s
 * and fell at 240 s with no assertion failed. A bound is not a measure of the hands: it only says when a run is
 * taken to hang. The format is not set inside the session: for an hour of that day this file did so, to draw
 * the session's frames small (about 28 s to about 24 s here). On the lead's machine the session's next frame
 * then failed inside the emulator's own frame, with a null read where it reads the context's clear colour (the
 * lead's note of 5:55 PM MT; a context that is lost gives null there; not seen on the builder's machine). It
 * was taken out again, so that this test does in the session what it did before, and only the bound differs.
 */
const TEST_MS = 600000;
/**
 * The page of a test that reads the state alone and never the picture is opened this many times smaller each way
 * than the preview's, and its format is set as small (`setFormat`): a frame under a look is slow where the
 * processor alone draws it, and what the state says does not hang on how large the picture is. Where no frame is
 * needed the state is reached by `step`. The file's own, no number of the world.
 */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };

/**
 * The walk of a device to a place of the table: the page's clock is stepped a tick at a time, by the device's
 * input as it stands, until the table has the walker there or the bound of ticks is reached, and the state at
 * that tick is given back. It is one question to the page, so no frame is drawn between two ticks: the state is
 * all that is read on the way (the lead's word of Dec 3, 2026, 3:50 PM MT). The ticks are the same ticks as a
 * walk asked one tick at a time.
 */
const stepUntilAt = (page, place, bound) => page.evaluate(([to, most]) => {
  let s = window.showcase.state();
  while (s.walker.table.at !== to && s.tick < most) {
    window.showcase.step(1);
    s = window.showcase.state();
  }
  return s;
}, [place, bound]);
let server;
let launched;
/** The context of the page a test has open: closed when the test ends. */
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

// A page is closed when its test ends (the engine's builder, on the lead's mail of Dec 6, 2026, 10:46 PM MT): each
// page of this file holds the whole world in the browser's graphics process, and kept to the file's end the
// three lay there together. The numbers measured before and after stand in src/core/REPORT.md.
afterEach(async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
}, TEST_MS);

afterAll(async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

/**
 * Makes ready for a page of the headset emulator's test: the pages opened before it are closed, and a browser that
 * is gone is started again. The two tests before it are ended by then and read their pages no more; a page left
 * open keeps its graphics context beside the session's (STATED: one thing less on the machine's graphics side; not
 * MEASURED to be what loses a context).
 */
const readyAnew = async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  if (!launched?.browser.isConnected()) launched = await launchBrowser();
};

/**
 * Whether a page's graphics context is lost, asked of the page's own canvas, and how many frames of the session the
 * device has read by then. Null where the page answers no more.
 */
const lostOn = (page) => page.evaluate(() => {
  const lost = window.contextLost === true || [...document.querySelectorAll('canvas')].some((canvas) => {
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return Boolean(gl && gl.isContextLost());
  });
  let frames = null;
  try { frames = window.showcase.info().world.device.frames; } catch { frames = null; }
  return { lost, frames };
}).catch(() => null);

describe('the hands on the built page', () => {
  it('take the machete and the lantern at the dock and put them where they ride, in the state the page gives', async () => {
    const node = new Walk();
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    expect(tools.length).toBeGreaterThan(1);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    expect(new Set(tools.map(handOf)).size).toBe(tools.length);

    const opened = await openPage(launched.browser, small);
    contexts.push(opened.context);
    opened.context.setDefaultTimeout(TEST_MS);
    const { page } = opened;
    const said = [];
    page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
    await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world' }).toString()}`, { waitUntil: 'load' });
    // Asked of the page, never slept for: the page says when it is ready.
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    const info = await page.evaluate(() => window.showcase.ready);
    expect(info.scene.name).toBe('world');
    // The one frame this test asks for is drawn small: what the state says does not hang on how large the picture is.
    await page.evaluate((format) => window.showcase.setFormat(format), small);

    const load = (inputs) => page.evaluate((take) => window.showcase.loadTake(take), { preset: 'start', seed: config.seed, inputs });
    /** The frame that holds a tick, or the first frame after it, and the tick that frame is drawn at. */
    const ticksPerFrame = config.clock.tickHz / config.clock.captureFps;
    expect(Number.isInteger(ticksPerFrame)).toBe(true);
    const frameOf = (tick) => Math.ceil(tick / ticksPerFrame);
    const tickOf = (frame) => frame * ticksPerFrame;
    /**
     * The state of the loaded take at the tick of the frame that holds a tick: the clock is stepped there by the
     * take's own inputs and no frame is drawn, since the state is all that is read (the lead's word of Dec 3, 2026,
     * 3:50 PM MT). The take is made anew at each load, so a tick is only ever ahead.
     */
    const at = async (tick) => {
      const to = tickOf(frameOf(tick));
      const now = (await page.evaluate(() => window.showcase.state())).tick;
      expect(to).toBeGreaterThanOrEqual(now);
      if (to > now) await page.evaluate((ticks) => window.showcase.step(ticks), to - now);
      const state = await page.evaluate(() => window.showcase.state());
      expect(state.tick).toBe(to);
      return state;
    };
    /** The same, as a film has it: the frame is drawn, and the state is read after it. */
    const drawnAt = (tick) => page.evaluate(async (frame) => { await window.showcase.frame(frame); return window.showcase.state(); }, frameOf(tick));
    const placeOf = (state, tool) => state.walker.table.tools[tool.id];

    // The walker stands in the boat until it lies at the dock (from tick 0 where no glide is built), then walks
    // ahead from it until the table has him where the tools are found.
    const start = tickOf(frameOf(glideTicks(config)));
    const walk = { tick: start, move: { forward: 1 } };
    const loaded = await load([walk]);
    expect(loaded.presetBuilt).toBe(true);
    const foundIn = tools[0].foundIn;
    for (const tool of tools) expect(tool.foundIn).toBe(foundIn);
    let state = await at(start);
    expect(state.walker.table.at).not.toBe(foundIn);
    for (const tool of tools) expect(placeOf(state, tool)).toBe('found');
    const bound = start + config.clock.tickHz * config.messages.returnSeconds;
    while (state.walker.table.at !== foundIn && state.tick < bound) state = await at(state.tick + 1);
    expect(state.walker.table.at).toBe(foundIn);

    // He stands; each hand goes to its tool and closes on it.
    const stand = { tick: state.tick + 1 };
    await load([walk, stand]);
    state = await at(stand.tick + 1);
    const stood = state.walker.feet;
    const handsAt = (point) => Object.fromEntries(tools.map((tool) => [handOf(tool), inRig(state, point(tool))]));
    const all = (closed) => Object.fromEntries(tools.map((tool) => [handOf(tool), closed]));
    const take = { tick: state.tick + 1, hands: handsAt((tool) => gripPoint(node.world, tool, state.slots[HANDS].things[tool.id].pose)), grip: all(true) };
    await load([walk, stand, take]);
    state = await at(take.tick + 1);
    expect(state.walker.feet).toEqual(stood);
    for (const tool of tools) {
      expect(placeOf(state, tool), tool.id).toBe('hand');
      expect(state.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(tool.id);
      expect(state.slots[HANDS].things[tool.id].place, tool.id).toBe('hand');
    }

    // Each hand carries its tool to where it rides and opens there.
    const carry = { tick: state.tick + 1, hands: handsAt((tool) => ridePoint(node.world, tool, bodyOf(state.walker))), grip: all(true) };
    const open = { ...carry, tick: carry.tick + 2, grip: all(false) };
    await load([walk, stand, take, carry, open]);
    state = await at(open.tick + 1);
    for (const tool of tools) {
      expect(placeOf(state, tool), tool.id).toBe('rides');
      expect(state.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(null);
    }
    // The same take, loaded again and drawn as a film draws it, one frame, comes to the same state.
    await load([walk, stand, take, carry, open]);
    expect(await drawnAt(open.tick + 1)).toEqual(state);
    expect(said).toEqual([]);
  }, TEST_MS);
  it('are taken and put away by the mouse and the keys of a desktop alone: W walks to the dock, the mouse turns to the post, E and Q aim a hand, the wheel reaches, a press closes and opens', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    const E = config.engine;
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    const size = config.formats.preview;

    const opened = await openPage(launched.browser, size);
    contexts.push(opened.context);
    opened.context.setDefaultTimeout(TEST_MS);
    const { page } = opened;
    const said = [];
    page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
    await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'desktop' }).toString()}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    await page.evaluate((format) => window.showcase.setFormat(format), size);
    const info = await page.evaluate(() => window.showcase.info());
    expect(info.world.device.name).toBe('desktop');
    const state = () => page.evaluate(() => window.showcase.state());
    const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
    const placeOf = (s, tool) => s.walker.table.tools[tool.id];

    // The device as the test follows it: where the mouse is on the page, and each hand's aim and reach, by the
    // device's own arithmetic (src/capture/desktop.ts). The mouse never leaves the picture.
    const [k, limit] = [E.desktopMouseDegreesPerPixel, E.desktopPitchLimitDegrees];
    const KEYS = { main: 'KeyE', other: 'KeyQ' };
    const BUTTONS = { main: 'left', other: 'right' };
    const mouse = { x: 0, y: 0 };
    /** How far the head is tilted up, in pixels of the mouse: the view's tilt, which each hand's own aim is added to. */
    let lookPx = 0;
    const moveTo = async (x, y) => {
      expect(x >= 0 && x < size.width && y >= 0 && y < size.height, `the mouse stays on the picture (${x}, ${y})`).toBe(true);
      await page.mouse.move(x, y);
      [mouse.x, mouse.y] = [x, y];
    };
    /** Moves the mouse with a hand's key held: the hand's aim follows, and the view stays. */
    const aimBy = async (hand, x, y) => {
      await page.keyboard.down(KEYS[hand]);
      await moveTo(x, y);
      await page.keyboard.up(KEYS[hand]);
    };
    /** Brings the mouse to a point of the picture with a hand's key held, so that no view turns, and then both hands back to rest with R. */
    const fresh = async (x, y) => {
      await aimBy('main', x, y);
      await page.keyboard.press('KeyR');
    };
    const middle = [Math.round(size.width / 2), Math.round(size.height / 2)];

    await fresh(middle[0], middle[1]);

    // He stands in the boat until it lies at the dock; then W walks ahead from it until the table has the walker
    // where the tools are found.
    const foundIn = tools[0].foundIn;
    if (glideTicks(config) > 0) await step(glideTicks(config));
    let s = await state();
    expect(s.walker.table.at).not.toBe(foundIn);
    const bound = glideTicks(config) + config.clock.tickHz * config.messages.returnSeconds;
    await page.keyboard.down('KeyW');
    s = await stepUntilAt(page, foundIn, bound);
    await page.keyboard.up('KeyW');
    await step(1);
    s = await state();
    expect(s.walker.table.at).toBe(foundIn);
    for (const tool of tools) expect(placeOf(s, tool)).toBe('found');
    const stood = s.walker.feet;

    // The mouse turns the walker to face the middle of the tools. A turn wider than the picture is made in
    // sweeps: the mouse goes back with a hand's key held, which turns no view.
    const gripOf = (tool) => gripPoint(node.world, tool, s.slots[HANDS].things[tool.id].pose);
    const mid = tools.map(gripOf).reduce((a, b) => [a[0] + b[0] / tools.length, a[1] + b[1] / tools.length, a[2] + b[2] / tools.length], [0, 0, 0]);
    const toMid = inRig(s, mid).p;
    let leftPx = Math.round((-Math.atan2(-toMid[0], -toMid[2]) * 180) / Math.PI / k);
    while (leftPx !== 0) {
      const room = leftPx > 0 ? size.width - 1 - mouse.x : -mouse.x;
      const go = leftPx > 0 ? Math.min(leftPx, room) : Math.max(leftPx, room);
      if (go === 0) { await aimBy('main', leftPx > 0 ? 0 : size.width - 1, mouse.y); continue; }
      await moveTo(mouse.x + go, mouse.y);
      leftPx -= go;
    }
    await fresh(middle[0], middle[1]);
    await step(1);
    s = await state();
    expect(s.walker.feet).toEqual(stood);
    const facing = inRig(s, mid).p;
    expect(Math.abs(Math.atan2(-facing[0], -facing[2]) * 180 / Math.PI)).toBeLessThan(1);

    // The hold of a desktop hand that comes nearest a point of the world: searched over what the mouse and the
    // wheel can give (whole pixels, whole steps of the wheel), with the engine's own sum of a hand's place.
    const restKeys = { desktopHandSideM: E.desktopHandSideM, desktopHandDownM: E.desktopHandDownM, desktopHandNearM: E.desktopHandNearM };
    const wheelSteps = Math.round((E.desktopHandFarM - E.desktopHandNearM) / E.desktopHandWheelStepM);
    const nearestHold = (hand, point) => {
      const head = inRig(s, s.walker.head.p).p;
      const target = inRig(s, point).p;
      let best = null;
      const pxLimit = Math.floor(limit / k);
      const coarse = 8;
      const tryAt = (yawPx, pitchPx, clicks) => {
        const hold = { yawDeg: yawPx * k, pitchDeg: pitchPx * k, reachM: E.desktopHandNearM + clicks * E.desktopHandWheelStepM };
        const gap = apart(handHeld(hand, head, 0, restKeys, hold).p, target);
        if (best === null || gap < best.gap) best = { yawPx, pitchPx, clicks, gap };
      };
      for (let yawPx = -pxLimit; yawPx <= pxLimit; yawPx += coarse) for (let pitchPx = -pxLimit; pitchPx <= pxLimit; pitchPx += coarse) for (let clicks = 0; clicks <= wheelSteps; clicks += 1) tryAt(yawPx, pitchPx, clicks);
      return best;
    };
    /**
     * Holds each hand as asked, by the mouse and the wheel alone. The head is tilted to the first hold's tilt
     * with no key held (the view's tilt carries both hands); then, from rest, each hand is aimed with its key
     * held and reached by the wheel. Before each part the mouse is brought to where the part has room.
     */
    const holdAll = async (holds) => {
      const look = holds[0].hold.pitchPx;
      // A tilt taller than the picture is made in sweeps, as the turn is.
      for (let tilt = lookPx - look; tilt !== 0;) {
        const go = Math.sign(tilt) * Math.min(Math.abs(tilt), size.height - 1);
        await fresh(mouse.x, go > 0 ? 0 : size.height - 1);
        await moveTo(mouse.x, mouse.y + go);
        tilt -= go;
      }
      lookPx = look;
      // A move of the mouse to the right aims a hand to the right, and down aims it down: against the hold's own signs.
      const moves = holds.map(({ hold }) => [-hold.yawPx, -(hold.pitchPx - look)]);
      const startOf = (axis, room) => {
        let [at, low, high] = [0, 0, 0];
        for (const move of moves) { at += move[axis]; low = Math.min(low, at); high = Math.max(high, at); }
        expect(high - low, 'the aims of both hands fit on the picture').toBeLessThan(room);
        return -low + Math.floor((room - 1 - (high - low)) / 2);
      };
      await fresh(startOf(0, size.width), startOf(1, size.height));
      for (const [i, { hand, hold }] of holds.entries()) {
        await aimBy(hand, mouse.x + moves[i][0], mouse.y + moves[i][1]);
        // The wheel reaches the hand that was aimed last: this one. Away from the walker is farther out.
        for (let c = 0; c < hold.clicks; c += 1) await page.mouse.wheel(0, -1);
      }
    };
    const press = async (hand) => { await page.mouse.down({ button: BUTTONS[hand] }); await page.mouse.up({ button: BUTTONS[hand] }); };

    // Each hand is aimed at its tool and reached out to it; a press closes it, and the tool is in the hand.
    const taking = tools.map((tool) => ({ hand: handOf(tool), hold: nearestHold(handOf(tool), gripOf(tool)), tool }));
    for (const { hold, tool } of taking) expect(hold.gap, `a desktop hand reaches the ${tool.name}`).toBeLessThan(n.reachM);
    await holdAll(taking);
    await step(1);
    s = await state();
    for (const tool of tools) {
      expect(apart(s.walker.hands[handOf(tool)].p, gripOf(tool)), tool.id).toBeLessThan(n.reachM);
      expect(placeOf(s, tool), tool.id).toBe('found');
    }
    for (const tool of tools) await press(handOf(tool));
    await step(1);
    s = await state();
    expect(s.walker.feet).toEqual(stood);
    for (const tool of tools) {
      expect(placeOf(s, tool), tool.id).toBe('hand');
      expect(s.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(tool.id);
    }

    // Each hand is aimed down to where its tool rides; the next press opens it, and the tool rides.
    const stowing = tools.map((tool) => ({ hand: handOf(tool), hold: nearestHold(handOf(tool), ridePoint(node.world, tool, bodyOf(s.walker))), tool }));
    for (const { hold, tool } of stowing) expect(hold.gap, `a desktop hand reaches where the ${tool.name} rides`).toBeLessThan(n.stowReachM);
    await holdAll(stowing);
    await step(2);
    s = await state();
    for (const tool of tools) expect(placeOf(s, tool), tool.id).toBe('hand');
    for (const tool of tools) await press(handOf(tool));
    await step(2);
    s = await state();
    for (const tool of tools) {
      expect(placeOf(s, tool), tool.id).toBe('rides');
      expect(s.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(null);
    }
    expect((await page.evaluate(() => window.showcase.info())).world.device.used).toBe(true);
    expect(said).toEqual([]);
  }, TEST_MS);
  it('are taken and put away in the headset emulator: the stick walks to the dock, each controller is held at its tool, a squeeze takes it, and let go where it rides it is put away', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    /** The emulator's controller of a hand: the main hand's is on the side src/capture/hand-side.ts names. */
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);

    /** The whole test on one page of its own, from the page's opening to the leaving of the session. */
    const onPage = async (opened) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      const said = [];
      page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }).toString()}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
      // The page notes a graphics context that is lost, for `lostOn`.
      await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
      const state = () => page.evaluate(() => window.showcase.state());
      const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
      const device = async () => (await page.evaluate(() => window.showcase.info())).world.device;
      // From here on the test hands out the page's display frames: a frame that the page or the emulator asks for
      // waits in a list, and `frame()` runs the list once, as the display would. Nothing is in flight when the
      // emulator is changed, so the one frame asked after a change is a frame that holds the change.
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
      const placeOf = (s, tool) => s.walker.table.tools[tool.id];
      expect(await device()).toMatchObject({ name: 'headset', used: false, inSession: false });

      // A walker of the config's eye height enters the session, the controllers before him.
      const rest = Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
      await page.evaluate(({ eye, at }) => {
        const e = window.emulator;
        e.primaryInputMode = 'controller';
        e.position.set(0, eye, 0);
        for (const side of Object.keys(at)) e.controllers[side].position.set(at[side][0], at[side][1], at[side][2]);
      }, { eye: config.walk.eyeHeightM, at: rest });
      expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
      await seen();
      await step(1);
      let s = await state();
      expect((await device()).used).toBe(true);
      for (const tool of tools) expect(placeOf(s, tool)).toBe('found');

      // He stands in the boat until it lies at the dock; then the stick of the other hand, pushed away, walks ahead
      // from it until the table has the walker where the tools are found.
      if (glideTicks(config) > 0) { await step(glideTicks(config)); s = await state(); }
      const stick = (side, x, y) => page.evaluate(([c, ax, ay]) => window.emulator.controllers[c].updateAxes('thumbstick', ax, ay), [side, x, y]);
      const foundIn = tools[0].foundIn;
      expect(s.walker.table.at).not.toBe(foundIn);
      const bound = glideTicks(config) + config.clock.tickHz * config.messages.returnSeconds;
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      s = await stepUntilAt(page, foundIn, bound);
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      s = await state();
      expect(s.walker.table.at).toBe(foundIn);
      const stood = s.walker.feet;

      // Each controller is held at its tool, in the room's own frame (the rig's). The grip of a controller sits a
      // little off the point the emulator places, so the hand is held to the hands' reach, as a taking is.
      const hold = async (point) => {
        const at = Object.fromEntries(tools.map((tool) => [sideOfHand(handOf(tool)), inRig(s, point(tool)).p]));
        await page.evaluate((to) => { for (const side of Object.keys(to)) window.emulator.controllers[side].position.set(to[side][0], to[side][1], to[side][2]); }, at);
        await seen();
      };
      const squeeze = async (value) => {
        await page.evaluate(([list, v]) => { for (const side of list) window.emulator.controllers[side].updateButtonValue('squeeze', v); }, [tools.map((tool) => sideOfHand(handOf(tool))), value]);
        await seen();
      };
      const gripOf = (tool) => gripPoint(node.world, tool, s.slots[HANDS].things[tool.id].pose);
      await hold(gripOf);
      await step(1);
      s = await state();
      for (const tool of tools) {
        expect(apart(s.walker.hands[handOf(tool)].p, gripOf(tool)), tool.id).toBeLessThan(n.reachM);
        expect(placeOf(s, tool), tool.id).toBe('found');
      }
      // A squeeze past engine.headsetGripClosed01 closes each hand on its tool.
      await squeeze(1);
      await step(1);
      s = await state();
      expect(s.walker.feet).toEqual(stood);
      for (const tool of tools) {
        expect(s.walker.grip[handOf(tool)], tool.id).toBe(true);
        expect(placeOf(s, tool), tool.id).toBe('hand');
        expect(s.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(tool.id);
      }

      // Each hand carries its tool to where it rides; let go there, the tool rides.
      await hold((tool) => ridePoint(node.world, tool, bodyOf(s.walker)));
      await step(2);
      s = await state();
      for (const tool of tools) {
        expect(apart(s.walker.hands[handOf(tool)].p, ridePoint(node.world, tool, bodyOf(s.walker))), tool.id).toBeLessThan(n.stowReachM);
        expect(placeOf(s, tool), tool.id).toBe('hand');
      }
      await squeeze(0);
      await step(2);
      s = await state();
      for (const tool of tools) {
        expect(placeOf(s, tool), tool.id).toBe('rides');
        expect(s.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(null);
      }
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      expect(said).toEqual([]);
    };

    // One fresh page where the machine lost the graphics context under the session, and no third (the lead's note
    // of Dec 6, 2026, 6:49 PM MT; tests/hands/once-more.mjs, the lead's note n2770: a red that the machine made is
    // no red of the work, and no green either). MEASURED on the lead's machine, twice, run alone (2 processors):
    // the fourth frame of the session failed inside the emulator's own frame with `Cannot read properties of null
    // (reading '0')`, where it reads the context's clear colour; a context that is lost gives null there, and
    // MEASURED on the builder's machine a context lost by `WEBGL_lose_context` before that frame fails with the
    // same words at the same place. So a failure of this test is first asked of its page: if the page's context is
    // lost, the failure is named as the engine names it and the test is run once more on a fresh page; lost there
    // too, it fails with those words. Any other failure, an assertion among them, is thrown as it came, at once,
    // and no second page hides it. What is said when a page is taken again goes to the test's output.
    await onceMore(async (before) => {
      await readyAnew();
      const opened = await openPage(launched.browser, small);
      contexts.push(opened.context);
      try {
        await onPage(opened);
      } catch (error) {
        const asked = await lostOn(opened.page);
        if (!asked?.lost) throw error;
        throw new Error(`${MACHINE_ENDS[1]}: page ${before + 1} of 2 at most, after ${asked.frames} frames of the session read by the device. The failure it made: ${String(error?.message ?? error).split('\n')[0]}`, { cause: error });
      }
    }, async () => undefined);
  }, TEST_MS);
});
