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

describe('post-Begin models', () => {
  it('requires a ready, uncovered live world and a real Begin unless the page starts itself', async () => {
    const { aheadFor } = await import('./interface.ts');
    type First = import('./first-view.ts').FirstViewState | null;
    const page = (first: First, ready = true, covered = false) => ({
      walkStart: () => ({ ready, first }), covered: () => covered,
    });
    for (const mode of ['capture', 'probe', 'autopilot'] as const) {
      expect(aheadFor(mode, true, page('begun'))).toEqual([]);
      expect(aheadFor(mode, true, page(null))).toEqual([]);
    }
    expect(aheadFor('live', false, page('begun'))).toEqual([]);
    expect(aheadFor('live', true, {})).toEqual([]);
    for (const state of ['loading', 'ready', 'entering', 'failed', 'elsewhere'] as const) {
      expect(aheadFor('live', true, page(state)), state).toEqual([]);
    }
    for (const first of [null, 'begun'] as const) {
      expect(aheadFor('live', true, page(first, false))).toEqual([]);
      expect(aheadFor('live', true, page(first, true, true))).toEqual([]);
      expect(aheadFor('live', true, page(first))).toHaveLength(7);
    }
  });

  it('takes exactly the seven kept rows in walk order, preserving tier paths and the kept order within each unit', async () => {
    const { aheadFor } = await import('./interface.ts');
    const kept = JSON.parse(readFileSync(resolve(__dirname, 'things-ahead.json'), 'utf8')).things as { unit: string; file: string }[];
    const rows = aheadFor('live', true, { walkStart: () => ({ ready: true, first: 'begun' }), covered: () => false });
    expect(rows).toEqual(['boardwalk', 'causeway', 'gate', 'heart', 'escape'].flatMap(unit => kept.filter(row => row.unit === unit)));
    expect(new Set(rows.map(row => row.file)).size).toBe(7);
  });

  it('connects the same gate to the first successful draw on either display, never to readiness or a lost frame', () => {
    const main = readFileSync(resolve(__dirname, '../main.ts'), 'utf8');
    const page = readFileSync(resolve(__dirname, 'interface.ts'), 'utf8');
    expect(main).toContain('walkStart: () => ({ ready: worldCame, first: first?.state ?? null })');
    expect(page).toContain('aheadFor(mode, drawsWorld, o)');
    expect(page).toContain('grey!.askAhead(rows)');
    const session = page.slice(page.indexOf('const sessionFrame ='), page.indexOf('const afterSession ='));
    const flat = page.slice(page.indexOf('const stop = followDisplay('), page.indexOf('const initialModels ='));
    for (const [body, drawn] of [[session, 'sessionShown.frames += 1;'], [flat, 'countShown();']]) {
      expect(body.indexOf('if (seconds === null) return;')).toBeGreaterThanOrEqual(0);
      expect(body.indexOf(drawn)).toBeGreaterThan(body.indexOf('if (seconds === null) return;'));
      expect(body.indexOf('askAheadAfterDraw();')).toBeGreaterThan(body.indexOf(drawn));
    }
    expect(page.match(/askAheadAfterDraw\(\);/g)).toHaveLength(2);
  });
});

import { StartHold } from './loading.ts';

