// Where the page's own thread spends a frame, by the browser's own profiler: by code alone, nothing is looked at.
// node out/work/page/profile.mjs <site folder> <out json> <preset> <seconds>
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';
const [dir, outFile, preset = 'landing', secs = '20'] = process.argv.slice(2);
const site = await serveDist({ dir });
const { browser } = await launchBrowser({ kind: 'shell' });
const view = { width: Number(process.env.VW ?? 160), height: Number(process.env.VH ?? 90) };
try {
  const { context, page } = await openPage(browser, view);
  await page.goto(`${site.url}?mode=live&tier=rough&preset=${encodeURIComponent(preset)}&device=desktop`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
  await page.evaluate(() => window.showcase.ready.then(() => true));
  const frames = () => page.evaluate(() => window.showcase.info().shown.frames);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  const f0 = await frames();
  await cdp.send('Profiler.start');
  await new Promise((r) => setTimeout(r, Number(secs) * 1000));
  const { profile } = await cdp.send('Profiler.stop');
  const shown = (await frames()) - f0;
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const self = new Map(profile.nodes.map((n) => [n.id, 0]));
  const dt = profile.timeDeltas; profile.samples.forEach((id, i) => self.set(id, self.get(id) + (dt[i] ?? 0) / 1000));
  const total = new Map();
  const sum = (id) => { if (total.has(id)) return total.get(id); const n = byId.get(id); const t = self.get(id) + (n.children ?? []).reduce((a, c) => a + sum(c), 0); total.set(id, t); return t; };
  sum(profile.nodes[0].id);
  const files = new Map();
  const near = (cf) => { try { const u = new URL(cf.url); const file = path.join(site.dir, decodeURIComponent(u.pathname)); if (!files.has(file)) files.set(file, fs.readFileSync(file, 'utf8').split('\n')); const line = files.get(file)[cf.lineNumber] ?? ''; return line.slice(Math.max(0, cf.columnNumber - 40), cf.columnNumber + 260); } catch { return ''; } };
  // By function (the same place in the bundle), self time and whole time; the whole time of a place is counted once where it calls itself.
  const places = new Map();
  for (const n of profile.nodes) { const cf = n.callFrame; const key = `${cf.url.split('/').pop()}:${cf.lineNumber}:${cf.columnNumber}:${cf.functionName}`; const p = places.get(key) ?? { key, name: cf.functionName, self: 0, whole: 0, cf }; p.self += self.get(n.id); places.set(key, p); }
  const walk = (id, open) => { const n = byId.get(id); const cf = n.callFrame; const key = `${cf.url.split('/').pop()}:${cf.lineNumber}:${cf.columnNumber}:${cf.functionName}`; const first = !open.has(key); if (first) { places.get(key).whole += total.get(id); open.add(key); } for (const c of n.children ?? []) walk(c, open); if (first) open.delete(key); };
  walk(profile.nodes[0].id, new Set());
  const all = [...places.values()];
  const whole = total.get(profile.nodes[0].id);
  const row = (p) => ({ place: p.key, selfMsAFrame: +(p.self / shown).toFixed(2), wholeMsAFrame: +(p.whole / shown).toFixed(2), near: near(p.cf) });
  const out = { preset, view, seconds: Number(secs), framesShown: shown, sampledMs: whole, bySelf: all.sort((a, b) => b.self - a.self).slice(0, 30).map(row), byWhole: all.sort((a, b) => b.whole - a.whole).slice(0, 45).map(row) };
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  console.log(`PROFILE preset=${preset} frames=${shown} sampled=${whole.toFixed(0)} ms`);
  for (const r of out.bySelf.slice(0, 14)) console.log(`SELF ${r.selfMsAFrame} ms a frame (whole ${r.wholeMsAFrame}) ${r.place} | ${r.near.slice(0, 150).replace(/\s+/g, ' ')}`);
  await context.close();
} finally { await browser.close(); await site.close(); }
