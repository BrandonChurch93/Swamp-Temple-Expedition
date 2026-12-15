// What a kept test report holds, read from its text (tools/test-seconds.mjs; the lead's mail of Dec 15, 2026,
// 10:40:55 AM MT, row 3). The gate keeps the plain report of each of its test runs as text under out/work/gates/
// (tools/lib/gate-core.mjs, checkTests). The runner prints one row a test file in it: a mark, the project, the
// path, the count of tests in a bracket and the milliseconds. This file reads those rows, lays two reports side
// by side and gives the rows of a print: each file's seconds, the longest first, and every file whose verdict
// differs or that stands in one report alone.
// It judges nothing. It takes in no other file, starts nothing and writes nothing; no check reads it. A row it
// cannot place is never dropped without a word: a row with the form of a file's row and a mark not known here is
// named, a file that stands more than once in a report is laid apart with every row of it, and where the rows
// read are not as many as the report's own count, the print says so.

const CODES = /\u001b\[[0-9;]*m/g;

/** The marks the runner sets before a file's row, and what each says of the file. */
export const MARKS = Object.freeze({ '✓': 'green', '❯': 'red', '↓': 'skipped', '□': 'todo', '·': 'not ended' });

// A file's row stands one space in: the mark, then the project between bars (no colour, as the gate runs it) or
// between spaces (colour codes taken out) or none, the path, `(N tests | N failed | N skipped | N todo)`, and the
// milliseconds where the file has a time. A case's row stands at least three spaces in and is never read here.
const FILE_ROW = /^ (\S)(?: \|([^|]+)\||  (\S+) )? (\S.*?) \(((\d+) tests?((?: \| \d+ (?:failed|skipped|todo))*))\)(?: (\d+)ms)?(?: \d+ MB heap used)?$/u;
// The runner's own closing rows, by their exact heads.
const COUNT_ROW = /^ Test Files  (\S.*)$/;
const TESTS_ROW = /^      Tests  (\S.*)$/;
const LENGTH_ROW = /^   Duration  (\S.*)$/;

/**
 * A report read: `rows`, one a file's row in the order met ({ file, project, mark, verdict, tests, said, ms, at });
 * `unread`, the rows with the form of a file's row and a mark not known here; `count`, the report's own count of
 * files ({ said, total }) or null; `tests` and `duration`, the text of its two other closing rows or null;
 * `runs`, how many count rows the text holds. `ms` is null where the row gives no time; `at` counts rows from 1.
 */
export function readReport(text) {
  const lines = String(text).replace(CODES, '').split(/\r?\n/);
  const rows = []; const unread = [];
  let count = null; let tests = null; let duration = null; let runs = 0;
  lines.forEach((line, i) => {
    const row = line.match(FILE_ROW);
    if (row) {
      const [, mark, barred, spaced, file, said, n, , ms] = row;
      if (!Object.hasOwn(MARKS, mark)) { unread.push({ at: i + 1, text: line }); return; }
      rows.push({ file, project: barred ?? spaced ?? null, mark, verdict: MARKS[mark], tests: Number(n), said, ms: ms === undefined ? null : Number(ms), at: i + 1 });
      return;
    }
    const counted = line.match(COUNT_ROW);
    if (counted) {
      runs += 1;
      const total = counted[1].match(/\((\d+)\)$/);
      count = { said: counted[1].trimEnd(), total: total ? Number(total[1]) : null };
      return;
    }
    const cases = line.match(TESTS_ROW);
    if (cases) { tests = cases[1].trimEnd(); return; }
    const length = line.match(LENGTH_ROW);
    if (length) duration = length[1].trimEnd();
  });
  return { rows, unread, count, tests, duration, runs };
}

const byFile = (report) => {
  const found = new Map();
  for (const row of report?.rows ?? []) found.set(row.file, [...(found.get(row.file) ?? []), row]);
  return found;
};
const longest = (f) => Math.max(f.a?.ms ?? -1, f.b?.ms ?? -1);
const byName = (x, y) => (x.file < y.file ? -1 : x.file > y.file ? 1 : 0);

/**
 * Two reports side by side; `b` may be left out. `files`: every file that stands once at most in each report,
 * { file, a, b } with its row in each or null, the longest first by the longer of its two times, the files with no
 * time last, by name where the times are the same. `twice`: every file that stands more than once in a report,
 * { file, a, b } with all its rows in each; such a file is in no other list. Of `files`: `differs`, where both hold
 * it and the verdicts are not the same; `aAlone` and `bAlone`; `testsDiffer`, where both hold it and the counts of
 * tests are not the same. The four are by name.
 */
export function layReports(a, b = null) {
  const inA = byFile(a); const inB = byFile(b);
  const names = [...new Set([...inA.keys(), ...inB.keys()])];
  const files = []; const twice = [];
  for (const file of names) {
    const rowsA = inA.get(file) ?? []; const rowsB = inB.get(file) ?? [];
    if (rowsA.length > 1 || rowsB.length > 1) twice.push({ file, a: rowsA, b: rowsB });
    else files.push({ file, a: rowsA[0] ?? null, b: rowsB[0] ?? null });
  }
  files.sort((x, y) => longest(y) - longest(x) || byName(x, y));
  twice.sort(byName);
  const named = files.slice().sort(byName);
  const both = named.filter((f) => f.a && f.b);
  return {
    files,
    twice,
    differs: both.filter((f) => f.a.verdict !== f.b.verdict),
    aAlone: b ? named.filter((f) => f.a && !f.b) : [],
    bAlone: named.filter((f) => !f.a && f.b),
    testsDiffer: both.filter((f) => f.a.tests !== f.b.tests),
  };
}

const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const WIDE = 10;
const seconds = (ms) => (ms === null || ms === undefined ? '-' : (ms / 1000).toFixed(1));
const cell = (text) => text.padStart(WIDE);
/** B less A in seconds with its sign; no sign where it rounds to nothing; a dash where one of the two has no time. */
const less = (a, b) => {
  if (a === null || a === undefined || b === null || b === undefined) return '-';
  const text = (Math.abs(b - a) / 1000).toFixed(1);
  return Number(text) === 0 ? text : `${b < a ? '-' : '+'}${text}`;
};
const said = (row) => `${row.verdict} (${row.said})`;

/** The rows that say what one report holds by itself, under its letter. */
function headOf(letter, report) {
  const timed = report.rows.filter((r) => r.ms !== null);
  const sum = timed.reduce((total, r) => total + r.ms, 0);
  const rows = [`${letter}: ${many(report.rows.length, 'row')} of files read; the report's own count of files: ${report.count ? report.count.said : 'none: the run may not have ended'}; ${timed.length} with a time, ${seconds(sum)} s together`];
  if (report.count && report.count.total !== null && report.count.total !== report.rows.length) rows.push(`${letter}: the rows read (${report.rows.length}) and the report's own count (${report.count.total}) are not the same number: what follows may not be the whole run`);
  if (report.runs > 1) rows.push(`${letter}: the text holds ${report.runs} count rows: more than one run stands in it`);
  rows.push(report.duration ? `${letter}: the report's own row of its length: ${report.duration}` : `${letter}: the report holds no row of its length: the run may not have ended`);
  if (report.unread.length) {
    rows.push(`${letter}: ${report.unread.length === 1 ? '1 row has' : `${report.unread.length} rows have`} the form of a file's row and a mark this tool does not know; ${report.unread.length === 1 ? 'it is' : 'they are'} counted as no file:`);
    for (const row of report.unread) rows.push(`  row ${row.at}: ${row.text}`);
  }
  return rows;
}

/**
 * The rows of the print. `names`: what each report is called, one or two; `reports`: as readReport gives them, as
 * many; `top`: how many rows of seconds to print, all where it is left out. Rows of seconds left out are counted in
 * the heading; nothing else is ever left out, and every heading is printed where it holds no file.
 */
export function secondsText({ names, reports, top }) {
  const [a, b = null] = reports;
  const two = b !== null;
  const laid = layReports(a, b);
  const rows = [`test seconds: A is ${names[0]}${two ? `, B is ${names[1]}` : ''}`, ...headOf('A', a), ...(two ? headOf('B', b) : [])];

  const shown = top === undefined ? laid.files : laid.files.slice(0, top);
  const left = laid.files.length - shown.length;
  rows.push(`seconds by file, the longest first (${two ? 'A s, B s, B less A' : 'A s'}, project, file); ${left ? `the first ${shown.length} of ${many(laid.files.length, 'file')}, ${left} not printed` : many(laid.files.length, 'file')}:`);
  const projectOf = (f) => {
    const [pa, pb] = [f.a?.project ?? null, f.b?.project ?? null];
    return f.a && f.b && pa !== pb ? `${pa ?? '-'}/${pb ?? '-'}` : (f.a ? pa : pb) ?? '-';
  };
  const widest = Math.max(0, ...shown.map((f) => projectOf(f).length));
  for (const f of shown) {
    const times = two ? `${cell(seconds(f.a?.ms))}${cell(seconds(f.b?.ms))}${cell(less(f.a?.ms, f.b?.ms))}` : cell(seconds(f.a?.ms));
    rows.push(`${times}  ${projectOf(f).padEnd(widest)}  ${f.file}`);
  }

  const all = (list) => (list.length ? list.map((r) => `${said(r)} ${seconds(r.ms)} s`).join(', ') : 'none');
  if (two) {
    rows.push(`the verdict differs: ${many(laid.differs.length, 'file')}`);
    for (const f of laid.differs) rows.push(`  ${f.file}: A ${said(f.a)}, B ${said(f.b)}`);
    rows.push(`stands in A alone: ${many(laid.aAlone.length, 'file')}`);
    for (const f of laid.aAlone) rows.push(`  ${f.file}: ${said(f.a)}`);
    rows.push(`stands in B alone: ${many(laid.bAlone.length, 'file')}`);
    for (const f of laid.bAlone) rows.push(`  ${f.file}: ${said(f.b)}`);
    rows.push(`stands more than once in a report, compared with nothing: ${many(laid.twice.length, 'file')}`);
    for (const f of laid.twice) rows.push(`  ${f.file}: A ${all(f.a)}; B ${all(f.b)}`);
    rows.push(`the count of tests differs: ${many(laid.testsDiffer.length, 'file')}`);
    for (const f of laid.testsDiffer) rows.push(`  ${f.file}: A ${f.a.tests}, B ${f.b.tests}`);
  } else {
    rows.push(`stands more than once in the report: ${many(laid.twice.length, 'file')}`);
    for (const f of laid.twice) rows.push(`  ${f.file}: ${all(f.a)}`);
  }
  rows.push(`This print judges nothing. It says what the ${two ? 'two texts hold' : 'one text holds'}; the gate's own lines stay the judge.`);
  return rows;
}
