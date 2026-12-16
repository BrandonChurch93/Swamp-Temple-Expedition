// The count of workers as typed before a run (the name VITEST_MAX_WORKERS) and the page files (vitest.config.ts,
// the project `pages`): under no typed count do two page files run side by side. Left to itself the runner writes
// the typed count over the count of every project, `pages` among them (the lead's ruling of Dec 15, 2026).
// The runner's own node entry settles the counts here, in a process of its own for each typed count. No test file
// is run by it, nothing is built and nothing is written.
//
// And the list itself (the lead's ruling of Dec 15, 2026, 1:11 PM MT, point 3): every test file whose own text builds
// a site and starts a browser stands in `pageFiles`, or in the short list of light pages below with its reason.
//
// And the tools (the lead's ruling of Dec 15, 2026, 1:40 PM MT): a test file that starts a tool as a process, where
// that tool reaches the start of a browser, stands in `pageFiles` as well, or in the list of refusals below with its
// reason. The limit of that mark: the text of a file cannot say whether a call opens a page, so a reason named below
// is the word of that file's own head rows and is proved by no case here, and a test file that takes in a helper and
// calls its openers itself, with no build of a site, is read by none of the three marks.
//
// And the typed words (the lead's rule (vi) of the same day): no command of the tree that starts the runner types a
// word that turns the running of files side by side on, or one that sets isolate, the order of groups, the pool,
// sequence.concurrent or maxConcurrency. A word that a person types is held too: the config refuses a run whose own
// command holds one, by the cases of the group `a typed command that holds a word of rule (vi) starts no run` below.
// What that refusal does not read is said in the rows above that group.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pageFiles } from '../../vitest.config.ts';
import { rootPath } from '../../tools/lib/config.mjs';
import { buildsTheSite, testFilesOf } from '../../tools/lib/own-builds.mjs';
import { RULE_SIX, refusalOfTypedWords, refuseTypedWords, typedWordsOfTheRunner } from '../../tools/lib/typed-words.mjs';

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

/**
 * The page files whose own text builds no site and starts no browser: each opens its page through a tool that it
 * starts as a process. A file is named here with the tools it starts that reach the start of a browser.
 */
const TOOL_PAGES = {
  'tests/tools/determinism.test.mjs': ['tools/determinism.mjs'],
  'tests/tools/preset.test.mjs': ['tools/seq.mjs', 'tools/still.mjs'],
  'tests/tools/seq.test.mjs': ['tools/seq.mjs'],
};

/**
 * The test files that start such a tool and open no page by it, by the word of their own head rows: the tool is
 * started on what it refuses, and ends before a page is asked for. They run among the other files. A file is named
 * here with its reason in a few words, and a file that is named here is none of `pageFiles`.
 */
const TOOL_REFUSALS = {
  'tests/tools/kept-take.test.mjs': 'tools/determinism.mjs is refused on a take that differs from the kept one, before a page is opened',
  'tests/tools/render-local.test.mjs': 'tools/render-local.mjs ends on a missing record of the reference, before any page is asked for',
  'tests/tools/seq-floor-lines.test.mjs': 'tools/seq.mjs is started only on lines it refuses, each in a folder that is laid out already',
  'tests/tools/seq-floor.test.mjs': 'tools/seq.mjs is started only on lines it refuses, before a folder is made or a page opened',
  'tests/tools/seq-take.test.mjs': 'tools/seq.mjs refuses each command in words or by the disk rule, before a folder is made',
  'tests/tools/seq-unit-clip.test.mjs': 'tools/seq.mjs refuses each command before a folder is made or a page opened',
};

/** A path of the tree, with forward strokes, as the lists here write it. */
const inTree = (path) => relative(rootPath(), path).split(sep).join('/');

