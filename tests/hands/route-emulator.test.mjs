// Two places of the route in the headset emulator where the hands carry the way on (the deputy's notes n3916
// and n3917 of Dec 10, 2026, 10:37 PM MT: "the disc fitted at the gate, the way out with the idol, by the
// device's inputs alone"). After the page run of n3801 (the things taken where the route has them) these two
// stood UNKNOWN: whether a walker in a session can fit and turn the stone disc at the round door, and whether
// he comes out of the temple to the boat with the idol in his hand.
// On the site as it is built, with the emulator (iwer, a dev dependency) put into the page by the browser's
// driver, as tests/hands/disc-emulator.test.mjs has it. The performer's whole take, made in node at this head,
// is loaded on the page and carries the walker by its own inputs to a few seconds before the place; there a
// session is entered, and from that tick the device alone makes the inputs of every tick (src/capture/
// interface.ts: a headset in a session drives the run, and the take's list is read no more).
// 1. The disc: the take carries him to before the tick it fits the disc. In the session both controllers are
//    closed on the disc, the stick of the other hand walks him to the socket if his feet are not at it, both
//    hands are held at the socket and opened: the table has the disc fitted. Both hands close on it there and
//    the line between them is turned, a little each tick, by the unit's build's turnHomeDeg: the table has
//    the disc turned home.
// 2. The way out: the take carries him to before the tick it takes the idol. In the session the stick walks
//    him to it, a controller is held at it and squeezed: the idol is in his hand and the table is where the
//    take stood then. From there his head turns to the next point of the way the take went out by, four
//    times a second, and the stick of the other hand is pushed: no run (a headset walks), no look at the
//    take's clock. Where the table sets him back he goes on from where it put him. He is aboard, the boat
//    carries him, and the table ends where the take's ends, the idol in his hand.
// Read from the page's state, never from a picture: this file draws its page small, saves no picture and opens
// none. What the way out took is written to the test's output: the ticks, the set-backs, the states.
// NOT held here: the rest of the route in a session (the things taken: the page run of n3801 and the files
// beside this one), what a person's arm reaches (the controllers are put where the thing is; how far that is
// from his head is written, not judged), and anything of how it looks.
// The test hands the page's display frames out itself, as tests/hands/page.test.mjs does. A page whose
// graphics context the machine lost is taken once more, and no third time (tests/hands/once-more.mjs).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { HANDS } from '../../src/hands/numbers.ts';
import { inRig } from '../../src/hands/testing.ts';
import { buildOf as performBuild } from '../../src/perform/numbers.ts';
import { worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import { within } from '../../src/scenes/area.ts';
import { UNIT as GATE, discRows, discSize, socketShape } from '../../src/scenes/gate/system.ts';
import { onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-route', 'dist');
/** How long the build, or one case, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 1500000;
/** After how long the way out stops and says how far he came, so that a slow machine still measures: the file's own bound. */
const WAY_MS = 1320000;
/** After how many ticks of the way out a line says where he is. The file's own. */
const TELL_TICKS = 1200;
/** The page is drawn small: nothing is read from its picture. The file's own number, none of the world's. */
const SMALLER = 8;
/** How many seconds before the place the take hands him over to the device. The file's own. */
const LEAD_SECONDS = 2;
/** How many times a second his head is turned to the way and the device read. The file's own. */
const AIMS_A_SECOND = 4;
/**
 * How far ahead on the way he aims, how far off it he counts as lost, in lengths of a step. The file's own. One
 * step ahead, as a person looks at the gap he walks to: aimed two steps ahead and twice a second he cut the corner
 * before the round door's last gap and stood beside it (MEASURED, Dec 10, 2026: 0.04 m off the gap's line, his head
 * 5.5 degrees off straight, some 15,000 ticks), which is the escape's to answer and no case of this file.
 */
const AHEAD_STEPS = 1;
const LOST_STEPS = 6;
/** How many times the ticks the take needed the way out may take him. The file's own bound. */
const SLOWER_MOST = 3;
/** In how many ticks the hands turn the disc home. The file's own. */
const TURN_TICKS = 30;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
const hz = config.clock.tickHz;
const world = worldOf(rootPath());
const tools = world.table.tools;
const sideOfHand = (hand) => (hand === 'other' ? OTHER_HAND_SIDE : MAIN_HAND_SIDE);
const both = [MAIN_HAND_SIDE, OTHER_HAND_SIDE];
const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const fixed = (p) => p.map((v) => v.toFixed(2)).join(',');
let server;
let launched;
let taken;
const contexts = [];

/** The whole take, made once in node: where the table stood and where his feet were at every tick, and each thing's place. */
function theTake() {
  const disc = discRows(world);
  const feet = [];
  const ats = [];
  const first = {};
  const before = {};
  const performed = perform(world, performBuild(world).wholeTake, world.sources.config.seed, (was, inputs, state) => {
    feet[state.tick] = [state.walker.feet[0], state.walker.feet[1], state.walker.feet[2]];
    ats[state.tick] = state.walker.table.at;
    for (const t of tools) {
      const now = String(state.walker.table.tools[t.id]);
      if (first[t.id] === undefined && before[t.id] !== undefined && before[t.id] !== 'hand' && now === 'hand') first[t.id] = state.tick;
      before[t.id] = now;
    }
  });
  return { performed, take: performed.take.take, feet, ats, first, disc, ends: performed.played.state.walker.table.at, ticks: performed.played.ticks };
}

beforeAll(async () => {
  taken = theTake();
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

const again = async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  launched = await launchBrowser();
};

/**
 * A page with the emulator in it, the take loaded and stepped by its own inputs to a tick. Nothing of the
 * device is touched yet: `enter` does that, with the controllers where the case puts them.
 */
async function pageAt(tick) {
  const opened = await openPage(launched.browser, small);
  contexts.push(opened.context);
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await opened.context.addInitScript(`${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });`);
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'headset' }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  const state = () => page.evaluate(() => window.showcase.state());
  const step = (ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
  await page.evaluate((format) => window.showcase.setFormat(format), small);
  await page.evaluate((t) => window.showcase.loadTake(t), { preset: taken.take.preset, seed: taken.take.seed, inputs: taken.take.inputs });
  let s = await state();
  for (let left = tick - s.tick; left > 0; left -= hz * 60) await step(Math.min(left, hz * 60));
  s = await state();
  // The page's display frames are handed out by the test: one at each call of `seen`.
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
  const seen = () => page.evaluate(() => {
    const from = window.showcase.info().world.device.frames;
    const ran = window.frame();
    return { from, ran, now: window.showcase.info().world.device.frames };
  });
  const stick = (c, x, y) => page.evaluate(([which, ax, ay]) => window.emulator.controllers[which].updateAxes('thumbstick', ax, ay), [c, x, y]);
  const put = (at) => page.evaluate((to) => { for (const c of Object.keys(to)) window.emulator.controllers[c].position.set(to[c][0], to[c][1], to[c][2]); }, at);
  const squeeze = (list, value) => page.evaluate(([cs, v]) => { for (const c of cs) window.emulator.controllers[c].updateButtonValue('squeeze', v); }, [list, value]);
  const face = (q) => page.evaluate((to) => { window.emulator.quaternion.set(to[0], to[1], to[2], to[3]); }, q);
  /** Where a hand rests before a head that faces a way of the rig's frame. */
  const rest = (yawDeg) => Object.fromEntries(['main', 'other'].map((hand) => [sideOfHand(hand), handHeld(hand, [0, config.walk.eyeHeightM, 0], yawDeg, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM }).p]));
  /** The session entered: the head at the height of his eyes, each controller where `at` has it, closed where `closed` names it. */
  const enter = async (at, closed) => {
    await page.evaluate(({ eye, to }) => {
      const e = window.emulator;
      e.primaryInputMode = 'controller';
      e.position.set(0, eye, 0);
      for (const c of Object.keys(to)) e.controllers[c].position.set(to[c][0], to[c][1], to[c][2]);
    }, { eye: config.walk.eyeHeightM, to: at });
    if (closed.length > 0) await squeeze(closed, 1);
    const entered = await page.evaluate(() => window.showcase.enterHeadset());
    expect(entered.inSession, 'a session of the emulator is entered').toBe(true);
    const frame = await seen();
    expect(frame.now, 'the device read the first frame of the session').toBeGreaterThan(frame.from);
    await step(1);
    return state();
  };
  /** The stick of the other hand walks him toward a point until his feet are within so far of it on the plan, or come no nearer for a second. */
  const walkTo = async (s0, point, nearM) => {
    const awayM = onPlan(point, s0.walker.feet);
    if (awayM <= nearM) return s0;
    await face(inRig(s0, s0.walker.head.p, headingOf(point[0] - s0.walker.feet[0], point[2] - s0.walker.feet[2])).q);
    await seen();
    await stick(sideOfHand('other'), 0, -1);
    await seen();
    await page.evaluate(([to, near, still, most]) => {
      const off = (x) => Math.hypot(x.walker.feet[0] - to[0], x.walker.feet[2] - to[2]);
      let x = window.showcase.state();
      let stood = 0;
      while (off(x) > near && stood < still && x.tick < most) {
        const b = off(x);
        window.showcase.step(1);
        x = window.showcase.state();
        stood = off(x) < b ? 0 : stood + 1;
      }
    }, [point, nearM, hz, s0.tick + Math.ceil((4 * hz * awayM) / Math.min(config.walk.walkSpeedMps, config.walk.wadeSpeedMps))]);
    await stick(sideOfHand('other'), 0, 0);
    await seen();
    await step(1);
    return state();
  };
  return { page, said, s, state, step, seen, stick, put, squeeze, face, rest, enter, walkTo };
}

const holdsOf = (x) => Object.fromEntries(Object.entries(x.slots[HANDS].hands).map(([h, v]) => [h, v.holds ?? null]));
const placeOf = (x, id) => String(x.walker.table.tools[id]);
const headTo = (x, p) => Math.hypot(p[0] - x.walker.head.p[0], p[1] - x.walker.head.p[1], p[2] - x.walker.head.p[2]);

describe('the route in a session of the headset emulator, where the hands carry the way on', () => {
  it('fits the stone disc into the socket of the round door and turns it home, with both controllers and nothing else', async () => {
    const { fit, turn, fitted, home } = taken.disc;
    const disc = tools.find((t) => t.id === fit.thing);
    const fitTick = taken.ats.findIndex((at) => fitted.has(at));
    expect(fitTick, 'the take fits the disc').toBeGreaterThan(0);
    const T = fitTick - LEAD_SECONDS * hz;
    await onceMore(async (ran) => {
      const p = await pageAt(T);
      let s = p.s;
      expect(s.walker.table.at, 'the take stands where the fit leads from').toBe(fit.from);
      expect(placeOf(s, disc.id), 'the take carries the disc').toBe('hand');
      const lies = s.slots[HANDS].things[disc.id].pose.p;
      const grips = inRig(s, lies).p;
      s = await p.enter(Object.fromEntries(both.map((c) => [c, grips])), both);
      expect(placeOf(s, disc.id), 'the disc in the session, both controllers closed on it').toBe('hand');
      expect(Object.values(holdsOf(s)).sort(), 'both hands hold it').toEqual([disc.id, disc.id]);
      const socket = socketShape(world.sources);
      const centre = [socket.centre[0], socket.centre[1], socket.centre[2]];
      const reachM = config.hands.build.reachM;
      const from = s.tick;
      s = await p.walkTo(s, centre, reachM);
      // Both hands at the socket, one to each side of its middle along x (the line the gate reads), a quarter of the disc out.
      const outM = discSize(world.sources).acrossM / 4;
      const across = (deg, sign) => [centre[0] + sign * outM * Math.cos((deg * Math.PI) / 180), centre[1] + sign * outM * Math.sin((deg * Math.PI) / 180), centre[2]];
      const handsAt = (deg) => ({ [both[0]]: across(deg, 1), [both[1]]: across(deg, -1) });
      for (const at of Object.values(handsAt(0))) expect(within(socket, at), `a hand at ${fixed(at)} is at the socket`).toBe(true);
      const inRigOf = (x, at) => Object.fromEntries(Object.entries(at).map(([c, q]) => [c, inRig(x, q).p]));
      await p.put(inRigOf(s, handsAt(0)));
      await p.seen();
      await p.step(1);
      s = await p.state();
      expect(placeOf(s, disc.id), 'the disc carried to the socket').toBe('hand');
      const headM = headTo(s, centre);
      await p.squeeze(both, 0);
      await p.seen();
      await p.step(2);
      s = await p.state();
      console.log(`the disc in a session${ran ? ' (run once more)' : ''}: handed over at tick ${T}, ${LEAD_SECONDS} s before the take fits it; walked ${s.tick - from} ticks; his head ${headM.toFixed(3)} m from the socket's middle as he lets go; the table at ${s.walker.table.at}, the disc ${placeOf(s, disc.id)}, tick ${s.tick}`);
      expect(fitted.has(s.walker.table.at), `the table after both hands opened at the socket: ${s.walker.table.at}`).toBe(true);
      expect(s.walker.table.at).toBe(fit.to);
      expect(placeOf(s, disc.id), 'the disc is out of his hands').not.toBe('hand');
      // Both hands close on it at the socket, and the line between them is turned.
      expect(s.walker.table.at, 'the turn leads from where the fit led to').toBe(turn.from);
      await p.squeeze(both, 1);
      await p.seen();
      await p.step(1);
      const homeDeg = config.units[GATE].build.disc.turnHomeDeg;
      expect(homeDeg, 'the unit\'s build says how far the disc turns home').toBeGreaterThan(0);
      const turnedAt = s.tick;
      for (let k = 1; k <= TURN_TICKS + 2 && !home.has(s.walker.table.at); k += 1) {
        await p.put(inRigOf(s, handsAt((k * homeDeg) / TURN_TICKS)));
        await p.seen();
        await p.step(1);
        s = await p.state();
      }
      console.log(`the disc in a session: turned home in ${s.tick - turnedAt} ticks; the table at ${s.walker.table.at}, tick ${s.tick}; page errors ${p.said.length}${p.said.length ? `: ${p.said[0].slice(0, 200)}` : ''}`);
      expect(home.has(s.walker.table.at), `the table after the hands turned the disc by ${homeDeg} degrees: ${s.walker.table.at}`).toBe(true);
      expect(s.walker.table.at).toBe(turn.to);
      expect(p.said, 'the page threw nothing').toEqual([]);
    }, again);
  }, TEST_MS);

  it('takes the idol and comes out to the boat with it in his hand: the head turned to the way, the stick pushed, no run, and the table ends where the take\'s ends', async () => {
    const idol = tools.find((t) => t.id === world.table.areas.flatMap((area) => area.acts).find((a) => a.to === taken.ends)?.needs?.inHand?.[0]);
    expect(idol, 'the last act of the table needs a thing in the hand').toBeTruthy();
    const takeTick = taken.first[idol.id];
    expect(takeTick, 'the take takes the idol').toBeGreaterThan(0);
    const T = takeTick - LEAD_SECONDS * hz;
    // The way the take went out by, from the tick it took the idol: a point each time its feet were a quarter of a step on.
    const stepM = config.walk.stepLengthM;
    const way = [];
    for (let t = takeTick; t < taken.feet.length; t += 1) {
      const f = taken.feet[t];
      if (f && (way.length === 0 || onPlan(f, way[way.length - 1]) >= stepM / 4)) way.push(f);
    }
    const last = way.length - 1;
    const tookTicks = taken.ticks - takeTick;
    await onceMore(async (ran) => {
      const began = Date.now();
      const p = await pageAt(T);
      const loadedMs = Date.now() - began;
      let s = await p.enter(p.rest(0), []);
      const reachM = config.hands.build.reachM;
      const lies = s.slots[HANDS].things[idol.id].pose.p;
      s = await p.walkTo(s, lies, reachM);
      const hand = sideOfHand(config.hands.items[idol.id].hand);
      const now = s.slots[HANDS].things[idol.id].pose.p;
      const headM = headTo(s, now);
      await p.put({ [hand]: inRig(s, now).p });
      await p.seen();
      await p.step(1);
      await p.squeeze([hand], 1);
      await p.seen();
      await p.step(2);
      s = await p.state();
      expect(placeOf(s, idol.id), `the ${idol.id} after the squeeze`).toBe('hand');
      expect(s.walker.table.at, 'the table where the take stood when it took the idol').toBe(taken.ats[takeTick]);
      const tookAt = s.tick;
      console.log(`the way out in a session${ran ? ' (run once more)' : ''}: handed over at tick ${T}; the ${idol.id} taken at tick ${tookAt}, his head ${headM.toFixed(3)} m from it; the table at ${s.walker.table.at}; the take went out in ${tookTicks} ticks over ${way.length} points`);
      // From here: his head to the next point of the way, the stick pushed, four times a second.
      const each = Math.max(1, Math.round(hz / AIMS_A_SECOND));
      const most = tookAt + SLOWER_MOST * tookTicks;
      const other = sideOfHand('other');
      let j = 0;
      let setBacks = 0;
      let at = s.walker.table.at;
      const passed = [`${at}@${s.tick}`];
      let w = { tick: s.tick, walker: s.walker, idol: placeOf(s, idol.id) };
      const wentAt = Date.now();
      let told = s.tick;
      console.log(`the way out in a session: the page stood at tick ${T} after ${(loadedMs / 1000).toFixed(1)} s; the idol in his hand after ${((wentAt - began) / 1000).toFixed(1)} s`);
      while (w.walker.table.at !== taken.ends && w.tick < most && w.idol === 'hand' && Date.now() - began < WAY_MS) {
        const feet = w.walker.feet;
        if (onPlan(feet, way[j]) > LOST_STEPS * stepM) {
          // Set back, or carried: he goes on from the point of the way nearest to where he stands.
          let best = 0;
          for (let k = 1; k <= last; k += 1) if (onPlan(feet, way[k]) < onPlan(feet, way[best])) best = k;
          if (best < j) setBacks += 1;
          j = best;
        }
        while (j < last && onPlan(feet, way[j]) < AHEAD_STEPS * stepM) j += 1;
        const heading = headingOf(way[j][0] - feet[0], way[j][2] - feet[2]);
        const yawDeg = heading - w.walker.rig.yawDeg;
        const push = j === last && onPlan(feet, way[last]) < stepM / 4 ? 0 : -1;
        w = await p.page.evaluate(([q, hands, side, ax, n, id]) => {
          const e = window.emulator;
          e.quaternion.set(q[0], q[1], q[2], q[3]);
          for (const c of Object.keys(hands)) e.controllers[c].position.set(hands[c][0], hands[c][1], hands[c][2]);
          e.controllers[side].updateAxes('thumbstick', 0, ax);
          window.frame();
          window.showcase.step(n);
          const x = window.showcase.state();
          return { tick: x.tick, walker: x.walker, idol: String(x.walker.table.tools[id]) };
        }, [inRig(w, w.walker.head.p, heading).q, p.rest(yawDeg), other, push, each, idol.id]);
        if (w.walker.table.at !== at) { at = w.walker.table.at; passed.push(`${at}@${w.tick}`); console.log(`the way out in a session: ${at} at tick ${w.tick}, ${w.tick - tookAt} ticks from the idol; point ${j} of ${last}; set back ${setBacks} times`); }
        if (w.tick - told >= TELL_TICKS) { told = w.tick; console.log(`the way out in a session: tick ${w.tick}, ${w.tick - tookAt} ticks from the idol in ${((Date.now() - wentAt) / 1000).toFixed(1)} s; his feet ${fixed(w.walker.feet)}, ${onPlan(w.walker.feet, way[j]).toFixed(2)} m from point ${j} of ${last}; the table at ${w.walker.table.at}`); }
      }
      const wentMs = Date.now() - wentAt;
      s = await p.state();
      console.log(`the way out in a session: ${s.tick - tookAt} ticks from the idol in ${(wentMs / 1000).toFixed(1)} s (the take: ${tookTicks} ticks); went back to an earlier point of the way ${setBacks} times; the table at ${s.walker.table.at} (the take ends at ${taken.ends}); the ${idol.id} ${placeOf(s, idol.id)}; his feet ${fixed(s.walker.feet)}; point ${j} of ${last}`);
      console.log(`the way out in a session, the states: ${passed.join(' ')}`);
      console.log(`the way out in a session: page errors ${p.said.length}${p.said.length ? `: ${p.said[0].slice(0, 200)}` : ''}`);
      expect(placeOf(s, idol.id), `the ${idol.id} at the end`).toBe('hand');
      expect(s.walker.table.at, `the table at the end, after ${s.tick - tookAt} ticks`).toBe(taken.ends);
      expect(p.said, 'the page threw nothing').toEqual([]);
    }, again);
  }, TEST_MS);
});
