// Tests of the Phase 5 lines of `npm run gate` (Sound). They run the checks on a made-up repo held in memory: the kit's
// own build order, the config, a made-up sound list, a made-up ledger, made-up records of takes, a made-up CREDITS.md
// and a made-up kit/PROGRESS.md. No test here starts the real gate, a shell, a build, a browser or a paid call, and no
// sound is read: the checks read text alone.
//
// The gate of Phase 5 has six lines. Four are read by a tool from files of the tree. Two are the arms of the kit's "or"
// and are met by a row of the record that begins with fixed words (WORDS), each fact of which the check holds against
// the tree where it can (the lead's ruling GC-2 of Dec 14, 2026, 3:15 PM MT).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
import { csvRows, cueOfFile, readLedger, takesOfRecord, standingOf, LEDGER, LEDGER_COLUMNS, KEPT, WORDS, OWED_ENTRY } from '../../tools/lib/gate-later.mjs';

const realConfig = readConfig();
const real = (p) => readFileSync(rootPath(p), 'utf8');
const ORDER = 'kit/08-BUILD-ORDER.md';
const PROGRESS = 'kit/PROGRESS.md';
const gate = gateOf(real(ORDER), 5);
const lineWith = (words) => gate.lines.find((line) => line.includes(words));
const LINE = {
  files: lineWith('every file of rows 1 to 5'),
  checks: lineWith('Checks that need no ears'),
  ledger: lineWith('adds up'),
  credits: lineWith('carries the sound lines'),
  samplers: lineWith('the samplers of row 6 sent'),
  orWaits: lineWith('or, where rows of'),
};

// ---- the made-up tree -------------------------------------------------------------------------------------------------
// The config as the tree holds it, with a test list of two cues, so that the made-up sound list below has a file in
// each of the rows 1 to 4 of elevenlabs.order.
const config = { ...realConfig, elevenlabs: { ...realConfig.elevenlabs, soundTest: { ...realConfig.elevenlabs.soundTest, cues: ['C14', 'M07'] } } };
const el = config.elevenlabs;
const MODEL = el.soundModel;
// The clips of row 1 as the config names them: the model test on both models, the bracket test on its own model.
const clips = [
  ...el.modelTest.sounds.flatMap((s) => el.modelTest.models.map((model) => ({ name: `model-test/${s.cue}.1.${model}`, model }))),
  ...el.bracketTest.sounds.map((id) => ({ name: `bracket-test/${id}.1.${el.bracketTest.model}`, model: el.bracketTest.model })),
];
// A small sound list: five rows that are bought (seven files) and one the list itself marks as not bought.
//   row 1 of the order: C14.1 and M07.1 (file 1 of the cues of the test list);  row 2: A01.1 and A01.2 (a bed);
//   row 3: C14.2 (Must);  row 4: L05.1 (Should) and F03.1 (Could).
const listRows = [
  { id: 'A01', section: 'A', priority: 'Must', seconds: 30, credits_each: 40, description: 'A bed of the test.', files: 2 },
  { id: 'C14', section: 'C', priority: 'Must', seconds: 1.5, credits_each: 17, description: 'A hiss of the test.', files: 2 },
  { id: 'L05', section: 'L', priority: 'Should', seconds: 1, credits_each: 12, description: 'A bird of the test.', files: 1 },
  { id: 'F03', section: 'F', priority: 'Could', seconds: 0.5, credits_each: 6, description: 'A step of the test.', files: 1 },
  { id: 'U09', section: 'U', priority: 'Should', seconds: 0.5, credits_each: 6, description: 'Not bought: the test says why. It keeps its row.', files: 2 },
  { id: 'M07', section: 'M', priority: 'Must', seconds: 2.5, credits_each: 28, description: 'A stop of the test.', files: 1 },
];
const soundList = (rows = listRows) => JSON.stringify({ cues: rows });
const listFiles = ['A01.1', 'A01.2', 'C14.1', 'C14.2', 'L05.1', 'F03.1', 'M07.1'].map((name) => ({ name, model: MODEL }));
const everyFile = [...clips, ...listFiles];
const but = (...names) => everyFile.filter((f) => !names.includes(f.name));

const quote = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
/** A ledger of the files given, each charged 10 credits, the running totals as they add up. */
function ledgerOf(files = everyFile, change = (rows) => rows) {
  let total = 0;
  const rows = files.map((f) => { total += f.credits ?? 10; return { time_mt: 'Dec 3, 2026, 1:23 AM MT', cue_file: f.name, model: f.model, seconds: f.seconds ?? '2', loop: 'off', planned_credits: String(f.credits ?? 10), charged_credits: String(f.credits ?? 10), running_total: String(total), outcome: f.outcome ?? KEPT, note: f.note ?? 'a take of the test' }; });
  return `${[LEDGER_COLUMNS.join(','), ...change(rows).map((r) => LEDGER_COLUMNS.map((c) => quote(r[c])).join(','))].join('\n')}\n`;
}
const CHECK_NAMES = ['the file exists and decodes', 'length', 'no clipping', 'not silent'];
/**
 * The part of a record one take adds, as pipeline/sound writes one. `results` names a result for a check; the rest pass.
 * `rows` are further rows of the take; `fix` adds the free fix under its own heading, with the result named.
 */
function takeText(name, { results = {}, block = true, rows: further = [], fix = null, ...more } = {}) {
  const rows = CHECK_NAMES.map((check) => `  - ${check}: ${results[check] ?? 'pass'}. MEASURED: a number of the test.`);
  const failed = CHECK_NAMES.filter((check) => results[check] === 'FAIL');
  const end = 'result' in more ? more.result : (failed.length ? `FAILED (${failed.join(', ')}). The cause is looked into` : 'all passed');
  const take = [`### ${name}, Dec 3, 2026, 2:25 PM MT`, '', '- What it is: a take of the test.', ...(block ? ['- The machine checks (`kit/12-SOUND.md`, 6):', ...rows] : []), ...(end === null ? [] : [`- Result of the machine checks: ${end}.`]), ...further, '- Free fix: none.', '- Listening status: UNKNOWN.', ''];
  const mended = fix === null ? [] : [`### ${name}, free fix, Dec 3, 2026, 2:33 PM MT`, '', '- What it is: a fix made on this side at no cost.', '- The same machine checks on the mended sound (`kit/12-SOUND.md`, 6):', ...CHECK_NAMES.map((check) => `  - ${check}: ${fix === 'all passed' ? 'pass' : 'FAIL'}. MEASURED: a number of the test.`), `- Result: ${fix}; the mended file is kept.`, ''];
  return [...take, ...mended].join('\n');
}
/** The records of the takes given, one file a cue. `more` gives what a take's part differs by, by its name; null leaves a take out. */
function recordsOf(files = everyFile, more = {}) {
  const byCue = {};
  for (const f of files) { const takes = (byCue[cueOfFile(f.name)] ||= []); if (more[f.name] !== null) takes.push(takeText(f.name, more[f.name])); }
  return Object.fromEntries(Object.entries(byCue).map(([cue, takes]) => [`audio/records/${cue}.md`, [`# ${cue}`, '', '## The prompt', '', '### The kit\'s way, a heading that is no take', '', '## Takes', '', ...takes].join('\n')]));
}
const models = [...new Set(everyFile.map((f) => f.model))];
const creditsText = (lines = models.map((m) => `- The sounds of the world: made with ElevenLabs, model \`${m}\`.`)) => ['# Credits', '', '## Sounds', '', ...lines, '', '## Music', '', '- None.'].join('\n');
const allowList = (rows = [['3', 'A01', 'bracket-test']]) => ['# The allow list of the test.', 'ledger_row,cue,take,sha256,ship_sha256', ...rows.map((r) => `${r.join(',')},aaaa,`)].join('\n');
const rowOf = (name, files = everyFile) => String(files.findIndex((f) => f.name === name) + 1);

