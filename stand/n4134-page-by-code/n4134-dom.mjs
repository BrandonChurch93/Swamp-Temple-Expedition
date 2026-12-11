// n4134: the built page of 2ef19f1c0 measured BY CODE: the canvas against its box and every shown element, at load,
// when the loading line has gone, and after a resize. No picture is taken, opened or judged. Scratch, mine.
//   node n4134-dom.mjs <out.json> "<run names, comma apart, or empty for all>" [query]
import { writeFileSync } from 'node:fs';
import { launchBrowser } from '/home/user/workspace/ste/out/work/perform/wt/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/ste/out/work/perform/wt/tools/lib/serve.mjs';
const OUT = process.argv[2]; const ONLY = process.argv[3] || ''; const QUERY = process.argv[4] || ''; const SHORT = process.argv[5] === 'short';
const T0 = Date.now(); const say = (t) => console.log(`${((Date.now() - T0) / 1000).toFixed(1)} s ${t}`);
const measure = () => {
  const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10); };
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}`;
  const shown = [];
  for (const e of document.body.querySelectorAll('*')) {
    const s = getComputedStyle(e); const b = e.getBoundingClientRect();
    if (s.display === 'none' || b.width === 0 || b.height === 0) continue;
    if (['SCRIPT', 'STYLE'].includes(e.tagName)) continue;
    shown.push({ name: name(e), parent: name(e.parentElement), rect: r(e), font: s.fontSize, color: s.color, background: s.backgroundColor, opacity: s.opacity, visibility: s.visibility, position: s.position,
      text: [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(' | ').slice(0, 70), lines: e.id === 'keys' ? e.textContent.split('\n').length : undefined });
  }
  const c = document.getElementById('view'); const gl = c.getContext('webgl2') || c.getContext('webgl');
  const de = document.documentElement;
  return { inner: [innerWidth, innerHeight], dpr: devicePixelRatio, client: [de.clientWidth, de.clientHeight], scroll: [de.scrollWidth, de.scrollHeight],
    htmlBackground: getComputedStyle(de).backgroundColor, bodyBackground: getComputedStyle(document.body).backgroundColor, colorScheme: getComputedStyle(de).colorScheme,
    canvas: { rect: r(c), drawing: [c.width, c.height], styleWH: [c.style.width, c.style.height], stage: r(c.parentElement),
      gl: gl ? { buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight], alpha: gl.getContextAttributes().alpha, clear: [...gl.getParameter(gl.COLOR_CLEAR_VALUE)], viewport: [...gl.getParameter(gl.VIEWPORT)] } : null },
    loadingShown: !document.getElementById('loading').hidden, shown };
};
// One drawn frame after now, or `ms` gone, whichever first: says how many frames came.
const frames = (page, n, ms) => page.evaluate(([k, t]) => new Promise((ok) => { let i = 0; const f = () => (++i >= k ? ok(i) : requestAnimationFrame(f)); requestAnimationFrame(f); setTimeout(() => ok(i), t); }), [n, ms]);
const RUNS = [
  { name: 'wide', load: [1920, 1080], then: [[1600, 900]] },
  { name: 'laptop', load: [1440, 900], then: [[1280, 800]] },
  { name: 'laptop769', load: [1366, 769], then: [[1366, 718]] },
  { name: 'panel769', load: [1366, 769], then: [] },
  { name: 'laptop2x', load: [1440, 900], dpr: 2, then: [[1280, 745]] },
  { name: 'grow51', load: [1280, 694], then: [[1280, 745]] },
  { name: 'narrow', load: [390, 844], then: [[844, 390]] },
];
const server = await serveDist({ dir: '/home/user/workspace/ste/out/work/perform/wt/dist' });
const { browser, build, kind } = await launchBrowser();
const all = { query: QUERY, browser: `${kind} ${build}`, runs: [] };
for (const run of RUNS) {
  if (ONLY && !ONLY.split(',').includes(run.name)) continue;
  say(`run ${run.name}`);
  const [w, h] = run.load;
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: run.dpr || 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  context.setDefaultTimeout(240000);
  const page = await context.newPage();
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message.slice(0, 160)}`));
  const rec = { name: run.name, steps: [] };
  const step = async (label) => { rec.steps.push({ step: label, at: Math.round((Date.now() - T0) / 1000), m: await page.evaluate(measure) }); say(`  ${label}`); writeFileSync(OUT, JSON.stringify({ ...all, runs: [...all.runs, rec] }, null, 1)); };
  try {
    await page.goto(`${server.url}${QUERY ? '?' + QUERY : ''}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 60000 }).catch(() => say('  NOT READY in 60 s'));
    await step(`load at ${w}x${h}, as soon as ready`);
    if (!SHORT) {
      const gone = await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 200000 }).then(() => 'gone', () => 'STILL SHOWN after 200 s');
      rec.loadingLine = gone;
      const fr = await frames(page, 3, 30000);
      await step(`at ${w}x${h}, the loading line ${gone}, ${fr} frame(s) later`);
    }
    for (const [w2, h2] of run.then) {
      await page.setViewportSize({ width: w2, height: h2 });
      await step(`resize to ${w2}x${h2}, at once`);
      const fr2 = await frames(page, 3, 60000);
      await step(`resize to ${w2}x${h2}, ${fr2} frame(s) later`);
    }
    // The start panel (a headset's offer) is hidden where no headset is offered. Its place is read with the probe's own
    // hand on it: the attribute `hidden` taken off by the probe, nothing else changed. Named as such in the record.
    await page.evaluate(() => { document.getElementById('startPanel').hidden = false; });
    await step('THE PROBE TOOK hidden OFF #startPanel');
  } catch (e) { rec.fault = String(e.message).split('\n')[0]; say(`  FAULT ${rec.fault}`); }
  rec.said = said.slice(0, 8);
  all.runs.push(rec);
  writeFileSync(OUT, JSON.stringify(all, null, 1));
  await context.close();
}
await browser.close(); await server.close();
say('end');
