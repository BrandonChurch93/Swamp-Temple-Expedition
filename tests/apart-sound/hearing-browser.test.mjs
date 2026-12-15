// The hearing (the lead's ruling of Dec 14, 2026): the live voice in a real browser, its levels read by code.
//
// The browser is the workspace's own, with no window (tools/lib/browser.mjs). The page is an empty one of a site
// this file itself serves, at this machine's own address (127.0.0.1) and nowhere else: the test answers every asking
// itself, with the page's side of the hearing (./hearing-page.ts) and the files of src/ it reads, each as the tree
// has it, turned from TypeScript and not bundled. An asking of any other site is broken off. The sound is a tone
// made by code in the page: no kept sound, no bought sound, no pack, nothing of a sound model. No picture is made
// and none is opened.
//
// WHY THE SITE IS SERVED AND NOT MADE UP (it was a made-up site until the limiter stood in the device): the limiter
// runs in a sound worklet (the lead's ruling SB-14 of Dec 14, 2026), and a browser loads a worklet's module by a way
// the test's own answering never sees: at a made-up site the module does not come, and the device stays silent and
// says so, as it must. A browser also gives a worklet to a page that is served securely and to no other; this
// machine's own address counts as that. The made-up site that is not secure is kept for the one case that holds
// the silence (f).
//
// WHAT IS HELD HERE: (a) before a key or a button is pressed the device makes nothing and asks for no file; (b)
// after a press the tone stands at the level the sums ask, at two distances, and is the stronger at the ear on the
// side where the sums place it; (c) the page's own door asks for its voice once, when it is made at the page's load
// (the lead's rulings SB-65 of Dec 15, 2026, point 7, and SB-67, point 2; until then it made nothing until it was
// handed a tick), makes no audio context and asks the site for nothing while no tick is handed, and sounds once it
// is handed ticks and a key is pressed: so sounds a visitor's walk, and so a take played back, which is handed its
// ticks alike (the lead's ruling SB-22 of Dec 14, 2026, A1: "a played take sounds in the page no less than it does on
// main"; until then (c) read: a take played back stays silent in the page); (d) a sound that could not begin
// at its tick is counted and not begun late; (e) THE LIMITER, with the meters behind it: tones of one phase whose
// plain sum stands over the ceiling leave the page with no sample over it, from their first block on, at the
// ceiling and not under it, both ears turned by one amount, and a quiet tone stands at its own level again after
// the time the config sets; (f) NO LIMITER, NO SOUND: where the browser gives no worklet the device stays silent,
// says in words why, and asks for no file; (g) A PLACE OF LIFE, BY COUNT (the lead's ruling SB-51 of Dec 15, 2026,
// row 3, on the open row L5): the made-up world is handed one place of life, heard from where the hearing stands,
// and after a press the ticks of three of the longest gaps of the config are handed. The count of beginnings the
// device keeps rises by the count of times the sums give that place, and that count is held against the same sums
// counted in node, from 0, with a stream of the same seed and name (src/sound/life.ts). By count alone: the ticks
// are handed faster than the device's clock runs, so when on that clock a sound of life begins is not held, nor how
// long it sounds, and no meter is read for it.
//
// WHAT IS NOT: how anything sounds. A model cannot hear: the rows printed are levels read by code. The page of the
// built site, with the walk's own world and a take played back in it, is the runner's (the built-site files).
//
// THE TOLERANCE is TOLERANCE_DB, below: a level read may stand that far from the level asked, either way.
//
// THIS FILE RUNS ALONE: the browser makes its sound against its own clock, and the cue's reading must come while
// the meter still holds the whole cue. Beside other runs the page may stall and a reading come too late; the case
// then fails and says so. It waits on the device's clock and on the page's own state, never on wall time.
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve, sep } from 'node:path';
import { transformWithOxc } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { lifePlays } from '../../src/sound/life.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8'));
/** The site of the hearing stands at this machine's own address, at a port the machine gives: nothing stands at it but what this file answers. */
const OWN = 'http://127.0.0.1';
/** A made-up site that no network holds and that is not served securely: there a browser gives the page no sound worklet. */
const PLAIN = 'http://hearing.test';
const PAGE = '<!doctype html><title>The hearing</title><button id="button">A button</button><script type="module" src="/tests/apart-sound/hearing-page.ts"></script>';
/** What the page may ask for: itself, and code of the tree under these folders. */
const CODE = /^\/(src|tests\/apart-sound)\/[A-Za-z0-9/_.-]+\.ts$/;

/** The live trim (`mix.live.trimDb`, the lead's ruling SB-14 of Dec 14, 2026): the sums turn every sound's two factors down by it; a sound's level in dB is the mix's and does not carry it. */
const TRIM_DB = config.mix.live.trimDb;
/** How far a level read may stand from the level asked, in decibels, either way. */
const TOLERANCE_DB = 0.1;
/** Under this size a tone is not there, in a window where all that sounds is steady: a hundred decibels under full scale. */
const NOT_THERE = 1e-5;
/**
 * A cue that was not begun, in a window that holds the tone's own beginning: the block in which the tone begins is
 * no steady tone, and the fit gives a little of it to the cue's tone. The cue is not there where its tone reads
 * this many decibels or more under the level it was asked at; a cue begun late would read at that level.
 */
const UNDER_DB = 30;
/** What the sums name and leave out at every tick here: the made-up room has no walls, so no ring is asked. */
const NO_RING = ['the room of here has no faces handed in: no ring is given'];
/** The two places of the tone: near and to the right; further off and to the left. The head stands at the middle and looks along -z, so +x is its right. */
const NEAR = [1, 0, -1];
const FAR = [-6, 0, -6];
/** As near as NEAR, on the other side. */
const NEAR_LEFT = [-1, 0, -1];
/** The meters are let settle this long after a tick, and a cue is read this long after its tick: seconds of the device's clock. */
const SETTLE_SECONDS = 0.1;
const CUE_READ_SECONDS = 0.3;
/** The cue's length in the pack's file, in seconds (./hearing-page.ts, LAYOUT). */
const CUE_SECONDS = 0.25;
/** The hearing's tick, in seconds (./hearing-page.ts): a sound that is ended goes to nothing over one. */
const TICK_SECONDS = 1 / 60;

