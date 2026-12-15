// The join step for the register of parts (the lead's rulings GC-18 point 3 and GC-20 point 3, Dec 14, 2026). Where the
// join of a member's line into a train clashes in the register, the join takes the train's side of the file, lays in
// from the member's side the whole rows of every id that the train's side does not hold, and the register is then made
// anew once at the joined head (`npm run parts`). Why the rows are laid in: a part that was first written as a stand-in
// and then built on the member's line has no row on the train's side, and made anew without its old row it would keep
// no sums of its stand-in, for good (tools/lib/parts-core.mjs, registerRow). Run by node and its path, four ways:
//   node tools/parts-join.mjs names TRAIN MEMBER        the ids the member's register holds and the train's does not; writes nothing
//   node tools/parts-join.mjs gone BASE TRAIN MEMBER    the ids the base's register holds and the member's does not; writes nothing
//   node tools/parts-join.mjs lay TRAIN MEMBER          writes the register: the train's side with those rows laid in
//   node tools/parts-join.mjs carried MEMBER ID [ID...]  after the remake: are the kept sums of those ids the member's? writes nothing
// BASE, TRAIN and MEMBER are commits; their registers are read from git, never from the working tree. `names`, `gone`
// and `carried` change nothing. `lay` writes one file, the register, in one go at its end; it joins nothing and makes
// nothing anew.
// `names` prints a second list after the first: the ids both registers hold whose rows differ, under a row of its own
// with their count, which is printed also where it is 0. Such a row stays the train's in `lay`, and the remake at the
// joined head then reads it from the lists; the list is there to be read.
// `gone` is for the rule that a member's line which took a row out of the register stops the join: it ends 1 where
// there is such an id, and says of each whether the train's register still holds it. BASE must be a commit at which
// the two lines part as git gives it (git merge-base --all TRAIN MEMBER): read against any other commit the answer
// could be none where there is one, so the way refuses it. Where git names more than one such commit, the member's
// register is read against the register of each, and an id gone against any is printed with that commit.
// THE LIMITS, said plainly, one row each:
//   `gone` reads registers, not the lists of the folders: a row taken out of a list on a line whose register was not made anew does not show.
//   The second list of `names` says that rows differ, not how.
//   The tool does not find BASE: it refuses a wrong one, and the caller names one of the commits git gives.
//   `gone` ends 1 both where an id is gone and where it refuses: the ids stand on stdout, the words of a refusal on stderr.
// A register that is no JSON, at any commit or on disk, ends every way with plain words and exit 1, nothing written;
// so does one that is JSON and no register: no units with their parts, a thing among the parts that is no row, or
// an id that stands twice (the register's own rule: an id is never used twice).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { readConfig, rootPath } from './lib/config.mjs';
import { partsSettings, registerText, standInState } from './lib/parts-core.mjs';
import { rowFaultOf } from './lib/parts-run.mjs';

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** A register from its text. `where` names it in the fault. Throws where the text is no register: this step never guesses one. */
export function registerOf(text, where) {
  let register;
  try { register = JSON.parse(text); } catch { throw new Error(`${where} does not read as JSON: nothing is joined and nothing is written`); }
  if (!isObject(register?.units) || Object.values(register.units).some((body) => !Array.isArray(body?.parts))) throw new Error(`${where} is JSON and no register (no units with their parts): nothing is joined and nothing is written`);
  // Every thing among the parts is a row with its id, and no id stands twice: the register says of its own rows that
  // an id is "never used twice", and `npm run parts` writes no register that holds one twice. A register that breaks
  // either is not read as if it kept them: which of two rows of one id is the part's would be a guess. The reading is
  // the one `npm run parts` holds its register on disk to (tools/lib/parts-run.mjs, rowFaultOf).
  const fault = rowFaultOf(register);
  if (fault !== null) throw new Error(`${where} ${fault}: nothing is joined and nothing is written`);
  return register;
}

/** Every row of a register by its id, in the register's order. */
export function rowsOf(register) {
  return new Map(Object.values(register.units).flatMap((body) => body.parts).map((row) => [row.id, row]));
}

/** The ids the member's register holds and the train's does not, in the member's order (row A). */
export function idsToLay(train, member) {
  const has = rowsOf(train);
  return [...rowsOf(member).keys()].filter((id) => !has.has(id));
}

/**
 * The ids both registers hold whose rows differ, in the member's order. Two rows are the same where they hold the
 * same members with the same values, in whatever order the members stand.
 */
export function idsThatDiffer(train, member) {
  const has = rowsOf(train);
  return [...rowsOf(member)].filter(([id, row]) => has.has(id) && !isDeepStrictEqual(has.get(id), row)).map(([id]) => id);
}

/**
 * The ids the base's register holds and the member's does not, in the base's order: the rows the member's line took
 * out. With each, whether the train's register still holds it. Returns [{ id, train: true | false }].
 */
