// Tests of the question the placing and the packing ask before they write (pipeline/sound/lib/onmain.mjs): are the
// sound code and the allow list on this machine the ones on the build's own branch, as this machine last fetched
// it? It holds no fetch (the deputy's notes n4182 and n4189 of Dec 11, 2026). Each test builds two small repos in a
// folder of its own; none reaches the network, and the remote is a folder of this machine.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { codeOnBranch, SOUND_CODE } from '../../pipeline/sound/lib/code.mjs';
import { codeAsFetched, fileAsFetched, LOCAL_GIT, SOUND_CODE_FOLDER } from '../../pipeline/sound/lib/onmain.mjs';
import { ALLOW_LIST_PATH } from '../../pipeline/sound/lib/place.mjs';
import { config, fileDir, workDir } from './helpers.mjs';

const branch = config.repo.branch;

function git(cwd, ...args) {
  const run = spawnSync('git', ['-c', 'user.name=a test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`git ${args.join(' ')}: ${run.stderr}`);
  return String(run.stdout).trim();
}
const put = (root, path, text) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };

// A remote that holds one commit on the build's branch, and a clone of it.
function build(dir) {
  const remote = join(dir, 'remote.git');
  const first = join(dir, 'first');
  const here = join(dir, 'here');
  mkdirSync(remote);
  git(remote, 'init', '--bare', '-b', branch);
  mkdirSync(first);
  git(first, 'init', '-b', branch);
  put(first, `${SOUND_CODE}/sound.mjs`, 'export const a = 1;\n');
  put(first, ALLOW_LIST_PATH, '# head: 0\nledger_row,cue,take,sha256,ship_sha256\n');
  put(first, 'tools/other.mjs', 'export const b = 1;\n');
  git(first, 'add', '-A');
  git(first, 'commit', '-m', 'the sound code and the list');
  git(first, 'remote', 'add', 'origin', remote);
  git(first, 'push', 'origin', branch);
  git(dir, 'clone', remote, here);
}
// Built once for the file's tests, in a folder that stands until they have ended (the deputy's note n4208 of Dec 11,
// 2026: seven starts of git for every test were most of this file's time). It is handed to no test: each has a copy
// of the three in a folder of its own, and in the copy `origin` is the copy of the remote, in both repos.
let built = null;
function repos() {
  if (built === null || !existsSync(join(built, 'here', '.git'))) { const dir = fileDir(); build(dir); built = dir; }
  const dir = workDir();
  cpSync(built, dir, { recursive: true });
  for (const repo of ['first', 'here']) {
    const path = join(dir, repo, '.git', 'config');
    const text = readFileSync(path, 'utf8');
    if (!text.includes(`url = ${join(built, 'remote.git')}\n`)) throw new Error(`${repo}: origin is not the remote that was built`);
    writeFileSync(path, text.split(`url = ${join(built, 'remote.git')}\n`).join(`url = ${join(dir, 'remote.git')}\n`));
  }
  return { remote: join(dir, 'remote.git'), first: join(dir, 'first'), here: join(dir, 'here') };
}
const code = (root) => codeAsFetched({ root, branch });
const list = (root) => fileAsFetched({ root, branch, path: ALLOW_LIST_PATH });
const fetched = (root) => existsSync(join(root, '.git', 'FETCH_HEAD'));

describe('the code and the allow list against the build\'s own branch as last fetched (lib/onmain.mjs)', () => {
  it('names the folder of the sound code as lib/code.mjs names it, and three words of git and no more', () => {
    expect(SOUND_CODE_FOLDER).toBe(SOUND_CODE);
    expect(LOCAL_GIT).toEqual(['rev-parse', 'diff', 'status']);
    expect(() => LOCAL_GIT.push('fetch')).toThrow();
  });

  it('a clean clone of the branch is the code and the list on it, and nothing was fetched to say so', () => {
    const { here } = repos();
    expect(fetched(here)).toBe(false);
    expect(code(here)).toEqual({ ok: true, why: '' });
    expect(list(here)).toEqual({ ok: true, why: '' });
    expect(fetched(here)).toBe(false);
  });

  it('a changed file of the sound code, not committed, is not the code on the branch; the list is still the list', () => {
    const { here } = repos();
    put(here, `${SOUND_CODE}/sound.mjs`, 'export const a = 2;\n');
    const res = code(here);
    expect(res.ok).toBe(false);
    expect(res.why).toBe(`the code under pipeline/sound/ on this machine is not the code under pipeline/sound/ on origin/${branch}: a take is placed, and a placeholder packed, only by code that is on origin/${branch} as this machine last fetched it`);
    expect(list(here)).toEqual({ ok: true, why: '' });
  });

  it('a changed allow list, not committed, is not the list on the branch; the code is still the code', () => {
    const { here } = repos();
    put(here, ALLOW_LIST_PATH, '# head: 1\nledger_row,cue,take,sha256,ship_sha256\n');
    const res = list(here);
    expect(res.ok).toBe(false);
    expect(res.why).toBe(`${ALLOW_LIST_PATH} on this machine is not ${ALLOW_LIST_PATH} on origin/${branch}: a take is placed only by the list that is on origin/${branch} as this machine last fetched it`);
    expect(code(here)).toEqual({ ok: true, why: '' });
  });

  it('a change that is staged and not committed counts as well, for the code and for the list', () => {
    const { here } = repos();
    put(here, `${SOUND_CODE}/sound.mjs`, 'export const a = 5;\n');
    put(here, ALLOW_LIST_PATH, '# head: 5\n');
    git(here, 'add', '-A');
    expect(code(here).ok).toBe(false);
    expect(list(here).ok).toBe(false);
  });

  it('a commit that the branch does not hold is not on the branch, for the code and for the list', () => {
    const { here } = repos();
    git(here, 'checkout', '-b', 'agent/sound');
    put(here, `${SOUND_CODE}/sound.mjs`, 'export const a = 3;\n');
    put(here, ALLOW_LIST_PATH, '# head: 3\n');
    git(here, 'commit', '-am', 'a change on a branch of its own');
    expect(code(here).ok).toBe(false);
    expect(list(here).ok).toBe(false);
  });

  it('a new file that git does not know yet is counted, and a list that git does not know is no list of the branch', () => {
    const { here } = repos();
    put(here, `${SOUND_CODE}/lib/new.mjs`, 'export const c = 1;\n');
    const res = code(here);
    expect(res.ok).toBe(false);
    expect(res.why).toMatch(/holds a file that origin\/\S+ does not hold \(pipeline\/sound\/lib\/new\.mjs\)/);
    const other = fileAsFetched({ root: here, branch, path: 'audio/ANOTHER-LIST.csv' });
    expect(other).toEqual({ ok: true, why: '' });
    put(here, 'audio/ANOTHER-LIST.csv', 'a list of its own\n');
    const unknown = fileAsFetched({ root: here, branch, path: 'audio/ANOTHER-LIST.csv' });
    expect(unknown.ok).toBe(false);
    expect(unknown.why).toMatch(/holds a file that origin\/\S+ does not hold \(audio\/ANOTHER-LIST\.csv\)/);
  });

  it('a list that is gone from this machine is not the list on the branch', () => {
    const { here } = repos();
    git(here, 'rm', '-q', '--cached', ALLOW_LIST_PATH);
    expect(list(here).ok).toBe(false);
  });

  it('a newer commit on the remote is NOT seen: nothing is fetched, and the question of a paid call, which fetches, sees it', () => {
    const { first, here } = repos();
    put(first, `${SOUND_CODE}/sound.mjs`, 'export const a = 4;\n');
    put(first, ALLOW_LIST_PATH, '# head: 4\n');
    git(first, 'commit', '-am', 'a newer commit on the branch');
    git(first, 'push', 'origin', branch);
    const before = git(here, 'rev-parse', `origin/${branch}`);
    expect(code(here)).toEqual({ ok: true, why: '' });
    expect(list(here)).toEqual({ ok: true, why: '' });
    expect(fetched(here)).toBe(false);
    expect(git(here, 'rev-parse', `origin/${branch}`)).toBe(before);
    // The other question (lib/code.mjs) fetches from the folder beside it, and after it the answer here is no too.
    expect(codeOnBranch({ root: here, branch }).ok).toBe(false);
    expect(fetched(here)).toBe(true);
    expect(git(here, 'rev-parse', `origin/${branch}`)).not.toBe(before);
    expect(code(here).ok).toBe(false);
    expect(list(here).ok).toBe(false);
  });

  it('a change outside the sound code and the list does not count', () => {
    const { here } = repos();
    put(here, 'tools/other.mjs', 'export const b = 2;\n');
    put(here, 'audio/records/C14.md', 'a record\n');
    git(here, 'add', '-A');
    git(here, 'commit', '-m', 'a record and another tool');
    expect(code(here)).toEqual({ ok: true, why: '' });
    expect(list(here)).toEqual({ ok: true, why: '' });
  });

  it('where the branch cannot be read, the answer is no, and where the folder is no repo', () => {
    const { here } = repos();
    for (const ask of [codeAsFetched, (o) => fileAsFetched({ ...o, path: ALLOW_LIST_PATH })]) {
      const none = ask({ root: here, branch: 'no-such-branch' });
      expect(none.ok).toBe(false);
      expect(none.why).toMatch(/origin\/no-such-branch, which this repo does not hold/);
      for (const bad of ['', '  ', undefined, null, 7]) {
        const res = ask({ root: here, branch: bad });
        expect(res.ok).toBe(false);
        expect(res.why).toMatch(/repo\.branch names none/);
      }
      const bare = join(workDir(), 'no-repo');
      mkdirSync(bare);
      expect(ask({ root: bare, branch }).ok).toBe(false);
    }
  });

  it('each test has a remote, a first repo and a clone of its own: what one pushes, no other holds (note n4208)', () => {
    const one = repos();
    const two = repos();
    expect(one.remote).not.toBe(two.remote);
    const origins = (r) => [r.first, r.here].flatMap((repo) => readFileSync(join(repo, '.git', 'config'), 'utf8').split('\n').filter((l) => /^\s*url = /.test(l)).map((l) => l.trim()));
    for (const r of [one, two]) {
      // `origin` of both repos is the remote in the same folder, and no other folder of this machine.
      expect(r.remote.startsWith(join(r.here, '..'))).toBe(true);
      expect(origins(r)).toEqual([`url = ${r.remote}`, `url = ${r.remote}`]);
    }
    const laidOut = git(two.remote, 'rev-parse', branch);
    expect(git(one.here, 'rev-parse', 'HEAD')).toBe(laidOut);
    put(one.first, `${SOUND_CODE}/sound.mjs`, 'export const a = 5;\n');
    git(one.first, 'commit', '-am', 'a commit of one test');
    git(one.first, 'push', 'origin', branch);
    expect(git(one.remote, 'rev-parse', branch)).not.toBe(laidOut);
    // The other test's remote, and one laid out after the push, hold what was laid out and nothing of it.
    expect(git(two.remote, 'rev-parse', branch)).toBe(laidOut);
    const three = repos();
    expect(git(three.remote, 'rev-parse', branch)).toBe(laidOut);
    expect(origins(three)).toEqual([`url = ${three.remote}`, `url = ${three.remote}`]);
    expect(readFileSync(join(three.first, SOUND_CODE, 'sound.mjs'), 'utf8')).toBe('export const a = 1;\n');
  });
});
