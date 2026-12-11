// A page proof by code of the proofs' switch for the ticks of one drawn frame (the deputy's note n3887 of
// Dec 10, 2026, 1): the built site, a top page, three loads: the plain address; the same with ?catchup=150; and
// ?mode=capture&catchup=150. In each the page's info() is read; in the two live ones the tick of the state is
// noted inside the page at each of the display's frames after ready, and the most ticks one frame ran is taken.
// The state and info() are only READ. Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-catch-up.mjs <folder of the built site> [width] [height] [frames after ready]
// rc 0: every check held and the pages said no error. rc 1: a check failed or a page said an error.
import path from 'node:path';

const [dist, width = '160', height = '90', framesArg = '10'] = process.argv.slice(2);
const FRAMES = Number(framesArg);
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
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless; page ${width} x ${height}; the site ${dist} at ${site.url}`);
const totals = { consoleErrors: 0, pageErrors: 0, failedRequests: 0, bad: 0 };

/** One load of the page at `query`: info(), the notes of the console that name the switch, and, where `frames` is asked, the ticks each frame after ready ran. */
const load = async (query, frames) => {
  const { page, context } = await openPage(browser, { width: Number(width), height: Number(height) });
  const notes = [];
  page.on('console', (m) => {
    if (m.type() === 'error') { totals.consoleErrors += 1; say('CONSOLE ERROR:', m.text().slice(0, 300)); }
    else if (/catchup/.test(m.text())) notes.push(m.text());
  });
  page.on('pageerror', (e) => { totals.pageErrors += 1; say('PAGE ERROR:', String(e && e.stack).slice(0, 400)); });
  page.on('requestfailed', (r) => { totals.failedRequests += 1; say('REQUEST FAILED:', r.url(), r.failure()?.errorText); });
  page.on('response', (r) => { if (r.status() >= 400) { totals.bad += 1; say('BAD ANSWER:', r.status(), r.url()); } });
  // Inside the page: at each new frame of the display, the tick of the state as it stands, once the world is ready.
  await page.addInitScript(() => {
    window.__ticks = [];
    let last = -1;
    const each = (t) => {
      if (t !== last) {
        last = t;
        const s = window.showcase;
        if (s && window.__ready && typeof s.state === 'function') { try { window.__ticks.push(s.state().tick); } catch { window.__ticks.push(null); } }
      }
      requestAnimationFrame(each);
    };
    requestAnimationFrame(each);
  });
  const from = Date.now();
  await page.goto(`${site.url}${query}`, { waitUntil: 'load', timeout: 600000 });
  await page.waitForFunction(() => window.showcase && window.showcase.ready, null, { timeout: 600000 });
  const ready = await page.evaluate(() => window.showcase.ready.then((i) => { window.__ready = true; return `ready, mode ${i.mode}`; }, (e) => `failed: ${e}`));
  say(`${query || '(the plain address)'}: ${ready} after ${((Date.now() - from) / 1000).toFixed(1)} s`);
  let ticks = [];
  if (frames > 0) {
    for (let i = 0; i < 3000; i += 1) {
      await sleep(500);
      ticks = await page.evaluate(() => window.__ticks.slice());
      if (ticks.length >= frames + 1) break;
    }
  }
  const info = await page.evaluate(() => { const i = window.showcase.info(); return { mode: i.mode, tickHz: i.tickHz, catchUp: i.catchUp ?? null }; });
  page.removeAllListeners('requestfailed');
  await context.close();
  const ran = ticks.slice(1).map((t, k) => t - ticks[k]);
  say(`${query || '(the plain address)'}: info().catchUp ${JSON.stringify(info.catchUp)}; mode ${info.mode}; the notes that name the switch: ${JSON.stringify(notes)}`);
  if (frames > 0) say(`${query || '(the plain address)'}: the tick at each of the display's frames after ready: ${JSON.stringify(ticks)}; ticks run from frame to frame: ${JSON.stringify(ran)}`);
  return { info, notes, ticks, ran, ready };
};

const plain = await load('', FRAMES);
check('the plain address: the world came ready', plain.ready.startsWith('ready'));
check('the plain address: info() names the most as the config\'s 4, not lifted, nothing asked', JSON.stringify(plain.info.catchUp) === JSON.stringify({ word: 'catchup', most: 4, configured: 4, lifted: false, asked: null }), plain.info.catchUp);
check('the plain address: no frame ran more than 4 ticks, and the ticks went on', plain.ran.length >= FRAMES && Math.max(...plain.ran) <= 4 && plain.ran.some((n) => n > 0), { most: Math.max(...plain.ran), frames: plain.ran.length });
check('the plain address: the console says nothing of the switch', plain.notes.length === 0, plain.notes);

const lifted = await load('?catchup=150', FRAMES);
check('?catchup=150: the world came ready', lifted.ready.startsWith('ready'));
check('?catchup=150: info() names the most as 150, lifted, as asked', JSON.stringify(lifted.info.catchUp) === JSON.stringify({ word: 'catchup', most: 150, configured: 4, lifted: true, asked: '150' }), lifted.info.catchUp);
check('?catchup=150: a frame ran more than 4 ticks, and none more than 150', lifted.ran.length >= FRAMES && Math.max(...lifted.ran) > 4 && Math.max(...lifted.ran) <= 150, { most: Math.max(...lifted.ran), frames: lifted.ran.length });
check('?catchup=150: the console says once that it is lifted, for proofs only', lifted.notes.length === 1 && /lifts the most ticks of one drawn frame from 4 to 150 for this load\. It is for proofs only/.test(lifted.notes[0]), lifted.notes);

const capture = await load('?mode=capture&catchup=150', 0);
check('?mode=capture&catchup=150: the page came ready in capture', capture.ready === 'ready, mode capture', capture.ready);
check('?mode=capture&catchup=150: info() names the most as the config\'s 4, not lifted, 150 asked', JSON.stringify(capture.info.catchUp) === JSON.stringify({ word: 'catchup', most: 4, configured: 4, lifted: false, asked: '150' }), capture.info.catchUp);
check('?mode=capture&catchup=150: the console says once that it is ignored', capture.notes.length === 1 && /is ignored/.test(capture.notes[0]), capture.notes);

say(`TOTALS: console errors ${totals.consoleErrors}, page errors ${totals.pageErrors}, failed requests ${totals.failedRequests}, answers of 400 or more ${totals.bad}`);
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close?.();
process.exit(failed.length || totals.consoleErrors || totals.pageErrors || totals.failedRequests || totals.bad ? 1 : 0);
