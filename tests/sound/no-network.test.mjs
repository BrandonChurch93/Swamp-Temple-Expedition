// The placing code makes no network call (the lead, Dec 11, 2026, 11:52 AM MT, as the deputy's note n4180 brought
// it: "A test asserts the placing code makes no network call."; the deputy's note n4182: both lines "run with no
// network at all").
//
// Four ways, each on its own: (1) by reading: the file of the two lines (pipeline/sound/placing.mjs) and every file
// it loads name no module that opens an address, call nothing that does, hold no fetch and no word of git that
// reaches out, and start three programs: git with three words that ask of the tree on this machine, ffmpeg and
// ffprobe; the files that fetch (sound.mjs, lib/code.mjs) and the one that calls the service are not among them;
// (2) by running: both commands, dry and with --write, in a child process in which every way to open an address
// throws and is written down, and every program started is written down; (3) the same run where no network is
// (`unshare -rn`: a network namespace with no interface that is up) gives the same result, byte for byte (the lead,
// 12:35 PM MT, as note n4191 brought it: "no network at all"); (4) the two lines of `npm run sound` themselves,
// started the same way in this repo. A control shows that the trap traps. The trap starts no git that reaches out,
// whatever the code under test asks (./no-network-trap.cjs). Every sound is a tone made by sums; no file of the
// private sound repo is written; no call, no clock.
//
// The whole file is run with no network as well: `env -u SOUND_CREDENTIAL unshare -rn npm test -- <this file>`.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';
import { fileDir, workDir } from './helpers.mjs';
import { FIVE, filesOf, git, placeWorld } from './place-world.mjs';
import { SOUND_CODE } from '../../pipeline/sound/lib/code.mjs';
import { LOCAL_GIT, SOUND_CODE_FOLDER } from '../../pipeline/sound/lib/onmain.mjs';
import * as placing from '../../pipeline/sound/placing.mjs';
import * as sound from '../../pipeline/sound/sound.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TRAP = join(HERE, 'no-network-trap.cjs');
const RUN = join(HERE, 'no-network-run.mjs');

// The modules a file of the placing may name: files of the repo beside it, and these of node. None opens an address.
const NODE_MODULES_ALLOWED = ['node:child_process', 'node:crypto', 'node:fs', 'node:os', 'node:path', 'node:url'];
// The root: the file of the place line and the pack line. Everything they can run is in it or in a file it loads.
const PLACING_MJS = 'pipeline/sound/placing.mjs';
const ROOTS = [PLACING_MJS];
const LOADED_BY_IT = ['pipeline/sound/lib/place.mjs', 'pipeline/sound/lib/pack.mjs', 'pipeline/sound/lib/onmain.mjs'];
const CALLS_THE_SERVICE = 'pipeline/sound/lib/service.mjs';
// The question of a paid call and of a fix, which fetches first: no file of the placing loads it.
const FETCHES_FIRST = 'pipeline/sound/lib/code.mjs';
const SOUND_MJS = 'pipeline/sound/sound.mjs';

