// SCRATCH (not committed): the built page as a visitor gets it, in live mode, its own clock running (the test steps nothing).
// (1) with no word in the address: does the clock run on its own. (2) on the log run's sill (preset only): the picture is
// clicked, W is held straight ahead, and the state is read as it goes: is he through at the third try, in how many seconds.
// Only the state is read: no picture is taken, opened or kept.
import { writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { logRunOf } from '../../src/walk/logline.ts';
import { sources } from './checks.ts';

const config = readConfig();
const TEST_MS = 600000;
const lr = logRunOf(sources);
const size = config.formats.preview;
const mid = [Math.round(size.width / 2), Math.round(size.height / 2)];
const norm = (d) => ((((d % 360) + 540) % 360) - 180);
const out = {};
let server; let launched;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

beforeAll(async () => { server = await serveDist(); launched = await launchBrowser(); }, TEST_MS);
afterAll(async () => { writeFileSync(rootPath('out/work/near/play/page-live.json'), JSON.stringify(out, null, 1)); await launched?.browser.close(); await server?.close(); });

async function visitor(query) {
  const opened = await openPage(launched.browser, size);
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.message).slice(0, 200)));
  const t0 = Date.now();
  await page.goto(`${server.url}${query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  const info = await page.evaluate(async () => { const i = await window.showcase.ready; return { mode: i.mode, device: i.device ?? null, preset: i.preset, tier: i.tier ?? null, notes: i.notes ?? null }; });
  const read = () => page.evaluate(() => { const s = window.showcase.state(); return { tick: s.tick, at: s.walker.table.at, feet: s.walker.feet.map((v) => +v.toFixed(3)), yaw: +s.walker.rig.yawDeg.toFixed(2), backs: (s.slots && s.slots.logrun && s.slots.logrun.backs) || 0, held: document.pointerLockElement !== null, hint: (document.getElementById('hint') || {}).textContent || null }; });
  return { opened, page, said, info, read, loadMs: Date.now() - t0 };
}

describe('scratch: the built page in live mode, its own clock', () => {
  it('runs its clock with no word in the address', async () => {
    out.browser = `${launched.kind} build ${launched.build}, version ${launched.browser.version()}`;
    const v = await visitor('');
    const a = await v.read(); const ta = Date.now();
    await wait(4000);
    const b = await v.read(); const tb = Date.now();
    out.plain = { info: v.info, loadMs: v.loadMs, first: a, afterSeconds: +((tb - ta) / 1000).toFixed(2), then: b, ticksASecond: +((b.tick - a.tick) / ((tb - ta) / 1000)).toFixed(1), pageErrors: v.said };
    console.log('PLAIN', JSON.stringify(out.plain), out.browser);
    await v.opened.context.close();
    expect(v.said).toEqual([]);
    expect(b.tick).toBeGreaterThan(a.tick);
  }, TEST_MS);

  it('on the sill of the log run, W straight ahead: through at the third try', async () => {
    const v = await visitor(`?${new URLSearchParams({ preset: lr.preset }).toString()}`);
    const { page } = v;
    const first = await v.read();
    // The picture is clicked, as the page's own words ask, and the mouse is moved: does it turn him.
    await page.mouse.move(mid[0], mid[1]);
    await page.mouse.click(mid[0], mid[1]);
    await wait(300);
    const clicked = await v.read();
    await page.mouse.move(mid[0] + 50, mid[1]); await wait(200);
    const turned = await v.read();
    await page.mouse.move(mid[0], mid[1]); await wait(200);
    const back = await v.read();
    out.sill = { info: v.info, loadMs: v.loadMs, first, afterClick: clicked, turnOf50px: norm(turned.yaw - clicked.yaw), turnedBack: norm(back.yaw - clicked.yaw), rows: [] };
    const t0 = Date.now(); let last = { at: back.at, backs: back.backs };
    await page.keyboard.down('KeyW');
    let through = null;
    while (Date.now() - t0 < 90000) {
      const s = await v.read();
      if (s.at !== last.at || s.backs !== last.backs) { out.sill.rows.push({ s: +((Date.now() - t0) / 1000).toFixed(2), tick: s.tick, at: s.at, z: s.feet[2], backs: s.backs }); last = { at: s.at, backs: s.backs }; }
      if (s.at === lr.past && s.feet[2] <= lr.farSideZ) { through = { s: +((Date.now() - t0) / 1000).toFixed(2), tick: s.tick, feet: s.feet, backs: s.backs }; break; }
      await wait(50);
    }
    await page.keyboard.up('KeyW');
    const end = await v.read();
    out.sill.through = through; out.sill.end = end; out.sill.ticksASecond = +((end.tick - back.tick) / ((Date.now() - t0) / 1000)).toFixed(1); out.sill.pageErrors = v.said;
    console.log('SILL', JSON.stringify(out.sill));
    await v.opened.context.close();
    expect(v.said).toEqual([]);
    expect(through).not.toBeNull();
    expect(through.backs).toBeLessThanOrEqual(2);
  }, TEST_MS);
});
