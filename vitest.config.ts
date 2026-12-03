// The test runner (kit/05-ARCHITECTURE.md, Tests). Tests never wait on wall time.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.{ts,mjs}'],
    exclude: ['planning/**', 'node_modules/**', 'dist/**', 'out/**', '.tools/**', 'audio/**'],
    environment: 'node',
    testTimeout: 120000,
    passWithNoTests: false,
  },
});
