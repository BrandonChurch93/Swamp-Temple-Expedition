// The checks of the later phases of `npm run gate`: Phase 5 (Sound) and Phase 6 (The whole piece and the film preview),
// kit/08-BUILD-ORDER.md. tools/lib/gate-core.mjs holds the gate and the checks of phases 0 to 4; it hands this file its own
// small helpers (`laterChecks(helpers)`), so the two files do not import each other and no check of an earlier phase is
// written twice.
//
// The one law of these checks: a check never says met where it is not. A check reads only what the tree holds: files,
// their numbers, the reports the tools write, the kept records under out/keep, and rows of the record (kit/PROGRESS.md)
// that begin with the fixed words below. Each line of the two phases is of one of two kinds:
//   TOOL    the check reads the tree and answers pass, FAIL or not there;
//   RECORD  the line is met only by one row of kit/PROGRESS.md, under the heading named, that begins with fixed words
//           and holds the facts named; the check holds every fact it can against the tree (the lead's ruling GC-2 of
//           Dec 14, 2026, 3:15 PM MT). Where the row needs eyes, a signed-out browser or Brandon's word to come to be,
//           the check does not guess: with no row it answers not there and names what is needed.
// The checks of Phase 7 stand in tools/lib/gate-seven.mjs, which is handed the small readers of this file (`shared`, at
// the end of laterChecks): the rows of the record, the freeze, the film tool's kept records. None is written twice.
//
// The sound lane's own files (audio/, sound/, pipeline/sound/) are read here and never written; the ledger is read by
// this file's own small reader, so the gate does not lean on the sound lane's code.
//
// The path of the film tool's record of a tier is the film side's own (tools/lib/film-paths.mjs, which imports nothing
// and reads no file): for a named tier this file takes the function and types the path nowhere (the lead's ruling on
// the films, ONE PLACE FOR THE PATHS). The way with no tier, by which Phase 7 reads today, still types the name
// film.json straight under the folder, as it was.
import { filmRecordPath } from './film-paths.mjs';

/**
 * THE FIXED WORDS of the rows of the record, in this one place. A row of the Session log counts where it reads
 * "- <Mon D, YYYY, H:MM AM|PM MT>: <fixed words> ..."; the line of Open items where it reads "- <fixed words> ...".
 */
export const WORDS = Object.freeze({
  // 5.6 and the waiting arm of 5.1: the ONE line under Open items. After the words, one entry for every waiting row of
  // elevenlabs.order, as OWED_ENTRY writes it ("row 2: 36 files, 4100 credits"); then the two phrases below.
  owed: 'Sound rows owed:',
  owedSamplers: 'the samplers of row 6',
  owedWaitFor: 'wait for',
  owedStop2: 'Review stop 2 is owed',
  stop2NotReached: 'not reached',
  // 5.5: one row of the Session log. After the words, each sampler file by its name (export.files.soundSampler) and
  // "sha256 <64 letters>".
  samplersSent: 'Samplers of row 6 sent to Brandon:',
  // 6.3: one row of the Session log. After the words, the length as "<m> min <s> s" and "walk.minPlayMinutes (<n>)".
  wholePlay: 'Whole play of the performer:',
  playFallback: ['fallback', 'measured again'],
  playStillShort: ['still short', 'manager', 'sent'],
  // 6.5: one row of the Session log. After the words, the frozen commit, its id whole.
  freeze: 'Freeze logged:',
  // 6.6: the last row of the Session log that holds these three, as Phase 3 reads stop 1; and the frozen commit's id.
  review: ['REVIEW', 'stop 3', 'delivered'],
  // 6.7: one row of the Session log. After the words, the address, and "still <path> sha256 <64 letters>".
  signedOut: 'Signed-out opening:',
  // A kept take that failed a check owes a remake (rows 1 and 5 of elevenlabs.order) unless its record says this.
  noRemake: 'No remake is bought',
});
/** One entry of the line of Open items: a waiting row, its count of files and its cost. */
export const OWED_ENTRY = (w) => `row ${w.row}: ${w.files} ${w.files === 1 ? 'file' : 'files'}, ${w.credits} credits`;
const OWED_ENTRY_READ = /\brow (\d+): (\d+) files?, (\d+) credits\b/g;
const LOG_TIME = /^- ((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT): /;
const SUM_AFTER = /^`?,? \(?sha256:? `?([0-9a-f]{64})`?(?![0-9a-f])/;
export const WHOLE_ID = /(?<![0-9a-z])[0-9a-f]{40}(?![0-9a-z])/;
export const ADDRESS = /https?:\/\/[^\s),;`]+/;

const PROGRESS = 'kit/PROGRESS.md';

// ---- reading the sound lane's text files ------------------------------------------------------------------------------

export const LEDGER = 'audio/LEDGER.csv';
export const LEDGER_COLUMNS = Object.freeze(['time_mt', 'cue_file', 'model', 'seconds', 'loop', 'planned_credits', 'charged_credits', 'running_total', 'outcome', 'note']);
export const KEPT = 'kept';
const RECORDS = 'audio/records';
const SOUND_LIST = 'sound/cues.json';
const ALLOW_LIST = 'audio/ALLOW-LIST.csv';
const PACKS = 'audio/packs.json';
const PLACED_STAMP = 'PLACED.json';
const NOT_BOUGHT = /^Not bought\b/;

/** The rows of a text of comma separated values: a field in double quotes may hold commas, doubled quotes and line ends. */
export function csvRows(text) {
  const rows = []; let row = []; let cur = ''; let quoted = false; let any = false;
  const endRow = () => { row.push(cur); rows.push(row); row = []; cur = ''; any = false; };
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i += 1; } else if (ch === '"') quoted = false; else cur += ch;
    } else if (ch === '"') { quoted = true; any = true; } else if (ch === ',') { row.push(cur); cur = ''; any = true; } else if (ch === '\n') { if (any || cur !== '') endRow(); } else if (ch !== '\r') cur += ch;
  }
  if (any || cur !== '') endRow();
  return rows;
}

const isCount = (text) => /^\d+(\.\d+)?$/.test(String(text));

/**
 * The ledger as the tree holds it: { missing } where the file is not there, { fault } where it cannot be read as a
 * ledger, else { rows }: each row by its columns, with `row`, its number counted from 1 under the line of columns.
 */
export function readLedger(ctx) {
  const text = ctx.read(LEDGER);
  if (text === null || text === undefined) return { missing: true };
  const all = csvRows(text);
  if (all.length === 0) return { fault: `${LEDGER} is empty: it does not begin with its own columns` };
  if (all[0].join(',') !== LEDGER_COLUMNS.join(',')) return { fault: `${LEDGER} does not begin with its own columns (${LEDGER_COLUMNS.join(', ')})` };
  const rows = [];
  for (let i = 1; i < all.length; i += 1) {
    if (all[i].length !== LEDGER_COLUMNS.length) return { fault: `${LEDGER}, row ${i}: ${all[i].length} fields where the ledger has ${LEDGER_COLUMNS.length} columns` };
    rows.push({ row: i, ...Object.fromEntries(all[i].map((v, n) => [LEDGER_COLUMNS[n], v])) });
  }
  return { rows };
}

/** The cue a file of the ledger belongs to: `A04` of `A04.1`, and of `model-test/A04.1.<model>`. */
export const cueOfFile = (file) => String(file).split('/').pop().split('.')[0];
const isTestClip = (file) => String(file).includes('/');

