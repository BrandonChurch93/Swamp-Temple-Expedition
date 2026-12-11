// A page proof by code inside a frame of the pointer's return with the DISPLAY'S OWN POINTER (the deputy's note
// n3892 of Dec 10, 2026): the frame of page-frame-return.mjs (the built site, another port, sandbox="allow-scripts"),
// in a browser with its window on an X display (Xvfb). The pointer is not the driver's: it is the display's, moved
// by the XTest extension (xmouse.py), and the browser hears it as it hears a person's mouse. 100 px to the left
// inside the frame, out by the lower edge, 200 px aside out there, in again, 50 px to the right. The state is only
// READ inside the frame (window.showcase.state()). Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): xvfb-run -a -s "-screen 0 1280x800x24" node page-frame-return-real.mjs <folder of the built site> [sandbox value] [width] [height]
// rc 0: every check held and the page said no error but the frame's known one. rc 1: a check failed or another error. rc 2: the browser did not hear the display's pointer.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [distArg, sandbox = 'allow-scripts', wArg = '480', hArg = '270'] = process.argv.slice(2);
const DIST = path.resolve(distArg);
const [W, H] = [Number(wArg), Number(hArg)];
const { launchBrowser, openPage } = await import(path.join(path.resolve('tools/lib'), 'browser.mjs'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.gz': 'application/gzip' };
const listen = (handler) => new Promise((done, fail) => { const s = createServer(handler); s.once('error', fail); s.listen(0, '127.0.0.1', () => done(s)); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const say = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(2)} s]`, ...a);
const failed = [];
const check = (name, ok, got) => { say(`${ok ? 'HELD  ' : 'FAILED'} ${name}${got === undefined ? '' : `: ${JSON.stringify(got)}`}`); if (!ok) failed.push(name); };

const siteServer = await listen((req, res) => {
  const cors = { 'access-control-allow-origin': '*', 'cache-control': 'no-store' };
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname); } catch { res.writeHead(400, cors).end('bad address'); return; }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.normalize(path.join(DIST, pathname));
  if (!file.startsWith(DIST + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { ...cors, 'content-type': 'text/plain; charset=utf-8' }).end(`not in the site: ${pathname}`); return; }
  const body = fs.readFileSync(file);
  res.writeHead(200, { ...cors, 'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'content-length': body.length });
  res.end(req.method === 'HEAD' ? undefined : body);
});
const siteUrl = `http://127.0.0.1:${siteServer.address().port}/`;
const outerHtml = `<!doctype html><html><head><meta charset="utf-8"><title>outer</title></head><body style="margin:0"><iframe src="${siteUrl}" sandbox="${sandbox}" width="${W}" height="${H}" style="border:0;display:block"></iframe><script>window.__last = null; document.addEventListener('mousemove', (e) => { window.__last = [e.screenX - e.clientX, e.screenY - e.clientY, e.clientX, e.clientY]; });</script></body></html>`;
const outerServer = await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(outerHtml); });
const outerUrl = `http://127.0.0.1:${outerServer.address().port}/`;

const here = path.dirname(fileURLToPath(import.meta.url));
const { findChromium, DRAW_FLAGS } = await import(path.join(path.resolve('tools/lib'), 'browser.mjs'));
const { chromium } = await import(path.join(path.resolve('node_modules'), 'playwright-core', 'index.mjs'));
const found = findChromium('full');
const browser = await chromium.launch({ executablePath: found.executablePath, headless: false, args: [...DRAW_FLAGS, '--window-position=0,0', '--window-size=900,640'] });
say(`browser: Chromium (${found.kind}, Playwright build ${found.build}), version ${browser.version()}, with a window on the display ${process.env.DISPLAY}; frame ${W} x ${H} at the page's top left`);
say(`the site: ${DIST}, served at ${siteUrl} with Access-Control-Allow-Origin: * on every answer`);
say(`the outer page: ${outerUrl}, which holds: ${outerHtml.match(/<iframe[^>]*>/)[0]} and a line that notes where the display's pointer is heard`);
const page = await browser.newPage({ viewport: null });
const seen = { consoleErrors: [], consoleWarnings: [], pageErrors: [], failed: [], bad: [], requests: 0 };
page.on('console', (m) => {
  if (m.type() === 'error') { seen.consoleErrors.push(m.text()); say('CONSOLE ERROR:', m.text().slice(0, 400)); }
  else if (m.type() === 'warning') seen.consoleWarnings.push(m.text());
});
page.on('pageerror', (e) => { seen.pageErrors.push(String(e && e.message)); say('PAGE ERROR:', String(e && e.stack).slice(0, 600)); });
page.on('requestfailed', (r) => { seen.failed.push(r.url()); say('REQUEST FAILED:', r.url(), r.failure()?.errorText); });
page.on('response', (r) => { seen.requests += 1; if (r.status() >= 400) { seen.bad.push(`${r.status()} ${r.url()}`); say('BAD ANSWER:', r.status(), r.url()); } });

