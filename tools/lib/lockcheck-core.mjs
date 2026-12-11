// The measuring of `npm run lockcheck` (the deputy's note n3820 of Dec 10, 2026, 6:38 PM MT, on the lead's
// order lead-1836, point 5): a folder that is to be published is refused where any file of it names the
// browser's interface for holding the mouse. The hosting's own check of a publish refuses a script that names
// it (vite.config.ts, WORKING_MODE), so such a folder is caught here, before the publish. The folder's files,
// bytes and largest file are held to `budgets.site` and `repo.hostedFileMaxMb` by hostcheck's own lines.
// It is refused too where the page's script names no commit, or one built from changed files, or, a commit
// being asked for, another one (the deputy's note n3822 of Dec 10, 2026, 6:45 PM MT: a build made from a git
// archive, with no .git, says commit:null and dirty:null).
// Plain functions on data: nothing here reads a disk or opens an address.
import { FAIL, PASS, UNKNOWN, firstLoadFiles, siteLines } from './hostcheck-core.mjs';

/** The word every name of that interface holds, in any case of letters, with the letters that stand beside it. */
const NAME = /[A-Za-z0-9_$]*pointerlock[A-Za-z0-9_$]*/gi;

/**
 * The names of the mouse lock a text holds, as they are written there, each with how often: requestPointerLock,
 * pointerLockElement, exitPointerLock, pointerlockchange, pointerlockerror, and any other word that holds
 * "pointerlock" in any case of letters. In the order of the alphabet. Empty where the text names none.
 * Only what is written is found: a name that a script puts together as it runs is not.
 */
export function lockNames(text) {
  const found = new Map();
  if (!/pointerlock/i.test(text)) return [];
  for (const m of String(text).matchAll(NAME)) found.set(m[0], (found.get(m[0]) ?? 0) + 1);
  return [...found].map(([name, times]) => ({ name, times })).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

/** A file whose inside is packed: its text cannot be read as it lies, so it never passes by silence. */
const PACKED = /\.(gz|br|zst|zip|tgz|7z)$/i;

/**
 * The lines on the lock. `files` is every file of the folder as { path, bytes }; `namesOf(path)` gives
 * lockNames of the file's whole content. Returns a list of { id, result, text }; a file that names the lock
 * fails `lock.names` and is named there with its names. A packed file makes `lock.packed` UNKNOWN.
 */
export function lockLines({ files, namesOf }) {
  const lines = [];
  const naming = files.map((f) => ({ path: f.path, names: namesOf(f.path) })).filter((f) => f.names.length > 0);
  lines.push(naming.length
    ? { id: 'lock.names', result: FAIL, text: `${naming.length} of ${files.length} file(s) name the mouse lock: ${naming.map((f) => `${f.path} (${f.names.map((n) => `${n.name} x${n.times}`).join(', ')})`).join('; ')}. The hosting refuses such a folder; the build for the working address holds none (npm run build -- --mode working)` }
    : { id: 'lock.names', result: PASS, text: `none of ${files.length} file(s) names the mouse lock (no "pointerlock" in any case of letters, in any file, read whole)` });
  const packed = files.filter((f) => PACKED.test(f.path));
  if (packed.length) lines.push({ id: 'lock.packed', result: UNKNOWN, text: `${packed.length} packed file(s) whose inside is not read: ${packed.map((f) => f.path).join(', ')}` });
  return lines;
}

/**
 * The build's facts as vite.config.ts writes them into the page's script (its plugin showcase-facts: commit,
 * dirty, configSha256, in that order), read from a built script's text whether or not it was made small:
 * a commit is a text in any of the three quotes or null; dirty is true, false, !0, !1 or null.
 * Returns a list of { commit, dirty }: commit a text or null, dirty true, false or null. Empty where the text
 * holds none. A script that only reads the facts (o.build.commit) holds none.
 */
const FACTS = /["'`]?commit["'`]?\s*:\s*(null|undefined|void 0|"[^"]*"|'[^']*'|`[^`]*`)\s*,\s*["'`]?dirty["'`]?\s*:\s*(null|undefined|void 0|!0|!1|true|false)\s*,\s*["'`]?configSha256["'`]?\s*:/g;
export function buildFacts(text) {
  return [...String(text).matchAll(FACTS)].map((m) => ({
    commit: /^["'`]/.test(m[1]) ? m[1].slice(1, -1) : null,
    dirty: m[2] === '!0' || m[2] === 'true' ? true : m[2] === '!1' || m[2] === 'false' ? false : null,
  }));
}

/** A whole name of a commit, and what may be asked for: a whole name or its first 7 letters or more. */
export const WHOLE_COMMIT = /^[0-9a-f]{40}$/;
export const ASKED_COMMIT = /^[0-9a-f]{7,40}$/;

