// The files of the live voice, read as text: src/sound/faces.ts, triggers.ts, voice.ts and live.ts, held as
// ./pure.test.ts holds the five files before them, and of-walk.ts, the one reader of the walk.
//
// What is held. The four are sums alone, or the layer over them: each reaches for nothing but the seeded stream and
// the walk's types, as types alone, and for the other files of src/sound; it reads no clock of the machine, draws
// no chance of its own, names no device, no page and no file; it holds no number of the mix. The layer
// (live.ts) holds no number at all and reaches for the sums of voice.ts alone: by the lead's ruling of Dec 14, 2026,
// 3:57 PM MT, it "holds no rule and no number of its own". The reader (of-walk.ts) reads the walk and the hands and
// writes nothing of them; it too names no device, no page, no file and no clock.
//
// And Brandon's three rules for his films, as in ./pure.test.ts: what runs in these files names no music, no joined
// soundtrack, no frame, no chunk and no key.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..', '..');
const SUMS = ['faces.ts', 'triggers.ts', 'voice.ts', 'live.ts'];
const READER = 'of-walk.ts';
const text = (name: string) => readFileSync(resolve(ROOT, 'src/sound', name), 'utf8');
/** The file without its notes: what runs. */
const code = (name: string) => text(name).replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/ .*$/, '')).join('\n');
const importsOf = (name: string) => [...code(name).matchAll(/^\s*import\s+(type\s+)?[^;]*?from\s+'([^']+)';/gm)].map((m) => ({ typeOnly: Boolean(m[1]), from: m[2] }));
const numbersOf = (name: string) => {
  const bare = code(name).replace(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g, "''");
  return [...new Set([...bare.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0]))];
};
const MACHINE = [/\bDate\b/, /\bperformance\b/, /Math\.random/, /\bcrypto\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /\brequestAnimationFrame\b/,
  /AudioContext/, /\bAudio(Buffer|Node|Param|Worklet)\w*/, /\bwindow\b/, /\bdocument\b/, /\bnavigator\b/, /\bglobalThis\b/, /\bprocess\b/,
  /\bfetch\b/, /\bXMLHttpRequest\b/, /\bWebSocket\b/, /node:/, /\bfs\b/, /readFile|writeFile/, /\bconsole\b/, /\blocalStorage\b/];

