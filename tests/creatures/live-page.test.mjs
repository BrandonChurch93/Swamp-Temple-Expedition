// Both creatures passed on a live page of the site as it is built, by the keys and the mouse alone.
// The node cases beside this file step the world by its own inputs; the page's cases of walk and of hands hold
// the page in `capture`, where a tick is stepped by `window.showcase.step`. Neither runs the page's own frame of
// `live`: the display hands a frame, the page's clock runs the ticks of the time since the frame before, the
// desktop device makes the inputs from the keys held and the mouse moved, and the frame is drawn. That is the
// loop a person's machine runs, and here it is run through the alligators' crossing and through the fight.
//
// No wait of the world is waited out here (kit/05-ARCHITECTURE.md, Tests). The file hands the display's frames out
// itself, as tests/core/page.test.mjs does for its pages: from the page's first script on, a frame the page asks
// for waits in a list, and `window.frame(ms)` runs that list once with a time `ms` after the frame before. The
// page's clock runs the ticks of just that long; the file reads the tick the page says and never a time.
// A frame is handed FRAME_TICKS ticks after the one before, and the address lifts the most ticks of one drawn
// frame to that for the load by the proofs' switch (src/capture/catch-up.ts): this machine draws by its
// processors alone and a frame takes it a second and more. People get the config's `clock.maxCatchUpTicks`; what
// the page took is read from `info().catchUp` and held.
//
// One wait this file does make, and it is told here plainly: after each frame it hands, the file waits until the
// drawing side has drawn that frame, and only then hands the next (`drawn`, below). The wait asks a fence of the
// page's own drawing context; it steps no tick, changes no state, and the world's clock never reads it. It is
// bounded by DRAWN_MOST_MS of the machine's clock, and a wait that runs out fails the case in words of its own
// that name the frame and the bound.
//
// The follower is this file's own and a plain one: he sees the state once a frame and holds his keys until the
// next. At the alligators he walks the points of the layout's path from the set-back point before the water to
// the bank past it. At the spider he stands where the set-back point puts him, steps back while it rears, comes
// on to the fight's own gap when it stands off, and sweeps the blade by the mouse with the hand's key held.
// Read from the page's state and its events, never from a picture: the pages are drawn small.
//
// Each case also keeps the count of what the page draws of its creature while the fight runs: after every frame
// the page is asked what the list its picture is drawn from holds of the creature's part
// (`window.showcase.testscene.parts()`), and in the fight's own states that is one built model, not flagged a
// stand-in, with the ball it fills as drawn. The spider's fangs and legs are no things of their own in that list:
// the body's one file carries them, so the file the page loads is held to a joint for each of the record's two
// fangs and of its legs' bones.
// NOT held here: a person's machine at the config's own most ticks of a frame, a headset, the look of anything.
// Nor that the alligator's giving way is what lets him through: on a copy of the site whose alligator gives way to
// no one the first case stayed green (Dec 10, 2026); tests/creatures/alligator-gives-way.test.ts holds the giving way.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { CATCH_UP_WORD } from '../../src/capture/catch-up.ts';
import { ALLIGATOR_PARTS } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, alligatorNumbers } from '../../src/creatures/alligator/rig.ts';
import spiderRecord from '../../src/creatures/spider/body.json';
import { SPIDER_PART, lighterFiles, modelFile } from '../../src/creatures/spider/draw.ts';
import { SPIDER, spiderNumbers } from '../../src/creatures/spider/rig.ts';
import { makeWorld, setBackPresets } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allStates } from '../../src/walk/table.ts';
import { sources } from './hall.ts';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-creatures-live', 'dist');
/** How long the build, or one case, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 900000;
/** The ticks between two frames the file hands out, and what the address asks of the switch. The file's own. */
const FRAME_TICKS = 12;
/** The most frames a case hands out before it says the follower did not come through. The file's own bound. */
const MOST_FRAMES = 500;
/**
 * The most one wait for the drawing side may take, in milliseconds of the machine's clock, and how long the file
 * stands between two askings of the fence. The file's own bounds, no numbers of the world. The reason of the
 * figure: on a machine that draws by its processors alone the longest wait seen was 39,767 ms, after a page's
 * first frame, and about 2,000 ms after each later frame (a look of Dec 14, 2026, not a run of record; it ran
 * under this same bound and asked every 25 ms). The bound is about three times the longest wait seen.
 */
