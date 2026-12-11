// The room waters on the built site, by desktop inputs alone (the deputy's note n3803; the lead's word of
// Dec 10, 2026, 5:56 PM MT: "page runs on builders' machines, for play only: nothing judged by eye, no picture
// opened, no film render"). The built site (dist/) is served on 127.0.0.1, one page is opened at a preset, the
// canvas is clicked once (the page then holds the mouse), and from there only keys are held and the mouse is
// moved: W walks, the mouse turns, C lowers the head. The state is read by code from the page (window.showcase
// .state()) and held against world/layout.json's waters as the node cases hold it. No screenshot is taken, no
// picture is opened, nothing is recorded as film.
//
//   node drive.mjs <route: flooded | sideroom> <samples.jsonl>
import fs from 'node:fs';
import { launchBrowser, openPage, readWebgl2 } from '/home/user/workspace/Swamp-Temple-Expedition/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/Swamp-Temple-Expedition/tools/lib/serve.mjs';

const ROOT = '/home/user/workspace/Swamp-Temple-Expedition';
const layout = JSON.parse(fs.readFileSync(`${ROOT}/world/layout.json`, 'utf8'));
const config = JSON.parse(fs.readFileSync(`${ROOT}/config/showcase.json`, 'utf8'));
const EPS = 1e-6;
const DEG_PER_PX = config.engine.desktopMouseDegreesPerPixel;
const WADE = config.walk.wadeSpeedMps;
const FULL = config.walk.build.wadeFullDepthM;
const HZ = config.clock.tickHz;

// The layout's two room waters: top and plan reach.
const waters = ['flooded', 'sideroom'].map((unit) => {
  const area = layout.areas.find((a) => a.unit === unit);
  const s = area.solids.find((x) => x.kind === 'water');
  return { unit, name: s.name, levelY: s.centre[1] + s.size[1] / 2, min: [s.centre[0] - s.size[0] / 2, s.centre[2] - s.size[2] / 2], max: [s.centre[0] + s.size[0] / 2, s.centre[2] + s.size[2] / 2] };
});
const waterAt = (x, z) => waters.find((w) => x >= w.min[0] - EPS && x <= w.max[0] + EPS && z >= w.min[1] - EPS && z <= w.max[1] + EPS) ?? null;

// The routes: points of the layout's own paths (x, z), walked in straight legs. `head` holds C at that point.
const ROUTES = {
  // Out of the water up the stair, in again, the head under and up, along the ledges to the far door (the
  // crossing), on to the doorway in the left wall, through the side passage and up its steps into the dry cell.
  flooded: {
    preset: 'flooded',
    legs: [
      { to: [0, -29.2], what: 'out: up the stair into the dry' },
      { to: [0, -32.2], what: 'in: down the stair to the foot, waist-deep', head: true },
      { to: [1.4, -32.6], what: 'cross: to the ledge by the right wall' },
      { to: [1.25, -35.95], what: 'cross: along the right ledge' },
      { to: [1.4, -37.7], what: 'cross: to the back ledge' },
      { to: [1.0, -38.3], what: 'cross: along the back wall' },
      { to: [0, -38.5], what: 'cross: before the far door' },
      { to: [-0.9, -38.1], what: 'cross: on along the back wall' },
      { to: [-1.35, -36.7], what: 'cross: to the doorway in the left wall' },
      { to: [-2.6, -36.7], what: 'through the doorway into the side passage' },
      { to: [-4.7, -36.7], what: 'out: up the six steps' },
      { to: [-5.9, -36.9], what: 'out: into the dry cell' },
    ],
  },
  // From the side room's preset into the cell, down the steps into the passage's water, through the doorway
  // into the flooded room, and back up into the dry cell.
  sideroom: {
    preset: 'sideroom',
    legs: [
      { to: [-5.9, -36.9], what: 'dry: into the cell' },
      { to: [-4.7, -36.7], what: 'dry: to the top of the steps' },
      { to: [-2.6, -36.7], what: 'in: down the six steps into the water' },
      { to: [-1.35, -36.7], what: 'cross: through the doorway into the flooded room' },
      { to: [-2.6, -36.7], what: 'back through the doorway' },
      { to: [-4.7, -36.7], what: 'out: up the six steps' },
      { to: [-5.9, -36.9], what: 'out: into the dry cell' },
    ],
  },
};

const [routeName, samplesFile] = [process.argv[2], process.argv[3]];
const route = ROUTES[routeName];
if (!route || !samplesFile) { console.log('usage: node drive.mjs <flooded|sideroom> <samples.jsonl>'); process.exit(2); }
const [W, H] = [160, 90];
const ARRIVE_M = 0.12;
const STUCK_TICKS = 150;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

