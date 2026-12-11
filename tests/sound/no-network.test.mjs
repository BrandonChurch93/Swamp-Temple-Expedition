// The placing code makes no network call (the lead, Dec 11, 2026, 11:52 AM MT, as the deputy's note n4180 brought
// it: "A test asserts the placing code makes no network call."; the deputy's note n4182: both lines "run with no
// network at all").
//
// Three ways, each on its own: (1) by reading: the files the placing and the packing load name no module that
// opens an address and call nothing that does; (2) by running: both commands, dry and with --write, in a child
// process in which every way to open an address throws and is written down, and every program started is written
// down: nothing is asked of the network and the only programs are git, on the tree itself, and ffmpeg and ffprobe on
// files; (3) the two lines of `npm run sound` themselves, started the same way in this repo. A control shows that the
// trap traps. Every sound is a tone made by sums; no file of the private sound repo is written; no call, no clock.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';
import { workDir } from './helpers.mjs';
import { FIVE, filesOf, git, placeWorld } from './place-world.mjs';
import { SOUND_CODE } from '../../pipeline/sound/lib/code.mjs';
import { LOCAL_GIT, SOUND_CODE_FOLDER } from '../../pipeline/sound/lib/onmain.mjs';
import { packCommand, placeCommand, placingOnMain } from '../../pipeline/sound/sound.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TRAP = join(HERE, 'no-network-trap.cjs');
const RUN = join(HERE, 'no-network-run.mjs');

// The modules a file of the placing may name: files of the repo beside it, and these of node. None opens an address.
const NODE_MODULES_ALLOWED = ['node:child_process', 'node:crypto', 'node:fs', 'node:os', 'node:path', 'node:url'];
// The roots: what `--place` and `--pack` run, and the question they ask before they write.
const ROOTS = ['pipeline/sound/lib/place.mjs', 'pipeline/sound/lib/pack.mjs', 'pipeline/sound/lib/onmain.mjs'];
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
function trapped(args, { cwd = rootPath() } = {}) {
  const log = join(workDir(), 'trap-log.jsonl');
  // A second bar beside the trap: a git this child starts, were one to slip by, may speak to folders of this machine alone.
  const env = { ...process.env, NO_NETWORK_LOG: log, GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0' };
  delete env.SOUND_CREDENTIAL;
  delete env.NODE_OPTIONS;
  const run = spawnSync(process.execPath, ['--require', TRAP, ...args], { cwd, env, encoding: 'utf8' });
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
  }
}

/** A world of the test written down for the child, and a small repo whose `origin/main` is its own head. */
function laidOut() {
  const w = placeWorld();
  const codeRepo = join(w.dir, 'code-repo');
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
  const records = Object.fromEntries(w.cues.cues.map((c) => [c.id, w.recordOf(c.id)]).filter(([, text]) => text !== null));
  const worldPath = join(w.dir, 'world.json');
  writeFileSync(worldPath, JSON.stringify({ privateDir: w.privateDir, indexPath: w.indexPath, allowText: w.allowText, rows: w.rows, cues: w.cues, records, codeRepo, config: {} }));
  return { w, worldPath, codeRepo };
}

