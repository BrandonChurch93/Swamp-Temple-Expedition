// node tools/test-seconds.mjs REPORT [REPORT] [--top N]: reads one or two kept test reports and prints what they
// hold, a row a test file: its seconds, the longest first, and, of two reports, every file whose verdict differs
// or that stands in one alone (the lead's mail of Dec 15, 2026, 10:40:55 AM MT, row 3). A kept report is the text
// the gate keeps of a test run under out/work/gates/, as phase-1-tests.txt and phase-1-walk-tests.txt
// (tools/lib/gate-core.mjs, checkTests): of one whole run on one worker and of one on two, laid side by side.
//   node tools/test-seconds.mjs serial/phase-1-tests.txt two/phase-1-tests.txt
//   node tools/test-seconds.mjs out/work/gates/phase-1-tests.txt --top 40
// The paths are read as they are given, from where the command is started: a report may come from another machine.
// It judges nothing and no check reads it. It starts nothing and writes no file. It ends 0 when it could read
// what it was given, whatever the reports hold, reds and all; it ends 1 where it could not: no path or more than
// two, a path that cannot be read, a text that holds no row of a test file, a flag it does not know.
// How the rows are read and what is never left out: tools/lib/test-seconds.mjs.
import { readFileSync } from 'node:fs';
import { readFlags } from './lib/config.mjs';
import { readReport, secondsText } from './lib/test-seconds.mjs';

const stop = (why) => { console.error(`test-seconds: ${why}`); process.exit(1); };
const { flags, rest } = readFlags();
const strange = Object.keys(flags).filter((name) => name !== 'top');
if (strange.length) stop(`does not know --${strange[0]}; the one flag is --top N, how many rows of seconds to print`);
if (rest.length < 1 || rest.length > 2) stop('name one kept report or two, as in: node tools/test-seconds.mjs serial/phase-1-tests.txt two/phase-1-tests.txt');
if ('top' in flags && !/^[1-9]\d*$/.test(String(flags.top))) stop('--top takes a whole number above 0');
const top = 'top' in flags ? Number(flags.top) : undefined;

const reports = rest.map((path) => {
  let text;
  try { text = readFileSync(path, 'utf8'); } catch (error) { stop(`${path} cannot be read: ${error.code || error.message}`); }
  const report = readReport(text);
  if (report.rows.length === 0) stop(`${path} holds no row of a test file: it is no report of the runner's plain kind, or it was cut before the first file ended`);
  return report;
});
for (const row of secondsText({ names: rest, reports, top })) console.log(row);