const site = await serveDist();
const { browser, build, kind } = await launchBrowser({ kind: 'shell' });
console.log(`BROWSER: Chromium ${kind}, Playwright build ${build}, version ${browser.version()}, headless, page ${W} x ${H}`);
console.log(`SITE: ${site.url} (dist/ served on 127.0.0.1), preset ${route.preset}, mode live`);
const { page } = await openPage(browser, { width: W, height: H });
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 300)));
const t0 = Date.now();
await page.goto(`${site.url}?preset=${route.preset}`, { waitUntil: 'load' });
await page.waitForFunction(() => !!window.showcase, null, { timeout: 180000 });
await page.evaluate(() => window.showcase.ready);
const gl = await readWebgl2(page);
console.log(`WEBGL2: ${gl ? `${gl.renderer} | ${gl.version}` : 'none'}`);
console.log(`READY: after ${Date.now() - t0} ms`);

const read = () => page.evaluate(() => {
  const s = window.showcase.state();
  const c = document.getElementById('view');
  const w = s.walker;
  return { tick: s.tick, x: w.feet[0], y: w.feet[1], z: w.feet[2], yaw: w.rig.yawDeg, headY: w.head.p[1], waterYM: w.waterYM, depthM: w.depthM, gait: w.gait, at: w.table.at, setBack: w.setBack, fault: s.fault ?? null, standIn: s.standIn, held: document.pointerLockElement === c };
});

const samples = [];
let leg = 'start';
let lastTick = -1;
const sample = async () => {
  const s = await read();
  if (s.tick !== lastTick) { lastTick = s.tick; samples.push({ ...s, leg }); }
  return s;
};
const first = await sample();
console.log(`START: ${JSON.stringify(first)}`);

// The one click: it hands the mouse to the page and closes no hand (src/capture/desktop.ts).
let mx = W / 2;
const my = H / 2;
await page.mouse.click(mx, my);
await wait(300);
const held = (await read()).held;
console.log(`MOUSE: held by the page after the one click: ${held}`);

let wDown = false;
const setW = async (down) => { if (down !== wDown) { wDown = down; await (down ? page.keyboard.down('KeyW') : page.keyboard.up('KeyW')); } };
const legReports = [];
let moveTick = -1; // the tick read just after the last move of the mouse: no new turn is asked before a later tick
const startAll = Date.now();
for (const [i, step] of route.legs.entries()) {
  leg = `${i + 1}`;
  const from = await sample();
  let best = Infinity; let bestTick = from.tick; let arrived = false; let why = '';
  for (;;) {
    const s = await sample();
    if (s.fault) { why = `the page names a fault: ${JSON.stringify(s.fault).slice(0, 200)}`; break; }
    const dx = step.to[0] - s.x; const dz = step.to[1] - s.z; const dist = Math.hypot(dx, dz);
    if (dist <= ARRIVE_M) { arrived = true; break; }
    if (dist < best - 0.01) { best = dist; bestTick = s.tick; }
    if (s.tick - bestTick > STUCK_TICKS) { why = `no nearer for ${STUCK_TICKS} ticks, ${dist.toFixed(2)} m short, at ${s.x.toFixed(2)}, ${s.z.toFixed(2)}`; break; }
    // Forward is (-sin yaw, -cos yaw); a move of the mouse to the right turns the yaw down.
    const want = Math.atan2(-dx, -dz) * 180 / Math.PI;
    const err = wrap(want - s.yaw);
    if (s.tick > moveTick && Math.abs(err) > 0.5) {
      mx += -err / DEG_PER_PX;
      await page.mouse.move(mx, my, { steps: 2 });
      moveTick = (await read()).tick;
      await setW(Math.abs(err) <= 20);
    } else if (s.tick > moveTick) await setW(true);
    await wait(120);
  }
  await setW(false);
  const end = await sample();
  const report = { leg: i + 1, what: step.what, to: step.to, arrived, ...(why ? { why } : {}), ticks: end.tick - from.tick, endsAt: [Number(end.x.toFixed(3)), Number(end.y.toFixed(3)), Number(end.z.toFixed(3))], waterYM: end.waterYM, depthM: Number(end.depthM.toFixed(4)), table: end.at };
  if (arrived && step.head) {
    // The head: C held lowers it; the table is read until it leaves its state, then C is let go and it is read until it is back.
    leg = `${i + 1} head`;
    const before = end.at;
    await page.keyboard.down('KeyC');
    let under = null; let lowY = end.headY;
    for (const t = end.tick; ;) { const s = await sample(); lowY = Math.min(lowY, s.headY); if (s.at !== before) { under = s.at; break; } if (s.tick - t > 120) break; await wait(150); }
    await page.keyboard.up('KeyC');
    let back = null;
    for (const t = (await sample()).tick; ;) { const s = await sample(); if (s.at === before) { back = s.at; break; } if (s.tick - t > 180) break; await wait(150); }
    report.head = { before, under, back, lowestHeadY: Number(lowY.toFixed(3)) };
  }
  legReports.push(report);
  console.log(`LEG ${JSON.stringify(report)}`);
  if (!arrived) break;
}
const wallS = (Date.now() - startAll) / 1000;
const last = await sample();
await browser.close();
await site.close();

fs.writeFileSync(samplesFile, samples.map((s) => JSON.stringify(s)).join('\n') + '\n');

