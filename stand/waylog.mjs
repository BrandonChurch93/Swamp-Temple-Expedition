// A measure, no part of the build (n3404, point 3): his own record of the looks he begins on the way
// (`Performer.wayLooks.log`: kind, the tick it begins, the tick he lets it go) between two ticks of the whole take,
// each with the table's state and his feet at its first tick.
// Usage: node waylog.mjs FROM TO OUT.json   (env TREE)
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts');
const world = node.worldOf(root); const FROM = Number(process.argv[2]), TO = Number(process.argv[3]);
const at = new Map();
const run = take.perform(world, 'whole', world.sources.config.seed, (was, inputs, state) => {
  if (state.tick >= FROM && state.tick <= TO) at.set(state.tick, { at: state.walker.table.at, feet: state.walker.feet.map((v) => Number(v.toFixed(2))) });
});
const log = (run.performer.wayLooks?.log ?? []).filter((l) => l.tick >= FROM && l.tick <= TO).map((l) => ({ ...l, ticks: l.until - l.tick, ...(at.get(l.tick) ?? {}) }));
writeFileSync(process.argv[4], JSON.stringify(log));
for (const l of log) console.log(`${l.kind.padEnd(8)} ${l.tick}-${l.until} (${String(l.ticks).padStart(3)}) ${l.at} (${(l.feet ?? []).join(',')})`);
process.exit(0);
