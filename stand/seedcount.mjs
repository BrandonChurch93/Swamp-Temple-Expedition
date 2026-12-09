// A measure, no part of the build (n3411 point 4, i): how many values are taken from each stream of the seed, counted
// at the begin of every state of the table, through the whole take. Every stream of src/core/random.ts is counted by
// its name (the 16 it takes when it is made are left out). Usage: node seedcount.mjs OUT.json  (from the tree's root)
import { resolve } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
mkdirSync(resolve(root, 'out/work'), { recursive: true });
const entry = resolve(root, 'out/work/seedcount-entry.ts');
writeFileSync(entry, `
import { Stream } from '../../src/core/random.ts';
import { worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
export function run(root: string) {
  const counts: Record<string, number> = {};
  const proto = Stream.prototype as unknown as { uint32: () => number };
  const was = proto.uint32;
  proto.uint32 = function (this: { name: string }) { counts[this.name] = (counts[this.name] ?? 0) + 1; return was.call(this); };
  const world = worldOf(root);
  const begins: { tick: number; at: string; counts: Record<string, number> }[] = [];
  let at: string | null = null;
  const snap = () => Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v - 16]));
  const made = perform(world, 'whole', world.sources.config.seed, (w0, inputs, state) => {
    const now = state.walker.table.at;
    if (now !== at) { at = now; begins.push({ tick: state.tick, at: now, counts: snap() }); }
  });
  proto.uint32 = was;
  return { begins, end: snap() };
}
`);
const mod = (await runnerImport(entry, { root, configFile: false })).module;
const got = mod.run(root);
writeFileSync(process.argv[2], JSON.stringify(got));
const sum = (c) => Object.values(c).reduce((a, b) => a + b, 0);
console.log(`${got.begins.length} begins; streams ${Object.keys(got.end).length}; values taken to the end ${sum(got.end)}`);
process.exit(0);
