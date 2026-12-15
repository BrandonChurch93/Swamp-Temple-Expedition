// A probe, no test file: counts what a frame of a headset's session draws at each area of the walk, with the savings
// as the page holds them (the lead's ruling SS-29 of Dec 15, 2026, row 4). Counts only: no picture is taken or read.
// Run by hand, on a site built before (npm run build, or a test's own build folder):
//   node tests/core/session-areas-probe.mjs [dist] [out.json] [preset,preset,...]
// dist: the built site, dist/ of this tree where none is named. out.json: where the rows go, out/work/session-areas/
// areas.json where none is named. The presets: every preset the page says it builds, where none is named.
// For each preset, on a page of its own: the first frame of the session; frames until two at rest are alike (the
// files of the models arrive while the session runs); a frame with the shadow map drawn in every frame (the shadow
// key set to 1 on the open page); the frame after the key is set back to 0, which draws the kept map anew; and the
// frame after that, at rest. Each frame says its draw calls and triangles, whole and eye by eye, how many models the
// far limit left out, and whether the frame drew the shadow map (window.showcase.info().world.device).
// The headset emulator (iwer, the Quest 3 profile), tier rough, the page's clock stepped, tick 0, the head as the
// preset stands it. What is counted is the emulator's: nothing here says how a frame looks or feels in a headset.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';

const [distArg, outArg, only] = process.argv.slice(2);
const DIST = distArg || rootPath('dist');
const OUT = outArg || rootPath('out', 'work', 'session-areas', 'areas.json');
mkdirSync(dirname(OUT), { recursive: true });
const server = await serveDist({ dir: DIST });
const { browser } = await launchBrowser();
const EMU = `${readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });
;(() => { const waiting = new Map(); let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; waiting.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { waiting.delete(which); };
  window.frame = () => { const asked = [...waiting.values()]; waiting.clear(); const now = performance.now(); for (const each of asked) each(now); return asked.length; };
})();`;
const t0 = Date.now();
const say = (name, o) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)} ${name} ${JSON.stringify(o)}`);
const open = async (preset) => {
  const { context, page } = await openPage(browser, { width: 320, height: 180 });
  context.setDefaultTimeout(900000);
  const errors = [];
  page.on('pageerror', (e) => { errors.push(String(e.message)); say('pageerror', String(e.stack ?? e.message)); });
  await context.addInitScript(EMU);
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'live', tier: 'rough', device: 'headset', ...(preset ? { preset } : {}) }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { polling: 100 });
  await page.evaluate(async () => { await window.showcase.ready; });
  await page.evaluate(() => window.showcase.step(0));
  return { context, page, errors };
};
const enter = async (page) => {
  await page.evaluate(() => { window.emulator.stereoEnabled = true; window.emulator.primaryInputMode = 'controller'; window.emulator.position.set(0, 1.65, 0); });
  await page.evaluate(() => window.showcase.enterHeadset());
};
const frame = async (page) => page.evaluate(() => {
  window.frame();
  const d = window.showcase.info().world.device;
  const s = window.showcase.state();
  return { n: d.framesDrawn, calls: d.drew?.calls ?? null, tris: d.drew?.triangles ?? null, eyes: d.drew?.eyes.map((e) => [e.calls, e.triangles]) ?? null, hidden: d.spared.hidden, map: d.spared.shadowDrawn, passes: d.passes ? d.passes.length : null, tick: s.tick, at: s.walker?.table?.at ?? null, rig: s.walker?.rig?.p?.map((v) => Math.round(v * 100) / 100) ?? null };
});
const first = await open(null);
const listed = await first.page.evaluate(() => window.showcase.info().presets.map((p) => ({ name: p.name, built: p.built, why: p.why ?? null })));
const values = await first.page.evaluate(() => { const s = window.showcase.info().world.device.spared; return { farLimitM: s.farLimitM, shadowEveryFrames: s.shadowEveryFrames, mirror: s.mirror, lighterModels: s.lighterModels }; });
await first.context.close();
say('presets', listed);
say('values', values);
const names = only ? only.split(',') : listed.filter((p) => p.built).map((p) => p.name);
const rows = [];
for (const name of names) {
  const row = { preset: name };
  try {
    const { context, page, errors } = await open(name);
    row.asked = await page.evaluate(() => window.showcase.state().preset ?? null).catch(() => null);
    await enter(page);
    row.first = await frame(page);
    // Until two frames at rest are alike (the files of the models arrive while the session runs): at most 14.
    let last = row.first; row.settle = 0; row.redraws = 0;
    for (let i = 0; i < 14; i += 1) {
      const next = await frame(page);
      row.settle += 1;
      if (next.map) row.redraws += 1;
      const alike = !next.map && !last.map && next.calls === last.calls && next.tris === last.tris;
      last = next;
      if (alike) break;
    }
    row.rest = last;
    await page.evaluate(() => window.showcase.spareHeadset({ shadowEveryFrames: 1 }));
    row.everyFrame = await frame(page);
    await page.evaluate(() => window.showcase.spareHeadset({ shadowEveryFrames: 0 }));
    row.keptMap = await frame(page);
    row.restAfter = await frame(page);
    row.errors = errors;
    await context.close();
  } catch (e) { row.failed = String(e.message ?? e); }
  say(name, row);
  rows.push(row);
  writeFileSync(OUT, JSON.stringify({ values, listed, rows }, null, 1));
}
await browser.close(); await server.close();
console.log('PROBE-DONE');
