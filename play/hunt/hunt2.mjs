// Near's hunt, n4209 steps 2 and 3: the built page at the plain address in a window of the platform's height, sampled
// every half second through a slowed load and once after it ends. Each sample: the elements under five points across
// the canvas at row 720, #flash, the document's and the window's heights, the canvas's box and buffer, the ratio, and
// a capture read as numbers in memory (never written, never opened): per row from 600 to the foot, the share of
// pixels with all three channels at or above 240. Slowed by the browser's own network limit (CDP
// Network.emulateNetworkConditions). A candidate may be hidden before the page's scripts run (step 3).
//   node hunt2.mjs <out.json> <folder> <height> <down bytes/s> <latency ms> [hide: a CSS rule added to the page] [kind: shell|full]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { launchBrowser, openPage } from '../../../../tools/lib/browser.mjs';
import { serveDist } from '../../../../tools/lib/serve.mjs';
const require = createRequire(import.meta.url);
const { PNG } = require('/home/user/workspace/ste/node_modules/playwright-core/lib/utilsBundle.js');
const [OUT, DIR, HEIGHT, DOWN, LATENCY, HIDE = '', KIND = 'shell'] = process.argv.slice(2);
const [W, H] = [1280, Number(HEIGHT)];
const WHITE = 240, FROM = 600, ROW = 720, BAND = [694, 746], EVERY = 500, MOST_MS = 600000;
const server = await serveDist({ dir: DIR });
const { browser } = await launchBrowser({ kind: KIND });
const { context, page } = await openPage(browser, { width: W, height: H });
context.setDefaultTimeout(300000);
const said = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: Number(LATENCY), downloadThroughput: Number(DOWN), uploadThroughput: Number(DOWN) });
if (HIDE) await context.addInitScript((rule) => { const add = () => { const s = document.createElement('style'); s.textContent = rule; (document.head ?? document.documentElement).appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); }, HIDE);
const out = { who: 'scenes_near_builder', built: DIR, browser: KIND, window: [W, H], slowedBy: `the browser's own network limit (CDP Network.emulateNetworkConditions): ${DOWN} bytes a second down, ${LATENCY} ms latency`, hidden: HIDE || null, white: `all three channels >= ${WHITE}`, rowsFrom: FROM, samples: [], wholePage: [] };
const save = () => writeFileSync(OUT, JSON.stringify(out));

const facts = (row) => {
  const r2 = (v) => Math.round(v * 100) / 100;
  const box = (e) => { const b = e.getBoundingClientRect(); return [r2(b.left), r2(b.top), r2(b.right), r2(b.bottom)]; };
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '');
  const iw = window.innerWidth, ih = window.innerHeight;
  const xs = [0.05, 0.275, 0.5, 0.725, 0.95].map((f) => Math.round(f * iw));
  const under = xs.map((x) => document.elementsFromPoint(x, row).map(name).join(' < '));
  const de = document.documentElement;
  const one = (id) => { const e = document.getElementById(id); if (!e) return null; const cs = getComputedStyle(e); return { shown: cs.display !== 'none' && cs.visibility !== 'hidden', box: box(e), opacity: cs.opacity, background: cs.backgroundColor, text: ['loading', 'hint', 'notice'].includes(id) ? e.textContent.slice(0, 120) : undefined }; };
  const view = document.getElementById('view');
  let show = null;
  try { if (window.showcase) { const i = window.showcase.info(); show = { mode: i.mode, frames: i.shown.frames, size: [i.shown.width, i.shown.height] }; } } catch (e) { show = { fault: String(e.message).slice(0, 100) }; }
  // Every element that is shown and crosses the rows of the band, with what it is painted with.
  const crossing = [];
  for (const e of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const b = e.getBoundingClientRect(); if (!(b.width > 0) || !(b.height > 0) || b.bottom <= 694 || b.top >= 746) continue;
    crossing.push(`${name(e)} [${box(e).join(', ')}] ${cs.backgroundColor} opacity ${cs.opacity}`);
  }
  return {
    readyState: document.readyState, window: [iw, ih], scroll: [de.scrollWidth, de.scrollHeight], client: [de.clientWidth, de.clientHeight], bodyScroll: document.body ? [document.body.scrollWidth, document.body.scrollHeight] : null, ratio: window.devicePixelRatio,
    canvas: view ? { box: box(view), buffer: [view.width, view.height], style: view.getAttribute('style') } : null,
    stage: one('stage'), flash: one('flash'), loading: one('loading'), hint: one('hint'), notice: one('notice'), keys: one('keys'), startPanel: one('startPanel'), stats: one('stats'),
    under, crossing, showcase: show, hasShowcase: Boolean(window.showcase), fetched: performance.getEntriesByType('resource').length,
  };
};
const read = (png, from) => {
  const img = PNG.sync.read(png);
  const rows = []; const overHalf = []; let widest = { y: null, share: 0 };
  const lum = (y, x0, x1) => { let s = 0; for (let x = x0; x < x1; x += 1) { const i = 4 * (y * img.width + x); s += Math.min(img.data[i], img.data[i + 1], img.data[i + 2]); } return Math.round((s / (x1 - x0)) * 10) / 10; };
  for (let y = 0; y < img.height; y += 1) {
    let n = 0;
    for (let x = 0; x < img.width; x += 1) { const i = 4 * (y * img.width + x); if (img.data[i] >= WHITE && img.data[i + 1] >= WHITE && img.data[i + 2] >= WHITE) n += 1; }
    const share = Math.round((n / img.width) * 10000) / 10000;
    if (share > widest.share) widest = { y, share };
    if (share > 0.5) { const last = overHalf[overHalf.length - 1]; if (last && last[1] === y - 1) last[1] = y; else overHalf.push([y, y]); }
    // From row 600: the share, and the mean of the least channel under the list (x < 722) and beside it (x >= 722).
    if (y >= from) rows.push([share, lum(y, 0, Math.min(722, img.width)), img.width > 722 ? lum(y, 722, img.width) : null]);
  }
  const mean = (a, b, k) => { let s = 0, c = 0; for (let y = a; y <= b; y += 1) { const r = rows[y - from]; if (r && r[k] !== null) { s += r[k]; c += 1; } } return c ? Math.round((s / c) * 10) / 10 : null; };
  return { size: [img.width, img.height], overHalf, widest, mostFrom600: rows.reduce((m, r, i) => (r[0] > m.share ? { y: from + i, share: r[0] } : m), { y: null, share: 0 }),
    band: { underList: mean(BAND[0], BAND[1], 1), beside: mean(BAND[0], BAND[1], 2) }, above: { underList: mean(BAND[0] - 40, BAND[0] - 6, 1), beside: mean(BAND[0] - 40, BAND[0] - 6, 2) }, below: { underList: mean(BAND[1] + 6, BAND[1] + 40, 1), beside: mean(BAND[1] + 6, BAND[1] + 40, 2) }, rows };
};

