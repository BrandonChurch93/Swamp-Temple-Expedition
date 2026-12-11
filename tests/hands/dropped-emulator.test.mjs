// The dropped words in the headset emulator (kit/03-METHOD.md, Words in the world, the verification test: "in the
// emulator with the Quest 3 profile, a scripted run: pick up, drop near, drop far, ..."). The first pieces of that
// run in a session, after the pick-up that tests/hands/page.test.mjs holds: drop near and drop far.
// On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by the browser's
// driver: a session is entered, the stick of the other hand walks the walker to the dock, each controller takes
// its thing by a squeeze. Then the controller of the first thing of messages.items is held low before him and
// its squeeze is let go: the thing lies on the deck. Its dropped words do not show at once; they show when it
// has lain for messages.dropSeconds, above the thing and nowhere beside it, and the page's drawer draws that
// line in the session's next frame. Then the stick walks him on toward the first point of his path that lies
// more than messages.dropFarM from the thing: once he is further than that from it, the same words show once
// more, at messages.readDistanceM from his eyes, hands.build.wordsFarAboveEyesM over the height of his eyes,
// toward the thing; the drawer draws
// that line too. He stops; the far line goes after the ticks its state names and does not come again as he
// walks on, while the line above the thing stays.
// Read from the page's state and from the drawer's own list of the lines it drew (info().scene.wordsDrawn),
// never from a picture: this file draws its page small. How the letters read in the emulator's view is held by
// tests/hands/emulator.test.mjs for the start messages alone.
// NOT held here: the second thing of messages.items, and the reading of the dropped lines as pictures in the
// brightest and the darkest place. The thing let go out of reach is held by tests/hands/lost-emulator.test.mjs,
// the walker who arrives at the shut way without a thing by tests/hands/arrive-emulator.test.mjs, the stone
// disc set down while he cuts beside it by tests/hands/disc-emulator.test.mjs.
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
import { handHeld, lookOf } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { HANDS, buildOf } from '../../src/hands/numbers.ts';
import { apart, gripPoint } from '../../src/hands/places.ts';
import { Walk, inRig, sources } from '../../src/hands/testing.ts';
import { glideTicks } from './glide.mjs';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-dropped', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 600000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
const RAD = Math.PI / 180;
/**
 * The most the far words may stand over his eyes before a lift comes to the lead first (the lead's ruling of
 * Dec 10, 2026, 8:39 PM MT, the deputy's note n3886). The case's own bound, no number of the world.
 */
const LIFT_MOST_M = 0.05;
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
 * The page's clock stepped a tick at a time until a message of the hands shows (or shows no more), or the bound
 * of ticks. One question to the page: no frame is drawn between two ticks. Given back: the state at that tick,
 * and the furthest his eyes went in one tick on the way.
 */
const stepUntilWords = (page, slot, id, showing, bound) => page.evaluate(([name, which, shows, most]) => {
  const of = (s) => s.slots[name].messages.find((m) => m.id === which);
  let s = window.showcase.state();
  let walked = 0;
  while (of(s).showing !== shows && s.tick < most) {
    const before = s.walker.head.p;
    window.showcase.step(1);
    s = window.showcase.state();
    walked = Math.max(walked, Math.hypot(before[0] - s.walker.head.p[0], before[1] - s.walker.head.p[1], before[2] - s.walker.head.p[2]));
  }
  return { s, walked };
}, [slot, id, showing, bound]);

