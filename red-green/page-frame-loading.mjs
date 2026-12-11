// A page proof by code inside a frame of the loading line (the deputy's notes n3818 3c and n3850 of Dec 10, 2026):
// the frame of page-frame.mjs (the built site served from a folder with Access-Control-Allow-Origin: * on every
// answer; an outer page on another port that holds only an iframe to the site's plain address with
// sandbox="allow-scripts"). The line is read inside the frame from the outer page's load on, every 5 s until the
// world is ready, and after. The page is only READ. Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-frame-loading.mjs <folder of the built site> [sandbox value] [width] [height]
// rc 0: every check held and the page said no error but the one known of the frame (the permissions policy's
// xr-spatial-tracking line, there before this change). rc 1: a check failed or the page said another error.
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
const LOADING_WORDS = /LOADING_WORDS = '([^']+)'/.exec(fs.readFileSync(path.resolve('src/capture/loading.ts'), 'utf8'))[1];
/** The loading line as the frame's page has it now, and whether the world said it is ready. */
const line = () => frame.evaluate(() => {
  const el = document.getElementById('loading');
  if (!el) return { there: false };
  const box = el.getBoundingClientRect();
  const w = window;
  if (w.showcase && w.showcase.ready && !w.__watched) { w.__watched = true; w.showcase.ready.then(() => { w.__ready = true; }, () => { w.__ready = 'failed'; }); }
  return { there: true, ready: w.__ready ?? false, hidden: el.hidden, display: getComputedStyle(el).display, height: Math.round(box.height), width: Math.round(box.width), text: el.textContent };
});
const shown = (l) => l.there && !l.hidden && l.display !== 'none' && l.height > 0 && l.width > 0;
const first = await line();
say(`the outer page loaded after ${since()} s; the line in the frame: ${JSON.stringify(first)}`);
check('the line is shown in the frame at the first reading, before the world is ready', shown(first) && first.ready === false);
check('the line holds the stand-in sentence of src/capture/loading.ts', first.text === LOADING_WORDS, first.text);
const before = [];
let after = null;
for (let i = 0; i < 120; i += 1) {
  await sleep(5000);
  const l = await line();
  if (l.ready !== false) { after = l; break; }
  before.push(shown(l));
}
say(`ready after ${since()} s: ${JSON.stringify(after && after.ready)}`);
check('the world came ready in the frame', after !== null && after.ready === true);
check('the line was shown at every reading before ready', before.length > 0 && before.every(Boolean), { readings: before.length });
await sleep(500);
const gone = await line();
check('the line is gone after ready', gone.there && !shown(gone) && gone.hidden === true && gone.display === 'none', { hidden: gone.hidden, display: gone.display, height: gone.height });
await sleep(3000);
const still = await line();
check('the line stays gone', !shown(still), { hidden: still.hidden, display: still.display });
const known = seen.consoleErrors.filter((t) => /Permissions policy violation: xr-spatial-tracking/.test(t));
const other = seen.consoleErrors.filter((t) => !known.includes(t));
say(`console errors: the frame's known one ${known.length}, others ${other.length}`);
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
siteServer.close();
outerServer.close();
process.exit(failed.length || other.length || seen.pageErrors.length || seen.failed.length || seen.bad.length ? 1 : 0);