// The record. Its sums are made up here, at run time: 64 letters each, and no two alike.
const sumOf = (n) => n.toString(16).padStart(2, '0').repeat(32);
const WHEN = 'Dec 14, 2026, 4:05 PM MT';
const STOP2 = '- Review stop 2 (the sound test, from Phase 2): not reached';
/** A made-up kit/PROGRESS.md of three headings: the rows of its Status, of its Open items and of its Session log. */
const progressOf = ({ status = [STOP2], open = [], log = [] } = {}) => ['# Progress', '', '## Status', '', ...status, '', '## Open items', '', '- A line of the test that is no line of the sound.', ...open, '', '## Final scores', '', 'None.', '', '## Session log', '', '- Dec 2, 2026, 5:30 PM MT: the build starts.', ...log, ''].join('\n');
const samplerName = (nn, group) => config.export.files.soundSampler.replace('<NN>', nn).replace('<Group>', group);
const GROUPS = el.list.groups;
/** The row that says the samplers went: one sampler for each group named, by its letter. */
const sentRow = (letters = ['A', 'C', 'L', 'F', 'M'], change = (parts) => parts) => `- ${WHEN}: ${WORDS.samplersSent} ${change(letters.map((letter, i) => `\`${samplerName(String(i + 1).padStart(2, '0'), GROUPS[letter])}\` sha256 \`${sumOf(i + 1)}\``)).join('; ')}. Sent in the status of that hour, MEASURED.`;
/** The one line of Open items for the rows given: [{ row, files, credits }]. */
const owedRow = (waiting, { samplers = `with ${WORDS.owedSamplers}`, wait = `they ${WORDS.owedWaitFor} his approval of the sound test`, more = '' } = {}) => `- ${WORDS.owed} ${waiting.map(OWED_ENTRY).join('; ')}; ${samplers}; ${wait}.${more}`;
// What waits where the ledger holds no row for A01.2 (row 2), C14.2 (row 3), L05.1 and F03.1 (row 4).
const GONE = ['A01.2', 'C14.2', 'L05.1', 'F03.1'];
const WAITING = [{ row: 2, files: 1, credits: 40 }, { row: 3, files: 1, credits: 17 }, { row: 4, files: 2, credits: 18 }];
const waitingTree = (progress) => ({ [LEDGER]: ledgerOf(but(...GONE)), ...(progress === undefined ? {} : { [PROGRESS]: progress }) });

function repo({ more = {}, without = [], whole = true, config: cfg = config } = {}) {
  const base = whole ? { 'sound/cues.json': soundList(), [LEDGER]: ledgerOf(), ...recordsOf(), 'CREDITS.md': creditsText(), [PROGRESS]: progressOf() } : {};
  const files = { [ORDER]: real(ORDER), 'package.json': JSON.stringify({ scripts: {} }), ...base, ...more };
  for (const f of without) delete files[f];
  return {
    config: cfg, files,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: (p) => (p in files ? `sha-of:${files[p]}` : null),
    size: (p) => (p in files ? files[p].length : null),
    list: (dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`)),
    bytes: () => null,
    codeHashes: () => null,
    run: () => ({ code: 0, out: '' }),
  };
}
const gateRows = (ctx) => runGate(ctx, 5).results.filter((r) => !r.line.startsWith('machine check'));
const lineOf = (ctx, line) => gateRows(ctx).find((r) => r.line === line);
const withCap = (cap) => ({ ...config, elevenlabs: { ...el, cap } });

describe('the gate of Phase 5', () => {
  it('has a check for each of its six lines', () => {
    expect(gate.lines).toHaveLength(6);
    for (const line of Object.values(LINE)) expect(line).toBeTypeOf('string');
    const rows = gateRows(repo());
    expect(rows.map((r) => r.line)).toEqual(gate.lines);
    for (const r of rows) expect(r.evidence).not.toMatch(/no check is written/);
  });

  it('reads every line as met where the tree holds every file and the record logs the samplers as sent', () => {
    const ctx = repo({ more: { [PROGRESS]: progressOf({ log: [sentRow()] }) } });
    for (const line of gate.lines) expect(lineOf(ctx, line), line).toMatchObject({ status: PASS });
  });

  it('does not meet the gate where every file is kept and no row says the samplers went: that line waits', () => {
    const ctx = repo();
    for (const line of [LINE.files, LINE.checks, LINE.ledger, LINE.credits, LINE.orWaits]) expect(lineOf(ctx, line), line).toMatchObject({ status: PASS });
    expect(lineOf(ctx, LINE.samplers).status).toBe(NOT_THERE);
    expect(runGate(ctx, 5).pass).toBe(false);
  });

  it('passes no line by silence: on a repo that holds none of the files no line reads as met', () => {
    for (const r of gateRows(repo({ whole: false }))) expect(r.status, r.line).not.toBe(PASS);
  });

  it('reads on the real repo without a check that breaks', () => {
    const ctx = repo({ whole: false, config: realConfig });
    const here = { ...ctx, read: (p) => { try { return real(p); } catch { return null; } }, exists: () => false, sha256: () => null, list: () => [] };
    const rows = gateRows(here);
    expect(rows.map((r) => r.line)).toEqual(gate.lines);
    for (const r of rows) { expect(r.evidence).not.toMatch(/the check itself broke/); expect([PASS, FAIL, NOT_THERE]).toContain(r.status); }
  });

  it('keeps the fixed words of the record in one place, each a plain text', () => {
    for (const key of ['owed', 'owedSamplers', 'owedWaitFor', 'owedStop2', 'stop2NotReached', 'samplersSent', 'wholePlay', 'freeze', 'signedOut', 'noRemake']) expect(WORDS[key], key).toBeTypeOf('string');
    expect(Object.isFrozen(WORDS)).toBe(true);
    expect(OWED_ENTRY({ row: 2, files: 1, credits: 40 })).toBe('row 2: 1 file, 40 credits');
    expect(OWED_ENTRY({ row: 4, files: 2, credits: 18 })).toBe('row 4: 2 files, 18 credits');
  });
});

