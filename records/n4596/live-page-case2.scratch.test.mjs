// Both creatures passed on a live page of the site as it is built, by the keys and the mouse alone.
// The node cases beside this file step the world by its own inputs; the page's cases of walk and of hands hold
// the page in `capture`, where a tick is stepped by `window.showcase.step`. Neither runs the page's own frame of
// `live`: the display hands a frame, the page's clock runs the ticks of the time since the frame before, the
// desktop device makes the inputs from the keys held and the mouse moved, and the frame is drawn. That is the
// loop a person's machine runs, and here it is run through the alligators' crossing and through the fight.
//
// No case here waits on wall time (kit/05-ARCHITECTURE.md, Tests). The file hands the display's frames out
// itself, as tests/core/page.test.mjs does for its pages: from the page's first script on, a frame the page asks
// for waits in a list, and `window.frame(ms)` runs that list once with a time `ms` after the frame before. The
// page's clock runs the ticks of just that long; the file reads the tick the page says and never a time, but
// for the one limit of the wait below.
// A frame is handed FRAME_TICKS ticks after the one before, and the address lifts the most ticks of one drawn
// frame to that for the load by the proofs' switch (src/capture/catch-up.ts): this machine draws by its
// processors alone and a frame takes it a second and more. People get the config's `clock.maxCatchUpTicks`; what
// the page took is read from `info().catchUp` and held.
//
// The walk holds its start under the loading line (src/capture/loading.ts, StartHold): while the line stands no
// tick runs, whatever frames are handed out. So each case waits for the line before it counts. Once the world is
// ready, frames are handed out 0 ms after the one before (no time of the walk passes in them, and nothing
// sleeps) until the page says the line is hidden. The wait has a bar of its own: the line goes within LINE_MS of
// the world's coming ready, or the case fails there and says the frames and the seconds it stood. A line that
// does not go is a fault of the page, not of the follower. That limit is the one time this file reads from the
// machine's clock, as `framesUntil` of tests/core/page.test.mjs reads its own. Each case prints the frames and
// the seconds the line stood, and what the follower did.
// CHANGED Dec 12, 2026, what this file proves. Before: the cases counted from the page's first frame after the
// world was ready, and so held that the walk ran from that frame on; since StartHold it does not, and both cases
// failed (500 frames, 0 ticks). Now: they hold that the line goes, and every bar of before from its going on.
// No bar of before is changed, none is left out, no case is skipped or run again.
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
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '/home/user/workspace/ste-live-page-mend/tools/lib/browser.mjs';
import { readConfig, rootPath } from '/home/user/workspace/ste-live-page-mend/tools/lib/config.mjs';
import { serveDist } from '/home/user/workspace/ste-live-page-mend/tools/lib/serve.mjs';
import { CATCH_UP_WORD } from '/home/user/workspace/ste-live-page-mend/src/capture/catch-up.ts';
import { ALLIGATOR_PARTS } from '/home/user/workspace/ste-live-page-mend/src/creatures/alligator/draw.ts';
import { ALLIGATOR, alligatorNumbers } from '/home/user/workspace/ste-live-page-mend/src/creatures/alligator/rig.ts';
import spiderRecord from '/home/user/workspace/ste-live-page-mend/src/creatures/spider/body.json';
import { SPIDER_PART, lighterFiles, modelFile } from '/home/user/workspace/ste-live-page-mend/src/creatures/spider/draw.ts';
import { SPIDER, spiderNumbers } from '/home/user/workspace/ste-live-page-mend/src/creatures/spider/rig.ts';
import { makeWorld, setBackPresets } from '/home/user/workspace/ste-live-page-mend/src/walk/state.ts';
import { gatherSystems } from '/home/user/workspace/ste-live-page-mend/src/walk/systems.ts';
import { allStates } from '/home/user/workspace/ste-live-page-mend/src/walk/table.ts';
import { sources } from '/home/user/workspace/ste-live-page-mend/tests/creatures/hall.ts';

