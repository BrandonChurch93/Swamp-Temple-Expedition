// The case of the sentence said once (the lead's ruling of Dec 10, 2026, 10:51 PM MT; the deputy's note n3927).
// To light the murals leaves no mark on the table's state, so the watcher's count (src/core/hint-line.ts,
// HintWatch.after) cannot know it done, and src/core/hint-line.test.ts holds that: a walker who has lit them and
// stands on is still owed the sentence by the table's state alone. The line (HintWatch.shown) mends it with a rule
// of once: the murals' sentence is given in one telling, as long as the wait before it, and not again until the
// walk is started again. The walk's own outline is played with the table's own step; no page, no drawing.
import { beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { buildWalkTable, outlineOf } from '../../src/walk/table.ts';
import { startWalk, step } from '../../src/walk/step.ts';
import type { WalkTable, Walker } from '../../src/walk/types.ts';
import { HINTS, HintWatch, type Hints } from '../../src/core/hint-line.ts';

const ROOT = resolve(__dirname, '..', '..');
const MURALS = 'light murals';
let table: WalkTable;
let seed: number;
let hz: number;
/** The walker where the outline has him light the murals, before the act and after it. */
let before: Walker;
let lit: Walker;
/** The walker on the dock, where the first row (not said once) is owed. */
let dock: Walker;

beforeAll(() => {
  const src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  seed = src.config.seed;
  hz = src.config.clock.tickHz;
  let { walker } = startWalk(table, seed);
  const outline = outlineOf(table);
  dock = step(table, walker, outline[0]).walker;
  for (const input of outline) {
    if (`${input.verb}${input.thing ? ` ${input.thing}` : ''}` === MURALS) {
      before = walker;
      lit = step(table, walker, input).walker;
      break;
    }
    walker = step(table, walker, input).walker;
  }
});

const stateOf = (walker: Walker) => ({ walker: { table: walker }, slots: {} });

describe('the sentence said once', () => {
  it('the murals row alone is said once, and its act leaves no mark on the table\'s state', () => {
    expect(HINTS.rows.filter((r) => r.once !== undefined).map((r) => [r.act, r.once])).toEqual([[MURALS, true]]);
    const row = HINTS.rows.find((r) => r.act === MURALS)!;
    expect(row.states).toEqual([before.at]);
    expect(lit.at).toBe(before.at);
    expect(JSON.stringify([lit.tools, lit.hits, lit.fight])).toBe(JSON.stringify([before.tools, before.hits, before.fight]));
  });

  it('a walker is told once on each coming in and never twice in one stay; a walk started again forgets what was told', () => {
    const n = HINTS.afterSeconds * hz;
    const words = HINTS.rows.find((r) => r.act === MURALS)!.words;
    const watch = new HintWatch();
    const t = 5000;
    // He comes to the murals: nothing for the wait, then the sentence.
    expect(watch.shown(stateOf(before), t, hz)).toBe(null);
    expect(watch.shown(stateOf(before), t + n - 1, hz)).toBe(null);
    expect(watch.shown(stateOf(before), t + n, hz)).toBe(words);
    // He lights them, which leaves no mark: the one telling runs on to its end, as long as the wait before it.
    expect(watch.shown(stateOf(lit), t + n + 1, hz)).toBe(words);
    expect(watch.shown(stateOf(lit), t + 2 * n - 1, hz)).toBe(words);
    // Told once: not again, however long he stands on.
    expect(watch.shown(stateOf(lit), t + 2 * n, hz)).toBe(null);
    expect(watch.shown(stateOf(lit), t + 3 * n, hz)).toBe(null);
    expect(watch.shown(stateOf(lit), t + 100 * n, hz)).toBe(null);
    // The count by the table's state alone is as it was (src/core/hint-line.test.ts holds it): the rule is the line's.
    expect(watch.after(stateOf(lit), t + 100 * n, hz)).toBe(words);
    // In a headset the same.
    expect(watch.shown(stateOf(lit), t + 100 * n + 1, hz, true)).toBe(null);
    // He leaves the row's state and comes in again (the lead's ruling lead-2350 item 3, 11:50 PM MT, Dec 10, 2026:
    // told once on each coming in, never twice in one stay; tests/core/hint-again.test.ts): back to the log run,
    // where the murals' sentence is not said, and in again, where after the wait he is told once more, and not
    // twice in that stay.
    const back = step(table, lit, { verb: 'walk back' }).walker;
    expect(back.at).not.toBe(lit.at);
    const u = t + 100 * n + 2;
    expect(watch.shown(stateOf(back), u, hz)).not.toBe(words);
    expect(watch.shown(stateOf(back), u + 3 * n, hz)).not.toBe(words);
    const again = step(table, back, { verb: 'walk' }).walker;
    expect(again.at).toBe(lit.at);
    const v = u + 3 * n + 1;
    expect(watch.shown(stateOf(again), v, hz)).toBe(null);
    expect(watch.shown(stateOf(again), v + n - 1, hz)).toBe(null);
    expect(watch.shown(stateOf(again), v + n, hz)).toBe(words);
    expect(watch.shown(stateOf(again), v + 2 * n - 1, hz)).toBe(words);
    expect(watch.shown(stateOf(again), v + 2 * n, hz)).toBe(null);
    expect(watch.shown(stateOf(again), v + 100 * n, hz)).toBe(null);
    // The walk is started again (a tick before the last one shown): he is told again, once.
    expect(watch.shown(stateOf(before), 10, hz)).toBe(null);
    expect(watch.shown(stateOf(before), 10 + n, hz)).toBe(words);
    expect(watch.shown(stateOf(before), 10 + 2 * n - 1, hz)).toBe(words);
    expect(watch.shown(stateOf(before), 10 + 2 * n, hz)).toBe(null);
    // What it is given is not changed.
    expect(lit).toEqual(step(table, before, { verb: 'light', thing: 'murals' }).walker);
  });

  it('a telling broken off is not taken up again', () => {
    const n = HINTS.afterSeconds * hz;
    const words = HINTS.rows.find((r) => r.act === MURALS)!.words;
    const watch = new HintWatch();
    expect(watch.shown(stateOf(before), n, hz)).toBe(null);
    expect(watch.shown(stateOf(before), 2 * n, hz)).toBe(words);
    // The table takes an act of its own in that state (a set-back's count): the wait begins anew, and at its end he is not told again.
    const hit = { ...before, hits: before.hits + 1 };
    expect(watch.shown(stateOf(hit), 2 * n + 1, hz)).toBe(null);
    expect(watch.after(stateOf(hit), 3 * n + 1, hz)).toBe(words);
    expect(watch.shown(stateOf(hit), 3 * n + 2, hz)).toBe(null);
    expect(watch.shown(stateOf(hit), 50 * n, hz)).toBe(null);
  });

  it('a row that is not said once is told for as long as its act is owed', () => {
    const n = HINTS.afterSeconds * hz;
    const watch = new HintWatch();
    expect(watch.shown(stateOf(dock), 0, hz)).toBe(null);
    expect(watch.shown(stateOf(dock), n, hz)).toBe(HINTS.rows[0].words);
    expect(watch.shown(stateOf(dock), 2 * n, hz)).toBe(HINTS.rows[0].words);
    expect(watch.shown(stateOf(dock), 100 * n, hz)).toBe(HINTS.rows[0].words);
  });

  it('the proof fails on a broken copy of the rows: without the field he is told for as long as he stands', () => {
    const n = HINTS.afterSeconds * hz;
    const broken: Hints = { ...HINTS, rows: HINTS.rows.map(({ once: _once, ...row }) => row) };
    const watch = new HintWatch(broken);
    watch.shown(stateOf(before), 0, hz);
    expect(watch.shown(stateOf(lit), n, hz)).not.toBe(null);
    expect(watch.shown(stateOf(lit), 100 * n, hz)).not.toBe(null);
  });
});
