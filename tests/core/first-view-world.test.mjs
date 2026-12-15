// The visitor's first view with the whole world under it (the lead's word SP-5 of Dec 14, 2026, point 8): one case,
// one page of the site as it ships at the plain address, one load of the world. The file builds the site as
// `npm run build` makes it into a folder of its own under out/work/ and opens it as the whole-world cases of
// tests/core/page.test.mjs open theirs: the display's frames are held by the page's first script and handed out by
// the test. It waits on what the page reports, never on a time, and opens no picture. The file stands among
// `pageFiles` of vitest.config.ts, because it holds a page of the whole world.
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { FIRST_VIEW_IDS } from '../../src/capture/first-view.ts';

const DIR = rootPath('out', 'work', 'test-first-view-world', 'dist');
const SIZE = { width: 800, height: 600 };
// Constants of the test: one answer of the page is waited for as tests/core/page.test.mjs waits (182 s); the world's
// whole load for 900 s (MEASURED Dec 14, 2026, 4 processors, drawn by software: the case took 100 s); a frame is 100 ms.
const [PAGE_WAIT_MS, LOAD_WAIT_MS, STEP_MS] = [182000, 900000, 100];
const TEST_MS = 2 * LOAD_WAIT_MS;
/** The frames handed out while the world loads: the line goes with the third frame after ready at the soonest (src/capture/loading.ts, firstFrameAfter). */
const FRAMES_UNDER_LOAD = 2;
/** Where the models, their sheets and their tables lie in the built site, as a path of it: tests/core/loading-bytes.test.ts sums them from the tree's tables. */
const MODELS_UNDER = '/models/';
let server; let launched;
// The display's frames, handed out by the test (tests/core/page.test.mjs, `framesHeld`); and the world's coming, noted by the page.
const framesHeld = () => {
  const waiting = new Map();
  let handle = Number.MAX_SAFE_INTEGER;
  window.requestAnimationFrame = (each) => { handle -= 1; waiting.set(handle, each); return handle; };
  window.cancelAnimationFrame = (which) => { waiting.delete(which); };
  let handed = performance.now();
  window.frame = (after) => { const asked = [...waiting.values()]; waiting.clear(); handed += after; for (const each of asked) each(handed); return asked.length; };
  window.framesWaiting = () => waiting.size;
};
const waitOnPage = (page, ask, arg, timeout = PAGE_WAIT_MS) => page.waitForFunction(ask, arg, { polling: 50, timeout });
/** One frame of the display, STEP_MS after the one before it; a frame of the page must have waited for it. */
const frame = async (page) => {
  await waitOnPage(page, () => window.framesWaiting() > 0);
  expect(await page.evaluate((ms) => window.frame(ms), STEP_MS), 'a frame of the page waited to be run').toBeGreaterThan(0);
};
const pressBegin = async (page) => {
  const at = await page.evaluate((id) => { const box = document.getElementById(id).getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; }, FIRST_VIEW_IDS.begin);
  await page.mouse.click(at[0], at[1]);
};
/** The walk as the existing hold cases read it (its tick, the walker's rig, the line, the cover), and the first view with Begin. */
const now = (page) => page.evaluate((ids) => {
  const state = window.showcase.state();
  return {
    tick: state.tick, rig: JSON.stringify(state.walker?.rig ?? null),
    lineStands: !document.getElementById('loading').hidden, covered: document.getElementById('stage').classList.contains('covered'),
    stands: !document.getElementById(ids.view).hidden, cannotPress: document.getElementById(ids.begin).getAttribute('aria-disabled'),
    focus: document.activeElement ? document.activeElement.id : null,
  };
}, FIRST_VIEW_IDS);

