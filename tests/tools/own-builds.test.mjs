// A test file's own builds of the site are removed when the file has ended, pass or fail, and a run fails where
// one still stands at its end (tools/lib/own-builds.mjs; the lead's mail of Dec 15, 2026, task B). This file
// fails where a file's folder would stay after it, where a folder would go that another test file names or that
// is no build of a test, where the end of the tests would pass over a build that stands, where vitest.config.ts
// does not name the two doors for both projects, and where two test files of the tree name one build folder.
// Every folder named here is a sample in a room of the test's own under the system's temporary folder: nothing
// is written under the tree's out/work/. The marks of a build are put together from parts, so that this file's
// own text is not read as a file that builds the site.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import runner, { ownBuilds } from '../../vitest.config.ts';
import { rootPath } from '../../tools/lib/config.mjs';
import { buildFoldersOf } from '../../tools/lib/test-builds.mjs';
import { PART_RUNS, REMOVE_MS, buildsAtTheEnd, buildsTheSite, endStep, keptForParts, ownBuildsOf, removeOwnBuilds, removeWhenEnded, testFilesOf } from '../../tools/lib/own-builds.mjs';

const made = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
const room = () => { const dir = mkdtempSync(join(tmpdir(), 'own-builds-')); made.push(dir); return dir; };

/** The two marks of a test file that builds the site, as such a file's text holds them. */
const MARKS = [`'--out${'Dir'}'`, `'vite${'.js'}'`];
/** The text of a made test file that names `folder` as rootPath has it; with `builds` it holds the marks too. */
const source = (folder, builds = true) => `const dir = rootPath('out', 'work', '${folder}', 'dist');\n${builds ? `const how = [${MARKS.join(', ')}];\n` : ''}`;
/** Writes a made test file into a room and gives its path. */
function file(root, path, text) {
  const full = join(root, ...path.split('/'));
  mkdirSync(join(full, '..'), { recursive: true });
  writeFileSync(full, text);
  return full;
}
/** Writes a made build into a room: a folder under out/work/ with a page in it. */
function build(root, folder) {
  mkdirSync(join(root, 'out', 'work', folder, 'dist'), { recursive: true });
  writeFileSync(join(root, 'out', 'work', folder, 'dist', 'index.html'), 'made');
}
const stands = (root, folder) => existsSync(join(root, 'out', 'work', folder));