describe('every file of rows 1 to 5 of elevenlabs.order is kept, or logged as waiting, or not bought', () => {
  it('passes where every clip of row 1 and every file of the list has a kept row, and counts the files the list marks as not bought', () => {
    const got = lineOf(repo(), LINE.files);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`${everyFile.length} of the ${everyFile.length + 2} files`);
    expect(got.evidence).toContain('2 are marked "Not bought"');
    expect(got.evidence).toContain('no file waits');
  });

  it('waits for any one file that has no kept row and is not logged, and names its row of the order, its count and its cost: no file is passed over', () => {
    const rowOfOrder = { 'A01.1': 2, 'A01.2': 2, 'C14.1': 1, 'C14.2': 3, 'L05.1': 4, 'F03.1': 4, 'M07.1': 1 };
    const cost = { A01: 40, C14: 17, L05: 12, F03: 6, M07: 28 };
    for (const gone of listFiles) {
      const got = lineOf(repo({ more: { [LEDGER]: ledgerOf(but(gone.name)) } }), LINE.files);
      expect(got.status, gone.name).toBe(NOT_THERE);
      expect(got.evidence, gone.name).toContain(gone.name);
      expect(got.evidence, gone.name).toContain(`row ${rowOfOrder[gone.name]}: 1 file, ${cost[cueOfFile(gone.name)]} credits`);
      expect(got.evidence).toContain(`begins "- ${WORDS.owed}"`);
    }
    // A clip of row 1 counts as a file does: a clip of the model test at its own cost, a clip of the bracket test at its text's.
    const first = el.modelTest.sounds[0];
    const model = lineOf(repo({ more: { [LEDGER]: ledgerOf(but(`model-test/${first.cue}.1.${el.modelTest.models[0]}`)) } }), LINE.files);
    expect(model.status).toBe(NOT_THERE);
    expect(model.evidence).toContain(`row 1: 1 file, ${first.creditsPerModel} credits`);
    const bracket = lineOf(repo({ more: { [LEDGER]: ledgerOf(everyFile.filter((f) => !f.name.startsWith('bracket-test/'))) } }), LINE.files);
    expect(bracket.evidence).toContain(`row 1: ${el.bracketTest.sounds.length} files, ${el.bracketTest.plannedCredits} credits`);
  });

  it('passes where the files that wait lie in rows that the one line under Open items names rightly', () => {
    const got = lineOf(repo({ more: waitingTree(progressOf({ open: [owedRow(WAITING)] })) }), LINE.files);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain('4 file(s) wait, in 3 row(s)');
    expect(got.evidence).toContain('logged as waiting with their cost');
  });

  it('fails where the line names a row wrongly, leaves a waiting row out, or is not the one line the kit asks', () => {
    const tries = {
      'a count that is one off': owedRow(WAITING.map((w) => (w.row === 4 ? { ...w, files: 3 } : w))),
      'a cost that is one off': owedRow(WAITING.map((w) => (w.row === 2 ? { ...w, credits: 41 } : w))),
      'a waiting row left out': owedRow(WAITING.filter((w) => w.row !== 3)),
      'a row that does not wait': owedRow([...WAITING, { row: 5, files: 1, credits: 28 }]),
      'a row named twice': owedRow([...WAITING, WAITING[0]]),
      'no word of the samplers': owedRow(WAITING, { samplers: 'with what follows them' }),
      'no word of what they wait for': owedRow(WAITING, { wait: 'they are owed' }),
      'no entry at all': `- ${WORDS.owed} rows 2 to 4, with ${WORDS.owedSamplers}; they ${WORDS.owedWaitFor} his cap.`,
    };
    for (const [what, line] of Object.entries(tries)) {
      const ctx = repo({ more: waitingTree(progressOf({ open: [line] })) });
      expect(lineOf(ctx, LINE.files).status, what).toBe(FAIL);
      expect(lineOf(ctx, LINE.orWaits).status, what).toBe(FAIL);
    }
    const twice = repo({ more: waitingTree(progressOf({ open: [owedRow(WAITING), owedRow(WAITING)] })) });
    expect(lineOf(twice, LINE.files)).toMatchObject({ status: FAIL });
    expect(lineOf(twice, LINE.files).evidence).toContain('the kit asks one line');
  });

  it('reads the line only under Open items and only where it begins with the fixed words', () => {
    const right = owedRow(WAITING);
    const elsewhere = [
      progressOf({ log: [right] }),
      progressOf({ status: [STOP2, right] }),
      progressOf({ open: [right.replace(`- ${WORDS.owed}`, `- The rows of the sound. ${WORDS.owed}`)] }),
      progressOf({ open: [`  ${right}`] }),
    ];
    for (const progress of elsewhere) expect(lineOf(repo({ more: waitingTree(progress) }), LINE.files).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: waitingTree() }), LINE.files).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: waitingTree(), without: [PROGRESS] }), LINE.files).status).toBe(NOT_THERE);
  });

  it('asks, where row 1 has not ended, that the line says Review stop 2 is owed and that its line under Status reads not reached', () => {
    const waiting = [{ row: 1, files: 1, credits: 28 }];
    const tree = (progress) => ({ [LEDGER]: ledgerOf(but('M07.1')), ...recordsOf(but('M07.1')), [PROGRESS]: progress });
    const said = { more: ` ${WORDS.owedStop2}.` };
    expect(lineOf(repo({ more: tree(progressOf({ open: [owedRow(waiting, said)] })) }), LINE.files).status).toBe(PASS);
    const silent = lineOf(repo({ more: tree(progressOf({ open: [owedRow(waiting)] })) }), LINE.files);
    expect(silent.status).toBe(FAIL);
    expect(silent.evidence).toContain(WORDS.owedStop2);
    for (const status of [['- Review stop 2 (the sound test, from Phase 2): delivered Dec 3, 2026'], ['- Review stop 2: reached'], []]) {
      const got = lineOf(repo({ more: tree(progressOf({ status, open: [owedRow(waiting, said)] })) }), LINE.files);
      expect(got.status, String(status)).toBe(FAIL);
      expect(got.evidence).toContain('under Status');
    }
    // Where row 1 has ended the kit asks neither.
    expect(lineOf(repo({ more: waitingTree(progressOf({ status: [], open: [owedRow(WAITING)] })) }), LINE.files).status).toBe(PASS);
  });

  it('does not read the line as right where the config holds no cap: the kit then asks for more than a tool reads', () => {
    for (const cap of [null, 0, 'none']) {
      const got = lineOf(repo({ config: withCap(cap), more: waitingTree(progressOf({ open: [owedRow(WAITING)] })) }), LINE.files);
      expect(got.status, String(cap)).toBe(FAIL);
      expect(got.evidence).toContain('the silent events and the reason');
    }
  });

  it('counts a row of the ledger only where its outcome is kept', () => {
    for (const outcome of ['failed call', 'refused, nothing charged', 'cut off', 'open', '']) {
      const got = lineOf(repo({ more: { [LEDGER]: ledgerOf(everyFile.map((f) => (f.name === 'C14.2' ? { ...f, outcome } : f))) } }), LINE.files);
      expect(got.status, outcome).toBe(NOT_THERE);
      expect(got.evidence).toContain('C14.2');
    }
  });

  it('takes a row for not bought only where the list marks it so at the start of its description, and fails on a mark with no word of reason', () => {
    const middle = listRows.map((r) => (r.id === 'U09' ? { ...r, description: 'A sound that is, in the end, Not bought.' } : r));
    const got = lineOf(repo({ more: { 'sound/cues.json': soundList(middle) } }), LINE.files);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain('row 4: 2 files, 12 credits');
    expect(got.evidence).toContain('0 are marked "Not bought"');
    for (const bare of ['Not bought.', 'Not bought', 'Not bought: .']) {
      const none = lineOf(repo({ more: { 'sound/cues.json': soundList(listRows.map((r) => (r.id === 'U09' ? { ...r, description: bare } : r))) } }), LINE.files);
      expect(none.status, bare).toBe(FAIL);
      expect(none.evidence).toContain('U09.1');
      expect(none.evidence).toContain('no word of reason');
    }
  });

  it('counts the remake of a kept file that stands as FAILED: in row 1 for a file of the test list, in row 5 for another', () => {
    const failedTake = { results: { length: 'FAIL' } };
    const one = lineOf(repo({ more: recordsOf(everyFile, { 'M07.1': failedTake }) }), LINE.files);
    expect(one.status).toBe(NOT_THERE);
    expect(one.evidence).toContain('row 1: 1 file, 28 credits');
    expect(one.evidence).toContain('a remake of M07.1');
    const five = lineOf(repo({ more: recordsOf(everyFile, { 'A01.2': failedTake }) }), LINE.files);
    expect(five.status).toBe(NOT_THERE);
    expect(five.evidence).toContain('row 5: 1 file, 40 credits');
    // The line of Open items meets it, as it meets a file that waits.
    const logged = repo({ more: { ...recordsOf(everyFile, { 'A01.2': failedTake }), [PROGRESS]: progressOf({ open: [owedRow([{ row: 5, files: 1, credits: 40 }])] }) } });
    expect(lineOf(logged, LINE.files).status).toBe(PASS);
  });

  it('owes no remake where the record says that none is bought, where a free fix passed the same checks, or for a clip of a test', () => {
    const off = lineOf(repo({ more: recordsOf(everyFile, { 'A01.2': { results: { length: 'FAIL' }, rows: [`- Remake: ${WORDS.noRemake} (the lead's note of the test).`] } }) }), LINE.files);
    expect(off.status).toBe(PASS);
    expect(off.evidence).toContain(`1 kept take(s) stand as FAILED and their record says "${WORDS.noRemake}"`);
    expect(off.evidence).toContain('A01.2');
    expect(lineOf(repo({ more: recordsOf(everyFile, { 'A01.2': { results: { length: 'FAIL' }, fix: 'all passed' } }) }), LINE.files).status).toBe(PASS);
    // A free fix that did not pass mends nothing, and one over a take that passed can spoil it.
    expect(lineOf(repo({ more: recordsOf(everyFile, { 'A01.2': { results: { length: 'FAIL' }, fix: 'FAILED (length)' } }) }), LINE.files).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: recordsOf(everyFile, { 'A01.2': { fix: 'FAILED (length)' } }) }), LINE.files).status).toBe(NOT_THERE);
    // A clip of the tests of row 1 owes no remake: it is checked, and it is never made again.
    expect(lineOf(repo({ more: recordsOf(everyFile, { [clips[0].name]: { results: { length: 'FAIL' } } }) }), LINE.files).status).toBe(PASS);
  });

  it('counts a passed clip of the model test on the model in use, at its row\'s own length, as file 1 of its row, by the config\'s own words', () => {
    const clip = `model-test/M07.1.${MODEL}`;
    const ledger = (seconds) => ledgerOf(but('M07.1').map((f) => (f.name === clip ? { ...f, seconds } : f)));
    const records = (more) => recordsOf(but('M07.1'), more);
    const counted = lineOf(repo({ more: { [LEDGER]: ledger('2.5'), ...records() } }), LINE.files);
    expect(counted.status).toBe(PASS);
    expect(counted.evidence).toContain(`M07.1 (${clip})`);
    // Not at another length, not where it failed a check, and not a clip on the other model.
    expect(lineOf(repo({ more: { [LEDGER]: ledger('15'), ...records() } }), LINE.files).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { [LEDGER]: ledger('2.5'), ...records({ [clip]: { results: { length: 'FAIL' } } }) } }), LINE.files).status).toBe(NOT_THERE);
    const other = el.modelTest.models.find((m) => m !== MODEL);
    expect(lineOf(repo({ more: { [LEDGER]: ledgerOf(but('M07.1', clip).map((f) => (f.name === `model-test/M07.1.${other}` ? { ...f, seconds: '2.5' } : f))) } }), LINE.files).status).toBe(NOT_THERE);
  });

  it('waits where there is no ledger, and fails where the sound list, the ledger or the config cannot be read', () => {
    expect(lineOf(repo({ without: [LEDGER] }), LINE.files).status).toBe(NOT_THERE);
    expect(lineOf(repo({ without: ['sound/cues.json'] }), LINE.files)).toMatchObject({ status: FAIL });
    expect(lineOf(repo({ more: { 'sound/cues.json': '{ not json' } }), LINE.files)).toMatchObject({ status: FAIL });
    for (const key of ['files', 'section', 'priority', 'credits_each', 'description']) {
      const rows = listRows.map((r) => (r.id === 'A01' ? Object.fromEntries(Object.entries(r).filter(([k]) => k !== key)) : r));
      expect(lineOf(repo({ more: { 'sound/cues.json': soundList(rows) } }), LINE.files), key).toMatchObject({ status: FAIL });
    }
    expect(lineOf(repo({ more: { [LEDGER]: 'a,b,c\n1,2,3\n' } }), LINE.files)).toMatchObject({ status: FAIL });
    expect(lineOf(repo({ config: { ...config, elevenlabs: { ...el, order: el.order.slice(0, 3) } } }), LINE.files)).toMatchObject({ status: FAIL });
    expect(lineOf(repo({ config: { ...config, elevenlabs: { ...el, modelTest: {} } } }), LINE.files)).toMatchObject({ status: FAIL });
    expect(lineOf(repo({ config: { ...config, elevenlabs: { ...el, soundTest: {} } } }), LINE.files)).toMatchObject({ status: FAIL });
  });
});

