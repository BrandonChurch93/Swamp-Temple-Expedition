// The count of workers as typed before a run (the name VITEST_MAX_WORKERS) and the page files (vitest.config.ts,
// the project `pages`): under no typed count do two page files run side by side. Left to itself the runner writes
// the typed count over the count of every project, `pages` among them (the lead's ruling of Dec 15, 2026).
// The runner's own node entry settles the counts here, in a process of its own for each typed count. No test file
// is run by it, nothing is built and nothing is written.
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';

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

  it.each([['--no-isolate'], ['--sequence.groupOrder=1']])('under the word %s the count of one stays', (word) => {
    expect(settled('2', [word]).projects.pages.workers).toBe(1);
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
