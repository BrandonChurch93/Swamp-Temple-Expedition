// The measuring of `npm run lockcheck` (the deputy's note n3820 of Dec 10, 2026, 6:38 PM MT, on the lead's
// order lead-1836, point 5): a folder that is to be published is refused where any file of it names the
// browser's interface for holding the mouse. The hosting's own check of a publish refuses a script that names
// it (vite.config.ts, WORKING_MODE), so such a folder is caught here, before the publish. The folder's files,
// bytes and largest file are held to `budgets.site` and `repo.hostedFileMaxMb` by hostcheck's own lines.
// It is refused too where the page's script names no commit, or one built from changed files, or, a commit
// being asked for, another one (the deputy's note n3822 of Dec 10, 2026, 6:45 PM MT: a build made from a git
// archive, with no .git, says commit:null and dirty:null).
// One packed file is read inside: the take the working page plays, at the one path REPLAY, and only where its
// bytes unpack whole and hold a take as the walk writes it (the lead's order GC-REPLAY-1 of Dec 16, 2026,
// 11:26 AM MT). Every other packed file stays unread and UNKNOWN, as before.
// Plain functions on data: nothing here reads a disk or opens an address.
import { constants } from 'node:buffer';
import { gunzipSync, inflateRawSync } from 'node:zlib';
import { FAIL, MEGABYTE, PASS, UNKNOWN, firstLoadFiles, siteLines } from './hostcheck-core.mjs';
import { walkTakeOf } from './seq-core.mjs';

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
 * The one packed file whose inside is read: the take the working page plays, by its whole path from the folder's
 * root, letter for letter. A packed file of any other name, or of this name in another case of letters or in
 * another folder, is not this file.
 */
export const REPLAY = 'takes/whole.take.json.gz';
/**
 * The config's key for the most the take may unpack to, in MB of MEGABYTE bytes: more is refused, not read. The
 * number is the config's alone (addendum 005, rule 23; the lead's ruling GC-REPLAY-2 of Dec 16, 2026, 11:42 AM MT):
 * none of it stands in this file, and where the config holds none the take is not read.
 */
export const REPLAY_LIMIT_KEY = 'tools.lockcheck.replayUnpackedMaxMb';
/** That limit in bytes, from the whole config; null where the key holds no whole number of MB above zero. */
export function replayLimit(config) {
  const mb = config?.tools?.lockcheck?.replayUnpackedMaxMb;
  return Number.isSafeInteger(mb) && mb > 0 && Number.isSafeInteger(mb * MEGABYTE) ? mb * MEGABYTE : null;
}
/** The keys the walk writes into its take file and into the take there (src/walk/play.ts, takeOf): no other key passes. */
const FILE_KEYS = ['format', 'list', 'take', 'areas'];
const TAKE_KEYS = ['preset', 'seed', 'inputs', 'frames'];
/** The largest seed the page takes (src/capture/interface.ts, loadTake). */
const SEED_MOST = 0xffffffff;
/** A gzip file's plain header and its end, the sum (CRC-32) and the length, in bytes (RFC 1952). */
const GZIP_HEAD = 10;
const GZIP_END = 8;

/**
 * The bytes inside a file packed with gzip, where the file is one whole member and nothing else: a plain header
 * of ten bytes (as `gzip -n` and node write it), the packed bytes read to their own end, then the eight bytes of
 * sum and length, and no byte behind them. zlib's own reader then checks the sum and the length. Never more than
 * `limit` bytes are unpacked. Throws in words; returns { plain, deflate }: the bytes, and how many packed bytes held them.
 */
function unpackedWhole(bytes, limit) {
  if (bytes.length < GZIP_HEAD + GZIP_END || bytes[0] !== 0x1f || bytes[1] !== 0x8b || bytes[2] !== 8) throw new Error('it is no file packed with gzip (it does not start with the bytes 1f 8b 08, or is shorter than a header and an end)');
  if (bytes[3] !== 0) throw new Error(`its gzip header holds more than the plain ten bytes (flags ${bytes[3]}): pack the take with gzip -9 -n`);
  const unpack = (run) => {
    try { return run(); } catch (e) { throw new Error(e.code === 'ERR_BUFFER_TOO_LARGE' ? `it unpacks to more than ${limit} bytes` : `it cannot be unpacked (${e.message})`); }
  };
  const raw = unpack(() => inflateRawSync(bytes.subarray(GZIP_HEAD), { info: true, maxOutputLength: limit }));
  const behind = bytes.length - GZIP_HEAD - raw.engine.bytesWritten - GZIP_END;
  if (behind < 0) throw new Error(`its end is cut off: ${-behind} of the ${GZIP_END} bytes of its sum and length are missing`);
  if (behind > 0) throw new Error(`${behind} byte(s) lie behind its one gzip member`);
  return { plain: unpack(() => gunzipSync(bytes, { maxOutputLength: limit })), deflate: raw.engine.bytesWritten };
}

/**
 * The line on the packed take, `lock.replay`, from the file's bytes. It passes only where the file was read whole:
 * one gzip member with its sum and length right (unpackedWhole), UTF-8, JSON, the take file as the walk writes it
 * (walkTakeOf of ./seq-core.mjs, held to `format`, the walk's own name for that file) with no key the walk does
 * not write, a preset, and a seed the page takes. Its text says what was counted. Whether the page knows the
 * preset and plays the take to its end is not measured here: that needs the page.
 * The names of the mouse lock inside are read twice: in the unpacked bytes, a byte to a letter, and in the JSON
 * written anew, where no \u escape hides a letter. `inside` lists them, for lock.names.
 * `limit` is the most bytes it may unpack to, the caller's from the config (replayLimit): there is none here.
 * It FAILS where the bytes are not such a file, and is UNKNOWN where `format` is no name or `limit` is no whole
 * number of bytes above zero that node holds in one piece: nothing passes unread.
 */
