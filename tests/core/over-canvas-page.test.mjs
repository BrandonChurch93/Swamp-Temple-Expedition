// What lies over the canvas, read from a page itself (the lead's word SP-9 of Dec 14, 2026, point 8, part B). The
// one table of what is allowed is tests/core/over-canvas-table.ts; each case here stands a page of the light site
// (tests/core/light-page/: the same page, style, start and engine, with the small world of the tests) in one of
// the table's states and holds what shows there against the state's column. By reading the tree's text:
// tests/core/over-canvas.test.ts. No page of the whole world is opened, no picture is taken, and no case waits
// on a time: each waits on what the page reports.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { FIRST_VIEW_IDS } from '../../src/capture/first-view.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import { COVER, KNOWN, MAY, NEVER, OVER_CANVAS, STATES, UNDER } from './over-canvas-table.ts';

/** How long one answer of the page is waited for before the page is given up. A constant of this file, not a setting. */
const PAGE_WAIT_MS = 120000;
/** How long one test, or the build before them, may take in all. */
const TEST_MS = 3 * PAGE_WAIT_MS;
const SIZE = { width: 960, height: 600 };
const DIR = rootPath('out', 'work', 'test-over-canvas', 'dist-light');
const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const IDS = Object.keys(OVER_CANVAS);
/** The mark the headset emulator sets on the holder it makes for the page's canvas while its session runs. */
const EMULATORS_OWN = 'data-webxr_runtime';

/** A browser that offers a headset session and gives none. */
const OFFERED = `(() => { const xr = { isSessionSupported: async () => true, requestSession: async () => { throw new Error('the stub gives no session'); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); })();`;
/**
 * The headset emulator (iwer, a dev dependency), put into the page by the browser's driver before the page's own
 * code runs, as tests/core/first-view-page.test.mjs puts it: no file of a site holds it. Every ask of a session
 * is kept, with what it was asked with.
 */
const EMULATOR = `${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });
;(() => { window.sessionAsks = []; const real = navigator.xr.requestSession.bind(navigator.xr); navigator.xr.requestSession = (...all) => { window.sessionAsks.push(JSON.parse(JSON.stringify(all))); return real(...all); }; })();`;

let server;
let launched;
const open = [];

const waitOnPage = (page, ask, arg) => page.waitForFunction(ask, arg, { polling: 50, timeout: PAGE_WAIT_MS });
/** Lets `count` frames of the display pass: the page counts them, no time is slept. */
const framesPass = (page, count) => page.evaluate((n) => new Promise((done) => {
  const next = (left) => (left === 0 ? done(n) : requestAnimationFrame(() => next(left - 1)));
  next(n);
}), count);
const told = (said) => said.filter((line) => !line.includes('silent-world'));
/** Ends a page before the next is opened: a page behind another is handed no frames by the browser. Its console must have said nothing. */
const done = async ({ page, said }) => { expect(told(said)).toEqual([]); await page.context().close(); };

/** Opens the light site at an address and waits until its world is ready. `said` holds the console's warnings and errors. */
async function openAt(search, init = []) {
  const { context, page } = await openPage(launched.browser, SIZE);
  open.push(context);
  context.setDefaultTimeout(PAGE_WAIT_MS);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  for (const script of init) await context.addInitScript(script);
  await page.goto(`${server.url}${search}`, { waitUntil: 'load' });
  await waitOnPage(page, () => Boolean(window.showcase && window.showcase.ready));
  await page.evaluate(() => window.showcase.ready);
  return { page, said };
}

/**
 * What lies over the canvas on the page now. Of the body's own children: `shows` are those of the table that
 * have a box, are visible and have a strength above nothing; `boxed` those that have a box at all; `inert` those
 * the page has made inert; `covered` those whose middle is met by the first view and not by themselves;
 * `strangers` every child that is not the stage, not of the table, not a script, and not the emulator's own
 * holder. With them: the cover's class, the flash's strength, where the canvas stands, the walk's tick.
 */
const overNow = (page) => page.evaluate(({ ids, cover, first, own }) => {
  const kids = [...document.body.children].filter((kid) => !['SCRIPT', 'NOSCRIPT'].includes(kid.tagName));
  const shows = (part) => { const s = getComputedStyle(part); return part.getClientRects().length > 0 && s.visibility !== 'hidden' && Number(s.opacity) > 0; };
  const at = (id) => document.getElementById(id);
  const under = (id) => { const r = at(id).getBoundingClientRect(); const met = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return Boolean(met) && at(first).contains(met); };
  const view = at('view');
  const state = window.showcase && typeof window.showcase.state === 'function' ? window.showcase.state() : null;
  return {
    table: ids.filter((id) => at(id) && at(id).parentElement === document.body).length,
    shows: ids.filter((id) => shows(at(id))),
    boxed: ids.filter((id) => at(id).getClientRects().length > 0),
    inert: ids.filter((id) => at(id).hasAttribute('inert')),
    covered: ids.filter((id) => id !== first && at(id).getClientRects().length > 0 && under(id)),
    strangers: kids.filter((kid) => kid.id !== 'stage' && !ids.includes(kid.id) && !kid.hasAttribute(own)).map((kid) => `${kid.tagName} ${kid.id}`),
    emulators: kids.filter((kid) => kid.hasAttribute(own)).map((kid) => [...kid.children].map((child) => `${child.tagName} ${child.id}`)),
    cover: at(cover.on).classList.contains(cover.className),
    flash: Number(getComputedStyle(at('flash')).opacity),
    canvases: document.querySelectorAll('canvas').length,
    canvas: [view.width, view.height],
    tick: state ? state.tick : null,
  };
}, { ids: IDS, cover: COVER, first: FIRST_VIEW_IDS.view, own: EMULATORS_OWN });

