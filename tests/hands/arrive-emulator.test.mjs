// The walker who arrives at the shut way without a thing, in the headset emulator (kit/03-METHOD.md, Words in
// the world, the verification test: "in the emulator with the Quest 3 profile, a scripted run: pick up, drop
// near, drop far, drop out of reach, arrive without a tool, ..."; kit/08-BUILD-ORDER.md, the pick-up messages
// test: "a walker who reaches it without a tool sees the message that names the tool and where it was left").
// The fifth piece of that run in a session, after the pick-up that tests/hands/page.test.mjs holds, the two
// drops of tests/hands/dropped-emulator.test.mjs and the loss of tests/hands/lost-emulator.test.mjs.
// On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by the browser's
// driver: a session is entered and he takes nothing. He turns his head to each next point of his path as
// world/layout.json has it, and the stick of the other hand walks him on, point after point. Read at every
// tick of that walk: no line of the shut way shows while his eyes are farther from the solid that shuts the
// way than messages.readDistanceM, whatever state the table has him in; no line shows for a thing let go (he
// let none go). At the first tick his eyes are within that distance a line shows for each thing of
// messages.items, with the words of its leftBehind; the page's drawer has those lines in its list; every thing
// still waits where it was found. He walks on against the solid: the way stays shut, he comes no farther than
// its face, and the lines stay.
// Read from the page's state and from the drawer's own lists (info().scene), never from a picture: this file
// draws its page small.
// NOT held here, and so the run of the kit is not whole in a session yet: the stone disc set down while he
// cuts beside it, the things that come back to the ground or to a hand (the disc, the idol), and the reading
// of the lines as pictures in the brightest and the darkest place.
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
import { headingOf } from '../../src/walk/geometry.ts';
import { HANDS, fadeTicksOf } from '../../src/hands/numbers.ts';
import { nearestOn, shutSolid, shutWay } from '../../src/hands/messages.ts';
import { Walk, inRig, sources, ticksUntil } from '../../src/hands/testing.ts';
import { glideTicks } from './glide.mjs';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-arrive', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 600000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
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

/**
 * The page's clock stepped a tick at a time while he comes nearer to a point of the plan, until a line of the
 * shut way shows, or to the bound of ticks. One question to the page: no frame is drawn between two ticks. Given
 * back, for the tick he starts at and for every tick stepped: the tick, the table's state, his eyes, his feet,
 * the lines of the shut way that show and, of every line that shows, its id and its thing.
 */
const walkTo = (page, slot, point, bound) => page.evaluate(([name, to, most]) => {
  const rows = [];
  const read = () => {
    const s = window.showcase.state();
    const lines = s.slots[name].messages.filter((m) => m.showing);
    const row = { tick: s.tick, at: s.walker.table.at, eyes: s.walker.head.p, feet: s.walker.feet, shut: lines.filter((m) => m.floats === 'shut way').map((m) => m.id), shown: lines.map((m) => ({ id: m.id, thing: m.thing })) };
    rows.push(row);
    return row;
  };
  const apartOf = (row) => Math.hypot(row.feet[0] - to[0], row.feet[2] - to[2]);
  let row = read();
  let apart = Infinity;
  while (row.shut.length === 0 && apartOf(row) < apart && row.tick < most) {
    apart = apartOf(row);
    window.showcase.step(1);
    row = read();
  }
  return rows;
}, [slot, point, bound]);

