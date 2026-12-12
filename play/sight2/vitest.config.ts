// A scratch runner for out/work/near/sight (n4242): by code only, no draw, no page.
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['out/work/near/sight/*.test.ts'], environment: 'node', testTimeout: 300000 } });
