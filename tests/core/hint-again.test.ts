// The case of the telling given again (the deputy's note n3972 of Dec 10, 2026, 11:39 PM MT; the lead's question
// of 11:34 PM MT: "how a visitor who missed the telling gets it again"). A sentence said once
// (tests/core/hint-once.test.ts) is given in one telling and not again while the walker stands on. Held here: the
// telling is forgotten when the table leaves the row's state, so a walker who missed the murals' sentence walks
// back to the log run and in again, and is told once more. The walk is played with the table's own step; no page,
// no drawing.
import { beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { buildWalkTable, outlineOf } from '../../src/walk/table.ts';
import { startWalk, step } from '../../src/walk/step.ts';
import type { WalkTable, Walker } from '../../src/walk/types.ts';
import { HINTS, HintWatch } from '../../src/core/hint-line.ts';

const ROOT = resolve(__dirname, '..', '..');
const MURALS = 'light murals';
let table: WalkTable;
let hz: number;
/** The walker where the outline has him light the murals, the act not taken. */
let before: Walker;

beforeAll(() => {
  const src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  hz = src.config.clock.tickHz;
  let { walker } = startWalk(table, src.config.seed);
  for (const input of outlineOf(table)) {
    if (`${input.verb}${input.thing ? ` ${input.thing}` : ''}` === MURALS) { before = walker; break; }
    walker = step(table, walker, input).walker;
  }
});

const stateOf = (walker: Walker) => ({ walker: { table: walker }, slots: {} });

describe('the sentence said once, given again', () => {
  it('a walker who missed the telling walks back to the log run and in again, and is told once more', () => {
    const n = HINTS.afterSeconds * hz;
    const row = HINTS.rows.find((r) => r.act === MURALS)!;
    const words = row.words;
    const watch = new HintWatch();
    const t = 5000;
    // He comes to the murals and is told once; he does not read it, and it is gone.
    expect(before.at).toBe('roots.murals');
    expect(watch.shown(stateOf(before), t, hz)).toBe(null);
    expect(watch.shown(stateOf(before), t + n, hz)).toBe(words);
    expect(watch.shown(stateOf(before), t + 2 * n - 1, hz)).toBe(words);
    expect(watch.shown(stateOf(before), t + 2 * n, hz)).toBe(null);
    expect(watch.shown(stateOf(before), t + 10 * n, hz)).toBe(null);
    // He walks back to the log run: the table leaves the row's state, and the murals' sentence is not said there.
    const back = step(table, before, { verb: 'walk back' }).walker;
    expect(back.at).toBe('roots.backInLogRun');
    expect(row.states).not.toContain(back.at);
    const u = t + 10 * n + 1;
    expect(watch.shown(stateOf(back), u, hz)).not.toBe(words);
    expect(watch.shown(stateOf(back), u + 3 * n, hz)).not.toBe(words);
    // He walks in again: nothing for the wait, then the sentence once more, one telling as long as the wait.
    const again = step(table, back, { verb: 'walk' }).walker;
    expect(again.at).toBe('roots.murals');
    const v = u + 3 * n + 1;
    expect(watch.shown(stateOf(again), v, hz)).toBe(null);
    expect(watch.shown(stateOf(again), v + n - 1, hz)).toBe(null);
    expect(watch.shown(stateOf(again), v + n, hz)).toBe(words);
    expect(watch.shown(stateOf(again), v + 2 * n - 1, hz)).toBe(words);
    // Told once more, and no more while he stands on.
    expect(watch.shown(stateOf(again), v + 2 * n, hz)).toBe(null);
    expect(watch.shown(stateOf(again), v + 50 * n, hz)).toBe(null);
  });
});
