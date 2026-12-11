// SCRATCH (not committed): the log run's mercy (n3810) on the built page, at a desktop, by the keys and the mouse alone.
// The page is the capture page with the desktop device, started on the log run's sill by its preset; its clock is
// stepped by the test, so a run is the same every time. Only the state is read: no picture is taken, opened or kept.
import { writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { headingOf } from '../../src/walk/geometry.ts';
import { logRunOf } from '../../src/walk/logline.ts';
import { sources } from './checks.ts';

const config = readConfig();
const TEST_MS = 1500000;
const lr = logRunOf(sources);
const period = Math.round(lr.swing.seconds * config.clock.tickHz);
const size = config.formats.preview;
const middle = [Math.round(size.width / 2), Math.round(size.height / 2)];
const norm = (d) => ((((d % 360) + 540) % 360) - 180);
const out = { tries: [] };
let server; let launched;

beforeAll(async () => { server = await serveDist(); launched = await launchBrowser(); }, TEST_MS);
afterAll(async () => { writeFileSync(rootPath('out/work/near/play/page-mercy.json'), JSON.stringify(out, null, 1)); await launched?.browser.close(); await server?.close(); });

/** A page on the sill, with what a person has: the keys, the mouse, and (for the test) the state. */
async function person(preset) {
  const t0 = Date.now();
  const opened = await openPage(launched.browser, size);
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.message).slice(0, 200)));
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'desktop', preset }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  await page.evaluate((format) => window.showcase.setFormat(format), size);
  const read = () => page.evaluate(() => { const s = window.showcase.state(); return { tick: s.tick, at: s.walker.table.at, feet: s.walker.feet, yaw: s.walker.rig.yawDeg, flash: s.walker.flashTicks, fault: s.fault ?? null }; });
  const step = (n) => page.evaluate((t) => { window.showcase.step(t); }, n);
  const mouse = { x: middle[0], y: middle[1] };
  // The mouse is brought to the middle with a hand's key held (that turns no view), and both hands back to rest.
  const fresh = async () => { await page.keyboard.down('KeyE'); await page.mouse.move(middle[0], middle[1]); await page.keyboard.up('KeyE'); await page.keyboard.press('KeyR'); mouse.x = middle[0]; mouse.y = middle[1]; };
  await fresh(); await step(1);
  // How far the view turns for a pixel of the mouse, read from the page: 40 pixels to the right.
  const a = await read(); await page.mouse.move(mouse.x + 40, mouse.y); mouse.x += 40; await step(2); const b = await read();
  const yawPerPx = norm(b.yaw - a.yaw) / 40;
  const moveBy = async (px) => {
    if (px === 0) return;
    if (mouse.x + px < 2 || mouse.x + px > size.width - 3) await fresh();
    await page.mouse.move(mouse.x + px, mouse.y); mouse.x += px;
  };
  /** He turns toward a point, as far as 100 pixels of the mouse go in a tick; with `ticks` > 0 the clock runs on while he turns. */
  const aim = async (s, p) => { const want = norm(headingOf(p[0] - s.feet[0], p[1] - s.feet[2]) - s.yaw); const px = Math.max(-100, Math.min(100, Math.round(want / yawPerPx))); await moveBy(px); return Math.abs(want); };
  const face = async (p) => { for (let i = 0; i < 60; i++) { const s = await read(); if ((await aim(s, p)) < Math.abs(yawPerPx)) break; await step(1); } await step(1); return read(); };
  /** W held (Shift with it to run), the mouse kept on the point, until he is there, is set back, or leaves the run. */
  const walkTo = async (p, { run = false, steer = true, bound = 900, until = () => false } = {}) => {
    if (run) await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('KeyW');
    let end = 'bound'; let s = await read(); let best = Infinity;
    for (let i = 0; i < bound; i++) {
      const d = Math.hypot(p[0] - s.feet[0], p[1] - s.feet[2]);
      if (d < 0.04 || (d > best + 0.02 && d < 0.3)) { end = 'there'; break; }
      best = Math.min(best, d);
      if (steer) await aim(s, p);
      await step(1);
      const next = await read();
      if (next.flash > 0 && Math.hypot(next.feet[0] - s.feet[0], next.feet[2] - s.feet[2]) > 0.3) { s = next; end = 'set back'; break; }
      s = next;
      if (until(s)) { end = 'until'; break; }
    }
    await page.keyboard.up('KeyW');
    if (run) await page.keyboard.up('ShiftLeft');
    return { end, s };
  };
  return { page, opened, said, read, step, face, walkTo, yawPerPx, loadMs: Date.now() - t0, close: () => opened.context.close() };
}

