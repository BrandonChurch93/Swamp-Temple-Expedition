// A page proof by code inside a frame of the pointer's return (the deputy's notes n3887 4 and n3892 of Dec 10, 2026):
// the frame of page-frame-turn.mjs (the built site served from a folder with Access-Control-Allow-Origin: * on every
// answer; an outer page on another port that holds only an iframe to the site's plain address with
// sandbox="allow-scripts"), where the mouse cannot be held. A real click on the picture, ArrowLeft held for a turn,
// the pointer 100 px to the left inside the frame, then out by the frame's lower edge, 200 px aside out there, and
// in again there: all by the browser's own mouse and key events. The state is only READ inside the frame
// (window.showcase.state()). Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-frame-return.mjs <folder of the built site> [sandbox value] [width] [height] [degrees to turn by the key]
// rc 0: every check held and the page said no error but the one known of the frame (the permissions policy's
// xr-spatial-tracking line). rc 1: a check failed or the page said another error.
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [distArg, sandbox = 'allow-scripts', wArg = '480', hArg = '270', goalArg = '10'] = process.argv.slice(2);
const DIST = path.resolve(distArg);
const [W, H, GOAL] = [Number(wArg), Number(hArg), Number(goalArg)];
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
const outerHtml = `<!doctype html><html><head><meta charset="utf-8"><title>outer</title></head><body style="margin:0"><iframe src="${siteUrl}" sandbox="${sandbox}" width="${W}" height="${H}" style="border:0;display:block"></iframe></body></html>`;
const outerServer = await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(outerHtml); });
const outerUrl = `http://127.0.0.1:${outerServer.address().port}/`;

