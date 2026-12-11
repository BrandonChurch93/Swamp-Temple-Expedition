// Loads TypeScript modules of a checkout through that checkout's own Vite runner (as src/walk/write-copy.mjs does).
// Nothing is drawn, no page is opened, no file is written by this helper.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export async function loader(root) {
  const vite = await import(pathToFileURL(resolve(root, 'node_modules/vite/dist/node/index.js')).href);
  return async (file) => (await vite.runnerImport(resolve(root, file), { root, configFile: false })).module;
}
