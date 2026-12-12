// SCRATCH: the particles' cost number. Seconds a frame at a tier and a size, in the world, at a preset or along a
// take, with the scratch switch ?ptest=<mode>:<count>:<times> of the scratch build. Numbers only: no picture is
// written, kept or opened.
// Use, inside a tree: node ../scratch/ptest-measure.mjs <label> <tier> <WxH> <preset or take file> <frames a,b,c> <ptest> [<ptest> ...]
import { readFileSync, appendFileSync, existsSync, copyFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const lib = (name) => import(pathToFileURL(resolve(process.cwd(), 'tools', 'lib', name)).href);
const { openShowcase, loadTake, drawFrame } = await lib('capture.mjs');
const { readConfig } = await lib('config.mjs');
const [label, tier, size, place, framesText, ...modes] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const frames = framesText.split(',').map(Number);
const config = readConfig();
// A take file is read by the page itself from the built site (a copy beside index.html), so that neither node nor
// the page holds a second copy of it: this machine has no memory to spare (the first try thrashed, 76 MB left).
const fromFile = place.endsWith('.json');
if (fromFile && !existsSync(resolve(process.cwd(), 'dist', 'ptest-take.json'))) copyFileSync(place, resolve(process.cwd(), 'dist', 'ptest-take.json'));
const theTake = fromFile ? null : { preset: place, seed: config.seed, inputs: [], frames: Math.max(...frames) + 1 };
const availMb = () => Math.round(Number(/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1]) / 1024);
let least = availMb();
let open = null;
const watch = setInterval(() => { const mb = availMb(); least = Math.min(least, mb); if (mb < 300) { console.log(`STOPPED: ${mb} MB of memory left, under 300`); (open ? open.close() : Promise.resolve()).finally(() => process.exit(3)); } }, 3000);
const out = resolve(process.cwd(), '..', 'ptest', `${label}.jsonl`);
for (const mode of modes) {
  const query = { scene: 'world', ...(mode === 'main' ? {} : { ptest: mode }) };
  const began = Date.now();
  const session = await openShowcase({ mode: 'capture', width, height, tier, query });
  open = session;
  try {
    const loaded = fromFile ? await session.page.evaluate(async () => { const file = await (await fetch('ptest-take.json')).json(); return window.showcase.loadTake(file.take ?? file); }) : await loadTake(session, theTake);
    const rows = [];
    for (const f of frames) {
      const got = await drawFrame(session, f);
      const said = await session.page.evaluate(() => { const s = window.showcase; const i = s.info(); const st = s.state(); const find = (o, k, d = 0) => { if (!o || typeof o !== 'object' || d > 6) return undefined; if (k in o) return o[k]; for (const v of Object.values(o)) { const r = find(v, k, d + 1); if (r !== undefined) return r; } return undefined; }; return { tick: st.tick, inAir: find(i, 'particlesInTheAir') ?? null, rig: st.walker && st.walker.rig ? st.walker.rig.p.map((v) => Math.round(v * 100) / 100) : null, yaw: st.walker && st.walker.rig ? Math.round(st.walker.rig.yawDeg) : null, fault: st.fault ? JSON.stringify(st.fault).slice(0, 200) : null }; });
      rows.push({ frame: f, seconds: Math.round(got.seconds * 1000) / 1000, pageDraw: got.pageDrawSeconds === null ? null : Math.round(got.pageDrawSeconds * 1000) / 1000, sha: got.pixelSha256.slice(0, 12), ...said });
      rows[rows.length - 1].availMb = availMb(); rows[rows.length - 1].leastMb = least;
      console.log(mode, tier, size, JSON.stringify(rows[rows.length - 1]));
    }
    const line = { label, mode, tier, size, place, loadSeconds: Math.round((Date.now() - began) / 100) / 10, handled: loaded && loaded.inputsHandled, rows };
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  } catch (e) {
    console.log(mode, tier, size, 'FAILED', String(e && e.message ? e.message : e).slice(0, 600));
  } finally {
    await session.close(); open = null;
  }
}
clearInterval(watch);
