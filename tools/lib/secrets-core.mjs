// The reading of `npm run secrets` (kit/09-QA-GAUNTLET.md, The public repository: "No key, token or password in any
// tracked file or in the history of this build: search for key-shaped strings (`sk_` followed by letters and digits)
// and for long random strings."). Plain functions on text: nothing here reads a disk or a store.
//
// The one rule of what comes out of here: a find is told by its row and its KIND, never by its letters. No function
// of this file hands back the string it found, or any part of it; a caller cannot print what it was never given.
//
// The shapes below are written so that none of them finds itself: this file is a tracked file and is searched too.

/** A file's bytes are read as text where no zero byte stands in their first part. Anything else is not searched. */
export const TEXT_PROBE_BYTES = 8192;
export function isText(bytes) {
  const end = Math.min(bytes.length, TEXT_PROBE_BYTES);
  for (let i = 0; i < end; i += 1) if (bytes[i] === 0) return false;
  return true;
}

/**
 * A long random string: the numbers of the search. A run is letters, digits and the four signs a key may hold
 * (+ / _ -). A path, an address or a name written with hyphens is such a run too, so the run is cut where a part
 * of it between two signs reads as a word, and what is left between two words, a stretch, is what is judged.
 */
export const RANDOM = Object.freeze({
  // A stretch shorter than this is not judged.
  minLength: 32,
  // A run longer than this is data laid into a text (a picture, a font, a sound as base64), not a key: not judged.
  maxLength: 256,
  // Bits a letter, by the count of each letter in the stretch: the least for a stretch of mixed letters and
  // digits, and for one of hex digits alone.
  minBitsMixed: 4,
  minBitsHex: 3.2,
  // Of the pairs of neighbours in a stretch, the share that are of one class (two small letters, two capitals, two
  // digits). Words keep neighbours alike; a random string of letters and digits does not. Over this share a part
  // reads as a word, and a stretch as no random string. Two numbers: a random string of both cases and digits
  // has about a third of its pairs alike, one of a single case and digits about six in ten.
  maxSameClass: 0.62,
  maxSameClassOneCase: 0.78,
  // A part of at least this length is judged by that share; a shorter part is a word where it is all small
  // letters, all capitals, all digits, or one capital and then small letters.
  wordByShareFrom: 8,
  wordFrom: 4,
  // A part of at least `nameFrom` letters that holds both cases reads as a name written in camel case, and ends a
  // stretch as a word does, where at least this share of its letters stands in words of three small letters or
  // more. A random string of both cases and digits has about one letter in six so.
  nameFrom: 16,
  minCamelShare: 0.6,
  // A sum's own lengths, in hex digits (md5, sha1 and git's ids, sha256, sha512): a part of hex digits alone
  // of one of these lengths is a sum and is not found. The tree is full of them, each beside the file it names.
  sumLengths: [32, 40, 64, 128],
});

const bitsOf = (s) => {
  const counts = new Map();
  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);
  let bits = 0;
  for (const n of counts.values()) bits -= (n / s.length) * Math.log2(n / s.length);
  return bits;
};
const classOf = (c) => (c >= '0' && c <= '9' ? 9 : c >= 'a' && c <= 'z' ? 1 : c >= 'A' && c <= 'Z' ? 2 : 0);
/** The share of neighbouring pairs of one class, among the pairs of letters and digits of a text. */
function sameClassShare(text) {
  let pairs = 0; let same = 0;
  for (let i = 1; i < text.length; i += 1) {
    const a = classOf(text[i - 1]); const b = classOf(text[i]);
    if (a === 0 || b === 0) continue;
    pairs += 1; if (a === b) same += 1;
  }
  return pairs === 0 ? 1 : same / pairs;
}
const isHex = (text) => /^[0-9a-f]+$/.test(text) || /^[0-9A-F]+$/.test(text);
const shareLimit = (text) => (/[a-z]/.test(text) && /[A-Z]/.test(text) ? RANDOM.maxSameClass : RANDOM.maxSameClassOneCase);
// A part of hex digits that holds a digit is never a word by its share of like neighbours: it is the short name of a
// commit or a piece of a sum, and stays in the stretch.
const isWord = (part) => part.length >= RANDOM.wordFrom
  && (/^(?:[a-z]+|[A-Z]+|[0-9]+|[A-Z][a-z]+)$/.test(part) || (part.length >= RANDOM.wordByShareFrom && !isHex(part) && sameClassShare(part) > shareLimit(part)));
