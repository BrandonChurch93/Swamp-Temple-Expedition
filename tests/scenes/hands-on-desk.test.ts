// The near half with the hands, done from a desktop (tests/scenes/hands-walk.ts): every input of every tick is
// what the page's own device (src/capture/desktop.ts) makes of a mouse, the keys, the wheel and the buttons.
import { describe, expect, it } from 'vitest';
import { buildOf, thingOf } from '../../src/scenes/area.ts';
import type { GateBuild } from '../../src/scenes/gate/system.ts';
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

  it('does not spend the turn while either hand holds a belt tool, then turns the same way and walks through', () => {
    const walk = new Walk({ page: true, desk: true });
    const want = outline(walk.of);
    const way = route();
    const { fit, turn } = discRows(walk.of);
    const gate = () => walk.now.slots[GATE] as GateSlot;
    expect(walk.along(way, () => walk.at === turn.from)).toBeNull();
    expect(walk.at).toBe(turn.from);
    expect(gate()).toMatchObject({ disc: 'fitted', turnedDeg: 0 });

    // The same grip and direction as Walk.business, but keep the tool button down until stowing.
    const home = buildOf<GateBuild>(walk.of.sources, GATE).disc.turnHomeDeg;
    const door = thingOf(walk.of.sources, GATE, 'door');
    const [x, y, z] = door.centre;
    const size = door.size as number[];
    const r = size[0] / 20;
    const acts = want.acts.filter((a) => a.input.thing !== undefined);
    const afterFit = acts.findIndex((a) => a.id === fit.id) + 1;
    expect(afterFit).toBeGreaterThan(0);
    const extra: string[] = [];
    for (const tool of ['machete', 'lantern']) {
      expect(turn.needs?.riding).toContain(tool);
      expect(walk.tools[tool]).toBe('rides');
      walk.grasp(tool);
      expect(walk.tools[tool]).toBe('hand');
      for (let deg = 0; deg <= home + 20; deg += 5) {
        const a = deg * Math.PI / 180;
        const side = (s: number) => ({ at: [x + s * r * Math.cos(a), y + s * r * Math.sin(a), z + size[2]], closed: true });
        walk.beat({ main: side(1), other: side(-1) });
        expect(gate().turnedDeg).toBe(0);
      }
      expect(walk.tools[tool]).toBe('hand');
      expect(walk.at).toBe(turn.from);
      expect(gate()).toMatchObject({ disc: 'fitted', turnedDeg: 0, handsDeg: null, turning: false, rolledTicks: 0 });
      walk.stow(tool).beat({ main: { closed: false }, other: { closed: false } }).home('main', 'other');
      expect(walk.tools[tool]).toBe('rides');
      extra.push(`hold ${tool}`, `stow ${tool}`);
    }

    expect(walk.along(way.slice(walk.behind), () => !isNear(walk.at))).toBeNull();
    expect(isNear(walk.at)).toBe(false);
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect(gate().disc).toBe('home');
    expect(gate().turnedDeg).toBe(home);
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    const expected = acts.map(({ input }) => `${input.verb} ${input.thing}`);
    expected.splice(afterFit, 0, ...extra);
    expect(walk.log.map(({ input }) => `${input.verb} ${input.thing}`)).toEqual(expected);
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
  });
});