const round = (v) => v.map((x) => +x.toFixed(2));

describe('scratch: the mercy of the log run on the built page, at a desktop', () => {
  it('W straight ahead, three tries, he is through', async () => {
    out.browser = `${launched.kind} build ${launched.build}, version ${launched.browser.version()}`;
    out.url = '127.0.0.1 (tools/lib/serve.mjs of dist/)'; out.period = period;
    const far = lr.line[lr.line.length - 1][1];
    const slot = (p) => p.page.evaluate(() => { const s = window.showcase.state(); return s.slots ? s.slots.logrun ?? null : null; });
    const faults = [];
    // He comes to the sill and waits so many ticks before his first W: five starts of the swing.
    for (const wait of [0, 20, 47, 90, 133]) {
      const p = await person(lr.preset);
      const first = await p.read();
      if (wait > 0) await p.step(wait);
      const row = { waitTicks: wait, startedAt: first.at, loadMs: p.loadMs, tries: [] };
      for (let n = 0; n < 3; n++) {
        const from = await p.read();
        const r = await p.walkTo([0, far], { steer: false, bound: 900, until: (s) => s.at === lr.past && s.feet[2] <= lr.farSideZ });
        row.tries.push({ n: n + 1, leftSillAtTick: from.tick, ofSwing: from.tick % period, end: r.end, at: r.s.at, tick: r.s.tick, feet: round(r.s.feet), slot: await slot(p) });
        if (r.s.at === lr.past) break;
      }
      const last = await p.read();
      row.through = last.at === lr.past && last.feet[2] <= lr.farSideZ; row.triesTaken = row.tries.length; row.fault = last.fault; row.pageErrors = p.said;
      out.tries.push(row); console.log('MERCY', JSON.stringify(row));
      if (!row.through) faults.push(`wait ${wait}: not through after ${row.triesTaken} tries, in ${last.at}`);
      if (p.said.length > 0 || last.fault) faults.push(`wait ${wait}: page error ${JSON.stringify(p.said)} ${last.fault}`);
      await p.close();
    }
    // Once the logs have given way: along the wall of the logged line, walking.
    {
      const p = await person(lr.preset);
      const row = { way: 'two tries down the middle, then the wall of the logged line', tries: [] };
      for (let n = 0; n < 2; n++) { const r = await p.walkTo([0, far], { steer: false, bound: 900, until: (s) => s.at === lr.past }); row.tries.push({ end: r.end, at: r.s.at, tick: r.s.tick }); }
      let r;
      for (const q of lr.line) { await p.face(q); r = await p.walkTo(q, { bound: 600, until: (s) => s.at === lr.past && s.feet[2] <= lr.farSideZ }); if (r.end !== 'there') break; }
      row.end = r.end; row.at = r.s.at; row.feet = round(r.s.feet); row.slot = await slot(p); row.through = r.s.at === lr.past; row.pageErrors = p.said;
      out.tries.push(row); console.log('MERCY', JSON.stringify(row));
      if (!row.through) faults.push(`the wall after the mercy: ${row.end} in ${row.at}`);
      await p.close();
    }
    expect(faults).toEqual([]);
  }, TEST_MS);
});
