// A site of the tests' own (tests/world/texels-truth.test.mjs): small scenes of known sizes, drawn by the pass of
// the `texels` view itself (src/world/texels.ts). Nothing here ships: `npm run build` never holds it.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({ root: here, base: './', build: { target: 'es2022' } });
