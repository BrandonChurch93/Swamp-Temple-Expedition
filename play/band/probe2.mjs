// Near's probe for n4190, step 1: the built page measured by code. No picture is written, opened or judged:
// a capture is read as numbers in memory only.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { launchBrowser, openPage } from '../../../../tools/lib/browser.mjs';
import { serveDist } from '../../../../tools/lib/serve.mjs';
const require = createRequire(import.meta.url);
const { PNG } = require('/home/user/workspace/ste/node_modules/playwright-core/lib/utilsBundle.js');
const OUT = process.argv[2];
const Y0 = 694, Y1 = 745, W = 1280, HEIGHTS = [745, 768, 800];
const server = await serveDist({});
const { browser } = await launchBrowser();
const out = { who: 'scenes_near_builder', head: process.argv[3], url: 'the plain address, no word in it', strip: [Y0, Y1], steps: [] };

const measure = ([y0, y1]) => {
  const r2 = (v) => Math.round(v * 100) / 100;
  const rect = (e) => { const b = e.getBoundingClientRect(); return { left: r2(b.left), top: r2(b.top), right: r2(b.right), bottom: r2(b.bottom) }; };
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '');
  const iw = window.innerWidth, ih = window.innerHeight;
  const view = document.getElementById('view'), stage = document.getElementById('stage');
  const cv = rect(view), st = rect(stage);
  const shown = [];
  const els = [];
  for (const e of document.querySelectorAll('html, body, body *')) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const b = e.getBoundingClientRect();
    if (!(b.width > 0) || !(b.height > 0)) continue;
    els.push({ e, b });
    shown.push({ el: name(e), ...rect(e), background: cs.backgroundColor, opacity: cs.opacity, color: cs.color, position: cs.position, pointerEvents: cs.pointerEvents, inStrip: b.bottom > y0 && b.top < y1 });
  }
  const byPoint = {}, byRect = {};
  const add = (into, key, x, y) => { const s = (into[key] ??= { points: 0, x0: x, x1: x, y0: y, y1: y }); s.points += 1; s.x0 = Math.min(s.x0, x); s.x1 = Math.max(s.x1, x); s.y0 = Math.min(s.y0, y); s.y1 = Math.max(s.y1, y); };
  for (let y = y0; y <= Math.min(y1, ih - 1); y += 1) {
    for (let x = 0; x < iw; x += 2) {
      add(byPoint, document.elementsFromPoint(x + 0.5, y + 0.5).map(name).join(' < '), x, y);
      add(byRect, els.filter(({ b }) => x + 0.5 >= b.left && x + 0.5 < b.right && y + 0.5 >= b.top && y + 0.5 < b.bottom).map(({ e }) => name(e)).reverse().join(' < '), x, y);
    }
  }
  // The canvas's own pixels in the strip, read through a flat canvas (as tests/core/page.test.mjs reads them).
  const flat = document.createElement('canvas');
  [flat.width, flat.height] = [view.width, view.height];
  const pen = flat.getContext('2d');
  pen.drawImage(view, 0, 0);
  const sy = view.height / (cv.bottom - cv.top);
  const by0 = Math.max(0, Math.floor((y0 - cv.top) * sy)), by1 = Math.min(view.height, Math.ceil((Math.min(y1, ih) - cv.top) * sy));
  let nearWhite = 0, count = 0, sum = 0, brightest = 0;
  if (by1 > by0) {
    const px = pen.getImageData(0, by0, view.width, by1 - by0).data;
    for (let i = 0; i < px.length; i += 4) { count += 1; const m = Math.min(px[i], px[i + 1], px[i + 2]); if (m >= 235) nearWhite += 1; sum += (px[i] + px[i + 1] + px[i + 2]) / 3; brightest = Math.max(brightest, m); }
  }
  const de = document.documentElement;
  return {
    window: { innerWidth: iw, innerHeight: ih, devicePixelRatio: window.devicePixelRatio, clientWidth: de.clientWidth, clientHeight: de.clientHeight, scrollWidth: de.scrollWidth, scrollHeight: de.scrollHeight, scrollY: window.scrollY },
    canvas: { rect: cv, drawing: [view.width, view.height], styleWidth: view.style.width, styleHeight: view.style.height },
    stage: { rect: st, clientWidth: stage.clientWidth, clientHeight: stage.clientHeight },
    gaps: {
      canvasToStage: { left: r2(cv.left - st.left), top: r2(cv.top - st.top), right: r2(st.right - cv.right), bottom: r2(st.bottom - cv.bottom) },
      stageToWindow: { left: r2(st.left), top: r2(st.top), right: r2(iw - st.right), bottom: r2(ih - st.bottom) },
      canvasToWindow: { left: r2(cv.left), top: r2(cv.top), right: r2(iw - cv.right), bottom: r2(ih - cv.bottom) },
    },
    canvasPixelsInStrip: { bufferRows: [by0, by1], pixels: count, nearWhite235: nearWhite, mean: count ? r2(sum / count) : null, brightestLeastChannel: brightest },
    shown,
    stripByElementsFromPoint: byPoint,
    stripByRects: byRect,
    startPanelHidden: document.getElementById('startPanel').hidden,
    keysHidden: document.getElementById('keys').hidden,
    ready: Boolean(window.showcase && window.showcase.ready),
  };
};

