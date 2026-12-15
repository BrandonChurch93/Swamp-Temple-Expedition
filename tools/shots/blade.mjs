// node tools/shots/blade.mjs <folder outside the tree>: the third reading (blade.json: the swings, the light, the alligator's place every 10 ticks). Text only; in no gate.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const { module } = await runnerImport(resolve(here, 'entry3.ts'), { root, configFile: false, cacheDir: resolve(out, 'vite-cache') });
const got = module.playBlade(root);
writeFileSync(resolve(out, 'blade.json'), JSON.stringify(got));
console.log(`ticks ${got.ticks}, swings ${got.swings.length}, light rows ${got.light.length}`);
