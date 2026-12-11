// Near's hunt, n4209 steps 2 and 3, the dense way: every picture the browser's compositor presents through a slowed
// load is read as numbers in memory (CDP Page.startScreencast: no picture is written, none opened), because the
// page's own thread is busy for many seconds at a time while the world loads and a capture asked of it waits
// (MEASURED Dec 11, 2026: 12 samples in 446 s the asked way). Beside it, every half second where the page answers:
// the elements under five points across the canvas at row 720, #flash, heights, the canvas's box and buffer, the ratio.
//   node hunt3.mjs <out.json> <folder> <height> <down bytes/s> <latency ms> [hide: a CSS rule] [kind: shell|full] [init: a script file run before the page's own]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { launchBrowser, openPage } from '../../../../tools/lib/browser.mjs';
import { serveDist } from '../../../../tools/lib/serve.mjs';
const require = createRequire(import.meta.url);
const { PNG } = require('/home/user/workspace/ste/node_modules/playwright-core/lib/utilsBundle.js');
const [OUT, DIR, HEIGHT, DOWN, LATENCY, HIDE = '', KIND = 'shell', INIT = ''] = process.argv.slice(2);
const [W, H] = [Number(process.env.NEAR_WIDTH ?? 1280), Number(HEIGHT)];
const WHITE = 240, FROM = Math.round(600 * H / 835), ROW = Math.round(720 * H / 835), EVERY = 500, MOST_MS = Number(process.env.NEAR_MOST_S ?? 540) * 1000;
const server = await serveDist({ dir: DIR });
const { browser } = await launchBrowser({ kind: KIND });
const { context, page } = await openPage(browser, { width: W, height: H });
context.setDefaultTimeout(300000);
const said = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
if (Number(DOWN) > 0) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: Number(LATENCY), downloadThroughput: Number(DOWN), uploadThroughput: Number(DOWN) });
if (HIDE) await context.addInitScript((rule) => { const add = () => { const s = document.createElement('style'); s.textContent = rule; (document.head ?? document.documentElement).appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); }, HIDE);
if (INIT) await context.addInitScript(readFileSync(INIT, 'utf8'));
const out = { who: 'scenes_near_builder', built: DIR, browser: KIND, window: [W, H], slowedBy: Number(DOWN) > 0 ? `the browser's own network limit (CDP Network.emulateNetworkConditions): ${DOWN} bytes a second down, ${LATENCY} ms latency` : 'not slowed', hidden: HIDE || null, init: INIT || null, white: `all three channels >= ${WHITE}`, pictures: [], facts: [] };
const save = () => writeFileSync(OUT, JSON.stringify(out));
const started = Date.now();

