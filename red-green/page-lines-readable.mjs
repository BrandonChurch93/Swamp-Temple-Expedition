import path from 'node:path';

// A page proof by code (the deputy's note n3905 B of Dec 10, 2026): the working build, served as a plain static
// site from a folder, opened in the workspace's own Chromium at the plain address. Two things are measured in
// the page as the browser laid it out, by the page's own layout numbers (boxes and computed styles):
//   (i)   the loading line: the colour of its words and of its own ground as the browser computed them, the
//         contrast of the two by the guideline's sum (WCAG 2), and that the words lie inside the ground;
//   (iii) the list of the keys: where each laid line of its text ends, against the panel's own box.
// Nothing is judged by eye: no screenshot, no picture written. The world is not waited for.
//
// usage (from a tree of the repo): node page-lines-readable.mjs <folder of the built site> <expect: before|after> [width] [height]
// rc 0: every check held (for `before`: the checks are listed and not counted). rc 1: a check failed.
const [dist, expectWord = 'after', width = '1280', height = '720'] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage } = await import(path.join(lib, 'browser.mjs'));
const t0 = Date.now();
const say = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(2)} s]`, ...a);
const failed = [];
const check = (name, ok, got) => { say(`${ok ? 'HELD  ' : 'FAILED'} ${name}${got === undefined ? '' : `: ${JSON.stringify(got)}`}`); if (!ok) failed.push(name); };

const site = await serveDist({ dir: dist });
const { browser, build, kind } = await launchBrowser({ kind: 'full' });
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless; page ${width} x ${height}`);
const { page } = await openPage(browser, { width: Number(width), height: Number(height) });
page.on('pageerror', (e) => say('PAGE ERROR:', String(e && e.message).slice(0, 400)));
say(`the site: ${site.dir}, served at ${site.url} (the plain address); measured as: ${expectWord}`);
await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 600000 });

const measure = () => page.evaluate(() => {
  const round = (v) => Math.round(v * 100) / 100;
  const rgb = (text) => { const m = /^rgba?\(([^)]*)\)$/.exec(text); const p = m ? m[1].split(/[,\s/]+/).filter((x) => x !== '').map(Number) : []; return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); };
  const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const linesOf = (el) => {
    // The laid lines of the element's text: the boxes of its text, joined where they share a top.
    const range = document.createRange();
    range.selectNodeContents(el);
    const rows = new Map();
    for (const r of range.getClientRects()) {
      if (r.width === 0) continue;
      const key = Math.round(r.top);
      const row = rows.get(key) ?? { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      row.left = Math.min(row.left, r.left); row.right = Math.max(row.right, r.right); row.bottom = Math.max(row.bottom, r.bottom);
      rows.set(key, row);
    }
    return [...rows.values()].sort((a, b) => a.top - b.top);
  };
  const out = { viewport: { w: innerWidth, h: innerHeight } };
  const load = document.getElementById('loading');
  if (load) {
    const cs = getComputedStyle(load);
    const box = load.getBoundingClientRect();
    const words = rgb(cs.color);
    const ground = rgb(cs.backgroundColor);
    const lines = linesOf(load);
    out.loading = {
      hidden: load.hidden, color: cs.color, background: cs.backgroundColor, opacity: cs.opacity, groundAlpha: ground.a,
      contrastOnGround: ground.a === 1 ? round(contrast(words, ground)) : null,
      // Where the ground lets what is behind it through, the worst that can be behind light words is white.
      contrastOnWhite: round(contrast(words, { r: 255, g: 255, b: 255 })),
      box: { left: round(box.left), right: round(box.right), top: round(box.top), bottom: round(box.bottom) },
      lines: lines.length,
      above: lines.length ? round(lines[0].top - box.top) : null,
      below: lines.length ? round(box.bottom - lines[lines.length - 1].bottom) : null,
      inside: lines.every((l) => l.left >= box.left && l.right <= box.right && l.top >= box.top && l.bottom <= box.bottom),
    };
  }
  const keys = document.getElementById('keys');
  if (keys) {
    const cs = getComputedStyle(keys);
    const box = keys.getBoundingClientRect();
    const lines = linesOf(keys);
    const textLines = keys.textContent.split('\n');
    const padL = parseFloat(cs.paddingLeft); const padR = parseFloat(cs.paddingRight);
    out.keys = {
      hidden: keys.hidden, font: cs.fontFamily, fontSize: cs.fontSize, maxWidth: cs.maxWidth, padLeft: padL, padRight: padR,
      box: { left: round(box.left), right: round(box.right), width: round(box.width), top: round(box.top), bottom: round(box.bottom) },
      textLines: textLines.length, longestText: Math.max(...textLines.map((l) => l.length)), firstText: textLines[0].length,
      laidLines: lines.length,
      // How far the farthest line's end stays from the panel's own right edge, and from the page's.
      farthestRight: lines.length ? round(Math.max(...lines.map((l) => l.right))) : null,
      roomToPanelEdge: lines.length ? round(box.right - Math.max(...lines.map((l) => l.right))) : null,
      roomToPageEdge: lines.length ? round(innerWidth - Math.max(...lines.map((l) => l.right))) : null,
      firstLineRight: lines.length ? round(lines[0].right) : null,
      firstLineRoom: lines.length ? round(box.right - lines[0].right) : null,
      panelShareOfPage: round(box.width / innerWidth),
      scrollsOver: keys.scrollWidth > keys.clientWidth,
    };
  }
  return out;
});

