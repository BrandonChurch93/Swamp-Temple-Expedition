// Where a frame's time goes (the deputy's note n3869 of Dec 10, 2026, 2): the working build with its names kept,
// served as a plain static site from a folder, opened in the workspace's own Chromium at the plain address. The
// build is not changed: the measuring is this harness's, laid over the page before its scripts run:
//   - every callback of requestAnimationFrame is timed (when it started, how long its script ran);
//   - every function of the WebGL2 context is timed by name (calls, milliseconds);
//   - the browser's own profiler (CDP Profiler, 1 ms samples) says in which functions of the page the script's
//     time was, by name.
// Second run (page-frame-time-2): beside the above, the browser's own count of processor seconds by process
// (CDP SystemInfo.getProcessInfo) before and after each stretch; and a stretch where the harness calls the
// context's own finish() each time the page turns to another drawing target and at each frame's end, and times
// it: finish() waits until the drawing side has done what was asked, so its wait is that target's drawing time.
// Third run (page-frame-time-3): the second run found that finish() does not wait in this browser (0.8 ms a
// frame). Here the wait is one pixel read back (readPixels, 1 x 1, in the target's own read format) each time
// the page turns to another drawing target or changes the viewport, and at each frame's end: reading a pixel
// cannot be answered until the drawing asked of that target is done. A read the browser refuses is counted.
// Fourth run (page-frame-time-4): the third run asked for the read format and type the wrong way round, so the
// half float targets refused the read and their drawing time fell to the next target that answered. Here the
// order is right (a refusal is tried once more as RGBA / FLOAT), the reads are on for 7 s before the stretch
// begins so that no frame in it carries work from before, and for each target the page's own call path at its
// first draw is kept, so each target has the name of the code that draws it.
// Two stretches: from ready, nothing pressed; then W held. The page is only READ through window.showcase.
// Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-frame-time.mjs <folder of the built site> [width] [height] [seconds idle] [seconds W]
// rc 0: the page said no error. rc 1: it said one.
import fs from 'node:fs';
import path from 'node:path';

const [dist, width = '640', height = '360', idleArg = '40', heldArg = '20'] = process.argv.slice(2);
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
  const F = (window.__ft = { frames: [], gl: {}, glNow: 0, glCalls: 0, finishOn: false, seg: {}, cur: { fb: 'screen', draws: 0, clears: 0 }, vp: '', ids: new WeakMap(), nextId: 1, ctx: null, finish: null, orig: {}, stacks: {}, fmt: new Map(), bufs: { 0x1401: new Uint8Array(16), 0x1406: new Float32Array(16), 0x140B: new Uint16Array(16), 0x8368: new Uint32Array(16) } });
  const DRAWS = new Set(['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements', 'blitFramebuffer']);
  const close = () => {
    const c = F.cur;
    if (!F.finishOn || !F.ctx || (c.draws === 0 && c.clears === 0)) return;
    const t0 = performance.now();
    const gl = F.ctx;
    let fmt = F.fmt.get(c.fb);
    if (!fmt) { fmt = [F.orig.getParameter.call(gl, 0x8B9A), F.orig.getParameter.call(gl, 0x8B9B)]; F.fmt.set(c.fb, fmt); }
    while (F.orig.getError.call(gl)) { /* emptied before the read, so a refusal below is the read's own */ }
    const buf = F.bufs[fmt[0]];
    if (buf) F.orig.readPixels.call(gl, 0, 0, 1, 1, fmt[1], fmt[0], buf); else F.orig.readPixels.call(gl, 0, 0, 1, 1, 0x1908, 0x1401, F.bufs[0x1401]);
    let refused = F.orig.getError.call(gl) ? 1 : 0;
    if (refused) { F.orig.readPixels.call(gl, 0, 0, 1, 1, 0x1908, 0x1406, F.bufs[0x1406]); refused = F.orig.getError.call(gl) ? 1 : 0; }
    const dt = performance.now() - t0;
    const k = c.fb + ' ' + F.vp + ' (read type 0x' + fmt[0].toString(16) + ')';
    const r = (F.seg[k] ??= { n: 0, ms: 0, draws: 0, clears: 0, refused: 0 });
    r.refused += refused;
    r.n += 1; r.ms += dt; r.draws += c.draws; r.clears += c.clears;
    c.draws = 0; c.clears = 0;
  };
  F.close = close;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((now) => {
    const t0 = performance.now();
    const [g0, c0] = [F.glNow, F.glCalls];
    try { return cb(now); } finally { close(); F.frames.push({ at: t0, ms: performance.now() - t0, gl: F.glNow - g0, calls: F.glCalls - c0 }); }
  });
  const proto = WebGL2RenderingContext.prototype;
  for (const name of Object.getOwnPropertyNames(proto)) {
    const d = Object.getOwnPropertyDescriptor(proto, name);
    if (!d || typeof d.value !== 'function') continue;
    const f = d.value;
    if (name === 'finish') F.finish = f;
    F.orig[name] = f;
    proto[name] = function (...a) {
      F.ctx = this;
      if (name === 'bindFramebuffer' && a[0] !== 0x8CA8) {
        let id = 'screen';
        if (a[1]) { id = F.ids.get(a[1]); if (!id) { id = 'target ' + F.nextId++; F.ids.set(a[1], id); } }
        if (id !== F.cur.fb) { close(); F.cur.fb = id; }
      } else if (name === 'viewport') { if (F.cur.draws || F.cur.clears) close(); F.vp = a[2] + 'x' + a[3]; }
      else if (DRAWS.has(name)) {
        if (F.finishOn && F.cur.draws === 0) {
          const k = F.cur.fb + ' ' + F.vp;
          if (!F.stacks[k]) F.stacks[k] = String(new Error().stack).split('\n').slice(2, 16).map((l) => l.trim().replace(/^at /, '').replace(/\(?https?:\/\/[^/]+\/(assets\/)?/, '(').replace(/-[A-Za-z0-9_]{8}\.js/, '')).join(' < ');
        }
        F.cur.draws += 1;
      }
      else if (name === 'clear') F.cur.clears += 1;
      const t0 = performance.now();
      try { return f.apply(this, a); } finally {
        const dt = performance.now() - t0;
        const r = (F.gl[name] ??= { n: 0, ms: 0 });
        r.n += 1; r.ms += dt; F.glNow += dt; F.glCalls += 1;
      }
    };
  }
});
const cdp = await page.context().newCDPSession(page);
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });

