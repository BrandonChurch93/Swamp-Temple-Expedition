// Near's probe for n4200: the built page measured by code, in both states (a headset offered by a stub, and not),
// at 1280 by 745, one phone width and one wide window. No picture is written, opened or judged: a capture is
// read as numbers in memory only.
//   node probe5.mjs <out.json> <head> <folder of the built page>
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { launchBrowser, openPage } from '../../../../tools/lib/browser.mjs';
import { serveDist } from '../../../../tools/lib/serve.mjs';
const require = createRequire(import.meta.url);
const { PNG } = require('/home/user/workspace/ste/node_modules/playwright-core/lib/utilsBundle.js');
const [OUT, HEAD, DIR] = process.argv.slice(2);
const SIZES = [[1280, 745], [1280, 800], [390, 844], [1920, 1080]];
const STRIP = 51, WHITE = 235, BUTTON_WAS = 153;
const server = await serveDist({ dir: DIR });
const { browser } = await launchBrowser();
const out = { who: 'scenes_near_builder', head: HEAD, built: DIR, url: 'the plain address, no word in it', nearWhite: `least of the three channels >= ${WHITE}`, sizes: SIZES, steps: [] };
const save = () => writeFileSync(OUT, JSON.stringify(out, null, 1));

const measure = (strip) => {
  const r2 = (v) => Math.round(v * 100) / 100;
  const box = (e) => { const b = e.getBoundingClientRect(); return { left: r2(b.left), top: r2(b.top), right: r2(b.right), bottom: r2(b.bottom), width: r2(b.width), height: r2(b.height) }; };
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '');
  const paint = (e) => { const s = getComputedStyle(e); return { background: s.backgroundColor, colour: s.color, opacity: s.opacity, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`, position: s.position }; };
  const iw = window.innerWidth, ih = window.innerHeight;
  const [view, stage, list, panel, button] = ['view', 'stage', 'keys', 'startPanel', 'enter'].map((id) => document.getElementById(id));
  const label = panel.querySelector('label'), tick = document.getElementById('smooth');
  const shown = [];
  for (const e of document.querySelectorAll('html, body, body *')) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const b = e.getBoundingClientRect();
    if (!(b.width > 0) || !(b.height > 0)) continue;
    shown.push({ el: name(e), ...box(e), ...paint(e) });
  }
  const crosses = (r) => shown.filter((s) => s.right > r.left && s.left < r.right && s.bottom > r.top && s.top < r.bottom);
  const [cv, st] = [box(view), box(stage)];
  const panelShown = !panel.hidden;
  const panelBand = panelShown ? { left: 0, right: iw, top: box(panel).top, bottom: box(panel).bottom } : null;
  const lowest = { left: 0, right: iw, top: ih - strip, bottom: ih };
  const inside = (b) => b.left >= 0 && b.top >= 0 && b.right <= iw && b.bottom <= ih;
  const ls = getComputedStyle(list);
  const de = document.documentElement;
  return {
    window: [iw, ih], scroll: [de.scrollWidth, de.scrollHeight], ratio: window.devicePixelRatio,
    canvas: { box: cv, drawing: [view.width, view.height], inStage: { left: r2(cv.left - st.left), top: r2(cv.top - st.top), right: r2(st.right - cv.right), bottom: r2(st.bottom - cv.bottom) }, stageInWindow: { left: st.left, top: st.top, right: r2(iw - st.right), bottom: r2(ih - st.bottom) } },
    list: list.hidden ? { hidden: true } : { hidden: false, box: box(list), insideWindow: inside(box(list)), lines: list.textContent.split('\n').length, linesTheBoxHolds: r2((list.getBoundingClientRect().height - parseFloat(ls.paddingTop) - parseFloat(ls.paddingBottom)) / parseFloat(ls.lineHeight)), ...paint(list) },
    panel: { hidden: panel.hidden, ...(panelShown ? { box: box(panel), insideWindow: inside(box(panel)), ...paint(panel), button: { box: box(button), ...paint(button), appearance: getComputedStyle(button).appearance, text: button.textContent }, label: { box: box(label), ...paint(label), linesOfText: r2(label.getBoundingClientRect().height / parseFloat(getComputedStyle(label).lineHeight)) }, tick: { box: box(tick), ...paint(tick) }, overTheList: list.hidden ? null : box(panel).left < box(list).right && box(panel).top < box(list).bottom && box(panel).bottom > box(list).top } : {}) },
    crossingTheList: list.hidden ? [] : crosses(box(list)),
    crossingTheLowestStrip: crosses(lowest),
    crossingThePanelsBand: panelBand ? crosses(panelBand) : [],
    lowest, panelBand,
  };
};
const namesAt = (points) => points.map(([x, y]) => document.elementsFromPoint(x, y).map((e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '')).join(' < '));

/** The capture read as numbers. */
const read = (png, m) => {
  const img = PNG.sync.read(png);
  const white = (x, y) => { const i = 4 * (y * img.width + x); return Math.min(img.data[i], img.data[i + 1], img.data[i + 2]) >= WHITE; };
  const zone = (r) => {
    const [x0, x1, y0, y1] = [Math.max(0, Math.round(r.left)), Math.min(img.width, Math.round(r.right)), Math.max(0, Math.round(r.top)), Math.min(img.height, Math.round(r.bottom))];
    let pixels = 0, near = 0, brightest = 0; const rows = [];
    for (let y = y0; y < y1; y += 1) {
      let n = 0, run = 0, longest = 0, from = null, at = null;
      for (let x = x0; x < x1; x += 1) {
        pixels += 1; const i = 4 * (y * img.width + x); brightest = Math.max(brightest, Math.min(img.data[i], img.data[i + 1], img.data[i + 2]));
        if (white(x, y)) { n += 1; run += 1; if (run > longest) { longest = run; from = x - run + 1; at = x; } } else run = 0;
      }
      near += n; if (n) rows.push({ y, nearWhite: n, longestRun: longest, runFrom: from, runTo: at });
    }
    return { box: [x0, y0, x1, y1], pixels, nearWhite: near, brightestLeastChannel: brightest, rowsWithAny: rows.length, longestRun: rows.reduce((a, r2) => Math.max(a, r2.longestRun), 0), rows };
  };
  // Every run of near-white wider than the bare button was (153 px), over the whole window, joined into bands of rows.
  const bands = [];
  for (let y = 0; y < img.height; y += 1) {
    let run = 0;
    for (let x = 0; x <= img.width; x += 1) {
      if (x < img.width && white(x, y)) { run += 1; continue; }
      if (run > BUTTON_WAS) {
        const [from, to] = [x - run, x - 1];
        const band = bands.find((b) => b.y1 === y - 1 || b.y1 === y ? b.x0 <= to && b.x1 >= from : false);
        if (band) { band.y1 = y; band.x0 = Math.min(band.x0, from); band.x1 = Math.max(band.x1, to); band.widest = Math.max(band.widest, run); band.rows += 1; }
        else bands.push({ y0: y, y1: y, x0: from, x1: to, widest: run, rows: 1 });
      }
      run = 0;
    }
  }
  // n4202: the rows of the whole window where over half the pixels are near-white, as ranges; the widest share of any row.
  let all = 0; const overHalf = []; let widest = { y: null, nearWhite: 0, share: 0 };
  for (let y = 0; y < img.height; y += 1) {
    let n = 0;
    for (let x = 0; x < img.width; x += 1) if (white(x, y)) n += 1;
    all += n;
    if (n > widest.nearWhite) widest = { y, nearWhite: n, share: Math.round((n / img.width) * 10000) / 10000 };
    if (n * 2 > img.width) { const last = overHalf[overHalf.length - 1]; if (last && last[1] === y - 1) last[1] = y; else overHalf.push([y, y]); }
  }
  return {
    size: [img.width, img.height], nearWhiteInTheWholeWindow: all, rowsOverHalfNearWhite: overHalf, widestShareOfAnyRow: widest,
    insideTheList: m.list.hidden ? null : zone(m.list.box),
    lowestStrip: zone(m.lowest),
    panelsBand: m.panelBand ? zone(m.panelBand) : null,
    insideThePanel: m.panel.hidden ? null : zone(m.panel.box),
    runsWiderThanTheBareButton: bands.slice(0, 40), runsWiderCount: bands.length,
  };
};

const stub = () => {
  const xr = { isSessionSupported: async () => true, requestSession: async () => { throw new Error('the stub gives no session'); }, addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true });
};
for (const state of [{ name: 'no headset offered', init: null }, { name: 'a headset offered by the stub', init: stub }]) {
  const [w0, h0] = SIZES[0];
  const { context, page } = await openPage(browser, { width: w0, height: h0 });
  context.setDefaultTimeout(300000);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
  if (state.init) await context.addInitScript(state.init);
  await page.goto(server.url, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 300000 });
  if (state.init) await page.waitForFunction(() => !document.getElementById('startPanel').hidden, null, { timeout: 60000 }).catch(() => undefined);
  for (const [width, height] of SIZES) {
    if (width !== w0 || height !== h0) await page.setViewportSize({ width, height });
    // A frame in buffers of this size, where the page comes to one inside four minutes; said where it does not.
    const drawn = await page.waitForFunction(([w, h]) => { const s = window.showcase.info().shown; return s.frames > 0 && s.width === w && s.height === h; }, [width, height], { timeout: 240000 }).then(() => true, () => false);
    await page.waitForTimeout(600);
    const m = await page.evaluate(measure, STRIP);
    const capture = read(await page.screenshot({ type: 'png' }), m);
    const wide = capture.runsWiderThanTheBareButton;
    const named = wide.length ? await page.evaluate(namesAt, wide.map((b) => [(b.x0 + b.x1) / 2 + 0.5, (b.y0 + b.y1) / 2 + 0.5])) : [];
    wide.forEach((b, i) => { b.elementsAtItsMiddle = named[i]; });
    out.steps.push({ state: state.name, size: [width, height], at: new Date().toISOString(), frameInBuffersOfThisSize: drawn, ...m, capture });
    save();
    const brief = (z) => (z ? `${z.nearWhite} of ${z.pixels} (rows ${z.rowsWithAny}, longest run ${z.longestRun}, brightest ${z.brightestLeastChannel})` : 'none');
    console.log(`${state.name}, ${width}x${height}: frame ${drawn}; canvas in stage ${JSON.stringify(m.canvas.inStage)} stage in window ${JSON.stringify(m.canvas.stageInWindow)}; list ${m.list.hidden ? 'hidden' : JSON.stringify(m.list.box) + ' lines ' + m.list.lines + ' holds ' + m.list.linesTheBoxHolds + ' inside ' + m.list.insideWindow}; panel ${m.panel.hidden ? 'hidden' : JSON.stringify(m.panel.box) + ' inside ' + m.panel.insideWindow + ' over the list ' + m.panel.overTheList + ' button ' + JSON.stringify(m.panel.button.box) + ' ' + m.panel.button.background + ' label lines ' + m.panel.label.linesOfText}; near-white: whole ${capture.nearWhiteInTheWholeWindow}; rows over half ${JSON.stringify(capture.rowsOverHalfNearWhite)}; widest share of a row ${JSON.stringify(capture.widestShareOfAnyRow)}; in the list ${brief(capture.insideTheList)}; lowest strip ${brief(capture.lowestStrip)}; panel's band ${brief(capture.panelsBand)}; in the panel ${brief(capture.insideThePanel)}; runs wider than ${BUTTON_WAS}: ${capture.runsWiderCount} ${JSON.stringify(wide.slice(0, 6))}`);
    console.log(`  crossing the list: ${m.crossingTheList.map((s) => s.el).join(', ')}`);
    console.log(`  crossing the lowest strip: ${m.crossingTheLowestStrip.map((s) => s.el).join(', ')}`);
  }
  out.said = (out.said ?? []).concat(said.map((s) => `${state.name}: ${s}`));
  save();
  await context.close();
}
await browser.close();
await server.close();
save();
console.log('written', OUT);
