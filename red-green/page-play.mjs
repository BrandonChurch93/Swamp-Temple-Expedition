// A page run for play (the deputy's note n3798 of Dec 10, 2026): the built site, served as a plain static site
// from a folder, opened in the workspace's own Chromium, and played with keys and mouse only. The keys and the
// mouse are the browser's own input events (Playwright's keyboard and mouse, which the browser hands the page as
// trusted events). The page is never driven through window.showcase: it is only READ there (state(), info()).
// Nothing is judged by eye: no screenshot is taken and no picture is written.
//
// usage: node page-play.mjs <folder of the built site> <folder of commands> [address tail, e.g. ?stats=1]
// It then waits for files NNN.js in the folder of commands, in order from 001: each is the body of an async
// function of (page, h), whose answer is printed as JSON; a file that answers 'quit' ends the run.
import fs from 'node:fs';
import path from 'node:path';

const [dist, cmdDir, tail = ''] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage, readWebgl2 } = await import(path.join(lib, 'browser.mjs'));

const t0 = Date.now();
const at = () => ((Date.now() - t0) / 1000).toFixed(2);
const say = (...a) => console.log(`[${at()} s]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const site = await serveDist({ dir: dist });
const { browser, build, kind, executablePath } = await launchBrowser({ kind: 'full' });
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless, at ${executablePath}`);
const { page } = await openPage(browser, { width: 1280, height: 720 });

const seen = { consoleErrors: [], consoleWarnings: [], pageErrors: [], failed: [], bad: [], requests: 0, bytes: 0 };
page.on('console', (m) => {
  if (m.type() === 'error') { seen.consoleErrors.push(m.text()); say('CONSOLE ERROR:', m.text().slice(0, 400)); }
  else if (m.type() === 'warning') { seen.consoleWarnings.push(m.text()); say('console warning:', m.text().slice(0, 400)); }
});
page.on('pageerror', (e) => { seen.pageErrors.push(String(e && e.message)); say('PAGE ERROR:', String(e && e.stack).slice(0, 600)); });
page.on('requestfailed', (r) => { seen.failed.push(`${r.url()} (${r.failure()?.errorText})`); say('REQUEST FAILED:', r.url(), r.failure()?.errorText); });
page.on('response', (r) => {
  seen.requests += 1;
  const n = Number(r.headers()['content-length'] ?? 0);
  if (Number.isFinite(n)) seen.bytes += n;
  if (r.status() >= 400) { seen.bad.push(`${r.status()} ${r.url()}`); say('BAD ANSWER:', r.status(), r.url()); }
});

const h = {
  sleep,
  seen,
  /** The state, read: the tick, the table's row, where the walker stands and faces, what he has, the flash, a fault. */
  st: () => page.evaluate(() => {
    const s = window.showcase.state();
    const w = s.walker ?? (s.state && s.state.walker) ?? null;
    const r1 = (x) => Math.round(x * 100) / 100;
    return {
      tick: s.tick,
      at: w?.table?.at, feet: w?.feet?.map(r1), yaw: w ? r1(w.rig.yawDeg) : null, gait: w?.gait, tools: w?.table?.tools,
      flash: w?.flashTicks, depth: w ? r1(w.depthM ?? 0) : null, fault: s.fault ?? s.drawing?.fault ?? null,
      notice: document.getElementById('notice')?.hidden ? null : document.getElementById('notice')?.textContent,
    };
  }),
  /** Real seconds and ticks over a span, and the frames the browser drew in it. */
  rate: async (ms = 3000) => {
    const a = await page.evaluate(() => ({ tick: window.showcase.state().tick, t: performance.now() }));
    const frames = await page.evaluate((span) => new Promise((done) => {
      const from = performance.now();
      const gaps = [];
      let last = from;
      const next = (now) => {
        gaps.push(now - last);
        last = now;
        if (now - from < span) requestAnimationFrame(next); else done(gaps.slice(1));
      };
      requestAnimationFrame(next);
    }), ms);
    const b = await page.evaluate(() => ({ tick: window.showcase.state().tick, t: performance.now() }));
    const sorted = [...frames].sort((x, y) => x - y);
    const secs = (b.t - a.t) / 1000;
    return {
      seconds: Number(secs.toFixed(2)), ticks: b.tick - a.tick, ticksPerSecond: Number(((b.tick - a.tick) / secs).toFixed(1)),
      frames: frames.length, framesPerSecond: Number((frames.length / (ms / 1000)).toFixed(1)),
      frameMsMedian: Number((sorted[Math.floor(sorted.length / 2)] ?? 0).toFixed(1)), frameMsWorst: Number((sorted[sorted.length - 1] ?? 0).toFixed(1)),
    };
  },
  /** The picture of the page's canvas at a frame, read by code: how many of its pixels are not black, and how many colours it holds. Nothing is written. */
  drawn: () => page.evaluate(() => new Promise((done) => {
    // Asked for from a timer, so that it stands after the page's own loop in the frame and reads what that loop drew.
    setTimeout(() => requestAnimationFrame(() => {
      const view = document.getElementById('view');
      const c = document.createElement('canvas');
      c.width = 320; c.height = 180;
      const g = c.getContext('2d');
      g.drawImage(view, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let lit = 0;
      const colours = new Set();
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] + d[i + 1] + d[i + 2] > 0) lit += 1;
        colours.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
      }
      done({ canvas: [view.width, view.height], readAt: [c.width, c.height], notBlack: lit, of: c.width * c.height, colours: colours.size });
    }), 0);
  })),
  /** A key held for a span of real time. */
  hold: async (codes, ms) => {
    const list = Array.isArray(codes) ? codes : [codes];
    for (const c of list) await page.keyboard.down(c);
    await sleep(ms);
    for (const c of [...list].reverse()) await page.keyboard.up(c);
  },
};

