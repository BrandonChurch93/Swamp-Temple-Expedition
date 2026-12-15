// The end of the walk in a session of the headset emulator (the lead's ruling SS-2 of Dec 14, 2026, thing 3).
// On the site as it is built, in mode live, with the emulator (iwer, a dev dependency) put into the page by the
// browser's driver, as tests/core/hint-session-emulator.test.mjs does it. The performer's whole take is played on
// the page to its end, from the page's start, by the page's own ticks; there a session is entered by a walker who
// has turned his own body and stands off the middle of his room, his head lower than the config's. What is held:
//   - (3e) through the performer's whole take, in node: the session's rule gives its words first at the very tick
//     the flat page's rule gives its own, the first tick whose state has the table in its last state;
//   - (3c, 3f) in the session the end is one line of words in the world, the first sentence; it stands before his
//     HEAD's own level direction, not his rig's, at the distance and letter size of the line of the next owed act
//     and at the height of his own head (thing 5); it stays where it stands when he turns his head, and is laid
//     anew before the head once he has looked more than engine.headsetEndingAwayDegrees away through
//     engine.headsetEndingAwaySeconds; no line of the next owed act is drawn beside it;
//   - where it stays: the boat of the end carries the walker on through these ticks, and the line keeps its place
//     against his rig, carried with him; it is not left behind in the world;
//   - (3a, 3b) one trigger alone does nothing; both held, the line says the second sentence; let go one tick short
//     of engine.headsetAgainHoldSeconds, the first sentence stands again and nothing started; held through the
//     whole length, the walk starts again at that tick;
//   - (3g) the session lives through the start-again: the page was not loaded anew, the session did not end, its
//     frames go on; the state is the start's own, the one the page had at its start, at tick 0; the ticks run; and
//     the walker's own standing place in his room is kept: his eyes are drawn where his head stands in his room,
//     laid on the start's rig;
//   - (3h) the frame of the start-again has every pixel of each eye in the page's own dark; the dark is gone
//     after engine.headsetAgainDarkSeconds;
//   - (3j) the flat page's own words stood from the end on, and are taken away at the start-again as its key does.
// Read from the page's state, from the drawer's own list of the lines it drew (info().scene.wordsDrawn) and from
// the numbers of the session's own layer (headsetEyes()), never from a picture: this file draws its page small,
// takes no picture and opens none. The clock is stepped (window.showcase.step), so no wall time is waited on; the
// test hands the page's display frames out itself. A page whose graphics context the machine lost is taken once
// more, and no third time (tests/hands/once-more.mjs).
// NOT held here: how any of it looks, reads or feels in a headset (no picture is judged); a real headset; bare
// hands, which have no trigger and so cannot start the walk again in a session (3i, left out this round).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { AGAIN_DARK_COLOUR, ENDED_WORDS, Ending, SESSION_ENDED_WORDS, SESSION_HOLDING_WORDS, SessionEnding } from '../../src/capture/ending.ts';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import { turnAboutY } from '../../src/core/draw.ts';
import { ENDING_WORDS_ID, SESSION_PASS_DARK, beforeHead, inRig, onRig as carried, ticksOfSeconds, turnedAwayDegrees } from '../../src/core/ending-session.ts';
import { HINT_WORDS_ID, hintWordsAt, sessionWordsHeightM } from '../../src/core/hint-session.ts';
import { SESSION_PASS_FLASH } from '../../src/core/session-flash.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { MACHINE_ENDS, onceMore } from '../hands/once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-core-ending-session', 'dist');
/** How long the build, the take or the one test may take in all: the file's own bound, no number of the world. */
const TEST_MS = 900000;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
const hz = config.clock.tickHz;
const HOLD = ticksOfSeconds(config.engine.headsetAgainHoldSeconds, hz);
const AWAY = ticksOfSeconds(config.engine.headsetEndingAwaySeconds, hz);
const DARK = ticksOfSeconds(config.engine.headsetAgainDarkSeconds, hz);
/** The lift of a low head (src/capture/headset.ts): the walk's eyes, a tick's share of its speed, and the ticks of its read. */
const EYES = config.walk.eyeHeightM;
const LIFT_SHARE = config.engine.headsetLowerMps / hz;
const LIFT_TICKS = ticksOfSeconds(config.engine.headsetLiftSeconds, hz);
const HEIGHTS = { lowestM: config.messages.headsetLineLowestM, highestM: config.messages.headsetLineHighestM, dropM: config.messages.headsetLineDropM };
/** The walker as he stands in his room at the end: off its middle, lower than the config's eyes, his own body turned to the left. The file's own numbers. */
const ROOM = { at: [0.3, 1.2, 0.2], turnedDeg: 110 };
/** Where he stands and how high once the walk has started again: he has moved in his room meanwhile. */
const ROOM_AFTER = { at: [-0.25, 1.8, 0.35] };

