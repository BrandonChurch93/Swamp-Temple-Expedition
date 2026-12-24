// Why no headset session can start at this address, read from a page itself (the lead's words SP-8, SP-28 and
// SP-29 of Dec 14, 2026). By text and by numbers with a made browser: tests/core/why-no-session.test.ts. Here the
// light site (tests/core/light-page/: the same page, style, start and engine, with the small world of the tests)
// is opened by the workspace's own browser, at the top and inside a frame of an outer page of another origin,
// and what the first view then holds is read from the page:
//   (a) no headset interface, and an interface that answers no: nothing is said;
//   (b) by a policy that forbids the feature: inside a frame given no leave, and at the top page under a policy
//       its own answer carries; by a question the browser refuses: inside a frame given the leave, and at the top;
//   (c) allowed and yes: nothing is said, and the session's parts show;
//   - inside a frame the link holds the address the frame itself reads as its own, and a press of it opens that
//     address as a top page, in a tab of its own, with no door back; the flat walk begins at Begin;
//   - on a screen that is touched alone, case (b) never lays the phone's sentence, and loads no world.
// The headset interface of every case is a made one, set before the page's own code runs: no headset is here,
// and what a headset's own browser answers is not measured by this file. No picture is taken, and no case waits
// on a time: each waits on what the page reports.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { FIRST_VIEW_IDS, TOUCH_ALONE } from '../../src/capture/first-view.ts';
import { SESSION_ANSWER_MS } from '../../src/capture/first-view.ts';
import * as copy from '../../src/copy.ts';

/** How long one answer of the page is waited for before the page is given up. A constant of this file, not a setting. */
const PAGE_WAIT_MS = 120000;
/** How long one test, or the build before them, may take in all. */
const TEST_MS = 3 * PAGE_WAIT_MS;
const SIZE = { width: 960, height: 600 };
const DIR = rootPath('out', 'work', 'test-why-no-session', 'dist-light');
const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
/** The feature a headset session needs, by the config's own word. */
const FEATURE = CONFIG.host.xrCheck;
/** What stands behind the address in the cases of a frame: a stray word and a hash, which the page does not read. */
const BEHIND = '?shared=1#part';

/**
 * A made headset interface, set before the page's own code runs. `answer` is the text of what its question
 * gives back. Every question is counted (window.xrAsked) and every ask of a session (window.sessionsAsked);
 * no session is given.
 */
const MADE = (answer) => `(() => { window.xrAsked = 0; window.sessionsAsked = 0; const xr = { isSessionSupported: () => { window.xrAsked += 1; return ${answer}; }, requestSession: async () => { window.sessionsAsked += 1; throw new Error('the made interface gives no session'); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); })();`;
const YES = MADE('Promise.resolve(true)');
const NO = MADE('Promise.resolve(false)');
/** The refusal the text of WebXR names. */
const REFUSES = MADE('Promise.reject(new DOMException(\'the made interface refuses the question\', \'SecurityError\'))');
/**
 * A made headset interface that answers when the test says so, and not before (the lead's word SP-30, point 5):
 * `window.xrSay(yes)` gives its question's answer, `window.xrRefuse()` refuses it as the text of WebXR names.
 * Every question is given the same answer. Beside it the page's own timers of the bound are counted as they run
 * out (window.boundsRun; src/capture/first-view.ts, SESSION_ANSWER_MS): the timers are the window's own and
 * run as they would, so a case waits on what the page reports and on no time of its own.
 */
