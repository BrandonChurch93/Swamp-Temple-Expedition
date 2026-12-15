// npm run secrets: searches the tree for a key, a token or a password (kit/09-QA-GAUNTLET.md, The public repository:
// "No key, token or password in any tracked file or in the history of this build: search for key-shaped strings
// (`sk_` followed by letters and digits) and for long random strings.").
//   npm run secrets                        every tracked file, as it lies on this machine
//   npm run secrets -- --built <folder>    and every file of a built folder (dist, a folder to be published)
//   npm run secrets -- --history           and every file of every commit the store holds, and every commit message
//   npm run secrets-history                the same as --history: the search the gauntlet's row asks for
// It prints one line a find: the file, the row and the KIND of thing found. It never prints the thing itself, nor any
// part of it, and writes none of it into its record: the reading (tools/lib/secrets-core.mjs) hands back no letters.
// It ends with 0 where nothing was found and everything was read, with 1 otherwise. It changes nothing and removes
// nothing: a find is for a person to look at.
// The history is what the store of this machine holds, by every name it has (every side line and tag it fetched):
// a commit the store was never given is not searched.
// What it does not search, each counted in its last line: a file that is not text (a zero byte in its first part),
// and a file over the size read. What it cannot tell: a key made of hex digits alone, of a sum's own length and with
// no name before it, reads as a sum; a key that reads as a name written in camel case, or as words, reads as words;
// a key shorter than the shapes ask (a written password of fewer than twelve letters, a random string of fewer than
// thirty-two); a key that is not written out in one run, or is written in another coding (base64 of a text).
// The long random string is found by a rule of thumb (tools/lib/secrets-core.mjs, RANDOM); its tests hold floors.
// The looked-at list (tools/secrets-looked-at.json) names finds a person has looked at and ruled on, with no letter
// of any of them. A find of a file is on it by the file's blob id, its row and its kind; a find of a built folder
// by the package, the lock's version, the source file and its checksum, and only where the same piece stands in
// that source file as node_modules holds it. Every run counts apart, and names, the finds on the list and the finds
// not on it; a find not on it keeps the run red. An entry that matches nothing any longer is named: an entry of the
// history where --history was asked, a built entry where --built was asked.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, writeJson, writeText } from './lib/record.mjs';
import { LOOKED_AT_FILE, builtSource, countsByKind, findLine, findsHeld, findsIn, heldAgainstList, isText, lookedAtList, secretsAsk, secretsEnd } from './lib/secrets-core.mjs';

const stop = (why) => { console.error(`secrets: ${why}`); process.exit(1); };
let ask;
try { ask = secretsAsk(readFlags().flags); } catch (error) { stop(error.message); }

/** No file over this many bytes is searched: counted, and said. No text of the tree comes near it. */
const MAX_BYTES = 16 * 1024 * 1024;
/** Blobs are read from the store in runs of at most this many bytes together. */
const RUN_BYTES = 128 * 1024 * 1024;

const git = (args, input) => {
  const got = spawnSync('git', args, { cwd: ROOT, input, maxBuffer: 1024 * 1024 * 1024 });
  if (got.status !== 0) stop(`git ${args.slice(0, 3).join(' ')} ended ${got.status}: ${String(got.stderr || '').trim().split('\n')[0]}`);
  return got.stdout;
};
const blobId = (bytes) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');

// The looked-at list, and the source of each of its built entries as this machine holds it.
const list = lookedAtList(existsSync(rootPath(LOOKED_AT_FILE)) ? readFileSync(rootPath(LOOKED_AT_FILE), 'utf8') : null);
const sources = [];
const broken = [];
if (ask.built !== null && list.built.length) {
  let lock = null;
  try { lock = JSON.parse(readFileSync(rootPath('package-lock.json'), 'utf8')); } catch { /* no lock file: no version is held */ }
  const read = new Map();
  for (const entry of list.built) {
    const at = `node_modules/${entry.package}/${entry.file}`;
    if (!read.has(at)) { try { const bytes = readFileSync(rootPath(at)); read.set(at, { sha256: createHash('sha256').update(bytes).digest('hex'), text: bytes.toString('utf8') }); } catch { read.set(at, { sha256: null, text: null }); } }
    const got = builtSource({ entry, lockVersion: lock?.packages?.[`node_modules/${entry.package}`]?.version ?? null, ...read.get(at) });
    if (got.fault) broken.push({ at: entry.at, fault: got.fault }); else sources.push({ key: entry.at, kind: entry.kind, text: got.text });
  }
}

// What is printed, in the order it was read: a find (printed once it is held against the list) or a line as it is.
const lines = [];
const finds = [];
const parts = [];
/** Searches one file's bytes. `where` is what a find is printed with; `blob` git's id of the bytes; `held` asks for the built entries that hold each find. */
const search = (part, where, bytes, { blob = null, held = false } = {}) => {
  if (bytes.length > MAX_BYTES) { part.tooLarge += 1; return; }
  if (!isText(bytes)) { part.notText += 1; return; }
  part.read += 1;
  const text = bytes.toString('utf8');
  for (const found of held ? findsHeld(text, sources) : findsIn(text)) { const find = { part: part.name, where, ...found, ...(blob ? { blob } : {}) }; finds.push(find); lines.push(find); }
};
const newPart = (name) => { const part = { name, read: 0, notText: 0, tooLarge: 0, unread: 0 }; parts.push(part); return part; };

// 1. Every tracked file, as it lies here.
const tracked = newPart('tracked files');
const seenBlobs = new Set();
for (const path of git(['ls-files', '-z']).toString('utf8').split('\0').filter(Boolean)) {
  let bytes;
  try { if (!statSync(rootPath(path)).isFile()) continue; bytes = readFileSync(rootPath(path)); } catch { tracked.unread += 1; lines.push(`${path}: could not be read`); continue; }
  const blob = blobId(bytes);
  if (ask.history) seenBlobs.add(blob);
  search(tracked, path, bytes, { blob });
}