// (i) at once: the line stands in the page before the scripts.
const first = await measure();
say('the loading line, at the first reading:', JSON.stringify(first.loading));
// (iii) when the page has listed the keys.
await page.waitForFunction(() => { const k = document.getElementById('keys'); return k && k.textContent.length > 0 && !k.hidden; }, null, { timeout: 600000 });
const then = await measure();
say('the list of the keys, when the page has listed them:', JSON.stringify(then.keys));
say('the loading line, at that reading:', JSON.stringify(then.loading));

const L = first.loading; const K = then.keys;
check('(i) the loading line stands, not hidden, at the first reading', !!L && L.hidden === false, L && { hidden: L.hidden });
check('(i) its ground is its own and nothing shows through it (alpha 1, opacity 1)', !!L && L.groundAlpha === 1 && L.opacity === '1', L && { background: L.background, opacity: L.opacity });
check('(i) its words on its ground: 7 to 1 or more, from the colours the browser computed', !!L && L.contrastOnGround !== null && L.contrastOnGround >= 7, L && { color: L.color, background: L.background, ratio: L.contrastOnGround });
check('(i) the words lie inside the ground, with room above and below', !!L && L.inside && L.above >= 10 && L.below >= 10, L && { above: L.above, below: L.below, lines: L.lines });
check('(iii) the list is shown and has its lines', !!K && K.hidden === false && K.textLines > 10, K && { textLines: K.textLines });
check('(iii) no line of the text is longer than 96 characters', !!K && K.longestText <= 96, K && { longest: K.longestText, first: K.firstText });
check('(iii) the browser laid as many lines as the text has: nothing wrapped again', !!K && K.laidLines === K.textLines, K && { laid: K.laidLines, text: K.textLines });
check('(iii) every line ends inside the panel: its padding of room, or more, to the panel\'s edge', !!K && K.roomToPanelEdge >= K.padRight - 0.5 && !K.scrollsOver, K && { room: K.roomToPanelEdge, padding: K.padRight });
check('(iii) the panel does not reach across the page: 240 px or more of the page lie beside the farthest line', !!K && K.roomToPageEdge >= 240, K && { room: K.roomToPageEdge, panelWidth: K.box.width, page: then.viewport.w });
check('(i) and (iii) the loading line\'s ground does not lie over the list: the list begins under it', !!K && !!then.loading && K.box.top >= then.loading.box.bottom, K && then.loading && { groundBottom: then.loading.box.bottom, listTop: K.box.top });
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(expectWord === 'before' ? 0 : (failed.length ? 1 : 0));
