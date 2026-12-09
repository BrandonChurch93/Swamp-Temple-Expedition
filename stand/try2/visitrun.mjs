// A measure, no part of the build, nothing drawn (n3414, point 4, by code only): over the whole visit of the side
// room (from the first tick of its first event to the last tick of its last: every tick at which the table stands in
// a state of that unit), at how many ticks the middle of the layout's skeleton is inside his frame, the longest
// unbroken run, and the same for each state. And over the whole take: how far down his head tilts outside the side
// room's bend and reading (n3414, point 3, the added test's own number). Usage: node visitrun.mjs  (from the tree's root)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const view = await imp('src/perform/view.ts');
const world = node.worldOf(root); const cfg = world.sources.config;
const byName = {}; const find = (o) => { if (Array.isArray(o)) o.forEach(find); else if (o && typeof o === 'object') { if (typeof o.name === 'string' && o.centre && o.size) byName[o.name] = o; Object.values(o).forEach(find); } };
find(world.sources.layout);
const S = byName['Skeleton sitting against the back wall'];
const pitchOf = (q) => { const [x, y, z, w] = q; return Math.asin(Math.max(-1, Math.min(1, -(2 * (y * z - w * x))))) * 180 / Math.PI; };
const inside = (f) => f.ahead && Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;
const rows = []; const max = cfg.performer.build.headMaxPitchDeg; let total = 0; const low = []; let lowest = 0; let lowestAt = -1;
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  const w = state.walker; const at = w.table.at; const pitch = pitchOf(w.head.q); total += 1;
  if (pitch < -max - 1e-6) low.push([state.tick, at, pitch]);
  if (!at.startsWith('sideroom.') && pitch < lowest) { lowest = pitch; lowestAt = state.tick; }
  if (!at.startsWith('sideroom.')) return;
  const f = view.framed(world, w.head, S.centre);
  rows.push({ tick: state.tick, at, in: inside(f), x: f.x, y: f.y, still: was.walker.feet[0] === w.feet[0] && was.walker.feet[2] === w.feet[2] });
});
const runsOf = (list) => { const runs = []; for (const r of list) { const last = runs[runs.length - 1]; if (last && last[1] === r.tick - 1) last[1] = r.tick; else runs.push([r.tick, r.tick]); } return runs; };
const seen = rows.filter((r) => r.in); const runs = runsOf(seen); const longest = runs.reduce((m, r) => (r[1] - r[0] > m[1] - m[0] ? r : m), [0, -1]);
console.log(`tree ${root}; the take ${total} ticks`);
console.log(`the skeleton's middle (${S.centre.join(', ')}): the visit is ticks ${rows[0].tick} to ${rows[rows.length - 1].tick} (${rows.length}); inside his frame at ${seen.length}, in ${runs.length} unbroken runs; the longest ${longest[1] - longest[0] + 1} ticks (${longest[0]} to ${longest[1]}); with his feet still ${seen.filter((r) => r.still).length} of them`);
const states = [...new Set(rows.map((r) => r.at))];
for (const s of states) { const here = rows.filter((r) => r.at === s); const ins = here.filter((r) => r.in); const rr = runsOf(ins); const lg = rr.reduce((m, r) => (r[1] - r[0] > m[1] - m[0] ? r : m), [0, -1]); console.log(`  ${s}: ticks ${here[0].tick} to ${here[here.length - 1].tick} (${here.length}); inside at ${ins.length}; the longest run ${lg[1] - lg[0] + 1}${ins.length ? ` (${lg[0]} to ${lg[1]})` : ''}`); }
console.log(`the runs: ${runs.map((r) => `${r[0]}-${r[1]}`).join(' ')}`);
const lowRuns = []; for (const r of low) { const last = lowRuns[lowRuns.length - 1]; if (last && last.to === r[0] - 1) { last.to = r[0]; last.most = Math.min(last.most, r[2]); last.ats.add(r[1]); } else lowRuns.push({ from: r[0], to: r[0], most: r[2], ats: new Set([r[1]]) }); }
console.log(`his head tilted further down than performer.build.headMaxPitchDeg (${max}): at ${low.length} ticks of the take: ${lowRuns.map((r) => `${r.from}-${r.to} (${[...r.ats].join(', ')}; to ${r.most.toFixed(2)})`).join(' ')}`);
console.log(`outside the side room the furthest down his head tilts: ${lowest.toFixed(6)} at tick ${lowestAt}`);
process.exit(0);
