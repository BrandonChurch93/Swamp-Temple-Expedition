// The set-back lists (./setbacklists.ts; kit/08-BUILD-ORDER.md, Phase 2, step 3): one for each cause of
// danger.causes, made from the table and the rooms the folders hand in, and played here on those rooms. Each
// is held to end where it should: one set-back, of its own cause, at the list's last tick, in the state the
// set-back returns the walker to, with his feet on its point. A broken copy of a list fails the same check.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { playList, type Played } from './play.ts';
import { setBackLists, verdictOf, waysIn, type SetBackList } from './setbacklists.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { allSetBacks } from './table.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the site tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const gathered = gatherSystems();
const world = makeWorld(sources, gathered);
const causes = sources.config.danger.causes;
const hz = sources.config.clock.tickHz;
// Until a room stands there is nothing to be set back by: the lists are those of the site, or none.
const site = gathered.length > 0;

describe.runIf(site)('the set-back lists', () => {
  let lists: SetBackList[] = [];
  /** Each list played once, as it stands. */
  let plays: Played[] = [];
  beforeAll(() => { lists = setBackLists(world); plays = lists.map((l) => playList(world, l.list)); }, SLOW_TEST_MS);

  it('there is one for each cause of danger.causes, in their order, each from the preset of the state its set-back returns to', () => {
    expect(lists.map((l) => l.cause)).toEqual(causes.map((_, i) => i));
    for (const l of lists) {
      const row = allSetBacks(world.table).find((r) => r.cause === l.cause)!;
      expect(l.shouldEndIn).toBe(row.to);
      expect(l.list.preset.endsWith(row.to)).toBe(true);
      expect(l.list.what).toContain(row.what);
    }
    expect(new Set(lists.map((l) => l.name)).size).toBe(causes.length);
  });

  it('each ends where it should: one set-back of its own cause, at its last tick, in the state it returns to, on its point', () => {
    lists.forEach((l, i) => {
      const played = plays[i];
      const held = verdictOf(l, played);
      expect(held.why, l.name).toBe('');
      expect(held.verdict, l.name).toBe('PASS');
      const row = allSetBacks(world.table).find((r) => r.cause === l.cause)!;
      expect(played.state.walker.table.at, l.name).toBe(row.to);
      expect(played.state.walker.feet, l.name).toEqual(row.point);
    });
  });

  it('a broken copy fails: with no step he is not set back; a tick short he is still in the obstacle; a tick long is not the tick it came', () => {
    lists.forEach((l, i) => {
      // No step at all: he stands on the set-back's point for no time, and nothing takes him.
      const none = verdictOf(l, playList(world, { ...l.list, steps: [] }));
      expect(none.verdict, l.name).toBe('FAIL');
      expect(none.setBacks, l.name).toBe(0);
      // Held to another cause, the same played list fails.
      expect(verdictOf({ ...l, cause: (l.cause + 1) % causes.length }, plays[i]).verdict, l.name).toBe('FAIL');
      // Held to another end, it fails.
      expect(verdictOf({ ...l, shouldEndIn: allSetBacks(world.table).find((r) => r.to !== l.shouldEndIn)!.to }, plays[i]).verdict, l.name).toBe('FAIL');
      // A tick long: the set-back is no longer the list's last tick.
      expect(verdictOf(l, playList(world, { ...l.list, steps: [...l.list.steps, { do: 'wait', seconds: 1 / hz }] })).verdict, l.name).toBe('FAIL');
      const last = l.list.steps[l.list.steps.length - 1];
      if (last.do !== 'wait') return;
      // A tick short: the water or the creature has not reached him yet.
      const short = verdictOf(l, playList(world, { ...l.list, steps: [...l.list.steps.slice(0, -1), { do: 'wait', seconds: last.seconds - 1 / hz }] }));
      expect(short.verdict, l.name).toBe('FAIL');
      expect(short.setBacks, l.name).toBe(0);
    });
  }, SLOW_TEST_MS);

  it('a tick short fails for every list, whatever its last step: the played inputs less the last tick, from the list\'s preset, run one tick less and hold no set-back', () => {
    // The check above ends early where a list's last step is no wait. This one is held of every list of danger.causes.
    expect(lists.length).toBe(causes.length);
    let held = 0;
    lists.forEach((l, i) => {
      const whole = plays[i];
      // The played list holds the inputs of every tick it ran (./play.ts, Played.inputs).
      expect(whole.ticks, l.name).toBeGreaterThan(0);
      expect(whole.inputs.length, l.name).toBe(whole.ticks);
      // The same ticks but the last, as they reached the state, from the same preset.
      const short = playList(world, { ...l.list, steps: [{ do: 'ticks', inputs: whole.inputs.slice(0, -1) }] });
      // It truly ran one tick less and ended one tick earlier.
      expect(short.inputs.length, l.name).toBe(whole.inputs.length - 1);
      expect(short.ticks, l.name).toBe(whole.ticks - 1);
      expect(short.state.tick, l.name).toBe(whole.state.tick - 1);
      // What takes him has not come yet: no set-back in it, and the list does not hold.
      expect(short.events.filter((e) => e.kind === 'setBack').length, l.name).toBe(0);
      const verdict = verdictOf(l, short);
      expect(verdict.setBacks, l.name).toBe(0);
      expect(verdict.verdict, l.name).toBe('FAIL');
      held += 1;
    });
    expect(held).toBe(causes.length);
  }, SLOW_TEST_MS);

  it('the ways in are places of the folders and stops of the layout\'s path: for every set-back of the table there is at least the standing', () => {
    for (const row of allSetBacks(world.table)) {
      const ways = waysIn(world, row);
      expect(ways[ways.length - 1].to).toBeUndefined();
      for (const w of ways.slice(0, -1)) expect(w.to!.every(Number.isFinite)).toBe(true);
    }
  });
});
