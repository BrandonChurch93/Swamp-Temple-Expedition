// The gate's answer for phases 0 to 4, held equal before and after the checks of the later phases were
// written (the lead's GC-1 and GC-2, Dec 14, 2026).
//
// How it holds them. The existing gate tests build made-up trees and ask the gate of them. This file runs
// those same test files again, unchanged, with one thing set between them and the gate: every answer
// `runGate` gives for a phase from 0 to 4 is written down, in the order asked. The answers the gate gave
// as its file stood at the cut of this work are kept as data in tests/tools/fixtures/gate-answers-0-4.json,
// beside the commit and the blob id of the file they came from.
//
// HELD WHOLE: every answer asked of a made-up tree. The answer of the gate as it stands now must be deep
// equal to the kept one: the same lines, the same status, the same words of evidence, the same counts.
//
// HELD APART: the answers asked of the real tree (the lead's ruling of 11:12 PM MT, Dec 14, 2026, on the red
// of train 2). Three of the test files hold one case each that hands the gate the files of the real tree
// itself ('reads on the real repo without a check that breaks'). Such an answer follows the real tree: its
// counts of parts are those of the real parts/PARTS.json, its words quote the real kit/PROGRESS.md. It was
// held word for word with the others, which was a fault of this file: it turned red when a part was
// registered, with no change to the gate.
//   How an asking on the real tree is told: by what it is, not by its place among the answers. When the gate
//   has answered, the tree it was asked of is asked for the text of this test file (`seen.own`). A made-up
//   tree is a list of files written in a test and holds no such file; a tree that gives that text back letter
//   for letter reads the real tree. A made-up tree that gave every real file would be told so as well.
//   How many are held apart is held in the case below (APART): three, one from each of three files, in the
//   order asked. One more or one fewer is a fault there, so the hold-apart cannot widen unseen.
//   What is still held of each, because it cannot follow the real tree: that it is asked at its place among
//   the others, by the same file, for the same phase; the phase's name; the lines by name and in order. The
//   lines come from the real kit/08-BUILD-ORDER.md, which every made-up tree reads as well, and from the lists
//   written in the gate's own code, and from nothing else of the tree; they move only where a check of
//   several clauses breaks, which is a fault to be shown. Beside those: every line is answered with one of
//   the gate's three words and with words of evidence, and the counts and the end are those its own lines add
//   up to.
//   What is no longer held of them: the status of each line, its words of evidence, and so the numbers of
//   the counts and of the end. None of them is shown here to be free of the real tree, so none is held. The
//   kept file still carries the three answers whole, as the gate gave them at the cut; this file reads from
//   them what is named above and nothing more.
//
// What it does not hold. The made-up trees are not made up in everything, so a change to a real file below
// can change an answer here though the gate's file is the same. Then the kept answers are written anew from
// the gate's file at the commit the lead names, and FROM below is moved to it in the same change. Nothing
// else moves them. Every made-up tree gives the real kit/08-BUILD-ORDER.md, and those of the four phase files
// are asked with the real config (config/showcase.json) in memory, or with one built from it. Beside those,
// the real files a made-up tree still reads, as read in the five test files and as measured at
// 62e8dcb7214a26788b251e6a982ba07a8424fa8c on Dec 14, 2026, by the texts the made-up trees gave letter for
// letter as the real tree holds them:
//   tests/tools/gate.test.mjs (10 askings): none, and a config written in the test.
//   tests/tools/gate-phase1.test.mjs (23): kit/01-BRIEF.md (22), cut/CUES.md (21), cut/CUTLIST.json (20), and
//     the first bytes of any picture its tree is asked for, the real approved pictures among them.
//   tests/tools/gate-phase2.test.mjs (102): no text; the first bytes of a picture, as above.
//   tests/tools/gate-phase3.test.mjs (105): config/look.json (78); kit/FAULTS.md (7); parts/PARTS.json (4),
//     in the tree that holds none of the phase's records; and, where the sheet's sources are laid (11 or
//     12), every file the real kit/sheets/boardwalk.md cites: kit/01-BRIEF.md to kit/07-QUALITY-BAR.md,
//     kit/12-SOUND.md, four files of kit/addenda/, config/showcase.json, world/layout.json. It also builds
//     texts from real files it changes first, which a letter for letter reading does not show: the marks of
//     the real parts/PARTS.json, the real kit/FAULTS.md around the rows of the look-sample unit, the names the
//     real sheet cites, a changed config/showcase.json, world/layout.json or config/look.json.
//   tests/tools/gate-phase4.test.mjs (238): none.
//   No made-up tree gives the real kit/PROGRESS.md. Four askings of gate-phase3 give the real register, as
//   named above, and one line of each follows it: a part of another unit under the mark of the look sample
//   that reads as a stand-in turns them. That is the same fault in a second place. It is not mended here:
//   they are made-up trees and stay held whole, until the lead rules on them.
//
// Writing the kept answers (once, outside the tree): take the tree at FROM.commit from the store into a
// folder of its own, lay this file in it, and run it there with GATE_ANSWERS_WRITE set to the path of the
// file to write. It refuses to write unless the gate's file it runs beside has the blob id of FROM, so the
// kept answers can only come from that file. It never writes into the tree it runs in by itself.
import { describe, it, expect, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';

/** The file the kept answers came from. One place to move, by the lead's word. */
export const FROM = { commit: '65ccb543da5f2bc3ab48e54a5c4e4c4a561f9f1d', file: 'tools/lib/gate-core.mjs', blob: 'd859016a22c7ca36de38227fac8f68488ea87abe' };
const KEPT = 'tests/tools/fixtures/gate-answers-0-4.json';
/** The test files whose made-up trees are asked, in this order. */
const FILES = ['gate.test.mjs', 'gate-phase1.test.mjs', 'gate-phase2.test.mjs', 'gate-phase3.test.mjs', 'gate-phase4.test.mjs'];
const LAST = 4;

/** The files whose askings on the real tree are held apart, in the order asked: one asking each, three in all. It moves by a ruling of the lead. */
const APART = ['gate-phase2.test.mjs', 'gate-phase3.test.mjs', 'gate-phase4.test.mjs'];
/** The three words a line is answered with. */
const WORDS = ['pass', 'fail', 'not there'];

// `real` runs beside `answers`, one for one: whether the answer was asked of the real tree. It is not written
// into the kept answers. `own` is this file: a tree that gives its text back letter for letter is the real tree.
const seen = vi.hoisted(() => ({ file: null, answers: [], real: [], own: 'tests/tools/gate-answers-0-4.test.mjs' }));

vi.mock('../../tools/lib/gate-core.mjs', async (importOriginal) => {
  const real = await importOriginal();
  const { readFileSync: readReal } = await import('node:fs');
  const { rootPath: realPath } = await import('../../tools/lib/config.mjs');
  const own = readReal(realPath(seen.own), 'utf8');
  /** Whether a tree gives this file's text as the real tree holds it. A tree that cannot be asked gives nothing. */
  const onRealTree = (ctx) => { try { return ctx.read(seen.own) === own; } catch { return false; } };
  return {
    ...real,
    runGate(ctx, phase) {
      const result = real.runGate(ctx, phase);
      if (Number(phase) <= 4) {
        seen.answers.push({ file: seen.file, answer: JSON.parse(JSON.stringify(result)) });
        seen.real.push(onRealTree(ctx));
      }
      return result;
    },
  };
});

// Each file's own tests stand under a heading that says which file is asked, so that an answer is kept
// with the name of the file that asked for it.
for (const file of FILES) {
  describe(`the made-up trees of tests/tools/${file}`, async () => {
    it('begins', () => { seen.file = file; });
    await import(`./${file}`);
  });
}

/** The id git gives a file's bytes. */
const blobId = (bytes) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');

/** Each line of phases 0 to 4 the answers reach, by what it was answered with. */
function reach(answers) {
  const lines = new Map();
  for (const { answer } of answers) {
    for (const r of answer.results) {
      const key = `${answer.phase}|${r.line}`;
      if (!lines.has(key)) lines.set(key, new Set());
      lines.get(key).add(r.status);
    }
  }
  const all = [...lines.values()];
  return { lines: all.length, met: all.filter((s) => s.has('pass')).length, notMet: all.filter((s) => s.has('fail') || s.has('not there')).length, both: all.filter((s) => s.has('pass') && (s.has('fail') || s.has('not there'))).length };
}

/**
 * The kept file's text. One line of a result is written once, under `rows`, and an answer names its
 * results by their place there: the made-up trees are asked many times over, and most of their answers
 * share most of their rows. One row a line, so that a change shows as the rows it changes.
 */
function keptText(answers) {
  const place = new Map();
  const rows = [];
  const folded = answers.map(({ file, answer }) => ({
    file,
    answer: {
      ...answer,
      results: answer.results.map((r) => {
        const key = JSON.stringify(r);
        if (!place.has(key)) { place.set(key, rows.length); rows.push(key); }
        return place.get(key);
      }),
    },
  }));
  const head = { from: FROM, asked: FILES.map((f) => `tests/tools/${f}`), reach: reach(answers) };
  return `{\n${Object.entries(head).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}\n "rows": [\n${rows.map((r) => `  ${r}`).join(',\n')}\n ],\n "answers": [\n${folded.map((a) => `  ${JSON.stringify(a)}`).join(',\n')}\n ]\n}\n`;
}

/** The answers of a kept file, each with its results whole again. A place that names no row breaks here. */
function unfold(file) {
  return file.answers.map(({ file: asked, answer }) => ({
    file: asked,
    answer: { ...answer, results: answer.results.map((i) => { if (!file.rows[i]) throw new Error(`the kept answers name row ${i}, which is not there`); return file.rows[i]; }) },
  }));
}

/** What is held of an answer asked of the real tree: what cannot follow that tree. */
const shapeOf = ({ file, answer }) => ({ file, phase: answer.phase, name: answer.name, lines: answer.results.map((r) => r.line) });

/** The faults in an answer's own sums: each line answered with one of the three words and with words of evidence, and the counts and the end its lines add up to. */
function sumFaults(answer) {
  const faults = [];
  const keys = (o) => Object.keys(o).sort().join(', ');
  if (keys(answer) !== 'absent, exitCode, failed, name, pass, phase, results') faults.push(`the answer holds ${keys(answer)}`);
  answer.results.forEach((r, i) => {
    if (keys(r) !== 'evidence, line, status') faults.push(`line ${i + 1} holds ${keys(r)}`);
    if (typeof r.line !== 'string' || r.line === '') faults.push(`line ${i + 1} has no name`);
    if (!WORDS.includes(r.status)) faults.push(`line ${i + 1} is answered with ${JSON.stringify(r.status)}`);
    if (typeof r.evidence !== 'string' || r.evidence === '') faults.push(`line ${i + 1} has no words of evidence`);
  });
  const failed = answer.results.filter((r) => r.status === 'fail').length;
  const absent = answer.results.filter((r) => r.status === 'not there').length;
  const sums = { pass: failed === 0 && absent === 0, failed, absent, exitCode: failed ? 1 : (absent ? 2 : 0) };
  for (const [key, value] of Object.entries(sums)) if (answer[key] !== value) faults.push(`${key} reads ${JSON.stringify(answer[key])} where its lines add up to ${JSON.stringify(value)}`);
  return faults;
}

describe('the gate answers phases 0 to 4 as it did before the later phases had checks', () => {
  const writeTo = process.env.GATE_ANSWERS_WRITE;

  // One of the two stands, never both: a run that writes holds nothing, and an everyday run writes nothing.
  if (writeTo) it('writes the kept answers, and only from the gate file they are pinned to', () => {
    const id = blobId(readFileSync(rootPath(FROM.file)));
    expect(id, `${FROM.file} here is not the file of ${FROM.commit}: nothing is written`).toBe(FROM.blob);
    writeFileSync(writeTo, keptText(seen.answers));
    expect(unfold(JSON.parse(readFileSync(writeTo, 'utf8')))).toEqual(seen.answers);
  });

  else it('gives, for every made-up tree, the answer the gate gave at the cut, word for word; and for the three askings on the real tree, held apart, the same lines by name and in order', () => {
    const file = JSON.parse(readFileSync(rootPath(KEPT), 'utf8'));
    const kept = { ...file, answers: unfold(file) };
    expect(kept.from).toEqual(FROM);
    // no row of the kept file stands twice, and none stands unread: the file holds the answers and nothing beside
    expect(new Set(file.rows.map((r) => JSON.stringify(r))).size).toBe(file.rows.length);
    expect(new Set(file.answers.flatMap((a) => a.answer.results))).toEqual(new Set(file.rows.map((_, i) => i)));
    expect(kept.asked).toEqual(FILES.map((f) => `tests/tools/${f}`));
    // the kept answers are no empty list, and reach lines as met and as not met alike
    expect(kept.answers.length).toBeGreaterThan(100);
    expect(kept.reach).toEqual(reach(kept.answers));
    expect(kept.reach.met).toBeGreaterThan(0);
    expect(kept.reach.notMet).toBeGreaterThan(0);
    expect(new Set(kept.answers.map((a) => a.answer.phase))).toEqual(new Set([0, 1, 2, 3, 4]));
    expect(kept.answers.every((a) => a.answer.phase <= LAST)).toBe(true);
    // the same count, in the same order, from the same files
    expect(seen.answers.length).toBe(kept.answers.length);
    expect(seen.answers.map((a) => `${a.file} ${a.answer.phase}`)).toEqual(kept.answers.map((a) => `${a.file} ${a.answer.phase}`));
    // the askings on the real tree are told by what they are, and how many they are is held: one from each of three files
    expect(rootPath(seen.own)).toBe(fileURLToPath(import.meta.url));
    expect(seen.real.length).toBe(seen.answers.length);
    expect(seen.real.flatMap((onRealTree, i) => (onRealTree ? [seen.answers[i].file] : []))).toEqual(APART);
    let whole = 0;
    for (let i = 0; i < kept.answers.length; i += 1) {
      const at = `answer ${i + 1} of ${kept.answers.length}, asked by tests/tools/${kept.answers[i].file}`;
      // an answer of a made-up tree whole: lines, status, evidence, the count of failed and absent, the exit code
      if (!seen.real[i]) { expect(seen.answers[i], at).toEqual(kept.answers[i]); whole += 1; continue; }
      // an answer on the real tree, held apart: what cannot follow the tree, and the sums of the answer given now and of the kept one
      expect(shapeOf(seen.answers[i]), `${at}, on the real tree: its file, its phase, the phase's name, its lines by name and in order`).toEqual(shapeOf(kept.answers[i]));
      expect(sumFaults(seen.answers[i].answer), `${at}, on the real tree: the sums of the answer given now`).toEqual([]);
      expect(sumFaults(kept.answers[i].answer), `${at}, on the real tree: the sums of the kept answer`).toEqual([]);
    }
    expect(whole).toBe(kept.answers.length - APART.length);
  });
});
