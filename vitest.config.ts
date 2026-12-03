// The test runner (kit/05-ARCHITECTURE.md, Tests). Tests never wait on wall time.
//
// Two pools (a trial, the lead's word of 3:50 PM MT, Dec 3, 2026). The test files that start a browser run in a pool of
// their own, one at a time, after the rest: a page drawn in software takes most of a build machine's cores by itself,
// and two or three at once ran each other into their bounds. Which files those are is read from the files' own text
// by tools/lib/test-pools.mjs; no name is listed here. Every test file is in one pool and in one only.
import { defineConfig } from 'vitest/config';
import { testGlobs, testPools } from './tools/lib/test-pools.mjs';

const EXCLUDE = ['planning/**', 'node_modules/**', 'dist/**', 'out/**', '.tools/**', 'audio/**'];
const SHARED = { environment: 'node' as const, testTimeout: 120000 };
const { browser } = testPools();

export default defineConfig({
  test: {
    passWithNoTests: false,
    projects: [
      { test: { ...SHARED, name: 'rest', include: testGlobs(), exclude: [...EXCLUDE, ...browser] } },
      // No pool is made of no file: a tree without a browser test runs as one pool.
      ...(browser.length > 0 ? [{ test: { ...SHARED, name: 'browser', include: browser, exclude: EXCLUDE, maxWorkers: 1 } }] : []),
    ],
  },
});