// A part of hex digits alone, of a sum's own length, is a sum wherever it stands: alone, or as the name of a file or
// of a folder (a sum, then a hyphen and a number, then the file's kind). It ends a stretch as a word does.
const isSum = (part) => RANDOM.sumLengths.includes(part.length) && isHex(part);
// A name written in camel case (wordsLikeThese9AndMore): of a part that holds both cases, the share of its letters
// that stand in words of at least three small letters, with or without a capital before them.
const camelShare = (part) => [...part.matchAll(/[A-Z]?[a-z]{3,}/g)].reduce((n, m) => n + m[0].length, 0) / part.length;
const isName = (part) => part.length >= RANDOM.nameFrom && /[a-z]/.test(part) && /[A-Z]/.test(part) && camelShare(part) >= RANDOM.minCamelShare;
const ID_SHAPE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Whether a stretch reads as a long random string. */
function isRandom(stretch) {
  if (stretch.length < RANDOM.minLength) return false;
  // an id written as five groups of hex digits names a thing and is no key by its shape alone; where such an id is
  // set to a name that says key, token or secret, the kind for that finds it
  if (ID_SHAPE.test(stretch)) return false;
  const letters = stretch.replace(/[+/_-]/g, '');
  if (isHex(letters)) {
    return bitsOf(letters) >= RANDOM.minBitsHex;
  }
  if (!/[0-9]/.test(letters) || !/[A-Za-z]/.test(letters)) return false;
  return bitsOf(letters) >= RANDOM.minBitsMixed && sameClassShare(stretch) <= shareLimit(letters);
}

/** The places of a row where a long random string stands, as [start, end). */
function randomPlaces(row) {
  const found = [];
  for (const m of row.matchAll(/[A-Za-z0-9+/_-]{32,}/g)) {
    const run = m[0];
    if (run.length > RANDOM.maxLength) continue;
    // a sum written as the lock file and the web write it: its kind, then a hyphen or a colon, then the sum
    if (/^sha(?:1|256|384|512)-/i.test(run) || /sha(?:1|256|384|512)[-:]$/i.test(row.slice(Math.max(0, m.index - 7), m.index))) continue;
    // parts between signs; a stretch is what lies between two parts that read as words
    let at = 0; let start = -1; let end = -1;
    const close = () => { if (start >= 0 && isRandom(run.slice(start, end))) found.push([m.index + start, m.index + end]); start = -1; };
    for (const part of run.split(/([+/_-]+)/)) {
      if (part !== '' && !/^[+/_-]+$/.test(part)) {
        if (isWord(part) || isSum(part) || isName(part)) close();
        else { if (start < 0) start = at; end = at + part.length; }
      }
      at += part.length;
    }
    close();
  }
  return found;
}

/**
 * The kinds, each with its shape. `find(row)` gives the places of a row where the shape stands, as [start, end).
 * A kind's name is what is printed of a find.
 */