/**
 * Holds what the page shows against the table's column of a state: nothing the column says NEVER of shows; what it
 * says UNDER of has a box only inert and with the first view over its middle; the cover lies only where it may;
 * the flash has no strength where it may not show; and no element is on the page that the table does not name.
 */
function holdsTo(state, now, words) {
  expect(Object.keys(STATES), words).toContain(state);
  expect(now.table, `${words}: every element of the table is a child of the body`).toBe(IDS.length);
  expect(now.strangers, `${words}: no element over the canvas that the table does not name`).toEqual([]);
  expect(now.canvases, `${words}: one canvas`).toBe(1);
  const column = (word) => IDS.filter((id) => OVER_CANVAS[id][state] === word);
  expect(now.shows.filter((id) => column(NEVER).includes(id)), `${words}: of what the table says never shows there (${column(NEVER).join(', ')})`).toEqual([]);
  for (const id of column(UNDER).filter((one) => now.boxed.includes(one))) {
    expect([id, now.inert.includes(id), now.covered.includes(id)], `${words}: ${id} has a box only inert and under the first view`).toEqual([id, true, true]);
  }
  if (COVER.states[state] === NEVER) expect(now.cover, `${words}: the cover`).toBe(false);
  if (OVER_CANVAS.flash[state] === NEVER) expect(now.flash, `${words}: the flash's strength`).toBe(0);
}

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own: the build is told that it may run alongside.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--config', rootPath('tests', 'core', 'light-page', 'vite.config.ts'), '--outDir', DIR, '--emptyOutDir', '--logLevel', 'error', '--bypass-lock'], { cwd: ROOT, stdio: 'pipe' });
  server = await serveDist({ dir: DIR });
  launched = await launchBrowser();
}, TEST_MS);

afterEach(async () => {
  for (const context of open.splice(0)) await context.close().catch(() => undefined);
}, TEST_MS);

