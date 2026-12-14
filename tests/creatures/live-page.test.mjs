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
// page's clock runs the ticks of just that long; the file reads the tick the page says and never a time.
// A frame is handed FRAME_TICKS ticks after the one before, and the address lifts the most ticks of one drawn
// frame to that for the load by the proofs' switch (src/capture/catch-up.ts): this machine draws by its
// processors alone and a frame takes it a second and more. People get the config's `clock.maxCatchUpTicks`; what
// the page took is read from `info().catchUp` and held.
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
import { appendFileSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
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
/** A TRIAL of Dec 14, 2026, NOT FOR LANDING. How long the loading line may stand once the world is ready, before
 * the case fails: 314,000 ms, the figure the commit a787f0b03 kept for the same wait (62.7 s, its longest measured,
 * times five), counted as that commit counts it, from straight after the page's first frame. */
const LINE_MS = 314000;
/** The machine's memory available in whole bytes, as /proc/meminfo says it; -1 where that cannot be read. */
const memoryAvailable = () => {
  try {
    const found = /^MemAvailable:\s+(\d+) kB$/m.exec(readFileSync('/proc/meminfo', 'utf8'));
    return found ? Number(found[1]) * 1024 : -1;
  } catch {
    return -1;
  }
};
/** TRIAL TWO of Dec 14, 2026, NOT FOR LANDING: the record rows. No check of this file leans on any of them.
 * Every read of the machine's memory passes through this keeper: it holds the least of all the reads and its time. */
const memoryKept = { least: -1, leastAt: 0, reads: 0 };
const memoryNow = () => {
  const bytes = memoryAvailable();
  memoryKept.reads += 1;
  if (bytes >= 0 && (memoryKept.least < 0 || bytes < memoryKept.least)) { memoryKept.least = bytes; memoryKept.leastAt = Date.now(); }
  return bytes;
};
/** The file the record rows are appended to as well: the path the environment hands in by CREATURE_WAIT_RECORD_FILE.
 * Unset: no file. A path under the folder of the tools' and the tests' outputs is refused: the project's own
 * reporter (tools/lib/test-builds.mjs) removes a test's own folder there when its file ends green. */
const RECORD_GIVEN = process.env.CREATURE_WAIT_RECORD_FILE ?? '';
const RECORD_REFUSED = RECORD_GIVEN !== '' && `${resolve(RECORD_GIVEN)}${sep}`.startsWith(`${rootPath('out', 'work')}${sep}`);
const RECORD_FILE = RECORD_GIVEN !== '' && !RECORD_REFUSED ? resolve(RECORD_GIVEN) : null;
let recordFault = null;
/** A clock reading as a time of day in UTC, with its milliseconds. */
const clockOf = (ms) => new Date(ms).toISOString();
/** One record row: its name, the clock, the memory available (read through the keeper where none is handed in) and
 * what the caller adds. It is printed, and appended to the record file by a write that is done before the next row
 * of this file runs, so that no row is lost where the tool holds a case's prints back. It returns the memory. */
const record = (name, more = {}, bytes = memoryNow()) => {
  const at = Date.now();
  const row = `TRIAL-RECORD ${JSON.stringify({ row: name, clock: clockOf(at), ms: at, memoryAvailable: bytes, ...more })}`;
  console.log(row);
  if (RECORD_FILE !== null && recordFault === null) {
    try {
      appendFileSync(RECORD_FILE, `${row}\n`);
    } catch (e) {
      recordFault = String(e?.message ?? e);
      console.log(`TRIAL-RECORD the record file could not be written and is left alone: ${recordFault}`);
    }
  }
  return bytes;
};
/** The least of all the memory reads, this row's own among them, with its clock time and the count of the reads. */
const recordLeast = () => {
  const bytes = memoryNow();
  return record('memory at the least of all reads', { least: memoryKept.least, leastClock: clockOf(memoryKept.leastAt), leastMs: memoryKept.leastAt, reads: memoryKept.reads }, bytes);
};
/** The files of a folder and of all below it, and their bytes. */
const sizeOf = (folder) => {
  let files = 0, bytes = 0;
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = resolve(folder, entry.name);
    if (entry.isDirectory()) { const below = sizeOf(path); files += below.files; bytes += below.bytes; }
    else { files += 1; bytes += statSync(path).size; }
  }
  return { files, bytes };
};
/** The built site's files and bytes; -1 and -1, with what was said, where they cannot be read. */
const siteSize = () => {
  try {
    return sizeOf(dir);
  } catch (e) {
    return { files: -1, bytes: -1, said: String(e?.message ?? e) };
  }
};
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
  record('site built', { ...siteSize(), recordFile: RECORD_FILE !== null ? 'on' : RECORD_REFUSED ? 'REFUSED: the path lies under the outputs folder' : 'off' });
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
  // The page's first frame begins its clock: no tick runs in it.
  await page.waitForFunction(() => window.framesWaiting() > 0, null, { polling: 100, timeout: TEST_MS });
  await page.evaluate(() => window.frame(0));
  // A TRIAL of Dec 14, 2026, NOT FOR LANDING: the wait of the commit a787f0b03, ahead of each case's first counted
  // frame. While the loading line stands no tick runs, so frames are handed out 0 ms after the one before (no time
  // of the walk passes in them; nothing sleeps) until the page says the line is hidden. The bar: the line goes
  // within LINE_MS of the world's coming ready. The row printed says the seconds, the frames and the memory.
  const readyAt = Date.now();
  const lineStands = () => page.evaluate(() => !document.getElementById('loading').hidden);
  const memoryAtReady = memoryNow();
  record('ready', { preset, readyAt }, memoryAtReady);
  let memoryLeast = memoryAtReady;
  let stood = 1;
  let turn = 0;
  let stands = await lineStands();
  while (stands && Date.now() - readyAt < LINE_MS) {
    if (await page.evaluate(() => window.frame(0)) > 0) stood += 1;
    stands = await lineStands();
    const turnMemory = memoryNow();
    memoryLeast = Math.min(memoryLeast, turnMemory);
    turn += 1;
    record('wait turn', { preset, turn, frames: stood, stands }, turnMemory);
  }
  let tickAfter = -1;
  try {
    tickAfter = await page.evaluate(() => window.showcase.state().tick);
  } catch (e) {
    record('the read of the tick after the wait FAILED', { preset, tick: -1, said: String(e?.message ?? e) });
  }
  record(stands ? 'notice STANDS YET' : 'notice gone', { preset, turns: turn, frames: stood, tick: tickAfter, sinceReadyMs: Date.now() - readyAt });
  const line = `at ${preset} the loading line ${stands ? 'STANDS YET' : 'went'}: it stood ${stood} frames handed out and ${((Date.now() - readyAt) / 1000).toFixed(1)} s after the world was ready; the tick then ${await page.evaluate(() => window.showcase.state().tick)}; memory available ${memoryAtReady} B at ready, ${memoryLeast} B at the least, ${memoryNow()} B now`;
  console.log(line);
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
  const ran = await page.evaluate((ms) => window.frame(ms), (FRAME_TICKS * 1000) / config.clock.tickHz);
  expect(ran, 'a frame of the page waited to be run').toBeGreaterThan(0);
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
    const states = [s.at];
    // The big one's part: the first of the two; the second swims in the escape alone.
    const big = counter(page, ALLIGATOR_PARTS[0]);
    let leg = 0, frames = 0, mostAnimals = s.animals, mostTicks = 0;
    record('before the first counted frame', { preset, tick: s.tick, at: s.at });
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
    record('case end, before its checks', { preset, frames, steps: s.tick - from, points: leg, of: legs.length, at: s.at });
    recordLeast();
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
