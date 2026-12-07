// The dropped words of a thing wait while the walker cuts within reach of it (kit/02-SUBJECT.md, The pick-up
// messages: "While the walker cuts within reach of a stone disc he has set down, its dropped words wait: the
// count of `messages.dropSeconds` starts when the cutting ends"; the lead's note n3030 of Dec 5, 2026, point 3).
// The proof runs on every row of the table that holds a thing's words, and fails on a copy of the table whose
// rows hold none.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { allActs, buildWalkTable } from './table.ts';
import { messagesShowing, startWalk, step, wordsWait } from './step.ts';
import type { ActRow, Walker, WalkTable } from './types.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): its hook reads the walk's sources and builds the table.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const ROOT = resolve(__dirname, '..', '..');
let table: WalkTable;
let seed: number;

beforeAll(() => {
  const src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  seed = src.config.seed;
});

const holding = (t: WalkTable): ActRow[] => allActs(t).filter((r) => (r.holdsWords ?? []).length > 0);

/** A walker who stands where the row leaves from, the thing set down there, what the row needs in his hand or riding. */
function before(t: WalkTable, row: ActRow, thing: string, inHand: boolean): Walker {
  const w = startWalk(t, seed).walker;
  const needs = row.needs?.inHand ?? [];
  const tools: Walker['tools'] = {};
  for (const tool of t.tools) tools[tool.id] = tool.id === thing ? 'down' : needs.includes(tool.id) ? (inHand ? 'hand' : 'rides') : 'rides';
  return { ...w, at: row.from, tools, seconds: Object.fromEntries(t.tools.map((tool) => [tool.id, 0])), lies: { [thing]: row.from } };
}

/** What is against the kit's sentence on one row of a table, in words; none where the row holds it. */
function faults(t: WalkTable, row: ActRow, thing: string): string[] {
  const out: string[] = [];
  const drop = t.numbers.dropSeconds;
  const words = `${thing}.dropped`;
  // He cuts: however long the swings take, the count stands still and the words do not show.
  let w = before(t, row, thing, true);
  for (let i = 0; i < 3; i += 1) {
    const r = step(t, w, { verb: 'wait', seconds: drop });
    if (!r.ok) return [`a wait is refused: ${r.why}`];
    if (r.events.some((e) => e.kind === 'message' && e.id === words && e.change === 'shows')) out.push(`the words show while he cuts, at wait ${i + 1}`);
    w = r.walker;
  }
  if (w.seconds[thing] !== 0) out.push(`the count has run to ${w.seconds[thing]} s while he cut`);
  if (messagesShowing(t, w).includes(words)) out.push('the words show while he cuts');
  // The cutting ends: the count starts at nought, and the words show messages.dropSeconds after it, no sooner.
  const cut = step(t, w, { verb: row.verb, ...(row.thing === undefined ? {} : { thing: row.thing }) });
  if (!cut.ok) return [...out, `the row is refused: ${cut.why}`];
  w = cut.walker;
  if (w.seconds[thing] !== 0) out.push(`the count stands at ${w.seconds[thing]} s when the cutting ends`);
  const short = step(t, w, { verb: 'wait', seconds: drop * 0.75 });
  if (messagesShowing(t, short.walker).includes(words)) out.push('the words show before messages.dropSeconds have passed since the cutting ended');
  const whole = step(t, short.walker, { verb: 'wait', seconds: drop * 0.25 });
  if (!messagesShowing(t, whole.walker).includes(words)) out.push('the words do not show messages.dropSeconds after the cutting ended');
  if (!whole.events.some((e) => e.kind === 'message' && e.id === words && e.change === 'shows')) out.push('no event tells that the words show');
  return out;
}

describe('the dropped words wait while the walker cuts', () => {
  it('the table has rows that hold a thing\'s words, each with a tool it needs in the hand', () => {
    const rows = holding(table);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect((r.needs?.inHand ?? []).length, r.id).toBeGreaterThan(0);
  });

  it('while he stands at the cut with the tool in his hand the count stands still; it starts when the cutting ends', () => {
    for (const row of holding(table)) for (const thing of row.holdsWords ?? []) expect(faults(table, row, thing), `${row.id}, ${thing}`).toEqual([]);
  });

  it('before the tool is in his hand he does not cut: the count runs, and the words go when he takes the tool up', () => {
    for (const row of holding(table)) for (const thing of row.holdsWords ?? []) {
      const words = `${thing}.dropped`;
      let w = before(table, row, thing, false);
      expect(wordsWait(table, w, thing)).toBe(false);
      w = step(table, w, { verb: 'wait', seconds: table.numbers.dropSeconds }).walker;
      expect(messagesShowing(table, w)).toContain(words);
      const held = step(table, w, { verb: 'hold', thing: (row.needs?.inHand ?? [])[0] });
      expect(held.ok, held.why).toBe(true);
      expect(wordsWait(table, held.walker, thing)).toBe(true);
      expect(messagesShowing(table, held.walker)).not.toContain(words);
      expect(held.events).toContainEqual({ kind: 'message', id: words, change: 'clears' });
    }
  });

  it('elsewhere the words of a thing set down wait for nothing', () => {
    const row = holding(table)[0];
    const thing = (row.holdsWords ?? [])[0];
    const w = { ...before(table, row, thing, true), at: row.to, lies: { [thing]: row.to } };
    expect(wordsWait(table, w, thing)).toBe(false);
    expect(messagesShowing(table, step(table, w, { verb: 'wait', seconds: table.numbers.dropSeconds }).walker)).toContain(`${thing}.dropped`);
  });

  it('the proof fails on a copy of the table whose rows hold no words', () => {
    const rows = holding(table);
    const broken = structuredClone(table);
    for (const r of allActs(broken)) delete r.holdsWords;
    for (const row of rows) for (const thing of row.holdsWords ?? []) {
      const found = faults(broken, allActs(broken).find((r) => r.id === row.id) as ActRow, thing);
      expect(found, row.id).toContain('the words show while he cuts');
      expect(found.some((f) => f.startsWith('the count has run'))).toBe(true);
    }
  });
});
