// The proofs' switch for the ticks of one drawn frame (the deputy's note n3887 of Dec 10, 2026, 1; the lead's
// ruling). A slow machine runs slow (kit/05-ARCHITECTURE.md, the fixed clock): one drawn frame runs at most
// `clock.maxCatchUpTicks` ticks, which is 4, and that is the number people get. Where a proof draws by software a
// frame takes seconds, and a walk of a minute takes hours at 4 ticks a frame. For proofs only the page's address
// may lift that most, for that load: `catchup=<ticks>`. Absent it is 4. Capture, takes, film and a headset
// ignore it. The evidence names its value: `info().catchUp`.
//
// What is read here, by name:
//   - `catchUpOf(search, mode, device, configured)` and `CATCH_UP_WORD` of src/capture/catch-up.ts;
//   - `FixedClock.follow(elapsedSeconds, most)` of src/core/clock.ts;
//   - visibleWalkTime(page, signal) of src/capture/realtime.ts;
//   - src/capture/interface.ts as text: which frame follows with the switch's most, which without, and what
//     info() tells;
//   - `clock.maxCatchUpTicks` of config/showcase.json.
// No page, nothing drawn. The page itself is proved on a built site (the hand-in's page run).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { FixedClock } from '../../src/core/clock.ts';
import { CATCH_UP_TOP, CATCH_UP_WORD, catchUpOf } from '../../src/capture/catch-up.ts';
import { visibleWalkTime } from '../../src/capture/realtime.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { clock: { tickHz: number; physicsSubsteps: number; captureFps: number; maxCatchUpTicks: number } };
const CONFIGURED = config.clock.maxCatchUpTicks;
/** The clock's numbers as the page hands them to it (src/capture/interface.ts). */
const numbers = { tickHz: config.clock.tickHz, physicsSubsteps: config.clock.physicsSubsteps, captureFps: config.clock.captureFps, maxCatchUpTicks: CONFIGURED };
const page = readFileSync(resolve(ROOT, 'src/capture/interface.ts'), 'utf8');

