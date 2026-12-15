// The count of workers as typed before a run (the name VITEST_MAX_WORKERS) and the page files (vitest.config.ts,
// the project `pages`): under no typed count do two page files run side by side. Left to itself the runner writes
// the typed count over the count of every project, `pages` among them (the lead's ruling of Dec 15, 2026).
// The runner's own node entry settles the counts here, in a process of its own for each typed count. No test file
// is run by it, nothing is built and nothing is written.
//
// And the list itself (the lead's ruling of Dec 15, 2026, 1:11 PM MT, point 3): every test file whose own text builds
// a site and starts a browser stands in `pageFiles`, or in the short list of light pages below with its reason.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pageFiles } from '../../vitest.config.ts';
import { rootPath } from '../../tools/lib/config.mjs';
import { buildsTheSite, testFilesOf } from '../../tools/lib/own-builds.mjs';

/** What the asked process prints: one line, the settings as the runner has settled them for the tree's own file. */
const MARK = 'SETTLED ';
const ask = [
  "import { createVitest, parseCLI } from 'vitest/node';",
  // Words typed after the command, where a case names any, are read by the runner's own reader of its command line.
  'const words = process.argv.slice(1);',
  "const typedWords = words.length ? parseCLI(['vitest', 'run', ...words].join(' ')).options : {};",
  "const runner = await createVitest('test', { ...typedWords, watch: false });",
  'const of = (config) => ({ workers: config.maxWorkers ?? null, isolate: config.isolate, order: config.sequence.groupOrder });',
  'const said = { name: process.env.VITEST_MAX_WORKERS ?? null, root: of(runner.config), projects: Object.fromEntries(runner.projects.map((project) => [project.name, of(project.config)])) };',
  // Whether the cases of one file are set to run side by side (sequence.concurrent), for the root and each project.
  'said.concurrent = { root: runner.config.sequence.concurrent ?? null, projects: Object.fromEntries(runner.projects.map((project) => [project.name, project.config.sequence.concurrent ?? null])) };',
  'await runner.close();',
  `console.log(${JSON.stringify(MARK)} + JSON.stringify(said));`,
].join('\n');

/**
 * The asked process with `typed` set as VITEST_MAX_WORKERS, or with the name not set where it is null, and with
 * `words` typed after the command. The names a child run of the tests is started without are taken out here too.
 */
function asked(typed, words = []) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(VITEST|VITE_|TEST$|NODE_ENV$)/.test(name)));
  if (typed !== null) env.VITEST_MAX_WORKERS = typed;
  const got = spawnSync(process.execPath, ['--input-type=module', '-e', ask, '--', ...words], { cwd: rootPath(), encoding: 'utf8', env: { ...env, NO_COLOR: '1' } });
  return { status: got.status, said: `${got.stdout}${got.stderr}`, line: String(got.stdout).split('\n').find((row) => row.startsWith(MARK)) };
}

/** The settled settings with `typed` set as VITEST_MAX_WORKERS, or with no count typed where it is null. */
function settled(typed, words = []) {
  const got = asked(typed, words);
  expect(got.status, got.said).toBe(0);
  expect(got.line, got.said).toBeTypeOf('string');
  return JSON.parse(got.line.slice(MARK.length));
}

// The runner keeps a project's files one after another, in a group of its own that runs last, only where all three
// hold for the project: one worker, each file in a worker of its own, and no order of groups named (read in the
// runner's file that groups the test files, vitest 4.1.12).
const oneAtATime = { workers: 1, isolate: true, order: 0 };

describe('the page files run one at a time under every typed count of workers', () => {
  it.each([
    ['no count typed', null, null],
    ['1 typed', '1', 1],
    ['2 typed', '2', 2],
    ['3 typed', '3', 3],
    // Zeros in front are allowed and count for nothing (the lead's ruling of Dec 15, 2026, 1:04 PM MT).
    ['02 typed', '02', 2],
  ])('with %s', (_, typed, count) => {
    const got = settled(typed);
    expect(Object.keys(got.projects).sort()).toEqual(['others', 'pages']);
    expect(got.projects.pages).toEqual(oneAtATime);
    // The typed count is not lost: the root and every other file take it, and take the runner's own count where none is typed.
    expect(got.projects.others.workers).toBe(count);
    expect(got.root.workers).toBe(count);
    // The name is gone from the runner's own process, so no later row of the runner can read it.
    expect(got.name).toBeNull();
  });
});