const { browser, build, kind } = await launchBrowser({ kind: 'full' });
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless; page ${W + 80} x ${H + 60}, frame ${W} x ${H} at its top left`);
say(`the site: ${DIST}, served at ${siteUrl} with Access-Control-Allow-Origin: * on every answer`);
say(`the outer page: ${outerUrl}, which holds only: ${outerHtml.match(/<iframe[^>]*>/)[0]}`);
const { page } = await openPage(browser, { width: W + 80, height: H + 60 });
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
const focus = async () => ({ inside: await frame.evaluate(() => document.hasFocus()), outerActive: await page.evaluate(() => document.activeElement?.tagName ?? null), lock: await frame.evaluate(() => !!document.pointerLockElement) });

const f0 = await focus();
say(`before the click: ${JSON.stringify(f0)}; state ${JSON.stringify(await st())}`);
check('before the click the frame\'s document has no focus', f0.inside === false, f0);
await frame.evaluate(() => { document.getElementById('view').addEventListener('mousedown', (e) => { setTimeout(() => { (window.__presses ??= []).push(e.defaultPrevented); }, 0); }); });
await page.mouse.click(Math.round(W / 2), Math.round(H / 2));
await sleep(500);
const f1 = await focus();
const presses = await frame.evaluate(() => window.__presses ?? []);
const s1 = await st();
say(`after one real click on the picture: ${JSON.stringify(f1)}; defaultPrevented of the press: ${JSON.stringify(presses)}; state ${JSON.stringify(s1)}`);
check('after the click the frame\'s document has the focus', f1.inside === true, f1);
check('the outer page\'s active element is the frame', f1.outerActive === 'IFRAME', f1.outerActive);
check('the press that took the focus kept its default', presses.length === 1 && presses[0] === false, presses);
check('the press that took the focus closed no hand', s1.grip && s1.grip.main === false && s1.grip.other === false, s1.grip);

const keys = await frame.evaluate(() => document.getElementById('keys')?.textContent ?? '');
check('the list of keys has the line of the two turn keys', /Left and Right arrows, held\s+turn the walker/.test(keys));
check('the list of keys has the line of the two tilt keys', /I and K, held\s+tilt the head up and down/.test(keys));
check('the mouse is not held in the frame (no pointer lock): the keys are the only way all the way round', f1.lock === false, f1.lock);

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
/** Holds a key until the walker has turned by `goal` degrees from where he was, or `limitS` seconds passed; answers what was measured. */
const holdTurn = async (code, goal, limitS) => {
  const a = await st();
  let [last, sum, n] = [a.yaw, 0, 0];
  const from = Date.now();
  await page.keyboard.down(code);
  while (Math.abs(sum) < goal && (Date.now() - from) / 1000 < limitS) {
    await sleep(100);
    const b = await st();
    sum += norm(b.yaw - last);
    last = b.yaw;
    n += 1;
  }
  await page.keyboard.up(code);
  await sleep(1500);
  const c = await st();
  sum += norm(c.yaw - last);
  await sleep(3000);
  const d = await st();
  return { code, from: { tick: a.tick, at: a.at, yaw: a.yaw, feet: a.feet }, to: { tick: c.tick, at: c.at, yaw: c.yaw, feet: c.feet }, turnedDeg: Number(sum.toFixed(3)), ticks: c.tick - a.tick, seconds: Number(((Date.now() - from) / 1000).toFixed(1)), readings: n, afterLetGo: { ticks: d.tick - c.tick, turnedDeg: Number(norm(d.yaw - c.yaw).toFixed(3)) } };
};
const first = await st();
const left = await holdTurn('ArrowLeft', GOAL, 900);
say('ArrowLeft held:', JSON.stringify(left));
check(`ArrowLeft held turned him to the left by the ${GOAL} degrees asked`, left.turnedDeg >= GOAL, left.turnedDeg);
const PX = 0.12; // degrees a pixel, STATED by config.engine.desktopMouseDegreesPerPixel; read here only to say what a jump would be
const [midX, midY] = [Math.round(W / 2), Math.round(H / 2)];
const settle = async () => { const a = await st(); for (let i = 0; i < 200; i += 1) { await sleep(250); if ((await st()).tick - a.tick >= 8) break; } return st(); };
// Inside the frame the mouse turns him by the pixels it crosses: 100 px to the left.
const s0 = await settle();
await page.mouse.move(midX - 100, midY, { steps: 10 });
const s1b = await settle();
const inside = Number(norm(s1b.yaw - s0.yaw).toFixed(3));
say(`the pointer 100 px to the left inside the frame: yaw ${s0.yaw} to ${s1b.yaw}, a turn of ${inside} degrees`);
check('inside the frame 100 px of the mouse turn him 12 degrees', Math.abs(Math.abs(inside) - 100 * PX) < 0.01, inside);
// Out by the lower edge, straight down.
await page.mouse.move(midX - 100, H + 30, { steps: 12 });
const out = await settle();
check('out by the lower edge, straight down: the yaw unchanged', out.yaw === s1b.yaw, { before: s1b.yaw, out: out.yaw });
// 200 px aside, out there.
await page.mouse.move(midX + 100, H + 30, { steps: 12 });
const aside = await settle();
check('200 px aside out there: the yaw unchanged, the ticks going on', aside.yaw === s1b.yaw && aside.tick > out.tick, { before: s1b.yaw, aside: aside.yaw, ticks: aside.tick - out.tick });
// In again, straight up, 200 px aside of where it left.
await page.mouse.move(midX + 100, midY, { steps: 12 });
const back = await settle();
const jump = Number(norm(back.yaw - s1b.yaw).toFixed(3));
say(`in again 200 px aside: yaw ${s1b.yaw} before it left, ${back.yaw} after it came back: a change of ${jump} degrees (200 px of the mouse are ${200 * PX} degrees)`);
check('in again 200 px aside: the turn made before leaving stands (the yaw as before it left)', Math.abs(jump) < 0.01, jump);
// And the mouse turns him still, once it is back: 50 px to the right.
await page.mouse.move(midX + 150, midY, { steps: 10 });
const after = await settle();
const then = Number(norm(after.yaw - back.yaw).toFixed(3));
say(`50 px to the right once back: yaw ${back.yaw} to ${after.yaw}, a turn of ${then} degrees`);
check('once back, 50 px of the mouse turn him 6 degrees', Math.abs(Math.abs(then) - 50 * PX) < 0.01, then);
check('the turn of the key and of the mouse before leaving is all there is, but the 6 degrees after', Math.abs(norm(after.yaw - s0.yaw) - (inside + then)) < 0.01, { sinceTheKey: Number(norm(after.yaw - s0.yaw).toFixed(3)), inside, then });
check('no fault', after.fault === null, after.fault);
await finish();
