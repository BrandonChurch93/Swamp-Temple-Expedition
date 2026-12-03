// The build of the site for the tests of the page in a window: the site as it ships, with the light scene
// of the tests handed over where src/main.ts asks for the heavy test scene. The page, its style, its start
// and the whole engine are the shipped ones; only the stand-in scene differs. Used by tests/core/page.test.mjs.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeConfig, type Plugin } from 'vite';
import shipped from '../../../vite.config.ts';

const here = dirname(fileURLToPath(import.meta.url));
const main = resolve(here, '..', '..', '..', 'src', 'main.ts');

function lightScene(): Plugin {
  return {
    name: 'light-scene-for-tests',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === './testscene/index.ts' && importer && resolve(importer.split('?')[0]) === main) return resolve(here, 'light-scene.ts');
      return null;
    },
  };
}

export default mergeConfig(shipped, { plugins: [lightScene()] });
