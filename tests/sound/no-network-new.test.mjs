// The new files of pipeline/sound make no network call: the tool of the samplers and of the listening file
// (pipeline/sound/lib/sampler.mjs) and its lists (pipeline/sound/lib/sampler-core.mjs). Beside
// tests/sound/no-network.test.mjs, which holds the placing; that file and its trap are not changed.
// With them, by the lead's ruling SB-34 of Dec 14, 2026: the sums of the film's mix (pipeline/sound/lib/mix-core.mjs)
// are read here as the others are; the mix's command (pipeline/sound/mix.mjs) is held by a test of its own, named in
// a list below, since it loads the build tool and the record helper, which the reading here does not allow.
// And by his word SB-37 of the same day, point 4 (iii): the list of the files that stood before is held to a case of
// its own here, the last of the first group. It was a list of names alone.
//
// Three ways: (1) by reading: every new file, and every file it loads, names no module that opens an address,
// holds no fetch, no address and no word of git, and starts two programs by name, ffmpeg and ffprobe; the file that
// calls the service, the file whose question fetches first, the buying and sound.mjs are not among them; (2) by
// running the tool in a child process in which every way to open an address throws and is written down
// (./no-network-trap.cjs); (3) the same run where no network is (`unshare -rn`) gives the same file, byte for byte.
// Every sound is a tone made by sums; no file of the private sound repo is read or written; nothing is bought.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';
import { tonePcm, workDir } from './helpers.mjs';
import { wavBytes } from '../../pipeline/sound/lib/wav.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TRAP = join(HERE, 'no-network-trap.cjs');
// Every new file of pipeline/sound that this test reads. A file added there later is named here or in the list after
// this one, or the first test fails.
const NEW_FILES = ['pipeline/sound/lib/sampler.mjs', 'pipeline/sound/lib/sampler-core.mjs', 'pipeline/sound/lib/mix-core.mjs'];
// A new file of pipeline/sound that another test holds under the same trap, with that test (the lead's ruling SB-34 of
// Dec 14, 2026, points 2 and 3). The list is never words alone: the first test holds, for each row, that the named
// test stands in the tree, stands on one of the two lists of test files, and names the path in its text.
const HELD_BY_A_TEST_OF_ITS_OWN = [{ path: 'pipeline/sound/mix.mjs', test: 'tests/sound/mix.test.mjs' }];
const TEST_LISTS = ['tests/QUICK-SET.txt', 'tests/SLOW-SET.txt'];
// The files of pipeline/sound that stood before them, as the tree held them when these were written.
const STOOD_BEFORE = ['lib/buy.mjs', 'lib/cause.mjs', 'lib/checks.mjs', 'lib/code.mjs', 'lib/fix.mjs', 'lib/format.mjs', 'lib/ledger.mjs', 'lib/onmain.mjs', 'lib/pack.mjs', 'lib/place.mjs', 'lib/plan.mjs', 'lib/prompts.mjs', 'lib/records.mjs', 'lib/service.mjs', 'lib/wav.mjs'];
/** The whole list of what stood before: the two commands and the files above, each by its path from the root. */
const STOOD = ['pipeline/sound/sound.mjs', 'pipeline/sound/placing.mjs', ...STOOD_BEFORE.map((f) => `pipeline/sound/${f}`)];
// What holds a file of that list (the last case of the first group). The placing's test reads the placing's command
// and every file it loads: these are its own words for that, and its text is held to carry them.
const PLACING_TEST = 'tests/sound/no-network.test.mjs';
const PLACING_COMMAND = 'pipeline/sound/placing.mjs';
const PLACING_TEST_READS = ["const PLACING_MJS = 'pipeline/sound/placing.mjs';", 'const ROOTS = [PLACING_MJS];', 'const { files, outside } = closure(ROOTS);'];
// The files of the list the placing does not load: the buying's command and what it alone loads. No test says of
// these that they make no network call, and none could: the command buys.
const OF_THE_BUYING_ALONE = ['pipeline/sound/lib/buy.mjs', 'pipeline/sound/lib/cause.mjs', 'pipeline/sound/lib/code.mjs', 'pipeline/sound/lib/service.mjs', 'pipeline/sound/sound.mjs'];
const BUYING_COMMAND = 'pipeline/sound/sound.mjs';
// Of those, the ones that are not named below among the files that reach out: read here, each by itself.
const OF_THE_BUYING_AND_READ_HERE = ['pipeline/sound/lib/cause.mjs'];
// The modules a new file or a file it loads may name beside files of the repo. None opens an address.
const NODE_MODULES_ALLOWED = ['node:child_process', 'node:crypto', 'node:fs', 'node:os', 'node:path', 'node:url', 'node:zlib'];
// The files that reach out, or that start what reaches out: no new file loads one.
const REACH_OUT = ['pipeline/sound/sound.mjs', 'pipeline/sound/lib/service.mjs', 'pipeline/sound/lib/code.mjs', 'pipeline/sound/lib/buy.mjs', 'pipeline/sound/lib/format.mjs', 'pipeline/sound/lib/onmain.mjs', 'pipeline/sound/placing.mjs'];
const GIT_REACHES_OUT = ['fetch', 'pull', 'push', 'clone', 'ls-remote', 'remote', 'submodule', 'archive', 'bundle', 'request-pull', 'send-email', 'credential'];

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
const codeOf = (text) => text.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
// The folders the cases below made for themselves, to hold them gone at the end of the file.
const foldersOfCases = [];
// The tool's own scratch folder begins with this name (pipeline/sound/lib/sampler.mjs, `mkdtempSync`).
const TOOL_SCRATCH = 'sound-sampler-';

