// Tests of `npm run gate -- --phase N --no-machine`: the print without the machine checks (the lead's ruling GC-12 of
// Dec 14, 2026, 5:44 PM MT). Under the flag every machine check reads not there with the words "not run", the print
// never reads met, the command never ends 0, and no command starts but a read by git or ffprobe.
// The checks run on a made-up repo held in memory and, for the rules themselves, on a made phase with made checks, put
// into the table of checks for one case and taken out again. No test here starts the real gate, a shell or a build.
// A case under the flag is written here and never into gate.test.mjs or gate-phase1 to gate-phase6: tests/tools/gate-numbers.test.mjs runs those seven files again through its own stand-in of runGate, which hands on only the tree and the phase, so there such a case would run without the flag.
import { afterEach, describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { CHECKS, NOT_RUN, gateEnd, gateOf, gateText, keptGateName, runGate, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';

const ORDER = 'kit/08-BUILD-ORDER.md';
const buildOrder = readFileSync(rootPath(ORDER), 'utf8');
const MADE = Math.max(...Object.keys(CHECKS).map(Number), ...[...buildOrder.matchAll(/^## Phase (\d+) · /gm)].map((m) => Number(m[1]))) + 1;
const ON = { notRun: true };
const TESTS_OUT = '\n Test Files  1 passed (1)\n      Tests  7 passed (7)\n';

const SCRIPTS = { build: 'vite build', world: 'node tools/world.mjs', determinism: 'node tools/determinism.mjs', hostcheck: 'node tools/hostcheck.mjs' };

/** A made-up repo: the kit's own build order, with a made phase after it where `lines` are given. Every command is noted in `ran` and answered 0. */
function repo(lines = null) {
  const files = { [ORDER]: lines ? `${buildOrder}\n## Phase ${MADE} · A made phase\n\nNo phase of the kit: made by tests/tools/gate-not-run.test.mjs.\n\nDone when: ${lines.join('; ')}.\n` : buildOrder, 'package.json': JSON.stringify({ scripts: SCRIPTS }), ...Object.fromEntries(Object.values(SCRIPTS).filter((s) => s.startsWith('node ')).map((s) => [s.slice(5), '//'])), 'node_modules/vitest': 'dir' };
  const ran = [];
  return {
    config: {}, files, ran,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: () => null, size: () => null, list: () => [], bytes: () => null, codeHashes: () => null,
    run: (cmd, args) => { ran.push([cmd, ...args].join(' ')); return { code: 0, out: cmd === 'npx' ? TESTS_OUT : 'the answer of the test\n' }; },
  };
}
const ok = (evidence) => ({ status: PASS, evidence });
const machineLines = (phase) => (CHECKS[phase] ?? CHECKS[1]).machine.map((c) => c.line);
const notRunMachine = `${NOT_RUN.words}: --${NOT_RUN.flag} was given, so no machine check is started; it is not counted as met`;
const notRunLine = (...asked) => `${NOT_RUN.words}: this line asks for ${asked.map((c) => `\`${c}\``).join(', ')}, and --${NOT_RUN.flag} starts no command but a read by ${NOT_RUN.reads.join(' or ')}; it is not counted as met`;

// ---- the made checks: one line for each way a line can stand to a command ---------------------------------------------------
const LINES = {
  plain: 'a line that reads a file',
  git: 'a line that reads the store of git',
  probe: 'a line that reads the numbers of a film file',
  build: 'a line that runs the build',
  swallow: 'a line that runs a tool and reads met whatever comes',
  tests: 'a line that asks for the tests',
  clauses: 'a line of two clauses that runs a tool',
  both: 'a line that reads git and runs a command of package.json',
  after: 'a line after them that reads a file',
};
/** The made checks. `started` notes each check that ran: the gate lines by their words, the machine checks as 'machine 1' and 'machine 2'. */
function madeChecks(started) {
  const note = (name, answer) => (ctx) => { started.push(name); return answer(ctx); };
  return {
    gate: [
      { match: /^a line that reads a file$/, run: note('plain', (ctx) => ok(`read ${ctx.read('package.json').length} letters`)) },
      { match: /reads the store of git$/, run: note('git', (ctx) => ok(`git said: ${ctx.run('git', ['rev-parse', 'HEAD']).out.trim()}`)) },
      { match: /numbers of a film file$/, run: note('probe', (ctx) => ok(`ffprobe said: ${ctx.run('ffprobe', ['-version']).out.trim()}`)) },
      { match: /runs the build$/, run: note('build', (ctx) => { const got = ctx.run('npm', ['run', '--silent', 'build']); started.push('past the build'); return ok(`the build ended ${got.code}`); }) },
      // A check that swallows a command that did not start, and would read met: the very thing the flag must not let through.
      { match: /reads met whatever comes$/, run: note('swallow', (ctx) => { try { ctx.run('node', ['tools/hostcheck.mjs']); } catch { /* swallowed */ } return ok('met, whatever came'); }) },
      { match: /^a line that asks for the tests$/, run: note('tests', (ctx) => { const got = ctx.tests(); started.push('past the tests'); return got; }) },
      // Two clauses, the first of a tool whose stop the check swallows: both clauses stand in the print, and neither is met.
      { match: /two clauses that runs a tool$/, run: note('clauses', (ctx) => { let end = 'no end'; try { end = ctx.run('node', ['tools/world.mjs']).code; } catch { /* swallowed */ } return [{ line: 'a clause of the tool', ...ok(`ended ${end}`) }, { line: 'a clause that reads a file', ...ok('read') }]; }) },
      { match: /reads git and runs a command of package\.json$/, run: note('both', (ctx) => { const head = ctx.run('git', ['rev-parse', 'HEAD']).out.trim(); try { ctx.run('npx', ['vitest', 'run', 'tests/a.test.mjs']); } catch { /* swallowed */ } try { ctx.run('npx', ['vitest', 'run', 'tests/a.test.mjs']); } catch { /* swallowed */ } return { status: FAIL, evidence: `red on ${head}` }; }) },
      { match: /^a line after them that reads a file$/, run: note('after', () => ok('read')) },
    ],
    machine: [
      { line: 'machine check: the first of the test', run: note('machine 1', (ctx) => ok(`ended ${ctx.run('npm', ['run', '--silent', 'build']).code}`)) },
      { line: 'machine check: the second of the test, which reads git alone', run: note('machine 2', (ctx) => ok(ctx.run('git', ['ls-files', '-z']).out.trim())) },
    ],
  };
}
/** Runs the made phase with the made checks in the table, and takes them out again. */
function made(options, lines = Object.values(LINES)) {
  const started = [];
  const ctx = repo(lines);
  expect(CHECKS[MADE]).toBeUndefined();
  CHECKS[MADE] = madeChecks(started);
  try { return { result: runGate(ctx, MADE, options), started, ran: ctx.ran, ctx }; } finally { delete CHECKS[MADE]; }
}
afterEach(() => { expect(CHECKS[MADE]).toBeUndefined(); });
const lineOf = (result, line) => result.results.find((r) => r.line === line);

describe('gate, --no-machine: the made phase is as the kit would have a phase', () => {
  it('reads the made lines from the build order, and is met without the flag: every check ran, every command started', () => {
    const { result, started, ran } = made();
    expect(gateOf(repo(Object.values(LINES)).files[ORDER], MADE).lines).toEqual(Object.values(LINES));
    expect(gateOf(buildOrder, MADE)).toBeNull();
    expect(started).toEqual(['plain', 'git', 'probe', 'build', 'past the build', 'swallow', 'tests', 'past the tests', 'clauses', 'both', 'after', 'machine 1', 'machine 2']);
    // The line "both" is red by its own word; every other is met.
    expect(result.results.filter((r) => r.status !== PASS).map((r) => r.line)).toEqual([LINES.both]);
    expect(ran).toEqual(['git rev-parse HEAD', 'ffprobe -version', 'npm run --silent build', 'node tools/hostcheck.mjs', 'npx vitest run', 'node tools/world.mjs', 'git rev-parse HEAD', 'npx vitest run tests/a.test.mjs', 'npx vitest run tests/a.test.mjs', 'npm run --silent build', 'git ls-files -z']);
    expect(result.notRun).toBeUndefined();
    expect(gateText(result)).toHaveLength(result.results.length + 1);
    // Without the red line the made phase is met and ends 0: what the flag must never give.
    const met = made(undefined, Object.values(LINES).filter((l) => l !== LINES.both));
    expect(met.result.pass).toBe(true);
    expect(met.result.exitCode).toBe(0);
    expect(gateText(met.result).slice(-1)[0]).toMatch(/The gate is met\.$/);
  });
});

describe('gate, --no-machine: every machine check reads not there, "not run", and none is started', () => {
  it('starts no machine check: neither the one that runs a command nor the one that reads git alone', () => {
    const { result, started, ran } = made(ON);
    // Each line of the gate was asked; a check that asked for a command ended there, and no machine check began.
    expect(started).toEqual(Object.keys(LINES));
    expect(started).not.toContain('past the build');
    expect(started).not.toContain('past the tests');
    expect(started).not.toContain('machine 1');
    expect(started).not.toContain('machine 2');
    expect(lineOf(result, 'machine check: the first of the test')).toEqual({ line: 'machine check: the first of the test', status: NOT_THERE, evidence: notRunMachine });
    expect(lineOf(result, 'machine check: the second of the test, which reads git alone')).toEqual({ line: 'machine check: the second of the test, which reads git alone', status: NOT_THERE, evidence: notRunMachine });
    expect(notRunMachine.startsWith('not run')).toBe(true);
    expect(ran).not.toContain('git ls-files -z');
  });

  it('no command starts at all where the lines of the gate ask for none', () => {
    const { result, ran, started } = made(ON, [LINES.plain, LINES.after]);
    expect(ran).toEqual([]);
    expect(started).toEqual(['plain', 'after']);
    expect(result.results.map((r) => r.status)).toEqual([PASS, PASS, NOT_THERE, NOT_THERE]);
  });

  it('no command starts but a read by git or ffprobe, whatever the lines of the gate ask for', () => {
    const { ran } = made(ON);
    expect(ran).toEqual(['git rev-parse HEAD', 'ffprobe -version', 'git rev-parse HEAD']);
    expect(NOT_RUN.reads).toEqual(['git', 'ffprobe']);
    expect(Object.isFrozen(NOT_RUN) && Object.isFrozen(NOT_RUN.reads)).toBe(true);
  });

  it('on every phase of the kit: each machine check not there and not run, in its place, and no command but those reads', () => {
    const phases = Object.keys(CHECKS).map(Number);
    expect(phases).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    for (const phase of phases) {
      const ctx = repo();
      const result = runGate(ctx, phase, ON);
      const lines = machineLines(phase);
      expect(lines.length, `phase ${phase}`).toBeGreaterThan(0);
      expect(result.results.slice(-lines.length), `phase ${phase}`).toEqual(lines.map((line) => ({ line, status: NOT_THERE, evidence: notRunMachine })));
      expect(ctx.ran.filter((r) => !/^(git|ffprobe) /.test(r)), `phase ${phase}`).toEqual([]);
      expect(result.results.some((r) => r.status === PASS && /^machine check/.test(r.line)), `phase ${phase}`).toBe(false);
      expect(result.pass, `phase ${phase}`).toBe(false);
      expect(result.exitCode, `phase ${phase}`).not.toBe(0);
      expect(result.notRun, `phase ${phase}`).toBe(true);
      const print = gateText(result);
      expect(print.join('\n'), `phase ${phase}`).not.toContain('The gate is met.');
      expect(print.slice(-2)[0], `phase ${phase}`).toMatch(/The gate is not met\.$/);
    }
  });

  it('on the kit\'s own lines: a line of phase 0, 2 or 6 that asks for a tool or for the tests is not run, and the command does not start', () => {
    const stopped = (phase) => { const ctx = repo(); return { ctx, lines: runGate(ctx, phase, ON).results.filter((r) => r.evidence.startsWith(`${NOT_RUN.words}: this line asks for `)) }; };
    const world = stopped(0);
    expect(world.lines.map((r) => [r.status, r.evidence])).toEqual([[NOT_THERE, notRunLine('node tools/world.mjs')]]);
    expect(world.lines[0].line).toMatch(/^`npm run world` green/);
    for (const phase of [2, 6]) {
      const green = stopped(phase);
      expect(green.lines.map((r) => [r.status, r.evidence]), `phase ${phase}`).toEqual([[NOT_THERE, notRunLine('npx vitest run')]]);
      expect(green.lines[0].line, `phase ${phase}`).toMatch(/tests, `determinism`/);
      expect(green.ctx.ran.filter((r) => /^(npx|node|npm) /.test(r)), `phase ${phase}`).toEqual([]);
      // Without the flag the same repo starts them: it is the flag that stopped them, not the repo.
      const off = repo();
      runGate(off, phase);
      expect(off.ran, `phase ${phase}`).toContain('npx vitest run');
      expect(off.ran, `phase ${phase}`).toContain('node tools/determinism.mjs');
    }
    expect(world.ctx.ran.filter((r) => /^(npx|node|npm) /.test(r))).toEqual([]);
    const off = repo();
    runGate(off, 0);
    expect(off.ran).toContain('node tools/world.mjs');
  });
});

describe('gate, --no-machine: a line of the gate that asks for a command is not run', () => {
  it('reads not there with the command it asked for: never met, and never told as a fail', () => {
    const { result } = made(ON);
    expect(lineOf(result, LINES.build)).toEqual({ line: LINES.build, status: NOT_THERE, evidence: notRunLine('npm run --silent build') });
  });

  it('is not let through where the check swallows the stop and would read met', () => {
    const { result } = made(ON);
    expect(lineOf(result, LINES.swallow)).toEqual({ line: LINES.swallow, status: NOT_THERE, evidence: notRunLine('node tools/hostcheck.mjs') });
    expect(result.results.some((r) => r.evidence === 'met, whatever came')).toBe(false);
  });

  it('does not start the tests: the line that asks for them is not run, by the command that would run them', () => {
    const { result, ran } = made(ON);
    expect(lineOf(result, LINES.tests)).toEqual({ line: LINES.tests, status: NOT_THERE, evidence: notRunLine('npx vitest run') });
    expect(ran.some((r) => r.startsWith('npx'))).toBe(false);
    // Without the flag the tests run once and the line is theirs.
    const off = made();
    expect(lineOf(off.result, LINES.tests).status).toBe(PASS);
    expect(off.ran.filter((r) => r === 'npx vitest run')).toHaveLength(1);
  });

  it('reads every clause of a line not there, each in its place, where one of them asked for a command', () => {
    const { result } = made(ON);
    const at = result.results.findIndex((r) => r.line === 'a clause of the tool');
    expect(result.results.slice(at, at + 2)).toEqual([
      { line: 'a clause of the tool', status: NOT_THERE, evidence: notRunLine('node tools/world.mjs') },
      { line: 'a clause that reads a file', status: NOT_THERE, evidence: notRunLine('node tools/world.mjs') },
    ]);
    expect(made().result.results.filter((r) => /^a clause /.test(r.line)).map((r) => [r.status, r.evidence])).toEqual([[PASS, 'ended 0'], [PASS, 'read']]);
  });

  it('hides no command behind a read: a line that reads git and asks for another command is not run, and names the command once', () => {
    const { result } = made(ON);
    expect(lineOf(result, LINES.both)).toEqual({ line: LINES.both, status: NOT_THERE, evidence: notRunLine('npx vitest run tests/a.test.mjs') });
  });

  it('answers a line that reads a file, the store of git or a film file as without the flag, and a line after a stopped one by itself', () => {
    const on = made(ON).result;
    const off = made().result;
    for (const line of [LINES.plain, LINES.git, LINES.probe, LINES.after]) {
      expect(lineOf(on, line), line).toEqual(lineOf(off, line));
      expect(lineOf(on, line).status, line).toBe(PASS);
    }
    expect(lineOf(on, LINES.git).evidence).toBe('git said: the answer of the test');
  });

  it('cuts a long command short in its words', () => {
    const long = `a line that runs ${'x'.repeat(10)}`;
    const ctx = repo([long]);
    CHECKS[MADE] = { gate: [{ match: /^a line that runs x+$/, run: (c) => ok(c.run('node', ['tools/a.mjs', '--words', 'w'.repeat(200)]).out) }], machine: [] };
    let result;
    try { result = runGate(ctx, MADE, ON); } finally { delete CHECKS[MADE]; }
    expect(result.results).toHaveLength(1);
    expect(result.results[0].status).toBe(NOT_THERE);
    expect(result.results[0].evidence).toContain(`\`node tools/a.mjs --words ${'w'.repeat(69 - 'node tools/a.mjs --words '.length)}…\``);
    // No machine check stands in this made table, nothing fails and nothing else is absent: the gate is not met all the same.
    expect(ctx.ran).toEqual([]);
  });
});

