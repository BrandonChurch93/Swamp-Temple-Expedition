// The sounds of life at seeded times and places (src/sound/life.ts). The gap, the seed, the places and their cues
// are the test's own, handed in. Nothing is played, and no clock of the machine is read: the same seed gives the
// same plays every time.
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { lifePlays, type LifePlace } from '../../src/sound/life.ts';

const GAP = { min: 3, max: 11 };
const PLACES: LifePlace[] = [
  { name: 'reeds-west', p: [-4, 0.2, 10], cues: ['L01', 'L02', 'L03'] },
  { name: 'old-tree', p: [6, 5, -2], cues: ['L04'] },
  { name: 'far-bank', p: [20, 0.5, -30], cues: ['L01', 'L05'] },
];
const stream = (seed = 20261214) => new Stream(seed, 'sound/life-test');
const by = (plays: ReturnType<typeof lifePlays>, place: string) => plays.filter((p) => p.place === place);

describe('the sounds of life', () => {
  it('the same seed gives the same plays every time, and another seed gives others', () => {
    const a = lifePlays(stream(), PLACES, GAP, 0, 600);
    expect(lifePlays(stream(), PLACES, GAP, 0, 600)).toEqual(a);
    expect(a.length).toBeGreaterThan(150);
    const other = lifePlays(stream(7), PLACES, GAP, 0, 600);
    expect(other.map((p) => p.seconds)).not.toEqual(a.map((p) => p.seconds));
  });

  it('in each place two plays are never nearer than the least gap and never further than the most; the first comes one gap after the start', () => {
    const plays = lifePlays(stream(), PLACES, GAP, 0, 3600);
    for (const place of PLACES) {
      const own = by(plays, place.name);
      expect(own.length).toBeGreaterThanOrEqual(Math.floor(3600 / GAP.max) - 1);
      expect(own.length).toBeLessThanOrEqual(Math.ceil(3600 / GAP.min));
      expect(own[0].seconds).toBeGreaterThanOrEqual(GAP.min);
      expect(own[0].seconds).toBeLessThanOrEqual(GAP.max);
      let least = Infinity; let most = 0;
      for (let i = 1; i < own.length; i += 1) {
        const gap = own[i].seconds - own[i - 1].seconds;
        expect(gap).toBeGreaterThanOrEqual(GAP.min - 1e-9);
        expect(gap).toBeLessThanOrEqual(GAP.max + 1e-9);
        least = Math.min(least, gap); most = Math.max(most, gap);
      }
      // The whole of the gap is used, not one end of it.
      expect(least).toBeLessThan(GAP.min + 0.5);
      expect(most).toBeGreaterThan(GAP.max - 0.5);
    }
  });

  it('the plays come in the order of their times, each at its place with a cue of that place, numbered from 0 with a stream name of its own', () => {
    const plays = lifePlays(stream(), PLACES, GAP, 0, 1200);
    for (let i = 1; i < plays.length; i += 1) expect(plays[i].seconds).toBeGreaterThanOrEqual(plays[i - 1].seconds);
    for (const place of PLACES) {
      const own = by(plays, place.name);
      own.forEach((p, n) => {
        expect(p.p).toEqual(place.p);
        expect(place.cues).toContain(p.cue);
        expect(p.n).toBe(n);
        expect(p.streamName).toBe(`life/${place.name}/${n}`);
      });
      // Every cue of the place is reached.
      expect(new Set(own.map((p) => p.cue)).size).toBe(place.cues.length);
    }
    expect(new Set(plays.map((p) => p.streamName)).size).toBe(plays.length);
  });

  it('no stretch of a minute plays the same as another: the pattern does not come round', () => {
    const plays = lifePlays(stream(), PLACES, GAP, 0, 1800);
    const minutes = new Set<string>();
    for (let m = 0; m < 30; m += 1) minutes.add(plays.filter((p) => p.seconds >= m * 60 && p.seconds < (m + 1) * 60).map((p) => `${p.place}:${p.cue}:${(p.seconds - m * 60).toFixed(3)}`).join(' '));
    expect(minutes.size).toBe(30);
  });

  it('a stretch asked for alone is the same as that stretch of a longer one, its start with it and its end not', () => {
    const whole = lifePlays(stream(), PLACES, GAP, 0, 900);
    const part = lifePlays(stream(), PLACES, GAP, 300, 420);
    expect(part).toEqual(whole.filter((p) => p.seconds >= 300 && p.seconds < 420));
    expect(part.length).toBeGreaterThan(20);
    const at = whole[40].seconds;
    expect(lifePlays(stream(), PLACES, GAP, at, at + 0.001).map((p) => p.seconds)).toContain(at);
    expect(lifePlays(stream(), PLACES, GAP, 0, at).map((p) => p.seconds)).not.toContain(at);
    expect(lifePlays(stream(), PLACES, GAP, 50, 50)).toEqual([]);
  });

  it('a place added, taken away or moved in the list moves no other place\'s plays, and drawing from the stream handed in is not needed', () => {
    const whole = lifePlays(stream(), PLACES, GAP, 0, 600);
    const fewer = lifePlays(stream(), [PLACES[0], PLACES[2]], GAP, 0, 600);
    expect(fewer).toEqual(whole.filter((p) => p.place !== 'old-tree'));
    const turned = lifePlays(stream(), [PLACES[2], PLACES[1], PLACES[0]], GAP, 0, 600);
    for (const place of PLACES) expect(by(turned, place.name)).toEqual(by(whole, place.name));
    const more = lifePlays(stream(), [...PLACES, { name: 'new-one', p: [0, 0, 0], cues: ['L06'] }], GAP, 0, 600);
    expect(more.filter((p) => p.place !== 'new-one')).toEqual(whole);
    // The stream handed in is forked, never drawn from: it stands where it stood.
    const s = stream();
    lifePlays(s, PLACES, GAP, 0, 600);
    expect(s.next()).toBe(stream().next());
  });

  it('holds no number of its own: the gap moves the plays, a gap of one length is even, and a missing or wrong one is refused', () => {
    const even = lifePlays(stream(), [PLACES[1]], { min: 5, max: 5 }, 0, 51);
    expect(even.map((p) => p.seconds)).toEqual([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
    const wide = lifePlays(stream(), PLACES, { min: 30, max: 60 }, 0, 600);
    expect(wide.length).toBeLessThan(lifePlays(stream(), PLACES, GAP, 0, 600).length / 3);
    expect(() => lifePlays(stream(), PLACES, { min: 3 } as never, 0, 10)).toThrow(/max/);
    expect(() => lifePlays(stream(), PLACES, {} as never, 0, 10)).toThrow(/min/);
    expect(() => lifePlays(stream(), PLACES, { min: 0, max: 5 }, 0, 10)).toThrow(/least is over 0/);
    expect(() => lifePlays(stream(), PLACES, { min: 6, max: 5 }, 0, 10)).toThrow(/most is its least or more/);
    expect(() => lifePlays(stream(), PLACES, GAP, 10, 5)).toThrow(/no stretch/);
    expect(() => lifePlays(stream(), PLACES, GAP, -1, 5)).toThrow(/no stretch/);
  });

  it('places nothing by itself: a place with no name, a name used twice and a place with no cue are refused', () => {
    expect(() => lifePlays(stream(), [{ name: '', p: [0, 0, 0], cues: ['L01'] }], GAP, 0, 10)).toThrow(/has no name/);
    expect(() => lifePlays(stream(), [PLACES[0], PLACES[0]], GAP, 0, 10)).toThrow(/named twice/);
    expect(() => lifePlays(stream(), [{ name: 'bare', p: [0, 0, 0], cues: [] }], GAP, 0, 10)).toThrow(/has no cue/);
    expect(lifePlays(stream(), [], GAP, 0, 100)).toEqual([]);
  });
});
