// n4596: the scratch's own config. Nothing of the worktree's is changed; the tests' reporter that removes test builds is not named here.
import { defineConfig } from 'vitest/config';
export default defineConfig({
  root: '/home/user/workspace/n4596-scratch',
  cacheDir: '/home/user/workspace/n4596-scratch/.vite-cache',
  test: { include: ['*.test.mjs'], environment: 'node', passWithNoTests: false },
});
