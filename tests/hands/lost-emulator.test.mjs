// The thing let go out of reach in the headset emulator (kit/03-METHOD.md, Words in the world, the verification
// test: "in the emulator with the Quest 3 profile, a scripted run: pick up, drop near, drop far, drop out of
// reach, ..."). The fourth piece of that run in a session, after the pick-up that tests/hands/page.test.mjs
// holds and the two drops of tests/hands/dropped-emulator.test.mjs.
// On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by the browser's
// driver: a session is entered, the stick of the other hand walks the walker to the dock, each controller takes
// its thing by a squeeze. Then the controller of the first thing of messages.items is held over the nearest
// place about him where no floor lies (found by code from the ground of the world as the page makes it) and its
// squeeze is let go: the thing is out of reach. It has no place and the page's drawer draws it no more; no
// words show for it in any tick, and the drawer draws no line of it (config, messages.note: "A thing that
// cannot be reached gets no dropped words"); the thing in the other hand stays there. After
// messages.returnSeconds, no tick sooner and none later, it is back where its returnsTo says, drawn again,
// still without words; and a hand held there closes on it and has it: nobody is stuck.
// Read from the page's state and from the drawer's own lists (info().scene), never from a picture: this file
// draws its page small.
// NOT held here: the second thing of messages.items, the things that come back to the ground or to a hand
// (the disc, the idol), and the reading of the lines as pictures in the brightest and the darkest place. The
// walker who arrives at the shut way without a thing is held by tests/hands/arrive-emulator.test.mjs, the
// stone disc set down while he cuts beside it by tests/hands/disc-emulator.test.mjs.
// The same loss at a desktop, with no device and no session: tests/hands/desk-run.test.mjs.
// The test hands the page's display frames out itself, as tests/hands/page.test.mjs does: a frame is asked
// after each change of the emulator and the page says that the device read it. It waits for that frame itself,
// never for a time. A page whose graphics context the machine lost is taken once more, and no third time
// (tests/hands/once-more.mjs).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { floorAt, makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { partOf } from '../../src/hands/draw.ts';
import { HANDS, buildOf } from '../../src/hands/numbers.ts';
import { bodyOf, gripPoint, ridePoint, ridePose } from '../../src/hands/places.ts';
import { Walk, inRig, sources, ticksUntil } from '../../src/hands/testing.ts';
import { glideTicks } from './glide.mjs';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-lost', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 600000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** In how many ways about him the floor's end is looked for: the file's own number, none of the world's. */
const WAYS = 16;
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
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
  while (s.walker.table.at !== to && s.tick < most) {
    window.showcase.step(1);
    s = window.showcase.state();
  }
  return s;
}, [place, bound]);


/**
 * The page's clock stepped a tick at a time for as long as the table has a thing at a place, or to the bound of
 * ticks. One question to the page: no frame is drawn between two ticks. Given back: the state at that tick, and
 * in how many of the ticks stepped with the thing still at that place a line of the thing showed.
 */
const stepWhileAt = (page, slot, thing, place, bound) => page.evaluate(([name, id, at, most]) => {
  let s = window.showcase.state();
  let worded = 0;
  while (s.walker.table.tools[id] === at && s.tick < most) {
    window.showcase.step(1);
    s = window.showcase.state();
    if (s.walker.table.tools[id] === at && s.slots[name].messages.some((m) => m.thing === id && m.showing)) worded += 1;
  }
  return { s, worded };
}, [slot, thing, place, bound]);

