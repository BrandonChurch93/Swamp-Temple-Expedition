// The checks of Phase 7 (Quality finish and delivery) of `npm run gate`, kit/08-BUILD-ORDER.md. Its gate has four lines:
// "each unit's final number and state from the frozen build; gauntlet evidence; files delivered with measured sizes;
// signed-out check done for the live address and the review page". kit/09-QA-GAUNTLET.md, Hosting and the machine, adds
// the commands that are green on the frozen commit; they stand here as the machine checks of this phase.
//
// The one law, as in tools/lib/gate-later.mjs: a check never says met where it is not. It reads files, their numbers,
// the reports the tools write, the kept records under out/keep, and rows of the record (kit/PROGRESS.md) in the fixed
// forms below. Where a line needs eyes, ears, a signed-out browser, the final render or Brandon's word to come to be,
// the check does not guess: it answers not there and names what is needed. No picture is opened by any check.
//
// The eight checks (the lead's rulings GC-7 and GC-9 of Dec 14, 2026):
//   7.1 RECORD  each unit's final number and state: the Units table of the record, held to the config's units, to the
//               frozen commit and to the section Final scores.
//   7.2 RECORD  gauntlet evidence: the section QA results, one block a pass, one row for every line of the kit's list.
//   7.3 TOOL    files delivered, the two final cuts: the film tool's kept records at the final film's size.
//   7.4 TOOL    files delivered, the portfolio loop and screenshot: no tool writes a kept record of them yet.
//   7.5 RECORD  files delivered, the list: one row of the Session log, each number held where the tree can hold it.
//   7.6 RECORD  the signed-out check of the live address, made after the freeze.
//   7.7 RECORD  the signed-out check of the review page, made after the freeze, the film played.
//   7.8 TOOL    the commands of the kit green on the frozen commit: the head is the frozen build, but for the list below.
//
// tools/lib/gate-core.mjs hands this file its helpers and the readers of tools/lib/gate-later.mjs (`sevenChecks(h, s)`),
// so no file here imports the gate and no reader is written twice.
import { WORDS, WHOLE_ID, ADDRESS } from './gate-later.mjs';

const PROGRESS = 'kit/PROGRESS.md';
const GAUNTLET = 'kit/09-QA-GAUNTLET.md';

/**
 * WHAT MAY DIFFER BETWEEN THE FROZEN COMMIT AND THE HEAD (the lead's ruling GC-9, point 3, Dec 14, 2026). The record is
 * written after the freeze, so the head is never the frozen commit itself; check 7.8 is met where the frozen commit is an
 * ancestor of the head and nothing differs between the two outside this list. THE LIST STANDS HERE AND NOWHERE ELSE: no
 * other file types it, and the tests read it from here. A row that ends with a slash is a folder and everything under
 * it; a row without one is that one file.
 */
export const AFTER_FREEZE = Object.freeze(['kit/', 'README.md', 'QUEST.md', 'CREDITS.md', 'out/keep/', 'review/']);

/**
 * THE FIXED WORDS of the rows of the record that Phase 7 reads, in this one place. A row of the Session log counts where
 * it reads "- <Mon D, YYYY, H:MM AM|PM MT>: <fixed words> ...". No such row is written by a tool or by a builder of the
 * checks: each is the word of who did the thing.
 */
export const WORDS7 = Object.freeze({
  // 7.1: the three words a unit's final number carries (kit/08-BUILD-ORDER.md, Phase 7, step 1), in the Score cell of the
  // Units table as "<number>, <word>"; an accepted unit's row also holds his words in quotes and their date.
  states: Object.freeze(['clear', 'parked', 'Accepted by Brandon']),
  accepted: 'Accepted by Brandon',
  // 7.2: under QA results, the head of a pass: "QA pass <n>, made on commit <40 letters>:". Under it one row for every
  // line of the kit's list: "- <heading> <number> "<first words of the kit's line>": <answer>; <evidence>".
  passHead: 'QA pass',
  passMadeOn: 'made on commit',
  answers: Object.freeze(['pass', 'fail', 'not applicable', 'UNKNOWN']),
  // 7.2: under Failed QA items, one row for every row that reads fail:
  // "- QA pass <n>, <heading> <number> "<first words>": tried: <words>; mended on commit <40 letters>; checked again: pass; <evidence>"
  // or, while it still fails, "...: tried: <words>; still fails".
  tried: 'tried:',
  mendedOn: 'mended on commit',
  checkedAgain: 'checked again: pass',
  stillFails: 'still fails',
  // 7.5: one row of the Session log; after the words the eleven items of DELIVERED_ITEMS, in that order, set apart by "; ".
  delivered: 'Files delivered:',
  noSoundRepo: 'none',
  // 7.6 and 7.7: one row of the Session log each; after the words the address and "still <path> sha256 <64 letters>".
  signedOutLive: 'Signed-out check of the live address:',
  signedOutReview: 'Signed-out check of the review page:',
  filmPlayed: 'the film played',
  // 7.3: film.promptText reads this until Brandon's text is put there (film.promptNote: "that is the test a program runs").
  promptNotIn: 'asked at the rough cut',
});

/** The items of the row "Files delivered:", in the order of kit/01-BRIEF.md, What Brandon receives. */
export const DELIVERED_ITEMS = Object.freeze(['the With Prompt cut', 'the Without Prompt cut', 'review page', 'the portfolio loop', 'the portfolio screenshot', 'live address', 'README.md', 'QUEST.md', 'audio/LEDGER.csv', 'repo', 'sound repo']);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** A time of the Session log ("Dec 14, 2026, 5:08 PM MT") as minutes that can be compared; null where it is none. */
export function minutesOf(time) {
  const m = String(time ?? '').match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4}), (\d{1,2}):(\d{2}) ([AP])M MT$/);
  if (!m || !MONTHS.includes(m[1]) || Number(m[4]) < 1 || Number(m[4]) > 12 || Number(m[5]) > 59) return null;
  const hour = (Number(m[4]) % 12) + (m[6] === 'P' ? 12 : 0);
  return Date.UTC(Number(m[3]), MONTHS.indexOf(m[1]), Number(m[2]), hour, Number(m[5])) / 60000;
}

