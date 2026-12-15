// The reader of two kept test reports (tools/test-seconds.mjs, tools/lib/test-seconds.mjs; the lead's mail of
// Dec 15, 2026, 10:40:55 AM MT, row 3). The gate keeps the plain report of each of its test runs as text under
// out/work/gates/. The tool reads two such texts and prints each file's seconds, longest first, and every file
// whose verdict differs or that stands in one report alone. It judges nothing and no check reads it.
// This file fails where a row of a file is not read as the runner prints it (with the gate's NO_COLOR, with colour
// codes, with no project), where a row of a case, of a stack or of a red heading is taken for a file, where a row
// with a mark the tool does not know is dropped without a word, where a file that differs, stands alone or stands
// twice is not named, where rows are left out of the print without their count, and where the tool writes a file.
// The first sample is the true text of a run of the runner this tree pins, kept as the gate keeps it; the last
// case makes such a run anew, so that a runner that prints its rows in another form turns this file red.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { layReports, readReport, secondsText } from '../../tools/lib/test-seconds.mjs';
import { rootPath } from '../../tools/lib/config.mjs';

const made = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
const room = () => { const dir = mkdtempSync(join(tmpdir(), 'test-seconds-')); made.push(dir); return dir; };

/** The text of a run of vitest 4.1.12 over six small files in two projects, with NO_COLOR as the gate sets it. */
const KEPT = [
  '',
  ' RUN  v4.1.12 /tmp/ts1',
  '',
  ' ↓ |others| tests/skipped.test.mjs (2 tests | 2 skipped)',
  ' ❯ |others| tests/red.test.mjs (3 tests | 1 failed | 1 skipped) 9ms',
  '     × fails (in a bracket) 12ms 8ms',
  '     ✓ holds 0ms',
  '     ↓ waits',
  ' ✓ |others| src/one.test.ts (1 test) 3ms',
  ' ❯ |others| tests/broken.test.mjs (0 test)',
  ' ✓ |others| tests/green.test.mjs (2 tests) 425ms',
  '   ✓ holds slowly  421ms',
  ' ✓ |pages| tests/page.test.mjs (1 test) 1211ms',
  '   ✓ page  1207ms',
  '',
  '⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯',
  '',
  ' FAIL  |others| tests/broken.test.mjs [ tests/broken.test.mjs ]',
  'Error: broke at the top',
  ' ❯ tests/broken.test.mjs:2:7',
  "      1| import { it } from 'vitest';",
  "      2| throw new Error('broke at the top');",
  '',
  '⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯',
  '',
  ' FAIL  |others| tests/red.test.mjs > a group > fails (in a bracket) 12ms',
  'AssertionError: expected 1 to be 2 // Object.is equality',
  ' ❯ tests/red.test.mjs:2:79',
  '',
  ' Test Files  2 failed | 3 passed | 1 skipped (6)',
  '      Tests  1 failed | 5 passed | 3 skipped (9)',
  '   Start at  17:41:25',
  '   Duration  2.12s (transform 114ms, setup 0ms, import 156ms, tests 1.65s, environment 1ms)',
  '',
].join('\n');

const row = (file, more) => ({ file, ...more });

