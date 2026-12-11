// What a browser with its window on a display tells a page inside a frame when the display's own pointer leaves
// the frame and comes in again 200 px aside. Not the driver's mouse: the pointer of an X display (Xvfb) is moved
// by the XTest extension (xmouse.py), and the browser hears it as it hears a person's mouse. A small page of the
// harness's own in the frame; no site, nothing drawn by the engine, no screenshot, no picture.
// usage (from a tree of the repo): xvfb-run -a -s "-screen 0 1280x800x24" node frame-events-real.mjs [sandbox | plain | localhost]
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const { findChromium } = await import(path.join(path.resolve('tools/lib'), 'browser.mjs'));
const { chromium } = await import(path.join(path.resolve('node_modules'), 'playwright-core', 'index.mjs'));
const [W, H] = [480, 270];
const KIND = process.argv[2] ?? 'sandbox';
const listen = (handler) => new Promise((done, fail) => { const s = createServer(handler); s.once('error', fail); s.listen(0, '127.0.0.1', () => done(s)); });
const inner = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%}canvas{display:block;width:100%;height:100%}</style></head><body><canvas id="view"></canvas><script>
window.__ev = [];
const name = (t) => t === window ? 'window' : t === document ? 'document' : t === document.documentElement ? 'html' : t === document.body ? 'body' : (t && t.id) || (t && t.tagName) || String(t);
for (const n of ['mousemove','mouseleave','mouseenter','mouseout','mouseover']) {
  for (const [who, t] of [['document', document], ['html', document.documentElement]]) {
    t.addEventListener(n, (e) => { window.__ev.push([n, 'heard by ' + who, 'target ' + name(e.target), 'related ' + (e.relatedTarget === null ? 'null' : e.relatedTarget === undefined ? 'undefined' : name(e.relatedTarget)), 'mv ' + e.movementX + ',' + e.movementY, 'at ' + e.clientX + ',' + e.clientY].join(' | ')); });
  }
}
</script></body></html>`;
const site = await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'access-control-allow-origin': '*' }).end(inner); });
const src = KIND === 'localhost' ? `http://localhost:${site.address().port}/` : `http://127.0.0.1:${site.address().port}/`;
const attrs = KIND === 'sandbox' ? `src="${src}" sandbox="allow-scripts"` : `src="${src}"`;
const outerHtml = `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><iframe ${attrs} width="${W}" height="${H}" style="border:0;display:block"></iframe><script>window.__last = null; document.addEventListener('mousemove', (e) => { window.__last = [e.screenX - e.clientX, e.screenY - e.clientY, e.clientX, e.clientY]; });</script></body></html>`;
const outer = await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(outerHtml); });
const found = findChromium('full');
const browser = await chromium.launch({ executablePath: found.executablePath, headless: false, args: ['--window-position=0,0', '--window-size=900,640'] });
console.log(`browser: Chromium ${browser.version()} (${found.kind}, build ${found.build}), with a window on the display ${process.env.DISPLAY}; frame ${W} x ${H}; the frame's kind: ${KIND}: <iframe ${attrs}>`);
const page = await browser.newPage({ viewport: null });
await page.goto(`http://127.0.0.1:${outer.address().port}/`, { waitUntil: 'load' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1000);
const frame = page.frames().find((f) => f !== page.mainFrame());
const xmove = (pairs) => execFileSync('python3', [path.join(here, 'xmouse.py'), ...pairs.flat().map((v) => String(Math.round(v)))]);
// Where the page lies on the display: the display's pointer is put below the frame, in the outer page, and the outer page says it.
const win = await page.evaluate(() => ({ screenX, screenY, outerWidth, outerHeight, innerWidth, innerHeight }));
console.log(`the window: ${JSON.stringify(win)}`);
let guess = [win.screenX + (win.outerWidth - win.innerWidth) / 2, win.screenY + (win.outerHeight - win.innerHeight)];
xmove([[guess[0] + 100, guess[1] + H + 40], [guess[0] + 110, guess[1] + H + 45], [guess[0] + 120, guess[1] + H + 50]]);
await sleep(500);
const off = await page.evaluate(() => window.__last);
console.log(`the outer page heard the display's pointer: screen less client ${JSON.stringify(off)}`);
if (!off) { console.log('NOT HEARD: the browser did not hear the display\'s pointer; nothing measured'); await browser.close(); site.close(); outer.close(); process.exit(2); }
const [ox, oy] = [off[0], off[1]];
let at = [off[2], off[3]];
const part = async (title, x, y, steps) => {
  await frame.evaluate(() => { window.__ev.length = 0; });
  const pairs = [];
  for (let i = 1; i <= steps; i += 1) pairs.push([ox + at[0] + (x - at[0]) * i / steps, oy + at[1] + (y - at[1]) * i / steps]);
  xmove(pairs);
  at = [x, y];
  await sleep(500);
  const ev = await frame.evaluate(() => window.__ev.slice());
  const moves = ev.filter((l) => l.startsWith('mousemove | heard by document'));
  console.log(`--- ${title}: the display's pointer to ${x},${y} of the page in ${steps} steps: ${ev.length} lines`);
  console.log(`    mousemove heard by the document: ${moves.length}; first: ${moves[0] ?? '-'}`);
  console.log(`    sum of movementX ${moves.reduce((a, l) => a + Number(l.match(/mv (-?\d+),/)[1]), 0)}, of movementY ${moves.reduce((a, l) => a + Number(l.match(/mv -?\d+,(-?\d+)/)[1]), 0)}`);
  let seq = 0;
  let others = 0;
  for (const l of ev) { seq += 1; if (!l.startsWith('mousemove')) { others += 1; console.log(`    ${String(seq).padStart(3)}  ${l}`); } }
  if (!others) console.log('    no other event');
  console.log(`    after it: ${JSON.stringify(await frame.evaluate(() => ({ viewHovered: document.getElementById('view').matches(':hover'), rootHovered: document.documentElement.matches(':hover') })))}`);
};
const [midX, midY] = [W / 2, H / 2];
await part('into the frame, to its middle', midX, midY, 12);
await part('inside, 100 px to the left', midX - 100, midY, 10);
await part('out by the lower edge, straight down', midX - 100, H + 30, 12);
await part('200 px aside out there', midX + 100, H + 30, 12);
await part('in again, straight up', midX + 100, midY, 12);
await part('50 px to the right', midX + 150, midY, 10);
await browser.close(); site.close(); outer.close();
