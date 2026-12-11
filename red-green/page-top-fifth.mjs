import path from 'node:path';

// A page measurement by code (the deputy's note n3912 of Dec 10, 2026): the working build, served as a plain
// static site, opened in the workspace's own Chromium at the plain address, 1280 x 720. What stands in the top
// fifth of the page, and whether the loading band's box crosses the keys list's panel or any other words: the
// tell at the top (#hint), the notice (#notice), the start panel (#startPanel), the stats line (#stats). Each
// box is the browser's own (getBoundingClientRect), read twice:
//   A. as the page stands while the loading line shows: nothing touched;
//   B. with each of those four that is hidden then SHOWN BY THIS HARNESS, with sample words where it has none,
//      so that the place it takes when the page shows it is measured against the band. B is the harness's doing,
//      not the page's: it says where each would stand, not that the page shows them together.
// Nothing is judged by eye: no screenshot, no picture written. The world is not waited for.
//
// usage (from a tree of the repo): node page-top-fifth.mjs <folder of the built site> [width] [height]
const [dist, width = '1280', height = '720'] = process.argv.slice(2);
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
say(`the site: ${site.dir}, served at ${site.url} (the plain address)`);
await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 600000 });
await page.waitForFunction(() => { const k = document.getElementById('keys'); return k && k.textContent.length > 0 && !k.hidden; }, null, { timeout: 600000 });

const IDS = ['loading', 'keys', 'hint', 'notice', 'startPanel', 'stats', 'flash', 'view'];
const read = () => page.evaluate((ids) => {
  const round = (v) => Math.round(v * 100) / 100;
  const out = { page: { w: innerWidth, h: innerHeight }, fifth: round(innerHeight / 5), boxes: {} };
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) { out.boxes[id] = null; continue; }
    const cs = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    out.boxes[id] = { hidden: el.hidden === true, display: cs.display, opacity: cs.opacity, words: (el.textContent || '').trim().length, left: round(b.left), top: round(b.top), right: round(b.right), bottom: round(b.bottom) };
  }
  return out;
}, IDS);
const stands = (b) => !!b && b.display !== 'none' && b.right > b.left && b.bottom > b.top;
const crosses = (a, b) => stands(a) && stands(b) && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const tell = (name, r) => {
  say(`${name}: page ${r.page.w} x ${r.page.h}; the top fifth ends at ${r.fifth} px`);
  for (const id of IDS) say(`  #${id}: ${JSON.stringify(r.boxes[id])}`);
  const inFifth = IDS.filter((id) => stands(r.boxes[id]) && r.boxes[id].top < r.fifth);
  say(`  in the top fifth stand: ${inFifth.map((id) => `#${id}`).join(', ') || 'nothing'}`);
  const band = r.boxes.loading;
  for (const id of ['keys', 'hint', 'notice', 'startPanel', 'stats']) say(`  the loading band ${crosses(band, r.boxes[id]) ? 'CROSSES' : 'does not cross'} #${id}${stands(r.boxes[id]) ? '' : ' (which does not stand)'}`);
  return inFifth;
};

// A. As the page stands while the loading line shows.
const A = await read();
const fifthA = tell('A, as the page stands while the loading line shows', A);
check('A: the loading line shows', stands(A.boxes.loading) && A.boxes.loading.hidden === false, { top: A.boxes.loading.top, bottom: A.boxes.loading.bottom });
check('A: the loading band crosses neither the keys list nor any of the four', !['keys', 'hint', 'notice', 'startPanel', 'stats'].some((id) => crosses(A.boxes.loading, A.boxes[id])));
check('A: no words but the loading line\'s stand in the top fifth', fifthA.every((id) => id === 'loading' || A.boxes[id].words === 0), fifthA);

// B. The four shown by the harness where they are hidden, with sample words where they have none.
const SAMPLE = 'Sample words of the harness, as long as a tell of the walk may be at its longest, to take the room.';
const shown = await page.evaluate((sample) => {
  const did = [];
  for (const [id, words] of [['hint', sample], ['notice', sample], ['startPanel', null], ['stats', sample]]) {
    const el = document.getElementById(id);
    if (!el) continue;
    const was = { hidden: el.hidden, words: (el.textContent || '').trim().length };
    if (words !== null && was.words === 0) el.textContent = words;
    if (el.hidden) el.hidden = false;
    did.push({ id, wasHidden: was.hidden, hadWords: was.words, sampleWordsPut: words !== null && was.words === 0 });
  }
  return did;
}, SAMPLE);
say('B: shown by the harness:', JSON.stringify(shown));
const B = await read();
tell('B, the four shown by the harness (not the page\'s own doing)', B);
for (const id of ['keys', 'hint', 'startPanel', 'stats']) check(`B: the loading band does not cross #${id} where it stands when shown`, !crosses(B.boxes.loading, B.boxes[id]), { band: [B.boxes.loading.top, B.boxes.loading.bottom], [id]: B.boxes[id] && [B.boxes[id].left, B.boxes[id].top, B.boxes[id].right, B.boxes[id].bottom] });
check('B: the loading band does not cross #notice with one line of words', !crosses(B.boxes.loading, B.boxes.notice), { band: [B.boxes.loading.top, B.boxes.loading.bottom], notice: [B.boxes.notice.top, B.boxes.notice.bottom] });
// How many lines of a notice reach the band: told, not counted as a check.
const lines = await page.evaluate((sample) => {
  const el = document.getElementById('notice'); const band = document.getElementById('loading').getBoundingClientRect();
  let n = 1; el.textContent = sample;
  while (el.getBoundingClientRect().bottom <= band.top && n < 40) { n += 1; el.textContent = Array.from({ length: n }, () => sample).join('\n'); }
  const at = el.getBoundingClientRect().bottom; el.textContent = sample;
  return { linesThatReachTheBand: n, noticeBottomThen: Math.round(at * 100) / 100, bandTop: Math.round(band.top * 100) / 100 };
}, SAMPLE);
say('told, not a check: a notice of that many lines would reach the band:', JSON.stringify(lines));
say(failed.length ? `CHECKS FAILED: ${failed.length}: ${failed.join(' | ')}` : 'EVERY CHECK HELD');
await browser.close();
await site.close();
process.exit(failed.length ? 1 : 0);