describe('walk draw release', () => {
  // Drive the same completion callback as the two displays, not a second implementation of it.
  async function visit(part: string | null = null) {
    const { walkDrawGate } = await import('./interface.ts');
    const state = { ready: false, covered: true, first: 'ready' as 'ready' | 'begun' | null,
      diagnostic: null as string | null, lost: false, stopped: false };
    const page = {
      walkStart: () => ({ ready: state.ready, first: state.first }),
      covered: () => state.covered,
      onWalkUncovered: (notify: () => void) => { arm = notify; },
    };
    let arm = (): void => {};
    const starts: number[] = [];
    const shown = walkDrawGate('live', true, part, page, () => state, rows => { starts.push(rows.length); });
    return { state, shown, starts, hold: new StartHold(page.covered), uncover: () => {
      state.covered = false;
      arm();
    } };
  }

  it('starts on the first flat release draw even though that frame still holds elapsed time at zero', async () => {
    const { state, shown, starts, hold, uncover } = await visit();
    state.ready = true;
    expect(hold.frame()).toBe(true);
    expect(hold.held).toBe(true);
    shown();
    state.first = 'begun';
    uncover();
    expect(hold.frame()).toBe(true);
    expect(hold.held).toBe(false);
    expect(starts).toEqual([]);
    shown();
    expect(starts).toEqual([7]);
    uncover();
    shown();
    expect(starts).toEqual([7]);
  });

  it('can start in session without ever polling the flat hold, only after a successful normal draw', async () => {
    const { state, shown, starts, hold, uncover } = await visit();
    state.first = null;
    state.ready = true;
    uncover();
    state.diagnostic = 'depth';
    shown();
    state.diagnostic = null;
    state.lost = true;
    shown();
    expect(starts).toEqual([]);
    state.lost = false;
    shown();
    expect(hold.held).toBe(true);
    expect(starts).toEqual([7]);
    hold.frame();
    shown();
    expect(starts).toEqual([7]);
  });

  it('keeps a flat diagnostic pending and rechecks the drawing fault before starting', async () => {
    for (const stopped of [true, false]) {
      const { state, shown, starts, hold, uncover } = await visit();
      state.ready = true;
      state.first = 'begun';
      uncover();
      hold.frame();
      state.diagnostic = 'depth';
      shown();
      expect(starts).toEqual([]);
      state.diagnostic = null;
      state.stopped = stopped;
      hold.frame();
      shown();
      expect(starts).toEqual(stopped ? [] : [7]);
    }
  });

  it('requires readiness as well as uncover, and never starts a part helper', async () => {
    const { state, shown, starts, uncover } = await visit();
    state.first = 'begun';
    uncover();
    shown();
    expect(starts).toEqual([]);
    state.ready = true;
    shown();
    expect(starts).toEqual([7]);
    const helper = await visit('sideroom.journal-on-the-raised-slab');
    helper.state.ready = true;
    helper.state.first = null;
    helper.uncover();
    helper.shown();
    helper.hold.frame();
    helper.shown();
    expect(helper.starts).toEqual([]);
  });

  it('hands both completed draws directly to the shared gate and retires the queue on terminal failure', () => {
    const page = readFileSync(resolve(__dirname, 'interface.ts'), 'utf8');
    const flat = page.slice(page.indexOf('const stop = followDisplay('), page.indexOf('const initialModels ='));
    const session = page.slice(page.indexOf('const sessionFrame ='), page.indexOf('const afterSession ='));
    expect(flat).toMatch(/countShown\(\);\s*const sinceShown = shownTimer\.shown\(\);\s*askAheadAfterDraw\(\);/);
    expect(session).toMatch(/finally\s*\{\s*three\.xr\.enabled = false;\s*\}\s*askAheadAfterDraw\(\);/);
    expect(page).toMatch(/const askAheadAfterDraw = walkDrawGate\(\s*mode,\s*drawsWorld,\s*partAsked,\s*o,/);
    expect(flat).toMatch(/stoppedBy = faultOf\(e, tickNow\(\)\);\s*grey\?\.stopAhead\(\);\s*o\.fail\(/);
  });
});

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

describe('the first visible callback after an observed flat canvas loss', () => {
  const flat = { session: false, lost: false, givenBacks: 0 };
  const dark = { ...flat, lost: true };
  const back = { ...flat, givenBacks: 1 };
  const clockOf = (tickHz = 60) => new FixedClock({ tickHz, physicsSubsteps: 1, captureFps: 6, maxCatchUpTicks: 4 });

  it('keeps the half tick across dark callbacks, runs tick six on return and counts the loss once', () => {
    const clock = clockOf();
    let previous = flat;
    let losses = 0;
    const step = (current: typeof flat, ticks: number, waits = false) => {
      const frame = graphicsFrame(previous, current, ticks * clock.tickSeconds, clock.tickSeconds);
      previous = current;
      if (frame.countLoss) losses++;
      return frame.elapsed === null ? null : clock.follow(waits ? 0 : frame.elapsed);
    };
    expect(step(flat, 2 * clock.maxCatchUpTicks, true)).toBe(0); // first uncovered frame still waits
    expect(step(flat, 1.5)).toBe(1);
    for (let i = 0; i < clock.maxCatchUpTicks; i++) expect(step(flat, 1)).toBe(1);
    expect(clock.tick).toBe(5);
    for (let i = 0; i < clock.maxCatchUpTicks; i++) expect(step(dark, 1)).toBeNull();
    expect(clock.tick).toBe(5);
    expect(step(back, 1)).toBe(1);
    expect(clock.tick).toBe(6);
    expect(step(back, 0.5)).toBe(1);
    expect(losses).toBe(1);
  });

  for (const hz of [60, 72, 90, 120]) {
    it('takes only actual display time at ' + hz + ' Hz and caps jitter at the supplied tick', () => {
      const display = 1 / hz;
      expect(graphicsFrame(dark, back, display, clockOf().tickSeconds)).toEqual({ countLoss: false, restore: true, elapsed: display });
      const clock = clockOf(hz);
      const tick = clock.tickSeconds;
      expect(clock.follow(tick / 2)).toBe(0);
      expect(clock.follow(graphicsFrame(dark, back, tick / 2, tick).elapsed!)).toBe(1);
      expect(graphicsFrame(dark, back, tick * 1.001, tick).elapsed).toBe(tick);
      expect(graphicsFrame(dark, back, tick * 1.99, tick).elapsed).toBe(tick);
      expect(graphicsFrame(back, back, 3 * tick, tick).elapsed).toBe(3 * tick);
    });
  }

  it('does not step dark, stale, invalid, unobserved or multiple returns, or a session boundary', () => {
    const tick = clockOf().tickSeconds;
    for (const gap of [0, -tick, 2 * tick, 10, NaN, Infinity]) expect(graphicsFrame(dark, back, gap, tick).elapsed).toBe(0);
    for (const invalid of [undefined, 0, -tick, NaN, Infinity]) expect(graphicsFrame(dark, back, tick, invalid).elapsed).toBe(0);
    expect(graphicsFrame(dark, back, tick).elapsed).toBe(0);
    expect(graphicsFrame(flat, back, tick, tick)).toEqual({ countLoss: true, restore: true, elapsed: 0 });
    expect(graphicsFrame(dark, { ...back, lost: true }, tick, tick)).toEqual({ countLoss: false, restore: false, elapsed: null });
    for (const givenBacks of [-1, 0, 2, 3]) {
      expect(graphicsFrame(dark, { ...back, givenBacks }, tick, tick)).toEqual({ countLoss: false, restore: true, elapsed: 0 });
    }
    for (const [from, to] of [[true, true], [false, true], [true, false]]) {
      expect(graphicsFrame({ ...dark, session: from }, { ...back, session: to }, tick, tick).elapsed).toBe(0);
    }
    expect(graphicsFrame({ ...flat, session: true }, flat, tick, tick).elapsed).toBe(0);
  });

  it('leaves a paused clock paused and uses the live clock tick in pictureTime', () => {
    const clock = clockOf();
    clock.step(3);
    const elapsed = graphicsFrame(dark, back, clock.tickSeconds, clock.tickSeconds).elapsed;
    expect(clock.follow(elapsed!)).toBe(0);
    expect(clock.tick).toBe(3);
    expect(clock.followsRealTime).toBe(false);
    const page = readFileSync(resolve(__dirname, 'interface.ts'), 'utf8');
    const shared = page.slice(page.indexOf('const pictureTime ='), page.indexOf('const sessionFrame ='));
    expect(shared).toContain('const frame = graphicsFrame(graphics, current, elapsed, clock.tickSeconds);');
    expect(shared).toContain('return frame.elapsed;');
  });
});
