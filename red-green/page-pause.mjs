// A page proof by code of the pause on one key (the deputy's note n3786 of Dec 10, 2026, piece 3): the working
// build, served as a plain static site from a folder, opened in the workspace's own Chromium at the plain address.
// The keys are real key presses of the browser. The page is never driven through window.showcase: it is only READ
// there (the tick, where the walker is) and in its own elements (the notice, the list of keys). Nothing is judged
// by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-pause.mjs <folder of the built site> [width] [height]
// rc 0: every check held and the page said no error. rc 1: a check failed or the page said an error.
import fs from 'node:fs';
import path from 'node:path';

const [dist, width = '640', height = '360'] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage } = await import(path.join(lib, 'browser.mjs'));
const words = (name) => new RegExp(`${name} = '([^']+)'`).exec(fs.readFileSync(path.resolve('src/capture/pause.ts'), 'utf8'))[1];
const [PAUSED_WORDS, PAUSE_LINE] = [words('PAUSED_WORDS'), words('PAUSE_LINE')];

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
check('the list of keys holds the pause\'s line', typeof a.keys === 'string' && a.keys.includes(PAUSE_LINE));
check('nothing is told before the key', a.notice === null, a.notice);
// Nothing pressed: the tick read once a second until it has gone on, for at most 60 s (in this workspace's
// software draw a frame right after ready can take many seconds, and a frame runs at most a few ticks).
const tA = Date.now();
let b = a;
for (let i = 0; i < 60 && b.tick <= a.tick; i += 1) { await sleep(1000); b = await st(); }
say(`nothing pressed: from tick ${a.tick} to tick ${b.tick} in ${((Date.now() - tA) / 1000).toFixed(1)} s`);
check('the ticks go on before the key, within 60 s', b.tick > a.tick, { ticks: b.tick - a.tick });

// P once: the walk is held.
await page.keyboard.press('KeyP');
await sleep(300);
const c = await st();
await sleep(6000);
const d = await st();
say(`P pressed: tick ${c.tick}; 6 s later tick ${d.tick}; the notice: ${JSON.stringify(d.notice)}`);
check('no tick runs while it holds', d.tick === c.tick, { ticks: d.tick - c.tick });
check('the page says it is held, in the words of src/capture/pause.ts', typeof d.notice === 'string' && d.notice.includes(PAUSED_WORDS), d.notice);
// W held under the pause: the walker stays where he is.
await page.keyboard.down('KeyW');
await sleep(3000);
await page.keyboard.up('KeyW');
const e = await st();
check('W held 3 s under the pause moves nothing: the same tick, the same feet', e.tick === c.tick && JSON.stringify(e.feet) === JSON.stringify(c.feet), { tick: e.tick, feet: e.feet });

// P again: the walk goes on from the tick it stood at.
await page.keyboard.press('KeyP');
await sleep(300);
const f = await st();
await sleep(4000);
const g = await st();
say(`P pressed again: tick ${f.tick} 0.3 s after; 4 s later tick ${g.tick}; the notice: ${JSON.stringify(g.notice)}`);
check('the ticks go on after the second press', g.tick > f.tick && f.tick >= c.tick, { ticks: g.tick - f.tick });
check('the time held is not made up: 0.3 s after the second press the tick is within 60 of where it stood', f.tick - c.tick <= 60, { ticks: f.tick - c.tick });
check('the words are taken away', g.notice === null, g.notice);
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(failed.length || seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
