// node tools/shots/ticks.mjs <folder outside the tree>: the fourth reading, one whole take tick by tick (ticks.ndjson, events.json, rest.json). Text only; in no gate.
import { createWriteStream, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const { module } = await runnerImport(resolve(here, 'entry4.ts'), { root, configFile: false, cacheDir: resolve(out, 'vite-cache') });
const w = createWriteStream(resolve(out, 'ticks.ndjson'));
const t0 = Date.now();
const got = module.playProof(root, (text) => { w.write(text + '\n'); });
await new Promise((done) => w.end(done));
writeFileSync(resolve(out, 'events.json'), JSON.stringify(got.events));
writeFileSync(resolve(out, 'rest.json'), JSON.stringify({ ticks: got.ticks, told: got.told, lines: got.lines, setBacks: got.setBacks, report: got.report }));
console.log(`ticks ${got.ticks}, events ${got.events.length}, set-backs ${got.setBacks}, state text ${got.size} letters, played in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
for (const line of got.lines) console.log(line);