describe('the new files of pipeline/sound make no network call', () => {
  it('the new files are the three named here and the one of the added list: a file added to pipeline/sound is held by this test, by the placing\'s, or by the test the added list names for it', () => {
    const all = [];
    const walk = (dir) => { for (const e of readdirSync(rootPath(dir), { withFileTypes: true })) { if (e.isDirectory()) walk(`${dir}/${e.name}`); else all.push(`${dir}/${e.name}`); } };
    walk('pipeline/sound');
    const stood = STOOD;
    for (const path of NEW_FILES) expect(all).toContain(path);
    for (const path of all.filter((p) => /\.(mjs|cjs|js|ts)$/.test(p))) expect([...stood, ...NEW_FILES, ...HELD_BY_A_TEST_OF_ITS_OWN.map((row) => row.path)], `${path} is a file of pipeline/sound that no list of this test names`).toContain(path);
    // The added list: each row's file stands, and its test stands in the tree, on one of the two lists, and names it.
    const listed = TEST_LISTS.flatMap((list) => readFileSync(rootPath(list), 'utf8').split('\n').filter((row) => row !== '' && !row.startsWith('#')).map((row) => row.split(' ')[0]));
    for (const { path, test } of HELD_BY_A_TEST_OF_ITS_OWN) {
      expect(all, `${path} of the added list is no file of pipeline/sound`).toContain(path);
      expect(NEW_FILES, `${path} stands on both lists`).not.toContain(path);
      expect(existsSync(rootPath(test)), `${test}, named to hold ${path}, does not stand in the tree`).toBe(true);
      expect(listed, `${test}, named to hold ${path}, stands on neither ${TEST_LISTS.join(' nor ')}`).toContain(test);
      expect(readFileSync(rootPath(test), 'utf8').includes(path), `${test}, named to hold ${path}, does not name that path in its text`).toBe(true);
    }
  });

  it('the list of the files that stood before is no list of names alone: each stands in the tree; the placing\'s test reads the placing\'s command and every file it loads, and every other file of the list is loaded by the buying\'s command alone, named among the files that reach out or read here by itself', () => {
    const inSound = (files) => [...files.keys()].filter((path) => path.startsWith('pipeline/sound/')).sort();
    // Each name of the list is a file that stands, named once, and on neither list of the new files.
    expect(new Set(STOOD).size).toBe(STOOD.length);
    for (const path of STOOD) {
      expect(existsSync(rootPath(path)), `${path} of the list of what stood before does not stand in the tree`).toBe(true);
      expect([...NEW_FILES, ...HELD_BY_A_TEST_OF_ITS_OWN.map((row) => row.path)], `${path} stands on two lists`).not.toContain(path);
    }
    // The placing's test stands in the tree, on one of the two lists of test files, and reads the placing's command with all it loads.
    const listed = TEST_LISTS.flatMap((list) => readFileSync(rootPath(list), 'utf8').split('\n').filter((row) => row !== '' && !row.startsWith('#')).map((row) => row.split(' ')[0]));
    expect(existsSync(rootPath(PLACING_TEST)), `${PLACING_TEST} does not stand in the tree`).toBe(true);
    expect(listed, `${PLACING_TEST} stands on neither ${TEST_LISTS.join(' nor ')}`).toContain(PLACING_TEST);
    const placingTest = readFileSync(rootPath(PLACING_TEST), 'utf8');
    for (const words of PLACING_TEST_READS) expect(placingTest.includes(words), `${PLACING_TEST} does not hold the row: ${words}`).toBe(true);
    expect(PLACING_TEST_READS[0]).toContain(`'${PLACING_COMMAND}'`);
    // What the placing loads of pipeline/sound, worked out as that test works it out: every file of it is of the list.
    const allByThePlacing = [...closure([PLACING_COMMAND]).files.keys()];
    const byThePlacing = allByThePlacing.filter((path) => path.startsWith('pipeline/sound/')).sort();
    expect(byThePlacing).toContain(PLACING_COMMAND);
    for (const path of byThePlacing) expect(STOOD, `the placing loads ${path}, which is not of the list of what stood before`).toContain(path);
    // Every other file of the list, by name: a file that leaves what the placing loads is seen here, and so is one that joins it.
    expect(STOOD.filter((path) => !byThePlacing.includes(path)).sort()).toEqual(OF_THE_BUYING_ALONE);
    // Those are loaded by the buying's command and by nothing else here: not by a new file, not by the mix's command.
    const byTheBuying = inSound(closure([BUYING_COMMAND]).files);
    const byTheNew = inSound(closure([...NEW_FILES, ...HELD_BY_A_TEST_OF_ITS_OWN.map((row) => row.path)]).files);
    for (const path of OF_THE_BUYING_ALONE) {
      expect(byTheBuying, `${path} is not loaded by ${BUYING_COMMAND}`).toContain(path);
      expect(byTheNew, `a new file loads ${path}`).not.toContain(path);
    }
    // Each is named among the files that reach out, or is read here by itself; none is both, and none is neither.
    expect(OF_THE_BUYING_ALONE.filter((path) => !REACH_OUT.includes(path))).toEqual(OF_THE_BUYING_AND_READ_HERE);
    for (const path of OF_THE_BUYING_AND_READ_HERE) {
      const code = codeOf(readFileSync(rootPath(path), 'utf8'));
      // Every file it loads is one the placing's test reads, and no module named by it or by them opens an address.
      const own = closure([path]);
      for (const name of own.outside) expect(NODE_MODULES_ALLOWED, `${path}, or a file it loads, names ${name}`).toContain(name);
      for (const loaded of [...own.files.keys()].filter((file) => file !== path)) expect(allByThePlacing, `${path} loads ${loaded}, which the placing's test does not read`).toContain(loaded);
      expect(code, path).not.toMatch(/\bfetch\b|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bimport\s*\(|\brequire\s*\(/);
      expect(code, path).not.toMatch(/https?:\/\/|wss?:\/\//);
      expect(code, path).not.toMatch(/\bspawnSync\b|\bexecSync\b|\bexecFileSync\b|\bexecFile\b|(?<!\.)\bexec\(|(?<!\.)\bfork\(|(?<!\.)\bspawn\(|child_process/);
      expect(code, path).not.toMatch(/SOUND_CREDENTIAL|process\.env/);
    }
  });

  it('by reading: the files they load name no module that opens an address, hold no fetch and no address, and start ffmpeg and ffprobe alone', () => {
    const { files, outside } = closure(NEW_FILES);
    for (const path of NEW_FILES) expect([...files.keys()]).toContain(path);
    for (const name of outside) expect(NODE_MODULES_ALLOWED, `a file the tool loads names ${name}`).toContain(name);
    for (const path of REACH_OUT) {
      expect(existsSync(rootPath(path)), path).toBe(true);
      expect([...files.keys()], `the tool loads ${path}`).not.toContain(path);
    }
    for (const [path, text] of files) {
      const code = codeOf(text);
      expect(code, path).not.toMatch(/\bfetch\b|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bimport\s*\(|\brequire\s*\(/);
      expect(code, path).not.toMatch(/https?:\/\/|wss?:\/\//);
      for (const word of GIT_REACHES_OUT) expect(code, `${path} names git ${word}`).not.toMatch(new RegExp(`['"\`]${word}['"\`]`));
      expect(code, path).not.toMatch(/\bexecSync\b|\bexecFileSync\b|\bexecFile\b|(?<!\.)\bexec\(|(?<!\.)\bfork\(|(?<!\.)\bspawn\(|shell:\s*true/);
    }
    // The programs named to be started, in every file of the closure: ffmpeg and ffprobe, each by its name.
    const started = [...files.values()].flatMap((text) => [...text.matchAll(/\bspawnSync\(\s*'([^']+)'/g)].map((m) => m[1]));
    expect([...new Set(started)].sort()).toEqual(['ffmpeg', 'ffprobe']);
    const byAName = [...files.values()].flatMap((text) => [...text.matchAll(/\bspawnSync\(\s*([a-zA-Z_]\w*)\s*,/g)].map((m) => m[1]));
    expect(byAName).toEqual([]);
    // The lists themselves load one module of node, which packs and unpacks bytes, and nothing else.
    expect(closure(['pipeline/sound/lib/sampler-core.mjs'])).toMatchObject({ outside: ['node:zlib'] });
    expect([...closure(['pipeline/sound/lib/sampler-core.mjs']).files.keys()]).toEqual(['pipeline/sound/lib/sampler-core.mjs']);
    // No word of buying: no credential is read and no credit is named in a new file.
    for (const path of NEW_FILES) expect(codeOf(files.get(path)), path).not.toMatch(/SOUND_CREDENTIAL|process\.env|credits?\b|elevenlabs\.(cap|order|list)\b/);
    // The control: the same reading sees the file that calls the service for what it is.
    const service = codeOf(readFileSync(rootPath('pipeline/sound/lib/service.mjs'), 'utf8'));
    expect(/\bfetch\b|https?:\/\//.test(service)).toBe(true);
  });

  it('by running: the tool asks nothing of the network and starts only ffmpeg and ffprobe; where no network is, the file is the same byte for byte', () => {
    const dir = workDir();
    foldersOfCases.push(dir);
    const files = [220, 440].map((hz, i) => { const p = join(dir, `tone-${i + 1}.wav`); writeFileSync(p, wavBytes(tonePcm({ seconds: 0.5, sampleRate: 48000, channels: 1, hz, peak: 0.3 }), { channels: 1, sampleRate: 48000 })); return p; });
    const list = join(dir, 'list.json');
    writeFileSync(list, JSON.stringify({ sounds: files.map((file, i) => ({ cue: `T0${i + 1}`, take: `T0${i + 1}.1`, takeNumber: 1, name: `Tone ${i + 1}`, description: 'A plain tone made by sums.', file, checks: { passed: true, failed: [] }, placed: 'placeholder' })) }));
    const once = (name, noNet) => {
      const log = join(dir, `${name}.jsonl`);
      // The tool is handed a scratch folder of its own, the folder of this case (the lead's ruling SB-12, Dec 14, 2026,
      // point 4): what it lays down while it works lies there and not in the system's scratch folder, where
      // tests/sound/sampler.test.mjs, run at the same time by another worker, expects none of the tool's folders.
      const env = { ...process.env, NO_NETWORK_LOG: log, GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0', TMPDIR: dir };
      delete env.SOUND_CREDENTIAL;
      delete env.NODE_OPTIONS;
      const args = ['--require', TRAP, rootPath('pipeline/sound/lib/sampler.mjs'), '--sampler', '--list', list, '--number', '01', '--group', 'Tones', '--audio-kbps', '256', '--out', join(dir, name)];
      const run = noNet ? spawnSync('unshare', ['-rn', process.execPath, ...args], { cwd: rootPath(), env, encoding: 'utf8' }) : spawnSync(process.execPath, args, { cwd: rootPath(), env, encoding: 'utf8' });
      expect(run.status, run.stderr).toBe(0);
      const entries = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
      expect(entries[0]).toEqual({ kind: 'trap', laid: true, credential: 'unset' });
      expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
      const spawns = entries.filter((e) => e.kind === 'spawn');
      expect(spawns.length).toBeGreaterThanOrEqual(5);
      for (const s of spawns) {
        expect(['ffmpeg', 'ffprobe'], `${s.command} ${s.args.join(' ')}`).toContain(s.command);
        for (const arg of s.args) expect(arg, `${s.command} ${s.args.join(' ')}`).not.toMatch(/:\/\/|^[\w.-]+@[\w.-]+:/);
        expect(s.by).toBe('spawnSync');
        expect(s).not.toHaveProperty('started');
      }
      // Who clears: the tool itself clears its scratch folder when it ends. It lay in the folder of this case (the
      // programs it started were handed paths within it) and it is gone.
      const scratchPaths = spawns.flatMap((sp) => sp.args).filter((arg) => arg.includes(TOOL_SCRATCH));
      expect(scratchPaths.length).toBeGreaterThan(0);
      for (const path of scratchPaths) expect(path.startsWith(join(dir, TOOL_SCRATCH)), path).toBe(true);
      expect(readdirSync(dir).filter((n) => n.startsWith(TOOL_SCRATCH))).toEqual([]);
      const made = readdirSync(join(dir, name)).filter((f) => f.endsWith('.mp4'));
      expect(made).toEqual(['Swamp Temple Expedition - Sound Sampler 01 - Tones - 1280x720.mp4']);
      return createHash('sha256').update(readFileSync(join(dir, name, made[0]))).digest('hex');
    };
    const withNet = once('with', false);
    const without = once('without', true);
    expect(without).toBe(withNet);
  });

  // Named for what it holds (the lead's SB-20 of Dec 14, 2026, row 5): the trap alone, on a child of one line. The
  // tool is not started here; that the tool asks nothing of the network is the case above.
  it('the control: the trap traps: a child that asks for an address under it is stopped, and the ask is written down', () => {
    const dir = workDir();
    const log = join(dir, 'trap.jsonl');
    const env = { ...process.env, NO_NETWORK_LOG: log };
    delete env.NODE_OPTIONS;
    const run = spawnSync(process.execPath, ['--require', TRAP, '-e', "try { fetch('http://127.0.0.1:9/') } catch (e) { process.exitCode = 7 }"], { env, encoding: 'utf8' });
    expect(run.status).toBe(7);
    const entries = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
    expect(entries.filter((e) => e.kind === 'network')).toEqual([{ kind: 'network', what: 'fetch' }]);
  });

  it('the scratch folder handed to the tool is gone at the end: the helper clears the folder of a case after the case, and nothing of it is left', () => {
    // tests/sound/helpers.mjs clears every folder of `workDir()` after the case that made it. The case that runs the
    // tool above made one and handed it to the tool as its scratch folder; here, a case later, it is no more.
    expect(foldersOfCases.length).toBe(1);
    for (const dir of foldersOfCases) expect(existsSync(dir), dir).toBe(false);
  });
});