const HELD = `(() => { window.xrAsked = 0; window.sessionsAsked = 0; window.boundsRun = 0; let say; let refuse; const held = new Promise((yes, no) => { say = yes; refuse = no; }); held.catch(() => undefined); window.xrSay = (yes) => say(yes); window.xrRefuse = () => refuse(new DOMException('the made interface refuses the question', 'SecurityError')); const xr = { isSessionSupported: () => { window.xrAsked += 1; return held; }, requestSession: async () => { window.sessionsAsked += 1; throw new Error('the made interface gives no session'); }, addEventListener() {}, removeEventListener() {} }; Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true }); const real = window.setTimeout.bind(window); window.setTimeout = (run, ms, ...rest) => real((...given) => { if (ms === ${SESSION_ANSWER_MS}) window.boundsRun += 1; return typeof run === 'function' ? run(...given) : undefined; }, ms, ...rest); })();`;
/** How many timers of the bound the page's start sets: the late answer's, then the two that end at the bound (src/main.ts). */
const BOUNDS = 3;
/**
 * Laid after HELD: the yes is handed between the second bound and the third (the reader's row; the lead's word
 * SP-37 of Dec 15, 2026). Each timer of the bound is run as HELD runs it, and in the same turn in which the
 * second has run out, after the page's own row of it has run, the answer is given: what waits on the answer
 * runs before that turn ends, and the third bound's timer is a later turn of the window. Nothing is timed here,
 * and no wait of the test stands between the two. `window.handed` keeps how many bounds had run out at that
 * moment and how many the page had set.
 */
const BETWEEN_SECOND_AND_THIRD = `(() => { window.handed = []; let set = 0; let ran = 0; const counted = window.setTimeout; window.setTimeout = (run, ms, ...rest) => { if (ms !== ${SESSION_ANSWER_MS}) return counted(run, ms, ...rest); set += 1; return counted((...given) => { const out = typeof run === 'function' ? run(...given) : undefined; ran += 1; if (ran === 2) { window.handed.push({ ran: window.boundsRun, set }); window.xrSay(true); } return out; }, ms, ...rest); }; })();`;
/** A browser with no headset interface at all. */
const NONE = '(() => { Object.defineProperty(Navigator.prototype, \'xr\', { get: () => undefined, configurable: true }); })();';
/** A screen that is touched and has no mouse, as the page asks the window (as tests/core/first-view-page.test.mjs makes it). */
const TOUCHED = `(() => { const real = window.matchMedia.bind(window); const facts = ${JSON.stringify(TOUCH_ALONE)}; window.matchMedia = (query) => (facts.includes(query) ? { matches: true, media: query, addEventListener() {}, removeEventListener() {} } : real(query)); })();`;
/**
 * Every change of the phone's one sentence is kept, from before the page's own code runs: what was laid into the
 * part, and each change of an attribute of it. A change that was taken back at once is kept too.
 */
const SENTENCE_WATCHED = `(() => { window.sentenceChanges = []; new MutationObserver((records) => { for (const record of records) { const part = record.target.nodeType === 1 ? record.target : record.target.parentNode; if (!part || part.id !== ${JSON.stringify(FIRST_VIEW_IDS.sentence)}) continue; window.sentenceChanges.push(record.type === 'attributes' ? 'attribute ' + record.attributeName : 'words ' + part.textContent); } }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); })();`;

// Count every opening, even if hidden again before the observer runs. Replay hidden changes
// backwards from the two elements' final state, using the previous value of each attribute.
const WATCH_CONTROLS = `(() => {
  const ids = ${JSON.stringify(FIRST_VIEW_IDS)};
  const seen = { openings: 0, focuses: 0, first: null };
  window.controlsSeen = seen;
  document.addEventListener('focus', (e) => { if (e.target.id === ids.begin) seen.focuses++; }, true);
  new MutationObserver((records) => {
    const view = document.getElementById(ids.view);
    const controls = document.getElementById(ids.controls);
    if (!view || !controls) return;
    let showing = !view.hidden;
    let open = !controls.hidden;
    for (const change of records.reverse()) {
      const visible = showing && open;
      if (change.target === view) showing = change.oldValue === null;
      else if (change.target === controls) open = change.oldValue === null;
      if (visible && !(showing && open)) seen.openings++;
    }
    if (seen.first === null && !view.hidden) {
      const playable = [...controls.querySelectorAll('button, input, a')].some((part) => part.getClientRects().length);
      seen.first = [playable, seen.focuses, window.boundsRun];
      window.answerAtStart?.();
    }
  }).observe(document, { subtree: true, attributeFilter: ['hidden'], attributeOldValue: true });
})();`;
const controlsSeen = (at) => at.evaluate(() => window.controlsSeen);
const waiting = { openings: 0, focuses: 0, first: [false, 0, 0] };
const admitted = { ...waiting, openings: 1, focuses: 1 };

