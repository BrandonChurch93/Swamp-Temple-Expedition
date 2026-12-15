// node tools/shots/measures.mjs <ticks folder> <blade folder>: the rows of cut/SHOTS.md on the wake (m1.2), the lantern (m3.2),
// the log (m5.1), the hall (m6.1) and the end (m9.4, end.1), measured on one take's ticks. The first folder is the one
// tools/shots/ticks.mjs wrote, the second the one tools/shots/blade.mjs wrote. Run from the repository's root. Text only; in no gate.
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const pick = async (file, lo, hi) => { const rows = []; for await (const l of createInterface({ input: createReadStream(file) })) { if (!l) continue; const t = +l.slice(5, l.indexOf(',')); if (t < lo) continue; if (t > hi) break; rows.push(JSON.parse(l)); } return rows; };
const dir = resolve(process.argv[2]);
const bladeDir = resolve(process.argv[3]);
const f = dir + '/ticks.ndjson';
const D = 180 / Math.PI;
const fwd = (q) => { const [x, y, z, w] = q; return [-2 * (x * z + w * y), 2 * (w * x - y * z), 2 * (x * x + y * y) - 1]; };
const yawPitch = (v) => [Math.atan2(-v[0], -v[2]) * D, Math.asin(Math.max(-1, Math.min(1, v[1] / Math.hypot(...v)))) * D];
const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))) * D;
const wrap = (d) => ((d % 360) + 540) % 360 - 180;
// row 15
{ const b = JSON.parse(readFileSync(resolve(bladeDir, 'blade.json'), 'utf8')); const g = new Map(b.gators.map((x) => [x.t, x])); const rows = await pick(f, 1, 600); let least = [999, 0]; let within = 0; let first = null, last = null;
  for (const r of rows) { const an = g.get(r.t - r.t % 10); if (r.t > 390 || !an || !an.at[0] || an.deep[0] >= 0.6499) continue; const d = an.at[0].map((v, i) => v - r.hp[i]); const a = ang(fwd(r.hq), d); if (a < least[0]) least = [a, r.t]; if (a <= 10) { within++; if (first === null) first = r.t; last = r.t; } }
  let rig = [0, 0]; const start = rows[118].yaw; for (const r of rows) { const d = r.yaw - start; if (Math.abs(d) > Math.abs(rig[0])) rig = [d, r.t]; }
  console.log(`row 15 (m1.2): least angle of the head to the animal, ticks 1 to 390 (animal read every 10 ticks): ${least[0].toFixed(1)} degrees at tick ${least[1]}; ticks within 10 degrees: ${within} (${first} to ${last}); the rig's furthest turn from its heading at tick 119: ${rig[0].toFixed(1)} degrees at tick ${rig[1]}; rig at 600: ${rows[599].yaw.toFixed(2)}`); }
// row 17
{ const rows = await pick(f, 4620, 5287); const ys = rows.map((r) => r.ho[1]); const lo = Math.min(...ys), hi = Math.max(...ys); const low = rows.filter((r) => r.ho[1] <= lo + 0.02); const at = rows.map((r) => r.hd.at[1]); const notUp = rows.filter((r) => !r.hd.up);
  const under = rows.map((r) => r.hp[1] - r.ho[1]);
  console.log(`row 17 (m3.2): the lantern hand (other), world y over ticks 4620 to 5287: ${lo.toFixed(2)} to ${hi.toFixed(2)}; within 2 cm of its lowest on ${low.length} ticks (${low[0].t} to ${low[low.length - 1].t}); the light's place y ${Math.min(...at).toFixed(2)} to ${Math.max(...at).toFixed(2)}; hand under the eyes ${Math.min(...under).toFixed(2)} to ${Math.max(...under).toFixed(2)} m; ticks the state counts the light as not held up: ${notUp.length}${notUp.length ? ` (${notUp[0].t} to ${notUp[notUp.length - 1].t})` : ''}`); }