export function replayLine({ bytes, format, limit }) {
  const line = (result, text, inside = []) => ({ id: 'lock.replay', result, text, inside });
  if (typeof format !== 'string' || !format) return line(UNKNOWN, `${REPLAY} is not read: the walk names no format for its take file (src/walk/play.ts, TAKE_FORMAT), so what a take is could not be measured`);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > constants.MAX_LENGTH) return line(UNKNOWN, `${REPLAY} is not read: config/showcase.json holds no whole number of MB above zero, that node can hold in one piece, in ${REPLAY_LIMIT_KEY}, so how far the take may be unpacked could not be measured`);
  try {
    const { plain, deflate } = unpackedWhole(bytes, limit);
    let file;
    try { file = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plain)); } catch (e) { throw new Error(`its ${plain.length} unpacked byte(s) are no JSON in UTF-8 (${e.message})`); }
    const { take, entries } = walkTakeOf(file, { format, name: 'the file inside' });
    const more = [...Object.keys(file).filter((key) => !FILE_KEYS.includes(key)), ...Object.keys(take).filter((key) => !TAKE_KEYS.includes(key)).map((key) => `take.${key}`)];
    if (more.length) throw new Error(`the file inside holds what the walk does not write: ${more.join(', ')}`);
    if (typeof take.preset !== 'string' || !take.preset) throw new Error('the take inside names no preset');
    if (!Number.isInteger(take.seed) || take.seed > SEED_MOST) throw new Error(`the seed of the take inside is no whole number from 0 to ${SEED_MOST}: ${JSON.stringify(take.seed)}`);
    const inside = [{ path: `${REPLAY}, unpacked`, names: lockNames(plain.toString('latin1')) }, { path: `${REPLAY}, its JSON written anew`, names: lockNames(JSON.stringify(file)) }];
    const times = inside.map((f) => f.names.reduce((sum, n) => sum + n.times, 0));
    return line(PASS, `${REPLAY} read whole: ${bytes.length} packed bytes, one gzip member (${GZIP_HEAD} of header, ${deflate} packed, ${GZIP_END} of sum and length, 0 behind), sum and length right by zlib; ${plain.length} unpacked bytes, JSON in UTF-8 (of ${limit} it may unpack to, ${REPLAY_LIMIT_KEY}); the take as the walk writes it ("${format}"): preset ${take.preset}, seed ${take.seed}, ${take.inputs.length} input(s) from tick ${take.inputs[0].tick} to tick ${take.inputs[take.inputs.length - 1].tick}, ${take.frames} frame(s), ${entries.length} area(s); the mouse lock is named ${times[0]} time(s) in the unpacked bytes and ${times[1]} in the JSON written anew`, inside.filter((f) => f.names.length > 0));
  } catch (e) {
    return line(FAIL, `${REPLAY} is not read whole, and no packed file passes unread: ${e.message.length > 600 ? `${e.message.slice(0, 600)}...` : e.message}`);
  }
}

/**
 * The lines on the lock. `files` is every file of the folder as { path, bytes }; `namesOf(path)` gives
 * lockNames of the file's whole content, packed or not. Returns a list of { id, result, text }; a file that names
 * the lock fails `lock.names` and is named there with its names. A packed file makes `lock.packed` UNKNOWN.
 * `replay()`, where it is handed in and the folder holds REPLAY, gives { bytes, format, limit } of that one file:
 * its own bytes, the walk's name for its take file, and the config's limit (replayLimit). Its line is then
 * `lock.replay` (replayLine), the names inside it count for `lock.names`, and it is left out of `lock.packed`.
 * Where no `replay` is handed in, or it cannot give the bytes, the file is never passed: it stays UNKNOWN.
 */
export function lockLines({ files, namesOf, replay }) {
  const lines = [];
  let inside = null;
  if (typeof replay === 'function' && files.some((f) => f.path === REPLAY)) {
    try { inside = replayLine(replay()); } catch (e) { inside = { id: 'lock.replay', result: UNKNOWN, text: `${REPLAY} could not be read (${e.message})`, inside: [] }; }
  }
  const naming = [...files.map((f) => ({ file: f.path, path: f.path, names: namesOf(f.path) })).filter((f) => f.names.length > 0), ...(inside?.inside ?? []).map((f) => ({ file: REPLAY, ...f }))];
  const also = inside?.result === PASS ? `, and none inside ${REPLAY}, unpacked` : '';
  lines.push(naming.length
    ? { id: 'lock.names', result: FAIL, text: `${new Set(naming.map((f) => f.file)).size} of ${files.length} file(s) name the mouse lock: ${naming.map((f) => `${f.path} (${f.names.map((n) => `${n.name} x${n.times}`).join(', ')})`).join('; ')}. The hosting refuses such a folder; the build for the working address holds none (npm run build -- --mode working)` }
    : { id: 'lock.names', result: PASS, text: `none of ${files.length} file(s) names the mouse lock (no "pointerlock" in any case of letters, in any file, read whole${also})` });
  if (inside) lines.push({ id: inside.id, result: inside.result, text: inside.text });
  const packed = files.filter((f) => PACKED.test(f.path) && !(inside && f.path === REPLAY));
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
 * the packs' index. `read(path)` gives a file's text; `commit` is the commit asked for, or undefined; `replay`
 * is lockLines' reader of the one packed take, or undefined.
 */
export function folderLines({ settings, files, namesOf, read, commit, replay }) {
  return [...lockLines({ files, namesOf, replay }), ...buildLines({ files, read, commit }), ...siteLines({ settings, files, read }).filter((l) => l.id !== 'site.packs')];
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
