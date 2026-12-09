// A measure, no part of the build (n3411 point 2): the whole take, one line a tick: the tick, the table's state, the
// height of his eyes (head.p[1]), the height of his feet, and a sum of his pose (feet, head, hands, rig, sunk amount).
// Usage: node poserun.mjs OUT.tsv   (run from the tree's root, or env TREE)
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts');
const world = node.worldOf(root); const out = [];
take.perform(world, 'whole', world.sources.config.seed, (was, inputs, state) => {
  const w = state.walker;
  const sum = createHash('sha1').update(JSON.stringify([w.feet, w.head, w.hands, w.rig, w.sunkM ?? 0])).digest('hex').slice(0, 16);
  out.push(`${state.tick}\t${w.table.at}\t${w.head.p[1]}\t${w.feet[1]}\t${sum}`);
});
writeFileSync(process.argv[2], out.join('\n') + '\n'); console.log(`${out.length} ticks written to ${process.argv[2]}`);
process.exit(0);