describe('a test file\'s own builds', () => {
  it('are the folders its own text names, where the file builds the site', () => {
    const root = room();
    const a = file(root, 'tests/a.test.mjs', source('test-sample-own-a'));
    const b = file(root, 'tests/b.test.mjs', source('test-sample-own-b', false));
    expect(buildsTheSite(readFileSync(a, 'utf8'))).toBe(true);
    expect(buildsTheSite(readFileSync(b, 'utf8'))).toBe(false);
    expect(testFilesOf(root)).toEqual([a, b]);
    expect(ownBuildsOf(a, { root })).toEqual(['test-sample-own-a']);
    expect(ownBuildsOf(b, { root })).toEqual([]);
    expect(ownBuildsOf(join(root, 'tests', 'gone.test.mjs'), { root })).toEqual([]);
  });

  it('are never a folder that another test file names too', () => {
    const root = room();
    const a = file(root, 'tests/a.test.mjs', source('test-sample-own-a'));
    const c = file(root, 'src/c.test.ts', source('test-sample-own-a', false));
    expect(ownBuildsOf(a, { root })).toEqual([]);
    build(root, 'test-sample-own-a');
    expect(removeOwnBuilds(a, { root })).toEqual({ removed: [], kept: [] });
    expect(stands(root, 'test-sample-own-a')).toBe(true);
    rmSync(c);
    expect(ownBuildsOf(a, { root })).toEqual(['test-sample-own-a']);
  });

  it('go when their file has ended, and nothing else goes', () => {
    const root = room();
    const a = file(root, 'tests/a.test.mjs', source('test-sample-own-a'));
    const b = file(root, 'tests/b.test.mjs', source('test-sample-own-b'));
    const plain = file(root, 'tests/plain.test.mjs', source('test-sample-own-plain', false));
    for (const folder of ['test-sample-own-a', 'test-sample-own-b', 'test-sample-own-plain', 'hands']) build(root, folder);
    expect(removeOwnBuilds(a, { root })).toEqual({ removed: ['test-sample-own-a'], kept: [] });
    expect(stands(root, 'test-sample-own-a')).toBe(false);
    // The folder of a file that still runs, the folder of a file that builds no site, and a folder that is no test's own.
    for (const folder of ['test-sample-own-b', 'test-sample-own-plain', 'hands']) expect(stands(root, folder), folder).toBe(true);
    expect(removeOwnBuilds(plain, { root })).toEqual({ removed: [], kept: [] });
    expect(stands(root, 'test-sample-own-plain')).toBe(true);
    // A second time there is nothing left to remove, and that is no error.
    expect(removeOwnBuilds(a, { root })).toEqual({ removed: [], kept: [] });
    expect(removeOwnBuilds(b, { root })).toEqual({ removed: ['test-sample-own-b'], kept: [] });
  });

  it('take a closing step only where the file builds the site, and the step removes the folder', () => {
    const root = room();
    const a = file(root, 'tests/a.test.mjs', source('test-sample-own-a'));
    const plain = file(root, 'tests/plain.test.mjs', source('test-sample-own-plain', false));
    build(root, 'test-sample-own-a');
    const steps = [];
    const afterAllOf = (step, ms) => steps.push({ step, ms });
    expect(removeWhenEnded(afterAllOf, plain, { root })).toBe(false);
    expect(removeWhenEnded(afterAllOf, undefined, { root })).toBe(false);
    expect(steps).toEqual([]);
    expect(removeWhenEnded(afterAllOf, a, { root })).toBe(true);
    expect(steps.length).toBe(1);
    expect(steps[0].ms).toBe(REMOVE_MS);
    expect(stands(root, 'test-sample-own-a')).toBe(true);
    steps[0].step();
    expect(stands(root, 'test-sample-own-a')).toBe(false);
  });

  it('stay for a run of single parts of the one file that reads them again, and go with the whole file', () => {
    expect(PART_RUNS).toEqual({ 'tests/core/page.test.mjs': 'PAGE_PART' });
    const root = room();
    const page = file(root, 'tests/core/page.test.mjs', source('test-sample-own-page'));
    const other = file(root, 'tests/other.test.mjs', source('test-sample-own-other'));
    build(root, 'test-sample-own-page');
    build(root, 'test-sample-own-other');
    expect(keptForParts(page, { root, env: { PAGE_PART: 'world.ships' } })).toBe('PAGE_PART');
    expect(keptForParts(page, { root, env: { PAGE_PART: '  ' } })).toBe(null);
    expect(keptForParts(page, { root, env: {} })).toBe(null);
    expect(keptForParts(other, { root, env: { PAGE_PART: 'world.ships' } })).toBe(null);
    expect(removeOwnBuilds(page, { root, env: { PAGE_PART: 'world.ships' } })).toEqual({ removed: [], kept: ['test-sample-own-page'] });
    expect(stands(root, 'test-sample-own-page')).toBe(true);
    // The word keeps the folder of that one file only.
    expect(removeOwnBuilds(other, { root, env: { PAGE_PART: 'world.ships' } })).toEqual({ removed: ['test-sample-own-other'], kept: [] });
    expect(removeOwnBuilds(page, { root, env: {} })).toEqual({ removed: ['test-sample-own-page'], kept: [] });
    expect(stands(root, 'test-sample-own-page')).toBe(false);
  });
});