/** THE LIMITER (the lead's ruling SB-14 of Dec 14, 2026): its numbers are the config's, read here as the sums read them. */
const CEILING = 10 ** (config.mix.truePeakMaxDb / 20);
const LOOK_AHEAD_SECONDS = config.mix.live.lookAheadSeconds;
const RELEASE_SECONDS = config.mix.live.releaseSeconds;
/** How far over the ceiling the plain sum of the tones of one phase is asked, in dB: 6; and 14.25, the plain sum of the kept take before the trim. */
const OVERS_DB = [6, 14.25];
/** How many loops of one tone, begun at one time, make that sum; the right ear is asked at this part of the left. */
const LOUD_LOOPS = 4;
const RIGHT_OF_LEFT = 0.5;
/** The quiet tone that goes on beside them, each ear at its own size, far under the ceiling. */
const QUIET = { id: 'quiet', cue: 'T01', gainLeft: 0.05, gainRight: 0.025 };
const LOUD_CUE = 'T02';
/** The loud tones are watched this long from their beginning, window on window, before the steady reading. */
const WATCH_SECONDS = 0.5;
/** After the loud tones are ended, the limiter has let go by then: the tick they go to nothing over, the release, and twice the look-ahead (src/sound/limiter.ts); and how much later than that the reading may begin before the page is taken to have stalled. */
const LET_GO_SECONDS = TICK_SECONDS + RELEASE_SECONDS + 2 * LOOK_AHEAD_SECONDS;
const LET_GO_LATE_SECONDS = 0.5;
/** The words of a device whose limiter could not be made, on a page that is not served securely. */
const NO_WORKLET = "The world's sound is not played: its limiter could not be made, and without it no sound is let out: this browser gives the page no sound worklet (it gives one to a page that is served securely).";

/**
 * A PLACE OF LIFE of the made-up world (case (g)): one place with one cue of its own, heard from the unit the hearing
 * stands in (./hearing-page.ts, UNIT). The name of the stream is the one the page's side makes its voice with.
 */
const LIFE_PLACE = { name: 'made-up', p: [2, 0, -2], cues: ['T03'], heardFrom: ['here'] };
const VOICE_STREAM = 'sound/voice';
/** The least and the most time between two sounds of life in one place, as the sums read it from the config. */
const LIFE_GAP = soundNumbers(config).lifeGap;
/** The ticks handed after the press: this many of the longest gaps, so the place has at least that many times in them. */
const LIFE_LEAST = 3;
const LIFE_TICKS = Math.round((LIFE_LEAST * LIFE_GAP.max) / TICK_SECONDS);

const db = (size) => 20 * Math.log10(size);
const metres = (place) => Math.hypot(...place);
const rows = [];
let largestDb = 0;
/** Holds that a size read stands within the tolerance of the size asked, and keeps the largest difference met. */
const stands = (read, asked, what) => {
  const off = Math.abs(db(read) - db(asked));
  largestDb = Math.max(largestDb, off);
  expect(off, `${what}: read ${read}, asked ${asked}`).toBeLessThanOrEqual(TOLERANCE_DB);
};

let browser = null;
/** The site this file serves, its address once it stands, and every address it was asked for, in the order of the askings. */
let server = null;
let site = '';
const served = [];
const code = new Map();
const open = [];

/** The files of the limiter's worklet: the browser loads the module anew, with what it reaches for, when the device is made. */
const WORKLET = ['/src/sound/limiter-worklet.ts', '/src/sound/limiter.ts', '/src/sound/mixing.ts'];
/** Holds that all the page asked for after its code stood is the limiter's worklet: its module once, and of what the module reaches for nothing but the files named, each once at the most. */
const askedTheWorkletAlone = (since) => {
  const paths = since.map((address) => { const url = new URL(address); expect(url.origin).toBe(site); return url.pathname; });
  expect(paths.filter((path) => path === WORKLET[0])).toHaveLength(1);
  expect([...paths].sort()).toEqual([...new Set(paths)].sort());
  for (const path of paths) expect(WORKLET).toContain(path);
};

/** What stands at an address of the hearing's site: the page, or a file of code of the tree; of anything else, nothing. */
async function standsAt(pathname) {
  if (pathname === '/') return { status: 200, type: 'text/html', body: PAGE };
  const file = resolve(ROOT, `.${pathname}`);
  if (!CODE.test(pathname) || !file.startsWith(ROOT + sep) || !existsSync(file)) return { status: 404, type: 'text/plain', body: 'Not of the hearing.' };
  if (!code.has(file)) code.set(file, (await transformWithOxc(readFileSync(file, 'utf8'), file)).code);
  return { status: 200, type: 'text/javascript', body: code.get(file) };
}

/**
 * A new page of the hearing, its code loaded: at the site this file serves, or (`plain`) at the made-up site that is
 * not secure, which the test answers itself. `since()`: every address asked for after the page stood, by the page
 * or by a worklet of it: the site's own count of what it was asked, and every asking of another site, which is
 * broken off.
 */
async function page(plain = false) {
  const { page: made, context } = await openPage(browser, { width: 320, height: 200 });
  open.push(context);
  const from = served.length;
  const others = [];
  const faults = [];
  made.on('pageerror', (e) => faults.push(e.message));
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === site) return route.continue();
    others.push(url.href);
    if (!plain || url.origin !== PLAIN) return route.abort();
    const { status, type, body } = await standsAt(url.pathname);
    return route.fulfill({ status, contentType: type, body });
  });
  const asked = () => [...served.slice(from), ...others];
  await made.goto(`${plain ? PLAIN : site}/`);
  await made.waitForFunction(() => typeof globalThis.hearing === 'function' && typeof globalThis.door === 'function');
  const stood = asked().length;
  // Every asking of the page's start is the page or a file of code of the tree, at its own site.
  for (const address of asked()) {
    const url = new URL(address);
    expect(url.origin).toBe(plain ? PLAIN : site);
    expect(url.pathname === '/' || CODE.test(url.pathname), address).toBe(true);
  }
  return { page: made, faults, since: () => asked().slice(stood) };
}

