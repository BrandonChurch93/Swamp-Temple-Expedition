// The creatures' moments on the performer's whole take (the deputy's note n3780 of Dec 10, 2026, task 2: "at each of
// the alligator's and the spider's moments in the walk, can a [walker] pass by the inputs the table gives"). The
// take is the performer's (src/perform/): the inputs that carry a walker from the landing to the escape by the
// table's rows. It is stepped once, by ./whole-take.ts; the file that vitest runs is ./whole-take.test.ts.
//   Moments  the take comes to the state of every beat the table has for the alligator and for the spider, goes
//            on from each, ends in the table's last state, and no set-back falls in it: at none of them is the
//            walker stopped or put back. Broken: the take without the state of the alligator's first beat; the
//            take cut off in the state of the spider's first beat; the take with one set-back in it.
// The alligator asks nothing of the walker at its moments and has no set-back of its own (./alligator.test.ts,
// "is never fought, touches nobody and stops nobody"; ./alligator-gives-way.test.ts, "Second"): what a miss in
// the crossing does is the crossing's own (src/scenes/crossing/system.ts), not a creature's. What a miss does in
// the spider's hall is in ./passes.test.ts.
import { describe, expect, it } from 'vitest';
import { ALLIGATOR } from '../../src/creatures/alligator/rig.ts';
import { SPIDER } from '../../src/creatures/spider/rig.ts';
import { beatsOf, stateOfBeat } from '../../src/creatures/table.ts';
import { real, watchWholeTake, wholeTake } from './whole-take.ts';

/** The states of the table in the order the take comes to them. */
const came: string[] = [];
watchWholeTake((was, _inputs, state) => {
  if (came.length === 0) came.push(was.walker.table.at);
  if (came.at(-1) !== state.walker.table.at) came.push(state.walker.table.at);
});

interface SetBack { tick: number; by: string }

/** The states of the creatures' beats, each with whose it is, in the order of the route. */
const moments = [ALLIGATOR, SPIDER].flatMap((creature) => beatsOf(real, creature).map((beat) => ({ creature, state: stateOfBeat(real, beat) })));

/** What is wrong with a take at the creatures' moments: one it never comes to, one it stops in, a set-back, an end short of the table's last state. */
function momentFaults(states: readonly string[], setBacks: readonly SetBack[]): string[] {
  const out: string[] = [];
  const last = real.table.last;
  for (const m of moments) {
    const i = states.lastIndexOf(m.state);
    if (i < 0) out.push(`the take never comes to \`${m.state}\` (${m.creature})`);
    else if (i === states.length - 1 && m.state !== last) out.push(`the take stops in \`${m.state}\` (${m.creature})`);
  }
  for (const s of setBacks) out.push(`a set-back at tick ${s.tick}, asked by "${s.by}"`);
  if (states.at(-1) !== last) out.push(`the take ends in \`${states.at(-1)}\`, not in \`${last}\``);
  return out;
}

describe('the creatures\' moments on the performer\'s whole take', () => {
  it('Moments: the take comes to every beat of the alligator and of the spider, goes on from each to the table\'s last state, and nothing sets the walker back', () => {
    const setBacks: SetBack[] = wholeTake().performer.events.flatMap((e) => (e.kind === 'setBack' ? [{ tick: e.tick, by: e.by }] : []));
    expect(moments.filter((m) => m.creature === ALLIGATOR).length).toBeGreaterThan(0);
    expect(moments.filter((m) => m.creature === SPIDER).length).toBeGreaterThan(0);
    expect(momentFaults(came, setBacks)).toEqual([]);
    // Broken: without the state of the alligator's first beat; cut off in the state of the spider's first beat; with one set-back.
    const first = moments.find((m) => m.creature === ALLIGATOR)!.state;
    expect(momentFaults(came.filter((s) => s !== first), setBacks)).not.toEqual([]);
    const spiders = moments.find((m) => m.creature === SPIDER)!.state;
    expect(momentFaults(came.slice(0, came.indexOf(spiders) + 1), setBacks)).not.toEqual([]);
    expect(momentFaults(came, [{ tick: 1, by: 'the broken copy' }])).not.toEqual([]);
  });
});
