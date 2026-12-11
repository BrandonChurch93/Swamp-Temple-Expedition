// A page proof by code of a silent world (the deputy's note n3798 of Dec 10, 2026, piece 4, a sound at a cue): the
// working build, served as a plain static site from a folder, opened in the workspace's own Chromium at the plain
// address. With no pack index in the repo and no pack at build time the page must ask for no sound file and say
// no error: the requests are counted and those under audio/ named. The page is only READ. Nothing is judged by
// eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-silent.mjs <folder of the built site> [width] [height]
// rc 0: every check held and the page said no error. rc 1: a check failed or the page said an error.
import fs from 'node:fs';
import path from 'node:path';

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
const audio = [];
page.on('request', (r) => { if (/\/audio\//.test(new URL(r.url()).pathname)) audio.push(r.url()); });
page.on('response', (r) => { seen.requests += 1; if (r.status() >= 400) { seen.bad.push(`${r.status()} ${r.url()}`); say('BAD ANSWER:', r.status(), r.url()); } });

const st = () => page.evaluate(() => {
  const s = window.showcase.state();
  const w = s.walker ?? (s.state && s.state.walker) ?? null;
  const notice = document.getElementById('notice');
  const keys = document.getElementById('keys');
  return { tick: s.tick, at: w?.table?.at, feet: w?.feet, notice: notice && !notice.hidden ? notice.textContent : null, keys: keys ? keys.textContent : null };
});
say(`the site: ${site.dir}, served at ${site.url} (the plain address)`);
await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 600000 });
await page.waitForFunction(() => window.showcase && window.showcase.ready, null, { timeout: 600000 });
const ready = await page.evaluate(() => window.showcase.ready.then((i) => `ready, mode ${i.mode}`, (e) => `failed: ${e}`));
say(ready);
check('the world came ready', ready.startsWith('ready'));
await page.waitForFunction(() => window.showcase.state().tick > 0, null, { timeout: 600000, polling: 50 });
const a = await st();
// Nothing pressed: the tick read once a second until it has gone on, for at most 60 s (in this workspace's
// software draw a frame right after ready can take many seconds, and a frame runs at most a few ticks).
const tA = Date.now();
let b = a;
for (let i = 0; i < 60 && b.tick <= a.tick; i += 1) { await sleep(1000); b = await st(); }
say(`nothing pressed: from tick ${a.tick} to tick ${b.tick} in ${((Date.now() - tA) / 1000).toFixed(1)} s`);
check('the ticks go on before the key, within 60 s', b.tick > a.tick, { ticks: b.tick - a.tick });
// W held: the walk is driven by a device for a while, so cues of his steps are set off where the walk has them.
await page.keyboard.down('KeyW');
await sleep(10000);
await page.keyboard.up('KeyW');
const c = await st();
const cues = await page.evaluate(() => { const e = window.showcase.events(); return Array.isArray(e.events) ? e.events.filter((x) => x.event && x.event.kind === 'cue').length : null; });
say(`W held 10 s: tick ${c.tick}, at ${c.at}; cues set off so far, by the page's own events(): ${JSON.stringify(cues)}`);
check('the page asked for no file under audio/', audio.length === 0, audio);
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(failed.length || seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
