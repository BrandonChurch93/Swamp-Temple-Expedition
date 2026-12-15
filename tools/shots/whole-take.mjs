// node tools/shots/whole-take.mjs <folder outside the tree>: plays the performer's whole take by the tree's own way
// (vite's runnerImport, as src/perform/run-perform.mjs does) and writes what it saw into the folder given, outside the tree.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const { module } = await runnerImport(resolve(here, 'entry.ts'), { root, configFile: false, cacheDir: resolve(out, 'vite-cache') });
const t0 = Date.now();
const got = module.playWhole(root);
writeFileSync(resolve(out, 'rows.json'), JSON.stringify(got.rows));
writeFileSync(resolve(out, 'events.json'), JSON.stringify(got.events));
writeFileSync(resolve(out, 'rest.json'), JSON.stringify({ known: got.known, stood: got.stood, told: got.told, lines: got.lines, areas: got.areas, frames: got.frames, seed: got.seed, preset: got.preset, ticks: got.ticks, slotNames: got.slotNames, tickSeconds: got.tickSeconds, lastSlots: got.lastSlots, reportKeys: Object.keys(got.report) }));
console.log(`whole take: name ${got.known.wholeTake}, seed ${got.seed}, preset ${got.preset}, ticks ${got.ticks}, last tick ${got.rows[got.rows.length - 1].t}, frames ${got.frames}, events ${got.events.length}, played in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
for (const line of got.lines) console.log(line);
console.log(JSON.stringify(got.told).slice(0, 600));
