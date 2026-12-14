// The pure files of the world's sound (src/sound/mixing.ts, beds.ts, life.ts, loops.ts, setback.ts), read as text.
// What is held: each is sums alone. It reaches for nothing but the seeded stream and the walk's types; it reads no
// clock of the machine, draws no chance of its own, names no device, no page and no file; and it holds no number of
// the mix: every number is an argument.
//
// And three rules of Brandon's for his films, which these files must not close off: the world's sound, his music
// and the joined soundtrack are three files of their own; his music file is never changed; nothing of the sound
// stands in a key that decides whether a frame is drawn again or a chunk encoded again. These files work the
// world's sound alone: they name no music, no joined soundtrack, no frame, no chunk and no key of either.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..', '..');
const FILES = ['beds.ts', 'life.ts', 'loops.ts', 'mixing.ts', 'setback.ts'];
const text = (name: string) => readFileSync(resolve(ROOT, 'src/sound', name), 'utf8');
/** The file without its notes: what runs. */
const code = (name: string) => text(name).replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/ .*$/, '')).join('\n');

describe('the pure files of the world\'s sound', () => {
  it('the five files stand in src/sound', () => {
    const there = readdirSync(resolve(ROOT, 'src/sound'));
    for (const name of FILES) expect(there, name).toContain(name);
  });

  it.each(FILES)('%s reaches for nothing but the seeded stream and the walk\'s types, and for those as types alone', (name) => {
    const imports = [...code(name).matchAll(/^\s*import\s+(type\s+)?[^;]*?from\s+'([^']+)';/gm)].map((m) => ({ typeOnly: Boolean(m[1]), from: m[2] }));
    for (const i of imports) {
      expect(['../core/random.ts', '../walk/contract.ts'], `${name} ${i.from}`).toContain(i.from);
      expect(i.typeOnly, `${name} ${i.from}`).toBe(true);
    }
    expect(code(name), name).not.toMatch(/\brequire\s*\(|\bimport\s*\(/);
    // Every row that begins with import is one of those counted above.
    expect(code(name).split('\n').filter((l) => /^\s*import\b/.test(l)).length, name).toBe(imports.length);
  });

  it.each(FILES)('%s reads no clock of the machine, draws no chance of its own, and names no device, page, file or net', (name) => {
    const c = code(name);
    for (const word of [/\bDate\b/, /\bperformance\b/, /Math\.random/, /\bcrypto\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /\brequestAnimationFrame\b/,
      /AudioContext/, /\bAudio(Buffer|Node|Param|Worklet)\w*/, /\bwindow\b/, /\bdocument\b/, /\bnavigator\b/, /\bglobalThis\b/, /\bprocess\b/,
      /\bfetch\b/, /\bXMLHttpRequest\b/, /\bWebSocket\b/, /node:/, /\bfs\b/, /readFile|writeFile/, /\bconsole\b/, /\blocalStorage\b/]) {
      expect(c, `${name} ${word}`).not.toMatch(word);
    }
  });

  it.each(FILES)('%s holds no number of the mix: the only numbers written in it are those of the sums themselves', (name) => {
    // The numbers of a sum, not of the mix: 0, 1 and 2 (none, whole, twice); 4 (Sabine's mean way between two
    // faces, four volumes over the area); 10 and 20 (a level in dB is 20 times the log to the base 10); 1200 (the
    // cents of an octave). Any other number written in the code would be a number of the mix held here.
    const sums = new Set(['0', '1', '2', '4', '10', '20', '1200']);
    const bare = code(name).replace(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g, "''");
    const found = [...bare.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0]);
    const other = [...new Set(found)].filter((n) => !sums.has(n));
    expect(other, name).toEqual([]);
  });

  it.each(FILES)('%s closes off none of the three rules: what runs in it names no music, no joined soundtrack, no frame, no chunk and no key', (name) => {
    // The notes may say so in words (mixing.ts says that it names no music); what runs may not name them at all.
    const c = code(name);
    for (const word of [/music/i, /soundtrack/i, /\bmux/i, /frame/i, /chunk/i, /encode/i, /cache/i, /hash/i, /fingerprint/i, /mp4/i, /\bwav\b/i, /\bkey\b/i]) {
      expect(c, `${name} ${word}`).not.toMatch(word);
    }
  });

  it('chance comes from a stream handed in: no file makes a stream of its own, and the two that draw take it as an argument', () => {
    for (const name of FILES) expect(code(name), name).not.toMatch(/new\s+Stream\b/);
    expect(code('mixing.ts')).toMatch(/export function variationOf\(stream: Stream,/);
    expect(code('life.ts')).toMatch(/export function lifePlays\(stream: Stream,/);
    for (const name of ['beds.ts', 'loops.ts', 'setback.ts']) expect(code(name), name).not.toMatch(/\bStream\b|\.next\(\)|\.fork\(/);
  });
});