// row 26
{ const rows = await pick(f, 14095, 14430); const eye = rows[60].hp; const { module } = await runnerImport(resolve(here, 'logs.ts'), { root, configFile: false, logLevel: 'error' });
  const got = module.logs(root, 14095, 14430, 1, eye); const head = got[0]; const per = new Map(got.slice(1).map((x) => [x.t, x.logs]));
  const near = per.get(14139).map((l, i) => [l.far, i]).sort((a, b) => a[0] - b[0])[0][1];
  let most = [0, 0], least = [999, 0], lo = [999, 0], hi = [-999, 0]; let within8 = 0, n = 0; const offs = [];
  for (const r of rows) { const l = per.get(r.t)[near]; const [hy, hp] = yawPitch(fwd(r.hq)); const off = Math.hypot(wrap(hy - l.yaw), hp - l.pitch); const rel = wrap(hy - r.yaw); if (r.t >= 14139 && r.t <= 14261) { n++; offs.push(off); if (off < least[0]) least = [off, r.t]; if (off > most[0]) most = [off, r.t]; if (rel < lo[0]) lo = [rel, r.t]; if (rel > hi[0]) hi = [rel, r.t]; } }
  const logYaw = rows.filter((r) => r.t >= 14139 && r.t <= 14261).map((r) => wrap(per.get(r.t)[near].yaw - r.yaw));
  const all = rows.map((r) => Math.abs(wrap(yawPitch(fwd(r.hq))[0] - r.yaw)));
  console.log(`row 26 (m5.1): nearest log ${near} (of ${head.logs.length}), ${per.get(14139)[near].far} m off; ticks 14139 to 14261: the head's turn in the body's frame goes from ${lo[0].toFixed(1)} (tick ${lo[1]}) to ${hi[0].toFixed(1)} (tick ${hi[1]}) degrees; the log's heading in the body's frame goes from ${Math.min(...logYaw).toFixed(1)} to ${Math.max(...logYaw).toFixed(1)}; the head is off the log's middle by ${least[0].toFixed(1)} (tick ${least[1]}) to ${most[0].toFixed(1)} (tick ${most[1]}) degrees, ticks within 10 degrees ${offs.filter((o) => o <= 10).length} of ${n}; the head's furthest turn from straight ahead over 14095 to 14430: ${Math.max(...all).toFixed(1)}`); }
// row 28
{ const rows = await pick(f, 16018, 16406); const p = (r) => yawPitch(fwd(r.hq))[1]; const walk = rows.filter((r) => r.t <= 16162).map(p); const stand = rows.filter((r) => r.t >= 16295); const sp = stand.map(p); const top = stand[sp.indexOf(Math.max(...sp))];
  console.log(`row 28 (m6.1): pitch on the walk in, ticks 16018 to 16162: ${Math.min(...walk).toFixed(1)} to ${Math.max(...walk).toFixed(1)} (minus is down); at the stand, ticks 16295 to 16406: ${Math.min(...sp).toFixed(1)} to ${Math.max(...sp).toFixed(1)}, highest at tick ${top.t}; ticks above level at the stand: ${sp.filter((v) => v > 0).length}`); }
// row 31
{ const rows = await pick(f, 41161, 99999); const last = rows[rows.length - 1].t; const rel = rows.map((r) => [wrap(yawPitch(fwd(r.hq))[0] - r.yaw), yawPitch(fwd(r.hq))[1]]); const tail = rows.filter((r) => r.t > 41394);
  const span = (list, k) => `${Math.min(...list.map((x) => x[k])).toFixed(1)} to ${Math.max(...list.map((x) => x[k])).toFixed(1)}`;
  console.log(`row 31 (end.1): the take's last tick ${last}; ticks after 41161: ${last - 41161}; head in the body's frame over them: yaw ${span(rel, 0)}, pitch ${span(rel, 1)}; rig yaw ${Math.min(...rows.map((r) => r.yaw)).toFixed(1)} to ${Math.max(...rows.map((r) => r.yaw)).toFixed(1)}; new ticks ${tail.length}${tail.length ? `, the boat goes ${Math.hypot(tail[tail.length - 1].feet[0] - rows[233].feet[0], tail[tail.length - 1].feet[2] - rows[233].feet[2]).toFixed(2)} m in them, main hand y ${Math.min(...tail.map((r) => r.ihm[1])).toFixed(3)} to ${Math.max(...tail.map((r) => r.ihm[1])).toFixed(3)}` : ''}`); }