describe('the samplers of row 6 sent, or the rows that still wait: the two arms of the kit\'s "or"', () => {
  const sent = (row) => ({ [PROGRESS]: progressOf({ log: [row] }) });

  it('where no row waits: the line of the rows reads met with those words, and the samplers need their own row', () => {
    const ctx = repo();
    const rows = lineOf(ctx, LINE.orWaits);
    expect(rows.status).toBe(PASS);
    expect(rows.evidence).toContain('no row of elevenlabs.order waits');
    const samplers = lineOf(ctx, LINE.samplers);
    expect(samplers.status).toBe(NOT_THERE);
    expect(samplers.evidence).toContain(WORDS.samplersSent);
    expect(samplers.evidence).toContain('no tool sends them');
  });

  it('where no row waits, a line that still names rows as owed is not met', () => {
    const got = lineOf(repo({ more: { [PROGRESS]: progressOf({ open: [owedRow(WAITING)] }) } }), LINE.orWaits);
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('no row of elevenlabs.order waits');
  });

  it('reads the samplers as sent by one row of the Session log that names a sampler for each group with kept files, each with a whole sha256', () => {
    const got = lineOf(repo({ more: sent(sentRow()) }), LINE.samplers);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain('by its own row');
    expect(got.evidence).toContain(WHEN);
    expect(got.evidence).toContain('5 sampler(s)');
    expect(got.evidence).toContain('a sum is held to no file');
  });

  it('holds the form of the row: its place, its time, its fixed words', () => {
    const row = sentRow();
    const tries = {
      'under Open items': progressOf({ open: [row] }),
      'with no time': progressOf({ log: [row.replace(`${WHEN}: `, '')] }),
      'with a time of another form': progressOf({ log: [row.replace(WHEN, '2026-12-14 16:05')] }),
      'with words before the fixed words': progressOf({ log: [row.replace(WORDS.samplersSent, `Today. ${WORDS.samplersSent}`)] }),
      'in other words': progressOf({ log: [row.replace(WORDS.samplersSent, 'The samplers of row 6 were sent:')] }),
    };
    for (const [what, progress] of Object.entries(tries)) expect(lineOf(repo({ more: { [PROGRESS]: progress } }), LINE.samplers).status, what).toBe(NOT_THERE);
  });

  it('holds the form of each name and of each sum, and the groups against the kept files of the ledger', () => {
    const name = (i, letter) => `\`${samplerName(String(i).padStart(2, '0'), GROUPS[letter])}\``;
    const tries = {
      'a sum of 63 letters': sentRow(undefined, (p) => p.map((x, i) => (i === 0 ? x.slice(0, -2) + '`' : x))),
      'a sum of 65 letters': sentRow(undefined, (p) => p.map((x, i) => (i === 0 ? x.replace(/`$/, 'a`') : x))),
      'a sum with a letter that is none of a sum': sentRow(undefined, (p) => p.map((x, i) => (i === 0 ? x.replace(/[0-9a-f]`$/, 'g`') : x))),
      'a name with no sum': sentRow(undefined, (p) => p.map((x, i) => (i === 0 ? x.replace(/ sha256 .*$/, '') : x))),
      'no sampler for a group with kept files': sentRow(['A', 'C', 'L', 'F']),
      'a sampler for a group with no kept file': sentRow(['A', 'C', 'L', 'F', 'M', 'E']),
      'a group the list does not have': sentRow(undefined, (p) => [...p, `\`${samplerName('09', 'Thunder')}\` sha256 \`${sumOf(99)}\``]),
      'two samplers for one group': sentRow(undefined, (p) => [...p, `${name(9, 'A')} sha256 \`${sumOf(98)}\``]),
      'two samplers of one number': sentRow(undefined, (p) => p.map((x, i) => (i === 1 ? x.replace('Sampler 02', 'Sampler 01') : x))),
      'two samplers of one sum': sentRow(undefined, (p) => p.map((x, i) => (i === 1 ? x.replace(sumOf(2), sumOf(1)) : x))),
      'no sampler named': `- ${WHEN}: ${WORDS.samplersSent} all of them, MEASURED.`,
      'a number of one digit': sentRow(undefined, (p) => p.map((x, i) => (i === 0 ? x.replace('Sampler 01', 'Sampler 1') : x))),
    };
    for (const [what, row] of Object.entries(tries)) expect(lineOf(repo({ more: sent(row) }), LINE.samplers).status, what).toBe(FAIL);
    // A group whose only kept files are clips of the tests may have a sampler and need not.
    const less = but('A01.1', 'A01.2');
    const tree = (row) => ({ [LEDGER]: ledgerOf(less), ...sent(row), ...{ [PROGRESS]: progressOf({ log: [row], open: [owedRow([{ row: 2, files: 2, credits: 80 }])] }) } });
    expect(lineOf(repo({ more: tree(sentRow(['C', 'L', 'F', 'M'])) }), LINE.samplers).status).toBe(PASS);
    expect(lineOf(repo({ more: tree(sentRow(['A', 'C', 'L', 'F', 'M'])) }), LINE.samplers).status).toBe(PASS);
  });

  it('counts the last row where the samplers are logged twice', () => {
    const wrong = sentRow(['A']);
    expect(lineOf(repo({ more: { [PROGRESS]: progressOf({ log: [wrong, sentRow()] }) } }), LINE.samplers).status).toBe(PASS);
    expect(lineOf(repo({ more: { [PROGRESS]: progressOf({ log: [sentRow(), wrong] }) } }), LINE.samplers).status).toBe(FAIL);
  });

  it('where rows wait and the one line names them rightly: both arms read met, and each says by which arm', () => {
    const ctx = repo({ more: waitingTree(progressOf({ open: [owedRow(WAITING)] })) });
    const rows = lineOf(ctx, LINE.orWaits);
    expect(rows.status).toBe(PASS);
    expect(rows.evidence).toContain('3 row(s) of elevenlabs.order still wait');
    expect(rows.evidence).toContain('row 2: 1 file, 40 credits; row 3: 1 file, 17 credits; row 4: 2 files, 18 credits');
    const samplers = lineOf(ctx, LINE.samplers);
    expect(samplers.status).toBe(PASS);
    expect(samplers.evidence).toContain('by the other arm');
    expect(samplers.evidence).toContain('No sampler is logged as sent');
  });

  it('where rows wait and no line names them: neither arm is met, and the line of the rows says what its line must say', () => {
    const ctx = repo({ more: waitingTree() });
    expect(lineOf(ctx, LINE.samplers).status).toBe(NOT_THERE);
    const rows = lineOf(ctx, LINE.orWaits);
    expect(rows.status).toBe(NOT_THERE);
    expect(rows.evidence).toContain('row 2: 1 file, 40 credits; row 3: 1 file, 17 credits; row 4: 2 files, 18 credits');
  });

  it('where rows wait and the line is wrong: the line of the rows fails, and the samplers are not met by it', () => {
    const ctx = repo({ more: waitingTree(progressOf({ open: [owedRow(WAITING.slice(1))] })) });
    expect(lineOf(ctx, LINE.orWaits).status).toBe(FAIL);
    expect(lineOf(ctx, LINE.samplers).status).toBe(NOT_THERE);
  });

  it('where rows wait with no line and the samplers are logged as sent: the pair is met by that arm, and the first line of the gate still holds the files that wait', () => {
    const ctx = repo({ more: waitingTree(progressOf({ log: [sentRow(['A', 'C', 'M'])] })) });
    expect(lineOf(ctx, LINE.samplers).status).toBe(PASS);
    const rows = lineOf(ctx, LINE.orWaits);
    expect(rows.status).toBe(PASS);
    expect(rows.evidence).toContain('by the other arm');
    expect(lineOf(ctx, LINE.files).status).toBe(NOT_THERE);
    expect(runGate(ctx, 5).pass).toBe(false);
  });

  it('fails both arms where the sound list cannot be read: what waits is not known', () => {
    const ctx = repo({ without: ['sound/cues.json'], more: { [PROGRESS]: progressOf({ log: [sentRow()], open: [owedRow(WAITING)] }) } });
    expect(lineOf(ctx, LINE.samplers).status).toBe(FAIL);
    expect(lineOf(ctx, LINE.orWaits).status).toBe(FAIL);
  });
});

describe('the checks that need no ears, recorded for each', () => {
  const failedTake = { results: { length: 'FAIL' } };

  it('passes where every kept file has its machine checks on its record, and names every take recorded as FAILED: recorded is what the line asks', () => {
    const all = lineOf(repo(), LINE.checks);
    expect(all.status).toBe(PASS);
    expect(all.evidence).toContain(`each of the ${everyFile.length} kept files`);
    expect(all.evidence).toContain('0 read FAILED');
    const some = lineOf(repo({ more: recordsOf(everyFile, Object.fromEntries(everyFile.map((f) => [f.name, failedTake]))) }), LINE.checks);
    expect(some.status).toBe(PASS);
    expect(some.evidence).toContain(`${everyFile.length} read FAILED`);
    for (const f of everyFile) expect(some.evidence, f.name).toContain(f.name);
  });

  it('fails, by name, where a take that stands as FAILED is placed in the world: by the allow list of the placing, by the packs, or by the stamp of the placing', () => {
    const records = recordsOf(everyFile, { 'M07.1': failedTake });
    const stamp = `${el.sourceRepo.path}/${el.sourceRepo.folders.ship}/PLACED.json`;
    const places = {
      'audio/ALLOW-LIST.csv': allowList([[rowOf('M07.1'), 'M07', 'M07.1']]),
      'audio/packs.json': JSON.stringify({ packs: [{ sounds: [{ id: 'A01.1' }, { id: 'M07.1' }] }] }),
      [stamp]: JSON.stringify({ placed: [{ take: 'M07.1', status: 'placeholder' }] }),
    };
    for (const [file, text] of Object.entries(places)) {
      const got = lineOf(repo({ more: { ...records, [file]: text } }), LINE.checks);
      expect(got.status, file).toBe(FAIL);
      expect(got.evidence, file).toContain(`M07.1 (${file})`);
      // The same lists with a take that passed are no fault, and a failed take that is placed nowhere is none.
      expect(lineOf(repo({ more: { [file]: text } }), LINE.checks).status, file).toBe(PASS);
    }
    expect(lineOf(repo({ more: records }), LINE.checks).status).toBe(PASS);
  });

  it('does not take a placed take for a fault where a free fix mended it and passed the same checks, and says so', () => {
    const allow = { 'audio/ALLOW-LIST.csv': allowList([[rowOf('M07.1'), 'M07', 'M07.1']]) };
    const mended = lineOf(repo({ more: { ...recordsOf(everyFile, { 'M07.1': { ...failedTake, fix: 'all passed' } }), ...allow } }), LINE.checks);
    expect(mended.status).toBe(PASS);
    expect(mended.evidence).toContain('M07.1 (mended by a free fix that passed the same checks)');
    expect(lineOf(repo({ more: { ...recordsOf(everyFile, { 'M07.1': { ...failedTake, fix: 'FAILED (length)' } }), ...allow } }), LINE.checks).status).toBe(FAIL);
  });

  it('fails for any one kept file with no take on a record, and names it: no file is passed over', () => {
    for (const gone of everyFile) {
      const got = lineOf(repo({ more: recordsOf(everyFile, { [gone.name]: null }) }), LINE.checks);
      expect(got.status, gone.name).toBe(FAIL);
      expect(got.evidence, gone.name).toContain(gone.name);
    }
  });

  it('fails on a take with no block of checks, with no result line, with a check that reads NOT CHECKED, and with a result its own checks do not read', () => {
    const tries = {
      'no block': { block: false },
      'no result line': { result: null },
      'NOT CHECKED': { results: { length: 'NOT CHECKED' } },
      'all passed over a FAIL': { results: { length: 'FAIL' }, result: 'all passed' },
      'FAILED over no FAIL': { result: 'FAILED (length)' },
    };
    for (const [what, change] of Object.entries(tries)) {
      const got = lineOf(repo({ more: recordsOf(everyFile, { 'C14.1': change }) }), LINE.checks);
      expect(got.status, what).toBe(FAIL);
      expect(got.evidence, what).toContain('C14.1');
    }
  });

  it('reads NOT CHECKED as a recorded check on a clip of the bracket test alone, by the config\'s own words, and names the clip', () => {
    expect(el.bracketTest.note).toContain('are not asked of them');
    const bracket = clips.find((c) => c.name.startsWith('bracket-test/')).name;
    const got = lineOf(repo({ more: recordsOf(everyFile, { [bracket]: { results: { length: 'NOT CHECKED' } } }) }), LINE.checks);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(bracket);
    expect(got.evidence).toContain('NOT CHECKED');
    const model = clips.find((c) => c.name.startsWith('model-test/')).name;
    expect(lineOf(repo({ more: recordsOf(everyFile, { [model]: { results: { length: 'NOT CHECKED' } } }) }), LINE.checks).status).toBe(FAIL);
  });

  it('reads a take only under the heading Takes: a heading of the same name above it is no record of a check', () => {
    const records = recordsOf(everyFile, { 'C14.1': null });
    records['audio/records/C14.md'] = records['audio/records/C14.md'].replace('## Takes', `${takeText('C14.1')}\n## Takes`);
    expect(lineOf(repo({ more: records }), LINE.checks)).toMatchObject({ status: FAIL });
  });

  it('waits where there is no ledger or no kept row, and fails on a ledger that cannot be read', () => {
    expect(lineOf(repo({ without: [LEDGER] }), LINE.checks).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { [LEDGER]: ledgerOf([]) } }), LINE.checks).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { [LEDGER]: ledgerOf(everyFile.map((f) => ({ ...f, outcome: 'failed call' }))) } }), LINE.checks).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { [LEDGER]: 'no,ledger\n' } }), LINE.checks).status).toBe(FAIL);
  });
});

