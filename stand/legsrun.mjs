// A measure, no part of the build (n3404, point 3): between two ticks of the whole take, his way cut into legs (his
// feet move) and stands (his feet stand still; a stand shorter than 5 ticks inside a leg is the leg's): each with its
// ticks, the table's state, where it begins and ends, the way's length, and for a stand how far his head turns.
// Usage: node legsrun.mjs FROM TO OUT.json   (env TREE)
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts');
const world = node.worldOf(root); const FROM = Number(process.argv[2]), TO = Number(process.argv[3]);
const yawOf = (q) => Math.atan2(2 * (q[3] * q[1] + q[0] * q[2]), 1 - 2 * (q[1] * q[1] + q[0] * q[0])) * 180 / Math.PI;
const pitchOf = (q) => Math.asin(Math.max(-1, Math.min(1, 2 * (q[3] * q[0] - q[1] * q[2])))) * 180 / Math.PI;
const ticks = [];
take.perform(world, 'whole', world.sources.config.seed, (was, inputs, state) => {
  if (state.tick < FROM || state.tick > TO) return;
  const w = state.walker;
  const moved = Math.hypot(w.feet[0] - was.walker.feet[0], w.feet[1] - was.walker.feet[1], w.feet[2] - was.walker.feet[2]);
  ticks.push({ tick: state.tick, at: w.table.at, feet: [...w.feet], moved, yaw: yawOf(w.head.q), pitch: pitchOf(w.head.q), headY: w.head.p[1], sunk: w.sunkM || 0, run: inputs.move?.run === true || inputs.run === true, fwd: inputs.move?.forward ?? 0 });
});
// Runs: still or moving; a short stand inside a leg is folded into it.
let runs = [];
for (const t of ticks) { const kind = t.moved > 0 ? 'leg' : 'stand'; const last = runs[runs.length - 1]; if (last && last.kind === kind) last.rows.push(t); else runs.push({ kind, rows: [t] }); }
const folded = [];
for (const r of runs) { const last = folded[folded.length - 1]; if (last && (r.kind === last.kind || (r.kind === 'stand' && r.rows.length < 5 && last.kind === 'leg'))) last.rows.push(...r.rows); else folded.push({ kind: r.kind, rows: [...r.rows] }); }
const out = folded.map((r) => { const a = r.rows[0], b = r.rows[r.rows.length - 1]; const ys = r.rows.map((t) => t.yaw), ps = r.rows.map((t) => t.pitch);
  return { kind: r.kind, from: a.tick, to: b.tick, ticks: r.rows.length, at: a.at, atEnd: b.at, begin: a.feet.map((v) => Number(v.toFixed(3))), end: b.feet.map((v) => Number(v.toFixed(3))), wayM: Number(r.rows.reduce((s, t) => s + t.moved, 0).toFixed(3)), yaw: [Number(Math.min(...ys).toFixed(1)), Number(Math.max(...ys).toFixed(1))], pitch: [Number(Math.min(...ps).toFixed(1)), Number(Math.max(...ps).toFixed(1))], headY: [Number(Math.min(...r.rows.map((t) => t.headY)).toFixed(3)), Number(Math.max(...r.rows.map((t) => t.headY)).toFixed(3))], sunkMost: Number(Math.max(...r.rows.map((t) => t.sunk)).toFixed(4)), sunkTicks: r.rows.filter((t) => t.sunk > 0).length, runTicks: r.rows.filter((t) => t.run).length }; });
writeFileSync(process.argv[4], JSON.stringify(out));
console.log(`${out.length} legs and stands between ticks ${FROM} and ${TO}`);
process.exit(0);
