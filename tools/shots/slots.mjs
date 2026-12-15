// node tools/shots/slots.mjs <folder outside the tree>: the second reading (heads.json, slot-<name>.ndjson). Text only; in no gate.
import { createWriteStream, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
const { module } = await runnerImport(resolve(here, 'entry2.ts'), { root, configFile: false, cacheDir: resolve(out, 'vite-cache') });
const got = module.playSlots(root);
writeFileSync(resolve(out, 'heads.json'), JSON.stringify(got.heads));
const by = {};
for (const c of got.changes) (by[c.slot] ??= []).push([c.t, c.v]);
for (const [k, v] of Object.entries(by)) { const w = createWriteStream(resolve(out, `slot-${k}.ndjson`)); for (const row of v) w.write(JSON.stringify(row) + '\n'); w.end(); }
console.log(`ticks ${got.ticks}, changes ${got.changes.length}: ` + Object.entries(by).map(([k, v]) => `${k} ${v.length}`).join(', '));