describe('a kept test report', () => {
  it('is read a file a row, as the runner prints it under the gate: the mark, the project, the tests, the milliseconds', () => {
    const got = readReport(KEPT);
    expect(got.rows.map(({ file, project, verdict, tests, said, ms, at }) => ({ file, project, verdict, tests, said, ms, at }))).toEqual([
      row('tests/skipped.test.mjs', { project: 'others', verdict: 'skipped', tests: 2, said: '2 tests | 2 skipped', ms: null, at: 4 }),
      row('tests/red.test.mjs', { project: 'others', verdict: 'red', tests: 3, said: '3 tests | 1 failed | 1 skipped', ms: 9, at: 5 }),
      row('src/one.test.ts', { project: 'others', verdict: 'green', tests: 1, said: '1 test', ms: 3, at: 9 }),
      row('tests/broken.test.mjs', { project: 'others', verdict: 'red', tests: 0, said: '0 test', ms: null, at: 10 }),
      row('tests/green.test.mjs', { project: 'others', verdict: 'green', tests: 2, said: '2 tests', ms: 425, at: 11 }),
      row('tests/page.test.mjs', { project: 'pages', verdict: 'green', tests: 1, said: '1 test', ms: 1211, at: 13 }),
    ]);
    expect(got.unread).toEqual([]);
  });

  it('takes no row of a case, of a stack or of a red heading for a file', () => {
    const files = readReport(KEPT).rows.map((r) => r.file);
    expect(files).toHaveLength(6);
    expect(files.filter((f) => f === 'tests/broken.test.mjs')).toHaveLength(1);
    expect(files.filter((f) => f === 'tests/red.test.mjs')).toHaveLength(1);
    // A case whose own name ends as a file's row ends is still a case: it stands further in.
    expect(readReport('   ✓ reads tests/a.test.mjs (2 tests) 12ms\n     × tests/b.test.mjs (1 test) 4ms').rows).toEqual([]);
    expect(readReport(' ❯ tests/broken.test.mjs:2:7\n FAIL  |others| tests/red.test.mjs (1 test) 4ms').rows).toEqual([]);
  });

  it('holds its own count of files, of tests and its length, and says so where they are absent', () => {
    const got = readReport(KEPT);
    expect(got.count).toEqual({ said: '2 failed | 3 passed | 1 skipped (6)', total: 6 });
    expect(got.tests).toBe('1 failed | 5 passed | 3 skipped (9)');
    expect(got.duration).toBe('2.12s (transform 114ms, setup 0ms, import 156ms, tests 1.65s, environment 1ms)');
    // A report cut before its end holds its rows and no count.
    const cut = readReport(KEPT.split('\n').slice(0, 12).join('\n'));
    expect(cut.rows).toHaveLength(5);
    expect(cut.count).toBeNull();
    expect(cut.tests).toBeNull();
    expect(cut.duration).toBeNull();
    // A count row with no number in a bracket is kept as said, with no total.
    expect(readReport(' Test Files  no tests\n').count).toEqual({ said: 'no tests', total: null });
  });

  it('is read the same with colour codes in it, with the project between spaces, and with no project at all', () => {
    const coloured = ' \u001b[31m❯\u001b[39m \u001b[30m\u001b[43m others \u001b[49m\u001b[39m tests/red.test.mjs \u001b[2m(\u001b[22m\u001b[2m3 tests\u001b[22m\u001b[2m | \u001b[22m\u001b[31m1 failed\u001b[39m\u001b[2m | \u001b[22m\u001b[33m1 skipped\u001b[39m\u001b[2m)\u001b[22m\u001b[32m 9\u001b[2mms\u001b[22m\u001b[39m';
    const pick = ({ file, project, verdict, tests, ms }) => ({ file, project, verdict, tests, ms });
    expect(readReport(coloured).rows.map(pick)).toEqual([{ file: 'tests/red.test.mjs', project: 'others', verdict: 'red', tests: 3, ms: 9 }]);
    expect(readReport(' ✓  pages  tests/core/page.test.mjs (41 tests) 1181234ms').rows.map(pick)).toEqual([{ file: 'tests/core/page.test.mjs', project: 'pages', verdict: 'green', tests: 41, ms: 1181234 }]);
    expect(readReport(' ✓ tests/green.test.mjs (1 test) 4ms').rows.map(pick)).toEqual([{ file: 'tests/green.test.mjs', project: null, verdict: 'green', tests: 1, ms: 4 }]);
    // Rows that end with a return sign, as a text from another system may: read as the others.
    expect(readReport(' ✓ |others| a.test.ts (1 test) 4ms\r\n ✓ |others| b.test.ts (1 test) 5ms\r\n').rows.map((r) => r.file)).toEqual(['a.test.ts', 'b.test.ts']);
  });

  it('reads a time of 0, a row with the heap behind it, a file of waiting cases and a file that never ended', () => {
    const got = readReport([
      ' ✓ |others| a.test.ts (1 test) 0ms',
      ' ✓ |others| b.test.ts (2 tests) 31ms 12 MB heap used',
      ' □ |others| c.test.ts (2 tests | 2 todo)',
      ' · |others| d.test.ts (0 test)',
      ' ❯ |others| e.test.ts (4 tests | 1 failed | 1 skipped | 1 todo) 7ms',
    ].join('\n'));
    expect(got.rows.map((r) => [r.file, r.verdict, r.ms])).toEqual([['a.test.ts', 'green', 0], ['b.test.ts', 'green', 31], ['c.test.ts', 'todo', null], ['d.test.ts', 'not ended', null], ['e.test.ts', 'red', 7]]);
    expect(got.unread).toEqual([]);
  });

  it('names a row that has the form of a file\'s row and a mark it does not know, and counts it as no file', () => {
    const got = readReport(' ✓ |others| a.test.ts (1 test) 3ms\n ? |others| b.test.ts (1 test) 3ms\n');
    expect(got.rows.map((r) => r.file)).toEqual(['a.test.ts']);
    expect(got.unread).toEqual([{ at: 2, text: ' ? |others| b.test.ts (1 test) 3ms' }]);
  });
});