const shaped = (pattern) => (row) => [...row.matchAll(pattern)].map((m) => [m.index, m.index + m[0].length]);
export const KINDS = Object.freeze([
  // the kit's own shape, and the same shape as other services write it
  { kind: 'key that begins sk_', find: shaped(/(?<![A-Za-z0-9_])sk_(?:live_|test_)?[A-Za-z0-9]{16,}/g) },
  { kind: 'key that begins sk-', find: shaped(/(?<![A-Za-z0-9_-])sk-(?:proj-|ant-|or-)?[A-Za-z0-9_-]{20,}/g) },
  { kind: 'private key block', find: shaped(/-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----/g) },
  { kind: 'GitHub token', find: shaped(/(?<![A-Za-z0-9_])(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})/g) },
  { kind: 'npm token', find: shaped(/(?<![A-Za-z0-9_])npm_[A-Za-z0-9]{36}(?![A-Za-z0-9])/g) },
  { kind: 'AWS access key id', find: shaped(/(?<![A-Z0-9])(?:AKIA|ASIA)[0-9A-Z]{16}(?![A-Z0-9])/g) },
  { kind: 'Google API key', find: shaped(/(?<![A-Za-z0-9_-])AIza[0-9A-Za-z_-]{35}(?![0-9A-Za-z_-])/g) },
  { kind: 'Slack token', find: shaped(/(?<![A-Za-z0-9])xox[abeoprs]-[0-9A-Za-z-]{10,}/g) },
  { kind: 'web token (JWT)', find: shaped(/(?<![A-Za-z0-9_-])eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) },
  { kind: 'bearer token', find: shaped(/\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/g) },
  { kind: 'address with a password', find: shaped(/\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@"'`<>]+:[^\s/@"'`<>${}]{3,}@[A-Za-z0-9[]/g) },
  // a password, a secret, a token or a key set to a written value: name, then : or =, then the value in quotes
  { kind: 'password or key set in the text', find: (row) => [...row.matchAll(/(?<![A-Za-z0-9])(?:pass(?:word|wd)?|secret|token|api[_-]?key|access[_-]?key|auth[_-]?key|private[_-]?key|client[_-]?secret)["'`]?\s*[:=]\s*(["'`])([^"'`\s]{12,})\1/gi)]
    .filter((m) => /[0-9]/.test(m[2]) && /[A-Za-z]/.test(m[2]) && !/^[a-z]+:\/\//i.test(m[2]) && bitsOf(m[2]) >= 3)
    .map((m) => [m.index, m.index + m[0].length]) },
  { kind: 'long random string', find: randomPlaces },
]);

/** The names of the kinds, in the order they are looked for. */
export const KIND_NAMES = Object.freeze(KINDS.map((k) => k.kind));

/**
 * The finds of a text: [{ row, kind }], rows counted from 1, in the order of the rows. A place of a row is given to
 * the first kind that finds it: a key that begins sk_ is not also a long random string. Two finds of one kind in one
 * row are two finds. Nothing of the found string is handed back.
 */
export function findsIn(text) {
  const finds = [];
  const rows = String(text).split('\n');
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (row.length < 8) continue;
    const taken = [];
    for (const { kind, find } of KINDS) {
      for (const [start, end] of find(row)) {
        if (taken.some(([a, b]) => start < b && end > a)) continue;
        taken.push([start, end]);
        finds.push({ row: i + 1, kind });
      }
    }
  }
  return finds;
}

/** One line a find, as the command prints it: where, the row, the kind. */
export const findLine = (where, find) => `${where}:${find.row}: ${find.kind}`;

/** The count of finds by kind, as "3 long random string, 1 key that begins sk_", in the order of KINDS; "none" for none. */
export function countsByKind(finds) {
  const said = KIND_NAMES.map((kind) => [kind, finds.filter((f) => f.kind === kind).length]).filter(([, n]) => n > 0);
  return said.length ? said.map(([kind, n]) => `${n} ${kind}`).join(', ') : 'none';
}

/**
 * What the command was asked. `--built <folder>` searches a built folder as well; `--history` searches every file
 * and every commit message of every commit the store holds. Throws on a flag with no folder.
 */
export function secretsAsk(flags) {
  if (flags.built === true || flags.built === '') throw new Error('--built names no folder: write it as --built <folder>');
  return { built: typeof flags.built === 'string' ? flags.built : null, history: Boolean(flags.history) };
}

/** The end of the command: green where nothing was found, and what was and was not read. */
export function secretsEnd({ finds, parts }) {
  const read = parts.map((p) => `${p.name}: ${p.read} read${p.notText ? `, ${p.notText} not text and not searched` : ''}${p.tooLarge ? `, ${p.tooLarge} over the size read and not searched` : ''}${p.unread ? `, ${p.unread} could not be read` : ''}`).join('; ');
  const unread = parts.reduce((n, p) => n + (p.unread ?? 0), 0);
  const green = finds.length === 0 && unread === 0;
  const words = finds.length ? `${finds.length} find(s): ${countsByKind(finds)}` : unread ? `nothing found in what was read, and ${unread} file(s) could not be read` : 'nothing found that has the shape of a key, a token or a password';
  return { green, text: `${green ? 'green' : 'NOT green'}: ${words}. ${read}` };
}
