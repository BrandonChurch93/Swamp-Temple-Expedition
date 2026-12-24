// The visitor's first view on the page itself, in the workspace's own browser (src/capture/first-view.ts;
// kit/02-SUBJECT.md, The page; the lead's word SP-2 of Dec 14, 2026, point 11). The file builds the light site of
// the page tests (tests/core/light-page/: the same page, style, start and engine, with the small world of the tests)
// into a folder of its own under out/work/, and opens no page of the whole world.
//
// What is held, by what the page itself answers and never by a picture:
//   - at a plain address the first view is there before the world is ready, and Begin cannot be pressed;
//   - at the frame where the loading line goes Begin can be pressed, a polite live region says so, the focus stays;
//   - no tick before the press, ticks after it; the cover goes at the press and not before;
//   - Tab reaches Begin, then the other controls in the order they stand; Enter and Space press;
//   - the panels open, close on Escape and hand the focus back to their buttons;
//   - an address with one stray word: the first view stands; an address with a word of the page: it does not;
//   - where the browser offers a session: Begin asks it from its press, the small button starts the flat walk and
//     asks none, and the box of smooth turning sets the old box;
//   - the lead's word SP-3 of Dec 14, 2026: no button enters a session before the world is ready; the walk's clock
//     does not run before the walker's own start, which in a headset is the first frame of the session he entered;
//     a press the browser refuses says one sentence in the notice, and the next press takes it away;
//   - a screen that is touched and has no mouse, with no session offered: one sentence, nothing to press, and the
//     world is not loaded; no WebGL: one sentence and nothing to press.
//
// No test here waits on wall time: each waits on what the page reports. A load is held by the test itself (the
// files the page asks for after its first script wait until the test lets them go) and the display's frames are
// handed out by the test, so "before the world is ready" and "the frame where the line goes" are states the test
// stands in, on a quick machine and on a slow one alike.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { ADDRESS_WORDS, FIRST_VIEW_IDS, SESSION_ANSWER_MS, TOUCH_ALONE, UNDER_FIRST_VIEW, howToMoveLines } from '../../src/capture/first-view.ts';
import { keyLines } from '../../src/capture/desktop.ts';
import { TURNS } from '../../src/capture/headset.ts';
import { listInPanel } from '../../src/capture/key-list.ts';
import { PAUSE_LINE } from '../../src/capture/pause.ts';
import { creditsForPage } from '../../src/build/credits.ts';
import * as copy from '../../src/copy.ts';

/** How long one answer of the page is waited for before the page is given up. A constant of this file, not a setting. */
const PAGE_WAIT_MS = 120000;
/** How long one test, or the build before them, may take in all. */
const TEST_MS = 3 * PAGE_WAIT_MS;
/** How often the page is asked while a test waits on it. */
const ASK_EVERY_MS = 50;
/** The milliseconds between two frames the test hands out: a tenth of a second, some ticks of the walk. */
const STEP_MS = 100;
const SIZE = { width: 960, height: 600 };
const DIR = rootPath('out', 'work', 'test-first-view', 'dist-light');
const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));

let server;
let launched;
/** The files the built page names in its own index.html and the scripts those load at once: what a held load lets through. */
let atOnce = [];
const open = [];

const waitOnPage = (page, ask, arg) => page.waitForFunction(ask, arg, { polling: ASK_EVERY_MS, timeout: PAGE_WAIT_MS });

// The display's frames, handed out by the test (as tests/core/page.test.mjs hands them): from the page's first script
// on, a frame the page asks for waits in a list, and `window.frame(ms)` runs that list once, `ms` after the last.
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
    const now = after === undefined ? performance.now() : handed + after;
    handed = now;
    for (const each of asked) each(now);
    return asked.length;
  };
  window.framesWaiting = () => waiting.size;
};
/** A browser that offers a headset session and gives none: every ask of a session is counted and refused. */
const OFFERED = `(() => { window.sessionsAsked = 0; const xr = { isSessionSupported: async () => true, requestSession: async () => { window.sessionsAsked += 1; throw new Error('the stub gives no session'); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); })();`;
/** A browser that offers a headset session and counts each ask, leaving it open until the case refuses it. */
const PENDING = `(() => { window.sessionsAsked = 0; const xr = { isSessionSupported: async () => true, requestSession: () => { window.sessionsAsked += 1; return new Promise((_, reject) => { window.refusePending = () => reject(new Error('the stub gives no session')); }); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); })();`;
/**
 * The headset emulator (iwer, a dev dependency), put into the page by the browser's driver before the page's own
 * code runs, as tests/core/page.test.mjs puts it: no file of a site holds it. Every ask of a session is counted.
 */
const EMULATOR = `${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });
;(() => { window.sessionsAsked = 0; const real = navigator.xr.requestSession.bind(navigator.xr); navigator.xr.requestSession = (...all) => { window.sessionsAsked += 1; return real(...all); }; })();`;
/**
 * The world's readiness, held by the test: the light site's small world is ready as soon as its code has come, so
 * the page's own promise of it (window.showcase.ready) is made to wait here until the test calls
 * `window.letWorldBeReady()`. Nothing of the page is changed: the page reads the promise it is given.
 */
const READY_HELD = `(() => {
  let go; const held = new Promise((yes) => { go = yes; });
  window.letWorldBeReady = () => go();
  let page;
  Object.defineProperty(window, 'showcase', { configurable: true, get: () => page, set: (made) => {
    page = made;
    if (!made || typeof made !== 'object') return;
    let ready = made.ready;
    Object.defineProperty(made, 'ready', { configurable: true, enumerable: true, get: () => ready, set: (given) => { ready = given && typeof given.then === 'function' ? Promise.all([given, held]).then(([first]) => first) : given; } });
  } });
})();`;
/** A browser that never says whether it offers a session: the ask stays open. */
const SILENT = `(() => { const xr = { isSessionSupported: () => new Promise(() => {}), requestSession: async () => { throw new Error('the stub gives no session'); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); })();`;
/** A screen that is touched and has no mouse, as the page asks the window: the two facts hold, every other question is the browser's own. */
const TOUCHED = `(() => { const real = window.matchMedia.bind(window); const facts = ${JSON.stringify(TOUCH_ALONE)}; window.matchMedia = (query) => (facts.includes(query) ? { matches: true, media: query, addEventListener() {}, removeEventListener() {} } : real(query)); })();`;
/** A browser with no WebGL2: the canvas gives no drawing side. */
const NO_WEBGL = `(() => { const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function getContext(kind, ...rest) { return /webgl/i.test(String(kind)) ? null : real.call(this, kind, ...rest); }; })();`;

/**
 * Opens the light site at an address. `search` is what stands behind the address ('' for the plain one). With
 * `hold` the files the page asks for after its first script wait until `letLoad()`; `asked` names every file the
 * page asked for, by its path. `said` holds the console's warnings and errors.
 */
async function openAt(search, { init = [], size = SIZE, hold = false } = {}) {
  const { context, page } = await openPage(launched.browser, size);
  open.push(context);
  context.setDefaultTimeout(PAGE_WAIT_MS);
  const said = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  for (const script of init) await context.addInitScript(script);
  const asked = [];
  let letLoad = () => undefined;
  const let_ = new Promise((go) => { letLoad = go; });
  await page.route('**/*', async (route) => {
    const path = new URL(route.request().url()).pathname;
    asked.push(path);
    if (hold && !atOnce.includes(path)) await let_;
    await route.continue().catch(() => undefined);
  });
  await page.goto(`${server.url}${search}`, { waitUntil: 'load' });
  return { page, said, asked, letLoad };
}

/** What the first view is on the page now, in words and numbers. */
const viewNow = (page, readStarts = false) => page.evaluate(({ ids, readStarts }) => {
  const at = (id) => document.getElementById(id);
  const shown = (id) => { const part = at(id); return Boolean(part) && part.getClientRects().length > 0; };
  const state = window.showcase && typeof window.showcase.state === 'function' ? window.showcase.state() : null;
  return {
    stands: shown(ids.view),
    name: at(ids.name).textContent,
    nameIs: at(ids.name).tagName,
    begin: at(ids.begin).textContent,
    beginShown: shown(ids.begin),
    cannotPress: at(ids.begin).getAttribute('aria-disabled'),
    disabledAttribute: at(ids.begin).hasAttribute('disabled'),
    focus: document.activeElement ? document.activeElement.id : null,
    line: at('loading').hidden ? null : at('loading').textContent,
    covered: at('stage').classList.contains('covered'),
    say: at(ids.say).textContent,
    sentence: shown(ids.sentence) ? at(ids.sentence).textContent : null,
    session: shown(ids.session),
    starts: readStarts ? [ids.begin, ids.onScreen].map((id) => {
      const button = at(id);
      return {
        id, shown: shown(id), disabled: button.disabled, tabIndex: button.tabIndex,
        unavailable: button.getAttribute('aria-disabled'), description: button.getAttribute('aria-describedby'),
        border: getComputedStyle(button).borderTopStyle,
      };
    }) : null,
    panels: [ids.howPanel, ids.creditsPanel].filter((id) => shown(id)),
    expanded: [ids.how, ids.credits].map((id) => at(id).getAttribute('aria-expanded')),
    buttons: [...at(ids.view).querySelectorAll('button, input')].filter((one) => one.getClientRects().length > 0).map((one) => one.id),
    inert: ['stage', 'keys', 'hint', 'startPanel', 'stats'].filter((id) => at(id).hasAttribute('inert')),
    notice: at('notice') && !at('notice').hidden ? at('notice').textContent : null,
    tick: state ? state.tick : null,
    world: Boolean(window.showcase && typeof window.showcase.state === 'function'),
  };
}, { ids: FIRST_VIEW_IDS, readStarts });

/** One frame of the display, handed out STEP_MS after the one before it; how many asks of the page it ran. */
const frame = (page) => page.evaluate((ms) => window.frame(ms), STEP_MS);

/** Hands frames out until the loading line has gone; says how many it took. The world must be ready. */
async function framesUntilTheLineGoes(page) {
  const until = Date.now() + PAGE_WAIT_MS;
  for (let handed = 0; ; handed += 1) {
    if (await page.evaluate(() => document.getElementById('loading').hidden)) return handed;
    expect(Date.now(), `the line went within the ${handed} frames handed to the page`).toBeLessThan(until);
    await waitOnPage(page, () => window.framesWaiting() > 0);
    await frame(page);
  }
}

/** Waits until the world is ready and the loading line has gone, on a page whose frames run by themselves. */
async function lineGone(page) {
  await waitOnPage(page, () => Boolean(window.showcase && window.showcase.ready));
  await page.evaluate(() => window.showcase.ready);
  await waitOnPage(page, () => document.getElementById('loading').hidden);
}

/** Lets `count` frames of the display pass on a page whose frames run by themselves: the page counts them, no time is slept. */
const framesPass = (page, count) => page.evaluate((n) => new Promise((done) => {
  const next = (left) => (left === 0 ? done(n) : requestAnimationFrame(() => next(left - 1)));
  next(n);
}), count);

