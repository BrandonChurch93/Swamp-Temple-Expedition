// A measure, no part of the build (n3386 proof c, n3389 proof f): through the reading's state of the table (and the 300
// ticks before it): the words that show, by tick; where his feet rest; from his eyes to the journal's middle in metres,
// in degrees under straight ahead and in degrees off the line of his look; each hand's least distance to the journal's
// box (in space, and seen from above) with its tick; and how far the journal lies from the middle of his body.
// Usage: node readproof.mjs   (run from the tree's root, or env TREE)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const step = await imp('src/walk/step.ts');
const world = node.worldOf(root); const cfg = world.sources.config; const STATE = 'sideroom.read';
let J = null; const find = (o) => { if (Array.isArray(o)) o.forEach(find); else if (o && typeof o === 'object') { if (o.name === 'Journal on the raised slab') J = o; else Object.values(o).forEach(find); } };
find(world.sources.layout);
console.log(`the journal by the layout: centre ${J.centre.join(',')} size ${J.size.join(',')}; performer.build.armReachM ${cfg.performer.build.armReachM}`);
const boxGap = (p) => Math.hypot(...[0, 1, 2].map((i) => Math.max(0, Math.abs(p[i] - J.centre[i]) - J.size[i] / 2)));
const planGap = (p) => Math.hypot(...[0, 2].map((i) => Math.max(0, Math.abs(p[i] - J.centre[i]) - J.size[i] / 2)));
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const d2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const rows = []; let into = null; let out = null; let shown = null;
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  const w = state.walker; const at = w.table.at;
  if (was.walker.table.at !== STATE && at === STATE) into = state.tick;
  if (into !== null && out === null && at !== STATE) out = state.tick;
  if (out !== null) return;
  const [x, y, z, ww] = w.head.q; const f = [-(2 * (x * z + ww * y)), -(2 * (y * z - ww * x)), -(1 - 2 * (x * x + y * y))];
  const to = [0, 1, 2].map((i) => J.centre[i] - w.head.p[i]); const far = Math.hypot(...to);
  const off = Math.acos(Math.max(-1, Math.min(1, (f[0] * to[0] + f[1] * to[1] + f[2] * to[2]) / far))) * 180 / Math.PI;
  rows.push({ tick: state.tick, at, still: was.walker.feet.every((v, i) => v === w.feet[i]), feet: [...w.feet], eyes: [...w.head.p], far, under: Math.atan2(-to[1], Math.hypot(to[0], to[2])) * 180 / Math.PI, off,
    main: [...w.hands.main.p], other: [...w.hands.other.p], words: step.messagesShowing(world.table, w.table).join(',') });
  if (into === null && rows.length > 300) rows.shift();
});
console.log(`the table goes to ${STATE} at tick ${into} and leaves it at tick ${out}`);
for (const r of rows) if (r.words !== shown) { console.log(`WORDS from tick ${r.tick} (${r.at}): [${r.words}]`); shown = r.words; }
const inS = rows.filter((r) => r.at === STATE); const f3 = (v) => v.map((n) => n.toFixed(3)).join(',');
// Runs of ticks in the state with his feet at one place (to the mm).
const runs = []; for (const r of inS) { const k = f3(r.feet); const last = runs[runs.length - 1]; if (last && last.k === k) last.rows.push(r); else runs.push({ k, rows: [r] }); }
for (const run of runs.filter((u) => u.rows.length > 10)) {
  const rs = run.rows; const mm = (g) => `${Math.min(...rs.map(g)).toFixed(3)} to ${Math.max(...rs.map(g)).toFixed(3)}`;
  console.log(`AT feet ${run.k}: ticks ${rs[0].tick} to ${rs[rs.length - 1].tick} (${rs.length}); the journal's middle ${d2(rs[0].feet, J.centre).toFixed(3)} m from the middle of his body seen from above, its plan ${planGap(rs[0].feet).toFixed(3)} m from it`);
  for (const [name, part] of [['bent down (eyes under 1.3 m over his feet)', rs.filter((r) => r.eyes[1] - r.feet[1] < 1.3)], ['upright', rs.filter((r) => r.eyes[1] - r.feet[1] >= 1.3)]]) {
    if (part.length === 0) continue; const m2 = (g) => `${Math.min(...part.map(g)).toFixed(3)} to ${Math.max(...part.map(g)).toFixed(3)}`;
    const mid = part[Math.floor(part.length / 2)];
    console.log(`  ${name}: ${part.length} ticks (${part[0].tick} to ${part[part.length - 1].tick}); eyes to the journal's middle ${m2((r) => r.far)} m; ${m2((r) => r.under)} deg under straight ahead; ${m2((r) => r.off)} deg off the line of his look; at its middle tick ${mid.tick}: ${mid.far.toFixed(3)} m, ${mid.under.toFixed(1)} deg under, ${mid.off.toFixed(1)} deg off, eyes ${f3(mid.eyes)}`);
  }
  for (const h of ['main', 'other']) {
    const best = rs.reduce((a, r) => (boxGap(r[h]) < boxGap(a[h]) ? r : a)); const bestP = rs.reduce((a, r) => (planGap(r[h]) < planGap(a[h]) ? r : a));
    console.log(`  hand ${h}: least to the journal's box ${boxGap(best[h]).toFixed(3)} m at tick ${best.tick} (hand ${f3(best[h])}, ${d2(best[h], best.feet).toFixed(3)} m from the middle of his body from above); least seen from above ${planGap(bestP[h]).toFixed(3)} m at tick ${bestP.tick} (hand's height ${bestP[h][1].toFixed(3)})`);
  }
}
const stillAll = inS.filter((r) => r.still); console.log(`in ${STATE}: ${inS.length} ticks, ${stillAll.length} with his feet still`);
process.exit(0);
