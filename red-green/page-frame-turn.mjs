// A page proof by code inside a frame of the two turn keys (the deputy's notes n3818 3c and n3827 of Dec 10, 2026):
// the frame of page-frame.mjs (the built site served from a folder with Access-Control-Allow-Origin: * on every
// answer; an outer page on another port that holds only an iframe to the site's plain address with
// sandbox="allow-scripts"), where the mouse cannot be held and turns him by the frame's width at most. A real click
// on the picture, then ArrowLeft held past a whole round, then the pointer out of the frame and back twice, then ArrowRight held back to the first heading, then I and K held to
// the two stops of the tilt and back to level, then,
// with the boat at rest, W held to the dock: all by the browser's own mouse and key events. The state is only READ
// inside the frame (window.showcase.state()). Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-frame-turn.mjs <folder of the built site> [sandbox value] [width] [height] [degrees to turn] [short: end after the round and the pointer]
// rc 0: every check held and the page said no error but the one known of the frame (the permissions policy's
// xr-spatial-tracking line, said by the same frame before this change: red-green/Y-focus-5-frame.txt).
// rc 1: a check failed or the page said another error.
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [distArg, sandbox = 'allow-scripts', wArg = '160', hArg = '90', goalArg = '372', shortArg = ''] = process.argv.slice(2);
const SHORT = shortArg === 'short';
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
check(`ArrowLeft held turned him to the left past a whole round (${GOAL} degrees asked), in a frame ${W} px wide where the mouse gives ${(W * 0.12).toFixed(1)}`, left.turnedDeg >= GOAL && GOAL >= 360, left.turnedDeg);
check('he turns no more once the key is let go, while the ticks go on', left.afterLetGo.ticks > 0 && left.afterLetGo.turnedDeg === 0, left.afterLetGo);
// The pointer leaves the frame and comes back (n3833 2): the turn the key made is kept. It leaves once by the
// frame's lower edge and once by its right edge, by the browser's own mouse moves, from the middle and back to it.
const [midX, midY] = [Math.round(W / 2), Math.round(H / 2)];
const leave = async (name, x, y) => {
  const before = await st();
  await page.mouse.move(x, y, { steps: 12 });
  await sleep(2500);
  const out = await st();
  await page.mouse.move(midX, midY, { steps: 12 });
  await sleep(2500);
  const after = await st();
  const got = { by: name, to: [x, y], ticks: after.tick - before.tick, yawBefore: before.yaw, yawWhileOut: out.yaw, yawBack: after.yaw, sinceFirst: Number((left.turnedDeg + norm(after.yaw - left.to.yaw)).toFixed(3)) };
  say(`the pointer out of the frame by its ${name} and back to the middle: ${JSON.stringify(got)}`);
  return got;
};
const outDown = await leave('lower edge', midX, H + 30);
check('the pointer out by the lower edge and back: the yaw unchanged, out there and back, the ticks going on', outDown.ticks > 0 && outDown.yawWhileOut === outDown.yawBefore && outDown.yawBack === outDown.yawBefore, outDown);
const outRight = await leave('right edge', W + 40, midY);
check('the pointer out by the right edge and back to where it was: the yaw as before it left (on its way it looks by the pixels it crosses, as the mouse does)', outRight.ticks > 0 && Math.abs(norm(outRight.yawBack - outRight.yawBefore)) < 0.01, outRight);
check('the whole round the key made is kept after the pointer left twice', outRight.sinceFirst >= GOAL - 0.01, outRight.sinceFirst);
if (SHORT) { say('the short run ends here, as asked: the round by a key and the pointer out and back, no more'); await finish(); }
const right = await holdTurn('ArrowRight', left.turnedDeg, 900);
say('ArrowRight held:', JSON.stringify(right));
check('ArrowRight held turned him to the right by as much, past a whole round', right.turnedDeg <= -left.turnedDeg && right.turnedDeg <= -360, right.turnedDeg);
check('he turns no more once the key is let go, while the ticks go on (right)', right.afterLetGo.ticks > 0 && right.afterLetGo.turnedDeg === 0, right.afterLetGo);
const back = await st();
say(`heading: first ${first.yaw}, after both ${back.yaw}, apart by ${norm(back.yaw - first.yaw).toFixed(3)} degrees; feet ${JSON.stringify(back.feet)}, at ${back.at}`);
check('he stands where the boat has him still: the turn keys walked him nowhere', back.at === 'landing.boat' && back.fault === null, { at: back.at, fault: back.fault });