// ---- SCRATCH (n4596): what this copy adds: prints. No limit, no expected value, no count and no wait is changed.
const SCRATCH = '/home/user/workspace/n4596-scratch';
const RAW = `${SCRATCH}/raw-print.txt`;
const STARTED = Date.now();
const since = () => `${((Date.now() - STARTED) / 1000).toFixed(1)} s`;
/** The browser's memory, read from the machine and never from the page: every process whose name is the browser's (none stood
 * before the start), their count, their resident memory in all (shared pages counted in each) and the largest; and what the machine says is available. */
const browserMemory = () => {
  let n = 0, sum = 0, most = 0;
  for (const pid of readdirSync('/proc')) {
    if (!/^[0-9]+$/.test(pid)) continue;
    try {
      if (!/chrom|headless/i.test(readFileSync(`/proc/${pid}/comm`, 'utf8'))) continue;
      const m = /VmRSS:\s+([0-9]+) kB/.exec(readFileSync(`/proc/${pid}/status`, 'utf8'));
      if (!m) continue;
      const mb = Number(m[1]) / 1024;
      n += 1; sum += mb; most = Math.max(most, mb);
    } catch { /* the process went between the two reads */ }
  }
  const free = Number(/MemAvailable:\s+([0-9]+) kB/.exec(readFileSync('/proc/meminfo', 'utf8'))[1]) / 1024;
  return `browser ${n} proc, ${sum.toFixed(0)} MB in all, largest ${most.toFixed(0)} MB; machine available ${free.toFixed(0)} MB`;
};
let prints = 0;
let standsAt = 'the file began';
/** A print before a wait: its number, the seconds since the file began, what is waited for next, the browser's memory. */
const at = (step, loud = false) => {
  prints += 1; standsAt = step;
  const line = `${prints} | ${since()} | before: ${step} | ${browserMemory()}`;
  appendFileSync(RAW, `${line}\n`);
  if (loud) console.log(line);
};
const keepRaw = (line) => appendFileSync(RAW, `      page | ${since()} | ${line}\n`);
/** Every 15 s, beside the waits and touching none: where the file stands, and the memory. */
const beat = setInterval(() => appendFileSync(RAW, `   beat | ${since()} | stands at print ${prints}: ${standsAt} | ${browserMemory()}\n`), 15000);
beat.unref();
// ---- end of the scratch's own head.

const config = readConfig();
const dir = `${SCRATCH}/dist`; // SCRATCH: the tracked file builds into rootPath('out', 'work', 'test-creatures-live', 'dist'); that built site is kept as it stands
/** How long the build, or one case, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 900000;
/** The ticks between two frames the file hands out, and what the address asks of the switch. The file's own. */
const FRAME_TICKS = 12;
/** The most frames a case hands out before it says the follower did not come through. The file's own bound. */
const MOST_FRAMES = 500;
/** How long the loading line may stand once the world is ready, before the case fails: the file's own bound for its one wait, no number of the world.
 * Sized from the measured, not picked: MEASURED Dec 12, 2026 on this machine (4 processors, drawn by software), one page at a time,
 * the line stood 40.8, 60.9 and 62.7 s after the world was ready. A loaded machine is given five times the longest. */
const LINE_STOOD_SECONDS = 62.7;
const LINE_UNDER_LOAD = 5;
const LINE_MS = Math.ceil(LINE_STOOD_SECONDS * LINE_UNDER_LOAD) * 1000;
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
  at('the build of the site (vite build), in one go', true);
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  at('the server of the built site', true);
  server = await serveDist({ dir });
  at('the launch of the browser', true);
  launched = await launchBrowser();
  at('the end of the build hook (the browser is launched; nothing waited for)', true);
}, TEST_MS);

afterEach(async () => {
  at('afterEach: the contexts are closed', true);
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
}, TEST_MS);

