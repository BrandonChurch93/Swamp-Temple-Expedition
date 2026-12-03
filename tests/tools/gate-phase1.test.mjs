// Tests of the Phase 1 lines of `npm run gate`. They run the checks on a made-up repo held in memory:
// the kit's own "Done when" line, the config, the kept cut list, and a made-up kit/PROGRESS.md.
// No test here starts the real gate, a shell or the tests of the state table.
import { describe, it, expect } from 'vitest';
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, promptQuestionLines, roughCutLine, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
import { previewName } from '../../tools/lib/cut-core.mjs';

const config = readConfig();
const real = (p) => readFileSync(rootPath(p), 'utf8');
const list = JSON.parse(real('cut/CUTLIST.json'));
const bodySeconds = list.byFrame.body.seconds;
const roughCut = previewName(config.export.files.previewRoughCut, '02');
const roughCutRow = (seconds = bodySeconds) => `- Dec 2, 2026, 10:40 PM MT: the rough cut, \`${roughCut}\`, attached to the delivered Phase 1 status; its length MEASURED with ffprobe: ${seconds} seconds.`;
const questionRow = '- Dec 2, 2026, 10:40 PM MT: the question for the prompt text asked, on the `Decision needed:` line of the Phase 1 status and on a `FOR THE MANAGER:` line (`film.promptText`).';