/**
 * Presses Tab twice round, from Begin, which holds the focus: what is met is the controls of `order`, each after the
 * one before it and Begin after the last, and nothing else of the page. A step on which the focus has left the page
 * for the browser's own frame (no control of the page holds it) is counted and left out.
 */
async function roundByTab(page, order) {
  expect((await viewNow(page)).focus, 'Begin holds the focus').toBe(order[0]);
  const met = [];
  let left = 0;
  for (let n = 0; n < 2 * (order.length + 1) && met.length < 2 * order.length; n += 1) {
    await page.keyboard.press('Tab');
    const focus = (await viewNow(page)).focus;
    if (focus) met.push(focus);
    else left += 1;
  }
  expect(met, 'twice round by Tab').toEqual([...order.slice(1), ...order, order[0]]);
  expect(left, 'the focus left the page at most once a round').toBeLessThanOrEqual(2);
}

/** The console of a page, without the one line of a world that has no sound yet. */
const told = (said) => said.filter((line) => !line.includes('silent-world'));

beforeAll(async () => {
  const vite = rootPath('node_modules', 'vite', 'bin', 'vite.js');
  // Another test file may build the site at the same time, into a folder of its own: the build is told that it may run alongside.
  execFileSync(process.execPath, [vite, 'build', '--config', rootPath('tests', 'core', 'light-page', 'vite.config.ts'), '--outDir', DIR, '--emptyOutDir', '--logLevel', 'error', '--bypass-lock'], { cwd: ROOT, stdio: 'pipe' });
  // What the page loads at once: its own file, the scripts it names, and the scripts those import as they are read.
  const html = readFileSync(join(DIR, 'index.html'), 'utf8');
  const named = [...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((m) => `/${m[1]}`);
  const seen = new Set(named);
  for (const path of named) {
    if (!path.endsWith('.js')) continue;
    for (const m of readFileSync(join(DIR, path), 'utf8').matchAll(/(?:from|import)\s*"\.\/([^"]+)"/g)) {
      const next = `${path.slice(0, path.lastIndexOf('/'))}/${m[1]}`;
      if (!seen.has(next)) { seen.add(next); named.push(next); }
    }
  }
  atOnce = ['/', '/index.html', ...named];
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

describe('the first view at a plain address', () => {
  for (const pending of [false, true]) {
    it(pending ? 'keeps the headset refusal while the covered picture returns' : 'blocks a press before the loss event and waits for a returned frame', async () => {
      const ids = FIRST_VIEW_IDS;
      const { page } = await openAt('', { init: [`(${framesHeld})();`, PENDING] });
      await waitOnPage(page, () => Boolean(window.showcase?.ready));
      await page.evaluate(() => window.showcase.ready);
      await framesUntilTheLineGoes(page);
      await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, ids.session);
      const count = pending ? 1 : 0;
      const shown = () => page.evaluate(() => window.showcase.info().shown);
      const hit = (id) => page.evaluate((which) => {
        const part = document.getElementById(which);
        const r = part.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(part).opacity !== '0' &&
          document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === part;
      }, id);
      const start = await viewNow(page, true);
      expect(start).toMatchObject({ covered: true, stands: true, tick: 0, notice: null, say: copy.READY_WORDS });
      expect(start.starts.map((s) => s.unavailable)).toEqual(['false', 'false']);
      expect(await page.evaluate(() => window.sessionsAsked)).toBe(0);
      const before = await shown();
      if (pending) {
        expect(await page.evaluate((id) => {
          document.getElementById(id).click();
          return window.sessionsAsked;
        }, ids.begin)).toBe(1);
      }
      const immediate = await page.evaluate(({ ids, pending }) => {
        const canvas = document.getElementById('view');
        const gl = canvas.getContext('webgl2');
        window.contextSaid = [];
        canvas.addEventListener('webglcontextlost', () => window.contextSaid.push('lost'));
        canvas.addEventListener('webglcontextrestored', () => window.contextSaid.push('back'));
        window.taker = WebGL2RenderingContext.prototype.getExtension.call(gl, 'WEBGL_lose_context');
        if (!window.taker) throw new Error('WEBGL_lose_context is required');
        window.taker.loseContext();
        if (!pending) {
          document.getElementById(ids.begin).click();
          document.getElementById(ids.onScreen).click();
        }
        return [gl.isContextLost(), window.contextSaid.length, window.sessionsAsked,
          document.getElementById('stage').classList.contains('covered'), window.showcase.state().tick];
      }, { ids, pending });
      expect(immediate).toEqual([true, 0, count, true, 0]);
      await waitOnPage(page, () => window.contextSaid.includes('lost'));
      expect((await viewNow(page)).notice).toBeNull();
      let refusal = null;
      if (pending) {
        await page.evaluate(() => window.refusePending());
        await waitOnPage(page, () => !document.getElementById('notice').hidden);
        refusal = (await viewNow(page)).notice;
        expect(refusal.startsWith(copy.COULD_NOT_ENTER_WORDS + ' ')).toBe(true);
        expect(refusal).toContain('the stub gives no session');
      }
      const covered = async (ready) => {
        const now = await viewNow(page, true);
        expect(now).toMatchObject({ stands: true, covered: true, tick: 0, notice: refusal,
          say: ready ? copy.READY_WORDS : copy.PICTURE_WAIT_WORDS });
        expect(await hit(ids.say)).toBe(true);
        if (pending) expect(await hit('notice')).toBe(true);
        expect(now.starts).toHaveLength(2);
        for (const button of now.starts) {
          expect(button).toMatchObject({ shown: true, disabled: false, unavailable: String(!ready) });
        }
        expect(await page.evaluate(() => window.sessionsAsked)).toBe(count);
      };
      const tryBoth = async () => {
        await covered(false);
        expect(await page.evaluate((ids) => {
          document.getElementById(ids.begin).click();
          document.getElementById(ids.onScreen).click();
          return [window.sessionsAsked, document.getElementById('stage').classList.contains('covered')];
        }, ids)).toEqual([count, true]);
        await covered(false);
      };
      await tryBoth();
      expect(await frame(page)).toBeGreaterThan(0);
      expect(await shown()).toMatchObject({ frames: before.frames, lost: before.lost + 1 });
      await covered(false);
      await page.evaluate(() => window.taker.restoreContext());
      await waitOnPage(page, () => window.contextSaid.includes('back'));
      expect(await page.evaluate(() => document.getElementById('view').getContext('webgl2').isContextLost())).toBe(false);
      await tryBoth();
      expect((await shown()).frames).toBe(before.frames);
      expect(await frame(page)).toBeGreaterThan(0);
      expect(await shown()).toMatchObject({ frames: before.frames + 1, lost: before.lost + 1 });
      await covered(true);
      await page.evaluate((id) => document.getElementById(id).click(), ids.onScreen);
      expect(await viewNow(page)).toMatchObject({ covered: false, stands: false, notice: null, tick: 0 });
      expect(await frame(page)).toBeGreaterThan(0);
      expect((await viewNow(page)).tick).toBe(0);
      expect(await frame(page)).toBeGreaterThan(0);
      expect((await viewNow(page)).tick).toBeGreaterThan(0);
      expect(await page.evaluate(() => window.sessionsAsked)).toBe(count);
    }, TEST_MS);
  }

  it('is there before ready, with its heading, Begin and the small buttons; Begin holds the focus and cannot be pressed; when the loading line goes Begin can be pressed and a live region says so, the focus not moved; no tick runs before the press, the cover goes at the press, and ticks run after it', async () => {
    const { page, said, asked, letLoad } = await openAt('', { init: [`(${framesHeld})();`], hold: true });
    // The page's own script has run and nothing it asked for afterwards has come: the world is not there at all.
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.view);
    const before = await viewNow(page);
    expect(before.world, 'the world is not loaded yet: the load is held').toBe(false);
    expect(before.stands).toBe(true);
    expect([before.nameIs, before.name]).toEqual(['H1', CONFIG.name]);
    expect(before.begin).toBe(copy.BEGIN_WORDS);
    expect(before.buttons, 'the controls that show: no session is offered').toEqual([FIRST_VIEW_IDS.begin, FIRST_VIEW_IDS.how, FIRST_VIEW_IDS.credits]);
    expect(before.focus, 'Begin holds the focus').toBe(FIRST_VIEW_IDS.begin);
    expect([before.cannotPress, before.disabledAttribute], 'aria-disabled, and no disabled attribute').toEqual(['true', false]);
    expect(before.line, 'the loading line stands with it, and says nothing of a walk that starts by itself').toBe(copy.LOADING_WORDS);
    expect(before.covered).toBe(true);
    expect(before.say).toBe('');
    expect(before.inert).toEqual([...UNDER_FIRST_VIEW]);
    expect(await page.evaluate(() => document.querySelectorAll('h1').length), 'one h1').toBe(1);
    expect(await page.title()).toBe(CONFIG.name);
    // The accessible names: each button's own words; Begin is told of the loading line while it cannot be pressed.
    expect(await page.evaluate((id) => document.getElementById(id).getAttribute('aria-describedby'), FIRST_VIEW_IDS.begin)).toBe('loading');
    expect(await page.evaluate((ids) => [ids.how, ids.credits].map((id) => document.getElementById(id).textContent), FIRST_VIEW_IDS)).toEqual([copy.HOW_TO_MOVE_WORDS, copy.CREDITS_WORDS]);

    // A press does nothing: by Enter, by Space and by the pointer.
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    const at = await page.evaluate((id) => { const box = document.getElementById(id).getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; }, FIRST_VIEW_IDS.begin);
    await page.mouse.click(at.x, at.y);
    const pressed = await viewNow(page);
    expect([pressed.stands, pressed.covered, pressed.cannotPress, pressed.focus, pressed.world]).toEqual([true, true, 'true', FIRST_VIEW_IDS.begin, false]);
    expect(asked.filter((path) => !atOnce.includes(path)).length, 'the page has asked for the world\'s first files, and they wait').toBeGreaterThan(0);

    // The focus is put on a small button, to see below that it is not moved when the walk is ready.
    await page.keyboard.press('Tab');
    expect((await viewNow(page)).focus).toBe(FIRST_VIEW_IDS.how);

    // The load is let go. The world comes ready; the line waits for a frame of it, and the test hands the frames out.
    letLoad();
    await waitOnPage(page, () => Boolean(window.showcase && window.showcase.ready));
    await page.evaluate(() => window.showcase.ready);
    const ready = await viewNow(page);
    expect(ready.line, 'the world is ready and no frame has been handed out: the line stands').toBe(copy.LOADING_WORDS);
    expect([ready.cannotPress, ready.say, ready.tick], 'Begin cannot be pressed while the line stands').toEqual(['true', '', 0]);
    await page.mouse.click(at.x, at.y);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    expect([(await viewNow(page)).stands, (await viewNow(page)).covered], 'a press with the world ready and the line standing does nothing').toEqual([true, true]);
    // The visitor moves the focus on, to the next control: where the line goes it must stay there.
    await page.keyboard.press('Tab');
    const handed = await framesUntilTheLineGoes(page);
    expect(handed, 'frames of the ready world were drawn before the line went').toBeGreaterThan(0);

    // The frame where the line goes: Begin can be pressed, the live region says so, the focus is where it was.
    const can = await viewNow(page);
    expect(can.line).toBe(null);
    expect(can.cannotPress).toBe('false');
    expect(can.say).toBe(copy.READY_WORDS);
    expect(await page.evaluate((id) => document.getElementById(id).getAttribute('role'), FIRST_VIEW_IDS.say), 'a polite live region').toBe('status');
    expect(can.focus, 'the focus is not moved').toBe(FIRST_VIEW_IDS.how);
    expect([can.stands, can.covered], 'the first view and the cover stay').toEqual([true, true]);
    expect(can.tick).toBe(0);

    // No tick before the press: frames go by, each a tenth of a second after the one before, and keys of the walk are pressed.
    const start = await page.evaluate(() => JSON.stringify(window.showcase.state().walker?.rig ?? null));
    for (const n of [1, 2, 3, 4, 5]) {
      if (n === 3) { await page.keyboard.down('w'); await page.keyboard.press('p'); }
      await waitOnPage(page, () => window.framesWaiting() > 0);
      expect(await frame(page), 'a frame of the page waited to be run').toBeGreaterThan(0);
      const held = await viewNow(page);
      expect(held.tick, `frame ${n} after the line went, before the press: the tick of the walk`).toBe(0);
      expect([held.stands, held.covered], `frame ${n} before the press`).toEqual([true, true]);
    }
    await page.keyboard.up('w');
    expect(await page.evaluate(() => JSON.stringify(window.showcase.state().walker?.rig ?? null)), 'the walker stands where the page was opened').toBe(start);

    // The press, by Enter on Begin: the cover goes with it, at once, and the first view with it.
    await page.keyboard.press('Shift+Tab');
    expect((await viewNow(page)).focus).toBe(FIRST_VIEW_IDS.begin);
    await page.keyboard.press('Enter');
    const begun = await viewNow(page);
    expect([begun.stands, begun.covered], 'the first view and the cover are gone at the press').toEqual([false, false]);
    expect(begun.inert).toEqual([]);
    expect(begun.tick, 'no frame has been handed out since the press').toBe(0);
    // Ticks after it: the frame that first finds the cover gone may still show the start; the next runs the ticks of its own time.
    let ticks = 0;
    for (let n = 0; n < 4 && ticks === 0; n += 1) {
      await waitOnPage(page, () => window.framesWaiting() > 0);
      await frame(page);
      ticks = (await viewNow(page)).tick;
    }
    expect(ticks, 'the walk runs its ticks after the press').toBeGreaterThan(0);
    await waitOnPage(page, () => window.framesWaiting() > 0);
    await frame(page);
    expect((await viewNow(page)).tick, 'the walk goes on at the next frame').toBeGreaterThan(ticks);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('Tab reaches Begin, then How to move, then Credits, in the order they stand, and back; each control shows by a rule of focus; Space presses Begin', async () => {
    const { page, said } = await openAt('');
    await lineGone(page);
    expect((await viewNow(page)).focus, 'Begin holds the focus from the start').toBe(FIRST_VIEW_IDS.begin);
    // Tab is pressed twice round: Begin, then the others in their order, and nothing else of the page is met.
    const met = [FIRST_VIEW_IDS.begin, FIRST_VIEW_IDS.how, FIRST_VIEW_IDS.credits];
    await roundByTab(page, met);
    // The order they are met is the order they stand, from the top down and from the left on.
    const boxes = await page.evaluate((ids) => ids.map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.top, r.left]; }), met);
    for (let n = 1; n < boxes.length; n += 1) expect(boxes[n][0] > boxes[n - 1][0] || (boxes[n][0] === boxes[n - 1][0] && boxes[n][1] > boxes[n - 1][1]), `${met[n]} stands after ${met[n - 1]}`).toBe(true);
    // And back, by Shift and Tab.
    await page.focus(`#${FIRST_VIEW_IDS.credits}`);
    await page.keyboard.press('Shift+Tab');
    expect((await viewNow(page)).focus).toBe(FIRST_VIEW_IDS.how);
    await page.keyboard.press('Shift+Tab');
    expect((await viewNow(page)).focus).toBe(FIRST_VIEW_IDS.begin);
    // By numbers: the focused control carries an outline at least 2 pixels wide, and the sizes are those the rules ask.
    const drawn = await page.evaluate((ids) => Object.fromEntries([ids.begin, ids.how, ids.credits].map((id) => {
      const part = document.getElementById(id);
      part.focus();
      const style = getComputedStyle(part);
      return [id, { outline: `${style.outlineStyle} ${style.outlineWidth}`, shows: part.matches(':focus-visible'), height: part.getBoundingClientRect().height }];
    })), FIRST_VIEW_IDS);
    for (const [id, one] of Object.entries(drawn)) {
      expect(one.shows, `${id} shows its focus after a key`).toBe(true);
      expect(one.outline, id).toBe('solid 2px');
      expect(one.height, `${id}: its height in CSS pixels`).toBeGreaterThanOrEqual(id === FIRST_VIEW_IDS.begin ? 48 : 44);
    }
    // Nothing in the first view moves or fades: no part of it has a transition or an animation.
    const moving = await page.evaluate((id) => [document.getElementById(id), ...document.getElementById(id).querySelectorAll('*')].filter((part) => {
      const style = getComputedStyle(part);
      return style.animationName !== 'none' || style.transitionDuration.split(',').some((one) => parseFloat(one) > 0);
    }).map((part) => part.id || part.tagName), FIRST_VIEW_IDS.view);
    expect(moving).toEqual([]);
    expect((await viewNow(page)).tick, 'no tick while the keys were pressed').toBe(0);
    // Space on Begin begins.
    await page.focus(`#${FIRST_VIEW_IDS.begin}`);
    await page.keyboard.press('Space');
    const begun = await viewNow(page);
    expect([begun.stands, begun.covered]).toEqual([false, false]);
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('the panels open by Enter and by Space, close on Escape and hand the focus back to their buttons; How to move holds the key lines as the code gives them and the headset\'s lines, Credits the lines cut from CREDITS.md; no key of them reaches the walk', async () => {
    const { page, said } = await openAt('');
    await lineGone(page);
    const ids = FIRST_VIEW_IDS;
    await page.focus(`#${ids.how}`);
    await page.keyboard.press('Enter');
    let now = await viewNow(page);
    expect(now.panels).toEqual([ids.howPanel]);
    expect(now.expanded).toEqual(['true', 'false']);
    expect(now.focus, 'the focus stays on the button that opened the panel').toBe(ids.how);
    expect(await page.evaluate((id) => document.getElementById(id).textContent, ids.howPanel)).toBe(howToMoveLines(listInPanel([...keyLines(), PAUSE_LINE])).join('\n'));
    // Tab goes on through Credits to the open panel, which can be read and scrolled by keys; Escape there hands the focus back.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect((await viewNow(page)).focus).toBe(ids.howPanel);
    await page.keyboard.press('Escape');
    now = await viewNow(page);
    expect(now.panels).toEqual([]);
    expect(now.expanded).toEqual(['false', 'false']);
    expect(now.focus, 'the focus is handed back to How to move').toBe(ids.how);
    // Credits, by Space; Escape from its own button.
    await page.focus(`#${ids.credits}`);
    await page.keyboard.press('Space');
    now = await viewNow(page);
    expect(now.panels).toEqual([ids.creditsPanel]);
    expect(now.expanded).toEqual(['false', 'true']);
    const credits = await page.evaluate((id) => document.getElementById(id).textContent, ids.creditsPanel);
    expect(credits).toBe(creditsForPage(readFileSync(rootPath('CREDITS.md'), 'utf8')).join('\n'));
    await page.keyboard.press('Escape');
    now = await viewNow(page);
    expect(now.panels).toEqual([]);
    expect(now.focus, 'the focus is handed back to Credits').toBe(ids.credits);
    // One panel at a time: the other button closes the first; the same button pressed again closes its own.
    await page.click(`#${ids.how}`);
    await page.click(`#${ids.credits}`);
    expect((await viewNow(page)).panels).toEqual([ids.creditsPanel]);
    await page.click(`#${ids.credits}`);
    expect((await viewNow(page)).panels).toEqual([]);
    // An open panel lies inside the window, and Begin is not under it: by their boxes.
    await page.click(`#${ids.how}`);
    const boxes = await page.evaluate((all) => Object.fromEntries([all.howPanel, all.begin, all.how, all.credits].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [id, [r.left, r.top, r.right, r.bottom]]; })), ids);
    const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    for (const id of [ids.begin, ids.how, ids.credits]) expect(overlap(boxes[ids.howPanel], boxes[id]), `the open panel does not lie over ${id}`).toBe(false);
    expect(boxes[ids.howPanel][0] >= 0 && boxes[ids.howPanel][1] >= 0 && boxes[ids.howPanel][2] <= SIZE.width && boxes[ids.howPanel][3] <= SIZE.height, 'the open panel lies inside the window').toBe(true);
    await page.keyboard.press('Escape');
    // The walk heard none of it: no tick, the cover and the first view stand, and the pause of the walk was not asked.
    now = await viewNow(page);
    expect([now.stands, now.covered, now.tick]).toEqual([true, true, 0]);
    expect(told(said)).toEqual([]);
  }, TEST_MS);
});

