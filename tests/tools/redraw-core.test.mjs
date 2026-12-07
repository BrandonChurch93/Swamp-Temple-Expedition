// Tests of the cure for a lost graphics context under `npm run determinism` (tools/lib/redraw-core.mjs; the lead's note
// n2590, Dec 4, 2026, point 1), with no browser: a made-up page that loses its context when told to.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { LOST_WORDS_FILE, drawOnceMore, isLoss, lostWordsOf, redrawLine, redrawTail } from '../../tools/lib/redraw-core.mjs';

const words = lostWordsOf();
const lost = (fault) => isLoss(fault, words);
/** A made-up page: `faults` are thrown one a draw, in order (null: the draw holds); it counts its draws and its fresh processes. */
const pageOf = (faults) => {
  const page = { draws: 0, fresh: 0, order: [] };
  page.draw = async () => {
    const fault = faults[page.draws];
    page.draws += 1;
    page.order.push('draw');
    if (fault) throw fault;
    return `drawn in process ${page.fresh + 1}`;
  };
  page.afresh = async () => { page.fresh += 1; page.order.push('afresh'); };
  return page;
};
const loss = () => new Error(`page.evaluate: Error: ${words}`);
/** The cure as it is, and two broken copies of it: one that never draws again, one that draws again as often as it takes. */
const never = async ({ draw }) => ({ drawn: await draw(), redrawn: false });
const always = async ({ draw, afresh, lost: isLost }) => {
  for (let n = 0; ; n += 1) {
    try { return { drawn: await draw(), redrawn: n > 0 }; } catch (fault) { if (!isLost(fault)) throw fault; await afresh(fault); }
  }
};
/** What one copy of the cure does with a page that loses its context `times` times in a row: what it gave, or its fault. */
const run = async (cure, faults) => {
  const page = pageOf(faults);
  try {
    return { ...(await cure({ draw: page.draw, afresh: page.afresh, lost, what: 'frame 45, in a run, of process 1' })), page };
  } catch (fault) {
    return { fault, page };
  }
};
/** The four things the lead's word asks of the cure, as one reading of a copy: true where the copy does them all. */
const holds = async (cure) => {
  const none = await run(cure, [null]);
  const once = await run(cure, [loss(), null]);
  const twice = await run(cure, [loss(), loss(), null]);
  const other = await run(cure, [new Error('the page did not answer'), null]);
  return none.redrawn === false && none.page.draws === 1 && none.page.fresh === 0
    && once.redrawn === true && once.page.draws === 2 && once.page.fresh === 1
    && twice.fault !== undefined && twice.page.draws === 2 && twice.page.fresh === 1
    && other.fault !== undefined && other.page.draws === 1 && other.page.fresh === 0;
};

describe('one redraw a draw where the graphics context was lost', () => {
  it('reads the page\'s words from the line that throws them, and is loud where the line is gone', () => {
    const text = readFileSync(rootPath(...LOST_WORDS_FILE), 'utf8');
    expect(text).toContain(words);
    expect(words.length).toBeGreaterThan(20);
    expect(() => lostWordsOf('export const nothing = 1;\n')).toThrow(/has no line .*isContextLost/);
    // A fault is a loss only where it holds the page's words, whole.
    expect(isLoss(loss(), words)).toBe(true);
    expect(isLoss(new Error(words.slice(0, words.length - 5)), words)).toBe(false);
    expect(isLoss(new Error('the page did not answer'), words)).toBe(false);
    expect(isLoss(undefined, words)).toBe(false);
    expect(isLoss(loss(), '')).toBe(false);
  });

  it('draws once and says no redraw where nothing was lost', async () => {
    const { drawn, redrawn, page } = await run(drawOnceMore, [null]);
    expect(drawn).toBe('drawn in process 1');
    expect(redrawn).toBe(false);
    expect(page.order).toEqual(['draw']);
  });

  it('closes the process, opens a fresh one and draws once more where the context was lost once, and says so', async () => {
    const { drawn, redrawn, page } = await run(drawOnceMore, [loss(), null]);
    expect(drawn).toBe('drawn in process 2');
    expect(redrawn).toBe(true);
    expect(page.order).toEqual(['draw', 'afresh', 'draw']);
  });

  it('is red where the context is lost a second time on the same draw, in words that name the draw, and tries no third', async () => {
    const { fault, page } = await run(drawOnceMore, [loss(), loss(), null]);
    expect(fault.message).toMatch(/lost twice on frame 45, in a run, of process 1/);
    expect(fault.message).toContain(words);
    expect(page.order).toEqual(['draw', 'afresh', 'draw']);
  });

  it('throws every other fault at once as it came: of the first draw, of the fresh process, of the second draw', async () => {
    const plain = new Error('the page did not answer');
    const first = await run(drawOnceMore, [plain, null]);
    expect(first.fault).toBe(plain);
    expect(first.page.order).toEqual(['draw']);
    const second = await run(drawOnceMore, [loss(), plain]);
    expect(second.fault).toBe(plain);
    expect(second.page.order).toEqual(['draw', 'afresh', 'draw']);
    const page = pageOf([loss(), null]);
    const shut = new Error('no fresh process could be opened');
    await expect(drawOnceMore({ draw: page.draw, afresh: async () => { throw shut; }, lost })).rejects.toBe(shut);
    expect(page.draws).toBe(1);
  });

  it('is seen red in two broken copies: one that never draws again and one that draws again as often as it takes', async () => {
    expect(await holds(drawOnceMore)).toBe(true);
    expect(await holds(never)).toBe(false);
    expect(await holds(always)).toBe(false);
    // The copy that never tires would have passed a page that loses its context twice: three draws, two fresh processes.
    const tireless = await run(always, [loss(), loss(), null]);
    expect(tireless.fault).toBeUndefined();
    expect(tireless.page.order).toEqual(['draw', 'afresh', 'draw', 'afresh', 'draw']);
  });

  it('prints one line a redraw and adds their count to the last line, and adds nothing where there was none', () => {
    expect(redrawLine({ process: 3, how: 'alone', index: 45 })).toMatch(/process 3, alone: +frame 45 {2}the graphics context was lost: .* drawn once more$/);
    expect(redrawTail([], 4)).toBe('');
    expect(redrawTail([{ process: 3, how: 'alone', index: 45 }], 5)).toBe('; 1 draw(s) made once more in a fresh process after a lost graphics context, 5 processes opened in all');
  });
});