const DRAWN_MOST_MS = 120000;
const DRAWN_ASK_MS = 25;
/** How near a point of the path counts as reached, and how far off its line he lets himself be, in metres: the follower's own, for one look in FRAME_TICKS ticks. */
const REACH_M = 0.3;
const OFF_LINE_M = 0.12;
/** The blade's sweep: pixels of the mouse a tick, and how far to each side of the middle. The follower's own. */
const SWEEP_PX_A_TICK = 5;
const SWEEP_HALF_PX = 28;
/** The pages are drawn small: nothing is read from their picture. The page holds the mouse's sweep to both sides. */
const SMALLER = 20;
const size = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
/** The tier the pages are opened at, and the folder of the tree whose files the built site serves from its top. */
const TIER = 'rough';
const SERVED_FROM = 'public/';

const world = makeWorld(sources, gatherSystems());
const presetTo = (state) => setBackPresets(world).find((x) => x.row.to === state)?.name;
const unitOf = new Map(allStates(world.table).map((s) => [s.id, s.unit]));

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

// The display's frames, held: as `framesHeld` of tests/core/page.test.mjs. The time a frame is handed out with
// is the time of the frame before and the milliseconds the file gives; the page's clock runs the ticks of that.
const framesHeld = () => {
  if (window.framesWaiting) return;
  const waiting = new Map();
  let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; waiting.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { waiting.delete(which); };
  let handed = performance.now();
  window.frame = (after) => {
    const asked = [...waiting.values()];
    waiting.clear();
    handed += after;
    for (const each of asked) each(handed);
    return asked.length;
  };
  window.framesWaiting = () => waiting.size;
};

/** The frames each page has been handed so far, the first one of `openLive` counted: for the words of a failed wait. */
const handedOf = new WeakMap();

/** A call of the wait that cannot hang: what it gives, or the failure `late` makes, after `ms`. */
const within = (promise, ms, late) => {
  let timer;
  const ranOut = new Promise((_, no) => { timer = setTimeout(() => no(late()), Math.max(1, ms)); });
  return Promise.race([promise, ranOut]).finally(() => clearTimeout(timer));
};

/**
 * The wait for the drawing side after frame `handed` of a page: a fence laid behind everything the page has asked
 * drawn so far, asked until it is through. No tick is stepped and no state is changed by it. The whole wait is
 * bounded by DRAWN_MOST_MS; a run-out, or a fence that cannot be laid or asked, fails the case loudly.
 */
async function drawn(page, handed) {
  const began = Date.now();
  const left = () => DRAWN_MOST_MS - (Date.now() - began);
  const ranOut = () => new Error(`THE WAIT FOR THE DRAWING SIDE RAN OUT after frame ${handed} of this page: that frame was not drawn within ${DRAWN_MOST_MS} ms, this file's bound on one wait (DRAWN_MOST_MS)`);
  const fence = await within(page.evaluateHandle(() => {
    const gl = document.getElementById('view')?.getContext('webgl2') ?? null;
    if (!gl || gl.isContextLost()) return null;
    const laid = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    return laid;
  }), left(), ranOut);
  for (;;) {
    const answer = await within(page.evaluate((laid) => {
      const gl = document.getElementById('view')?.getContext('webgl2') ?? null;
      if (!gl) return 'the page has no drawing context of this kind';
      if (gl.isContextLost()) return 'the drawing context is lost';
      if (laid === null) return 'no fence could be laid';
      if (!gl.isSync(laid)) return 'the fence is not the context\'s own';
      if (gl.getSyncParameter(laid, gl.SYNC_STATUS) !== gl.SIGNALED) return 'not yet';
      gl.deleteSync(laid);
      return 'through';
    }, fence), left(), ranOut);
    if (answer === 'through') break;
    if (answer !== 'not yet') throw new Error(`THE WAIT FOR THE DRAWING SIDE FAILED after frame ${handed} of this page, ${Date.now() - began} ms into it (the bound: ${DRAWN_MOST_MS} ms): ${answer}`);
    if (left() <= 0) throw ranOut();
    await new Promise((done) => setTimeout(done, DRAWN_ASK_MS));
  }
  await fence.dispose().catch(() => undefined);
}

