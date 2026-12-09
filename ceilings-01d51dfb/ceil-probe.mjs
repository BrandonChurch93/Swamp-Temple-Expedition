import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve('.');
const { module } = await runnerImport(resolve(root, 'out/work/ceil-probe.ts'), { root, configFile: false });
console.log(JSON.stringify(module.probe(root), null, 0));