describe('the most ticks of one drawn frame', () => {
  it('is 4 where the address does not have the switch: the number people get', () => {
    expect(CONFIGURED).toBe(4);
    for (const search of ['', '?mode=live', '?stats=1', '?device=desktop', '?mode=live&preset=start&seed=7']) {
      expect(catchUpOf(search, 'live', null, CONFIGURED), search).toEqual({ word: CATCH_UP_WORD, most: 4, configured: 4, lifted: false, asked: null, note: null });
    }
    const clock = new FixedClock(numbers);
    expect(clock.follow(5)).toBe(4);
    expect(clock.follow(5, catchUpOf('', 'live', null, CONFIGURED).most)).toBe(4);
  });

  it('is lifted for that load by the switch in the address of a live page at a desktop, and says so', () => {
    expect(CATCH_UP_WORD).toBe('catchup');
    const got = catchUpOf('?catchup=150', 'live', null, CONFIGURED);
    expect(got).toMatchObject({ word: 'catchup', most: 150, configured: 4, lifted: true, asked: '150' });
    expect(got.note).toMatch(/proofs only/);
    expect(got.note).toContain('150');
    expect(catchUpOf('?mode=live&device=desktop&catchup=150&stats=1', 'live', 'desktop', CONFIGURED)).toMatchObject({ most: 150, lifted: true });
  });

  it('the clock then runs the ticks that are due, whole, up to that most; without it never more than 4', () => {
    const clock = new FixedClock(numbers);
    // A frame of 2.2 seconds, as software draws it: 132 ticks are due.
    expect(clock.follow(2.2, 150)).toBe(132);
    expect(clock.tick).toBe(132);
    expect(clock.follow(5, 150)).toBe(150);
    // What was not run is dropped, as at 4: the clock never owes ticks.
    expect(clock.follow(1 / config.clock.tickHz, 150)).toBe(1);
    expect(clock.follow(2.2)).toBe(4);
    expect(clock.tick).toBe(132 + 150 + 1 + 4);
    // The same seconds give the same ticks at any most that is not reached.
    const [a, b] = [new FixedClock(numbers), new FixedClock(numbers)];
    for (const s of [0.016, 0.017, 0.05, 0.001, 0.0333]) expect(a.follow(s, 150)).toBe(b.follow(s));
    expect(a.tick).toBe(b.tick);
    for (const most of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => clock.follow(1, most), String(most)).toThrow(/whole number/);
  });

  it('is ignored by capture, by a take, by the film and by a headset: each runs with the config\'s 4, and a note says so', () => {
    const ignored: [string, string, string | null][] = [
      ['?mode=capture&catchup=150', 'capture', null],
      ['?mode=capture&tier=film&catchup=150', 'capture', null],
      ['?mode=capture&scene=world&device=desktop&catchup=150', 'capture', 'desktop'],
      ['?mode=autopilot&take=takes/whole.take.json.gz&catchup=150', 'autopilot', null],
      ['?mode=autopilot&catchup=150', 'autopilot', null],
      ['?mode=probe&catchup=150', 'probe', null],
      ['?device=headset&catchup=150', 'live', 'headset'],
      ['?mode=live&device=headset&catchup=150', 'live', 'headset'],
    ];
    for (const [search, mode, device] of ignored) {
      const got = catchUpOf(search, mode, device, CONFIGURED);
      expect(got, search).toMatchObject({ most: 4, configured: 4, lifted: false, asked: '150' });
      expect(got.note, search).toMatch(/ignored/);
    }
  });

  it('is repaired to the config\'s 4, with a note, where its value is not a whole number of ticks above it', () => {
    for (const value of ['', '0', '3', '4', '-150', '1.5', '150.0', '1e3', '0x96', 'on', '1', ' 150', '150 ticks', 'Infinity', '99999999999999999999']) {
      const got = catchUpOf(`?${new URLSearchParams({ catchup: value })}`, 'live', null, CONFIGURED);
      expect(got, value).toMatchObject({ most: 4, configured: 4, lifted: false, asked: value });
      expect(got.note, value).toMatch(/not a whole number/);
    }
    expect(catchUpOf('?catchup=5', 'live', null, CONFIGURED)).toMatchObject({ most: 5, lifted: true });
  });

  it('reaches the page\'s own frame alone: the session of a headset follows as before, and info() names the value', () => {
    // Read from the address once, with the mode and the device the page took.
    expect(page).toMatch(/const catchUp = catchUpOf\(location\.search, mode, deviceAsked, config\.clock\.maxCatchUpTicks\);/);
    // The page's own frame follows with the switch's most.
    expect(page).toMatch(/const ran = clock\.follow\(elapsed, catchUp\.most\);/);
    // The session's frame follows with the clock's own most, as before.
    expect(page).toMatch(/if \(visitorMode\) clock\.follow\(elapsedSeconds\);/);
    // Those two are the only places the page follows real time, and the clock is still made with the config's most.
    expect(page.match(/clock\.follow\(/g)?.length).toBe(2);
    expect(page).toMatch(/new FixedClock\(\{[^}]*maxCatchUpTicks: config\.clock\.maxCatchUpTicks \}\)/);
    // The evidence names it.
    expect(page).toMatch(/catchUp: \{ word: catchUp\.word, most: catchUp\.most, configured: catchUp\.configured, lifted: catchUp\.lifted, asked: catchUp\.asked \},/);
  });

  // The lead's terms of Dec 10, 2026, 9:36 PM (the deputy's note n3905 A): the value is clamped, bottom and top.
  it('is clamped at both ends: never under the config\'s 4, never over the top of 600, and a note says so', () => {
    // The top: ten seconds of the world in one drawn frame, at the config's 60 ticks a second.
    expect(CATCH_UP_TOP).toBe(600);
    expect(CATCH_UP_TOP).toBe(10 * config.clock.tickHz);
    // The bottom: at the config's most or under it, it is the config's most, not lifted.
    for (const value of ['0', '1', '3', '4']) expect(catchUpOf(`?catchup=${value}`, 'live', null, CONFIGURED), value).toMatchObject({ most: 4, lifted: false, asked: value });
    // Between the two it is what was asked, the top itself too.
    for (const n of [5, 150, 599, 600]) {
      const got = catchUpOf(`?catchup=${n}`, 'live', null, CONFIGURED);
      expect(got, String(n)).toMatchObject({ most: n, configured: 4, lifted: true, asked: String(n) });
      expect(got.note, String(n)).not.toMatch(/the most a load may ask/);
    }
    // Over the top it is the top, lifted, and the note names both what was asked and what is taken.
    for (const value of ['601', '1000', '36000', '9007199254740991']) {
      const got = catchUpOf(`?catchup=${value}`, 'live', null, CONFIGURED);
      expect(got, value).toMatchObject({ most: 600, configured: 4, lifted: true, asked: value });
      expect(got.note, value).toMatch(/the most a load may ask/);
      expect(got.note, value).toContain(`catchup="${value}"`);
      expect(got.note, value).toMatch(/from 4 to 600 /);
    }
    // Whatever the address has, the most is a whole number from 4 to 600: the clock is never handed another.
    for (const value of ['', '-1', '0', '4', '5', '600', '601', '1e9', '99999999999999999999', 'Infinity', 'NaN', 'on']) {
      for (const [mode, device] of [['live', null], ['live', 'desktop'], ['live', 'headset'], ['capture', null], ['autopilot', null], ['probe', null]] as const) {
        const { most } = catchUpOf(`?${new URLSearchParams({ catchup: value })}`, mode, device, CONFIGURED);
        expect(Number.isSafeInteger(most) && most >= 4 && most <= 600, `${value} ${mode} ${device}`).toBe(true);
        if (mode !== 'live' || device === 'headset') expect(most, `${value} ${mode} ${device}`).toBe(4);
      }
    }
    // And the clock at the top runs no more than the top for one drawn frame, however long the frame took.
    const clock = new FixedClock(numbers);
    expect(clock.follow(3600, catchUpOf('?catchup=36000', 'live', null, CONFIGURED).most)).toBe(600);
  });
});

