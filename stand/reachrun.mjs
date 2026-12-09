// A measure, no part of the build (n3389, proofs c and f): about the tick at which the table goes to the reading's
// state, and through the reading: his feet, his eyes, each hand's place, how far each hand is from the middle of his
// body seen from above (performer.build.armReachM), from the thing he reads and from the reach of its act; and from
// his eyes to the thing: metres and degrees under the straight-ahead. Usage: node reachrun.mjs STATE  (env TREE)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const geo = await imp('src/walk/geometry.ts');
const world = node.worldOf(root); const cfg = world.sources.config; const STATE = process.argv[2];
// The thing and its reach, found in the layout by the words of the state's own row.
const hits = []; const walkJ = (o, path) => { if (Array.isArray(o)) o.forEach((v, i) => walkJ(v, `${path}[${i}]`)); else if (o && typeof o === 'object') { const text = `${o.id ?? ''} ${o.name ?? ''}`; if (/journal/i.test(text) && (o.shape || o.centre || o.p || o.size)) hits.push([path, o]); for (const [k, v] of Object.entries(o)) walkJ(v, `${path}.${k}`); } };
walkJ(world.sources.layout, 'layout'); walkJ(world.table, 'table');
for (const [path, o] of hits) console.log(`found ${path}: ${JSON.stringify(o).slice(0, 260)}`);
const shapes = hits.map(([path, o]) => [path, (o.shape && typeof o.shape === 'object' && o.shape.centre) ? o.shape : (o.centre && o.size ? { kind: 'box', centre: o.centre, size: o.size, turnYDeg: o.turn_y_deg ?? 0 } : null)]).filter(([, s]) => s);
const rows = []; let into = null;
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  const w = state.walker;
  if (was.walker.table.at !== STATE && w.table.at === STATE) into = state.tick;
  if (w.table.at !== STATE && into === null) { rows.length = Math.min(rows.length, 0); }
  if (into !== null && w.table.at !== STATE) return;
  const still = was.walker.feet.every((v, i) => v === w.feet[i]);
  rows.push({ tick: state.tick, at: w.table.at, still, feet: [...w.feet], head: [...w.head.p], q: [...w.head.q], main: [...w.hands.main.p], other: [...w.hands.other.p], sunk: w.sunkM || 0 });
  if (into === null && rows.length > 400) rows.shift();
});
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const d2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const line = (r) => `${r.tick} ${r.at} still ${r.still ? 1 : 0} feet ${r.feet.map((v) => v.toFixed(3)).join(',')} eyes ${r.head.map((v) => v.toFixed(3)).join(',')} sunk ${r.sunk.toFixed(4)} main ${r.main.map((v) => v.toFixed(3)).join(',')} (${d2(r.main, r.feet).toFixed(3)} m from the body's middle from above) other ${r.other.map((v) => v.toFixed(3)).join(',')} (${d2(r.other, r.feet).toFixed(3)})` + shapes.map(([path, s]) => ` | ${path.split('.').pop()}: main ${geo.gapTo(s, r.main[0], r.main[2]).toFixed(3)} other ${geo.gapTo(s, r.other[0], r.other[2]).toFixed(3)} m outside its plan; eyes to its middle ${d3(r.head, s.centre).toFixed(3)} m, ${(Math.atan2(r.head[1] - s.centre[1], d2(r.head, s.centre)) * 180 / Math.PI).toFixed(1)} deg under straight ahead; his feet ${geo.gapTo(s, r.feet[0], r.feet[2]).toFixed(3)} m outside its plan, ${d2(r.feet, s.centre).toFixed(3)} m from its middle from above`).join('');
console.log(`the table goes to ${STATE} at tick ${into}`);
const at = rows.findIndex((r) => r.tick === into);
for (const r of rows.slice(Math.max(0, at - 3), at + 2)) console.log(line(r));
const inState = rows.filter((r) => r.at === STATE); const stillIn = inState.filter((r) => r.still);
console.log(`in ${STATE}: ${inState.length} ticks, ${stillIn.length} with his feet still (${stillIn[0]?.tick} to ${stillIn[stillIn.length - 1]?.tick}); the middle tick of the still ones: ${stillIn[Math.floor(stillIn.length / 2)]?.tick}`);
const reach = Math.max(...inState.map((r) => Math.max(d2(r.main, r.feet), d2(r.other, r.feet))));
console.log(`the furthest a hand goes from the middle of his body, seen from above, in ${STATE}: ${reach.toFixed(3)} m (performer.build.armReachM ${cfg.performer.build.armReachM})`);
for (const r of stillIn.filter((_, i) => i % 120 === 0)) console.log(line(r));
console.log('the middle tick: ' + line(stillIn[Math.floor(stillIn.length / 2)]));
process.exit(0);
