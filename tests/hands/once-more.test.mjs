// Holds the second run of a test that the machine ended (tests/hands/once-more.mjs): it is taken once and for the
// machine's ends alone. It fails on a broken copy of what it guards: a second run for every failure, a third run,
// a second run without making ready anew, and words of the engine's that its source no longer says.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { MACHINE_ENDS, endedByTheMachine, onceMore } from './once-more.mjs';

/** A piece of work that fails with the given failures, one for each run, and then passes. */
const failing = (failures) => {
  const seen = { runs: [], again: 0, said: [] };
  const work = async (before) => {
    seen.runs.push(before);
    const failure = failures[seen.runs.length - 1];
    if (failure) throw failure;
    return `passed at run ${seen.runs.length}`;
  };
  const run = () => onceMore(work, async () => { seen.again += 1; }, (line) => seen.said.push(line));
  return { seen, run };
};
const closed = () => new Error(`page.evaluate: ${MACHINE_ENDS[0]}`);
const lost = () => new Error(`page.evaluate: Error: ${MACHINE_ENDS[1]}: the frame is not trusted.`);

describe('a test that the machine ended is run once more, and no other', () => {
  it('runs once where the work passes, and says nothing', async () => {
    const { seen, run } = failing([]);
    expect(await run()).toBe('passed at run 1');
    expect(seen).toEqual({ runs: [0], again: 0, said: [] });
  });

  it('throws a failure of the work at once, as it came, with no second run', async () => {
    const mine = new Error('expected 3.872 to be greater than or equal to 4.5');
    const { seen, run } = failing([mine]);
    await expect(run()).rejects.toBe(mine);
    expect(seen).toEqual({ runs: [0], again: 0, said: [] });
    expect(endedByTheMachine(mine)).toBe(false);
  });

  it('makes ready anew and runs once more after each end of the machine\'s, and says so', async () => {
    for (const end of [closed, lost]) {
      const { seen, run } = failing([end()]);
      expect(await run()).toBe('passed at run 2');
      expect(seen.runs).toEqual([0, 1]);
      expect(seen.again).toBe(1);
      expect(seen.said).toHaveLength(1);
      expect(seen.said[0]).toContain(end().message);
    }
  });

  it('runs no third time: a second end of the machine\'s is thrown', async () => {
    const second = lost();
    const { seen, run } = failing([closed(), second]);
    await expect(run()).rejects.toBe(second);
    expect(seen.runs).toEqual([0, 1]);
    expect(seen.again).toBe(1);
  });

  it('throws a failure of the work in the second run as it came', async () => {
    const mine = new Error('the words stand out of the frame');
    const { seen, run } = failing([lost(), mine]);
    await expect(run()).rejects.toBe(mine);
    expect(seen.runs).toEqual([0, 1]);
  });

  it('knows the lost graphics context by the words the engine says for it', () => {
    const engine = readFileSync(rootPath('src', 'core', 'renderer.ts'), 'utf8');
    expect(engine).toContain(MACHINE_ENDS[1]);
  });
});
