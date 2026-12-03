import { describe, expect, it } from 'vitest';
import { Random, Stream, hash01, hashText } from './random.ts';

describe('seeded random', () => {
  it('gives the same values for the same seed and stream', () => {
    const a = new Random(1936).stream('scatter');
    const b = new Random(1936).stream('scatter');
    const va = Array.from({ length: 200 }, () => a.next());
    const vb = Array.from({ length: 200 }, () => b.next());
    expect(va).toEqual(vb);
  });
  it('gives other values for another seed or another stream', () => {
    const base = Array.from({ length: 8 }, ((s) => () => s.next())(new Stream(1936, 'scatter')));
    const otherSeed = Array.from({ length: 8 }, ((s) => () => s.next())(new Stream(1937, 'scatter')));
    const otherName = Array.from({ length: 8 }, ((s) => () => s.next())(new Stream(1936, 'vines')));
    expect(base).not.toEqual(otherSeed);
    expect(base).not.toEqual(otherName);
  });
  it('drawing from one stream never moves another', () => {
    const quiet = new Random(1936);
    const expected = Array.from({ length: 50 }, () => quiet.stream('trunks').next());
    const busy = new Random(1936);
    const got: number[] = [];
    for (let i = 0; i < 50; i += 1) {
      for (let j = 0; j < i; j += 1) busy.stream('vines').next();
      busy.stream('fog').uint32();
      got.push(busy.stream('trunks').next());
    }
    expect(got).toEqual(expected);
  });
  it('stays in range and spreads evenly', () => {
    const s = new Stream(1936, 'range');
    let sum = 0;
    const bins = new Array(10).fill(0);
    for (let i = 0; i < 20000; i += 1) {
      const v = s.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      sum += v;
      bins[Math.floor(v * 10)] += 1;
    }
    expect(sum / 20000).toBeGreaterThan(0.48);
    expect(sum / 20000).toBeLessThan(0.52);
    for (const b of bins) expect(b).toBeGreaterThan(1700);
    for (let i = 0; i < 1000; i += 1) {
      const n = s.int(3, 7);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(7);
    }
  });
  it('keeps known first values, so a change of the generator is seen', () => {
    const s = new Stream(1936, 'known');
    expect([s.uint32(), s.uint32(), s.uint32()]).toMatchInlineSnapshot(`
      [
        2825143261,
        963155598,
        3105947126,
      ]
    `);
    expect(hashText('known')).toMatchInlineSnapshot(`3562804827`);
  });
  it('a fork is its own stream, and a fresh stream starts again', () => {
    const r = new Random(1936);
    const first = r.stream('a').next();
    expect(r.fresh('a').next()).toBe(first);
    expect(r.stream('a').fork('b').next()).toBe(new Stream(1936, 'a/b').next());
  });
  it('hash01 is a pure function of its numbers', () => {
    expect(hash01(1936, 5, 2, 9)).toBe(hash01(1936, 5, 2, 9));
    expect(hash01(1936, 5, 2, 9)).not.toBe(hash01(1936, 5, 2, 10));
    expect(hash01(1936, 5)).toBeLessThan(1);
  });
  it('refuses a seed that is not a whole number', () => {
    expect(() => new Random(1.5)).toThrow();
  });
});