describe('gate, --no-machine: the print never reads met, and the command never ends 0', () => {
  it('is not met and ends not zero where every line and every machine check would be met', () => {
    const lines = [LINES.plain, LINES.git, LINES.after];
    const off = made(undefined, lines).result;
    expect(off.pass).toBe(true);
    expect(off.exitCode).toBe(0);
    const on = made(ON, lines).result;
    expect(on.pass).toBe(false);
    expect(on.exitCode).toBe(2);
    expect(on.failed).toBe(0);
    expect(on.absent).toBe(2);
    const print = gateText(on);
    expect(print).toHaveLength(on.results.length + 2);
    expect(print.slice(-2)).toEqual([
      `gate, phase ${MADE} (A made phase): 3 of 5 pass, 0 fail, 2 not there. The gate is not met.`,
      'The machine checks were not run (--no-machine): this print is a look at the other lines and can never read met.',
    ]);
    expect(print.join('\n')).not.toContain('The gate is met.');
    expect(print[3]).toBe(`not there  machine check: the first of the test: ${notRunMachine}`);
  });

  it('is not met even where the table holds no machine check and nothing fails or is absent', () => {
    const ctx = repo([LINES.plain]);
    CHECKS[MADE] = { gate: [{ match: /^a line that reads a file$/, run: () => ok('read') }], machine: [] };
    let on; let off;
    try { on = runGate(ctx, MADE, ON); off = runGate(ctx, MADE); } finally { delete CHECKS[MADE]; }
    expect([off.pass, off.exitCode, off.failed, off.absent]).toEqual([true, 0, 0, 0]);
    expect([on.pass, on.exitCode, on.failed, on.absent]).toEqual([false, 2, 0, 0]);
    expect(gateText(on).join('\n')).not.toContain('The gate is met.');
    expect(gateText(on).slice(-2)[0]).toMatch(/1 of 1 pass, 0 fail, 0 not there\. The gate is not met\.$/);
  });

  it('ends as the counts say, and never 0 under the flag', () => {
    expect(gateEnd({ failed: 0, absent: 0 })).toEqual({ pass: true, exitCode: 0 });
    expect(gateEnd({ failed: 0, absent: 0, notRun: false })).toEqual({ pass: true, exitCode: 0 });
    expect(gateEnd({ failed: 0, absent: 0, notRun: true })).toEqual({ pass: false, exitCode: 2 });
    expect(gateEnd({ failed: 0, absent: 3 })).toEqual({ pass: false, exitCode: 2 });
    expect(gateEnd({ failed: 0, absent: 3, notRun: true })).toEqual({ pass: false, exitCode: 2 });
    expect(gateEnd({ failed: 2, absent: 0 })).toEqual({ pass: false, exitCode: 1 });
    expect(gateEnd({ failed: 2, absent: 3 })).toEqual({ pass: false, exitCode: 1 });
    expect(gateEnd({ failed: 2, absent: 0, notRun: true })).toEqual({ pass: false, exitCode: 1 });
    for (const failed of [0, 1, 5]) for (const absent of [0, 1, 5]) expect(gateEnd({ failed, absent, notRun: true }).exitCode).not.toBe(0);
  });

  it('a red line stays red under the flag, and the command ends 1', () => {
    const lines = [LINES.plain, 'a line that is red by its own word'];
    const ctx = repo(lines);
    CHECKS[MADE] = { gate: [{ match: /^a line that reads a file$/, run: () => ok('read') }, { match: /red by its own word$/, run: () => ({ status: FAIL, evidence: 'red' }) }], machine: [{ line: 'machine check: of the test', run: () => ok('ran') }] };
    let on;
    try { on = runGate(ctx, MADE, ON); } finally { delete CHECKS[MADE]; }
    expect(on.results.map((r) => r.status)).toEqual([PASS, FAIL, NOT_THERE]);
    expect([on.pass, on.exitCode, on.failed, on.absent]).toEqual([false, 1, 1, 1]);
  });

  it('refuses a phase the kit does not have as without the flag, and starts nothing', () => {
    const ctx = repo();
    const on = runGate(ctx, MADE, ON);
    expect(on).toEqual(runGate(repo(), MADE));
    expect(on.exitCode).toBe(1);
    expect(ctx.ran).toEqual([]);
    expect(gateText(on).slice(-1)[0]).toBe(`gate, phase ${MADE}: 0 of 1 pass, 1 fail, 0 not there. The gate is not met.`);
  });

  it('keeps its lines under a name of their own, never under the name of a whole gate\'s lines', () => {
    expect(keptGateName(7)).toBe('phase-7');
    expect(keptGateName(7, false)).toBe('phase-7');
    expect(keptGateName(7, true)).toBe('phase-7-not-run');
    expect(keptGateName('0', true)).toBe('phase-0-not-run');
    for (const phase of [0, 5, 7]) expect(keptGateName(phase, true)).not.toBe(keptGateName(phase));
  });

  it('the command reads the flag by its one name, runs the gate with it and keeps the lines under that name', () => {
    const tool = readFileSync(rootPath('tools', 'gate.mjs'), 'utf8');
    expect(NOT_RUN.flag).toBe('no-machine');
    expect(NOT_RUN.words).toBe('not run');
    expect(tool).toContain('const notRun = flags[NOT_RUN.flag] !== undefined;');
    expect(tool).toContain('const kept = keptGateName(phase, notRun);');
    expect(tool).toContain('runGate(ctx, phase, { notRun })');
    expect(tool).toContain('process.exit(result.exitCode);');
    // The lines are kept nowhere under a name typed here: every kept file of the command takes the one name.
    expect(tool.match(/phase-\$\{phase\}/g)).toBeNull();
    expect(tool.match(/\$\{kept\}/g)).toHaveLength(3);
  });
});
