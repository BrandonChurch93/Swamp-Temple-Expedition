import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..', '..', '..');
const { module } = await runnerImport(resolve(here, 'mercymap.ts'), { root, configFile: false });
const out = module.run(root);
writeFileSync(resolve(here, 'mercymap.json'), JSON.stringify(out, null, 1));

