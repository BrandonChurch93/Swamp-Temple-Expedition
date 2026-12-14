// The addresses the tests and the tools open, read from their text (the lead's word SP-2 of Dec 14, 2026, point 1,
// proof ii): the first view stands at every address that holds no word the page itself reads
// (src/capture/first-view.ts, ADDRESS_WORDS), so an address a test or a tool opens must be wholly plain, where the
// first view is meant, or hold one of those words, where the page must start by itself. An address of stray words
// alone would stand behind the first view and wait for a press no test gives.
//
// No test file: a reader, used by tests/core/first-view.test.ts, and run by hand for its count:
//   node tests/core/first-view-addresses.mjs
//
// What is read, in every .mjs, .ts and .js file under tests/ and tools/ (this file and the first view's own tests
// left out): each `new URLSearchParams(...)`, each call of `openAt(...)` and `openInFrame(...)` (the doors of
// tests/core/page.test.mjs), and each `.goto(...)` whose text holds a question mark and a word written out.
// What a place is told as:
//   - 'plain'      an object written out with nothing in it: the plain address;
//   - 'page word'  an object written out that holds a word of the list, whatever else it holds;
//   - 'stray'      an object written out that holds words and none of the list: the fault this reader is for;
//   - 'unread'     an object written out whose words cannot be read (a spread or a computed key, and no word of the list beside it);
//   - 'handed on'  a name and no object: a parameter, or a text that is no address a page is sent to. Where the same
//                  file holds `const <name> = { ... }` that object is read as a place of its own.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OWN = /^tests\/core\/first-view[^/]*$/;

/** Every file under a folder whose name ends as a script's does. */
function filesUnder(folder) {
  const found = [];
  for (const name of readdirSync(folder).sort()) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) found.push(...filesUnder(path));
    else if (/\.(mjs|ts|js)$/.test(name)) found.push(path);
  }
  return found;
}

/** The text from `from` to the comma or the closing bracket that ends the first argument there. */
function firstArgument(text, from) {
  let depth = 0;
  let quote = null;
  for (let i = from; i < text.length; i += 1) {
    const c = text[i];
    if (quote !== null) {
      if (c === '\\') i += 1;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '\'' || c === '"' || c === '`') quote = c;
    else if ('({['.includes(c)) depth += 1;
    else if (')}]'.includes(c)) {
      if (depth === 0) return text.slice(from, i);
      depth -= 1;
    } else if (c === ',' && depth === 0) return text.slice(from, i);
  }
  return text.slice(from);
}

/** The pieces of an object written out, cut at its own commas. */
function piecesOf(literal) {
  const inner = literal.trim().slice(1, -1);
  const pieces = [];
  let depth = 0;
  let quote = null;
  let from = 0;
  for (let i = 0; i < inner.length; i += 1) {
    const c = inner[i];
    if (quote !== null) {
      if (c === '\\') i += 1;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '\'' || c === '"' || c === '`') quote = c;
    else if ('({['.includes(c)) depth += 1;
    else if (')}]'.includes(c)) depth -= 1;
    else if (c === ',' && depth === 0) {
      pieces.push(inner.slice(from, i));
      from = i + 1;
    }
  }
  pieces.push(inner.slice(from));
  return pieces.map((piece) => piece.trim()).filter((piece) => piece !== '');
}

/**
 * What an object written out is told as. `words` is the page's list; `named` gives the word of a constant that
 * stands as a computed key (`[PART_WORD]`), where the reader knows it.
 */
export function toldOf(literal, words, named = {}) {
  const pieces = piecesOf(literal);
  if (pieces.length === 0) return 'plain';
  let unread = false;
  for (const piece of pieces) {
    const plain = /^(?:'([^']*)'|"([^"]*)"|([A-Za-z_$][\w$]*))\s*(?::|$)/.exec(piece);
    const computed = /^\[\s*([A-Za-z_$][\w$]*)\s*\]\s*:/.exec(piece);
    const word = plain ? (plain[1] ?? plain[2] ?? plain[3]) : computed && Object.hasOwn(named, computed[1]) ? named[computed[1]] : null;
    if (word === null) unread = true;
    else if (words.includes(word)) return 'page word';
  }
  return unread ? 'unread' : 'stray';
}

/** The row of a place in a text, counted from 1. */
const rowAt = (text, at) => text.slice(0, at).split('\n').length;

