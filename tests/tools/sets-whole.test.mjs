// The two lists of test files, held together (the lead's ruling GC-8 of Dec 14, 2026, 5:06 PM MT).
// tests/QUICK-SET.txt and tests/SLOW-SET.txt say between them which test file is run when. A test file that
// stands in neither is run by no one, and no one hears of it. This file holds, on the tree as it lies here:
//   - every test file stands in exactly one of the two lists: none in neither, none in both;
//   - no row stands twice in a list;
//   - no row names a file that is not there, and none names a file the test runner does not take for a test file
//     (a row the runner would never run is a file that only seems to be run);
//   - every row is in the form its list's own first row gives;
//   - no file is named as a test file (its name holds `.test.` or `.spec.`) and left untaken by the runner, outside
//     the folders the config shuts whole (the lead's ruling GC-11 of Dec 14, 2026, 5:27 PM MT): such a file reads
//     as a test, stands in no list, and is run by no one.
// What a test file is, is read from vitest.config.ts itself, where the runner reads it: the `include` and the
// `exclude` of each of its projects. No pattern is typed here a second time. A pattern holding a sign this file
// cannot read is a fault, never a guess.
// It changes no list. Where it is red, the rows it names are for the lead: no file leaves a list without the
// lead's word (the lists' own second rows).
import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import runnerConfig from '../../vitest.config.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const QUICK = 'tests/QUICK-SET.txt';
export const SLOW = 'tests/SLOW-SET.txt';
/** The words of a list's first row that give the form of its rows. */
export const FORMS = Object.freeze({
  [QUICK]: 'One test file a line.',
  [SLOW]: 'One file a line: path, seconds, s.',
});

/**
 * A pattern of the runner's config as a test of a path: `**` any folders, `*` and `?` within one name, `{a,b}` one of
 * several, every other sign itself. Throws on a sign it does not read (a class in square brackets, a `!`, a round
 * bracket, a backslash, a brace within a brace), so that a new kind of pattern turns this file red and is not misread.
 */
export function patternTest(pattern) {
  if (typeof pattern !== 'string' || pattern === '') throw new Error('a pattern of vitest.config.ts is no text');
  const unread = pattern.match(/[[\]!()\\]/);
  if (unread) throw new Error(`the pattern "${pattern}" of vitest.config.ts holds "${unread[0]}", a sign this file does not read`);
  let out = '';
  let open = false;
  for (let i = 0; i < pattern.length; i += 1) {
    const c = pattern[i];
    if (c === '*' && pattern[i + 1] === '*') {
      const whole = (i === 0 || pattern[i - 1] === '/') && (i + 2 === pattern.length || pattern[i + 2] === '/');
      if (!whole) throw new Error(`the pattern "${pattern}" of vitest.config.ts holds "**" beside another sign of a name, which this file does not read`);
      if (pattern[i + 2] === '/') { out += '(?:[^/]+/)*'; i += 2; } else { out += '.*'; i += 1; }
    } else if (c === '*') out += '[^/]*';
    else if (c === '?') out += '[^/]';
    else if (c === '{') { if (open) throw new Error(`the pattern "${pattern}" of vitest.config.ts holds a brace within a brace, which this file does not read`); open = true; out += '(?:'; }
    else if (c === '}') { if (!open) throw new Error(`the pattern "${pattern}" of vitest.config.ts closes a brace it did not open`); open = false; out += ')'; }
    else if (c === ',' && open) out += '|';
    else out += c.replace(/[.+^$|]/, '\\$&');
  }
  if (open) throw new Error(`the pattern "${pattern}" of vitest.config.ts does not close its brace`);
  const re = new RegExp(`^${out}$`);
  return (path) => re.test(path);
}

/** The projects of the runner's config, each as { name, include, exclude }; the config itself where it names none. */
export function projectsOf(config) {
  const test = config?.test;
  if (!test || typeof test !== 'object') throw new Error('vitest.config.ts holds no `test`');
  const parts = Array.isArray(test.projects) && test.projects.length > 0 ? test.projects.map((p) => p?.test) : [test];
  return parts.map((part, i) => {
    if (!part || !Array.isArray(part.include) || part.include.length === 0) throw new Error(`project ${i + 1} of vitest.config.ts holds no \`include\``);
    return { name: part.name ?? `project ${i + 1}`, include: part.include, exclude: Array.isArray(part.exclude) ? part.exclude : [] };
  });
}