let server;
let launched;
const open = [];
const outers = [];

const waitOnPage = (page, ask, arg) => page.waitForFunction(ask, arg, { polling: 50, timeout: PAGE_WAIT_MS });
const told = (said) => said.filter((line) => !line.includes('silent-world'));

/** A page of the browser with what it says kept; the made parts are set in every frame of it before any script of a page runs. */
async function aPage(init) {
  const { context, page } = await openPage(launched.browser, SIZE);
  open.push(context);
  context.setDefaultTimeout(PAGE_WAIT_MS);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  if (init.includes(HELD)) await context.addInitScript(WATCH_CONTROLS);
  for (const script of init) await context.addInitScript(script);
  return { context, page, said };
}

/** Opens the light site as the top page. With `policy` the site's own answer carries that policy, set on its way to the browser; the page is not changed. */
async function openAtTop(init, { search = '', policy = null } = {}) {
  const { context, page, said } = await aPage(init);
  if (policy !== null) {
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const response = await route.fetch();
      return route.fulfill({ response, headers: { ...response.headers(), 'permissions-policy': policy } });
    });
  }
  await page.goto(`${server.url}${search}`, { waitUntil: 'load' });
  return { context, page, said, at: page };
}

/**
 * Opens the light site inside a frame that fills the window of an outer page of another origin (as
 * tests/core/page.test.mjs does): the outer page is made here, on another port of 127.0.0.1, with the leave it
 * gives the frame (`allow`). Answers the frame as `at`, and the address the frame was given.
 */
async function openInFrame(init, allow) {
  const inner = `${server.url}${BEHIND}`;
  const outer = createServer((request, response) => {
    response.writeHead(200, { 'content-type': 'text/html' });
    response.end(`<!doctype html><html><head><style>html, body { margin: 0; height: 100%; overflow: hidden; background: #000; } iframe { position: fixed; left: 0; top: 0; width: 100%; height: 100%; border: 0; }</style></head><body><iframe src="${inner}"${allow ? ` allow="${allow}"` : ''}></iframe></body></html>`);
  });
  await new Promise((listening) => outer.listen(0, '127.0.0.1', listening));
  outers.push(outer);
  const { context, page, said } = await aPage(init);
  await page.goto(`http://127.0.0.1:${outer.address().port}/`, { waitUntil: 'load' });
  const at = page.frames().find((one) => one !== page.mainFrame());
  return { context, page, said, at, inner, outerOrigin: `http://127.0.0.1:${outer.address().port}` };
}

/** What the page holds of case (b), and beside it, in words and numbers. `at` is a page or a frame. */
const whyNow = (at) => at.evaluate(({ ids, feature }) => {
  const part = (id) => document.getElementById(id);
  const shown = (id) => part(id).getClientRects().length > 0;
  const link = part(ids.whyLink);
  const policy = document.permissionsPolicy ?? document.featurePolicy ?? null;
  return {
    top: window.top === window.self,
    allowed: policy ? policy.allowsFeature(feature) : null,
    asked: window.xrAsked ?? null,
    sessionsAsked: window.sessionsAsked ?? null,
    here: location.href,
    shown: shown(ids.why),
    words: part(ids.whyWords).textContent,
    link: { shown: shown(ids.whyLink), words: link.textContent, href: link.getAttribute('href'), target: link.getAttribute('target'), rel: link.getAttribute('rel'), display: getComputedStyle(link).display, high: link.getBoundingClientRect().height },
    links: part(ids.view).querySelectorAll('a').length,
    sentence: shown(ids.sentence) ? part(ids.sentence).textContent : null,
    stands: shown(ids.view),
    begin: shown(ids.begin),
    session: shown(ids.session),
    pressed: [...part(ids.view).querySelectorAll('button, input, a')].filter((one) => one.getClientRects().length > 0).map((one) => one.id),
    world: Boolean(window.showcase && typeof window.showcase.state === 'function'),
  };
}, { ids: FIRST_VIEW_IDS, feature: FEATURE });

