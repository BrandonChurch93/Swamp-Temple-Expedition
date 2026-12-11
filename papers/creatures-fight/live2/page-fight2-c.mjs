// Scratch, not for the repo: the fight on a page of the built site (dist/), by keys and mouse alone.
// The browser's driver sends real key, mouse and wheel events to the page; the page's own desktop device makes
// the inputs; the clock is stepped a tick at a time by window.showcase.step; the state is read by code.
// No picture is taken and none is opened.
import { launchBrowser, openPage } from '/home/user/workspace/ste/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/ste/tools/lib/serve.mjs';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const S = '/home/user/workspace/ste';
const config = JSON.parse(readFileSync(`${S}/config/showcase.json`, 'utf8'));
const layout = JSON.parse(readFileSync(`${S}/world/layout.json`, 'utf8'));
const say = (...a) => console.log(...a);
const how = { goes: process.env.GOES ?? 'far', pxPerSecond: Number(process.env.PXS ?? 300), notches: Number(process.env.NOTCHES ?? 0), seconds: Number(process.env.SECONDS ?? 90), clock: process.env.LIVE === '1' ? 'live' : 'stepped', gapM: Number(process.env.GAP) };
how.px = how.pxPerSecond / config.clock.tickHz;
how.halfPx = Number(process.env.HALF_PX ?? 100);
say('WHO creatures_builder');
say('HEAD', execSync(`git -C ${S} rev-parse HEAD`).toString().trim());
say('HOW', JSON.stringify(how));
const SIZE = { width: Number(process.env.WIDTH ?? 800), height: Number(process.env.HEIGHT ?? 450) };
const served = await serveDist({ dir: `${S}/dist` });
const launched = await launchBrowser();
say('BROWSER', launched.kind, 'build', launched.build, launched.browser.version());
let rc = 1;
try {
  const { context, page } = await openPage(launched.browser, SIZE);
  context.setDefaultTimeout(600000);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error') said.push(`error: ${m.text()}`.slice(0, 300)); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
  const preset = process.env.PRESET;
  const query = new URLSearchParams({ mode: how.clock === 'live' ? 'live' : 'capture', tier: 'rough', scene: 'world', device: 'desktop', preset, ...(process.env.CATCHUP ? { catchup: process.env.CATCHUP } : {}) });
  const t0 = Date.now();
  await page.goto(`${served.url}?${query.toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 600000 });
  await page.evaluate(async () => { await window.showcase.ready; });
  say('PAGE ready after', ((Date.now() - t0) / 1000).toFixed(1), 's; address', `${served.url}?${query.toString()}`);
  const info = await page.evaluate(() => { const i = window.showcase.info(); return { mode: i.mode, device: i.world?.device?.name, preset: i.world?.preset ?? i.preset, standIn: i.world?.standIn }; });
  say('INFO', JSON.stringify(info));
  say('SIZE', JSON.stringify(SIZE), 'CATCHUP', JSON.stringify(await page.evaluate(() => window.showcase.info().catchUp ?? null)));
  const read = () => page.evaluate(() => {
    const s = window.showcase.state();
    const sp = s.slots?.spider;
    const h = s.slots?.hands;
    return { tick: s.tick, at: s.walker.table.at, z: s.walker.feet[2], x: s.walker.feet[0], yaw: s.walker.rig.yawDeg, action: sp?.action, waits: sp?.waits === true, sweptM: sp?.sweptM ?? 0, spiderZ: sp?.body?.p?.[2], blade: h?.blade ? { speedMps: h.blade.speedMps, tip: h.blade.tip } : null, fault: s.fault ?? null };
  });
  // The stepped clock: one tick by step(1). The live clock: the page's own; wait until its tick has gone on.
  let lastTick = -1;
  const step = how.clock === 'live'
    ? async () => { await page.waitForFunction((t) => window.showcase.state().tick > t, lastTick, { timeout: 60000, polling: 4 }); }
    : (n) => page.evaluate((t) => window.showcase.step(t), n);
  const down = new Set();
  const keys = async (want) => {
    for (const k of ['KeyW', 'KeyS', 'KeyE']) {
      if (want.includes(k) && !down.has(k)) { await page.keyboard.down(k); down.add(k); }
      if (!want.includes(k) && down.has(k)) { await page.keyboard.up(k); down.delete(k); }
    }
  };
  // The places of the fight, from the layout by code: the walker's place in it.
  const area = layout.areas.find((a) => String(a.id) === String(config.creatures.spider.area));
  let s = await read();
  say('START', JSON.stringify(s));
  // The mouse is laid at the middle while E is held (it aims a hand, not the view), then R lays the hands to rest.
  await page.keyboard.down('KeyE'); await page.mouse.move(SIZE.width / 2, SIZE.height / 2); await page.keyboard.up('KeyE');
  await page.keyboard.press('KeyR');
  await step(1);
  s = await read();
  say('AFTER THE MOUSE IS LAID', JSON.stringify(s));
  const walkerFightZ = Number(process.env.FIGHT_Z);
  let x = SIZE.width / 2, dir = 1, wheeled = false;
  const seen = []; let last = ''; let maxSpeed = 0; let maxSwept = 0; let dropAt = null;
  const from = s.tick;
  const wallMs = Number(process.env.WALL ?? 100000) * 1000; const wall0 = Date.now();
  for (let i = 0; s.tick - from < how.seconds * config.clock.tickHz && Date.now() - wall0 < wallMs; i += 1) {
    const behind = s.z - walkerFightZ;
    let want = [];
    if (s.action === 'fallen' || s.action === 'fall') break;
    const far = how.goes === 'far';
    const gap = s.z - s.spiderZ;
    if (s.action === 'webs') want = far ? (behind < 0 ? ['KeyS'] : []) : how.goes === 'little' ? ['KeyS'] : [];
    else if (s.action === 'drop' || s.action === 'land' || s.action === 'come') want = far && behind < 0 ? ['KeyS'] : [];
    else if (s.at.endsWith('.rears')) want = (far && behind < 0) || s.action === 'rear' ? ['KeyS'] : [];
    else if (s.at.endsWith('.opening') && s.action === 'standOff') {
      if (far ? behind > 0 : gap > how.gapM) want = ['KeyW'];
      else {
        want = ['KeyE'];
        await keys(want);
        if (!wheeled) { for (let k = 0; k < how.notches; k += 1) await page.mouse.wheel(0, -100); wheeled = true; }
        x += how.px * dir * Math.max(1, s.tick - lastTick);
        x = Math.max(SIZE.width / 2 - how.halfPx, Math.min(SIZE.width / 2 + how.halfPx, x));
        if (x >= SIZE.width / 2 + how.halfPx || x <= SIZE.width / 2 - how.halfPx) dir = -dir;
        await page.mouse.move(x, SIZE.height / 2);
      }
    }
    await keys(want);
    lastTick = s.tick;
    await step(1);
    s = await read();
    if (s.blade) maxSpeed = Math.max(maxSpeed, s.blade.speedMps);
    maxSwept = Math.max(maxSwept, s.sweptM);
    if (dropAt === null && s.action === 'drop') dropAt = { tick: s.tick, walkerZ: s.z };
    const now = `${s.at}/${s.action}${s.waits ? '+waits' : ''}`;
    if (now !== last) { seen.push({ tick: s.tick, now, z: +s.z.toFixed(2), spiderZ: s.spiderZ === undefined ? null : +s.spiderZ.toFixed(2) }); say('  ', JSON.stringify(seen.at(-1))); last = now; }
  }
  await keys([]);
  const events = await page.evaluate(() => { const e = window.showcase.events(); return { placeholder: e.placeholder, through: e.through, events: (e.events ?? []).map((x) => ({ tick: x.tick, kind: x.event.kind, what: x.event.cue ?? x.event.event?.kind ?? x.event.cause ?? x.event.what ?? null, hits: x.event.event?.hits ?? null, of: x.event.event?.of ?? null, system: x.event.system ?? null })) }; });
  const hits = events.events.filter((e) => e.kind === 'table' && e.what === 'hit');
  const setBacks = events.events.filter((e) => e.kind === 'setBack');
  const refused = events.events.filter((e) => e.kind === 'refused');
  say('END', JSON.stringify(s));
  say('WALL SECONDS OF PLAY', ((Date.now() - wall0) / 1000).toFixed(0), 'OF', wallMs / 1000, 'TICKS A WALL SECOND', ((s.tick - from) / ((Date.now() - wall0) / 1000)).toFixed(2));
  say('TICKS', s.tick - from, 'SECONDS OF THE WORLD', ((s.tick - from) / config.clock.tickHz).toFixed(1), 'WALL SECONDS', ((Date.now() - t0) / 1000).toFixed(0));
  say('DROP', JSON.stringify(dropAt));
  say('HITS', JSON.stringify(hits));
  say('SET-BACKS', JSON.stringify(setBacks));
  say('REFUSED', refused.length, JSON.stringify(refused.slice(0, 5)));
  say('EVENT KINDS', JSON.stringify(events.events.reduce((m, e) => ({ ...m, [e.kind]: (m[e.kind] ?? 0) + 1 }), {})));
  say('FASTEST TIP OF THE BLADE m/s', maxSpeed.toFixed(2));
  say('LONGEST PATH OF A SWEEP WITHIN REACH m', maxSwept.toFixed(3));
  say('PAGE SAID', JSON.stringify(said.slice(0, 8)));
  rc = (s.action === 'fall' || s.action === 'fallen') && hits.length > 0 && setBacks.length === 0 && dropAt !== null ? 0 : 1;
  await context.close();
} catch (e) {
  say('FAILED', String(e?.stack ?? e).slice(0, 1500));
} finally {
  await launched.browser.close();
  await served.close?.();
}
say('RC', rc);
process.exit(rc);