describe('audio/LEDGER.csv adds up', () => {
  it('passes where each running total is the sum so far, the total is at or under elevenlabs.cap and every kept file the tree names has its row', () => {
    const got = lineOf(repo({ more: { 'audio/ALLOW-LIST.csv': allowList([[rowOf('M07.1'), 'M07', 'M07.1']]), 'audio/packs.json': JSON.stringify({ packs: [{ sounds: [{ id: 'A01.1' }] }] }) } }), LINE.ledger);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`the total is ${everyFile.length * 10}`);
    expect(got.evidence).toContain(`elevenlabs.cap (${el.cap})`);
  });

  it('holds the total to the cap itself: at the cap it passes, one credit over it fails', () => {
    const total = everyFile.length * 10;
    expect(lineOf(repo({ config: withCap(total) }), LINE.ledger).status).toBe(PASS);
    const over = lineOf(repo({ config: withCap(total - 1) }), LINE.ledger);
    expect(over.status).toBe(FAIL);
    expect(over.evidence).toContain(`over elevenlabs.cap (${total - 1})`);
    expect(lineOf(repo({ config: withCap(null) }), LINE.ledger).status).toBe(NOT_THERE);
  });

  it('fails on a running total that is not the sum so far, on a row with no charge, and on a charge that is no number', () => {
    const wrongTotal = lineOf(repo({ more: { [LEDGER]: ledgerOf(everyFile, (rows) => rows.map((r, i) => (i === 2 ? { ...r, running_total: '31' } : r))) } }), LINE.ledger);
    expect(wrongTotal.status).toBe(FAIL);
    expect(wrongTotal.evidence).toContain('row 3: the running total reads 31, the rows add up to 30');
    const open = lineOf(repo({ more: { [LEDGER]: ledgerOf(everyFile, (rows) => rows.map((r, i) => (i === 1 ? { ...r, charged_credits: '' } : r))) } }), LINE.ledger);
    expect(open.status).toBe(FAIL);
    expect(open.evidence).toContain('row 2: planned credits and no credits charged');
    for (const charge of ['ten', '-10', '1e1']) expect(lineOf(repo({ more: { [LEDGER]: ledgerOf(everyFile, (rows) => rows.map((r, i) => (i === 0 ? { ...r, charged_credits: charge } : r))) } }), LINE.ledger).status, charge).toBe(FAIL);
  });

  it('fails where a kept file has no row: a take of a record, a take of the allow list, a sound of the packs', () => {
    const less = everyFile.filter((f) => f.name !== 'C14.1');
    const byRecord = lineOf(repo({ more: { [LEDGER]: ledgerOf(less) } }), LINE.ledger);
    expect(byRecord.status).toBe(FAIL);
    expect(byRecord.evidence).toContain('C14.1 (audio/records/C14.md)');
    const same = { [LEDGER]: ledgerOf(less), ...recordsOf(less) };
    expect(lineOf(repo({ without: ['audio/records/C14.md'], more: same }), LINE.ledger).status).toBe(PASS);
    const byList = lineOf(repo({ without: ['audio/records/C14.md'], more: { ...same, 'audio/ALLOW-LIST.csv': allowList([[rowOf('C14.1'), 'C14', 'C14.1']]) } }), LINE.ledger);
    expect(byList.status).toBe(FAIL);
    expect(byList.evidence).toContain('audio/ALLOW-LIST.csv');
    const byPack = lineOf(repo({ without: ['audio/records/C14.md'], more: { ...same, 'audio/packs.json': JSON.stringify({ packs: [{ sounds: [{ id: 'C14.1' }] }] }) } }), LINE.ledger);
    expect(byPack.status).toBe(FAIL);
    expect(byPack.evidence).toContain('C14.1 (audio/packs.json)');
    // A row whose outcome is not kept is no row of a kept file.
    expect(lineOf(repo({ more: { [LEDGER]: ledgerOf(everyFile.map((f) => (f.name === 'C14.1' ? { ...f, outcome: 'failed call' } : f))) } }), LINE.ledger).status).toBe(FAIL);
  });

  it('fails where the allow list names another row of the ledger than the take\'s own, or cannot be read, and where the packs cannot be read', () => {
    expect(lineOf(repo({ more: { 'audio/ALLOW-LIST.csv': allowList([['1', 'M07', 'M07.1']]) } }), LINE.ledger).status).toBe(FAIL);
    expect(lineOf(repo({ more: { 'audio/ALLOW-LIST.csv': '# no columns\n1,2,3\n' } }), LINE.ledger).status).toBe(FAIL);
    expect(lineOf(repo({ more: { 'audio/packs.json': '{ not json' } }), LINE.ledger).status).toBe(FAIL);
  });

  it('waits where the ledger is not there, and fails where it does not begin with its columns or a row has another count of fields', () => {
    expect(lineOf(repo({ without: [LEDGER] }), LINE.ledger).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { [LEDGER]: '' } }), LINE.ledger).status).toBe(FAIL);
    expect(lineOf(repo({ more: { [LEDGER]: `${LEDGER_COLUMNS.slice(1).join(',')}\n` } }), LINE.ledger).status).toBe(FAIL);
    const short = lineOf(repo({ more: { [LEDGER]: `${ledgerOf()}one,two,three\n` } }), LINE.ledger);
    expect(short.status).toBe(FAIL);
    expect(short.evidence).toContain(`row ${everyFile.length + 1}: 3 fields`);
  });

  it('reads a note that holds commas, quotes and a line end as one field of one row', () => {
    const note = 'a take, "kept", with a comma\nand a second line';
    const text = ledgerOf(everyFile.map((f, i) => (i === 0 ? { ...f, note } : f)));
    const ledger = readLedger({ read: () => text });
    expect(ledger.rows).toHaveLength(everyFile.length);
    expect(ledger.rows[0].note).toBe(note);
    expect(ledger.rows[1].row).toBe(2);
    expect(lineOf(repo({ more: { [LEDGER]: text } }), LINE.ledger).status).toBe(PASS);
  });
});

