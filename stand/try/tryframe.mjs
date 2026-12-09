// A measure, no part of the build, nothing drawn (n3413, points 3 (i) to (iii), by code only): at every tick of the
// reading's stand: his head's tilt (from the head's own turn), where the journal's top falls in his frame (as
// readframe.mjs), and whether the middle of the layout's skeleton and the place of his own feet lie inside his frame.
// With env ADD=<deg> the same frame's geometry is worked again with the head tilted that much further down at the
// bent-down ticks (a forecast on the same take, nothing performed anew). Usage: node tryframe.mjs  (from the tree's root)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const view = await imp('src/perform/view.ts');
const world = node.worldOf(root); const cfg = world.sources.config; const STATE = 'sideroom.read';
const byName = {}; const find = (o) => { if (Array.isArray(o)) o.forEach(find); else if (o && typeof o === 'object') { if (typeof o.name === 'string' && o.centre && o.size) byName[o.name] = o; Object.values(o).forEach(find); } };
find(world.sources.layout);
const J = byName['Journal on the raised slab']; const S = byName['Skeleton sitting against the back wall'];
const top = J.centre[1] + J.size[1] / 2; const pts = [];
for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) pts.push([J.centre[0] + (i / 8 - 0.5) * J.size[0], top, J.centre[2] + (k / 6 - 0.5) * J.size[2]]);
const pitchOf = (q) => { const [x, y, z, w] = q; return Math.asin(Math.max(-1, Math.min(1, -(2 * (y * z - w * x))))) * 180 / Math.PI; };
const tilt = (q, deg) => { const h = (deg * Math.PI) / 360; const [ax, ay, az, aw] = q; const [bx, bw] = [Math.sin(h), Math.cos(h)]; return [aw * bx + ax * bw, ay * bw + az * bx, az * bw - ay * bx, aw * bw - ax * bx]; };
const ADD = Number(process.env.ADD || 0);
const rows = []; let into = null; let out = null; let side = null; let atMost = 0; let lowest = 0; const max = cfg.performer.build.headMaxPitchDeg;
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  const w = state.walker; const at = w.table.at; const pitch = pitchOf(w.head.q);
  if (side === null && at.startsWith('sideroom')) side = state.tick;
  if (side === null) { if (pitch <= -(max - 0.05)) atMost += 1; lowest = Math.min(lowest, pitch); }
  if (was.walker.table.at !== STATE && at === STATE) into = state.tick;
  if (into !== null && out === null && at !== STATE) out = state.tick;
  if (into === null || out !== null) return;
  rows.push({ tick: state.tick, feet: w.feet.slice(), key: w.feet.map((v) => v.toFixed(3)).join(','), up: w.head.p[1] - w.feet[1], pitch, p: w.head.p.slice(), q: w.head.q.slice() });
});
const inside = (f) => f.ahead && Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;
const first = rows[0].key; const stand = rows.filter((r) => r.key === first);
for (const r of stand) {
  const head = { p: r.p, q: ADD !== 0 && r.up < 1.3 ? tilt(r.q, -ADD) : r.q };
  r.used = pitchOf(head.q);
  r.mid = view.framed(world, head, [J.centre[0], top, J.centre[2]]);
  r.share = pts.filter((p) => inside(view.framed(world, head, p))).length / pts.length;
  r.skel = view.framed(world, head, S.centre); r.foot = view.framed(world, head, r.feet);
}
console.log(`tree ${root}; ${ADD !== 0 ? `FORECAST: the head tilted ${ADD} deg further down at the bent-down ticks of this take` : 'as performed'}`);
console.log(`performer.build.headMaxPitchDeg ${max}; before the side room (ticks 0 to ${side - 1}): ${atMost} ticks with his head within 0.05 deg of ${max} down, lowest tilt ${lowest.toFixed(2)} deg`);
console.log(`the reading's stand: feet ${first}, ticks ${stand[0].tick} to ${stand[stand.length - 1].tick} (${stand.length}); the skeleton's middle by the layout ${S.centre.join(',')}`);
const say = (name, rs) => {
  if (rs.length === 0) return; const n = (g) => rs.filter(g).length; const mean = (g) => rs.reduce((a, r) => a + g(r), 0) / rs.length; const lo = (g) => Math.min(...rs.map(g)); const hi = (g) => Math.max(...rs.map(g));
  console.log(`${name}: ${rs.length} ticks (${rs[0].tick} to ${rs[rs.length - 1].tick}), middle tick ${rs[Math.floor(rs.length / 2)].tick}`);
  console.log(`  head's tilt ${lo((r) => r.used).toFixed(2)} to ${hi((r) => r.used).toFixed(2)} deg (mean ${mean((r) => r.used).toFixed(2)}); within 0.05 deg of ${max} down or lower at ${n((r) => r.used <= -(max - 0.05))} ticks`);
  console.log(`  the journal: its middle inside the frame at ${n((r) => inside(r.mid))} of ${rs.length} ticks; mean share of the 63 points inside ${mean((r) => r.share).toFixed(3)}; its middle's y ${lo((r) => r.mid.y).toFixed(2)} to ${hi((r) => r.mid.y).toFixed(2)} (mean ${mean((r) => r.mid.y).toFixed(3)}), x mean ${mean((r) => r.mid.x).toFixed(3)}`);
  console.log(`  the skeleton's middle inside the frame at ${n((r) => inside(r.skel))} of ${rs.length} ticks (ahead of his eyes at ${n((r) => r.skel.ahead)}; its x ${lo((r) => r.skel.x).toFixed(2)} to ${hi((r) => r.skel.x).toFixed(2)}, y ${lo((r) => r.skel.y).toFixed(2)} to ${hi((r) => r.skel.y).toFixed(2)}); the place of his own feet inside at ${n((r) => inside(r.foot))} of ${rs.length} ticks (its y ${lo((r) => r.foot.y).toFixed(2)} to ${hi((r) => r.foot.y).toFixed(2)}; ahead of his eyes at ${n((r) => r.foot.ahead)})`);
};
say('bent down (eyes under 1.3 m over his feet)', stand.filter((r) => r.up < 1.3)); say('upright', stand.filter((r) => r.up >= 1.3)); say('the whole stand', stand);
for (const add of (process.env.ADDS || '').split(',').filter(Boolean).map(Number)) {
  const bent = stand.filter((r) => r.up < 1.3);
  for (const r of bent) { const head = { p: r.p, q: tilt(r.q, -add) }; r.used = pitchOf(head.q); r.mid = view.framed(world, head, [J.centre[0], top, J.centre[2]]); r.share = pts.filter((p) => inside(view.framed(world, head, p))).length / pts.length; r.skel = view.framed(world, head, S.centre); r.foot = view.framed(world, head, r.feet); }
  say(`FORECAST on this take, the head ${add} deg further down, bent down`, bent);
}
process.exit(0);
