import fs from 'node:fs';
import path from 'node:path';

// A page proof by code (the deputy's note n3879 of Dec 10, 2026, 2): the working build, served as a plain static
// site from a folder, opened in the workspace's own Chromium at the plain address. One thing is read: when the
// loading line goes. It must still stand when the world is ready, and go with a frame the display hands the
// page after that, at which the drawing side has caught up: at the line's going the harness reads one pixel back
// from the canvas (a read cannot be answered before the drawing asked so far is done) and times that wait, and
// it lists when each of the display's frames came after ready, so that a long stand after the line went shows. The measuring is this harness's, laid over the page before its scripts run: it counts
// the display's frames (the distinct times requestAnimationFrame hands its callbacks) and notes, by the page's
// own MutationObserver, at which count the line's `hidden` came. The page is only READ through window.showcase.
// Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-first-frame.mjs <folder of the built site> [width] [height]
// rc 0: every check held and the page said no error. rc 1: a check failed or the page said an error.
const [dist, width = '640', height = '360'] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage } = await import(path.join(lib, 'browser.mjs'));
const t0 = Date.now();
const say = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(2)} s]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const failed = [];
const check = (name, ok, got) => { say(`${ok ? 'HELD  ' : 'FAILED'} ${name}${got === undefined ? '' : `: ${JSON.stringify(got)}`}`); if (!ok) failed.push(name); };

