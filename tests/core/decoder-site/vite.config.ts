// A site of the tests' own that ships a decoder as a file (three.js's basis transcoder, by its address), built
// with the plugins of the real site: tests/core/site.test.mjs reads the notices it writes (addendum 005, rule 12).
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type UserConfig } from 'vite';
import base from '../../../vite.config.ts';

const here = dirname(fileURLToPath(import.meta.url));
const real = base as UserConfig;

export default defineConfig({ ...real, root: here, build: { ...real.build } });
