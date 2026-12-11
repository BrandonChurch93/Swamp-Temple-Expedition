// Near's hunt, n4209 step 1: the window of the platform. The built page at the plain address in a headless browser;
// the window's height stepped from 700 to 1100; the boxes of the rows "Q, held" and "Mouse wheel" of the list of
// the keys read at each. No capture is taken.
//   node hunt1.mjs <out.json> <folder of the built page>
import { writeFileSync } from 'node:fs';
import { launchBrowser, openPage } from '../../../../tools/lib/browser.mjs';
import { serveDist } from '../../../../tools/lib/serve.mjs';
const [OUT, DIR] = process.argv.slice(2);
const server = await serveDist({ dir: DIR });
const { browser } = await launchBrowser();
const out = { who: 'scenes_near_builder', built: DIR, widths: {}, lines: null };
const rows = () => {
  const list = document.getElementById('keys');
  if (!list || list.hidden) return { hidden: true };
  const r2 = (v) => Math.round(v * 100) / 100;
  const b = list.getBoundingClientRect();
  const text = list.textContent; const lines = text.split('\n');
  // The text of the list, line by line, each with its own box (a range over its letters).
  const nodes = []; const walk = document.createTreeWalker(list, NodeFilter.SHOW_TEXT); let n; let at = 0;
  while ((n = walk.nextNode())) { nodes.push({ n, from: at, to: at + n.data.length }); at += n.data.length; }
  const place = (offset) => { const f = nodes.find((x) => offset >= x.from && offset <= x.to); return [f.n, offset - f.from]; };
  let offset = 0; const boxes = [];
  for (const line of lines) {
    const range = document.createRange(); range.setStart(...place(offset)); range.setEnd(...place(offset + line.length));
    const rects = [...range.getClientRects()];
    const top = Math.min(...rects.map((r) => r.top)), bottom = Math.max(...rects.map((r) => r.bottom));
    boxes.push({ line, top: r2(top), bottom: r2(bottom), pieces: rects.length });
    offset += line.length + 1;
  }
  const cs = getComputedStyle(list);
  return { hidden: false, window: [window.innerWidth, window.innerHeight], list: { left: r2(b.left), top: r2(b.top), right: r2(b.right), bottom: r2(b.bottom) }, lineHeight: cs.lineHeight, padding: [cs.paddingTop, cs.paddingBottom], font: cs.fontSize, background: cs.backgroundColor, boxes };
};
for (const width of [1280, 1024, 1440, 1920, 800]) {
  const { context, page } = await openPage(browser, { width, height: 700 });
  context.setDefaultTimeout(300000);
  await page.goto(server.url, { waitUntil: 'load' });
  await page.waitForFunction(() => { const l = document.getElementById('keys'); return l && !l.hidden && l.textContent.length > 0; }, null, { timeout: 300000 });
  const whenShown = await page.evaluate(() => ({ ready: Boolean(window.showcase && window.showcase.ready), hint: (() => { const h = document.getElementById('hint'); return h.hidden ? null : h.textContent.slice(0, 200); })() }));
  const first = await page.evaluate(rows);
  if (!out.lines) out.lines = first.boxes.map((x) => x.line);
  const steps = [];
  for (let height = 700; height <= 1100; height += 1) {
    await page.setViewportSize({ width, height });
    const got = await page.evaluate(rows);
    const q = got.boxes.filter((x) => x.line.startsWith('Q, held'));
    const wheel = got.boxes.filter((x) => x.line.startsWith('Mouse wheel'));
    const iq = got.boxes.findIndex((x) => x.line.startsWith('Q, held')), iw = got.boxes.findIndex((x) => x.line.startsWith('Mouse wheel'));
    // The rows as they stand with the lines that go on from them (a line that begins with spaces).
    const span = (i) => { let j = i; while (j + 1 < got.boxes.length && /^\s/.test(got.boxes[j + 1].line)) j += 1; return { from: i, to: j, top: got.boxes[i].top, bottom: got.boxes[j].bottom }; };
    steps.push({ height, list: got.list, q: iq >= 0 ? span(iq) : null, wheel: iw >= 0 ? span(iw) : null, lines: got.boxes.length });
  }
  out.widths[width] = { whenShown, lineHeight: first.lineHeight, padding: first.padding, font: first.font, background: first.background, steps };
  writeFileSync(OUT, JSON.stringify(out, null, 1));
  // The heights at which the two rows together lie nearest rows 694 to 746.
  const scored = steps.filter((s) => s.q && s.wheel).map((s) => { const top = Math.min(s.q.top, s.wheel.top), bottom = Math.max(s.q.bottom, s.wheel.bottom); return { height: s.height, top, bottom, off: Math.abs(top - 694) + Math.abs(bottom - 746) }; }).sort((a, b) => a.off - b.off);
  console.log(`width ${width}: shown when ${JSON.stringify(whenShown)}; line height ${first.lineHeight}, padding ${first.padding}; at 700 list ${JSON.stringify(steps[0].list)} q ${JSON.stringify(steps[0].q)} wheel ${JSON.stringify(steps[0].wheel)}; nearest: ${JSON.stringify(scored.slice(0, 5))}`);
  await context.close();
}
console.log(JSON.stringify(out.lines, null, 0));
await browser.close(); await server.close();
