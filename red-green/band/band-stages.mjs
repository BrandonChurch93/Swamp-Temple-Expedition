// The band's cause (the deputy's note n4226, point 1): what the canvas holds at each stage of a load, by code.
// A built site at its plain address (or with a query) in a window of 1280 by 835. The display's frames are handed
// out by this script; every file the page fetches waits until this script lets its kind go, kind by kind, in the
// order given. After each frame the canvas is read in the page: which rows are pale over the whole width, and
// which are near white. Numbers only: no picture is written, kept or opened.
// Use, inside a tree (for tools/lib): node ../scratch/band-stages.mjs <label> <dist dir> <query or -> <kind> [<kind> ...]
// A kind is a regular expression on the address; `rest` lets everything go.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const lib = (name) => import(pathToFileURL(resolve(process.cwd(), 'tools', 'lib', name)).href);
const { launchBrowser, openPage } = await lib('browser.mjs');
const { serveDist } = await lib('serve.mjs');
const [label, dir, query, ...kinds] = process.argv.slice(2);
const size = { width: Number(process.env.BAND_W ?? 1280), height: Number(process.env.BAND_H ?? 835) };
const [FRAMES_MOST, QUIET, LIMIT_MS] = [Number(process.env.BAND_FRAMES ?? 14), 3, 20 * 60 * 1000];
const server = await serveDist({ dir: resolve(dir) });
const { browser } = await launchBrowser({ args: (process.env.BAND_FLAGS ?? '').split(' ').filter(Boolean) });
const { context, page } = await openPage(browser, size);
context.setDefaultTimeout(600000);
const said = [];
page.on('pageerror', (e) => said.push(`pageerror: ${e.message.slice(0, 200)}`));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
await context.addInitScript(() => {
  const waiting = new Map();
  let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; waiting.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { waiting.delete(which); };
  window.frame = () => { const asked = [...waiting.values()]; waiting.clear(); const now = performance.now(); for (const each of asked) each(now); return asked.length; };
  window.framesWaiting = () => waiting.size;
  const ask = window.fetch.bind(window);
  const held = [];
  const rules = [];
  window.load = { asked: 0, gone: 0, back: 0, names: [] };
  const tail = (address) => String(address).split('?')[0].split('/').slice(-2).join('/');
  window.fetch = (...all) => {
    const address = String(all[0] && all[0].url ? all[0].url : all[0]);
    window.load.asked += 1;
    window.load.names.push(tail(address));
    const go = () => { window.load.gone += 1; return ask(...all).finally(() => { window.load.back += 1; }); };
    if (rules.some((rule) => rule.test(address))) return go();
    return new Promise((done, failed) => { held.push({ address, let: () => go().then(done, failed) }); });
  };
  window.letGo = (source) => {
    const rule = source === 'rest' ? /./ : new RegExp(source);
    rules.push(rule);
    let n = 0;
    for (let i = held.length - 1; i >= 0; i -= 1) if (rule.test(held[i].address)) { const [one] = held.splice(i, 1); one.let(); n += 1; }
    return n;
  };
  window.heldNow = () => held.map((one) => tail(one.address));
  // One file alone: the one asked for first of those that wait (or the first whose address has the word).
  window.letOne = (word) => { const i = word ? held.findIndex((one) => one.address.includes(word)) : 0; if (i < 0 || !held.length) return null; const [one] = held.splice(i, 1); one.let(); return tail(one.address); };
});
const began = Date.now();
await page.goto(`${server.url}${query && query !== '-' ? `?${query}` : ''}`, { waitUntil: 'load' });
await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready) && window.framesWaiting() > 0 && window.load.asked > 0, null, { polling: 100, timeout: 120000 });
await page.evaluate(() => { window.showcase.ready.then(() => { window.worldCame = true; }, () => { window.worldCame = 'failed'; }); });
const read = () => page.evaluate(() => {
  const view = document.getElementById('view');
  const line = document.getElementById('loading');
  const flat = document.createElement('canvas');
  [flat.width, flat.height] = [view.width, view.height];
  const pen = flat.getContext('2d');
  pen.drawImage(view, 0, 0);
  const px = pen.getImageData(0, 0, flat.width, flat.height).data;
  const [pale, white, means] = [[], [], []];
  for (let y = 0; y < flat.height; y += 1) {
    let [p, w, sum, least, most] = [0, 0, 0, 255, 0];
    for (let i = 4 * y * flat.width; i < 4 * (y + 1) * flat.width; i += 4) {
      const low = Math.min(px[i], px[i + 1], px[i + 2]);
      if (low >= 200) p += 1;
      if (low >= 235) w += 1;
      const mean = (px[i] + px[i + 1] + px[i + 2]) / 3;
      sum += mean; if (mean < least) least = mean; if (mean > most) most = mean;
    }
    if (2 * p > flat.width) pale.push(y);
    if (10 * w > 9 * flat.width) white.push(y);
    means.push([Math.round(sum / flat.width), Math.round(least), Math.round(most)]);
  }
  const runs = (rows) => { const out = []; for (const y of rows) { const last = out[out.length - 1]; if (last && last[1] === y - 1) last[1] = y; else out.push([y, y]); } return out; };
  // Runs of rows that are flat (most minus least 12 or under across the whole width) and whose mean is 150 or more: a band of one tone.
  const flatRows = []; for (let y = 0; y < means.length; y += 1) if (means[y][2] - means[y][1] <= 12 && means[y][0] >= 150) flatRows.push(y);
  const box = view.getBoundingClientRect();
  const at = (y) => (y < means.length ? means[y] : null);
  return {
    pageFrames: window.showcase.info().shown.frames, worldCame: window.worldCame ?? null, lineStands: Boolean(line && !line.hidden),
    buffer: [view.width, view.height], box: [Math.round(box.left), Math.round(box.top), Math.round(box.width), Math.round(box.height)],
    load: { asked: window.load.asked, gone: window.load.gone, back: window.load.back, held: window.heldNow().length },
    paleLow: runs(pale).filter((run) => run[1] >= 560), paleRuns: runs(pale).slice(0, 10), whiteRuns: runs(white).slice(0, 10), flatBrightRuns: runs(flatRows).filter((run) => run[1] - run[0] >= 3).slice(0, 10),
    rows: { 600: at(600), 680: at(680), 700: at(700), 720: at(720), 740: at(740), 760: at(760), 800: at(800) },
  };
});
const steps = [];
const frameAndRead = async (stage) => {
  const ran = await page.evaluate(() => window.frame());
  await new Promise((done) => setTimeout(done, 250));
  const got = await read();
  steps.push({ stage, n: steps.length + 1, ran, seconds: Math.round((Date.now() - began) / 100) / 10, ...got });
  return got;
};
const heldKinds = async () => { const names = await page.evaluate(() => window.heldNow()); const kinds_ = new Map(); for (const name of names) { const key = `${name.split('/')[0]}/*.${name.split('.').pop()}`; kinds_.set(key, (kinds_.get(key) ?? 0) + 1); } return Object.fromEntries(kinds_); };
for (let i = 0; i < 3; i += 1) await frameAndRead('all held');
const stages = [{ stage: 'all held', held: await heldKinds() }];
for (const kind of kinds) {
  if (kind.startsWith('one:')) {
    // File by file, in the order the page asked for them: each is let go alone, waited for, and two frames follow.
    const [, count, word] = kind.split(':');
    for (let n = 0; n < Number(count) && Date.now() - began < LIMIT_MS; n += 1) {
      const before = await page.evaluate(() => window.load.back);
      const name = await page.evaluate((w) => window.letOne(w || undefined), word ?? '');
      if (name === null) break;
      await page.waitForFunction((was) => window.load.back > was, before, { polling: 100, timeout: 60000 });
      await new Promise((done) => setTimeout(done, 400));
      await frameAndRead(`one ${n + 1}: ${name}`);
      await frameAndRead(`one ${n + 1}: ${name}`);
    }
    stages.push({ stage: kind, held: await heldKinds() });
    continue;
  }
  const let_ = await page.evaluate((source) => window.letGo(source), kind);
  let [quiet, last] = [0, -1];
  for (let n = 0; n < FRAMES_MOST && quiet < QUIET && Date.now() - began < LIMIT_MS; n += 1) {
    const got = await frameAndRead(kind);
    const now = got.load.asked * 1e6 + got.load.back;
    quiet = now === last && got.load.gone === got.load.back ? quiet + 1 : 0;
    last = now;
  }
  stages.push({ stage: kind, letGoAtOnce: let_, held: await heldKinds() });
}
const names = await page.evaluate(() => window.load.names);
const out = resolve(process.cwd(), '..', 'band', `${label}.json`);
writeFileSync(out, `${JSON.stringify({ label, size, query, kinds, seconds: Math.round((Date.now() - began) / 100) / 10, said: said.slice(0, 12), stages, steps, namesAsked: names }, null, 1)}\n`);
for (const s of stages) console.log('STAGE', JSON.stringify(s));
for (const s of steps) console.log(s.n, s.stage, `t=${s.seconds}`, `frames=${s.pageFrames}`, `came=${s.worldCame}`, `line=${s.lineStands}`, `load=${s.load.asked}/${s.load.back}/${s.load.held}`, 'low', JSON.stringify(s.paleLow), 'pale', JSON.stringify(s.paleRuns), 'white', JSON.stringify(s.whiteRuns), 'flat', JSON.stringify(s.flatBrightRuns), 'r700', JSON.stringify(s.rows[700]), 'r720', JSON.stringify(s.rows[720]), 'r740', JSON.stringify(s.rows[740]));
console.log('buffer', JSON.stringify(steps[0].buffer), 'box', JSON.stringify(steps[0].box), 'said', JSON.stringify(said.slice(0, 6)));
await context.close(); await browser.close(); await server.close();
