// The log lists (./loglists.ts; kit/08-BUILD-ORDER.md, Phase 2, step 3, and Phase 4): one list for every start
// from the sill, 0.1 s apart through two whole swings, each with its number in the order of the starts. Held
// here: the lists are the test's own starts (./logs.test.ts plays the same lists); what is held of each played
// list; that five passes count only where their numbers follow each other, with one more start outside that
// row that is hit and ends on the sill; and that a broken copy of a list, or of the row, fails.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { World } from './contract.ts';
import { logList, logRunOf, sillOf } from './logline.ts';
import { LOG_STAND_IN, LOG_STARTS, logListOf, logLists, logRunVerdictOf, logVerdictOf, logWorldOf, startsOf, swingsInRun, type LogList, type LogVerdict } from './loglists.ts';
import { playList, type Played } from './play.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const run = logRunOf(sources);
const site = makeWorld(sources, gatherSystems());
const { world, standIn } = logWorldOf(site, run);

/** A verdict as a row of a made-up run: start n, untouched or hit, held. */
const row = (start: number, as: 'untouched' | 'hit', verdict: 'PASS' | 'FAIL' = 'PASS'): LogVerdict => ({
  name: `made-up-${start}`, start, startSeconds: start * LOG_STARTS.apartSeconds, starts: 60, apartSeconds: LOG_STARTS.apartSeconds,
  run: as, touches: as === 'hit' ? 1 : 0, setBacks: as === 'hit' ? 1 : 0, endedIn: as === 'hit' ? run.row.to : run.past, endedAtTick: 1, verdict, why: verdict === 'PASS' ? '' : 'made up',
});

