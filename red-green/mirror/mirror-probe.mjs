// A scratch probe, not for git (the deputy's notes n4449 and n4454 of Dec 12, 2026: the black place in the floor
// water of the escape's hall; reading and measuring only, nothing built, nothing edited).
// The built page of main as it stands on the memory disk is served unchanged from its folder. For a draw the
// script may hand the browser one changed line of a shader on its way from the server (in memory only: no file of
// the site and no file of the tree is touched):
//   as-built      nothing changed
//   mirror-alone  the room's water shows its mirror alone:  vec3 shown = refl;
//   no-air        the room's air lays nothing on the picture: outColor = col
// The view escape.test, preview tier, 1280 by 720, as room waters measured. Numbers only: no picture is written,
// none is opened. One small JSON is written beside this file.
//
// usage (from a tree of the repo, for tools/lib): node ../scratch/mirror-probe.mjs <folder of the built site>
import path from 'node:path';
import { writeFileSync } from 'node:fs';

const [dist] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage } = await import(path.join(lib, 'browser.mjs'));
const W = 1280; const H = 720;

const CHANGES = {
  'as-built': [],
  'mirror-alone': [['vec3 shown = refl * fres + uDeep * light * (0.3183098862 * (1.0 - fres) * (1.0 - kept));', 'vec3 shown = refl;']],
  'no-air': [['outColor = vec4((col * T + L) * uWeight, uWeight);', 'outColor = vec4(col * uWeight, uWeight);']],
};

// Boxes in pixels of the 1280 by 720 still, rows from the top (room waters' paper, dark-oval.md).
const BOXES = {
  blackPlaces: [596, 591, 754, 618],
  ovalBox: [Math.round(0.44 * W), Math.round(0.79 * H), Math.round(0.62 * W), Math.round(0.88 * H)],
  overThem: [Math.round(0.47 * W), Math.round(0.56 * H), Math.round(0.57 * W), Math.round(0.68 * H)],
};

function measure(rgb, [x0, y0, x1, y1]) {
  let n = 0; const sum = [0, 0, 0]; let under12 = 0; let under1 = 0; let least = 1e9; let most = -1;
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) {
    const i = (y * W + x) * 3;
    const r = rgb[i]; const g = rgb[i + 1]; const b = rgb[i + 2];
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    n += 1; sum[0] += r; sum[1] += g; sum[2] += b;
    if (luma < 12) under12 += 1;
    if (luma < 1) under1 += 1;
    if (luma < least) least = luma;
    if (luma > most) most = luma;
  }
  return { places: n, mean: sum.map((v) => +(v / n).toFixed(1)), lumaUnder12: under12, lumaUnder1: under1, leastLuma: +least.toFixed(1), mostLuma: +most.toFixed(1) };
}

const site = await serveDist({ dir: dist });
const { browser } = await launchBrowser();
const out = { site: site.dir, view: 'escape.test', tier: 'preview', width: W, height: H, boxes: BOXES, draws: {} };
try {
  for (const [name, changes] of Object.entries(CHANGES)) {
    const { context, page } = await openPage(browser, { width: W, height: H });
    const said = [];
    page.on('console', (m) => { if (m.type() === 'error') said.push(m.text().slice(0, 200)); });
    page.on('pageerror', (e) => said.push(`pageerror: ${e.message.slice(0, 200)}`));
    let changed = 0;
    if (changes.length > 0) {
      await page.route('**/assets/*.js', async (route) => {
        const got = await route.fetch();
        let body = await got.text();
        for (const [from, to] of changes) if (body.includes(from)) { body = body.split(from).join(to); changed += 1; }
        await route.fulfill({ response: got, body });
      });
    }
    await page.goto(`${site.url}?mode=capture&tier=preview&scene=world`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
    const info = await page.evaluate(async () => { await window.showcase.ready; return window.showcase.info(); });
    const got = await page.evaluate(async ({ w, h }) => {
      const s = window.showcase;
      s.setFormat({ width: w, height: h });
      s.setTier('preview');
      s.setDiagnostic(null);
      await s.still('escape.test');
      const p = s.pixels();
      return { base64: p.base64, width: p.width, height: p.height, standIn: p.record ? p.record.standIn ?? null : null };
    }, { w: W, h: H });
    const rgb = Buffer.from(got.base64, 'base64');
    const row = { commit: info.commit ?? null, filesChanged: changed, width: got.width, height: got.height, standIn: got.standIn, said: said.slice(0, 4) };
    for (const [box, at] of Object.entries(BOXES)) row[box] = measure(rgb, at);
    out.draws[name] = row;
    console.log(name, JSON.stringify(row));
    await context.close();
  }
} finally {
  await browser.close().catch(() => undefined);
  await site.close();
}
writeFileSync(path.resolve('../scratch/mirror-probe.json'), `${JSON.stringify(out, null, 1)}\n`);