/** Waits until the world is ready, the loading line has gone and Begin can be pressed. By then the browser's answer has been heard. */
async function ready(at) {
  await waitOnPage(at, () => Boolean(window.showcase && window.showcase.ready));
  await at.evaluate(() => window.showcase.ready);
  await waitOnPage(at, (id) => document.getElementById('loading').hidden && document.getElementById(id).getAttribute('aria-disabled') === 'false', FIRST_VIEW_IDS.begin);
}

/**
 * How often a page whose world has come asks the browser's interface in all, where its policy lets it ask: once by
 * the first view (src/main.ts, held by tests/core/why-no-session.test.ts) and once by the walk's own start panel
 * under it (src/capture/interface.ts), which asked before this file was written and is no part of it. Under a
 * policy that forbids the feature neither asks.
 */
const ASKED_IN_ALL = 2;
const SILENT_LINK = { shown: false, words: '', href: null, target: '_blank', rel: 'noopener', display: 'none', high: 0 };

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own: the build is told that it may run alongside.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--config', rootPath('tests', 'core', 'light-page', 'vite.config.ts'), '--outDir', DIR, '--emptyOutDir', '--logLevel', 'error', '--bypass-lock'], { cwd: ROOT, stdio: 'pipe' });
  server = await serveDist({ dir: DIR });
  launched = await launchBrowser();
}, TEST_MS);

afterEach(async () => {
  for (const context of open.splice(0)) await context.close().catch(() => undefined);
  for (const outer of outers.splice(0)) await new Promise((closed) => outer.close(closed));
}, TEST_MS);