/**
 * The takes a cue's record holds under "## Takes": [{ name, checks: [{ check, result }], result, block, noRemake, fix }].
 * `result` is 'all passed', 'FAILED' or null where the record gives no result line; a check's result is pass, FAIL or
 * NOT CHECKED. `noRemake` is true where the take's own rows hold the words WORDS.noRemake. `fix` is null, or the free
 * fix the record holds under the heading "### <name>, free fix, <time>": { checks, result }, the same machine checks
 * run on the mended sound.
 */
export function takesOfRecord(text) {
  const rows = String(text ?? '').split('\n');
  const from = rows.findIndex((r) => /^## Takes\s*$/.test(r));
  if (from < 0) return [];
  const takes = []; let take = null; let into = null;
  for (const r of rows.slice(from + 1)) {
    if (/^## /.test(r)) break;
    if (/^### /.test(r)) {
      const head = r.match(/^### (\S+?), (free fix, )?\S/);
      take = null; into = null;
      if (head && head[2]) {
        take = [...takes].reverse().find((t) => t.name === head[1]) ?? null;
        if (take) { take.fix = { checks: [], result: null, block: false }; into = take.fix; }
      } else if (head) { take = { name: head[1], checks: [], result: null, block: false, noRemake: false, fix: null }; takes.push(take); into = take; }
      continue;
    }
    if (!take) continue;
    if (into === take ? /^- The machine checks\b/.test(r) : /^- The same machine checks on the mended sound\b/.test(r)) into.block = true;
    const one = r.match(/^\s+- (.+?): (pass|FAIL|NOT CHECKED)\. MEASURED: \S/);
    if (one && into.block) into.checks.push({ check: one[1], result: one[2] });
    const end = r.match(into === take ? /^- Result of the machine checks: (all passed|FAILED)\b/ : /^- Result: (all passed|FAILED)\b/);
    if (end) into.result = end[1];
    if (r.includes(WORDS.noRemake)) take.noRemake = true;
  }
  return takes;
}

/** How a take stands now: by its free fix where the record holds one (the mended sound is the one that is used), else as it was bought. */
export const standingOf = (take) => (take ? (take.fix ? take.fix.result : take.result) : null);

/** Every take of every record under audio/records, by its name: Map(name → { file, ...take }). Where a record holds a name twice, the lower one, written later, counts. */
function takesOfTree(ctx) {
  const takes = new Map();
  for (const file of ctx.list(RECORDS).filter((f) => /\.md$/.test(f)).sort()) {
    for (const take of takesOfRecord(ctx.read(file))) takes.set(take.name, { file, ...take });
  }
  return takes;
}

const few = (names, n = 6) => (names.length > n ? `${names.slice(0, n).join(', ')} and ${names.length - n} more` : names.join(', '));

// ---- the checks -------------------------------------------------------------------------------------------------------

/**
 * The checks of phases 5 and 6, as { 5: [...], 6: [...] }: each `{ match, run(ctx, line) }` as the gate reads its checks.
 * `h` holds gate-core's own helpers: pass, fail, notThere, short, section, runTool, committedKept, keptUnderKeep,
 * walkLine, partsLine, worldDeterminismLine, WORLD_DETERMINISM_LINE, KEPT_RECORDS.
 */
export function laterChecks(h) {
  const { pass, fail, notThere, short } = h;
  const PASS = pass('').status;
  const progressOf = (ctx) => ctx.read(PROGRESS) || '';
  const said = (row, n = 160) => `"${short(row.replace(/^- /, ''), n)}"`;

  /** The rows under a heading of the record that begin with the fixed words: [{ row, time, rest }], in the file's order. */
  function rowsThatBegin(ctx, heading, words) {
    const timed = heading === 'Session log';
    return h.section(progressOf(ctx), heading).split('\n').flatMap((row) => {
      if (!timed) return row.startsWith(`- ${words}`) ? [{ row, time: null, rest: row.slice(2 + words.length).trim() }] : [];
      const time = row.match(LOG_TIME);
      return time && row.slice(time[0].length).startsWith(words) ? [{ row, time: time[1], rest: row.slice(time[0].length + words.length).trim() }] : [];
    });
  }
  const rowForm = (words) => `one row of the Session log of ${PROGRESS} that reads "- <Mon D, YYYY, H:MM AM|PM MT>: ${words} ..."`;

  // -- Phase 5 · Sound --

  /**
   * Where every file of rows 1 to 5 of `elevenlabs.order` stands, worked out from the config, the sound list, the
   * ledger and the records: { fault }, or { files: [{ name, row, cost, state }], waiting: [{ row, files, credits, names }], ... }.
   * A file's state is 'kept', 'notBought' (marked so, with words of reason), 'noReason' (marked so, with none) or 'waits'.
   * The rows, by the words of elevenlabs.order: row 1 holds the clips of the model test and of the bracket test and
   * file 1 of every cue of elevenlabs.soundTest.cues; of the other files, row 2 holds the beds (group A), row 3 the
   * Must files, row 4 the Should and the Could files. A kept file of the list whose take stands as FAILED (after its
   * free fix, where its record holds one: row 1 buys a remake "after the free fixes") owes a remake, in row 1 where it is a file of the test list and in row 5 where it is not, unless its record holds the
   * words WORDS.noRemake: then the remake is not bought, with the reason its record gives.
   */
  function soundState(ctx) {
    const el = ctx.config.elevenlabs;
    if (!Array.isArray(el?.order) || el.order.length < 6) return { fault: 'elevenlabs.order holds no rows 1 to 6' };
    let list;
    try { list = JSON.parse(ctx.read(SOUND_LIST)); } catch { list = null; }
    if (!Array.isArray(list?.cues) || list.cues.length === 0) return { fault: `${SOUND_LIST} cannot be read as the sound list: the files of rows 1 to 5 are not known` };
    const bad = list.cues.find((c) => typeof c?.id !== 'string' || !Number.isInteger(c.files) || c.files < 1 || typeof c.description !== 'string' || typeof c.section !== 'string' || !['Must', 'Should', 'Could'].includes(c.priority) || typeof c.credits_each !== 'number' || !(c.credits_each >= 0));
    if (bad) return { fault: `${SOUND_LIST}: the row ${short(String(bad?.id ?? 'with no id'), 20)} does not give its id, its group, its priority, its description, how many files it has and what each costs` };
    const mt = el.modelTest; const bt = el.bracketTest; const testList = el.soundTest?.cues;
    if (!Array.isArray(mt?.models) || !Array.isArray(mt?.sounds) || mt.sounds.some((x) => typeof x?.cue !== 'string' || typeof x.creditsPerModel !== 'number') || !Array.isArray(bt?.sounds) || typeof bt?.model !== 'string' || typeof bt.textMaxCharacters !== 'number' || typeof bt.creditsPerCharacter !== 'number') return { fault: 'elevenlabs.modelTest and elevenlabs.bracketTest do not name their sounds, their models and their costs: the files of row 1 are not known' };
    if (!Array.isArray(testList)) return { fault: 'elevenlabs.soundTest.cues is no list: the files of row 1 are not known' };
    const ledger = readLedger(ctx);
    if (ledger.fault) return { fault: ledger.fault };
    const keptRows = new Map((ledger.rows ?? []).filter((r) => r.outcome === KEPT).map((r) => [r.cue_file, r]));
    const takes = takesOfTree(ctx);
    const files = []; const remakes = []; const remakesOff = []; const byClip = [];
    // Row 1: the model test on both models (its first call is the price test) and the bracket test.
    for (const x of mt.sounds) for (const model of mt.models) files.push({ name: `model-test/${x.cue}.1.${model}`, row: 1, cost: x.creditsPerModel, clip: true });
    for (const id of bt.sounds) files.push({ name: `bracket-test/${id}.1.${bt.model}`, row: 1, cost: bt.textMaxCharacters * bt.creditsPerCharacter, clip: true });
    for (const f of files) f.state = keptRows.has(f.name) ? 'kept' : 'waits';
    const inTest = new Set(testList);
    for (const c of list.cues) {
      const off = NOT_BOUGHT.test(c.description.trim());
      const reason = off && /\w{2,}/.test(c.description.trim().replace(NOT_BOUGHT, ''));
      for (let n = 1; n <= c.files; n += 1) {
        const name = `${c.id}.${n}`;
        const row = inTest.has(c.id) && n === 1 ? 1 : c.section === 'A' ? 2 : c.priority === 'Must' ? 3 : 4;
        const file = { name, row, cost: c.credits_each, section: c.section };
        if (off) file.state = reason ? 'notBought' : 'noReason';
        else if (keptRows.has(name)) {
          file.state = 'kept';
          const take = takes.get(name);
          if (standingOf(take) === 'FAILED') {
            if (take.noRemake) remakesOff.push(name);
            else remakes.push({ name: `a remake of ${name}`, row: row === 1 ? 1 : 5, cost: c.credits_each });
          }
        } else {
          // elevenlabs.modelTest.note: "A test take on the model in use, at its row's own length, that passes the checks
          // counts as one of that row's files and is not bought again."
          const clip = `model-test/${c.id}.1.${el.soundModel}`;
          const got = n === 1 && typeof el.soundModel === 'string' ? keptRows.get(clip) : null;
          if (got && isCount(got.seconds) && Number(got.seconds) === Number(c.seconds) && standingOf(takes.get(clip)) === 'all passed') { file.state = 'kept'; byClip.push(`${name} (${clip})`); } else file.state = 'waits';
        }
        files.push(file);
      }
    }
    const rows = new Map();
    for (const f of [...files.filter((x) => x.state === 'waits'), ...remakes]) {
      const w = rows.get(f.row) ?? { row: f.row, files: 0, sum: 0, names: [] };
      w.files += 1; w.sum += f.cost; w.names.push(f.name);
      rows.set(f.row, w);
    }
    const waiting = [...rows.values()].sort((a, b) => a.row - b.row).map((w) => ({ row: w.row, files: w.files, credits: Math.ceil(w.sum - 1e-9), names: w.names }));
    const count = (state) => files.filter((f) => f.state === state).length;
    return { files, waiting, remakesOff, byClip, kept: count('kept'), notBought: count('notBought'), noReason: files.filter((f) => f.state === 'noReason').map((f) => f.name), sectionOf: new Map(list.cues.map((c) => [c.id, c.section])), ledgerMissing: Boolean(ledger.missing) };
  }
  const owedWords = (waiting) => waiting.map(OWED_ENTRY).join('; ');

  /**
   * The ONE line under Open items that says which rows are owed (the lead's ruling GC-2, point 2 (a)): { none } where no
   * line begins with the words, { fault } where the line is not right, { ok, row } where it says what the tree says.
   */
  function owedLine(ctx, state) {
    const rows = rowsThatBegin(ctx, 'Open items', WORDS.owed);
    if (rows.length === 0) return { none: true };
    if (rows.length > 1) return { fault: `${rows.length} lines under Open items begin with "${WORDS.owed}": the kit asks one line` };
    const { row, rest } = rows[0];
    const named = new Map();
    for (const m of rest.matchAll(OWED_ENTRY_READ)) {
      if (named.has(Number(m[1]))) return { fault: `the line under Open items names row ${m[1]} twice` };
      named.set(Number(m[1]), { files: Number(m[2]), credits: Number(m[3]) });
    }
    const faults = [];
    for (const w of state.waiting) {
      const got = named.get(w.row);
      if (!got) faults.push(`row ${w.row} waits (${w.files} file(s), ${w.credits} credits) and the line leaves it out`);
      else if (got.files !== w.files || got.credits !== w.credits) faults.push(`row ${w.row}: the line says ${got.files} file(s) and ${got.credits} credits; the tree says ${w.files} and ${w.credits}`);
    }
    for (const n of named.keys()) if (!state.waiting.some((w) => w.row === n)) faults.push(`the line names row ${n}, which holds no file that waits`);
    if (!rest.includes(WORDS.owedSamplers)) faults.push(`the line does not say that "${WORDS.owedSamplers}" are owed with the rows`);
    if (!new RegExp(`\\b${WORDS.owedWaitFor} \\S.{2,}`).test(rest)) faults.push(`the line does not say what the rows ${WORDS.owedWaitFor}`);
    // kit/08-BUILD-ORDER.md, Phase 5: "Where row 1 has not ended, the line of Review stop 2 under Status stays `not reached`,
    // and the same line under Open items says that Review stop 2 is owed."
    if (state.waiting.some((w) => w.row === 1)) {
      if (!rest.includes(WORDS.owedStop2)) faults.push(`row 1 has not ended and the line does not say "${WORDS.owedStop2}"`);
      const stop2 = h.section(progressOf(ctx), 'Status').split('\n').map((r) => r.match(/^- Review stop 2\b(?: \([^)]*\))?: (.*)$/)).find(Boolean);
      if (!stop2 || !stop2[1].trim().startsWith(WORDS.stop2NotReached)) faults.push(`row 1 has not ended and the line of Review stop 2 under Status does not read "${WORDS.stop2NotReached}"`);
    }
    // The same place: "With no cap the silent events and the reason are logged as well." No tool reads that.
    const cap = ctx.config.elevenlabs?.cap;
    if (!(typeof cap === 'number' && cap > 0)) faults.push('elevenlabs.cap holds no cap, and with no cap the kit asks that the silent events and the reason are logged as well: no tool reads that');
    return faults.length ? { fault: short(faults.join('; '), 520), row } : { ok: true, row };
  }
  const owedNeeded = (state) => `one line under Open items of ${PROGRESS} that begins "- ${WORDS.owed}" and names every waiting row with its count and its cost (${owedWords(state.waiting)}), with the words "${WORDS.owedSamplers}" and what they ${WORDS.owedWaitFor}`;

  /**
   * The row that says the samplers of row 6 were sent (ruling GC-2, point 2 (c)): a result, pass, FAIL or not there.
   * Held against the tree: the form of the row, of each file's name and of each sum, and the groups against the kept
   * files of the ledger. A sum is held to no file: the samplers are never committed (kit/12-SOUND.md, 9).
   */
  function samplersSent(ctx, state) {
    const rows = rowsThatBegin(ctx, 'Session log', WORDS.samplersSent);
    const pattern = ctx.config.export?.files?.soundSampler;
    if (rows.length === 0) return notThere(`waits for ${rowForm(WORDS.samplersSent)}, naming each sampler file (${short(String(pattern), 80)}) with "sha256" and its 64 letters. The row is written when the samplers went to Brandon: no tool sends them`);
    if (typeof pattern !== 'string' || !pattern.includes('<NN>') || !pattern.includes('<Group>')) return fail('export.files.soundSampler does not name a sampler file with its <NN> and its <Group>');
    const groups = ctx.config.elevenlabs?.list?.groups;
    if (!groups || typeof groups !== 'object') return fail('elevenlabs.list.groups does not name the groups of the sound list');
    const { row, rest } = rows[rows.length - 1];
    const nameRe = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('<NN>', '(\\d{2})').replace('<Group>', '(.+?)'), 'g');
    const found = []; const faults = [];
    for (const m of rest.matchAll(nameRe)) {
      const sum = rest.slice(m.index + m[0].length).match(SUM_AFTER);
      if (!sum) { faults.push(`"${short(m[0], 90)}" is not followed by "sha256" and a sum of 64 letters`); continue; }
      const letter = Object.keys(groups).find((k) => groups[k] === m[2]);
      if (!letter) { faults.push(`"${short(m[0], 90)}" names a group the sound list does not have`); continue; }
      if (found.some((f) => f.letter === letter)) faults.push(`two samplers are named for the group ${m[2]}`);
      if (found.some((f) => f.nn === m[1])) faults.push(`two samplers carry the number ${m[1]}`);
      if (found.some((f) => f.sum === sum[1])) faults.push(`two samplers carry the same sha256`);
      found.push({ name: m[0], nn: m[1], letter, group: m[2], sum: sum[1] });
    }
    if (found.length === 0 && faults.length === 0) return fail(`the row names no sampler file as export.files.soundSampler names one (${short(pattern, 80)}): ${said(row, 110)}`);
    // kit/12-SOUND.md, 9: "one short video for each group of `sound/cues.json` that has kept sounds".
    const keptOfList = new Set(state.files.filter((f) => f.state === 'kept' && !f.clip).map((f) => f.section));
    const keptAny = new Set(state.files.filter((f) => f.state === 'kept').map((f) => state.sectionOf.get(cueOfFile(f.name))));
    for (const letter of [...keptOfList].sort()) if (!found.some((f) => f.letter === letter)) faults.push(`the group ${groups[letter] ?? letter} has kept files and no sampler is named for it`);
    for (const f of found) if (!keptAny.has(f.letter)) faults.push(`a sampler is named for the group ${f.group}, which has no kept file`);
    if (faults.length) return fail(short(`${faults.join('; ')}; ${said(row, 100)}`, 520));
    return pass(short(`logged as sent, ${rows[rows.length - 1].time}: ${found.length} sampler(s), one for each group with kept files (${found.map((f) => f.group).join(', ')}), each named as export.files.soundSampler names it with a whole sha256. Held: the form of the row and of each sum, and the groups against ${LEDGER}; a sum is held to no file, for the samplers are never committed (kit/12-SOUND.md, 9)`, 520));
  }

  function everyFileLine(ctx) {
    const state = soundState(ctx);
    if (state.fault) return fail(state.fault);
    const counts = `${state.kept} of the ${state.files.length} files of rows 1 to 4 are kept by ${LEDGER}${state.ledgerMissing ? ' (the file is not there)' : ''}${state.byClip.length ? `, ${state.byClip.length} of them by a passed clip of the model test at its row's own length (elevenlabs.modelTest.note: ${few(state.byClip, 3)})` : ''}; ${state.notBought} are marked "Not bought" in ${SOUND_LIST} with words of reason${state.remakesOff.length ? `; ${state.remakesOff.length} kept take(s) stand as FAILED and their record says "${WORDS.noRemake}", with its reason (${few(state.remakesOff)})` : ''}`;
    if (state.noReason.length) return fail(short(`${state.noReason.length} file(s) are marked "Not bought" in ${SOUND_LIST} with no word of reason: ${few(state.noReason)}; ${counts}`, 520));
    if (state.waiting.length === 0) return pass(short(`${counts}; no file waits and no remake is owed`, 700));
    const waits = `${state.waiting.reduce((n, w) => n + w.files, 0)} file(s) wait, in ${state.waiting.length} row(s) of elevenlabs.order (${owedWords(state.waiting)}; the first: ${few(state.waiting[0].names, 3)})`;
    const owed = owedLine(ctx, state);
    if (owed.none) return notThere(short(`${counts}; ${waits}. They are not logged as waiting with their cost: this waits for ${owedNeeded(state)}`, 900));
    if (owed.fault) return fail(short(`${waits}, and the line that logs them is not right: ${owed.fault}`, 900));
    return pass(short(`${counts}; ${waits}, logged as waiting with their cost by the line under Open items: ${said(owed.row, 200)}`, 900));
  }

  /** The takes the sound lane's own lists name as placed in the world: Map(take → where). The allow list of the placing, the packs, and the stamp of the placing where it lies on this machine. */
  function placedTakes(ctx) {
    const placed = new Map();
    const allow = ctx.read(ALLOW_LIST);
    if (typeof allow === 'string') {
      const rows = csvRows(allow.split('\n').filter((l) => !l.startsWith('#')).join('\n'));
      const at = rows.length ? rows[0].indexOf('take') : -1;
      if (at >= 0) for (const r of rows.slice(1)) if (r[at] && !placed.has(r[at])) placed.set(r[at], ALLOW_LIST);
    }
    try { for (const pack of JSON.parse(ctx.read(PACKS)).packs) for (const s of pack?.sounds ?? []) if (typeof s?.id === 'string' && !placed.has(s.id)) placed.set(s.id, PACKS); } catch { /* 5.3 holds the packs' own form */ }
    const priv = ctx.config.elevenlabs?.sourceRepo;
    const stamp = typeof priv?.path === 'string' && typeof priv?.folders?.ship === 'string' ? `${priv.path}/${priv.folders.ship}/${PLACED_STAMP}` : null;
    if (stamp) try { for (const p of JSON.parse(ctx.read(stamp)).placed ?? []) if (typeof p?.take === 'string' && !placed.has(p.take)) placed.set(p.take, stamp); } catch { /* no stamp on this machine */ }
    return placed;
  }

  function checksRecordedLine(ctx) {
    const ledger = readLedger(ctx);
    if (ledger.missing) return notThere(`${LEDGER} is not there: no kept file is known, so no check is recorded for one`);
    if (ledger.fault) return fail(ledger.fault);
    const kept = ledger.rows.filter((r) => r.outcome === KEPT);
    if (kept.length === 0) return notThere(`${LEDGER} holds no row of outcome "${KEPT}": no kept file is known, so no check is recorded for one`);
    const takes = takesOfTree(ctx);
    const placed = placedTakes(ctx);
    const none = []; const unread = []; const skipped = []; const twisted = []; const failed = []; const notAsked = []; const inWorld = [];
    for (const r of kept) {
      const take = takes.get(r.cue_file);
      if (!take) { none.push(r.cue_file); continue; }
      if (!take.block || take.checks.length === 0 || take.result === null) { unread.push(r.cue_file); continue; }
      const fails = take.checks.filter((c) => c.result === 'FAIL').length;
      if ((take.result === 'all passed') !== (fails === 0)) { twisted.push(r.cue_file); continue; }
      const not = take.checks.filter((c) => c.result === 'NOT CHECKED');
      // elevenlabs.bracketTest.note: "the rules of a sound-effects call, a set length and a set ending among them, are not
      // asked of them". So a check that reads NOT CHECKED is a recorded check on a clip of the bracket test, and on no other file.
      if (not.length && r.cue_file.startsWith('bracket-test/')) notAsked.push(r.cue_file);
      else if (not.length) skipped.push(`${r.cue_file} (${not.map((c) => c.check).join(', ')})`);
      if (take.result === 'FAILED') {
        // A take that failed as it was bought and whose free fix passed the same checks stands mended; one that still stands as FAILED may not be placed.
        const mended = standingOf(take) === 'all passed';
        failed.push(mended ? `${r.cue_file} (mended by a free fix that passed the same checks)` : r.cue_file);
        if (!mended && placed.has(r.cue_file)) inWorld.push(`${r.cue_file} (${placed.get(r.cue_file)})`);
      }
    }
    const faults = [];
    if (inWorld.length) faults.push(`${inWorld.length} kept take(s) with a recorded FAIL that no free fix mended are placed in the world, by the sound lane's own lists: ${inWorld.join(', ')}`);
    if (none.length) faults.push(`${none.length} kept file(s) have no take on a record under ${RECORDS}/: ${few(none)}`);
    if (unread.length) faults.push(`${unread.length} kept file(s) have a take with no block of machine checks and its result line: ${few(unread)}`);
    if (twisted.length) faults.push(`${twisted.length} take(s) give a result line that is not what their own checks read: ${few(twisted)}`);
    if (skipped.length) faults.push(`${skipped.length} kept file(s) carry a check that reads NOT CHECKED, which is no recorded check: ${few(skipped)}`);
    if (faults.length) return fail(short(faults.join('; '), 700));
    return pass(short(`each of the ${kept.length} kept files of ${LEDGER} has its machine checks on its record under ${RECORDS}/: ${kept.length - failed.length} read all passed, ${failed.length} read FAILED as they were bought${failed.length ? ` (${failed.join(', ')}), none that still stands as FAILED is placed in the world by ${ALLOW_LIST}, ${PACKS} or a stamp of the placing` : ''}${notAsked.length ? `; on ${notAsked.length} clip(s) of the bracket test a check reads NOT CHECKED, as elevenlabs.bracketTest.note says it is not asked of them (${notAsked.join(', ')})` : ''}. The line asks that the checks are recorded, not that they pass`, 1200));
  }

  function ledgerLine(ctx) {
    const ledger = readLedger(ctx);
    if (ledger.missing) return notThere(`${LEDGER} is not there`);
    if (ledger.fault) return fail(ledger.fault);
    const cap = ctx.config.elevenlabs?.cap;
    const faults = [];
    // The rows sum to the total: every row holds what it was charged, and each running total is the sum so far.
    let total = 0;
    for (const r of ledger.rows) {
      if (r.charged_credits === '') { faults.push(`row ${r.row}: planned credits and no credits charged`); total += isCount(r.planned_credits) ? Number(r.planned_credits) : 0; continue; }
      if (!isCount(r.charged_credits)) { faults.push(`row ${r.row}: its charged credits are no number`); continue; }
      total += Number(r.charged_credits);
      if (!isCount(r.running_total) || Number(r.running_total) !== total) faults.push(`row ${r.row}: the running total reads ${short(r.running_total || 'nothing', 12)}, the rows add up to ${total}`);
    }
    // Every kept file has a row: every take a record holds, every take of the allow list and every sound of the packs.
    const kept = new Map(ledger.rows.filter((r) => r.outcome === KEPT).map((r) => [r.cue_file, r]));
    const known = new Map();
    for (const [name, take] of takesOfTree(ctx)) known.set(name, take.file);
    const allow = ctx.read(ALLOW_LIST);
    if (typeof allow === 'string') {
      const rows = csvRows(allow.split('\n').filter((l) => !l.startsWith('#')).join('\n'));
      const at = rows.length ? { row: rows[0].indexOf('ledger_row'), take: rows[0].indexOf('take') } : { row: -1, take: -1 };
      if (at.take < 0 || at.row < 0) faults.push(`${ALLOW_LIST} does not name its columns ledger_row and take`);
      else for (const r of rows.slice(1)) {
        if (!known.has(r[at.take])) known.set(r[at.take], ALLOW_LIST);
        const row = ledger.rows[Number(r[at.row]) - 1];
        if (!row || row.cue_file !== r[at.take]) faults.push(`${ALLOW_LIST}: ${short(String(r[at.take]), 30)} names row ${short(String(r[at.row]), 8)} of the ledger, which is not its row`);
      }
    }
    const packs = ctx.read(PACKS);
    if (typeof packs === 'string') {
      let got = null;
      try { got = JSON.parse(packs); } catch { got = null; }
      if (!Array.isArray(got?.packs)) faults.push(`${PACKS} cannot be read: the sounds it packs are not known`);
      else for (const pack of got.packs) for (const s of pack?.sounds ?? []) if (typeof s?.id === 'string' && !known.has(s.id)) known.set(s.id, PACKS);
    }
    const rowless = [...known].filter(([name]) => !kept.has(name)).map(([name, where]) => `${name} (${where})`);
    if (rowless.length) faults.push(`${rowless.length} kept file(s) have no row of outcome "${KEPT}": ${few(rowless, 4)}`);
    if (faults.length) return fail(short(`${faults.length} fault(s): ${few(faults, 4)}`, 520));
    if (typeof cap !== 'number' || !Number.isFinite(cap)) return notThere(`the rows add up to ${total}, and elevenlabs.cap holds no number to hold the total against`);
    if (total > cap) return fail(`the rows add up to ${total}, over elevenlabs.cap (${cap})`);
    return pass(`${ledger.rows.length} rows, each running total the sum so far; the total is ${total}, at or under elevenlabs.cap (${cap}); each of the ${known.size} kept files the tree names (the takes of ${RECORDS}/, ${ALLOW_LIST}, ${PACKS}) has its row of outcome "${KEPT}"`);
  }

  function creditsLine(ctx) {
    const text = ctx.read('CREDITS.md');
    if (typeof text !== 'string') return notThere('CREDITS.md is not there');
    const rows = text.split('\n');
    const from = rows.findIndex((r) => /^## Sounds\s*$/.test(r));
    if (from < 0) return notThere('CREDITS.md holds no part "## Sounds"');
    const next = rows.findIndex((r, i) => i > from && /^## /.test(r));
    const part = rows.slice(from + 1, next < 0 ? rows.length : next);
    const ledger = readLedger(ctx);
    if (ledger.missing) return notThere(`${LEDGER} is not there: which models made the kept files is not known, so the sound lines cannot be held against them`);
    if (ledger.fault) return fail(ledger.fault);
    const models = [...new Set(ledger.rows.filter((r) => r.outcome === KEPT && r.model).map((r) => r.model))].sort();
    if (models.length === 0) return notThere(`${LEDGER} holds no kept file: there is no sound to carry a line for yet`);
    const open = part.find((r) => /not settled|none yet/i.test(r));
    if (open) return notThere(`CREDITS.md, Sounds, still says the sound lines are open: "${short(open.replace(/^- /, ''), 150)}"`);
    const lines = part.filter((r) => /^- /.test(r));
    const without = models.filter((m) => !lines.some((r) => /ElevenLabs/.test(r) && r.includes(m)));
    if (without.length) return notThere(`CREDITS.md, Sounds, holds no line that names ElevenLabs and the model for ${without.length} of the ${models.length} model(s) of the kept files: ${few(without)}`);
    return pass(`CREDITS.md, Sounds: a line names ElevenLabs with each of the ${models.length} model(s) of the kept files (${few(models)}), and no line says the sound lines are open`);
  }

  /** The two arms of the kit's "or" (ruling GC-2, point 2 (c)): each reads met where the pair is satisfied, and says by which arm. */
  function samplersLine(ctx) {
    const state = soundState(ctx);
    if (state.fault) return fail(state.fault);
    const sent = samplersSent(ctx, state);
    if (sent.status === PASS) return pass(`by its own row: ${sent.evidence}`);
    if (state.waiting.length && owedLine(ctx, state).ok) return pass(`by the other arm of the kit's "or": the rows of the next line still wait (${owedWords(state.waiting)}), and the line under Open items names them rightly, with the samplers of row 6 owed beside them. No sampler is logged as sent`);
    return sent;
  }

  function owedRowsLine(ctx) {
    const state = soundState(ctx);
    if (state.fault) return fail(state.fault);
    const owed = owedLine(ctx, state);
    if (state.waiting.length === 0) {
      if (!owed.none) return fail(`no row of elevenlabs.order waits, and a line under Open items still begins "${WORDS.owed}": it names rows that hold no file that waits. ${said(owed.row ?? '', 120)}`);
      return pass('no row of elevenlabs.order waits: every file of rows 1 to 5 is kept or marked as not bought with words of reason, so this arm of the kit\'s "or" asks for no line under Open items. The samplers of row 6 are the line above');
    }
    if (owed.ok) return pass(short(`${state.waiting.length} row(s) of elevenlabs.order still wait (${owedWords(state.waiting)}), and the one line under Open items says the same, with the samplers of row 6 and what they wait for: ${said(owed.row, 220)}`, 700));
    if (owed.fault) return fail(short(`${state.waiting.length} row(s) of elevenlabs.order still wait (${owedWords(state.waiting)}), and the line under Open items is not right: ${owed.fault}`, 700));
    const sent = samplersSent(ctx, state);
    if (sent.status === PASS) return pass(`by the other arm of the kit's "or": the samplers of row 6 are logged as sent (the line above). ${state.waiting.length} row(s) still wait (${owedWords(state.waiting)}) with no line under Open items: the first line of this gate holds that`);
    return notThere(short(`${state.waiting.length} row(s) of elevenlabs.order still wait: this waits for ${owedNeeded(state)}`, 700));
  }

  const phase5 = [
    { match: /^every file of rows 1 to 5 of `elevenlabs\.order` is kept, or is logged as waiting with its cost, or as not bought with its reason$/, run: everyFileLine },
    { match: /^the checks of `kit\/12-SOUND\.md`, 6\. Checks that need no ears, recorded for each$/, run: checksRecordedLine },
    { match: /^`audio\/LEDGER\.csv` adds up \(every kept file has a row, the rows sum to the total, and the total is at or under `elevenlabs\.cap`\)$/, run: ledgerLine },
    { match: /^`CREDITS\.md` carries the sound lines$/, run: creditsLine },
    { match: /^the samplers of row 6 sent$/, run: samplersLine },
    { match: /^or, where rows of `elevenlabs\.order` still wait /, run: owedRowsLine },
  ];

  // -- Phase 6 · The whole piece and the film preview --

  function greenLine(ctx) {
    return [
      { line: 'tests green', ...ctx.tests() },
      { line: '`determinism` green', ...h.runTool(ctx, 'determinism') },
      { line: '`hostcheck` green', ...h.runTool(ctx, 'hostcheck') },
      { line: 'the parts check green', ...h.partsLine(ctx) },
      { line: h.WORLD_DETERMINISM_LINE, ...h.worldDeterminismLine(ctx) },
    ];
  }

  /**
   * The length of the performer's whole play (ruling GC-2, point 2 (d)): as Phase 2 reads the first whole take, and no
   * weaker in what it holds against the config's number. The last row that begins with the words counts, for the play
   * is measured again when it is mended. A short play does not hold this gate (the kit's own words on the line), yet as
   * in Phase 2 a short play reads met only where the same row logs the fallback taken, the play measured again, and the
   * line to the manager sent (walk.minPlayMinutesNote).
   */
  function wholePlayLine(ctx) {
    const least = ctx.config.walk?.minPlayMinutes;
    if (typeof least !== 'number' || !(least > 0)) return fail('walk.minPlayMinutes holds no number');
    const rows = rowsThatBegin(ctx, 'Session log', WORDS.wholePlay);
    if (rows.length === 0) return notThere(`waits for ${rowForm(WORDS.wholePlay)}, with the length as "<m> min <s> s" and "walk.minPlayMinutes (${least})"`);
    const { row, rest } = rows[rows.length - 1];
    const length = rest.match(/(?<![\d.])(\d+) min (\d+(?:\.\d+)?) s\b/);
    if (!length || Number(length[2]) >= 60) return fail(`the row does not give the length as "<m> min <s> s", with its seconds under 60: ${said(row, 120)}`);
    const beside = rest.match(/walk\.minPlayMinutes`? \((\d+(?:\.\d+)?)\)/);
    if (!beside) return fail(`the row does not record the length beside "walk.minPlayMinutes (${least})": ${said(row, 120)}`);
    if (Number(beside[1]) !== least) return fail(`the row sets the length beside walk.minPlayMinutes (${beside[1]}), and the config holds ${least}`);
    const minutes = Number(length[1]) + Number(length[2]) / 60;
    const reads = `${length[1]} min ${length[2]} s`;
    if (minutes >= least) return pass(`${reads}, not under walk.minPlayMinutes (${least}); logged: ${said(row, 120)}`);
    const lacks = [...WORDS.playFallback, ...WORDS.playStillShort].filter((w) => !rest.toLowerCase().includes(w.toLowerCase()));
    if (lacks.length) return fail(`the play is ${reads}, under walk.minPlayMinutes (${least}), and the row does not log the fallback taken, the play measured again and the line to the manager sent (it lacks the words ${lacks.map((w) => `"${w}"`).join(', ')})`);
    return pass(`short, which does not hold this gate: ${reads} after the fallback, of walk.minPlayMinutes (${least}); the line to the manager is logged as sent: ${said(row, 100)}`);
  }

  /** A rate as ffprobe writes one ("30/1"), as a number; null where it is none. */
  const rateOf = (text) => { const m = String(text ?? '').match(/^(\d+)\/(\d+)$/); return m && Number(m[2]) > 0 ? Number(m[1]) / Number(m[2]) : null; };
  const STREAM_FIELDS = ['width', 'height', 'r_frame_rate', 'nb_read_frames'];

  /** The words of the whole-film preview, for keptFilmsAt. `tier`: the tier preview alone counts as the whole-film preview. */
  const PREVIEW = Object.freeze({ key: 'preview', tier: 'preview', configWords: 'what size a preview has', what: 'the whole-film preview', sizeWords: 'the preview\'s size' });

  /**
   * The kept records of the film tool at one size of `formats` (`words.key`): { fault } (a result), { none: text } or
   * { previews: [{ kept, got }], waitsFor }. The preview's size for Phase 6; Phase 7 reads the final film's the same way.
   * Where `words.tier` names a tier, the record counts that was kept from the path the film side's function gives for
   * that tier; a folder that function refuses is the line's own fault, in the function's words: the config is at fault
   * and no check broke. With no tier, the path is as it was.
   */
  function keptFilmsAt(ctx, words) {
    const { formats } = ctx.config;
    const folder = ctx.config.tools?.film?.folder;
    const size = formats?.[words.key];
    if (typeof folder !== 'string' || !Number.isInteger(size?.width) || !Number.isInteger(size?.height)) return { fault: fail(`tools.film.folder and formats.${words.key} do not say where the film tool writes its record and ${words.configWords}`) };
    const committed = h.committedKept(ctx);
    if (!committed) return { fault: fail('git ls-tree did not run: what is committed cannot be read') };
    let from; try { from = words.tier ? filmRecordPath(folder, words.tier) : `${folder}/film.json`; } catch (refused) { return { fault: fail(String(refused?.message ?? refused)) }; }
    const waitsFor = `waits for the film tool's own record of ${words.what} (${from}), kept under ${h.KEPT_RECORDS}/ by npm run keep and committed`;
    const kept = h.keptUnderKeep(ctx, committed).filter((r) => r.record.from === from);
    if (kept.length === 0) return { none: `${waitsFor}: none is kept there` };
    const previews = [];
    for (const { file, record } of kept) {
      if (!record.kept.startsWith(`${h.KEPT_RECORDS}/`) || !committed.has(record.kept)) return { fault: fail(`${file} names ${short(record.kept, 80)}, which git does not hold under ${h.KEPT_RECORDS}/`) };
      if (ctx.sha256(record.kept) !== record.sha256) return { fault: fail(`${record.kept} is not the file its record names (another sha256)`) };
      let got = null;
      try { got = JSON.parse(ctx.read(record.kept)); } catch { got = null; }
      if (!got || typeof got !== 'object' || !got.stream || typeof got.stream !== 'object') return { fault: fail(`${record.kept} cannot be read as the film tool's record: it holds no picture stream as ffprobe read it`) };
      if (got.stream.width === size.width && got.stream.height === size.height) previews.push({ kept: record.kept, got });
    }
    if (previews.length === 0) return { none: `${waitsFor}: ${kept.length} record(s) of the film tool are kept there, none at ${words.sizeWords} (${size.width} by ${size.height})` };
    return { previews, waitsFor };
  }
  const keptPreviews = (ctx) => keptFilmsAt(ctx, PREVIEW);

  /**
   * The film file read anew, where it lies on this machine with the sum its record names and ffprobe is here (ruling
   * GC-2, point 3): { fault } where ffprobe reads another stream than the record holds, else { how }, the words of what
   * was done. The file is looked for beside the kept record and at the path the record names.
   */
  function readAnew(ctx, path, got) {
    const name = String(got.file ?? '').split('/').pop();
    const places = [...new Set([name ? `${path.split('/').slice(0, -1).join('/')}/${name}` : null, typeof got.file === 'string' && !got.file.startsWith('/') && !got.file.split('/').includes('..') ? got.file : null].filter(Boolean))];
    const sums = places.map((place) => ({ place, sum: ctx.sha256(place) }));
    const at = sums.find((x) => x.sum && x.sum === got.sha256);
    if (!at) {
      const other = sums.find((x) => x.sum);
      return { how: other ? `read from the film tool's kept record alone: the file at ${other.place} has another sha256 than the record names, so it is another cut and is not read` : 'read from the film tool\'s kept record alone: the film file does not lie on this machine' };
    }
    let here = null;
    try { here = ctx.run('ffprobe', ['-version']); } catch { here = null; }
    if (!here || here.code !== 0) return { how: `read from the film tool's kept record alone: the film file lies at ${at.place} with the record's sha256, and ffprobe is not on this machine` };
    let probe = null;
    try { probe = ctx.run('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', `stream=${STREAM_FIELDS.join(',')}`, '-of', 'json', at.place]); } catch { probe = null; }
    let stream = null;
    try { stream = probe && probe.code === 0 ? JSON.parse(probe.out).streams?.[0] ?? null : null; } catch { stream = null; }
    if (!stream) return { fault: `ffprobe did not read a picture stream from ${at.place}, the file the record names by its sha256` };
    const unlike = STREAM_FIELDS.filter((k) => String(stream[k]) !== String(got.stream[k]));
    if (unlike.length) return { fault: `ffprobe, run anew on ${at.place}, reads another ${unlike.join(', ')} than the record holds (${unlike.map((k) => `${short(String(stream[k]), 14)} and ${short(String(got.stream[k]), 14)}`).join('; ')})` };
    return { how: `read twice and found alike: from the film tool's kept record, and anew by ffprobe on ${at.place}, the file the record names by its sha256` };
  }

  /**
   * The whole-film preview, read from the film tool's own record (film.json, written beside the joined film by
   * tools/lib/film-run.mjs: the frames it joined, their length, the commit, and the picture stream as ffprobe read it,
   * its frames counted by reading them). By the lead's ruling of Dec 9, 2026, 4:16 PM MT nothing under out/work is a
   * record: the record counts where `npm run keep` put it under out/keep and git holds it. The commit the record names
   * is named in the evidence and not judged (ruling GC-2, point 3): the freeze line holds it.
   */
  function previewLine(ctx) {
    const { film } = ctx.config;
    if (typeof film?.maxSeconds !== 'number' || typeof film?.fps !== 'number' || !(film.fps > 0)) return fail('film.maxSeconds and film.fps do not both hold a number');
    const kept = keptPreviews(ctx);
    if (kept.fault) return kept.fault;
    if (kept.none) return notThere(kept.none);
    const faults = []; const told = [];
    for (const { kept: path, got } of kept.previews) {
      const counted = /^\d+$/.test(String(got.stream.nb_read_frames ?? '')) ? Number(got.stream.nb_read_frames) : null;
      const rate = rateOf(got.stream.r_frame_rate);
      if (counted === null || rate === null) { faults.push(`${path}: the stream does not give its counted frames (nb_read_frames) and its rate (r_frame_rate), as ffprobe reads them`); continue; }
      if (rate !== film.fps) { faults.push(`${path}: ffprobe reads ${rate} frames a second, and film.fps is ${film.fps}`); continue; }
      const seconds = counted / rate;
      if (!Number.isInteger(got.frames) || got.frames !== counted) { faults.push(`${path}: the record names ${short(String(got.frames), 12)} frames and ffprobe counted ${counted}`); continue; }
      if (typeof got.seconds !== 'number' || Math.abs(got.seconds * film.fps - counted) > 1e-6) { faults.push(`${path}: its frame count (${counted}) is not its length (${short(String(got.seconds), 12)} s) times film.fps (${film.fps})`); continue; }
      if (seconds > film.maxSeconds) { faults.push(`${path}: ${counted} frames at ${rate} a second are ${seconds} s, over film.maxSeconds (${film.maxSeconds})`); continue; }
      if (typeof got.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(got.sha256)) { faults.push(`${path}: the record does not name its film by a sha256`); continue; }
      const anew = readAnew(ctx, path, got);
      if (anew.fault) { faults.push(`${path}: ${anew.fault}`); continue; }
      told.push(`${path}: ffprobe counted ${counted} frames at ${rate} a second, ${seconds} s, at most film.maxSeconds (${film.maxSeconds}); the frame count is the length times film.fps (${film.fps}); ${anew.how}; the record names the commit ${WHOLE_ID.test(String(got.commit ?? '')) ? got.commit : 'none'}, which this line does not judge`);
    }
    if (faults.length) return fail(short(faults.join('; '), 520));
    return pass(short(`${told.join('; ')}. The length is ffprobe's counted frames over its rate`, 900));
  }

  /**
   * The freeze as the record logs it (ruling GC-2, point 2 (e); kit/08-BUILD-ORDER.md, Phase 6, step 4: "on the commit
   * the whole-film preview was cut from, and the freeze is logged with that commit"): { none }, { fault } or { id, row, time }.
   * The last row counts: the kit logs the freeze again on a new commit.
   */
  function freezeOf(ctx) {
    const rows = rowsThatBegin(ctx, 'Session log', WORDS.freeze);
    if (rows.length === 0) return { none: true };
    const { row, rest, time } = rows[rows.length - 1];
    const id = (rest.match(WHOLE_ID) || [])[0];
    if (!id) return { fault: `the row names no commit by its whole id of 40 letters: ${said(row, 120)}` };
    return { id, row, time };
  }

  function freezeLine(ctx) {
    const freeze = freezeOf(ctx);
    if (freeze.none) return notThere(`waits for ${rowForm(WORDS.freeze)}, with the commit the whole-film preview was cut from, its id whole (40 letters)`);
    if (freeze.fault) return fail(freeze.fault);
    const { id } = freeze;
    let there = null; let under = null;
    try { there = ctx.run('git', ['cat-file', '-e', `${id}^{commit}`]); } catch { there = null; }
    if (!there || there.code !== 0) return fail(`the freeze is logged with ${id}, and the store of this tree holds no commit of that id`);
    try { under = ctx.run('git', ['merge-base', '--is-ancestor', id, 'HEAD']); } catch { under = null; }
    if (!under || (under.code !== 0 && under.code !== 1)) return fail(`git did not say whether ${id} is the head or an ancestor of it`);
    if (under.code === 1) return fail(`the freeze is logged with ${id}, which is neither the head nor an ancestor of it`);
    // The kit's own words: the freeze is on the commit the preview was cut from. The id is held against the commit the film
    // tool's kept record of the preview names. Where no such record is found there is nothing to hold the id against: the
    // line is not met by a tool and says what is missing. It never passes on the row's word and git's alone (the lead's
    // ruling of Dec 14, 2026, 10:39 PM MT, point 4).
    const kept = keptPreviews(ctx);
    if (kept.fault) return kept.fault;
    if (!Array.isArray(kept.previews) || kept.previews.length === 0) return notThere(`logged, ${freeze.time}, with ${id}, a commit of this store, the head or an ancestor of it; that alone does not meet the line: the kit freezes on the commit the whole-film preview was cut from, and no kept record of the whole-film preview is found to hold the id against. The line ${kept.none ?? 'waits for the film tool\'s own record of the whole-film preview, kept and committed'}`);
    const commits = kept.previews.map((p) => String(p.got.commit ?? ''));
    if (!commits.includes(id)) return fail(`the freeze is logged with ${id}, and no kept record of the whole-film preview names that commit (they name ${few(commits.map((c) => c || 'none'), 3)}): the kit freezes on the commit the preview was cut from`);
    return pass(`logged, ${freeze.time}, with ${id}: a commit of this store, the head or an ancestor of it, and the commit a kept record of the whole-film preview names`);
  }

  /** The REVIEW block of stop 3 (ruling GC-2, point 2 (f)): as Phase 3 reads stop 1, and the row holds the frozen commit's whole id. */
  function reviewStopLine(ctx, line) {
    const stop = Number((String(line).match(/\bstop (\d+)\b/) || [])[1]);
    const known = (ctx.config.review?.stops ?? []).find((s) => s.id === stop);
    if (stop !== 3 || !known || known.phase !== 6) return fail(`review.stops holds no stop ${stop} of Phase 6, which the kit's line names: two lines that read against each other`);
    const words = WORDS.review.map((w) => w.toLowerCase());
    const row = h.section(progressOf(ctx), 'Session log').split('\n').filter((r) => words.every((w) => r.toLowerCase().includes(w))).pop();
    if (!row) return notThere(`waits for the line of the Session log of ${PROGRESS} that logs it: one line with the words ${WORDS.review.map((w) => `"${w}"`).join(', ')} and the whole id of the frozen commit`);
    const freeze = freezeOf(ctx);
    if (freeze.none) return notThere(`logged as delivered, and no row of the Session log begins "${WORDS.freeze}": the id of the frozen commit that the block must name is not known; logged: ${said(row, 110)}`);
    if (freeze.fault) return fail(`logged as delivered, and the row of the freeze cannot be read: ${freeze.fault}`);
    const ids = row.match(new RegExp(WHOLE_ID.source, 'g')) || [];
    if (!ids.includes(freeze.id)) return fail(`logged as delivered, and the row does not name the frozen commit by its whole id (${freeze.id}, the last row "${WORDS.freeze}")${ids.length ? `: it names ${few(ids, 2)}` : ''}; logged: ${said(row, 110)}`);
    return pass(`logged as delivered, naming the frozen commit ${freeze.id}, the same id as the last row "${WORDS.freeze}": ${said(row, 120)}`);
  }

  /**
   * The world opened from the deployed address, signed out (ruling GC-2, point 2 (g)). A tool does not open it so; the
   * row is written by whoever did, with the still kept of it. Held against the tree: the address is the record's own
   * live address, and a file lies at the still's path with the sum the row gives. No picture is opened.
   */
  function signedOutLine(ctx) {
    const live = h.statusLine(progressOf(ctx), 'Live address');
    const address = live && !/^none\.?$/i.test(live.trim()) ? (live.match(ADDRESS) || [])[0]?.replace(/[.]+$/, '') : null;
    const needs = 'the deployed address opened in a fresh browser that is signed out, and the still kept of it: no tool of this tree opens it so';
    const rows = rowsThatBegin(ctx, 'Session log', WORDS.signedOut);
    if (rows.length === 0) return notThere(`not there. It needs ${needs}. The line then waits for ${rowForm(WORDS.signedOut)}, with the address and "still <path> sha256 <64 letters>"`);
    if (!address) return notThere(`a row is logged, and the "Live address:" line of the Status of ${PROGRESS} names no address to hold it against`);
    const { row, rest, time } = rows[rows.length - 1];
    const named = (rest.match(ADDRESS) || [])[0]?.replace(/[.]+$/, '');
    if (!named) return fail(`the row names no address: ${said(row, 120)}`);
    if (named !== address) return fail(`the row names ${short(named, 90)}, and the live address of the record is ${short(address, 90)}`);
    const still = rest.match(/\bstill `?([^\s`]+?)`?,? \(?sha256:? `?([0-9a-f]{64})`?(?![0-9a-f])/);
    if (!still) return fail(`the row does not name the kept still as "still <path> sha256 <64 letters>": ${said(row, 120)}`);
    const [, path, sum] = still;
    if (path.startsWith('/') || path.split('/').includes('..')) return fail(`the still's path (${short(path, 80)}) does not lie in this tree`);
    const got = ctx.sha256(path);
    if (!got) return notThere(`the still is not on this machine: no file lies at ${short(path, 100)}, so its sum cannot be held to the row's. Logged, ${time}: ${said(row, 100)}`);
    if (got !== sum) return fail(`the file at ${short(path, 100)} has another sha256 than the row gives: it is not the still that was kept`);
    return pass(`logged, ${time}: opened signed out at ${address}, the live address of the record; the still lies at ${path} with the sha256 the row gives. The tool opened neither the address nor the picture: the row is the word of who did`);
  }

  const phase6 = [
    { match: /^tests, `determinism`, `hostcheck` and the parts check green$/, run: greenLine },
    { match: /^`npm run walk` ends in the last state from inputs$/, run: h.walkLine },
    { match: /^the length of the performer's whole play recorded beside `walk\.minPlayMinutes`/, run: wholePlayLine },
    { match: /^the whole-film preview is at most `film\.maxSeconds` long by `ffprobe`, and its frame count equals its length times `film\.fps`$/, run: previewLine },
    { match: /^freeze logged$/, run: freezeLine },
    { match: /^the `REVIEW` block of stop 3 delivered, naming the frozen commit$/, run: reviewStopLine },
    { match: /^the world opens from the deployed address signed out$/, run: signedOutLine },
  ];

  // What tools/lib/gate-seven.mjs is handed: the readers of this file that Phase 7 reads by too.
  const shared = { progressOf, said, rowsThatBegin, rowForm, freezeOf, keptFilmsAt, readAnew, rateOf, few };
  return { 5: phase5, 6: phase6, shared };
}
