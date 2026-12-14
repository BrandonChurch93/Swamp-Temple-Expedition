// The gate's answer for phases 0 to 4, held equal before and after the checks of the later phases were
// written (the lead's GC-1 and GC-2, Dec 14, 2026).
//
// How it holds them. The existing gate tests build made-up trees and ask the gate of them. This file runs
// those same test files again, unchanged, with one thing set between them and the gate: every answer
// `runGate` gives for a phase from 0 to 4 is written down, in the order asked. The answers the gate gave
// as its file stood at the cut of this work are kept as data in tests/tools/fixtures/gate-answers-0-4.json,
// beside the commit and the blob id of the file they came from. The answers of the gate as it stands now
// must be deep equal to them: the same lines, the same status, the same words of evidence.
//
// What it does not hold. The made-up trees read the real kit/08-BUILD-ORDER.md and the real
// project.config.json, so a change to a gate line or to a number the gate reads changes an answer here
// though the gate's file is the same. Then the kept answers are written anew from the gate's file at the
// commit the lead names, and FROM below is moved to it in the same change. Nothing else moves them.
//
// Writing the kept answers (once, outside the tree): take the tree at FROM.commit from the store into a
// folder of its own, lay this file in it, and run it there with GATE_ANSWERS_WRITE set to the path of the
// file to write. It refuses to write unless the gate's file it runs beside has the blob id of FROM, so the
// kept answers can only come from that file. It never writes into the tree it runs in by itself.
import { describe, it, expect, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';

/** The file the kept answers came from. One place to move, by the lead's word. */
export const FROM = { commit: '591606c928b4fc0045fe1d905c71d352b5992bae', file: 'tools/lib/gate-core.mjs', blob: 'd859016a22c7ca36de38227fac8f68488ea87abe' };
const KEPT = 'tests/tools/fixtures/gate-answers-0-4.json';
/** The test files whose made-up trees are asked, in this order. */
const FILES = ['gate.test.mjs', 'gate-phase1.test.mjs', 'gate-phase2.test.mjs', 'gate-phase3.test.mjs', 'gate-phase4.test.mjs'];
const LAST = 4;

const seen = vi.hoisted(() => ({ file: null, answers: [] }));

vi.mock('../../tools/lib/gate-core.mjs', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    runGate(ctx, phase) {
      const result = real.runGate(ctx, phase);
      if (Number(phase) <= 4) seen.answers.push({ file: seen.file, answer: JSON.parse(JSON.stringify(result)) });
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

describe('the gate answers phases 0 to 4 as it did before the later phases had checks', () => {
  const writeTo = process.env.GATE_ANSWERS_WRITE;

  // One of the two stands, never both: a run that writes holds nothing, and an everyday run writes nothing.
  if (writeTo) it('writes the kept answers, and only from the gate file they are pinned to', () => {
    const id = blobId(readFileSync(rootPath(FROM.file)));
    expect(id, `${FROM.file} here is not the file of ${FROM.commit}: nothing is written`).toBe(FROM.blob);
    writeFileSync(writeTo, keptText(seen.answers));
    expect(unfold(JSON.parse(readFileSync(writeTo, 'utf8')))).toEqual(seen.answers);
  });

  else it('gives, for every made-up tree, the answer the gate gave at the cut', () => {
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
    // and each answer whole: lines, status, evidence, the count of failed and absent, the exit code
    for (let i = 0; i < kept.answers.length; i += 1) {
      expect(seen.answers[i], `answer ${i + 1} of ${kept.answers.length}, asked by tests/tools/${kept.answers[i].file}`).toEqual(kept.answers[i]);
    }
  });
});
