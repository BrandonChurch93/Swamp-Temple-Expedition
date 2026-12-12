// The band's cause, second probe: what the canvas holds after the inputs a checking browser may send (the mouse moved, the wheel turned), by code.
// Use, inside a tree: node ../scratch/band-inputs.mjs <label> <dist dir> <query or -> <step> [<step> ...]
// Steps: let:<regex or rest>, frames:<n>, ready (frames until the world came), move:<x>,<y>, by:<dx>,<dy>x<times>, wheel:<deltaY>x<times>, key:<code>.
// A built site at its plain address (or with a query) in a window of 1280 by 835. The display's frames are handed
// out by this script; every file the page fetches waits until this script lets its kind go, kind by kind, in the
// order given. After each frame the canvas is read in the page: which rows are pale over the whole width, and
// which are near white. Numbers only: no picture is written, kept or opened, save by the step `still` below.
// Steps added Dec 12, 2026 (the deputy's note n4575): till:<tick> hands out frames until the world's tick is at
// least that, then reads the canvas as it stands (no frame more), so two runs read at the same tick; still:<name>
// writes the canvas as it stands, pixel for pixel and nothing drawn on it, to ../band/<label>-<name>.png.
// BAND_RATIO (added Dec 11, 2026, 11:33 PM MT, by the deputy's note n4357; NOT RUN yet): the device pixels a CSS
// pixel of the window, 1 where it is not given (as every probe so far, by tools/lib/browser.mjs). At another
// ratio the canvas may hold more rows than the window; the rows named in the window (560, 694 to 746, 600 to
// 800) are then read at their own rows of the canvas, each times (the canvas' rows over its box's height), and
// every step's second line says so: `scale` and `bandRows`. The runs (pale, solid, paleLow) are rows of the
// canvas. At ratio 1, the canvas as high as its box, the lines printed are to the letter what they were; the
// file written gains three numbers a step (scale, ratio, bandRows).
// Use, inside a tree (for tools/lib): node ../scratch/band-stages.mjs <label> <dist dir> <query or -> <kind> [<kind> ...]
// A kind is a regular expression on the address; `rest` lets everything go.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const lib = (name) => import(pathToFileURL(resolve(process.cwd(), 'tools', 'lib', name)).href);
const { launchBrowser, openPage } = await lib('browser.mjs');
const { serveDist } = await lib('serve.mjs');
const [label, dir, query, ...acts] = process.argv.slice(2);
const size = { width: Number(process.env.BAND_W ?? 1280), height: Number(process.env.BAND_H ?? 835) };
const [FRAMES_MOST, QUIET, LIMIT_MS] = [Number(process.env.BAND_FRAMES ?? 14), 3, 20 * 60 * 1000];
const server = await serveDist({ dir: resolve(dir) });
const { browser } = await launchBrowser({ args: (process.env.BAND_FLAGS ?? '').split(' ').filter(Boolean) });
const RATIO = Number(process.env.BAND_RATIO ?? 1);
if (!(RATIO > 0)) throw new Error(`BAND_RATIO is ${process.env.BAND_RATIO}: a number over 0`);
const opened = RATIO === 1 ? await openPage(browser, size) : await (async () => {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: RATIO, colorScheme: 'dark', reducedMotion: 'no-preference' });
  return { context, page: await context.newPage() };
})();
const { context, page } = opened;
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
console.log('drawn by', await page.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl2'); const ext = gl && gl.getExtension('WEBGL_debug_renderer_info'); return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'; }));
const read = () => page.evaluate(() => {
  const view = document.getElementById('view');
  const line = document.getElementById('loading');
  const flat = document.createElement('canvas');
  [flat.width, flat.height] = [view.width, view.height];
  const pen = flat.getContext('2d');
  pen.drawImage(view, 0, 0);
  const px = pen.getImageData(0, 0, flat.width, flat.height).data;
  const [pale, white, means, solid] = [[], [], [], []];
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
    if (10 * p >= 8 * flat.width) solid.push(y);
    if (10 * w > 9 * flat.width) white.push(y);
    means.push([Math.round(sum / flat.width), Math.round(least), Math.round(most)]);
  }
  const runs = (rows) => { const out = []; for (const y of rows) { const last = out[out.length - 1]; if (last && last[1] === y - 1) last[1] = y; else out.push([y, y]); } return out; };
  // Runs of rows that are flat (most minus least 12 or under across the whole width) and whose mean is 150 or more: a band of one tone.
  const flatRows = []; for (let y = 0; y < means.length; y += 1) if (means[y][2] - means[y][1] <= 12 && means[y][0] >= 150) flatRows.push(y);
  const box = view.getBoundingClientRect();
  // The canvas' rows to one row of the window: 1 at ratio 1, where the canvas is as high as its box.
  const scale = box.height > 0 ? view.height / box.height : 1;
  const row = (y) => Math.round(y * scale);
  const at = (y) => (row(y) < means.length ? means[row(y)] : null);
  return {
    pageFrames: window.showcase.info().shown.frames, worldCame: window.worldCame ?? null, lineStands: Boolean(line && !line.hidden),
    buffer: [view.width, view.height], box: [Math.round(box.left), Math.round(box.top), Math.round(box.width), Math.round(box.height)],
    load: { asked: window.load.asked, gone: window.load.gone, back: window.load.back, held: window.heldNow().length },
    scale, ratio: window.devicePixelRatio, bandRows: [row(694), row(747) - 1],
    paleLow: runs(pale).filter((run) => run[1] >= row(560)), solidRuns: runs(solid).slice(0, 10), paleRuns: runs(pale).slice(0, 10), whiteRuns: runs(white).slice(0, 10), flatBrightRuns: runs(flatRows).filter((run) => run[1] - run[0] >= 3).slice(0, 10),
    band: (() => { let [m, lo, hi, n] = [0, 255, 0, 0]; for (let y = row(694); y <= row(747) - 1 && y < means.length; y += 1) { m += means[y][0]; lo = Math.min(lo, means[y][1]); hi = Math.max(hi, means[y][2]); n += 1; } return n ? [Math.round(m / n), lo, hi] : null; })(),
    rows: { 600: at(600), 680: at(680), 700: at(700), 720: at(720), 740: at(740), 760: at(760), 800: at(800) },
  };
});
const steps = [];
const say = (s) => console.log(s.n, s.stage, `t=${s.seconds}`, `frames=${s.pageFrames}`, `came=${s.worldCame}`, `line=${s.lineStands}`, `load=${s.load.asked}/${s.load.back}/${s.load.held}`, 'buffer', JSON.stringify(s.buffer), 'box', JSON.stringify(s.box), 'solid', JSON.stringify(s.solidRuns), 'pale', JSON.stringify(s.paleRuns), 'r700', JSON.stringify(s.rows[700]), 'r720', JSON.stringify(s.rows[720]), 'r740', JSON.stringify(s.rows[740]));
const frameAndRead = async (stage, quiet = false, noFrame = false) => {
  const ran = noFrame ? 0 : await page.evaluate(() => window.frame());
  if (!noFrame) await new Promise((done) => setTimeout(done, 250));
  if (quiet) return null;
  const got = await read();
  steps.push({ stage, n: steps.length + 1, ran, seconds: Math.round((Date.now() - began) / 100) / 10, ...got });
  say(steps[steps.length - 1]);
  // Where the walker stands and looks, as the page's own state says it (numbers only).
  const pose = await page.evaluate(() => { try { const s = window.showcase && window.showcase.state ? window.showcase.state() : null; return s ? { tick: s.tick, scene: s.scene, standIn: s.standIn, walker: s.walker ?? null, fault: s.fault ? String(s.fault.code ?? s.fault).slice(0, 60) : null } : null; } catch (e) { return { threw: String(e).slice(0, 120) }; } });
  steps[steps.length - 1].pose = pose;
  // BAND_AIR set: the particles the drawer draws in this picture, counted by the page's own code (info().scene), read after the canvas. Not set: nothing changes.
  if (process.env.BAND_AIR) {
    const air = await page.evaluate(() => { try { const d = window.showcase.info().scene; return { inTheAir: d.particlesInTheAir, parts: d.particleParts, sourcesWithout: (d.sourcesWithout ?? []).length }; } catch (e) { return { threw: String(e).slice(0, 120) }; } });
    steps[steps.length - 1].air = air;
    console.log('   air', JSON.stringify(air));
  }
  console.log('   pose', JSON.stringify(pose && pose.walker ? { tick: pose.tick, rig: pose.walker.rig, headQ: pose.walker.head && pose.walker.head.q.map((v) => Math.round(v * 1000) / 1000), fault: pose.fault } : pose).slice(0, 300), 'band694-746', JSON.stringify(got.band), 'paleLow', JSON.stringify(got.paleLow), ...(got.scale === 1 && got.ratio === 1 ? [] : ['ratio', got.ratio, 'scale', got.scale, 'bandRows', JSON.stringify(got.bandRows)]));
  return got;
};
let at = [0, 0];
await frameAndRead('start');
for (const act of acts) {
  if (Date.now() - began > LIMIT_MS) break;
  const [what, rest_ = ''] = [act.slice(0, act.indexOf(':') < 0 ? act.length : act.indexOf(':')), act.indexOf(':') < 0 ? '' : act.slice(act.indexOf(':') + 1)];
  if (what === 'let') { await page.evaluate((source) => window.letGo(source), rest_); await frameAndRead(act); continue; }
  if (what === 'size' || what === 'read') {
    // The window made another size (no frame handed out), or the canvas read as it stands, no frame handed out.
    if (what === 'size') { const [w, h] = rest_.split(',').map(Number); await page.setViewportSize({ width: w, height: h }); await new Promise((done) => setTimeout(done, 400)); }
    const got = await read();
    steps.push({ stage: `${act} (no frame)`, n: steps.length + 1, ran: 0, seconds: Math.round((Date.now() - began) / 100) / 10, ...got });
    say(steps[steps.length - 1]);
    continue;
  }
  if (what === 'till') {
    const tickNow = () => page.evaluate(() => { try { return window.showcase.state().tick; } catch (e) { return null; } });
    let handed = 0;
    while (handed < 400 && Date.now() - began < LIMIT_MS && !((await tickNow()) >= Number(rest_))) { await frameAndRead(act, true); handed += 1; }
    await frameAndRead(act, false, true);
    continue;
  }
  if (what === 'still') {
    const png = await page.evaluate(() => { const view = document.getElementById('view'); const flat = document.createElement('canvas'); [flat.width, flat.height] = [view.width, view.height]; flat.getContext('2d').drawImage(view, 0, 0); return { url: flat.toDataURL('image/png'), size: [flat.width, flat.height] }; });
    const to = resolve(process.cwd(), '..', 'band', `${label}-${rest_}.png`);
    const bytes = Buffer.from(png.url.slice(png.url.indexOf(',') + 1), 'base64');
    writeFileSync(to, bytes);
    const last = steps[steps.length - 1];
    (last.stills ??= []).push({ name: rest_, size: png.size, bytes: bytes.length });
    console.log('   still', `${label}-${rest_}.png`, JSON.stringify(png.size), bytes.length, 'bytes, at tick', last.pose ? last.pose.tick : null, 'in the air', last.air ? last.air.inTheAir : null);
    continue;
  }
  if (what === 'frames') { for (let n = 0; n < Number(rest_); n += 1) await frameAndRead(act, n < Number(rest_) - 1); continue; }
  if (what === 'ready') {
    for (let n = 0; n < 400 && Date.now() - began < LIMIT_MS; n += 1) {
      const came = await page.evaluate(() => window.worldCame ?? null);
      if (came) break;
      await frameAndRead(act, true);
    }
    await frameAndRead(act); await frameAndRead(act);
    continue;
  }
  if (what === 'move') { at = rest_.split(',').map(Number); await page.mouse.move(at[0], at[1]); }
  else if (what === 'by') { const [d, times = '1'] = rest_.split('x'); const [dx, dy] = d.split(',').map(Number); for (let n = 0; n < Number(times); n += 1) { at = [at[0] + dx, at[1] + dy]; await page.mouse.move(at[0], at[1]); } }
  else if (what === 'wheel') { const [d, times = '1'] = rest_.split('x'); for (let n = 0; n < Number(times); n += 1) await page.mouse.wheel(0, Number(d)); }
  else if (what === 'key') { await page.keyboard.press(rest_); }
  else throw new Error(`unknown step ${act}`);
  for (let n = 0; n < Number(process.env.BAND_SETTLE ?? 2); n += 1) await frameAndRead(act, true);
  await frameAndRead(`${act} at ${at.join(',')}`);
}
const out = resolve(process.cwd(), '..', 'band', `${label}.json`);
writeFileSync(out, `${JSON.stringify({ label, size, query, acts, seconds: Math.round((Date.now() - began) / 100) / 10, said: said.slice(0, 12), steps }, null, 1)}\n`);
console.log('buffer', JSON.stringify(steps[0].buffer), 'box', JSON.stringify(steps[0].box), 'said', JSON.stringify(said.slice(0, 6)));
await browser.close();
await server.close();
