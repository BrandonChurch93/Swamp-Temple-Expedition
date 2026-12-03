// The take handed to autopilot: which words name a file of the site, where a take ends, and what the stats line says.
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { endOfTake, handedText, hasEnded, isPacked, isSiteTake, TAKE_WORD, textOfTake, type Handed } from './handed.ts';

/** Two ticks a frame, as a clock with twice as many ticks as frames gives them. */
const tickOfFrame = (index: number) => index * 2;

describe('the take handed to autopilot', () => {
  it('is named by one word of the address, and only as a file of the site itself', () => {
    expect(TAKE_WORD).toBe('take');
    for (const word of ['takes/whole.take.json', 'a.json', 'one/two/three_4-5.take.json']) expect(isSiteTake(word), word).toBe(true);
    for (const word of ['', 'takes/whole.take', 'https://elsewhere.invalid/a.json', '//elsewhere.invalid/a.json', '/a.json', '../a.json', 'takes/../a.json', 'takes/.hidden.json', 'takes//a.json', 'a b.json', 'a.json?x=1', 'takes\\a.json']) {
      expect(isSiteTake(word), word).toBe(false);
    }
  });

  it('is read plain or packed with gzip, told by its first two bytes: the text inside is the same, and a broken packed file is a fault', async () => {
    const text = JSON.stringify({ take: { preset: 'start', seed: 1, inputs: Array.from({ length: 400 }, (_, tick) => ({ tick, walk: [0, tick % 7] })), frames: 201 }, note: 'é: more than one byte a letter' });
    const plain = new TextEncoder().encode(text);
    const packed = new Uint8Array(gzipSync(plain));
    expect(isPacked(plain)).toBe(false);
    expect(isPacked(packed)).toBe(true);
    expect(isPacked(new Uint8Array([]))).toBe(false);
    expect(packed.length).toBeLessThan(plain.length);
    expect(await textOfTake(plain)).toBe(text);
    expect(await textOfTake(packed)).toBe(text);
    // The name is for a reader: a packed file may say so in its name.
    expect(isSiteTake('takes/whole.take.json.gz')).toBe(true);
    expect(isSiteTake('takes/whole.take.gz')).toBe(false);
    // Cut short, and changed in its middle: neither unpacks, and each says that it is the packing.
    await expect(textOfTake(packed.slice(0, Math.floor(packed.length / 2)))).rejects.toThrow(/packed with gzip and cannot be unpacked/);
    const spoiled = packed.slice();
    for (let i = Math.floor(spoiled.length / 2); i < Math.floor(spoiled.length / 2) + 8; i += 1) spoiled[i] ^= 0xff;
    await expect(textOfTake(spoiled)).rejects.toThrow(/packed with gzip and cannot be unpacked/);
    // The two first bytes and nothing behind them.
    await expect(textOfTake(packed.slice(0, 2))).rejects.toThrow(/packed with gzip and cannot be unpacked/);
  });

  it('ends at the later of its last frame\'s tick and the tick after its last input', () => {
    const everyTick = (ticks: number) => Array.from({ length: ticks }, (_, tick) => ({ tick }));
    // The performer's take: an input for every tick. 7 ticks are 4 frames (0, 2, 4, 6); the end is tick 7, between two frames.
    expect(endOfTake({ inputs: everyTick(7), frames: 4 }, tickOfFrame)).toBe(7);
    expect(endOfTake({ inputs: everyTick(8), frames: 5 }, tickOfFrame)).toBe(8);
    // A list's take: an input only where it changes. It ends at its last frame's tick.
    expect(endOfTake({ inputs: [{ tick: 0 }, { tick: 3 }], frames: 5 }, tickOfFrame)).toBe(8);
    expect(endOfTake({ inputs: [], frames: 5 }, tickOfFrame)).toBe(8);
    // Inputs alone, in any order; a thing that is no input at a tick is passed over.
    expect(endOfTake({ inputs: [{ tick: 5 }, { tick: 2 }, { tick: Number.NaN }] }, tickOfFrame)).toBe(6);
    // Neither: it has no end.
    expect(endOfTake({}, tickOfFrame)).toBeNull();
    expect(endOfTake({ inputs: [], frames: 0 }, tickOfFrame)).toBeNull();
  });

  it('holds at its end, and the stats line says where it is', () => {
    const none: Handed = { file: null, loaded: false, endTick: 0, fault: null };
    expect(handedText(none, 10)).toBe('');
    expect(hasEnded(none, 10)).toBe(false);
    const loading: Handed = { file: 'takes/a.take.json', loaded: false, endTick: 0, fault: null };
    expect(handedText(loading, 0)).toBe('take takes/a.take.json: loading');
    expect(hasEnded(loading, 0)).toBe(false);
    const played: Handed = { file: 'takes/a.take.json', loaded: true, endTick: 54, fault: null };
    expect(hasEnded(played, 53)).toBe(false);
    expect(handedText(played, 53)).toBe('take takes/a.take.json: playing to tick 54');
    expect(hasEnded(played, 54)).toBe(true);
    expect(handedText(played, 54)).toBe('take takes/a.take.json: ended at tick 54');
    const refused: Handed = { file: '../a.json', loaded: false, endTick: 0, fault: 'The take "../a.json" is not played: it is no path of a file of the site.' };
    expect(handedText(refused, 3)).toBe('take ../a.json: not played');
    expect(hasEnded(refused, 3)).toBe(false);
  });
});
