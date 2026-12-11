import path from 'node:path';
import { readFileSync } from 'node:fs';

// A page measurement by code (the deputy's notes n3935 and n3940 of Dec 10, 2026: tests/core/page.test.mjs,
// "counts a context that was taken and given back between two frames ...", red with "stopped drawing ... (WebGL
// error 0x502)" from framesUntil).
// The case's own steps on the light site of the tests (tests/core/light-page/vite.config.ts): live, tier rough,
// scene testscene, 640 x 360, the display's frames held and handed out one by one; the context taken and given
// back with no frame between, the window made larger, then frames until the page shows the new size or stops.
// Beside the case's steps this harness reads, and changes nothing by it:
//   - whether the loading line (#loading) still stands before the context is taken, and at the end;
//   - every asking of a fence (getSyncParameter) after the give-back: whether that fence is still a fence of the
//     context in hand (isSync, which raises nothing). The refusals themselves are NOT read here (getError would take
//     them from the page's own check).
// Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-ctx-given-back.mjs <folder of the light site> [times] [frames before the loss]
const [dist, times = '1', framesBefore = ''] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage } = await import(path.join(lib, 'browser.mjs'));
const CONFIG = JSON.parse(readFileSync(path.resolve('config/showcase.json'), 'utf8'));
const t0 = Date.now();
const say = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(2)} s]`, ...a);
const SIZE = { width: 320, height: 180 };

const WATCH = `;(() => { const P = WebGL2RenderingContext.prototype; const ask = P.getSyncParameter; const lay = P.fenceSync;
  window.fences = { laid: 0, asked: 0, askedAfterBack: 0, strangerAsked: 0, signaledSeen: 0 };
  P.fenceSync = function (...a) { window.fences.laid += 1; return lay.apply(this, a); };
  P.getSyncParameter = function (fence, what) {
    window.fences.asked += 1;
    if ((window.contextSaid ?? []).includes('back')) { window.fences.askedAfterBack += 1; if (!this.isSync(fence)) window.fences.strangerAsked += 1; }
    const got = ask.call(this, fence, what);
    if (got === this.SIGNALED) window.fences.signaledSeen += 1;
    return got;
  };
})();`;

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

const site = await serveDist({ dir: dist });
const { browser, build, kind } = await launchBrowser();
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless`);
say(`the site: ${site.dir}, served at ${site.url}`);
const tickMs = 1000 / CONFIG.clock.tickHz;
const most = CONFIG.clock.maxCatchUpTicks;
const handedBefore = framesBefore === '' ? most : Number(framesBefore);
let stops = 0;
for (let run = 1; run <= Number(times); run += 1) {
  const { context, page } = await openPage(browser, { width: 2 * SIZE.width, height: 2 * SIZE.height });
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  await context.addInitScript(WATCH);
  const query = { mode: 'live', tier: 'rough', scene: 'testscene' };
  await page.goto(`${site.url}?${new URLSearchParams(query).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 600000 });
  await page.evaluate(framesHeld);
  await page.waitForFunction(() => window.framesWaiting() > 0, null, { timeout: 600000 }).catch(() => {});
  const now = () => page.evaluate(() => {
    const notice = document.getElementById('notice');
    const line = document.getElementById('loading');
    return { tick: window.showcase.state().tick, shown: window.showcase.info().shown, notice: notice.hidden ? null : notice.textContent, line: line ? (line.hidden ? 'gone' : 'stands') : 'none', fences: { ...window.fences } };
  });
  const frameAfter = (ticks) => page.evaluate((ms) => window.frame(ms), ticks * tickMs);
  await frameAfter(2 * most);
  await frameAfter(1.5);
  for (let i = 0; i < handedBefore; i += 1) await frameAfter(1);
  const before = await now();
  say(`run ${run}: before the loss, ${2 + handedBefore} frames handed: loading line ${before.line}; fences ${JSON.stringify(before.fences)}; shown.frames ${before.shown.frames}, lost ${before.shown.lost}`);
  await page.evaluate(() => {
    const view = document.getElementById('view');
    window.contextSaid = [];
    view.addEventListener('webglcontextlost', () => window.contextSaid.push('lost'));
    view.addEventListener('webglcontextrestored', () => window.contextSaid.push('back'));
    window.taker = WebGL2RenderingContext.prototype.getExtension.call(view.getContext('webgl2'), 'WEBGL_lose_context');
    window.taker.loseContext();
  });
  await page.waitForFunction(() => window.contextSaid.includes('lost'), null, { timeout: 600000 });
  await page.evaluate(() => window.taker.restoreContext());
  await page.waitForFunction(() => window.contextSaid.includes('back'), null, { timeout: 600000 });
  const next = { width: 3 * SIZE.width, height: 3 * SIZE.height };
  await page.setViewportSize(next);
  let outcome = 'draws on';
  let handed = 0;
  for (; handed < 200; handed += 1) {
    const there = await page.evaluate(({ want, n }) => { const s = window.showcase.info().shown; return s.frames > n && s.width === want.width && s.height === want.height; }, { want: next, n: before.shown.frames });
    if (there) break;
    try { await page.evaluate(() => window.frame()); } catch (e) { outcome = `STOPPED: ${String(e.message).split('\n')[0].slice(0, 200)}`; break; }
  }
  const after = await now().catch((e) => ({ line: `unread (${String(e.message).split('\n')[0].slice(0, 80)})`, fences: null, shown: {}, notice: null }));
  if (outcome !== 'draws on') stops += 1;
  say(`run ${run}: after the give-back and the larger window, ${handed} frame(s) handed: ${outcome}`);
  say(`run ${run}:   loading line ${after.line}; fences ${JSON.stringify(after.fences)}; shown.lost ${after.shown.lost}; notice ${JSON.stringify(after.notice)}`);
  say(`run ${run}:   the page said: ${JSON.stringify(said.map((l) => l.slice(0, 160)))}`);
  await context.close();
}
await browser.close();
await site.close();
say(`${stops} of ${times} run(s) STOPPED`);
process.exit(stops ? 1 : 0);