/**
 * The lines of the kit's acceptance list, from the text of kit/09-QA-GAUNTLET.md: { fault } or { lines: [{ heading,
 * number, text, unknown }] }. A line is a numbered row of the table of a heading (its text is the cell Path) or a row
 * that begins with a dash at the margin under a heading (numbered within its heading, from 1, in the file's order).
 * `unknown` says that the kit's own words on the line hold UNKNOWN.
 */
export function gauntletLines(text) {
  const rows = String(text ?? '').split('\n');
  const lines = []; let heading = null; let count = 0; let tabled = false;
  for (const row of rows) {
    const head = row.match(/^## (.+?)\s*$/);
    if (head) { heading = head[1]; count = 0; tabled = false; continue; }
    if (!heading) continue;
    const cell = row.match(/^\| (\d+) \| ([^|]+?) \|/);
    if (cell) {
      if (count > 0 && !tabled) return { fault: `${GAUNTLET}, ${heading}: rows of a table and rows with a dash stand under one heading, and their numbers cannot be told` };
      tabled = true; count += 1;
      if (Number(cell[1]) !== count) return { fault: `${GAUNTLET}, ${heading}: the table's row ${count} is numbered ${cell[1]}` };
      lines.push({ heading, number: count, text: cell[2].trim(), unknown: row.includes('UNKNOWN') });
      continue;
    }
    if (row.startsWith('- ')) {
      if (tabled) return { fault: `${GAUNTLET}, ${heading}: rows of a table and rows with a dash stand under one heading, and their numbers cannot be told` };
      count += 1;
      lines.push({ heading, number: count, text: row.slice(2).trim(), unknown: row.includes('UNKNOWN') });
    }
  }
  if (lines.length === 0) return { fault: `${GAUNTLET} holds no line under a heading` };
  return { lines };
}

/** The key of a line of the list. */
const keyOf = (heading, number) => `${heading} ${number}`;

/**
 * @param h gate-core's helpers: pass, fail, notThere, short, section, statusLine, runTool, committedKept, keptUnderKeep,
 *   walkLine, worldDeterminismLine, WORLD_DETERMINISM_LINE, KEPT_RECORDS, machineAlways.
 * @param s the readers of gate-later.mjs: progressOf, said, rowsThatBegin, rowForm, freezeOf, keptFilmsAt, readAnew, rateOf, few.
 * @returns {{ gate: { match: RegExp, run: Function }[], machine: { line: string, run: Function }[] }}
 */
export function sevenChecks(h, s) {
  const { pass, fail, notThere, short } = h;

  /** git's answer to "is a an ancestor of b, or b itself": true, false, or null where git gives none. */
  function under(ctx, a, b) {
    let got = null;
    try { got = ctx.run('git', ['merge-base', '--is-ancestor', a, b]); } catch { got = null; }
    return got && got.code === 0 ? true : got && got.code === 1 ? false : null;
  }
  /** Whether the store of this tree holds a commit of that id. */
  function known(ctx, id) {
    let got = null;
    try { got = ctx.run('git', ['cat-file', '-e', `${id}^{commit}`]); } catch { got = null; }
    return Boolean(got && got.code === 0);
  }
  /** The freeze as a thing every check of this phase needs: { wait } (a result) or { id, time }. */
  function frozen(ctx, needs) {
    const freeze = s.freezeOf(ctx);
    if (freeze.none) return { wait: notThere(`no row of the Session log of ${PROGRESS} begins "${WORDS.freeze}": the frozen build is not known${needs ? `. ${needs}` : ''}`) };
    if (freeze.fault) return { wait: fail(`the row of the freeze cannot be read: ${freeze.fault}`) };
    return freeze;
  }

  // -- 7.1 · each unit's final number and state from the frozen build --

  /** The cells of a row of a table. */
  const cellsOf = (row) => row.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim());
  const NUMBER_AND_WORD = new RegExp(`^\`?(\\d+(?:\\.\\d+)?)\`?, \`?(${WORDS7.states.join('|')})\`?(?![A-Za-z])`);
  const QUOTED = /"[^"]{2,}"/;
  const DATE = /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}\b/;

  function unitsLine(ctx) {
    const units = Object.keys(ctx.config.units ?? {});
    if (units.length === 0) return fail('`units` of the config names no unit');
    const needs = `It needs the last judged round, in motion, on the frozen build (eyes), and Brandon's own words for a unit that reads "${WORDS7.accepted}". The line then reads the Units table of ${PROGRESS}: for each of the ${units.length} units of the config one row, its Score as "<number>, <${WORDS7.states.join(' | ')}>", its Commit the frozen commit's whole id`;
    const freeze = frozen(ctx, needs);
    if (freeze.wait) return freeze.wait;
    const table = h.section(s.progressOf(ctx), 'Units').split('\n').filter((r) => r.startsWith('|'));
    const head = table.length ? cellsOf(table[0]) : [];
    const at = { unit: head.indexOf('Unit'), score: head.indexOf('Score'), commit: head.indexOf('Commit') };
    if (at.unit < 0 || at.score < 0 || at.commit < 0) return fail(`the section Units of ${PROGRESS} holds no table with the columns Unit, Score and Commit`);
    const rowsOf = new Map(); const strangers = [];
    for (const row of table.slice(2)) {
      const cells = cellsOf(row);
      const id = (String(cells[at.unit] ?? '').match(/^`([^`]+)`/) || [])[1];
      if (!id) { strangers.push(short(cells[at.unit] || 'a row with no name', 30)); continue; }
      if (!units.includes(id)) { strangers.push(id); continue; }
      rowsOf.set(id, [...(rowsOf.get(id) ?? []), { row, cells }]);
    }
    if (strangers.length) return fail(`the Units table holds ${strangers.length} row(s) of no unit of the config: ${s.few(strangers)}`);
    const faults = []; const waits = []; const read = new Map();
    for (const id of units) {
      const rows = rowsOf.get(id) ?? [];
      if (rows.length === 0) { faults.push(`${id}: no row`); continue; }
      if (rows.length > 1) { faults.push(`${id}: ${rows.length} rows`); continue; }
      const { row, cells } = rows[0];
      const score = String(cells[at.score] ?? '');
      const got = score.match(NUMBER_AND_WORD);
      if (!got) { (score ? faults : waits).push(score ? `${id}: its Score does not read "<number>, <${WORDS7.states.join(' | ')}>" (it reads "${short(score, 40)}")` : `${id}: no final number`); continue; }
      const commit = String(cells[at.commit] ?? '');
      if (!commit.includes(freeze.id)) { faults.push(`${id}: its Commit does not hold the frozen commit's whole id`); continue; }
      if (got[2] === WORDS7.accepted && !(QUOTED.test(row) && DATE.test(row))) { faults.push(`${id}: it reads "${WORDS7.accepted}" without his words in quotes and their date`); continue; }
      read.set(id, { number: Number(got[1]), word: got[2] });
    }
    // The section Final scores: where it holds a number for a unit, it is the table's (ruling GC-9, point 2).
    const finals = h.section(s.progressOf(ctx), 'Final scores');
    let held = 0;
    for (const row of /^none\.?$/i.test(finals.trim()) ? [] : finals.split('\n')) {
      const named = row.match(/^(?:- |\| )`([^`]+)`/);
      if (!named || !units.includes(named[1])) continue;
      const number = row.slice(named[0].length).match(/^[^|:]*[|:]\s*`?(\d+(?:\.\d+)?)(?![\d.])/);
      if (!number) { faults.push(`${named[1]}: its row under Final scores does not give its number as "- \`${named[1]}\`: <number>" or in the cell after its name`); continue; }
      const table1 = read.get(named[1]);
      if (table1 && Number(number[1]) !== table1.number) faults.push(`${named[1]}: Final scores reads ${number[1]} and the Units table reads ${table1.number}`);
      else if (table1) held += 1;
    }
    if (faults.length) return fail(short(`${faults.length} of ${units.length} units: ${faults.join('; ')}`, 700));
    if (waits.length) return notThere(short(`${waits.length} of ${units.length} units carry no final number in the Units table (${s.few(waits.map((w) => w.split(':')[0]), 14)}). ${needs}`, 700));
    const told = units.map((id) => `${id} ${read.get(id).number}, ${read.get(id).word}`).join('; ');
    return pass(short(`${units.length} of ${units.length} units of the config, each once, each on the frozen commit ${freeze.id}: ${told}. Final scores holds a number for ${held} of them, each the table's. The numbers are the word of who judged; the tool judged no picture`, 900));
  }

  // -- 7.2 · gauntlet evidence --

  const ROW = new RegExp(`^- (.+?) (\\d+) "([^"]+)": (${WORDS7.answers.join('|')}); (.+)$`);
  const HEAD = new RegExp(`^${WORDS7.passHead} (\\d+), ${WORDS7.passMadeOn} ([0-9a-f]{40}):\\s*$`);
  const FAILED = new RegExp(`^- ${WORDS7.passHead} (\\d+), (.+?) (\\d+) "([^"]+)": ${WORDS7.tried} (.+?); (?:${WORDS7.mendedOn} ([0-9a-f]{40}); ${WORDS7.checkedAgain}; (.+)|${WORDS7.stillFails}\\b.*)$`);
  const FILE_AND_SUM = /\bfile `?([^\s`;,]+)`?,? \(?sha256:? `?([0-9a-f]{64})`?(?![0-9a-f])/g;

  /**
   * The evidence of a row, held against the tree: { fault }, { away } (a file named is not on this machine) or { kinds }.
   * A file named as "file <path> sha256 <64 letters>" lies there with that sum; a command named as `npm run <name>` or
   * `npm test` is a command of package.json (`npm ci` is npm's own); an address is an address. A row that reads pass or fail names one of the three at least
   * (kit/09-QA-GAUNTLET.md: "with a command result, file, image or tested address").
   */
  function evidenceOf(ctx, words, scripts) {
    const kinds = [];
    for (const m of words.matchAll(FILE_AND_SUM)) {
      const [, path, sum] = m;
      if (path.startsWith('/') || path.split('/').includes('..')) return { fault: `the file ${short(path, 60)} does not lie in this tree` };
      const got = ctx.sha256(path);
      if (!got) return { away: `no file lies at ${short(path, 80)} on this machine` };
      if (got !== sum) return { fault: `the file at ${short(path, 80)} has another sha256 than the row gives` };
      kinds.push('file');
    }
    for (const m of words.matchAll(/\bnpm (?:run ([a-z][\w:-]*)|(test|ci)\b)/g)) {
      const name = m[1] ?? m[2];
      if (name !== 'ci' && !(name in scripts)) return { fault: `"${m[0]}" is no command of package.json` };
      kinds.push('command');
    }
    if (ADDRESS.test(words)) kinds.push('address');
    return { kinds };
  }

  function gauntletLine(ctx) {
    const passes = ctx.config.work?.gauntletPasses;
    if (!Number.isInteger(passes) || passes < 1) return fail('work.gauntletPasses holds no whole number of passes');
    const list = gauntletLines(ctx.read(GAUNTLET));
    if (list.fault) return fail(list.fault);
    const { lines } = list;
    const byKey = new Map(lines.map((l) => [keyOf(l.heading, l.number), l]));
    const form = `"${WORDS7.passHead} <n>, ${WORDS7.passMadeOn} <40 letters>:" and under it, for each of the ${lines.length} lines of ${GAUNTLET}, one row "- <heading> <number> "<first words of the kit's line>": <${WORDS7.answers.join(' | ')}>; <evidence>"`;
    const needs = `It needs the acceptance list run on the frozen build, ${passes} passes (work.gauntletPasses), by eyes, ears and a signed-out browser where a line asks them; no tool runs it. The line then reads the section QA results of ${PROGRESS}: for each pass a block headed ${form}`;
    const freeze = frozen(ctx, needs);
    if (freeze.wait) return freeze.wait;
    const text = h.section(s.progressOf(ctx), 'QA results');
    if (!text || /^none\.?$/i.test(text.trim())) return notThere(short(`the section QA results of ${PROGRESS} reads none. ${needs}`, 900));
    let scripts = {};
    try { scripts = JSON.parse(ctx.read('package.json')).scripts ?? {}; } catch { scripts = {}; }

    /** The line a row names, with its first words held against the kit: { fault } or { line }. */
    const lineOf = (heading, number, first) => {
      const line = byKey.get(keyOf(heading, Number(number)));
      if (!line) return { fault: `${heading} ${number} is no line of ${GAUNTLET}` };
      if (!line.text.startsWith(first)) return { fault: `${heading} ${number}: the row's first words ("${short(first, 40)}") are not the first words of the kit's line ("${short(line.text, 40)}")` };
      const also = lines.find((l) => l.heading === heading && l !== line && l.text.startsWith(first));
      if (also) return { fault: `${heading} ${number}: the row's first words ("${short(first, 40)}") also begin line ${also.number} of that heading: they do not tell the line` };
      return { line };
    };

    // The blocks, as they stand.
    const blocks = []; const faults = []; const away = [];
    for (const row of text.split('\n')) {
      if (row.startsWith(WORDS7.passHead)) {
        const head = row.match(HEAD);
        if (!head) { faults.push(`a head of a pass is out of its form: "${short(row, 70)}"`); continue; }
        blocks.push({ number: Number(head[1]), commit: head[2], rows: new Map(), fails: [] });
        continue;
      }
      if (!row.startsWith('- ')) continue;
      const block = blocks[blocks.length - 1];
      if (!block) { faults.push(`a row stands before the head of the first pass: "${short(row, 70)}"`); continue; }
      const got = row.match(ROW);
      if (!got) { faults.push(`pass ${block.number}: a row is out of its form: "${short(row, 70)}"`); continue; }
      const [, heading, number, first, answer, evidence] = got;
      const named = lineOf(heading, number, first);
      if (named.fault) { faults.push(`pass ${block.number}: ${named.fault}`); continue; }
      const key = keyOf(heading, Number(number));
      if (block.rows.has(key)) { faults.push(`pass ${block.number}: ${key} stands twice`); continue; }
      block.rows.set(key, answer);
      // A row that reads fail is a fail of its pass whatever its evidence holds, so that its row under Failed QA items finds it.
      if (answer === 'fail') block.fails.push(key);
      if (answer === 'UNKNOWN' && !named.line.unknown) { faults.push(`pass ${block.number}: ${key} reads UNKNOWN, and the kit's own words on that line hold no UNKNOWN`); continue; }
      const held = evidenceOf(ctx, evidence, scripts);
      if (held.fault) { faults.push(`pass ${block.number}: ${key}: ${held.fault}`); continue; }
      if (held.away) { away.push(`pass ${block.number}: ${key}: ${held.away}`); continue; }
      if ((answer === 'pass' || answer === 'fail') && held.kinds.length === 0) { faults.push(`pass ${block.number}: ${key} reads ${answer} and names no file with its sha256, no command and no address`); continue; }
      if (evidence.trim().length < 3) { faults.push(`pass ${block.number}: ${key} gives no words after its answer`); continue; }
    }
    if (blocks.length === 0) return fail(short(`the section QA results holds no head of a pass in its form. ${faults.join('; ')}`, 500));
    blocks.forEach((b, i) => { if (b.number !== i + 1) faults.push(`the ${i + 1}. block is headed as pass ${b.number}`); });
    for (const b of blocks) {
      const missing = lines.filter((l) => !b.rows.has(keyOf(l.heading, l.number)));
      if (missing.length) faults.push(`pass ${b.number}: ${missing.length} of ${lines.length} lines have no row (${s.few(missing.map((l) => keyOf(l.heading, l.number)), 4)})`);
    }
    if (blocks.length > passes) faults.push(`${blocks.length} passes stand, and work.gauntletPasses is ${passes}: the kit runs ${passes} full passes at most`);

    // Failed QA items: every row that reads fail stands there, mended and checked again, or still failing.
    const failedText = h.section(s.progressOf(ctx), 'Failed QA items');
    const mended = new Map(); const open = []; const mends = [];
    for (const row of /^none\.?$/i.test(failedText.trim()) ? [] : failedText.split('\n')) {
      if (!row.startsWith(`- ${WORDS7.passHead}`)) continue;
      const got = row.match(FAILED);
      if (!got) { faults.push(`Failed QA items: a row is out of its form: "${short(row, 70)}"`); continue; }
      const [, pass1, heading, number, first, , commit, evidence] = got;
      const named = lineOf(heading, number, first);
      if (named.fault) { faults.push(`Failed QA items: ${named.fault}`); continue; }
      const key = `${pass1} ${keyOf(heading, Number(number))}`;
      const block = blocks.find((b) => b.number === Number(pass1));
      if (!block || !block.fails.includes(keyOf(heading, Number(number)))) { faults.push(`Failed QA items: pass ${pass1}, ${keyOf(heading, Number(number))} is listed as failed, and no row of that pass reads fail there`); continue; }
      if (!commit) { open.push(`pass ${pass1}, ${keyOf(heading, Number(number))}`); mended.set(key, false); continue; }
      const held = evidenceOf(ctx, evidence, scripts);
      if (held.fault) { faults.push(`Failed QA items: pass ${pass1}, ${keyOf(heading, Number(number))}: ${held.fault}`); continue; }
      // A file named and not on this machine: the row stands, and the line waits for the file (told below), so that it
      // is not told as a fail with no row.
      if (held.away) away.push(`Failed QA items: pass ${pass1}, ${keyOf(heading, Number(number))}: ${held.away}`);
      else if (held.kinds.length === 0) { faults.push(`Failed QA items: pass ${pass1}, ${keyOf(heading, Number(number))} reads checked again and names no file with its sha256, no command and no address`); continue; }
      if (commit === block.commit) { faults.push(`Failed QA items: pass ${pass1}, ${keyOf(heading, Number(number))} is mended on the commit the pass itself was made on`); continue; }
      mended.set(key, true); mends.push({ commit, block, what: `pass ${pass1}, ${keyOf(heading, Number(number))}` });
    }
    const unlisted = blocks.flatMap((b) => b.fails.filter((k) => !mended.has(`${b.number} ${k}`)).map((k) => `pass ${b.number}, ${k}`));
    if (unlisted.length) faults.push(`${unlisted.length} row(s) read fail and do not stand under Failed QA items (${s.few(unlisted, 4)})`);
    if (faults.length) return fail(short(faults.join('; '), 900));

    // The commits: each a commit of this store, in the order of the passes, a mend after its pass, the newest the frozen one.
    const ids = [...blocks.map((b) => b.commit), ...mends.map((m) => m.commit)];
    const lost = [...new Set(ids)].filter((id) => !known(ctx, id));
    if (lost.length) return fail(`the store of this tree holds no commit ${s.few(lost, 3)}, which the rows name`);
    for (let i = 1; i < blocks.length; i += 1) {
      const before = under(ctx, blocks[i - 1].commit, blocks[i].commit);
      if (before === null) return fail('git did not say how the commits of the passes stand to each other');
      if (!before) return fail(`pass ${blocks[i].number} was made on ${blocks[i].commit}, which does not come after the commit of pass ${blocks[i - 1].number}`);
    }
    for (const m of mends) {
      const after = under(ctx, m.block.commit, m.commit);
      if (after === null) return fail('git did not say how a mending commit stands to its pass');
      if (!after) return fail(`${m.what} is mended on ${m.commit}, which does not come after the commit of its pass`);
    }
    const last = blocks[blocks.length - 1];
    const newest = [last.commit, ...mends.map((m) => m.commit)];
    if (!newest.includes(freeze.id)) return fail(`the list was run on ${last.commit}${mends.length ? ` and mended on ${s.few([...new Set(mends.map((m) => m.commit))], 2)}` : ''}, and the frozen commit is ${freeze.id}: the evidence is not of the frozen build`);
    for (const id of [...new Set(ids)]) {
      const before = under(ctx, id, freeze.id);
      if (before === null) return fail('git did not say how a commit of the evidence stands to the frozen commit');
      if (!before) return fail(`the rows name ${id}, which is no ancestor of the frozen commit ${freeze.id}`);
    }
    if (open.length) return fail(short(`${open.length} line(s) still fail: ${s.few(open, 6)}. A failed required check stays open (${GAUNTLET})`, 500));
    if (away.length) return notThere(short(`${away.length} file(s) named as evidence are not on this machine, so their sums cannot be held: ${s.few(away, 3)}`, 500));
    if (blocks.length < passes) return notThere(`${blocks.length} of ${passes} passes (work.gauntletPasses) stand under QA results, each with its ${lines.length} lines; the line waits for pass ${blocks.length + 1}`);
    const failed = blocks.reduce((n, b) => n + b.fails.length, 0);
    return pass(`${passes} passes of ${lines.length} lines each, every line with its row and the first words of the kit's line; ${failed} row(s) read fail, each under Failed QA items, mended and checked again; every file named lies there with its sum; the newest commit of the evidence is the frozen commit ${freeze.id}. The answers are the word of who ran the list: the tool ran none of it`);
  }

  // -- 7.3, 7.4, 7.5 · files delivered with measured sizes --

  const FILM = Object.freeze({ key: 'film', configWords: 'what size the final film has', what: 'the final cut', sizeWords: 'the final film\'s size' });
  const nameAt = (pattern, size) => String(pattern ?? '').replace('<Res>', `${size.width}x${size.height}`);

  /**
   * The two final cuts as the film tool's kept records hold them: { result } where the line already has its answer, or
   * { cuts: { withPrompt, withoutPrompt }, freeze }, each cut { name, path, got, frames, seconds }.
   */
  function finalCuts(ctx) {
    const { film, formats } = ctx.config;
    const files = ctx.config.export?.files;
    if (typeof film?.maxSeconds !== 'number' || typeof film?.fps !== 'number' || !(film.fps > 0)) return { result: fail('film.maxSeconds and film.fps do not both hold a number') };
    if (typeof files?.withPrompt !== 'string' || typeof files?.withoutPrompt !== 'string') return { result: fail('export.files does not name the two cuts') };
    const needs = `It needs the final render, which is not allowed yet${film.promptText === WORDS7.promptNotIn ? `, and for the With Prompt cut Brandon's prompt text (film.promptText still reads "${WORDS7.promptNotIn}")` : ''}`;
    const freeze = frozen(ctx, needs);
    if (freeze.wait) return { result: freeze.wait };
    const kept = s.keptFilmsAt(ctx, FILM);
    if (kept.fault) return { result: kept.fault };
    if (kept.none) return { result: notThere(`${kept.none}. ${needs}`) };
    const size = formats.film;
    const cuts = {};
    for (const which of ['withPrompt', 'withoutPrompt']) {
      const name = nameAt(files[which], size);
      const named = kept.previews.filter((p) => String(p.got.file ?? '').split('/').pop() === name);
      const ofFreeze = named.filter((p) => p.got.commit === freeze.id);
      if (named.length === 0) return { result: notThere(`${kept.waitsFor}: no kept record names the file "${name}". ${needs}`) };
      if (ofFreeze.length === 0) return { result: fail(`"${name}": ${named.length} kept record(s) name it, none made on the frozen commit ${freeze.id} (they name ${s.few(named.map((p) => String(p.got.commit ?? 'none')), 2)})`) };
      if (new Set(ofFreeze.map((p) => p.got.sha256)).size > 1) return { result: fail(`"${name}": ${ofFreeze.length} kept records of the frozen commit name it with different sha256: which was delivered cannot be told`) };
      const { kept: path, got } = ofFreeze[ofFreeze.length - 1];
      const counted = /^\d+$/.test(String(got.stream.nb_read_frames ?? '')) ? Number(got.stream.nb_read_frames) : null;
      const rate = s.rateOf(got.stream.r_frame_rate);
      const fault = (words) => ({ result: fail(`"${name}" (${path}): ${words}`) });
      if (counted === null || rate === null) return fault('the stream does not give its counted frames (nb_read_frames) and its rate (r_frame_rate), as ffprobe reads them');
      if (counted < 1) return fault('ffprobe counted no frame: the file holds no picture');
      if (rate !== film.fps) return fault(`ffprobe reads ${rate} frames a second, and film.fps is ${film.fps}`);
      if (!Number.isInteger(got.frames) || got.frames !== counted) return fault(`the record names ${short(String(got.frames), 12)} frames and ffprobe counted ${counted}`);
      if (typeof got.seconds !== 'number' || Math.abs(got.seconds * film.fps - counted) > 1e-6) return fault(`its frame count (${counted}) is not its length (${short(String(got.seconds), 12)} s) times film.fps (${film.fps})`);
      const seconds = counted / rate;
      if (seconds > film.maxSeconds) return fault(`${counted} frames at ${rate} a second are ${seconds} s, over film.maxSeconds (${film.maxSeconds})`);
      if (!Number.isInteger(got.bytes) || got.bytes < 1) return fault('the record does not give its size in bytes');
      if (typeof got.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(got.sha256)) return fault('the record does not name its film by a sha256');
      const anew = s.readAnew(ctx, path, got);
      if (anew.fault) return fault(anew.fault);
      cuts[which] = { name, path, got, frames: counted, seconds, how: anew.how };
    }
    if (film.promptText === WORDS7.promptNotIn) return { result: fail(`a With Prompt cut is kept, and film.promptText still reads "${WORDS7.promptNotIn}": Brandon's prompt text is not in, so the cut cannot show it`) };
    if (!(cuts.withoutPrompt.frames < cuts.withPrompt.frames)) return { result: fail(`the Without Prompt cut (${cuts.withoutPrompt.frames} frames) is not shorter than the With Prompt cut (${cuts.withPrompt.frames} frames): it is the same film without the prompt opening`) };
    return { cuts, freeze };
  }

  function cutsLine(ctx) {
    const read = finalCuts(ctx);
    if (read.result) return read.result;
    const { film, formats } = ctx.config;
    const told = Object.values(read.cuts).map((c) => `"${c.name}": ${formats.film.width} by ${formats.film.height}, ${c.frames} frames at ${film.fps} a second, ${c.seconds} s, ${c.got.bytes} bytes, sha256 ${c.got.sha256}; ${c.how}`);
    return pass(short(`${told.join('; ')}. Both at most film.maxSeconds (${film.maxSeconds}), both made on the frozen commit ${read.freeze.id}`, 900));
  }

  /** 7.4: the loop and the screenshot. No tool of this tree writes a kept record of them yet, so the line cannot be met. */
  function cardLine(ctx) {
    const files = ctx.config.export?.files;
    const loop = ctx.config.film?.loop;
    if (typeof files?.portfolioLoop !== 'string' || typeof files?.portfolioScreenshot !== 'string') return fail('export.files does not name the portfolio loop and the portfolio screenshot');
    if (typeof loop?.minSeconds !== 'number' || typeof loop?.maxSeconds !== 'number') return fail('film.loop does not hold its least and its longest length');
    return notThere(`no tool writes this yet: no command of this tree keeps a record of "${files.portfolioLoop}" (its length from film.loop.minSeconds, ${loop.minSeconds}, to film.loop.maxSeconds, ${loop.maxSeconds}; "<Res>" is the final film's size) and of "${files.portfolioScreenshot}" (its size, its bytes, its sha256, the frozen commit) under ${h.KEPT_RECORDS}/. It needs the final render, and the film commands lane to name the record its tools keep. A file that lies under one of those names is not counted`);
  }

  const BYTES = /(?<![\d.])(\d+) bytes\b/;
  const SECONDS = /(?<![\d.])(\d+(?:\.\d+)?) s\b/;
  const SIZE = /(?<![\dx])(\d+)x(\d+)(?![\dx])/;

  function deliveredLine(ctx) {
    const files = ctx.config.export?.files ?? {};
    const size = ctx.config.formats?.film;
    const needs = `It needs the final render and the delivery itself. The line then waits for ${s.rowForm(WORDS7.delivered)}, with these ${DELIVERED_ITEMS.length} items in this order, set apart by "; ": ${DELIVERED_ITEMS.join('; ')}; each file by its name with "<n> bytes", a film also with "<s> s" and "<W>x<H>", each repo by a commit's whole id`;
    const rows = s.rowsThatBegin(ctx, 'Session log', WORDS7.delivered);
    if (rows.length === 0) return notThere(short(`not there. ${needs}`, 900));
    if (!Number.isInteger(size?.width) || !Number.isInteger(size?.height)) return fail('formats.film does not give the final film\'s size');
    const freeze = frozen(ctx, 'A row is logged, and the build it is of is not known');
    if (freeze.wait) return freeze.wait;
    const { row, rest, time } = rows[rows.length - 1];
    const items = rest.replace(/`/g, '').replace(/\.\s*$/, '').split('; ').map((x) => x.trim());
    const labels = [nameAt(files.withPrompt, size), nameAt(files.withoutPrompt, size), 'review page', nameAt(files.portfolioLoop, size), nameAt(files.portfolioScreenshot, size), 'live address', 'README.md', 'QUEST.md', 'audio/LEDGER.csv', 'repo', 'sound repo'];
    if (items.length !== labels.length) return fail(`the row holds ${items.length} items set apart by "; ", and the list has ${labels.length} (${DELIVERED_ITEMS.join('; ')}): ${s.said(row, 100)}`);
    const out = labels.findIndex((label, i) => !items[i].startsWith(`${label}:`));
    if (out >= 0) return fail(`item ${out + 1} does not begin "${labels[out]}:", as the order of kit/01-BRIEF.md, What Brandon receives, has it (${DELIVERED_ITEMS[out]}); it reads "${short(items[out], 60)}"`);
    const after = items.map((item, i) => item.slice(labels[i].length + 1).trim());
    const faults = []; const unheld = []; const heldWords = [];

    // The two cuts, against the film tool's kept records.
    const read = finalCuts(ctx);
    ['withPrompt', 'withoutPrompt'].forEach((which, i) => {
      const bytes = after[i].match(BYTES); const seconds = after[i].match(SECONDS); const wh = after[i].match(SIZE);
      if (!bytes || !seconds || !wh) { faults.push(`${DELIVERED_ITEMS[i]} does not give "<n> bytes", "<s> s" and "<W>x<H>"`); return; }
      if (read.result) { unheld.push(`${DELIVERED_ITEMS[i]}: no kept record of the film tool to hold its numbers against`); return; }
      const cut = read.cuts[which];
      if (Number(bytes[1]) !== cut.got.bytes) faults.push(`${DELIVERED_ITEMS[i]}: the row gives ${bytes[1]} bytes and the kept record ${cut.got.bytes}`);
      else if (Number(seconds[1]) !== cut.seconds) faults.push(`${DELIVERED_ITEMS[i]}: the row gives ${seconds[1]} s and the kept record ${cut.seconds}`);
      else if (Number(wh[1]) !== size.width || Number(wh[2]) !== size.height) faults.push(`${DELIVERED_ITEMS[i]}: the row gives ${wh[0]} and the final film is ${size.width}x${size.height}`);
      else heldWords.push(`${DELIVERED_ITEMS[i]} as its kept record has it`);
    });
    // The two addresses, against the Status lines of the record.
    [[2, 'Review page'], [5, 'Live address']].forEach(([i, label]) => {
      const line = h.statusLine(s.progressOf(ctx), label);
      const address = line && !/^none\.?$/i.test(line.trim()) ? (line.match(ADDRESS) || [])[0]?.replace(/[.]+$/, '') : null;
      const named = (after[i].match(ADDRESS) || [])[0]?.replace(/[.]+$/, '');
      if (!named) faults.push(`${DELIVERED_ITEMS[i]} names no address`);
      else if (!address) unheld.push(`${DELIVERED_ITEMS[i]}: the "${label}:" line of the Status names no address to hold it against`);
      else if (named !== address) faults.push(`${DELIVERED_ITEMS[i]}: the row names ${short(named, 80)}, and the "${label}:" line of the Status names ${short(address, 80)}`);
      else heldWords.push(`${DELIVERED_ITEMS[i]} as the Status has it`);
    });
    // The loop and the screenshot: their numbers stand in the row, and no kept record holds them yet (check 7.4).
    if (!after[3].match(BYTES) || !after[3].match(SECONDS) || !after[3].match(SIZE)) faults.push(`${DELIVERED_ITEMS[3]} does not give "<n> bytes", "<s> s" and "<W>x<H>"`);
    if (!after[4].match(BYTES) || !after[4].match(SIZE)) faults.push(`${DELIVERED_ITEMS[4]} does not give "<n> bytes" and "<W>x<H>"`);
    unheld.push('the portfolio loop and the portfolio screenshot: no tool writes a kept record of them yet, so their numbers cannot be held');
    // The repo, and the three files at that commit.
    const repo = (after[9].match(WHOLE_ID) || [])[0];
    if (!repo) faults.push('repo names no commit by its whole id of 40 letters');
    else if (!known(ctx, repo)) faults.push(`repo: the store of this tree holds no commit ${repo}`);
    else {
      const since = under(ctx, freeze.id, repo); const upTo = under(ctx, repo, 'HEAD');
      if (since === null || upTo === null) faults.push('git did not say how the repo\'s commit stands to the frozen commit and to the head');
      else if (!since) faults.push(`repo: ${repo} does not come after the frozen commit ${freeze.id}`);
      else if (!upTo) faults.push(`repo: ${repo} is neither the head nor an ancestor of it`);
      else {
        heldWords.push(`the repo's commit ${repo}, at or after the frozen commit`);
        [6, 7, 8].forEach((i) => {
          const bytes = after[i].match(BYTES);
          if (!bytes) { faults.push(`${DELIVERED_ITEMS[i]} does not give "<n> bytes"`); return; }
          let got = null;
          try { got = ctx.run('git', ['cat-file', '-s', `${repo}:${labels[i]}`]); } catch { got = null; }
          if (!got || got.code !== 0) faults.push(`${labels[i]} is not in the commit ${repo}`);
          else if (String(got.out).trim() !== bytes[1]) faults.push(`${labels[i]}: the row gives ${bytes[1]} bytes, and at the commit ${repo} it has ${String(got.out).trim()}`);
          else heldWords.push(`${labels[i]} ${bytes[1]} bytes at that commit`);
        });
      }
    }
    // The private sound repo: held where it lies on this machine, and said where it does not.
    const soundPath = ctx.config.elevenlabs?.sourceRepo?.path;
    const here = typeof soundPath === 'string' && ctx.exists(`${soundPath}/.git`);
    const soundId = (after[10].match(WHOLE_ID) || [])[0];
    if (!soundId && !after[10].startsWith(WORDS7.noSoundRepo)) faults.push(`sound repo names no commit by its whole id, and does not begin "${WORDS7.noSoundRepo}" with the one line of why there is none`);
    else if (!soundId && here) faults.push(`sound repo reads "${WORDS7.noSoundRepo}", and a repo lies at ${soundPath} on this machine`);
    else if (!soundId && after[10].length < WORDS7.noSoundRepo.length + 8) faults.push(`sound repo reads "${WORDS7.noSoundRepo}" without the one line of why there is none`);
    else if (soundId && here) {
      let got = null;
      try { got = ctx.run('git', ['-C', soundPath, 'cat-file', '-e', `${soundId}^{commit}`]); } catch { got = null; }
      if (!got || got.code !== 0) faults.push(`sound repo: the repo at ${soundPath} holds no commit ${soundId}`);
      else heldWords.push(`the sound repo's commit ${soundId}, which the repo at ${soundPath} holds`);
    } else heldWords.push(soundId ? `the sound repo's id ${soundId} is NOT held: the private sound repo does not lie on this machine` : 'the row says in one line that there is no private sound repo, which is not held');
    if (faults.length) return fail(short(`${faults.join('; ')}; logged, ${time}`, 900));
    if (unheld.length) return notThere(short(`logged, ${time}, and not all of it can be held: ${unheld.join('; ')}. Held: ${heldWords.join('; ') || 'nothing'}`, 900));
    return pass(short(`logged, ${time}, the ${labels.length} items in the order of kit/01-BRIEF.md: ${heldWords.join('; ')}`, 900));
  }

  const deliveredLines = (ctx) => [
    { line: 'files delivered with measured sizes: the two final cuts', ...cutsLine(ctx) },
    { line: 'files delivered with measured sizes: the portfolio loop and the portfolio screenshot', ...cardLine(ctx) },
    { line: 'files delivered with measured sizes: the list as delivered', ...deliveredLine(ctx) },
  ];

  // -- 7.6, 7.7 · the signed-out checks --

  /**
   * A signed-out check made after the freeze. A tool does not open an address signed out; the row is written by whoever
   * did, with the still kept of it. Held against the tree: the address is the record's own, a file lies at the still's
   * path with the sum the row gives, and the row is later than the freeze, so that the opening of Phase 6 cannot serve.
   */
  function signedOutAfter(ctx, { words, label, what, also }) {
    const needs = `${what} opened in a fresh browser that is signed out, on the frozen build, and the still kept of it: no tool of this tree opens it so`;
    const form = `${s.rowForm(words)}, with the address, "still <path> sha256 <64 letters>"${also ? ` and the words "${also}"` : ''}, later than the last row "${WORDS.freeze}"`;
    const rows = s.rowsThatBegin(ctx, 'Session log', words);
    if (rows.length === 0) return notThere(`not there. It needs ${needs}. The line then waits for ${form}`);
    const freeze = frozen(ctx, 'A row is logged, and whether it is of the frozen build cannot be told');
    if (freeze.wait) return freeze.wait;
    const line = h.statusLine(s.progressOf(ctx), label);
    const address = line && !/^none\.?$/i.test(line.trim()) ? (line.match(ADDRESS) || [])[0]?.replace(/[.]+$/, '') : null;
    if (!address) return notThere(`a row is logged, and the "${label}:" line of the Status of ${PROGRESS} names no address to hold it against`);
    const { row, rest, time } = rows[rows.length - 1];
    const at = minutesOf(time); const frozenAt = minutesOf(freeze.time);
    if (at === null || frozenAt === null) return fail(`the time of the row or of the freeze cannot be read: ${s.said(row, 100)}`);
    if (!(at > frozenAt)) return fail(`the row is of ${time}, not later than the freeze (${freeze.time}): a check made before the freeze is not of the frozen build`);
    const named = (rest.match(ADDRESS) || [])[0]?.replace(/[.]+$/, '');
    if (!named) return fail(`the row names no address: ${s.said(row, 120)}`);
    if (named !== address) return fail(`the row names ${short(named, 90)}, and the "${label}:" line of the Status names ${short(address, 90)}`);
    if (also && !rest.includes(also)) return fail(`the row does not hold the words "${also}": ${s.said(row, 120)}`);
    const still = rest.match(/\bstill `?([^\s`]+?)`?,? \(?sha256:? `?([0-9a-f]{64})`?(?![0-9a-f])/);
    if (!still) return fail(`the row does not name the kept still as "still <path> sha256 <64 letters>": ${s.said(row, 120)}`);
    const [, path, sum] = still;
    if (path.startsWith('/') || path.split('/').includes('..')) return fail(`the still's path (${short(path, 80)}) does not lie in this tree`);
    const got = ctx.sha256(path);
    if (!got) return notThere(`the still is not on this machine: no file lies at ${short(path, 100)}, so its sum cannot be held to the row's. Logged, ${time}: ${s.said(row, 100)}`);
    if (got !== sum) return fail(`the file at ${short(path, 100)} has another sha256 than the row gives: it is not the still that was kept`);
    return pass(`logged, ${time}, later than the freeze (${freeze.time}): opened signed out at ${address}, the "${label}:" line of the Status${also ? `; the row holds "${also}"` : ''}; the still lies at ${path} with the sha256 the row gives. The tool opened neither the address nor the picture: the row is the word of who did`);
  }

  const signedOutLines = (ctx) => [
    { line: 'signed-out check done for the live address', ...signedOutAfter(ctx, { words: WORDS7.signedOutLive, label: 'Live address', what: 'the live address' }) },
    { line: 'signed-out check done for the review page', ...signedOutAfter(ctx, { words: WORDS7.signedOutReview, label: 'Review page', what: 'the public review page, the final film on it,', also: WORDS7.filmPlayed }) },
  ];

  // -- 7.8 · the commands green on the frozen commit --

  const inList = (file) => AFTER_FREEZE.some((entry) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry));
  const filesOf = (out) => String(out).split('\0').map((f) => f.trim()).filter(Boolean);

  /** The head is the frozen build: the frozen commit is the head or an ancestor of it, and nothing differs outside AFTER_FREEZE. */
  function frozenBuildLine(ctx) {
    const freeze = frozen(ctx, `The line then holds that the commands above ran on the frozen build: the frozen commit is an ancestor of the head, and nothing differs between the two outside ${AFTER_FREEZE.join(', ')}`);
    if (freeze.wait) return freeze.wait;
    const { id } = freeze;
    if (!known(ctx, id)) return fail(`the freeze is logged with ${id}, and the store of this tree holds no commit of that id`);
    const below = under(ctx, id, 'HEAD');
    if (below === null) return fail(`git did not say whether ${id} is the head or an ancestor of it`);
    if (!below) return fail(`the freeze is logged with ${id}, which is neither the head nor an ancestor of it`);
    let since = null; let dirty = null;
    try { since = ctx.run('git', ['diff', '--name-only', '-z', `${id}^{commit}`, 'HEAD']); } catch { since = null; }
    if (!since || since.code !== 0) return fail(`git did not say which files differ between ${id} and the head`);
    try { dirty = ctx.run('git', ['diff', '--name-only', '-z', 'HEAD']); } catch { dirty = null; }
    if (!dirty || dirty.code !== 0) return fail('git did not say which tracked files differ from the head on this machine');
    const differ = filesOf(since.out);
    const outside = differ.filter((f) => !inList(f));
    const inside = differ.length - outside.length;
    const list = `the list (${AFTER_FREEZE.join(', ')})`;
    if (outside.length) return fail(`${outside.length} file(s) differ between the frozen commit ${id} and the head outside ${list}: ${outside.join(', ')}. ${inside} file(s) differ inside it`);
    const loose = filesOf(dirty.out).filter((f) => !inList(f));
    if (loose.length) return fail(`${loose.length} tracked file(s) on this machine differ from the head outside ${list}, so the commands did not run on the frozen build: ${loose.join(', ')}`);
    return pass(`the frozen commit ${id} is the head or an ancestor of it; ${inside} file(s) differ between the two inside ${list}, none outside it; no tracked file outside it differs from the head on this machine. The commands of this gate ran on the frozen build`);
  }

  const gate = [
    { match: /^each unit's final number and state from the frozen build$/, run: unitsLine },
    { match: /^gauntlet evidence$/, run: gauntletLine },
    { match: /^files delivered with measured sizes$/, run: deliveredLines },
    { match: /^signed-out check done for the live address and the review page$/, run: signedOutLines },
  ];
  // kit/09-QA-GAUNTLET.md, Hosting and the machine: "`npm test`, `npm run world`, `npm run walk`, `npm run determinism`
  // and `npm run gate -- --phase 7` green on the frozen commit". The tests and the world run as in every gate; the walk
  // and the two determinism runs are the checks of the earlier phases, called and not written again; the gate's own end
  // is this print.
  const machine = [
    ...h.machineAlways,
    { line: 'machine check: `npm run walk` ends in the last state from inputs', run: h.walkLine },
    { line: 'machine check: `npm run determinism` green', run: (ctx) => h.runTool(ctx, 'determinism') },
    { line: `machine check: ${h.WORLD_DETERMINISM_LINE}`, run: h.worldDeterminismLine },
    { line: 'machine check: the head is the frozen build (the commands above green on the frozen commit)', run: frozenBuildLine },
  ];
  return { gate, machine };
}
