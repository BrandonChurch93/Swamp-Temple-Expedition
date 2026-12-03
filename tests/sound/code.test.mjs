// Tests of the question both the path that buys and the path that mends ask first
// (pipeline/sound/lib/code.mjs; addendum 005, rule 26): is the sound code on this machine the sound
// code on the build's own branch? Each test builds two small repos in a folder of its own; none
// reaches the network.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { codeOnBranch, SOUND_CODE } from '../../pipeline/sound/lib/code.mjs';
import { config, workDir } from './helpers.mjs';

const branch = config.repo.branch;

function git(cwd, ...args) {
  const run = spawnSync('git', ['-c', 'user.name=a test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`git ${args.join(' ')}: ${run.stderr}`);
  return String(run.stdout).trim();
}
const put = (root, path, text) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };

// A remote that holds one commit on the build's branch, and a clone of it.
function repos() {
  const dir = workDir();
  const remote = join(dir, 'remote.git');
  const first = join(dir, 'first');
  const here = join(dir, 'here');
  mkdirSync(remote);
  git(remote, 'init', '--bare', '-b', branch);
  mkdirSync(first);
  git(first, 'init', '-b', branch);
  put(first, `${SOUND_CODE}/sound.mjs`, 'export const a = 1;\n');
  put(first, 'tools/other.mjs', 'export const b = 1;\n');
  git(first, 'add', '-A');
  git(first, 'commit', '-m', 'the sound code');
  git(first, 'remote', 'add', 'origin', remote);
  git(first, 'push', 'origin', branch);
  git(dir, 'clone', remote, here);
  return { remote, first, here };
}
const ask = (root) => codeOnBranch({ root, branch });

describe('the sound code against the build\'s own branch (addendum 005, rule 26)', () => {
  it('a clean clone of the branch is the code on it', () => {
    const { here } = repos();
    expect(ask(here)).toEqual({ ok: true, why: '' });
  });

  it('a changed file of the sound code, not committed, is not the code on the branch', () => {
    const { here } = repos();
    put(here, `${SOUND_CODE}/sound.mjs`, 'export const a = 2;\n');
    const res = ask(here);
    expect(res.ok).toBe(false);
    expect(res.why).toMatch(new RegExp(`is not the code on origin/${branch}`));
    expect(res.why).toMatch(/addendum 005, rule 26/);
  });

  it('a commit that the branch does not hold is not the code on the branch', () => {
    const { here } = repos();
    git(here, 'checkout', '-b', 'agent/sound');
    put(here, `${SOUND_CODE}/sound.mjs`, 'export const a = 3;\n');
    git(here, 'commit', '-am', 'a change on a branch of its own');
    expect(ask(here).ok).toBe(false);
  });

  it('a new file that git does not know yet is counted', () => {
    const { here } = repos();
    put(here, `${SOUND_CODE}/lib/new.mjs`, 'export const c = 1;\n');
    const res = ask(here);
    expect(res.ok).toBe(false);
    expect(res.why).toMatch(/lib\/new\.mjs/);
  });

  it('a newer commit on the branch is seen: the question fetches first', () => {
    const { first, here } = repos();
    put(first, `${SOUND_CODE}/sound.mjs`, 'export const a = 4;\n');
    git(first, 'commit', '-am', 'a newer commit on the branch');
    git(first, 'push', 'origin', branch);
    expect(ask(here).ok).toBe(false);
    git(here, 'merge', `origin/${branch}`);
    expect(ask(here)).toEqual({ ok: true, why: '' });
  });

  it('a change outside the sound code does not count', () => {
    const { here } = repos();
    put(here, 'tools/other.mjs', 'export const b = 2;\n');
    put(here, 'audio/records/C14.md', 'a record\n');
    git(here, 'add', '-A');
    git(here, 'commit', '-m', 'a record and another tool');
    expect(ask(here)).toEqual({ ok: true, why: '' });
  });

  it('where the branch cannot be read, the answer is no', () => {
    const { remote, here } = repos();
    const none = codeOnBranch({ root: here, branch: 'no-such-branch' });
    expect(none.ok).toBe(false);
    expect(none.why).toMatch(/origin\/no-such-branch, which this repo does not hold/);
    for (const bad of ['', '  ', undefined, null, 7]) {
      const res = codeOnBranch({ root: here, branch: bad });
      expect(res.ok).toBe(false);
      expect(res.why).toMatch(/repo\.branch names none/);
    }
    rmSync(remote, { recursive: true, force: true });
    const res = ask(here);
    expect(res.ok).toBe(false);
    expect(res.why).toMatch(/the fetch of this repo failed/);
  });
});