describe('a walker who arrives at the shut way without a thing, in a session of the headset emulator', () => {
  it('sees no line of the shut way farther from its solid than messages.readDistanceM, and within it a line for each thing he left, with the words of its leftBehind, drawn by the page; the way stays shut', async () => {
    const node = new Walk();
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const way = shutWay(node.world);
    expect(way, 'the way forward that is shut for want of a thing').not.toBeNull();
    const curtain = shutSolid(node.world);
    expect(curtain, 'the solid that shuts the way').not.toBeNull();
    const read = config.messages.readDistanceM;
    const lines = config.messages.items.map((item) => ({ item, id: `${item.thing}.leftBehind` }));
    expect(lines.length, 'the things of messages.items').toBeGreaterThan(0);
    /** The lines of the things of messages.items that may show to a walker who took nothing and let nothing go: to take the thing, and that he left it. */
    const mayShow = new Set(config.messages.items.flatMap((item) => [`${item.thing}.take`, `${item.thing}.leftBehind`]));
    const ofItems = new Set(config.messages.items.map((item) => item.thing));
    const leftIds = lines.map((line) => line.id).sort();
    /** Every point of the walker's path, area after area, as the layout has it. */
    const route = sources.layout.areas.flatMap((area) => area.path.map((point) => point.p));
    const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    /** How far he walks in a tick. */
    const perTickM = config.walk.walkSpeedMps / config.clock.tickHz;
    const offCurtain = (eyes) => nearestOn(curtain, eyes).awayM;
    const fade = fadeTicksOf(node.world);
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
      const lineOf = (s, which) => s.slots[HANDS].messages.find((m) => m.id === which);
      const stick = (c, x, y) => page.evaluate(([which, ax, ay]) => window.emulator.controllers[which].updateAxes('thumbstick', ax, ay), [c, x, y]);
      /** He turns his head, in the session, to a point of the plan: the stick walks him the way he looks. */
      const turnTo = async (s, p) => {
        const { q } = inRig(s, s.walker.head.p, headingOf(p[0] - s.walker.feet[0], p[2] - s.walker.feet[2]));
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
      let s = await state();
      if (glideTicks(config) > 0) { await step(glideTicks(config)); s = await state(); }
      const found = Object.fromEntries(tools.map((t) => [t.id, placeOf(s, t)]));
      for (const t of tools) expect(found[t.id], `${t.id} waits where it was found, at the start`).not.toBe('hand');

      // He takes nothing and walks his path, point after point: his head turned to the next point, the stick of
      // the other hand pushed away from him. No longer than the whole of his path takes twice over at a walk.
      const start = s.tick;
      const bound = start + Math.ceil((2 * config.clock.tickHz * route.slice(1).reduce((sum, p, i) => sum + onPlan(p, route[i]), 0)) / config.walk.walkSpeedMps);
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      /** The first tick at which the table has him in the state before the shut way, and how far from the solid his eyes are then. */
      let stepped = null;
      let last = null;
      let ticksRead = 0;
      for (const p of route.slice(1)) {
        if (last !== null && last.shut.length > 0) break;
        await turnTo(s, p);
        const rows = await walkTo(page, HANDS, p, bound);
        for (const row of rows) {
          const off = offCurtain(row.eyes);
          if (stepped === null && row.at === way.from) stepped = { tick: row.tick, offM: off };
          // No line of the shut way while he is farther from its solid than reading distance, whatever the table's state.
          if (row.shut.length === 0) expect(off, `no line of the shut way at tick ${row.tick}, in ${row.at}`).toBeGreaterThan(read);
          else {
            expect(off, `the lines ${row.shut} show at tick ${row.tick}`).toBeLessThanOrEqual(read);
            // The lines of the shut way are those of the things he never took, all of them at once, and no other.
            expect([...row.shut].sort(), `the lines of the shut way at tick ${row.tick}`).toEqual(leftIds);
          }
          // He let nothing go: no words of a thing let go, in no tick.
          expect(row.shown.filter((m) => ofItems.has(m.thing) && !mayShow.has(m.id)).map((m) => m.id), `the lines of a thing let go at tick ${row.tick}`).toEqual([]);
        }
        ticksRead += rows.length - 1;
        last = rows[rows.length - 1];
        s = await state();
        expect(s.tick, 'the state after the walk to a point is the last one read').toBe(last.tick);
      }
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      expect(last, 'he walked').not.toBeNull();
      expect(last.shut.length, `lines of the shut way after ${ticksRead} ticks of his path, in ${last.at}, ${offCurtain(last.eyes)} m from ${curtain.name}`).toBeGreaterThan(0);
      expect(last.at, 'the walker at the shut way').toBe(way.from);
      // The table stepped into that state well before the solid; the lines waited until he was within reading
      // distance of it, and came at the first tick he was.
      expect(stepped, 'the table in the state before the shut way').not.toBeNull();
      expect(stepped.offM, 'the table steps into that state farther from the solid than reading distance').toBeGreaterThan(read);
      expect(stepped.tick).toBeLessThan(last.tick);
      expect(offCurtain(last.eyes), 'the lines come at the first tick within reading distance').toBeGreaterThan(read - perTickM);
      const shownAt = { tick: last.tick, offM: offCurtain(last.eyes) };

      // A line for each thing he left, with the words of its leftBehind; nothing was taken.
      await step(1);
      s = await state();
      expect(s.walker.table.at).toBe(way.from);
      for (const { item, id } of lines) {
        expect(way.wants, `the way wants the ${item.thing}`).toContain(item.thing);
        expect(lineOf(s, id), id).toBeDefined();
        expect(lineOf(s, id).showing, id).toBe(true);
        expect(lineOf(s, id).text, id).toBe(item.leftBehind);
        expect(lineOf(s, id).floats, id).toBe('shut way');
        // Before the solid that shuts the way: not in it.
        expect(nearestOn(curtain, lineOf(s, id).at).awayM, `${id} before the solid`).toBeGreaterThan(0);
      }
      for (const t of tools) expect(placeOf(s, t), `${t.id} still waits where it was found`).toBe(found[t.id]);
      // The lines have come whole after the ticks the engine takes to let a line come; the page's drawer has them.
      if (fade.comes > 0) { await step(fade.comes); s = await state(); }
      for (const { id } of lines) expect(lineOf(s, id).showing, `${id}, standing`).toBe(true);
      await seen();
      const drawn = await drawnIds();
      for (const { id } of lines) expect(drawn, `the lines the page's drawer drew: ${drawn}`).toContain(id);
      const linesAt = Object.fromEntries(lines.map(({ id }) => [id, lineOf(s, id).at]));

      // The way stays shut: he turns to the nearest place of the solid and the stick walks him against it, for as
      // long as twice the way to it and through it would take at a walk. He comes no farther than its face.
      const before = s;
      const gapM = nearestOn(curtain, before.walker.feet).awayM;
      const pushTicks = ticksUntil(node.world, (2 * (gapM + Math.hypot(curtain.size[0], curtain.size[2]))) / config.walk.walkSpeedMps);
      const face = nearestOn(curtain, before.walker.feet).p;
      await turnTo(before, [face[0], before.walker.feet[1], face[1]]);
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      await step(pushTicks);
      s = await state();
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      expect(s.walker.table.at, `the way is still shut after ${pushTicks} ticks against ${curtain.name}`).toBe(way.from);
      expect(onPlan(s.walker.feet, before.walker.feet), `he came no farther than the solid's face, ${gapM} m from where he stood`).toBeLessThanOrEqual(gapM + 1e-9);
      expect(nearestOn(curtain, s.walker.feet).awayM, 'he does not stand in the solid').toBeGreaterThan(0);
      for (const { id } of lines) expect(lineOf(s, id).showing, `${id}, while he stands against the solid`).toBe(true);
      for (const t of tools) expect(placeOf(s, t), `${t.id} still waits where it was found`).toBe(found[t.id]);

      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      writeOut(out('arrive-emulator.json'), `${JSON.stringify({ view: 'headset emulator', solid: curtain.name, state: way.from, wants: way.wants, readDistanceM: read, walkedFromTick: start, tableSteppedAtTick: stepped.tick, tableSteppedOffSolidM: stepped.offM, linesShowAtTick: shownAt.tick, linesShowOffSolidM: shownAt.offM, linesAt, pushedTicks: pushTicks, gapBeforeM: gapM, cameM: onPlan(s.walker.feet, before.walker.feet) }, null, 2)}\n`);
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