const read = (buffer) => {
  const img = PNG.sync.read(buffer);
  const share = new Array(img.height), least = new Array(img.height), beside = new Array(img.height);
  const overHalf = []; let widest = { y: null, share: 0 };
  for (let y = 0; y < img.height; y += 1) {
    let n = 0, s = 0, sb = 0;
    for (let x = 0; x < img.width; x += 1) {
      const i = 4 * (y * img.width + x); const m = Math.min(img.data[i], img.data[i + 1], img.data[i + 2]);
      if (m >= WHITE) n += 1; s += m; if (x >= 722) sb += m;
    }
    share[y] = Math.round((n / img.width) * 10000) / 10000; least[y] = Math.round(s / img.width); beside[y] = img.width > 722 ? Math.round(sb / (img.width - 722)) : null;
    if (share[y] > widest.share) widest = { y, share: share[y] };
    if (share[y] > 0.5) { const last = overHalf[overHalf.length - 1]; if (last && last[1] === y - 1) last[1] = y; else overHalf.push([y, y]); }
  }
  let most = { y: null, share: 0 }; for (let y = FROM; y < img.height; y += 1) if (share[y] > most.share) most = { y, share: share[y] };
  // The brightest band of rows: the run of rows whose mean least channel is 40 or more above the row 12 rows over it and the row 12 rows under its end.
  const bands = []; let open = null;
  for (let y = 12; y < img.height; y += 1) {
    const up = least[y] - least[y - 12] >= 40;
    if (up && !open) open = { from: y, to: y, brightest: least[y] };
    if (open) { if (least[y] >= least[open.from - 12] + 40) { open.to = y; open.brightest = Math.max(open.brightest, least[y]); } else { bands.push(open); open = null; } }
  }
  if (open) bands.push(open);
  return { size: [img.width, img.height], overHalf, widest, mostFrom600: most, bands: bands.slice(0, 12), share600: share.slice(FROM), least, beside };
};
let pending = 0;
// The pointer (hunt4): NEAR_MOUSE="<step px>,<pictures a step>,<steps up>". From the middle of the window it goes up by
// the step for so many steps, down twice as many, and up again to the middle, one step after every so many pictures
// once the page has shown two. The page here does not hold the mouse: a movement over it turns and tilts the view.
const MOUSE = (process.env.NEAR_MOUSE ?? '').split(',').map(Number);
const plan = [];
if (MOUSE.length === 3 && MOUSE.every((v) => v > 0)) {
  let y = Math.round(H / 2); const [step, , ups] = MOUSE;
  for (let i = 0; i < ups; i += 1) { y -= step; plan.push(y); }
  for (let i = 0; i < 2 * ups; i += 1) { y += step; plan.push(y); }
  for (let i = 0; i < ups; i += 1) { y -= step; plan.push(y); }
}
let mouseY = null, sinceStep = 0, stepsDone = 0;
const pointer = (y) => { mouseY = y; cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(W / 2), y, button: 'none', buttons: 0 }).catch((e) => said.push(`mouse: ${e.message}`.slice(0, 120))); };
cdp.on('Page.screencastFrame', (frame) => {
  const atMs = Date.now() - started;
  cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => undefined);
  pending += 1;
  try { out.pictures.push({ n: out.pictures.length, atMs, meta: { top: frame.metadata.offsetTop, w: frame.metadata.deviceWidth, h: frame.metadata.deviceHeight, scale: frame.metadata.pageScaleFactor }, ...read(Buffer.from(frame.data, 'base64')) }); } catch (e) { out.pictures.push({ n: out.pictures.length, atMs, fault: String(e.message).slice(0, 200) }); }
  pending -= 1;
  const last = out.pictures[out.pictures.length - 1]; if (last) { last.mouseY = mouseY; last.step = stepsDone; }
  if (plan.length && out.pictures.length >= 3) {
    if (mouseY === null) { pointer(Math.round(H / 2)); return; }
    sinceStep += 1;
    if (sinceStep >= MOUSE[1] && stepsDone < plan.length) { sinceStep = 0; pointer(plan[stepsDone]); stepsDone += 1; }
  }
});
await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });

