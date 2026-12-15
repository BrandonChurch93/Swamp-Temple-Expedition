// The hearing (the lead's ruling of Dec 14, 2026): the live voice in a real browser, its levels read by code.
//
// The browser is the workspace's own, with no window (tools/lib/browser.mjs). The page is an empty one of a made-up
// site that no network holds: the test answers every asking itself, with the page's side of the hearing
// (./hearing-page.ts) and the files of src/ it reads, each as the tree has it, turned from TypeScript and not
// bundled. The sound is a tone made by code in the page: no kept sound, no bought sound, no pack, nothing of a
// sound model. No picture is made and none is opened.
//
// WHAT IS HELD HERE: (a) before a key or a button is pressed the device makes nothing and asks for no file; (b)
// after a press the tone stands at the level the sums ask, at two distances, and is the stronger at the ear on the
// side where the sums place it; (c) a take played back stays silent in the page; (d) a sound that could not begin
// at its tick is counted and not begun late.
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
import { resolve, sep } from 'node:path';
import { transformWithOxc } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8'));
/** The made-up site: nothing stands at it but what this file answers. */
const SITE = 'http://hearing.test';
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
const code = new Map();
const open = [];

/** A new page of the hearing, its code loaded. `asked`: every address the page asked for; `since()`: those asked after the page stood. */
async function page() {
  const { page: made, context } = await openPage(browser, { width: 320, height: 200 });
  open.push(context);
  const asked = [];
  const faults = [];
  made.on('pageerror', (e) => faults.push(e.message));
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    asked.push(url.href);
    if (url.origin !== SITE) return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: PAGE });
    const file = resolve(ROOT, `.${url.pathname}`);
    if (!CODE.test(url.pathname) || !file.startsWith(ROOT + sep) || !existsSync(file)) return route.fulfill({ status: 404, body: 'Not of the hearing.' });
    if (!code.has(file)) code.set(file, (await transformWithOxc(readFileSync(file, 'utf8'), file)).code);
    return route.fulfill({ contentType: 'text/javascript', body: code.get(file) });
  });
  await made.goto(`${SITE}/`);
  await made.waitForFunction(() => typeof globalThis.hearing === 'function' && typeof globalThis.door === 'function');
  const stood = asked.length;
  // Every asking of the page's start is the page or a file of code of the tree, at the made-up site.
  for (const address of asked) {
    const url = new URL(address);
    expect(url.origin).toBe(SITE);
    expect(url.pathname === '/' || CODE.test(url.pathname), address).toBe(true);
  }
  return { page: made, asked, faults, since: () => asked.slice(stood) };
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
/** Makes the hearing of a page: `listen`, `held` as ./hearing-page.ts has them. */
const hearing = (made, held = false) => made.evaluate(([c, seed, h]) => { globalThis.h = globalThis.hearing(c, seed, true, h); }, [config, config.seed, held]);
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
  ({ browser } = await launchBrowser({}));
});

afterAll(async () => {
  for (const context of open) await context.close();
  await browser?.close();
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
    expect(since()).toEqual([]);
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
    expect(since()).toEqual([]);
    expect(faults).toEqual([]);
  });

  it('(d) a cue asked before the press is counted and not begun late: the sums go on asking it, the tone begins at the press, and the cue\'s tone is in neither ear', async () => {
    const { page: made, faults } = await page();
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
    expect(faults).toEqual([]);
    rows.push(`MEASURED a cue asked before the press: counted as missed (1), sounds begun 1 (the tone alone). In the window that holds all since the press the cue's tone reads ${under.toFixed(1)} dB or more under the level it was asked at, in either ear (held: ${UNDER_DB} dB or more): it was not begun.`);
  });

  it('(d) a cue asked while its pack is still on its way is counted and not begun late; a cue asked once the pack is there begins at its tick, whole, at the level the sums ask', async () => {
    const { page: made, faults, since } = await page();
    await hearing(made, true);
    await tick(made, { tick: 1, place: FAR });
    await made.keyboard.press('KeyW');
    // The device runs and has asked for the pack, whose bytes are held back.
    await made.waitForFunction(() => globalThis.h.counts().state === 'running');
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
    expect(since()).toEqual([]);
    expect(faults).toEqual([]);
    rows.push(`MEASURED a cue asked while its pack was on its way: counted as missed (1), and after the pack came its tone reads ${under.toFixed(1)} dB or more under the level it was asked at, in either ear: it was not begun.`);
    rows.push(`MEASURED a cue asked once the pack was there, at ${metres(NEAR).toFixed(3)} m to the right, at ${ask.rate.toFixed(4)} times its speed: asked left ${db(ask.gainLeft).toFixed(3)} dB, right ${db(ask.gainRight).toFixed(3)} dB; read left ${db(heard.left[0].shot.high).toFixed(3)} dB, right ${db(heard.right[0].shot.high).toFixed(3)} dB; it holds ${heard.left[0].shot.blocks} blocks of a sixtieth of a second, its length in the file at that speed being ${blocks.toFixed(1)}; read ${late.toFixed(3)} s after its tick.`);
  });

  it('(c) a take played back stays silent in the page: the page\'s own door is handed no tick, so it makes no voice, and with a key and a button pressed no audio context is made and nothing is asked for', async () => {
    const { page: made, faults, since } = await page();
    // A take played back hands the door no tick: src/capture/interface.ts hands `stepped` in a visitor's walk alone
    // (`if (visitorMode && o.stepped)`), which tests/sound/hand-over.test.ts holds by the file's own rows.
    await made.evaluate(([c, seed]) => { globalThis.d = globalThis.door(c, seed); }, [config, config.seed]);
    expect(await made.evaluate(() => globalThis.d.handsTicks)).toBe(true);
    await made.keyboard.press('KeyW');
    await made.click('#button');
    await turn(made);
    expect(await made.evaluate(() => ({ ...globalThis.d.counts(), behind: globalThis.d.hearing() === null }))).toEqual({ asked: 0, contextsOfThePage: 0, said: [], behind: true });
    expect(since()).toEqual([]);
    expect(faults).toEqual([]);
    rows.push('MEASURED a take played back (the page\'s own door, no tick handed, a key and a button pressed): voices made 0; audio contexts made in the page 0; askings of the page 0. With no audio context there is no sound in the page.');
  });

  it('(c) the same door, handed the ticks of a visitor\'s walk, does sound after a press: the silence of a take played back is the door\'s own', async () => {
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
    expect(since()).toEqual([]);
    expect(faults).toEqual([]);
    rows.push(`MEASURED the same door in a visitor's walk (3 ticks handed, a key pressed): voices made 1; audio contexts 1; the tone read at left ${db(heard.left[0].bed.low).toFixed(3)} dB, right ${db(heard.right[0].bed.low).toFixed(3)} dB, asked left ${db(voiced.asks[0].gainLeft).toFixed(3)} dB, right ${db(voiced.asks[0].gainRight).toFixed(3)} dB.`);
  });
});