afterAll(async () => {
  for (const context of open.splice(0)) await context.close().catch(() => undefined);
  for (const outer of outers.splice(0)) await new Promise((closed) => outer.close(closed));
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

describe('why no headset session can start, on the page', () => {
  it('case (a), a browser with no headset interface and one whose interface answers no, and case (c), allowed and yes: nothing is said; the part has no box, its link none, no address and no words; the console says nothing', async () => {
    for (const [name, init, asked, session] of [['no interface', NONE, null, false], ['the answer no', NO, ASKED_IN_ALL, false], ['the answer yes', YES, ASKED_IN_ALL, true]]) {
      const { at, said } = await openAtTop([init]);
      await ready(at);
      const now = await whyNow(at);
      expect([now.top, now.allowed, now.asked], name).toEqual([true, true, asked]);
      expect([now.shown, now.words, now.link], name).toEqual([false, '', SILENT_LINK]);
      expect([now.stands, now.begin, now.session, now.sentence], name).toEqual([true, true, session, null]);
      expect(now.links, 'the first view holds two links, as index.html wrote them').toBe(2);
      expect(told(said), name).toEqual([]);
    }
  }, TEST_MS);

  it('case (b) by a forbidden policy: inside a frame of another origin that was given no leave, where a headset would be offered, the page does not ask; the sentence says that the address is shown inside another page, the link holds the address the frame reads as its own and is 48 CSS pixels high or more; a press of it opens that address as a top page with no door back, where a session is offered; and Begin starts the flat walk in the frame', async () => {
    const { context, at, said, inner, outerOrigin } = await openInFrame([YES], '');
    await ready(at);
    const now = await whyNow(at);
    expect([now.top, now.allowed, now.asked]).toEqual([false, false, 0]);
    expect([now.shown, now.words]).toEqual([true, copy.IN_ANOTHER_PAGE_WORDS]);
    // What a page inside a frame knows of its own address: all of it, as it was given, and nothing of the page around it.
    expect(now.here).toBe(inner);
    expect(now.here.startsWith(outerOrigin)).toBe(false);
    expect({ ...now.link, high: null }).toEqual({ shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: inner, target: '_blank', rel: 'noopener', display: 'inline-block', high: null });
    expect(now.link.high).toBeGreaterThanOrEqual(48);
    expect([now.stands, now.begin, now.session, now.sentence], 'the flat walk stays: Begin stands, the session\'s parts stay away').toEqual([true, true, false, null]);
    // The link, pressed: the address in a tab of its own.
    const [tab] = await Promise.all([context.waitForEvent('page'), at.click(`#${FIRST_VIEW_IDS.whyLink}`)]);
    await tab.waitForLoadState('load');
    expect(tab.url()).toBe(inner);
    await ready(tab);
    const there = await whyNow(tab);
    expect([there.top, there.allowed, there.asked]).toEqual([true, true, ASKED_IN_ALL]);
    expect(await tab.evaluate(() => window.opener === null), 'no door back to the page it came from').toBe(true);
    expect([there.shown, there.words, there.link, there.session], 'at the top the page is case (c)').toEqual([false, '', SILENT_LINK, true]);
    // Begin, in the frame: the walk on the flat screen, and no session asked.
    await at.click(`#${FIRST_VIEW_IDS.begin}`);
    await waitOnPage(at, (id) => document.getElementById(id).getClientRects().length === 0, FIRST_VIEW_IDS.view);
    const begun = await whyNow(at);
    expect([begun.stands, begun.shown, begun.sessionsAsked, begun.asked, begun.world]).toEqual([false, false, 0, 0, true]);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('case (b) by a refused question: inside a frame that was given the leave, the browser is asked and refuses; the same sentence, and the link with the frame\'s own address', async () => {
    const { at, said, inner } = await openInFrame([REFUSES], FEATURE);
    await ready(at);
    const now = await whyNow(at);
    expect([now.top, now.allowed, now.asked]).toEqual([false, true, ASKED_IN_ALL]);
    expect([now.shown, now.words]).toEqual([true, copy.IN_ANOTHER_PAGE_WORDS]);
    expect({ ...now.link, high: null }).toEqual({ shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: inner, target: '_blank', rel: 'noopener', display: 'inline-block', high: null });
    expect([now.stands, now.begin, now.session, now.sentence]).toEqual([true, true, false, null]);
    expect(told(said)).toEqual([]);
  }, TEST_MS);

  it('case (b) at the top page: under a policy that forbids the feature the page does not ask and says the sentence of the policy; where the browser refuses the question it says that the browser refused; neither speaks of another page, and the link has no box, no address and no words', async () => {
    const forbidden = await openAtTop([YES], { policy: `${FEATURE}=()` });
    await ready(forbidden.at);
    const byPolicy = await whyNow(forbidden.at);
    expect([byPolicy.top, byPolicy.allowed, byPolicy.asked]).toEqual([true, false, 0]);
    expect([byPolicy.shown, byPolicy.words, byPolicy.link]).toEqual([true, copy.POLICY_FORBIDS_WORDS, SILENT_LINK]);
    expect([byPolicy.stands, byPolicy.begin, byPolicy.session, byPolicy.sentence]).toEqual([true, true, false, null]);
    expect(told(forbidden.said)).toEqual([]);
    const refused = await openAtTop([REFUSES]);
    await ready(refused.at);
    const byRefusal = await whyNow(refused.at);
    expect([byRefusal.top, byRefusal.allowed, byRefusal.asked]).toEqual([true, true, ASKED_IN_ALL]);
    expect([byRefusal.shown, byRefusal.words, byRefusal.link]).toEqual([true, copy.BROWSER_REFUSED_WORDS, SILENT_LINK]);
    expect([byRefusal.stands, byRefusal.begin, byRefusal.session, byRefusal.sentence]).toEqual([true, true, false, null]);
    expect(told(refused.said)).toEqual([]);
  }, TEST_MS);

  it('case (b) on a screen that is touched alone, inside a frame given no leave: the phone\'s sentence is never laid, not for a moment; the sentence of case (b) and its link stand, nothing else is left to press, and no world is loaded. The same screen with no interface is the phone\'s page as it was, and there the watch hears the phone\'s sentence', async () => {
    const { at, inner } = await openInFrame([TOUCHED, SENTENCE_WATCHED, YES], '');
    await waitOnPage(at, () => Boolean(window.showcase && window.showcase.ready));
    expect(await at.evaluate(() => window.showcase.ready.then(() => 'ready', (e) => String(e.message ?? e)))).toBe(copy.IN_ANOTHER_PAGE_WORDS);
    const now = await whyNow(at);
    expect([now.top, now.allowed, now.asked]).toEqual([false, false, 0]);
    expect([now.shown, now.words, now.link.shown, now.link.href]).toEqual([true, copy.IN_ANOTHER_PAGE_WORDS, true, inner]);
    expect(now.sentence).toBe(null);
    expect(await at.evaluate(() => window.sentenceChanges), 'nothing was ever laid into the phone\'s sentence, and no attribute of it changed').toEqual([]);
    expect(now.pressed, 'nothing to press but the link').toEqual([FIRST_VIEW_IDS.whyLink]);
    expect(now.world, 'no world').toBe(false);
    // The watch itself, on the phone's page as it was (case a): it hears the sentence laid and shown.
    const phone = await openAtTop([TOUCHED, SENTENCE_WATCHED, NONE]);
    await waitOnPage(phone.at, () => Boolean(window.showcase && window.showcase.ready));
    expect(await phone.at.evaluate(() => window.showcase.ready.then(() => 'ready', (e) => String(e.message ?? e)))).toBe(copy.WALKED_ELSEWHERE_WORDS);
    const there = await whyNow(phone.at);
    expect([there.sentence, there.shown, there.words, there.link]).toEqual([copy.WALKED_ELSEWHERE_WORDS, false, '', SILENT_LINK]);
    expect(await phone.at.evaluate(() => window.sentenceChanges)).toEqual([`words ${copy.WALKED_ELSEWHERE_WORDS}`, 'attribute hidden']);
  }, TEST_MS);

  it('an answer that comes after the bound, before the press (the lead\'s word SP-30, point 5): the page is case (a) when the bound has run out; a late yes then lays case (c), and Begin asks the session; a late refusal lays case (b), and Begin starts the flat walk', async () => {
    expect(SESSION_ANSWER_MS).toBe(2000);
    const yes = await openAtTop([HELD]);
    expect(await controlsSeen(yes.at), 'desktop in the first turn, before the held answer').toEqual({ ...admitted, first: [true, 1, 0] });
    await waitOnPage(yes.at, (bounds) => window.boundsRun >= bounds, BOUNDS);
    await ready(yes.at);
    const atBound = await whyNow(yes.at);
    expect([atBound.shown, atBound.words, atBound.session, atBound.begin, atBound.sentence], 'case (a) at the bound').toEqual([false, '', false, true, null]);
    await yes.at.evaluate(() => window.xrSay(true));
    await waitOnPage(yes.at, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.session);
    const laid = await whyNow(yes.at);
    expect([laid.shown, laid.words, laid.link, laid.session, laid.stands, laid.sessionsAsked]).toEqual([false, '', SILENT_LINK, true, true, 0]);
    await yes.at.click(`#${FIRST_VIEW_IDS.begin}`);
    await waitOnPage(yes.at, () => window.sessionsAsked === 1);
    // A refusal that comes late.
    const refused = await openAtTop([HELD]);
    await waitOnPage(refused.at, (bounds) => window.boundsRun >= bounds, BOUNDS);
    await ready(refused.at);
    expect((await whyNow(refused.at)).shown).toBe(false);
    await refused.at.evaluate(() => window.xrRefuse());
    await waitOnPage(refused.at, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.why);
    const said = await whyNow(refused.at);
    expect([said.top, said.allowed, said.words, said.link, said.session, said.begin]).toEqual([true, true, copy.BROWSER_REFUSED_WORDS, SILENT_LINK, false, true]);
    await refused.at.click(`#${FIRST_VIEW_IDS.begin}`);
    await waitOnPage(refused.at, (id) => document.getElementById(id).getClientRects().length === 0, FIRST_VIEW_IDS.view);
    expect(await refused.at.evaluate(() => window.sessionsAsked), 'the flat walk, and no session asked').toBe(0);
    expect(told(refused.said)).toEqual([]);
  }, TEST_MS);

  it('after Begin nothing changes: the visitor begins the flat walk when the bound has run out, and a yes or a refusal that comes then lays nothing; the session\'s parts and the sentence of case (b) stay hidden', async () => {
    for (const late of ['yes', 'refusal']) {
      const { at, said } = await openAtTop([HELD]);
      await waitOnPage(at, (bounds) => window.boundsRun >= bounds, BOUNDS);
      await ready(at);
      await at.click(`#${FIRST_VIEW_IDS.begin}`);
      await waitOnPage(at, (id) => document.getElementById(id).getClientRects().length === 0, FIRST_VIEW_IDS.view);
      // The answer is given, and it has been heard by everything that waited on it once the page's own turns after
      // it have run: what hears it is chained to the one answer with no timer and no frame between, so a turn of the
      // page's timers after it comes after them all. Two are waited, in the one call that gives the answer and reads
      // the parts: while the walk draws, each call of the test waits behind a frame, and a frame is slow here.
      const parts = await at.evaluate(async ({ given, ids }) => {
        if (given === 'yes') window.xrSay(true); else window.xrRefuse();
        for (let turn = 0; turn < 2; turn += 1) await new Promise((done) => setTimeout(done, 0));
        return { session: document.getElementById(ids.session).hidden, why: document.getElementById(ids.why).hidden, words: document.getElementById(ids.whyWords).textContent, link: document.getElementById(ids.whyLink).hidden, view: document.getElementById(ids.view).hidden, asked: window.sessionsAsked };
      }, { given: late, ids: FIRST_VIEW_IDS });
      expect(parts, late).toEqual({ session: true, why: true, words: '', link: true, view: true, asked: 0 });
      expect(told(said), late).toEqual([]);
      // The page is ended before the next is opened: a walk that has begun goes on drawing, and beside it the next
      // page's world took 54 s to come ready on this machine, where alone it takes 2 s.
      await at.context().close();
    }
  }, TEST_MS);

  it('keeps a touch-only screen unplayable through the first turn, then takes an early yes or refusal', async () => {
    const yes = await openAtTop([TOUCHED, HELD, 'window.answerAtStart = () => window.xrSay(true);']);
    await ready(yes.at);
    expect(await controlsSeen(yes.at)).toEqual(admitted);
    expect(await whyNow(yes.at)).toMatchObject({ session: true, begin: true, world: true, sessionsAsked: 0 });

    const no = await openAtTop([TOUCHED, HELD, 'window.answerAtStart = () => window.xrRefuse();']);
    await waitOnPage(no.at, () => Boolean(window.showcase && window.showcase.ready));
    expect(await no.at.evaluate(() => window.showcase.ready.then(() => 'ready', (e) => String(e.message ?? e)))).toBe(copy.BROWSER_REFUSED_WORDS);
    expect(await whyNow(no.at)).toMatchObject({ words: copy.BROWSER_REFUSED_WORDS, pressed: [], world: false });
    expect(await controlsSeen(no.at)).toEqual(waiting);
  }, TEST_MS);

  it('on a screen that is touched alone the bound leaves the phone\'s sentence and no world; a late yes takes the sentence away, shows Begin and the session\'s parts, and the world loads after all; a late refusal, inside a frame, takes the phone\'s sentence away and lays the sentence of case (b) with its link, and no world', async () => {
    const yes = await openAtTop([TOUCHED, HELD]);
    await waitOnPage(yes.at, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.sentence);
    const phone = await whyNow(yes.at);
    expect([phone.sentence, phone.begin, phone.pressed, phone.world, phone.shown]).toEqual([copy.WALKED_ELSEWHERE_WORDS, false, [], false, false]);
    expect(await yes.at.evaluate(() => window.boundsRun), 'the bound has run out').toBeGreaterThanOrEqual(BOUNDS);
    expect(await yes.at.evaluate(() => window.showcase.ready.then(() => 'ready', (e) => String(e.message ?? e))), 'the first start ended in the phone\'s words').toBe(copy.WALKED_ELSEWHERE_WORDS);
    expect(await controlsSeen(yes.at), 'never shown or focused before the late yes').toEqual(waiting);
    await yes.at.evaluate(() => window.xrSay(true));
    await waitOnPage(yes.at, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.begin);
    await ready(yes.at);
    const loaded = await whyNow(yes.at);
    expect([loaded.sentence, loaded.begin, loaded.session, loaded.world, loaded.shown, loaded.words, loaded.stands]).toEqual([null, true, true, true, false, '', true]);
    expect(await yes.at.evaluate((id) => document.activeElement && document.activeElement.id, FIRST_VIEW_IDS.begin), 'Begin holds the focus').toBe(FIRST_VIEW_IDS.begin);
    expect(loaded.asked, 'the first view asked once, and the walk\'s own start panel once when the world was loaded').toBe(ASKED_IN_ALL);
    expect(await controlsSeen(yes.at), 'one opening and one focus across the restart').toEqual(admitted);
    await yes.at.click(`#${FIRST_VIEW_IDS.begin}`);
    await waitOnPage(yes.at, () => window.sessionsAsked === 1);
    // What the page said on its way: the end of the first start, in the phone's words, once, and nothing else.
    expect(told(yes.said).filter((line) => !line.includes(copy.WALKED_ELSEWHERE_WORDS)).filter((line) => !line.includes('the made interface gives no session'))).toEqual([]);
    expect(told(yes.said).filter((line) => line.includes(copy.WALKED_ELSEWHERE_WORDS)).length).toBe(1);

    // A refusal that comes late, inside a frame that was given the leave.
    const refused = await openInFrame([TOUCHED, HELD], FEATURE);
    await waitOnPage(refused.at, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.sentence);
    expect((await whyNow(refused.at)).sentence).toBe(copy.WALKED_ELSEWHERE_WORDS);
    await refused.at.evaluate(() => window.xrRefuse());
    await waitOnPage(refused.at, (id) => document.getElementById(id).getClientRects().length > 0, FIRST_VIEW_IDS.why);
    const said = await whyNow(refused.at);
    expect([said.top, said.allowed, said.sentence, said.words, said.link.shown, said.link.href]).toEqual([false, true, null, copy.IN_ANOTHER_PAGE_WORDS, true, refused.inner]);
    expect([said.pressed, said.world, said.begin]).toEqual([[FIRST_VIEW_IDS.whyLink], false, false]);
    expect(await controlsSeen(refused.at), 'the refusal link alone, never Begin').toEqual(waiting);
  }, TEST_MS);

  it('on a screen that is touched alone, a yes that comes between the second bound and the third (the reader\'s row; the lead\'s word SP-37): the phone\'s sentence is never laid, not for a moment; the controls stand with Begin and the session\'s parts while the world loads, the world comes, the page says nothing, and Begin asks the session', async () => {
    const { at, said } = await openAtTop([TOUCHED, SENTENCE_WATCHED, HELD, BETWEEN_SECOND_AND_THIRD]);
    await waitOnPage(at, (bounds) => window.boundsRun >= bounds, BOUNDS);
    expect(await at.evaluate(() => window.handed), 'handed once, when two of the page\'s three bounds had run out').toEqual([{ ran: 2, set: BOUNDS }]);
    // What the walker has when the third bound has run out, before the world is there.
    const then = await whyNow(at);
    expect([then.sentence, then.begin, then.session, then.shown, then.words, then.stands]).toEqual([null, true, true, false, '', true]);
    await ready(at);
    const loaded = await whyNow(at);
    expect([loaded.sentence, loaded.begin, loaded.session, loaded.world, loaded.shown, loaded.words, loaded.stands]).toEqual([null, true, true, true, false, '', true]);
    expect(await at.evaluate(() => window.sentenceChanges), 'nothing was ever laid into the phone\'s sentence, and no attribute of it changed').toEqual([]);
    expect(loaded.asked, 'the first view asked once, and the walk\'s own start panel once when the world was loaded').toBe(ASKED_IN_ALL);
    expect(await controlsSeen(at), 'one opening and one focus between bounds').toEqual(admitted);
    await at.click(`#${FIRST_VIEW_IDS.begin}`);
    await waitOnPage(at, () => window.sessionsAsked === 1);
    // The page said nothing on its way: no start ended, in the phone's words or in any.
    expect(told(said).filter((line) => !line.includes('the made interface gives no session'))).toEqual([]);
  }, TEST_MS);
});