const facts = (row) => {
  const r2 = (v) => Math.round(v * 100) / 100;
  const box = (e) => { const b = e.getBoundingClientRect(); return [r2(b.left), r2(b.top), r2(b.right), r2(b.bottom)]; };
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '');
  const iw = window.innerWidth, ih = window.innerHeight;
  const xs = [0.05, 0.275, 0.5, 0.725, 0.95].map((f) => Math.round(f * iw));
  const under = xs.map((x) => document.elementsFromPoint(x, row).map(name).join(' < '));
  const de = document.documentElement;
  const one = (id) => { const e = document.getElementById(id); if (!e) return null; const cs = getComputedStyle(e); return { shown: cs.display !== 'none' && cs.visibility !== 'hidden', box: box(e), opacity: cs.opacity, background: cs.backgroundColor, text: ['loading', 'hint', 'notice'].includes(id) ? e.textContent.slice(0, 160) : undefined }; };
  const view = document.getElementById('view');
  let show = null;
  try { if (window.showcase) { const i = window.showcase.info(); show = { mode: i.mode, frames: i.shown.frames, size: [i.shown.width, i.shown.height] }; } } catch (e) { show = { fault: String(e.message).slice(0, 100) }; }
  const crossing = [];
  for (const e of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const b = e.getBoundingClientRect(); if (!(b.width > 0) || !(b.height > 0) || b.bottom <= 694 || b.top >= 746) continue;
    crossing.push(`${name(e)} [${box(e).join(', ')}] ${cs.backgroundColor} opacity ${cs.opacity}`);
  }
  return { readyState: document.readyState, window: [iw, ih], scroll: [de.scrollWidth, de.scrollHeight], bodyScroll: document.body ? [document.body.scrollWidth, document.body.scrollHeight] : null, ratio: window.devicePixelRatio,
    canvas: view ? { box: box(view), buffer: [view.width, view.height] } : null, flash: one('flash'), loading: one('loading'), hint: one('hint'), notice: one('notice'), keys: one('keys'), startPanel: one('startPanel'),
    under, crossing, showcase: show, hasShowcase: Boolean(window.showcase), ready: Boolean(window.showcase && window.showcase.ready), fetched: performance.getEntriesByType('resource').length, extra: window.__nearExtra ? window.__nearExtra() : undefined };
};
const going = page.goto(server.url, { waitUntil: 'commit' }).catch((e) => said.push(`goto: ${e.message}`.slice(0, 200)));
let ended = false;
while (Date.now() - started < MOST_MS) {
  const t0 = Date.now();
  let f = null; try { f = await page.evaluate(facts, ROW); } catch (e) { f = { fault: String(e.message).slice(0, 120) }; }
  out.facts.push({ n: out.facts.length, askedMs: t0 - started, answeredMs: Date.now() - started, ...f });
  if (f.ready && f.showcase && f.showcase.frames >= 3 && f.showcase.size[0] === W && f.showcase.size[1] === H && !(f.loading && f.loading.shown)) { ended = true; if (stepsDone >= plan.length) break; }
  if (out.facts.length % 40 === 0) save();
  const left = EVERY - (Date.now() - t0); if (left > 0) await page.waitForTimeout(left);
}
await going;
out.loadEnded = ended; out.loadMs = Date.now() - started;
// Once after it ends: five seconds more of pictures, and the facts again.
await page.waitForTimeout(5000);
try { out.facts.push({ n: out.facts.length, label: 'after the load ended', askedMs: Date.now() - started, ...(await page.evaluate(facts, ROW)) }); } catch (e) { out.facts.push({ label: 'after the load ended', fault: String(e.message).slice(0, 120) }); }
await cdp.send('Page.stopScreencast').catch(() => undefined);
out.picturesAfterTheEnd = out.pictures.filter((p) => p.atMs > out.loadMs).length;
out.said = said;
save();
// The table: one line a picture, with the facts answered last before it.
const head = ['picture', 'seconds', 'size', 'page (frames shown, their size)', 'loading line', 'list', 'flash opacity', 'scroll/window height', 'canvas box, buffer', 'ratio', 'most white share from row 600 @ y', 'rows over half white', 'widest white share @ y (whole window)', 'bands 40 brighter than 12 rows above (from-to, brightest mean)', 'mean least channel beside the list: rows 654-688 | 694-746 | 752-786', 'elements under the five points at row 720'];
console.log(head.join('\t'));
const mean = (a, from, to) => { let s = 0, c = 0; for (let y = from; y <= to && y < a.length; y += 1) { if (a[y] !== null) { s += a[y]; c += 1; } } return c ? Math.round(s / c) : '-'; };
for (const p of out.pictures) {
  if (p.fault) { console.log([p.n, (p.atMs / 1000).toFixed(1), 'FAULT ' + p.fault].join('\t')); continue; }
  const f = [...out.facts].reverse().find((x) => x.answeredMs <= p.atMs && !x.fault) ?? {};
  console.log([p.n, (p.atMs / 1000).toFixed(1), p.size.join('x'), f.showcase ? `${f.showcase.frames} fr ${f.showcase.size?.join('x')}` : (f.hasShowcase ? 'object' : '-'), f.loading?.shown ? `up [${f.loading.box.join(',')}]` : '-', f.keys?.shown ? `up [${f.keys.box.join(',')}]` : '-', f.flash ? f.flash.opacity : '-', f.scroll ? `${f.scroll[1]}/${f.window[1]}` : '-', f.canvas ? `[${f.canvas.box.join(',')}] ${f.canvas.buffer.join('x')}` : '-', f.ratio ?? '-', `${p.mostFrom600.share}@${p.mostFrom600.y}`, JSON.stringify(p.overHalf), `${p.widest.share}@${p.widest.y}`, p.bands.map((b) => `${b.from}-${b.to}:${b.brightest}`).join(' ') || '-', `${mean(p.beside, 654, 688)}|${mean(p.beside, 694, 746)}|${mean(p.beside, 752, 786)}`, f.under ? [...new Set(f.under)].join(' ; ') : '-'].join('\t'));
}
if (plan.length) { console.log('POINTER step ' + MOUSE[0] + ' px, a step every ' + MOUSE[1] + ' pictures; picture: pointer y (steps done); rows over half white; widest white share @ y; brightest bands'); for (const q of out.pictures) if (!q.fault) console.log(['P', q.n, (q.atMs / 1000).toFixed(1), q.mouseY, q.step, JSON.stringify(q.overHalf), `${q.widest.share}@${q.widest.y}`, JSON.stringify(q.bands.slice(0, 4))].join('\t')); }
console.log('LOAD ENDED', ended, 'ms', out.loadMs, 'pictures', out.pictures.length, 'facts', out.facts.length, 'said', JSON.stringify(said).slice(0, 600));
await browser.close(); await server.close();
