// n4134 (the lead's item of 7:22 AM, Dec 11): the built page of 2ef19f1c0, measured BY CODE at load and after a
// resize. No picture is taken, opened or judged. Scratch, mine; changes no file of the repo.
//   node n4134-probe.mjs <out.json> [query]
import { writeFileSync } from 'node:fs';
import { launchBrowser } from '/home/user/workspace/ste/out/work/perform/wt/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/ste/out/work/perform/wt/tools/lib/serve.mjs';

const OUT = process.argv[2]; const QUERY = process.argv[3] || ''; const ONLY = process.argv[4] || '';
const T0 = Date.now(); const say = (t) => console.log(`${((Date.now() - T0) / 1000).toFixed(1)} s ${t}`);
const measure = (pts) => {
  const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left * 10) / 10, Math.round(b.top * 10) / 10, Math.round(b.right * 10) / 10, Math.round(b.bottom * 10) / 10]; };
  const name = (e) => e ? `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : ''}` : null;
  const cs = (e) => getComputedStyle(e);
  const canv = [...document.querySelectorAll('canvas')].map((c) => {
    const s = cs(c);
    return { name: name(c), rect: r(c), drawing: [c.width, c.height], styleWH: [c.style.width, c.style.height], cssWH: [s.width, s.height], display: s.display, position: s.position, verticalAlign: s.verticalAlign, background: s.backgroundColor,
      parent: name(c.parentElement), parentRect: r(c.parentElement), parentBackground: cs(c.parentElement).backgroundColor, parentOverflow: cs(c.parentElement).overflow };
  });
  const at = (x, y) => document.elementsFromPoint(x, y).slice(0, 6).map((e) => {
    const s = cs(e);
    return { name: name(e), rect: r(e), font: s.fontSize, color: s.color, background: s.backgroundColor, opacity: s.opacity, visibility: s.visibility, pointer: s.pointerEvents,
      text: (e.children.length === 0 ? e.textContent : [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('|')).trim().slice(0, 90) };
  });
  const de = document.documentElement;
  return {
    inner: [innerWidth, innerHeight], dpr: devicePixelRatio, client: [de.clientWidth, de.clientHeight], scroll: [de.scrollWidth, de.scrollHeight], bodyRect: r(document.body),
    htmlBackground: cs(de).backgroundColor, bodyBackground: cs(document.body).backgroundColor, bodyMargin: cs(document.body).margin, bodyOverflow: cs(document.body).overflow,
    ready: Boolean(window.showcase && window.showcase.ready), canvases: canv,
    points: Object.fromEntries(pts.map(([k, x, y]) => [`${k} (${x},${y})`, at(x, y)])),
  };
};
// Waits for up to n drawn frames or 8 s, whichever comes first (a frame of the world is slow in this browser), and says how many came.
const frames = (page, n) => page.evaluate((k) => new Promise((ok) => { let i = 0; const f = () => (++i >= k ? ok(i) : requestAnimationFrame(f)); requestAnimationFrame(f); setTimeout(() => ok(i), 8000); }), n);
const pts = (w, h) => [['label', 620, 413], ['band right', Math.min(w - 40, 1100), 720], ['band mid', Math.round(w / 2), 720], ['band left', 60, 720], ['under canvas', Math.round(w / 2), h - 3], ['right edge', w - 3, Math.round(h / 2)]].filter(([, x, y]) => x < w && y < h);

const RUNS = [
  { name: 'wide', load: [1920, 1080], then: [[1600, 900], [1920, 1080]] },
  { name: 'laptop', load: [1440, 900], then: [[1280, 800], [1440, 900]] },
  { name: 'laptop 1366', load: [1366, 768], then: [[1366, 745], [1366, 694], [1366, 768]] },
  { name: '1280 by 745', load: [1280, 745], then: [[1280, 694], [1280, 745]] },
  { name: '1280 by 694 first', load: [1280, 694], then: [[1280, 745]] },
  { name: 'narrow', load: [390, 844], then: [[844, 390], [390, 844]] },
  { name: 'laptop, device ratio 2', load: [1440, 900], dpr: 2, then: [[1280, 745]] },
];
const server = await serveDist({ dir: '/home/user/workspace/ste/out/work/perform/wt/dist' });
const { browser, build, kind } = await launchBrowser();
const all = { query: QUERY, browser: `${kind} ${build}`, runs: [] };
for (const run of RUNS) {
  if (ONLY && !ONLY.split(',').includes(run.name)) continue;
  say(`run ${run.name}`);
  const [w, h] = run.load;
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: run.dpr || 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  context.setDefaultTimeout(90000);
  const page = await context.newPage();
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message.slice(0, 160)}`));
  const rec = { name: run.name, steps: [] };
  try {
    await page.goto(`${server.url}${QUERY ? '?' + QUERY : ''}`, { waitUntil: 'load' });
    const readyIn = await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 25000 }).then(() => 'ready', () => 'NOT READY in 25 s');
    say(`  loaded; ${readyIn}`);
    const fr = await frames(page, 4);
    rec.steps.push({ step: `load at ${w}x${h}`, readyIn, frames: fr, m: await page.evaluate(measure, pts(w, h)) });
    for (const [w2, h2] of run.then) {
      await page.setViewportSize({ width: w2, height: h2 });
      const fr2 = await frames(page, 4);
      rec.steps.push({ step: `resize to ${w2}x${h2}`, frames: fr2, m: await page.evaluate(measure, pts(w2, h2)) });
      say(`  resized to ${w2}x${h2}`);
    }
  } catch (e) { rec.fault = String(e.message).split('\n')[0]; }
  rec.said = said.slice(0, 8);
  all.runs.push(rec);
  writeFileSync(OUT, JSON.stringify(all, null, 1));
  await context.close();
}
await browser.close(); await server.close();
writeFileSync(OUT, JSON.stringify(all, null, 1));
for (const run of all.runs) for (const s of run.steps) {
  const m = s.m; const c = m.canvases[0];
  console.log(`${run.name} | ${s.step} | inner ${m.inner} dpr ${m.dpr} | canvases ${m.canvases.length} | ${c ? `${c.name} rect ${c.rect} drawing ${c.drawing} gapUnder ${Math.round((m.inner[1] - c.rect[3]) * 10) / 10} gapRight ${Math.round((m.inner[0] - c.rect[2]) * 10) / 10}` : 'no canvas'} | frames ${s.frames} | ready ${m.ready}${s.readyIn ? ' (' + s.readyIn + ')' : ''}`);
}
for (const run of all.runs) if (run.fault || run.said.length) console.log(`${run.name}: fault ${run.fault || 'none'}; said ${run.said.length}: ${run.said[0] || ''}`);