// 2. A built folder, where one is named.
if (ask.built !== null) {
  const folder = resolve(ask.built);
  if (!existsSync(folder) || !statSync(folder).isDirectory()) stop(`${ask.built} is no folder`);
  const built = newPart(`files of ${ask.built}`);
  const walk = (dir, under) => {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      if (entry.isDirectory()) walk(`${dir}/${entry.name}`, `${under}${entry.name}/`);
      else if (entry.isFile()) {
        const where = `${ask.built.replace(/\/+$/, '')}/${under}${entry.name}`;
        try { search(built, where, readFileSync(`${dir}/${entry.name}`), { held: true }); } catch { built.unread += 1; lines.push(`${where}: could not be read`); }
      }
    }
  };
  walk(folder, '');
}

// 3. The history: every file of every commit the store holds, each read once, and every commit message.
if (ask.history) {
  const files = newPart('files of the history');
  const named = new Map();
  for (const row of git(['rev-list', '--all', '--objects']).toString('utf8').split('\n')) {
    if (row.length > 41 && !named.has(row.slice(0, 40))) named.set(row.slice(0, 40), row.slice(41));
  }
  const ids = [...named.keys()];
  const blobs = [];
  git(['cat-file', '--batch-check=%(objectname) %(objecttype) %(objectsize)'], `${ids.join('\n')}\n`).toString('utf8').split('\n').forEach((row) => {
    const [id, type, size] = row.split(' ');
    if (type === 'blob') blobs.push({ id, size: Number(size) });
  });
  let same = 0;
  const wanted = [];
  for (const blob of blobs) {
    if (seenBlobs.has(blob.id)) { same += 1; continue; }
    if (blob.size > MAX_BYTES) { files.tooLarge += 1; continue; }
    wanted.push(blob);
  }
  files.name = `files of the history (${blobs.length} in all the commits the store holds, ${same} of them the tracked files already searched)`;
  const found = [];
  for (let at = 0; at < wanted.length;) {
    const run = [];
    let bytes = 0;
    while (at < wanted.length && (run.length === 0 || bytes + wanted[at].size <= RUN_BYTES)) { run.push(wanted[at]); bytes += wanted[at].size; at += 1; }
    const out = git(['cat-file', '--batch'], `${run.map((b) => b.id).join('\n')}\n`);
    let pos = 0;
    for (const blob of run) {
      const end = out.indexOf(10, pos);
      const head = out.subarray(pos, end).toString('utf8');
      if (!head.startsWith(`${blob.id} blob `)) { files.unread += 1; lines.push(`history, blob ${blob.id}: could not be read`); break; }
      const size = Number(head.split(' ')[2]);
      const body = out.subarray(end + 1, end + 1 + size);
      pos = end + 1 + size + 1;
      const before = finds.length;
      const marker = `\u0000${blob.id}`;
      search(files, marker, body, { blob: blob.id });
      if (finds.length > before) found.push(blob.id);
    }
  }
  // A find of the history is printed with its file's name, its blob and the oldest commit that holds the blob.
  for (const id of found) {
    const commits = git(['log', '--all', '--format=%H', `--find-object=${id}`]).toString('utf8').trim().split('\n').filter(Boolean);
    const where = `history, ${named.get(id)} (blob ${id}, first in commit ${commits[commits.length - 1] ?? 'not found'})`;
    for (const find of finds) if (find.where === `\u0000${id}`) find.where = where;
  }
  const messages = newPart('commit messages');
  for (const chunk of git(['log', '--all', '--format=%H%n%B%x00']).toString('utf8').split('\0')) {
    const text = chunk.replace(/^\n+/, '');
    if (!text) continue;
    const id = text.slice(0, 40);
    messages.read += 1;
    for (const found of findsIn(text.slice(41))) { const find = { part: messages.name, where: `history, the message of commit ${id}`, ...found }; finds.push(find); lines.push(find); }
  }
}

// The finds against the looked-at list: on it, not on it, and the entries that matched nothing.
const held = heldAgainstList({ finds, list, searched: { history: ask.history, built: ask.built !== null }, broken });
const listedAs = new Map(held.finds.map((f, i) => [finds[i], f.listed]));
const end = secretsEnd({ finds, parts, held, listFaults: list.faults });
const text = [
  ...lines.map((line) => (typeof line === 'string' ? line : `${findLine(line.where, line)}${listedAs.get(line) ? ` (on the looked-at list: ${listedAs.get(line)})` : ''}`)),
  ...list.faults.map((fault) => `looked-at list, fault: ${fault}`),
  ...held.broken.map((name) => `looked-at list, cannot be held against its source: ${name}`),
  ...held.idle.map((name) => `looked-at list, matches no find any longer: ${name}`),
  `secrets: ${end.text}`,
];
for (const line of text) console.log(line);
writeText(rootPath('out', 'work', 'secrets', 'lines.txt'), `${text.join('\n')}\n`);
writeJson(rootPath('out', 'work', 'secrets', 'record.json'), makeRecord('secrets', {
  green: end.green, asked: ask, finds: held.finds.map(({ heldBy, ...find }) => find), kinds: countsByKind(finds), parts, maxBytes: MAX_BYTES,
  lookedAt: { file: LOOKED_AT_FILE, entries: { history: list.history.length, built: list.built.length }, on: held.on.length, notOn: held.off.length, kindsOn: countsByKind(held.on), kindsNotOn: countsByKind(held.off), idle: held.idle, broken: held.broken, notHeld: held.notHeld, faults: list.faults },
}));
process.exit(end.green ? 0 : 1);