/** A live page of the whole world at a desktop, at a set-back point, its frames held; what it said in error. */
async function openLive(preset) {
  const { context, page } = await openPage(launched.browser, size);
  contexts.push(context);
  context.setDefaultTimeout(TEST_MS);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error') said.push(`error: ${m.text()}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  await context.addInitScript(framesHeld);
  const query = new URLSearchParams({ mode: 'live', tier: TIER, scene: 'world', device: 'desktop', preset, [CATCH_UP_WORD]: String(FRAME_TICKS) });
  await page.goto(`${server.url}?${query.toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { polling: 100, timeout: TEST_MS });
  await page.evaluate(async () => { await window.showcase.ready; });
  // The page's first frame begins its clock: no tick runs in it. It is drawn before the next is handed, as every frame is.
  await page.waitForFunction(() => window.framesWaiting() > 0, null, { polling: 100, timeout: TEST_MS });
  await page.evaluate(() => window.frame(0));
  handedOf.set(page, 1);
  await drawn(page, 1);

  // Ready is still under cover: the desktop refuses keys there, but holder remembers each press.
  const cover = () => page.evaluate(() => {
    const stage = document.getElementById('stage');
    if (!(stage?.querySelector(':scope > canvas#view') instanceof HTMLCanvasElement)) throw new Error('Missing live stage or canvas');
    return { covered: stage.classList.contains('covered'), hidden: document.getElementById('loading').hidden };
  });
  const start = await read(page);
  expect(start.fault, preset).toBeNull();
  expect(await cover(), 'the first live frame is under the loading line').toEqual({ covered: true, hidden: false });
  const waitFrame = async () => {
    const handed = handedOf.get(page) + 1;
    expect(await page.evaluate(() => window.frame(0)), `live startup frame ${handed} for ${preset}`).toBeGreaterThan(0);
    handedOf.set(page, handed);
    await drawn(page, handed);
    expect(await read(page), `unchanged start at frame ${handed} for ${preset}`).toEqual(start);
  };
  const open = { covered: false, hidden: true };
  const most = 8;
  for (let i = 0; i < most; i += 1) {
    await waitFrame();
    const { covered, hidden } = await cover();
    if (!covered && hidden) break;
    if (i === most - 1) throw new Error(`LIVE START STILL COVERED for ${preset} after ${most} extra frames: covered=${covered}, loading.hidden=${hidden}`);
  }
  // StartHold releases the desktop on the first frame that finds the cover gone.
  await waitFrame();
  expect(await cover(), preset).toEqual(open);
  expect(await page.evaluate(() => document.hasFocus()), `live page focused before input for ${preset}`).toBe(true);
  return { page, said };
}

/** What the page says of the walker and the two creatures at this tick. */
const read = (page) => page.evaluate(([alligator, spider]) => {
  const s = window.showcase.state();
  const g = s.slots?.[alligator];
  const sp = s.slots?.[spider];
  return {
    tick: s.tick, at: s.walker.table.at, x: s.walker.feet[0], z: s.walker.feet[2], yawDeg: s.walker.rig.yawDeg, fault: s.fault ?? null,
    y: s.walker.feet[1],
    animals: (g?.animals ?? []).length, action: sp?.action ?? null, spiderZ: sp?.body?.p?.[2] ?? null,
  };
}, [ALLIGATOR, SPIDER]);

/** One frame of the display, FRAME_TICKS ticks after the one before, and the wait until it is drawn; the state after it. */
async function frame(page) {
  const ran = await page.evaluate((ms) => window.frame(ms), (FRAME_TICKS * 1000) / config.clock.tickHz);
  expect(ran, 'a frame of the page waited to be run').toBeGreaterThan(0);
  const handed = handedOf.get(page) + 1;
  handedOf.set(page, handed);
  await drawn(page, handed);
  return read(page);
}

/** The keys held: those wanted go down, the others come up. */
function holder(page, all) {
  const down = new Set();
  return async (want) => {
    for (const k of all) {
      if (want.includes(k) && !down.has(k)) { await page.keyboard.down(k); down.add(k); }
      if (!want.includes(k) && down.has(k)) { await page.keyboard.up(k); down.delete(k); }
    }
  };
}

/** What the page's events tell: the set-backs, what the table refused, the hits. */
const told = (page) => page.evaluate(() => {
  const all = (window.showcase.events().events ?? []).map((x) => ({ tick: x.tick, kind: x.event.kind, event: x.event.event ?? null, id: x.event.id ?? null }));
  return {
    setBacks: all.filter((e) => e.kind === 'setBack'),
    refused: all.filter((e) => e.kind === 'refused'),
    hits: all.filter((e) => e.kind === 'table' && e.event?.kind === 'hit').map((e) => ({ tick: e.tick, hits: e.event.hits, of: e.event.of })),
  };
});

/** What the list the page's picture is drawn from holds of a part now: null where it holds nothing of it. */
const drawnOf = (page, part) => page.evaluate((id) => {
  const row = window.showcase.testscene.parts().find((x) => x.part === id);
  return row ? { models: row.models, flagged: row.flaggedModels, pieces: row.pieces, ball: row.ball !== null } : null;
}, part);

/** A count of the frames a part was asked in, and of those in which it was one built model with its ball. */
function counter(page, part) {
  const count = { asked: 0, drawn: 0, not: [] };
  return {
    count,
    async ask(s) {
      const row = await drawnOf(page, part);
      count.asked += 1;
      if (row && row.models === 1 && row.flagged === 0 && row.pieces === 0 && row.ball) count.drawn += 1;
      else count.not.push({ tick: s.tick, at: s.at, row });
    },
  };
}

/** The names of the joints of the skin in a built file: its first chunk is the text that lists them. */
function jointsOf(file) {
  const bytes = readFileSync(file);
  const doc = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
  return doc.skins.flatMap((skin) => skin.joints.map((i) => doc.nodes[i].name));
}

/** What the switch took for this load, as the page says it. */
const catchUpOn = (page) => page.evaluate(() => window.showcase.info().catchUp);

describe('both creatures on a live page, the display\'s frames handed out by the test', () => {
  it('a walker by the keys alone wades from the set-back point before the water past the alligators to the bank beyond, and is not set back', async () => {
    const n = alligatorNumbers(world);
    const xz = (p) => [p[0], p[2]];
    const areas = sources.layout.areas;
    // The way: the path of the water's area, then the first two points of the next area that has a path.
    const wadeAt = areas.findIndex((a) => a.unit === unitOf.get(n.states.eyes) && a.path.length > 0);
    expect(wadeAt, 'the layout has the area of the crossing, with a path').toBeGreaterThanOrEqual(0);
    const beyond = areas.slice(wadeAt + 1).find((a) => a.path.length > 0);
    const legs = [...areas[wadeAt].path.map((q) => xz(q.p)), ...beyond.path.slice(0, 2).map((q) => xz(q.p))];
    const preset = presetTo(n.states.pass);
    expect(preset, 'the table has a set-back point at the state where the alligator is first seen').toBeDefined();

    const { page, said } = await openLive(preset);
    expect(await catchUpOn(page)).toMatchObject({ most: FRAME_TICKS, configured: config.clock.maxCatchUpTicks, lifted: true });
    const keys = holder(page, ['KeyW', 'KeyS', 'KeyA', 'KeyD']);
    let s = await read(page);
    expect(s.at).toBe(n.states.pass);
    const from = s.tick;
    const start = s;
    const states = [s.at];
    // The big one's part: the first of the two; the second swims in the escape alone.
    const big = counter(page, ALLIGATOR_PARTS[0]);
    let leg = 0, frames = 0, mostAnimals = s.animals, mostTicks = 0;
    while (leg < legs.length && frames < MOST_FRAMES) {
      const dx = legs[leg][0] - s.x, dz = legs[leg][1] - s.z;
      if (Math.hypot(dx, dz) < REACH_M) { leg += 1; continue; }
      // The view stays as the set-back point has it: W goes along (-sin, -cos) of the yaw, D along (cos, -sin).
      const yaw = (s.yawDeg * Math.PI) / 180;
      const ahead = dx * -Math.sin(yaw) + dz * -Math.cos(yaw), right = dx * Math.cos(yaw) + dz * -Math.sin(yaw);
      const want = [];
      if (ahead > OFF_LINE_M) want.push('KeyW'); else if (ahead < -OFF_LINE_M) want.push('KeyS');
      if (right > OFF_LINE_M) want.push('KeyD'); else if (right < -OFF_LINE_M) want.push('KeyA');
      await keys(want);
      const was = s.tick;
      s = await frame(page);
      frames += 1;
      if (frames === 1) {
        const first = `first crossing frame with ${want.join('+')}: tick ${from} to ${s.tick}, xz ${start.x},${start.z} to ${s.x},${s.z}`;
        expect(await page.evaluate(() => window.showcase.info().world.device), first).toMatchObject({ name: 'desktop', used: true });
        expect(s.tick, first).toBeGreaterThan(from);
        expect(Math.hypot(s.x - start.x, s.z - start.z), first).toBeGreaterThan(0);
      }
      mostTicks = Math.max(mostTicks, s.tick - was);
      mostAnimals = Math.max(mostAnimals, s.animals);
      if (states.at(-1) !== s.at) states.push(s.at);
      // Held where its eyes are up beside him. The other states of the water are not held: there it may be under.
      if (s.at === n.states.eyes) await big.ask(s);
    }
    await keys([]);
    const events = await told(page);
    const how = `after ${frames} frames and ${s.tick - from} ticks he stands in ${s.at} at ${s.x.toFixed(2)}, ${s.z.toFixed(2)}, ${leg} of ${legs.length} points reached, through ${states.join(' > ')}`;
    expect(said, 'the page said no error').toEqual([]);
    expect(s.fault, how).toBeNull();
    // The page's own frame ran the ticks: the switch's most at the most, and it did run them.
    expect(mostTicks, how).toBeLessThanOrEqual(FRAME_TICKS);
    expect(s.tick - from, how).toBeGreaterThan(frames * config.clock.maxCatchUpTicks);
    expect(mostAnimals, 'an alligator was in the water he waded').toBeGreaterThan(0);
    expect(events.setBacks, how).toEqual([]);
    expect(events.refused, how).toEqual([]);
    expect(leg, how).toBe(legs.length);
    // He is past the water: in a state of the unit beyond it, having stood in the water's own on the way.
    expect(states.some((id) => unitOf.get(id) === areas[wadeAt].unit), how).toBe(true);
    expect(unitOf.get(s.at), how).toBe(beyond.unit);
    // The count: in every frame he stood where its eyes are up, the page's list held the big one as one built model.
    expect(big.count.asked, how).toBeGreaterThan(0);
    expect(big.count.not, `${ALLIGATOR_PARTS[0]} in ${big.count.drawn} of ${big.count.asked} frames of ${n.states.eyes}`).toEqual([]);
  }, TEST_MS);

  it('a walker by the keys and the mouse alone fells the spider from the set-back point at the webs: every hit is his, and he is not set back', async () => {
    const n = spiderNumbers(world);
    const preset = presetTo(n.states.webs);
    expect(preset, 'the table has a set-back point at the webs').toBeDefined();

    const { page, said } = await openLive(preset);
    expect(await catchUpOn(page)).toMatchObject({ most: FRAME_TICKS, configured: config.clock.maxCatchUpTicks, lifted: true });
    const keys = holder(page, ['KeyW', 'KeyS', 'KeyE']);
    const middle = [size.width / 2, size.height / 2];
    // The mouse is laid at the middle while the hand's key is held (it aims the hand then, not the view), and R
    // lays the hands to rest.
    await page.keyboard.down('KeyE'); await page.mouse.move(middle[0], middle[1]); await page.keyboard.up('KeyE');
    await page.keyboard.press('KeyR');
    let s = await frame(page);
    expect(s.at).toBe(n.states.webs);
    const from = s.tick;
    const states = [s.at];
    const body = counter(page, SPIDER_PART);
    const fight = [n.states.webs, n.states.rears, n.states.opening];
    await body.ask(s);
    let frames = 0, x = middle[0], way = 1, last = s.tick, mostTicks = 0;
    while (s.at !== n.states.fallen && frames < MOST_FRAMES) {
      let want = [];
      if (s.at === n.states.rears) want = s.action === 'rear' ? ['KeyS'] : [];
      else if (s.at === n.states.opening && s.action === 'standOff') {
        if (s.z - s.spiderZ > n.fightGapM) want = ['KeyW'];
        else {
          want = ['KeyE'];
          await keys(want);
          x = Math.max(middle[0] - SWEEP_HALF_PX, Math.min(middle[0] + SWEEP_HALF_PX, x + SWEEP_PX_A_TICK * way * Math.max(1, s.tick - last)));
          if (x >= middle[0] + SWEEP_HALF_PX || x <= middle[0] - SWEEP_HALF_PX) way = -way;
          await page.mouse.move(x, middle[1]);
        }
      }
      await keys(want);
      last = s.tick;
      s = await frame(page);
      frames += 1;
      mostTicks = Math.max(mostTicks, s.tick - last);
      if (states.at(-1) !== s.at) states.push(s.at);
      if (fight.includes(s.at)) await body.ask(s);
    }
    await keys([]);
    const events = await told(page);
    const how = `after ${frames} frames and ${s.tick - from} ticks he stands in ${s.at}, the spider's action ${s.action}, hits ${JSON.stringify(events.hits)}`;
    expect(said, 'the page said no error').toEqual([]);
    expect(s.fault, how).toBeNull();
    expect(mostTicks, how).toBeLessThanOrEqual(FRAME_TICKS);
    expect(s.tick - from, how).toBeGreaterThan(frames * config.clock.maxCatchUpTicks);
    expect(events.setBacks, how).toEqual([]);
    expect(events.refused, how).toEqual([]);
    expect(s.at, how).toBe(n.states.fallen);
    // The fight ended by his hits: each one told by the table, the last the one that felled it.
    expect(events.hits.length, how).toBeGreaterThan(0);
    expect(events.hits.map((h) => h.hits), how).toEqual(events.hits.map((_, i) => i + 1));
    expect(events.hits.at(-1).hits, how).toBe(events.hits.at(-1).of);
    expect(states, how).toContain(n.states.rears);
    expect(states, how).toContain(n.states.opening);
    // The count: in every frame of the fight the page's list held the spider's body as one built model.
    expect(body.count.asked, how).toBeGreaterThan(0);
    expect(body.count.not, `${SPIDER_PART} in ${body.count.drawn} of ${body.count.asked} frames of the fight`).toEqual([]);
    // Its fangs and its legs are of that one model: the file the page loads at this tier has a joint for each.
    const file = lighterFiles(world)[TIER] ?? modelFile(world);
    expect(file.startsWith(SERVED_FROM), file).toBe(true);
    const joints = jointsOf(resolve(dir, file.slice(SERVED_FROM.length)));
    const wanted = [...spiderRecord.fangs, ...spiderRecord.legs.flatMap((leg) => [leg.upper, leg.lower, leg.foot])];
    expect(spiderRecord.fangs.length, 'the record names the fangs').toBeGreaterThan(0);
    expect(spiderRecord.legs.length, 'the record names the legs').toBeGreaterThan(0);
    expect(wanted.filter((name) => !joints.includes(name)), `${file} of the built site has a joint for each fang and each bone of a leg`).toEqual([]);
  }, TEST_MS);
});