function repo({ log = [], more = {}, without = [], testsEnd = 0 } = {}) {
  const files = {
    'kit/08-BUILD-ORDER.md': real('kit/08-BUILD-ORDER.md'),
    'kit/01-BRIEF.md': real('kit/01-BRIEF.md'),
    'cut/CUTLIST.json': real('cut/CUTLIST.json'),
    'cut/CUES.md': real('cut/CUES.md'),
    'node_modules/vitest': 'dir',
    'kit/PROGRESS.md': ['# Progress', '', '## Status', '', '- Phase: 1, in progress', '', '## Session log', '', '- Dec 2, 2026, 8:58 PM MT: Phase 1 begun.', ...log, '', '## From planning', '', questionRow, roughCutRow()].join('\n'),
    ...more,
  };
  for (const f of without) delete files[f];
  const ran = [];
  return {
    config, files, ran,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: () => null,
    size: (p) => (p in files ? files[p].length : null),
    list: (dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`)),
    bytes: (p, n) => { try { const fd = openSync(rootPath(p), 'r'); const head = Buffer.alloc(n); readSync(fd, head, 0, n, 0); closeSync(fd); return head; } catch { return null; } },
    run: (cmd, args) => { ran.push([cmd, ...args].join(' ')); return { code: cmd === 'npx' ? testsEnd : 0, out: cmd === 'npx' ? '\n Test Files  1 passed (1)\n      Tests  7 passed (7)\n' : '' }; },
  };
}
const lineOf = (ctx, words) => runGate(ctx, 1).results.find((r) => r.line.includes(words));

describe('the gate of Phase 1', () => {
  it('has a check for every line of the kit\'s "Done when"', () => {
    const gate = gateOf(real('kit/08-BUILD-ORDER.md'), 1);
    expect(gate.lines).toHaveLength(4);
    const results = runGate(repo(), 1).results;
    for (const line of gate.lines) expect(results.find((r) => r.line === line).evidence).not.toMatch(/no check is written for this line yet/);
  });

  it('is met when the four lines are met, and not before', () => {
    const met = runGate(repo({ log: [roughCutRow(), questionRow], more: { 'src/walk/table.test.ts': '//' } }), 1);
    expect(met.results.filter((r) => !r.line.startsWith('machine check')).map((r) => r.status)).toEqual([PASS, PASS, PASS, PASS]);
    expect(runGate(repo(), 1).pass).toBe(false);
  });
});

describe('the state table tests of step 2', () => {
  it('read "not there" until a test file exists under src/walk', () => {
    const ctx = repo({ more: { 'src/walk/table.ts': '//', 'src/walk/README.md': 'words' } });
    const got = lineOf(ctx, 'the state table tests');
    expect(got.status).toBe(NOT_THERE);
    expect(ctx.ran.some((r) => r.startsWith('npx vitest run src/walk'))).toBe(false);
  });

  it('then run those files, and pass or fail with them', () => {
    const green = repo({ more: { 'src/walk/table.test.ts': '//', 'src/walk/proof.test.ts': '//' } });
    const got = lineOf(green, 'the state table tests');
    expect(got.status).toBe(PASS);
    expect(green.ran).toContain('npx vitest run src/walk/proof.test.ts src/walk/table.test.ts');
    expect(got.evidence).toMatch(/2 file\(s\) under src\/walk: tests 7 passed/);
    expect(lineOf(repo({ more: { 'src/walk/table.test.ts': '//' }, testsEnd: 1 }), 'the state table tests').status).toBe(FAIL);
  });
});

describe('the cut list', () => {
  it('passes as it is kept', () => {
    const got = lineOf(repo(), 'the cut list adds up');
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`add up to ${bodySeconds} s of at most ${config.film.bodySeconds}`);
  });

  it('reads "not there" while there is no list', () => {
    expect(lineOf(repo({ without: ['cut/CUTLIST.json'] }), 'the cut list adds up').status).toBe(NOT_THERE);
  });

  it('fails when the body is over film.bodySeconds, when a shot names no picture of keys, and when the copy in words is stale', () => {
    const over = structuredClone(list); over.shots[over.shots.length - 1].bars += 1;
    expect(lineOf(repo({ more: { 'cut/CUTLIST.json': JSON.stringify(over) } }), 'the cut list adds up')).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/over film\.bodySeconds/) });
    const blind = structuredClone(list); delete blind.shots[0].picture;
    expect(lineOf(repo({ more: { 'cut/CUTLIST.json': JSON.stringify(blind) } }), 'the cut list adds up')).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/names no picture/) });
    expect(lineOf(repo({ more: { 'cut/CUES.md': `${real('cut/CUES.md')}\nA line typed by hand.\n` } }), 'the cut list adds up')).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/not as the shots now stand: cut\/CUES\.md/) });
  });
});

describe('the rough cut attached to a delivered status', () => {
  it('fails while the Session log holds no such line; a line under another heading does not count', () => {
    const ctx = repo();
    expect(roughCutLine(ctx)).toBeNull();
    expect(lineOf(ctx, 'the rough cut is attached').status).toBe(FAIL);
  });

  it('passes on a line with the file name, attached, delivered, status, MEASURED and the seconds of the cut list', () => {
    const ctx = repo({ log: [roughCutRow()] });
    expect(roughCutLine(ctx)).toMatchObject({ file: roughCut, seconds: bodySeconds });
    expect(lineOf(ctx, 'the rough cut is attached').status).toBe(PASS);
    expect(lineOf(repo({ log: [roughCutRow(`${bodySeconds}.000`)] }), 'the rough cut is attached').status).toBe(PASS);
  });

  it('fails when a word is missing, when the length is over film.bodySeconds, or when it is not the length of the cut list', () => {
    expect(lineOf(repo({ log: [roughCutRow().replace('MEASURED', 'read')] }), 'the rough cut is attached').status).toBe(FAIL);
    expect(lineOf(repo({ log: [roughCutRow().replace('delivered ', '')] }), 'the rough cut is attached').status).toBe(FAIL);
    expect(lineOf(repo({ log: [roughCutRow(config.film.bodySeconds + 1)] }), 'the rough cut is attached')).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/over film\.bodySeconds/) });
    expect(lineOf(repo({ log: [roughCutRow(bodySeconds - 2)] }), 'the rough cut is attached')).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/not of this list/) });
  });
});

describe('the question for the prompt text', () => {
  it('fails while it is not logged, passes when it is logged once, fails when it is logged twice', () => {
    expect(promptQuestionLines(repo())).toHaveLength(0);
    expect(lineOf(repo(), 'the question for the prompt text').status).toBe(FAIL);
    expect(lineOf(repo({ log: [questionRow] }), 'the question for the prompt text').status).toBe(PASS);
    expect(lineOf(repo({ log: [questionRow, questionRow.replace('10:40', '10:55')] }), 'the question for the prompt text')).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/2 such lines/) });
  });

  it('does not count a line that lacks one of the three marks', () => {
    expect(lineOf(repo({ log: [questionRow.replace('`FOR THE MANAGER:`', 'another')] }), 'the question for the prompt text').status).toBe(FAIL);
    expect(lineOf(repo({ log: ['- Dec 2, 2026, 9:30 PM MT: the question for the prompt text is not asked yet (`Decision needed:`, `FOR THE MANAGER:`).'] }), 'the question for the prompt text').status).toBe(FAIL);
  });
});