// The tilt keys: I held up to the mouse's stop, K held down to the other, I held back to level.
const LIMIT_DEG = JSON.parse(fs.readFileSync(path.resolve('config/showcase.json'), 'utf8')).engine.desktopPitchLimitDegrees;
/** How far the head is tilted up, in degrees: the rise of where it faces, read from the state's head. */
const tilt = () => frame.evaluate(() => { const q = window.showcase.state().walker.head.q; return Math.round(Math.asin(Math.max(-1, Math.min(1, 2 * (q[3] * q[0] - q[1] * q[2])))) * (180 / Math.PI) * 1000) / 1000; });
/** Holds a key for so many ticks, or until `done` says so of the tilt; answers the tilts read, first, least, most and last. */
const holdTilt = async (code, ticks, done = () => false) => {
  const a = await st();
  const seenTilt = [await tilt()];
  await page.keyboard.down(code);
  for (;;) {
    await sleep(100);
    const now = await tilt();
    seenTilt.push(now);
    if ((await st()).tick - a.tick >= ticks || done(now)) break;
  }
  await page.keyboard.up(code);
  await sleep(1500);
  const c = await st();
  const last = await tilt();
  await sleep(3000);
  const d = await st();
  return { code, ticks: c.tick - a.tick, first: seenTilt[0], least: Math.min(...seenTilt, last), most: Math.max(...seenTilt, last), last, readings: seenTilt.length, yawBefore: a.yaw, yawAfter: c.yaw, at: c.at, afterLetGo: { ticks: d.tick - c.tick, tilt: await tilt() } };
};
const span = Math.ceil(LIMIT_DEG / 1.5) + 10;
const level = await tilt();
const up = await holdTilt('KeyI', span);
say('KeyI held:', JSON.stringify(up));
check(`KeyI held tilted the head up to the mouse's stop and no farther (${LIMIT_DEG} degrees, engine.desktopPitchLimitDegrees), in a frame ${H} px high where the mouse gives ${(H * 0.12).toFixed(1)}`, Math.abs(up.last - LIMIT_DEG) < 0.01 && up.most < LIMIT_DEG + 0.01 && Math.abs(level) < 0.01, { level, last: up.last, most: up.most });
check('the tilt stays once the key is let go, while the ticks go on', up.afterLetGo.ticks > 0 && up.afterLetGo.tilt === up.last, up.afterLetGo);
const down = await holdTilt('KeyK', 2 * span);
say('KeyK held:', JSON.stringify(down));
check('KeyK held tilted the head down to the other stop and no farther', Math.abs(down.last + LIMIT_DEG) < 0.01 && down.least > -LIMIT_DEG - 0.01, { last: down.last, least: down.least });
const levelAgain = await holdTilt('KeyI', 2 * span, (t) => t >= -3);
say('KeyI held, back to level:', JSON.stringify(levelAgain));
check('KeyI held brought the head back up from the lower stop to about level (this harness lets go some ticks after its reading: within 9 degrees of level)', Math.abs(levelAgain.last) <= 9 && levelAgain.first < -LIMIT_DEG + 0.01, levelAgain.last);
check('the tilt keys turned him nowhere', up.yawBefore === up.yawAfter && down.yawBefore === down.yawAfter && levelAgain.yawBefore === levelAgain.yawAfter, [up.yawBefore, levelAgain.yawAfter]);

// The boat comes to rest by itself; then W held, by the browser's own key event, until he stands on the dock.
let rest = await st();
for (let i = 0; i < 60; i += 1) {
  await sleep(10000);
  const now = await st();
  const still = now.tick > rest.tick && now.feet[2] === rest.feet[2];
  rest = now;
  if (still) break;
}
say(`the boat at rest: ${JSON.stringify(rest)}`);
const a = await st();
await page.keyboard.down('KeyW');
let b = a;
let walked = false;
let lastSaid = 0;
const from = Date.now();
while (b.tick - a.tick < 400) {
  await sleep(2000);
  b = await st();
  if (b.gait && b.gait !== 'still') walked = true;
  if (Date.now() - lastSaid > 60000) { lastSaid = Date.now(); say(`W held: ${JSON.stringify(b)}`); }
  if (b.at !== 'landing.boat' || b.fault) break;
}
await page.keyboard.up('KeyW');
say(`W held for ${((Date.now() - from) / 1000).toFixed(1)} s, ${b.tick - a.tick} ticks (400 at most): from ${JSON.stringify(a)} to ${JSON.stringify(b)}`);
check('W held: he walks (a gait that is not still was read)', walked, b.gait);
check('W held from the boat at rest: he came from landing.boat to landing.dock', a.at === 'landing.boat' && b.at === 'landing.dock', { from: a.at, to: b.at });
check('no fault', b.fault === null, b.fault);
const f2 = await focus();
say(`at the end: ${JSON.stringify(f2)}`);

await finish();
