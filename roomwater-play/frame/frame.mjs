// The built site inside a frame of opaque origin, played by real events (the deputy's note n3816). Play only:
// nothing in the repo is changed, no screenshot is taken, no picture is opened, nothing is judged by eye.
//
// Two servers on 127.0.0.1, each on a port of its own:
//   the site:  dist/ as built, with the header Access-Control-Allow-Origin: * on every answer;
//   the outer: one page that holds only an iframe to the site's plain address, with the sandbox asked for.
// The outer page is opened; the frame is clicked, W is held, the mouse is moved; the browser's own events for
// the page and its frame are logged word for word (console, page errors, failed requests, answers of 400 and
// over); the state is read by code inside the frame (frame.evaluate, window.showcase.state()).
//
//   node frame.mjs "<sandbox value, or the word plain for no frame>"
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, openPage } from '/home/user/workspace/Swamp-Temple-Expedition/tools/lib/browser.mjs';

const DIST = '/home/user/workspace/Swamp-Temple-Expedition/dist';
const sandbox = process.argv[2] ?? 'allow-scripts';
const plain = sandbox === 'plain';
const [W, H] = [160, 90];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.wasm': 'application/wasm', '.ktx2': 'image/ktx2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
const listen = (handler) => new Promise((done, fail) => { const s = createServer(handler); s.once('error', fail); s.listen(0, '127.0.0.1', () => done(s)); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const t00 = Date.now();
const log = (line) => console.log(`[${((Date.now() - t00) / 1000).toFixed(1).padStart(6)} s] ${line}`);

let asked = 0; let missing = 0;
const siteServer = await listen((req, res) => {
  asked += 1;
  const cors = { 'access-control-allow-origin': '*', 'cache-control': 'no-store' };
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname); } catch { res.writeHead(400, cors).end('bad address'); return; }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.normalize(path.join(DIST, pathname));
  if (!file.startsWith(DIST + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { missing += 1; res.writeHead(404, { ...cors, 'content-type': 'text/plain; charset=utf-8' }).end(`not in the site: ${pathname}`); return; }
  const body = fs.readFileSync(file);
  res.writeHead(200, { ...cors, 'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'content-length': body.length });
  res.end(req.method === 'HEAD' ? undefined : body);
});
const siteUrl = `http://127.0.0.1:${siteServer.address().port}/`;
const outerHtml = `<!doctype html><html><head><meta charset="utf-8"><title>outer</title></head><body style="margin:0"><iframe src="${siteUrl}" sandbox="${sandbox}" width="${W}" height="${H}" style="border:0;display:block"></iframe></body></html>`;
const outerServer = plain ? null : await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(outerHtml); });
const outerUrl = plain ? null : `http://127.0.0.1:${outerServer.address().port}/`;

const { browser, build, kind } = await launchBrowser({ kind: 'shell' });
log(`BROWSER: Chromium ${kind}, Playwright build ${build}, version ${browser.version()}, headless, page ${W} x ${H}`);
log(`SITE: ${siteUrl} (dist/, Access-Control-Allow-Origin: * on every answer)`);
log(plain ? 'OUTER: none: the site is opened plain, in no frame' : `OUTER: ${outerUrl} holds only: ${outerHtml.match(/<iframe[^>]*>/)[0]}`);
const { page } = await openPage(browser, { width: W, height: H });
const counts = { console: {}, pageerror: 0, requestfailed: 0, bad: 0 };
page.on('console', (m) => {
  counts.console[m.type()] = (counts.console[m.type()] ?? 0) + 1;
  const at = m.location();
  log(`CONSOLE ${m.type()}: ${m.text()}${at?.url ? `   (at ${at.url}:${at.lineNumber})` : ''}`);
});
page.on('pageerror', (e) => { counts.pageerror += 1; log(`PAGE ERROR: ${e?.stack ?? String(e)}`); });
page.on('requestfailed', (r) => { counts.requestfailed += 1; log(`REQUEST FAILED: ${r.method()} ${r.url()} : ${r.failure()?.errorText ?? ''} (frame ${r.frame()?.url() ?? '?'})`); });
page.on('response', (r) => { if (r.status() >= 400) { counts.bad += 1; log(`ANSWER ${r.status()}: ${r.url()}`); } });

const result = { sandbox, loads: false };
let rc = 1;
try {
  const tOpen = Date.now();
  await page.goto(plain ? siteUrl : outerUrl, { waitUntil: 'load', timeout: 180000 });
  let frame = page.mainFrame();
  if (!plain) {
    for (let i = 0; i < 100 && page.frames().length < 2; i += 1) await wait(100);
    frame = page.frames().find((f) => f !== page.mainFrame());
    if (!frame) throw new Error('The outer page has no frame.');
  }
  log(`FRAME: url ${frame.url()}`);
  const where = await frame.evaluate(() => ({ origin: self.origin, href: location.href, top: self === top, crossOriginIsolated: self.crossOriginIsolated, secure: self.isSecureContext }));
  log(`FRAME: inside it: ${JSON.stringify(where)}`);
  result.origin = where.origin;
  // 1. It loads or not.
  let has = false;
  try { await frame.waitForFunction(() => !!window.showcase, null, { timeout: 150000 }); has = true; } catch { has = false; }
  if (!has) {
    const body = await frame.evaluate(() => document.body?.innerText?.slice(0, 600) ?? '').catch((e) => `unreadable: ${e}`);
    log(`LOADS: NO: window.showcase is not there after 150 s. The page's own words: ${JSON.stringify(body)}`);
    throw new Error('does not load');
  }
  const ready = await Promise.race([frame.evaluate(() => window.showcase.ready.then(() => 'ready', (e) => `refused: ${e}`)), wait(150000).then(() => 'not after 150 s')]);
  const loadS = (Date.now() - tOpen) / 1000;
  result.loads = ready === 'ready'; result.loadSeconds = Number(loadS.toFixed(1)); result.ready = ready;
  log(`LOADS: ${ready === 'ready' ? 'YES' : 'NO'}: showcase.ready: ${ready}, ${loadS.toFixed(1)} s after the page was asked for`);
  if (ready !== 'ready') throw new Error('not ready');

  const read = () => frame.evaluate(() => {
    const s = window.showcase.state();
    const c = document.getElementById('view');
    const w = s.walker;
    return { tick: s.tick, feet: w ? w.feet.map((v) => Number(v.toFixed(3))) : null, yaw: w ? w.rig.yawDeg : null, gait: w?.gait ?? null, at: w?.table?.at ?? null, waterYM: w?.waterYM ?? null, fault: s.fault ?? null, preset: s.preset, scene: s.scene, standIn: s.standIn, followsRealTime: s.followsRealTime, held: document.pointerLockElement === c, lockErrors: window.__lockErrors ?? 0, lockChanges: window.__lockChanges ?? 0 };
  });
  const ticksOn = async (n, maxMs) => { const a = await read(); const t = Date.now(); for (;;) { const b = await read(); if (b.tick - a.tick >= n || Date.now() - t > maxMs) return b; await wait(200); } };
  // What the frame refuses, asked of the browser by code (each a read, or a call that changes nothing).
  const refusals = await frame.evaluate(() => {
    const tryIt = (f) => { try { const v = f(); return `ok${v === undefined ? '' : `: ${String(v)}`}`; } catch (e) { return `throws ${e.name}: ${e.message}`; } };
    document.addEventListener('pointerlockerror', () => { window.__lockErrors = (window.__lockErrors ?? 0) + 1; });
    document.addEventListener('pointerlockchange', () => { window.__lockChanges = (window.__lockChanges ?? 0) + 1; });
    return {
      localStorage: tryIt(() => typeof window.localStorage.length),
      sessionStorage: tryIt(() => typeof window.sessionStorage.length),
      historyReplaceState: tryIt(() => { history.replaceState(history.state, '', location.href); }),
      fullscreenEnabled: tryIt(() => document.fullscreenEnabled),
      cookie: tryIt(() => typeof document.cookie),
      xr: tryIt(() => typeof navigator.xr),
    };
  });
  log(`FRAME REFUSES OR ALLOWS: ${JSON.stringify(refusals)}`);
  result.refusals = refusals;

  const start = await read();
  log(`STATE at the start: ${JSON.stringify(start)}`);
  await ticksOn(8, 20000);
  const idle = await read();
  log(`CLOCK: tick ${start.tick} -> ${idle.tick} with no input`);

  // 3a. A move of the mouse before any click: no pointer taken, none asked for.
  await page.mouse.move(W / 2, H / 2);
  const m0 = await read();
  await page.mouse.move(W / 2 + 30, H / 2, { steps: 3 });
  const m1 = await ticksOn(8, 20000);
  result.turnBeforeClick = { yawBefore: m0.yaw, yawAfter: m1.yaw, pixels: 30 };
  log(`TURN before the click (pointer not taken, mouse 30 px right): yaw ${m0.yaw} -> ${m1.yaw}`);

  // 2. The click: does it take the pointer.
  await page.mouse.click(W / 2, H / 2);
  await wait(1000);
  const c1 = await ticksOn(4, 15000);
  result.pointerTaken = c1.held; result.lockErrors = c1.lockErrors; result.lockChanges = c1.lockChanges;
  log(`CLICK: document.pointerLockElement in the frame is the canvas: ${c1.held}; pointerlockerror events ${c1.lockErrors}, pointerlockchange events ${c1.lockChanges}; yaw ${c1.yaw}`);

  // 3b. A move of the mouse after the click.
  const m2 = await read();
  await page.mouse.move(W / 2 + 40, H / 2, { steps: 4 });
  const m3 = await ticksOn(8, 20000);
  result.turnAfterClick = { pointerTaken: m3.held, yawBefore: m2.yaw, yawAfter: m3.yaw, pixels: 40 };
  log(`TURN after the click (pointer taken: ${m3.held}, mouse 40 px right): yaw ${m2.yaw} -> ${m3.yaw}`);
  // Back, so that W goes the way the walker faced at the start.
  await page.mouse.move(W / 2, H / 2, { steps: 4 });
  const m4 = await ticksOn(8, 20000);
  log(`TURN back (mouse 40 px left): yaw ${m3.yaw} -> ${m4.yaw}`);

  // 4. W held: does the table leave its first state.
  const w0 = await read();
  const stood = [w0.at];
  await page.keyboard.down('KeyW');
  const tW = Date.now(); let last = w0; let lastLog = w0.tick;
  for (;;) {
    const s = await read();
    if (s.at !== stood[stood.length - 1]) { stood.push(s.at); log(`TABLE: ${stood.join(' -> ')} at tick ${s.tick}, feet ${JSON.stringify(s.feet)}`); }
    if (s.tick - lastLog >= 100) { lastLog = s.tick; log(`W held: tick ${s.tick}, feet ${JSON.stringify(s.feet)}, gait ${s.gait}, at ${s.at}${s.fault ? `, fault ${JSON.stringify(s.fault).slice(0, 200)}` : ''}`); }
    last = s;
    if (stood.length >= 2 && s.tick - w0.tick >= 60) break;
    if (s.tick - w0.tick > 1200 || Date.now() - tW > 330000) break;
    await wait(250);
  }
  await page.keyboard.up('KeyW');
  const moved = w0.feet && last.feet ? Math.hypot(last.feet[0] - w0.feet[0], last.feet[2] - w0.feet[2]) : null;
  result.w = { from: w0.at, stood, ticks: last.tick - w0.tick, movedM: moved === null ? null : Number(moved.toFixed(3)), feetFrom: w0.feet, feetTo: last.feet, gait: last.gait, fault: last.fault };
  log(`W: held ${last.tick - w0.tick} ticks: table ${stood.join(' -> ')}; feet ${JSON.stringify(w0.feet)} -> ${JSON.stringify(last.feet)} (${moved === null ? '?' : moved.toFixed(3)} m in plan); gait at the end ${last.gait}`);
  rc = 0;
} catch (e) {
  log(`STOPPED: ${e?.message ?? e}`);
}
await wait(500);
log(`COUNTS: console ${JSON.stringify(counts.console)}, page errors ${counts.pageerror}, failed requests ${counts.requestfailed}, answers of 400 and over ${counts.bad}; the site was asked ${asked} times, ${missing} not in it`);
log(`RESULT: ${JSON.stringify(result)}`);
await browser.close();
siteServer.closeAllConnections?.(); siteServer.close();
outerServer?.closeAllConnections?.(); outerServer?.close();
process.exit(rc);
