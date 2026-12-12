// Near's hunt, n4211: the pale of the loading world, by tilt and by maker. Every picture the browser's compositor
// presents is read as numbers in memory (CDP Page.startScreencast: no picture is written, none opened).
//   node hunt5.mjs <out.json> <folder> <height> <down bytes/s> <latency ms> <kind: shell|full> <plan> [swap file]
// The page's own panels over the canvas (the list of the keys, the hint, the loading line) are made see-through
// for the measure (opacity 0), so that a row is read across the whole width of the canvas as the deputy reads it
// inside the page; the page's code is not changed by that.
// plan: "level" (no tilt; ends after <NEAR_MOST_S> seconds) or "tilt" (two holds of the load, at the first frames and
//   once <NEAR_MIDDLE> answers have come: in each the head is tilted up to its stop by the pointer in steps of 60
//   pixels (7.2 degrees), brought level, tilted to the stop by the key I held, and brought level again).
// swap file: JSON [[find, put], ...]: the answers whose address holds NEAR_SWAP_IN (default "_virtual_showcase-world")
//   are handed over with each `find` (a regular expression, global) put as `put`: one candidate taken out of the look's
//   numbers, in this probe's browser alone; no file of the build is changed.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchBrowser, openPage } from '../../../../tools/lib/browser.mjs';
import { serveDist } from '../../../../tools/lib/serve.mjs';
const require = createRequire(import.meta.url);
const { PNG } = require('/home/user/workspace/ste/node_modules/playwright-core/lib/utilsBundle.js');

const [OUT, DIR, HEIGHT, DOWN, LATENCY, KIND = 'shell', PLAN = 'level', SWAP = ''] = process.argv.slice(2);
const [W, H] = [Number(process.env.NEAR_WIDTH ?? 1280), Number(HEIGHT)];
const WHITE = 240, PALE = 200, EVERY = 1000, MOST_MS = Number(process.env.NEAR_MOST_S ?? 540) * 1000;
const MIDDLE = Number(process.env.NEAR_MIDDLE ?? 50), STEP = 60, HELD = 50;
const SWAP_IN = process.env.NEAR_SWAP_IN ?? '_virtual_showcase-world';
const server = await serveDist({ dir: DIR });
const { browser } = await launchBrowser({ kind: KIND });
const { context, page } = await openPage(browser, { width: W, height: H });
context.setDefaultTimeout(300000);
const said = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
let finished = 0;
cdp.on('Network.loadingFinished', () => { finished += 1; });
const speed = (down) => cdp.send('Network.emulateNetworkConditions', { offline: false, latency: Number(LATENCY), downloadThroughput: down, uploadThroughput: down }).catch((e) => said.push(`speed: ${e.message}`.slice(0, 120)));
if (Number(DOWN) > 0) await speed(Number(DOWN));
await context.addInitScript((rule) => { const add = () => { const s = document.createElement('style'); s.textContent = rule; (document.head ?? document.documentElement).appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); }, '#keys, #hint, #loading { opacity: 0 !important; }');
const swaps = SWAP ? JSON.parse(readFileSync(SWAP, 'utf8')) : [];
const swapped = [];
if (swaps.length) {
  await page.route((url) => url.pathname.includes(SWAP_IN), async (route) => {
    const path = join(DIR, decodeURIComponent(new URL(route.request().url()).pathname));
    let body = readFileSync(path, 'utf8');
    for (const [find, put] of swaps) { let n = 0; body = body.replace(new RegExp(find, 'g'), (...m) => { n += 1; return put.replace(/\$(\d)/g, (_, d) => m[Number(d)] ?? ''); }); swapped.push({ file: path.split('/').pop(), find, put, times: n }); }
    await route.fulfill({ status: 200, contentType: 'text/javascript', body });
  });
}
const out = { who: 'scenes_near_builder', built: DIR, browser: KIND, window: [W, H], plan: PLAN, slowedBy: `the browser's own network limit (CDP Network.emulateNetworkConditions): ${DOWN} bytes a second, ${LATENCY} ms; a hold is the same limit at ${HELD} bytes a second`, seeThrough: '#keys, #hint, #loading at opacity 0', white: `all three channels >= ${WHITE}`, pale: `all three channels >= ${PALE}`, swaps, swapped, pictures: [], facts: [], events: [] };
const save = () => writeFileSync(OUT, JSON.stringify(out));
const started = Date.now();
const runs = (a, over) => { const r = []; for (let y = 0; y < a.length; y += 1) if (a[y] > over) { const last = r[r.length - 1]; if (last && last[1] === y - 1) last[1] = y; else r.push([y, y]); } return r; };
const read = (buffer) => {
  const img = PNG.sync.read(buffer);
  const white = new Array(img.height), pale = new Array(img.height), least = new Array(img.height);
  for (let y = 0; y < img.height; y += 1) {
    let nw = 0, np = 0, s = 0;
    for (let x = 0; x < img.width; x += 1) {
      const i = 4 * (y * img.width + x); const m = Math.min(img.data[i], img.data[i + 1], img.data[i + 2]);
      if (m >= WHITE) nw += 1; if (m >= PALE) np += 1; s += m;
    }
    white[y] = Math.round((nw / img.width) * 1000) / 1000; pale[y] = Math.round((np / img.width) * 1000) / 1000; least[y] = Math.round(s / img.width);
  }
  const part = (a, from, to) => { let s = 0; for (let y = from; y <= to; y += 1) s += a[y]; return Math.round((s / (to - from + 1)) * 1000) / 1000; };
  const [b0, b1] = [Math.round(694 * img.height / 835), Math.round(746 * img.height / 835)];
  return { size: [img.width, img.height], overHalfWhite: runs(white, 0.5), overHalfPale: runs(pale, 0.5), band: { rows: [b0, b1], white: part(white, b0, b1), pale: part(pale, b0, b1), least: part(least, b0, b1), rowsOverHalfPale: pale.slice(b0, b1 + 1).filter((v) => v > 0.5).length, rowsOverHalfWhite: white.slice(b0, b1 + 1).filter((v) => v > 0.5).length }, white, pale, least };
};

