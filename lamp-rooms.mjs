// The dark rooms read to numbers, by code alone: at a stand in a room the page draws the clean frame (the lantern
// carried) and the view of the light, all groups and each group alone (so: what the lantern gives, and what the room
// has without it). Each frame's bytes are read to numbers here and dropped: no picture is saved, opened or shown.
// PLAN=<plan json> node out/work/page/rooms.mjs <site folder> <out json> <name of the plan's run> <preset>
// (the first run of 10:57 PM, `roots` at tick 0 with the views of the light, was made by this file's first form)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';
const [dir, outFile, name, preset] = process.argv.slice(2);
const size = { width: Number(process.env.VW ?? 480), height: Number(process.env.VH ?? 270) };
const site = await serveDist({ dir });
const { browser } = await launchBrowser({ kind: 'shell' });
const out = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : { site: site.dir, size, browser: browser.version(), rooms: [] };
const numbersOf = (bytes, width, height) => {
  const per = bytes.length / (width * height);
  const luma = new Float64Array(width * height);
  const mean = [0, 0, 0];
  for (let i = 0; i < width * height; i++) {
    const r = bytes[i * per], g = bytes[i * per + 1], b = bytes[i * per + 2];
    mean[0] += r; mean[1] += g; mean[2] += b;
    luma[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const n = width * height;
  const part = (x0, x1, y0, y1) => { let s = 0, c = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { s += luma[y * width + x]; c++; } return +(s / c).toFixed(2); };
  const sorted = Float64Array.from(luma).sort();
  const under = (v) => +(100 * luma.reduce((c, l) => c + (l < v ? 1 : 0), 0) / n).toFixed(1);
  const third = Math.floor(width / 3), half = Math.floor(height / 2);
  return {
    bytesPerPixel: per,
    meanRgb: mean.map((v) => +(v / n).toFixed(2)),
    meanLuma: +(luma.reduce((a, b) => a + b, 0) / n).toFixed(2),
    medianLuma: +sorted[Math.floor(n / 2)].toFixed(2),
    lowTenthLuma: +sorted[Math.floor(n / 10)].toFixed(2),
    topTenthLuma: +sorted[Math.floor(9 * n / 10)].toFixed(2),
    percentUnder8: under(8), percentUnder26: under(26), percentOver230: +(100 - under(230.0001)).toFixed(1),
    thirdsAcross: [part(0, third, 0, height), part(third, 2 * third, 0, height), part(2 * third, width, 0, height)],
    firstRowsHalf: part(0, width, 0, half), lastRowsHalf: part(0, width, half, height),
  };
};
try {
  const { context, page } = await openPage(browser, { width: 640, height: 360 });
  const notes = [];
  page.on('pageerror', (e) => notes.push(String(e).slice(0, 200)));
  await page.goto(`${site.url}?mode=capture&scene=world&tier=rough&preset=${encodeURIComponent(preset)}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
  const plan = JSON.parse(fs.readFileSync(process.env.PLAN, 'utf8'))[name];
  const inputs = plan.inputs;
  const info = await page.evaluate(async ({ size, inputs, frames }) => { const i = await window.showcase.ready; const f = window.showcase.setFormat(size); await window.showcase.loadTake({ preset: i.preset, inputs, frames }); return { drawn: i.world.drawn, preset: i.preset, tier: i.tier, format: f, commit: i.hashes.commit }; }, { size, inputs, frames: Math.max(...plan.frames) + 30 });
  const room = { name, preset, state: plan.state, lantern: plan.lantern, worldDrawn: info.drawn, commit: info.commit, frames: [], notes };
  out.rooms.push(room);
  for (const index of plan.frames) {
    const got = await page.evaluate(async ({ index }) => {
      const record = await window.showcase.frame(index);
      const p = window.showcase.pixels();
      return { base64: p.base64, width: p.width, height: p.height, tick: record.tick ?? null, standIn: record.standIn ?? null, diagnostic: record.diagnostic ?? null };
    }, { index });
    const bytes = Buffer.from(got.base64, 'base64');
    const cell = { what: 'clean', frame: index, tick: got.tick, recordDiagnostic: got.diagnostic, width: got.width, height: got.height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), ...numbersOf(bytes, got.width, got.height) };
    room.frames.push(cell);
    console.log(`ROOM ${name} preset=${preset} frame=${index} tick=${got.tick} clean: mean rgb ${cell.meanRgb.join(' ')} luma mean ${cell.meanLuma} median ${cell.medianLuma} low tenth ${cell.lowTenthLuma} top tenth ${cell.topTenthLuma} under8 ${cell.percentUnder8}% under26 ${cell.percentUnder26}% over230 ${cell.percentOver230}% thirds ${cell.thirdsAcross.join(' ')} halves ${cell.firstRowsHalf} ${cell.lastRowsHalf} sha ${cell.sha256.slice(0, 12)}`);
    fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  }
  await context.close();
} catch (e) { console.log(`FAULT ${String(e).slice(0, 600)}`); } finally { console.log('END'); setTimeout(() => process.exit(0), 3000); await browser.close(); await site.close(); }