/** Whether the place stands in a comment of its own row. */
function inComment(text, at) {
  const start = text.lastIndexOf('\n', at - 1) + 1;
  return /^\s*(\/\/|\*|\/\*)/.test(text.slice(start, at)) || /\/\/[^'"`]*$/.test(text.slice(start, at));
}

/**
 * Every place under tests/ and tools/ that builds or opens an address, each with its file, its row, the door, what
 * was handed and what it is told as. `words` is the page's list; `named` as in toldOf.
 */
export function addressesOpened(words, named = {}, root = ROOT) {
  const places = [];
  for (const path of [...filesUnder(join(root, 'tests')), ...filesUnder(join(root, 'tools'))]) {
    const file = relative(root, path).split('\\').join('/');
    if (OWN.test(file)) continue;
    const text = readFileSync(path, 'utf8');
    const seen = new Set();
    const add = (at, door, handed) => {
      const arg = handed.trim();
      const row = rowAt(text, at);
      if (arg.startsWith('{')) {
        places.push({ file, row, door, handed: arg, told: toldOf(arg, words, named) });
        return;
      }
      places.push({ file, row, door, handed: arg, told: 'handed on' });
      if (!/^[A-Za-z_$][\w$]*$/.test(arg) || seen.has(arg)) return;
      seen.add(arg);
      const made = new RegExp(`\\bconst ${arg.replace(/\$/g, '\\$')} = (?=\\{)`, 'g');
      for (let m = made.exec(text); m !== null; m = made.exec(text)) {
        if (inComment(text, m.index)) continue;
        const literal = firstArgument(text, m.index + m[0].length).replace(/;\s*$/, '');
        places.push({ file, row: rowAt(text, m.index), door: `const ${arg}`, handed: literal.trim(), told: toldOf(literal, words, named) });
      }
    };
    for (const [door, find] of [
      ['new URLSearchParams', /\bnew URLSearchParams\(/g],
      ['openAt', /(?<!function )\bopenAt\(/g],
      ['openInFrame', /\bopenInFrame\(/g],
    ]) {
      for (let m = find.exec(text); m !== null; m = find.exec(text)) {
        if (inComment(text, m.index)) continue;
        add(m.index, door, firstArgument(text, m.index + m[0].length));
      }
    }
    // An address written out as letters: `.goto(...)` with a question mark and a word behind it.
    const sent = /\.goto\(/g;
    for (let m = sent.exec(text); m !== null; m = sent.exec(text)) {
      if (inComment(text, m.index)) continue;
      const handed = firstArgument(text, m.index + m[0].length);
      const written = [...handed.matchAll(/[?&]([A-Za-z_][\w-]*)=/g)].map((one) => one[1]);
      if (written.length === 0) continue;
      places.push({ file, row: rowAt(text, m.index), door: '.goto', handed: handed.trim(), told: written.some((word) => words.includes(word)) ? 'page word' : 'stray' });
    }
    // The same, where the address is made a line before it is sent: `?word=` in a template of the server's address.
    const made = /\$\{[\w.]*url\}\?([A-Za-z_][\w-]*)=/g;
    for (let m = made.exec(text); m !== null; m = made.exec(text)) {
      if (inComment(text, m.index)) continue;
      places.push({ file, row: rowAt(text, m.index), door: 'address written out', handed: m[0], told: words.includes(m[1]) ? 'page word' : 'stray' });
    }
  }
  return places;
}

/** How many places are told as each word. */
export function countOf(places) {
  const count = {};
  for (const place of places) count[place.told] = (count[place.told] ?? 0) + 1;
  return count;
}

// Run by hand: the count, and every place that is not an object with a page word.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const src = readFileSync(join(ROOT, 'src', 'capture', 'first-view.ts'), 'utf8');
  const list = /ADDRESS_WORDS: readonly string\[\] = \[([^\]]*)\]/.exec(src);
  if (!list) throw new Error('src/capture/first-view.ts holds no ADDRESS_WORDS written out as a list.');
  const words = [...list[1].matchAll(/'([^']*)'/g)].map((one) => one[1]);
  const named = { PART_WORD: 'part', LOOK_WORD: 'look', WORDS_WORD: 'words', TURN_WORD: 'turn', TAKE_WORD: 'take', CATCH_UP_WORD: 'catchup' };
  const places = addressesOpened(words, named);
  console.log(`words of the list: ${words.length}; places read: ${places.length}; ${JSON.stringify(countOf(places))}`);
  for (const place of places) if (place.told !== 'page word') console.log(`${place.told}: ${place.file}:${place.row} ${place.door}(${place.handed.slice(0, 90)})`);
}
