// The bytes of a drawn frame, summed by code: no picture is saved, opened or shown. The frame is asked of the page's
// own interface in its capture mode (the same world, the same look), read back as bytes and hashed here.
// node out/work/page/sums.mjs <site folder> <out json> <preset,preset> <frame,frame>
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';
const [dir, outFile, presets = 'landing,crossing', framesAsked = '0,7'] = process.argv.slice(2);
const size = { width: Number(process.env.VW ?? 480), height: Number(process.env.VH ?? 270) };
const site = await serveDist({ dir });
const { browser } = await launchBrowser({ kind: 'shell' });
const out = { site: site.dir, size, browser: browser.version(), cells: [] };
try {
  for (const preset of presets.split(',')) {
    const { context, page } = await openPage(browser, { width: 640, height: 360 });
    const notes = [];
    page.on('pageerror', (e) => notes.push(String(e).slice(0, 200)));
    await page.goto(`${site.url}?mode=capture&scene=world&tier=rough&preset=${encodeURIComponent(preset)}`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
    const info = await page.evaluate(async (size) => { const i = await window.showcase.ready; const f = window.showcase.setFormat(size); await window.showcase.loadTake({ preset: i.preset, inputs: [], frames: 30 }); return { drawn: i.world.drawn, preset: i.preset, tier: i.tier, format: f, commit: i.hashes.commit }; }, size);
    for (const index of framesAsked.split(',').map(Number)) {
      const got = await page.evaluate(async (index) => { const record = await window.showcase.frame(index); const p = window.showcase.pixels(); return { base64: p.base64, width: p.width, height: p.height, tick: record.tick ?? null, standIn: record.standIn ?? null }; }, index);
      const bytes = Buffer.from(got.base64, 'base64');
      let sum = 0; for (const b of bytes) sum += b;
      const cell = { preset, frame: index, worldDrawn: info.drawn, presetOfThePage: info.preset, commit: info.commit, width: got.width, height: got.height, bytes: bytes.length, sum, sha256: createHash('sha256').update(bytes).digest('hex'), notes };
      out.cells.push(cell);
      console.log(`SUM preset=${preset} frame=${index} world=${info.drawn} commit=${String(info.commit).slice(0, 9)} ${got.width}x${got.height} bytes=${bytes.length} sum=${sum} sha256=${cell.sha256}`);
      fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
    }
    await context.close();
  }
} finally { console.log('END'); setTimeout(() => process.exit(0), 3000); await browser.close(); await site.close(); }
