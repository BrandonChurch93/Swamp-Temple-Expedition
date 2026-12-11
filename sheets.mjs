// Two sheets of water read on the page to numbers, by code alone: the page plays a plan's inputs from a preset and
// draws one frame three ways: the clean frame, the drawer's view "water" (water sheets in their mark, all else dim)
// and its view "ids" (each part in a colour of its own). Each frame's bytes are read to numbers here and dropped:
// no picture is saved, opened or shown. Beside the frame the page's own state is read.
// PLAN=<plan json> node out/work/page/sheets.mjs <site folder> <out json> <name of the plan's run>
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';
const [dir, outFile, name] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(process.env.PLAN, 'utf8'))[name];
const preset = plan.preset;
const size = { width: Number(process.env.VW ?? 480), height: Number(process.env.VH ?? 270) };
const site = await serveDist({ dir });
const { browser } = await launchBrowser({ kind: 'shell' });
const out = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : { site: site.dir, size, browser: browser.version(), runs: [] };
const r1 = (v) => +v.toFixed(1);
const coloursOf = (bytes, per, pick) => { const m = new Map(); for (const i of pick) { const k = `${bytes[i * per]},${bytes[i * per + 1]},${bytes[i * per + 2]}`; m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((a, b) => b[1] - a[1]); };
const meanOf = (bytes, per, pick) => { const s = [0, 0, 0]; for (const i of pick) for (let k = 0; k < 3; k++) s[k] += bytes[i * per + k]; return pick.length ? s.map((v) => r1(v / pick.length)) : null; };
const boxOf = (pick, width) => { if (!pick.length) return null; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (const i of pick) { const x = i % width, y = Math.floor(i / width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x: [x0, x1], y: [y0, y1] }; };
const srgb = (v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
try {
  const { context, page } = await openPage(browser, { width: 640, height: 360 });
  const notes = [];
  page.on('pageerror', (e) => notes.push(String(e).slice(0, 200)));
  await page.goto(`${site.url}?mode=capture&scene=world&tier=rough&preset=${encodeURIComponent(preset)}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
  const info = await page.evaluate(async ({ size, inputs, frames }) => { const i = await window.showcase.ready; const f = window.showcase.setFormat(size); await window.showcase.loadTake({ preset: i.preset, inputs, frames }); return { drawn: i.world.drawn, preset: i.preset, tier: i.tier, format: f, commit: i.hashes.commit }; }, { size, inputs: plan.inputs, frames: Math.max(...plan.frames) + 30 });
  const run = { name, preset, state: plan.state, sheet: plan.sheet, worldDrawn: info.drawn, commit: info.commit, frames: [], notes };
  out.runs.push(run);
  console.log(`PAGE ${name}: preset ${info.preset}, tier ${info.tier}, world drawn ${info.drawn}, commit ${info.commit}, format ${JSON.stringify(info.format)}`);
  for (const index of plan.frames) {
    const got = {};
    for (const view of [null, 'water', 'ids']) {
      got[view ?? 'clean'] = await page.evaluate(async ({ index, view }) => {
        const set = window.showcase.setDiagnostic(view);
        const record = await window.showcase.frame(index);
        const p = window.showcase.pixels();
        const s = window.showcase.state();
        return { base64: p.base64, width: p.width, height: p.height, set, tick: record.tick ?? null, diagnostic: record.diagnostic ?? null, state: { tick: s.tick, preset: s.preset, head: s.walker?.head ?? null, rig: s.walker?.rig ?? null, at: s.walker?.table?.at ?? null, fault: s.fault ?? null } };
      }, { index, view });
    }
    await page.evaluate(() => window.showcase.setDiagnostic(null));
    const B = Object.fromEntries(Object.entries(got).map(([k, v]) => [k, Buffer.from(v.base64, 'base64')]));
    const { width, height } = got.clean; const n = width * height; const per = B.clean.length / n;
    const all = Array.from({ length: n }, (_, i) => i);
    // The water view: a pixel that wears the water's mark is far bluer than red; all else is one dim grey.
    const marked = all.filter((i) => B.water[i * per + 2] - B.water[i * per] > 40);
    const cell = { frame: index, width, height, bytesPerPixel: per, pageState: got.clean.state, views: {} };
    for (const k of Object.keys(got)) cell.views[k] = { tick: got[k].tick, diagnostic: got[k].diagnostic, set: got[k].set, sha256: createHash('sha256').update(B[k]).digest('hex'), meanRgb: meanOf(B[k], per, all), headTheSame: JSON.stringify(got[k].state.head) === JSON.stringify(got.clean.state.head) };
    cell.waterView = { markedPixels: marked.length, percent: +(100 * marked.length / n).toFixed(2), box: boxOf(marked, width), coloursOfTheMarked: coloursOf(B.water, per, marked).slice(0, 4), coloursOfTheFrame: coloursOf(B.water, per, all).slice(0, 6) };
    // The ids view: which parts the marked pixels are. A flat sheet wears one colour; the plan's ids give each part's tint (linear), set here beside its sRGB bytes.
    const idCols = coloursOf(B.ids, per, marked).slice(0, 8);
    cell.idsView = { coloursOfTheMarked: idCols, coloursOfTheFrame: coloursOf(B.ids, per, all).slice(0, 12), expected: Object.fromEntries(Object.entries(plan.ids).map(([part, t]) => [part, { linear: t, srgbBytes: t.map(srgb), linearAsBytes: t.map((v) => Math.round(255 * v)) }])) };
    // The clean frame at the marked pixels, by the ids colour of each: what the visitor's frame holds where a sheet of water is in sight.
    cell.clean = { whole: meanOf(B.clean, per, all), atTheMarked: meanOf(B.clean, per, marked), notMarked: meanOf(B.clean, per, all.filter((i) => B.water[i * per + 2] - B.water[i * per] <= 40)), byIdsColour: idCols.slice(0, 5).map(([colour, count]) => { const pick = marked.filter((i) => `${B.ids[i * per]},${B.ids[i * per + 1]},${B.ids[i * per + 2]}` === colour); const cols = coloursOf(B.clean, per, pick); const lum = pick.map((i) => 0.2126 * B.clean[i * per] + 0.7152 * B.clean[i * per + 1] + 0.0722 * B.clean[i * per + 2]).sort((a, b) => a - b); return { idsColour: colour, pixels: count, box: boxOf(pick, width), cleanMeanRgb: meanOf(B.clean, per, pick), cleanLumaLowMedianHigh: [r1(lum[0]), r1(lum[Math.floor(lum.length / 2)]), r1(lum[lum.length - 1])], cleanDistinctColours: cols.length, cleanMostCommon: cols.slice(0, 3) }; }) };
    run.frames.push(cell);
    console.log(`FRAME ${name} frame=${index} ticks clean/water/ids ${got.clean.tick}/${got.water.tick}/${got.ids.tick}; views drawn ${got.clean.diagnostic}/${got.water.diagnostic}/${got.ids.diagnostic}; head the same in all three ${Object.values(cell.views).every((v) => v.headTheSame)}`);
    console.log(`STATE ${name}: ${JSON.stringify(got.clean.state)}`);
    console.log(`WATER VIEW ${name}: ${marked.length} of ${n} pixels wear the water's mark (${cell.waterView.percent}%), box ${JSON.stringify(cell.waterView.box)}; their colours ${JSON.stringify(cell.waterView.coloursOfTheMarked)}; the frame's ${JSON.stringify(cell.waterView.coloursOfTheFrame)}`);
    console.log(`IDS VIEW ${name}: colours at the marked pixels ${JSON.stringify(idCols)}; the frame's ${JSON.stringify(cell.idsView.coloursOfTheFrame)}; expected ${JSON.stringify(cell.idsView.expected)}`);
    console.log(`CLEAN ${name}: whole ${JSON.stringify(cell.clean.whole)}; at the marked ${JSON.stringify(cell.clean.atTheMarked)}; not marked ${JSON.stringify(cell.clean.notMarked)}; by ids colour ${JSON.stringify(cell.clean.byIdsColour)}`);
    fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  }
  if (notes.length) console.log(`NOTES ${JSON.stringify(notes)}`);
  await context.close();
} catch (e) { console.log(`FAULT ${String(e).slice(0, 600)}`); } finally { console.log('END'); setTimeout(() => process.exit(0), 3000); await browser.close(); await site.close(); }