/** Whether the runner takes a path for a test file: a project includes it and does not exclude it. */
export function runnerTakes(config) {
  const projects = projectsOf(config).map((p) => ({ include: p.include.map(patternTest), exclude: p.exclude.map(patternTest) }));
  return (path) => projects.some((p) => p.include.some((t) => t(path)) && !p.exclude.some((t) => t(path)));
}

/**
 * Every file of a tree the walk comes to, as { path, name }. `entries(dir)` gives a folder's own entries as
 * { name, folder, file } (`dir` is '' for the root); an entry that is neither is passed by. The store of git is not
 * walked, and a folder is left unwalked only where every project excludes it whole by a pattern `<folder>/**`.
 * The one walk of this file: what a test file is and what a stray name is are both asked of the same files.
 */
function walkedFilesOf(config, entries) {
  const projects = projectsOf(config);
  const shut = (dir) => projects.every((p) => p.exclude.includes(`${dir}/**`));
  const found = [];
  const walk = (dir) => {
    for (const entry of entries(dir) ?? []) {
      const path = dir === '' ? entry.name : `${dir}/${entry.name}`;
      if (entry.folder) { if (!(dir === '' && entry.name === '.git') && !shut(path)) walk(path); }
      else if (entry.file) found.push({ path, name: entry.name });
    }
  };
  walk('');
  return found;
}

/** Every test file of a tree, sorted: every file of the walk (see walkedFilesOf) that the runner takes. */
export function testFilesOf(config, entries) {
  const takes = runnerTakes(config);
  return walkedFilesOf(config, entries).map((f) => f.path).filter(takes).sort();
}

/** The two marks by which a file's own name reads as a test file. */
export const NAMED_AS_TEST = Object.freeze(['.test.', '.spec.']);

/**
 * Every stray name of a tree, sorted: a file of the same walk whose own name holds one of the marks and that the
 * runner does not take. The name of a folder does not count, and a folder the config shuts whole is not walked, so
 * nothing in it is told.
 */
export function strayNamesOf(config, entries) {
  const takes = runnerTakes(config);
  return walkedFilesOf(config, entries).filter((f) => NAMED_AS_TEST.some((mark) => f.name.includes(mark)) && !takes(f.path)).map((f) => f.path).sort();
}

/**
 * The rows of a list, read in the form its first row gives: [{ row, path }] and the rows that are not in the form.
 * A row that begins with `#` is of the heading. In the quick set a row is a path and nothing else; in the slow set
 * it is a path, a space, the seconds, a space and `s`, with or without words after it.
 */
export function rowsOf(list, text) {
  const lines = String(text).replace(/\n$/, '').split('\n');
  const form = FORMS[list];
  const faults = [];
  if (!form || !(lines[0] ?? '').startsWith('#') || !(lines[0] ?? '').includes(form)) faults.push(`${list}: its first row does not give the form of its rows ("${form ?? 'no form is known for this list'}")`);
  const rows = [];
  lines.forEach((line, i) => {
    if (line.startsWith('#')) return;
    const row = i + 1;
    const got = list === SLOW ? line.match(/^(\S+) \S+ s(?: .*)?$/) : line.match(/^(\S+)$/);
    if (!got) faults.push(`${list} row ${row} is not in the form of the list: "${line.length > 80 ? `${line.slice(0, 80)}...` : line}"`);
    else rows.push({ row, path: got[1] });
  });
  return { rows, faults };
}

/**
 * What is wrong between the test files of a tree and its two lists, one fault a row of text; none where they are
 * whole. `files` are the test files, `takes(path)` whether the runner takes a path, `exists(path)` whether a file
 * lies there, `strays` the stray names (see strayNamesOf).
 */
