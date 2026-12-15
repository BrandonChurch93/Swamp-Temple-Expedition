// The pure parts of what a frame of a session cost (src/core/session-measure.ts; the lead's ruling SS-10 of
// Dec 14, 2026, point C5): the count between two readings of the graphics side's counter, and the times from one
// frame of a session to the next. That the page says them of a real frame of a session is held in the emulator
// (tests/core/session-measures-emulator.test.mjs).
import { describe, expect, it } from 'vitest';
import { countedBetween, sessionFrameTimes } from '../../src/core/session-measure.ts';

describe('what a frame of a session cost: the pure parts', () => {
  it('the count between two readings is the later less the earlier, and nothing where nothing was drawn', () => {
    expect(countedBetween({ calls: 10, triangles: 400 }, { calls: 17, triangles: 1000 })).toEqual({ calls: 7, triangles: 600 });
    expect(countedBetween({ calls: 10, triangles: 400 }, { calls: 10, triangles: 400 })).toEqual({ calls: 0, triangles: 0 });
  });

  it('a counter that ran backwards between two readings is refused, by its calls and by its triangles: it was reset between them', () => {
    expect(() => countedBetween({ calls: 10, triangles: 400 }, { calls: 3, triangles: 900 })).toThrow(/ran backwards/);
    expect(() => countedBetween({ calls: 10, triangles: 400 }, { calls: 12, triangles: 100 })).toThrow(/ran backwards/);
  });

  it('before any frame of a session the times say none: a count of 0 and no number made up', () => {
    expect(sessionFrameTimes().says()).toEqual({ count: 0, lastSeconds: null, meanSeconds: null, leastSeconds: null, greatestSeconds: null });
  });

  it('the first frame of a session hands in 0 and is not counted; what is no positive number is not counted either', () => {
    const times = sessionFrameTimes();
    for (const none of [0, -0.5, Number.NaN, Number.POSITIVE_INFINITY]) times.add(none);
    expect(times.says()).toEqual({ count: 0, lastSeconds: null, meanSeconds: null, leastSeconds: null, greatestSeconds: null });
  });

  it('the times are counted, with the last, the mean, the least and the greatest of them', () => {
    const times = sessionFrameTimes();
    times.add(0);
    for (const seconds of [0.5, 0.25, 1.25]) times.add(seconds);
    const says = times.says();
    expect(says.count).toBe(3);
    expect(says.lastSeconds).toBe(1.25);
    expect(says.meanSeconds).toBeCloseTo(2 / 3, 12);
    expect(says.leastSeconds).toBe(0.25);
    expect(says.greatestSeconds).toBe(1.25);
  });

  it('what one answer says does not change when more frames come: each answer is of its own moment', () => {
    const times = sessionFrameTimes();
    times.add(0.5);
    const first = times.says();
    times.add(1.5);
    expect(first).toEqual({ count: 1, lastSeconds: 0.5, meanSeconds: 0.5, leastSeconds: 0.5, greatestSeconds: 0.5 });
    expect(times.says().count).toBe(2);
  });
});
