// The near half with the hands, done from a desktop (tests/scenes/hands-walk.ts): every input of every tick is
// what the page's own device (src/capture/desktop.ts) makes of a mouse, the keys, the wheel and the buttons.
import { describe, expect, it } from 'vitest';
import { discRows, UNIT as GATE, type GateSlot } from '../../src/scenes/gate/system.ts';
import { allActs } from '../../src/walk/table.ts';
import { refusedIn } from './checks.ts';
import { DESK_MISS_M, isNear, outline, route, Walk } from './hands-walk.ts';

describe('the near half of the route, with the hands: from a desktop', () => {
  it('can be done from a desktop: the mouse, the keys, the wheel and the buttons of the page take the walker from the boat through the round door', () => {
    // Every input of every tick is what src/capture/desktop.ts makes of a mouse and a keyboard: no hand is put
    // anywhere the wheel and the aim do not reach, and the mouse goes no faster than the test lets it.
    const walk = new Walk({ page: true, desk: true });
    const want = outline(walk.of);
    expect(walk.along(route(), () => !isNear(walk.at))).toBeNull();
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect((walk.now.slots[GATE] as GateSlot).disc).toBe('home');
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    const things = want.acts.filter((a) => a.input.thing !== undefined);
    expect(walk.log.map((l) => `${l.input.verb} ${l.input.thing}`)).toEqual(things.map((a) => `${a.input.verb} ${a.input.thing}`));
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
    // The head goes down (the C key) where the disc lies low: in the shallows, where it is lifted. Standing, the wheel does not reach it.
    const disc = discRows(walk.of).fit.thing as string;
    const lifted = allActs(walk.of.table).find((row) => row.gives === disc && want.acts.some((a) => a.id === row.id));
    expect([...walk.lowered.keys()]).toContain(lifted?.from);
    expect([...walk.lowered.values()].reduce((sum, ticks) => sum + ticks, 0) * walk.of.tickSeconds).toBeLessThan(2);
  });
});