const address = site.url + tail;
say(`the site: ${site.dir}, served at ${address}`);
const start = Date.now();
const since = () => Number(((Date.now() - start) / 1000).toFixed(2));
await page.goto(address, { waitUntil: 'domcontentloaded', timeout: 600000 });
say(`dom content loaded after ${since()} s`);
let rc = 0;
try {
  await page.waitForFunction(() => window.showcase && window.showcase.ready, null, { timeout: 600000 });
  const info = await page.evaluate(async () => { const i = await window.showcase.ready; return { mode: i.mode, keys: Object.keys(i) }; });
  say(`showcase.ready resolved after ${since()} s; mode ${info.mode}`);
  await page.waitForFunction(() => window.showcase.state().tick > 0, null, { timeout: 600000, polling: 50 });
  say(`the first tick ran (the page's own loop draws) after ${since()} s`);
  say('webgl2:', JSON.stringify(await readWebgl2(page)));
  say('requests so far:', seen.requests, 'bytes by content-length:', seen.bytes);
} catch (e) {
  rc = 2;
  say('THE PAGE DID NOT START:', String(e && e.message).slice(0, 600));
}

let n = 1;
for (;;) {
  const file = path.join(cmdDir, `${String(n).padStart(3, '0')}.js`);
  if (!fs.existsSync(file)) { await sleep(200); continue; }
  await sleep(100);
  const body = fs.readFileSync(file, 'utf8');
  say(`COMMAND ${path.basename(file)}: ${body.trim()}`);
  let answer;
  try {
    answer = await new (Object.getPrototypeOf(async () => {}).constructor)('page', 'h', body)(page, h);
  } catch (e) {
    answer = { threw: String(e && e.message).slice(0, 500) };
  }
  say(`ANSWER ${path.basename(file)}: ${JSON.stringify(answer)}`);
  fs.writeFileSync(file.replace(/\.js$/, '.out'), JSON.stringify(answer) + '\n');
  n += 1;
  if (answer === 'quit') break;
}
say(`TOTALS: console errors ${seen.consoleErrors.length}, page errors ${seen.pageErrors.length}, failed requests ${seen.failed.length}, answers of 400 or more ${seen.bad.length}, console warnings ${seen.consoleWarnings.length}, requests ${seen.requests}, bytes by content-length ${seen.bytes}`);
for (const w of [...new Set(seen.consoleWarnings)]) say('warning, once:', w.slice(0, 300));
await browser.close();
await site.close();
if (seen.consoleErrors.length || seen.pageErrors.length || seen.failed.length || seen.bad.length) rc = rc || 1;
process.exit(rc);
