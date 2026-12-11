// A page proof by code inside a frame of the quiet headset probe (the deputy's note n3833 of Dec 10, 2026, 2):
// the frame of page-frame.mjs (the built site served from a folder with Access-Control-Allow-Origin: * on every
// answer; an outer page on another port that holds only an iframe to the site's plain address with
// sandbox="allow-scripts"). The world comes ready, a real click gives the frame the keyboard, some ticks pass:
// the page must have said no error in the console, the one of the permissions policy among them. The state is
// only READ inside the frame. Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-frame-quiet.mjs <folder of the built site> [sandbox value] [width] [height]
// rc 0: every check held and the page said no error at all. rc 1: a check failed or the page said an error.
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [distArg, sandbox = 'allow-scripts', wArg = '160', hArg = '90'] = process.argv.slice(2);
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
const outerHtml = `<!doctype html><html><head><meta charset="utf-8"><title>outer</title></head><body style="margin:0"><iframe src="${siteUrl}" sandbox="${sandbox}" width="${W}" height="${H}" style="border:0;display:block"></iframe></body></html>`;
const outerServer = await listen((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(outerHtml); });
const outerUrl = `http://127.0.0.1:${outerServer.address().port}/`;

const { browser, build, kind } = await launchBrowser({ kind: 'full' });
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless; page ${W} x ${H + 60}, frame ${W} x ${H}`);
say(`the site: ${DIST}, served at ${siteUrl} with Access-Control-Allow-Origin: * on every answer`);
say(`the outer page: ${outerUrl}, which holds only: ${outerHtml.match(/<iframe[^>]*>/)[0]}`);
const { page } = await openPage(browser, { width: W, height: H + 60 });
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

// What the frame's own policy says of the feature, the panel that offers a session, and some ticks more.
const FEATURE = JSON.parse(fs.readFileSync(path.resolve('config/showcase.json'), 'utf8')).host.xrCheck;
const premise = await frame.evaluate((feature) => {
  const policy = document.permissionsPolicy ?? document.featurePolicy ?? null;
  const panel = document.getElementById('startPanel');
  const line = document.getElementById('loading');
  return { feature, allowed: policy && typeof policy.allowsFeature === 'function' ? policy.allowsFeature(feature) : null, xrThere: 'xr' in navigator, panelHidden: panel ? panel.hidden : null, loadingLine: line ? { hidden: line.hidden } : null };
}, FEATURE);
say(`in the frame: ${JSON.stringify(premise)}`);
check('the frame\'s policy does not allow the feature a headset session needs (the case this proof is about)', premise.allowed === false, premise.allowed);
check('the panel that offers a session is hidden', premise.panelHidden === true, premise.panelHidden);
// Ticks with nothing pressed: first 8 s in which this harness asks the page nothing, then 8 s in which it reads
// the state once a second, then W held 8 s (read once at its end). Said as measured; the check is on the last.
const a = await st();
await sleep(8000);
const b = await st();
say(`8 s, nothing pressed, nothing asked: from tick ${a.tick} to tick ${b.tick}`);
for (let i = 0; i < 8; i += 1) { await sleep(1000); await st(); }
const c = await st();
say(`8 s, nothing pressed, the state read once a second: from tick ${b.tick} to tick ${c.tick}`);
await page.keyboard.down('KeyW');
await sleep(8000);
const d = await st();
await page.keyboard.up('KeyW');
say(`8 s, W held, nothing asked: from tick ${c.tick} to tick ${d.tick}, gait ${d.gait}, at ${d.at}, fault ${JSON.stringify(d.fault)}`);
check('with W held the ticks go on, and no fault', d.tick > c.tick && d.fault === null, { ticks: d.tick - c.tick, fault: d.fault });
check('the page said no error in the console, the permissions policy\'s among them', seen.consoleErrors.length === 0, seen.consoleErrors);
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
siteServer.close();
outerServer.close();
process.exit(failed.length || seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
