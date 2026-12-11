// Frame time on the built site, by code alone: nothing is looked at, no picture is taken or opened.
// node out/work/page/frames.mjs <site folder> <out json> <cap seconds> <frames> <preset,preset|all> <tier,tier>
import fs from 'node:fs';
import { launchBrowser, openPage, readWebgl2 } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';

const [dir, outFile, capS = '40', framesAsked = '300', presetsAsked = 'all', tiersAsked = 'rough,film'] = process.argv.slice(2);
const cap = Number(capS) * 1000;
const want = Number(framesAsked);
const site = await serveDist({ dir });
const { browser, build, kind } = await launchBrowser({ kind: 'shell' });
const out = { when: new Date().toString(), site: site.dir, browser: { name: 'Chromium', version: browser.version(), playwrightBuild: build, kind }, viewport: { width: Number(process.env.VW ?? 1280), height: Number(process.env.VH ?? 720) }, cells: [] };
const say = (line) => { console.log(line); };

/** Counts frames of the page by its own clock: `n` frames or `capMs`, whichever ends first. `turn`: the mouse is moved between frames by the driver, outside. */
const measure = (page, n, capMs) => page.evaluate(([n, capMs]) => new Promise((done) => {
  const times = [];
  const from = performance.now();
  const step = (t) => {
    times.push(performance.now());
    if (times.length > n || performance.now() - from > capMs) {
      const gaps = times.slice(1).map((x, i) => x - times[i]).sort((a, b) => a - b);
      const total = times[times.length - 1] - times[0];
      done({ frames: gaps.length, totalMs: total, meanMs: gaps.length ? total / gaps.length : null, medianMs: gaps.length ? gaps[Math.floor(gaps.length / 2)] : null, p95Ms: gaps.length ? gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * 0.95))] : null, worstMs: gaps.length ? gaps[gaps.length - 1] : null });
    } else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), [n, capMs]);

let presets = presetsAsked === 'all' ? null : presetsAsked.split(',');
const tiers = tiersAsked.split(',');
try {
  if (!presets) {
    const { context, page } = await openPage(browser, out.viewport);
    await page.goto(`${site.url}?mode=live&tier=rough&device=desktop`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
    const info = await page.evaluate(async () => { const i = await window.showcase.ready; return { presets: i.presets, world: i.world.drawn }; });
    out.webgl = await readWebgl2(page);
    out.presetsOfThePage = info.presets;
    presets = info.presets.map((p) => p.name);
    await context.close();
  }
  for (const preset of presets) {
    for (const tier of tiers) {
      const cell = { preset, tier };
      const { context, page } = await openPage(browser, out.viewport);
      const notes = [];
      page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') notes.push(m.text().slice(0, 200)); });
      page.on('pageerror', (e) => notes.push(`pageerror: ${String(e).slice(0, 200)}`));
      try {
        const t0 = Date.now();
        await page.goto(`${site.url}?mode=live&tier=${tier}&preset=${encodeURIComponent(preset)}&device=desktop`, { waitUntil: 'load', timeout: 120000 });
        const read = () => page.evaluate(() => { const i = window.showcase.info(); const s = window.showcase.state(); return { tier: i.tier, preset: i.preset, drawn: i.world.drawn, shown: i.shown, lost: i.shown.lost, area: s.area ?? s.walker?.area ?? null, tick: s.tick ?? null }; });
        cell.loadMs = Date.now() - t0;
        await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
        cell.seamMs = Date.now() - t0;
        await Promise.race([page.evaluate(() => window.showcase.ready.then(() => true)), new Promise((_, no) => setTimeout(() => no(new Error('the page was not ready in 240 s')), 240000))]);
        cell.readyMs = Date.now() - t0;
        if (!out.webgl) out.webgl = await readWebgl2(page);
        const cdp = await context.newCDPSession(page);
        await cdp.send('Performance.enable', process.env.TD ? { timeDomain: process.env.TD } : {});
        const counters = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
        const timed = async (n, capMs) => { const a = await counters(); const m = await measure(page, n, capMs); const b = await counters(); return { ...m, scriptMsAFrame: m.frames ? (b.ScriptDuration - a.ScriptDuration) * 1000 / m.frames : null, taskMsAFrame: m.frames ? (b.TaskDuration - a.TaskDuration) * 1000 / m.frames : null }; };
        await measure(page, Number(process.env.WARM ?? 5), 15000);
        const before = await read();
        cell.rest = await timed(want, cap);
        const mid = await read();
        // The walker turns: the mouse is moved by the driver while the page counts its frames.
        let on = true;
        const turning = (async () => { const [w, h] = [out.viewport.width, out.viewport.height]; let x = w * 0.3; let dir = 1; while (on) { x += Math.max(1, w / 200) * dir; if (x > w * 0.7 || x < w * 0.3) dir = -dir; await page.mouse.move(x, h / 2); await new Promise((r) => setTimeout(r, 16)); } })();
        cell.turning = await timed(want, cap);
        on = false; await turning;
        const after = await read();
        cell.tierOfThePage = after.tier; cell.presetOfThePage = after.preset; cell.worldDrawn = after.drawn; cell.size = [after.shown.width, after.shown.height];
        cell.shownAtRest = mid.shown.frames - before.shown.frames; cell.shownTurning = after.shown.frames - mid.shown.frames; cell.lost = after.shown.lost; cell.area = after.area;
        cell.rc = 0;
      } catch (e) { cell.rc = 1; cell.fault = String(e).slice(0, 300); }
      cell.notes = [...new Set(notes)].slice(0, 6);
      out.cells.push(cell);
      const f = (m) => (m && m.meanMs ? `${m.frames} frames, mean ${m.meanMs.toFixed(1)} ms (${(1000 / m.meanMs).toFixed(1)} a second), median ${m.medianMs.toFixed(1)}, p95 ${m.p95Ms.toFixed(1)}, worst ${m.worstMs.toFixed(1)}, script ${m.scriptMsAFrame?.toFixed(1)} ms a frame, tasks ${m.taskMsAFrame?.toFixed(1)}` : 'none');
      say(`CELL preset=${preset} tier=${tier} rc=${cell.rc} load=${cell.loadMs ?? '-'} seam=${cell.seamMs ?? '-'} ready=${cell.readyMs ?? '-'} ms size=${cell.size ?? '-'} | AT REST: ${f(cell.rest)}; shown ${cell.shownAtRest ?? '-'} | TURNING: ${f(cell.turning)}; shown ${cell.shownTurning ?? '-'}${cell.fault ? ` | FAULT ${cell.fault}` : ''}`);
      fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
      await context.close();
    }
  }
} finally {
  say(`BROWSER ${out.browser.name} ${out.browser.version} (Playwright build ${build}, ${kind}); WEBGL ${JSON.stringify(out.webgl ?? null)}`);
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  await browser.close();
  await site.close();
}
