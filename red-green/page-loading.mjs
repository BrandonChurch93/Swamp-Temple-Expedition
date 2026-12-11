// A page proof by code (the deputy's note n3818 of Dec 10, 2026, 3c): the working build, served as a plain
// static site from a folder, opened in the workspace's own Chromium. One thing is read: the loading line
// (shown from the first paint until the world is ready, gone after). The page is never driven
// through window.showcase: it is only READ there. Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-loading.mjs <folder of the built site> [width] [height]
// rc 0: every check held and the page said no error. rc 1: a check failed or the page said an error.
import fs from 'node:fs';
import path from 'node:path';

const [dist, width = '640', height = '360'] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage } = await import(path.join(lib, 'browser.mjs'));
const LOADING_WORDS = /LOADING_WORDS = '([^']+)'/.exec(fs.readFileSync(path.resolve('src/capture/loading.ts'), 'utf8'))[1];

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

/** The loading line as the page has it now, and whether the world said it is ready. */
const line = () => page.evaluate(() => {
  const el = document.getElementById('loading');
  if (!el) return { there: false };
  const box = el.getBoundingClientRect();
  const w = window;
  if (w.showcase && w.showcase.ready && !w.__watched) { w.__watched = true; w.showcase.ready.then(() => { w.__ready = true; }, () => { w.__ready = 'failed'; }); }
  return { there: true, ready: w.__ready ?? false, hidden: el.hidden, display: getComputedStyle(el).display, height: Math.round(box.height), width: Math.round(box.width), text: el.textContent };
});
const shown = (l) => l.there && !l.hidden && l.display !== 'none' && l.height > 0 && l.width > 0;
const st = () => page.evaluate(() => {
  const s = window.showcase.state();
  const w = s.walker ?? (s.state && s.state.walker) ?? null;
  return { tick: s.tick, at: w?.table?.at, feet: w?.feet, yaw: w ? w.rig.yawDeg : null };
});

say(`the site: ${site.dir}, served at ${site.url} (the plain address)`);
const start = Date.now();
const since = () => Number(((Date.now() - start) / 1000).toFixed(2));
await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 600000 });
const first = await line();
say(`dom content loaded after ${since()} s; the line: ${JSON.stringify(first)}`);
check('the line is shown at the first reading, before the world is ready', shown(first) && first.ready === false);
check('the line holds the stand-in sentence of src/capture/loading.ts', first.text === LOADING_WORDS, first.text);

// Until the world is ready: the line at every reading.
const before = [];
let after = null;
for (;;) {
  const l = await line();
  if (l.ready !== false) { after = l; break; }
  before.push(shown(l));
  if (since() > 900) break;
  await sleep(2000);
}
say(`the world said ready after ${since()} s (${JSON.stringify(after && after.ready)}); readings before it: ${before.length}, of which the line was shown in ${before.filter(Boolean).length}`);
check('the world came ready', after !== null && after.ready === true);
check('the line was shown at every reading before ready', before.length > 0 && before.every(Boolean), { readings: before.length });
await sleep(500);
const gone = await line();
check('the line is gone after ready', gone.there && !shown(gone) && gone.hidden === true && gone.display === 'none', gone);
await sleep(3000);
const still = await line();
check('the line stays gone', !shown(still), { hidden: still.hidden, display: still.display });

say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(failed.length || seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
