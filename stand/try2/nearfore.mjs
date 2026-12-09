// A forecast by the frame's geometry, no part of the build, nothing drawn (n3414, point 2, before the second try): at
// every tick from FROM to TO, how far back toward his body (against the facing his hands hang by: half way between
// his body's and his head's) the hand that holds the tool would have to stand for no point of the tool (the grip's box
// and the blade's box, as src/perform/whole.test.ts lays them) to be inside his frame; the hand's turn as recorded.
// Usage: node nearfore.mjs FROM TO OUT.tsv   (from the tree's root)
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
const OUT = process.argv[4]; const fs = await import('node:fs');
const flat = (v) => { const d = Math.hypot(v[0], v[2]) || 1; return [v[0] / d, v[2] / d]; };
const rows = [];
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  if (state.tick < FROM || state.tick > TO) return;
  const w = state.walker; const slot = state.slots.hands ?? Object.values(state.slots).find((s) => s && s.hands);
  const name = slot ? Object.keys(slot.hands).find((h) => slot.hands[h].holds === 'machete') : undefined;
  if (name === undefined) return;
  const hf = flat(geo.turnedBy([0, 0, -1], w.head.q)); const rf = geo.turned(0, -1, w.rig.yawDeg); const f = flat([hf[0] + rf[0], 0, hf[1] + rf[1]]);
  const fwd = geo.turnedBy([0, 0, -1], w.head.q); const pitch = (Math.asin(Math.max(-1, Math.min(1, fwd[1]))) * 180) / Math.PI;
  const count = (b) => toolPoints({ p: [w.hands[name].p[0] - f[0] * b, w.hands[name].p[1], w.hands[name].p[2] - f[1] * b], q: w.hands[name].q }).map((p) => view.framed(world, w.head, p)).filter(inside).length;
  let need = 0; while (need < 0.6 && count(need) > 0) need += 0.005;
  // And by lowering alone:
  const countLow = (b) => toolPoints({ p: [w.hands[name].p[0], w.hands[name].p[1] - b, w.hands[name].p[2]], q: w.hands[name].q }).map((p) => view.framed(world, w.head, p)).filter(inside).length;
  let low = 0; while (low < 0.6 && countLow(low) > 0) low += 0.005;
  rows.push([state.tick, w.table.at, pitch.toFixed(2), (w.head.p[1] - w.feet[1]).toFixed(3), (w.hands[name].p[1] - w.feet[1]).toFixed(3), count(0), need.toFixed(3), low.toFixed(3), (hf[0] * rf[0] + hf[1] * rf[1]).toFixed(3)]);
});
fs.writeFileSync(OUT, rows.map((r) => r.join('\t')).join('\n') + '\n');
const most = rows.reduce((m, r) => (Number(r[6]) > Number(m[6]) ? r : m), rows[0]); const mostLow = rows.reduce((m, r) => (Number(r[7]) > Number(m[7]) ? r : m), rows[0]);
console.log(`ticks ${rows[0][0]} to ${rows[rows.length - 1][0]} (${rows.length}); in frame as it stands at ${rows.filter((r) => r[5] > 0).length}; the most taken back that is needed: ${most[6]} m at tick ${most[0]}; by lowering alone: ${mostLow[7]} m at tick ${mostLow[0]}`);
process.exit(0);