const st = () => page.evaluate(() => {
  const s = window.showcase.state();
  const w = s.walker ?? (s.state && s.state.walker) ?? null;
  return { tick: s.tick, at: w?.table?.at };
});
/** The harness's counters, taken and emptied. */
const take = () => page.evaluate(() => {
  const F = window.__ft;
  const out = { frames: F.frames, gl: F.gl, seg: F.seg };
  F.frames = []; F.gl = {}; F.seg = {};
  return out;
});
const r1 = (v) => Number(v.toFixed(1));
const bcdp = await browser.newBrowserCDPSession();
/** The browser's own count of processor seconds, by process. */
const cpu = async () => new Map((await bcdp.send('SystemInfo.getProcessInfo')).processInfo.map((x) => [`${x.type} ${x.id}`, x.cpuTime]));
/** The profile as a table: each function's own time and the time under it (counted once where it calls itself). */
function profileTable(profile) {
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const self = new Map();
  const dts = profile.timeDeltas;
  profile.samples.forEach((id, i) => self.set(id, (self.get(id) ?? 0) + (dts[i] ?? 0) / 1000));
  const key = (n) => `${n.callFrame.functionName || '(anonymous)'} [${(n.callFrame.url.split('/').pop() || '').replace(/-[A-Za-z0-9_]{8}\.js$/, '')}:${n.callFrame.lineNumber + 1}]`;
  const under = new Map();
  const walk = (n) => { let t = self.get(n.id) ?? 0; for (const c of n.children ?? []) t += walk(byId.get(c)); under.set(n.id, t); return t; };
  const root = profile.nodes[0];
  const whole = walk(root);
  const own = new Map(); const incl = new Map();
  const visit = (n, open) => {
    const k = key(n);
    own.set(k, (own.get(k) ?? 0) + (self.get(n.id) ?? 0));
    const first = !open.has(k);
    if (first) { incl.set(k, (incl.get(k) ?? 0) + under.get(n.id)); open.add(k); }
    for (const c of n.children ?? []) visit(byId.get(c), open);
    if (first) open.delete(k);
  };
  visit(root, new Set());
  const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
  return { whole, own: top(own, 22), under: top(incl, 40) };
}
/** One stretch: the profiler runs, the counters are emptied before and read after. */
async function stretch(name, seconds, during) {
  await take();
  const cpu0 = await cpu();
  const a = await st();
  const t0 = Date.now();
  await cdp.send('Profiler.start');
  await during(seconds);
  const { profile } = await cdp.send('Profiler.stop');
  const wall = (Date.now() - t0) / 1000;
  const b = await st();
  const got = await take();
  const cpu1 = await cpu();
  const f = got.frames;
  const sum = (k) => f.reduce((s, x) => s + x[k], 0);
  const gaps = f.slice(1).map((x, i) => x.at - f[i].at);
  say(`STRETCH ${name}: ${r1(wall)} s by the wall; tick ${a.tick} to ${b.tick} (${b.tick - a.tick} ticks), at ${b.at}`);
  say(`  frames (callbacks of requestAnimationFrame): ${f.length}; script inside them ${r1(sum('ms') / 1000)} s in all, ${f.length ? r1(sum('ms') / f.length) : 0} ms a frame, longest ${f.length ? r1(Math.max(...f.map((x) => x.ms))) : 0} ms; from one frame's start to the next ${gaps.length ? r1(gaps.reduce((s, x) => s + x, 0) / gaps.length) : 0} ms on average, longest ${gaps.length ? r1(Math.max(...gaps)) : 0} ms`);
  say(`  of the script inside frames, inside WebGL calls: ${r1(sum('gl') / 1000)} s in ${sum('calls')} calls (${f.length ? Math.round(sum('calls') / f.length) : 0} a frame)`);
  say(`  each frame, in order (script ms / of it WebGL ms / WebGL calls): ${f.slice(0, 40).map((x) => `${Math.round(x.ms)}/${Math.round(x.gl)}/${x.calls}`).join('  ')}${f.length > 40 ? '  ...' : ''}`);
  const gl = Object.entries(got.gl).sort((x, y) => y[1].ms - x[1].ms).slice(0, 12);
  say(`  WebGL by name, the most time first (ms, calls), frames and all else in the stretch: ${gl.map(([n, v]) => `${n} ${Math.round(v.ms)} ms in ${v.n}`).join('; ')}`);
  say(`  processor seconds in the stretch, by the browser's own count, by process: ${[...cpu1.entries()].map(([k, v]) => `${k} ${r1(v - (cpu0.get(k) ?? 0))} s`).join('; ')}`);
  const segs = Object.entries(got.seg).sort((x, y) => y[1].ms - x[1].ms);
  if (segs.length) {
    say(`  one pixel read back at each change of drawing target or viewport and at each frame's end, ${f.length} frames; the wait is the drawing side's time for that target (ms a frame / draws a frame / clears a frame / waits a frame / reads refused in all), the most first; in all ${r1(segs.reduce((s2, x) => s2 + x[1].ms, 0) / Math.max(1, f.length))} ms a frame:`);
    for (const [k, v] of segs.slice(0, 30)) say(`    drawn  ${String(Math.round(v.ms / Math.max(1, f.length))).padStart(6)} ms  ${String(Math.round(v.draws / Math.max(1, f.length))).padStart(5)} draws  ${String(r1(v.clears / Math.max(1, f.length))).padStart(5)} clears  ${String(r1(v.n / Math.max(1, f.length))).padStart(5)} waits  ${v.refused} refused  ${k}`);
  }
  const t = profileTable(profile);
  say(`  the profiler: ${r1(t.whole / 1000)} s sampled. Own time by function, the most first (ms):`);
  for (const [k, v] of t.own) say(`    own   ${String(Math.round(v)).padStart(7)}  ${k}`);
  say('  Time under a function, itself and all it calls, the most first (ms):');
  for (const [k, v] of t.under) say(`    under ${String(Math.round(v)).padStart(7)}  ${k}`);
}