export function idsGone(base, train, member) {
  const has = rowsOf(member);
  const stands = rowsOf(train);
  return [...rowsOf(base).keys()].filter((id) => !has.has(id)).map((id) => ({ id, train: stands.has(id) }));
}

/**
 * What `names` prints, row by row: the count and the ids to lay in, then the second list: the ids both hold whose
 * rows differ, under a row of its own with their count. Where no row differs that row is printed with its 0: a guard
 * says 0 and is not silent (the lead's ruling GC-33 point 3 (a)).
 */
export function namesLines(train, member) {
  const ids = idsToLay(train, member);
  const differ = idsThatDiffer(train, member);
  return [
    `rows: train ${rowsOf(train).size}, member ${rowsOf(member).size}; ids the member holds and the train does not: ${ids.length}`, ...ids,
    `ids both hold whose rows differ: ${differ.length}`, ...differ,
  ];
}

/** What `gone` prints, row by row, and how many ids are gone: the way ends 1 where that is not 0. */
export function goneLines(base, train, member) {
  const gone = idsGone(base, train, member);
  return {
    lines: [
      `rows: base ${rowsOf(base).size}, train ${rowsOf(train).size}, member ${rowsOf(member).size}; ids the base holds and the member does not: ${gone.length}`,
      ...gone.map((row) => `${row.id}  ${row.train ? 'the train holds it' : 'the train does not hold it'}`),
    ],
    gone: gone.length,
  };
}

/**
 * What `gone` prints where TRAIN and MEMBER part at more than one commit (the lead's ruling GC-33 point 3 (c)): the
 * member's register is read against the register of each, since a row that only one of them holds would not show
 * against another. `bases` is [{ commit, register }], in git's order. For each a row with its commit and its count,
 * then every id gone against it, with the commit it is gone against. `gone` counts the ids gone against any. Where
 * there is one commit alone, the print is that of `goneLines`.
 */
export function goneAgainstLines(bases, train, member) {
  if (bases.length === 1) return goneLines(bases[0].register, train, member);
  const lines = [`the two lines part at ${bases.length} commits (git merge-base --all); the member's register is read against each`];
  const ids = new Set();
  for (const { commit, register } of bases) {
    const gone = idsGone(register, train, member);
    lines.push(`against ${commit}: rows: base ${rowsOf(register).size}, train ${rowsOf(train).size}, member ${rowsOf(member).size}; ids the base holds and the member does not: ${gone.length}`);
    for (const row of gone) { ids.add(row.id); lines.push(`${row.id}  ${row.train ? 'the train holds it' : 'the train does not hold it'}  gone against ${commit}`); }
  }
  lines.push(`ids gone against any of them: ${ids.size}`);
  return { lines, gone: ids.size };
}

const askGit = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8' });

/**
 * Holds BASE against the commits at which TRAIN and MEMBER part, as git gives them. Throws where git gives no answer
 * or where BASE is none of them: read against an older commit, a row that came in and went out since would not show,
 * and the answer would be none where there is one. Returns { base, all }: the whole id of BASE, and every commit at
 * which the two part, in git's order. `run` is for tests.
 */
export function partingsOf(base, train, member, run = askGit) {
  const answer = (args) => { const got = run(args); return got && got.status === 0 && typeof got.stdout === 'string' ? got.stdout.split('\n').map((line) => line.trim()).filter(Boolean) : null; };
  const id = answer(['rev-parse', '--verify', '--quiet', `${base}^{commit}`]);
  if (id === null || id.length !== 1) throw new Error(`git knows no commit ${base}: nothing is said of what is gone and nothing is written`);
  const parts = answer(['merge-base', '--all', `${train}^{commit}`, `${member}^{commit}`]);
  if (parts === null || parts.length === 0) throw new Error(`git does not say where ${train} and ${member} part: nothing is said of what is gone and nothing is written`);
  if (!parts.includes(id[0])) throw new Error(`${base} is not where ${train} and ${member} part (git merge-base --all gives ${parts.join(', ')}): read against it the answer could be none where there is one, so nothing is said and nothing is written`);
  return { base: id[0], all: parts };
}

/** The whole id of BASE, held as `partingsOf` holds it. `run` is for tests. */
export function partingOf(base, train, member, run = askGit) {
  return partingsOf(base, train, member, run).base;
}

/**
 * The train's side with the member's rows laid in (row B): the train's register whole, and at the end of the same unit
 * the whole row of every id it does not hold. A row both sides hold stays the train's. Returns { text, laid }; where
 * nothing is laid in, the text is the train's text byte for byte.
 */
export function layIn(trainText, memberText, { train = 'the register of the train', member = 'the register of the member' } = {}) {
  const joined = registerOf(trainText, train);
  const from = registerOf(memberText, member);
  const has = rowsOf(joined);
  const laid = [];
  for (const [unit, body] of Object.entries(from.units)) {
    for (const row of body.parts) {
      if (has.has(row.id)) continue;
      if (joined.units[unit] === undefined) joined.units[unit] = { folder: body.folder, file: body.file, parts: [] };
      joined.units[unit].parts.push(row);
      laid.push(row.id);
    }
  }
  return { text: laid.length === 0 ? trainText : registerText(joined), laid };
}