// The state against the layout's waters, sample by sample, as the node cases hold it.
const faults = [];
let wet = 0; let dry = 0; let edge = 0; let steppedIn = 0; let deepest = 0; let wadeTicks = 0; let wadeM = 0; let fastest = 0;
const stood = [];
for (const [i, s] of samples.entries()) {
  if (stood[stood.length - 1] !== s.at) stood.push(s.at);
  const w = waterAt(s.x, s.z);
  const under = w ? w.levelY - s.y : 0;
  const q = samples[i - 1];
  const wq = q ? waterAt(q.x, q.z) : null;
  const wasWet = !!q && !!wq && wq.levelY - q.y > EPS;
  const wasDry = !q || !wq || wq.levelY - q.y < -EPS;
  if (w && under > EPS) {
    wet += 1; deepest = Math.max(deepest, s.depthM);
    if (s.waterYM === null || Math.abs(s.waterYM - w.levelY) > EPS) faults.push(`tick ${s.tick}: feet ${under.toFixed(3)} m under ${w.name}, and the state's waterYM is ${s.waterYM}`);
    else if (Math.abs(s.depthM - under) > EPS) faults.push(`tick ${s.tick}: depthM ${s.depthM} where the feet are ${under} m under the level`);
    // The gait is of the tick's beginning (tests/scenes/room-water.ts: he wades where the tick began in water), so the
    // sample of the tick in which he steps down into the water may still say "walk": it is held only where the
    // sample before it was in water too.
    if (wasWet && !['wade', 'still'].includes(s.gait)) faults.push(`tick ${s.tick}: gait "${s.gait}" in water ${under.toFixed(3)} m deep, and in water at the sample before`);
    if (!wasWet && !['wade', 'still'].includes(s.gait)) steppedIn += 1;
  } else if (!w || under < -EPS) {
    dry += 1;
    if (s.waterYM !== null) faults.push(`tick ${s.tick}: no water of the layout at ${s.x.toFixed(2)}, ${s.y.toFixed(2)}, ${s.z.toFixed(2)}, and the state's waterYM is ${s.waterYM}`);
    if (wasDry && s.gait === 'wade') faults.push(`tick ${s.tick}: gait "wade" in the dry, and dry at the sample before`);
  } else edge += 1;
  const p = samples[i - 1];
  if (p && s.tick > p.tick && p.depthM >= FULL + EPS && s.depthM >= FULL + EPS) {
    const m = Math.hypot(s.x - p.x, s.z - p.z); const ticks = s.tick - p.tick;
    const mps = m / ticks * HZ;
    if (mps > WADE + 1e-4) faults.push(`tick ${p.tick} to ${s.tick}: ${mps.toFixed(3)} m/s in water ${p.depthM.toFixed(2)} m deep, over the wade speed ${WADE}`);
    if (p.gait === 'wade' && s.gait === 'wade') { wadeTicks += ticks; wadeM += m; fastest = Math.max(fastest, mps); }
  }
  if (s.setBack !== null) faults.push(`tick ${s.tick}: set back (${JSON.stringify(s.setBack).slice(0, 80)})`);
}
const allArrived = legReports.length === route.legs.length && legReports.every((r) => r.arrived);
const headOk = legReports.every((r) => !r.head || (r.head.under !== null && r.head.back === r.head.before));
console.log(`WATERS (layout): ${JSON.stringify(waters)}`);
console.log(`SAMPLES: ${samples.length} read states, ticks ${samples[0].tick} to ${last.tick}, in ${wallS.toFixed(0)} s of wall time (${((last.tick - samples[0].tick) / wallS).toFixed(2)} ticks a second); file ${samplesFile.split('/').pop()}`);
console.log(`WET AND DRY: ${wet} samples under a layout water's level, ${dry} dry, ${edge} on the level or the reach's edge; deepest ${deepest.toFixed(4)} m; ${steppedIn} wet samples of a tick that began dry still with the dry gait`);
console.log(`WADING: ${wadeTicks} ticks between samples both waded at ${FULL} m or deeper, ${wadeM.toFixed(2)} m, mean ${(wadeTicks ? wadeM / wadeTicks * HZ : 0).toFixed(3)} m/s, fastest ${fastest.toFixed(3)} m/s (wade speed ${WADE})`);
console.log(`TABLE: ${stood.join(' -> ')}`);
console.log(`STAND-IN: ${JSON.stringify([...new Set(samples.map((s) => s.standIn))])}; page errors: ${pageErrors.length}${pageErrors.length ? ` ${JSON.stringify(pageErrors.slice(0, 3))}` : ''}`);
console.log(`LEGS: ${legReports.filter((r) => r.arrived).length} of ${route.legs.length} arrived; head: ${headOk ? 'as the case says, or not asked' : 'NOT as the case says'}`);
console.log(`FAULTS: ${faults.length}`);
for (const f of faults.slice(0, 25)) console.log(`  ${f}`);
const ok = allArrived && headOk && faults.length === 0 && pageErrors.length === 0 && held;
console.log(`RESULT: ${ok ? 'holds' : 'does NOT hold'}`);
process.exit(ok ? 0 : 1);
