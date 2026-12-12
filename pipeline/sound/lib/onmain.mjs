// The question the placing and the packing ask before they write, asked with no network at all.
//
// The lead, Dec 11, 2026, 11:52 AM MT, as the deputy's note n4180 brought it: "A test asserts the placing code makes
// no network call." The deputy's note n4182: "Build S1 so that both lines run with no network at all". So this file
// holds no fetch, behind a switch or otherwise: it asks git three things of the tree on this machine (LOCAL_GIT) and
// starts nothing else. `origin/<branch>` is the branch as this machine last fetched it; whoever runs the two lines
// fetches beforehand, by hand, and not in the process that places.
//
// The question of a paid call and of a fix is another one and stands in another file (lib/code.mjs, addendum 005,
// rule 26): it fetches first. No line of the placing or of the packing loads that file.
import { spawnSync } from 'node:child_process';

// The folder of the sound code, as the repo has it (kit/05-ARCHITECTURE.md, Folders). The same words as SOUND_CODE of
// lib/code.mjs, which this file does not load; a test holds the two equal.
export const SOUND_CODE_FOLDER = 'pipeline/sound';

// Every word this file may hand to git as its command. None of them opens an address.
export const LOCAL_GIT = Object.freeze(['rev-parse', 'diff', 'status']);

function git(cwd, args) {
  if (!LOCAL_GIT.includes(args[0])) throw new Error(`git ${args[0]} is no question of the tree on this machine: it is not started`);
  const run = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { status: run.status, out: String(run.stdout ?? ''), err: String(run.stderr ?? '').trim() };
}

// Are the files at `path` under `root` the files on `origin/<branch>` as last fetched? Counts a changed file, a
// commit that is not on the branch, and a file git does not know yet. Returns { ok, why }.
function asFetched({ root, branch, path, what, rule }) {
  const ref = `origin/${branch}`;
  const no = (words) => ({ ok: false, why: `${what} on this machine ${words}: ${rule(ref)}` });
  if (typeof branch !== 'string' || branch.trim() === '') return no('cannot be set against a branch, repo.branch names none');
  if (git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]).status !== 0) return no(`cannot be set against ${ref}, which this repo does not hold`);
  const diff = git(root, ['diff', '--quiet', ref, '--', path]);
  if (diff.status === 1) return no(`is not ${what} on ${ref}`);
  if (diff.status !== 0) return no(`cannot be set against ${ref}, the comparison failed`);
  const status = git(root, ['status', '--porcelain', '--untracked-files=all', '--', path]);
  if (status.status !== 0) return no(`cannot be set against ${ref}, the read of the files failed`);
  const unknown = status.out.split('\n').filter((l) => l.startsWith('??')).map((l) => l.slice(3).trim());
  if (unknown.length) return no(`holds ${unknown.length === 1 ? 'a file' : 'files'} that ${ref} does not hold (${unknown.join(', ')})`);
  return { ok: true, why: '' };
}

// Is the sound code under `root` the sound code on `origin/<branch>` as this machine last fetched it?
export function codeAsFetched({ root, branch }) {
  return asFetched({
    root, branch, path: SOUND_CODE_FOLDER, what: `the code under ${SOUND_CODE_FOLDER}/`,
    rule: (ref) => `a take is placed, and a placeholder packed, only by code that is on ${ref} as this machine last fetched it`,
  });
}

// Is the file at `path` under `root` the file on `origin/<branch>` as this machine last fetched it?
export function fileAsFetched({ root, branch, path }) {
  return asFetched({
    root, branch, path, what: path,
    rule: (ref) => `a take is placed only by the list that is on ${ref} as this machine last fetched it`,
  });
}