// The plan of the tilt.
let phase = PLAN === 'tilt' || PLAN === 'fine' ? 'to the first frames' : 'level'; let todo = []; let mouseY = null; let label = 'level'; let done = false;
const event = (what) => out.events.push({ atMs: Date.now() - started, picture: out.pictures.length, finished, what });
const pointer = (y) => { mouseY = y; cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(W / 2), y, button: 'none', buttons: 0 }).catch((e) => said.push(`mouse: ${e.message}`.slice(0, 120))); };
const key = (type) => cdp.send('Input.dispatchKeyEvent', { type, code: 'KeyI', key: 'i', windowsVirtualKeyCode: 73, nativeVirtualKeyCode: 73 }).catch((e) => said.push(`key: ${e.message}`.slice(0, 120)));
const BOTTOM = H - 5, LEVEL_BACK = Math.round(85 / 0.12); // 708 pixels down from the stop is level again
const hold = (name) => {
  // One hold: the pointer is laid at the foot (the first movement tells no way), then goes up by the step until it has
  // gone 99 degrees' worth (the stop is 85), comes down 708 pixels (level), the key I is held for four pictures (the
  // stop again), let go, and the pointer comes down 708 more... which it cannot inside the window, so it is first laid
  // at the top by going up at the stop, where a movement up tilts nothing.
  const list = [];
  list.push({ do: () => pointer(BOTTOM), label: `${name}: level (pointer laid at the foot)` });
  for (let y = BOTTOM - STEP, n = 1; y >= 2; y -= STEP, n += 1) list.push({ do: () => pointer(y), label: `${name}: pointer up ${Math.min(85, Math.round(n * STEP * 0.12 * 10) / 10)} degrees` });
  list.push({ do: () => pointer(2), label: `${name}: pointer up to the stop (85)` });
  list.push({ do: () => undefined, label: `${name}: pointer up to the stop (85)` });
  list.push({ do: () => undefined, label: `${name}: pointer up to the stop (85)` });
  list.push({ do: () => pointer(2 + LEVEL_BACK), label: `${name}: level again (pointer down 708)` });
  list.push({ do: () => undefined, label: `${name}: level again` });
  list.push({ do: () => undefined, label: `${name}: level again` });
  list.push({ do: () => key('keyDown'), label: `${name}: key I held` });
  list.push({ do: () => undefined, label: `${name}: key I held` });
  list.push({ do: () => undefined, label: `${name}: key I held` });
  list.push({ do: () => undefined, label: `${name}: key I held` });
  list.push({ do: () => key('keyUp'), label: `${name}: key I let go (at its stop)` });
  list.push({ do: () => undefined, label: `${name}: key I let go (at its stop)` });
  list.push({ do: () => pointer(2), label: `${name}: at the stop` });
  list.push({ do: () => pointer(2 + LEVEL_BACK), label: `${name}: level after the key` });
  list.push({ do: () => undefined, label: `${name}: level after the key` });
  list.push({ do: () => undefined, label: `${name}: level after the key` });
  return list;
};
// The plan "fine" (n4213): the load held after the first frames; NEAR_WAIT_S seconds later (the state with the pale strip
// at the horizon) the pointer is laid at the foot, goes up 130 pixels, and then 5 pixels (0.6 degrees) a picture to 190.
const WAIT_MS = Number(process.env.NEAR_WAIT_S ?? 45) * 1000; let heldAt = 0;
const fine = () => {
  const list = [{ do: () => pointer(BOTTOM), label: 'fine: level (pointer laid at the foot)' }, { do: () => undefined, label: 'fine: level' }];
  for (let d = 130; d <= 190; d += 5) list.push({ do: () => pointer(BOTTOM - d), label: `fine: pointer up ${d} pixels (${Math.round(d * 0.12 * 10) / 10} degrees)` });
  for (let i = 0; i < 3; i += 1) list.push({ do: () => undefined, label: 'fine: pointer up 190 pixels (22.8 degrees)' });
  return list;
};
const onFine = () => {
  if (done) return;
  if (phase === 'to the first frames' && out.pictures.length >= 3) { speed(HELD); event('held: the first frames'); phase = 'wait'; heldAt = Date.now(); label = 'level'; return; }
  if (phase === 'wait' && Date.now() - heldAt >= WAIT_MS) { phase = 'fine'; todo = fine(); event('the fine tilt begins'); }
  if (phase === 'fine') { const next = todo.shift(); if (next) { next.do(); label = next.label; event(label); } else { event('the plan is through'); done = true; } }
};
const onPicture = () => {
  if (PLAN === 'fine') { onFine(); return; }
  if (PLAN !== 'tilt' || done) return;
  if (phase === 'to the first frames' && out.pictures.length >= 3) { speed(HELD); event('held: the first frames'); phase = 'hold 1'; todo = hold('first frames'); }
  else if (phase === 'to the middle' && finished >= MIDDLE) { speed(HELD); event(`held: the middle state (${finished} answers)`); phase = 'hold 2'; todo = hold('middle'); }
  if (phase === 'hold 1' || phase === 'hold 2') {
    const next = todo.shift();
    if (next) { next.do(); label = next.label; event(label); }
    else if (phase === 'hold 1') { speed(Number(DOWN)); event('let go: on to the middle state'); phase = 'to the middle'; label = 'level'; }
    else { event('the plan is through'); done = true; }
  }
};
cdp.on('Page.screencastFrame', (frame) => {
  const atMs = Date.now() - started;
  cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => undefined);
  try { out.pictures.push({ n: out.pictures.length, atMs, finished, phase, labelAtArrival: label, mouseY, ...read(Buffer.from(frame.data, 'base64')) }); } catch (e) { out.pictures.push({ n: out.pictures.length, atMs, fault: String(e.message).slice(0, 120) }); }
  onPicture();
});
await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });

