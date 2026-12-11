// Where a frame's time goes (the deputy's note n3869 of Dec 10, 2026, 2): the working build with its names kept,
// served as a plain static site from a folder, opened in the workspace's own Chromium at the plain address. The
// build is not changed: the measuring is this harness's, laid over the page before its scripts run:
//   - every callback of requestAnimationFrame is timed (when it started, how long its script ran);
//   - every function of the WebGL2 context is timed by name (calls, milliseconds);
//   - the browser's own profiler (CDP Profiler, 1 ms samples) says in which functions of the page the script's
//     time was, by name.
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
  const F = (window.__ft = { frames: [], gl: {}, glNow: 0, glCalls: 0 });
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((now) => {
    const t0 = performance.now();
    const [g0, c0] = [F.glNow, F.glCalls];
    try { return cb(now); } finally { F.frames.push({ at: t0, ms: performance.now() - t0, gl: F.glNow - g0, calls: F.glCalls - c0 }); }
  });
  const proto = WebGL2RenderingContext.prototype;
  for (const name of Object.getOwnPropertyNames(proto)) {
    const d = Object.getOwnPropertyDescriptor(proto, name);
    if (!d || typeof d.value !== 'function') continue;
    const f = d.value;
    proto[name] = function (...a) {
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
  const out = { frames: F.frames, gl: F.gl };
  F.frames = []; F.gl = {};
  return out;
});
const r1 = (v) => Number(v.toFixed(1));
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
  const a = await st();
  const t0 = Date.now();
  await cdp.send('Profiler.start');
  await during(seconds);
  const { profile } = await cdp.send('Profiler.stop');
  const wall = (Date.now() - t0) / 1000;
  const b = await st();
  const got = await take();
  const f = got.frames;
  const sum = (k) => f.reduce((s, x) => s + x[k], 0);
  const gaps = f.slice(1).map((x, i) => x.at - f[i].at);
  say(`STRETCH ${name}: ${r1(wall)} s by the wall; tick ${a.tick} to ${b.tick} (${b.tick - a.tick} ticks), at ${b.at}`);
  say(`  frames (callbacks of requestAnimationFrame): ${f.length}; script inside them ${r1(sum('ms') / 1000)} s in all, ${f.length ? r1(sum('ms') / f.length) : 0} ms a frame, longest ${f.length ? r1(Math.max(...f.map((x) => x.ms))) : 0} ms; from one frame's start to the next ${gaps.length ? r1(gaps.reduce((s, x) => s + x, 0) / gaps.length) : 0} ms on average, longest ${gaps.length ? r1(Math.max(...gaps)) : 0} ms`);
  say(`  of the script inside frames, inside WebGL calls: ${r1(sum('gl') / 1000)} s in ${sum('calls')} calls (${f.length ? Math.round(sum('calls') / f.length) : 0} a frame)`);
  say(`  each frame, in order (script ms / of it WebGL ms / WebGL calls): ${f.slice(0, 40).map((x) => `${Math.round(x.ms)}/${Math.round(x.gl)}/${x.calls}`).join('  ')}${f.length > 40 ? '  ...' : ''}`);
  const gl = Object.entries(got.gl).sort((x, y) => y[1].ms - x[1].ms).slice(0, 12);
  say(`  WebGL by name, the most time first (ms, calls), frames and all else in the stretch: ${gl.map(([n, v]) => `${n} ${Math.round(v.ms)} ms in ${v.n}`).join('; ')}`);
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
await stretch(`B, W held, ${heldArg} s`, Number(heldArg), async (s) => { await page.keyboard.down('KeyW'); await sleep(s * 1000); await page.keyboard.up('KeyW'); });
const info = await page.evaluate(() => { const i = window.showcase.info(); return { mode: i.mode, tier: i.tier, width: i.width, height: i.height, shown: i.shown, keys: Object.keys(i) }; });
say(`the page's own info(): ${JSON.stringify(info).slice(0, 900)}`);
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(failed.length || seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