export function setsFaults({ files, quickText, slowText, takes, exists, strays = [] }) {
  const quick = rowsOf(QUICK, quickText);
  const slow = rowsOf(SLOW, slowText);
  const faults = [...quick.faults, ...slow.faults];
  const inList = (rows) => { const by = new Map(); for (const r of rows) { if (!by.has(r.path)) by.set(r.path, []); by.get(r.path).push(r.row); } return by; };
  const lists = [[QUICK, inList(quick.rows)], [SLOW, inList(slow.rows)]];
  for (const [list, by] of lists) {
    for (const [path, rows] of by) {
      if (rows.length > 1) faults.push(`${list} names ${path} ${rows.length} times: rows ${rows.join(', ')}`);
      if (!exists(path)) faults.push(`${list} row ${rows[0]} names a file that is not there: ${path}`);
      else if (!takes(path)) faults.push(`${list} row ${rows[0]} names a file the runner does not take for a test file, by vitest.config.ts: ${path}`);
    }
  }
  const [, inQuick] = lists[0];
  const [, inSlow] = lists[1];
  for (const path of files) {
    if (inQuick.has(path) && inSlow.has(path)) faults.push(`${path} stands in both lists: ${QUICK} row ${inQuick.get(path)[0]} and ${SLOW} row ${inSlow.get(path)[0]}`);
    else if (!inQuick.has(path) && !inSlow.has(path)) faults.push(`${path} stands in neither list: no one runs it`);
  }
  for (const path of strays) faults.push(`${path} is named as a test file and the runner does not take it, by vitest.config.ts: no one runs it`);
  return faults;
}

// ---- the tree as it lies here -----------------------------------------------------------------------------------------

/**
 * The entries of a folder of a tree on this machine. A link counts as what it leads to, as the runner's own search
 * takes it: a link to a file is a file, a link to a folder is a folder. One link is not followed: a link that leads
 * to the folder it lies in or to a folder above it, which would never end; and a link that leads nowhere is nothing.
 */
export const entriesAt = (root) => (dir) => {
  let names;
  try { names = readdirSync(resolve(root, dir)); } catch { return []; }
  const here = realpathSync(resolve(root, dir));
  return names.map((name) => {
    try {
      const at = resolve(root, dir, name);
      const stat = statSync(at);
      if (!stat.isDirectory()) return { name, folder: false, file: stat.isFile() };
      const real = realpathSync(at);
      return { name, folder: !(here === real || here.startsWith(`${real}${sep}`)), file: false };
    } catch { return { name, folder: false, file: false }; }
  });
};
const entriesHere = entriesAt(ROOT);
const existsHere = (path) => { try { return statSync(resolve(ROOT, path)).isFile(); } catch { return false; } };
const textHere = (path) => (existsSync(resolve(ROOT, path)) ? readFileSync(resolve(ROOT, path), 'utf8') : null);