describe('the live flat walk only follows visible time', () => {
  class Tab extends EventTarget {
    hidden = false;
    setHidden(hidden: boolean): void {
      this.hidden = hidden;
      this.dispatchEvent(new Event('visibilitychange'));
    }
  }

  it('remembers a tab already hidden at setup without needing a hidden sample', () => {
    const tab = new Tab();
    tab.hidden = true;
    const life = new AbortController();
    const time = visibleWalkTime(tab, life.signal);
    tab.hidden = false;
    expect(time(45)).toBe(0);
    expect(time(0.017)).toBe(0.017);
    life.abort();
  });

  for (const most of [CONFIGURED, CATCH_UP_TOP]) {
    it('discards only interrupted intervals with a limit of ' + most, () => {
      const clock = new FixedClock(numbers);
      const tab = new Tab();
      const life = new AbortController();
      const time = visibleWalkTime(tab, life.signal);
      const sample = (seconds: number) => {
        const walking = time(seconds);
        return walking === null ? null : clock.follow(walking, most);
      };
      const step = clock.tickSeconds;
      expect(sample(step)).toBe(1);
      // Identical intervals, but only the first was entirely visible.
      expect(sample(45)).toBe(most);
      tab.setHidden(true);
      tab.setHidden(false);
      expect(sample(45)).toBe(0);
      expect(clock.tick).toBe(1 + most);
      expect(sample(step)).toBe(1);

      tab.hidden = true;
      expect(sample(step)).toBeNull();
      expect(sample(45)).toBeNull();
      tab.hidden = false;
      expect(sample(step)).toBe(0);
      expect(clock.tick).toBe(2 + most);
      expect(sample(2 * step)).toBe(2);
      expect(clock.tick).toBe(4 + most);
      expect(time(45)).toBe(45);

      // Only a return was reported. Drop the gap, not the fraction earned before hiding.
      expect(sample(step / 2)).toBe(0);
      tab.hidden = true;
      tab.setHidden(false);
      expect(sample(45)).toBe(0);
      expect(sample(step / 2)).toBe(1);
      expect(clock.tick).toBe(5 + most);
      life.abort();
    });
  }

  it('stops observing between-frame visibility changes with the display lifetime', () => {
    const tab = new Tab();
    const life = new AbortController();
    const time = visibleWalkTime(tab, life.signal);
    life.abort();
    tab.setHidden(true);
    tab.setHidden(false);
    expect(time(0.031)).toBe(0.031);
  });

  it('filters only live world frames, after raw timing and before the start hold and pause', () => {
    const install = "const visibleTime = mode === 'live' && drawsWorld ? visibleWalkTime(document, displayLife.signal) : null;";
    const loop = page.indexOf('const stop = followDisplay((elapsed) => {');
    expect(page.split('visibleWalkTime(')).toHaveLength(2);
    expect(page.indexOf(install)).toBeGreaterThanOrEqual(0);
    expect(page.indexOf(install)).toBeLessThan(loop);
    const flat = page.slice(loop);
    let previous = -1;
    for (const line of [
      'if (session) return;',
      'const seconds = pictureTime(false, elapsed);',
      'if (seconds === null) return;',
      'shownTimer.passed(elapsed);',
      'const walking = visibleTime ? visibleTime(seconds) : seconds;',
      'if (walking === null) return;',
      'const waits = startHold.frame();',
      'elapsed = waits ? 0 : walking;',
      'elapsed = pause.flatSeconds(elapsed);',
      'const ran = clock.follow(elapsed, catchUp.most);',
      'shownTimer.shown()',
    ]) {
      const at = flat.indexOf(line);
      expect(at, line).toBeGreaterThan(previous);
      previous = at;
    }
  });
});