describe('where the first view stands', () => {
  it('stands at an address with one stray word, and the walk waits for the press there too', async () => {
    const { page, said } = await openAt('?fbclid=IwAR0abc');
    await lineGone(page);
    const now = await viewNow(page);
    expect([now.stands, now.covered, now.cannotPress, now.say, now.tick]).toEqual([true, true, 'false', copy.READY_WORDS, 0]);
    expect(await page.evaluate(() => window.showcase.info().mode)).toBe('live');
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    expect((await viewNow(page)).stands).toBe(false);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('does not stand at an address with a word of the page: the page starts by itself as before, and its loading line says so', async () => {
    const { page, said, letLoad } = await openAt('?mode=live', { hold: true });
    // Before the world is ready: no first view, and the line holds both sentences, the second laid by the script.
    await waitOnPage(page, (words) => document.getElementById('loading').textContent === words, `${copy.LOADING_WORDS} ${copy.STARTS_BY_ITSELF_WORDS}`);
    const before = await viewNow(page);
    expect([before.stands, before.world, before.covered]).toEqual([false, false, true]);
    expect(before.inert, 'where no first view stands only the old start panel is inert, until the world is ready').toEqual(['startPanel']);
    letLoad();
    await lineGone(page);
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    const after = await viewNow(page);
    expect([after.stands, after.covered, after.line]).toEqual([false, false, null]);
    expect(after.inert).toEqual([]);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('does not stand at an address with a word of the page beside a stray word, nor at any one word of the list', async () => {
    const one = await openAt('?utm_source=share&tier=rough');
    await waitOnPage(one.page, () => Boolean(window.showcase && window.showcase.ready));
    expect((await viewNow(one.page)).stands).toBe(false);
    await one.page.context().close();
    // Every word of the list, each alone with an empty word behind it: the script decides before anything is loaded, so the load is held and never let go.
    for (const word of ADDRESS_WORDS) {
      const { page } = await openAt(`?${word}=`, { hold: true });
      await page.waitForLoadState('load');
      await page.evaluate(() => new Promise((done) => { setTimeout(done, 0); }));
      expect((await viewNow(page)).stands, word).toBe(false);
      await page.context().close();
    }
  }, TEST_MS);
});

function expectStarts(view, state) {
  const ready = state === 'ready';
  expect(view.starts, state).toEqual([FIRST_VIEW_IDS.begin, FIRST_VIEW_IDS.onScreen].map((id) => ({
    id, shown: true, disabled: false, tabIndex: 0,
    unavailable: ready ? 'false' : 'true', description: state === 'loading' ? 'loading' : null,
    border: ready ? 'solid' : 'dashed',
  })));
}

describe('pressing the picture after using a headset control in the walk', () => {
  it('returns the keys on one hand press, walks on fresh W and takes no grip during a pause', async () => {
    // Free mouse: the first accepted press works a hand rather than asking for a lock.
    const { page, said } = await openAt('?mode=live&device=desktop', { init: [OFFERED, `(${framesHeld})();`] });
    const wait = async (what, ask) => {
      try { await waitOnPage(page, ask); }
      catch (cause) { throw new Error(`Waiting for ${what} on the desktop walk`, { cause }); }
    };
    await wait('the ready world', async () => {
      if (!window.showcase?.ready) return false;
      await window.showcase.ready;
      return true;
    });
    await framesUntilTheLineGoes(page);
    await wait('the uncovered view and the headset controls', () =>
      !document.getElementById('stage').classList.contains('covered') &&
      !document.getElementById('startPanel').inert && document.getElementById('enter').getClientRects().length > 0);
    await page.evaluate(() => {
      window.picturePresses = [];
      window.walkKeyTargets = [];
      // Read after the page listeners, before any native focus change by an uncancelled mouse press.
      window.addEventListener('mousedown', (e) => {
        if (e.target.id === 'view') window.picturePresses.push([e.button, e.isTrusted, e.defaultPrevented,
          document.activeElement.id || document.activeElement.tagName]);
      });
      window.addEventListener('keydown', (e) => {
        if (e.code === 'KeyW') window.walkKeyTargets.push([e.target.id || e.target.tagName, e.isTrusted, e.defaultPrevented]);
      });
    });
    const state = () => page.evaluate(() => {
      const { tick, followsRealTime, walker } = window.showcase.state();
      return {
        focus: document.activeElement.id || document.activeElement.tagName,
        hidden: document.getElementById('keys').hidden,
        checked: document.getElementById('smooth').checked,
        running: followsRealTime, tick, feet: walker.feet, grip: walker.grip,
        session: window.showcase.info().world.headset.inSession, asked: window.sessionsAsked,
      };
    });
    const advance = async () => {
      await wait('the next display frame', () => window.framesWaiting() > 0);
      expect(await frame(page), 'a requested frame').toBeGreaterThan(0);
      return state();
    };
    // No locator stability wait on a page where this test owns the frame queue.
    const click = async (id, button = 'left') => {
      const { x, y, top } = await page.evaluate((name) => {
        const box = document.getElementById(name).getBoundingClientRect();
        const x = Math.floor(box.left + box.width / 2);
        const y = Math.floor(box.top + box.height / 2);
        return { x, y, top: document.elementFromPoint(x, y)?.id };
      }, id);
      expect(top, 'the mouse reaches ' + id).toBe(id);
      await page.mouse.click(x, y, { button });
    };
    const holdW = async (before, walks) => {
      await page.keyboard.down('w');
      let down;
      try { down = await advance(); } finally { await page.keyboard.up('w'); }
      expect(down.tick).toBeGreaterThan(before.tick);
      expect(down).toEqual({ ...before, tick: down.tick, feet: down.feet });
      // The mouse may have turned the walker. Test distance on the clear floor, not one fixed axis.
      const distance = Math.hypot(down.feet[0] - before.feet[0], down.feet[2] - before.feet[2]);
      if (walks) expect(distance).toBeCloseTo((down.tick - before.tick) * CONFIG.walk.walkSpeedMps / CONFIG.clock.tickHz, 7);
      else expect(down.feet).toEqual(before.feet);
      const up = await advance();
      expect(up.tick).toBeGreaterThan(down.tick);
      expect(up).toEqual({ ...down, tick: up.tick });
      return up;
    };
    await advance(); // The first uncovered frame can still hold the start.
    const initial = await advance();
    expect(initial.tick).toBeGreaterThan(0);
    expect([initial.running, initial.session, initial.asked, initial.feet, initial.grip])
      .toEqual([true, false, 0, [0, 0, 0], { main: false, other: false }]);
    let prior = initial;
    for (const [control, button, hand, asked] of [['smooth', 'left', 'main', 0], ['enter', 'right', 'other', 1]]) {
      await click(control);
      if (control === 'enter') await wait('the refusal', () => window.sessionsAsked === 1 &&
        !document.getElementById('notice').hidden && document.getElementById('notice').textContent.includes('the stub gives no session'));
      const panel = await state();
      expect(panel).toEqual({ ...prior, focus: control, checked: !initial.checked, asked });
      const notice = (await viewNow(page)).notice;
      if (asked) expect(notice).toContain('the stub gives no session');
      const still = await holdW(panel, false);
      await page.keyboard.press('h');
      await page.keyboard.press('p');
      expect(await state()).toEqual(still);
      expect((await viewNow(page)).notice).toBe(notice);
      await click('view', button);
      const back = await state();
      expect(['BODY', 'view']).toContain(back.focus);
      expect(back).toEqual({ ...still, focus: back.focus });
      expect((await viewNow(page)).notice).toBe(notice);
      const pressed = await advance();
      expect(pressed.tick).toBeGreaterThan(back.tick);
      expect(pressed).toEqual({ ...back, tick: pressed.tick, grip: { ...back.grip, [hand]: true } });
      expect((await viewNow(page)).notice).toBe(notice);
      const walked = await holdW(pressed, true);
      await page.keyboard.press('h');
      await page.keyboard.press('p');
      const paused = { ...walked, hidden: !walked.hidden, running: false };
      expect(await state()).toEqual(paused);
      expect((await viewNow(page)).notice).toContain('Press P to go on.');
      expect(await advance()).toEqual(paused);
      await page.keyboard.press('p');
      prior = { ...paused, running: true };
      expect(await state()).toEqual(prior);
      // The first flat frame discards the interval spanning the pause.
      expect(await advance()).toEqual(prior);
      expect((await viewNow(page)).notice).toBe(null);
    }
    // A paused press leaves the browser's normal default alone. No queued grip on resuming.
    await page.keyboard.press('p');
    await click('smooth');
    const held = { ...prior, focus: 'smooth', running: false, checked: initial.checked };
    expect(await state()).toEqual(held);
    await click('view');
    const paused = await advance();
    expect(['BODY', 'view']).toContain(paused.focus);
    expect(paused).toEqual({ ...held, focus: paused.focus });
    await page.keyboard.press('p');
    expect(await advance()).toEqual({ ...paused, running: true });
    const resumed = await advance();
    expect(resumed.tick).toBeGreaterThan(paused.tick);
    expect(resumed).toEqual({ ...paused, tick: resumed.tick, running: true });
    const [clicks, keys] = await page.evaluate(() => [window.picturePresses, window.walkKeyTargets]);
    expect(clicks).toEqual([[0, true, true, 'BODY'], [2, true, true, 'BODY'], [0, true, false, 'smooth']]);
    expect(keys).toHaveLength(4);
    for (const [i, id] of [[0, 'smooth'], [2, 'enter']]) {
      expect(keys[i]).toEqual([id, true, false]);
      expect(['BODY', 'view']).toContain(keys[i + 1][0]);
      expect(keys[i + 1].slice(1)).toEqual([true, true]);
    }
    expect(told(said)).toEqual([expect.stringContaining('No session was entered. ')]);
  }, TEST_MS);
});

describe('where the browser offers a headset session', () => {
  it('the small button of the flat screen and the box of smooth turning stand under Begin and are met by Tab in that order; the box holds the old box\'s state and sets it; the small button starts the walk and asks no session', async () => {
    const { page, said } = await openAt('', { init: [OFFERED] });
    await lineGone(page);
    const ids = FIRST_VIEW_IDS;
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, ids.session);
    const now = await viewNow(page, true);
    expect(now.buttons).toEqual([ids.begin, ids.onScreen, ids.smooth, ids.how, ids.credits]);
    expectStarts(now, 'ready');
    expect(await page.evaluate((id) => document.getElementById(id).textContent, ids.onScreen)).toBe(copy.ON_THIS_SCREEN_WORDS);
    expect(await page.evaluate((id) => document.getElementById(id).labels[0].textContent.trim(), ids.smooth), 'the box is named by its label').toBe(copy.SMOOTH_TURNING_WORDS);
    await roundByTab(page, [ids.begin, ids.onScreen, ids.smooth, ids.how, ids.credits]);
    const sizes = await page.evaluate((all) => [all.onScreen, all.smooth].map((id) => { const part = document.getElementById(id); return (part.labels && part.labels[0] ? part.labels[0] : part).getBoundingClientRect().height; }), ids);
    for (const height of sizes) expect(height).toBeGreaterThanOrEqual(44);
    // Its state is the old box's state, which is the config's own way of turning; no default is changed.
    const boxes = () => page.evaluate((id) => ({ first: document.getElementById(id).checked, old: document.getElementById('smooth').checked, turn: window.showcase.info().world.headset?.turn ?? null }), ids.smooth);
    const smoothByConfig = CONFIG.walk.turn.headset === TURNS[1];
    expect(await boxes()).toEqual({ first: smoothByConfig, old: smoothByConfig, turn: CONFIG.walk.turn.headset });
    // Set by Space: the old box follows, and the walk turns the way the box says. Set back: both follow again.
    await page.focus(`#${ids.smooth}`);
    await page.keyboard.press('Space');
    expect(await boxes()).toEqual({ first: !smoothByConfig, old: !smoothByConfig, turn: TURNS[smoothByConfig ? 0 : 1] });
    await page.keyboard.press('Space');
    expect(await boxes()).toEqual({ first: smoothByConfig, old: smoothByConfig, turn: CONFIG.walk.turn.headset });
    expect((await viewNow(page)).tick).toBe(0);
    // The small button: the flat walk, and no session asked.
    await page.focus(`#${ids.onScreen}`);
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    const begun = await viewNow(page);
    expect([begun.stands, begun.covered]).toEqual([false, false]);
    expect(await page.evaluate(() => window.sessionsAsked), 'no session was asked').toBe(0);
    expect(await page.evaluate(() => window.showcase.info().world.headset?.inSession ?? false)).toBe(false);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('Begin asks the session from its own press, once, through the door that exists; while the browser has not answered the cover stays, no tick runs and no press is taken', async () => {
    const { page, said } = await openAt('', { init: [PENDING] });
    await lineGone(page);
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.session);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(0);
    // The ask is made inside the press itself: the page counts it before the click's own handlers have ended.
    const inPress = await page.evaluate((id) => {
      const begin = document.getElementById(id);
      begin.click();
      return window.sessionsAsked;
    }, FIRST_VIEW_IDS.begin);
    expect(inPress, 'the session is asked from the same press').toBe(1);
    await framesPass(page, 12);
    const asking = await viewNow(page, true);
    expectStarts(asking, 'entering');
    expect(asking.focus).toBe(FIRST_VIEW_IDS.begin);
    expect([asking.stands, asking.covered, asking.cannotPress, asking.tick], 'the walk waits while the session is asked').toEqual([true, true, 'true', 0]);
    // No press is taken meanwhile: neither a second ask, nor the flat walk.
    await page.keyboard.press('Enter');
    await page.evaluate((id) => document.getElementById(id).click(), FIRST_VIEW_IDS.onScreen);
    const boxes = () => page.evaluate((id) => ({
      first: document.getElementById(id).checked, old: document.getElementById('smooth').checked,
      turn: window.showcase.info().world.headset?.turn ?? null,
    }), FIRST_VIEW_IDS.smooth);
    const initial = CONFIG.walk.turn.headset === TURNS[1];
    expect(await boxes()).toEqual({ first: initial, old: initial, turn: CONFIG.walk.turn.headset });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect((await viewNow(page)).focus).toBe(FIRST_VIEW_IDS.smooth);
    await page.keyboard.press('Space');
    const chosen = { first: !initial, old: !initial, turn: TURNS[initial ? 0 : 1] };
    expect(await boxes()).toEqual(chosen);
    expect((await viewNow(page)).tick).toBe(0);
    await framesPass(page, 12);
    const still = await viewNow(page, true);
    expect([still.stands, still.covered, still.tick]).toEqual([true, true, 0]);
    expectStarts(still, 'entering');
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(1);
    expect(told(said)).toEqual([]);
    await page.evaluate(() => window.refusePending());
    // The notice and the two controls settle in separate promise handlers.
    await waitOnPage(page, ({ begin, onScreen }) => !document.getElementById('notice').hidden
      && [begin, onScreen].every((id) => document.getElementById(id).getAttribute('aria-disabled') === 'false'), FIRST_VIEW_IDS);
    const refused = await viewNow(page, true);
    expectStarts(refused, 'ready');
    expect(refused.focus).toBe(FIRST_VIEW_IDS.smooth);
    expect([refused.stands, refused.covered, refused.tick]).toEqual([true, true, 0]);
    expect(refused.notice).toContain('the stub gives no session');
    expect(await boxes()).toEqual(chosen);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(1);
    expect(told(said)).toEqual([expect.stringContaining('No session was entered. ')]);
  }, TEST_MS);

  it('a browser that does not say within the bound whether it offers one is taken as offering none: the session\'s parts stay away, and Begin starts the flat walk', async () => {
    const { page, said } = await openAt('', { init: [SILENT] });
    await lineGone(page);
    const now = await viewNow(page);
    expect(now.session).toBe(false);
    expect(now.buttons).toEqual([FIRST_VIEW_IDS.begin, FIRST_VIEW_IDS.how, FIRST_VIEW_IDS.credits]);
    expect(SESSION_ANSWER_MS).toBe(2000);
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    expect((await viewNow(page)).stands).toBe(false);
    expect(told(said)).toEqual([]);
  }, TEST_MS);
});

describe('the lead\'s word SP-3: the world first, then the walker\'s own start', () => {
  it('no button enters a headset before the world is ready: the old panel\'s button is shown at a review address and takes no press and no key, Begin at a plain address is shown and takes none; once the world is ready each enters at its press', async () => {
    // A review address: the old start panel is shown as soon as the browser offers a session, and the world is not ready.
    const review = await openAt('?mode=live', { init: [READY_HELD, OFFERED] });
    await waitOnPage(review.page, () => document.getElementById('startPanel').getClientRects().length > 0);
    const old = () => review.page.evaluate(() => {
      const button = document.getElementById('enter');
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const top = document.elementFromPoint(x, y);
      return { x, y, shown: box.width > 0 && box.height > 0, inert: document.getElementById('startPanel').hasAttribute('inert'), top: top ? top.id || top.tagName : null, focus: document.activeElement ? document.activeElement.id || document.activeElement.tagName : null, asked: window.sessionsAsked, line: !document.getElementById('loading').hidden };
    });
    const before = await old();
    expect([before.shown, before.inert, before.line], 'shown, inert, and the loading line still stands').toEqual([true, true, true]);
    expect(before.top, 'the button is not what a pointer meets at its own place').not.toBe('enter');
    // A real press of the pointer at the button's place, and the keys that would reach and press it.
    await review.page.mouse.click(before.x, before.y);
    for (let n = 0; n < 4; n += 1) {
      await review.page.keyboard.press('Tab');
      expect((await old()).focus, 'Tab does not reach the button').not.toBe('enter');
      await review.page.keyboard.press('Enter');
      await review.page.keyboard.press('Space');
    }
    await framesPass(review.page, 6);
    const pressed = await old();
    expect(pressed.asked, 'no session was asked before the world is ready').toBe(0);
    expect((await viewNow(review.page)).notice).toBe(null);
    // The world is ready: the same press at the same place enters (here the stub refuses, and the page says so).
    await review.page.evaluate(() => window.letWorldBeReady());
    await review.page.evaluate(() => window.showcase.ready);
    await waitOnPage(review.page, () => !document.getElementById('startPanel').hasAttribute('inert'));
    const ready = await old();
    expect([ready.shown, ready.inert, ready.top]).toEqual([true, false, 'enter']);
    await review.page.mouse.click(ready.x, ready.y);
    await waitOnPage(review.page, () => window.sessionsAsked === 1);
    await review.page.context().close();

    // A plain address: Begin is shown and holds the focus, and neither the pointer nor a key presses it before the world is ready.
    const plain = await openAt('', { init: [READY_HELD, OFFERED] });
    await waitOnPage(plain.page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.session);
    const begin = await plain.page.evaluate((id) => { const box = document.getElementById(id).getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; }, FIRST_VIEW_IDS.begin);
    await plain.page.mouse.click(begin.x, begin.y);
    await plain.page.keyboard.press('Enter');
    await plain.page.keyboard.press('Space');
    await plain.page.keyboard.press('Tab');
    await plain.page.keyboard.press('Enter');
    // The lead's word SP-30 of Dec 14, 2026, point 2: the six frames are counted, and the tick read, only once the
    // page's own object is laid (src/capture/interface.ts lays it whole, after two awaited loads of src/main.ts).
    // The session's part, which this case waited for above, has its box long before that; under load the read
    // came first and found no tick at all. The wait is waitOnPage's own, PAGE_WAIT_MS, a third of the case's limit.
    await waitOnPage(plain.page, () => Boolean(window.showcase && typeof window.showcase.state === 'function'));
    await framesPass(plain.page, 6);
    const held = await viewNow(plain.page, true);
    expectStarts(held, 'loading');
    expect(held.focus).toBe(FIRST_VIEW_IDS.onScreen);
    expect([held.stands, held.beginShown, held.cannotPress, held.covered, held.tick]).toEqual([true, true, 'true', true, 0]);
    expect(held.inert, 'the old panel lies under the first view, inert').toContain('startPanel');
    expect(await plain.page.evaluate(() => window.sessionsAsked), 'no session was asked before the world is ready').toBe(0);
    await plain.page.evaluate(() => window.letWorldBeReady());
    await waitOnPage(plain.page, (id) => document.getElementById(id).getAttribute('aria-disabled') === 'false', FIRST_VIEW_IDS.begin);
    await plain.page.mouse.click(begin.x, begin.y);
    await waitOnPage(plain.page, () => window.sessionsAsked === 1);
  }, TEST_MS);

  it('the walk waits for the walker in a headset: Begin enters the session from its press, no tick runs before the session\'s first frame, and the first tick is run by a frame of the session', async () => {
    const { page, said } = await openAt('', { init: [`(${framesHeld})();`, EMULATOR] });
    await waitOnPage(page, () => Boolean(window.showcase && window.showcase.ready));
    await page.evaluate(() => window.showcase.ready);
    await framesUntilTheLineGoes(page);
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.session);
    const now = () => page.evaluate(() => {
      const device = window.showcase.info().world.headset;
      return { tick: window.showcase.state().tick, inSession: device.inSession, frames: device.frames, asked: window.sessionsAsked, covered: document.getElementById('stage').classList.contains('covered') };
    });
    // Frames of the flat page before the press: the walk holds its start.
    for (let n = 0; n < 5; n += 1) await frame(page);
    expect(await now()).toEqual({ tick: 0, inSession: false, frames: 0, asked: 0, covered: true });
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => window.showcase.info().world.headset.inSession === true);
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length === 0, FIRST_VIEW_IDS.view);
    // The session is entered and no frame of it has run: the cover is gone, and the clock has not moved.
    expect(await now()).toEqual({ tick: 0, inSession: true, frames: 0, asked: 1, covered: false });
    // Frames are handed out one by one: the tick never moves before the device has read a frame of the session.
    let read = await now();
    const until = Date.now() + PAGE_WAIT_MS;
    while (read.tick === 0) {
      expect(Date.now(), `a tick ran within the frames handed out (${read.frames} read by the session)`).toBeLessThan(until);
      await waitOnPage(page, () => window.framesWaiting() > 0);
      await frame(page);
      read = await now();
    }
    expect(read.inSession).toBe(true);
    expect(read.frames, 'the first tick came with a frame of the session').toBeGreaterThan(0);
    expect(read.asked).toBe(1);
    expect((await viewNow(page)).notice).toBe(null);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('a refused press, with a stubbed refusal: one plain sentence in the notice, the page\'s words and then the fault\'s own message; the walk waits and the first view stands; the next press takes the notice away', async () => {
    const { page, said } = await openAt('', { init: [OFFERED] });
    await lineGone(page);
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.session);
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => !document.getElementById('notice').hidden);
    const refused = await viewNow(page);
    expect(refused.notice.startsWith(`${copy.COULD_NOT_ENTER_WORDS} `)).toBe(true);
    expect(refused.notice).toContain('the stub gives no session');
    // The fault's own message is the one the console is told, as before.
    const noted = told(said).filter((line) => line.includes('No session was entered. '));
    expect(noted.length).toBe(1);
    expect(refused.notice).toBe(`${copy.COULD_NOT_ENTER_WORDS} ${noted[0].slice(noted[0].indexOf('No session was entered. ') + 'No session was entered. '.length)}`);
    // The walk waits: the first view stands with Begin to press again, the focus where it was, the cover on, no tick.
    await framesPass(page, 12);
    const waiting = await viewNow(page, true);
    expect([waiting.stands, waiting.covered, waiting.cannotPress, waiting.focus, waiting.tick]).toEqual([true, true, 'false', FIRST_VIEW_IDS.begin, 0]);
    expectStarts(waiting, 'ready');
    // The notice lies over the first view: at its own place it is what a pointer meets.
    expect(await page.evaluate(() => { const box = document.getElementById('notice').getBoundingClientRect(); const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2); return top ? top.id : null; })).toBe('notice');
    // The next press of Begin takes the notice away inside the press; refused again, the sentence is written anew.
    const inPress = await page.evaluate((id) => { document.getElementById(id).click(); return document.getElementById('notice').hidden; }, FIRST_VIEW_IDS.begin);
    expect(inPress, 'the notice clears at the next press').toBe(true);
    await waitOnPage(page, () => !document.getElementById('notice').hidden);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(2);
    const retry = await viewNow(page, true);
    expect(retry.notice).toBe(refused.notice);
    expectStarts(retry, 'ready');
    // The small button: the notice goes at its press, and the walk starts on the flat screen.
    await page.focus(`#${FIRST_VIEW_IDS.onScreen}`);
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    const flat = await viewNow(page);
    expect([flat.stands, flat.covered, flat.notice]).toEqual([false, false, null]);
    expect(flat.buttons).toEqual([]);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(2);
    // The old panel's button, now free: refused, the same sentence; at its next press the notice goes inside the press.
    await page.evaluate(() => document.getElementById('enter').click());
    await waitOnPage(page, () => !document.getElementById('notice').hidden);
    expect((await viewNow(page)).notice).toBe(refused.notice);
    expect(await page.evaluate(() => document.getElementById('notice').classList.contains('overFirstView'))).toBe(false);
    expect(await page.evaluate(() => { document.getElementById('enter').click(); return document.getElementById('notice').hidden; })).toBe(true);
    await waitOnPage(page, () => !document.getElementById('notice').hidden);
    expect(await page.evaluate(() => window.sessionsAsked)).toBe(4);
    expect(told(said).every((line) => line.includes('No session was entered. ')), told(said).join(' | ')).toBe(true);
  }, TEST_MS);
});