say(`the site: ${site.dir}, served at ${site.url} (the plain address)`);
await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 600000 });
await page.waitForFunction(() => window.showcase && window.showcase.ready, null, { timeout: 600000 });
const ready = await page.evaluate(() => window.showcase.ready.then((i) => `ready, mode ${i.mode}, tier ${i.tier}`, (e) => `failed: ${e}`));
say(ready);
const before = await take();
say(`before ready: ${before.frames.length} frames, script inside them ${r1(before.frames.reduce((s, x) => s + x.ms, 0) / 1000)} s; WebGL by name: ${Object.entries(before.gl).sort((x, y) => y[1].ms - x[1].ms).slice(0, 8).map(([n, v]) => `${n} ${Math.round(v.ms)} ms in ${v.n}`).join('; ')}`);
await stretch(`A, from ready, nothing pressed, ${idleArg} s`, Number(idleArg), (s) => sleep(s * 1000));
await page.evaluate(() => { window.__ft.finishOn = true; });
await sleep(7000);
await stretch(`D, nothing pressed, one pixel read back at each change of target, ${heldArg} s`, Number(heldArg), async (s) => { await sleep(s * 1000); });
const stacks = await page.evaluate(() => { window.__ft.finishOn = false; return window.__ft.stacks; });
say('the page\'s own call path at the first draw into each target (the innermost first):');
for (const [k, v] of Object.entries(stacks)) say(`    path  ${k}: ${v}`);
const info = await page.evaluate(() => { const i = window.showcase.info(); return { mode: i.mode, tier: i.tier, width: i.width, height: i.height, shown: i.shown, keys: Object.keys(i) }; });
say(`the page's own info(): ${JSON.stringify(info).slice(0, 900)}`);
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(failed.length || seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