describe('the end of the tests', () => {
  it('names the build folder of an ended file that still stands, and of no other file', () => {
    const root = room();
    const a = file(root, 'tests/a.test.mjs', source('test-sample-own-a'));
    const b = file(root, 'tests/b.test.mjs', source('test-sample-own-b'));
    const page = file(root, 'tests/core/page.test.mjs', source('test-sample-own-page'));
    for (const folder of ['test-sample-own-a', 'test-sample-own-b', 'test-sample-own-page']) build(root, folder);
    expect(buildsAtTheEnd([], { root, env: {} })).toEqual({ standing: [], kept: [] });
    // b was not of the run: its folder is not this run's to answer for.
    expect(buildsAtTheEnd([a], { root, env: {} })).toEqual({ standing: [{ folder: 'out/work/test-sample-own-a', file: 'tests/a.test.mjs' }], kept: [] });
    expect(buildsAtTheEnd([a, b, page], { root, env: {} }).standing.map((row) => row.folder)).toEqual(['out/work/test-sample-own-a', 'out/work/test-sample-own-b', 'out/work/test-sample-own-page']);
    expect(buildsAtTheEnd([a, page], { root, env: { PAGE_PART: 'world.ships' } })).toEqual({
      standing: [{ folder: 'out/work/test-sample-own-a', file: 'tests/a.test.mjs' }],
      kept: [{ folder: 'out/work/test-sample-own-page', file: 'tests/core/page.test.mjs' }],
    });
    removeOwnBuilds(a, { root });
    expect(buildsAtTheEnd([a], { root, env: {} })).toEqual({ standing: [], kept: [] });
  });

  it('ends the run 1 and says which folder stands; it says nothing and changes nothing where none does', () => {
    const root = room();
    const a = file(root, 'tests/a.test.mjs', source('test-sample-own-a'));
    const b = file(root, 'tests/b.test.mjs', source('test-sample-own-b'));
    build(root, 'test-sample-own-a');
    build(root, 'test-sample-own-b');
    const modules = [{ moduleId: a, project: { name: 'pages' } }, { moduleId: b, project: { name: 'others' } }];
    const project = (name) => ({ name, vitest: { state: { getTestModules: () => modules } } });
    const lines = [];
    const was = { code: process.exitCode, log: console.log, error: console.error };
    const codes = {};
    console.log = (line) => lines.push(`log ${line}`);
    console.error = (line) => lines.push(`error ${line}`);
    try {
      process.exitCode = undefined;
      // Each project answers for its own files: the folder of the other project's file is not named here.
      const got = endStep(project('pages'), { root, env: {} })();
      codes.stands = process.exitCode;
      expect(got.standing).toEqual([{ folder: 'out/work/test-sample-own-a', file: 'tests/a.test.mjs' }]);
      process.exitCode = undefined;
      removeOwnBuilds(a, { root });
      endStep(project('pages'), { root, env: {} })();
      codes.gone = process.exitCode;
    } finally {
      process.exitCode = was.code; console.log = was.log; console.error = was.error;
    }
    expect(codes).toEqual({ stands: 1, gone: undefined });
    expect(lines).toEqual(['error own builds: NOT MET: the build folder of an ended test file still stands at the end of the tests: out/work/test-sample-own-a (tests/a.test.mjs)']);
  });

  /**
   * A made run through vitest itself, in a room: two small test files that write a made build into the room and
   * name it as a building file does. `doors` are the room's setup file and end step, which call the tree's own
   * with the room as their root.
   */
  function madeRun(files, { setup }) {
    const root = room();
    symlinkSync(rootPath('node_modules'), join(root, 'node_modules'), 'dir');
    const lib = JSON.stringify(rootPath('tools', 'lib', 'own-builds.mjs'));
    const here = JSON.stringify(root);
    writeFileSync(join(root, 'setup.mjs'), `import { afterAll, expect } from 'vitest';\nimport { removeWhenEnded } from ${lib};\nremoveWhenEnded(afterAll, expect.getState().testPath, { root: ${here}, env: {} });\n`);
    writeFileSync(join(root, 'end.mjs'), `import { endStep } from ${lib};\nexport default (project) => endStep(project, { root: ${here}, env: {} });\n`);
    writeFileSync(join(root, 'vitest.config.mjs'), `import { defineConfig } from 'vitest/config';\nexport default defineConfig({ test: { include: ['tests/*.test.mjs'], environment: 'node', ${setup ? `setupFiles: ['./setup.mjs'], ` : ''}globalSetup: ['./end.mjs'] } });\n`);
    for (const [name, stops] of files) {
      const folder = `test-sample-run-${name}`;
      file(root, `tests/${name}.test.mjs`, [
        `import { mkdirSync, writeFileSync } from 'node:fs';`,
        `import { afterAll, beforeAll, expect, it } from 'vitest';`,
        `const rootPath = (...parts) => parts.join('/');`,
        source(folder),
        `const dist = ${JSON.stringify(join(root, 'out', 'work', folder, 'dist'))};`,
        `beforeAll(() => { mkdirSync(dist, { recursive: true }); writeFileSync(dist + '/index.html', 'made'); ${stops ? `throw new Error('made: the build stopped');` : ''} });`,
        `afterAll(() => { writeFileSync(dist + '/closed.txt', 'the file\\'s own closing step ran while its folder stood'); });`,
        `it('reads its build', () => { expect(how.length).toBe(2); });`,
      ].join('\n'));
    }
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(VITEST|VITE_|NODE_ENV|TEST$|PAGE_PART)/.test(key)));
    let code = 0;
    let said = '';
    try {
      said = execFileSync(process.execPath, [rootPath('node_modules', 'vitest', 'vitest.mjs'), 'run', '--reporter=default'], { cwd: root, env: { ...env, NO_COLOR: '1' }, stdio: 'pipe', encoding: 'utf8' });
    } catch (error) {
      code = error.status; said = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    }
    return { root, code, said };
  }

  it('finds nothing after a real run in which a green file and a file that stopped before its cases have ended', () => {
    const run = madeRun([['green', false], ['stopped', true]], { setup: true });
    expect(run.said).toMatch(/made: the build stopped/);
    expect(run.said).toMatch(/1 failed \| 1 passed/);
    expect(run.code).toBe(1);
    expect(stands(run.root, 'test-sample-run-green')).toBe(false);
    expect(stands(run.root, 'test-sample-run-stopped')).toBe(false);
    expect(run.said).not.toMatch(/own builds/);
  }, 120000);

  it('ends a real run of one green file 0 where its folder went', () => {
    const run = madeRun([['green', false]], { setup: true });
    expect(run.said).toMatch(/1 passed/);
    expect(run.said).not.toMatch(/own builds/);
    expect(run.code).toBe(0);
    expect(stands(run.root, 'test-sample-run-green')).toBe(false);
  }, 120000);

  it('ends a real run of one green file 1 where its folder still stands, and names it', () => {
    const run = madeRun([['green', false]], { setup: false });
    expect(run.said).toMatch(/1 passed/);
    expect(run.said).not.toMatch(/failed/);
    expect(run.said).toMatch(/own builds: NOT MET: the build folder of an ended test file still stands at the end of the tests: out\/work\/test-sample-run-green \(tests\/green\.test\.mjs\)/);
    expect(run.code).toBe(1);
    expect(existsSync(join(run.root, 'out', 'work', 'test-sample-run-green', 'dist', 'closed.txt'))).toBe(true);
  }, 120000);
});