describe('the placing code makes no network call', () => {
  it('by reading: the files it loads name no module that opens an address, and call nothing that does', () => {
    const { files, outside } = closure(ROOTS);
    for (const root of ROOTS) expect([...files.keys()]).toContain(root);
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
    expect(SOUND_CODE_FOLDER).toBe(SOUND_CODE);
    // The two commands and their question, as they are written in sound.mjs: none names a fetch, a push, the
    // question that fetches first, or a step of the paths that buy and mend. The switch that was is gone.
    const sound = readFileSync(rootPath(SOUND_MJS), 'utf8');
    // A function of sound.mjs as it is written there: from its first line to the brace that closes it.
    const written = (name) => {
      const from = sound.indexOf(`\nexport function ${name}(`);
      expect(from, name).toBeGreaterThan(-1);
      expect(sound.indexOf(`\nexport function ${name}(`, from + 1), name).toBe(-1);
      return sound.slice(from + 1, sound.indexOf('\n}\n', from) + 3);
    };
    for (const name of ['placeCommand', 'packCommand', 'placingOnMain']) {
      const body = written(name);
      expect(body.length, name).toBeGreaterThan(200);
      expect(body.endsWith('\n}\n'), name).toBe(true);
      for (const word of ['fetch', 'codeOnMain', 'codeOnBranch', 'privatePushed', 'afterFix', 'afterCue', 'git(', 'spawn']) expect(body, `${name} names ${word}`).not.toContain(word);
      for (const word of GIT_REACHES_OUT) expect(body, `${name} names git ${word}`).not.toMatch(new RegExp(`['"\`]${word}['"\`]`));
    }
    expect(written('placingOnMain')).toContain('codeAsFetched({ root: rootPath(), branch: config.repo.branch })');
    expect(written('placeCommand')).toContain('ports.code ?? placingOnMain(config)');
    expect(written('packCommand')).toContain('ports.code ?? (placeholders ? placingOnMain(config) : codeAsFetched({ root: rootPath(), branch: config.repo.branch }))');
    expect([typeof placeCommand, typeof packCommand, typeof placingOnMain]).toEqual(['function', 'function', 'function']);
    expect(sound).not.toMatch(/fetch:\s*(false|true)/);
    expect(readFileSync(rootPath(FETCHES_FIRST), 'utf8')).not.toMatch(/fetch\s*=|fetch:\s*(false|true)/);
    // Every fetch that sound.mjs holds is of the paths that buy and mend, and there are three: a fourth is a change.
    expect([...sound.matchAll(/\['fetch', 'origin'\]/g)].length).toBe(3);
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

  it('the control: in the same trap, a line that asks for the network is thrown out and written down, and a fetch is seen', () => {
    const { worldPath } = laidOut();
    const run = trapped([RUN, 'probe', worldPath]);
    expect(run.status).toBe(0);
    const said = JSON.parse(run.stdout.trim().split('\n').at(-1));
    expect(said.tried.map((t) => t.name)).toEqual(['fetch', 'net.connect', 'new net.Socket().connect', 'http.get', 'https.request', 'dns.lookup']);
    for (const t of said.tried) expect(t, t.name).toMatchObject({ threw: true, words: expect.stringContaining('no network in this test') });
    expect(run.network.map((e) => e.what)).toEqual(['fetch', 'net.connect', 'net.Socket#connect', 'http.get', 'https.request', 'dns.lookup']);
    // The question as a paid call asks it fetches, and the log has the fetch: the placing's question has none (above).
    // The trap did not start it: a git that reaches out is written down and answered as one that failed.
    expect(run.spawns.filter((s) => s.command === 'git' && s.args.includes('fetch'))).toEqual([{ kind: 'spawn', by: 'spawnSync', command: 'git', args: ['fetch', 'origin'], started: false }]);
    expect(run.spawns.filter((s) => s.started === false).length).toBe(1);
    expect(said.fetching.ok).toBe(false);
    expect(said.fetching.why).toContain('the fetch of this repo failed');
  });

  it.each([
    ['--place', ['--place']],
    ['--pack --placeholders', ['--pack', '--placeholders']],
  ])('npm run sound -- %s, as it is started in this repo with no --write, asks nothing of the network and changes no file git knows', (_name, flags) => {
    const status = () => spawnSync('git', ['status', '--porcelain'], { cwd: rootPath(), encoding: 'utf8' }).stdout;
    const before = status();
    const run = trapped([resolve(rootPath(), 'pipeline/sound/sound.mjs'), ...flags]);
    expect([0, 1]).toContain(run.status);
    expect(run.stdout.split('\n')[0]).toContain(flags[0] === '--place' ? 'no call is made, no credit is spent and no address is opened' : 'no call is made and no credit is spent');
    expect(run.stdout).not.toContain('The stamp is written');
    expect(run.stdout).not.toContain('The index is written');
    expectLocalOnly(run);
    expect(status()).toBe(before);
  });
});