const site = await serveDist({ dir: dist });
const { browser, build, kind } = await launchBrowser({ kind: 'full' });
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless; page ${width} x ${height}`);
const { page } = await openPage(browser, { width: Number(width), height: Number(height) });
const seen = { consoleErrors: [], consoleWarnings: [], pageErrors: [], failed: [], bad: [], requests: 0 };
page.on('console', (m) => {
  if (m.type() === 'error') { seen.consoleErrors.push(m.text()); say('CONSOLE ERROR:', m.text().slice(0, 400)); }
  else if (m.type() === 'warning') seen.consoleWarnings.push(m.text());
});
page.on('pageerror', (e) => { seen.pageErrors.push(String(e && e.message)); say('PAGE ERROR:', String(e && e.stack).slice(0, 600)); });
page.on('requestfailed', (r) => { seen.failed.push(r.url()); say('REQUEST FAILED:', r.url(), r.failure()?.errorText); });
page.on('response', (r) => { seen.requests += 1; if (r.status() >= 400) { seen.bad.push(`${r.status()} ${r.url()}`); say('BAD ANSWER:', r.status(), r.url()); } });

await page.addInitScript(() => {
  const F = (window.__ff = { frames: 0, last: -1, callbacks: 0, readyAt: null, framesAtReady: null, hiddenAtReady: null, goneAt: null, framesAtGone: null, t0: performance.now(), after: [], goneBeforeReady: null });
  // The turn in which the world is ready, noted inside the page in that same turn and before the page's own
  // start hears of it: the harness hooks the promise the moment the engine lays it on window.showcase.
  const note = () => {
    if (F.readyAt !== null) return;
    F.readyAt = performance.now(); F.framesAtReady = F.frames;
    const el = document.getElementById('loading');
    F.hiddenAtReady = el ? el.hidden : null;
    F.goneBeforeReady = F.goneAt !== null;
  };
  let held;
  Object.defineProperty(window, 'showcase', { configurable: true, enumerable: true, get: () => held, set: (v) => {
    held = v;
    if (!v || typeof v !== 'object') return;
    let r = v.ready;
    if (r && r.then) r.then(note, note);
    Object.defineProperty(v, 'ready', { configurable: true, enumerable: true, get: () => r, set: (q) => { r = q; if (q && q.then) q.then(note, note); } });
  } });
  const raf = window.requestAnimationFrame.bind(window);
  // The display's frames: every callback of one frame is handed the same time, so a new time is a new frame.
  window.requestAnimationFrame = (cb) => raf((now) => {
    F.callbacks += 1;
    if (now !== F.last) { F.last = now; F.frames += 1; if (F.readyAt !== null && F.after.length < 40) F.after.push(Math.round(performance.now() - F.readyAt)); }
    return cb(now);
  });
  const watch = () => {
    const el = document.getElementById('loading');
    if (!el) { F.noLine = true; return; }
    F.hiddenAtFirst = el.hidden;
    new MutationObserver(() => {
      if (el.hidden && F.goneAt === null) {
        F.goneAt = performance.now(); F.framesAtGone = F.frames; F.readyKnownAtGone = F.readyAt !== null;
        // One pixel read back from the canvas, timed: how far behind the drawing side is at the line's going.
        try {
          const gl = document.getElementById('view').getContext('webgl2');
          const t0 = performance.now();
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
          F.waitAtGone = performance.now() - t0;
          F.errorAtGone = gl.getError();
        } catch (e) { F.waitAtGone = null; F.errorAtGone = String(e); }
      }
    }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
});

say(`the site: ${site.dir}, served at ${site.url} (the plain address)`);
await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 600000 });
await page.waitForFunction(() => window.showcase && window.showcase.ready, null, { timeout: 600000 });
// What the page says at the turn in which the world is ready: noted inside the page, in that same turn.
const atReady = await page.evaluate(() => window.showcase.ready.then((i) => {
  const F = window.__ff;
  return { mode: i.mode, framesAtReady: F.framesAtReady, framesNow: F.frames, hidden: F.hiddenAtReady, goneAlready: F.goneBeforeReady, shownAtFirst: F.hiddenAtFirst === false, heardAfterMs: Math.round(performance.now() - F.readyAt) };
}, (e) => ({ failed: String(e) })));
say(`ready: ${JSON.stringify(atReady)}`);
check('the world is ready on the plain address, mode live', atReady.mode === 'live', atReady);
check('the line stood in the page before the scripts, not hidden', atReady.shownAtFirst === true);
check('at the turn the world is ready the line still stands', atReady.hidden === false && atReady.goneAlready === false, { hidden: atReady.hidden });

// Until the line goes, at most 180 s; every 5 s one line of what the page says.
let gone = null;
for (let i = 0; i < 360 && !gone; i += 1) {
  if (i === 0) { const first = await page.evaluate(() => { const F = window.__ff; return { goneAt: F.goneAt, framesAtGone: F.framesAtGone, readyAt: F.readyAt, framesAtReady: F.framesAtReady, waitAtGone: F.waitAtGone, errorAtGone: F.errorAtGone }; }); if (first.goneAt !== null) { gone = first; break; } }
  await sleep(500);
  const now = await page.evaluate(() => { const F = window.__ff; const el = document.getElementById('loading'); return { frames: F.frames, hidden: el ? el.hidden : null, goneAt: F.goneAt, framesAtGone: F.framesAtGone, readyAt: F.readyAt, framesAtReady: F.framesAtReady, waitAtGone: F.waitAtGone, errorAtGone: F.errorAtGone, tick: window.showcase.state().tick }; });
  if (i % 10 === 9 || now.goneAt !== null) say(`  ${((i + 1) / 2).toFixed(1)} s after ready: line ${now.hidden ? 'gone' : 'stands'}, the display's frames since ready ${now.frames - now.framesAtReady}, tick ${now.tick}`);
  if (now.goneAt !== null) gone = now;
}
check('the line goes', gone !== null);
if (gone) {
  const after = (gone.goneAt - gone.readyAt) / 1000;
  say(`the line went ${after.toFixed(2)} s after ready, at the display's frame ${gone.framesAtGone}; at ready the count stood at ${gone.framesAtReady}`);
  check('the line goes with a frame the display hands out after ready, not before', gone.framesAtGone > gone.framesAtReady, { atReady: gone.framesAtReady, atGone: gone.framesAtGone });
  say(`one pixel read back at the line's going waited ${gone.waitAtGone === null || gone.waitAtGone === undefined ? 'UNKNOWN' : Math.round(gone.waitAtGone) + ' ms'} (the context's error after it: ${gone.errorAtGone})`);
  check('at the line\'s going the drawing side is not far behind: one pixel read back waits less than 6 s (a steady frame is 2.2 s)', typeof gone.waitAtGone === 'number' && gone.waitAtGone < 6000, gone.waitAtGone);
  const el = await page.evaluate(() => { const e = document.getElementById('loading'); const b = e.getBoundingClientRect(); return { hidden: e.hidden, display: getComputedStyle(e).display, w: b.width, h: b.height }; });
  check('gone, it takes no room in the page', el.hidden === true && el.display === 'none' && el.w === 0 && el.h === 0, el);
}
// What the display did after ready, for 60 s more: when each of its frames came (ms after ready), read without
// a call into the engine, so that the reading itself waits on nothing.
await sleep(60000);
const after = await page.evaluate(() => { const F = window.__ff; return { after: F.after, frames: F.frames - F.framesAtReady, tick: window.showcase.state().tick }; });
say(`the display's frames after ready, ms after it, in order: ${after.after.join(' ')}; ${after.frames} in all so far; tick ${after.tick}`);
const gaps = after.after.map((x, i) => x - (i ? after.after[i - 1] : 0));
say(`the longest wait between two of them: ${Math.max(0, ...gaps)} ms, before the frame number ${gaps.indexOf(Math.max(0, ...gaps)) + 1} after ready`);
if (gone) {
  const goneMs = gone.goneAt - gone.readyAt;
  const later = after.after.filter((x) => x > goneMs + 1);
  const waits = later.map((x, i) => x - (i ? later[i - 1] : goneMs));
  const sorted = [...waits].sort((a, b) => a - b);
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
  say(`after the line went (${Math.round(goneMs)} ms after ready): ${later.length} frames, the waits between them ${waits.map((x) => Math.round(x)).join(' ')}; median ${Math.round(median)} ms, longest ${Math.round(Math.max(0, ...waits))} ms`);
  check('after the line went the page does not stand long: no wait between two of the display\'s frames is over 3 times the median', later.length >= 5 && Math.max(0, ...waits) <= 3 * median, { frames: later.length, median: Math.round(median), longest: Math.round(Math.max(0, ...waits)) });
}
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(failed.length || seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
