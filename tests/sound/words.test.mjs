// A word the tool does not know (the lead, Dec 11, 2026, 6:49 PM MT: "the tool exits on any word it does not know,
// with a test"; the deputy's note n4225). What happened: `node pipeline/sound/sound.mjs --help` was passed over as
// no flag at all, and the tool ran its plain dry run of "all". Now `npm run sound`, given a flag or a word it does
// not know, says which word and the words it knows, exits with a code that is not 0, and does nothing else.
//
// Each line is started as it is started by hand, in this repo, in a child that has two things laid before it:
// the trap of tests/sound/no-network.test.mjs (./no-network-trap.cjs: every way to an address throws and is written
// down; every program asked for is written down), and a watch of this file's own, written in a scratch folder,
// that writes down every file the child reads whole. So "it did nothing else" is counted, not read off the words:
// no program started, no address asked for, and the ledger, the config and the sound list not read. The control is
// a line the tool knows, in the same child: there the same watch sees the ledger read and the plan is printed.
// No call, no credit, no network: the credential is taken out of the child, and nothing here writes in the repo.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';
import { FIXES } from '../../pipeline/sound/lib/fix.mjs';
import { LEDGER_PATH, WORDS, callsOf, notKnownLines, wordsNotKnown } from '../../pipeline/sound/sound.mjs';
import { config, cues, prompts, workDir } from './helpers.mjs';
import { FETCH_NOT_HELD, fetchLine } from '../../pipeline/sound/lib/code.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TRAP = join(HERE, 'no-network-trap.cjs');
const SOUND_MJS = rootPath('pipeline', 'sound', 'sound.mjs');
const PLACING_MJS = rootPath('pipeline', 'sound', 'placing.mjs');

// The watch: every file the child reads whole, by its path, one JSON object a line, in the trap's own log.
const WATCH = [
  "'use strict';",
  "const fs = require('node:fs');",
  "const { syncBuiltinESMExports } = require('node:module');",
  'const real = fs.readFileSync;',
  'fs.readFileSync = function watched(path, ...rest) {',
  "  fs.appendFileSync(process.env.NO_NETWORK_LOG, `${JSON.stringify({ kind: 'read', path: String(path) })}\\n`);",
  '  return real.call(this, path, ...rest);',
  '};',
  'syncBuiltinESMExports();',
  '',
].join('\n');

