// What a browser tells a page inside a frame when the pointer leaves it and comes in again 200 px aside: the
// events as they come, by name and target. A small page of the harness's own inside the same frame as
// page-frame-return.mjs (sandbox="allow-scripts", another port); no site, nothing drawn, no picture.
// usage (from a tree of the repo): node frame-events-diag.mjs [sandbox | plain | srcdoc | localhost]
//   sandbox: sandbox="allow-scripts", another port (as the frame runs); plain: no sandbox, another port;
//   srcdoc: the page written into the frame itself (same origin); localhost: no sandbox, the site named localhost and the outer 127.0.0.1 (another site).
import { createServer } from 'node:http';
import path from 'node:path';
const { launchBrowser, openPage } = await import(path.join(path.resolve('tools/lib'), 'browser.mjs'));
const [W, H] = [480, 270];
const KIND = process.argv[2] ?? 'sandbox';
const listen = (handler) => new Promise((done, fail) => { const s = createServer(handler); s.once('error', fail); s.listen(0, '127.0.0.1', () => done(s)); });
const inner = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%}canvas{display:block;width:100%;height:100%}</style></head><body><canvas id="view"></canvas><script>
window.__ev = [];
const name = (t) => t === window ? 'window' : t === document ? 'document' : t === document.documentElement ? 'html' : t === document.body ? 'body' : (t && t.id) || (t && t.tagName) || String(t);
for (const n of ['mousemove','mouseleave','mouseenter','mouseout','mouseover','pointerleave','pointerenter','pointerout']) {
  for (const [who, t] of [['window', window], ['document', document], ['html', document.documentElement]]) {
    t.addEventListener(n, (e) => { window.__ev.push([n, 'heard by ' + who, 'target ' + name(e.target), 'related ' + (e.relatedTarget === null ? 'null' : e.relatedTarget === undefined ? 'undefined' : name(e.relatedTarget)), 'mv ' + e.movementX + ',' + e.movementY, 'at ' + e.clientX + ',' + e.clientY].join(' | ')); });
  }
}
</script></body></html>`;
const site = await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'access-control-allow-origin': '*' }).end(inner); });
const src = KIND === 'localhost' ? `http://localhost:${site.address().port}/` : `http://127.0.0.1:${site.address().port}/`;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const attrs = KIND === 'srcdoc' ? `srcdoc="${esc(inner)}"` : KIND === 'sandbox' ? `src="${src}" sandbox="allow-scripts"` : `src="${src}"`;
const outerHtml = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><iframe ${attrs} width="${W}" height="${H}" style="border:0;display:block"></iframe></body></html>`;
const outer = await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(outerHtml); });
const { browser } = await launchBrowser({ kind: 'full' });
console.log(`browser: Chromium ${browser.version()}, headless; page ${W + 80} x ${H + 60}, frame ${W} x ${H}; the frame's kind: ${KIND}: <iframe ${KIND === 'srcdoc' ? 'srcdoc=...' : attrs}>`);
const { page } = await openPage(browser, { width: W + 80, height: H + 60 });
await page.goto(`http://127.0.0.1:${outer.address().port}/`, { waitUntil: 'load' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(500);
const frame = page.frames().find((f) => f !== page.mainFrame());
const [midX, midY] = [W / 2, H / 2];
const part = async (title, x, y, steps) => {
  await frame.evaluate(() => { window.__ev.length = 0; });
  await page.mouse.move(x, y, { steps });
  await sleep(300);
  const ev = await frame.evaluate(() => window.__ev.slice());
  console.log(`--- ${title}: the pointer to ${x},${y} in ${steps} steps: ${ev.length} lines`);
  const moves = ev.filter((l) => l.startsWith('mousemove | heard by document'));
  const others = ev.filter((l) => !l.startsWith('mousemove'));
  console.log(`    mousemove heard by the document: ${moves.length}; first: ${moves[0] ?? '-'}; last: ${moves[moves.length - 1] ?? '-'}`);
  console.log(`    sum of movementX ${moves.reduce((a, l) => a + Number(l.match(/mv (-?\d+),/)[1]), 0)}, of movementY ${moves.reduce((a, l) => a + Number(l.match(/mv -?\d+,(-?\d+)/)[1]), 0)}`);
  let seq = 0;
  for (const l of ev) { seq += 1; if (!l.startsWith('mousemove') || l === moves[0]) console.log(`    ${String(seq).padStart(3)}  ${l}`); }
  if (!others.length) console.log('    no other event');
  console.log(`    after it: ${JSON.stringify(await frame.evaluate(() => ({ viewHovered: document.getElementById('view').matches(':hover'), rootHovered: document.documentElement.matches(':hover'), hasFocus: document.hasFocus(), visibility: document.visibilityState })))}`);
};
await page.mouse.click(midX, midY);
await part('inside, 100 px to the left', midX - 100, midY, 10);
await part('out by the lower edge, straight down', midX - 100, H + 30, 12);
await part('200 px aside out there', midX + 100, H + 30, 12);
await part('in again, straight up', midX + 100, midY, 12);
await part('50 px to the right', midX + 150, midY, 10);
await browser.close(); site.close(); outer.close();