const facts = () => {
  const view = document.getElementById('view');
  let show = null;
  try { if (window.showcase) { const i = window.showcase.info(); show = { mode: i.mode, frames: i.shown.frames, size: [i.shown.width, i.shown.height] }; } } catch (e) { show = { fault: String(e.message).slice(0, 100) }; }
  const line = document.getElementById('loading');
  return { window: [window.innerWidth, window.innerHeight], canvas: view ? [view.width, view.height] : null, showcase: show, loadingUp: line ? !line.hidden : null, fetched: performance.getEntriesByType('resource').length };
};
const going = page.goto(server.url, { waitUntil: 'commit' }).catch((e) => said.push(`goto: ${e.message}`.slice(0, 200)));
while (Date.now() - started < MOST_MS && !done) {
  const t0 = Date.now();
  let f = null; try { f = await page.evaluate(facts); } catch (e) { f = { fault: String(e.message).slice(0, 120) }; }
  out.facts.push({ askedMs: t0 - started, answeredMs: Date.now() - started, ...f });
  if (out.facts.length % 30 === 0) save();
  const left = EVERY - (Date.now() - t0); if (left > 0) await page.waitForTimeout(left);
}
await going;
await page.waitForTimeout(3000);
await cdp.send('Page.stopScreencast').catch(() => undefined);
out.endMs = Date.now() - started; out.said = said;
save();
// The table: one line a picture. What is asked as a picture arrives shows one to three pictures later (MEASURED in
// hunt4: the page draws a frame in seconds and takes its inputs between frames), so the label of the picture before is printed too.
console.log(['picture', 'seconds', 'answers come', 'page frames', 'loading line', 'phase', 'asked at arrival', 'asked one picture before', `rows ${out.pictures.find((p) => p.band)?.band.rows.join(' to ')}: mean pale share`, 'mean white share', 'rows there over half pale', 'over half white', 'mean least channel', 'rows over half pale, whole window', 'rows over half white, whole window'].join('\t'));
for (const p of out.pictures) {
  if (p.fault) { console.log([p.n, (p.atMs / 1000).toFixed(1), 'FAULT ' + p.fault].join('\t')); continue; }
  const f = [...out.facts].reverse().find((x) => x.answeredMs <= p.atMs && !x.fault) ?? {};
  const before = out.pictures[p.n - 1];
  console.log([p.n, (p.atMs / 1000).toFixed(1), p.finished, f.showcase ? f.showcase.frames : '-', f.loadingUp === undefined ? '-' : (f.loadingUp ? 'up' : 'away'), p.phase, p.labelAtArrival, before ? before.labelAtArrival : '-', p.band.pale, p.band.white, p.band.rowsOverHalfPale, p.band.rowsOverHalfWhite, p.band.least, JSON.stringify(p.overHalfPale), JSON.stringify(p.overHalfWhite)].join('\t'));
}
console.log('EVENTS', JSON.stringify(out.events).slice(0, 6000));
console.log('SWAPPED', JSON.stringify(swapped));
console.log('END ms', out.endMs, 'pictures', out.pictures.length, 'facts', out.facts.length, 'plan through', done, 'said', JSON.stringify(said).slice(0, 800));
await browser.close(); await server.close();