describe('the page files keep their one worker by their own row', () => {
  // The word that turns the running of files side by side back on takes the count the runner gives `pages` for its
  // row `fileParallelism`; the count of one written in the row of `pages` itself stays.
  it.each([['no count typed', null], ['2 typed', '2']])('under the word --fileParallelism, with %s', (_, typed) => {
    expect(settled(typed, ['--fileParallelism']).projects.pages).toEqual(oneAtATime);
  });

  it.each([['--no-isolate'], ['--sequence.groupOrder=1'], ['--pool=vmThreads'], ['--pool=vmForks']])('under the word %s the count of one stays', (word) => {
    expect(settled('2', [word]).projects.pages.workers).toBe(1);
  });

  // Under these two pools the runner gives no file a worker of its own, in `pages` as in every project: the group of
  // one that `oneAtATime` names is left there. What still stands for the page files is their count of one, above.
  it.each([['--pool=vmThreads'], ['--pool=vmForks']])('under the word %s no file of `pages` has a worker of its own', (word) => {
    expect(settled('2', [word]).projects.pages.isolate).toBe(false);
  });

  it('under the word --pool=threads all three settings stay', () => {
    expect(settled('2', ['--pool=threads']).projects.pages).toEqual(oneAtATime);
  });
});

describe('the cases of one page file run one after another', () => {
  // Where sequence.concurrent is set, the runner starts the cases of ONE file together, some at a time: a page file
  // would hold several pages of the world at once in its one browser. No row of the tree sets it.
  it.each([['no count typed', null], ['2 typed', '2']])('with no word typed and %s, sequence.concurrent is not set', (_, typed) => {
    const got = settled(typed);
    expect(Object.keys(got.concurrent.projects).sort()).toEqual(['others', 'pages']);
    for (const set of [got.concurrent.root, got.concurrent.projects.others, got.concurrent.projects.pages]) expect(set === null || set === false, String(set)).toBe(true);
  });
});

describe('a typed count that is no whole number above 0 starts no run', () => {
  it.each([
    ['0', '0'],
    ['a count under 0', '-1'],
    ['a word', 'two'],
    ['a count with a part', '1.5'],
    ['a count with a percent sign', '50%'],
    ['an empty value', ''],
    ['a count with a space in front', ' 2'],
    ['a count with a space behind', '2 '],
    ['a count with a plus sign', '+2'],
  ])('with %s', (_, typed) => {
    const got = asked(typed);
    expect(got.status, got.said).not.toBe(0);
    expect(got.line, got.said).toBeUndefined();
    // Plain words that name the value as typed and say what is allowed.
    expect(got.said).toContain(`VITEST_MAX_WORKERS is set to ${JSON.stringify(typed)}.`);
    expect(got.said).toContain('Allowed there: a whole number above 0 in digits alone, such as 1 or 2.');
  });

  it('and a name that is not set is allowed, as a child run of the tests is started', () => {
    const got = asked(null);
    expect(got.status, got.said).toBe(0);
    expect(got.said).not.toContain('VITEST_MAX_WORKERS is set to');
  });
});

/**
 * The test files that build a site and start a browser, and yet open no page of the whole world: each builds a
 * small page of the tests. They run among the other files. A file is named here with its reason in a few words,
 * and a file that is named here is none of `pageFiles`.
 */
const LIGHT_PAGES = {
  'tests/core/first-view-page.test.mjs': 'the light site of tests/core/light-page, the small world of the tests',
  'tests/core/over-canvas-page.test.mjs': 'the light site of tests/core/light-page, the small world of the tests',
  'tests/core/why-no-session-page.test.mjs': 'the light site of tests/core/light-page, the small world of the tests',
  'tests/world/texels-truth.test.mjs': 'the small page of tests/world/texels-page, small scenes at 640 by 360',
};

/** True where the text of a test file takes in the one start of a browser (tools/lib/browser.mjs), or the browser's own package. */
function startsABrowser(source) {
  const text = String(source);
  return /^import \{[^}]*\blaunchBrowser\b[^}]*\} from '[^']*\/tools\/lib\/browser\.mjs';$/m.test(text) || /from '(?:playwright|playwright-core|@playwright\/test)'/.test(text);
}

describe('the list of the page files against the tree', () => {
  const files = testFilesOf(rootPath()).map((path) => relative(rootPath(), path).split(sep).join('/'));
  const marked = files.filter((file) => { const text = readFileSync(rootPath(...file.split('/')), 'utf8'); return buildsTheSite(text) && startsABrowser(text); });

  it('reads the test files of the tree, and finds files with both marks', () => {
    expect(files.length).toBeGreaterThan(pageFiles.length);
    expect(marked.length).toBeGreaterThan(0);
  });

  it('holds every test file that builds a site and starts a browser, save the light pages named here', () => {
    const lost = marked.filter((file) => !pageFiles.includes(file) && !(file in LIGHT_PAGES));
    expect(lost, `in neither list: ${lost.join(', ')}. A file that opens a page of the whole world goes into pageFiles of vitest.config.ts; one that builds a small page of the tests goes into LIGHT_PAGES here, with its reason`).toEqual([]);
  });

  it('names as a light page only a file that is there with both marks, with a reason, and that is no page file', () => {
    for (const [file, reason] of Object.entries(LIGHT_PAGES)) {
      expect(marked, `${file} is named a light page and is no test file that builds a site and starts a browser`).toContain(file);
      expect(pageFiles, `${file} is named a light page and stands in pageFiles too`).not.toContain(file);
      expect(String(reason).trim().split(/\s+/).length, `${file} has no reason in words`).toBeGreaterThan(2);
    }
  });
});