beforeAll(async () => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', DIR, '--emptyOutDir', '--logLevel', 'error', '--bypass-lock'], { cwd: ROOT, stdio: 'pipe' });
  server = await serveDist({ dir: DIR });
  launched = await launchBrowser();
}, TEST_MS);
afterAll(async () => {
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

describe('the first view at a plain address, on the site as it ships', () => {
  it('with the whole world, in one load of it: while the loading line stands a press of Begin, Enter and Space start nothing and no tick runs with a walking key held; when the line has gone one press of Begin takes the cover away, the walk is at its start at that press, and ticks run after it', async () => {
    const { context, page } = await openPage(launched.browser, SIZE);
    context.setDefaultTimeout(PAGE_WAIT_MS);
    const said = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
    // What the site answers this page with, by its path, from the page's own file until the line has gone: summed below, where the line goes.
    const answered = new Set();
    page.on('response', (answer) => { if (answer.ok() && answer.url().startsWith(server.url)) answered.add(new URL(answer.url()).pathname); });
    await context.addInitScript(framesHeld);
    await page.goto(server.url, { waitUntil: 'load' });
    await waitOnPage(page, () => Boolean(window.showcase && window.showcase.ready && typeof window.showcase.state === 'function'));
    await page.evaluate(() => { window.showcase.ready.then(() => { window.worldCame = true; }, () => { window.worldCame = false; }); });
    // The loading line stands and the world is on its way: Enter and Space on Begin, which holds the focus, and a press of it by the pointer.
    const start = await now(page);
    expect([start.lineStands, start.covered, start.stands, start.cannotPress, start.focus], 'the page is opened under its loading line, its cover and its first view; Begin holds the focus and cannot be pressed').toEqual([true, true, true, 'true', FIRST_VIEW_IDS.begin]);
    expect([start.tick, start.rig === 'null'], 'the walk is at tick 0 and the page names the walker\'s rig').toEqual([0, false]);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await pressBegin(page);
    // A walking key is held from here until the line has gone, and frames of the display go by.
    await page.keyboard.down('w');
    for (let n = 1; n <= FRAMES_UNDER_LOAD; n += 1) {
      await frame(page);
      const held = await now(page);
      expect([held.lineStands, held.covered, held.stands, held.cannotPress], `the world loading, frame ${n} after the presses: the line, the cover and the first view stand, and Begin cannot be pressed`).toEqual([true, true, true, 'true']);
      expect([held.tick, held.rig], `the world loading, frame ${n} with the key held: the tick of the walk, and the walker where the page was opened`).toEqual([0, start.rig]);
    }
    // The whole world comes in, and the line waits for a frame of it drawn through: the key is held all the while.
    await waitOnPage(page, () => window.worldCame === true, undefined, LOAD_WAIT_MS);
    const world = await page.evaluate(() => { const info = window.showcase.info(); return { drawn: info.world.drawn, models: info.scene.modelsDrawn }; });
    expect([world.drawn, world.models.named > 0, world.models.loading, world.models.failed], 'the page stands on the world, and every file of its models is in').toEqual([true, true, 0, []]);
    let handed = 0;
    for (const until = Date.now() + LOAD_WAIT_MS; ; handed += 1) {
      const ready = await now(page);
      expect([ready.tick, ready.rig], `the world ready, ${handed} frames handed out, the key held, the line ${ready.lineStands ? 'standing' : 'gone'}: the tick of the walk, and the walker where the page was opened`).toEqual([0, start.rig]);
      expect([ready.covered, ready.stands], 'the cover and the first view stand until the press').toEqual([true, true]);
      if (!ready.lineStands) break;
      expect(ready.cannotPress, 'Begin cannot be pressed while the line stands').toBe('true');
      expect(Date.now(), `the line went within the ${handed} frames handed to the page`).toBeLessThan(until);
      await frame(page);
    }
    expect(handed, 'frames of the ready world were drawn before the line went').toBeGreaterThan(0);
    await page.keyboard.up('w');
    // The page and its scripts, as this build wrote them and as a plain address loaded them until the line had gone: every file the
    // site answered with that does not lie under the models' folder, each by its bytes in the built folder, in whatever folder of the
    // site it lies. Against the one written number of tests/core/loading-bytes.test.ts, which counts by the same names (the lead's words
    // SP-10 of Dec 14, 2026, point 6, and SP-13, point 4): no further from it than a million bytes, which is 1 MB. Where the config
    // names a still of the first view (`page.still`), that file is the page's own too and stands in neither number: its bytes under
    // the public folder are added to the written one, as the lead's word SP-11, point 4, adds them to that file's sum.
    const own = [...answered].filter((path) => !path.startsWith(MODELS_UNDER)).sort();
    const ownBytes = own.reduce((sum, path) => sum + statSync(join(DIR, path === '/' ? 'index.html' : path)).size, 0);
    const stillNamed = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8')).page?.still;
    const written = Number(/const PAGE_AND_SCRIPTS_BYTES = (\d+);/.exec(readFileSync(rootPath('tests', 'core', 'loading-bytes.test.ts'), 'utf8'))[1]) + (typeof stillNamed === 'string' ? statSync(rootPath('public', ...stillNamed.split('/'))).size : 0);
    expect([own.includes('/'), own.some((path) => path.endsWith('.js')), answered.size > own.length], 'the page, its scripts, and files of the models beside them were answered').toEqual([true, true, true]);
    expect(Math.abs(ownBytes - written), `the page and its scripts are ${ownBytes} bytes in ${own.length} files (${own.join(' ')}); the written number, with the bytes of the still where the config names one, is ${written}`).toBeLessThan(1e6);
    // The line has gone: one press of Begin. The cover and the first view go at that press, and the walk is at its start.
    expect((await now(page)).cannotPress, 'the line has gone: Begin can be pressed').toBe('false');
    await pressBegin(page);
    const begun = await now(page);
    expect([begun.stands, begun.covered, begun.lineStands], 'the first view and the cover are gone at the press').toEqual([false, false, false]);
    expect([begun.tick, begun.rig], 'no frame has been handed out since the press: the walk begins at its start').toEqual([0, start.rig]);
    // Ticks after it: the frame that first finds the cover gone may still show the start; the next runs the ticks of its own time.
    let ticks = 0;
    for (let n = 0; n < 4 && ticks === 0; n += 1) { await frame(page); ticks = (await now(page)).tick; }
    expect(ticks, 'the walk runs its ticks after the press').toBeGreaterThan(0);
    await frame(page);
    expect((await now(page)).tick, 'the walk goes on at the next frame').toBeGreaterThan(ticks);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
    await context.close();
  }, TEST_MS);
});