describe('where the walk cannot be walked', () => {
  it('a screen that is touched and has no mouse, in a browser that offers no session: one sentence that names both ways in, nothing to press, and the world is not loaded', async () => {
    const { page, asked } = await openAt('', { init: [TOUCHED] });
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.sentence);
    const now = await viewNow(page);
    expect(now.sentence).toBe(copy.WALKED_ELSEWHERE_WORDS);
    expect([now.stands, now.covered]).toEqual([true, true]);
    expect(now.buttons, 'nothing to press').toEqual([]);
    expect(now.beginShown).toBe(false);
    expect(now.line, 'the loading line is gone: nothing loads').toBe(null);
    expect(now.notice, 'the notice of the review menu stays away').toBe(null);
    expect([now.nameIs, now.name], 'the heading stays').toEqual(['H1', CONFIG.name]);
    expect(now.world).toBe(false);
    // Not loaded: the page asked for its own file and its first script, and for nothing after them.
    expect(asked.filter((path) => !atOnce.includes(path) && path !== '/favicon.ico')).toEqual([]);
    // The page's ready is a failed one, in the same words, so that a tool that waits on it is told.
    const ready = await page.evaluate(() => window.showcase.ready.then(() => 'ready', (e) => String(e.message ?? e)));
    expect(ready).toBe(copy.WALKED_ELSEWHERE_WORDS);
  }, TEST_MS);

  it('the same screen in a browser that offers a session (a headset\'s own browser): the first view stands with Begin, and the world loads', async () => {
    const { page } = await openAt('', { init: [TOUCHED, OFFERED] });
    await lineGone(page);
    const now = await viewNow(page);
    expect(now.sentence).toBe(null);
    expect([now.stands, now.cannotPress, now.session]).toEqual([true, 'false', true]);
  }, TEST_MS);

  it('no WebGL: one sentence and nothing to press; the fault\'s own words go to the console and the notice of the review menu stays away', async () => {
    const { page, said } = await openAt('', { init: [NO_WEBGL] });
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.sentence);
    const now = await viewNow(page);
    expect(now.sentence).toBe(copy.CANNOT_START_WORDS);
    expect(now.buttons).toEqual([]);
    expect([now.stands, now.line, now.notice]).toEqual([true, null, null]);
    expect(said.length, 'the console holds the fault').toBeGreaterThan(0);
  }, TEST_MS);

  it('no WebGL at an address of the review menu: the notice says so in its own words, as before, and no first view stands', async () => {
    const { page } = await openAt('?mode=live', { init: [NO_WEBGL] });
    await waitOnPage(page, () => { const notice = document.getElementById('notice'); return Boolean(notice) && !notice.hidden; });
    const now = await viewNow(page);
    expect(now.stands).toBe(false);
    expect(now.notice.startsWith(copy.CANNOT_START_WORDS) || /WebGL/.test(now.notice), now.notice).toBe(true);
  }, TEST_MS);
});

