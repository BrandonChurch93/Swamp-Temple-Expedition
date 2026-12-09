// A measure, no part of the build (n3404, point 3): every tick between two ticks of the whole take, raw: the table's
// state, his feet, how far they moved, his head's turn and tilt, its height, the sunk amount, and the inputs as given.
// Usage: node tickrun.mjs FROM TO OUT.jsonl   (env TREE)
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts');
const world = node.worldOf(root); const FROM = Number(process.argv[2]), TO = Number(process.argv[3]);
const yawOf = (q) => Math.atan2(2 * (q[3] * q[1] + q[0] * q[2]), 1 - 2 * (q[1] * q[1] + q[0] * q[0])) * 180 / Math.PI;
const pitchOf = (q) => Math.asin(Math.max(-1, Math.min(1, 2 * (q[3] * q[0] - q[1] * q[2])))) * 180 / Math.PI;
const rows = [];
take.perform(world, 'whole', world.sources.config.seed, (was, inputs, state) => {
  if (state.tick < FROM || state.tick > TO) return;
  const w = state.walker;
  const moved = Math.hypot(w.feet[0] - was.walker.feet[0], w.feet[2] - was.walker.feet[2]);
  rows.push(JSON.stringify({ tick: state.tick, at: w.table.at, feet: w.feet.map((v) => Number(v.toFixed(4))), moved: Number(moved.toFixed(5)), yaw: Number(yawOf(w.head.q).toFixed(2)), pitch: Number(pitchOf(w.head.q).toFixed(2)), headY: Number(w.head.p[1].toFixed(4)), sunk: Number((w.sunkM || 0).toFixed(4)), inputs }));
});
writeFileSync(process.argv[4], rows.join('\n') + '\n');
console.log(`${rows.length} ticks between ${FROM} and ${TO}`);
process.exit(0);
