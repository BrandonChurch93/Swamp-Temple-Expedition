// The sound code on this machine against the sound code on the build's own branch.
//
// Addendum 005, rule 26: a paid call is made only by `npm run sound`, and a fix to a kept file only
// by a command of the repo, from code that is on `main` and has a test. So both the path that buys
// and the path that mends ask here first, and neither goes on while the answer is no.
import { spawnSync } from 'node:child_process';

// The folder of the sound code, as the repo has it (kit/05-ARCHITECTURE.md, Folders).
export const SOUND_CODE = 'pipeline/sound';

function git(cwd, args) {
  const run = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { status: run.status, out: String(run.stdout ?? ''), err: String(run.stderr ?? '').trim() };
}

// FETCHED IS NOT HELD TO THE ALLOW LIST, and the tool says so wherever it fetches (the lead, Dec 11, 2026, 7:37 PM
// MT: "Fetched goes on the end list; until mended the tool says that promise is not held"; the deputy's note n4250).
// A fetch of git brings whatever the repo it asks holds, on the list or off it, and no code here binds it. What is
// held stands in the placing: a take is placed or packed only when the list names it (./place.mjs, ./pack.mjs).
// The line is said before each fetch: the one of this repo below, and the three of the private sound repo in
// ../sound.mjs. tests/sound/promises.test.mjs holds that no fetch stands without it.
export const FETCH_NOT_HELD = 'what this fetch brings is not bound to the allow list: that promise is not held; '
  + 'what is fetched is never placed or packed unless the list names it';

/** The one plain line, for a fetch of `repo` ("this repo", "the private sound repo"). */
export function fetchLine(repo) {
  return `FETCHING from ${repo}: ${FETCH_NOT_HELD}`;
}

/** Says the line. Called on the line before every fetch of the sound code. */
export function sayFetch(repo, say = (line) => console.log(line)) {
  say(fetchLine(repo));
}

// Is the sound code under `root` the sound code on `origin/<branch>`? Returns { ok, why }.
// It fetches first, so that a newer commit on that branch is seen; it counts a changed file, a
// commit that is not on the branch, and a new file that git does not know yet.
export function codeOnBranch({ root, branch }) {
  const ref = `origin/${branch}`;
  const rule = 'a paid call is made, and a kept file is mended, only from code that is on it and has a test (addendum 005, rule 26)';
  const no = (what) => ({ ok: false, why: `the code under ${SOUND_CODE}/ on this machine ${what}: ${rule}` });
  if (typeof branch !== 'string' || branch.trim() === '') return no('cannot be set against a branch, repo.branch names none');
  sayFetch('this repo');
  if (git(root, ['fetch', 'origin']).status !== 0) return no(`cannot be set against ${ref}, the fetch of this repo failed`);
  if (git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]).status !== 0) return no(`cannot be set against ${ref}, which this repo does not hold`);
  const diff = git(root, ['diff', '--quiet', ref, '--', SOUND_CODE]);
  if (diff.status === 1) return no(`is not the code on ${ref}`);
  if (diff.status !== 0) return no(`cannot be set against ${ref}, the comparison failed`);
  const status = git(root, ['status', '--porcelain', '--untracked-files=all', '--', SOUND_CODE]);
  if (status.status !== 0) return no(`cannot be set against ${ref}, the read of the folder failed`);
  const unknown = status.out.split('\n').filter((l) => l.startsWith('??')).map((l) => l.slice(3).trim());
  if (unknown.length) return no(`holds ${unknown.length === 1 ? 'a file' : 'files'} that ${ref} does not hold (${unknown.join(', ')})`);
  return { ok: true, why: '' };
}