const listOf = () => {
  const list = document.getElementById('keys');
  const cs = getComputedStyle(list);
  const b = list.getBoundingClientRect();
  const lines = list.textContent.split('\n');
  return {
    lines: lines.length,
    rect: { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height },
    lineHeight: cs.lineHeight, padding: cs.padding, font: cs.font,
    linesTheBoxHolds: (b.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / parseFloat(cs.lineHeight),
    rows: lines.map((text, i) => {
      const m = /^(\S.*?) {2,}(?=\S)/.exec(text);
      return { line: i + 1, length: text.length, blank: text.trim() === '', goesOn: /^ +\S/.test(text), key: m ? m[1] : null, descriptionBeginsAfter: m ? m[0].length : (/^ +\S/.test(text) ? text.length - text.trimStart().length : null), text };
    }),
  };
};

/** A capture of the window read as numbers: the strip right of x and left of it, and the rows above for comparison. */
const captureStats = async (page, listRight, viaCdp = null) => {
  let png;
  if (viaCdp) png = Buffer.from((await viaCdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
  else png = await page.screenshot({ type: 'png' });
  const img = PNG.sync.read(png);
  const zone = (x0, x1, y0, y1) => {
    let n = 0, white = 0, sum = 0, least = 255, most = 0;
    for (let y = Math.max(0, y0); y < Math.min(img.height, y1); y += 1) for (let x = Math.max(0, x0); x < Math.min(img.width, x1); x += 1) {
      const i = 4 * (y * img.width + x); const m = Math.min(img.data[i], img.data[i + 1], img.data[i + 2]); const a = (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3;
      n += 1; if (m >= 235) white += 1; sum += a; least = Math.min(least, a); most = Math.max(most, a);
    }
    return { pixels: n, nearWhite235: white, mean: n ? Math.round(sum / n * 100) / 100 : null, darkest: n ? Math.round(least) : null, brightest: n ? Math.round(most) : null };
  };
  const lr = Math.round(listRight);
  return { size: [img.width, img.height], listRight: lr, stripRightOfList: zone(lr, img.width, Y0, Y1), stripOverList: zone(0, lr, Y0, Y1), aboveRightOfList: zone(lr, img.width, Y0 - 51, Y0), aboveOverList: zone(0, lr, Y0 - 51, Y0), belowStripWholeWidth: zone(0, img.width, Y1, img.height) };
};

const ready = (page) => page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
const frames = (page, n) => page.evaluate((k) => new Promise((done) => { const f = () => { k -= 1; if (k <= 0) done(null); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
const step = async (page, name, extra = {}) => {
  const m = await page.evaluate(measure, [Y0, Y1]);
  const listRight = m.shown.find((s) => s.el === 'pre#keys')?.right ?? 0;
  const capture = await captureStats(page, listRight);
  out.steps.push({ name, ...extra, ...m, capture });
  console.log(name, JSON.stringify(m.gaps.canvasToWindow), 'canvas near-white', m.canvasPixelsInStrip.nearWhite235, 'capture right', JSON.stringify(capture.stripRightOfList));
};
const open = async (height, init = null) => {
  const { context, page } = await openPage(browser, { width: W, height });
  context.setDefaultTimeout(180000);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
  if (init) await context.addInitScript(init);
  await page.goto(server.url, { waitUntil: 'load' });
  await ready(page);
  return { context, page, said };
};

const save = () => writeFileSync(OUT, JSON.stringify(out, null, 1));
const lean = async (page, name, { capture = false, extra = {} } = {}) => {
  const m = await page.evaluate(measure, [Y0, Y1]);
  const listRight = m.shown.find((s) => s.el === 'pre#keys')?.right ?? 0;
  const got = capture ? await captureStats(page, listRight) : null;
  out.steps.push({ name, at: new Date().toISOString(), ...extra, ...m, capture: got });
  save();
  console.log(name, JSON.stringify(m.gaps.canvasToWindow), 'drawing', m.canvas.drawing.join('x'), 'canvas near-white', m.canvasPixelsInStrip.nearWhite235, got ? 'capture right ' + JSON.stringify(got.stripRightOfList) + ' over list ' + JSON.stringify(got.stripOverList) : '');
};
// One page: load at 745, the list, the start panel shown by the probe, then the resizes.
{
  const { context, page, said } = await open(HEIGHTS[0]);
  await lean(page, `load ${W}x745`);
  out.list = await page.evaluate(listOf);
  out.browserSays = await page.evaluate(async () => ({ hasXr: 'xr' in navigator && Boolean(navigator.xr), isSecureContext: window.isSecureContext, immersiveVr: navigator.xr ? await navigator.xr.isSessionSupported('immersive-vr').catch((e) => `fault: ${e.message}`) : null, userAgent: navigator.userAgent, host: (() => { try { return window.showcase.info().host ?? null; } catch (e) { return String(e); } })() }));
  save();
  const cdp = await context.newCDPSession(page);
  for (const h of [768, 800, 745]) {
    const sized = page.setViewportSize({ width: W, height: h });
    const hasty = captureStats(page, 721.6, cdp).catch((e) => ({ fault: String(e).slice(0, 200) }));
    await sized;
    await lean(page, `resize to ${W}x${h}, at once`);
    out.steps.at(-1).hastyCapture = await hasty;
    save();
    console.log(' hasty capture', JSON.stringify(out.steps.at(-1).hastyCapture.stripRightOfList ?? out.steps.at(-1).hastyCapture), 'below the strip', JSON.stringify(out.steps.at(-1).hastyCapture.belowStripWholeWidth ?? null));
    await page.waitForTimeout(600);
    await lean(page, `resize to ${W}x${h}, 600 ms later`, { capture: true });
    await page.evaluate(() => { document.getElementById('startPanel').hidden = false; });
    await lean(page, `${W}x${h}, start panel shown (attribute hidden taken off by the probe)`, { capture: h === 800 });
    await page.evaluate(() => { document.getElementById('startPanel').hidden = true; });
  }
  out.said = said;
  save();
  await context.close();
}
// navigator.xr offered by the probe (isSessionSupported answers true): does the page itself show the panel?
{
  const init = () => {
    const xr = { isSessionSupported: async () => true, requestSession: async () => { throw new Error('the probe gives no session'); }, addEventListener() {}, removeEventListener() {} };
    Object.defineProperty(Navigator.prototype, 'xr', { get: () => xr, configurable: true });
  };
  const { context, page, said } = await open(768, init);
  await page.waitForTimeout(500);
  await lean(page, `load ${W}x768, navigator.xr offered by the probe (isSessionSupported true)`, { capture: true, extra: { said } });
  await context.close();
}
await browser.close();
await server.close();
writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log('written', OUT);
