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
import { launchBrowser, openPage } from '/home/user/workspace/Swamp-Temple-Expedition/tools/lib/browser.mjs';

const DIST = '/home/user/workspace/Swamp-Temple-Expedition/dist';
const sandbox = process.argv[2] ?? 'allow-scripts';
const plain = sandbox === 'plain';
const WHAT = process.argv[3] ?? 'w';
const [W, H] = [Number(process.argv[4] ?? 160), Number(process.argv[5] ?? 90)];
const FRAME_H = Number(process.argv[5] ?? 90);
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
log(`SITE: ${siteUrl} (dist/, Access-Control-Allow-Origin: * on every answer)`);
log(plain ? 'OUTER: none: the site is opened plain, in no frame' : `OUTER: ${outerUrl} holds only: ${outerHtml.match(/<iframe[^>]*>/)[0]}`);
const { page } = await openPage(browser, { width: W, height: VIEW_H });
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
  if (WHAT === 'play') {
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
    // The mouse turns him by so many degrees to the left. Where the frame is too narrow, the way back is made with the other hand's key held (the mouse then moves that hand and not the view).
    let parks = 0;
    const turnBy = async (deg) => {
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
log(`COUNTS: console ${JSON.stringify(counts.console)}, page errors ${counts.pageerror}, failed requests ${counts.requestfailed}, answers of 400 and over ${counts.bad}; the site was asked ${asked} times, ${missing} not in it`);
log(`RESULT: ${JSON.stringify(result)}`);
await browser.close();
siteServer.closeAllConnections?.(); siteServer.close();
outerServer?.closeAllConnections?.(); outerServer?.close();
process.exit(rc);