/**
 * After the remake (row D): for each id, whether the register as it stands now keeps the sums the member's register
 * gives. What it must keep: nothing while the row still reads stand-in; the sums of the member's files where the
 * member's row read stand-in and the row is built now; else the member's own map, or nothing where it kept none.
 * Returns one row an id: { id, verdict: 'carried' | 'DIFFERS' | 'MISSING', sums }.
 */
export function carriedRows(now, member, ids, standIn) {
  const stands = rowsOf(now);
  const was = rowsOf(member);
  return ids.map((id) => {
    const row = stands.get(id);
    const old = was.get(id);
    if (row === undefined || old === undefined) return { id, verdict: 'MISSING', sums: null };
    let want = null;
    if (row.state !== standIn) want = old.state === standIn ? Object.fromEntries((old.files ?? []).map((file) => [file.path, file.sha256])) : old.standInSha256 ?? null;
    return { id, verdict: JSON.stringify(row.standInSha256 ?? null) === JSON.stringify(want) ? 'carried' : 'DIFFERS', sums: want === null ? 0 : Object.keys(want).length };
  });
}

/** The register of a commit, as git holds it. `run` is for tests. */
export function registerAt(commit, path, run = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024 })) {
  const got = run(['show', `${commit}:${path}`]);
  if (!got || got.status !== 0 || typeof got.stdout !== 'string') throw new Error(`git gives no ${path} at ${commit}: nothing is joined and nothing is written`);
  return got.stdout;
}

/**
 * The way `gone`, whole, but for its print: the three registers are read from git; BASE is held to be a commit at
 * which the two lines part (`partingsOf`), and the way refuses any other; where they part at more than one commit the
 * register of each is read and the member's is read against each. Returns { lines, gone }. `git` and `show` are for
 * tests: the answers of git to `partingsOf` and to `registerAt`.
 */
export function goneWay(base, train, member, path, { git, show } = {}) {
  const of = (commit) => registerOf(registerAt(commit, path, show), `${path} at ${commit}`);
  const [baseOf, trainOf, memberOf] = [base, train, member].map(of);
  const partings = partingsOf(base, train, member, git);
  const bases = partings.all.map((commit) => ({ commit, register: commit === partings.base ? baseOf : of(commit) }));
  return goneAgainstLines(bases, trainOf, memberOf);
}

function main(argv) {
  const [way, ...rest] = argv;
  const settings = partsSettings(readConfig());
  const path = settings.register;
  const at = (commit) => `${path} at ${commit}`;
  if ((way === 'names' || way === 'lay') && rest.length === 2) {
    const [train, member] = rest;
    const trainText = registerAt(train, path);
    const memberText = registerAt(member, path);
    const [trainOf, memberOf] = [registerOf(trainText, at(train)), registerOf(memberText, at(member))];
    if (way === 'names') {
      for (const line of namesLines(trainOf, memberOf)) console.log(line);
      return 0;
    }
    const { text, laid } = layIn(trainText, memberText, { train: at(train), member: at(member) });
    writeFileSync(rootPath(path), text);
    console.log(`written: ${path}, the train's side with ${rowsOf(registerOf(trainText, at(train))).size} row(s), laid in: ${laid.length}${laid.length === 0 ? " (the train's side byte for byte)" : ''}`);
    for (const id of laid) console.log(id);
    console.log('The register is NOT made anew by this: run npm run parts once, last, at the joined head.');
    return 0;
  }
  if (way === 'gone' && rest.length === 3) {
    const [base, train, member] = rest;
    const { lines, gone } = goneWay(base, train, member, path);
    for (const line of lines) console.log(line);
    return gone === 0 ? 0 : 1;
  }
  if (way === 'carried' && rest.length >= 2) {
    const [member, ...ids] = rest;
    const now = registerOf(readFileSync(rootPath(path), 'utf8'), `${path} on disk`);
    const rows = carriedRows(now, registerOf(registerAt(member, path), at(member)), ids, standInState(settings));
    for (const row of rows) console.log(`${row.verdict.padEnd(9)}${row.id}${row.verdict === 'MISSING' ? '' : `  ${row.sums === 0 ? 'no sums to carry' : `${row.sums} sum(s)`}`}`);
    const bad = rows.filter((row) => row.verdict !== 'carried').length;
    console.log(`not carried: ${bad}`);
    return bad === 0 ? 0 : 1;
  }
  console.error('parts-join: node tools/parts-join.mjs names TRAIN MEMBER | gone BASE TRAIN MEMBER | lay TRAIN MEMBER | carried MEMBER ID [ID...]');
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { process.exit(main(process.argv.slice(2))); } catch (error) { console.error(`parts-join: ${error.message}`); process.exit(1); }
}