describe('a thing let go out of reach in a session of the headset emulator', () => {
  it('has no place, is not drawn and gets no words, and is back where its returnsTo says after messages.returnSeconds, drawn again, where a hand takes it', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    // The world as the page makes it, every folder's systems gathered (src/capture/walked.ts): its ground is the
    // ground the page's hands ask when a hand opens. The hands' own test world has a floor of its own making.
    const real = makeWorld(sources, gatherSystems());
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const item = config.messages.items[0];
    const tool = tools.find((t) => t.id === item.thing);
    expect(tool, 'the first thing of messages.items is a thing he must carry').toBeDefined();
    const side = sideOfHand(handOf(tool));
    const id = `${item.thing}.dropped`;
    const backTicks = ticksUntil(node.world, config.messages.returnSeconds);
    const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    /** A pose as plain numbers, a zero written one way. */
    const flat = (pose) => [...pose.p, ...pose.q].map((v) => v + 0);
    const onPage = async (opened) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      const said = [];
      page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }).toString()}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
      await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); });
      const state = () => page.evaluate(() => window.showcase.state());
      const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
      const info = () => page.evaluate(() => window.showcase.info());
      // From here on the test hands out the page's display frames.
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
      /** The ids of the lines the page's drawer drew in the session's newest frame. */
      const drawnIds = async () => (await info()).scene.wordsDrawn.map((line) => line.id);
      const placeOf = (s, t) => s.walker.table.tools[t.id];
      const wordsOf = (s, which) => s.slots[HANDS].messages.find((m) => m.id === which);
      const stick = (c, x, y) => page.evaluate(([which, ax, ay]) => window.emulator.controllers[which].updateAxes('thumbstick', ax, ay), [c, x, y]);
      const put = (at) => page.evaluate((to) => { for (const c of Object.keys(to)) window.emulator.controllers[c].position.set(to[c][0], to[c][1], to[c][2]); }, at);
      const squeeze = (list, value) => page.evaluate(([cs, v]) => { for (const c of cs) window.emulator.controllers[c].updateButtonValue('squeeze', v); }, [list, value]);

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
      let s = await state();

      // The pick-up, as tests/hands/page.test.mjs holds it: the stick walks him from the boat to the dock, each
      // controller is held at its thing, a squeeze takes it.
      if (glideTicks(config) > 0) { await step(glideTicks(config)); s = await state(); }
      const foundIn = tools[0].foundIn;
      const walkBound = glideTicks(config) + config.clock.tickHz * config.messages.returnSeconds;
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      s = await stepUntilAt(page, foundIn, walkBound);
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
      for (const t of tools) expect(placeOf(s, t), t.id).toBe('hand');
      expect(wordsOf(s, id).showing, `${id} while the thing is in his hand`).toBe(false);
      /** The parts the page's drawer has in its list, as stand-ins or as built models, in the session's newest frame. */
      const partsDrawn = async () => { const { scene } = await info(); return [...scene.modelParts, ...scene.standInParts]; };
      /** The lines of the thing that show in a state, and the lines of it the drawer drew in the newest frame. */
      const showing = (state_) => state_.slots[HANDS].messages.filter((m) => m.thing === tool.id && m.showing).map((m) => m.id);
      const linesDrawn = async () => (await drawnIds()).filter((line) => line.startsWith(`${tool.id}.`));
      await seen();
      expect(await partsDrawn(), `${tool.id} is drawn while it is in his hand`).toContain(partOf(tool.id));

      // The line that told him to take it goes on going where it stood, as the fade of the words has it. It is let
      // go to its end first, so that a line of the thing in the drawer's list after the loss came by the loss.
      const going = (state_) => state_.slots[HANDS].messages.filter((m) => m.thing === tool.id && (m.showing || m.goesInTicks !== null)).map((m) => m.id);
      for (let waited = 0; going(s).length > 0 && waited < ticksUntil(node.world, config.messages.dropSeconds); waited += 1) { await step(1); s = await state(); }
      expect(going(s), `the lines of ${tool.id} that still go, messages.dropSeconds after it was taken at the most`).toEqual([]);
      expect(placeOf(s, tool), 'held while its line went').toBe('hand');
      await seen();
      expect(await linesDrawn(), 'no line of it is drawn while he holds it').toEqual([]);

      // Out of reach: the nearest place about him where no floor lies, looked for ring by ring from his feet, half
      // a body's width a ring, within messages.dropFarM. The controller of the thing is held over it, a reach
      // and a reach above the floor he stands on, and its squeeze is let go. The other hand keeps its thing.
      const feet = s.walker.feet;
      const ring = config.walk.bodyWidthM / 2;
      let over = null;
      for (let r = ring; over === null && r <= config.messages.dropFarM; r += ring) {
        for (let k = 0; over === null && k < WAYS; k += 1) {
          const [x, z] = [feet[0] + Math.sin((2 * Math.PI * k) / WAYS) * r, feet[2] + Math.cos((2 * Math.PI * k) / WAYS) * r];
          if (floorAt(real.ground, x, z) === null) over = [x, feet[1] + n.reachM * 2, z];
        }
      }
      expect(over, `a place over no floor within messages.dropFarM of his feet at ${feet}`).not.toBeNull();
      await put({ [side]: inRig(s, over).p });
      await seen();
      await step(1);
      s = await state();
      expect(placeOf(s, tool), 'carried over the place where no floor lies').toBe('hand');
      const held = s.tick;
      await squeeze([side], 0);
      await seen();
      ({ s } = await stepWhileAt(page, HANDS, tool.id, 'hand', held + config.clock.tickHz));
      expect(placeOf(s, tool), `${tool.id} let go over no floor, ${onPlan(over, feet)} m from his feet`).toBe('lost');
      const lostAt = s.tick;
      expect(s.slots[HANDS].things[tool.id].pose, 'it has no place').toBeNull();
      for (const t of tools) if (t !== tool) expect(placeOf(s, t), `${t.id} stays in its hand`).toBe('hand');
      expect(showing(s), 'its lines at once').toEqual([]);
      // The hand goes back to where it was held. The session's next frame: the drawer draws no such thing and
      // no line of it.
      await put({ [side]: rest[side] });
      await seen();
      expect(await partsDrawn(), `${tool.id} out of reach is not drawn`).not.toContain(partOf(tool.id));
      expect(await linesDrawn()).toEqual([]);

      // Back after messages.returnSeconds, no tick sooner and none later, where its returnsTo says; no line of
      // it showed in any tick between.
      const gone = await stepWhileAt(page, HANDS, tool.id, 'lost', lostAt + backTicks + config.clock.tickHz);
      s = gone.s;
      expect(placeOf(s, tool), `${tool.id} after messages.returnSeconds`).toBe(tool.returnPlace);
      expect(s.tick - lostAt, 'the ticks it was out of reach').toBe(backTicks);
      expect(gone.worded, 'the ticks in which a line of it showed while it was out of reach').toBe(0);
      expect(showing(s), 'its lines when it is back').toEqual([]);
      expect(wordsOf(s, id).showing, `${id} when it is back`).toBe(false);
      expect(flat(s.slots[HANDS].things[tool.id].pose), 'it is where it rides on him').toEqual(flat(ridePose(node.world, tool, bodyOf(s.walker))));
      for (const t of tools) if (t !== tool) expect(placeOf(s, t), `${t.id} is still in its hand`).toBe('hand');
      await seen();
      expect(await partsDrawn(), `${tool.id} is drawn again`).toContain(partOf(tool.id));
      expect(await linesDrawn()).toEqual([]);
      const back = { tick: s.tick, place: placeOf(s, tool), at: s.slots[HANDS].things[tool.id].pose.p };

      // Nobody is stuck: the hand held where it rides closes on it and has it.
      await put({ [side]: inRig(s, ridePoint(node.world, tool, bodyOf(s.walker))).p });
      await seen();
      await step(1);
      s = await state();
      const closed = s.tick;
      await squeeze([side], 1);
      await seen();
      ({ s } = await stepWhileAt(page, HANDS, tool.id, tool.returnPlace, closed + config.clock.tickHz));
      expect(placeOf(s, tool), `${tool.id} taken from where it rides`).toBe('hand');
      for (const t of tools) expect(placeOf(s, t), `${t.id} is with him`).toBe('hand');

      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      writeOut(out('lost-emulator.json'), `${JSON.stringify({ view: 'headset emulator', thing: tool.id, returnTicks: backTicks, over, fromFeetM: onPlan(over, feet), lostAtTick: lostAt, back, takenAtTick: s.tick }, null, 2)}\n`);
      expect(said).toEqual([]);
    };

    await onceMore(async (before) => {
      for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
      if (!launched?.browser.isConnected()) launched = await launchBrowser();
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
