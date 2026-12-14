// The page's words stand in src/copy.ts (kit/02-SUBJECT.md, The page: "The page's words live in `src/copy.ts` and
// the config; no em dashes or exclamation points."). What is read here, by name:
//   - src/copy.ts: every sentence and label the visitor's page itself says;
//   - index.html: the words that are painted before any script has run stand there as letters, and each of them
//     is one of src/copy.ts's, letter for letter; the title is the config's `name`;
//   - src/main.ts and src/capture/loading.ts, which take their words from src/copy.ts and hold none of their own.
// No page, nothing drawn.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as copy from '../../src/copy.ts';
import { LOADING_WORDS as handedOn } from '../../src/capture/loading.ts';

const ROOT = resolve(__dirname, '..', '..');
const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
const main = readFileSync(resolve(ROOT, 'src/main.ts'), 'utf8');
const loading = readFileSync(resolve(ROOT, 'src/capture/loading.ts'), 'utf8');
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { name: string };

/** Every word of src/copy.ts by its name: a sentence or a label, or a list of them. */
const named: [string, unknown][] = Object.entries(copy as Record<string, unknown>);
const all: [string, string][] = named.flatMap(([name, value]) => (
  typeof value === 'string' ? [[name, value] as [string, string]] : Array.isArray(value) ? value.map((line: unknown, i: number) => [`${name}[${i}]`, String(line)] as [string, string]) : []
));

/** The words of index.html's body as a browser would lay them: what stands between its tags, the script left out. */
function wordsOfBody(page: string): string[] {
  const body = page.slice(page.indexOf('<body>') + '<body>'.length, page.indexOf('</body>'));
  return body
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .split(/<[^>]*>/)
    .map((text) => text.replace(/\s+/g, ' ').trim())
    .filter((text) => text !== '');
}

describe('the page\'s words stand in src/copy.ts', () => {
  it('holds words alone: every name it gives out is a sentence or a label, or a list of them, and it imports nothing', () => {
    const source = readFileSync(resolve(ROOT, 'src/copy.ts'), 'utf8');
    expect(source).not.toMatch(/^\s*import\b/m);
    expect(all.length).toBeGreaterThan(0);
    for (const [name, value] of named) {
      expect(typeof value === 'string' || (Array.isArray(value) && value.every((line: unknown) => typeof line === 'string')), name).toBe(true);
    }
    for (const [name, words] of all) expect(words.trim(), name).toBe(words);
  });

  it('no em dash and no exclamation point; plain letters, and no sign that a page reads as markup', () => {
    for (const [name, words] of all) {
      expect(words, name).not.toMatch(/[\u2012-\u2015!]/);
      expect(words, name).toMatch(/^[\x20-\x7e]*$/);
      expect(words, name).not.toMatch(/[<>&]/);
    }
  });

  it('says nothing that reads as a game: no game, level, player, score, lives or health', () => {
    for (const [name, words] of all) expect(words, name).not.toMatch(/\b(game|level|player|score|lives|health)\b/i);
  });

  it('every word that stands in index.html\'s body as letters is one of src/copy.ts\'s, letter for letter', () => {
    const known = new Set(all.map(([, words]) => words));
    const found = wordsOfBody(html);
    expect(found.length).toBeGreaterThan(0);
    for (const words of found) expect(known.has(words), `index.html says "${words}", which src/copy.ts does not hold`).toBe(true);
  });

  it('the words painted before any script stand in index.html at their places: the loading line, the old panel\'s button and box, the noscript line', () => {
    expect(html.split(`<p id="loading" role="status">${copy.LOADING_WORDS}</p>`).length).toBe(2);
    expect(html.split(`<button id="enter" type="button">${copy.ENTER_HEADSET_WORDS}</button>`).length).toBe(2);
    expect(html.split(`<label><input id="smooth" type="checkbox" /> ${copy.SMOOTH_TURNING_WORDS}</label>`).length).toBe(2);
    expect(html.split(`<noscript>${copy.NOSCRIPT_WORDS}</noscript>`).length).toBe(2);
  });

  it('the name of the piece is the config\'s: the page\'s title is it, and the two sentences that name the piece begin with it', () => {
    expect(html.split(`<title>${config.name}</title>`).length).toBe(2);
    expect(copy.NOSCRIPT_WORDS.startsWith(`${config.name} `)).toBe(true);
    expect(copy.CANNOT_START_WORDS.startsWith(`${config.name} `)).toBe(true);
    expect(copy.COULD_NOT_ENTER_WORDS).toBe(`${config.name} could not enter the headset.`);
    expect(copy.WALKED_ELSEWHERE_WORDS.startsWith(`${config.name} `)).toBe(true);
  });

  it('the size the loading line names is the measured size of what a plain address fetches until the world is ready, to the nearest 5 MB', () => {
    // Measured Dec 14, 2026 on the site as it is built from this side line (vite build, no config named), served by
    // tools/lib/serve.mjs, which sends each file whole and unpacked, and opened at the plain address in the
    // workspace's browser until the loading line had gone: 405 files came over the network, each answered 200
    // (the page 6,361 bytes; 6 scripts 3,994,815 bytes; 398 files of models 160,395,180 bytes, at the tier of a
    // plain address, rough). The sum is their sizes on disk. A host that packs its answers sends fewer bytes; the
    // number goes stale when the models change, and this case then says so only if the words change without it.
    const MEASURED_BYTES = 6361 + 3994815 + 160395180;
    expect(MEASURED_BYTES).toBe(164396356);
    const megabytes = Math.round(MEASURED_BYTES / 1e6 / 5) * 5;
    expect(megabytes).toBe(165);
    const named = [...copy.LOADING_WORDS.matchAll(/(\d+) MB/g)].map((m) => Number(m[1]));
    expect(named).toEqual([megabytes]);
    // No other of the page's words names a size.
    for (const [name, words] of all) if (words !== copy.LOADING_WORDS) expect(words, name).not.toMatch(/\d+\s*(?:MB|GB|KB)/);
  });

  it('src/capture/loading.ts hands on the loading line of src/copy.ts and holds no words of its own', () => {
    expect(handedOn).toBe(copy.LOADING_WORDS);
    expect(loading).toContain("export { LOADING_WORDS } from '../copy.ts';");
    expect(loading).not.toContain(copy.LOADING_WORDS);
  });

  it('src/main.ts takes its words from src/copy.ts: it holds none of them as letters, and what it writes on the page is handed to it or begins with a name', () => {
    expect(main).toMatch(/import \{[^}]*\bCANNOT_START_WORDS\b[^}]*\} from '\.\/copy\.ts';/);
    for (const [name, words] of all) expect(main.includes(words), name).toBe(false);
    expect(main).not.toContain(config.name);
    // Every place the page's start writes words on the page: a name, nothing, or a line that begins with a name.
    const written = [...main.matchAll(/\.textContent = ([^;]*);/g)].map((m) => m[1]);
    expect(written.length).toBeGreaterThan(0);
    for (const right of written) expect(right, `src/main.ts writes ${right}`).toMatch(/^(?:[A-Za-z_][\w.]*(?:\([\w., ]*\))?|''|`\$\{[A-Z_]+\}[^`]*`)$/);
  });
});