describe('the two lists of test files on this tree', () => {
  const files = testFilesOf(runnerConfig, entriesHere);
  const strays = strayNamesOf(runnerConfig, entriesHere);
  const quickText = textHere(QUICK);
  const slowText = textHere(SLOW);
  const takes = runnerTakes(runnerConfig);

  it('both lists are there, and the runner\'s config gives test files', () => {
    expect(quickText, `${QUICK} is missing`).not.toBeNull();
    expect(slowText, `${SLOW} is missing`).not.toBeNull();
    expect(files.length).toBeGreaterThan(0);
    // This file is one of them, by the runner's own rule, and stands in the quick set.
    expect(files).toContain('tests/tools/sets-whole.test.mjs');
    expect(rowsOf(QUICK, quickText).rows.map((r) => r.path)).toContain('tests/tools/sets-whole.test.mjs');
  });

  it('requires real command tests to run in both sets, including individual files', () => {
    const instruction = '# Every invocation of this set or any of its files must explicitly set REAL_COMMANDS_START=1.';
    for (const text of [quickText, slowText]) expect(text.split('\n').filter((row) => row === instruction)).toHaveLength(1);
  });

  it('every test file stands in exactly one of the two; no row stands twice; no row names a file that is not there', () => {
    const faults = setsFaults({ files, quickText, slowText, takes, exists: existsHere, strays });
    expect(faults, `${faults.length} fault(s) between the ${files.length} test files and the two lists:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('the counts add up: the rows of the two lists are the test files, each once', () => {
    const quick = rowsOf(QUICK, quickText).rows.map((r) => r.path);
    const slow = rowsOf(SLOW, slowText).rows.map((r) => r.path);
    expect(quick.length + slow.length).toBe(files.length);
    expect([...quick, ...slow].sort()).toEqual(files);
  });

  // The broken copies: the lists of this tree with one thing wrong, in memory only. Each is red once, by its own fault.
  describe('a broken copy of these lists is red, once, by its own fault', () => {
    const quickRows = () => rowsOf(QUICK, quickText).rows;
    const slowRows = () => rowsOf(SLOW, slowText).rows;
    const lines = (text) => text.replace(/\n$/, '').split('\n');
    const without = (text, row) => `${lines(text).filter((_, i) => i + 1 !== row).join('\n')}\n`;
    const withRow = (text, line) => `${text.replace(/\n$/, '')}\n${line}\n`;
    const faultsOn = (over) => setsFaults({ files, quickText, slowText, takes, exists: existsHere, strays, ...over });
    /** The tree as it lies here with one more file in one folder, in memory only. */
    const withFile = (path) => (dir) => {
      const at = path.lastIndexOf('/');
      const own = entriesHere(dir);
      return dir === path.slice(0, Math.max(at, 0)) ? [...own, { name: path.slice(at + 1), folder: false, file: true }] : own;
    };

    it('a file in neither: one row taken out of the quick set, and one out of the slow set', () => {
      const q = quickRows()[Math.floor(quickRows().length / 2)];
      expect(faultsOn({ quickText: without(quickText, q.row) })).toEqual([`${q.path} stands in neither list: no one runs it`]);
      const s = slowRows()[0];
      expect(faultsOn({ slowText: without(slowText, s.row) })).toEqual([`${s.path} stands in neither list: no one runs it`]);
    });

    it('a file in neither: a new test file that no list names', () => {
      const added = 'tests/tools/a-new-one.test.mjs';
      expect(takes(added)).toBe(true);
      expect(faultsOn({ files: [...files, added].sort() })).toEqual([`${added} stands in neither list: no one runs it`]);
    });

    it('a file in both: a row of the slow set written into the quick set too, and the other way', () => {
      const s = slowRows()[0];
      const quickEnd = lines(quickText).length + 1;
      expect(faultsOn({ quickText: withRow(quickText, s.path) })).toEqual([`${s.path} stands in both lists: ${QUICK} row ${quickEnd} and ${SLOW} row ${s.row}`]);
      const q = quickRows()[0];
      const slowEnd = lines(slowText).length + 1;
      expect(faultsOn({ slowText: withRow(slowText, `${q.path} 21 s`) })).toEqual([`${q.path} stands in both lists: ${QUICK} row ${q.row} and ${SLOW} row ${slowEnd}`]);
    });

    it('a row twice: in the quick set, and in the slow set with other seconds', () => {
      const q = quickRows()[3];
      expect(faultsOn({ quickText: withRow(quickText, q.path) })).toEqual([`${QUICK} names ${q.path} 2 times: rows ${q.row}, ${lines(quickText).length + 1}`]);
      const s = slowRows()[2];
      expect(faultsOn({ slowText: withRow(slowText, `${s.path} 999 s (a second measure)`) })).toEqual([`${SLOW} names ${s.path} 2 times: rows ${s.row}, ${lines(slowText).length + 1}`]);
    });

    it('a row of a missing file: in the quick set, and in the slow set', () => {
      const gone = 'tests/tools/no-such-file.test.mjs';
      expect(existsHere(gone)).toBe(false);
      expect(faultsOn({ quickText: withRow(quickText, gone) })).toEqual([`${QUICK} row ${lines(quickText).length + 1} names a file that is not there: ${gone}`]);
      expect(faultsOn({ slowText: withRow(slowText, `${gone} 30 s`) })).toEqual([`${SLOW} row ${lines(slowText).length + 1} names a file that is not there: ${gone}`]);
    });

    it('a row of a file that was there and went: the file is told missing, and not as a test file in neither', () => {
      const q = quickRows()[5];
      expect(faultsOn({ files: files.filter((f) => f !== q.path), exists: (path) => path !== q.path && existsHere(path) })).toEqual([`${QUICK} row ${q.row} names a file that is not there: ${q.path}`]);
    });

    it('a row of a file that is there and is no test file by the runner\'s rule', () => {
      for (const other of ['vitest.config.ts', 'tests/QUICK-SET.txt']) {
        expect(existsHere(other)).toBe(true);
        expect(faultsOn({ quickText: withRow(quickText, other) })).toEqual([`${QUICK} row ${lines(quickText).length + 1} names a file the runner does not take for a test file, by vitest.config.ts: ${other}`]);
      }
    });

    it('a row out of its list\'s form: seconds in the quick set, none in the slow set, an empty row', () => {
      const q = quickRows()[0];
      const s = slowRows()[0];
      const quickEnd = lines(quickText).length + 1;
      const slowEnd = lines(slowText).length + 1;
      expect(faultsOn({ quickText: withRow(quickText, `${s.path} 30 s`) })).toEqual([`${QUICK} row ${quickEnd} is not in the form of the list: "${s.path} 30 s"`]);
      expect(faultsOn({ slowText: withRow(slowText, q.path) })).toEqual([`${SLOW} row ${slowEnd} is not in the form of the list: "${q.path}"`]);
      expect(faultsOn({ slowText: withRow(slowText, `${q.path} 30`) })).toEqual([`${SLOW} row ${slowEnd} is not in the form of the list: "${q.path} 30"`]);
      expect(faultsOn({ quickText: withRow(quickText, '') })).toEqual([`${QUICK} row ${quickEnd} is not in the form of the list: ""`]);
    });

    it('a stray name: a file named as a test file where the runner does not take it', () => {
      const stray = (path) => `${path} is named as a test file and the runner does not take it, by vitest.config.ts: no one runs it`;
      for (const added of ['src/a-new-one.spec.ts', 'src/a-new-one.test.mjs', 'tests/tools/a-new-one.test.js', 'tools/a-new-one.test.mjs', 'a-new-one.test.ts']) {
        expect(takes(added), added).toBe(false);
        expect(existsHere(added), added).toBe(false);
        const found = strayNamesOf(runnerConfig, withFile(added));
        expect(found, added).toEqual([...strays, added].sort());
        // The same tree holds the same test files: the stray is no test file, and it alone is the fault.
        expect(testFilesOf(runnerConfig, withFile(added)), added).toEqual(files);
        expect(faultsOn({ strays: found }), added).toEqual([stray(added)]);
      }
      // In a folder every project shuts whole the same name is not told: the config says no test lies there.
      const shut = projectsOf(runnerConfig).map((p) => p.exclude.filter((e) => e.endsWith('/**')).map((e) => e.slice(0, -3)));
      const whole = shut[0].filter((dir) => shut.every((dirs) => dirs.includes(dir)));
      expect(whole.length).toBeGreaterThan(0);
      for (const dir of whole) expect(strayNamesOf(runnerConfig, withFile(`${dir}/a-new-one.spec.ts`)), dir).toEqual(strays);
      // A new file the runner takes is a test file in neither list, and no stray.
      expect(strayNamesOf(runnerConfig, withFile('tests/tools/a-new-one.test.mjs'))).toEqual(strays);
    });

    it('a list whose first row no longer gives the form is not read by guess', () => {
      const headless = `${lines(quickText).slice(1).join('\n')}\n`;
      expect(faultsOn({ quickText: headless })).toEqual([`${QUICK}: its first row does not give the form of its rows ("${FORMS[QUICK]}")`]);
      const other = slowText.replace(FORMS[SLOW], 'One file a line: seconds, s, path.');
      expect(faultsOn({ slowText: other })).toEqual([`${SLOW}: its first row does not give the form of its rows ("${FORMS[SLOW]}")`]);
    });

    it('two things wrong are two faults, each told', () => {
      const q = quickRows()[1];
      const got = faultsOn({ quickText: withRow(without(quickText, q.row), 'tests/tools/no-such-file.test.mjs') });
      expect(got).toEqual([`${QUICK} row ${lines(quickText).length} names a file that is not there: tests/tools/no-such-file.test.mjs`, `${q.path} stands in neither list: no one runs it`]);
    });
  });
});

// ---- the rule of the runner, read and not typed again ------------------------------------------------------------------

describe('what a test file is, read from vitest.config.ts', () => {
  it('reads the include and the exclude of every project the config names', () => {
    const projects = projectsOf(runnerConfig);
    // A config that names no projects is its own one project (GC-11): the case reads it and does not break on it.
    const named = Array.isArray(runnerConfig.test.projects) && runnerConfig.test.projects.length > 0 ? runnerConfig.test.projects.map((p) => p.test) : [runnerConfig.test];
    expect(projects.length).toBe(named.length);
    for (const [i, p] of projects.entries()) {
      expect(p.include).toBe(named[i].include);
      if (Array.isArray(named[i].exclude)) expect(p.exclude).toBe(named[i].exclude); else expect(p.exclude).toEqual([]);
    }
  });

  it('a config with no projects is read by its own include and exclude; one with no include is not read by guess', () => {
    expect(projectsOf({ test: { include: ['a/*.test.ts'], exclude: ['a/b/**'] } })).toEqual([{ name: 'project 1', include: ['a/*.test.ts'], exclude: ['a/b/**'] }]);
    expect(projectsOf({ test: { include: ['a/*.test.ts'] } })[0].exclude).toEqual([]);
    expect(() => projectsOf({})).toThrow('holds no `test`');
    expect(() => projectsOf({ test: {} })).toThrow('holds no `include`');
    expect(() => projectsOf({ test: { include: [] } })).toThrow('holds no `include`');
    expect(() => projectsOf({ test: { projects: [{ test: { include: ['a/**'] } }, { test: {} }] } })).toThrow('project 2 of vitest.config.ts holds no `include`');
  });

  it('a file is a test file where some project includes it and does not exclude it', () => {
    const config = { test: { projects: [
      { test: { name: 'others', include: ['src/**/*.test.ts', 'tests/**/*.test.{ts,mjs}'], exclude: ['out/**', 'tests/slow/page.test.mjs'] } },
      { test: { name: 'pages', include: ['tests/slow/page.test.mjs'], exclude: ['out/**'] } },
    ] } };
    const takes = runnerTakes(config);
    expect(takes('src/a.test.ts')).toBe(true);
    expect(takes('src/deep/er/a.test.ts')).toBe(true);
    expect(takes('tests/a.test.mjs')).toBe(true);
    expect(takes('tests/tools/a.test.ts')).toBe(true);
    expect(takes('tests/slow/page.test.mjs')).toBe(true); // shut out of one project, taken by the other
    expect(takes('src/a.test.mjs')).toBe(false);
    expect(takes('tests/a.test.js')).toBe(false);
    expect(takes('tests/a.test.mjs.txt')).toBe(false);
    expect(takes('tests/atest.mjs')).toBe(false);
    expect(takes('other/tests/a.test.mjs')).toBe(false);
    expect(takes('a.test.ts')).toBe(false);
    expect(takes('out/tests/a.test.mjs')).toBe(false);
    expect(runnerTakes({ test: { include: ['tests/**/*.test.mjs'], exclude: ['tests/out/**'] } })('tests/out/a.test.mjs')).toBe(false);
  });

  it('reads the signs of a pattern, and throws on one it does not read', () => {
    expect(patternTest('a/*.ts')('a/b.ts')).toBe(true);
    expect(patternTest('a/*.ts')('a/b/c.ts')).toBe(false);
    expect(patternTest('a/*.ts')('a/bxts')).toBe(false);
    expect(patternTest('a/**')('a/b/c.ts')).toBe(true);
    expect(patternTest('a/**')('ab/c.ts')).toBe(false);
    expect(patternTest('**/x.ts')('x.ts')).toBe(true);
    expect(patternTest('**/x.ts')('a/b/x.ts')).toBe(true);
    expect(patternTest('**/x.ts')('a/bx.ts')).toBe(false);
    expect(patternTest('a/?.ts')('a/b.ts')).toBe(true);
    expect(patternTest('a/?.ts')('a/bc.ts')).toBe(false);
    expect(patternTest('a.{ts,mjs}')('a.mjs')).toBe(true);
    expect(patternTest('a.{ts,mjs}')('a.tsmjs')).toBe(false);
    expect(patternTest('a,b')('a,b')).toBe(true);
    expect(patternTest('a+b$')('a+b$')).toBe(true);
    for (const unread of ['a/[bc].ts', '!a/**', 'a/(b|c).ts', 'a\\b', 'a**/b', 'a/**b', '{a,{b,c}}', 'a}', '{a,b', '']) expect(() => patternTest(unread), unread).toThrow();
  });

  it('finds the test files of a made-up tree: no store of git, no folder every project shuts whole, nothing that is neither file nor folder', () => {
    const tree = {
      'src/a.test.ts': 1, 'src/a.ts': 1, 'src/deep/b.test.ts': 1, 'tests/c.test.mjs': 1, 'tests/tools/d.test.ts': 1, 'tests/e.txt': 1,
      'out/tests/f.test.mjs': 1, 'node_modules/x/tests/g.test.mjs': 1, '.git/tests/h.test.mjs': 1, 'tests/pages/i.test.mjs': 1, 'tests/.git/j.test.mjs': 1,
    };
    const asked = [];
    const entries = (dir) => {
      asked.push(dir);
      const under = dir === '' ? '' : `${dir}/`;
      const names = new Map();
      for (const path of Object.keys(tree)) {
        if (!path.startsWith(under)) continue;
        const rest = path.slice(under.length).split('/');
        names.set(rest[0], { name: rest[0], folder: rest.length > 1, file: rest.length === 1 });
      }
      // an entry that is neither a folder nor a file, with the name of a test file
      if (dir === 'tests') names.set('neither.test.mjs', { name: 'neither.test.mjs', folder: false, file: false });
      return [...names.values()];
    };
    const include = ['src/**/*.test.ts', 'tests/**/*.test.{ts,mjs}'];
    const config = { test: { projects: [
      { test: { include, exclude: ['out/**', 'node_modules/**', 'tests/pages/i.test.mjs'] } },
      { test: { include: ['tests/pages/i.test.mjs'], exclude: ['out/**', 'node_modules/**'] } },
    ] } };
    expect(testFilesOf(config, entries)).toEqual(['src/a.test.ts', 'src/deep/b.test.ts', 'tests/.git/j.test.mjs', 'tests/c.test.mjs', 'tests/pages/i.test.mjs', 'tests/tools/d.test.ts']);
    expect(asked).not.toContain('out');
    expect(asked).not.toContain('node_modules');
    expect(asked).not.toContain('.git');
    // A folder only one project shuts is walked: the other project may take a file of it.
    const half = { test: { projects: [{ test: { include, exclude: ['tests/tools/**'] } }, { test: { include: ['tests/tools/d.test.ts'], exclude: [] } }] } };
    expect(testFilesOf(half, entries)).toContain('tests/tools/d.test.ts');
  });

  it('finds the stray names of a made-up tree: the file\'s own name with a mark, not taken, in no folder shut whole', () => {
    const tree = [
      // taken by the runner: no stray
      'src/a.test.ts', 'tests/c.test.mjs', 'tests/pages/i.test.mjs',
      // no mark in the file's own name: no stray
      'src/a.ts', 'src/test.ts', 'src/atest.ts', 'src/a.test', 'src/a.spec', 'src/b.spec.d/c.ts', 'tests/e.txt',
      // strays
      'src/a.spec.ts', 'src/a.test.mjs', 'src/deep/.test.ts.snap', 'tests/a.test.js', 'tests/a.test.mjs.txt', 'tools/x.test.mjs', 'y.spec.ts', 'half/z.test.ts',
      // shut whole by every project, and the store of git: not told
      'out/tests/f.spec.mjs', 'node_modules/x/g.test.js', '.git/h.spec.ts',
    ];
    const asked = [];
    const entries = (dir) => {
      asked.push(dir);
      const under = dir === '' ? '' : `${dir}/`;
      const names = new Map();
      for (const path of tree) {
        if (!path.startsWith(under)) continue;
        const rest = path.slice(under.length).split('/');
        names.set(rest[0], { name: rest[0], folder: rest.length > 1, file: rest.length === 1 });
      }
      // an entry that is neither a folder nor a file, with the name of a stray
      if (dir === 'src') names.set('neither.spec.ts', { name: 'neither.spec.ts', folder: false, file: false });
      return [...names.values()];
    };
    const include = ['src/**/*.test.ts', 'tests/**/*.test.{ts,mjs}'];
    const config = { test: { projects: [
      { test: { include, exclude: ['out/**', 'node_modules/**', 'half/**', 'tests/pages/i.test.mjs'] } },
      { test: { include: ['tests/pages/i.test.mjs'], exclude: ['out/**', 'node_modules/**'] } },
    ] } };
    // half/ is shut by one project alone: it is walked, and the stray in it is told.
    expect(strayNamesOf(config, entries)).toEqual(['half/z.test.ts', 'src/a.spec.ts', 'src/a.test.mjs', 'src/deep/.test.ts.snap', 'tests/a.test.js', 'tests/a.test.mjs.txt', 'tools/x.test.mjs', 'y.spec.ts']);
    expect(asked).not.toContain('out');
    expect(asked).not.toContain('node_modules');
    expect(asked).not.toContain('.git');
    // The marks are these two and no more, typed once.
    expect(NAMED_AS_TEST).toEqual(['.test.', '.spec.']);
    // A config with no projects: one project, its own folders shut whole.
    expect(strayNamesOf({ test: { include, exclude: ['src/**'] } }, entries)).toEqual(['half/z.test.ts', 'node_modules/x/g.test.js', 'out/tests/f.spec.mjs', 'tests/a.test.js', 'tests/a.test.mjs.txt', 'tools/x.test.mjs', 'y.spec.ts']);
    // A stray is told by setsFaults by its name, after the faults of the lists.
    const quickText = `# ${FORMS[QUICK]}\ntests/c.test.mjs\n`;
    const slowText = `# ${FORMS[SLOW]}\n`;
    expect(setsFaults({ files: ['tests/c.test.mjs'], quickText, slowText, takes: () => true, exists: () => true, strays: ['src/a.spec.ts', 'y.spec.ts'] })).toEqual([
      'src/a.spec.ts is named as a test file and the runner does not take it, by vitest.config.ts: no one runs it',
      'y.spec.ts is named as a test file and the runner does not take it, by vitest.config.ts: no one runs it',
    ]);
    expect(setsFaults({ files: ['tests/c.test.mjs'], quickText, slowText, takes: () => true, exists: () => true })).toEqual([]);
  });

  it('on a real folder a link counts as what it leads to, and a link to a folder above itself is not followed', () => {
    const root = mkdtempSync(join(tmpdir(), 'sets-whole-'));
    try {
      mkdirSync(join(root, 'tests', 'deep'), { recursive: true });
      mkdirSync(join(root, 'elsewhere'));
      writeFileSync(join(root, 'tests', 'a.test.mjs'), '');
      writeFileSync(join(root, 'tests', 'deep', 'b.test.mjs'), '');
      writeFileSync(join(root, 'elsewhere', 'c.test.mjs'), '');
      let linked = true;
      try {
        symlinkSync(join(root, 'tests', 'a.test.mjs'), join(root, 'tests', 'a-link.test.mjs'));
        symlinkSync(join(root, 'elsewhere'), join(root, 'tests', 'other'));
        symlinkSync(join(root, 'tests'), join(root, 'tests', 'deep', 'up'));
        symlinkSync(join(root, 'tests', 'deep'), join(root, 'tests', 'deep', 'self'));
        symlinkSync(join(root, 'no-such-place'), join(root, 'tests', 'gone.test.mjs'));
      } catch { linked = false; }
      const found = testFilesOf({ test: { include: ['tests/**/*.test.mjs'], exclude: [] } }, entriesAt(root));
      // A machine that cannot make a link holds the plain files alone.
      expect(found).toEqual(linked ? ['tests/a-link.test.mjs', 'tests/a.test.mjs', 'tests/deep/b.test.mjs', 'tests/other/c.test.mjs'] : ['tests/a.test.mjs', 'tests/deep/b.test.mjs']);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});
