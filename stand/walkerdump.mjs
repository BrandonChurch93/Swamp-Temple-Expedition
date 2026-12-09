// A measure, no part of the build (n3411 point 4, ii): from the tick at which the table goes to STATE, for N ticks,
// the whole walker of the state as JSON, one line a tick, and beside it the performer's own plain numbers (its
// fields that are numbers, strings or true/false), under "performer". Usage: node walkerdump.mjs STATE N OUT.jsonl
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts');
const world = node.worldOf(root); const [STATE, N, OUT] = [process.argv[2], Number(process.argv[3]), process.argv[4]];
let into = null; const out = []; let P = null;
const plain = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => ['number', 'string', 'boolean'].includes(typeof v)));
take.perform(world, 'whole', world.sources.config.seed, (was, inputs, state) => {
  if (into === null && was.walker.table.at !== STATE && state.walker.table.at === STATE) into = state.tick;
  if (into === null || state.tick >= into + N) return;
  out.push(JSON.stringify({ tick: state.tick, into: state.tick - into, walker: state.walker, inputs, performer: P ? plain(P) : null }));
}, (p) => { P = p; });
writeFileSync(OUT, out.join('\n') + '\n'); console.log(`the table goes to ${STATE} at tick ${into}; ${out.length} ticks written to ${OUT}`);
process.exit(0);