/** A turn of the page's own loop: what was put off until the script ends has run. */
/** Holds that a cue asked as `ask` is in neither ear of a window read, and gives how far under its level it reads at the least, in decibels. */
const notBegun = (heard, ask) => {
  const under = [['left', ask.gainLeft], ['right', ask.gainRight]].map(([side, asked]) => db(asked) - db(heard[side][0].shot.high));
  for (const one of under) expect(one).toBeGreaterThanOrEqual(UNDER_DB);
  return Math.min(...under);
};
const turn = (made) => made.evaluate(() => new Promise((done) => setTimeout(done, 0)));
const counts = (made) => made.evaluate(() => globalThis.h.counts());
/** Makes the hearing of a page: `listen`, `held`, `life` as ./hearing-page.ts has them. */
const hearing = (made, held = false, life = []) => made.evaluate(([c, seed, h, l]) => { globalThis.h = globalThis.hearing(c, seed, true, h, l); }, [config, config.seed, held, life]);
const tick = (made, step) => made.evaluate((s) => globalThis.h.tick(s), step);
const sounding = (made, count) => made.waitForFunction((n) => globalThis.h.counts().sounding === n, count);

/** A tick with the tone at `place`, then `windows` windows read once the meters have settled. Holds each ear's tone to the size asked, with nothing else in the window. */
async function steady(made, n, place, windows, name) {
  const { voiced, heard } = await made.evaluate(async ([s, settle, w]) => ({ voiced: globalThis.h.tick(s), heard: await globalThis.h.steady(settle, w) }), [{ tick: n, place }, SETTLE_SECONDS, windows]);
  expect(voiced.faults).toEqual(NO_RING);
  expect(voiced.asks.map((ask) => ask.id)).toEqual(['bed/T01']);
  const [ask] = voiced.asks;
  expect(ask.place).toEqual(place);
  expect(heard.left).toHaveLength(windows);
  expect(heard.right).toHaveLength(windows);
  for (const [side, asked] of [['left', ask.gainLeft], ['right', ask.gainRight]]) {
    for (const [at, read] of heard[side].entries()) {
      // Every block of the window holds the tone at the size asked: it runs round with no gap and no step.
      stands(read.bed.low, asked, `${name}, ${side}, window ${at}, the least block`);
      stands(read.bed.high, asked, `${name}, ${side}, window ${at}, the greatest block`);
      expect(read.bed.blocks).toBe(heard.blocksAWindow);
      // Nothing else sounds: the highest sample is the tone's own top, and the cue's tone is not there.
      stands(read.peak, asked, `${name}, ${side}, window ${at}, the highest sample`);
      expect(read.shot.high).toBeLessThan(NOT_THERE);
    }
  }
  // Both ears together stand at the level the sums ask: the level of the mix, less the live trim.
  const left = heard.left.at(-1).bed.high;
  const right = heard.right.at(-1).bed.high;
  const levelDb = db(Math.hypot(left, right));
  expect(TRIM_DB).toBeGreaterThan(0);
  expect(Math.abs(levelDb - (ask.levelDb - TRIM_DB))).toBeLessThanOrEqual(TOLERANCE_DB);
  rows.push(`MEASURED ${name}: the tone at ${metres(place).toFixed(3)} m, ${place[0] > 0 ? 'to the right' : 'to the left'}. Asked ${ask.levelDb.toFixed(3)} dB in the mix, ${(ask.levelDb - TRIM_DB).toFixed(3)} dB with the live trim of ${TRIM_DB} dB (left ${db(ask.gainLeft).toFixed(3)} dB, right ${db(ask.gainRight).toFixed(3)} dB). Read ${levelDb.toFixed(3)} dB (left ${db(left).toFixed(3)} dB, right ${db(right).toFixed(3)} dB) over ${windows} window(s) of ${heard.windowSeconds.toFixed(3)} s, ${heard.blocksAWindow} blocks each.`);
  return { ask, left, right, levelDb };
}

/** A tick with the cue at `at` and the tone at `place`, then one window read while the meter holds the whole cue. */
async function cue(made, n, place, at) {
  const got = await made.evaluate(async ([s, id, after]) => {
    const voiced = globalThis.h.tick(s);
    const ask = voiced.asks.find((one) => one.id === id);
    return { voiced, ask, heard: ask ? await globalThis.h.after(after, ask.rate) : null };
  }, [{ tick: n, place, shot: at }, `cue/${n}/0`, CUE_READ_SECONDS]);
  expect(got.ask, `the sums ask the cue of tick ${n}`).toBeTruthy();
  return got;
}

beforeAll(async () => {
  server = createServer((request, response) => {
    const { pathname } = new URL(request.url, site);
    served.push(`${site}${request.url}`);
    standsAt(pathname).then(({ status, type, body }) => {
      // Nothing is kept by the browser: every asking comes here and is counted.
      response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
      response.end(body);
    }, () => { response.writeHead(500); response.end(); });
  });
  // This machine's own address alone, at a port the machine gives.
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  site = `${OWN}:${server.address().port}`;
  ({ browser } = await launchBrowser({}));
});

afterAll(async () => {
  for (const context of open) await context.close();
  await browser?.close();
  await new Promise((done) => (server ? server.close(done) : done()));
  rows.push(`MEASURED the largest difference between a level read and the level asked, over every reading of this run: ${largestDb.toFixed(4)} dB. The tolerance held is ${TOLERANCE_DB} dB.`);
  rows.push('UNKNOWN how any of it sounds: these are levels read by code, and nobody has listened.');
  console.log(rows.join('\n'));
});

