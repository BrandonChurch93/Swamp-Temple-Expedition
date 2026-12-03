// The near half with the hands, where the walker does not go straight through (tests/scenes/hands-walk.ts): he
// leaves the disc in the shallows and walks back for it from the socket; he falls off the broken end with the
// tools in his hands and is set back. Both run in the page's own world (src/walk/systems.ts).
import { describe, expect, it } from 'vitest';
import { HANDS, handsWith } from '../../src/hands/shapes.ts';
import { pointAt } from '../../src/scenes/area.ts';
import { statesOfTheFall, UNIT as CROSSING } from '../../src/scenes/crossing/system.ts';
import { discRows, UNIT as GATE, type GateSlot } from '../../src/scenes/gate/system.ts';
import { systems as sceneSystems } from '../../src/scenes/systems.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { allActs, allSetBacks } from '../../src/walk/table.ts';
import { actsIn, pathOf, refusedIn, sources } from './checks.ts';
import { cuts, isNear, outline, route, unitOf, Walk } from './hands-walk.ts';

describe('the near half of the route, with the hands: the ways back', () => {
  it('lets a walker who left the disc in the shallows walk back for it from the socket, take it there and fit it', () => {
    const table = makeWorld(sources, sceneSystems).table;
    const { fit, turn } = discRows(makeWorld(sources, sceneSystems));
    const disc = fit.thing as string;
    // The taking of the disc on the way in, which he passes by, and the taking of it on the way back.
    const takes = allActs(table).filter((a) => a.by === 'walker' && a.gives === disc);
    const first = outline(makeWorld(sources, sceneSystems)).acts.map((a) => a.id).find((id) => takes.some((t) => t.id === id)) as string;
    const later = takes.filter((t) => t.id !== first).map((t) => t.id);
    expect(later.length).toBeGreaterThan(0);
    const walk = new Walk({ page: true, leaves: [first] });
    const want = outline(walk.of);
    expect(walk.along(route(), () => !isNear(walk.at))).toBeNull();

    // He stands behind the door with every thing where the outline has it, and the door is open.
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect((walk.now.slots[GATE] as GateSlot).disc).toBe('home');
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);

    // The disc was taken once, on the way back, after he had stood at the socket without it; then fitted and turned, each once.
    const done = actsIn(walk.events);
    expect(done).not.toContain(first);
    expect(done.filter((id) => later.includes(id)).length).toBe(1);
    const taken = done.findIndex((id) => later.includes(id));
    const back = allActs(table).filter((a) => a.from === fit.from && a.to !== fit.to && a.thing === undefined).map((a) => a.id);
    expect(done.slice(0, taken).filter((id) => back.includes(id)).length).toBe(1);
    expect(done.filter((id) => id === fit.id || id === turn.id)).toEqual([fit.id, turn.id]);
    expect(done.indexOf(fit.id)).toBeGreaterThan(taken);
    for (const row of cuts.values()) expect(done.filter((id) => id === row.id).length, row.id).toBe(1);

    // Each act that names a thing by its owner, and none twice in a tick.
    const said = (verb: string): string[] => walk.log.filter((l) => l.input.verb === verb).map((l) => l.by);
    const cutting = [...cuts.values()][0].verb;
    expect(said(cutting).sort()).toEqual([...cuts.keys()].sort());
    expect(said(fit.verb)).toEqual([GATE]);
    expect(said(turn.verb)).toEqual([GATE]);
    for (const l of walk.log) if (![cutting, fit.verb, turn.verb].includes(l.input.verb)) expect(l.by, `${l.tick}: ${l.input.verb} ${l.input.thing}`).toBe(HANDS);
    expect(new Set(walk.log.map((l) => `${l.tick} ${l.input.verb} ${l.input.thing}`)).size).toBe(walk.log.length);
  });

  it('sets back a walker who falls off the broken end with the tools in his hands, once, and lets him walk on through the door', () => {
    const walk = new Walk({ page: true });
    const want = outline(walk.of);
    const row = allSetBacks(walk.of.table).find((r) => r.obstacle.some((id) => unitOf.get(id) === CROSSING));
    if (!row) throw new Error('the table has no set-back at the crossing');
    // To the broken end, with what he took on the way in his hands.
    expect(walk.along(route(), () => statesOfTheFall(walk.of).has(walk.at))).toBeNull();
    const behind = walk.behind;
    const carried = { ...walk.tools };
    const held = Object.keys(carried).filter((id) => carried[id] === 'hand');
    expect(held.length).toBeGreaterThan(0);
    for (const id of held) expect(handsWith(walk.hands, id).length, id).toBeGreaterThan(0);
    // He walks off the end beside the way down, on the side where no loose plank stands in the way.
    const drop = pathOf(CROSSING)[0];
    walk.go(pointAt(sources, CROSSING, -1));
    walk.go([drop[0] - 1, drop[1], drop[2] - 0.2], 0.05, () => walk.events.some((e) => e.kind === 'setBack'));
    for (let i = 0; i < 30; i++) walk.beat();
    expect(walk.events.filter((e) => e.kind === 'setBack').length).toBe(1);
    expect(walk.at).toBe(row.to);
    expect(Math.hypot(...walk.now.walker.feet.map((v, k) => v - row.point[k]))).toBeLessThan(1e-9);
    // The fall takes nothing out of his hands: the table has each thing where it was, and the hands hold what it has in the hand.
    expect(walk.tools).toEqual(carried);
    for (const id of held) expect(handsWith(walk.hands, id).length, `${id} after the fall`).toBeGreaterThan(0);

    // From there he goes on: down the steps this time, and through the door, every act of the outline once.
    expect(walk.along(route().slice(behind), () => !isNear(walk.at))).toBeNull();
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect(walk.events.filter((e) => e.kind === 'setBack').length).toBe(1);
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    const things = want.acts.filter((a) => a.input.thing !== undefined);
    expect(walk.log.map((l) => `${l.input.verb} ${l.input.thing}`)).toEqual(things.map((a) => `${a.input.verb} ${a.input.thing}`));
  });
});
