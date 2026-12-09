// A measure, no part of the build, nothing drawn (towards n3389 proof h, by code only): at every tick of the reading's
// stand, where the top of the journal (the layout's box) falls in his frame: its middle (x across, y up; 1 is the edge),
// the share of 63 points spread evenly over its top that lie inside the frame, and the top's size in the frame (the
// share of the frame's area that the four corners span). Nothing in front of it is counted: this is the frame's
// geometry alone, not a count of px. Usage: node readframe.mjs   (run from the tree's root, or env TREE)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const view = await imp('src/perform/view.ts');
const world = node.worldOf(root); const cfg = world.sources.config; const STATE = 'sideroom.read';
let J = null; const find = (o) => { if (Array.isArray(o)) o.forEach(find); else if (o && typeof o === 'object') { if (o.name === 'Journal on the raised slab') J = o; else Object.values(o).forEach(find); } };
find(world.sources.layout);
const top = J.centre[1] + J.size[1] / 2; const pts = [];
for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) pts.push([J.centre[0] + (i / 8 - 0.5) * J.size[0], top, J.centre[2] + (k / 6 - 0.5) * J.size[2]]);
const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [J.centre[0] + a * J.size[0] / 2, top, J.centre[2] + b * J.size[2] / 2]);
const rows = []; let into = null; let out = null;
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  const w = state.walker; const at = w.table.at;
  if (was.walker.table.at !== STATE && at === STATE) into = state.tick;
  if (into !== null && out === null && at !== STATE) out = state.tick;
  if (into === null || out !== null) return;
  const inside = (f) => f.ahead && Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;
  const mid = view.framed(world, w.head, [J.centre[0], top, J.centre[2]]);
  const share = pts.filter((p) => inside(view.framed(world, w.head, p))).length / pts.length;
  const c = corners.map((p) => view.framed(world, w.head, p)); let area = 0;
  for (let i = 0; i < 4; i++) { const a = c[i]; const b = c[(i + 1) % 4]; area += a.x * b.y - b.x * a.y; }
  rows.push({ tick: state.tick, still: was.walker.feet.every((v, i) => v === w.feet[i]), feet: w.feet.map((v) => v.toFixed(3)).join(','), up: w.head.p[1] - w.feet[1], mid, share, area: c.every((f) => f.ahead) ? Math.abs(area) / 8 : NaN });
});
const first = rows[0].feet; const stand = rows.filter((r) => r.feet === first);
console.log(`the journal's top by the layout: middle ${J.centre[0]},${top},${J.centre[2]}, ${J.size[0]} by ${J.size[2]} m; the reading's stand: feet ${first}, ticks ${stand[0].tick} to ${stand[stand.length - 1].tick} (${stand.length})`);
const say = (name, rs) => {
  if (rs.length === 0) return; const n = (g) => rs.filter(g).length; const mean = (g) => rs.reduce((a, r) => a + g(r), 0) / rs.length;
  console.log(`${name}: ${rs.length} ticks (${rs[0].tick} to ${rs[rs.length - 1].tick}); its middle inside the frame at ${n((r) => r.mid.ahead && Math.abs(r.mid.x) <= 1 && Math.abs(r.mid.y) <= 1)} ticks; all 63 points inside at ${n((r) => r.share === 1)}, none inside at ${n((r) => r.share === 0)}; mean share inside ${mean((r) => r.share).toFixed(3)}; its middle's y in the frame ${Math.min(...rs.map((r) => r.mid.y)).toFixed(2)} to ${Math.max(...rs.map((r) => r.mid.y)).toFixed(2)} (mean ${mean((r) => r.mid.y).toFixed(2)})`);
};
say('bent down (eyes under 1.3 m over his feet)', stand.filter((r) => r.up < 1.3)); say('upright', stand.filter((r) => r.up >= 1.3)); say('the whole stand', stand);
const m = stand[Math.floor(stand.length / 2)];
console.log(`the stand's middle tick ${m.tick}: its middle at x ${m.mid.x.toFixed(3)}, y ${m.mid.y.toFixed(3)} of his frame; ${Math.round(m.share * 63)} of 63 points inside; the top spans ${(m.area * 100).toFixed(2)} percent of the frame's area (all of it, inside or not)`);
for (const r of stand.filter((_, i) => i % 60 === 0)) console.log(`T ${r.tick} eyes ${r.up.toFixed(2)} m over his feet; middle x ${r.mid.x.toFixed(2)} y ${r.mid.y.toFixed(2)}; inside ${Math.round(r.share * 63)}/63; spans ${(r.area * 100).toFixed(2)}%`);
process.exit(0);
