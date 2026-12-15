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

  // The lead's ruling SB-56 of Dec 15, 2026, points 6 and 7: the times of one place written out, for a gap whose least
  // and most differ. HOW THE NUMBERS WERE GOT, on Dec 15, 2026: by a second counting written anew in another language
  // (Python), outside the tree, that calls no code of the tree: the stream as src/core/random.ts writes it (the hash of
  // the name, the four words, the sixteen draws thrown away), the place's own stream named `life/<place>` under the one
  // handed in, and at each time the gap drawn first (the least and the draw's part of what lies between the least and
  // the most, added to the time before) and the cue second. The function's own run gave the same twelve numbers and the
  // same twelve cues at its first run. So the case is a proof by a second counting and not only a pin (the lead, SB-58,
  // point 5); the draw it wrote anew from the rows of src/core/random.ts. That counting is not kept in the tree.
  it('written out: with the seed 20261215, the stream sound/life-written and the gap of 3 to 11, the place reeds-west has these twelve times in 90 seconds, with these cues', () => {
    const plays = lifePlays(new Stream(20261215, 'sound/life-written'), [{ name: 'reeds-west', p: [-4, 0.2, 10], cues: ['L01', 'L02', 'L03'] }], { min: 3, max: 11 }, 0, 90);
    expect(plays.map((p) => p.seconds)).toEqual([3.0033153910189867, 12.679868314415216, 23.54740039817989, 31.2824328225106, 39.3171793948859, 43.620339557528496, 47.108484636992216, 55.1508136857301, 64.85690611228347, 71.39888618141413, 79.94525832682848, 87.74252865090966]);
    expect(plays.map((p) => p.cue)).toEqual(['L03', 'L03', 'L02', 'L02', 'L01', 'L02', 'L03', 'L01', 'L01', 'L01', 'L02', 'L02']);
    expect(plays.map((p) => p.n)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it('places nothing by itself: a place with no name, a name used twice and a place with no cue are refused', () => {
    expect(() => lifePlays(stream(), [{ name: '', p: [0, 0, 0], cues: ['L01'] }], GAP, 0, 10)).toThrow(/has no name/);
    expect(() => lifePlays(stream(), [PLACES[0], PLACES[0]], GAP, 0, 10)).toThrow(/named twice/);
    expect(() => lifePlays(stream(), [{ name: 'bare', p: [0, 0, 0], cues: [] }], GAP, 0, 10)).toThrow(/has no cue/);
    expect(lifePlays(stream(), [], GAP, 0, 100)).toEqual([]);
  });
});

// The counting (the reader's small row (e) of audio/records/live-voice.md, section 12; the lead's word SB-37, point
// 4 (ii), Dec 14, 2026). The voice asks for the plays of one tick at every tick, with the one stream it holds. The
// file counted every place's plays from 0 each time, so its work grew with the walk's length. It now goes on from
// where the last asking with the same stream came to, and counts from 0 again wherever that would not give the same.
// What is held here: the plays are those of the counting from 0, whatever is asked and in whatever order; and the
// work of a walk asked tick by tick is the work of the walk asked once.
describe('the counting of the sounds of life', () => {
  /** The counting from 0, as the file did it until the row was built: kept here as the measure the file is held to. */
  function fromZero(under: Stream, places: readonly LifePlace[], gap: { min: number; max: number }, fromSeconds: number, toSeconds: number): ReturnType<typeof lifePlays> {
    const plays: { play: ReturnType<typeof lifePlays>[number]; order: number }[] = [];
    places.forEach((place, order) => {
      const own = under.fork(`life/${place.name}`);
      let seconds = 0;
      for (let n = 0; ; n += 1) {
        seconds += gap.min + own.next() * (gap.max - gap.min);
        const cue = place.cues[Math.min(place.cues.length - 1, Math.floor(own.next() * place.cues.length))];
        if (seconds >= toSeconds) break;
        if (seconds >= fromSeconds) plays.push({ play: { seconds, cue, place: place.name, p: place.p, n, streamName: `life/${place.name}/${n}` }, order });
      }
    });
    return plays.sort((a, b) => a.play.seconds - b.play.seconds || a.order - b.order).map(({ play }) => play);
  }
  /** A stream that counts what is asked of it and of the streams forked from it; its numbers are the real stream's. */
  function counted(seed = 20261214): { stream: Stream; forks: () => number; draws: () => number } {
    let forks = 0;
    let draws = 0;
    const real = stream(seed);
    const made = {
      name: real.name,
      seed: real.seed,
      fork: (name: string) => {
        forks += 1;
        const own = real.fork(name);
        return { next: () => { draws += 1; return own.next(); } };
      },
    };
    return { stream: made as unknown as Stream, forks: () => forks, draws: () => draws };
  }
  const TICK = 1 / 60;

  it('a walk asked tick by tick with one stream gives the plays of the walk asked at once, and its work does not grow with its length: each place\'s stream is made once and each play is drawn once', () => {
    const TICKS = 36000;
    const c = counted();
    const heard: ReturnType<typeof lifePlays> = [];
    for (let t = 1; t <= TICKS; t += 1) heard.push(...lifePlays(c.stream, PLACES, GAP, (t - 1) * TICK, t * TICK));
    const whole = fromZero(stream(), PLACES, GAP, 0, TICKS * TICK);
    expect(heard).toEqual(whole);
    expect(whole.length).toBeGreaterThan(200);
    expect(c.forks()).toBe(PLACES.length);
    // Two numbers a play (its time and its cue), and for each place the one play past the end that the counting stops at.
    expect(c.draws()).toBe(2 * (whole.length + PLACES.length));
    // The walk twice as long: twice the plays, and no more work than that.
    const c2 = counted();
    for (let t = 1; t <= 2 * TICKS; t += 1) lifePlays(c2.stream, PLACES, GAP, (t - 1) * TICK, t * TICK);
    expect(c2.draws()).toBe(2 * (fromZero(stream(), PLACES, GAP, 0, 2 * TICKS * TICK).length + PLACES.length));
    expect(c2.forks()).toBe(PLACES.length);
  });

  it('with one stream, stretches asked in any order give what the counting from 0 gives: forwards, backwards, over one another, the same one twice, an empty one, and one that begins or ends on a play\'s own time', () => {
    const one = stream();
    const whole = fromZero(stream(), PLACES, GAP, 0, 900);
    const at = whole[40].seconds;
    const later = whole[90].seconds;
    const stretches: [number, number][] = [
      [0, 30], [30, 60], [60, 60], [60, 200], [100, 150], [100, 150], [0, 10], [10, 900], [500, 501], [499, 500.5], [0, 900],
      [at, at + 0.001], [0, at], [at, later], [later, later + 5], [0, 0], [899, 900], [450, 450], [450, 460], [455, 470], [449.5, 450.25],
    ];
    for (const [from, to] of stretches) expect(lifePlays(one, PLACES, GAP, from, to), `${from} to ${to}`).toEqual(fromZero(stream(), PLACES, GAP, from, to));
    // And drawn by a stream of its own seed, 400 stretches of chance: begun anywhere, of any length up to a minute.
    const pick = new Stream(5, 'sound/life-test/stretches');
    for (let i = 0; i < 400; i += 1) {
      const from = pick.range(0, 800);
      const to = from + (pick.next() < 0.2 ? 0 : pick.range(0, 60));
      expect(lifePlays(one, PLACES, GAP, from, to), `${from} to ${to}`).toEqual(fromZero(stream(), PLACES, GAP, from, to));
    }
  });

  it('a walk that goes back and begins anew, as the voice does at a tick that is not the one after the last, gives the same plays again', () => {
    const one = stream();
    const walk = (fromTick: number, toTick: number): ReturnType<typeof lifePlays> => {
      const heard: ReturnType<typeof lifePlays> = [];
      for (let t = fromTick; t <= toTick; t += 1) heard.push(...lifePlays(one, PLACES, GAP, (t - 1) * TICK, t * TICK));
      return heard;
    };
    const first = walk(1, 6000);
    expect(first).toEqual(fromZero(stream(), PLACES, GAP, 0, 6000 * TICK));
    expect(walk(1801, 4800)).toEqual(fromZero(stream(), PLACES, GAP, 1800 * TICK, 4800 * TICK));
    expect(walk(1, 6000)).toEqual(first);
    expect(walk(6001, 9000)).toEqual(fromZero(stream(), PLACES, GAP, 6000 * TICK, 9000 * TICK));
  });

  it('what was counted for one asking is never given to another: with the one stream, another gap, other cues of a place, a place moved to another point, a place added, taken away or put elsewhere in the list each give what the counting from 0 gives', () => {
    const one = stream();
    const asked = (places: readonly LifePlace[], gap: { min: number; max: number }, from: number, to: number): void => {
      expect(lifePlays(one, places, gap, from, to)).toEqual(fromZero(stream(), places, gap, from, to));
    };
    asked(PLACES, GAP, 0, 200);
    asked(PLACES, { min: 3, max: 12 }, 200, 300);
    asked(PLACES, { min: 2, max: 11 }, 300, 400);
    asked(PLACES, GAP, 400, 500);
    // Other cues under a place's own name: as many, fewer, more.
    asked([{ ...PLACES[0], cues: ['L07', 'L08', 'L09'] }, PLACES[1], PLACES[2]], GAP, 500, 600);
    asked([{ ...PLACES[0], cues: ['L07'] }, PLACES[1], PLACES[2]], GAP, 600, 700);
    asked([{ ...PLACES[0], cues: ['L01', 'L02', 'L03', 'L04'] }, PLACES[1], PLACES[2]], GAP, 700, 800);
    asked(PLACES, GAP, 800, 900);
    // The same cues in a list of its own: the same plays, by what the list holds and not by which list it is.
    asked(PLACES.map((p) => ({ ...p, cues: [...p.cues] })), GAP, 900, 1000);
    // A place moved to another point: its times are its own, and each play stands where the place is handed in now.
    const moved = [{ ...PLACES[0], p: [9, 9, 9] as [number, number, number] }, PLACES[1], PLACES[2]];
    asked(moved, GAP, 1000, 1100);
    expect(by(lifePlays(one, moved, GAP, 1100, 1200), 'reeds-west').every((p) => p.p[0] === 9)).toBe(true);
    expect(by(lifePlays(one, PLACES, GAP, 1100, 1200), 'reeds-west').every((p) => p.p[0] === -4)).toBe(true);
    // A place added, one taken away, the list turned round.
    asked([...PLACES, { name: 'new-pool', p: [1, 1, 1], cues: ['L06'] }], GAP, 1200, 1300);
    asked([PLACES[0], PLACES[2]], GAP, 1300, 1400);
    asked([...PLACES].reverse(), GAP, 1400, 1500);
    asked(PLACES, GAP, 1500, 1600);
  });

  it('two streams asked in turn do not disturb one another, and a stream of the same seed and name made anew is counted by itself', () => {
    const a = stream();
    const b = stream(7);
    for (let i = 0; i < 40; i += 1) {
      expect(lifePlays(a, PLACES, GAP, i * 10, i * 10 + 10)).toEqual(fromZero(stream(), PLACES, GAP, i * 10, i * 10 + 10));
      expect(lifePlays(b, PLACES, GAP, i * 7, i * 7 + 20)).toEqual(fromZero(stream(7), PLACES, GAP, i * 7, i * 7 + 20));
    }
    expect(lifePlays(stream(), PLACES, GAP, 0, 400)).toEqual(fromZero(stream(), PLACES, GAP, 0, 400));
    expect(lifePlays(a, PLACES, GAP, 0, 400)).toEqual(fromZero(stream(), PLACES, GAP, 0, 400));
  });

  it('a refusal leaves nothing behind that changes a later answer: after a place with no cue, a name used twice and a wrong gap, the walk goes on as it would have', () => {
    const one = stream();
    const first = lifePlays(one, PLACES, GAP, 0, 100);
    expect(() => lifePlays(one, [PLACES[0], { name: 'bare', p: [0, 0, 0], cues: [] }], GAP, 100, 300)).toThrow(/has no cue/);
    expect(() => lifePlays(one, [PLACES[0], PLACES[1], PLACES[0]], GAP, 100, 400)).toThrow(/named twice/);
    expect(() => lifePlays(one, PLACES, { min: 6, max: 5 }, 100, 200)).toThrow(/most is its least or more/);
    expect(() => lifePlays(one, PLACES, GAP, 200, 100)).toThrow(/no stretch/);
    expect([...first, ...lifePlays(one, PLACES, GAP, 100, 200)]).toEqual(fromZero(stream(), PLACES, GAP, 0, 200));
  });
});