const report = (...rows) => readReport(rows.join('\n'));

describe('two reports laid side by side', () => {
  const a = report(
    ' ✓ |others| quick.test.ts (1 test) 3ms',
    ' ✓ |pages| long.test.mjs (4 tests) 1181000ms',
    ' ✓ |others| turned.test.ts (2 tests) 900ms',
    ' ↓ |others| waits.test.ts (1 test | 1 skipped)',
    ' ✓ |others| gone.test.ts (1 test) 60ms',
    ' ✓ |others| grew.test.ts (2 tests) 40ms',
    ' ✓ |others| twice.test.ts (1 test) 10ms',
    ' ❯ |others| twice.test.ts (1 test | 1 failed) 12ms',
    ' Test Files  1 failed | 6 passed | 1 skipped (8)',
  );
  const b = report(
    ' ✓ |others| grew.test.ts (3 tests) 45ms',
    ' ❯ |others| turned.test.ts (2 tests | 1 failed) 120500ms',
    ' ✓ |pages| long.test.mjs (4 tests) 1200000ms',
    ' ✓ |others| quick.test.ts (1 test) 2ms',
    ' ↓ |others| waits.test.ts (1 test | 1 skipped)',
    ' ✓ |others| new.test.ts (1 test) 700ms',
    ' ✓ |others| twice.test.ts (1 test) 11ms',
    ' Test Files  1 failed | 5 passed | 1 skipped (7)',
  );
  // Laid when the cases start, so that a fault of the laying turns these cases red and hides no other.
  let laid;
  beforeAll(() => { laid = layReports(a, b); });

  it('holds each file once, the longest first by the longer of its two times, the files with no time last', () => {
    expect(laid.files.map((f) => [f.file, f.a?.ms ?? null, f.b?.ms ?? null])).toEqual([
      ['long.test.mjs', 1181000, 1200000],
      ['turned.test.ts', 900, 120500],
      ['new.test.ts', null, 700],
      ['gone.test.ts', 60, null],
      ['grew.test.ts', 40, 45],
      ['quick.test.ts', 3, 2],
      ['waits.test.ts', null, null],
    ]);
  });

  it('names every file whose verdict differs, that stands in one report alone, and whose count of tests differs', () => {
    expect(laid.differs.map((f) => [f.file, f.a.verdict, f.b.verdict])).toEqual([['turned.test.ts', 'green', 'red']]);
    expect(laid.aAlone.map((f) => f.file)).toEqual(['gone.test.ts']);
    expect(laid.bAlone.map((f) => f.file)).toEqual(['new.test.ts']);
    expect(laid.testsDiffer.map((f) => [f.file, f.a.tests, f.b.tests])).toEqual([['grew.test.ts', 2, 3]]);
  });

  it('lays a file that stands more than once in a report apart, with every row of it, and compares it with nothing', () => {
    expect(laid.twice.map((t) => [t.file, t.a.map((r) => `${r.verdict} ${r.ms}`), t.b.map((r) => `${r.verdict} ${r.ms}`)])).toEqual([['twice.test.ts', ['green 10', 'red 12'], ['green 11']]]);
    for (const list of [laid.files, laid.differs, laid.aAlone, laid.bAlone, laid.testsDiffer]) expect(list.map((f) => f.file)).not.toContain('twice.test.ts');
  });

  it('finds nothing between a report and itself', () => {
    const same = layReports(report(' ✓ a.test.ts (1 test) 3ms', ' ❯ b.test.ts (1 test | 1 failed) 4ms'), report(' ❯ b.test.ts (1 test | 1 failed) 4ms', ' ✓ a.test.ts (1 test) 3ms'));
    expect([same.differs, same.aAlone, same.bAlone, same.twice, same.testsDiffer]).toEqual([[], [], [], [], []]);
    expect(same.files.map((f) => f.file)).toEqual(['b.test.ts', 'a.test.ts']);
  });

  it('is printed in plain rows: the counts, the seconds, what differs, and that it judges nothing', () => {
    const text = secondsText({ names: ['serial.txt', 'two.txt'], reports: [a, b] });
    expect(text).toEqual([
      'test seconds: A is serial.txt, B is two.txt',
      'A: 8 rows of files read; the report\'s own count of files: 1 failed | 6 passed | 1 skipped (8); 7 with a time, 1182.0 s together',
      'A: the report holds no row of its length: the run may not have ended',
      'B: 7 rows of files read; the report\'s own count of files: 1 failed | 5 passed | 1 skipped (7); 6 with a time, 1321.3 s together',
      'B: the report holds no row of its length: the run may not have ended',
      'seconds by file, the longest first (A s, B s, B less A, project, file); 7 files:',
      '    1181.0    1200.0     +19.0  pages   long.test.mjs',
      '       0.9     120.5    +119.6  others  turned.test.ts',
      '         -       0.7         -  others  new.test.ts',
      '       0.1         -         -  others  gone.test.ts',
      '       0.0       0.0       0.0  others  grew.test.ts',
      '       0.0       0.0       0.0  others  quick.test.ts',
      '         -         -         -  others  waits.test.ts',
      'the verdict differs: 1 file',
      '  turned.test.ts: A green (2 tests), B red (2 tests | 1 failed)',
      'stands in A alone: 1 file',
      '  gone.test.ts: green (1 test)',
      'stands in B alone: 1 file',
      '  new.test.ts: green (1 test)',
      'stands more than once in a report, compared with nothing: 1 file',
      '  twice.test.ts: A green (1 test) 0.0 s, red (1 test | 1 failed) 0.0 s; B green (1 test) 0.0 s',
      'the count of tests differs: 1 file',
      '  grew.test.ts: A 2, B 3',
      'This print judges nothing. It says what the two texts hold; the gate\'s own lines stay the judge.',
    ]);
  });

  it('says how many rows it leaves out where fewer are asked for, and leaves no finding out with them', () => {
    const text = secondsText({ names: ['serial.txt', 'two.txt'], reports: [a, b], top: 2 });
    expect(text.filter((r) => /^\s+[\d.-]+\s+[\d.-]+\s/.test(r))).toHaveLength(2);
    expect(text).toContain('seconds by file, the longest first (A s, B s, B less A, project, file); the first 2 of 7 files, 5 not printed:');
    for (const head of ['the verdict differs: 1 file', 'stands in A alone: 1 file', 'stands in B alone: 1 file', 'the count of tests differs: 1 file']) expect(text).toContain(head);
  });

  it('says where the rows read are not as many as the report\'s own count, and where a row was not read', () => {
    const short = report(' ✓ a.test.ts (1 test) 3ms', ' ? b.test.ts (1 test) 3ms', ' Test Files  2 passed (2)', '   Duration  1.00s (tests 6ms)');
    const text = secondsText({ names: ['one.txt'], reports: [short] });
    expect(text).toEqual([
      'test seconds: A is one.txt',
      'A: 1 row of files read; the report\'s own count of files: 2 passed (2); 1 with a time, 0.0 s together',
      'A: the rows read (1) and the report\'s own count (2) are not the same number: what follows may not be the whole run',
      'A: the report\'s own row of its length: 1.00s (tests 6ms)',
      'A: 1 row has the form of a file\'s row and a mark this tool does not know; it is counted as no file:',
      '  row 2:  ? b.test.ts (1 test) 3ms',
      'seconds by file, the longest first (A s, project, file); 1 file:',
      '       0.0  -  a.test.ts',
      'stands more than once in the report: 0 files',
      'This print judges nothing. It says what the one text holds; the gate\'s own lines stay the judge.',
    ]);
  });

  it('says where one text holds more than one run, and lays the files of the second apart as standing twice', () => {
    const glued = readReport(`${KEPT}\n${KEPT}`);
    expect(glued.runs).toBe(2);
    expect(readReport(KEPT).runs).toBe(1);
    const text = secondsText({ names: ['glued.txt'], reports: [glued] });
    expect(text.slice(0, 5)).toEqual([
      'test seconds: A is glued.txt',
      'A: 12 rows of files read; the report\'s own count of files: 2 failed | 3 passed | 1 skipped (6); 8 with a time, 3.3 s together',
      'A: the rows read (12) and the report\'s own count (6) are not the same number: what follows may not be the whole run',
      'A: the text holds 2 count rows: more than one run stands in it',
      'A: the report\'s own row of its length: 2.12s (transform 114ms, setup 0ms, import 156ms, tests 1.65s, environment 1ms)',
    ]);
    expect(text.slice(5, 7)).toEqual(['seconds by file, the longest first (A s, project, file); 0 files:', 'stands more than once in the report: 6 files']);
    expect(text).toContain('  tests/page.test.mjs: green (1 test) 1.2 s, green (1 test) 1.2 s');
    expect(text).toContain('  tests/broken.test.mjs: red (0 test) - s, red (0 test) - s');
  });

  it('with one report prints the seconds alone', () => {
    const text = secondsText({ names: ['kept.txt'], reports: [readReport(KEPT)] });
    expect(text.slice(0, 3)).toEqual([
      'test seconds: A is kept.txt',
      'A: 6 rows of files read; the report\'s own count of files: 2 failed | 3 passed | 1 skipped (6); 4 with a time, 1.6 s together',
      'A: the report\'s own row of its length: 2.12s (transform 114ms, setup 0ms, import 156ms, tests 1.65s, environment 1ms)',
    ]);
    expect(text.slice(3)).toEqual([
      'seconds by file, the longest first (A s, project, file); 6 files:',
      '       1.2  pages   tests/page.test.mjs',
      '       0.4  others  tests/green.test.mjs',
      '       0.0  others  tests/red.test.mjs',
      '       0.0  others  src/one.test.ts',
      '         -  others  tests/broken.test.mjs',
      '         -  others  tests/skipped.test.mjs',
      'stands more than once in the report: 0 files',
      'This print judges nothing. It says what the one text holds; the gate\'s own lines stay the judge.',
    ]);
    expect(text.some((r) => /differs|alone/.test(r))).toBe(false);
  });

  it('shows both projects where a file stands under one in A and under another in B, and every heading where nothing is found', () => {
    const text = secondsText({ names: ['a', 'b'], reports: [report(' ✓ |others| moved.test.mjs (1 test) 2000ms'), report(' ✓ |pages| moved.test.mjs (1 test) 3000ms')] });
    expect(text.slice(5)).toEqual([
      'seconds by file, the longest first (A s, B s, B less A, project, file); 1 file:',
      '       2.0       3.0      +1.0  others/pages  moved.test.mjs',
      'the verdict differs: 0 files',
      'stands in A alone: 0 files',
      'stands in B alone: 0 files',
      'stands more than once in a report, compared with nothing: 0 files',
      'the count of tests differs: 0 files',
      'This print judges nothing. It says what the two texts hold; the gate\'s own lines stay the judge.',
    ]);
  });
});

