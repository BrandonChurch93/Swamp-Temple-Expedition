// A measure, no part of the build (n3386, proof a): the tick at which the table comes to each of its states through the
// whole take, the feet there, and the end state's text. Usage: node statesrun.mjs OUT.json   (env TREE)
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts');
const world = node.worldOf(root);
const rows = []; let at = null; let last = null; const sha = (s) => createHash('sha256').update(s).digest('hex');
const each = [];
take.perform(world, 'whole', world.sources.config.seed, (w0, inputs, state) => {
  const w = state.walker;
  if (w.table.at !== at) { at = w.table.at; rows.push({ tick: state.tick, at, feet: w.feet.map((v) => Number(v.toFixed(4))) }); }
  const { tick, ...rest } = state; const bare = JSON.stringify(rest);
  each.push({ tick: state.tick, at: w.table.at, feet: [...w.feet], head: [...w.head.p], sunk: w.sunkM || 0, sha: sha(bare).slice(0, 16) });
  last = state;
});
const { tick, ...rest } = last;
writeFileSync(process.argv[2], JSON.stringify({ ticks: each.length, endTick: last.tick, endAt: last.walker.table.at, endSha: sha(JSON.stringify(rest)), endTable: JSON.stringify(last.walker.table), rows, each }));
console.log(`ticks ${each.length}; ends at tick ${last.tick} in ${last.walker.table.at}; end state without its tick sha256 ${sha(JSON.stringify(rest))}; states ${rows.length}`);
process.exit(0);