/** Every file a root loads, by the import lines of each, with the modules they name that are no file of the repo. */
function closure(roots) {
  const files = new Map();
  const outside = new Set();
  const visit = (path) => {
    if (files.has(path)) return;
    const text = readFileSync(rootPath(path), 'utf8');
    files.set(path, text);
    for (const m of text.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+['"]([^'"]+)['"]|(?:^|\n)\s*import\s+['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)|\brequire\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      const name = m[1] ?? m[2] ?? m[3] ?? m[4];
      if (name.startsWith('.')) visit(join(dirname(path), name)); else outside.add(name);
    }
  };
  roots.forEach(visit);
  return { files, outside: [...outside].sort() };
}

/** One child process with the trap in front of it. Answers its exit code, what it printed and the trap's log. */
function trapped(args, { cwd = rootPath(), noNet = false } = {}) {
  const log = join(workDir(), 'trap-log.jsonl');
  // A second bar beside the trap: a git this child starts, were one to slip by, may speak to folders of this machine alone.
  const env = { ...process.env, NO_NETWORK_LOG: log, GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0' };
  delete env.SOUND_CREDENTIAL;
  delete env.NODE_OPTIONS;
  // `noNet`: the child in a network namespace of its own, which holds one loopback that is down and nothing else.
  const run = noNet
    ? spawnSync('unshare', ['-rn', process.execPath, '--require', TRAP, ...args], { cwd, env, encoding: 'utf8' })
    : spawnSync(process.execPath, ['--require', TRAP, ...args], { cwd, env, encoding: 'utf8' });
  const entries = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  return { status: run.status, stdout: String(run.stdout), stderr: String(run.stderr), entries, network: entries.filter((e) => e.kind === 'network'), spawns: entries.filter((e) => e.kind === 'spawn') };
}

// What a program started by the placing may be, and what no argument of it may be.
const PROGRAMS = ['git', 'ffmpeg', 'ffprobe'];
const GIT_REACHES_OUT = ['fetch', 'pull', 'push', 'clone', 'ls-remote', 'remote', 'submodule', 'archive', 'bundle', 'request-pull', 'send-email', 'credential'];
const AN_ADDRESS = /:\/\/|^[\w.-]+@[\w.-]+:/;
function expectLocalOnly(run) {
  expect(run.entries[0]).toEqual({ kind: 'trap', laid: true, credential: 'unset' });
  expect(run.network).toEqual([]);
  for (const s of run.spawns) {
    expect(PROGRAMS).toContain(s.command);
    for (const arg of s.args) expect(arg, `${s.command} ${s.args.join(' ')}`).not.toMatch(AN_ADDRESS);
    if (s.command === 'git') for (const word of GIT_REACHES_OUT) expect(s.args, `git ${s.args.join(' ')}`).not.toContain(word);
    // Each was started: the trap starts only what is on its short list, and holds back and marks the rest.
    expect(s.by).toBe('spawnSync');
    expect(s, `${s.command} ${s.args.join(' ')}`).not.toHaveProperty('started');
  }
}

// The small repo, built once for the file's tests in a folder that stands until they have ended (the deputy's note
// n4208 of Dec 11, 2026). It is handed to no test: each world has a copy of it, with a remote of its own folder.
let codeBuilt = null;
function codeOf(allowText) {
  if (codeBuilt !== null && codeBuilt.allowText === allowText && existsSync(join(codeBuilt.codeRepo, '.git'))) return codeBuilt;
  const dir = fileDir();
  const codeRepo = join(dir, 'code-repo');
  const w = { dir, allowText };
  mkdirSync(join(codeRepo, 'pipeline', 'sound'), { recursive: true });
  mkdirSync(join(codeRepo, 'audio'), { recursive: true });
  writeFileSync(join(codeRepo, 'pipeline', 'sound', 'code.mjs'), '// the sound code of the test\n');
  writeFileSync(join(codeRepo, 'audio', 'ALLOW-LIST.csv'), w.allowText);
  git(codeRepo, 'init', '-q', '-b', 'main');
  git(codeRepo, 'add', '-A');
  git(codeRepo, 'commit', '-q', '-m', 'the code of the test');
  git(codeRepo, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  // A remote that is a folder of this machine that is not there: a fetch, were one started, would reach nothing.
  git(codeRepo, 'remote', 'add', 'origin', join(w.dir, 'no-such-remote.git'));
  codeBuilt = { dir, codeRepo, allowText };
  return codeBuilt;
}

/** A world of the test written down for the child, and a small repo whose `origin/main` is its own head. */
function laidOut() {
  const w = placeWorld();
  const codeRepo = join(w.dir, 'code-repo');
  const built = codeOf(w.allowText);
  cpSync(built.codeRepo, codeRepo, { recursive: true });
  const configPath = join(codeRepo, '.git', 'config');
  const was = `url = ${join(built.dir, 'no-such-remote.git')}\n`;
  const text = readFileSync(configPath, 'utf8');
  if (!text.includes(was)) throw new Error('origin of the small repo is not the folder that was written');
  writeFileSync(configPath, text.split(was).join(`url = ${join(w.dir, 'no-such-remote.git')}\n`));
  const records = Object.fromEntries(w.cues.cues.map((c) => [c.id, w.recordOf(c.id)]).filter(([, text]) => text !== null));
  const worldPath = join(w.dir, 'world.json');
  writeFileSync(worldPath, JSON.stringify({ privateDir: w.privateDir, indexPath: w.indexPath, allowText: w.allowText, rows: w.rows, cues: w.cues, records, codeRepo, config: {} }));
  return { w, worldPath, codeRepo };
}

describe('the placing code makes no network call', () => {
  it('by reading: the files it loads name no module that opens an address, and call nothing that does', () => {
    const { files, outside } = closure(ROOTS);
    for (const path of [...ROOTS, ...LOADED_BY_IT]) expect([...files.keys()]).toContain(path);
    for (const name of outside) expect(NODE_MODULES_ALLOWED, `a file of the placing loads ${name}`).toContain(name);
    // The one file of the sound code that calls the service is not among them.
    expect(existsSync(rootPath(CALLS_THE_SERVICE))).toBe(true);
    expect([...files.keys()]).not.toContain(CALLS_THE_SERVICE);
    // Nor is the file whose question fetches first; it stands, and it does fetch.
    expect(readFileSync(rootPath(FETCHES_FIRST), 'utf8')).toContain("git(root, ['fetch', 'origin'])");
    expect([...files.keys()]).not.toContain(FETCHES_FIRST);
    expect([...files.keys()]).not.toContain(SOUND_MJS);
    for (const [path, text] of files) {
      const code = text.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
      expect(code, path).not.toMatch(/\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bimport\s*\(/);
      expect(code, path).not.toMatch(/https?:\/\//);
    }
    // The programs it names to start are git, ffmpeg and ffprobe, and nothing else.
    const started = [...files.values()].flatMap((text) => [...text.matchAll(/\bspawnSync\(\s*'([^']+)'/g)].map((m) => m[1]));
    expect([...new Set(started)].sort()).toEqual(['ffmpeg', 'ffprobe', 'git']);
    const viaGit = [...files.values()].flatMap((text) => [...text.matchAll(/\bspawnSync\(\s*([a-zA-Z_]\w*)\s*,/g)].map((m) => m[1]));
    expect(viaGit).toEqual([]);
  });

  it('no fetch stands in the place line or the pack line, behind a switch or otherwise', () => {
    // The files they load: no word of git that reaches out is written in any line of code, in quotes of any kind.
    const { files } = closure(ROOTS);
    for (const [path, text] of files) {
      const code = text.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
      for (const word of GIT_REACHES_OUT) expect(code, `${path} names git ${word}`).not.toMatch(new RegExp(`['"\`]${word}['"\`]`));
      expect(code, path).not.toMatch(/\bfetch\b/);
    }
    // The question they ask hands git one of three words, and its own helper starts no other.
    expect(LOCAL_GIT).toEqual(['rev-parse', 'diff', 'status']);
    expect(Object.isFrozen(LOCAL_GIT)).toBe(true);
    const onmain = files.get('pipeline/sound/lib/onmain.mjs');
    expect(onmain).toContain("if (!LOCAL_GIT.includes(args[0])) throw new Error(");
    const asked = [...onmain.matchAll(/\bgit\(root, \['([^']+)'/g)].map((m) => m[1]);
    expect(asked).toEqual(['rev-parse', 'diff', 'status']);
    // Every start of git in every file the lines load: through that helper, or `rev-parse` of the private tree.
    const starts = [...files].flatMap(([path, text]) => [...text.matchAll(/\bspawnSync\(\s*'git'\s*,\s*([^\n]*)/g)].map((m) => `${path}: ${m[1].slice(0, 44)}`));
    expect(starts.sort()).toEqual([
      'pipeline/sound/lib/onmain.mjs: args, { cwd, encoding: \'utf8\' });',
      "pipeline/sound/lib/place.mjs: ['-C', dir, 'rev-parse', '--verify', 'HEAD']",
    ]);
    expect(SOUND_CODE_FOLDER).toBe(SOUND_CODE);
    // The two lines and their question are written in placing.mjs and nowhere else; sound.mjs loads them from it
    // and hands `--place` and `--pack` to them. So what the lines can start is what the files above can start.
    const soundText = readFileSync(rootPath(SOUND_MJS), 'utf8');
    const placingText = files.get(PLACING_MJS);
    for (const name of ['placeCommand', 'packCommand', 'placingOnMain']) {
      expect([...placingText.matchAll(new RegExp(`\\nexport function ${name}\\(`, 'g'))].length, name).toBe(1);
      expect(soundText, name).not.toMatch(new RegExp(`function\\s+${name}\\b|(const|let|var)\\s+${name}\\b`));
      expect(sound[name], name).toBe(placing[name]);
      expect(typeof placing[name], name).toBe('function');
    }
    expect(soundText).toContain("import { LEDGER_PATH, packCommand, placeCommand, placingOnMain } from './placing.mjs';");
    expect(soundText).toContain('if (flags.place) { process.exitCode = placeCommand(flags, config, cues).exitCode; return undefined; }');
    expect(soundText).toContain('if (flags.pack) { process.exitCode = packCommand(flags, config, cues).exitCode; return undefined; }');
    // No switch for a fetch stands anywhere, and the file whose question fetches first has none either.
    for (const text of [soundText, ...files.values()]) expect(text).not.toMatch(/fetch:\s*(false|true)|fetch\s*=\s*(false|true)/);
    expect(readFileSync(rootPath(FETCHES_FIRST), 'utf8')).not.toMatch(/fetch\s*=|fetch:\s*(false|true)/);
    // Every fetch that sound.mjs holds is of the paths that buy and mend, and there are three: a fourth is a change.
    expect([...soundText.matchAll(/\['fetch', 'origin'\]/g)].length).toBe(3);
  });

  it('by running: both commands, dry and with --write, ask nothing of the network and start only git, ffmpeg and ffprobe on files', () => {
    const { w, worldPath } = laidOut();
    const sourceBefore = filesOf(w.sourceDir);
    const run = trapped([RUN, 'both', worldPath]);
    expect(run.stderr).toBe('');
    expect(run.status).toBe(0);
    const said = JSON.parse(run.stdout.trim().split('\n').at(-1));
    expect(said.codes).toEqual([0, 0, 0, 0]);
    expect(said.code).toEqual({ ok: true, why: '' });
    expect(said.list).toEqual({ ok: true, why: '' });
    expect(said.own).toBe(true);
    expect(said.last).toBe('The index is written: audio/packs.json.');
    expectLocalOnly(run);
    // The small repo is this world's own copy, and its remote a folder of this world that is not there (note n4208).
    expect(readFileSync(join(w.dir, 'code-repo', '.git', 'config'), 'utf8')).toContain(`url = ${join(w.dir, 'no-such-remote.git')}\n`);
    expect(existsSync(join(w.dir, 'no-such-remote.git'))).toBe(false);
    // It did its work: the copies, the stamp, the pack and the index are there, and the takes as bought as they were.
    expect(existsSync(join(w.shipDir, 'PLACED.json'))).toBe(true);
    expect(existsSync(join(w.packsDir, 'pack-01.flac'))).toBe(true);
    expect(JSON.parse(readFileSync(w.indexPath, 'utf8')).packs[0].sounds.length).toBe(FIVE.length - 1);
    expect(filesOf(w.sourceDir)).toEqual(sourceBefore);
    // What it started: git to read the head of the tree and to set the code against main, the encoder and the decoder.
    expect(run.spawns.some((s) => s.command === 'git' && s.args.includes('rev-parse'))).toBe(true);
    expect(run.spawns.some((s) => s.command === 'ffmpeg')).toBe(true);
    expect(new Set(run.spawns.map((s) => s.command))).toEqual(new Set(PROGRAMS));
  });

  it('where no network is (unshare -rn), both commands give the same result, byte for byte', () => {
    // The lead, 12:35 PM MT, Dec 11, 2026, as note n4191 brought it: "no network at all". The same run twice, on two
    // worlds laid out alike: once as above, once in a network namespace with no interface that is up.
    const withNet = laidOut();
    const without = laidOut();
    const a = trapped([RUN, 'both', withNet.worldPath]);
    const b = trapped([RUN, 'both', without.worldPath], { noNet: true });
    expect(b.stderr, 'this test needs `unshare -rn` on the machine; it is not run another way').toBe('');
    expect([a.status, b.status]).toEqual([0, 0]);
    const saidA = JSON.parse(a.stdout.trim().split('\n').at(-1));
    const saidB = JSON.parse(b.stdout.trim().split('\n').at(-1));
    // The child says which interfaces it has that are up: none where no network is. (The first run has some on a
    // machine with a network, and none where the whole test file is itself run under unshare -rn.)
    expect(saidB.interfaces).toEqual([]);
    expect({ ...saidB, interfaces: null }).toEqual({ ...saidA, interfaces: null });
    expect(saidB.codes).toEqual([0, 0, 0, 0]);
    expectLocalOnly(a);
    expectLocalOnly(b);
    // The same files with the same sums in the private tree (the copies, the stamp, the pack), and the same index.
    expect(filesOf(without.w.privateDir)).toEqual(filesOf(withNet.w.privateDir));
    expect(filesOf(without.w.privateDir).some((f) => f.startsWith('packs/pack-01.flac '))).toBe(true);
    expect(readFileSync(without.w.indexPath, 'utf8')).toBe(readFileSync(withNet.w.indexPath, 'utf8'));
    // And the same programs with the same words, the folders of the two worlds apart.
    const words = (run, w) => run.spawns.map((s) => [s.command, ...s.args].join(' ').split(w.dir).join('<world>').replace(/sound-(test|pack)-\w+/g, 'sound-$1-x'));
    expect(words(b, without.w)).toEqual(words(a, withNet.w));
  });

  it('the control: in the same trap, a line that asks for the network is thrown out and written down, and no program that could reach out is started', () => {
    const { worldPath } = laidOut();
    const run = trapped([RUN, 'probe', worldPath]);
    expect(run.status).toBe(0);
    const said = JSON.parse(run.stdout.trim().split('\n').at(-1));
    expect(said.tried.map((t) => t.name)).toEqual(['fetch', 'net.connect', 'new net.Socket().connect', 'http.get', 'https.request', 'dns.lookup', 'execSync', 'spawn', 'execFileSync']);
    for (const t of said.tried) expect(t, t.name).toMatchObject({ threw: true, words: expect.stringContaining('no network in this test') });
    expect(run.network.map((e) => e.what)).toEqual(['fetch', 'net.connect', 'net.Socket#connect', 'http.get', 'https.request', 'dns.lookup']);
    // The question as a paid call asks it fetches, and the log has the fetch: the placing's question has none (above).
    // The trap did not start it: a git that reaches out is written down and answered as one that failed.
    expect(run.spawns.filter((s) => s.by === 'spawnSync' && s.command === 'git' && s.args.includes('fetch'))).toEqual([{ kind: 'spawn', by: 'spawnSync', command: 'git', args: ['fetch', 'origin'], started: false }]);
    // Programs asked for on purpose: curl, a git that reaches out by its word or by an address among its words, an
    // ffmpeg and an ffprobe on an address, a shell: none started, each answered as failed. One git that asks of the
    // tree was started and answered. A start through a shell, a spawn and an execFile: never, whatever they name.
    expect(said.programs).toEqual([128, 128, 128, 128, 128, 128, 128, 0]);
    const held = run.spawns.filter((s) => s.started === false).map((s) => `${s.by} ${s.command} ${s.args.join(' ')}`.replace(/-C \S+/, '-C <repo>').trim());
    expect(held).toEqual([
      'spawnSync curl -s http://127.0.0.1:9/',
      'spawnSync git ls-remote https://127.0.0.1:9/no.git',
      'spawnSync git -C <repo> push origin HEAD',
      'spawnSync git -C <repo> -c core.quotepath=false rev-parse --is-inside-work-tree https://127.0.0.1:9/',
      'spawnSync ffmpeg -i http://127.0.0.1:9/a.wav -f null -',
      'spawnSync ffprobe tcp:127.0.0.1:9',
      'spawnSync sh -c echo started',
      'execSync echo started',
      'spawn git fetch origin',
      'execFileSync git rev-parse HEAD',
      'spawnSync git fetch origin',
    ]);
    const started = run.spawns.filter((s) => s.started !== false);
    expect(started.length).toBe(1);
    expect(started[0].args.slice(2)).toEqual(['-c', 'core.quotepath=false', 'rev-parse', '--is-inside-work-tree']);
    expect(said.fetching.ok).toBe(false);
    expect(said.fetching.why).toContain('the fetch of this repo failed');
  });

  // What git says of this repo's files after the line before: the next line's `before` when both are run (the
  // deputy's note n4208 of Dec 11, 2026: in a whole tree each asking takes seconds; three say what four said).
  let saidLast = null;
  it.each([
    ['--place', ['--place']],
    ['--pack --placeholders', ['--pack', '--placeholders']],
  ])('npm run sound -- %s, as it is started in this repo with no --write, asks nothing of the network and changes no file git knows', (_name, flags) => {
    const status = () => spawnSync('git', ['status', '--porcelain'], { cwd: rootPath(), encoding: 'utf8' }).stdout;
    const before = saidLast ?? status();
    saidLast = null;
    const run = trapped([resolve(rootPath(), 'pipeline/sound/sound.mjs'), ...flags]);
    expect([0, 1]).toContain(run.status);
    expect(run.stdout.split('\n')[0]).toContain(flags[0] === '--place' ? 'no call is made, no credit is spent and no address is opened' : 'no call is made and no credit is spent');
    expect(run.stdout).not.toContain('The stamp is written');
    expect(run.stdout).not.toContain('The index is written');
    expectLocalOnly(run);
    const after = status();
    expect(after).toBe(before);
    saidLast = after;
  });
});