// The count of the world's files beside the loading line (the lead's word SP-6 of Dec 14, 2026, point 2): an element
// of its own, no live region. The small world draws a built model where the address names its file (`model`, and
// `also` for a second), and neither is a word of the page itself: the first view stands there. The files' load is
// held by the page's own fetch, so "while they load" is a state the test stands in.
describe('the count of the world\'s files beside the loading line', () => {
  const FOLDER = 'files-of-the-count';
  const HELD_MODELS = `(() => { const real = window.fetch.bind(window); let go; const held = new Promise((come) => { go = come; }); window.letModels = go; window.fetch = async (what, ...rest) => { if (String(what).endsWith('.glb')) await held; return real(what, ...rest); }; })();`;
  let search;

  beforeAll(async () => {
    const { mkdirSync, writeFileSync } = await import('node:fs');
    const { sheetGlb } = await import('./small-world/glb.mjs');
    const { MODEL_ENDING, PUBLIC_DIR } = await import('../../src/core/models.ts');
    const { MODEL_WORD } = await import('./small-world/small-world.ts');
    mkdirSync(join(DIR, FOLDER), { recursive: true });
    for (const name of ['one', 'two']) writeFileSync(join(DIR, FOLDER, `${name}${MODEL_ENDING}`), sheetGlb({ colour: [0.9, 0.5, 0.1], normal: [0, 0, 1] }));
    const file = (name) => `${PUBLIC_DIR}/${FOLDER}/${name}${MODEL_ENDING}`;
    // `none` is a file the site does not hold: the site answers 404 for it.
    search = (also, more = {}) => `?${new URLSearchParams({ ...more, [MODEL_WORD.key]: file('one'), [MODEL_WORD.also]: file(also) }).toString()}`;
  }, TEST_MS);

  /** The count's element on the page now, beside the line and the first view's block. */
  const countNow = (page) => page.evaluate((ids) => {
    const count = document.getElementById('loadingFiles');
    const box = (part) => { const r = part.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; };
    return {
      shown: count.getClientRects().length > 0,
      words: count.textContent,
      line: document.getElementById('loading').hidden ? null : document.getElementById('loading').textContent,
      attributes: [...count.attributes].map((one) => one.name).sort(),
      parent: count.parentElement.tagName,
      insideLine: document.getElementById('loading').contains(count),
      liveAbove: Boolean(count.closest('[role], [aria-live]')),
      describes: document.getElementById(ids.begin).getAttribute('aria-describedby'),
      count: box(count),
      lineBox: box(document.getElementById('loading')),
      block: box(document.getElementById('firstBlock')),
      takesPress: getComputedStyle(count).pointerEvents,
    };
  }, FIRST_VIEW_IDS);

  it('stands under the line while the files load, in an element of its own that is no live region: none of 2, then both; the line keeps its words whole; when the line goes the count goes with it', async () => {
    const { page, said } = await openAt(search('two'), { init: [HELD_MODELS] });
    await waitOnPage(page, () => document.getElementById('loadingFiles').getClientRects().length > 0);
    const held = await countNow(page);
    expect(held.words).toBe('0 of 2 model files loaded.');
    expect(held.line, 'the line holds its own words alone').toBe(copy.LOADING_WORDS);
    expect([held.parent, held.insideLine, held.liveAbove], 'a child of the body, outside the line, under no live region').toEqual(['BODY', false, false]);
    expect(held.attributes, 'no role and no aria attribute: a screen reader is not told each change').toEqual(['id', 'style']);
    expect(held.describes, 'Begin is described by the line alone').toBe('loading');
    expect(held.takesPress).toBe('none');
    // Its box lies under the line's and over the first view's block: it covers neither.
    expect(held.count.top).toBeGreaterThanOrEqual(held.lineBox.bottom);
    expect(held.count.bottom).toBeLessThanOrEqual(held.block.top);
    expect((await viewNow(page)).cannotPress, 'Begin cannot be pressed while the files load').toBe('true');
    await page.evaluate(() => window.letModels());
    await lineGone(page);
    const gone = await countNow(page);
    expect([gone.shown, gone.words], 'the last count it wrote, and hidden with the line').toEqual([false, '2 of 2 model files loaded.']);
    expect((await viewNow(page)).cannotPress).toBe('false');
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('where a file did not load, says how many; Begin opens all the same; the count stays while the first view covers the scene and goes at the press', async () => {
    const { page } = await openAt(search('none'));
    await lineGone(page);
    const now = await countNow(page);
    expect([now.shown, now.words, now.line]).toEqual([true, '1 of 2 model files loaded. 1 did not load.', null]);
    const view = await viewNow(page);
    expect([view.stands, view.covered, view.cannotPress, view.say], 'the world came ready without the file, as it does today').toEqual([true, true, 'false', copy.READY_WORDS]);
    await page.keyboard.press('Enter');
    await waitOnPage(page, () => window.showcase.state().tick > 0);
    expect((await countNow(page)).shown, 'gone with the cover').toBe(false);
  }, TEST_MS);

  it('removes an already visible missing-file count when the first view fails to start', async () => {
    const hold = `(() => {
      let current;
      Object.defineProperty(window, 'showcase', {
        configurable: true,
        get: () => current,
        set: (made) => {
          current = made;
          let ready = made.ready;
          Object.defineProperty(made, 'ready', {
            configurable: true, enumerable: true,
            get: () => ready,
            set: (given) => {
              ready = given.then(() => new Promise((_, reject) => {
                window.rejectCountReady = (reason) => reject(new Error(reason));
              }));
            },
          });
        },
      });
    })();`;
    const { page } = await openAt(search('none'), { init: [hold] });
    const warning = '1 of 2 model files loaded. 1 did not load.';
    await waitOnPage(page, (words) => {
      const count = document.getElementById('loadingFiles');
      return typeof window.rejectCountReady === 'function' &&
        document.getElementById('loading').getClientRects().length > 0 &&
        count.getClientRects().length > 0 && count.textContent === words;
    }, warning);
    expect(await countNow(page)).toMatchObject({ shown: true, words: warning, line: copy.LOADING_WORDS });
    expect(await viewNow(page)).toMatchObject({ stands: true, covered: true, sentence: null, line: copy.LOADING_WORDS });
    const reason = 'Readiness rejected after the missing-file warning';
    await expect(page.evaluate((message) => {
      const held = window.showcase.ready;
      window.rejectCountReady(message);
      return held;
    }, reason)).rejects.toThrow(reason);
    await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.sentence);
    expect(await viewNow(page)).toMatchObject({
      stands: true, covered: true, sentence: copy.CANNOT_START_WORDS, buttons: [], notice: null, line: null,
    });
    expect((await countNow(page)).shown).toBe(false);
  }, TEST_MS);

  it('removes the missing-file warning when drawing stops before readiness settles', async () => {
    const { page } = await openAt(search('none'), { init: [READY_HELD] });
    const warning = '1 of 2 model files loaded. 1 did not load.';
    await waitOnPage(page, (words) => {
      const count = document.getElementById('loadingFiles');
      return count.getClientRects().length > 0 && count.textContent === words;
    }, warning);
    expect(await countNow(page)).toMatchObject({ shown: true, words: warning, line: copy.LOADING_WORDS });
    expect(await viewNow(page)).toMatchObject({ stands: true, covered: true, tick: 0, line: copy.LOADING_WORDS });

    const reason = 'Interrupted the covered draw after the missing-file warning';
    await page.evaluate((message) => {
      const gl = document.getElementById('view').getContext('webgl2');
      const own = Object.getOwnPropertyDescriptor(gl, 'clear');
      Object.defineProperty(gl, 'clear', {
        configurable: true,
        value() {
          if (own) Object.defineProperty(gl, 'clear', own);
          else delete gl.clear;
          throw new Error(message);
        },
      });
    }, reason);
    await waitOnPage(page, (words) => window.showcase.state().fault?.words === words, reason);
    expect(await page.evaluate(() => window.showcase.state().fault)).toMatchObject({ words: reason, tick: 0 });
    expect(await viewNow(page)).toMatchObject({
      stands: true, covered: true, tick: 0, sentence: copy.CANNOT_START_WORDS, buttons: [], notice: null, line: null,
    });
    expect((await countNow(page)).shown).toBe(false);
  }, TEST_MS);

  it('at an address of the review menu, where no first view stands, the count goes with the line, a failed file or none', async () => {
    const { page } = await openAt(search('none', { mode: 'live' }));
    await lineGone(page);
    const now = await countNow(page);
    expect([now.shown, now.line]).toEqual([false, null]);
    expect(now.words).toBe('1 of 2 model files loaded. 1 did not load.');
  }, TEST_MS);
});

// The packages under `dependencies` of package.json against the notices of the built site (the lead's word SP-6 of
// Dec 14, 2026, point 4): one that has a row in the table the Credits are cut from has an entry of the notices, and
// one that CREDITS.md lists as a tool that does not ship has none. No page is opened: the files of the site are read.
describe('the packages under dependencies and the notices of the built site', () => {
  it('a package with a row in the table of the Credits has an entry of the notices, a package without one has none; and every entry of the notices is a row of that table', async () => {
    const { NOTICES_FILE } = await import('../../src/build/notices.ts');
    const { SHIPPED_HEADING } = await import('../../src/build/credits.ts');
    const entries = [...readFileSync(join(DIR, NOTICES_FILE), 'utf8').matchAll(/^Package: (.+)$/gm)].map((found) => found[1]);
    expect(entries.length).toBeGreaterThan(0);
    // The page's Credits: the heading, then a line for each row, the row's package first.
    const rows = creditsForPage(readFileSync(rootPath('CREDITS.md'), 'utf8')).slice(1).map((line) => line.split(/[ ,]/)[0]);
    expect(creditsForPage(readFileSync(rootPath('CREDITS.md'), 'utf8'))[0]).toBe(SHIPPED_HEADING);
    const names = Object.keys(JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).dependencies);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(entries.includes(name), `${name}: an entry of the notices`).toBe(rows.includes(name));
    expect(names.filter((name) => rows.includes(name)).length, 'the packages under dependencies that ship').toBeGreaterThan(0);
    expect([...entries].sort()).toEqual([...rows].sort());
  });
});