/**
 * The files under tools/ that the text of a test file starts as a process of node, in the four forms the tree holds:
 * the name written in the row, `[rootPath('tools', 'name.mjs')`; the name handed in through a word,
 * `[rootPath('tools', file)`, where every name of a tool that the text quotes counts; the path held in a const,
 * `const tool = rootPath('tools', 'name.mjs');` with `[tool`; and a plain quoted path, `['tools/name.mjs'`.
 */
function toolsStartedBy(source) {
  const text = String(source);
  const named = new Set();
  for (const [, first] of text.matchAll(/\b(?:spawnSync|spawn|execFileSync|execFile|fork)\((?:process\.execPath|'node'), \[(rootPath\([^)]*\)|'[^']*'|[\w$]+)/g)) {
    const written = /^rootPath\('tools', '([\w.-]+\.mjs)'\)$/.exec(first);
    const quoted = /^'tools\/([\w.-]+\.mjs)'$/.exec(first);
    const held = /^[\w$]+$/.test(first) ? new RegExp(`\\bconst ${first.replace(/\$/g, '\\$')} = rootPath\\('tools', '([\\w.-]+\\.mjs)'\\);`).exec(text) : null;
    for (const found of [written, quoted, held]) if (found) named.add(`tools/${found[1]}`);
    if (/^rootPath\('tools', [\w$]+\)$/.test(first)) for (const [, name] of text.matchAll(/'([\w.-]+\.mjs)'/g)) if (existsSync(rootPath('tools', name))) named.add(`tools/${name}`);
  }
  return [...named].sort();
}

/**
 * True where a file of the tree takes in the browser's own package, itself or through a file it takes in by a
 * relative path, followed through the tree: by `from '...'` or by `import('...')`. tools/lib/browser.mjs, the one
 * start of a browser, takes that package in, so every file that takes in tools/lib/browser.mjs is found.
 */
function reachesABrowser(file, seen = new Set()) {
  const path = rootPath(...file.split('/'));
  if (seen.has(file) || !existsSync(path)) return false;
  seen.add(file);
  const text = readFileSync(path, 'utf8');
  if (/(?:\bfrom |\bimport\()'(?:playwright|playwright-core|@playwright\/test)'/.test(text)) return true;
  return [...text.matchAll(/(?:\bfrom |\bimport\()'(\.{1,2}\/[^']+)'/g)].some(([, taken]) => reachesABrowser(inTree(resolve(dirname(path), taken)), seen));
}

describe('the test files that start a tool that starts a browser', () => {
  const files = testFilesOf(rootPath()).map(inTree);
  const textOf = (file) => readFileSync(rootPath(...file.split('/')), 'utf8');
  const bothMarks = files.filter((file) => buildsTheSite(textOf(file)) && startsABrowser(textOf(file)));
  const started = Object.fromEntries(files.map((file) => [file, toolsStartedBy(textOf(file))]));
  const reaching = Object.fromEntries(files.map((file) => [file, started[file].filter((tool) => reachesABrowser(tool))]));
  const toolMarked = files.filter((file) => reaching[file].length > 0);

  it('reads the tree: every tool that a test file starts is there, and the mark finds page files and files that are none', () => {
    const gone = files.flatMap((file) => started[file].filter((tool) => !existsSync(rootPath(...tool.split('/')))).map((tool) => `${file} starts ${tool}`));
    expect(gone).toEqual([]);
    expect(toolMarked.filter((file) => pageFiles.includes(file)).length).toBeGreaterThan(0);
    expect(toolMarked.filter((file) => !pageFiles.includes(file)).length).toBeGreaterThan(0);
  });

  it('finds every page file by its marks: it builds a site and starts a browser itself, or it is named here with the tools it starts', () => {
    const unmarked = pageFiles.filter((file) => files.includes(file) && !bothMarks.includes(file) && !(file in TOOL_PAGES));
    expect(unmarked, `page files with no mark: ${unmarked.join(', ')}. A page file that opens its page through a tool goes into TOOL_PAGES here, with the tools it starts; a file that opens no page of the whole world is no page file.`).toEqual([]);
  });

  it('names as a tool page only a page file that is there, and that starts just the tools named with it, each reaching the start of a browser', () => {
    for (const [file, tools] of Object.entries(TOOL_PAGES)) {
      expect(files, `${file} is named a tool page and is no test file of the tree`).toContain(file);
      expect(pageFiles, `${file} is named a tool page and does not stand in pageFiles`).toContain(file);
      expect(reaching[file], `${file}: the tools it starts that reach the start of a browser`).toEqual([...tools].sort());
    }
  });

  it('holds every test file that starts a tool that starts a browser, save the refusals named here', () => {
    const lost = toolMarked.filter((file) => !pageFiles.includes(file) && !(file in TOOL_REFUSALS));
    expect(lost, `in neither list: ${lost.map((file) => `${file} (starts ${reaching[file].join(', ')})`).join(', ')}. A file whose tool opens a page of the whole world goes into pageFiles of vitest.config.ts; one that starts the tool only on what it refuses goes into TOOL_REFUSALS here, with its reason.`).toEqual([]);
  });

  it('names as a refusal only a file that is there with the mark, with a reason, and that is no page file', () => {
    for (const [file, reason] of Object.entries(TOOL_REFUSALS)) {
      expect(toolMarked, `${file} is named a refusal and is no test file that starts a tool that starts a browser`).toContain(file);
      expect(pageFiles, `${file} is named a refusal and stands in pageFiles too`).not.toContain(file);
      expect(String(reason).trim().split(/\s+/).length, `${file} has no reason in words`).toBeGreaterThan(2);
    }
  });
});

/**
 * The words of rule (vi) as the runner's command line takes them, in either way of writing a name: the word that
 * turns the running of files side by side on, and the words that set isolate, the order of groups, the pool,
 * sequence.concurrent or maxConcurrency. The word that turns the running side by side off is none of them.
 * The six patterns (RULE_SIX) stand in tools/lib/typed-words.mjs, the one place: vitest.config.ts reads them there too.
 */
const ruleSixWordsOf = (row) => RULE_SIX.map((word) => word.exec(String(row))?.[0]).filter(Boolean);

/** True where a row names a start of the runner: the runner's name with its word `run`, or the command of package.json. */
const startsTheRunner = (row) => /vitest(?:\.mjs)?['"`]?,?\s['"`]?run\b|\bnpm (?:run )?test\b/.test(String(row));

describe('no command of the tree that starts the runner types a word of rule (vi)', () => {
  it.each([
    ['vitest run --fileParallelism'], ['vitest run --file-parallelism'], ['vitest run --no-isolate'], ['vitest run --isolate=false'],
    ['vitest run --sequence.groupOrder=1'], ['vitest run --pool=vmThreads'], ['vitest run --pool forks'], ['vitest run --sequence.concurrent'],
    ['vitest run --maxConcurrency=2'], ['vitest run --max-concurrency 2'],
  ])('the reading knows a word of the rule in: %s', (command) => {
    expect(ruleSixWordsOf(command)).toHaveLength(1);
  });

  it.each([['vitest run --reporter=default --reporter=./tools/lib/test-builds.mjs'], ['vitest run --maxWorkers=1 tests/tools/gate.test.mjs'], ['vitest run --no-file-parallelism'], ['vitest run -t isolate tests/a-pool.test.ts']])('and none in: %s', (command) => {
    expect(ruleSixWordsOf(command)).toEqual([]);
  });

  it('neither a command of package.json nor a row under tools/ or src/ that names a start of the runner', () => {
    const commands = Object.entries(JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts)
      .filter(([, command]) => /\bvitest\b/.test(command) || startsTheRunner(command))
      .map(([name, command]) => ({ where: `package.json, the command ${name}`, row: command }));
    const rows = ['tools', 'src'].flatMap((folder) => readdirSync(rootPath(folder), { recursive: true })
      .map((name) => `${folder}/${String(name).split(sep).join('/')}`)
      .filter((file) => /\.(?:mjs|mts|js|ts|json)$/.test(file))
      .flatMap((file) => readFileSync(rootPath(...file.split('/')), 'utf8').split('\n').map((row, at) => ({ where: `${file} row ${at + 1}`, row })).filter(({ row }) => startsTheRunner(row))));
    // The two starts the tree holds are read: the command `test`, and the gate's own start of the runner.
    expect(commands.map(({ where }) => where)).toContain('package.json, the command test');
    expect(rows.filter(({ where }) => where.startsWith('tools/lib/gate-core.mjs row ')).length).toBeGreaterThan(0);
    const typed = [...commands, ...rows].flatMap(({ where, row }) => ruleSixWordsOf(row).map((word) => `${where} types ${word}`));
    expect(typed).toEqual([]);
  });
});

/**
 * A run whose own typed command holds a word of rule (vi) does not start (the lead's order of Dec 15, 2026,
 * 1:56 PM MT): vitest.config.ts calls `refuseTypedWords` of tools/lib/typed-words.mjs near its head. The limit, in
 * one sentence: only the words of the runner's own command are read, so a process that starts the runner by its
 * function with settings in hand, as the asked process above does, and a run under another config file are not refused.
 */
describe('a typed command that holds a word of rule (vi) starts no run', () => {
  // The fourteen commands of the two lists above, typed again here: the ten with the word each holds, as it was typed.
  it.each([
    ['vitest run --fileParallelism', '--fileParallelism'], ['vitest run --file-parallelism', '--file-parallelism'], ['vitest run --no-isolate', '--no-isolate'], ['vitest run --isolate=false', '--isolate=false'],
    ['vitest run --sequence.groupOrder=1', '--sequence.groupOrder=1'], ['vitest run --pool=vmThreads', '--pool=vmThreads'], ['vitest run --pool forks', '--pool'], ['vitest run --sequence.concurrent', '--sequence.concurrent'],
    ['vitest run --maxConcurrency=2', '--maxConcurrency=2'], ['vitest run --max-concurrency 2', '--max-concurrency'],
  ])('refused, with its word named: %s', (command, word) => {
    const sentence = refusalOfTypedWords(command.split(' '));
    expect(sentence).toBeTypeOf('string');
    expect(sentence.startsWith(`The typed command holds ${JSON.stringify(word)}, and no run starts.`), sentence).toBe(true);
    expect(sentence.split('\n')).toHaveLength(1);
  });

  it.each([['vitest run --reporter=default --reporter=./tools/lib/test-builds.mjs'], ['vitest run --maxWorkers=1 tests/tools/gate.test.mjs'], ['vitest run --no-file-parallelism'], ['vitest run -t isolate tests/a-pool.test.ts']])('not refused: %s', (command) => {
    expect(refusalOfTypedWords(command.split(' '))).toBeNull();
  });

  it('names every word of the rule a command holds, each once and in the order typed', () => {
    expect(refusalOfTypedWords(['run', '--pool=threads', 'tests/a.test.mjs', '--no-isolate'])).toMatch(/^The typed command holds "--pool=threads" and "--no-isolate", and no run starts\. /);
  });

  // A typed word is read alone and must begin with a word of the rule. (The reading of the tree's own rows above
  // takes a row as one text and would find the word in such a name; no row of the tree holds one.)
  it.each([['tests/tools/a--pool.test.mjs'], ['tests/--isolate/a.test.ts'], ['notes--file-parallelism.test.mjs'], ['--reporter=--pool'], ['--poolOptions.forks.singleFork'], ['--isolated']])('a path or a word that merely holds a word of the rule is not refused: %s', (word) => {
    expect(refusalOfTypedWords(['run', word])).toBeNull();
    expect(() => refuseTypedWords(['node', '/a/node_modules/vitest/vitest.mjs', 'run', word])).not.toThrow();
  });

  it('reads the words of the runner\'s own command, by each of its entries, and of no other process', () => {
    for (const entry of ['/a/node_modules/.bin/vitest', '/a/node_modules/vitest/vitest.mjs', 'C:\\a\\node_modules\\vitest\\vitest.mjs', '/a/node_modules/vitest/dist/cli.js', 'vitest']) {
      expect(typedWordsOfTheRunner(['node', entry, 'run', '--pool=threads']), entry).toEqual(['run', '--pool=threads']);
      expect(() => refuseTypedWords(['node', entry, 'run', '--pool=threads']), entry).toThrow('The typed command holds "--pool=threads", and no run starts.');
      expect(() => refuseTypedWords(['node', entry, 'run', '--no-file-parallelism', '--maxWorkers=1']), entry).not.toThrow();
    }
    // A worker of the runner; the asked process of this file, whose words stand right after node; a tool; node alone.
    for (const argv of [['node', '/a/node_modules/vitest/dist/workers/forks.js'], ['node', '--pool=threads'], ['node', '--fileParallelism', '--no-isolate'], ['node', '/a/tools/gate.mjs', '--pool=threads'], ['node', '/a/tests/vitest-notes.mjs', '--pool'], ['node']]) {
      expect(typedWordsOfTheRunner(argv), argv.join(' ')).toEqual([]);
      expect(() => refuseTypedWords(argv), argv.join(' ')).not.toThrow();
    }
  });

  /**
   * A start of the runner's own entry in the tree, with `words` typed after `run`. Every started run here names one
   * test file by a name no file has, so no test file is run by it whatever the config answers, and it is started
   * without the names a child run is started without: no typed count of workers goes with it.
   */
  const noFile = 'tests/tools/no-file-of-this-name--pool.test.mjs';
  function started(words) {
    const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(VITEST|VITE_|TEST$|NODE_ENV$)/.test(name)));
    const got = spawnSync(process.execPath, [rootPath('node_modules', 'vitest', 'vitest.mjs'), 'run', noFile, ...words], { cwd: rootPath(), encoding: 'utf8', env: { ...env, NO_COLOR: '1' } });
    return { status: got.status, said: `${got.stdout}${got.stderr}` };
  }
  const NO_FILES = 'No test files found';

  it('the config itself reads its typed command: a run with an allowed word and a file name that holds a word is not refused', () => {
    expect(existsSync(rootPath(...noFile.split('/')))).toBe(false);
    const got = started(['--no-file-parallelism']);
    // The config was read to its end and the runner looked for the file: it answers that there is none.
    expect(got.said).toContain(NO_FILES);
    expect(got.said).not.toContain('The typed command holds');
    expect(got.status).not.toBe(0);
  });

  it.each([['--pool=threads'], ['--fileParallelism']])('the config itself refuses a started run that types %s, before the runner looks for a file', (word) => {
    const got = started([word]);
    expect(got.status, got.said).not.toBe(0);
    expect(got.said).toContain(`The typed command holds ${JSON.stringify(word)}, and no run starts.`);
    expect(got.said).not.toContain(NO_FILES);
  });
});

/**
 * Two test files outside `pageFiles` call the real opener of the machine's Chrome, openLocal of
 * tools/lib/local-browser.mjs, and through it the one door (the lead's order of Dec 15, 2026, 2:10 PM MT): three
 * calls, one in tests/tools/launcher.test.mjs and two in tests/tools/render-local.test.mjs. Each hands in a part
 * `launch` of its own, a stand-in; with that part gone the same call would start the machine's own browser on the
 * whole world, and no case of those files would say so first. Read here in the text of the two files, each call
 * found by its own words and by no row number: EVERY call of openLocal there hands a part `launch` in, a further
 * call as well as the three, and the calls that go on through the door are still there to be read.
 * And one thing more in tests/tools/launcher.test.mjs (the lead's mail of 2:12:57 PM MT, point 3): that file also
 * calls the real door, openShowcase, with no launcher at all, and what keeps the build's own browser from starting
 * there is no handed-in part but the stand-in the file puts in the place of launchBrowser for the whole file, by
 * vi.mock of tools/lib/browser.mjs. That stand-in still stands, found by its own words.
 * The limits. The text cannot say what the handed-in part does: only that a part of that name is handed in, at the
 * call's own level, and is not the word null or undefined. A part handed in by a spread is not seen and reads as
 * missing. Of the stand-in for launchBrowser the text says only that it is written there, not what it hands back,
 * nor whether a later row writes the real one over it. The other ways to a browser in the two files (localLauncher
 * called by itself, openShowcase with a launcher handed in, and runLocal with its part `load`) are not read by this
 * case, and neither file is run by it.
 * Four small ways the case does not catch, none of which stands in the two files today (the reader's PART 267 of
 * Dec 15, 2026): a live call on a row that opens with a block of words; a call by a dotted or spaced word, or under
 * a second name; a spread written behind a launch, which may write nothing over it; and the word launchBrowser with
 * its colon one level down inside the vi.mock call. And of the count of openShowcase: a call inside quoted text that
 * runs over several rows is still counted as a call.
 */
describe('the test files that call the real opener hand in a browser of their own', () => {
  /**
   * Every call of `name` in the code rows of `text`: its row, and the text between its two brackets with the words
   * after two slashes left out (null where no end is found). Brackets inside quotes and inside such words do not count.
   * `quoted` is true where the word stands inside quoted text that opened on its own row: a row of another file's
   * text, written out between quotes, and no call.
   */
  function callsOf(text, name) {
    const calls = [];
    for (const found of text.matchAll(new RegExp(`(?<![\\w.$])${name.replace(/[.$]/g, '\\$&')}\\(`, 'g'))) {
      const rowStart = text.lastIndexOf('\n', found.index) + 1;
      if (/^\s*(?:\/\/|\/\*|\*)/.test(text.slice(rowStart, found.index))) continue;
      const start = found.index + found[0].length;
      let depth = 1; let quote = null; let kept = '';
      for (let at = start; at < text.length && depth > 0; at += 1) {
        const sign = text[at];
        if (!quote && sign === '/' && text[at + 1] === '/') { at = text.indexOf('\n', at) < 0 ? text.length : text.indexOf('\n', at) - 1; continue; }
        if (quote) { if (sign === '\\') { kept += sign; at += 1; } else if (sign === quote) quote = null; } else if (sign === '\'' || sign === '"' || sign === '`') quote = sign; else if (sign === '(') depth += 1; else if (sign === ')') depth -= 1;
        if (depth > 0) kept += text[at] ?? '';
      }
      const given = depth === 0 ? kept : null;
      // A reading that ran on into a later call has not found where this one ends.
      let within = null;
      for (let at = rowStart; at < found.index; at += 1) {
        if (within) { if (text[at] === '\\') at += 1; else if (text[at] === within) within = null; } else if (text[at] === '\'' || text[at] === '"' || text[at] === '`') within = text[at];
      }
      calls.push({ row: text.slice(0, found.index).split('\n').length, given: given !== null && given.includes(`${name}(`) ? null : given, quoted: within !== null });
    }
    return calls;
  }

  /** The parts a call hands in at its own level, where it is given one object written out: each name with the text of its value. */
  function partsOf(given) {
    const inner = /^\s*\{([\s\S]*)\}\s*$/.exec(given)?.[1];
    if (inner === undefined) return null;
    const parts = []; let depth = 0; let quote = null; let from = 0;
    for (let at = 0; at <= inner.length; at += 1) {
      const sign = inner[at];
      if (quote) { if (sign === '\\') at += 1; else if (sign === quote) quote = null; continue; }
      if (sign === '\'' || sign === '"' || sign === '`') quote = sign; else if ('({['.includes(sign ?? ' ')) depth += 1; else if (')}]'.includes(sign ?? ' ')) depth -= 1;
      else if ((sign === ',' && depth === 0) || at === inner.length) {
        const part = /^\s*([\w$]+)\s*(?::([\s\S]*))?$/.exec(inner.slice(from, at));
        if (part) parts.push({ name: part[1], value: part[2]?.trim() });
        from = at + 1;
      }
    }
    return parts;
  }

  /** What stands against the calls of openLocal in one file's text, and how many of them go on through the real door. */
  function readOf(text, file) {
    const faults = []; let throughTheDoor = 0;
    for (const { row, given } of callsOf(text, 'openLocal')) {
      const parts = given === null ? null : partsOf(given);
      if (parts === null) { faults.push(`${file} row ${row}: a call of openLocal whose parts this case cannot read`); continue; }
      const launch = parts.find((part) => part.name === 'launch');
      if (!launch || /^(?:null|undefined)$/.test(launch.value ?? '')) faults.push(`${file} row ${row}: a call of openLocal hands in no part launch of its own, so it would start the machine's own browser`);
      if (!parts.some((part) => part.name === 'door')) throughTheDoor += 1;
    }
    return { faults, throughTheDoor };
  }

  /** The calls of `name` that are no quoted text. */
  const liveCallsOf = (text, name) => callsOf(text, name).filter((call) => !call.quoted);

  /** What stands against a file that calls openShowcase: no stand-in put in the place of launchBrowser of tools/lib/browser.mjs for the whole file. */
  function standInFaults(text, file) {
    if (callsOf(text, 'openShowcase').length === 0) return [];
    const stands = callsOf(text, 'vi.mock').some(({ given }) => given !== null && /^\s*['"][^'"]*tools\/lib\/browser\.mjs['"]\s*,/.test(given) && /(?:^|[{,\s])launchBrowser:\s*(?!(?:null|undefined)\b)\S/.test(given));
    return stands ? [] : [`${file}: it calls openShowcase, and no stand-in is put in the place of launchBrowser of tools/lib/browser.mjs for the whole file, so a call with no launcher would start the build's own browser`];
  }

  it('every call of openLocal in tests/tools/launcher.test.mjs and tests/tools/render-local.test.mjs hands its part launch in, and the stand-in for launchBrowser stands', () => {
    // The reading itself, on rows written here: a part handed in; none; the word null; a part one level down; a spread; a row of words; a call over rows.
    const sample = (rows) => readOf(rows.join('\n'), 'a sample');
    expect(sample(['await openLocal({ width: 1, exists: () => true, launch: fake.launch });'])).toEqual({ faults: [], throughTheDoor: 1 });
    expect(sample(['await openLocal({ width: 1, launch: async () => { throw new Error(\'started (no)\'); }, door });'])).toEqual({ faults: [], throughTheDoor: 0 });
    for (const row of ['openLocal({ width: 1, exists: () => true });', 'openLocal({ width: 1, launch: null });', 'openLocal({ width: 1, launch: undefined });', 'openLocal({ width: 1, query: { launch: fake.launch } });', 'openLocal({ width: 1, ...parts });']) {
      expect(sample(['const a = 1;', row]).faults, row).toEqual(['a sample row 2: a call of openLocal hands in no part launch of its own, so it would start the machine\'s own browser']);
    }
    // Not one object written out, or no end of the call: said as not readable, never passed.
    for (const row of ['openLocal(parts);', 'openLocal();', 'openLocal({ width: 1 }, more);']) expect(sample([row]).faults, row).toEqual(['a sample row 1: a call of openLocal whose parts this case cannot read']);
    expect(sample(['openLocal({ width: 1, launch: fake.launch'])).toEqual({ faults: ['a sample row 1: a call of openLocal whose parts this case cannot read'], throughTheDoor: 0 });
    expect(sample(['// openLocal({ width: 1 }) is a row of words', ' * so is openLocal({ width: 1 })', 'reopenLocal({ width: 1 }); my.openLocal({ width: 1 });'])).toEqual({ faults: [], throughTheDoor: 0 });
    expect(sample(['await openLocal({', '  width: 1,', '  // the stand-in\'s own start (no browser', '  launch: fake.launch,', '});', 'await openLocal({', '  width: 1,', '});'])).toEqual({ faults: ['a sample row 6: a call of openLocal hands in no part launch of its own, so it would start the machine\'s own browser'], throughTheDoor: 2 });

    // The two files. The count is of the calls that go on through the real door (no stand-in `door` handed in): the three.
    for (const [file, atLeast] of [['tests/tools/launcher.test.mjs', 1], ['tests/tools/render-local.test.mjs', 2]]) {
      const got = readOf(readFileSync(rootPath(...file.split('/')), 'utf8'), file);
      expect(got.faults).toEqual([]);
      expect(got.throughTheDoor, `${file}: the calls of openLocal that go through the door are no longer found by their words`).toBeGreaterThanOrEqual(atLeast);
    }

    // The stand-in for launchBrowser. First the reading on rows written here, then the file that needs it.
    const mock = ["vi.mock('../../tools/lib/browser.mjs', async (original) => ({", '  ...(await original()), // the helper\'s own parts (and a bracket in words', '  launchBrowser: async (...given) => ({ browser: fake }),', '}));'];
    const call = 'const session = await openShowcase({ width: 96, ...options });';
    const noStandIn = ['a sample: it calls openShowcase, and no stand-in is put in the place of launchBrowser of tools/lib/browser.mjs for the whole file, so a call with no launcher would start the build\'s own browser'];
    expect(standInFaults([...mock, call].join('\n'), 'a sample')).toEqual([]);
    expect(standInFaults(mock.join('\n'), 'a sample')).toEqual([]);
    expect(standInFaults(call, 'a sample')).toEqual(noStandIn);
    expect(standInFaults([mock[0], mock[1], mock[3], call].join('\n'), 'a sample')).toEqual(noStandIn);
    expect(standInFaults([mock[0], mock[1], '  launchBrowser: undefined,', mock[3], call].join('\n'), 'a sample')).toEqual(noStandIn);
    expect(standInFaults([mock[0].replace('browser.mjs', 'capture.mjs'), mock[1], mock[2], mock[3], call].join('\n'), 'a sample')).toEqual(noStandIn);
    expect(standInFaults([...mock.map((row) => `// ${row}`), call].join('\n'), 'a sample')).toEqual(noStandIn);
    const launcherFile = 'tests/tools/launcher.test.mjs';
    const launcherText = readFileSync(rootPath(...launcherFile.split('/')), 'utf8');
    // The count leaves quoted rows out (the lead's ruling of Dec 15, 2026, 9:25 PM MT): that file holds a row of the
    // text of tools/lib/capture.mjs between quotes, with the word and its bracket, and such a row is no call.
    const quotedRow = "      \"export async function openShowcase({ mode = 'capture', launcher = null } = {}) {\",";
    expect(callsOf(quotedRow, 'openShowcase')).toHaveLength(1);
    expect(liveCallsOf(quotedRow, 'openShowcase')).toEqual([]);
    expect(liveCallsOf(['const rows = [`a row that calls openShowcase({})`];', "const more = 'it\\'s openShowcase({}) again';"].join('\n'), 'openShowcase')).toEqual([]);
    expect(liveCallsOf([call, "const said = 'opened'; await openShowcase({ launcher });", quotedRow].join('\n'), 'openShowcase').map(({ row }) => row)).toEqual([1, 2]);
    expect(liveCallsOf(launcherText, 'openShowcase').length, `${launcherFile} no longer calls openShowcase by that word`).toBeGreaterThan(0);
    expect(standInFaults(launcherText, launcherFile)).toEqual([]);
  });
});