let server;
let launched;
const contexts = [];
/** The performer's whole take, as the page loads one: its preset, its seed and its inputs. */
let take;
/** The ticks of the whole take, the state its last tick stands in, and the first tick each rule gave its words at. */
const played = { ticks: 0, lastAt: '', flatAt: -1, sessionAt: -1, endedFrom: -1 };

beforeAll(async () => {
  const world = makeWorld(readWalkSources(rootPath()), gatherSystems());
  const layout = JSON.parse(readFileSync(rootPath(...config.world.layout.path.split('/')), 'utf8'));
  const seam = walkSeam(world, gatherDrawings(), { roundSides: config.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(config, layout) });
  const flat = new Ending();
  const inSession = new SessionEnding(HOLD);
  let first = true;
  const see = (state) => {
    const ended = seam.ended(state);
    if (ended && played.endedFrom < 0) played.endedFrom = state.tick;
    if (flat.after(ended) !== null && played.flatAt < 0) played.flatAt = state.tick;
    if (inSession.after(ended, false).words !== null && played.sessionAt < 0) played.sessionAt = state.tick;
    played.lastAt = state.walker.table.at;
    played.ticks = state.tick;
  };
  const performed = perform(world, buildOf(world).wholeTake, world.sources.config.seed, (was, _inputs, state) => {
    if (first) { see(was); first = false; }
    see(state);
  });
  take = performed.take.take;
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

const sideOfHand = (hand) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
/** Two turns about the upright, as one. */
const turned = (p, deg) => ({ p, q: turnAboutY(deg) });
/** A place of the room laid on a rig: turned by the rig's turn about the upright and moved to the rig's place. */
const onRig = (rig, at) => {
  const [c, s] = [Math.cos((rig.yawDeg * Math.PI) / 180), Math.sin((rig.yawDeg * Math.PI) / 180)];
  return [rig.p[0] + at[0] * c + at[2] * s, rig.p[1] + at[1], rig.p[2] - at[0] * s + at[2] * c];
};

describe('the end of the walk in a session of the headset emulator', () => {
  it('through the performer\'s whole take, in node: the session\'s words are first given at the very tick the flat page\'s are, the first tick whose state has the table in its last state (3e)', () => {
    expect(played.endedFrom, 'the take ends the walk').toBeGreaterThan(0);
    expect(played.flatAt).toBe(played.endedFrom);
    expect(played.sessionAt).toBe(played.flatAt);
    expect(take.preset ?? START_PRESET).toBe(START_PRESET);
    console.log(`the whole take: ${played.ticks} ticks; the flat page's words and the session's words are both first given at tick ${played.flatAt} (${(played.flatAt / hz).toFixed(2)} s), the first tick in the state ${played.lastAt}`);
  });

  it('a session entered at the end shows the end\'s line before the walker\'s head, which keeps its place on the floor that carries him and is laid anew when he has looked away; both triggers held through the length start the walk again, the session living on, the state the start\'s own, his place in his room kept, through the page\'s own dark', async () => {
    const numbersAt = (heightM) => ({ readDistanceM: config.messages.readDistanceM, eyeHeightM: heightM, letterHeightM: config.engine.wordsLetterHeightM });

    const onPage = async (opened) => {
      opened.context.setDefaultTimeout(TEST_MS);
      const { page } = opened;
      const said = [];
      let loads = 0;
      page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
      page.on('load', () => { loads += 1; });
      await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
      await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier: 'rough', device: 'headset' }).toString()}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
      await page.evaluate(async () => { await window.showcase.ready; });
      await page.evaluate(() => { window.addEventListener('webglcontextlost', () => { window.contextLost = true; }, true); window.sameDocument = true; });
      // The clock is stepped from here on: it follows real time no more.
      await page.evaluate(() => window.showcase.step(0));
      const state = () => page.evaluate(() => window.showcase.state());
      const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
      const info = () => page.evaluate(() => window.showcase.info());
      const notice = () => page.evaluate(() => { const e = document.getElementById('notice'); return e === null || e.hidden ? null : e.textContent; });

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
      /** The eyes of the session as its next frame draws them: asked, and that one frame handed out in the same step. */
      const eyes = () => page.evaluate(() => {
        const asked = window.showcase.headsetEyes();
        window.frame();
        return asked;
      });
      const drawn = async (id) => (await info()).scene.wordsDrawn.filter((line) => line.id === id);
      const trigger = (hand, value) => page.evaluate(([which, v]) => window.emulator.controllers[which].updateButtonValue('trigger', v), [sideOfHand(hand), value]);
      const head = (at, deg) => page.evaluate(([p, q]) => { window.emulator.position.set(p[0], p[1], p[2]); window.emulator.quaternion.set(q[0], q[1], q[2], q[3]); }, [at, turnAboutY(deg)]);

      // The performer's whole take, played by the page's own ticks from its start to its end: no session yet, no device.
      const loaded = await page.evaluate((t) => window.showcase.loadTake(t), take);
      expect(loaded.preset).toBe(START_PRESET);
      const start = await state();
      expect(start.tick).toBe(0);
      expect(start.preset).toBe(START_PRESET);
      expect(await notice(), 'the flat page says nothing of an end at the start').toBeNull();
      await step(played.flatAt - 1);
      expect(await notice(), 'one tick before the end').toBeNull();
      await step(1);
      let s = await state();
      expect(s.tick).toBe(played.flatAt);
      expect(s.walker.table.at).toBe(played.lastAt);
      expect(await notice(), 'the flat page\'s own words, at the tick the node run names').toBe(ENDED_WORDS);

      // He enters a session there: off the middle of his room, his head lower than the config's, his own body turned.
      const rest = Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
      await page.evaluate((at) => {
        const e = window.emulator;
        e.primaryInputMode = 'controller';
        for (const c of Object.keys(at)) e.controllers[c].position.set(at[c][0], at[c][1], at[c][2]);
      }, rest);
      await head(ROOM.at, ROOM.turnedDeg);
      expect(await page.evaluate(() => window.showcase.enterHeadset())).toMatchObject({ inSession: true });
      await seen();
      expect(await drawn(ENDING_WORDS_ID), 'before the session\'s first tick').toEqual([]);
      await step(1);
      await seen();
      s = await state();
      expect(s.walker.table.at, 'the end stands under the device\'s own ticks').toBe(played.lastAt);

      // The line: the first sentence, before his head's own level direction, at his own head's height.
      let lines = await drawn(ENDING_WORDS_ID);
      expect(lines.map((line) => line.text)).toEqual([SESSION_ENDED_WORDS]);
      expect(await drawn(HINT_WORDS_ID), 'no line of a next owed act beside it').toEqual([]);
      const floorY = s.walker.rig.p[1] - (s.walker.sunkM ?? 0);
      const heightM = sessionWordsHeightM(ROOM.at[1], HEIGHTS);
      expect(heightM).toBe(ROOM.at[1]);
      const first = lines[0].at;
      const want = beforeHead(s.walker.head, floorY, numbersAt(heightM));
      for (const i of [0, 1, 2]) expect(first[i], `the line's place, axis ${i}`).toBeCloseTo(want[i], 5);
      expect(Math.hypot(first[0] - s.walker.head.p[0], first[2] - s.walker.head.p[2]), 'in plan, messages.readDistanceM from his head').toBeCloseTo(config.messages.readDistanceM, 5);
      expect(first[1] - floorY, 'his own head\'s height over the floor of his rig').toBeCloseTo(ROOM.at[1], 5);
      expect(turnedAwayDegrees(s.walker.head, first), 'straight before his head').toBeLessThan(0.01);
      // Where the line of the next owed act is laid today, before his rig, is not where it stands: that lies behind his shoulder.
      const beforeRig = hintWordsAt(turned(s.walker.rig.p, s.walker.rig.yawDeg), numbersAt(heightM));
      expect(turnedAwayDegrees(s.walker.head, beforeRig), 'a line before his rig would stand this far to his side').toBeGreaterThan(ROOM.turnedDeg - 25);

      // It stays where it stands on his rig: he turns his head further than the angle, and for one tick short of the length it stands.
      const rigOf = (state) => ({ p: state.walker.rig.p, yawDeg: state.walker.rig.yawDeg });
      const firstOnRig = inRig(rigOf(s), first);
      const laidAt = s.walker.rig.p;
      await head(ROOM.at, ROOM.turnedDeg - 90);
      await seen();
      await step(AWAY - 1);
      await seen();
      s = await state();
      lines = await drawn(ENDING_WORDS_ID);
      expect(lines.map((line) => line.text)).toEqual([SESSION_ENDED_WORDS]);
      let now = inRig(rigOf(s), lines[0].at);
      for (const i of [0, 1, 2]) expect(now[i], `looked away, one tick short of the length: its place against his rig, axis ${i}`).toBeCloseTo(firstOnRig[i], 5);
      // The boat of the end carried him on meanwhile, and the line with him: in the world it is not where it was laid.
      const went = Math.hypot(s.walker.rig.p[0] - laidAt[0], s.walker.rig.p[2] - laidAt[2]);
      expect(went, 'the floor carried the walker on through these ticks').toBeGreaterThan(config.messages.readDistanceM);
      expect(Math.hypot(lines[0].at[0] - first[0], lines[0].at[2] - first[2]), 'the line went with him').toBeGreaterThan(went / 2);
      console.log(`the end's line on the boat: in ${AWAY - 1} ticks the floor carried the walker ${went.toFixed(2)} m ; the line kept its place against his rig`);
      // The tick that makes the length: laid anew before his head.
      await step(1);
      await seen();
      s = await state();
      lines = await drawn(ENDING_WORDS_ID);
      const anew = lines[0].at;
      // This tick is also the first tick of the lift of a low head (src/capture/headset.ts): the page says of itself how much of it has come.
      const liftAtAnew = (await info()).world.device.lift.nowM;
      expect(liftAtAnew, 'the lift at its first tick: one tick\'s share of engine.headsetLowerMps').toBeCloseTo(LIFT_SHARE, 9);
      const wantAnew = beforeHead(s.walker.head, floorY, numbersAt(heightM + liftAtAnew));
      for (const i of [0, 1, 2]) expect(anew[i], `laid anew, axis ${i}`).toBeCloseTo(wantAnew[i], 5);
      expect(turnedAwayDegrees(s.walker.head, anew)).toBeLessThan(0.01);
      expect(turnedAwayDegrees(s.walker.head, carried(rigOf(s), firstOnRig)), 'where it stood before, on his rig, lies this far to his side').toBeGreaterThan(config.engine.headsetEndingAwayDegrees);
      const anewOnRig = inRig(rigOf(s), anew);

      // The lift comes on, tick by tick, to its rest (the lead's rulings SS-19 of Dec 14, 2026, point 4, and SS-20,
      // point 1): between the lift's first tick and its rest the end's line keeps its place on his rig, and it is
      // laid anew once, at the tick the lift rests, and not more.
      const liftTicks = Math.ceil((EYES - ROOM.at[1]) / LIFT_SHARE);
      expect(liftTicks).toBeGreaterThan(2);
      let stoodOnRig = anewOnRig;
      let laidAnew = 0;
      for (let tick = 2; tick <= liftTicks; tick += 1) {
        await step(1);
        await seen();
        s = await state();
        lines = await drawn(ENDING_WORDS_ID);
        expect(lines.map((line) => line.text), `tick ${tick} of the lift`).toEqual([SESSION_ENDED_WORDS]);
        const lift = (await info()).world.device.lift;
        expect(lift.rests, `tick ${tick} of the lift: it rests at its last tick alone`).toBe(tick === liftTicks);
        expect(lift.nowM, `tick ${tick} of the lift`).toBeCloseTo(Math.min(EYES - ROOM.at[1], tick * LIFT_SHARE), 6);
        const stands = inRig(rigOf(s), lines[0].at);
        const moved = Math.hypot(stands[0] - stoodOnRig[0], stands[1] - stoodOnRig[1], stands[2] - stoodOnRig[2]) > 0.000005;
        expect(moved, `tick ${tick} of the lift: the line is laid anew at the tick the lift rests, and at no other`).toBe(tick === liftTicks);
        if (moved) laidAnew += 1;
        stoodOnRig = stands;
      }
      expect(laidAnew, 'between the lift\'s first tick and its rest the end\'s line is laid anew once').toBe(1);
      // Where it is laid then: at his rested eyes, walk.eyeHeightM over the floor of his rig, straight before his head.
      const rested = lines[0].at;
      expect(s.walker.head.p[1] - floorY, 'his rested eyes').toBeCloseTo(EYES, 5);
      const wantRested = beforeHead(s.walker.head, floorY, numbersAt(sessionWordsHeightM(EYES, HEIGHTS)));
      for (const i of [0, 1, 2]) expect(rested[i], `laid anew at the lift's rest, axis ${i}`).toBeCloseTo(wantRested[i], 5);
      expect(rested[1] - floorY, 'at his rested eyes, 1.65 m').toBeCloseTo(1.65, 5);
      expect(turnedAwayDegrees(s.walker.head, rested), 'straight before his head').toBeLessThan(0.01);
      const restedOnRig = inRig(rigOf(s), rested);
      // And after the rest it stands: a second on, the lift and the line are where they were.
      await step(hz);
      await seen();
      s = await state();
      lines = await drawn(ENDING_WORDS_ID);
      now = inRig(rigOf(s), lines[0].at);
      for (const i of [0, 1, 2]) expect(now[i], `a second after the lift's rest: its place against his rig, axis ${i}`).toBeCloseTo(restedOnRig[i], 5);
      expect((await info()).world.device.lift).toEqual({ toM: expect.closeTo(EYES - ROOM.at[1], 6), nowM: expect.closeTo(EYES - ROOM.at[1], 6), rests: true });

      // One trigger alone, through more than the length: the first sentence stands, nothing starts.
      await trigger('main', 1);
      await seen();
      await step(HOLD + 5);
      await seen();
      expect((await drawn(ENDING_WORDS_ID)).map((line) => line.text), 'one trigger alone').toEqual([SESSION_ENDED_WORDS]);
      expect((await state()).walker.table.at).toBe(played.lastAt);

      // Both held: the second sentence, in the same place; let go one tick short of the length: the first again.
      await trigger('other', 1);
      await seen();
      await step(HOLD - 1);
      await seen();
      lines = await drawn(ENDING_WORDS_ID);
      expect(lines.map((line) => line.text), 'both held, one tick short of the length').toEqual([SESSION_HOLDING_WORDS]);
      s = await state();
      now = inRig(rigOf(s), lines[0].at);
      for (const i of [0, 1, 2]) expect(now[i], `the second sentence stands where the first stood on his rig after the lift rested, axis ${i}`).toBeCloseTo(restedOnRig[i], 5);
      expect(s.walker.table.at).toBe(played.lastAt);
      const endTick = s.tick;
      await trigger('other', 0);
      await seen();
      await step(1);
      await seen();
      expect((await drawn(ENDING_WORDS_ID)).map((line) => line.text), 'let go early').toEqual([SESSION_ENDED_WORDS]);
      expect((await state()).tick, 'nothing started').toBe(endTick + 1);
      expect(await notice(), 'the flat page\'s own words stand through all of it').toBe(ENDED_WORDS);

      // Held anew through the whole length: one tick short nothing; at the tick that makes it the walk starts again.
      await trigger('other', 1);
      await seen();
      await step(HOLD - 1);
      expect((await state()).tick, 'one tick short of the second hold').toBe(endTick + HOLD);
      const before = await info();
      await step(1);
      s = await state();
      expect(s.tick, 'the walk started again: its first tick is still to be made').toBe(0);
      expect(s.preset).toBe(START_PRESET);
      expect(s.seed).toBe(start.seed);
      expect({ walker: s.walker, slots: s.slots }, 'the state is the start\'s own').toEqual({ walker: start.walker, slots: start.slots });
      expect(await notice(), 'the flat page\'s words are taken away, as its key takes them').toBeNull();

      // Through the dark: the frame of the start-again has every pixel of each eye in the page's own dark.
      let read = await eyes();
      expect(read.passes, 'the frame of the start-again').toContain(SESSION_PASS_DARK);
      expect(read.passes).not.toContain(SESSION_PASS_FLASH);
      for (const eye of read.eyes.filter((e) => e.pixels > 0)) {
        expect(eye.colours.length, 'one colour over the whole eye').toBe(1);
        expect(eye.colours[0].slice(0, 3)).toEqual([...AGAIN_DARK_COLOUR]);
        expect(eye.colours[0][3]).toBe(eye.pixels);
      }
      expect(await drawn(ENDING_WORDS_ID), 'the end\'s line is gone').toEqual([]);
      // The lift is the walk's own (the lead's ruling SS-19 of Dec 14, 2026, point 2 (a)): he was lifted one tick before
      // the start-again, and at its frame, the one whose every pixel is the page's own dark, the lift is none and
      // nothing is read: his eyes are drawn at his own head, 1.20 m over the start's rig, inside the dark.
      expect(before.world.device.lift, 'one tick before the start-again: lifted').toEqual({ toM: expect.closeTo(EYES - ROOM.at[1], 6), nowM: expect.closeTo(EYES - ROOM.at[1], 6), rests: true });
      const darkDevice = (await info()).world.device;
      expect(darkDevice.lift, 'at the frame of the start-again: no lift, and the read begins anew').toEqual({ toM: null, nowM: 0, rests: false });
      expect(darkDevice.raisedM).toBe(0);
      const darkStands = onRig(s.walker.rig, ROOM.at);
      for (const eye of read.eyes) expect(eye.at[1], 'an eye of the dark frame: at his own head\'s height, the lift gone').toBeCloseTo(darkStands[1] - (s.walker.sunkM ?? 0), 4);

      // The session lives: the page was not loaded anew, the session did not end, and its frames go on.
      const after = await info();
      expect(loads, 'the page was loaded once').toBe(1);
      expect(await page.evaluate(() => window.sameDocument === true), 'the same document').toBe(true);
      expect(after.world.device.inSession).toBe(true);
      expect(after.world.device.frames).toBeGreaterThan(before.world.device.frames);
      expect(after.world.device.framesDrawn).toBeGreaterThan(before.world.device.framesDrawn);

      // The triggers still down, he moves in his room: the ticks run, nothing starts again, and the dark goes by even shares.
      await head(ROOM_AFTER.at, 0);
      await seen();
      await step(1);
      s = await state();
      expect(s.tick, 'the ticks run').toBe(1);
      read = await eyes();
      expect(read.passes, 'a tick after the start-again').toContain(SESSION_PASS_DARK);
      await step(DARK - 2);
      read = await eyes();
      expect(read.passes, 'one tick short of the dark\'s length').toContain(SESSION_PASS_DARK);
      await step(1);
      read = await eyes();
      expect(read.passes, 'the dark\'s length over').not.toContain(SESSION_PASS_DARK);
      expect(read.eyes.filter((e) => e.pixels > 0).some((eye) => eye.colours.length > 1), 'the world is drawn again').toBe(true);
      // What a frame of the session in the live page is made of, for the lead's reading (SS-8, point 4): printed, not judged.
      console.log(`the live page in a session, tier rough: a frame's passes are ${JSON.stringify(read.passes)}; the look draws the sample: ${String((await info()).scene.lookDraws)}; ${(await info()).world.device.colour ?? ''}`);
      s = await state();
      expect(s.tick).toBe(DARK);
      expect(s.walker.table.at, 'at the start, not at the end').toBe(start.walker.table.at);

      // His own standing place in his room is kept: the eyes are drawn where his head stands in his room, on the start's rig.
      const stands = onRig(s.walker.rig, ROOM_AFTER.at);
      // Every eye the device names has its place, also one it gives no width on this small page: the middle is of them all.
      expect(read.eyes.length, 'two eyes').toBe(2);
      const middle = [0, 1, 2].map((i) => read.eyes.reduce((sum, e) => sum + e.at[i], 0) / read.eyes.length);
      for (const i of [0, 1, 2]) expect(middle[i], `the middle of the eyes, axis ${i}`).toBeCloseTo(stands[i] - (i === 1 ? (s.walker.sunkM ?? 0) : 0), 4);
      for (const i of [0, 1, 2]) expect(s.walker.head.p[i], `the state's head, axis ${i}`).toBeCloseTo(stands[i], 4);
      console.log(`after the start-again, tick ${s.tick}: his head stands at ${ROOM_AFTER.at.join(' ')} in his room; the eyes are drawn ${Math.hypot(...[0, 1, 2].map((i) => middle[i] - stands[i] + (i === 1 ? (s.walker.sunkM ?? 0) : 0))).toExponential(2)} m from that place on the state's rig`);

      // Tall after the start-again: the new walk's read, engine.headsetLiftSeconds from its first tick, finds 1.80 m and lifts nobody.
      expect(DARK).toBeLessThan(LIFT_TICKS);
      expect((await info()).world.device.lift, 'the new read still runs').toEqual({ toM: null, nowM: 0, rests: false });
      await step(LIFT_TICKS - DARK - 1);
      expect((await info()).world.device.lift, 'one tick short of the new read\'s length').toEqual({ toM: null, nowM: 0, rests: false });
      await step(1);
      expect((await info()).world.device.lift, 'the new read is over: no lift').toEqual({ toM: 0, nowM: 0, rests: true });
      await step(hz);
      await seen();
      s = await state();
      expect(s.tick).toBe(LIFT_TICKS + hz);
      expect(s.walker.head.p[1] - s.walker.rig.p[1], 'his eyes are his own, 1.80 m over his rig').toBeCloseTo(ROOM_AFTER.at[1], 4);
      expect((await info()).world.device.raisedM).toBe(0);

      await trigger('main', 0);
      await trigger('other', 0);
      expect(await page.evaluate(() => window.showcase.leaveHeadset())).toEqual({ inSession: false });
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
