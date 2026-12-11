// The heart's stand read on the page to numbers, by code alone: one frame drawn clean and in the drawer's view "ids"
// (each part in a tint of its own); the clean frame's light is then read part by part. Each frame's bytes are read
// to numbers here and dropped: no picture is saved, opened or shown. Beside the frame the page's own state is read.
// PLAN=<plan json> node out/work/page/heart-stand.mjs <site folder> <out json> <name of the plan's run>
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';
const [dir, outFile, name] = process.argv.slice(2);
const plan = JSON.parse(fs.readFileSync(process.env.PLAN, 'utf8'))[name];
const size = { width: Number(process.env.VW ?? 480), height: Number(process.env.VH ?? 270) };
const site = await serveDist({ dir });
const { browser } = await launchBrowser({ kind: 'shell' });
const out = { site: site.dir, size, browser: browser.version(), runs: [] };
const r1 = (v) => +v.toFixed(1);
const WAY = [/^heart\.step-up-to-the-heart-\d+$/, /^heart\.passage-landing$/, /^heart\.chamber-paving$/, /^heart\.stepping-slabs-in-front-of-the-altar$/];
const GOAL = [/^heart\.altar-under-the-tree$/, /^heart\.thick-root-across-the-altar-front$/, /^heart\.roots-round-the-idol$/];
try {
  const { context, page } = await openPage(browser, { width: 640, height: 360 });
  const notes = [];
  page.on('pageerror', (e) => notes.push(String(e).slice(0, 200)));
  await page.goto(`${site.url}?mode=capture&scene=world&tier=rough&preset=${encodeURIComponent(plan.preset)}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
  const info = await page.evaluate(async ({ size, inputs, frames }) => { const i = await window.showcase.ready; const f = window.showcase.setFormat(size); await window.showcase.loadTake({ preset: i.preset, inputs, frames }); return { drawn: i.world.drawn, preset: i.preset, format: f, commit: i.hashes.commit }; }, { size, inputs: plan.inputs, frames: Math.max(...plan.frames) + 30 });
  console.log(`PAGE ${name}: preset ${info.preset}, world drawn ${info.drawn}, commit ${info.commit}, format ${JSON.stringify(info.format)}`);
  for (const index of plan.frames) {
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
    // Which part a colour of the ids view is: the part whose tint (as bytes, whole or times 0.857) lies within 3 of it in each of the three.
    const partOf = (k) => { const c = k.split(',').map(Number); let best = null; for (const [part, t] of Object.entries(plan.ids)) for (const f of [1, 0.857]) { const d = Math.max(...t.map((v, j) => Math.abs(Math.round(255 * v * f) - c[j]))); if (d <= 3 && (best === null || d < best.d)) best = { part, d, factor: f }; } return best; };
    const statsOf = (pick) => { if (!pick.length) return null; const l = pick.map(luma).sort((a, b) => a - b); const s = [0, 0, 0]; for (const i of pick) for (let j = 0; j < 3; j++) s[j] += clean[i * per + j]; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (const i of pick) { const x = i % width, y = Math.floor(i / width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { pixels: pick.length, percentOfFrame: +(100 * pick.length / n).toFixed(2), meanLight: r1(l.reduce((a, b) => a + b, 0) / l.length), medianLight: r1(l[Math.floor(l.length / 2)]), percentUnder26: r1(100 * l.filter((v) => v < 26).length / l.length), percentUnder8: r1(100 * l.filter((v) => v < 8).length / l.length), meanRgb: s.map((v) => r1(v / pick.length)), box: { x: [x0, x1], y: [y0, y1] } }; };
    const parts = new Map(); const unknown = [];
    for (const [k, pick] of byColour) { const p = partOf(k); if (p) { if (!parts.has(p.part)) parts.set(p.part, []); parts.get(p.part).push(...pick); } else unknown.push([k, pick]); }
    const all = Array.from({ length: n }, (_, i) => i);
    const groupOf = (tests) => [...parts.entries()].filter(([part]) => tests.some((t) => t.test(part))).flatMap(([, pick]) => pick);
    // The same pixels for every number read: the first run (no file yet) writes which pixels each piece holds; the later runs read the light at those.
    const PIECES = { 'the way on': WAY, 'the steps': [WAY[0]], 'the passage\'s landing': [WAY[1]], 'the chamber\'s paving': [WAY[2]], 'the slabs before the altar': [WAY[3]], 'the altar\'s place': GOAL };
    const own = Object.fromEntries(Object.entries(PIECES).map(([k, tests]) => [k, groupOf(tests).sort((x, y) => x - y)]));
    const pickFile = process.env.PICK;
    const first = !fs.existsSync(pickFile);
    if (first) fs.writeFileSync(pickFile, JSON.stringify(own));
    const kept = JSON.parse(fs.readFileSync(pickFile, 'utf8'));
    const sha = (list) => createHash('sha256').update(list.join(',')).digest('hex').slice(0, 16);
    const same = Object.fromEntries(Object.entries(kept).map(([k, list]) => [k, { ...statsOf(list), meanExact: +(list.map(luma).reduce((x, y) => x + y, 0) / list.length).toFixed(3), pixelsSha: sha(list), thisRunsOwnIdsGiveTheSamePixels: sha(own[k]) === sha(list) }]));
    for (const [k, v] of Object.entries(same)) console.log(`SAME PIXELS ${k}: ${v.pixels} px, mean ${v.meanLight} (${v.meanExact}) median ${v.medianLight}, under 26 ${v.percentUnder26}%, under 8 ${v.percentUnder8}%; pixels ${v.pixelsSha}; this run's own ids give the same pixels: ${v.thisRunsOwnIdsGiveTheSamePixels}`);
    const cell = { frame: index, width, height, pageState: got.clean.state, cleanTick: got.clean.tick, idsTick: got.ids.tick, viewsDrawn: [got.clean.diagnostic, got.ids.diagnostic], sha256Clean: createHash('sha256').update(clean).digest('hex'), headTheSame: JSON.stringify(got.clean.state.head) === JSON.stringify(got.ids.state.head),
      number: process.env.NUMBER ?? null, wroteThePixels: first, samePixels: same,
      whole: statsOf(all), theWayOn: statsOf(groupOf(WAY)), whereTheWayLeads: statsOf(groupOf(GOAL)),
      parts: [...parts.entries()].map(([part, pick]) => ({ part, ...statsOf(pick) })).sort((a, b) => b.pixels - a.pixels),
      coloursOfNoPartOfTheHeart: unknown.map(([k, pick]) => ({ idsColour: k, ...statsOf(pick) })).sort((a, b) => b.pixels - a.pixels).slice(0, 12), distinctIdsColours: byColour.size, notes };
    out.runs.push({ name, preset: plan.preset, state: plan.state, commit: info.commit, ...cell });
    console.log(`FRAME ${name} frame=${index} ticks clean/ids ${got.clean.tick}/${got.ids.tick}; views drawn ${got.clean.diagnostic}/${got.ids.diagnostic}; head the same ${cell.headTheSame}; distinct ids colours ${byColour.size}`);
    console.log(`STATE ${name}: ${JSON.stringify(got.clean.state)}`);
    console.log(`WHOLE ${JSON.stringify(cell.whole)}`);
    console.log(`THE WAY ON (the steps up, the passage's landing, the chamber's paving, the slabs before the altar) ${JSON.stringify(cell.theWayOn)}`);
    console.log(`WHERE THE WAY LEADS (the altar, the root across its front, the roots round the idol) ${JSON.stringify(cell.whereTheWayLeads)}`);
    for (const p of cell.parts) console.log(`PART ${p.part}: ${p.pixels} px (${p.percentOfFrame}%), light mean ${p.meanLight} median ${p.medianLight}, under 26 ${p.percentUnder26}%, under 8 ${p.percentUnder8}%, rgb ${p.meanRgb.join(' ')}, box x ${p.box.x.join('..')} y ${p.box.y.join('..')}`);
    for (const p of cell.coloursOfNoPartOfTheHeart) console.log(`NO PART OF THE HEART'S LIST, ids colour ${p.idsColour}: ${p.pixels} px (${p.percentOfFrame}%), light mean ${p.meanLight}, under 26 ${p.percentUnder26}%, box x ${p.box.x.join('..')} y ${p.box.y.join('..')}`);
    fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  }
  if (notes.length) console.log(`NOTES ${JSON.stringify(notes)}`);
  await context.close();
} catch (e) { console.log(`FAULT ${String(e).slice(0, 600)}`); } finally { console.log('END'); setTimeout(() => process.exit(0), 3000); await browser.close(); await site.close(); }