// The link from the Credits to the notices (the lead's word SP-10 of Dec 14, 2026, point 4), on the light site:
// it is there with the Credits, under their lines, and its address answers with the file the build wrote.
describe('the link from the Credits to the notices of the built site', () => {
  it('is hidden until the Credits are open; then it stands under their lines inside the window, is met by Tab after them, and its address answers with the bytes of the notices file the build wrote; Escape on it closes the Credits', async () => {
    const { NOTICES_FILE } = await import('../../src/build/notices.ts');
    const { page, said } = await openAt('');
    await lineGone(page);
    const ids = FIRST_VIEW_IDS;
    const linkNow = () => page.evaluate((all) => {
      const link = document.getElementById(all.notices);
      const box = (part) => { const r = part.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      return { shown: link.getClientRects().length > 0, tag: link.tagName, words: link.textContent, href: link.href, written: link.getAttribute('href'), box: box(link), panel: box(document.getElementById(all.creditsPanel)), begin: box(document.getElementById(all.begin)), credits: box(document.getElementById(all.credits)), focus: document.activeElement?.id ?? null };
    }, ids);
    expect((await linkNow()).shown, 'before the Credits are open').toBe(false);
    await page.focus(`#${ids.credits}`);
    await page.keyboard.press('Enter');
    let now = await linkNow();
    expect([now.shown, now.tag, now.words, now.written]).toEqual([true, 'A', copy.NOTICES_LINK_WORDS, NOTICES_FILE]);
    expect(now.href, 'an address of the site itself').toBe(new URL(NOTICES_FILE, server.url).href);
    // Under the lines, as wide as they are, inside the window and over no button.
    expect([now.box[0], now.box[2]]).toEqual([now.panel[0], now.panel[2]]);
    expect(Math.abs(now.box[1] - now.panel[3])).toBeLessThanOrEqual(1);
    expect(now.box[3] - now.box[1]).toBeGreaterThanOrEqual(44);
    expect(now.panel[1] >= 0 && now.box[3] <= SIZE.height && now.box[2] <= SIZE.width).toBe(true);
    for (const other of [now.begin, now.credits]) expect(now.box[3] <= other[1], 'the link ends above the buttons').toBe(true);
    // The panel's own words are the lines of the Credits and nothing else.
    expect(await page.evaluate((id) => document.getElementById(id).textContent, ids.creditsPanel)).toBe(creditsForPage(readFileSync(rootPath('CREDITS.md'), 'utf8')).join('\n'));
    // Tab from Credits: the lines, then the link.
    await page.keyboard.press('Tab');
    expect((await linkNow()).focus).toBe(ids.creditsPanel);
    await page.keyboard.press('Tab');
    expect((await linkNow()).focus).toBe(ids.notices);
    // What its address answers with: the file as the build wrote it, byte for byte.
    const got = await page.evaluate(async (address) => { const answer = await fetch(address); return { status: answer.status, bytes: [...new Uint8Array(await answer.arrayBuffer())] }; }, now.href);
    const wrote = readFileSync(join(DIR, NOTICES_FILE));
    expect(got.status).toBe(200);
    expect(wrote.length).toBeGreaterThan(1000);
    expect(Buffer.from(got.bytes).equals(wrote), `${got.bytes.length} bytes answered, ${wrote.length} written`).toBe(true);
    await page.keyboard.press('Escape');
    now = await linkNow();
    expect([now.shown, now.focus], 'Escape on the link closes the Credits and hands the focus back').toEqual([false, ids.credits]);
    expect((await viewNow(page)).tick).toBe(0);
    expect(told(said)).toEqual([]);
  }, TEST_MS);
});

// The still of the first view on the built page (kit/02-SUBJECT.md, The page; the lead's words SP-7 and SP-11 of
// Dec 14, 2026). The light site is built from the repo's config, so it carries the working still the config names.
// Held by what the page and the site answer, never by a picture: that the built page's own markup asks for the still
// (SP-11, point 4: not a script after the world has begun to load), that the site is asked for it once, that the
// first view shows it whole in the window, and that the phone's view and the failed start show it too.
describe('the still of the first view on the built page', () => {
  const STILL = `/${CONFIG.page.still}`;
  /** The size the still was drawn at (tools/page-still.mjs, PAGE_STILL; tests/core/page-still.test.mjs holds the file to it). */
  const DRAWN = [1920, 1080];
  const stillNow = (page) => page.evaluate((id) => {
    const img = document.getElementById(id);
    const box = img.getBoundingClientRect();
    return {
      shown: img.getClientRects().length > 0,
      hidden: img.hidden,
      loaded: img.complete ? [img.naturalWidth, img.naturalHeight] : null,
      alt: img.alt,
      written: img.getAttribute('src'),
      address: img.currentSrc ? new URL(img.currentSrc).pathname : null,
      box: [box.left, box.top, box.width, box.height],
      window: [0, 0, window.innerWidth, window.innerHeight],
    };
  }, FIRST_VIEW_IDS.still);
  const stillLoaded = (page) => waitOnPage(page, (id) => { const img = document.getElementById(id); return img.complete && img.naturalWidth > 0; }, FIRST_VIEW_IDS.still);

  it('the built page\'s own markup asks for it: the built index.html names it in its one img, and with every script of the site refused the site is asked for the still, once, and answers; the img stays hidden, since no script has shown it', async () => {
    const html = readFileSync(join(DIR, 'index.html'), 'utf8');
    expect(html.match(/<img\b[^>]*>/g)).toEqual([`<img id="${FIRST_VIEW_IDS.still}" hidden alt="" src="./${CONFIG.page.still}" />`]);
    expect(atOnce, 'a file the built page names in its own index.html').toContain(STILL);
    const { context, page } = await openPage(launched.browser, SIZE);
    open.push(context);
    context.setDefaultTimeout(PAGE_WAIT_MS);
    const asked = []; const refused = []; const answered = [];
    page.on('response', (response) => { if (response.ok()) answered.push(new URL(response.url()).pathname); });
    await page.route('**/*', async (route) => {
      const path = new URL(route.request().url()).pathname;
      asked.push(path);
      if (path.endsWith('.js')) { refused.push(path); await route.abort().catch(() => undefined); } else await route.continue().catch(() => undefined);
    });
    await page.goto(server.url, { waitUntil: 'load' });
    await stillLoaded(page);
    expect(refused.length, 'the page named a script, and it was refused').toBeGreaterThan(0);
    expect(await page.evaluate(() => typeof window.showcase), 'no script of the page has run').toBe('undefined');
    expect([asked.filter((path) => path === STILL).length, answered.filter((path) => path === STILL).length]).toEqual([1, 1]);
    const now = await stillNow(page);
    expect([now.loaded, now.address, now.written]).toEqual([DRAWN, STILL, `./${CONFIG.page.still}`]);
    expect([now.hidden, now.shown, now.alt]).toEqual([true, false, '']);
  }, TEST_MS);

  it('at a plain address the first view shows it, whole in the window and with its alt text; the site is asked for it once in the whole load, and the still goes with the first view at the press', async () => {
    const { page, asked, said } = await openAt('');
    await lineGone(page);
    await stillLoaded(page);
    const now = await stillNow(page);
    expect([now.shown, now.hidden, now.loaded, now.address, now.alt]).toEqual([true, false, DRAWN, STILL, copy.STILL_ALT_WORDS]);
    expect(now.box, 'the still\'s box is the window').toEqual(now.window);
    expect(asked.filter((path) => path === STILL), 'asked for by the markup, and not again by the script').toHaveLength(1);
    await page.keyboard.press('Enter');
    const begun = await viewNow(page);
    expect([begun.stands, begun.covered, (await stillNow(page)).shown]).toEqual([false, false, false]);
    expect(said.filter((line) => line.includes(CONFIG.page.still))).toEqual([]);
  }, TEST_MS);

  it('a phone or a tablet shows it beside its one sentence, and a failed start beside its own (kit/02-SUBJECT.md rows 356 and 358): shown, loaded, whole in the window, with its alt text', async () => {
    for (const [init, words] of [[TOUCHED, copy.WALKED_ELSEWHERE_WORDS], [NO_WEBGL, copy.CANNOT_START_WORDS]]) {
      const { page, asked } = await openAt('', { init: [init] });
      await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.sentence);
      await stillLoaded(page);
      const view = await viewNow(page);
      expect([view.sentence, view.stands, view.buttons], words).toEqual([words, true, []]);
      const now = await stillNow(page);
      expect([now.shown, now.hidden, now.loaded, now.address, now.alt], words).toEqual([true, false, DRAWN, STILL, copy.STILL_ALT_WORDS]);
      expect(now.box, words).toEqual(now.window);
      expect(asked.filter((path) => path === STILL), words).toHaveLength(1);
    }
  }, TEST_MS);
});

