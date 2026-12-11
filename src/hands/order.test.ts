// Every thing of the table is taken by the hands' own inputs, in the order the walk needs it (the deputy's note
// n3777 of Dec 10, 2026, 5:36 PM MT, task 3). The performer's whole take is played once, through the walk's own
// code; what the hands are fed at every tick is a place for each hand and whether its grip is closed, and no more.
// - A thing comes into a hand only while as many hands as it needs hold it, each with its grip closed.
// - It is first taken while the table stands in the state the thing is found in, and the things are first taken
//   in the order in which the take passes those states.
// - At the end nothing is left where it was found or where it was let down, and the table stands in its last state.
// By code and without a draw, node alone. The order is written to the log of the run.
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { buildOf as performBuild } from '../perform/numbers.ts';
import { worldOf } from '../perform/perform-node.ts';
import { perform } from '../perform/take.ts';
import { slotOf } from '../walk/state.ts';
import { allStates } from '../walk/table.ts';
import { HANDS, HAND_NAMES } from './numbers.ts';
import type { HandsSlot } from './slot.ts';

interface Tool { id: string; hands: number; foundIn: string }
const world = worldOf(resolve(import.meta.dirname, '..', '..'));
const NO_CLOCK = 0;
/** The table's own words for a thing's place: in a hand, and let down. */
const IN_HAND = 'hand';
const LET_DOWN = 'down';

it('every thing is taken by closed grips, first in the state it is found in and in the order of the walk, and none is left behind', () => {
  const tools = world.table.tools as unknown as Tool[];
  const states = allStates(world.table).map((s) => s.id);
  const passed: string[] = [];
  const place: Record<string, string> = {};
  const started: Record<string, string> = {};
  const firstTaken: { id: string; tick: number; wasAt: string }[] = [];
  const wrong: string[] = [];
  const order: string[] = [];
  let last = '';
  let ticks = 0;
  perform(world, performBuild(world).wholeTake, world.sources.config.seed, (was, inputs, state) => {
    ticks += 1;
    const at = state.walker.table.at;
    last = at;
    if (!passed.includes(at)) passed.push(at);
    const slot = slotOf<HandsSlot>(state, HANDS);
    for (const tool of tools) {
      const now = String(state.walker.table.tools[tool.id]);
      const before = place[tool.id];
      place[tool.id] = now;
      if (before === undefined) started[tool.id] = now;
      if (before === undefined || before === now) continue;
      const holding = HAND_NAMES.filter((h) => slot.hands[h].holds === tool.id);
      order.push(`tick ${state.tick}, ${at}: the ${tool.id} goes from ${before} to ${now}${now === IN_HAND ? ` (held by ${holding.join(' and ')}; grips closed: ${holding.filter((h) => inputs.grip[h]).join(' and ') || 'none'})` : ''}`);
      if (now !== IN_HAND) continue;
      if (holding.length !== tool.hands || !holding.every((h) => inputs.grip[h])) wrong.push(`tick ${state.tick}: the ${tool.id} is in a hand, held by ${holding.length} of the ${tool.hands} it needs, grips closed ${holding.filter((h) => inputs.grip[h]).length}`);
      if (!firstTaken.some((f) => f.id === tool.id)) firstTaken.push({ id: tool.id, tick: state.tick, wasAt: was.walker.table.at });
    }
  });
  console.log(['The order of the take (' + ticks + ' ticks, ' + passed.length + ' states of the table passed, the last is ' + last + '):', ...order].join('\n'));
  expect(wrong).toEqual([]);
  // Every thing is taken, first while the table stands in the state it is found in.
  expect(firstTaken.map((f) => f.id).sort()).toEqual(tools.map((t) => t.id).sort());
  expect(firstTaken.map((f) => `${f.id}: ${f.wasAt}`)).toEqual(firstTaken.map((f) => `${f.id}: ${(tools.find((t) => t.id === f.id) as Tool).foundIn}`));
  // In the order in which the take passes those states.
  const turn = firstTaken.map((f) => passed.indexOf((tools.find((t) => t.id === f.id) as Tool).foundIn));
  expect(turn.every((n) => n >= 0)).toBe(true);
  expect(turn).toEqual([...turn].sort((a, b) => a - b));
  // Nothing is left where it was found or where it was let down, and the table stands in its last state.
  expect(tools.filter((t) => place[t.id] === started[t.id] || place[t.id] === LET_DOWN).map((t) => `${t.id}: ${place[t.id]}`)).toEqual([]);
  expect(last).toBe(states[states.length - 1]);
}, NO_CLOCK);