/** The tool, started in this repo with these words, behind the trap and the watch. */
function started(words) {
  const dir = workDir();
  const log = join(dir, 'trap-log.jsonl');
  const watch = join(dir, 'watch.cjs');
  writeFileSync(watch, WATCH);
  const env = { ...process.env, NO_NETWORK_LOG: log, GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0' };
  delete env.SOUND_CREDENTIAL;
  delete env.NODE_OPTIONS;
  const run = spawnSync(process.execPath, ['--require', TRAP, '--require', watch, SOUND_MJS, ...words], { cwd: rootPath(), env, encoding: 'utf8' });
  const entries = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  return {
    status: run.status, stdout: String(run.stdout), stderr: String(run.stderr), entries,
    network: entries.filter((e) => e.kind === 'network'),
    spawns: entries.filter((e) => e.kind === 'spawn'),
    reads: entries.filter((e) => e.kind === 'read').map((e) => e.path),
  };
}

// A line of a plan, of the dry run or of the two lines of the placing: none is made for a word that is not known.
const PLAN_LINE = /DRY RUN|planned credits|text as it would be sent|The ledger's running total|would be placed|would be packed|PLACEHOLDERS|weighed: /;
const KNOWN_FLAGS = Object.keys(WORDS).map((name) => `--${name}`);

/** The tool stopped on `stranger` and did nothing else. */
function expectStoppedOn(run, stranger) {
  expect(run.stderr).toBe('');
  expect(run.status).not.toBe(0);
  expect(run.status).toBe(2);
  const lines = run.stdout.trimEnd().split('\n');
  // Two lines and no more: what was not done, and the word with the words the tool knows.
  expect(lines).toHaveLength(2);
  expect(lines[0]).toBe('no call was made; nothing was charged; no plan was made and nothing was read for one');
  expect(lines[1].startsWith(`STOPPED: npm run sound does not know "${stranger}". It did nothing. The words it knows: `)).toBe(true);
  for (const flag of KNOWN_FLAGS) expect(lines[1], flag).toContain(flag);
  expect(run.stdout).not.toMatch(PLAN_LINE);
  // Nothing else: the trap was laid, no address was asked for, no program was started, and no file of a plan was read.
  expect(run.entries[0]).toEqual({ kind: 'trap', laid: true, credential: 'unset' });
  expect(run.network).toEqual([]);
  expect(run.spawns).toEqual([]);
  expect(run.reads.filter((p) => !p.includes('/node_modules/') && !p.startsWith('node:'))).toEqual([]);
}

describe('npm run sound, given a word it does not know', () => {
  it('an unknown flag: it exits with a code that is not 0, says the word and the words it knows, and makes no plan line', () => {
    expectStoppedOn(started(['--help']), '--help');
    expectStoppedOn(started(['--version']), '--version');
    // A flag it does not know beside flags it knows stops it as well: the line it knows is not run.
    expectStoppedOn(started(['--place', '--force']), '--force');
    expectStoppedOn(started(['--pack', '--placeholders', '--now']), '--now');
  });

  it('an unknown plain word: it exits with a code that is not 0, says the word and the words it knows, and makes no plan line', () => {
    expectStoppedOn(started(['help']), 'help');
    expectStoppedOn(started(['-h']), '-h');
    // A word of the dry run with no `--dry-run` before it is a plain word: the tool takes none.
    expectStoppedOn(started(['all']), 'all');
    // A word after a flag that stands alone belongs to no flag.
    expectStoppedOn(started(['--place', 'now']), 'now');
    expectStoppedOn(started(['--pack=all']), 'all');
  });

  it.each([
    ['--plcae', ['--plcae'], '--plcae'],
    ['--place --wirte', ['--place', '--wirte'], '--wirte'],
    ['--pack --placeholder', ['--pack', '--placeholder'], '--placeholder'],
    ['--pack --placeholders --wiegh', ['--pack', '--placeholders', '--wiegh'], '--wiegh'],
    ['--dryrun all', ['--dryrun', 'all'], '--dryrun'],
    ['--dry-run alll', ['--dry-run', 'alll'], 'alll'],
    ['--dry-run=modle', ['--dry-run=modle'], 'modle'],
    ['--buy prise', ['--buy', 'prise'], 'prise'],
    ['--fix T01.1 --do up,dwon', ['--fix', 'T01.1', '--do', 'up,dwon'], 'dwon'],
    ['--check a.wav --type lop', ['--check', 'a.wav', '--type', 'lop'], 'lop'],
  ])('a known word misspelt, %s: it exits with a code that is not 0, says the word, and makes no plan line', (_name, words, stranger) => {
    expectStoppedOn(started(words), stranger);
  });

  it('the control: behind the same trap and watch, a line the tool knows reads the ledger and prints its plan', () => {
    const run = started(['--dry-run', 'price']);
    expect(run.stderr).toBe('');
    expect(run.status).toBe(0);
    expect(run.stdout.split('\n')[0]).toContain('DRY RUN of "price": no call is made, nothing is charged, no row is written.');
    expect(run.stdout).toMatch(PLAN_LINE);
    expect(run.stdout).not.toContain('does not know');
    expect(run.reads).toContain(rootPath(LEDGER_PATH));
    expect(run.network).toEqual([]);
    // With no word at all it is the dry run of all, as it was.
    const plain = started([]);
    expect(plain.status).toBe(0);
    expect(plain.stdout.split('\n')[0]).toContain('DRY RUN of "all": no call is made, nothing is charged, no row is written.');
    expect(plain.reads).toContain(rootPath(LEDGER_PATH));
  });
});

describe('the words the tool knows', () => {
  // Every line that runs today, by its words (the head of pipeline/sound/sound.mjs): none of them is a stranger.
  const TODAY = [
    [],
    ['--dry-run'],
    ...WORDS['dry-run'].map((kind) => ['--dry-run', kind]),
    ['--dry-run=all'],
    ['--prompts'],
    ['--format'],
    ['--account'],
    ['--check', 'out/work/sound/a.wav', '--type', 'shot'],
    ['--check', 'out/work/sound/a.wav', '--type', 'loop', '--seconds', '12', '--clip'],
    ...WORDS.buy.map((kind) => ['--buy', kind]),
    ['--fix', 'T01.1', '--do', 'up'],
    ['--fix', 'T01.1', '--do', 'down,trim', '--from', '0.5', '--to', '2', '--try'],
    ['--fix', 'T01.1', '--do', 'join', '--crossfade', '0.25', '--with', 'T02.1'],
    ['--fix', 'T01.1', '--do', 'up, down'],
    ['--cause', 'T01.1', '--words', 'one line of the cause, with words such as all and help in it', '--try'],
    ['--pack'],
    ['--pack', '--write'],
    ['--place'],
    ['--place', '--write'],
    ['--pack', '--placeholders'],
    ['--pack', '--placeholders', '--write'],
    ['--pack', '--placeholders', '--weigh'],
  ];

  it.each(TODAY.map((words) => [words.join(' ') || '(no word)', words]))('npm run sound -- %s: every word of it is known, and the tool goes on as before', (_name, words) => {
    expect(wordsNotKnown(words)).toEqual([]);
  });

  it('names every stranger of a line once, in the order the line is read: plain words, then flags and their words', () => {
    expect(wordsNotKnown(['--help'])).toEqual(['--help']);
    expect(wordsNotKnown(['help', '--place', '--help', 'me', '--dry-run', 'alll', 'help'])).toEqual(['help', '--help', 'alll']);
    expect(wordsNotKnown(['--place', 'now', '--write=yes', '--weigh='])).toEqual(['now', 'yes', '--weigh=']);
    expect(wordsNotKnown(['--do', 'up,dwon,trim,jion'])).toEqual(['dwon', 'jion']);
    expect(wordsNotKnown(['--'])).toEqual(['--']);
    // A word of the caller's own is not weighed: a file, a take, a number, a line.
    expect(wordsNotKnown(['--check', 'help', '--seconds', 'all', '--fix', '--do'])).toEqual([]);
    // It reads the line and nothing else, and leaves the line as it was.
    const line = Object.freeze(['--place', '--wirte']);
    expect(wordsNotKnown(line)).toEqual(['--wirte']);
    const said = notKnownLines(['--wirte', 'now']);
    expect(said).toHaveLength(2);
    expect(said[1]).toContain('does not know "--wirte", "now". It did nothing.');
    expect(said.join('\n')).not.toMatch(PLAN_LINE);
  });

  it('are the flags the code reads and no other, and the words of a list are the words the code takes', () => {
    const soundText = readFileSync(SOUND_MJS, 'utf8');
    const read = new Set();
    for (const text of [soundText, readFileSync(PLACING_MJS, 'utf8')]) {
      for (const m of text.matchAll(/\bflags\.([A-Za-z]+)\b|\bflags\['([a-z-]+)'\]/g)) read.add(m[1] ?? m[2]);
    }
    expect([...read].sort()).toEqual(Object.keys(WORDS).sort());
    expect(Object.keys(WORDS)).toHaveLength(23);
    // Every flag the head of the file shows is one the tool knows.
    const head = soundText.slice(0, soundText.indexOf('\nimport '));
    const shown = new Set([...head.matchAll(/(?<![\w`-])--([a-z][a-z-]*)/g)].map((m) => m[1]));
    for (const name of shown) expect(Object.keys(WORDS), `--${name}`).toContain(name);
    for (const name of ['place', 'pack', 'placeholders', 'write', 'weigh', 'dry-run']) expect([...shown], name).toContain(name);
    // The lists: the kinds of call, `all` for the dry run alone, the four fixes, the two types of a check.
    expect(WORDS.buy).toEqual(['price', 'model', 'bracket', 'list']);
    expect(WORDS['dry-run']).toEqual([...WORDS.buy, 'all']);
    for (const kind of WORDS['dry-run']) expect(Array.isArray(callsOf(kind, config, cues, prompts)), kind).toBe(true);
    expect(() => callsOf('alll', config, cues, prompts)).toThrow('no kind of call is named "alll"');
    expect(WORDS.do).toEqual(FIXES);
    expect(WORDS.type).toEqual(['shot', 'loop']);
    // The flags of the two lines of the placing stand alone: a word after one is a stranger.
    for (const name of ['place', 'pack', 'placeholders', 'write', 'weigh']) expect(WORDS[name], name).toBe(null);
    expect(Object.isFrozen(WORDS)).toBe(true);
  });

  it('are asked first: main stops on a stranger before it reads the config, and hands the two lines of the placing on as it did', () => {
    const soundText = readFileSync(SOUND_MJS, 'utf8');
    const main = soundText.slice(soundText.indexOf('\nasync function main() {'));
    const order = [
      'const strangers = wordsNotKnown(process.argv.slice(2));',
      'if (strangers.length) {',
      'process.exitCode = 2;',
      'const { flags } = readFlags();',
      'const config = readConfig();',
      'const cues = readCues();',
      'const prompts = readPrompts();',
      'if (flags.place) { process.exitCode = placeCommand(flags, config, cues).exitCode; return undefined; }',
      'if (flags.pack) { process.exitCode = packCommand(flags, config, cues).exitCode; return undefined; }',
      "const kind = flags['dry-run'] === undefined || flags['dry-run'] === true ? 'all' : String(flags['dry-run']);",
    ];
    const at = order.map((line) => main.indexOf(line));
    for (const [i, where] of at.entries()) expect(where, order[i]).toBeGreaterThan(-1);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    // One asking and one place where it stops; the file that holds the two lines of the placing has none of its own.
    expect([...soundText.matchAll(/wordsNotKnown\(process\.argv\.slice\(2\)\)/g)]).toHaveLength(1);
    expect(readFileSync(PLACING_MJS, 'utf8')).not.toContain('process.argv');
  });
});

// Where the tool fetches (the lead, Dec 11, 2026, 7:37 PM MT: "Fetched goes on the end list; until mended the tool
// says that promise is not held"; the deputy's note n4250). The line is started as it is started by hand, behind the
// same trap: a mend that is no trial asks first whether the sound code is the branch's, and that asks a fetch of
// this repo. The tool says the line; the trap writes the fetch down and does not start it; the tool stops there.
// tests/sound/promises.test.mjs holds that no fetch in the sound code stands without the line before it.
describe('npm run sound, where it fetches', () => {
  const take = callsOf('all', config, cues, prompts)[0].take;

  it('a mend that is no trial says, where it fetches this repo, that what the fetch brings is not bound to the allow list: that promise is not held', () => {
    const run = started(['--fix', take, '--do', 'trim']);
    expect(run.stderr).toBe('');
    expect(run.status).toBe(2);
    const lines = run.stdout.trimEnd().split('\n');
    // The first line said, once, in these words.
    expect(lines[0]).toBe(fetchLine('this repo'));
    expect(lines[0]).toBe(`FETCHING from this repo: ${FETCH_NOT_HELD}`);
    expect(lines[0]).toContain('is not bound to the allow list: that promise is not held; what is fetched is never placed or packed unless the list names it');
    expect(lines.filter((l) => l.includes('that promise is not held'))).toHaveLength(1);
    // The one fetch it asked for is the one program it asked for, and the trap did not start it: nothing was reached.
    expect(run.entries[0]).toEqual({ kind: 'trap', laid: true, credential: 'unset' });
    expect(run.network).toEqual([]);
    expect(run.spawns).toEqual([{ kind: 'spawn', by: 'spawnSync', command: 'git', args: ['fetch', 'origin'], started: false }]);
    expect(lines.slice(1)).toHaveLength(2);
    expect(lines[1]).toBe('no call was made; nothing was charged');
    expect(lines[2]).toContain('STOPPED: ');
    expect(lines[2]).toContain('the fetch of this repo failed');
  });

  it.each([
    ['--place'],
    ['--pack --placeholders --weigh'],
    ['--dry-run price'],
  ])('a line that fetches nothing does not say it: %s', (line) => {
    const run = started(line.split(' '));
    expect(run.stdout).not.toContain('FETCHING');
    expect(run.stdout).not.toContain('that promise is not held');
    expect(run.spawns.filter((e) => e.command === 'git' && e.args.includes('fetch'))).toEqual([]);
    expect(run.network).toEqual([]);
  });
});
