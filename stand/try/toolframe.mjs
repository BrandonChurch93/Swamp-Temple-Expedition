// A measure, no part of the build, nothing drawn (n3413, the try): the tool in a hand of his (the grip's box and the
// blade's box, as points, as src/perform/whole.test.ts lays them: `toolPoints`) against his frame, at every tick from
// FROM to TO: at how many ticks a point of it is inside his frame, and how far up his frame it reaches (y; -1 is the
// lower edge). Usage: node toolframe.mjs FROM TO   (from the tree's root)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const view = await imp('src/perform/view.ts'); const geo = await imp('src/walk/geometry.ts');
const world = node.worldOf(root); const cfg = world.sources.config; const FROM = Number(process.argv[2]); const TO = Number(process.argv[3]);
const build = cfg.hands.build; const a = build.macheteGripM[2] / 2;
const boxes = [[-a, a, build.macheteGripM[0] / 2, build.macheteGripM[1] / 2], [a, a + build.macheteBladeM[2], build.macheteBladeM[0] / 2, build.macheteBladeM[1] / 2]];
const toolPoints = (hand) => { const out = []; for (const [from, to, hx, hy] of boxes) for (let k = 0; k <= 8; k += 1) for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const d = geo.turnedBy([sx * hx, sy * hy, -(from + ((to - from) * k) / 8)], hand.q); out.push([hand.p[0] + d[0], hand.p[1] + d[1], hand.p[2] + d[2]]); } return out; };
const inside = (f) => f.ahead && Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;
const rows = [];
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  if (state.tick < FROM || state.tick > TO) return;
  const w = state.walker; const slot = state.slots.hands ?? Object.values(state.slots).find((s) => s && s.hands);
  const name = slot ? Object.keys(slot.hands).find((h) => slot.hands[h].holds === 'machete') : undefined;
  if (name === undefined) { rows.push({ tick: state.tick, none: true }); return; }
  const f = toolPoints(w.hands[name]).map((p) => view.framed(world, w.head, p));
  const ins = f.filter(inside);
  rows.push({ tick: state.tick, at: w.table.at, up: w.head.p[1] - w.feet[1], n: ins.length, of: f.length, top: ins.length ? Math.max(...ins.map((g) => g.y)) : null, xs: ins.length ? [Math.min(...ins.map((g) => g.x)), Math.max(...ins.map((g) => g.x))] : null, hand: w.hands[name].p[1] - w.feet[1] });
});
const held = rows.filter((r) => !r.none); const seen = held.filter((r) => r.n > 0);
console.log(`tree ${root}; ticks ${FROM} to ${TO}: the tool is in a hand at ${held.length}; a point of it inside his frame at ${seen.length}`);
const runs = []; for (const r of seen) { const last = runs[runs.length - 1]; if (last && last[last.length - 1].tick === r.tick - 1) last.push(r); else runs.push([r]); }
for (const run of runs) {
  const most = run.reduce((m, r) => (r.top > m.top ? r : m), run[0]);
  console.log(`  ticks ${run[0].tick} to ${run[run.length - 1].tick} (${run.length}) in ${run[0].at}${run[run.length - 1].at !== run[0].at ? ' to ' + run[run.length - 1].at : ''}: eyes ${Math.min(...run.map((r) => r.up)).toFixed(2)} to ${Math.max(...run.map((r) => r.up)).toFixed(2)} m over his feet; points inside ${Math.min(...run.map((r) => r.n))} to ${Math.max(...run.map((r) => r.n))} of ${run[0].of}; it reaches up to y ${most.top.toFixed(2)} at tick ${most.tick} (x ${most.xs[0].toFixed(2)} to ${most.xs[1].toFixed(2)}); the hand ${Math.min(...run.map((r) => r.hand)).toFixed(2)} to ${Math.max(...run.map((r) => r.hand)).toFixed(2)} m over his feet`);
}
process.exit(0);
