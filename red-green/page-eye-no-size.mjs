import path from 'node:path';
import { readFileSync } from 'node:fs';

// A page measurement by code (the deputy's note n3913 of Dec 10, 2026: tests/core/page.test.mjs, "an emulator run:
// an eye the device gives no size is not drawn ...", red in the whole run on 9ebc9653a with "expected 57599 to be
// 57600" at the line `expect(sized[0].drawn).toBe(sized[0].pixels)`).
// The case's own steps on the light site of the tests (tests/core/light-page/vite.config.ts), 320 x 180, the
// emulator as it starts (one eye over the whole layer, the other with no width), a look that draws. What the page
// answers (showcase.headsetEyes) is printed; and, read beside it by this harness from the very buffer the page
// read (the browser's readPixels is wrapped to keep the last one), every pixel whose red, green and blue are all 0:
// where it lies in the eye and what stands round it. The page counts a pixel as drawn where red + green + blue is
// over 0 (src/capture/interface.ts), so a pixel the world draws black is counted as not drawn.
// Nothing is judged by eye: no screenshot, no picture written.
//
// usage (from a tree of the repo): node page-eye-no-size.mjs <folder of the light site> [times] [on|off]
// With `off` the floating words are turned off (showcase.setWords(false)) before the session is entered.
const [dist, times = '1', words = 'on'] = process.argv.slice(2);
const lib = path.resolve('tools/lib');
const { serveDist } = await import(path.join(lib, 'serve.mjs'));
const { launchBrowser, openPage } = await import(path.join(lib, 'browser.mjs'));
const CONFIG = JSON.parse(readFileSync(path.resolve('config/showcase.json'), 'utf8'));
const t0 = Date.now();
const say = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(2)} s]`, ...a);
const SIZE = { width: 320, height: 180 };
const LOOK_SEEN = 'lookOfTheTests';

const EMULATOR = `${readFileSync(path.resolve('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8')}
;window.emulator = new IWER.XRDevice(IWER.metaQuest3); window.emulator.installRuntime({ forceInstall: true });
;(() => { const P = WebGL2RenderingContext.prototype; const read = P.readPixels; P.readPixels = function (x, y, w, h, f, t, into, ...more) { const r = read.call(this, x, y, w, h, f, t, into, ...more); if (into && into.length) window.lastRead = { x, y, w, h, bytes: into.slice() }; return r; }; })();`;

const framesHeld = () => {
  if (window.framesWaiting) return;
  const waiting = new Map();
  let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; waiting.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { waiting.delete(which); };
  let handed = performance.now();
  window.frame = (after) => {
    const asked = [...waiting.values()];
    waiting.clear();
    const now = after === undefined ? performance.now() : handed + after;
    handed = now;
    for (const each of asked) each(now);
    return asked.length;
  };
  window.framesWaiting = () => waiting.size;
};

const site = await serveDist({ dir: dist });
const { browser, build, kind } = await launchBrowser();
say(`browser: Chromium (${kind}, Playwright build ${build}), version ${browser.version()}, headless; page ${SIZE.width} x ${SIZE.height}`);
say(`the site: ${site.dir}, served at ${site.url}`);
let short = 0;
for (let run = 1; run <= Number(times); run += 1) {
  const { context, page } = await openPage(browser, SIZE);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  await context.addInitScript(EMULATOR);
  const query = { mode: 'capture', tier: 'rough', scene: 'world', device: 'headset', look: '1' };
  await page.goto(`${site.url}?${new URLSearchParams(query).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 600000 });
  await page.evaluate((eyeHeightM) => {
    window.emulator.primaryInputMode = 'controller';
    window.emulator.position.set(0, eyeHeightM, 0);
  }, CONFIG.walk.eyeHeightM);
  if (words === 'off') say(`run ${run}: the floating words turned off: ${JSON.stringify(await page.evaluate(() => window.showcase.setWords(false)))}`);
  else say(`run ${run}: the floating words as the page opens them`);
  const before = await page.evaluate((seen) => ({ ...window[seen] }), LOOK_SEEN);
  await page.evaluate(framesHeld);
  await page.evaluate(() => window.showcase.enterHeadset());
  const got = await page.evaluate(() => { const asked = window.showcase.headsetEyes(); window.frame(); return asked; });
  const after = await page.evaluate((seen) => ({ ...window[seen] }), LOOK_SEEN);
  say(`run ${run}: passes ${JSON.stringify(got.passes)}; frames drawn ${got.framesDrawn}; tick ${got.tick}; look frames ${after.frames - before.frames}, samples ${after.samples - before.samples}`);
  for (const eye of got.eyes) say(`run ${run}: eye part ${JSON.stringify(eye.part)} pixels ${eye.pixels} drawn ${eye.drawn} (short by ${eye.pixels - eye.drawn}) mark ${eye.mark} at ${JSON.stringify(eye.at)} colours ${JSON.stringify(eye.colours)}`);
  short += got.eyes.reduce((n, eye) => n + (eye.part[2] > 0 && eye.part[3] > 0 ? eye.pixels - eye.drawn : 0), 0);
  // The last buffer the page read: the last eye that has a size is read last where the other has no bytes.
  const black = await page.evaluate(() => {
    const r = window.lastRead;
    if (!r) return null;
    const { w, h, bytes } = r;
    const at = (x, y) => { const i = (y * w + x) * 4; return [bytes[i], bytes[i + 1], bytes[i + 2], bytes[i + 3]]; };
    const found = [];
    let dark = 0;
    let least = 765;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      const [r0, g0, b0] = at(x, y);
      const sum = r0 + g0 + b0;
      if (sum < least) least = sum;
      if (sum <= 3) dark += 1;
      if (sum === 0 && found.length < 12) {
        const round = [];
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h) round.push({ d: [dx, dy], rgba: at(x + dx, y + dy) });
        found.push({ x, yFromBottom: y, rgba: at(x, y), round });
      }
    }
    return { read: [r.x, r.y, w, h], least, sumAtMost3: dark, found };
  });
  say(`run ${run}: the buffer the page read last ${JSON.stringify(black?.read)}: least red+green+blue ${black?.least}; pixels with a sum of 3 or under ${black?.sumAtMost3}; pixels of 0,0,0: ${black?.found.length}`);
  for (const p of black?.found ?? []) say(`run ${run}:   black at x ${p.x}, y ${p.yFromBottom} from the bottom, rgba ${JSON.stringify(p.rgba)}; round it ${JSON.stringify(p.round)}`);
  say(`run ${run}: the page said: ${JSON.stringify(said.filter((line) => !line.includes('silent-world')))}`);
  await context.close();
}
await browser.close();
await site.close();
say(short ? `SHORT: ${short} pixel(s) of a sized eye counted as not drawn over ${times} run(s)` : `ALL DRAWN over ${times} run(s)`);
process.exit(short ? 1 : 0);