const start = Date.now();
const since = () => Number(((Date.now() - start) / 1000).toFixed(1));
await page.goto(outerUrl, { waitUntil: 'load', timeout: 600000 });
for (let i = 0; i < 100 && page.frames().length < 2; i += 1) await sleep(100);
const frame = page.frames().find((f) => f !== page.mainFrame());
check('the outer page has the frame', !!frame);
const where = await frame.evaluate(() => ({ origin: self.origin, top: self === top, href: location.href }));
say(`inside the frame: ${JSON.stringify(where)}`);
check('the frame has an origin of its own that is none (the sandbox without allow-same-origin)', where.origin === 'null' && where.top === false, where.origin);
await frame.waitForFunction(() => window.showcase && window.showcase.ready, null, { timeout: 600000 });
const ready = await frame.evaluate(() => window.showcase.ready.then((i) => `ready, mode ${i.mode}`, (e) => `failed: ${e}`));
say(`showcase.ready inside the frame after ${since()} s: ${ready}`);
check('the world came ready in the frame', ready.startsWith('ready'));
await frame.waitForFunction(() => window.showcase.state().tick > 0, null, { timeout: 600000, polling: 50 });

const st = () => frame.evaluate(() => {
  const s = window.showcase.state();
  const w = s.walker ?? null;
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return { tick: s.tick, at: w?.table?.at ?? null, feet: w ? w.feet.map(r3) : null, yaw: w ? r3(w.rig.yawDeg) : null, gait: w?.gait ?? null, grip: w?.grip ?? null, fault: s.fault ?? null };
});

/** The totals of the page, the verdict, and the end: rc 0 only where every check held and the page said no error but the frame's known one. */
const finish = async () => {
  const known = seen.consoleErrors.filter((t) => /Permissions policy violation: xr-spatial-tracking/.test(t));
  const other = seen.consoleErrors.filter((t) => !known.includes(t));
  say(`TOTALS: console errors ${seen.consoleErrors.length} (the frame's known one ${known.length}, others ${other.length}), page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
  for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
  say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
  await browser.close();
  siteServer.close();
  outerServer.close();
  process.exit(failed.length || other.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
};
const norm = (d) => ((d + 540) % 360 + 360) % 360 - 180;
const PX = 0.12; // degrees a pixel, STATED by config.engine.desktopMouseDegreesPerPixel; read here only to say what a jump would be
const xmove = (pairs) => execFileSync('python3', [path.join(here, 'xmouse.py'), ...pairs.flat().map((v) => String(Math.round(v)))]);
const settle = async () => { const a = await st(); for (let i = 0; i < 200; i += 1) { await sleep(250); if ((await st()).tick - a.tick >= 8) break; } return st(); };
// Where the page lies on the display: the display's pointer is put below the frame, in the outer page, which says where it heard it.
const win = await page.evaluate(() => ({ screenX, screenY, outerWidth, outerHeight, innerWidth, innerHeight }));
const guess = [win.screenX + (win.outerWidth - win.innerWidth) / 2, win.screenY + (win.outerHeight - win.innerHeight)];
xmove([[guess[0] + 100, guess[1] + H + 40], [guess[0] + 110, guess[1] + H + 45], [guess[0] + 120, guess[1] + H + 50]]);
await sleep(3000);
const off = await page.evaluate(() => window.__last);
say(`the window: ${JSON.stringify(win)}; the outer page heard the display's pointer: screen less client, and where: ${JSON.stringify(off)}`);
if (!off) { say('NOT HEARD: the browser did not hear the display\'s pointer; nothing measured'); await browser.close(); siteServer.close(); outerServer.close(); process.exit(2); }
let at = [off[2], off[3]];
const to = async (x, y, steps) => {
  const pairs = [];
  for (let i = 1; i <= steps; i += 1) pairs.push([off[0] + at[0] + (x - at[0]) * i / steps, off[1] + at[1] + (y - at[1]) * i / steps]);
  xmove(pairs);
  at = [x, y];
  return settle();
};
const [midX, midY] = [Math.round(W / 2), Math.round(H / 2)];
// Into the frame from below, to (midX, midY): it comes in, so the yaw is read only after.
await to(midX, H + 30, 6);
const s0 = await to(midX, midY, 12);
say(`the display's pointer in the frame's middle: ${JSON.stringify(s0)}`);
const s1b = await to(midX - 100, midY, 10);
const inside = Number(norm(s1b.yaw - s0.yaw).toFixed(3));
say(`100 px to the left inside the frame: yaw ${s0.yaw} to ${s1b.yaw}, a turn of ${inside} degrees`);
check('inside the frame 100 px of the display\'s pointer turn him 12 degrees', Math.abs(Math.abs(inside) - 100 * PX) < 0.01, inside);
const out = await to(midX - 100, H + 30, 12);
check('out by the lower edge, straight down: the yaw unchanged', out.yaw === s1b.yaw, { before: s1b.yaw, out: out.yaw });
const aside = await to(midX + 100, H + 30, 12);
check('200 px aside out there: the yaw unchanged, the ticks going on', aside.yaw === s1b.yaw && aside.tick > out.tick, { before: s1b.yaw, aside: aside.yaw, ticks: aside.tick - out.tick });
const back = await to(midX + 100, midY, 12);
const jump = Number(norm(back.yaw - s1b.yaw).toFixed(3));
say(`in again 200 px aside: yaw ${s1b.yaw} before it left, ${back.yaw} after it came back: a change of ${jump} degrees (200 px of the mouse are ${200 * PX} degrees)`);
check('in again 200 px aside: the turn made before leaving stands (the yaw as before it left)', Math.abs(jump) < 0.01, jump);
const after = await to(midX + 150, midY, 10);
const then = Number(norm(after.yaw - back.yaw).toFixed(3));
say(`50 px to the right once back: yaw ${back.yaw} to ${after.yaw}, a turn of ${then} degrees`);
check('once back, 50 px of the display\'s pointer turn him 6 degrees', Math.abs(Math.abs(then) - 50 * PX) < 0.01, then);
check('no fault', after.fault === null, after.fault);
await finish();
