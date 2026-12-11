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
//   node frame3.mjs "<sandbox value, or the word plain for no frame>" <w | turn> <width of the page in pixels>
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
// The checkout whose dist/ is served and whose config and layout are read: SHOWCASE_ROOT, or the first clone.
const ROOT = process.env.SHOWCASE_ROOT ?? '/home/user/workspace/Swamp-Temple-Expedition';
const { launchBrowser, openPage } = await import(`${ROOT}/tools/lib/browser.mjs`);

const DIST = `${ROOT}/dist`;
const sandbox = process.argv[2] ?? 'allow-scripts';
const plain = sandbox === 'plain';
const WHAT = process.argv[3] ?? 'w';
const [W, H] = [Number(process.argv[4] ?? 160), Number(process.argv[5] ?? 90)];
const FRAME_H = Number(process.argv[5] ?? 90);
const O = { w: 'rest', yaw: 'untouched', steer: '0', take: '0', hint: '0', circle: '0', ...Object.fromEntries(process.argv.slice(6).map((a) => a.split('='))) };
const EARLY = { clicked: false };
const VIEW_H = WHAT === 'w' || WHAT === 'focus' ? FRAME_H : FRAME_H + 80;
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
log(`BROWSER: Chromium ${kind}, Playwright build ${build}, version ${browser.version()}, headless, page ${W} x ${VIEW_H}, frame ${W} x ${H}`);
log(`SITE: ${siteUrl} (${DIST}/, Access-Control-Allow-Origin: * on every answer)`);
log(plain ? 'OUTER: none: the site is opened plain, in no frame' : `OUTER: ${outerUrl} holds only: ${outerHtml.match(/<iframe[^>]*>/)[0]}`);
const { page } = await openPage(browser, { width: W, height: VIEW_H });
const counts = { console: {}, pageerror: 0, requestfailed: 0, bad: 0 };
page.on('console', (m) => {
  counts.console[m.type()] = (counts.console[m.type()] ?? 0) + 1;
  if (m.type() === 'error') counts.consoleErrors = (counts.consoleErrors ?? 0) + 1;
  if (m.text().includes('xr-spatial-tracking')) counts.xr = (counts.xr ?? 0) + 1;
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
  // The loading line (index.html, #loading): read by code before the page says it is ready, and again after.
  const loadingLine = () => frame.evaluate(() => { const e = document.getElementById('loading'); return e ? { there: true, hidden: e.hidden, display: getComputedStyle(e).display, words: e.textContent } : { there: false }; }).catch((e) => ({ unreadable: String(e) }));
  const hasNow = await frame.evaluate(() => ({ showcase: !!window.showcase, readyState: document.readyState })).catch(() => ({}));
  log(`LOADING LINE, ${((Date.now() - tOpen) / 1000).toFixed(1)} s after the page was asked for (${JSON.stringify(hasNow)}): ${JSON.stringify(await loadingLine())}`);
  // 1. It loads or not.
  let has = false;
  try { await frame.waitForFunction(() => !!window.showcase, null, { timeout: 150000 }); has = true; } catch { has = false; }
  if (!has) {
    const body = await frame.evaluate(() => document.body?.innerText?.slice(0, 600) ?? '').catch((e) => `unreadable: ${e}`);
    log(`LOADS: NO: window.showcase is not there after 150 s. The page's own words: ${JSON.stringify(body)}`);
    throw new Error('does not load');
  }
  if (WHAT === 'list' && O.w === 'first') {
    // W from the first tick: the one click and the key go down as soon as the page has window.showcase, before it says it is ready.
    await page.mouse.move(W / 2, Math.round(FRAME_H / 3)); await page.mouse.click(W / 2, Math.round(FRAME_H / 3)); await page.keyboard.down('KeyW');
    EARLY.clicked = true; EARLY.w = true;
    log(`EARLY: one left click at ${W / 2}, ${Math.round(FRAME_H / 3)} and W down, ${((Date.now() - tOpen) / 1000).toFixed(1)} s after the page was asked for, before showcase.ready`);
  } else if (WHAT === 'list' && O.w.startsWith('tick:')) {
    // W at tick N: on a head where every event costs the page a tick or more, the one click is made before the page says it is ready, so that W can go down at N. W is NOT down yet.
    await page.mouse.move(W / 2, Math.round(FRAME_H / 3)); await page.mouse.click(W / 2, Math.round(FRAME_H / 3));
    EARLY.clicked = true; EARLY.w = false;
    log(`EARLY: one left click at ${W / 2}, ${Math.round(FRAME_H / 3)}, ${((Date.now() - tOpen) / 1000).toFixed(1)} s after the page was asked for, before showcase.ready; W is not down yet`);
  }
  const ready = await Promise.race([frame.evaluate(() => window.showcase.ready.then(() => 'ready', (e) => `refused: ${e}`)), wait(150000).then(() => 'not after 150 s')]);
  const loadS = (Date.now() - tOpen) / 1000;
  result.loads = ready === 'ready'; result.loadSeconds = Number(loadS.toFixed(1)); result.ready = ready;
  log(`LOADS: ${ready === 'ready' ? 'YES' : 'NO'}: showcase.ready: ${ready}, ${loadS.toFixed(1)} s after the page was asked for`);
  log(`LOADING LINE at ready: ${JSON.stringify(await loadingLine())}`);
  if (ready !== 'ready') throw new Error('not ready');
  // The proofs' switch of the address (src/capture/catch-up.ts, `catchup=<ticks>`): the deputy's note n3916 wants no switch in the address and the log to name that it was off.
  const sw = await frame.evaluate(() => { let info = null; try { info = window.showcase.info?.().catchUp ?? null; } catch (e) { info = `info() threw: ${e}`; } return { href: location.href, search: location.search, catchUp: info }; });
  log(`SWITCH: the frame's address ${sw.href}, its query ${JSON.stringify(sw.search)}; the page's info().catchUp: ${JSON.stringify(sw.catchUp)}: the switch is ${sw.search === '' && sw.catchUp && sw.catchUp.lifted === false && sw.catchUp.asked === null ? 'OFF (no word in the address, nothing lifted)' : sw.catchUp && sw.catchUp.lifted ? 'ON' : 'not plainly off: read the line'}`);
  // On heads from 84ce1ac3f the line stays until the first frame drawn through after ready (src/main.ts, firstFrameAfter): it is read again until it is gone, at most 180 s.
  { const tR = Date.now(); let l = await loadingLine(); let reads = 1;
    while (l.there && !l.hidden && Date.now() - tR < 180000) { await wait(250); l = await loadingLine(); reads += 1; }
    const tk = await frame.evaluate(() => window.showcase.state().tick).catch(() => null);
    log(`LOADING LINE after ready, read ${reads} times over ${((Date.now() - tR) / 1000).toFixed(1)} s: ${l.there && l.hidden ? 'GONE' : 'STILL SHOWN'} ${((Date.now() - tOpen) / 1000).toFixed(1)} s after the page was asked for, the world's tick then ${tk}: ${JSON.stringify(l)}`); }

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
  const tools = () => frame.evaluate(() => { const s = window.showcase.state(); return { tick: s.tick, at: s.walker.table.at, tools: s.walker.table.tools, grip: s.walker.grip, things: Object.fromEntries(Object.entries(s.slots?.hands?.things ?? {}).map(([k, v]) => [k, v.place])) }; });
  log(`TOOLS at the start: ${JSON.stringify(await tools())}`);
  const DEG = 0.12; // config/showcase.json engine.desktopMouseDegreesPerPixel
  const Y = H / 2;
  if (WHAT === 'focus') {
    // Who has the keys: after a click on the canvas, and after the Tab key pressed in the outer page.
    const focus = async () => ({ frameHasFocus: await frame.evaluate(() => document.hasFocus()), frameActive: await frame.evaluate(() => document.activeElement?.tagName ?? null), outerActive: await page.evaluate(() => document.activeElement?.tagName ?? null), outerHasFocus: await page.evaluate(() => document.hasFocus()) });
    const tryW = async (label) => {
      const a = await read();
      await page.keyboard.down('KeyW');
      const b = await ticksOn(40, 60000);
      await page.keyboard.up('KeyW');
      const glide = b.feet[2] - a.feet[2];
      log(`W (${label}): ${b.tick - a.tick} ticks: feet ${JSON.stringify(a.feet)} -> ${JSON.stringify(b.feet)}, x moved ${(b.feet[0] - a.feet[0]).toFixed(3)} m, z ${glide.toFixed(3)} m, gait ${b.gait}`);
      return { ticks: b.tick - a.tick, from: a.feet, to: b.feet, gait: b.gait };
    };
    log(`FOCUS at the start: ${JSON.stringify(await focus())}`);
    result.wBeforeClick = await tryW('before any click');
    await page.mouse.move(W / 2, H / 2);
    await page.mouse.click(W / 2, H / 2);
    await wait(500);
    log(`FOCUS after a click on the canvas: ${JSON.stringify(await focus())}; grip ${JSON.stringify((await tools()).grip)}`);
    result.focusAfterClick = await focus();
    result.wAfterClick = await tryW('after a click on the canvas');
    await page.keyboard.press('Tab');
    await wait(300);
    log(`FOCUS after the Tab key: ${JSON.stringify(await focus())}`);
    result.focusAfterTab = await focus();
    result.wAfterTab = await tryW('after the Tab key');
  }
  if (WHAT === 'person') {
    // What a person might do at that address to get the keys (n3824, point 2). Real events only; the focus and the walk are read by code.
    const focus = async () => ({ frameHasFocus: await frame.evaluate(() => document.hasFocus()), frameActive: await frame.evaluate(() => document.activeElement?.tagName ?? null), outerActive: await page.evaluate(() => document.activeElement?.tagName ?? null) });
    const tryW = async (label) => {
      const f = await focus();
      const a = await read();
      await page.keyboard.down('KeyW');
      const b = await ticksOn(24, 60000);
      await page.keyboard.up('KeyW');
      const walks = b.gait === 'walk' || Math.abs(b.feet[0] - a.feet[0]) > 0.005;
      log(`TRY ${label}: focus in the frame ${f.frameHasFocus ? 'YES' : 'NO'} (${JSON.stringify(f)}); W ${walks ? 'WALKS' : 'does NOT walk'} (${b.tick - a.tick} ticks, gait ${b.gait}, x ${a.feet[0]} -> ${b.feet[0]})`);
      result.tries = [...(result.tries ?? []), { label, ...f, walks }];
    };
    const lay = await frame.evaluate(() => {
      const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { hidden: el.hidden, display: getComputedStyle(el).display, pointerEvents: getComputedStyle(el).pointerEvents, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      const at = (x, y) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName}${e.id ? `#${e.id}` : ''}` : null; };
      const w = innerWidth; const h = innerHeight;
      return { inner: [w, h], canvas: r(document.getElementById('view')), stage: r(document.getElementById('stage')), keys: r(document.getElementById('keys')), notice: r(document.getElementById('notice')), startPanel: r(document.getElementById('startPanel')), stats: r(document.getElementById('stats')), at: { centre: at(w / 2, h / 2), top: at(w / 2, 2), bottom: at(w / 2, h - 2), left: at(2, h / 2), right: at(w - 2, h / 2) }, keysWords: document.getElementById('keys')?.textContent?.slice(0, 80) ?? null };
    });
    log(`THE FRAME'S PAGE, by code: ${JSON.stringify(lay)}`);
    result.lay = lay;
    const outside = async () => { await page.mouse.click(W / 2, FRAME_H + 30); await wait(300); };
    await tryW('nothing done yet');
    await page.keyboard.press('Tab'); await wait(300);
    await tryW('the Tab key once');
    await page.keyboard.press('Tab'); await wait(300);
    await tryW('the Tab key a second time');
    await outside();
    await tryW('after a click on the outer page under the frame (to take the focus away again)');
    // A place in the frame's page that is not the picture: the first of top, bottom, left, right where the element under the point is not the canvas.
    const spots = { top: [W / 2, 2], bottom: [W / 2, FRAME_H - 2], left: [2, FRAME_H / 2], right: [W - 2, FRAME_H / 2] };
    const off = Object.keys(spots).find((k) => lay.at[k] !== null && lay.at[k] !== 'CANVAS#view');
    if (off) {
      await page.mouse.click(spots[off][0], spots[off][1]); await wait(300);
      await tryW(`a click in the frame outside the picture (${off}: on ${lay.at[off]})`);
      await outside();
    } else log('TRY a click in the frame outside the picture: there is no such place at top, bottom, left or right: the canvas lies under each');
    if (lay.keys && !lay.keys.hidden && lay.keys.w > 0 && lay.keys.h > 0) {
      const kx = lay.keys.x + Math.min(lay.keys.w / 2, 10); const ky = lay.keys.y + Math.min(lay.keys.h / 2, 5);
      const under = await frame.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName}${e.id ? `#${e.id}` : ''}` : null; }, [kx, ky]);
      await page.mouse.click(kx, ky); await wait(300);
      await tryW(`a click on the keys list at ${kx}, ${ky} (the element under the point: ${under})`);
    } else log(`TRY a click on the keys list: the list is not shown (${JSON.stringify(lay.keys)}); H shows it, and H is a key`);
  }
  if (WHAT === 'person2') {
    // Further things a person might do (n3824, point 2, second go): a press on the keys list where it is SEEN in the frame, a right click, a double click, a middle click. Real events only.
    const focus = async () => ({ frameHasFocus: await frame.evaluate(() => document.hasFocus()), frameActive: await frame.evaluate(() => document.activeElement?.tagName ?? null), outerActive: await page.evaluate(() => document.activeElement?.tagName ?? null) });
    await frame.evaluate(() => { for (const n of ['mousedown', 'pointerdown', 'contextmenu', 'auxclick']) document.addEventListener(n, (e) => { (window.__prev ??= []).push(`${n}/${e.button}:${e.defaultPrevented}`); }); });
    const prevented = () => frame.evaluate(() => { const v = window.__prev ?? []; window.__prev = []; return v.join(' '); });
    const tryW = async (label) => {
      const f = await focus();
      const pv = await prevented();
      const a = await read();
      await page.keyboard.down('KeyW');
      const b = await ticksOn(24, 60000);
      await page.keyboard.up('KeyW');
      const walks = b.gait === 'walk' || Math.abs(b.feet[0] - a.feet[0]) > 0.005;
      log(`TRY ${label}: focus in the frame ${f.frameHasFocus ? 'YES' : 'NO'} (${JSON.stringify(f)}); events seen at the document, name/button:defaultPrevented: ${pv || 'none'}; W ${walks ? 'WALKS' : 'does NOT walk'} (${b.tick - a.tick} ticks, gait ${b.gait}, x ${a.feet[0]} -> ${b.feet[0]})`);
      result.tries = [...(result.tries ?? []), { label, ...f, prevented: pv, walks }];
    };
    const k = await frame.evaluate(() => { const el = document.getElementById('keys'); if (!el) return null; const b = el.getBoundingClientRect(); return { hidden: el.hidden, display: getComputedStyle(el).display, pointerEvents: getComputedStyle(el).pointerEvents, x: b.x, y: b.y, w: b.width, h: b.height, inner: [innerWidth, innerHeight] }; });
    log(`THE KEYS LIST, by code: ${JSON.stringify(k)}`);
    if (k && !k.hidden && k.display !== 'none' && k.w > 0 && k.y + k.h > 6 && k.y < FRAME_H - 6) {
      const kx = Math.max(k.x, 0) + 10; const ky = Math.min(Math.max(k.y + 5, 5), Math.min(k.y + k.h, FRAME_H) - 5);
      const under = await frame.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName}${e.id ? `#${e.id}` : ''}` : null; }, [kx, ky]);
      await page.mouse.click(kx, ky); await wait(300);
      await tryW(`a click on the keys list where it is seen in the frame, at ${kx}, ${ky} (inside the list's box; the element under the point: ${under})`);
    } else log(`TRY a click on the keys list: no part of the list lies inside the frame (${JSON.stringify(k)})`);
    await page.mouse.click(W / 2, FRAME_H / 2, { button: 'right' }); await wait(300);
    await tryW('a right click on the picture');
    await page.mouse.dblclick(W / 2, FRAME_H / 2); await wait(300);
    await tryW('a double click on the picture');
    await page.mouse.click(W / 2, FRAME_H / 2, { button: 'middle' }); await wait(300);
    await tryW('a middle click on the picture');
    // The short turn (n3817 point 3 c, and round the outside). Few steps: each step of the mouse waits some 3 s on this machine.
    await page.mouse.move(0, Y, { steps: 2 });
    const c0 = await ticksOn(3, 20000);
    await page.mouse.move(W - 1, Y, { steps: 3 });
    const c1 = await ticksOn(3, 20000);
    log(`TURN (c): the whole width of the page (0 -> ${W - 1} px, 3 steps): yaw ${c0.yaw} -> ${c1.yaw} (${(c1.yaw - c0.yaw).toFixed(2)} degrees; ${DEG} degrees a pixel would be ${(-(W - 1) * DEG).toFixed(2)})`);
    await page.mouse.move(W - 1, H + 40, { steps: 2 });
    const d1 = await ticksOn(3, 20000);
    await page.mouse.move(0, H + 40, { steps: 3 });
    const d2 = await ticksOn(3, 20000);
    await page.mouse.move(0, Y, { steps: 2 });
    const d3 = await ticksOn(3, 20000);
    log(`TURN (d): out of the frame downwards at the right end: yaw ${d1.yaw}; left across under the frame over the empty outer page: yaw ${d2.yaw}; in again at the left end: yaw ${d3.yaw} (he ${Math.abs(d3.yaw - c1.yaw) < 1 ? 'KEEPS the turn' : 'does NOT keep the turn'})`);
    await page.mouse.move(W - 1, Y, { steps: 3 });
    const d4 = await ticksOn(3, 20000);
    log(`TURN (d): a second sweep of the whole width: yaw ${d3.yaw} -> ${d4.yaw} (${(d4.yaw - d3.yaw).toFixed(2)} degrees); from the start of (c) in all ${(d4.yaw - c0.yaw).toFixed(2)} degrees`);
    result.turn = { width: W, wholeWidth: c1.yaw - c0.yaw, afterOut: d1.yaw, afterUnder: d2.yaw, afterIn: d3.yaw, afterSecondSweep: d4.yaw, total: d4.yaw - c0.yaw };
  }
  if (WHAT === 'play' || WHAT === 'list') {
    // The deputy's note n3826, point 2: one left click on the picture (focus, was a hand closed), W held to landing.dock with the mouse steering,
    // the machete (E, mouse, wheel, left click), the hint line (#hint, read by code), the lantern (Q, mouse, wheel, right click). Real events only; every reading by code.
    const RAD = Math.PI / 180;
    const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
    const r3 = (v) => v.map((x) => Number(x.toFixed(3)));
    const hs = () => frame.evaluate(() => {
      const s = window.showcase.state(); const w = s.walker; const h = s.slots.hands;
      const hint = document.getElementById('hint'); const keys = document.getElementById('keys');
      return { tick: s.tick, at: w.table.at, tools: w.table.tools, feet: w.feet, yaw: w.rig.yawDeg, head: w.head.p, headQ: w.head.q, gait: w.gait, grip: w.grip,
        main: h.hands.main.pose.p, other: h.hands.other.pose.p, closed: { main: h.hands.main.closed, other: h.hands.other.closed }, holds: { main: h.hands.main.holds, other: h.hands.other.holds },
        machete: h.things.machete.pose.p, lantern: h.things.lantern.pose.p, places: { machete: h.things.machete.place, lantern: h.things.lantern.place },
        hint: hint ? { hidden: hint.hidden, words: hint.textContent } : null, keysHidden: keys ? keys.hidden : null, fault: s.fault ?? null };
    });
    const focus = async () => ({ frameHasFocus: await frame.evaluate(() => document.hasFocus()), outerActive: await page.evaluate(() => document.activeElement?.tagName ?? null) });
    let lastHint = 'not read yet';
    const noteHint = (s, where) => { const now = s.hint === null ? 'no #hint element' : s.hint.hidden ? 'hidden' : `SHOWN: ${JSON.stringify(s.hint.words)}`; if (now !== lastHint) { lastHint = now; log(`HINT (${where}): tick ${s.tick}, at ${s.at}: #hint ${now}; the keys list hidden: ${s.keysHidden}`); } };
    const after = async (n, maxMs = 60000) => { const a = await hs(); const t = Date.now(); for (;;) { const b = await hs(); noteHint(b, 'waiting'); if (b.tick - a.tick >= n || Date.now() - t > maxMs) return b; await wait(200); } };
    let [mx, my] = [W / 2, Math.round(FRAME_H / 3)];
    const s0 = await hs();
    noteHint(s0, 'at the start, before any event');
    log(`THINGS at the start: machete ${JSON.stringify(r3(s0.machete))} ${s0.places.machete}; lantern ${JSON.stringify(r3(s0.lantern))} ${s0.places.lantern}; hands main ${JSON.stringify(r3(s0.main))} other ${JSON.stringify(r3(s0.other))}`);
    // The mouse turns him by so many degrees to the left. Where the frame is too narrow, the way back is made with the other hand's key held (the mouse then moves that hand and not the view).
    let parks = 0;
    let turnKeys = false;
    const turnBy = async (deg) => {
      if (turnKeys) {
        // The keys that turn (where the head has them): ArrowLeft turns him to the left, ArrowRight to the right, held until the state says he is there.
        const s = await hs(); const goal = s.yaw + deg; const key = deg > 0 ? 'ArrowLeft' : 'ArrowRight';
        await page.keyboard.down(key);
        const t = Date.now();
        for (;;) { const n = await hs(); const left = wrap(goal - n.yaw); if ((deg > 0 ? left <= 1 : left >= -1) || Date.now() - t > 120000) break; await wait(100); }
        await page.keyboard.up(key);
        return;
      }
      let px = -deg / DEG;
      for (let n = 0; n < 8 && Math.abs(px) >= 1; n += 1) {
        const room = px > 0 ? W - 4 - mx : mx - 4;
        const go = Math.sign(px) * Math.min(Math.abs(px), room);
        if (Math.abs(go) >= 1) { mx += go; await page.mouse.move(mx, my); px -= go; }
        if (Math.abs(px) >= 1) { await page.keyboard.down('KeyQ'); mx = px > 0 ? 4 : W - 4; await page.mouse.move(mx, my); await page.keyboard.up('KeyQ'); parks += 1; }
      }
    };
    const lookPitch = (q) => { const [x, y, z, w] = q; return Math.asin(Math.min(1, Math.max(-1, 2 * (w * x - y * z)))) / RAD; };
    const takeThing = async (hand, key, button, thing) => {
      const otherKey = key === 'KeyE' ? 'KeyQ' : 'KeyE';
      const side = (hand === 'main' ? 1 : -1) * 0.22;
      const originOf = (s) => { const f = s.yaw * RAD; return [s.head[0] + side * Math.cos(f), s.head[1] - 0.3, s.head[2] - side * Math.sin(f)]; };
      const polar = (O, P) => { const d = [P[0] - O[0], P[1] - O[1], P[2] - O[2]]; const len = Math.hypot(...d); return { yaw: Math.atan2(-d[0], -d[2]) / RAD, pitch: Math.asin(d[1] / len) / RAD, len }; };
      let s = await hs();
      // Face it, and stand so that it lies within the hand's reach (0.3 to 0.9 m from the shoulder).
      for (let n = 0; n < 6; n += 1) {
        s = await after(2, 8000);
        const T = s[thing];
        const err = wrap(Math.atan2(-(T[0] - s.head[0]), -(T[2] - s.head[2])) / RAD - s.yaw);
        if (Math.abs(err) > 2) { await turnBy(err); continue; }
        const far = polar(originOf(s), T).len;
        if (far > 0.88) { await page.keyboard.down('KeyW'); await after(6, 8000); await page.keyboard.up('KeyW'); continue; }
        if (far < 0.34) { await page.keyboard.down('KeyS'); await after(6, 8000); await page.keyboard.up('KeyS'); continue; }
        break;
      }
      s = await after(2, 8000);
      log(`${thing}: he stands at ${JSON.stringify(r3(s.feet))}, yaw ${s.yaw.toFixed(1)}, in ${s.at}; the thing at ${JSON.stringify(r3(s[thing]))}, ${polar(originOf(s), s[thing]).len.toFixed(2)} m from the shoulder; the mouse went back with a hand's key held ${parks} times so far`);
      await page.keyboard.press('KeyR');
      await page.keyboard.down(key);
      // The aim, from where the hand is held when nothing has moved it (0, 0, 0.3 m), then set right by what the page says of the hand.
      let have = { yaw: s.yaw, pitch: lookPitch(s.headQ), len: 0.3 };
      let off = null;
      for (let n = 0; n < 5; n += 1) {
        const want = polar(originOf(s), s[thing]);
        let needX = -wrap(want.yaw - have.yaw) / DEG; let needY = -(want.pitch - have.pitch) / DEG;
        for (let m = 0; m < 6 && (Math.abs(needX) >= 1 || Math.abs(needY) >= 1); m += 1) {
          const goX = Math.max(4 - mx, Math.min(W - 4 - mx, needX)); const goY = Math.max(4 - my, Math.min(FRAME_H - 4 - my, needY));
          if (Math.abs(goX) >= 1 || Math.abs(goY) >= 1) { mx += goX; my += goY; await page.mouse.move(mx, my); needX -= goX; needY -= goY; }
          if (Math.abs(needX) >= 1 || Math.abs(needY) >= 1) {
            // No room left in the frame: the way back is made with the other hand's key held.
            await page.keyboard.up(key); await page.keyboard.down(otherKey);
            if (Math.abs(needX) >= 1) mx = needX > 0 ? 4 : W - 4;
            if (Math.abs(needY) >= 1) my = needY > 0 ? 4 : FRAME_H - 4;
            await page.mouse.move(mx, my); await page.keyboard.up(otherKey); await page.keyboard.down(key); parks += 1;
          }
        }
        const notches = Math.round((Math.min(0.9, Math.max(0.3, want.len)) - have.len) / 0.05);
        for (let k = 0; k < Math.abs(notches); k += 1) await page.mouse.wheel(0, notches > 0 ? -100 : 100);
        s = await after(2, 8000);
        have = polar(originOf(s), s[hand]);
        off = Math.hypot(s[hand][0] - s[thing][0], s[hand][1] - s[thing][1], s[hand][2] - s[thing][2]);
        log(`${thing}: ${key} held, the mouse at ${mx.toFixed(0)}, ${my.toFixed(0)}, the wheel ${notches} notches: the ${hand} hand at ${JSON.stringify(r3(s[hand]))}, ${off.toFixed(3)} m from the thing`);
        if (off < 0.05) break;
      }
      await page.mouse.down({ button }); await wait(150); await page.mouse.up({ button });
      await page.keyboard.up(key);
      let t = await after(2, 8000);
      log(`${thing}: the ${button} button pressed and let go at tick ${t.tick}: grip ${JSON.stringify(t.grip)}, hands closed ${JSON.stringify(t.closed)}, holds ${JSON.stringify(t.holds)}, the table's tools ${JSON.stringify(t.tools)}`);
      for (let n = 0; n < 12 && t.tools[thing] === 'found'; n += 1) { t = await after(20, 30000); }
      log(`${thing}: ${t.tools[thing] !== 'found' ? 'TAKEN' : 'NOT taken'}: at tick ${t.tick} the table says ${JSON.stringify(t.tools)}, the hands' things ${JSON.stringify(t.places)}, holds ${JSON.stringify(t.holds)}, grip ${JSON.stringify(t.grip)}; ${off === null ? '' : `the hand was ${off.toFixed(3)} m from it at the press`}`);
      noteHint(t, `after the ${thing}`);
      return { taken: t.tools[thing] !== 'found', tick: t.tick, tools: t.tools, offM: off };
    };
    if (WHAT === 'play') {
    // 1. ONE left click on the picture.
    await frame.evaluate(() => { for (const n of ['mousedown', 'pointerdown']) document.addEventListener(n, (e) => { (window.__prev ??= []).push(`${n}/${e.button}:${e.defaultPrevented}`); }); });
    log(`FOCUS before the click: ${JSON.stringify(await focus())}`);
    await page.mouse.move(mx, my);
    await page.mouse.click(mx, my);
    await wait(500);
    const c = await after(3, 15000);
    const f1 = await focus();
    const pv = await frame.evaluate(() => (window.__prev ?? []).join(' '));
    log(`ONE LEFT CLICK on the picture at ${mx}, ${my}: focus in the frame ${f1.frameHasFocus ? 'YES' : 'NO'} (${JSON.stringify(f1)}); events at the document, name/button:defaultPrevented: ${pv}; a hand closed by it: ${c.grip.main || c.grip.other || c.closed.main || c.closed.other ? 'YES' : 'NO'} (grip ${JSON.stringify(c.grip)}, hands closed ${JSON.stringify(c.closed)}); pointerLockElement set: ${(await read()).held}`);
    result.click = { ...f1, prevented: pv, grip: c.grip, closed: c.closed };
    {
      const a = await hs();
      await page.keyboard.down('KeyW');
      const b = await after(24, 60000);
      const walks = b.gait === 'walk' || Math.hypot(b.feet[0] - a.feet[0], 0) > 0.005;
      log(`W after that one click: ${walks ? 'WALKS' : 'does NOT walk'} (${b.tick - a.tick} ticks, gait ${b.gait}, feet ${JSON.stringify(r3(a.feet))} -> ${JSON.stringify(r3(b.feet))})`);
      result.wWalks = walks;
      if (!walks) { await page.keyboard.up('KeyW'); throw new Error('W does not walk after the one left click: the run ends here'); }
    }
    // 2. W held, the mouse steering, to the layout's point on the platform.
    const TO = [3.4, 64.2];
    const w0 = await hs();
    const stood = [w0.at];
    let moveTick = -1; let last = w0; let lastLog = w0.tick;
    const tW = Date.now();
    for (;;) {
      const s = await hs();
      last = s; noteHint(s, 'walking');
      if (s.at !== stood[stood.length - 1]) { stood.push(s.at); log(`TABLE: ${stood.join(' -> ')} at tick ${s.tick}, feet ${JSON.stringify(r3(s.feet))}`); }
      if (s.tick - lastLog >= 100) { lastLog = s.tick; log(`W held: tick ${s.tick}, feet ${JSON.stringify(r3(s.feet))}, yaw ${s.yaw.toFixed(1)}, gait ${s.gait}, at ${s.at}, mouse at ${mx.toFixed(0)} px${s.fault ? `, fault ${JSON.stringify(s.fault).slice(0, 200)}` : ''}`); }
      const dx = TO[0] - s.feet[0]; const dz = TO[1] - s.feet[2];
      if (Math.hypot(dx, dz) < 0.15) break;
      if (s.at === 'landing.dock' && s.feet[2] < 64.3) break;
      if (s.tick - w0.tick > 1600 || Date.now() - tW > 780000) break;
      const err = wrap(Math.atan2(-dx, -dz) / RAD - s.yaw);
      if (s.tick > moveTick && Math.abs(err) > 0.5) {
        const next = Math.min(W - 4, Math.max(4, mx - err / DEG));
        if (Math.abs(next - mx) >= 1) { mx = next; await page.mouse.move(mx, my); moveTick = (await hs()).tick; }
      }
      await wait(250);
    }
    await page.keyboard.up('KeyW');
    const dockTick = last.tick;
    log(`W: held ${last.tick - w0.tick} ticks with the mouse steering: table ${stood.join(' -> ')}; feet ${JSON.stringify(r3(w0.feet))} -> ${JSON.stringify(r3(last.feet))}; landing.dock reached: ${last.at === 'landing.dock' ? 'YES' : 'NO'}`);
    result.w = { stood, ticks: last.tick - w0.tick, feetTo: r3(last.feet), dock: last.at === 'landing.dock' };
    log(`THINGS on the dock: machete ${JSON.stringify(r3(last.machete))} ${last.places.machete}; lantern ${JSON.stringify(r3(last.lantern))} ${last.places.lantern}; head ${JSON.stringify(r3(last.head))}`);
    if (last.at === 'landing.dock') {
      try { result.machete = await takeThing('main', 'KeyE', 'left', 'machete'); } catch (e) { log(`machete: STOPPED: ${e?.message ?? e}`); }
      // The hint line: 12 s of the table's own seconds (720 ticks) with no act; read on every tick read.
      const from = result.machete?.taken ? result.machete.tick : dockTick;
      const tH = Date.now();
      for (;;) { const s = await after(40, 60000); if ((s.hint && !s.hint.hidden) || s.tick - from > 800 || Date.now() - tH > 600000) { log(`HINT: ${s.tick - from} ticks (${((s.tick - from) / 60).toFixed(1)} s of the table's clock) after the last act, at ${s.at}, tools ${JSON.stringify(s.tools)}: #hint ${s.hint === null ? 'is not in the page' : s.hint.hidden ? 'NOT shown' : `SHOWN: ${JSON.stringify(s.hint.words)}`}; the keys list hidden: ${s.keysHidden}`); result.hint = { ticksAfterAct: s.tick - from, ...s.hint }; break; } }
      try { result.lantern = await takeThing('other', 'KeyQ', 'right', 'lantern'); } catch (e) { log(`lantern: STOPPED: ${e?.message ?? e}`); }
      const end = await after(30, 40000);
      log(`AT THE END: tick ${end.tick}, at ${end.at}, tools ${JSON.stringify(end.tools)}, holds ${JSON.stringify(end.holds)}, feet ${JSON.stringify(r3(end.feet))}, fault ${JSON.stringify(end.fault)}; the mouse went back with a hand's key held ${parks} times`);
      noteHint(end, 'at the end');
    }
    } else {
      // The deputy's note n3841, point 3: one case of the list a run. Options after the frame's height, as name=value:
      //   w=first | tick:N | rest      when W goes down: as soon as the page has window.showcase; at tick N; once the boat lies still
      //   yaw=untouched | <degrees>    the view left as the page starts it, or turned by the mouse to this yaw before W
      //   steer=0 | 1 | keys           W alone, the mouse steering, or the arrow keys steering, to the layout's point on the platform
      //   take=0 | 1 | plain          the machete and the lantern on the dock: 1 by E, Q, the mouse and the wheel; plain by the keys, the buttons and the wheel with the pointer not moved
      //   hint=0 | 1                   wait for the hint line between the two (720 ticks)
      //   circle=0 | 1                 a full circle by ArrowLeft, then the pointer out of the frame and back
      log(`OPTIONS: ${JSON.stringify(O)}`);
      let moves = 0;
      // W at tick N: every read of the page costs about a tick here, so the click, the mouse's move for the yaw and W go down with one read alone between them, and the
      // lines about the click are read after W is down. The yaw before the click is the page's own start, read at the start (s0).
      let lean = null;
      const clickAt = [mx, my];
      if (O.w.startsWith('tick:')) {
        const n = Number(O.w.slice(5));
        if (!EARLY.clicked) { await page.mouse.move(mx, my); await page.mouse.click(mx, my); }
        let px = 0;
        if (O.yaw !== 'untouched') { px = Math.round(-(Number(O.yaw) - s0.yaw) / DEG); mx += px; await page.mouse.move(mx, my); }
        let s = await hs(); const firstRead = s.tick;
        while (s.tick < n) { await wait(10); s = await hs(); }
        await page.keyboard.down('KeyW');
        lean = { n, px, firstRead, at: s };
      } else if (!EARLY.clicked) { await page.mouse.move(mx, my); await page.mouse.click(mx, my); await wait(300); }
      { const move = page.mouse.move.bind(page.mouse); page.mouse.move = (...a) => { moves += 1; return move(...a); }; }
      const f1 = await focus();
      const c = await hs();
      log(`ONE LEFT CLICK on the picture at ${clickAt[0]}, ${clickAt[1]}${EARLY.clicked ? (EARLY.w ? ' (made before the page was ready, with W down at once)' : ' (made before the page was ready; W not down then)') : ''}: focus in the frame ${f1.frameHasFocus ? 'YES' : 'NO'} (${JSON.stringify(f1)}); a hand closed by it: ${c.grip.main || c.grip.other ? 'YES' : 'NO'} (grip ${JSON.stringify(c.grip)}); tick ${c.tick}, yaw ${c.yaw}, feet ${JSON.stringify(r3(c.feet))}, gait ${c.gait}`);
      result.click = { ...f1, grip: c.grip };
      if (lean) {
        if (O.yaw !== 'untouched') log(`YAW: right after the click and before W the mouse moved ${lean.px} whole px (${lean.px < 0 ? 'to the left' : 'to the right'}): yaw ${s0.yaw} at the start -> ${lean.at.yaw} at the read before W (asked for ${O.yaw}; whole pixels at 0.12 degrees each, kept as note n3908 says)`);
        else log(`YAW: the view is left as the page starts it: ${lean.at.yaw}`);
      } else if (O.yaw !== 'untouched') {
        // Whole pixels: the page turns 0.12 degrees a pixel, so +5.03 from -5.03 is 84 px to the left and gives +5.05 (the deputy's note n3908: keep 84 px, and say so in the raw).
        const px = Math.round(-(Number(O.yaw) - c.yaw) / DEG);
        mx += px; await page.mouse.move(mx, my);
        const y = await after(2, 8000);
        log(`YAW: the mouse moved ${px} whole px (${px < 0 ? 'to the left' : 'to the right'}): yaw ${c.yaw} -> ${y.yaw} (asked for ${O.yaw}; whole pixels at 0.12 degrees each, kept as note n3908 says)`);
      } else log(`YAW: the view is left as the page starts it: ${c.yaw}`);
      let wDownTick = null;
      if (O.w === 'first') {
        let s = await after(2, 8000);
        if (s.gait !== 'walk') { await page.keyboard.up('KeyW'); await page.keyboard.down('KeyW'); s = await after(2, 8000); log(`W: the press made before the page was ready did not walk him (a real held key repeats, this one does not): pressed again at tick ${s.tick}; gait now ${s.gait}`); wDownTick = s.tick; } else { log(`W: down since before the page was ready; at tick ${s.tick} gait ${s.gait}, feet ${JSON.stringify(r3(s.feet))}`); wDownTick = 0; }
      } else if (O.w.startsWith('tick:')) {
        const n = Number(O.w.slice(5));
        let s;
        if (lean) s = lean.at;
        else { s = await hs(); while (s.tick < n) { await wait(s.tick < n - 2 ? 60 : 10); s = await hs(); } await page.keyboard.down('KeyW'); }
        wDownTick = s.tick;
        log(`W: down at tick ${s.tick} (asked for ${n}${lean ? `; the first read after the click was at tick ${lean.firstRead}; the click's own lines above were read after W was down` : ''}), feet ${JSON.stringify(r3(s.feet))}, yaw ${s.yaw}`);
        // How the page's tick moves here between reads (config clock.maxCatchUpTicks: at most so many ticks for one drawn frame): 12 reads, 400 ms apart, W held all the while.
        { const seen = []; const tS = Date.now(); for (let k = 0; k < 12; k += 1) { const q = await hs(); seen.push(`${((Date.now() - tS) / 1000).toFixed(1)} s: ${q.tick}`); await wait(400); } log(`TICKS SEEN after W went down (12 reads, 400 ms apart): ${seen.join('; ')}`); }
      } else {
        // The boat's rest: he stands still in it, so his feet stop moving once it lies still.
        let ref = await hs(); const tR = Date.now();
        for (;;) { const s = await after(6, 60000); if (s.tick - ref.tick >= 6 && s.tick > 60 && Math.abs(s.feet[2] - ref.feet[2]) < 1e-4 && Math.abs(s.feet[0] - ref.feet[0]) < 1e-4) { ref = s; break; } ref = s; if (s.tick > 1500 || Date.now() - tR > 840000) { log(`W: the boat was not at rest by tick ${s.tick}`); break; } }
        await page.keyboard.down('KeyW'); wDownTick = ref.tick;
        log(`W: down at the boat's rest, tick ${ref.tick}, feet ${JSON.stringify(r3(ref.feet))}, yaw ${ref.yaw}`);
      }
      // W held to the dock, or to where he is held.
      const TO = [3.4, 64.2];
      const w0 = await hs();
      const stood = [w0.at];
      let last = w0; let lastLog = w0.tick; let moveTick = -1; let ref = { tick: w0.tick, feet: w0.feet }; let heldAt = null;
      const tW = Date.now(); let turning = null;
      const walkOn = async (maxTicks, steer, maxMs = 900000) => {
        const tFrom = Date.now();
        const from = (await hs()).tick; ref = { tick: from, feet: last.feet };
        for (;;) {
          const s = await hs();
          last = s; noteHint(s, 'walking');
          if (s.at !== stood[stood.length - 1]) { stood.push(s.at); log(`TABLE: ${stood.join(' -> ')} at tick ${s.tick}, feet ${JSON.stringify(r3(s.feet))}`); }
          if (s.tick - lastLog >= 100) { lastLog = s.tick; log(`W held: tick ${s.tick}, feet ${JSON.stringify(r3(s.feet))}, yaw ${s.yaw.toFixed(2)}, gait ${s.gait}, at ${s.at}`); }
          if (s.at === 'landing.dock') return 'dock';
          if (Math.hypot(s.feet[0] - ref.feet[0], s.feet[2] - ref.feet[2]) > 0.003) ref = { tick: s.tick, feet: s.feet };
          else if (s.tick - ref.tick >= 40) return 'held';
          if (s.tick - from > maxTicks || Date.now() - tFrom > maxMs) return 'limit';
          if (steer === 'keys') {
            // The arrow keys steer: one is held while he faces more than 3 degrees off the layout's point on the platform.
            const err = wrap(Math.atan2(-(TO[0] - s.feet[0]), -(TO[1] - s.feet[2])) / RAD - s.yaw);
            const want = err > 3 ? 'ArrowLeft' : err < -3 ? 'ArrowRight' : null;
            if (want !== turning) { if (turning) await page.keyboard.up(turning); if (want) await page.keyboard.down(want); turning = want; }
          } else if (steer) {
            const dx = TO[0] - s.feet[0]; const dz = TO[1] - s.feet[2];
            const err = wrap(Math.atan2(-dx, -dz) / RAD - s.yaw);
            if (s.tick > moveTick && Math.abs(err) > 0.5) { const next = Math.min(W - 4, Math.max(4, mx - err / DEG)); if (Math.abs(next - mx) >= 1) { mx = next; await page.mouse.move(mx, my); moveTick = (await hs()).tick; } }
          }
          await wait(200);
        }
      };
      let how = await walkOn(1600, O.steer === 'keys' ? 'keys' : O.steer === '1');
      if (turning) { await page.keyboard.up(turning); turning = null; }
      log(`W: ${how === 'dock' ? 'REACHED landing.dock' : how === 'held' ? 'HELD: his feet have not moved for 40 ticks with W down' : 'the limit of ticks or minutes was reached'}: tick ${last.tick} (${last.tick - w0.tick} ticks of W), feet ${JSON.stringify(r3(last.feet))}, yaw ${last.yaw.toFixed(2)}, gait ${last.gait}, at ${last.at}; table ${stood.join(' -> ')}`);
      result.w = { downTick: wDownTick, how, tick: last.tick, feet: r3(last.feet), yaw: last.yaw, at: last.at };
      if (how === 'held') {
        heldAt = r3(last.feet);
        // What frees him, W still down: A a moment; then a turn by the mouse to the left, 10 degrees at a time; then to the right.
        const tries = [
          ['A held 12 ticks beside W', async () => { await page.keyboard.down('KeyA'); await after(12, 20000); await page.keyboard.up('KeyA'); }],
          ['A held 24 ticks more beside W', async () => { await page.keyboard.down('KeyA'); await after(24, 30000); await page.keyboard.up('KeyA'); }],
          ['the mouse 166 px to the left (20 degrees to the left)', async () => { mx = Math.max(4, mx - 166); await page.mouse.move(mx, my); }],
          ['S held 12 ticks, then W again', async () => { await page.keyboard.up('KeyW'); await page.keyboard.down('KeyS'); await after(12, 20000); await page.keyboard.up('KeyS'); await page.keyboard.down('KeyW'); }],
        ];
        for (const [name, act] of tries) {
          await act();
          how = await walkOn(120, false, 240000);
          log(`FREE, ${name}: ${how === 'dock' ? 'FREED: he REACHED landing.dock' : how === 'held' ? 'still HELD' : 'moving, but not at the dock after 120 ticks'}: tick ${last.tick}, feet ${JSON.stringify(r3(last.feet))}, yaw ${last.yaw.toFixed(2)}, at ${last.at}`);
          result.freed = { by: name, how, heldAt };
          if (how === 'dock') break;
        }
      }
      await page.keyboard.up('KeyW');
      const dockTick = last.tick;
      if (last.at === 'landing.dock' && (O.take !== '0' || O.circle === '1')) {
        // Does the head have keys that turn? ArrowLeft held 6 ticks: a turn of the yaw says yes; a step to the side says it still walks.
        const k0 = await hs();
        await page.keyboard.down('ArrowLeft'); const k1 = await after(6, 15000); await page.keyboard.up('ArrowLeft');
        turnKeys = Math.abs(wrap(k1.yaw - k0.yaw)) > 0.5;
        log(`KEYS THAT TURN: ArrowLeft held ${k1.tick - k0.tick} ticks: yaw ${k0.yaw.toFixed(2)} -> ${k1.yaw.toFixed(2)}, feet ${JSON.stringify(r3(k0.feet))} -> ${JSON.stringify(r3(k1.feet))}: ${turnKeys ? 'it TURNS him' : 'it does NOT turn him'}`);
        result.turnKeys = turnKeys;
      }
      if (last.at === 'landing.dock' && O.take === 'plain') {
        // The deputy's note n3843: both things by plain means alone: the view turned by the arrow keys, the head tilted by I and K, the mouse left where the
        // one click put it (its buttons and its wheel are used; the pointer is not moved), no E or Q held with the mouse, nothing brought back from outside.
        const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        // Where a hand closes on a thing (src/hands/places.ts, gripPoint): the machete at its place; the lantern, while it hangs where it was found, at the height it hangs by:
        // the top of the near mooring post's solid less hands.build.postHookBelowTopM. A closing hand takes it within hands.build.reachM of that point.
        const cfg = JSON.parse(fs.readFileSync(`${ROOT}/config/showcase.json`, 'utf8'));
        const lay = JSON.parse(fs.readFileSync(`${ROOT}/world/layout.json`, 'utf8'));
        const post = lay.areas.flatMap((a) => a.solids ?? []).find((x) => (x.name ?? '').startsWith('Near mooring post'));
        const REACH = cfg.hands.build.reachM;
        const hookY = post.centre[1] + post.size[1] / 2 - cfg.hands.build.postHookBelowTopM;
        const gripOf = (s, thing) => (thing === 'lantern' && s.places.lantern === 'found' ? [s.lantern[0], hookY, s.lantern[2]] : s[thing]);
        log(`GRIPS: reach ${REACH} m; the lantern's grip while it hangs is at y ${hookY} (the post's top ${post.centre[1] + post.size[1] / 2} less ${cfg.hands.build.postHookBelowTopM}), its place at y ${r3(last.lantern)[1]}`);
        // Over how many ticks of a held key the take would hold: the hand's place by the sums of src/capture/hand-rest.ts (0.22 m to its side of the head, `down` below the eyes, `reach` out
        // along the view), the view turned or tilted away from where it is until the hand is farther than the reach from the grip. 1.5 degrees a tick. RECKONED, not pressed.
        const windowOf = (s, hand, thing, down) => {
          const side = (hand === 'main' ? 1 : -1) * 0.22; const G = gripOf(s, thing); const p0 = lookPitch(s.headQ);
          const O0 = [s.head[0] + side * Math.cos(s.yaw * RAD), s.head[1] - down, s.head[2] - side * Math.sin(s.yaw * RAD)];
          const reach = dist(s[hand], O0);
          const at = (yaw, pitch) => { const f = yaw * RAD; const t = pitch * RAD; return [s.head[0] + side * Math.cos(f) - Math.sin(f) * Math.cos(t) * reach, s.head[1] - down + Math.sin(t) * reach, s.head[2] - side * Math.sin(f) - Math.cos(f) * Math.cos(t) * reach]; };
          const model = dist(at(s.yaw, p0), s[hand]);
          const span = (f, low, high) => { if (!f(0)) return 0; let a = 0; while (a - 0.1 >= low && f(a - 0.1)) a -= 0.1; let b = 0; while (b + 0.1 <= high && f(b + 0.1)) b += 0.1; return b - a; };
          const yawDeg = span((d) => dist(at(s.yaw + d, p0), G) <= REACH, -180, 180);
          const pitchDeg = span((d) => dist(at(s.yaw, p0 + d), G) <= REACH, -85 - p0, 85 - p0);
          return { gap: dist(s[hand], G), reach, yawDeg, pitchDeg, yawTicks: yawDeg / 1.5, pitchTicks: pitchDeg / 1.5, model };
        };
        const faceByKeys = async (thing) => { for (let n = 0; n < 5; n += 1) { const s = await hs(); const T = s[thing]; const err = wrap(Math.atan2(-(T[0] - s.head[0]), -(T[2] - s.head[2])) / RAD - s.yaw); if (Math.abs(err) <= 3) return s; await turnBy(err); } return hs(); };
        const tiltTo = async (deg) => {
          let s = await hs(); let p = lookPitch(s.headQ);
          if (Math.abs(deg - p) < 1.5) return s;
          const key = deg > p ? 'KeyI' : 'KeyK';
          await page.keyboard.down(key); const t = Date.now();
          for (;;) { s = await hs(); p = lookPitch(s.headQ); if ((key === 'KeyI' ? p >= deg - 0.8 : p <= deg + 0.8) || Date.now() - t > 120000) break; await wait(100); }
          await page.keyboard.up(key);
          return after(2, 8000);
        };
        const pressTry = async (button, hand, thing, label, down) => {
          const b = await hs(); const w = windowOf(b, hand, thing, down);
          await page.mouse.down({ button }); await wait(120); await page.mouse.up({ button });
          const t = await after(3, 10000);
          const taken = t.tools[thing] !== 'found';
          log(`${thing}, ${label}: he stands at ${JSON.stringify(r3(b.feet))}, yaw ${b.yaw.toFixed(1)}, head tilted ${lookPitch(b.headQ).toFixed(1)}; the ${hand} hand at ${JSON.stringify(r3(b[hand]))}, ${w.gap.toFixed(3)} m from the grip ${JSON.stringify(r3(gripOf(b, thing)))} (reach ${REACH}); the ${button} button pressed at tick ${b.tick}: ${taken ? 'TAKEN' : 'NOT taken'} (table ${JSON.stringify(t.tools)}, holds ${JSON.stringify(t.holds)})`);
          log(`${thing}, the same: RECKONED from where he stands, the hand ${w.reach.toFixed(2)} m out: the take would hold over ${w.yawDeg.toFixed(1)} degrees of turn = ${w.yawTicks.toFixed(1)} ticks of a held arrow, and over ${w.pitchDeg.toFixed(1)} degrees of tilt = ${w.pitchTicks.toFixed(1)} ticks of I or K held${w.yawTicks < 6 ? ': FEWER THAN SIX ticks of the arrow' : ''} (the sum's hand lies ${w.model.toFixed(3)} m from the page's hand)`);
          if (!taken) { await page.mouse.down({ button }); await wait(120); await page.mouse.up({ button }); await after(2, 8000); }
          return { taken, gapM: Number(w.gap.toFixed(3)), tick: t.tick, way: label, yawTicks: Number(w.yawTicks.toFixed(1)), pitchTicks: Number(w.pitchTicks.toFixed(1)) };
        };
        if (!turnKeys) log('PLAIN TAKES: ArrowLeft does not turn him on this head: the things are tried from the way he faces as he stepped off');
        // The view laid by the four keys so that a hand with no aim of its own lies toward the thing: the hand's shoulder (0.22 m to its side of the head, `down` below the eyes)
        // is turned and tilted at the thing. A hand at rest lies 0.45 m out, 0.15 m below the eyes; one the wheel has moved lies 0.3 to 0.9 m out, 0.3 m below.
        const polarOf = (O, P) => { const d = [P[0] - O[0], P[1] - O[1], P[2] - O[2]]; const len = Math.hypot(...d); return { yaw: Math.atan2(-d[0], -d[2]) / RAD, pitch: Math.asin(d[1] / len) / RAD, len, flat: Math.hypot(d[0], d[2]) }; };
        const shoulder = (s, hand, down) => { const side = (hand === 'main' ? 1 : -1) * 0.22; const f = s.yaw * RAD; return [s.head[0] + side * Math.cos(f), s.head[1] - down, s.head[2] - side * Math.sin(f)]; };
        const layView = async (hand, thing, down) => {
          let pol = null;
          for (let n = 0; n < 5; n += 1) {
            const s = await hs();
            pol = polarOf(shoulder(s, hand, down), gripOf(s, thing));
            const err = wrap(pol.yaw - s.yaw);
            if (Math.abs(err) > 2.5 && turnKeys) { await turnBy(err); continue; }
            await tiltTo(Math.max(-85, Math.min(85, pol.pitch)));
            break;
          }
          return pol;
        };
        const wheelOut = async (hand, thing) => {
          let best = Infinity; let notches = 0; const gaps = [];
          for (let n = 1; n <= 12; n += 1) { await page.mouse.wheel(0, -100); const x = await after(1, 6000); const g = dist(x[hand], gripOf(x, thing)); gaps.push(Number(g.toFixed(3))); if (g > best + 0.003) { await page.mouse.wheel(0, 100); await after(1, 6000); break; } best = g; notches = n; }
          return { notches, gaps };
        };
        try {
          // The machete: the least first. 1: the hand at rest, a left click. 2: E tapped, the wheel, a left click.
          let pol = await layView('main', 'machete', 0.15);
          let r = await pressTry('left', 'main', 'machete', `way 1: the view laid by the arrow keys and I/K, the hand where it rests (the thing ${pol.len.toFixed(2)} m from its shoulder), a left click`, 0.15);
          if (!r.taken) {
            await page.keyboard.press('KeyE');
            pol = await layView('main', 'machete', 0.3);
            const w = await wheelOut('main', 'machete');
            log(`machete, way 2: E tapped, the wheel a notch at a time: the hand's distance from the thing after each: ${JSON.stringify(w.gaps)}; left at ${w.notches} notches`);
            r = await pressTry('left', 'main', 'machete', `way 2: the view laid by the keys, E tapped (not held), the wheel ${w.notches} notches out, a left click`, 0.3);
          }
          result.machete = r;
        } catch (e) { log(`machete: STOPPED: ${e?.message ?? e}`); }
        try {
          // The lantern: 1: the hand at rest where he stands; 2: the same from nearer, up to three short steps of W; 3: Q tapped, the wheel, a right click.
          let pol = await layView('other', 'lantern', 0.15);
          let r = await pressTry('right', 'other', 'lantern', `way 1: the view laid by the arrow keys and I/K, the hand where it rests (the thing ${pol.len.toFixed(2)} m from its shoulder, ${pol.flat.toFixed(2)} m in plan), a right click`, 0.15);
          for (let n = 1; n <= 3 && !r.taken && pol.flat > 0.06; n += 1) {
            const ticks = Math.max(2, Math.min(10, Math.round(pol.flat / 0.023 / 2)));
            await page.keyboard.down('KeyW'); await after(ticks, 15000); await page.keyboard.up('KeyW');
            pol = await layView('other', 'lantern', 0.15);
            r = await pressTry('right', 'other', 'lantern', `way 2, step ${n}: W held ${ticks} ticks toward it, the view laid again, the hand where it rests (the thing ${pol.len.toFixed(2)} m from its shoulder, ${pol.flat.toFixed(2)} m in plan), a right click`, 0.15);
          }
          if (!r.taken) {
            await page.keyboard.press('KeyQ');
            pol = await layView('other', 'lantern', 0.3);
            const w = await wheelOut('other', 'lantern');
            log(`lantern, way 3: Q tapped, the wheel a notch at a time: the hand's distance from the thing after each: ${JSON.stringify(w.gaps)}; left at ${w.notches} notches`);
            r = await pressTry('right', 'other', 'lantern', `way 3: the view laid by the keys, Q tapped (not held), the wheel ${w.notches} notches out, a right click`, 0.3);
          }
          result.lantern = r;
          await tiltTo(0);
        } catch (e) { log(`lantern: STOPPED: ${e?.message ?? e}`); }
        const end = await after(10, 20000);
        log(`BOTH THINGS BY PLAIN MEANS: machete ${end.tools.machete}${result.machete ? ` (${result.machete.way})` : ''}; lantern ${end.tools.lantern}${result.lantern ? ` (${result.lantern.way})` : ''}; holds ${JSON.stringify(end.holds)}; the pointer was moved ${moves} times after the one click; the mouse went back with a hand's key held ${parks} times`);
        try {
          // The wheel, apart, after both takes (the deputy's note n3890: every probe after both things are taken): does the frame pass it to the page? E tapped, two notches out: the main hand's place before and after; then R lays the hands to rest again.
          const a = await hs();
          await page.keyboard.press('KeyE'); await page.mouse.wheel(0, -100); await page.mouse.wheel(0, -100);
          const b = await after(2, 8000);
          log(`WHEEL: E tapped and the wheel turned 2 notches out with the pointer not moved: the main hand ${JSON.stringify(r3(a.main))} -> ${JSON.stringify(r3(b.main))}, moved ${dist(a.main, b.main).toFixed(3)} m: the frame ${dist(a.main, b.main) > 0.01 ? 'PASSES the wheel to the page' : 'does NOT pass the wheel to the page'}`);
          await page.keyboard.press('KeyR'); await after(2, 8000);
        } catch (e) { log(`wheel: STOPPED: ${e?.message ?? e}`); }
      }
      if (last.at === 'landing.dock' && O.take === '1') {
        try { result.machete = await takeThing('main', 'KeyE', 'left', 'machete'); } catch (e) { log(`machete: STOPPED: ${e?.message ?? e}`); }
        if (O.hint === '1') {
          const from = result.machete?.taken ? result.machete.tick : dockTick; const tH = Date.now();
          for (;;) { const s = await after(40, 60000); if ((s.hint && !s.hint.hidden) || s.tick - from > 800 || Date.now() - tH > 600000) { log(`HINT: ${s.tick - from} ticks after the last act, at ${s.at}, tools ${JSON.stringify(s.tools)}: #hint ${s.hint === null ? 'is not in the page' : s.hint.hidden ? 'NOT shown' : `SHOWN: ${JSON.stringify(s.hint.words)}`}; the keys list hidden: ${s.keysHidden}`); break; } }
        }
        try { result.lantern = await takeThing('other', 'KeyQ', 'right', 'lantern'); } catch (e) { log(`lantern: STOPPED: ${e?.message ?? e}`); }
        const end = await after(10, 20000);
        log(`BOTH THINGS: machete ${end.tools.machete}, lantern ${end.tools.lantern}; holds ${JSON.stringify(end.holds)}; the keys that turn were ${turnKeys ? 'used' : 'not there'}; the mouse went back with a hand's key held ${parks} times (0: all inside the frame's plain travel)`);
      }
      if (O.circle === '1') {
        if (!turnKeys) log('CIRCLE: not run: ArrowLeft does not turn him on this head');
        else {
          const a = await hs(); let was = a.yaw; let sum = 0; const tC = Date.now(); let n = a;
          await page.keyboard.down('ArrowLeft');
          for (;;) { n = await hs(); sum += wrap(n.yaw - was); was = n.yaw; if (sum >= 360 || n.tick - a.tick > 1500 || Date.now() - tC > 600000) break; await wait(100); }
          await page.keyboard.up('ArrowLeft');
          const e = await after(3, 10000);
          log(`CIRCLE by ArrowLeft held: ${sum.toFixed(1)} degrees to the left in ${n.tick - a.tick} ticks (${(sum / Math.max(1, n.tick - a.tick)).toFixed(2)} a tick): yaw ${a.yaw.toFixed(2)} -> ${e.yaw.toFixed(2)}; a full circle: ${sum >= 360 ? 'YES' : 'NO'}`);
          // The pointer out of the frame and back. The deputy's note n3903 (9:24 PM MT, Dec 10): the driver's mouse in a sandboxed frame tells the frame nothing of its leaving, so a
          // coming in aside turns the view by the way between, which a display's own pointer does not (engine's measurement). So the driver's mouse is brought in where it left.
          log(`POINTER: the driver's mouse goes out of the frame downwards at ${mx.toFixed(0)} px and is brought in again where it left, at the same ${mx.toFixed(0)}, ${my} (n3903); no coming in aside is made`);
          const b0 = await after(2, 10000);
          await page.mouse.move(mx, FRAME_H + 40); const out2 = await after(3, 10000);
          await page.mouse.move(mx, my); const back2 = await after(3, 10000);
          log(`POINTER out of the frame at ${mx.toFixed(0)} px and in again at the same ${mx.toFixed(0)} px: yaw ${b0.yaw.toFixed(3)} before, ${out2.yaw.toFixed(3)} while it was out, ${back2.yaw.toFixed(3)} after it came back: ${Math.abs(wrap(back2.yaw - b0.yaw)) < 0.01 ? 'UNCHANGED' : `CHANGED by ${wrap(back2.yaw - b0.yaw).toFixed(2)} degrees`}; head tilted ${lookPitch(b0.headQ).toFixed(2)} before, ${lookPitch(back2.headQ).toFixed(2)} after`);
          result.circle = { degrees: sum, ticks: n.tick - a.tick, yawBefore: b0.yaw, yawAfter: back2.yaw };
        }
      }
      const end = await hs();
      log(`AT THE END: tick ${end.tick}, at ${end.at}, tools ${JSON.stringify(end.tools)}, feet ${JSON.stringify(r3(end.feet))}, yaw ${end.yaw.toFixed(2)}, fault ${JSON.stringify(end.fault)}`);
    }
  }
  if (WHAT === 'focus2') {
    // Is the press on the canvas default-prevented, and do the keys reach him once the frame is given the focus by code (window.focus() in the frame: no real event).
    await frame.evaluate(() => { document.addEventListener('mousedown', (e) => { window.__downPrevented = e.defaultPrevented; }); });
    await page.mouse.move(W / 2, H / 2);
    await page.mouse.click(W / 2, H / 2);
    await wait(500);
    const after = await ticksOn(4, 15000);
    const f1 = { frameHasFocus: await frame.evaluate(() => document.hasFocus()), outerActive: await page.evaluate(() => document.activeElement?.tagName ?? null), mousedownDefaultPrevented: await frame.evaluate(() => window.__downPrevented ?? null) };
    log(`CLICK on the canvas: ${JSON.stringify(f1)}; grip ${JSON.stringify((await tools()).grip)}; tick ${after.tick}`);
    result.click = f1;
    await frame.evaluate(() => window.focus());
    await wait(300);
    const f2 = { frameHasFocus: await frame.evaluate(() => document.hasFocus()), outerActive: await page.evaluate(() => document.activeElement?.tagName ?? null) };
    log(`FOCUS given by code (window.focus() in the frame): ${JSON.stringify(f2)}`);
    const a = await read();
    await page.keyboard.down('KeyW');
    const b = await ticksOn(40, 60000);
    await page.keyboard.up('KeyW');
    log(`W (the frame focused by code): ${b.tick - a.tick} ticks: feet ${JSON.stringify(a.feet)} -> ${JSON.stringify(b.feet)}, x moved ${(b.feet[0] - a.feet[0]).toFixed(3)} m, gait ${b.gait}`);
    result.wFocusedByCode = { ticks: b.tick - a.tick, from: a.feet, to: b.feet, gait: b.gait, focus: f2 };
  }
  if (WHAT === 'turn' || WHAT === 'focus2') {
    // The turn by real moves of the mouse over the page. The page is W wide; the frame fills its top H pixels; below it the outer page is empty.
    await page.mouse.move(40, Y);
    const t0 = await ticksOn(4, 20000);
    log(`TURN 0, before any click: mouse 40 -> 440 px`);
    await page.mouse.move(440, Y, { steps: 20 });
    const t1 = await ticksOn(4, 20000);
    log(`TURN 0: yaw ${t0.yaw} -> ${t1.yaw} (${(t1.yaw - t0.yaw).toFixed(2)} degrees) with no click yet`);
    await page.mouse.move(40, Y, { steps: 20 });
    const t2 = await ticksOn(4, 20000);
    log(`TURN 0: back 440 -> 40 px: yaw ${t2.yaw}`);
    await page.mouse.click(40, Y);
    await wait(500);
    const c = await ticksOn(4, 15000);
    log(`CLICK at 40 px: pointerLockElement is the canvas: ${c.held}; pointerlockerror events ${c.lockErrors}; yaw ${c.yaw}`);
    result.pointerTaken = c.held;
    await page.mouse.move(440, Y, { steps: 20 });
    const a1 = await ticksOn(4, 20000);
    log(`TURN (a): the mouse travels 400 px right (40 -> 440): yaw ${c.yaw} -> ${a1.yaw} (${(a1.yaw - c.yaw).toFixed(2)} degrees)`);
    await page.mouse.move(40, Y, { steps: 20 });
    const b1 = await ticksOn(4, 20000);
    log(`TURN (b): it travels back 400 px (440 -> 40): yaw ${a1.yaw} -> ${b1.yaw} (${(b1.yaw - a1.yaw).toFixed(2)} degrees); back at the first yaw: ${Math.abs(b1.yaw - c.yaw) < 1e-6}`);
    await page.mouse.move(0, Y, { steps: 4 });
    const c0 = await ticksOn(4, 20000);
    await page.mouse.move(W - 1, Y, { steps: 24 });
    const c1 = await ticksOn(4, 20000);
    log(`TURN (c): the whole width of the page (0 -> ${W - 1} px): yaw ${c0.yaw} -> ${c1.yaw} (${(c1.yaw - c0.yaw).toFixed(2)} degrees; ${DEG} degrees a pixel would be ${(-(W - 1) * DEG).toFixed(2)})`);
    result.turn = { a: a1.yaw - c.yaw, b: b1.yaw - a1.yaw, wholeWidth: c1.yaw - c0.yaw, width: W };
    // (d) Round the outside: out of the frame at the right end downwards, left under the frame over the empty outer page, and in again at the left end.
    await page.mouse.move(W - 1, H + 40, { steps: 6 });
    const d1 = await ticksOn(4, 20000);
    await page.mouse.move(0, H + 40, { steps: 24 });
    const d2 = await ticksOn(4, 20000);
    await page.mouse.move(0, Y, { steps: 6 });
    const d3 = await ticksOn(4, 20000);
    log(`TURN (d): out of the frame downwards at the right end: yaw ${d1.yaw}; left across under the frame: yaw ${d2.yaw}; in again at the left end: yaw ${d3.yaw} (he ${Math.abs(d3.yaw - c1.yaw) < 1 ? 'keeps the turn: a second sweep can add to it' : 'does not keep the turn'})`);
    await page.mouse.move(W - 1, Y, { steps: 24 });
    const d4 = await ticksOn(4, 20000);
    log(`TURN (d): a second sweep of the whole width: yaw ${d3.yaw} -> ${d4.yaw}; from the start of (c) in all ${(d4.yaw - c0.yaw).toFixed(2)} degrees`);
    result.turn.round = { afterOut: d1.yaw, afterUnder: d2.yaw, afterIn: d3.yaw, afterSecondSweep: d4.yaw, total: d4.yaw - c0.yaw };
  } else if (WHAT === 'w') {
    // W with the mouse steering: the first click frees or takes the mouse; then W is held and the mouse is moved so that he faces the next point of the layout's path.
    let mx = W / 2;
    await page.mouse.move(mx, Y);
    await page.mouse.click(mx, Y);
    await wait(500);
    const c = await ticksOn(4, 15000);
    result.pointerTaken = c.held; result.lockErrors = c.lockErrors;
    log(`CLICK: pointerLockElement in the frame is the canvas: ${c.held}; pointerlockerror events ${c.lockErrors}; yaw ${c.yaw}`);
    const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
    const POINTS = [[3.4, 64.2], [3.5, 63.0]];
    const w0 = await read();
    const stood = [w0.at];
    let wDown = false; let moveTick = -1; let last = w0; let lastLog = w0.tick; let i = 0; let dockTick = null;
    const setW = async (down) => { if (down !== wDown) { wDown = down; await (down ? page.keyboard.down('KeyW') : page.keyboard.up('KeyW')); } };
    const tW = Date.now();
    for (;;) {
      const s = await read();
      last = s;
      if (s.at !== stood[stood.length - 1]) { stood.push(s.at); if (dockTick === null) dockTick = s.tick; log(`TABLE: ${stood.join(' -> ')} at tick ${s.tick}, feet ${JSON.stringify(s.feet)}`); }
      if (s.tick - lastLog >= 100) { lastLog = s.tick; log(`W held: tick ${s.tick}, feet ${JSON.stringify(s.feet)}, yaw ${s.yaw.toFixed(1)}, gait ${s.gait}, at ${s.at}, mouse at ${mx.toFixed(0)} px${s.fault ? `, fault ${JSON.stringify(s.fault).slice(0, 200)}` : ''}`); }
      const to = POINTS[i];
      const dx = to[0] - s.feet[0]; const dz = to[1] - s.feet[2];
      if (Math.hypot(dx, dz) < 0.2) { i += 1; if (i >= POINTS.length) break; continue; }
      if (s.tick - w0.tick > 1500 || Date.now() - tW > 540000) break;
      const err = wrap(Math.atan2(-dx, -dz) * 180 / Math.PI - s.yaw);
      if (s.tick > moveTick && Math.abs(err) > 0.5) {
        const next = Math.min(W - 4, Math.max(4, mx - err / DEG));
        if (Math.abs(next - mx) >= 1) { mx = next; await page.mouse.move(mx, Y, { steps: 2 }); moveTick = (await read()).tick; }
      }
      await setW(true);
      await wait(250);
    }
    await setW(false);
    const moved = Math.hypot(last.feet[0] - w0.feet[0], last.feet[2] - w0.feet[2]);
    result.w = { from: w0.at, stood, ticks: last.tick - w0.tick, movedM: Number(moved.toFixed(3)), feetFrom: w0.feet, feetTo: last.feet, reachedPoints: i, fault: last.fault };
    log(`W: held ${last.tick - w0.tick} ticks with the mouse steering: table ${stood.join(' -> ')}; feet ${JSON.stringify(w0.feet)} -> ${JSON.stringify(last.feet)}; ${i} of ${POINTS.length} points of the way reached`);
    log(`TOOLS on the dock: ${JSON.stringify(await tools())}`);
    // The machete, the engine's way: face the mooring post and press the left button; read the tools; press again only if nothing came of it.
    const POST = [3.79, 64.38];
    for (let n = 0; n < 6; n += 1) {
      const s = await ticksOn(2, 8000);
      const err = wrap(Math.atan2(-(POST[0] - s.feet[0]), -(POST[1] - s.feet[2])) * 180 / Math.PI - s.yaw);
      if (Math.abs(err) <= 1) break;
      mx = Math.min(W - 4, Math.max(4, mx - err / DEG));
      await page.mouse.move(mx, Y, { steps: 2 });
    }
    const f = await ticksOn(2, 8000);
    log(`MACHETE: he stands at ${JSON.stringify(f.feet)}, yaw ${f.yaw.toFixed(1)}, ${Math.hypot(POST[0] - f.feet[0], POST[1] - f.feet[2]).toFixed(2)} m in plan from the mooring post; left button pressed and let go`);
    await page.mouse.down({ button: 'left' }); await wait(150); await page.mouse.up({ button: 'left' });
    for (let n = 0; n < 5; n += 1) { await ticksOn(60, 60000); log(`MACHETE: ${JSON.stringify(await tools())}`); }
    result.tools = await tools();
  }
  rc = 0;
} catch (e) {
  log(`STOPPED: ${e?.message ?? e}`);
}
await wait(500);
log(`COUNTS: console errors ${counts.consoleErrors ?? 0}, of them naming xr-spatial-tracking ${counts.xr ?? 0}; console ${JSON.stringify(counts.console)}, page errors ${counts.pageerror}, failed requests ${counts.requestfailed}, answers of 400 and over ${counts.bad}; the site was asked ${asked} times, ${missing} not in it`);
log(`RESULT: ${JSON.stringify(result)}`);
await browser.close();
siteServer.closeAllConnections?.(); siteServer.close();
outerServer?.closeAllConnections?.(); outerServer?.close();
process.exit(rc);