describe('the dropped words in a session of the headset emulator', () => {
  it('show above a thing let go near once it has lain for messages.dropSeconds, and once more at reading distance toward it for a walker gone further than messages.dropFarM, and the drawer draws both lines', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    // How far over his eyes the far words stand: read from the config, and held from 0 to the case's own most.
    const liftM = config.hands.build.wordsFarAboveEyesM;
    expect(liftM, 'hands.build.wordsFarAboveEyesM').toBeGreaterThanOrEqual(0);
    expect(liftM, 'hands.build.wordsFarAboveEyesM: a larger lift comes to the lead first').toBeLessThanOrEqual(LIFT_MOST_M);
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const item = config.messages.items[0];
    const tool = tools.find((t) => t.id === item.thing);
    expect(tool, 'the first thing of messages.items is a thing he must carry').toBeDefined();
    const side = sideOfHand(handOf(tool));
    const id = `${item.thing}.dropped`;
    const farId = `${id}.far`;
    const read = config.messages.readDistanceM;
    const dropTicks = config.clock.tickHz * config.messages.dropSeconds;
    const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    /** Every point of the walker's path, area after area, as the layout has it. */
    const route = sources.layout.areas.flatMap((area) => area.path.map((point) => point.p));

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

      // Drop near: the controller of the thing goes down before him, a reach above the floor and half the reading
      // distance ahead, and its squeeze is let go. The other hand keeps its thing.
      const feet = s.walker.feet;
      const way = lookOf(s.walker.head.q).yawDeg * RAD;
      const down = [feet[0] - Math.sin(way) * (read / 2), feet[1] + n.reachM * 2, feet[2] - Math.cos(way) * (read / 2)];
      await put({ [side]: inRig(s, down).p });
      await seen();
      await step(1);
      s = await state();
      expect(placeOf(s, tool), 'carried to the place before him').toBe('hand');
      const held = s.tick;
      await squeeze([side], 0);
      await seen();
      await step(2);
      s = await state();
      expect(placeOf(s, tool), `${tool.id} let go before him`).toBe('down');
      for (const t of tools) if (t !== tool) expect(placeOf(s, t), `${t.id} stays in its hand`).toBe('hand');
      const lies = s.slots[HANDS].things[tool.id].pose.p;
      expect(onPlan(lies, down), 'it lies under the hand that let it go').toBeLessThan(n.reachM);
      // The hand goes back to where it was held; the thing stays.
      await put({ [side]: rest[side] });
      await seen();
      await step(1);
      s = await state();
      expect(s.slots[HANDS].things[tool.id].pose.p).toEqual(lies);
      // Not at once: only when it has lain for messages.dropSeconds.
      expect(wordsOf(s, id).showing, `${id} at once`).toBe(false);
      expect(wordsOf(s, farId).showing, `${farId} at once`).toBe(false);
      ({ s } = await stepUntilWords(page, HANDS, id, true, held + dropTicks + config.clock.tickHz));
      expect(wordsOf(s, id).showing, id).toBe(true);
      const cameAfter = s.tick - held;
      expect(cameAfter, `${id} came ${cameAfter} ticks after the hand opened`).toBeGreaterThanOrEqual(dropTicks);
      expect(wordsOf(s, id).text).toBe(item.dropped);
      expect(wordsOf(s, id).floats).toBe('above');
      // Above the thing where it lies, and nowhere beside it.
      expect(wordsOf(s, id).at[1]).toBeGreaterThan(lies[1]);
      expect([wordsOf(s, id).at[0], wordsOf(s, id).at[2]]).toEqual([lies[0], lies[2]]);
      expect(wordsOf(s, farId).showing, `${farId} near the thing`).toBe(false);
      // The session's next frame: the drawer draws that line, and no far line.
      await seen();
      const nearDrawn = await drawnIds();
      expect(nearDrawn, 'the lines the drawer drew near the thing').toContain(id);
      expect(nearDrawn).not.toContain(farId);
      const near = { tick: s.tick, cameAfterTicks: cameAfter, lies, at: wordsOf(s, id).at, drawn: nearDrawn };

      // Drop far: the stick walks him toward the first point of his path that lies more than messages.dropFarM
      // from the thing, further along than the thing. The push is turned by what lies between his look and that
      // point; he turns no head. The session reads a side push under engine.headsetStickDeadZone01 as none, so
      // he is aimed anew every second of the walk: where the side part is that small he walks straight on, and
      // the next aim, grown by then, turns him.
      const on = route.find((p) => onPlan(p, lies) > config.messages.dropFarM && onPlan(p, route[0]) > onPlan(lies, route[0]));
      expect(on, farId).toBeDefined();
      const from = s.walker.feet;
      const farBound = s.tick + (2 * config.clock.tickHz * onPlan(on, from)) / config.walk.walkSpeedMps;
      /** The stick pushed toward that point from where he stands now. */
      const aim = async () => {
        const turn = (headingOf(on[0] - s.walker.feet[0], on[2] - s.walker.feet[2]) - lookOf(s.walker.head.q).yawDeg) * RAD;
        const aside = Math.abs(Math.sin(turn)) < config.engine.headsetStickDeadZone01 ? 0 : Math.sin(turn);
        await stick(sideOfHand('other'), 0 - aside, 0 - Math.cos(turn));
        await seen();
      };
      let walked = 0;
      while (!wordsOf(s, farId).showing && s.tick < farBound) {
        await aim();
        const leg = await stepUntilWords(page, HANDS, farId, true, Math.min(farBound, s.tick + config.clock.tickHz));
        s = leg.s;
        walked = Math.max(walked, leg.walked);
      }
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      expect(wordsOf(s, farId).showing, `${farId}: he is ${onPlan(s.walker.head.p, lies)} m from the thing at tick ${s.tick}, walked from ${from} to ${s.walker.feet} toward ${on}, at ${s.walker.table.at}`).toBe(true);
      expect(wordsOf(s, farId).text).toBe(item.dropped);
      expect(wordsOf(s, farId).floats).toBe('far');
      expect(wordsOf(s, farId).shownTicks, `${farId}: just come`).toBeLessThanOrEqual(1);
      const eyes = s.walker.head.p;
      expect(onPlan(eyes, lies), `${farId}: the walker from the thing`).toBeGreaterThan(config.messages.dropFarM);
      expect(onPlan(eyes, lies), `${farId}: it comes in the tick he passes messages.dropFarM, no later`).toBeLessThanOrEqual(config.messages.dropFarM + walked + 1e-9);
      // At reading distance from his eyes, hands.build.wordsFarAboveEyesM over their height, within what he walks
      // in a tick; toward the thing.
      const farAt = wordsOf(s, farId).at;
      expect(Math.abs(onPlan(farAt, eyes) - read), `${farId} is ${onPlan(farAt, eyes)} m from his eyes`).toBeLessThanOrEqual(walked + 1e-9);
      expect(Math.abs(farAt[1] - (eyes[1] + liftM)), `${farId}: ${liftM} m over the height of his eyes`).toBeLessThanOrEqual(walked + 1e-9);
      const [toWords, toThing] = [farAt, lies].map((p) => headingOf(p[0] - eyes[0], p[2] - eyes[2]));
      expect(Math.abs(((toWords - toThing + 540) % 360) - 180), `${farId}: toward the thing`).toBeLessThan(Math.atan2(walked, read) / RAD + 1e-6);
      // The frame asked when the stick came to rest: the drawer drew the far line, and the line above the thing.
      const farDrawn = await drawnIds();
      expect(farDrawn, 'the lines the drawer drew far from the thing').toContain(farId);
      expect(farDrawn).toContain(id);
      const far = { tick: s.tick, walkerFromThingM: onPlan(eyes, lies), at: farAt, fromEyesM: onPlan(farAt, eyes), goesInTicks: wordsOf(s, farId).goesInTicks, drawn: farDrawn };

      // Once, then gone: the far line goes after the ticks its state names; the line above the thing stays; and
      // as he walks on for a second it does not come again.
      const goes = wordsOf(s, farId).goesInTicks;
      expect(Number.isInteger(goes) && goes > 0, `${farId}: goesInTicks ${goes}`).toBe(true);
      await step(1);
      s = await state();
      ({ s } = await stepUntilWords(page, HANDS, farId, false, s.tick + goes));
      expect(wordsOf(s, farId).showing, `${farId} after its ticks`).toBe(false);
      expect(wordsOf(s, id).showing, `${id} while the thing still lies`).toBe(true);
      await aim();
      const goneAt = s.tick;
      ({ s } = await stepUntilWords(page, HANDS, farId, true, goneAt + config.clock.tickHz));
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      expect(s.tick, 'he walked on for a second').toBe(goneAt + config.clock.tickHz);
      expect(wordsOf(s, farId).showing, `${farId} a second time`).toBe(false);
      expect(await drawnIds()).not.toContain(farId);
      expect(apart(s.slots[HANDS].things[tool.id].pose.p, lies), 'the thing lies where it lay').toBe(0);

      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      writeOut(out('dropped-emulator.json'), `${JSON.stringify({ view: 'headset emulator', thing: tool.id, dropTicks, dropFarM: config.messages.dropFarM, readDistanceM: read, near, far, goneAtTick: goneAt }, null, 2)}\n`);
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
