import { describe, expect, it } from 'vitest';
import { shownFrameText, shownFrameTimer } from './frame-times.ts';

const one = (seconds: number | null) => ({ seconds, count: seconds === null ? 0 : 1, meanSeconds: seconds });

describe('the timing of the stats line', () => {
  it('gives the time from one shown frame to the next, and says that this is what it gives', () => {
    expect(shownFrameText(one(3.03))).toBe('3030 ms from one shown frame to the next (mean of 1 so far: 3030 ms, 0.33 shown a second)');
    expect(shownFrameText(one(0.25))).toBe('250 ms from one shown frame to the next (mean of 1 so far: 250 ms, 4.00 shown a second)');
    expect(shownFrameText(one(1 / 60))).toBe('17 ms from one shown frame to the next (mean of 1 so far: 17 ms, 60 shown a second)');
    expect(shownFrameText(one(1 / 120))).toBe('8.3 ms from one shown frame to the next (mean of 1 so far: 8.3 ms, 120 shown a second)');
    expect(shownFrameText({ seconds: 0.033, count: 4, meanSeconds: 1.6833 })).toBe('33 ms from one shown frame to the next (mean of 4 so far: 1683 ms, 0.59 shown a second)');
  });

  it('gives no number where there is no frame before this one', () => {
    for (const none of [null, 0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(shownFrameText(one(none))).toBe('no time from one shown frame to the next yet');
    }
  });

  it('never calls a slow frame fast: three seconds a frame is not written as a few milliseconds', () => {
    const text = shownFrameText(one(3));
    expect(Number(/^(\d+(?:\.\d+)?) ms/.exec(text)![1])).toBe(3000);
    expect(text).toContain('0.33 shown a second');
  });

  it('adds up the time between shown frames: the first has none, and a display frame with nothing drawn is not a frame', () => {
    const timer = shownFrameTimer();
    timer.passed(0);
    expect(timer.shown()).toEqual({ seconds: null, count: 0, meanSeconds: null });
    timer.passed(3);
    expect(timer.shown()).toEqual({ seconds: 3, count: 1, meanSeconds: 3 });
    // Two display frames pass with nothing drawn (the clock held), then one is drawn: the time is all three.
    timer.passed(0.5);
    timer.passed(0.5);
    timer.passed(0.25);
    expect(timer.shown()).toEqual({ seconds: 1.25, count: 2, meanSeconds: 2.125 });
    timer.passed(0.25);
    expect(shownFrameText(timer.shown())).toBe('250 ms from one shown frame to the next (mean of 3 so far: 1500 ms, 0.67 shown a second)');
  });

  it('counts no time before the first shown frame', () => {
    const timer = shownFrameTimer();
    timer.passed(5);
    timer.passed(5);
    expect(timer.shown().seconds).toBeNull();
    timer.passed(2);
    expect(timer.shown()).toEqual({ seconds: 2, count: 1, meanSeconds: 2 });
  });

  it('keeps the mean true where one time reads short: two frames handed over in quick succession', () => {
    const timer = shownFrameTimer();
    timer.shown();
    for (const s of [4, 3, 0.03125, 1.5, 1.5]) {
      timer.passed(s);
      timer.shown();
    }
    timer.passed(0.03125);
    const times = timer.shown();
    expect(times.seconds).toBe(0.03125);
    expect(times.count).toBe(6);
    expect(times.meanSeconds).toBeCloseTo(10.0625 / 6, 12);
    expect(shownFrameText(times)).toBe('31 ms from one shown frame to the next (mean of 6 so far: 1677 ms, 0.60 shown a second)');
  });
});
