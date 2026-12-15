// The ring of a room as sums (src/sound/ring.ts; the lead's ruling SB-39 of Dec 14, 2026, point 5). Every number
// here is the test's own, handed in, but for the one case that reads the config's level. Nothing is played and no
// file of a sound is read. How a ring sounds is not held here: nobody has listened.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ringOf, type Ring } from '../../src/sound/ring.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const LONG = { ringSeconds: 5, firstEchoSeconds: 0.0125 };
const SHORT = { ringSeconds: 0.4, firstEchoSeconds: 0.025 };
const LEVEL = { ringDb: -12 };

/** The echoes of a ring, one after the other, until they are too small to count: each what it is of the sound. */
function echoes(ring: Ring): number[] {
  const all: number[] = [];
  for (let echo = ring.firstEcho; Math.abs(echo) > 1e-18; echo *= ring.feedback) all.push(echo);
  return all;
}
const squares = (all: number[]): number => all.reduce((sum, v) => sum + v * v, 0);

describe('the ring of a room', () => {
  it('its delay is the room\'s first echo, and its echoes are 60 dB down after the room\'s ring length', () => {
    for (const room of [LONG, SHORT]) {
      const ring = ringOf(room, LEVEL);
      expect(ring.delaySeconds).toBe(room.firstEchoSeconds);
      // So many echoes come in the ring length; over them the feedback has taken the echoes down by 60 dB.
      const rounds = room.ringSeconds / room.firstEchoSeconds;
      expect(20 * Math.log10(ring.feedback ** rounds)).toBeCloseTo(-60, 9);
      expect(ring.feedback).toBeGreaterThan(0);
      expect(ring.feedback).toBeLessThan(1);
    }
    expect(ringOf(LONG, LEVEL).feedback).toBeCloseTo(10 ** (-3 * 0.0125 / 5), 14);
  });

  it('the whole ring stands at the level under the sound by energy, a long room and a short one alike; the long one has the fainter first echo', () => {
    const long = ringOf(LONG, LEVEL);
    const short = ringOf(SHORT, LEVEL);
    expect(10 * Math.log10(squares(echoes(long)))).toBeCloseTo(-12, 9);
    expect(10 * Math.log10(squares(echoes(short)))).toBeCloseTo(-12, 9);
    expect(long.firstEcho).toBeLessThan(short.firstEcho);
    // No echo is turned over: each is the one before it times the feedback, from the first on.
    expect(long.firstEcho).toBeGreaterThan(0);
    expect(echoes(short)[3]).toBeCloseTo(short.firstEcho * short.feedback ** 3, 15);
  });

  it('the level moves every echo alike and the feedback not at all; 0 dB sets the ring\'s energy to the sound\'s own', () => {
    const at12 = ringOf(SHORT, { ringDb: -12 });
    const at18 = ringOf(SHORT, { ringDb: -18 });
    expect(at18.feedback).toBe(at12.feedback);
    expect(at18.delaySeconds).toBe(at12.delaySeconds);
    expect(20 * Math.log10(at18.firstEcho / at12.firstEcho)).toBeCloseTo(-6, 9);
    expect(squares(echoes(ringOf(LONG, { ringDb: 0 })))).toBeCloseTo(1, 9);
  });

  it('a steady tone whose period goes a whole number of times into the delay is given back at most the first echo over 1 less the feedback, and that is more than the level says', () => {
    const ring = ringOf(LONG, LEVEL);
    // Every echo of such a tone comes back in step with it: what comes back is the sum of the echoes, not of their squares.
    const inStep = echoes(ring).reduce((sum, v) => sum + v, 0);
    expect(inStep).toBeCloseTo(ring.firstEcho / (1 - ring.feedback), 9);
    expect(20 * Math.log10(inStep)).toBeGreaterThan(-12);
    // The tone and what comes back, together, against the tone alone: printed, held by no bound.
    console.log(`A STEADY TONE IN STEP with a ring of ${LONG.ringSeconds} s and a first echo of ${LONG.firstEchoSeconds * 1000} ms at ${LEVEL.ringDb} dB: tone and ring together stand ${(20 * Math.log10(1 + inStep)).toFixed(2)} dB over the tone alone.`);
  });

  it('at the config\'s level a broad sound and its ring together stand 0.27 dB over the sound alone by power', () => {
    const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { mix: { roomRingDb: number } };
    const ring = ringOf(SHORT, { ringDb: config.mix.roomRingDb });
    const over = 10 * Math.log10(1 + squares(echoes(ring)));
    expect(over).toBeCloseTo(10 * Math.log10(1 + 10 ** (config.mix.roomRingDb / 10)), 9);
    expect(Number(over.toFixed(2))).toBe(0.27);
  });

  it('refuses a room with no time over 0 and a level that is no number, each by its name, and fills nothing in', () => {
    expect(() => ringOf({ ringSeconds: 0, firstEchoSeconds: 0.02 }, LEVEL)).toThrow('`ringSeconds`');
    expect(() => ringOf({ ringSeconds: Number.POSITIVE_INFINITY, firstEchoSeconds: 0.02 }, LEVEL)).toThrow('`ringSeconds`');
    expect(() => ringOf({ ringSeconds: 1, firstEchoSeconds: -0.02 }, LEVEL)).toThrow('`firstEchoSeconds`');
    expect(() => ringOf({ ringSeconds: 1 } as never, LEVEL)).toThrow('`firstEchoSeconds`');
    expect(() => ringOf(SHORT, { ringDb: Number.NaN })).toThrow('`ringDb`');
    expect(() => ringOf(SHORT, {} as never)).toThrow('`ringDb`');
    expect(() => ringOf(SHORT, { ringDb: '-12' } as never)).toThrow('`ringDb`');
  });
});

describe('the text of the ring\'s sums', () => {
  const text = readFileSync(resolve(ROOT, 'src/sound/ring.ts'), 'utf8');
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/ .*$/, '')).join('\n');

  it('reaches for nothing, reads no clock of the machine, draws no chance and names no device, page, file or net', () => {
    expect(code).not.toMatch(/^\s*import\b/m);
    expect(code).not.toMatch(/\brequire\s*\(|\bimport\s*\(/);
    for (const word of [/\bDate\b/, /\bperformance\b/, /Math\.random/, /\bcrypto\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /AudioContext/, /\bAudio(Buffer|Node|Param|Worklet)\w*/, /\bwindow\b/, /\bdocument\b/,
      /\bnavigator\b/, /\bglobalThis\b/, /\bprocess\b/, /\bfetch\b/, /node:/, /readFile|writeFile/, /\bconsole\b/, /\bStream\b/]) expect(code, String(word)).not.toMatch(word);
  });

  it('holds no number of the mix: the only numbers written in it are those of the sums themselves', () => {
    // 0 and 1 (none, whole); 10 and 20 (a level in dB is 20 times the log to the base 10); 60 (Sabine's rule names
    // the ring length as the time until the sound is 60 dB down: src/sound/mixing.ts, `ringSeconds`). The level of
    // the ring, minus 12, is the config's and stands nowhere in the code.
    const sums = new Set(['0', '1', '10', '20', '60']);
    const bare = code.replace(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g, "''");
    const found = [...bare.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0]);
    expect([...new Set(found)].filter((n) => !sums.has(n))).toEqual([]);
    expect(found).toContain('60');
  });
});