afterAll(async () => {
  at('afterAll: the contexts, the browser and the server are closed', true);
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

/** A live page of the whole world at a desktop, at a set-back point, its frames held; what it said in error. */
async function openLive(preset) {
  at('openLive: openPage, a context and a page of their own', true);
  const { context, page } = await openPage(launched.browser, size);
  contexts.push(context);
  context.setDefaultTimeout(TEST_MS);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error') said.push(`error: ${m.text()}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  // SCRATCH: what the page says, kept raw.
  page.on('console', (m) => keepRaw(`console.${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => keepRaw(`pageerror: ${e.stack || e.message}`));
  page.on('requestfailed', (r) => keepRaw(`requestfailed: ${r.url()} ${r.failure()?.errorText ?? ''}`));
  page.on('crash', () => keepRaw('THE PAGE CRASHED'));
  page.on('close', () => keepRaw('the page closed'));
  at('openLive: addInitScript(framesHeld)', true);
  await context.addInitScript(framesHeld);
  const query = new URLSearchParams({ mode: 'live', tier: TIER, scene: 'world', device: 'desktop', preset, [CATCH_UP_WORD]: String(FRAME_TICKS) });
  at(`openLive: goto ?${query.toString()} until its load`, true);
  await page.goto(`${server.url}?${query.toString()}`, { waitUntil: 'load' });
  at('openLive: waitForFunction, window.showcase.ready is there', true);
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { polling: 100, timeout: TEST_MS });
  at('openLive: evaluate, await window.showcase.ready (the world ready)', true);
  await page.evaluate(async () => { await window.showcase.ready; });
  at('openLive: waitForFunction, framesWaiting() > 0', true);
  // The page's first frame begins its clock: no tick runs in it.
  await page.waitForFunction(() => window.framesWaiting() > 0, null, { polling: 100, timeout: TEST_MS });
  at('openLive: evaluate window.frame(0), the page\'s first frame', true);
  await page.evaluate(() => window.frame(0));
  // The walk holds its start under the loading line (src/capture/loading.ts, StartHold): the case counts from the
  // line's going. Frames are handed out 0 ms after the one before, so no time of the walk passes in them; nothing
  // sleeps. The bar: the line goes within LINE_MS of the world's coming ready.
  const readyAt = Date.now();
  const lineStands = () => page.evaluate(() => !document.getElementById('loading').hidden);
  let stood = 1;
  at('openLive: evaluate, does the line stand, after the first frame', true);
  let stands = await lineStands();
  while (stands && Date.now() - readyAt < LINE_MS) {
    at(`line loop, ${stood} frames handed out, ${((Date.now() - readyAt) / 1000).toFixed(1)} s after ready: evaluate window.frame(0)`);
    if (await page.evaluate(() => window.frame(0)) > 0) stood += 1;
    at(`line loop, ${stood} frames handed out: evaluate, does the line stand`);
    stands = await lineStands();
  }
  at(`openLive: the line ${stands ? 'STANDS YET' : 'is gone'} after ${stood} frames; evaluate, the tick`, true);
  const line = `at ${preset} the loading line ${stands ? 'STANDS YET' : 'went'}: it stood ${stood} frames handed out and ${((Date.now() - readyAt) / 1000).toFixed(1)} s after the world was ready; the tick then ${await page.evaluate(() => window.showcase.state().tick)}`;
  console.log(line);
  at(`openLive ends (nothing waited for): ${line}`, true);
  expect(stands, `the loading line goes within ${LINE_MS} ms of the world's coming ready: ${line}`).toBe(false);
  return { page, said };
}

/** What the page says of the walker and the two creatures at this tick. */
const read = (page) => page.evaluate(([alligator, spider]) => {
  const s = window.showcase.state();
  const g = s.slots?.[alligator];
  const sp = s.slots?.[spider];
  return {
    tick: s.tick, at: s.walker.table.at, x: s.walker.feet[0], z: s.walker.feet[2], yawDeg: s.walker.rig.yawDeg, fault: s.fault ?? null,
    animals: (g?.animals ?? []).length, action: sp?.action ?? null, spiderZ: sp?.body?.p?.[2] ?? null,
  };
}, [ALLIGATOR, SPIDER]);

/** One frame of the display, FRAME_TICKS ticks after the one before; the state after it. */
async function frame(page) {
  at(`frame: evaluate window.frame(${(FRAME_TICKS * 1000) / config.clock.tickHz})`);
  const ran = await page.evaluate((ms) => window.frame(ms), (FRAME_TICKS * 1000) / config.clock.tickHz);
  at(`frame: ${ran} ran; evaluate, read the state`);
  expect(ran, 'a frame of the page waited to be run').toBeGreaterThan(0);
  return read(page);
}

/** The keys held: those wanted go down, the others come up. */
function holder(page, all) {
  const down = new Set();
  return async (want) => {
    for (const k of all) {
      if (want.includes(k) && !down.has(k)) { at(`keys: ${k} down`); await page.keyboard.down(k); down.add(k); }
      if (!want.includes(k) && down.has(k)) { at(`keys: ${k} up`); await page.keyboard.up(k); down.delete(k); }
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
      at(`count: evaluate, what the list holds of ${part} (tick ${s.tick}, ${s.at})`);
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
      mostTicks = Math.max(mostTicks, s.tick - was);
      mostAnimals = Math.max(mostAnimals, s.animals);
      if (states.at(-1) !== s.at) states.push(s.at);
      // Held where its eyes are up beside him. The other states of the water are not held: there it may be under.
      if (s.at === n.states.eyes) await big.ask(s);
    }
    await keys([]);
    const events = await told(page);
    const how = `after ${frames} frames and ${s.tick - from} ticks he stands in ${s.at} at ${s.x.toFixed(2)}, ${s.z.toFixed(2)}, ${leg} of ${legs.length} points reached, through ${states.join(' > ')}`;
    console.log(`${how}; the most ticks of one frame ${mostTicks}`);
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

    at(`case 2: openLive(${preset})`, true);
    const { page, said } = await openLive(preset);
    at('case 2: evaluate, what the switch took (info().catchUp)', true);
    expect(await catchUpOn(page)).toMatchObject({ most: FRAME_TICKS, configured: config.clock.maxCatchUpTicks, lifted: true });
    const keys = holder(page, ['KeyW', 'KeyS', 'KeyE']);
    const middle = [size.width / 2, size.height / 2];
    // The mouse is laid at the middle while the hand's key is held (it aims the hand then, not the view), and R
    // lays the hands to rest.
    at('case 2: KeyE down', true); await page.keyboard.down('KeyE'); at('case 2: the mouse to the middle', true); await page.mouse.move(middle[0], middle[1]); at('case 2: KeyE up', true); await page.keyboard.up('KeyE');
    at('case 2: KeyR pressed', true);
    await page.keyboard.press('KeyR');
    at('case 2: the first frame of the fight', true);
    let s = await frame(page);
    at(`case 2: he stands in ${s.at} at tick ${s.tick}; the loop of the fight begins`, true);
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
          at(`fight, frame ${frames}: the mouse to ${x.toFixed(1)}`);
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
      if (frames % 25 === 0) at(`fight: ${frames} frames handed out, tick ${s.tick}, ${s.tick - from} since the start, in ${s.at}, the spider's action ${s.action}`, true);
    }
    at(`case 2: the loop ended after ${frames} frames in ${s.at}; the keys up`, true);
    await keys([]);
    at('case 2: evaluate, what the events tell', true);
    const events = await told(page);
    at('case 2: all waits done; the bars follow', true);
    const how = `after ${frames} frames and ${s.tick - from} ticks he stands in ${s.at}, the spider's action ${s.action}, hits ${JSON.stringify(events.hits)}`;
    console.log(`${how}; the most ticks of one frame ${mostTicks}`);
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
