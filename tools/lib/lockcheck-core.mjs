// The measuring of `npm run lockcheck` (the deputy's note n3820 of Dec 10, 2026, 6:38 PM MT, on the lead's
// order lead-1836, point 5): a folder that is to be published is refused where any file of it names the
// browser's interface for holding the mouse. The hosting's own check of a publish refuses a script that names
// it (vite.config.ts, WORKING_MODE), so such a folder is caught here, before the publish. The folder's files,
// bytes and largest file are held to `budgets.site` and `repo.hostedFileMaxMb` by hostcheck's own lines.
// Plain functions on data: nothing here reads a disk or opens an address.
import { FAIL, PASS, UNKNOWN, siteLines } from './hostcheck-core.mjs';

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
 * Every line of the check: the lock, then hostcheck's own lines on the site's files, bytes, largest file and
 * first load (./hostcheck-core.mjs, siteLines). Its line on the sound packs is left to hostcheck, which reads
 * the packs' index. `read(path)` gives a file's text for the first load.
 */
export function folderLines({ settings, files, namesOf, read }) {
  return [...lockLines({ files, namesOf }), ...siteLines({ settings, files, read }).filter((l) => l.id !== 'site.packs')];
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
  return { ok, text: `${ok ? 'passed' : 'REFUSED'}: ${words.join('; ')}` };
}