describe('the tree', () => {
  const projects = runner.test.projects.map((project) => project.test);

  it('names the two doors in vitest.config.ts for both projects, and both are there', () => {
    expect(ownBuilds).toEqual({ setupFiles: ['tests/setup/own-builds.mjs'], globalSetup: ['tests/setup/own-builds-end.mjs'] });
    expect(projects.map((project) => project.name).sort()).toEqual(['others', 'pages']);
    for (const project of projects) {
      expect(project.setupFiles, project.name).toEqual(ownBuilds.setupFiles);
      expect(project.globalSetup, project.name).toEqual(ownBuilds.globalSetup);
    }
    for (const path of [...ownBuilds.setupFiles, ...ownBuilds.globalSetup]) expect(existsSync(rootPath(...path.split('/'))), path).toBe(true);
    expect(readFileSync(rootPath('tests', 'setup', 'own-builds.mjs'), 'utf8')).toMatch(/removeWhenEnded\(afterAll, expect\.getState\(\)\.testPath\);/);
    expect(readFileSync(rootPath('tests', 'setup', 'own-builds-end.mjs'), 'utf8')).toMatch(/return endStep\(project\);/);
  });

  it('has a build folder of its own for every test file that builds the site, which no other test file names', () => {
    const all = testFilesOf();
    const building = all.filter((path) => buildsTheSite(readFileSync(path, 'utf8')));
    expect(building.length).toBeGreaterThan(0);
    const wrong = building.filter((path) => {
      const named = buildFoldersOf(readFileSync(path, 'utf8'));
      const own = ownBuildsOf(path, { others: all });
      return named.length === 0 || own.length !== named.length;
    }).map((path) => path.slice(rootPath().length + 1));
    expect(wrong).toEqual([]);
  });

  it('keeps for part runs only a file that is there and builds the site', () => {
    for (const path of Object.keys(PART_RUNS)) {
      expect(existsSync(rootPath(...path.split('/'))), path).toBe(true);
      expect(buildsTheSite(readFileSync(rootPath(...path.split('/')), 'utf8')), path).toBe(true);
    }
  });
});
