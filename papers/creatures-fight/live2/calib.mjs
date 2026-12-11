// Scratch, not for the repo: how fast a live page of the built site draws on this machine, by code alone.
// No picture is taken and none is opened.
import { launchBrowser, openPage } from '/home/user/workspace/ste/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/ste/tools/lib/serve.mjs';
import { execSync } from 'node:child_process';
const S = '/home/user/workspace/ste';
const say = (...a) => console.log(...a);
const SIZE = { width: Number(process.env.WIDTH ?? 320), height: Number(process.env.HEIGHT ?? 180) };
say('WHO creatures_builder'); say('HEAD', execSync(`git -C ${S} rev-parse HEAD`).toString().trim());
const served = await serveDist({ dir: `${S}/dist` });
const launched = await launchBrowser();
let rc = 1;
try {
  const { context, page } = await openPage(launched.browser, SIZE);
  context.setDefaultTimeout(600000);
  const query = new URLSearchParams({ mode: 'live', tier: 'rough', scene: 'world', device: 'desktop', preset: process.env.PRESET, ...(process.env.CATCHUP ? { catchup: process.env.CATCHUP } : {}) });
  const t0 = Date.now();
  await page.goto(`${served.url}?${query.toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 600000 });
  await page.evaluate(async () => { await window.showcase.ready; });
  say('PAGE ready after', ((Date.now() - t0) / 1000).toFixed(1), 's; address', `${served.url}?${query.toString()}`, 'size', JSON.stringify(SIZE));
  say('CATCHUP', JSON.stringify(await page.evaluate(() => window.showcase.info().catchUp ?? null)));
  await page.evaluate(() => { window.__f = 0; const r = () => { window.__f += 1; requestAnimationFrame(r); }; requestAnimationFrame(r); });
  const read = () => page.evaluate(() => ({ tick: window.showcase.state().tick, f: window.__f }));
  const cost = await page.evaluate(() => { const a = performance.now(); for (let i = 0; i < 20; i += 1) window.showcase.state(); return (performance.now() - a) / 20; });
  say('ONE state() CALL ms', cost.toFixed(2));
  const span = Number(process.env.SPAN ?? 20) * 1000;
  // 1. Nothing asked of the page meanwhile.
  let a = await read(); let w = Date.now();
  await new Promise((r) => setTimeout(r, span));
  let b = await read(); let dt = (Date.now() - w) / 1000;
  say('LEFT ALONE: wall s', dt.toFixed(1), 'ticks', b.tick - a.tick, 'frames', b.f - a.f, 'ticks a wall s', ((b.tick - a.tick) / dt).toFixed(2), 'frames a wall s', ((b.f - a.f) / dt).toFixed(2), 'ticks a frame', ((b.tick - a.tick) / Math.max(1, b.f - a.f)).toFixed(1));
  // 2. Asked every 4 ms whether the tick moved (the earlier runs' way).
  a = await read(); w = Date.now(); let turns = 0;
  while (Date.now() - w < span) { const t = (await read()).tick; await page.waitForFunction((u) => window.showcase.state().tick > u, t, { timeout: 120000, polling: 4 }); turns += 1; }
  b = await read(); dt = (Date.now() - w) / 1000;
  say('ASKED EVERY 4 ms: wall s', dt.toFixed(1), 'ticks', b.tick - a.tick, 'frames', b.f - a.f, 'turns', turns, 'ticks a wall s', ((b.tick - a.tick) / dt).toFixed(2), 'frames a wall s', ((b.f - a.f) / dt).toFixed(2));
  // 3. Asked once a drawn frame.
  a = await read(); w = Date.now(); turns = 0;
  while (Date.now() - w < span) { const t = (await read()).tick; await page.waitForFunction((u) => window.showcase.state().tick > u, t, { timeout: 120000, polling: 'raf' }); turns += 1; }
  b = await read(); dt = (Date.now() - w) / 1000;
  say('ASKED ONCE A FRAME: wall s', dt.toFixed(1), 'ticks', b.tick - a.tick, 'frames', b.f - a.f, 'turns', turns, 'ticks a wall s', ((b.tick - a.tick) / dt).toFixed(2), 'frames a wall s', ((b.f - a.f) / dt).toFixed(2));
  rc = 0;
  await context.close();
} catch (e) { say('FAILED', String(e?.stack ?? e).slice(0, 1500)); } finally { await launched.browser.close(); await served.close?.(); }
say('RC', rc);
