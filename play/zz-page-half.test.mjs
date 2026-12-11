// SCRATCH (not committed): the near half on the built page, at a desktop, by the keys and the mouse alone. The calls the node
// walk of tests/scenes/hands-on-desk.test.ts makes on the page's own device (written down by zz-desk-record.test.ts) are played
// again here as the browser's own input events: key down and up, mouse moved, wheel, mouse button. The page's clock is stepped by
// the test, a tick where the node walk made one. Only the state is read: no picture is taken, opened or kept.
import { readFileSync, writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';

const config = readConfig();
const TEST_MS = 1500000;
const size = config.formats.preview;
const mid = [Math.round(size.width / 2), Math.round(size.height / 2)];
const CALLS = process.env.CALLS || 'desk-calls.json'; const OUT = process.env.OUT || 'page-half.json';
const rec = JSON.parse(readFileSync(rootPath('out/work/near/play/' + CALLS), 'utf8'));
const out = { marks: [], notes: [] };
let server; let launched;
const norm = (d) => ((((d % 360) + 540) % 360) - 180);

beforeAll(async () => { server = await serveDist(); launched = await launchBrowser(); }, TEST_MS);
afterAll(async () => { writeFileSync(rootPath('out/work/near/play/' + OUT), JSON.stringify(out, null, 1)); await launched?.browser.close(); await server?.close(); });

describe('scratch: the near half on the built page, at a desktop', () => {
  it('is walked by the keys and the mouse, from the boat through the round door', async () => {
    out.browser = `${launched.kind} build ${launched.build}, version ${launched.browser.version()}`;
    const opened = await openPage(launched.browser, size);
    opened.context.setDefaultTimeout(TEST_MS);
    const { page } = opened;
    const said = [];
    page.on('pageerror', (e) => said.push(String(e.message).slice(0, 200)));
    const url = (preset) => `${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'desktop', preset, seed: String(rec.seed) }).toString()}`;
    const t0 = Date.now();
    await page.goto(url(rec.preset), { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    await page.evaluate((format) => window.showcase.setFormat(format), size);
    const read = () => page.evaluate(() => { const s = window.showcase.state(); const h = s.slots && s.slots.hands; return { tick: s.tick, at: s.walker.table.at, feet: s.walker.feet, yaw: s.walker.rig.yawDeg, tools: s.walker.table.tools, holds: h && h.hands ? { main: h.hands.main.holds ?? null, other: h.hands.other.holds ?? null } : null, fault: s.fault ?? null }; });
    const step = (n) => page.evaluate((t) => { window.showcase.step(t); }, n);
    const first = await read();
    out.start = { loadMs: Date.now() - t0, preset: rec.preset, seed: rec.seed, at: first.at, tick: first.tick, feet: first.feet, nodeFirst: rec.marks[0], info: await page.evaluate(() => { try { const i = window.showcase.info(); return { preset: i.preset ?? null, notes: i.notes ?? null, mode: i.mode ?? null, device: i.device ?? null }; } catch (e) { return String(e); } }) };
    console.log('START', JSON.stringify(out.start), out.browser);

    // The mouse, by the browser's own input events. It stays inside the page: before a move that would leave it, it is set
    // back to the middle by a press of the middle button there (no hand's button; the page counts no movement for it: proved below).
    const cdp = await opened.context.newCDPSession(page);
    const pos = { x: mid[0], y: mid[1] };
    const moved = (x, y) => cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 });
    const button = async (name, x = pos.x, y = pos.y) => {
      const bit = { left: 1, right: 2, middle: 4 }[name];
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: name, buttons: bit, clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: name, buttons: 0, clickCount: 1 });
    };
    const toMiddle = async () => { await button('middle', mid[0], mid[1]); pos.x = mid[0]; pos.y = mid[1]; };
    const moveBy = async (px, py) => {
      if (px === 0 && py === 0) return;
      if (pos.x + px < 6 || pos.x + px > size.width - 7 || pos.y + py < 6 || pos.y + py > size.height - 7) await toMiddle();
      pos.x += px; pos.y += py;
      await moved(pos.x, pos.y);
    };
    await moved(pos.x, pos.y);

    // The proof of the middle: on a page of its own, so that the walk's page is not touched by it.
    {
      const probe = await openPage(launched.browser, size);
      await probe.page.goto(url(rec.preset), { waitUntil: 'load' });
      await probe.page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
      const c2 = await probe.context.newCDPSession(probe.page);
      const yaw = () => probe.page.evaluate(() => { window.showcase.step(1); return window.showcase.state().walker.rig.yawDeg; });
      const mv = (x, y) => c2.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 });
      await mv(mid[0], mid[1]); const a = await yaw();
      await mv(mid[0] + 50, mid[1]); const b = await yaw();
      await c2.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: mid[0], y: mid[1], button: 'middle', buttons: 4, clickCount: 1 });
      await c2.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: mid[0], y: mid[1], button: 'middle', buttons: 0, clickCount: 1 });
      const c = await yaw();
      await mv(mid[0] + 50, mid[1]); const d = await yaw();
      out.middle = { turnOf50px: norm(b - a), turnOfTheMiddlePress: norm(c - b), turnOf50pxAfterIt: norm(d - c) };
      console.log('MIDDLE', JSON.stringify(out.middle));
      await probe.context.close();
      expect(Math.abs(out.middle.turnOfTheMiddlePress)).toBeLessThan(1e-9);
      expect(Math.abs(out.middle.turnOf50pxAfterIt - out.middle.turnOf50px)).toBeLessThan(1e-9);
    }

    // The calls, in order. A mouse move is whole pixels; what is left over is carried to the next move of the same kind
    // (the view, the main hand, the other hand), so that no turn is ever more than half a pixel off.
    const down = new Set();
    const carry = { view: [0, 0], KeyE: [0, 0], KeyQ: [0, 0] };
    let pending = 0; let made = 0; let nextMark = 0; let diverged = null; const counts = { keys: 0, moves: 0, wheels: 0, presses: 0, middles: 0 };
    const flush = async () => { if (pending > 0) { await step(pending); made += pending; pending = 0; } };
    const mark = async (m) => {
      await flush();
      const s = await read();
      const dM = Math.hypot(s.feet[0] - m.feet[0], s.feet[2] - m.feet[2]);
      const row = { tick: m.tick, node: m.at, page: s.at, pageTick: s.tick, offM: +dM.toFixed(3), yawOffDeg: +norm(s.yaw - m.yaw).toFixed(2), same: s.at === m.at && s.tick === m.tick, tools: JSON.stringify(s.tools) === JSON.stringify(m.tools) ? 'same' : s.tools, holds: s.holds, fault: s.fault };
      if (!row.same && diverged === null) { diverged = row; console.log('DIVERGED', JSON.stringify(row)); }
      if (m.at !== out.lastAt || !row.same || m.end) { out.marks.push(row); console.log('MARK', JSON.stringify(row)); }
      out.lastAt = m.at;
    };
    for (let i = 0; i < rec.calls.length; i++) {
      while (nextMark < rec.marks.length && rec.marks[nextMark].call === i) await mark(rec.marks[nextMark++]);
      const c = rec.calls[i];
      if (c[0] === 't') { pending += 1; continue; }
      await flush();
      if (c[0] === 'k') {
        const isDown = c[2] === 1;
        if (isDown === down.has(c[1])) continue;
        if (isDown) { down.add(c[1]); await page.keyboard.down(c[1]); } else { down.delete(c[1]); await page.keyboard.up(c[1]); }
        counts.keys += 1;
      } else if (c[0] === 'm') {
        const who = down.has('KeyE') ? 'KeyE' : down.has('KeyQ') ? 'KeyQ' : 'view';
        const k = carry[who];
        const [fx, fy] = [k[0] + c[1], k[1] + c[2]];
        const [px, py] = [Math.round(fx), Math.round(fy)];
        k[0] = fx - px; k[1] = fy - py;
        const before = pos.x === mid[0] && pos.y === mid[1];
        await moveBy(px, py);
        if (!before && pos.x === mid[0] + px && pos.y === mid[1] + py) counts.middles += 1;
        counts.moves += 1;
      } else if (c[0] === 'w') {
        await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: pos.x, y: pos.y, deltaX: 0, deltaY: Math.sign(c[1]) * 100, button: 'none', buttons: 0 });
        counts.wheels += 1;
      } else if (c[0] === 'p') {
        await button(c[1] === 0 ? 'left' : 'right');
        counts.presses += 1;
      }
    }
    while (nextMark < rec.marks.length) await mark(rec.marks[nextMark++]);
    await flush();
    const last = await read();
    out.end = { at: last.at, tick: last.tick, feet: last.feet.map((v) => +v.toFixed(3)), tools: last.tools, holds: last.holds, fault: last.fault, nodeEndAt: rec.endAt, ticksMade: made, counts, diverged, pageErrors: said, seconds: Math.round((Date.now() - t0) / 1000) };
    console.log('END', JSON.stringify(out.end));
    await opened.context.close();
    expect(said).toEqual([]);
    expect(last.at).toBe(rec.endAt);
  }, TEST_MS);
});