// The block at the foot of the first view, in the windows a headset's browser has (the lead's word SP-11 of Dec 14,
// 2026, points 5 and 6). STATED by the lead there, from Meta's pages on its headset browser: the window is 1280 by
// 670 CSS px by default, 500 by 495 at the least; a thing to press should be at least 48 by 48 CSS px. What is held,
// by the boxes the page itself answers and by no picture:
//   - at 1280 by 670 every thing to press is at least 48 by 48, the block is 199 px high or less, and its foot
//     stands 24 px over the window's foot;
//   - with no panel open the middle third of the window each way is free at 1920 by 1080, 1280 by 720 and 1280 by
//     670, while the loading line and the count under it stand: the line and the count are part of what is asked;
//   - at 800 by 500 and at 500 by 495 no box of words and no button of the block reaches above half the window.
// Each holds where the browser offers no session and where it offers one: the two states of the block.
describe('the block at the foot of the first view, in the windows a headset\'s browser has', () => {
  const FOLDER = 'files-of-the-block';
  const HELD_MODELS = `(() => { const real = window.fetch.bind(window); let go; const held = new Promise((come) => { go = come; }); window.letModels = go; window.fetch = async (what, ...rest) => { if (String(what).endsWith('.glb')) await held; return real(what, ...rest); }; })();`;
  /** The least side of a thing to press, in CSS px. */
  const PRESS_PX = 48;
  /** The most the block may be high at the default window, and how far its foot stands over the window's foot, in CSS px. */
  const BLOCK_HIGH_PX = 199;
  const FOOT_PX = 24;
  const DEFAULT = { width: 1280, height: 670 };
  const WIDE = [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, DEFAULT];
  const SMALL = [{ width: 800, height: 500 }, { width: 500, height: 495 }];
  const STATES = [{ state: 'plain', offered: false }, { state: 'offered', offered: true }];
  /** The parts of the block that hold words or take a press, by the names of this file. */
  const OF_BLOCK = ['name', 'sentence', 'begin', 'onScreen', 'label', 'how', 'credits', 'say'];
  const TO_PRESS = ['begin', 'onScreen', 'label', 'how', 'credits'];
  let search;

  beforeAll(async () => {
    const { mkdirSync, writeFileSync } = await import('node:fs');
    const { sheetGlb } = await import('./small-world/glb.mjs');
    const { MODEL_ENDING, PUBLIC_DIR } = await import('../../src/core/models.ts');
    const { MODEL_WORD } = await import('./small-world/small-world.ts');
    mkdirSync(join(DIR, FOLDER), { recursive: true });
    for (const name of ['one', 'two']) writeFileSync(join(DIR, FOLDER, `${name}${MODEL_ENDING}`), sheetGlb({ colour: [0.9, 0.5, 0.1], normal: [0, 0, 1] }));
    const file = (name) => `${PUBLIC_DIR}/${FOLDER}/${name}${MODEL_ENDING}`;
    search = `?${new URLSearchParams({ [MODEL_WORD.key]: file('one'), [MODEL_WORD.also]: file('two') }).toString()}`;
  }, TEST_MS);

  /** The boxes on the page now, in CSS px: the window, the block, and every part that has a box, by its name here. */
  const boxesNow = (page) => page.evaluate((ids) => {
    const at = (id) => document.getElementById(id);
    const box = (part) => { const r = part.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
    const parts = {
      name: at(ids.name), sentence: at(ids.sentence), begin: at(ids.begin), onScreen: at(ids.onScreen), label: at(ids.smooth).labels[0],
      how: at(ids.how), credits: at(ids.credits), say: at(ids.say), line: at('loading'), count: at('loadingFiles'),
    };
    return {
      window: { width: window.innerWidth, height: window.innerHeight },
      block: box(at('firstBlock')),
      parts: Object.fromEntries(Object.entries(parts).filter(([, part]) => part.getClientRects().length > 0).map(([name, part]) => [name, box(part)])),
      panels: [ids.howPanel, ids.creditsPanel, ids.notices].filter((id) => at(id).getClientRects().length > 0),
      count: at('loadingFiles').textContent,
    };
  }, FIRST_VIEW_IDS);

  /** The first view in a window of `size`, its files held so that the loading line and the count stand, in one of its two states. */
  async function blockAt(size, offered) {
    const { page } = await openAt(search, { init: offered ? [HELD_MODELS, OFFERED] : [HELD_MODELS], size });
    await waitOnPage(page, () => document.getElementById('loadingFiles').getClientRects().length > 0);
    if (offered) await waitOnPage(page, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.session);
    const now = await boxesNow(page);
    await page.context().close();
    const where = `${size.width} by ${size.height}, ${offered ? 'offered' : 'plain'}`;
    expect(now.window, where).toEqual(size);
    expect(now.count, where).toBe('0 of 2 model files loaded.');
    expect(now.panels, `${where}: no panel is open`).toEqual([]);
    expect(Object.keys(now.parts).sort(), `${where}: what has a box`).toEqual([...(offered ? TO_PRESS : ['begin', 'how', 'credits']), 'name', 'say', 'line', 'count'].sort());
    return { now, where };
  }

  const pressableAll = ({ now, where }) => {
    for (const name of TO_PRESS.filter((one) => now.parts[one])) {
      expect(now.parts[name].width, `${where}: ${name}, its width`).toBeGreaterThanOrEqual(PRESS_PX);
      expect(now.parts[name].height, `${where}: ${name}, its height`).toBeGreaterThanOrEqual(PRESS_PX);
    }
  };
  const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  it('at 1280 by 670, plain and offered: Begin, the two small buttons, the button of the flat screen and the label of the box are each at least 48 by 48 CSS px; the block is 199 px high or less, and its foot stands 24 px over the window\'s foot', async () => {
    for (const { offered } of STATES) {
      const at = await blockAt(DEFAULT, offered);
      pressableAll(at);
      expect(at.now.block.height, `${at.where}: the block's height`).toBeLessThanOrEqual(BLOCK_HIGH_PX);
      expect(Math.abs(DEFAULT.height - at.now.block.bottom - FOOT_PX), `${at.where}: the block's foot over the window's`).toBeLessThanOrEqual(0.5);
    }
  }, TEST_MS);

  it('with no panel open the middle third of the window each way is free at 1920 by 1080, 1280 by 720 and 1280 by 670, plain and offered, while the loading line and the count under it stand; the count lies under the line and over the block', async () => {
    for (const size of WIDE) {
      for (const { offered } of STATES) {
        const { now, where } = await blockAt(size, offered);
        const middle = { left: size.width / 3, right: (2 * size.width) / 3, top: size.height / 3, bottom: (2 * size.height) / 3 };
        expect(meets(now.block, middle), `${where}: the block`).toBe(false);
        for (const [name, box] of Object.entries(now.parts)) expect(meets(box, middle), `${where}: ${name}`).toBe(false);
        expect(now.parts.count.top, `${where}: the count under the line`).toBeGreaterThanOrEqual(now.parts.line.bottom);
        expect(now.parts.count.bottom, `${where}: the count over the block`).toBeLessThanOrEqual(now.block.top);
        pressableAll({ now, where });
      }
    }
  }, TEST_MS);

  it('at 800 by 500 and at 500 by 495, plain and offered: no box of words and no button of the block reaches above half the window\'s height; each stands inside the window, and each thing to press is at least 48 by 48 CSS px there too', async () => {
    for (const size of SMALL) {
      for (const { offered } of STATES) {
        const { now, where } = await blockAt(size, offered);
        expect(now.block.top, `${where}: the block's top`).toBeGreaterThanOrEqual(size.height / 2);
        for (const name of OF_BLOCK.filter((one) => now.parts[one])) {
          const box = now.parts[name];
          expect(box.top, `${where}: ${name}, its top`).toBeGreaterThanOrEqual(size.height / 2);
          expect([box.left >= 0, box.right <= size.width, box.bottom <= size.height - FOOT_PX + 0.5], `${where}: ${name}, inside the window and over its foot`).toEqual([true, true, true]);
        }
        // The count lies under the line here too, where the line's words run to a second row.
        expect(now.parts.count.top, `${where}: the count under the line`).toBeGreaterThanOrEqual(now.parts.line.bottom);
        expect(now.parts.count.bottom, `${where}: the count over the block`).toBeLessThanOrEqual(now.block.top);
        pressableAll({ now, where });
      }
    }
  }, TEST_MS);
});
