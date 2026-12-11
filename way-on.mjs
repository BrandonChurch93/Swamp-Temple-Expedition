// A stand of the way read on the page to numbers, by code alone: one frame drawn clean and in the drawer's view "ids"
// (each part in a tint of its own). The strip of ground the layout's path runs over from the stand on is laid into
// the frame by the eyes' own place and turn; the parts that hold the strip's pixels are the way on, and the clean
// frame's light is read on those parts, whole. Each frame's bytes are read to numbers here and dropped: no picture
// is saved, opened or shown.
// PLAN=<plan json> node out/work/page/way-on.mjs <site folder> <out json> <name of the stand>
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';
const [dir, outFile, name] = process.argv.slice(2);
const whole = JSON.parse(fs.readFileSync(process.env.PLAN, 'utf8'));
const plan = whole.stands[name];
const size = { width: 480, height: 270 };
const site = await serveDist({ dir });
const { browser } = await launchBrowser({ kind: 'shell' });
const r1 = (v) => +v.toFixed(1);
const out = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : { size, runs: [] };
// The share of the strip's pixels a part must hold to be a part of the way on.
const SHARE = 0.03;
const REACH_M = 15;
try {
  const { context, page } = await openPage(browser, { width: 640, height: 360 });
  const notes = [];
  page.on('pageerror', (e) => notes.push(String(e).slice(0, 200)));
  await page.goto(`${site.url}?mode=capture&scene=world&tier=rough&preset=${encodeURIComponent(plan.preset)}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
  const info = await page.evaluate(async ({ size, inputs, frames }) => { const i = await window.showcase.ready; const f = window.showcase.setFormat(size); await window.showcase.loadTake({ preset: i.preset, inputs, frames }); return { drawn: i.world.drawn, preset: i.preset, format: f, commit: i.hashes.commit }; }, { size, inputs: plan.inputs, frames: Math.max(...plan.frames) + 30 });
  console.log(`PAGE ${name}: preset ${info.preset}, world drawn ${info.drawn}, commit ${info.commit}, format ${JSON.stringify(info.format)}`);
  const index = plan.frames[0];
  const got = {};
  for (const view of [null, 'ids']) {
    got[view ?? 'clean'] = await page.evaluate(async ({ index, view }) => {
      const set = window.showcase.setDiagnostic(view);
      const record = await window.showcase.frame(index);
      const p = window.showcase.pixels();
      const s = window.showcase.state();
      return { base64: p.base64, width: p.width, height: p.height, set, tick: record.tick ?? null, diagnostic: record.diagnostic ?? null, state: { tick: s.tick, preset: s.preset, head: s.walker?.head ?? null, rig: s.walker?.rig ?? null, at: s.walker?.table?.at ?? null, tools: s.walker?.table?.tools ?? null, fault: s.fault ?? null } };
    }, { index, view });
  }
  await page.evaluate(() => window.showcase.setDiagnostic(null));
  const clean = Buffer.from(got.clean.base64, 'base64'); const ids = Buffer.from(got.ids.base64, 'base64');
  const { width, height } = got.clean; const n = width * height; const per = clean.length / n;
  const luma = (i) => 0.2126 * clean[i * per] + 0.7152 * clean[i * per + 1] + 0.0722 * clean[i * per + 2];
  const byColour = new Map();
  for (let i = 0; i < n; i++) { const k = `${ids[i * per]},${ids[i * per + 1]},${ids[i * per + 2]}`; if (!byColour.has(k)) byColour.set(k, []); byColour.get(k).push(i); }
  const partOf = (k) => { const c = k.split(',').map(Number); let best = null; for (const [part, t] of Object.entries(whole.ids)) for (const f of [1, 0.857]) { const d = Math.max(...t.map((v, j) => Math.abs(Math.round(255 * v * f) - c[j]))); if (d <= 3 && (best === null || d < best.d)) best = { part, d }; } return best; };
  const statsOf = (pick) => { if (!pick.length) return null; const l = pick.map(luma).sort((a, b) => a - b); return { pixels: pick.length, percentOfFrame: +(100 * pick.length / n).toFixed(2), meanLight: r1(l.reduce((a, b) => a + b, 0) / l.length), meanExact: +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(3), medianLight: r1(l[Math.floor(l.length / 2)]), percentUnder26: r1(100 * l.filter((v) => v < 26).length / l.length), percentUnder8: r1(100 * l.filter((v) => v < 8).length / l.length) }; };
  // Each pixel's part: a part's id, or the ids colour itself where no part of the list has that tint.
  const owner = new Array(n); const pixelsOf = new Map();
  for (const [k, pick] of byColour) { const p = partOf(k); const key = p ? p.part : `no part, ids colour ${k}`; for (const i of pick) owner[i] = key; if (!pixelsOf.has(key)) pixelsOf.set(key, []); pixelsOf.get(key).push(...pick); }
  // The strip laid into the frame: the eyes' place and turn as the page's own state has them, the view as the page makes it.
  const head = got.clean.state.head;
  const aspect = width / height;
  const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(whole.fovWidthDegrees) / 2) / aspect));
  const camera = new THREE.PerspectiveCamera(fov, aspect, 0.05, 1000);
  camera.position.set(...head.p); camera.quaternion.set(...head.q); camera.updateMatrixWorld(true); camera.updateProjectionMatrix();
  const hit = new Set(); let inView = 0;
  for (const p of plan.strip) {
    // No further than REACH_M from the eyes, seen from above: the way on is the way next to walk.
    if (Math.hypot(p[0] - head.p[0], p[2] - head.p[2]) > REACH_M) continue;
    const v = new THREE.Vector3(...p).project(camera);
    if (!(v.z > -1 && v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1)) continue;
    inView += 1;
    const x = Math.min(width - 1, Math.floor((v.x + 1) / 2 * width)); const y = Math.min(height - 1, Math.floor((1 - v.y) / 2 * height));
    hit.add(y * width + x);
  }
  const strip = [...hit];
  const carried = (key) => key.startsWith('hands.');
  const inStrip = new Map();
  for (const i of strip) { if (!inStrip.has(owner[i])) inStrip.set(owner[i], []); inStrip.get(owner[i]).push(i); }
  const free = strip.filter((i) => !carried(owner[i]));
  const way = [...inStrip.entries()].filter(([key, pick]) => !carried(key) && pick.length >= SHARE * free.length).map(([key]) => key);
  const wayPixels = way.flatMap((key) => pixelsOf.get(key));
  const all = Array.from({ length: n }, (_, i) => i);
  const cell = { name, preset: plan.preset, area: plan.area, place: plan.name, commit: info.commit, frame: index, cleanTick: got.clean.tick, idsTick: got.ids.tick, viewsDrawn: [got.clean.diagnostic, got.ids.diagnostic], pageState: got.clean.state, headTheSame: JSON.stringify(got.clean.state.head) === JSON.stringify(got.ids.state.head),
    sha256Clean: createHash('sha256').update(clean).digest('hex'), viewHeightDegrees: +fov.toFixed(3),
    stripPoints: plan.strip.length, stripPointsInView: inView, stripPixels: strip.length,
    theStrip: statsOf(free), theWayOn: statsOf(wayPixels), theWayOnParts: way.map((key) => ({ part: key, stripPixels: inStrip.get(key).length, ...statsOf(pixelsOf.get(key)) })).sort((a, b) => b.stripPixels - a.stripPixels),
    otherPartsInTheStrip: [...inStrip.entries()].filter(([key]) => !way.includes(key)).map(([key, pick]) => ({ part: key, stripPixels: pick.length, ...statsOf(pixelsOf.get(key)) })).sort((a, b) => b.stripPixels - a.stripPixels),
    whole: statsOf(all), parts: [...pixelsOf.entries()].map(([part, pick]) => ({ part, ...statsOf(pick) })).sort((a, b) => b.pixels - a.pixels), notes };
  out.runs.push(cell);
  console.log(`FRAME ${name} frame=${index} ticks clean/ids ${got.clean.tick}/${got.ids.tick}; views drawn ${got.clean.diagnostic}/${got.ids.diagnostic}; head the same ${cell.headTheSame}; distinct ids colours ${byColour.size}`);
  console.log(`STATE ${name}: ${JSON.stringify(got.clean.state)}`);
  console.log(`STRIP ${name}: ${plan.strip.length} points, ${inView} in view, ${strip.length} pixels; read free of the carried things: ${JSON.stringify(cell.theStrip)}`);
  console.log(`THE WAY ON ${name} (the parts that hold ${100 * SHARE}% or more of the strip, whole): ${JSON.stringify(cell.theWayOn)}`);
  for (const p of cell.theWayOnParts) console.log(`WAY PART ${p.part}: ${p.stripPixels} of the strip; whole ${p.pixels} px, light mean ${p.meanLight} median ${p.medianLight}, under 26 ${p.percentUnder26}%`);
  for (const p of cell.otherPartsInTheStrip) console.log(`OTHER IN THE STRIP ${p.part}: ${p.stripPixels} of the strip; whole ${p.pixels} px, light mean ${p.meanLight}`);
  console.log(`WHOLE ${name}: ${JSON.stringify(cell.whole)}`);
  for (const p of cell.parts.slice(0, 14)) console.log(`PART ${p.part}: ${p.pixels} px (${p.percentOfFrame}%), light mean ${p.meanLight} median ${p.medianLight}, under 26 ${p.percentUnder26}%`);
  fs.writeFileSync(outFile, JSON.stringify(out));
  if (notes.length) console.log(`NOTES ${JSON.stringify(notes)}`);
  await context.close();
} catch (e) { console.log(`FAULT ${String(e).slice(0, 600)}`); } finally { console.log('END'); setTimeout(() => process.exit(0), 3000); await browser.close(); await site.close(); }