afterAll(async () => {
  for (const context of open.splice(0)) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

describe('what lies over the canvas, on the page', () => {
  it('a capture, as the film and still tools open it: after the world is in, after a still and after a frame of a take nothing of the table shows, the cover is gone, and what the page hands back is the canvas\'s own pixels; the one known case shows the list of keys alone', async () => {
    const { page, said } = await openAt('?mode=capture&tier=rough&scene=world');
    const ready = await overNow(page);
    holdsTo('capture', ready, 'a capture, its world in');
    expect(ready.shows).toEqual([]);
    // A still of a view, then the pixels the tools take (tools/lib/capture.mjs): as many as the canvas has, three bytes each.
    await page.evaluate((view) => window.showcase.still(view), Object.keys(CONFIG.views)[0]);
    const still = await page.evaluate(() => { const got = window.showcase.pixels(); return { width: got.width, height: got.height, bytes: atob(got.base64).length }; });
    const afterStill = await overNow(page);
    holdsTo('capture', afterStill, 'a capture, after a still');
    expect(afterStill.shows).toEqual([]);
    expect([still.width, still.height]).toEqual(afterStill.canvas);
    expect(still.bytes).toBe(still.width * still.height * 3);
    // A frame of a take.
    await page.evaluate(async (take) => { await window.showcase.loadTake(take); await window.showcase.frame(0); }, { preset: START_PRESET, seed: CONFIG.seed, inputs: [] });
    const afterFrame = await overNow(page);
    holdsTo('capture', afterFrame, 'a capture, after a frame of a take');
    expect(afterFrame.shows).toEqual([]);
    // No key shows anything at the address the tools open.
    await page.keyboard.press(KNOWN.captureKeyH.key);
    expect((await overNow(page)).shows).toEqual([]);
    await done({ page, said });
    // The table's known case (SP-9 point 7), named and not mended: at a capture address with device=desktop the key H
    // can show the list of keys, and nothing else. Held as a bound: the case stays green when the list no longer shows.
    const known = await openAt(`?mode=capture&tier=rough&scene=world&${new URLSearchParams(KNOWN.captureKeyH.address)}`);
    expect((await overNow(known.page)).shows).toEqual([]);
    await known.page.keyboard.press(KNOWN.captureKeyH.key);
    const pressed = await overNow(known.page);
    expect(pressed.shows.filter((id) => id !== KNOWN.captureKeyH.id)).toEqual([]);
    expect([pressed.strangers, pressed.cover, pressed.flash]).toEqual([[], false, 0]);
    await done(known);
  }, TEST_MS);

  it('a plain address: before the press the first view stands with the cover, and the list of keys and the old panel have a box only under it, inert; after the press, a flat live walk, the list of keys shows and neither the first view, the loading line, its count, stats nor probe', async () => {
    const { page, said } = await openAt('', [OFFERED]);
    await waitOnPage(page, () => document.getElementById('loading').hidden);
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.onScreen);
    const first = await overNow(page);
    holdsTo('first', first, 'a plain address before the press');
    expect([first.shows.includes(FIRST_VIEW_IDS.view), first.cover, first.tick]).toEqual([true, true, 0]);
    // What has a box beside the first view is what the table says lies under it, and it does lie under it.
    expect(first.boxed.filter((id) => !['flash', FIRST_VIEW_IDS.view].includes(id)).sort()).toEqual(IDS.filter((id) => OVER_CANVAS[id].first === UNDER).sort());
    // The flat walk, by the small button: no session is asked.
    await page.click(`#${FIRST_VIEW_IDS.onScreen}`);
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    await framesPass(page, 5);
    const walk = await overNow(page);
    holdsTo('walk', walk, 'a plain address after the press');
    expect(walk.shows.includes('keys'), 'the list of keys shows at a flat live walk').toBe(true);
    expect(walk.shows.includes('startPanel'), 'the old panel shows where a session is offered').toBe(true);
    expect(walk.inert, 'nothing is inert after the press').toEqual([]);
    expect(walk.shows.filter((id) => OVER_CANVAS[id].walk !== MAY)).toEqual([]);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('a review address: with the word stats the stats line shows, in the mode probe the probe shows, and at neither the first view; at a plain address neither of the two ever has a box', async () => {
    const stats = await openAt('?stats=1');
    await waitOnPage(stats.page, () => document.getElementById('loading').hidden);
    await framesPass(stats.page, 5);
    const withStats = await overNow(stats.page);
    holdsTo('review', withStats, 'a review address with stats');
    expect([withStats.shows.includes('stats'), withStats.shows.includes(FIRST_VIEW_IDS.view), withStats.cover]).toEqual([true, false, false]);
    // The world is in: the loading line and its count, which the table lets show at a review address until then, have no box now.
    expect(withStats.boxed.filter((id) => ['loading', 'loadingFiles'].includes(id)), 'a review address with stats, its world in').toEqual([]);
    await done(stats);
    const probe = await openAt('?mode=probe');
    await framesPass(probe.page, 3);
    const inProbe = await overNow(probe.page);
    holdsTo('review', inProbe, 'a review address in the mode probe');
    expect([inProbe.shows.includes('probe'), inProbe.shows.includes(FIRST_VIEW_IDS.view)]).toEqual([true, false]);
    // The mode probe is no person's page: the loading line and its count have no box there at all (the lead's word SP-17 of Dec 14, 2026).
    expect(inProbe.boxed.filter((id) => ['loading', 'loadingFiles'].includes(id)), 'a review address in the mode probe').toEqual([]);
    await done(probe);
    // The plain address beside them, before the press and after it.
    const plain = await openAt('');
    await waitOnPage(plain.page, () => document.getElementById('loading').hidden);
    expect((await overNow(plain.page)).boxed.filter((id) => ['stats', 'probe'].includes(id))).toEqual([]);
    await plain.page.keyboard.press('Enter');
    await waitOnPage(plain.page, () => window.showcase.state().tick > 0);
    await framesPass(plain.page, 5);
    const walk = await overNow(plain.page);
    holdsTo('walk', walk, 'a plain address after Enter on Begin');
    expect(walk.boxed.filter((id) => ['stats', 'probe'].includes(id))).toEqual([]);
    await done(plain);
  }, TEST_MS);

  it('a session in a headset, in the emulator: it is asked once, with the floor and the hands and no overlay of the page; while it runs the flat window shows nothing the table forbids there, and the one thing on the page beside the table is the emulator\'s own holder of the canvas', async () => {
    const { page, said } = await openAt('', [EMULATOR]);
    await waitOnPage(page, () => document.getElementById('loading').hidden);
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.session);
    holdsTo('first', await overNow(page), 'a plain address in a headset before the press');
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => window.showcase.info().world.headset.inSession === true);
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    const session = await overNow(page);
    holdsTo('session', session, 'the flat window while the session runs');
    expect(session.shows.filter((id) => OVER_CANVAS[id].session !== MAY)).toEqual([]);
    expect(session.emulators, 'the emulator holds the page\'s one canvas while its session runs, and nothing else').toEqual([['CANVAS view']]);
    // What the session was asked with: its mode, the floor, the hands if the headset gives them; no overlay of the page.
    const asks = await page.evaluate(() => window.sessionAsks);
    expect(asks).toEqual([['immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }]]);
    expect(JSON.stringify(asks)).not.toMatch(/overlay/i);
    const headset = await page.evaluate(() => { const device = window.showcase.info().world.headset; return { inSession: device.inSession, frames: device.frames }; });
    expect([headset.inSession, headset.frames > 0], 'the walk is drawn by frames of the session').toEqual([true, true]);
    expect(told(said)).toEqual([]);
  }, TEST_MS);
});