describe('CREDITS.md carries the sound lines', () => {
  it('passes where the part Sounds holds a line that names ElevenLabs with each model of the kept files', () => {
    const got = lineOf(repo(), LINE.credits);
    expect(got.status).toBe(PASS);
    for (const model of models) expect(got.evidence).toContain(model);
  });

  it('waits for the line of any one model, and names the model: no model is passed over', () => {
    for (const gone of models) {
      const got = lineOf(repo({ more: { 'CREDITS.md': creditsText(models.filter((m) => m !== gone).map((m) => `- Made with ElevenLabs, \`${m}\`.`)) } }), LINE.credits);
      expect(got.status, gone).toBe(NOT_THERE);
      expect(got.evidence, gone).toContain(gone);
    }
  });

  it('does not take a model named with no word of ElevenLabs, a line outside the part Sounds, or words that are no line of a list', () => {
    const lines = models.map((m) => `- Made with ElevenLabs, \`${m}\`.`);
    expect(lineOf(repo({ more: { 'CREDITS.md': creditsText(models.map((m) => `- Made with \`${m}\`.`)) } }), LINE.credits).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { 'CREDITS.md': ['# Credits', '', '## Sounds', '', '- None.', '', '## Music', '', ...lines].join('\n') } }), LINE.credits).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { 'CREDITS.md': creditsText(lines.map((l) => l.replace(/^- /, ''))) } }), LINE.credits).status).toBe(NOT_THERE);
  });

  it('waits while the part itself says the sound lines are open, as it does on the tree today', () => {
    const lines = models.map((m) => `- Made with ElevenLabs, \`${m}\`.`);
    for (const open of ['- `ASSETS.md`, Sounds, reads "none yet".', '- Which sounds are kept for the world is not settled in this file.']) {
      const got = lineOf(repo({ more: { 'CREDITS.md': creditsText([...lines, open]) } }), LINE.credits);
      expect(got.status, open).toBe(NOT_THERE);
      expect(got.evidence).toMatch(/still says the sound lines are open/);
    }
    const here = repo({ more: { 'CREDITS.md': real('CREDITS.md') } });
    expect(lineOf(here, LINE.credits).status).toBe(NOT_THERE);
  });

  it('waits where CREDITS.md, its part Sounds, the ledger or a kept file is not there', () => {
    expect(lineOf(repo({ without: ['CREDITS.md'] }), LINE.credits).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { 'CREDITS.md': '# Credits\n\n## Music\n\n- None.\n' } }), LINE.credits).status).toBe(NOT_THERE);
    expect(lineOf(repo({ without: [LEDGER] }), LINE.credits).status).toBe(NOT_THERE);
    expect(lineOf(repo({ more: { [LEDGER]: ledgerOf([]) } }), LINE.credits).status).toBe(NOT_THERE);
  });
});

