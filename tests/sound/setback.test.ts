// The set-back in sound (src/sound/setback.ts): which cue plays at the walker's head and when, and how far down the
// world's sound stands at any time. Every number and every cue here is the test's own, handed in. Nothing is played.
import { describe, expect, it } from 'vitest';
import { setBackPlays, worldDropDb, type SetBack } from '../../src/sound/setback.ts';

const CUES = { causes: { fall: 'X01', caught: 'X02' }, returnCue: 'X09' };
const N = { dropDb: 40, dropSeconds: 0.5, returnSeconds: 2 };
const ONE: SetBack[] = [{ atSeconds: 10, cause: 'fall', returnSeconds: 13 }];

describe('the cues of a set-back', () => {
  it('the cause\'s cue plays at the set-back and the return\'s cue at the return, both at the walker\'s head, in the order of their times', () => {
    const plays = setBackPlays([{ atSeconds: 20, cause: 'caught', returnSeconds: 23 }, { atSeconds: 10, cause: 'fall', returnSeconds: 13 }], CUES);
    expect(plays).toEqual([
      { seconds: 10, cue: 'X01', what: 'set-back', atHead: true },
      { seconds: 13, cue: 'X09', what: 'return', atHead: true },
      { seconds: 20, cue: 'X02', what: 'set-back', atHead: true },
      { seconds: 23, cue: 'X09', what: 'return', atHead: true },
    ]);
  });

  it('a set-back whose return has not come plays its own cue alone, and none gives none', () => {
    expect(setBackPlays([{ atSeconds: 4, cause: 'fall', returnSeconds: null }], CUES)).toEqual([{ seconds: 4, cue: 'X01', what: 'set-back', atHead: true }]);
    expect(setBackPlays([], CUES)).toEqual([]);
  });

  it('gives no cue by a guess: a cause with no cue is refused, and so are no return cue and a return before its set-back', () => {
    expect(() => setBackPlays([{ atSeconds: 4, cause: 'other', returnSeconds: null }], CUES)).toThrow(/the cause "other" has no cue handed in/);
    expect(() => setBackPlays([{ atSeconds: 4, cause: 'toString', returnSeconds: null }], CUES)).toThrow(/has no cue handed in/);
    expect(() => setBackPlays(ONE, { causes: CUES.causes, returnCue: '' })).toThrow(/cue of the return/);
    expect(() => setBackPlays([{ atSeconds: 4, cause: 'fall', returnSeconds: 3 }], CUES)).toThrow(/return stands before it/);
    expect(() => setBackPlays([{ atSeconds: -1, cause: 'fall', returnSeconds: null }], CUES)).toThrow(/no time/);
  });
});

describe('how far down the world\'s sound stands', () => {
  it('before a set-back it is whole; from it, it goes down in a straight line of dB over the time handed in, and stays', () => {
    expect(worldDropDb(0, ONE, N)).toBe(0);
    expect(worldDropDb(9.999, ONE, N)).toBe(0);
    expect(worldDropDb(10, ONE, N)).toBe(0);
    expect(worldDropDb(10.25, ONE, N)).toBeCloseTo(-20, 10);
    expect(worldDropDb(10.5, ONE, N)).toBe(-40);
    expect(worldDropDb(12.9, ONE, N)).toBe(-40);
    expect(worldDropDb(500, [{ atSeconds: 10, cause: 'fall', returnSeconds: null }], N)).toBe(-40);
  });

  it('from the return it comes back in a straight line over the time handed in, and then is whole again', () => {
    expect(worldDropDb(13, ONE, N)).toBe(-40);
    expect(worldDropDb(14, ONE, N)).toBeCloseTo(-20, 10);
    expect(worldDropDb(14.5, ONE, N)).toBeCloseTo(-10, 10);
    expect(worldDropDb(15, ONE, N)).toBe(0);
    expect(worldDropDb(99, ONE, N)).toBe(0);
  });

  it('is never over 0, never under the drop, and makes no step from one tick to the next', () => {
    let last = worldDropDb(9, ONE, N);
    for (let i = 0; i <= 720; i += 1) {
      const t = 9 + i / 90;
      const db = worldDropDb(t, ONE, N);
      expect(db).toBeLessThanOrEqual(0);
      expect(db).toBeGreaterThanOrEqual(-40);
      expect(Math.abs(db - last)).toBeLessThanOrEqual(40 / 0.5 / 90 + 1e-9);
      last = db;
    }
  });

  it('a return that comes while it still goes down starts back from where it stands, and of two that overlap the lower holds', () => {
    const early: SetBack[] = [{ atSeconds: 10, cause: 'fall', returnSeconds: 10.25 }];
    expect(worldDropDb(10.25, early, N)).toBeCloseTo(-20, 10);
    expect(worldDropDb(11.25, early, N)).toBeCloseTo(-10, 10);
    expect(worldDropDb(12.25, early, N)).toBe(0);
    const two: SetBack[] = [{ atSeconds: 10, cause: 'fall', returnSeconds: 13 }, { atSeconds: 14, cause: 'caught', returnSeconds: 20 }];
    expect(worldDropDb(14, two, N)).toBeCloseTo(-20, 10);
    expect(worldDropDb(14.5, two, N)).toBe(-40);
    expect(worldDropDb(14.5, [two[1], two[0]], N)).toBe(-40);
  });

  it('holds no number of its own: each number moves it, times of 0 are steps, and a missing number is refused', () => {
    expect(worldDropDb(11, ONE, { ...N, dropDb: 12 })).toBe(-12);
    expect(worldDropDb(10.25, ONE, { ...N, dropSeconds: 1 })).toBeCloseTo(-10, 10);
    expect(worldDropDb(14, ONE, { ...N, returnSeconds: 4 })).toBeCloseTo(-30, 10);
    expect(worldDropDb(10, ONE, { ...N, dropSeconds: 0 })).toBe(-40);
    expect(worldDropDb(13, ONE, { ...N, returnSeconds: 0 })).toBe(0);
    expect(worldDropDb(11, ONE, { ...N, dropDb: 0 })).toBe(0);
    for (const name of ['dropDb', 'dropSeconds', 'returnSeconds'] as const) expect(() => worldDropDb(11, ONE, { ...N, [name]: undefined as unknown as number })).toThrow(new RegExp(name));
    expect(() => worldDropDb(11, ONE, { ...N, dropDb: -3 })).toThrow(/under 0/);
    expect(() => worldDropDb(Number.NaN, ONE, N)).toThrow(/no time/);
  });
});
