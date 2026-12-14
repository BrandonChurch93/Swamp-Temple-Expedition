// The sound of a mechanism (src/sound/loops.ts): its start, its moving loop for as long as the hands keep it
// moving, its stop. The lengths of the files and the two numbers are the test's own, handed in. Nothing is played.
import { describe, expect, it } from 'vitest';
import { mechanismPlays } from '../../src/sound/loops.ts';

const LEN = { startSeconds: 1, loopSeconds: 2 };
const N = { stillSeconds: 0.5, joinSeconds: 0.1 };

describe('the sound of a mechanism', () => {
  it('one move: the start at its beginning, the loop from a join before the start\'s file ends, the stop once the hands have been still', () => {
    const plays = mechanismPlays([{ fromSeconds: 10, toSeconds: 16 }], LEN, N);
    expect(plays.map((p) => p.part)).toEqual(['start', 'loop', 'stop']);
    const [start, loop, stop] = plays;
    expect(start).toEqual({ part: 'start', seconds: 10, untilSeconds: null, inSeconds: 0, outSeconds: 0, rounds: null });
    expect(loop.seconds).toBeCloseTo(10.9, 12);
    expect(loop.inSeconds).toBe(0.1);
    expect(loop.outSeconds).toBe(0.1);
    expect(stop).toEqual({ part: 'stop', seconds: 16.5, untilSeconds: null, inSeconds: 0, outSeconds: 0, rounds: null });
    // The loop goes out over a join after the stop has begun: no gap and no cut between the two.
    expect(loop.untilSeconds).toBeCloseTo(16.6, 12);
    expect(loop.rounds).toBeCloseTo((16.6 - 10.9) / 2, 12);
  });

  it('the loop runs as long as the hands keep it moving: a longer move has a longer loop and the same start', () => {
    for (const to of [12, 20, 75.25]) {
      const [start, loop, stop] = mechanismPlays([{ fromSeconds: 10, toSeconds: to }], LEN, N);
      expect(start.seconds).toBe(10);
      expect(stop.seconds).toBe(to + 0.5);
      expect(loop.untilSeconds! - loop.seconds).toBeCloseTo(to + 0.5 + 0.1 - 10.9, 10);
      expect(loop.seconds).toBeLessThan(start.seconds + LEN.startSeconds);
    }
  });

  it('hands that pause for no longer than the still time have not stopped it; a longer pause stops it and starts it again', () => {
    const one = mechanismPlays([{ fromSeconds: 10, toSeconds: 12 }, { fromSeconds: 12.5, toSeconds: 15 }, { fromSeconds: 15.2, toSeconds: 16 }], LEN, N);
    expect(one).toEqual(mechanismPlays([{ fromSeconds: 10, toSeconds: 16 }], LEN, N));
    const two = mechanismPlays([{ fromSeconds: 10, toSeconds: 12 }, { fromSeconds: 12.51, toSeconds: 15 }], LEN, N);
    expect(two.map((p) => p.part)).toEqual(['start', 'loop', 'stop', 'start', 'loop', 'stop']);
    expect(two[2].seconds).toBe(12.5);
    expect(two[3].seconds).toBe(12.51);
    for (let i = 1; i < two.length; i += 1) expect(two[i].seconds).toBeGreaterThanOrEqual(two[i - 1].seconds);
  });

  it('a move too short for the start\'s file to end plays no loop, and its stop waits for the start\'s join', () => {
    const plays = mechanismPlays([{ fromSeconds: 10, toSeconds: 10.2 }], LEN, N);
    expect(plays.map((p) => p.part)).toEqual(['start', 'stop']);
    expect(plays[1].seconds).toBeCloseTo(10.9, 12);
    // One tick longer than that, and the loop is there.
    expect(mechanismPlays([{ fromSeconds: 10, toSeconds: 10.45 }], LEN, N).map((p) => p.part)).toEqual(['start', 'loop', 'stop']);
  });

  it('no move gives no sound, and each move gives one start and one stop', () => {
    expect(mechanismPlays([], LEN, N)).toEqual([]);
    const moves = Array.from({ length: 12 }, (_, i) => ({ fromSeconds: i * 10, toSeconds: i * 10 + 1 + (i % 4) }));
    const plays = mechanismPlays(moves, LEN, N);
    expect(plays.filter((p) => p.part === 'start').length).toBe(12);
    expect(plays.filter((p) => p.part === 'stop').length).toBe(12);
    expect(plays.filter((p) => p.part === 'loop').length).toBe(12);
  });

  it('holds no number of its own: each number moves the parts, a join of 0 is a butt join, and a missing or wrong one is refused', () => {
    const move = [{ fromSeconds: 10, toSeconds: 16 }];
    expect(mechanismPlays(move, LEN, { stillSeconds: 2, joinSeconds: 0.1 })[2].seconds).toBe(18);
    expect(mechanismPlays(move, { startSeconds: 3, loopSeconds: 2 }, N)[1].seconds).toBeCloseTo(12.9, 12);
    expect(mechanismPlays(move, { startSeconds: 1, loopSeconds: 0.5 }, N)[1].rounds).toBeCloseTo((16.6 - 10.9) / 0.5, 10);
    const butt = mechanismPlays(move, LEN, { stillSeconds: 0, joinSeconds: 0 });
    expect([butt[1].seconds, butt[1].untilSeconds, butt[2].seconds]).toEqual([11, 16, 16]);
    for (const name of ['stillSeconds', 'joinSeconds'] as const) expect(() => mechanismPlays(move, LEN, { ...N, [name]: undefined as unknown as number })).toThrow(new RegExp(name));
    for (const name of ['startSeconds', 'loopSeconds'] as const) expect(() => mechanismPlays(move, { ...LEN, [name]: undefined as unknown as number }, N)).toThrow(new RegExp(name));
    expect(() => mechanismPlays(move, LEN, { stillSeconds: 0.5, joinSeconds: 1.5 })).toThrow(/a join is no longer/);
    expect(() => mechanismPlays([{ fromSeconds: 5, toSeconds: 4 }], LEN, N)).toThrow(/no stretch of time/);
    expect(() => mechanismPlays([{ fromSeconds: 5, toSeconds: 9 }, { fromSeconds: 8, toSeconds: 12 }], LEN, N)).toThrow(/begins before/);
  });

  it('the same moves give the same parts every time, and the moves handed in are left as they were', () => {
    const moves = [{ fromSeconds: 10, toSeconds: 12 }, { fromSeconds: 12.3, toSeconds: 15 }];
    const copy = JSON.parse(JSON.stringify(moves));
    expect(mechanismPlays(moves, LEN, N)).toEqual(mechanismPlays(moves, LEN, N));
    expect(moves).toEqual(copy);
  });
});