/**
 * The lines on the build the folder was made by. The scripts read are the page's own: index.html, what its
 * tags name, and every script those import, now or later (firstLoadFiles). `read(path)` gives a text;
 * `commit` is the commit asked for (--commit), in small letters, or undefined.
 * - build.commit fails where no script of the page holds the facts, where they name no commit (null), where
 *   the name is no whole one, or where the scripts hold more than one build.
 * - build.dirty fails where tracked files differed from the commit at build time; UNKNOWN where it is not said.
 * - build.asked, only where a commit is asked for: fails where the folder names another, or none.
 */
export function buildLines({ files, read, commit }) {
  const lines = [];
  const scripts = firstLoadFiles(files, read, { later: true }).filter((f) => /\.(html|m?js)$/.test(f.path));
  const found = scripts.flatMap((f) => buildFacts(read(f.path) ?? '').map((facts) => ({ path: f.path, ...facts })));
  const kinds = new Set(found.map((f) => `${f.commit} ${f.dirty}`));
  const asked = (ok, text) => { if (commit !== undefined) lines.push({ id: 'build.asked', result: ok ? PASS : FAIL, text }); };
  if (found.length === 0) {
    lines.push({ id: 'build.commit', result: FAIL, text: `no script of the page holds the build's facts (commit, dirty, configSha256, as vite.config.ts writes them); ${scripts.length} file(s) of the page read` });
    asked(false, `the commit asked for is ${commit}; the folder names none`);
    return lines;
  }
  if (kinds.size > 1) {
    lines.push({ id: 'build.commit', result: FAIL, text: `the page's scripts hold more than one build: ${found.map((f) => `${f.path} (commit ${f.commit}, dirty ${f.dirty})`).join('; ')}` });
    asked(false, `the commit asked for is ${commit}; the folder names more than one build`);
    return lines;
  }
  const { path, commit: named, dirty } = found[0];
  if (named === null) lines.push({ id: 'build.commit', result: FAIL, text: `${path} names no commit (commit: null): the folder was built where git gave none, as from a git archive with no .git. Build in a clone, at the commit to be published` });
  else if (!WHOLE_COMMIT.test(named)) lines.push({ id: 'build.commit', result: FAIL, text: `${path} names "${named}", which is no whole name of a commit (40 letters of 0-9 and a-f)` });
  else lines.push({ id: 'build.commit', result: PASS, text: `${path} names the commit ${named}` });
  if (dirty === true) lines.push({ id: 'build.dirty', result: FAIL, text: `${path} says dirty: true: tracked files differed from the commit when the folder was built, so the commit does not say what was built` });
  else if (dirty === null) lines.push({ id: 'build.dirty', result: UNKNOWN, text: `${path} says dirty: null: whether tracked files differed from the commit when the folder was built is not said` });
  else lines.push({ id: 'build.dirty', result: PASS, text: `${path} says dirty: false: no tracked file differed from the commit when the folder was built` });
  if (named === null) asked(false, `the commit asked for is ${commit}; the folder names none`);
  else asked(named.startsWith(commit), named.startsWith(commit) ? `the commit asked for, ${commit}, is the one the folder names` : `the folder names another commit: ${named}; the commit asked for is ${commit}`);
  return lines;
}

/**
 * Every line of the check: the lock, the build, then hostcheck's own lines on the site's files, bytes, largest file and
 * first load (./hostcheck-core.mjs, siteLines). Its line on the sound packs is left to hostcheck, which reads
 * the packs' index. `read(path)` gives a file's text; `commit` is the commit asked for, or undefined.
 */
export function folderLines({ settings, files, namesOf, read, commit }) {
  return [...lockLines({ files, namesOf }), ...buildLines({ files, read, commit }), ...siteLines({ settings, files, read }).filter((l) => l.id !== 'site.packs')];
}

/** The end: refused where a line fails or could not be measured. Nothing passes by silence. */
export function lockcheckEnd(lines) {
  const failed = lines.filter((l) => l.result === FAIL);
  const unknown = lines.filter((l) => l.result === UNKNOWN);
  const ok = failed.length === 0 && unknown.length === 0;
  const lock = lines.find((l) => l.id === 'lock.names');
  const words = [lock?.result === PASS ? 'no file names the mouse lock' : 'the mouse lock is NAMED'];
  const others = failed.filter((l) => l.id !== 'lock.names');
  if (others.length) words.push(`${others.length} other line(s) fail (${others.map((l) => l.id).join(', ')})`);
  if (unknown.length) words.push(`${unknown.length} line(s) could not be measured (${unknown.map((l) => l.id).join(', ')})`);
  if (ok) words.push('the folder fits budgets.site and repo.hostedFileMaxMb');
  if (ok && lines.some((l) => l.id === 'build.commit')) words.push(`its script names one commit, built from unchanged files${lines.some((l) => l.id === 'build.asked') ? ', the one asked for' : ''}`);
  return { ok, text: `${ok ? 'passed' : 'REFUSED'}: ${words.join('; ')}` };
}