const started = Date.now();
const sample = async (label) => {
  const at = Date.now() - started;
  let f = null, c = null, fault = null;
  try { f = await page.evaluate(facts, ROW); } catch (e) { fault = `facts: ${String(e.message).slice(0, 120)}`; }
  try { c = read(await page.screenshot({ type: 'png' }), FROM); } catch (e) { fault = `${fault ?? ''} capture: ${String(e.message).slice(0, 120)}`; }
  const s = { n: out.samples.length, label, atMs: at, tookMs: Date.now() - started - at, fault, ...f, capture: c };
  out.samples.push(s);
  return s;
};
const whole = async (label) => {
  try {
    const c = read(await page.screenshot({ type: 'png', fullPage: true }), FROM);
    out.wholePage.push({ label, atMs: Date.now() - started, size: c.size, overHalf: c.overHalf, widest: c.widest, mostFrom600: c.mostFrom600, band: c.band, above: c.above, below: c.below });
  } catch (e) { out.wholePage.push({ label, fault: String(e.message).slice(0, 200) }); }
};
const going = page.goto(server.url, { waitUntil: 'commit' }).catch((e) => said.push(`goto: ${e.message}`.slice(0, 200)));
let wholeTaken = 0, sawShowcase = false, ended = false;
while (Date.now() - started < MOST_MS) {
  const t0 = Date.now();
  const s = await sample('load');
  if (wholeTaken === 0 && s.n >= 2) { await whole('early in the load'); wholeTaken = 1; }
  if (!sawShowcase && s.hasShowcase) { sawShowcase = true; await whole('the page\'s own object stands, the world not yet'); }
  const done = await page.evaluate(([w, h]) => { try { if (!window.showcase || !window.showcase.ready) return false; const i = window.showcase.info().shown; const l = document.getElementById('loading'); return i.frames >= 3 && i.width === w && i.height === h && (!l || l.hidden); } catch { return false; } }, [W, H]).catch(() => false);
  if (done) { ended = true; break; }
  if (out.samples.length % 20 === 0) save();
  const left = EVERY - (Date.now() - t0); if (left > 0) await page.waitForTimeout(left);
}
await going;
out.loadEnded = ended; out.loadMs = Date.now() - started;
await page.waitForTimeout(3000);
await sample('after the load ended');
await whole('after the load ended');
out.said = said;
save();
// The table.
const line = (s) => { const c = s.capture; return [s.n, s.label, (s.atMs / 1000).toFixed(1), s.readyState, s.hasShowcase ? (s.showcase ? `${s.showcase.frames} fr ${s.showcase.size?.join('x')}` : 'obj') : '-', s.loading?.shown ? `loading[${s.loading.box.join(',')}]` : '-', s.keys?.shown ? 'keys' : '-', s.flash ? `flash ${s.flash.opacity}` : '-', s.scroll ? `${s.scroll[1]}/${s.window[1]}` : '-', s.canvas ? `${s.canvas.box.join(',')} buf ${s.canvas.buffer.join('x')}` : '-', s.ratio, c ? `${c.mostFrom600.share}@${c.mostFrom600.y}` : '-', c ? JSON.stringify(c.overHalf) : '-', c ? `${c.above.beside}|${c.band.beside}|${c.below.beside}` : '-', c ? `${c.above.underList}|${c.band.underList}|${c.below.underList}` : '-', s.under ? [...new Set(s.under)].join(' ; ') : '-', s.fault ?? ''].join('\t'); };
console.log(['n', 'label', 'seconds', 'readyState', 'page', 'loading line', 'list', 'flash opacity', 'scroll/window height', 'canvas box and buffer', 'ratio', 'most white share from row 600 @ y', 'rows over half white (whole window)', 'least-channel mean beside the list: above|band rows 694-746|below', 'the same under the list', 'elements under the five points at row 720', 'fault'].join('\t'));
for (const s of out.samples) console.log(line(s));
console.log('WHOLE PAGE', JSON.stringify(out.wholePage));
console.log('LOAD ENDED', ended, 'ms', out.loadMs, 'samples', out.samples.length, 'said', JSON.stringify(said).slice(0, 600));
await browser.close(); await server.close();