describe('the log lists', () => {
  let lists: LogList[] = [];
  let plays: Played[] = [];
  let held: LogVerdict[] = [];
  beforeAll(() => {
    lists = logLists(world, run);
    plays = lists.map((l) => playList(world, l.list));
    held = lists.map((l, i) => logVerdictOf(world, run, l, plays[i]));
  }, SLOW_TEST_MS);

  it('the test\'s numbers are the kit\'s: five starts in a row, 0.1 s apart, through two whole swings', () => {
    expect(LOG_STARTS).toEqual({ inARow: 5, apartSeconds: 0.1, swings: 2 });
    expect(startsOf(run)).toBe(Math.round((2 * cfg.walk.build.logSwingSeconds) / 0.1));
  });

  it('there is one for every start, numbered from 0 in the order of the starts, each from the sill along the logged line', () => {
    expect(lists).toHaveLength(startsOf(run));
    expect(lists.map((l) => l.start)).toEqual(lists.map((_, i) => i));
    expect(new Set(lists.map((l) => l.name)).size).toBe(lists.length);
    // The names sort as the starts do.
    expect([...lists.map((l) => l.name)].sort()).toEqual(lists.map((l) => l.name));
    for (const l of lists) {
      expect(l.starts).toBe(lists.length);
      expect(l.apartSeconds).toBe(LOG_STARTS.apartSeconds);
      expect(l.startSeconds).toBe(l.start * LOG_STARTS.apartSeconds);
      const whole = logList(run, l.startSeconds);
      expect(l.list.preset).toBe(run.preset);
      // The test's own list of that start, whole, or cut after a step where a log sets him back: never another step.
      expect(l.list.steps).toEqual(whole.steps.slice(0, l.list.steps.length));
      expect(l.list.steps[0]).toEqual({ do: 'wait', seconds: l.startSeconds });
    }
  });

  it('a start is untouched or hit by what its play shows, as the test of the three logs reads it', () => {
    lists.forEach((l, i) => {
      // The test's own reading (./logs.test.ts): the whole list of that start, played to its end.
      const p = playList(world, logList(run, l.startSeconds));
      const touched = p.events.some((e) => e.kind === 'touch' || e.kind === 'setBack');
      const through = p.steps.every((s) => s.end === 'done') && p.state.walker.feet[2] <= run.farSideZ && p.state.walker.table.at === run.past;
      expect(held[i].run, l.name).toBe(touched ? 'hit' : 'untouched');
      if (!touched) {
        expect(through, l.name).toBe(true);
        expect(l.list, l.name).toEqual(logList(run, l.startSeconds));
      }
    });
  });

  it('an untouched list ends wholly past the third log with no touch, no set-back and nothing refused; a hit list ends at the tick of its one set-back, on the sill', () => {
    lists.forEach((l, i) => {
      const p = plays[i];
      const h = held[i];
      expect(h.why, l.name).toBe('');
      expect(h.verdict, l.name).toBe('PASS');
      expect(h.endedAtTick, l.name).toBe(p.state.tick);
      expect(h.touches, l.name).toBe(p.events.filter((e) => e.kind === 'touch').length);
      expect(h.setBacks, l.name).toBe(p.events.filter((e) => e.kind === 'setBack').length);
      if (h.run === 'untouched') {
        expect(h.touches + h.setBacks, l.name).toBe(0);
        expect(p.state.walker.feet[2], l.name).toBeLessThanOrEqual(run.farSideZ);
        expect(h.endedIn, l.name).toBe(run.past);
      } else {
        const back = p.events.find((e) => e.kind === 'setBack');
        expect(back, l.name).toMatchObject({ id: run.row.id, cause: run.row.cause, point: run.row.point, tick: p.state.tick });
        expect(p.steps.at(-1)!.end, l.name).toBe('set back');
        expect(p.state.walker.feet, l.name).toEqual(sillOf(run));
        expect(h.endedIn, l.name).toBe(run.row.to);
        expect(p.state.walker.flashTicks, l.name).toBe(Math.round(cfg.danger.flashSeconds * hz));
      }
    });
  });

  it('at least five starts whose numbers follow each other pass untouched, and one more, outside that row, is hit and ends on the sill', () => {
    const all = logRunVerdictOf(held);
    expect(all.why, held.map((h) => (h.run === 'untouched' ? 'o' : 'x')).join('')).toBe('');
    expect(all.verdict).toBe('PASS');
    expect(all.inARow.length).toBeGreaterThanOrEqual(LOG_STARTS.inARow);
    const inRow = held.slice(all.inARow.from, all.inARow.from + all.inARow.length);
    expect(inRow.map((h) => h.start)).toEqual(inRow.map((_, i) => all.inARow.from + i));
    expect(inRow.every((h) => h.run === 'untouched' && h.verdict === 'PASS')).toBe(true);
    expect(all.hitOutside).not.toBeNull();
    const hit = held[all.hitOutside!];
    expect(hit.run).toBe('hit');
    expect(hit.start < all.inARow.from || hit.start >= all.inARow.from + all.inARow.length).toBe(true);
    // The row is the longest: the start before it and the start after it did not pass.
    for (const beside of [all.inARow.from - 1, all.inARow.from + all.inARow.length]) if (held[beside]) expect(held[beside].run).toBe('hit');
  });

  it('a broken copy of a list fails: an untouched one a step short or held on the axis, a hit one a tick long or held to another cause', () => {
    const through = lists.find((_, i) => held[i].run === 'untouched')!;
    const struck = lists.find((_, i) => held[i].run === 'hit')!;
    // A step short: he does not come past the third log.
    const short = logVerdictOf(world, run, through, playList(world, { ...through.list, steps: through.list.steps.slice(0, -1) }));
    expect(short).toMatchObject({ run: 'untouched', verdict: 'FAIL' });
    expect(short.why).toMatch(/not past the third log|not in/);
    // He stands for a swing's time once he is past: that is more than the line at the walking speed without stopping.
    const waits = Math.ceil(hz * run.swing.seconds);
    const stood = playList(world, { ...through.list, steps: [...through.list.steps, { do: 'wait', seconds: waits / hz }] });
    expect(logVerdictOf(world, run, through, stood)).toMatchObject({ run: 'untouched', verdict: 'FAIL', why: expect.stringMatching(/more than the \d+ of the line/) });
    // A tick long: the set-back is no longer the list's last tick.
    const long = logVerdictOf(world, run, struck, playList(world, { ...struck.list, steps: [...struck.list.steps, { do: 'wait', seconds: 1 / hz }] }));
    expect(long).toMatchObject({ run: 'hit', verdict: 'FAIL', why: expect.stringMatching(/the list ended at tick/) });
    // Held to another cause, and to another state to end in, the same played list fails.
    const play = playList(world, struck.list);
    expect(logVerdictOf(world, { ...run, row: { ...run.row, cause: run.row.cause + 1 } }, struck, play)).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/a set-back of cause/) });
    expect(logVerdictOf(world, { ...run, row: { ...run.row, to: run.past } }, struck, play)).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/not in/) });
    // On the axis no start gets through (./logs.test.ts): such a list reads hit, never untouched.
    const axis: [number, number][] = [[sillOf(run)[0], run.line.at(-1)![1]]];
    expect(logVerdictOf(world, run, through, playList(world, logList(run, through.startSeconds, axis))).run).toBe('hit');
  });

  it('a broken copy of the row fails: five passes that do not follow each other, five in a row with no hit outside, a hit only inside, a list that did not hold', () => {
    const five = [3, 4, 5, 6, 7].map((n) => row(n, 'untouched'));
    expect(logRunVerdictOf([row(2, 'hit'), ...five])).toMatchObject({ verdict: 'PASS', inARow: { from: 3, length: 5 }, hitOutside: 2 });
    // The order the reports come in changes nothing: the numbers are what is read.
    expect(logRunVerdictOf([...five].reverse().concat(row(8, 'hit')))).toMatchObject({ verdict: 'PASS', inARow: { from: 3, length: 5 }, hitOutside: 8 });
    // A count of five passes alone is not the line: 1, 3, 5, 7, 9 follow no other.
    const apart = [1, 3, 5, 7, 9].map((n) => row(n, 'untouched'));
    expect(logRunVerdictOf([row(0, 'hit'), ...apart])).toMatchObject({ verdict: 'FAIL', inARow: { length: 1 }, why: expect.stringMatching(/1 starts in a row got through untouched, not 5/) });
    // Four and two with a start between them left out: no row of five.
    expect(logRunVerdictOf([row(0, 'hit'), ...[1, 2, 3, 4, 6, 7].map((n) => row(n, 'untouched'))])).toMatchObject({ verdict: 'FAIL', inARow: { from: 1, length: 4 } });
    // Four in a row.
    expect(logRunVerdictOf([row(2, 'hit'), ...five.slice(1)])).toMatchObject({ verdict: 'FAIL', inARow: { from: 4, length: 4 } });
    // No hit at all.
    expect(logRunVerdictOf(five)).toMatchObject({ verdict: 'FAIL', hitOutside: null, why: expect.stringMatching(/no start outside that row was hit/) });
    // A list of the row that did not hold breaks the row, and is named.
    expect(logRunVerdictOf([row(2, 'hit'), ...five.map((v) => (v.start === 5 ? row(5, 'untouched', 'FAIL') : v))])).toMatchObject({ verdict: 'FAIL', inARow: { length: 2 }, why: expect.stringMatching(/made-up-5 \(made up\)/) });
    // A hit list that did not hold is no hit outside the row.
    expect(logRunVerdictOf([row(2, 'hit', 'FAIL'), ...five])).toMatchObject({ verdict: 'FAIL', hitOutside: null });
    // Nothing at all.
    expect(logRunVerdictOf([])).toMatchObject({ verdict: 'FAIL', inARow: { length: 0 }, hitOutside: null });
  });

  it('asks for no start outside the two swings', () => {
    expect(() => logListOf(world, run, startsOf(run))).toThrow(/there is no start/);
    expect(() => logListOf(world, run, -1)).toThrow(/there is no start/);
    expect(() => logListOf(world, run, 0.5)).toThrow(/there is no start/);
  });

  it(`runs on ${standIn ? 'the stand-in logs, named as a stand-in, until the unit\'s own swing is handed in' : 'the logs of the unit\'s own folder'}; a world with no system gets the stand-in, by name`, () => {
    expect(standIn === null).toBe(site.systems.length > 0 && swingsInRun(site, run));
    const bare: World = makeWorld(sources, []);
    const on = logWorldOf(bare, run);
    expect(on.standIn).toBe(LOG_STAND_IN);
    expect(on.world).not.toBe(bare);
    expect(swingsInRun(on.world, run)).toBe(true);
    expect(swingsInRun(bare, run)).toBe(false);
  });
});
