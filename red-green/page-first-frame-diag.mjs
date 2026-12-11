import fs from 'node:fs';
import path from 'node:path';

// A measuring run (the deputy's note n3879 of Dec 10, 2026, 2): which of the display's frames after ready the
// drawing side is long over. The working build, served as a plain static site, opened in the workspace's own
// Chromium at the plain address. The build is not changed; the measuring is this harness's, laid over the page
// before its scripts run:
//   - each of the display's frames (a new time handed to the callbacks of requestAnimationFrame): when it came,
//     how long its script ran, and what it asked of WebGL (calls, draws, uploads of pictures and of buffers,
//     programs linked);
//   - after the last callback of each frame the harness lays a fence of its own on the page's context, and asks
//     every 200 ms and at each frame whether it is passed: when a fence is passed, everything asked up to the
//     end of that frame is drawn through;
//   - when the loading line goes.
// The page is only READ through window.showcase. Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-first-frame-diag.mjs <folder of the built site> [width] [height] [seconds after ready]
// rc 0: the page said no error. rc 1: it said one.
const [dist, width = '640', height = '360', secondsArg = '100'] = process.argv.slice(2);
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
  const F = (window.__fd = { frames: [], cur: null, last: -1, readyAt: null, frameAtReady: null, goneAt: null, frameAtGone: null, fences: [], gl: null, orig: {} });
  const UP = new Set(['texSubImage2D', 'texImage2D', 'texSubImage3D', 'texImage3D', 'compressedTexImage2D', 'compressedTexSubImage2D', 'texStorage2D', 'texStorage3D']);
  const DRAW = new Set(['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']);
  const proto = WebGL2RenderingContext.prototype;
  for (const name of Object.getOwnPropertyNames(proto)) {
    const d = Object.getOwnPropertyDescriptor(proto, name);
    if (!d || typeof d.value !== 'function') continue;
    const f = d.value;
    F.orig[name] = f;
    proto[name] = function (...a) {
      F.gl = this;
      const c = F.cur;
      if (c) {
        c.calls += 1;
        if (DRAW.has(name)) c.draws += 1;
        else if (UP.has(name)) c.pictures += 1;
        else if (name === 'bufferData' || name === 'bufferSubData') c.buffers += 1;
        else if (name === 'linkProgram') c.programs += 1;
      }
      return f.apply(this, a);
    };
  }
  const poll = () => {
    const gl = F.gl;
    if (!gl) return;
    for (const x of F.fences) {
      if (x.passedAt !== null || !x.fence) continue;
      if (F.orig.getSyncParameter.call(gl, x.fence, 0x9114) === 0x9119) { x.passedAt = performance.now(); x.passedAtFrame = F.frames.length; F.orig.deleteSync.call(gl, x.fence); x.fence = null; }
    }
  };
  setInterval(poll, 200);
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((now) => {
    if (now !== F.last) {
      F.last = now;
      poll();
      F.cur = { at: performance.now(), script: 0, calls: 0, draws: 0, pictures: 0, buffers: 0, programs: 0, passedBefore: F.fences.length ? F.fences[F.fences.length - 1].passedAt !== null : null };
      F.frames.push(F.cur);
    }
    const c = F.cur;
    const t0 = performance.now();
    try { return cb(now); } finally {
      c.script += performance.now() - t0;
      // The fence of this frame is the one laid after its last callback: an earlier one of the same frame is given back.
      const gl = F.gl;
      if (gl && c.calls > 0) {
        const n = F.frames.length;
        const lastFence = F.fences[F.fences.length - 1];
        if (lastFence && lastFence.frame === n && lastFence.fence) { F.orig.deleteSync.call(gl, lastFence.fence); F.fences.pop(); }
        F.fences.push({ frame: n, laidAt: performance.now(), fence: F.orig.fenceSync.call(gl, 0x9117, 0), passedAt: null, passedAtFrame: null });
        F.orig.flush.call(gl);
      }
    }
  });
  const note = () => { if (F.readyAt === null) { F.readyAt = performance.now(); F.frameAtReady = F.frames.length; } };
  let held;
  Object.defineProperty(window, 'showcase', { configurable: true, enumerable: true, get: () => held, set: (v) => {
    held = v;
    if (!v || typeof v !== 'object') return;
    let r = v.ready;
    if (r && r.then) r.then(note, note);
    Object.defineProperty(v, 'ready', { configurable: true, enumerable: true, get: () => r, set: (q) => { r = q; if (q && q.then) q.then(note, note); } });
  } });
  const watch = () => {
    const el = document.getElementById('loading');
    if (!el) return;
    new MutationObserver(() => { if (el.hidden && F.goneAt === null) { F.goneAt = performance.now(); F.frameAtGone = F.frames.length; } }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
});

say(`the site: ${site.dir}, served at ${site.url} (the plain address)`);
await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 600000 });
await page.waitForFunction(() => window.__fd && window.__fd.readyAt !== null, null, { timeout: 600000, polling: 500 });
say('the world is ready (noted inside the page in the turn it was told)');
await sleep(Number(secondsArg) * 1000);
const got = await page.evaluate(() => {
  const F = window.__fd;
  return { readyAt: F.readyAt, frameAtReady: F.frameAtReady, goneAt: F.goneAt, frameAtGone: F.frameAtGone, frames: F.frames, fences: F.fences.map((x) => ({ frame: x.frame, laidAt: x.laidAt, passedAt: x.passedAt, passedAtFrame: x.passedAtFrame })), tick: window.showcase.state().tick };
});
const ms = (t) => (t === null || t === undefined ? '   not yet' : String(Math.round(t - got.readyAt)).padStart(8));
say(`ready was told after the display's frame ${got.frameAtReady}; the loading line went ${got.goneAt === null ? 'NOT' : `${Math.round(got.goneAt - got.readyAt)} ms after ready, in frame ${got.frameAtGone}`}; ${got.frames.length} frames in all; tick ${got.tick}`);
say('each of the display\'s frames (all times in ms after ready): frame / came / script ms / WebGL calls / draws / pictures up / buffers up / programs / its fence passed / in frame / waited ms for that / the fence before it passed when it came');
const fenceOf = new Map(got.fences.map((x) => [x.frame, x]));
got.frames.forEach((f, i) => {
  const n = i + 1;
  if (n < got.frameAtReady - 12 || n > got.frameAtReady + 14) return;
  const x = fenceOf.get(n);
  say(`  frame ${String(n).padStart(3)}${n === got.frameAtReady + 1 ? ' R' : '  '}${n === got.frameAtGone ? 'L' : ' '} ${ms(f.at)} ${String(Math.round(f.script)).padStart(6)} ${String(f.calls).padStart(7)} ${String(f.draws).padStart(6)} ${String(f.pictures).padStart(5)} ${String(f.buffers).padStart(6)} ${String(f.programs).padStart(4)}  ${x ? ms(x.passedAt) : '  no fence'} ${x && x.passedAtFrame !== null ? String(x.passedAtFrame).padStart(4) : '   -'} ${x && x.passedAt !== null ? String(Math.round(x.passedAt - x.laidAt)).padStart(7) : '      -'}  ${f.passedBefore === null ? '-' : f.passedBefore ? 'yes' : 'NO'}`);
});
say('(R: the first frame after ready. L: the frame the loading line went in.)');
const steady = got.frames.slice(got.frameAtReady + 6);
const yes = steady.filter((f) => f.passedBefore === true).length;
say(`from the 7th frame after ready on: ${steady.length} frames, the fence of the frame before was passed when the frame came in ${yes} of them`);
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
await browser.close();
await site.close();
process.exit(seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
