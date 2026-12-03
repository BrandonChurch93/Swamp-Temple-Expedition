// The types hold (tsconfig.json: src, tests, the two config files). This is what makes a read of a key
// that the page's cut of the config lacks a failure before the page is ever opened: PageConfig has no
// open keys (src/core/page-config.ts), so such a read does not type-check.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';

describe('the types', () => {
  it('hold across src/, tests/ and the config files: tsc --noEmit ends 0', () => {
    const run = spawnSync(process.execPath, [rootPath('node_modules', 'typescript', 'bin', 'tsc'), '--noEmit', '-p', '.'], { cwd: ROOT, encoding: 'utf8' });
    expect(`${run.stdout}${run.stderr}`.trim()).toBe('');
    expect(run.status).toBe(0);
  });
});
