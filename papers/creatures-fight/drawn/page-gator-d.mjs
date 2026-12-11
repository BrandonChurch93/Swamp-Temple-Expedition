// Scratch, not for the repo: the alligator's pass and the crossing on a page of the built site (dist/), by keys alone.
// The browser's driver sends real key events to the page; the page's own desktop device makes the inputs; the
// clock is stepped a tick at a time by window.showcase.step; the state is read by code.
// No picture is taken and none is opened.
import { launchBrowser, openPage } from '/home/user/workspace/ste/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/ste/tools/lib/serve.mjs';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const S = '/home/user/workspace/ste';
const config = JSON.parse(readFileSync(`${S}/config/showcase.json`, 'utf8'));
const pts = JSON.parse(readFileSync(`${S}/out/work/creatures/gator-points.json`, 'utf8'));
const say = (...a) => console.log(...a);
const how = { goes: process.env.GOES ?? 'stands', waitTicks: Number(process.env.WAIT ?? 1500), seconds: Number(process.env.SECONDS ?? 240), reachedM: Number(process.env.REACHED ?? 0.15), tolM: Number(process.env.TOL ?? 0.04), exactM: Number(process.env.EXACTM ?? 0.02) };
say('WHO creatures_builder');
say('HEAD', execSync(`git -C ${S} rev-parse HEAD`).toString().trim());
say('HOW', JSON.stringify(how));
const SIZE = { width: Number(process.env.WIDTH ?? 800), height: Number(process.env.HEIGHT ?? 450) };
const live = process.env.LIVE === '1';
const wallMs = Number(process.env.WALL ?? 100000) * 1000;
// The escape: the last set-back point's preset before the boat, and the escape's own path in the layout from there on.
const layout = JSON.parse(readFileSync(`${S}/world/layout.json`, 'utf8'));
const escUnit = pts.states.scatter.split('.')[0];
const escPreset = (process.env.PRESET ?? pts.presets.map((x) => x.name ?? x).filter((x) => String(x).startsWith(`setback.${escUnit}.`)).at(-1));
const escPath = layout.areas.find((a) => a.unit === escUnit && a.path.length > 0).path.map((q) => [q.p[0], q.p[2]]);
const FIVE = ['alligator.big', 'alligator.second', 'spider.body', 'spider.fangs', 'spider.legs'];
const served = await serveDist({ dir: process.env.DIST ?? `${S}/dist` });
const launched = await launchBrowser();
say('BROWSER', launched.kind, 'build', launched.build, launched.browser.version());
let rc = 1;
/** Where an animal's nose is: its line and the metres along it. */
function noseOf(a) {
  const line = pts.lines[a.line];
  let left = Math.max(0, Math.min(line.lengthM, a.alongM));
  for (let i = 0; i + 1 < line.points.length; i += 1) {
    const [x0, z0] = line.points[i], [x1, z1] = line.points[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (left <= len || i + 2 === line.points.length) return [x0 + ((x1 - x0) * left) / len, z0 + ((z1 - z0) * left) / len];
    left -= len;
  }
  return line.points.at(-1);
}
try {
  const { context, page } = await openPage(launched.browser, SIZE);
  context.setDefaultTimeout(600000);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error') said.push(`error: ${m.text()}`.slice(0, 300)); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
  const query = new URLSearchParams({ mode: live ? 'live' : 'capture', tier: 'rough', scene: 'world', device: 'desktop', ...(how.goes === 'landing' ? {} : { preset: how.goes === 'escape' ? escPreset : pts.preset }), ...(process.env.CATCHUP ? { catchup: process.env.CATCHUP } : {}) });
  const t0 = Date.now();
  await page.goto(`${served.url}?${query.toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 600000 });
  await page.evaluate(async () => { await window.showcase.ready; });
  say('PAGE ready after', ((Date.now() - t0) / 1000).toFixed(1), 's; address', `${served.url}?${query.toString()}`);
  say('SIZE', JSON.stringify(SIZE), 'CATCHUP', JSON.stringify(await page.evaluate(() => window.showcase.info().catchUp ?? null)));
  const read = () => page.evaluate(() => {
    const s = window.showcase.state();
    const g = s.slots?.alligator;
    return { tick: s.tick, at: s.walker.table.at, x: s.walker.feet[0], y: s.walker.feet[1], z: s.walker.feet[2], yaw: s.walker.rig.yawDeg, beat: g?.beat, animals: (g?.animals ?? []).map((a) => ({ line: a.line, alongM: a.alongM, deepM: a.deepM, gave: a.gave })), fault: s.fault ?? null };
  });
  // What the list the picture is drawn from holds of the creatures' five parts at this tick (window.showcase.testscene.parts()).
  const partsNow = () => page.evaluate((five) => window.showcase.testscene.parts().filter((p) => five.includes(p.part)).map((p) => ({ part: p.part, pieces: p.pieces, models: p.models, flaggedModels: p.flaggedModels, ballRadiusM: p.ball ? +p.ball.radiusM.toFixed(3) : null, ballMiddle: p.ball ? p.ball.middle.map((v) => +v.toFixed(2)) : null })), FIVE);
  const most = {};
  const drawsNow = async (tick) => { const got = await partsNow(); for (const p of got) { const m = most[p.part] ?? (most[p.part] = { pieces: 0, models: 0, flaggedModels: 0, ticksAsked: 0, ticksWithABall: 0, firstBallTick: null }); m.pieces = Math.max(m.pieces, p.pieces); m.models = Math.max(m.models, p.models); m.flaggedModels = Math.max(m.flaggedModels, p.flaggedModels); m.ticksAsked += 1; if (p.ballRadiusM !== null) { m.ticksWithABall += 1; if (m.firstBallTick === null) m.firstBallTick = tick; } } return got; };
  const down = new Set();
  const keys = async (want) => {
    for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) {
      if (want.includes(k) && !down.has(k)) { await page.keyboard.down(k); down.add(k); }
      if (!want.includes(k) && down.has(k)) { await page.keyboard.up(k); down.delete(k); }
    }
  };
  let s = await read();
  say('START', JSON.stringify(s));
  // The mouse is laid at the middle while E is held (it aims a hand then, not the view), then R lays the hands to rest.
  let mx = SIZE.width / 2;
  const tickOn = live
    ? async () => { const t = (await read()).tick; await page.waitForFunction((u) => window.showcase.state().tick > u, t, { timeout: 120000, polling: 4 }); }
    : () => page.evaluate(() => window.showcase.step(1));
  let degPerPx = null;
  if (how.goes === 'escape') {
    await page.keyboard.down('KeyE'); await page.mouse.move(mx, SIZE.height / 2); await page.keyboard.up('KeyE');
    await page.keyboard.press('KeyR');
    await tickOn();
    const y0 = (await read()).yaw;
    mx += 20; await page.mouse.move(mx, SIZE.height / 2); await tickOn();
    const y1 = (await read()).yaw;
    mx -= 20; await page.mouse.move(mx, SIZE.height / 2); await tickOn();
    degPerPx = (((y1 - y0 + 540) % 360) - 180) / 20;
    s = await read();
    say('THE MOUSE TURNS THE VIEW', degPerPx, 'degrees a pixel to the right; yaw after it is laid back', s.yaw);
  }
  // The legs: where he goes, by the layout's paths (read by code by gator-probe.mjs), and how long he stands first.
  const across = [...pts.wadePath, ...pts.dryPath];
  let escLegs = [];
  if (how.goes === 'escape') { let near = 0; escPath.forEach((q, i) => { if (Math.hypot(q[0] - s.x, q[1] - s.z) < Math.hypot(escPath[near][0] - s.x, escPath[near][1] - s.z)) near = i; }); escLegs = escPath.slice(near + 1).map((to) => ({ to })); if (process.env.LANE !== undefined) { const lane = Number(process.env.LANE); const d = JSON.parse(readFileSync(`${S}/out/work/creatures/door.json`, 'utf8')).door; const exact = process.env.EXACT === '1'; escLegs = [{ to: [lane, s.z + 1] }, { to: [lane, exact ? d.endZ + 0.15 : d.endZ - 0.6] }, ...(exact ? [{ to: [d.gapX, d.nearZ - 0.1], turn: true }, { to: [d.gapX, d.farZ + d.out], turn: true }] : [{ to: escLegs[1].to }]), ...escLegs.slice(2)]; } say('ESCAPE PRESET', escPreset, 'LEGS', JSON.stringify(escLegs)); }
  const legs = how.goes === 'escape' ? [...escLegs, { waitTicks: how.waitTicks }] : how.goes === 'landing' ? [{ waitTicks: how.waitTicks }, { hold: ['KeyW'], waitTicks: 600 }]
    : how.goes === 'stands' ? [{ waitTicks: how.waitTicks }, ...across.map((to) => ({ to }))]
    : how.goes === 'backs' ? [{ to: pts.backPath.at(-2) }, { to: pts.backPath.at(-3) }, { waitTicks: 300 }, { to: pts.backPath.at(-2) }, { to: pts.start }, ...across.map((to) => ({ to }))]
      : across.map((to) => ({ to }));
  const seen = []; let last = ''; const states = [s.at];
  let leastAfloat = null, leastAny = null, gaveSeen = 0, mostDeep = 0, stuck = 0, leg = 0, waited = 0, turned = 0;
  const from = s.tick;
  const wall0 = Date.now();
  while (leg < legs.length && s.tick - from < how.seconds * config.clock.tickHz && Date.now() - wall0 < wallMs) {
    const l = legs[leg];
    let want = [];
    if (l.waitTicks !== undefined) { want = l.hold ?? []; waited += 1; if (waited >= l.waitTicks) { leg += 1; waited = 0; } }
    else {
      const dx = l.to[0] - s.x, dz = l.to[1] - s.z;
      if (Math.hypot(dx, dz) < (l.turn ? 0.05 : how.reachedM)) { leg += 1; continue; }
      // Yaw stays as the preset has it: W goes along (-sin, -cos), D along (cos, -sin) of the yaw.
      const yaw = (s.yaw * Math.PI) / 180;
      const f = dx * -Math.sin(yaw) + dz * -Math.cos(yaw), r = dx * Math.cos(yaw) + dz * -Math.sin(yaw);
      if (l.turn) {
        // A narrow place: he turns the view to it by the mouse, then walks ahead.
        const wantYaw = (Math.atan2(-dx, -dz) * 180) / Math.PI;
        const err = ((wantYaw - s.yaw + 540) % 360) - 180;
        if (Math.abs(err) > 0.4) { const px = Math.max(5 - mx, Math.min(SIZE.width - 5 - mx, Math.round(err / degPerPx))); if (px !== 0) { mx += px; await page.mouse.move(mx, SIZE.height / 2); turned += 1; } else want.push('KeyW'); }
        else want.push('KeyW');
      } else {
        if (f > how.tolM) want.push('KeyW'); else if (f < -how.tolM) want.push('KeyS');
        if (r > how.tolM) want.push('KeyD'); else if (r < -how.tolM) want.push('KeyA');
      }
    }
    await keys(want);
    const was = s;
    await tickOn();
    s = await read();
    if (want.length > 0 && Math.hypot(s.x - was.x, s.z - was.z) < 1e-4) stuck += 1;
    // Set back: he begins the way again.
    if (Math.hypot(s.x - was.x, s.z - was.z) > 2) { leg = 0; waited = 0; }
    if (states.at(-1) !== s.at) states.push(s.at);
    for (const a of s.animals) {
      const nose = noseOf(a);
      const d = Math.hypot(nose[0] - s.x, nose[1] - s.z);
      if (leastAny === null || d < leastAny.m) leastAny = { m: d, tick: s.tick, deepM: a.deepM };
      if (a.deepM === 0 && (leastAfloat === null || d < leastAfloat.m)) leastAfloat = { m: d, tick: s.tick };
      if (a.gave !== undefined) gaveSeen += 1;
      mostDeep = Math.max(mostDeep, a.deepM);
    }
    const now = `${s.at}|beat ${s.beat}|animals ${s.animals.length}|${s.animals.map((a) => (a.deepM === 0 ? 'afloat' : 'down') + (a.gave !== undefined ? '+gives' : '')).join(',')}|leg ${leg}`;
    if (now !== last) { seen.push(now); say('  ', s.tick, now, 'feet', s.x.toFixed(2), s.y.toFixed(2), s.z.toFixed(2)); last = now; say('      DRAWS', JSON.stringify(await drawsNow(s.tick))); }
  }
  await keys([]);
  say('DRAWS AT THE END', JSON.stringify(await drawsNow(s.tick)));
  say('MOST OF EACH PART', JSON.stringify(most));
  const events = await page.evaluate(() => { const e = window.showcase.events(); return (e.events ?? []).map((x) => ({ tick: x.tick, kind: x.event.kind, what: x.event.act ?? x.event.cue ?? x.event.id ?? x.event.what ?? null, by: x.event.by ?? null, why: x.event.why ?? null })); });
  const setBacks = events.filter((e) => e.kind === 'setBack');
  const refused = events.filter((e) => e.kind === 'refused');
  say('END', JSON.stringify(s));
  say('TICKS', s.tick - from, 'SECONDS OF THE WORLD', ((s.tick - from) / config.clock.tickHz).toFixed(1), 'WALL SECONDS', ((Date.now() - t0) / 1000).toFixed(0));
  say('WALL SECONDS OF PLAY', ((Date.now() - wall0) / 1000).toFixed(0), 'OF', wallMs / 1000, 'TICKS A WALL SECOND', ((s.tick - from) / ((Date.now() - wall0) / 1000)).toFixed(2), 'CLOCK', live ? 'live' : 'stepped', 'MOUSE MOVES THAT TURNED THE VIEW', turned);
  say('LEGS DONE', leg, 'of', legs.length, 'TICKS A KEY WAS HELD AND HE DID NOT MOVE', stuck);
  say('STATES', JSON.stringify(states));
  say('TABLE ACTS', JSON.stringify(events.filter((e) => e.kind === 'table').map((e) => `${e.tick}:${e.what}`)));
  say('SET-BACKS', JSON.stringify(setBacks));
  say('REFUSED', refused.length, JSON.stringify(refused.slice(0, 5)));
  say('EVENT KINDS', JSON.stringify(events.reduce((m, e) => ({ ...m, [e.kind]: (m[e.kind] ?? 0) + 1 }), {})));
  say('LEAST FROM HIS FEET TO A NOSE AFLOAT m', JSON.stringify(leastAfloat), 'TO ANY NOSE', JSON.stringify(leastAny));
  say('TICKS AN ANIMAL GAVE WAY', gaveSeen, 'DEEPEST m', mostDeep.toFixed(3));
  say('PAGE SAID', JSON.stringify(said.slice(0, 8)));
  rc = leg === legs.length && setBacks.length === 0 && s.fault === null ? 0 : 1;
  await context.close();
} catch (e) {
  say('FAILED', String(e?.stack ?? e).slice(0, 1500));
} finally {
  await launched.browser.close();
  await served.close?.();
}
say('RC', rc);