describe('the readers of the sound lane\'s text', () => {
  it('splits comma separated values by their own rules and passes over empty lines', () => {
    expect(csvRows('a,b\n1,2\n\n3,"4,5"\r\n"6 ""six""",\n')).toEqual([['a', 'b'], ['1', '2'], ['3', '4,5'], ['6 "six"', '']]);
    expect(csvRows('')).toEqual([]);
    expect(csvRows('a,"b\nc"')).toEqual([['a', 'b\nc']]);
  });

  it('names the cue of a file of the list and of a clip of a test', () => {
    expect(cueOfFile('A04.1')).toBe('A04');
    expect(cueOfFile('model-test/C14.1.eleven_text_to_sound_v3')).toBe('C14');
  });

  it('reads the takes of a record as pipeline/sound writes them: the name, each check with its result, the result line', () => {
    const takes = takesOfRecord(recordsOf(everyFile, { 'A01.2': { results: { length: 'FAIL' } } })['audio/records/A01.md']);
    const two = takes.find((t) => t.name === 'A01.2');
    expect(two.result).toBe('FAILED');
    expect(two.checks).toEqual(CHECK_NAMES.map((check) => ({ check, result: check === 'length' ? 'FAIL' : 'pass' })));
    expect(takes.find((t) => t.name === 'A01.1').result).toBe('all passed');
    expect(takesOfRecord('# A record with no takes')).toEqual([]);
  });

  it('reads a free fix under its own heading as the fix of its take, and a take stands by its fix where it has one', () => {
    const text = recordsOf(everyFile, { 'A01.1': { results: { length: 'FAIL' }, fix: 'all passed' }, 'A01.2': { fix: 'FAILED (length)' } })['audio/records/A01.md'];
    const takes = takesOfRecord(text);
    expect(takes.filter((t) => t.name === 'A01.1')).toHaveLength(1);
    const one = takes.find((t) => t.name === 'A01.1');
    expect(one.result).toBe('FAILED');
    expect(one.fix.result).toBe('all passed');
    expect(one.fix.checks).toHaveLength(CHECK_NAMES.length);
    expect(one.checks).toHaveLength(CHECK_NAMES.length);
    expect(standingOf(one)).toBe('all passed');
    expect(standingOf(takes.find((t) => t.name === 'A01.2'))).toBe('FAILED');
    const plain = takesOfRecord(recordsOf()['audio/records/M07.md']).find((t) => t.name === 'M07.1');
    expect(plain.fix).toBeNull();
    expect(standingOf(plain)).toBe('all passed');
    expect(standingOf(undefined)).toBeNull();
    // The words that no remake is bought are read from the take's own rows.
    const off = takesOfRecord(recordsOf(everyFile, { 'M07.1': { rows: [`- ${WORDS.noRemake}.`] } })['audio/records/M07.md']).find((t) => t.name === 'M07.1');
    expect(off.noRemake).toBe(true);
    expect(plain.noRemake).toBe(false);
  });

  it('reads the free fixes of the real tree: each stands under a take of its own name and gives its result', () => {
    const fixed = readLedger({ read: real }).rows.map((row) => takesOfRecord(real(`audio/records/${cueOfFile(row.cue_file)}.md`)).find((t) => t.name === row.cue_file)).filter((t) => t?.fix);
    expect(fixed.length).toBeGreaterThan(0);
    for (const take of fixed) { expect(['all passed', 'FAILED'], take.name).toContain(take.fix.result); expect(take.fix.checks.length, take.name).toBeGreaterThan(0); }
  });

  it('reads the records of the real tree: every row of the real ledger that is kept has a take, with its checks, on a real record', () => {
    const ledger = readLedger({ read: real });
    const kept = ledger.rows.filter((r) => r.outcome === KEPT);
    expect(kept.length).toBeGreaterThan(0);
    for (const row of kept) {
      const take = takesOfRecord(real(`audio/records/${cueOfFile(row.cue_file)}.md`)).find((t) => t.name === row.cue_file);
      expect(take, row.cue_file).toBeTruthy();
      expect(take.checks.length, row.cue_file).toBeGreaterThan(0);
      expect(['all passed', 'FAILED'], row.cue_file).toContain(take.result);
    }
  });
});