describe('the files of the live voice', () => {
  it('the five files stand in src/sound', () => {
    const there = readdirSync(resolve(ROOT, 'src/sound'));
    for (const name of [...SUMS, READER]) expect(there, name).toContain(name);
  });

  it.each(SUMS)('%s reaches for nothing but the seeded stream and the walk\'s types, as types alone, and the files of src/sound', (name) => {
    const own = readdirSync(resolve(ROOT, 'src/sound')).map((f) => `./${f}`);
    const imports = importsOf(name);
    for (const i of imports) {
      if (own.includes(i.from)) continue;
      expect(['../core/random.ts', '../walk/contract.ts'], `${name} ${i.from}`).toContain(i.from);
      expect(i.typeOnly, `${name} ${i.from}`).toBe(true);
    }
    expect(code(name), name).not.toMatch(/\brequire\s*\(|\bimport\s*\(/);
    expect(code(name).split('\n').filter((l) => /^\s*import\b/.test(l)).length, name).toBe(imports.length);
    // None of the four reaches for the reader of the walk: the walk is handed to them as plain data.
    expect(imports.map((i) => i.from), name).not.toContain(`./${READER}`);
  });

  it.each([...SUMS, READER])('%s reads no clock of the machine, draws no chance of its own, and names no device, page, file or net', (name) => {
    for (const word of MACHINE) expect(code(name), `${name} ${word}`).not.toMatch(word);
    expect(code(name), name).not.toMatch(/new\s+Stream\b/);
  });

  it.each(SUMS.filter((n) => n !== 'live.ts'))('%s holds no number of the mix: the only numbers written in it are those of the sums themselves', (name) => {
    // As in ./pure.test.ts: 0, 1 and 2 (none, whole, twice; the three axes of a box are counted 0, 1, 2), and 90
    // (a quarter turn, in degrees: faces.ts turns a solid by the layout's degrees).
    const sums = new Set(['0', '1', '2', '90']);
    expect(numbersOf(name).filter((n) => !sums.has(n)), name).toEqual([]);
  });

  it('the layer holds no number at all, and reaches for the sums of voice.ts alone', () => {
    expect(numbersOf('live.ts')).toEqual([]);
    expect(importsOf('live.ts').map((i) => i.from).sort()).toEqual(['../core/random.ts', './voice.ts']);
    // It calls the sums once a tick and no other sum of the mix: no level, side, distance, room or muffle is worked out in it.
    expect(code('live.ts')).toMatch(/voiceAfter\(this\.world, this\.kept, tick, this\.stream\)/);
    for (const word of [/Math\./, /gainOf|dbOf|sidesOf|heardPlay|heardFrom|distanceDb|roomOf|muffleHz\(|variationOf|bedsFor|crossAt|worldDropDb/]) expect(code('live.ts'), String(word)).not.toMatch(word);
  });

  it('chance comes from the stream handed in: the sums of the voice take it as an argument, and the others draw none', () => {
    expect(code('voice.ts')).toMatch(/export function voiceAfter\(world: VoiceWorld, kept: VoiceKept, tick: VoiceTick, stream: Stream\)/);
    for (const name of ['faces.ts', 'triggers.ts']) expect(code(name), name).not.toMatch(/\bStream\b|\.next\(\)|\.fork\(/);
    expect(code('live.ts')).not.toMatch(/\.next\(\)|\.fork\(/);
  });

  it.each([...SUMS, READER])('%s closes off none of the three rules: what runs in it names no music, no joined soundtrack, no frame, no chunk and no key', (name) => {
    for (const word of [/music/i, /soundtrack/i, /\bmux/i, /frame/i, /chunk/i, /encode/i, /cache/i, /hash/i, /fingerprint/i, /mp4/i, /\bwav\b/i, /\bkey\b/i]) {
      expect(code(name), `${name} ${word}`).not.toMatch(word);
    }
  });

  it('the reader reads the walk and the hands and writes nothing of them: it reaches for no file of the page', () => {
    const from = importsOf(READER).map((i) => i.from);
    for (const f of from) expect(f.startsWith('./') || f.startsWith('../walk/') || f.startsWith('../hands/'), f).toBe(true);
    expect(code(READER)).not.toMatch(/\bstate\.[A-Za-z.]+\s*=[^=]|\bworld\.[A-Za-z.]+\s*=[^=]/);
  });
});

// The limiter (the lead's ruling SB-14 of Dec 14, 2026, point 10: "one pure function in src/sound, the same in node
// and in the page"). Held as the sums above are held.
describe('the limiter of the live voice, read as text (src/sound/limiter.ts)', () => {
  const NAME = 'limiter.ts';

  it('reaches for the sums of ./mixing.ts alone: nothing of a page, of the walk or of a machine', () => {
    expect(importsOf(NAME)).toEqual([{ typeOnly: false, from: './mixing.ts' }]);
    expect(code(NAME)).not.toMatch(/\brequire\s*\(|\bimport\s*\(/);
    expect(code(NAME).split('\n').filter((l) => /^\s*import\b/.test(l))).toHaveLength(1);
    // What it reaches for reaches for types alone, so the page's worklet carries these two files and no more.
    expect(importsOf('mixing.ts').every((i) => i.typeOnly)).toBe(true);
  });

  it('reads no clock of the machine, draws no chance, and names no device, page, file or net', () => {
    for (const word of MACHINE) expect(code(NAME), String(word)).not.toMatch(word);
    expect(code(NAME)).not.toMatch(/\bStream\b|\.next\(\)|\.fork\(/);
  });

  it('holds no number of the mix: the only numbers written in it are 0 and 1, and its three numbers are handed in', () => {
    expect(numbersOf(NAME).filter((n) => n !== '0' && n !== '1')).toEqual([]);
    expect(code(NAME)).toMatch(/export function limiterOf\(numbers: LimiterNumbers, sampleRate: number\): Limiter/);
    expect(code(NAME)).toMatch(/const \{ ceilingDb, lookAheadSeconds, releaseSeconds \} = numbers;/);
  });

  it('closes off none of the three rules: what runs in it names no music, no joined soundtrack, no frame, no chunk and no key', () => {
    for (const word of [/music/i, /soundtrack/i, /\bmux/i, /frame/i, /chunk/i, /encode/i, /cache/i, /hash/i, /fingerprint/i, /mp4/i, /\bwav\b/i, /\bkey\b/i]) expect(code(NAME), String(word)).not.toMatch(word);
  });
});
