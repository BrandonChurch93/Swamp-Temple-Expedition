// The runner's own file (vitest.config.ts): the test files that open a page of the whole world stand in a
// project of their own and run one after another (the deputy's note n3066; parts/reports/n3066-page-files.md).
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import runner, { pageFiles } from '../../vitest.config.ts';
import { rootPath } from '../../tools/lib/config.mjs';

const projects = runner.test.projects.map((project) => project.test);
const named = (name) => projects.find((project) => project.name === name);

describe('the runner keeps the files that open a page of the whole world apart', () => {
  it('names only test files that are there, each once', () => {
    expect(pageFiles.length).toBeGreaterThan(0);
    expect(new Set(pageFiles).size).toBe(pageFiles.length);
    for (const file of pageFiles) {
      expect(file, `${file} is no test file`).toMatch(/^(src|tests)\/.+\.test\.(ts|mjs)$/);
      expect(existsSync(rootPath(...file.split('/'))), `${file} is named in vitest.config.ts and is not there`).toBe(true);
    }
  });

  it('runs them one after another in a project of their own, and every other file in the other project', () => {
    expect(projects.map((project) => project.name).sort()).toEqual(['others', 'pages']);
    expect(named('pages').include).toEqual(pageFiles);
    expect(named('pages').fileParallelism).toBe(false);
    expect(named('pages').exclude).toEqual(runner.test.exclude);
    expect(named('others').include).toEqual(runner.test.include);
    expect(named('others').exclude).toEqual([...runner.test.exclude, ...pageFiles]);
    expect(named('others').fileParallelism).toBeUndefined();
  });

  it('gives both projects the bound of one test that the whole runner has', () => {
    for (const project of projects) {
      expect(project.testTimeout).toBe(runner.test.testTimeout);
      expect(project.environment).toBe(runner.test.environment);
      expect(project.passWithNoTests).toBe(runner.test.passWithNoTests);
    }
  });
});
