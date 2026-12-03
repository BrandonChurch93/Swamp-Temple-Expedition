// The near half with the hands, done from a desktop (tests/scenes/hands-walk.ts): every input of every tick is
// what the page's own device (src/capture/desktop.ts) makes of a mouse, the keys, the wheel and the buttons.
import { describe, expect, it } from 'vitest';
import { discRows, UNIT as GATE, type GateSlot } from '../../src/scenes/gate/system.ts';
import { buildOf as handNumbers } from '../../src/hands/numbers.ts';
import { allActs } from '../../src/walk/table.ts';
import { NAME as WATERS } from '../../src/scenes/water.ts';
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
    // His hand goes into the shallows for the disc: it is drawn through the water there, said by the scenes' one
    // system for the waters and held by the table each time.
    expect(walk.through.length).toBeGreaterThan(0);
    for (const l of walk.through) expect(l, `${l.tick}`).toMatchObject({ by: WATERS, ok: true });
    // The head stays up: the C key is never needed. A hand that reaches toward a thing that lies low comes, with the
    // head up, within what the hands ask of a closing hand (src/hands/places.ts): at the disc in the shallows, where it
    // is lifted (addendum 008, rule 7), and at the disc where it was set down for the blade's work.
    expect([...walk.lowered.keys()]).toEqual([]);
    const disc = discRows(walk.of).fit.thing as string;
    const lifted = allActs(walk.of.table).find((row) => row.gives === disc && want.acts.some((a) => a.id === row.id));
    const taken = [...walk.gripGapM.keys()];
    expect(taken).toContain(`${disc} in ${lifted?.from}`);
    expect(taken.filter((key) => key.startsWith(`${disc} in `)).length).toBeGreaterThan(1);
    for (const [key, gapM] of walk.gripGapM) expect(gapM, key).toBeLessThanOrEqual(handNumbers(walk.of).reachM);
  });
});
