// Which lines of the register on disk differ from what the lists give now. Writes nothing into the tree.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(process.argv[2]);
process.chdir(root);
const { readConfig } = await import(resolve(root, 'tools/lib/config.mjs'));
const { readParts } = await import(resolve(root, 'tools/lib/parts-run.mjs'));
const got = readParts(readConfig());
writeFileSync(process.argv[3], got.text);
console.log('same', got.same, 'bytes now', got.text.length);
