// A pause on one key (the deputy's note n3786 of Dec 10, 2026, piece 3: "A pause on one key, the ticks stopped
// while it holds"). Until now the visitor's page had no way to hold the walk still: the clock followed real time
// from the first frame to the end.
//
// What is read here, by name:
//   - the engine's `Pause` of src/capture/pause.ts: one key (PAUSE_KEY) holds the walk and the same key lets it
//     go; `press(code, clock)` answers the words to tell (PAUSED_WORDS when it holds, null when it lets go) and
//     `undefined` for every other key, which it leaves alone;
//   - the engine's clock, `FixedClock` of src/core/clock.ts, as the visitor's page makes it: follow(seconds) runs
//     the ticks of real time, and runs none while the pause holds.
// No page, no device, nothing drawn: the rule runs in node as it runs on the page (src/capture/interface.ts
// reads the key and hands it the page's clock).
import { describe, expect, it } from 'vitest';
import { PAUSE_KEY, PAUSE_LINE, PAUSED_WORDS, Pause } from '../../src/capture/pause.ts';
import { FixedClock } from '../../src/core/clock.ts';

const numbers = { tickHz: 60, physicsSubsteps: 2, captureFps: 30, maxCatchUpTicks: 4 };
/** One frame of a display at 60 a second, in seconds: one tick of this clock. */
const FRAME = 1 / 60;

/** A clock as the page makes it, with a count of the ticks its listeners were called for. */
function pageClock(): { clock: FixedClock; ticks: number[] } {
  const clock = new FixedClock(numbers);
  const ticks: number[] = [];
  clock.onTick((tick) => ticks.push(tick));
  return { clock, ticks };
}

describe('a pause on one key', () => {
  it('holds by one key and lets go by the same key; every other key is left alone', () => {
    const { clock } = pageClock();
    const pause = new Pause();
    expect(pause.held).toBe(false);
    for (const code of ['KeyW', 'Enter', 'Space', 'KeyH', 'Escape']) {
      expect(pause.press(code, clock)).toBeUndefined();
      expect(pause.held).toBe(false);
    }
    expect(pause.press(PAUSE_KEY, clock)).toBe(PAUSED_WORDS);
    expect(pause.held).toBe(true);
    expect(pause.press('KeyW', clock)).toBeUndefined();
    expect(pause.held).toBe(true);
    expect(pause.press(PAUSE_KEY, clock)).toBeNull();
    expect(pause.held).toBe(false);
  });

  it('runs no tick while it holds, however much real time passes, and calls no listener', () => {
    const { clock, ticks } = pageClock();
    const pause = new Pause();
    for (let i = 0; i < 30; i += 1) clock.follow(FRAME);
    expect(clock.tick).toBe(30);
    expect(ticks.length).toBe(30);
    pause.press(PAUSE_KEY, clock);
    let ran = 0;
    for (let i = 0; i < 600; i += 1) ran += clock.follow(FRAME);
    ran += clock.follow(3600);
    expect(ran).toBe(0);
    expect(clock.tick).toBe(30);
    expect(ticks.length).toBe(30);
  });

  it('goes on from the tick it stood at when let go, and does not make up the time held', () => {
    const { clock, ticks } = pageClock();
    const pause = new Pause();
    for (let i = 0; i < 30; i += 1) clock.follow(FRAME);
    pause.press(PAUSE_KEY, clock);
    for (let i = 0; i < 600; i += 1) clock.follow(FRAME);
    pause.press(PAUSE_KEY, clock);
    expect(clock.follow(FRAME)).toBe(1);
    expect(clock.tick).toBe(31);
    for (let i = 0; i < 29; i += 1) clock.follow(FRAME);
    expect(clock.tick).toBe(60);
    expect(ticks).toEqual(Array.from({ length: 60 }, (_, i) => i + 1));
  });

  it('holds and lets go any number of times, and the ticks run are those of the time not held', () => {
    const { clock } = pageClock();
    const pause = new Pause();
    let free = 0;
    for (let round = 0; round < 5; round += 1) {
      for (let i = 0; i < 7 + round; i += 1) { clock.follow(FRAME); free += 1; }
      expect(pause.press(PAUSE_KEY, clock)).toBe(PAUSED_WORDS);
      for (let i = 0; i < 50; i += 1) clock.follow(FRAME);
      expect(pause.press(PAUSE_KEY, clock)).toBeNull();
    }
    expect(clock.tick).toBe(free);
  });

  it('tells the key in its words and in its line of the list, in plain words', () => {
    const key = PAUSE_KEY.replace(/^Key/, '');
    expect(PAUSED_WORDS).toContain(key);
    expect(PAUSE_LINE).toContain(key);
    for (const words of [PAUSED_WORDS, PAUSE_LINE]) {
      expect(words).not.toMatch(/game|level|player/i);
      expect(words).toMatch(/^[\x20-\x7e]+$/);
    }
  });
});