describe('the tool as a command', () => {
  const tool = rootPath('tools', 'test-seconds.mjs');
  const run = (args, cwd) => spawnSync(process.execPath, [tool, ...args], { cwd, encoding: 'utf8' });
  const dir = room();
  writeFileSync(join(dir, 'a.txt'), KEPT);
  writeFileSync(join(dir, 'b.txt'), KEPT.replace(' ✓ |pages| tests/page.test.mjs (1 test) 1211ms', ' ❯ |pages| tests/page.test.mjs (1 test | 1 failed) 2400ms'));

  it('reads two reports by their paths, prints the rows of the library, ends 0 and writes no file', () => {
    const before = readdirSync(dir).sort();
    const got = run(['a.txt', 'b.txt'], dir);
    expect(got.status).toBe(0);
    expect(got.stdout.trimEnd().split('\n')).toEqual(secondsText({ names: ['a.txt', 'b.txt'], reports: [readReport(KEPT), readReport(readFileSync(join(dir, 'b.txt'), 'utf8'))] }));
    expect(got.stdout).toContain('  tests/page.test.mjs: A green (1 test), B red (1 test | 1 failed)');
    expect(readdirSync(dir).sort()).toEqual(before);
  });

  it('ends 0 on two reports that differ and on reds in them: its end code says only that it could read', () => {
    expect(run(['b.txt', 'a.txt'], dir).status).toBe(0);
    expect(run(['b.txt'], dir).status).toBe(0);
    expect(run(['a.txt', 'b.txt', '--top', '1'], dir).stdout).toContain('the first 1 of 6 files, 5 not printed:');
  });

  it('ends 1 and says why: with no path, with three, with a path that is not there, with a text that holds no row of a file, with a count that is no whole number above 0, with a flag it does not know', () => {
    writeFileSync(join(dir, 'none.txt'), 'npm error\nno report here\n');
    const cases = [
      [[], /name one kept report or two/],
      [['a.txt', 'b.txt', 'a.txt'], /name one kept report or two/],
      [['a.txt', 'absent.txt'], /absent\.txt cannot be read/],
      [['a.txt', 'none.txt'], /none\.txt holds no row of a test file/],
      [['a.txt', '--top', '0'], /--top takes a whole number above 0/],
      [['a.txt', '--top', '2.5'], /--top takes a whole number above 0/],
      [['a.txt', '--top'], /--top takes a whole number above 0/],
      [['a.txt', '--tpo', '3'], /does not know --tpo/],
    ];
    for (const [args, why] of cases) {
      const got = run(args, dir);
      expect(got.status, args.join(' ')).toBe(1);
      expect(got.stderr, args.join(' ')).toMatch(why);
    }
  });

  it('only reads: the library takes in nothing, the tool takes in the read of a file and no write, and no other tool names either', () => {
    const lib = readFileSync(rootPath('tools', 'lib', 'test-seconds.mjs'), 'utf8');
    const text = readFileSync(tool, 'utf8');
    expect(lib.split('\n').filter((line) => /^\s*import\b|\bimport\(|\brequire\(/.test(line))).toEqual([]);
    expect(text.split('\n').filter((line) => /^\s*import\b/.test(line))).toEqual([
      "import { readFileSync } from 'node:fs';",
      "import { readFlags } from './lib/config.mjs';",
      "import { readReport, secondsText } from './lib/test-seconds.mjs';",
    ]);
    expect(text).not.toMatch(/\bimport\(|\brequire\(|process\.exitCode/);
    const others = [...readdirSync(rootPath('tools')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', f]), ...readdirSync(rootPath('tools', 'lib')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', 'lib', f])]
      .filter((parts) => parts.at(-1) !== 'test-seconds.mjs');
    expect(others.length).toBeGreaterThan(10);
    expect(others.filter((parts) => /test-seconds/.test(readFileSync(rootPath(...parts), 'utf8'))).map((parts) => parts.join('/'))).toEqual([]);
  });
});

describe('the runner this tree pins', () => {
  it('prints its rows in the form the tool reads: a small run made here, as the gate starts one, is read whole', () => {
    const root = room();
    symlinkSync(rootPath('node_modules'), join(root, 'node_modules'), 'dir');
    mkdirSync(join(root, 'tests'));
    writeFileSync(join(root, 'vitest.config.mjs'), [
      "import { defineConfig } from 'vitest/config';",
      "const include = ['tests/**/*.test.mjs'];",
      "const pageFiles = ['tests/page.test.mjs'];",
      "export default defineConfig({ cacheDir: 'cache', test: { include, projects: [",
      "  { test: { name: 'others', include, exclude: pageFiles, environment: 'node' } },",
      "  { test: { name: 'pages', include: pageFiles, environment: 'node', fileParallelism: false } },",
      '] } });',
      '',
    ].join('\n'));
    const head = "import { describe, expect, it } from 'vitest';\n";
    writeFileSync(join(root, 'tests', 'green.test.mjs'), `${head}it('holds', () => { expect(1).toBe(1); });\nit('holds too', () => {});\n`);
    writeFileSync(join(root, 'tests', 'red.test.mjs'), `${head}it('fails (in a bracket) 12ms', () => { expect(1).toBe(2); });\nit('holds', () => {});\nit.skip('waits', () => {});\n`);
    writeFileSync(join(root, 'tests', 'skipped.test.mjs'), `${head}describe.skip('all wait', () => { it('one', () => {}); });\n`);
    writeFileSync(join(root, 'tests', 'broken.test.mjs'), `${head}throw new Error('broke at the top');\n`);
    writeFileSync(join(root, 'tests', 'page.test.mjs'), `${head}it('page', async () => { await new Promise((r) => setTimeout(r, 30)); });\n`);
    // As tools/gate.mjs starts it: no colour, the plain report, both streams kept one behind the other.
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(VITEST|VITE_|NODE_ENV|TEST$|PAGE_PART)/.test(key)));
    const got = spawnSync(process.execPath, [rootPath('node_modules', 'vitest', 'vitest.mjs'), 'run'], { cwd: root, encoding: 'utf8', env: { ...env, NO_COLOR: '1', FORCE_COLOR: '0' } });
    expect(got.status).toBe(1);
    const read = readReport(`${got.stdout || ''}${got.stderr || ''}`);
    expect(read.unread).toEqual([]);
    expect(read.rows.map((r) => [r.file, r.project, r.verdict, r.tests, r.ms === null ? 'no time' : 'a time']).sort()).toEqual([
      ['tests/broken.test.mjs', 'others', 'red', 0, 'no time'],
      ['tests/green.test.mjs', 'others', 'green', 2, 'a time'],
      ['tests/page.test.mjs', 'pages', 'green', 1, 'a time'],
      ['tests/red.test.mjs', 'others', 'red', 3, 'a time'],
      ['tests/skipped.test.mjs', 'others', 'skipped', 1, 'no time'],
    ]);
    expect(read.rows.find((r) => r.file === 'tests/page.test.mjs').ms).toBeGreaterThanOrEqual(25);
    expect(read.count).toEqual({ said: '2 failed | 2 passed | 1 skipped (5)', total: 5 });
    expect(read.duration).toMatch(/^\d/);
    // The room's run keeps its results cache inside the room, by the row `cacheDir` of its config. Left to itself the
    // runner keeps that cache under node_modules, and through the link that is one file for the tree's own runs and
    // for every room: each run reads it at its start and writes it whole at its end, a room's run among them.
    const cache = join(root, 'cache', 'vitest');
    expect(existsSync(cache), 'the room holds no cache folder of its own').toBe(true);
    const kept = readdirSync(cache).map((name) => join(cache, name, 'results.json'));
    expect(kept).toHaveLength(1);
    expect(JSON.parse(readFileSync(kept[0], 'utf8')).results.map(([key]) => key).sort()).toEqual([
      'others:tests/broken.test.mjs', 'others:tests/green.test.mjs', 'others:tests/red.test.mjs', 'others:tests/skipped.test.mjs', 'pages:tests/page.test.mjs',
    ]);
  }, 60000);
});
