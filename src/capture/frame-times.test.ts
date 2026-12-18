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

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FixedClock } from '../core/clock.ts';
import { graphicsFrame } from './frame-times.ts';

describe('the graphics context shared by flat and session frames', () => {
  const clockOf = () => new FixedClock({ tickHz: 60, physicsSubsteps: 1, captureFps: 30, maxCatchUpTicks: 4 });
  const flat = { session: false, lost: false, givenBacks: 3 };
  const xr = { ...flat, session: true };

  for (const from of [flat, xr]) for (const to of [flat, xr]) {
    it(`waits through a loss and draws on return (session ${from.session} to ${to.session})`, () => {
      const lost = { ...from, lost: true };
      const stillLost = { ...to, lost: true };
      const back = { ...to, givenBacks: 4 };
      expect(graphicsFrame(from, lost, 1)).toEqual({ countLoss: true, restore: false, elapsed: null });
      expect(graphicsFrame(lost, stillLost, 1)).toEqual({ countLoss: false, restore: false, elapsed: null });
      expect(graphicsFrame(stillLost, back, 1)).toEqual({ countLoss: false, restore: true, elapsed: 0 });
      expect(graphicsFrame(back, back, 1 / 60)).toEqual({ countLoss: false, restore: false, elapsed: 1 / 60 });
    });

    it(`counts a loss between callbacks once (session ${from.session} to ${to.session})`, () => {
      const back = { ...to, givenBacks: 4 };
      expect(graphicsFrame(from, back, 2)).toEqual({ countLoss: true, restore: true, elapsed: 0 });
      expect(graphicsFrame(back, back, 0.1)).toEqual({ countLoss: false, restore: false, elapsed: 0.1 });
    });
  }

  it('does not replay lost time or time already stepped in a session on the first flat frame', () => {
    const clock = clockOf();
    let previous = flat;
    const step = (current: typeof flat, seconds: number) => {
      const { elapsed } = graphicsFrame(previous, current, seconds);
      previous = current;
      return elapsed === null ? null : clock.follow(elapsed);
    };
    expect(step(flat, 1 / 60)).toBe(1);
    expect(step(xr, 0)).toBe(0);
    expect(step(xr, 1 / 60)).toBe(1);
    for (let i = 0; i < 60; i++) expect(step({ ...xr, lost: true }, 1 / 60)).toBeNull();
    const back = { ...xr, givenBacks: 4 };
    expect(step(back, 1)).toBe(0);
    expect(step(back, 1 / 60)).toBe(1);
    const page = { ...back, session: false };
    expect(step(page, 2)).toBe(0);
    expect(step(page, 1 / 60)).toBe(1);
    expect(clock.tick).toBe(4);
    expect(step(page, 1)).toBe(4);
  });

  it('does not change a paused clock or drop ordinary fractional ticks', () => {
    const clock = clockOf();
    const lost = { ...xr, lost: true };
    expect(clock.follow(graphicsFrame(xr, xr, 1 / 120).elapsed!)).toBe(0);
    expect(clock.follow(graphicsFrame(lost, xr, 1).elapsed!)).toBe(0);
    expect(clock.follow(graphicsFrame(xr, xr, 1 / 120).elapsed!)).toBe(1);
    clock.step(0);
    expect(clock.follow(graphicsFrame(lost, flat, 1).elapsed!)).toBe(0);
    expect(clock.followsRealTime).toBe(false);
    expect(clock.tick).toBe(1);
  });

  it('gates both visitor draws, but reads buttons once even when the session cannot draw', () => {
    const page = readFileSync(resolve(__dirname, 'interface.ts'), 'utf8');
    const session = page.slice(page.indexOf('const sessionFrame ='), page.indexOf('const afterSession ='));
    const display = page.slice(page.indexOf('const stop = followDisplay('));
    const ordered = (body: string, ...parts: string[]) => {
      let last = -1;
      for (const part of parts) {
        const at = body.indexOf(part);
        expect(at, part).toBeGreaterThan(last);
        last = at;
      }
    };
    expect(session.match(/buttonsOfFrame\(\);/g)).toHaveLength(1);
    ordered(session, 'visitorMode ? pictureTime(true, elapsedSeconds) : elapsedSeconds',
      'if (seconds !== null) sessionTimes.add(elapsedSeconds);', 'buttonsOfFrame();', 'if (seconds === null) return;',
      'elapsedSeconds = seconds;', 'if (visitorMode) clock.follow(elapsedSeconds);', 'saysOfFrame();', 'showWorld();',
      'spare.frame(', 'drawInSession(', 'sessionShown.frames += 1;');
    ordered(display, 'if (session) return;', 'pictureTime(false, elapsed)', 'if (seconds === null) return;',
      'shownTimer.passed(elapsed);', 'startHold.frame()', 'elapsed = waits ? 0 : seconds;',
      'clock.follow(elapsed, catchUp.most)', 'drawAt(', 'countShown();');
    const shared = page.slice(page.indexOf('const pictureTime ='), page.indexOf('const sessionFrame ='));
    ordered(shared, 'graphicsFrame(', 'if (frame.countLoss)', 'shown.lost += 1;', 'if (frame.restore)',
      'renderer!.givenBack();', 'buffersNew = true;', 'if (inSession) spare.begin();', 'o.tell?.(null);');
    expect(page).toContain("if (mode !== 'capture' && buffersNew) renderer!.checkGraphics();");
    expect(page).toContain('if (visitorMode) graphics.session = true;');
  });
});