describe('the hearing: the live voice in a real browser, its levels read by code', () => {
  it('(a) before a key or a button is pressed the device makes nothing and asks for no file: the ticks go through the sums, the tone waits, the cue is counted as missed, and no audio context is made in the page', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made);
    const first = await tick(made, { tick: 1, place: NEAR });
    const second = await tick(made, { tick: 2, place: NEAR, shot: NEAR });
    const third = await tick(made, { tick: 3, place: NEAR });
    // The sums go on as ever: the tone is asked at every tick, the cue from its tick on.
    expect(first.faults).toEqual(NO_RING);
    expect(first.asks.map((ask) => ask.id)).toEqual(['bed/T01']);
    expect(second.asks.map((ask) => ask.id)).toEqual(['bed/T01', 'cue/2/0']);
    expect(third.asks.map((ask) => ask.id)).toEqual(['bed/T01', 'cue/2/0']);
    expect([first.clockSeconds, second.clockSeconds, third.clockSeconds]).toEqual([null, null, null]);
    // A pointer moved over the page and over its button is no press.
    await made.mouse.move(40, 40);
    await made.hover('#button');
    await turn(made);
    const now = await counts(made);
    expect(now).toMatchObject({ contexts: 0, contextsOfThePage: 0, files: [], packs: 0, begun: 0, sounding: 0, waiting: 1, missed: 1, silent: 0, touches: 0, state: null, rate: null, room: null, said: [] });
    // There is no device, so there is no level to read.
    expect(await made.evaluate(() => globalThis.h.steady(0, 1))).toBeNull();
    expect(since()).toEqual([]);
    expect(faults).toEqual([]);
    rows.push('MEASURED before a press: 3 ticks handed (the tone at each, a cue at the second). Audio contexts made in the page 0; files asked of the device 0; askings of the page after its code stood 0; sounds begun 0; the tone waits (1); the cue is counted as missed (1).');
  });

  it('(b) after a key is pressed the tone stands at the level the sums ask, at two distances, and is the stronger at the ear on the side where the sums place it', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made);
    await tick(made, { tick: 1, place: NEAR });
    expect(await counts(made)).toMatchObject({ contexts: 0, contextsOfThePage: 0, files: [], begun: 0, waiting: 1 });
    await made.keyboard.press('KeyW');
    await sounding(made, 1);
    expect(await counts(made)).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: ['tone.wav'], packs: 1, begun: 1, sounding: 1, waiting: 0, missed: 0, touches: 1, state: 'running', said: [] });
    // Two windows at each place: together they are longer than one turn of the tone, so a turn that took in the file's silence would show.
    const near = await steady(made, 2, NEAR, 2, 'a key pressed, near');
    const far = await steady(made, 3, FAR, 2, 'a key pressed, far');
    // The sums place the near one to the right and the far one to the left, and so the ears read them.
    expect(near.ask.gainRight).toBeGreaterThan(near.ask.gainLeft);
    expect(near.right).toBeGreaterThan(near.left);
    expect(far.ask.gainLeft).toBeGreaterThan(far.ask.gainRight);
    expect(far.left).toBeGreaterThan(far.right);
    // The further is the lower, as asked and as read.
    expect(far.ask.levelDb).toBeLessThan(near.ask.levelDb);
    expect(far.levelDb).toBeLessThan(near.levelDb);
    expect(Math.abs(near.levelDb - far.levelDb - (near.ask.levelDb - far.ask.levelDb))).toBeLessThanOrEqual(TOLERANCE_DB);
    // One device, one asking for the pack, one sound begun, and the page asked the site for nothing.
    expect(await counts(made)).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: ['tone.wav'], begun: 1, sounding: 1, missed: 0, said: [] });
    askedTheWorkletAlone(since());
    rows.push(`MEASURED after the press the page asked the site for the limiter's worklet and for nothing else: ${since().map((address) => new URL(address).pathname).join(', ')}.`);
    expect(faults).toEqual([]);
    rows.push(`MEASURED from near to far the level falls by ${(near.levelDb - far.levelDb).toFixed(3)} dB as read, ${(near.ask.levelDb - far.ask.levelDb).toFixed(3)} dB as asked.`);
  });

  it('(b) a button pressed does what a key does: the tone stands at the level asked, the stronger at the left ear where the sums place it to the left', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made);
    await tick(made, { tick: 1, place: NEAR_LEFT });
    expect(await counts(made)).toMatchObject({ contexts: 0, contextsOfThePage: 0, files: [], begun: 0 });
    await made.click('#button');
    await sounding(made, 1);
    const read = await steady(made, 2, NEAR_LEFT, 1, 'a button pressed, near');
    expect(read.ask.gainLeft).toBeGreaterThan(read.ask.gainRight);
    expect(read.left).toBeGreaterThan(read.right);
    expect(await counts(made)).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: ['tone.wav'], begun: 1, touches: 1, said: [] });
    askedTheWorkletAlone(since());
    expect(faults).toEqual([]);
  });

  it('(d) a cue asked before the press is counted and not begun late: the sums go on asking it, the tone begins at the press, and the cue\'s tone is in neither ear', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made);
    await tick(made, { tick: 1, place: FAR });
    const asked = await tick(made, { tick: 2, place: FAR, shot: NEAR });
    const shot = asked.asks.find((ask) => ask.id === 'cue/2/0');
    expect(shot.loop).toBe(false);
    expect(await counts(made)).toMatchObject({ contexts: 0, begun: 0, waiting: 1, missed: 1 });
    await made.keyboard.press('KeyW');
    await sounding(made, 1);
    // The next tick: the sums still ask the cue, which has most of its length left.
    const { voiced, heard } = await made.evaluate(async ([s, after, rate]) => ({ voiced: globalThis.h.tick(s), heard: await globalThis.h.after(after, rate) }), [{ tick: 3, place: FAR }, CUE_READ_SECONDS, shot.rate]);
    expect(voiced.asks.map((ask) => ask.id)).toEqual(['bed/T01', 'cue/2/0']);
    // The window reaches back before the press: all that has sounded since is in it, and the cue's tone is not.
    expect(heard.atSeconds[0]).toBeLessThan(heard.windowSeconds);
    const under = notBegun(heard, shot);
    // The tone is: at its level by the time of the reading.
    const [bed] = voiced.asks;
    stands(heard.left[0].bed.high, bed.gainLeft, 'the tone after the press, left');
    stands(heard.right[0].bed.high, bed.gainRight, 'the tone after the press, right');
    expect(await counts(made)).toMatchObject({ contexts: 1, begun: 1, sounding: 1, waiting: 0, missed: 1, said: [] });
    askedTheWorkletAlone(since());
    expect(faults).toEqual([]);
    rows.push(`MEASURED a cue asked before the press: counted as missed (1), sounds begun 1 (the tone alone). In the window that holds all since the press the cue's tone reads ${under.toFixed(1)} dB or more under the level it was asked at, in either ear (held: ${UNDER_DB} dB or more): it was not begun.`);
  });

  it('(d) a cue asked while its pack is still on its way is counted and not begun late; a cue asked once the pack is there begins at its tick, whole, at the level the sums ask', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made, true);
    await tick(made, { tick: 1, place: FAR });
    await made.keyboard.press('KeyW');
    // The device runs, its limiter stands, and it has asked for the pack, whose bytes are held back.
    await made.waitForFunction(() => globalThis.h.counts().state === 'running' && globalThis.h.counts().files.length === 1);
    expect(await counts(made)).toMatchObject({ contexts: 1, files: ['tone.wav'], packs: 1, begun: 0, waiting: 1, missed: 0 });
    const early = await tick(made, { tick: 2, place: FAR, shot: NEAR });
    const missed = early.asks.find((ask) => ask.id === 'cue/2/0');
    expect(missed.loop).toBe(false);
    expect(await counts(made)).toMatchObject({ begun: 0, waiting: 1, missed: 1 });
    await made.evaluate(() => globalThis.h.release());
    await sounding(made, 1);
    const after = await made.evaluate(async ([s, wait, rate]) => ({ voiced: globalThis.h.tick(s), heard: await globalThis.h.after(wait, rate) }), [{ tick: 3, place: FAR }, CUE_READ_SECONDS, missed.rate]);
    expect(after.voiced.asks.map((ask) => ask.id)).toEqual(['bed/T01', 'cue/2/0']);
    expect(after.heard.atSeconds[0]).toBeLessThan(after.heard.windowSeconds);
    const under = notBegun(after.heard, missed);
    expect(await counts(made)).toMatchObject({ begun: 1, sounding: 1, missed: 1 });

    // Now the pack is there: a cue begins at its tick.
    const { voiced, ask, heard } = await cue(made, 4, FAR, NEAR);
    expect(voiced.asks.map((one) => one.id)).toEqual(['bed/T01', 'cue/2/0', 'cue/4/0']);
    const late = heard.atSeconds[0] - voiced.clockSeconds;
    expect(late, 'the reading came too late to hold the whole cue: the page stalled. This file runs alone').toBeLessThanOrEqual(heard.windowSeconds - heard.blockSeconds);
    stands(heard.left[0].shot.high, ask.gainLeft, 'the cue, left');
    stands(heard.right[0].shot.high, ask.gainRight, 'the cue, right');
    expect(ask.gainRight).toBeGreaterThan(ask.gainLeft);
    expect(heard.right[0].shot.high).toBeGreaterThan(heard.left[0].shot.high);
    // Its length: the blocks that hold it at half its size or over are the cue's own length at its rate, a block either way.
    const blocks = CUE_SECONDS / ask.rate / heard.blockSeconds;
    for (const read of [heard.left[0], heard.right[0]]) {
      expect(read.shot.blocks).toBeGreaterThanOrEqual(Math.floor(blocks) - 1);
      expect(read.shot.blocks).toBeLessThanOrEqual(Math.ceil(blocks) + 1);
    }
    expect(await counts(made)).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: ['tone.wav'], begun: 2, missed: 1, said: [] });
    askedTheWorkletAlone(since());
    expect(faults).toEqual([]);
    rows.push(`MEASURED a cue asked while its pack was on its way: counted as missed (1), and after the pack came its tone reads ${under.toFixed(1)} dB or more under the level it was asked at, in either ear: it was not begun.`);
    rows.push(`MEASURED a cue asked once the pack was there, at ${metres(NEAR).toFixed(3)} m to the right, at ${ask.rate.toFixed(4)} times its speed: asked left ${db(ask.gainLeft).toFixed(3)} dB, right ${db(ask.gainRight).toFixed(3)} dB; read left ${db(heard.left[0].shot.high).toFixed(3)} dB, right ${db(heard.right[0].shot.high).toFixed(3)} dB; it holds ${heard.left[0].shot.blocks} blocks of a sixtieth of a second, its length in the file at that speed being ${blocks.toFixed(1)}; read ${late.toFixed(3)} s after its tick.`);
  });

  it('(e) the limiter, with the meters behind it: tones of one phase whose plain sum is asked 6 dB and 14.25 dB over the ceiling leave the page with no sample over it from their first block on, at the ceiling and not under it, both ears turned by one amount; a quiet tone stands at its own level before, and again after the time the config sets', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made);
    // The quiet tone is asked of the device itself: there is no device yet, and it waits for the press.
    expect(await made.evaluate((quiet) => globalThis.h.ask([quiet]), QUIET)).toBeNull();
    await made.keyboard.press('KeyW');
    await sounding(made, 1);
    /** Holds the quiet tone, alone, at the size asked in each ear, with nothing else in the window. */
    const quietAlone = (heard, name) => {
      for (const [side, asked] of [['left', QUIET.gainLeft], ['right', QUIET.gainRight]]) {
        const [read] = heard[side];
        stands(read.bed.low, asked, `${name}, ${side}, the least block`);
        stands(read.bed.high, asked, `${name}, ${side}, the greatest block`);
        stands(read.peak, asked, `${name}, ${side}, the highest sample`);
        expect(read.shot.high).toBeLessThan(NOT_THERE);
      }
    };
    // UNDER THE CEILING the limiter changes nothing: the level read behind it is the level asked.
    const before = await made.evaluate((settle) => globalThis.h.steady(settle, 1), SETTLE_SECONDS);
    quietAlone(before, 'the quiet tone before');
    rows.push(`MEASURED the limiter, under the ceiling: a quiet tone asked left ${db(QUIET.gainLeft).toFixed(3)} dB, right ${db(QUIET.gainRight).toFixed(3)} dB reads left ${db(before.left[0].bed.high).toFixed(3)} dB, right ${db(before.right[0].bed.high).toFixed(3)} dB behind the limiter.`);

    for (const over of OVERS_DB) {
      const sumLeft = CEILING * 10 ** (over / 20);
      const sumRight = sumLeft * RIGHT_OF_LEFT;
      const loud = Array.from({ length: LOUD_LOOPS }, (_, i) => ({ id: `loud/${over}/${i}`, cue: LOUD_CUE, gainLeft: sumLeft / LOUD_LOOPS, gainRight: sumRight / LOUD_LOOPS }));
      // The loud tones begin at one time of the device's clock; from that turn on both ears are watched, window on window, and then read steadily.
      const on = await made.evaluate(async ([loops, watch]) => {
        const at = globalThis.h.ask(loops);
        const peaks = await globalThis.h.peaks(watch);
        return { at, peaks, sounding: globalThis.h.counts().sounding, heard: await globalThis.h.steady(0, 1) };
      }, [loud, WATCH_SECONDS]);
      expect(on.sounding).toBe(1 + LOUD_LOOPS);
      // The watch began in the turn of the asking and before the sound of it had left the page; no sample passed between two readings.
      expect(on.peaks.fromSeconds - on.at).toBeLessThan(LOOK_AHEAD_SECONDS);
      expect(on.peaks.longestStepSeconds, 'a reading came too late and a stretch went unread: the page stalled. This file runs alone').toBeLessThan(on.peaks.windowSeconds);
      expect(on.peaks.toSeconds - on.at).toBeGreaterThanOrEqual(WATCH_SECONDS);
      // FROM THE FIRST BLOCK ON no sample of either ear stands over the ceiling; and the higher ear reaches it.
      expect(on.peaks.left).toBeLessThanOrEqual(CEILING);
      expect(on.peaks.right).toBeLessThanOrEqual(CEILING);
      stands(on.peaks.left, CEILING, `${over} dB over, the highest sample from the first block on, left`);
      // STEADILY: the highest sample of the higher ear stands at the ceiling, not over it and not under it by more than the tolerance.
      const [left] = on.heard.left;
      const [right] = on.heard.right;
      expect(left.peak).toBeLessThanOrEqual(CEILING);
      expect(right.peak).toBeLessThanOrEqual(CEILING);
      stands(left.peak, CEILING, `${over} dB over, the steady level, left`);
      // BOTH EARS ARE TURNED BY ONE AMOUNT, and every sound by that same amount: the loud tone and the quiet one, in each ear.
      const turned = [[left.shot, sumLeft], [right.shot, sumRight], [left.bed, QUIET.gainLeft], [right.bed, QUIET.gainRight]].map(([tone, asked]) => {
        // Each stands steadily through the window: the limiter does not go up and down under a steady sum.
        expect(db(tone.high) - db(tone.low)).toBeLessThanOrEqual(TOLERANCE_DB);
        return db(tone.high) - db(asked);
      });
      expect(Math.max(...turned) - Math.min(...turned)).toBeLessThanOrEqual(TOLERANCE_DB);
      // The amount is what brings the sum to the ceiling: the loud tones' sum by itself would ask `over` dB; with the quiet tone on top or against it, that much more or less at the most.
      const quietPart = db(1 + QUIET.gainLeft / sumLeft);
      expect(turned[0]).toBeLessThanOrEqual(-over + quietPart + TOLERANCE_DB);
      expect(turned[0]).toBeGreaterThanOrEqual(-over - quietPart - TOLERANCE_DB);
      // The ears keep their sides: the right stands at its asked part of the left.
      expect(Math.abs(db(right.shot.high / left.shot.high) - db(RIGHT_OF_LEFT))).toBeLessThanOrEqual(TOLERANCE_DB);

      // LETTING GO: the loud tones are ended; a window that begins after the set time holds the quiet tone alone at its own level again.
      const off = await made.evaluate(async ([ids, wait]) => {
        const at = globalThis.h.endAsks(ids);
        const peaks = await globalThis.h.peaks(wait);
        return { at, peaks, heard: await globalThis.h.steady(0, 1) };
      }, [loud.map((one) => one.id), LET_GO_SECONDS]);
      const windowFrom = off.heard.atSeconds[0] - off.heard.windowSeconds;
      expect(windowFrom - off.at).toBeGreaterThanOrEqual(LET_GO_SECONDS);
      expect(windowFrom - off.at, 'the reading came late: the page stalled. This file runs alone').toBeLessThanOrEqual(LET_GO_SECONDS + LET_GO_LATE_SECONDS);
      expect(off.peaks.longestStepSeconds).toBeLessThan(off.peaks.windowSeconds);
      expect(off.peaks.left).toBeLessThanOrEqual(CEILING);
      expect(off.peaks.right).toBeLessThanOrEqual(CEILING);
      quietAlone(off.heard, `${over} dB over, the quiet tone after the letting go`);
      rows.push(`MEASURED the limiter, ${LOUD_LOOPS} tones of one phase asked ${over} dB over the ceiling of ${config.mix.truePeakMaxDb} dB (their plain sum left ${db(sumLeft).toFixed(3)} dB, right ${db(sumRight).toFixed(3)} dB against full scale) beside the quiet tone: the highest sample from their first block on, over ${on.peaks.readings} readings with no gap, left ${db(on.peaks.left).toFixed(4)} dB, right ${db(on.peaks.right).toFixed(4)} dB; steadily left ${db(left.peak).toFixed(4)} dB, right ${db(right.peak).toFixed(4)} dB. Turned down: the loud tone left ${turned[0].toFixed(3)} dB, right ${turned[1].toFixed(3)} dB; the quiet tone left ${turned[2].toFixed(3)} dB, right ${turned[3].toFixed(3)} dB. After they were ended, a window beginning ${(windowFrom - off.at).toFixed(3)} s later on the device's clock (the set time is ${LET_GO_SECONDS.toFixed(4)} s: a tick, the release of ${RELEASE_SECONDS} s and twice the look-ahead of ${LOOK_AHEAD_SECONDS} s) holds the quiet tone at left ${db(off.heard.left[0].bed.low).toFixed(3)} dB, right ${db(off.heard.right[0].bed.low).toFixed(3)} dB, as asked.`);
    }
    expect(await counts(made)).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: ['tone.wav'], begun: 1 + OVERS_DB.length * LOUD_LOOPS, sounding: 1, missed: 0, said: [] });
    askedTheWorkletAlone(since());
    expect(faults).toEqual([]);
  });

  it('(f) no limiter, no sound: on a page that is not served securely the browser gives no sound worklet; after a key and a button are pressed the device stays silent, says once in words why, asks for no file, and nothing reaches the output', async () => {
    const { page: made, faults, since } = await page(true);
    expect(await made.evaluate(() => globalThis.isSecureContext)).toBe(false);
    await hearing(made);
    await tick(made, { tick: 1, place: NEAR });
    await made.keyboard.press('KeyW');
    await made.waitForFunction(() => globalThis.h.counts().said.length > 0);
    await tick(made, { tick: 2, place: NEAR, shot: NEAR });
    await made.click('#button');
    await tick(made, { tick: 3, place: NEAR });
    await turn(made);
    // The device was made at the press and runs; its limiter could not be made: nothing was begun, no file asked for, and the words are said once.
    expect(await counts(made)).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: [], packs: 0, begun: 0, sounding: 0, waiting: 1, missed: 1, touches: 2, said: [NO_WORKLET] });
    // What leaves the page, read where the output is: nothing, in either ear.
    const peaks = await made.evaluate((watch) => globalThis.h.peaks(watch), WATCH_SECONDS);
    expect([peaks.left, peaks.right]).toEqual([0, 0]);
    expect(peaks.toSeconds - peaks.fromSeconds).toBeGreaterThanOrEqual(WATCH_SECONDS);
    expect(since()).toEqual([]);
    expect(faults).toEqual([]);
    rows.push(`MEASURED no limiter, no sound (a page that is not served securely, a key and a button pressed): the device is made and runs, its limiter could not be made; sounds begun 0; files asked 0; askings of the page 0; the highest sample at the output over ${(peaks.toSeconds - peaks.fromSeconds).toFixed(3)} s and the window before: left ${peaks.left}, right ${peaks.right}. Its words, once: "${NO_WORKLET}"`);
  });

  it('(c) the page\'s own door, handed no tick, asks for its voice exactly once, at the load, and makes no device: with a key and a button pressed no audio context is made, nothing is asked of the site and nothing is said', async () => {
    const { page: made, faults, since } = await page();
    // The door before its first tick. Until the lead's ruling SB-22 of Dec 14, 2026, A1, this was the door under a
    // take played back, which was handed no tick. Now src/capture/interface.ts hands a take that is played its ticks
    // as it hands a walk's (tests/sound/hand-over.test.ts holds that by the file's own rows), so a played take is the
    // case below. Until the lead's rulings SB-65 of Dec 15, 2026, point 7, and SB-67, point 2, this case held that a
    // door handed nothing makes nothing: asked 0, and no hearing behind it. Now the door asks for its voice when it is
    // made, once, so that the packs can be asked for before a touch; it still makes no audio context.
    await made.evaluate(([c, seed]) => { globalThis.d = globalThis.door(c, seed); }, [config, config.seed]);
    expect(await made.evaluate(() => globalThis.d.handsTicks)).toBe(true);
    await made.keyboard.press('KeyW');
    await made.click('#button');
    await turn(made);
    expect(await made.evaluate(() => ({ ...globalThis.d.counts(), behind: globalThis.d.hearing() === null }))).toEqual({ asked: 1, contextsOfThePage: 0, said: [], behind: false });
    expect(since()).toEqual([]);
    expect(faults).toEqual([]);
    rows.push('MEASURED the page\'s own door before its first tick (no tick handed, a key and a button pressed): voices made 1, asked for at the load; audio contexts made in the page 0; askings of the page 0. With no audio context there is no sound in the page.');
  });

  it('(c) the same door, handed ticks, does sound after a press: so sounds a visitor\'s walk, and so a take played back, which is handed its ticks as a walk is', async () => {
    const { page: made, faults, since } = await page();
    await made.evaluate(([c, seed]) => { globalThis.d = globalThis.door(c, seed); }, [config, config.seed]);
    await made.evaluate(([place]) => { globalThis.d.step({ tick: 1, place }); globalThis.d.step({ tick: 2, place }); }, [NEAR]);
    await made.waitForFunction(() => globalThis.d.hearing() !== null);
    expect(await made.evaluate(() => ({ ...globalThis.d.counts(), ...globalThis.d.hearing().counts() }))).toMatchObject({ asked: 1, contextsOfThePage: 0, contexts: 0, files: [], begun: 0, waiting: 1 });
    await made.keyboard.press('KeyW');
    await made.waitForFunction(() => globalThis.d.hearing().counts().sounding === 1);
    const { voiced, heard } = await made.evaluate(async ([place, settle]) => {
      globalThis.d.step({ tick: 3, place });
      const behind = globalThis.d.hearing();
      return { voiced: behind.last(), heard: await behind.steady(settle, 1) };
    }, [NEAR, SETTLE_SECONDS]);
    expect(voiced.asks.map((ask) => ask.id)).toEqual(['bed/T01']);
    stands(heard.left[0].bed.low, voiced.asks[0].gainLeft, 'through the door, left');
    stands(heard.right[0].bed.low, voiced.asks[0].gainRight, 'through the door, right');
    expect(heard.right[0].bed.low).toBeGreaterThan(heard.left[0].bed.high);
    expect(await made.evaluate(() => ({ ...globalThis.d.counts(), ...globalThis.d.hearing().counts() }))).toMatchObject({ asked: 1, contextsOfThePage: 1, contexts: 1, files: ['tone.wav'], begun: 1, said: [] });
    askedTheWorkletAlone(since());
    expect(faults).toEqual([]);
    rows.push(`MEASURED the same door handed ticks, as a visitor's walk and a take played back hand them (3 ticks handed, a key pressed): voices made 1; audio contexts 1; the tone read at left ${db(heard.left[0].bed.low).toFixed(3)} dB, right ${db(heard.right[0].bed.low).toFixed(3)} dB, asked left ${db(voiced.asks[0].gainLeft).toFixed(3)} dB, right ${db(voiced.asks[0].gainRight).toFixed(3)} dB.`);
  });

  // The lead's ruling SB-69 of Dec 15, 2026, row 2 (a): "the door also hears click".
  it('(c) the same door hears a click that no pointer made: while a listener set on the window before it stops every key at once, a key is no touch, and the page\'s button pressed by the Enter key is one touch, after which the door sounds', async () => {
    const { page: made, faults, since } = await page();
    // A listener of the window, in the capture phase and set before the door's, that lets no key reach another listener.
    await made.evaluate(() => { for (const kind of ['keydown', 'keyup']) window.addEventListener(kind, (e) => { e.stopImmediatePropagation(); }, { capture: true }); });
    await made.evaluate(([c, seed]) => { globalThis.d = globalThis.door(c, seed); }, [config, config.seed]);
    await made.evaluate(([place]) => { globalThis.d.step({ tick: 1, place }); globalThis.d.step({ tick: 2, place }); }, [NEAR]);
    await made.waitForFunction(() => globalThis.d.hearing() !== null);
    // A key that presses no button: stopped before the door hears it, and so no touch.
    await made.keyboard.press('KeyW');
    await turn(made);
    expect(await made.evaluate(() => ({ ...globalThis.d.counts(), ...globalThis.d.hearing().counts() }))).toMatchObject({ asked: 1, contextsOfThePage: 0, contexts: 0, touches: 0, begun: 0, waiting: 1 });
    // The button by the Enter key: the browser makes a click of it, and no pointer is pressed.
    await made.focus('#button');
    await made.keyboard.press('Enter');
    await turn(made);
    expect(await made.evaluate(() => globalThis.d.hearing().counts().touches)).toBe(1);
    await made.waitForFunction(() => globalThis.d.hearing().counts().sounding === 1);
    expect(await made.evaluate(() => ({ ...globalThis.d.counts(), ...globalThis.d.hearing().counts() }))).toMatchObject({ asked: 1, contextsOfThePage: 1, contexts: 1, touches: 1, files: ['tone.wav'], begun: 1, said: [] });
    askedTheWorkletAlone(since());
    expect(faults).toEqual([]);
    rows.push('MEASURED the same door, a click that no pointer made (2 ticks handed; every key stopped at once by a listener set on the window before the door\'s; a key pressed, then the page\'s button pressed by the Enter key): touches heard after the key 0, after the button 1; audio contexts 1; sounds begun 1.');
  });

  // The lead's ruling SB-51 of Dec 15, 2026, row 3 (the open row L5): "A browser plays a made world that holds a place
  // of life, and the case holds the count of beginnings there".
  it('(g) a place of life in the made-up world, by count: after a key is pressed the device begins one sound more for each time the sums give the place over three of the longest gaps, as many as the same sums give in node, each asked by its own name, and none is missed', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made, false, [LIFE_PLACE]);
    await tick(made, { tick: 1, place: FAR });
    await made.keyboard.press('KeyW');
    await sounding(made, 1);
    // The device runs and the pack is decoded: the tone alone has begun, and nothing was missed.
    expect(await counts(made)).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: ['tone.wav'], packs: 1, begun: 1, sounding: 1, waiting: 0, missed: 0, silent: 0, touches: 1, state: 'running', said: [] });
    // Node's side: the times of the place from 0 to the end of the last tick handed, counted anew with a stream of the same seed and name.
    const last = 1 + LIFE_TICKS;
    const due = lifePlays(new Stream(config.seed, VOICE_STREAM), [LIFE_PLACE], LIFE_GAP, 0, last * TICK_SECONDS);
    expect(due.map((play) => play.cue)).toEqual(due.map(() => LIFE_PLACE.cues[0]));
    expect(due.length).toBeGreaterThanOrEqual(LIFE_LEAST);
    expect(due.length).toBeLessThanOrEqual(Math.ceil((last * TICK_SECONDS) / LIFE_GAP.min));
    // The browser's side: the ticks 2 to the last, handed in their order.
    const walked = await made.evaluate(([from, count, place]) => globalThis.h.walk(from, count, place), [2, LIFE_TICKS, FAR]);
    expect(walked.ticks).toBe(LIFE_TICKS);
    expect(walked.faults).toEqual(NO_RING);
    // The sums in the page asked the sounds of life that node's sums give, each once and by its own name, in their order.
    expect(walked.life).toEqual(due.map((play) => play.streamName));
    // THE COUNT OF BEGINNINGS: the device began one sound for each of them, beside the tone; none was missed and none had no slice.
    const now = await counts(made);
    expect(now.begun).toBe(1 + due.length);
    expect(now).toMatchObject({ contexts: 1, contextsOfThePage: 1, files: ['tone.wav'], packs: 1, missed: 0, silent: 0, state: 'running', said: [] });
    askedTheWorkletAlone(since());
    expect(faults).toEqual([]);
    rows.push(`MEASURED a place of life in the made-up world, by count (a key pressed, then ${LIFE_TICKS} ticks handed, ${LIFE_LEAST} of the longest gaps of the config): times of the place by the sums in node ${due.length}; sounds of life asked by the sums in the page ${walked.life.length}; beginnings counted by the device ${now.begun}, the tone 1 and the place ${now.begun - 1}; missed ${now.missed}. No meter was read for it.`);
  });
});
