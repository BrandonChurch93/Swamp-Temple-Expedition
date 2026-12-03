// Writes the copy of the walk's table that a person can read: node src/walk/write-copy.mjs
// The table is TypeScript, so it is loaded through Vite's own runner; nothing is drawn and no page is opened.
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { module } = await runnerImport(resolve(root, 'src/walk/copy-node.ts'), { root, configFile: false });
const text = module.makeCopy(root);
writeFileSync(resolve(root, module.COPY_FILE), text);
console.log(`${module.COPY_FILE}: ${text.split('\n').length} lines written.`);
