// A reader's own runner (n3581 pt 1): one file, where git ignores it; it changes nothing.
import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';
export default defineConfig({ root: resolve(__dirname, '../../..'), test: { include: [process.env.READER ?? 'out/work/wave-moves/moves.test.ts'], exclude: ['node_modules/**'], environment: 'node', testTimeout: 120000 } });
