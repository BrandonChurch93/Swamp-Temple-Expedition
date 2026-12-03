// The two pools of the test runner (vitest.config.ts, tools/lib/test-pools.mjs): the test files that start a browser
// run in a pool of their own, one at a time; every test file is in one pool and in one only, so no test is dropped.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { BROWSER_MODULES, REPO_ROOT, TEST_PLACES, browserReason, testFiles, testGlobs, testPools } from '../../tools/lib/test-pools.mjs';

const scratch = mkdtempSync(join(tmpdir(), 'scratch-of-the-test-pools-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** A small tree of its own, written file by file: `{ 'path/from/the/root': 'text' }`. */
function treeOf(name, files) {
  const root = join(scratch, name);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return { root, modules: BROWSER_MODULES.map((module) => join(root, module.slice(REPO_ROOT.length + 1))) };
}
const [starts, opens] = BROWSER_MODULES.map((module) => module.slice(REPO_ROOT.length + 1).split(sep).join('/'));
const up = (from) => from.split('/').slice(0, -1).map(() => '..').join('/');

describe('the rule that says which test files start a browser', () => {
  const [world, tests] = [TEST_PLACES.find((place) => !place.testsAlone), TEST_PLACES.find((place) => place.testsAlone)];
  const [ts] = world.endings;
  const mjs = tests.endings.find((ending) => ending !== ts);
  const at = (place, name) => `${place.folder}/a/${name}`;
  const files = {
    [starts]: 'export const launch = 1;\n',
    [opens]: `import { launch } from './${starts.split('/').at(-1)}';\nexport const open = launch;\n`,
    'tools/draws.mjs': `import { open } from './lib/${opens.split('/').at(-1)}';\nexport const draws = open;\n`,
    'tools/lib/between.mjs': `export { open } from './${opens.split('/').at(-1)}';\n`,
    'tools/deep.mjs': 'const { open } = await import(\'./lib/between.mjs\');\nexport const deep = open;\n',
    'tools/plain.mjs': 'export const plain = 1;\n',
    [at(tests, `direct${mjs}`)]: `import { launch } from '${up(at(tests, 'x'))}/${starts}';\n`,
    [at(tests, `opens${mjs}`)]: `import { open } from "${up(at(tests, 'x'))}/${opens}";\n`,
    [at(tests, `late${mjs}`)]: `const { launch } = await import('${up(at(tests, 'x'))}/${starts}');\n`,
    [at(tests, 'page-helper.mjs')]: `export { launch } from '${up(at(tests, 'x'))}/${starts}';\n`,
    [at(tests, `helper${mjs}`)]: 'import { launch } from \'./page-helper.mjs\';\n',
    [at(tests, `standin${mjs}`)]: `import { draws } from '${up(at(tests, 'x'))}/tools/draws.mjs';\n// It hands the tool a stand-in page.\n`,
    [at(tests, `child${mjs}`)]: 'const run = spawnSync(process.execPath, [rootPath(\'tools\', \'deep.mjs\'), \'--frame\', \'0\']);\n',
    [at(tests, `child-draws${ts}`)]: 'const run = execFileSync(process.execPath, [ rootPath("tools", "draws.mjs") ]);\n',
    [at(tests, `child-plain${mjs}`)]: 'const run = spawnSync(process.execPath, [rootPath(\'tools\', \'plain.mjs\')]);\n',
    [at(tests, `child-gone${mjs}`)]: 'const run = spawnSync(process.execPath, [rootPath(\'tools\', \'no-such.mjs\')]);\n',
    [at(tests, `reads${mjs}`)]: 'const text = readFileSync(rootPath(\'tools\', \'draws.mjs\'), \'utf8\');\n',
    [at(tests, `words${mjs}`)]: `// Nothing of ${starts} is imported here; the words '${up(at(tests, 'x'))}/${starts}' stand in a comment alone.\n`,
    [at(tests, 'no-test.mjs')]: `import { launch } from '${up(at(tests, 'x'))}/${starts}';\n`,
    [at(world, `unit${ts}`)]: 'import { unit } from \'./unit.ts\';\n',
    [at(world, 'unit.ts')]: 'export const unit = 1;\n',
    [at(world, `other${mjs}`)]: `import { launch } from '${up(at(world, 'x'))}/${starts}';\n`,
    'node_modules/pkg/cli.mjs': `import '../../${starts}';\n`,
    [at(tests, `child-package${mjs}`)]: 'const run = spawnSync(process.execPath, [rootPath(\'node_modules\', \'pkg\', \'cli.mjs\'), \'run\']);\n',
  };
  const made = treeOf('rule', files);
  const pools = testPools(made);

  it('finds every test file by the places and endings of TEST_PLACES, and nothing else', () => {
    expect(mjs).toMatch(/\S/);
    // A file whose name ends like a test's in a place that does not take that ending is no test file, and a helper is none.
    expect(pools.all).not.toContain(at(world, `other${mjs}`));
    expect(pools.all).not.toContain(at(tests, 'no-test.mjs'));
    expect(pools.all).toEqual(Object.keys(files).filter((path) => TEST_PLACES.some((place) => path.startsWith(`${place.folder}/`) && place.endings.some((ending) => path.endsWith(ending)))).sort());
    expect(pools.all).toHaveLength(13);
    expect(testFiles(made.root)).toEqual(pools.all);
    expect(testGlobs()).toEqual(TEST_PLACES.flatMap((place) => place.endings.map((ending) => `${place.folder}/**/*${ending}`)));
  });

  it('takes as a browser file one that imports the module that starts the browser or the one that opens the page: itself, late, or by a helper of the tests', () => {
    for (const name of [`direct${mjs}`, `opens${mjs}`, `late${mjs}`, `helper${mjs}`]) {
      expect(pools.browser, name).toContain(at(tests, name));
      expect(browserReason(at(tests, name), made)).toMatch(/^imports tools\/lib\/\S+\.mjs, itself or by a helper of the tests$/);
    }
  });

  it('takes as a browser file one that hands a child process a script that reaches the browser by its imports, however deep', () => {
    expect(pools.browser).toContain(at(tests, `child${mjs}`));
    expect(pools.browser).toContain(at(tests, `child-draws${ts}`));
    expect(browserReason(at(tests, `child${mjs}`), made)).toBe('hands a child process tools/deep.mjs, which reaches the browser by its imports');
  });

  it('leaves in the other pool a test that hands a tool a stand-in page, one that only reads a tool\'s text, one whose child draws nothing, and words in a comment', () => {
    const none = [at(tests, `standin${mjs}`), at(tests, `child-plain${mjs}`), at(tests, `child-gone${mjs}`), at(tests, `reads${mjs}`), at(tests, `words${mjs}`), at(tests, `child-package${mjs}`), at(world, `unit${ts}`)];
    expect(pools.rest).toEqual(none.sort());
    for (const file of none) expect(browserReason(file, made), file).toBeNull();
  });

  it('puts every test file into one pool and into one only', () => {
    expect([...pools.browser, ...pools.rest].sort()).toEqual(pools.all);
    expect(pools.browser.filter((file) => pools.rest.includes(file))).toEqual([]);
    expect(pools.browser).toHaveLength(6);
    // A tree with no browser test has an empty pool, and every file in the other.
    const plain = treeOf('plain', { [at(world, `unit${ts}`)]: 'export {};\n', [at(tests, `one${mjs}`)]: 'export {};\n' });
    expect(testPools(plain)).toEqual({ all: [at(world, `unit${ts}`), at(tests, `one${mjs}`)].sort(), browser: [], rest: [at(world, `unit${ts}`), at(tests, `one${mjs}`)].sort() });
  });
});

describe('the two pools of this repo', () => {
  const pools = testPools();

  it('hold every test file of the tree once, and a browser file is one for a reason the rule gives', () => {
    expect(pools.all.length).toBeGreaterThan(0);
    for (const file of pools.all) expect(existsSync(rootPath(file)), file).toBe(true);
    expect([...pools.browser, ...pools.rest].sort()).toEqual(pools.all);
    expect(new Set(pools.all).size).toBe(pools.all.length);
    expect(pools.browser.length).toBeGreaterThan(0);
    for (const file of pools.browser) expect(browserReason(file), file).toMatch(/^(imports|hands a child process) tools\//);
  });

  it('have in the browser pool every test file whose own text imports the module that starts the browser', () => {
    // Read here by a plain search of its own, not by the rule's reader.
    const name = starts.split('/').at(-1).replace('.', '\\.');
    const own = pools.all.filter((file) => new RegExp(`^import .*/${name}['"];?$`, 'm').test(readFileSync(rootPath(file), 'utf8')));
    expect(own.length).toBeGreaterThan(0);
    expect(own.filter((file) => !pools.browser.includes(file))).toEqual([]);
    // This file hands a child process the test runner, a script of an installed package, and starts no browser.
    expect(pools.rest).toContain(fileURLToPath(import.meta.url).slice(REPO_ROOT.length + 1).split(sep).join('/'));
  });

  it('are what vitest.config.ts hands the runner: the browser files as a pool of one worker, shut out of the other, with the same bound and environment', async () => {
    const { default: config } = await import('../../vitest.config.ts');
    const projects = config.test.projects.map((project) => project.test);
    expect(projects).toHaveLength(2);
    const [rest, browser] = projects;
    expect(browser.include).toEqual(pools.browser);
    expect(browser.maxWorkers).toBe(1);
    expect(rest.include).toEqual(testGlobs());
    expect(rest.maxWorkers).toBeUndefined();
    for (const file of pools.browser) expect(rest.exclude, file).toContain(file);
    // What the two shut out beside that is the same list, and the bound and the environment are one.
    expect(rest.exclude.filter((entry) => !pools.browser.includes(entry))).toEqual(browser.exclude);
    expect(rest.testTimeout).toBe(browser.testTimeout);
    expect(rest.environment).toBe(browser.environment);
    expect(rest.name).not.toBe(browser.name);
    expect(config.test.passWithNoTests).toBe(false);
  });

  it('are the files the runner itself lists, each in its pool: no test file is dropped and none is run twice', () => {
    // The runner's own list of files (no test is run for it), by a run of its own without this run's state.
    const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(VITEST|VITE_|TEST$|NODE_ENV$)/.test(name)));
    const run = spawnSync(process.execPath, [rootPath('node_modules', 'vitest', 'vitest.mjs'), 'list', '--filesOnly', '--json'], { cwd: rootPath(), encoding: 'utf8', env: { ...env, NO_COLOR: '1' } });
    expect(run.status, run.stdout + run.stderr).toBe(0);
    const listed = JSON.parse(run.stdout.slice(run.stdout.indexOf('['))).map((entry) => ({ file: entry.file.slice(rootPath().length + 1).split(sep).join('/'), pool: entry.projectName }));
    expect(listed.map((entry) => entry.file).sort()).toEqual(pools.all);
    const names = [...new Set(listed.map((entry) => entry.pool))];
    expect(names).toHaveLength(2);
    const ofBrowser = listed.find((entry) => entry.file === pools.browser[0]).pool;
    expect(listed.filter((entry) => entry.pool === ofBrowser).map((entry) => entry.file).sort()).toEqual(pools.browser);
    expect(listed.filter((entry) => entry.pool !== ofBrowser).map((entry) => entry.file).sort()).toEqual(pools.rest);
  });
});