describe('the headset draws the current walk, not the age of the page', () => {
  it('samples once after the ticks and world update for both the marked and ordinary draws (source contract)', () => {
    const start = page.indexOf('const sessionFrame = (elapsedSeconds: number): void => {');
    const end = page.indexOf('const door = headsetDoor(', start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);
    const frame = page.slice(start, end).replace(/\/\/[^\n]*/g, '');
    expect(page).toContain('const tickNow = (): number => (run ? run.tick : clock.tick);');
    expect(page).toContain('const secondsNow = (): number => tickNow() / config.clock.tickHz;');
    expect(page).toContain('drawAt(secondsNow(), { kind: mode }, visitorMode);');
    expect(frame).not.toMatch(/\bclock\s*\.\s*seconds\b/);
    expect(frame.match(/\bsecondsNow\s*\(/g)).toHaveLength(1);
    expect(frame.match(/\.drawInSession\s*\(/g)).toHaveLength(2);
    let previous = -1;
    for (const line of [
      'if (visitorMode) clock.follow(elapsedSeconds);',
      'saysOfFrame();',
      'showWorld();',
      'const worldSeconds = secondsNow();',
      'grey!.drawInSession(renderer!, worldSeconds, tier, EYE_MARK, cover);',
      'sessionShown.passes = grey!.drawInSession(renderer!, worldSeconds, tier, null, cover);',
    ]) {
      const at = frame.indexOf(line);
      expect(at, line).toBeGreaterThan(previous);
      previous = at;
    }
  });

  // Clock examples only: count ticks since the restart, without running the page or drawing.
  it('counts only the remaining ticks when a restart lands inside a session frame', () => {
    const clock = new FixedClock(numbers);
    let walk = 0;
    clock.onTick(() => { walk += 1; });
    clock.onTick((tick) => { if (tick === 5) walk = 0; });
    const times = () => [clock.seconds, walk / numbers.tickHz];
    const hz = numbers.tickHz;
    expect(clock.follow(3 / hz)).toBe(3);
    expect(times()).toEqual([3 / hz, 3 / hz]);
    // Page ticks 4, 5 (restart), 6, 7. Neither the pre-frame tick nor the page tick is right.
    expect(clock.follow(4 / hz)).toBe(4);
    expect(times()).toEqual([7 / hz, 2 / hz]);
    expect(clock.follow(0)).toBe(0);
    clock.step(0); // Hold real time without stepping the walk.
    expect(clock.follow(1)).toBe(0);
    expect(times()).toEqual([7 / hz, 2 / hz]);
    clock.resume();
    expect(clock.follow(1 / hz)).toBe(1);
    expect(times()).toEqual([8 / hz, 3 / hz]);
  });

  it('starts a session on the new walk after a desktop restart between frames', () => {
    const clock = new FixedClock(numbers);
    expect(clock.follow(1, CATCH_UP_TOP)).toBe(numbers.tickHz);
    const restartedAt = clock.tick;
    expect(clock.follow(0)).toBe(0);
    expect([clock.seconds, clock.tick - restartedAt]).toEqual([1, 0]);
    expect(clock.follow(clock.tickSeconds)).toBe(1);
    expect(clock.seconds).toBe((numbers.tickHz + 1) / numbers.tickHz);
    expect((clock.tick - restartedAt) / numbers.tickHz).toBe(clock.tickSeconds);
  });
});
