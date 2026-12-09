// The stone disc set down while the walker cuts beside it, in the headset emulator (kit/03-METHOD.md, Words in
// the world, the verification test: "in the emulator with the Quest 3 profile, a scripted run: pick up, drop
// near, drop far, drop out of reach, arrive without a tool, and set the stone disc down and cut beside it. Every
// message appears where and when `messages` says"; kit/02-SUBJECT.md, The pick-up messages: "While the walker
// cuts within reach of a stone disc he has set down, its dropped words wait: the count of
// `messages.dropSeconds` starts when the cutting ends").
// The sixth piece of that run in a session, after the pick-up that tests/hands/page.test.mjs holds, the two
// drops of tests/hands/dropped-emulator.test.mjs, the loss of tests/hands/lost-emulator.test.mjs and the
// arrival of tests/hands/arrive-emulator.test.mjs.
// The same piece at a desktop, with no device and no session: tests/hands/desk-run.test.mjs.
// On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by the browser's
// driver. The page starts at the preset of the first unit of the config whose cut holds the words of a thing
// (the table's row, `holdsWords`): the walker carries that thing, the stone disc, in both hands. A session is
// entered, he closes both hands on it, turns his head to the vines and the stick of the other hand walks him
// to them. He opens both hands: the disc lies under them, and its count runs for a third of
// messages.dropSeconds. He takes the blade from where it rides. From then he stands, the blade in his hand,
// for longer than messages.dropSeconds: the disc's count stands still, its dropped words do not show and the
// page's drawer draws no such line. He swings the blade across the vines, as many swings as the unit's build
// asks, and the table leaves the state of the vines. The count starts anew there: the words show
// messages.dropSeconds after the last tick the vines stood and not sooner, with the words of
// messages.neededLater, above the disc where it lies, and the page's drawer has that line in its list.
// Read from the page's state and from the drawer's own lists (info().scene), never from a picture: this file
// draws its page small.
// NOT held here: the things that come back to the ground or to a hand (the disc, the idol), and the reading
// of the lines as pictures in the brightest and the darkest place (tests/hands/reading.test.mjs holds that at a
// desktop and in the emulator's view for the lines it names).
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
import { HANDS, buildOf } from '../../src/hands/numbers.ts';
import { nearestOn } from '../../src/hands/messages.ts';
import { Walk, inRig, sources } from '../../src/hands/testing.ts';
import { grown, shapeOf, thingOf, within } from '../../src/scenes/area.ts';
import { CUT, cutBuildOf, cutRow } from '../../src/scenes/cut.ts';
import { MACHINE_ENDS, onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-disc', 'dist');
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
 * of ticks. One question to the page: no frame is drawn between two ticks. Given back: the state at that tick.
 */
const stepUntilWords = (page, slot, id, showing, bound) => page.evaluate(([name, which, shows, most]) => {
  const of = (s) => s.slots[name].messages.find((m) => m.id === which);
  let s = window.showcase.state();
  while (of(s).showing !== shows && s.tick < most) {
    window.showcase.step(1);
    s = window.showcase.state();
  }
  return s;
}, [slot, id, showing, bound]);

/**
 * The page's clock stepped a tick at a time while the stick walks him toward a point of the plan: until the
 * table has him at a place and his feet are within so many metres of the point on the plan, or his feet came
 * no nearer for so many ticks, or to the bound of ticks. One question to the page.
 */
const walkNear = (page, point, withinM, place, stillTicks, bound) => page.evaluate(([to, near, at, rest, most]) => {
  const off = (x) => Math.hypot(x.walker.feet[0] - to[0], x.walker.feet[2] - to[2]);
  let s = window.showcase.state();
  let stood = 0;
  while ((off(s) > near || s.walker.table.at !== at) && stood < rest && s.tick < most) {
    const before = off(s);
    window.showcase.step(1);
    s = window.showcase.state();
    stood = off(s) < before ? 0 : stood + 1;
  }
  return s;
}, [point, withinM, place, stillTicks, bound]);

describe('the stone disc set down while the walker cuts beside it, in a session of the headset emulator', () => {
  it('keeps its dropped words back while he stands at the vines with the blade in his hand, and shows them messages.dropSeconds after the cut and not sooner, above the disc, drawn by the page', async () => {
    const node = new Walk();
    const n = buildOf(node.world);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
    const both = ['main', 'other'].map(sideOfHand);
    /** The first unit of the config whose cut holds the words of a thing while he cuts. */
    const unit = Object.keys(config.units).find((name) => {
      try { return (cutRow(node.world, name).row.holdsWords ?? []).length > 0; } catch { return false; }
    });
    expect(unit, 'a unit whose cut holds the words of a thing').toBeDefined();
    const { row } = cutRow(node.world, unit);
    const build = cutBuildOf(sources, unit);
    const disc = node.world.table.tools.find((t) => row.holdsWords.includes(t.id));
    expect(disc, 'the thing whose words the cut holds').toBeDefined();
    expect(disc.hands, `${disc.id} is carried in both hands`).toBeGreaterThan(1);
    const blade = node.world.table.tools.find((t) => (row.needs?.inHand ?? []).includes(t.id));
    expect(blade, 'the thing the cut needs in a hand').toBeDefined();
    const side = sideOfHand(handOf(blade));
    const item = config.messages.neededLater.find((m) => m.thing === disc.id);
    expect(item, `messages.neededLater has ${disc.id}`).toBeDefined();
    const id = `${disc.id}.dropped`;
    const dropTicks = config.clock.tickHz * config.messages.dropSeconds;
    /** How long the disc lies before he takes the blade: a third of the ticks of messages.dropSeconds, the file's own share. */
    const lieTicks = Math.floor(dropTicks / 3);
    const vines = thingOf(sources, unit, CUT);
    const reach = grown(shapeOf(vines), build.reachM);
    const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    const onPage = async (opened) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      const said = [];
      page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', preset: unit }).toString()}`, { waitUntil: 'load' });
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
      /** He turns his head, in the session, to a point of the plan: the stick walks him the way he looks. */
      const turnTo = async (s, p) => {
        const { q } = inRig(s, s.walker.head.p, headingOf(p[0] - s.walker.feet[0], p[2] - s.walker.feet[2]));
        await page.evaluate((to) => { window.emulator.quaternion.set(to[0], to[1], to[2], to[3]); }, q);
        await seen();
      };
      const put = (at) => page.evaluate((to) => { for (const c of Object.keys(to)) window.emulator.controllers[c].position.set(to[c][0], to[c][1], to[c][2]); }, at);
      const squeeze = (list, value) => page.evaluate(([cs, v]) => { for (const c of cs) window.emulator.controllers[c].updateButtonValue('squeeze', v); }, [list, value]);
      const countOf = (s) => s.walker.table.seconds[disc.id];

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
      expect(s.preset, 'the preset the page starts in').toBe(unit);
      expect(wordsOf(s, id), `the row ${id} among the messages of the hands`).toBeDefined();
      expect(placeOf(s, disc), `${disc.id} where the preset of ${unit} starts`).toBe('hand');
      expect(placeOf(s, blade), `${blade.id} where the preset of ${unit} starts`).toBe('rides');
      // He closes both hands on the disc he carries: from now it is let go as any thing is.
      await squeeze(both, 1);
      await seen();
      await step(1);
      s = await state();
      expect(placeOf(s, disc), `${disc.id} in both hands`).toBe('hand');

      // His head turned to the vines, the stick of the other hand pushed away from him: he walks until the table
      // has him before the vines and his feet stand at the far edge of the cut's reach of them. No longer than
      // that way takes twice over at the slower of his two speeds.
      const c = vines.centre;
      const slowMps = Math.min(config.walk.walkSpeedMps, config.walk.wadeSpeedMps);
      const walkedFrom = s.tick;
      const walkBound = walkedFrom + Math.ceil((2 * config.clock.tickHz * onPlan(c, s.walker.feet)) / slowMps);
      await turnTo(s, [c[0], s.walker.feet[1], c[2]]);
      await stick(sideOfHand('other'), 0, -1);
      await seen();
      s = await walkNear(page, c, vines.size[2] / 2 + build.reachM, row.from, config.clock.tickHz, walkBound);
      await stick(sideOfHand('other'), 0, 0);
      await seen();
      await step(1);
      s = await state();
      expect(s.walker.table.at, `the walker before the vines after ${s.tick - walkedFrom} ticks, ${onPlan(c, s.walker.feet)} m from their middle`).toBe(row.from);
      expect(placeOf(s, disc), `${disc.id} carried to the vines`).toBe('hand');
      expect(wordsOf(s, id).showing, `${id} while the thing is in his hands`).toBe(false);
      const gapM = nearestOn(vines, s.walker.feet).awayM;
      expect(gapM, 'he does not stand in the vines').toBeGreaterThan(0);

      // He opens both hands: the disc lies on the floor under them, within reach as the table has it.
      const held = s;
      await squeeze(both, 0);
      await seen();
      await step(2);
      s = await state();
      expect(placeOf(s, disc), `${disc.id} let go of both hands`).toBe('down');
      const lies = s.slots[HANDS].things[disc.id].pose.p;
      expect(Math.min(...['main', 'other'].map((hand) => onPlan(lies, held.walker.hands[hand].p))), 'it lies under a hand that let it go').toBeLessThan(n.reachM);
      // It lies for a while, and its count runs: not yet for messages.dropSeconds.
      await step(lieTicks);
      s = await state();
      expect(wordsOf(s, id).showing, `${id} after ${lieTicks} ticks on the floor`).toBe(false);

      // He takes the blade from where it rides: the hand goes there and closes.
      await put({ [side]: inRig(s, s.slots[HANDS].rides[blade.id]).p });
      await seen();
      await step(1);
      await squeeze([side], 1);
      await seen();
      await step(1);
      s = await state();
      expect(placeOf(s, blade), `${blade.id} taken from where it rides`).toBe('hand');
      expect(placeOf(s, disc)).toBe('down');
      expect(s.walker.table.at).toBe(row.from);
      const counted = countOf(s);
      expect(counted, 'the count of the disc ran while it lay and no blade was in his hand').toBeGreaterThan(0);
      expect(counted).toBeLessThan(config.messages.dropSeconds);

      // He stands before the vines with the blade in his hand for longer than messages.dropSeconds: the count
      // stands still, the words do not show, and the drawer draws no such line.
      const waitedFrom = s.tick;
      const waitTicks = dropTicks + config.clock.tickHz;
      s = await stepUntilWords(page, HANDS, id, true, waitedFrom + waitTicks);
      expect(wordsOf(s, id).showing, `${id} while he stands at the vines, the blade in his hand`).toBe(false);
      expect(s.tick, 'he stood the whole time').toBe(waitedFrom + waitTicks);
      expect(countOf(s), 'the count of the disc stands still while he cuts').toBe(counted);
      expect(placeOf(s, disc)).toBe('down');
      expect(s.slots[HANDS].things[disc.id].pose.p).toEqual(lies);
      await seen();
      expect(await drawnIds(), 'the lines the drawer drew while he stood at the vines').not.toContain(id);

      // The swings: the hand of the blade goes from one end to the other across the face of the vines that is
      // nearest to him, and rests a tick at each end. The ends lie an eighth of the vines' width to either side
      // and a sixteenth and three sixteenths of their height under their middle: the file's own shares.
      const face = nearestOn(vines, s.walker.feet).p;
      const ends = [[face[0] - vines.size[0] / 8, c[1] - vines.size[1] / 16, face[1]], [face[0] + vines.size[0] / 8, c[1] - (3 * vines.size[1]) / 16, face[1]]];
      for (const end of ends) expect(within(reach, end), `the end ${end} of a swing within the cut's reach of the vines`).toBe(true);
      let swung = 0;
      while (swung < build.swings * 3 && s.walker.table.at === row.from) {
        expect(wordsOf(s, id).showing, `${id} after ${swung} swings`).toBe(false);
        expect(placeOf(s, disc), `${disc.id} lies within reach after ${swung} swings`).toBe('down');
        await put({ [side]: inRig(s, ends[swung % 2]).p });
        await seen();
        s = await stepUntilAt(page, row.to, s.tick + 2);
        swung += 1;
      }
      expect(s.walker.table.at, `the vines cut after ${swung} swings`).toBe(row.to);
      expect(swung, 'the swings the cut took').toBe(build.swings);
      // The first tick the table has the vines cut: the count has started anew, and the words do not show yet.
      const cutAt = s.tick;
      expect(wordsOf(s, id).showing, `${id} at the tick of the cut`).toBe(false);
      expect(countOf(s), 'the count of the disc starts anew when the cutting ends').toBeLessThan(counted);
      expect(placeOf(s, disc)).toBe('down');

      // The words come messages.dropSeconds after the last tick the vines stood, and not sooner: with the
      // config's words, above the disc where it lies, and nowhere beside it.
      s = await stepUntilWords(page, HANDS, id, true, cutAt + dropTicks + config.clock.tickHz);
      expect(wordsOf(s, id).showing, `${id} after the cut`).toBe(true);
      const cameAfter = s.tick - (cutAt - 1);
      expect(cameAfter, `${id} came ${cameAfter} ticks after the last tick the vines stood`).toBeGreaterThanOrEqual(dropTicks);
      expect(wordsOf(s, id).text).toBe(item.dropped);
      expect(wordsOf(s, id).floats).toBe('above');
      expect(wordsOf(s, id).at[1]).toBeGreaterThan(lies[1]);
      expect([wordsOf(s, id).at[0], wordsOf(s, id).at[2]]).toEqual([lies[0], lies[2]]);
      expect(placeOf(s, disc)).toBe('down');
      expect(s.slots[HANDS].things[disc.id].pose.p).toEqual(lies);
      // The session's next frame: the drawer draws that line.
      await seen();
      const drawn = await drawnIds();
      expect(drawn, `the lines the page's drawer drew: ${drawn}`).toContain(id);

      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
      writeOut(out('disc-emulator.json'), `${JSON.stringify({ view: 'headset emulator', unit, state: row.from, after: row.to, thing: disc.id, blade: blade.id, solid: vines.name, feetOffSolidM: gapM, lies, dropTicks, layTicksBeforeTheBlade: lieTicks, countAtTheBladeS: counted, stoodWithTheBladeTicks: waitTicks, swings: swung, cutAtTick: cutAt, wordsCameAfterTicks: cameAfter, wordsAt: wordsOf(s, id).at, text: wordsOf(s, id).text, drawn }, null, 2)}\n`);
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
