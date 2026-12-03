// The near half of the route walked end to end with the hands of src/hands/ (the lead's note of Dec 3, 2026,
// 3:50 AM MT), stepped a tick at a time from the boat (tests/scenes/hands-walk.ts). The walker steps off, takes
// the machete and the lantern, cuts the curtain, climbs down, wades, puts the tools where they ride, takes the
// disc with both hands, carries it, sets it down where the vines want the machete, fits it, turns it home and
// walks through the door. Every act that names a thing is written down with the system that reported it: each
// is reported once, by its owner (the ruling of 2:43 AM MT), and none is refused. The whole walk runs in the
// page's own world (src/walk/systems.ts: the scenes, the hands, the creatures); the two short walks at the
// curtain run with the scenes and the hands alone. The ways back, the desktop and the stray walk lie beside
// this file (hands-on-back, hands-on-desk, hands-on-strays), so that the long walks run side by side.
import { describe, expect, it } from 'vitest';
import { HANDS, handsOf, handsWith } from '../../src/hands/shapes.ts';
import { systems as handSystems } from '../../src/hands/systems.ts';
import { thingOf } from '../../src/scenes/area.ts';
import { cutBuildOf } from '../../src/scenes/cut.ts';
import { discRows, UNIT as GATE, type GateSlot } from '../../src/scenes/gate/system.ts';
import { reachAt } from '../../src/scenes/reach.ts';
import { systems as sceneSystems } from '../../src/scenes/systems.ts';
import { type HandName } from '../../src/walk/contract.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { allActs } from '../../src/walk/table.ts';
import { actsIn, pathOf, refusedIn, sources, stateIn, tableBefore } from './checks.ts';
import { BOTH, cuts, isNear, NEAR, outline, route, unitOf, Walk } from './hands-walk.ts';

describe('the near half of the route, with the hands', () => {
  it('is walked from the boat through the round door: every act that names a thing is reported once, by its owner, and none is refused', () => {
    const walk = new Walk({ page: true });
    const want = outline(walk.of);
    expect(isNear(walk.at)).toBe(true);
    const stopped = walk.along(route(), () => !isNear(walk.at));
    expect(stopped).toBeNull();

    // The table stands where the outline of the route stands behind the door, with every thing where the outline has it.
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect((walk.now.slots[GATE] as GateSlot).disc).toBe('home');

    // Every act that names a thing, in the outline's order, each once.
    const things = want.acts.filter((a) => a.input.thing !== undefined);
    expect(walk.log.map((l) => `${l.input.verb} ${l.input.thing}`)).toEqual(things.map((a) => `${a.input.verb} ${a.input.thing}`));
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);

    // Its owner: a scene for the act on its own mechanism (its vines, the disc at its socket), the hands for every act of gripping.
    const { fit, turn } = discRows(walk.of);
    const owners = new Map<string, string>([...[...cuts].map(([unit, row]): [string, string] => [row.id, unit]), [fit.id, GATE], [turn.id, GATE]]);
    expect(walk.log.map((l) => l.by)).toEqual(things.map((a) => owners.get(a.id ?? '') ?? HANDS));
    expect(new Set(walk.log.map((l) => l.by)).size).toBeGreaterThan(2);

    // With free hands, as in a headset, no hand was put farther from the head along the floor than an arm is long (the
    // config's length of an arm, the desktop's farthest hand), and none under the floor: where a thing lies low, he bends.
    expect(walk.armM).toBeGreaterThan(0);
    expect(walk.armM).toBeLessThanOrEqual((sources.config as unknown as { engine: { desktopHandFarM: number } }).engine.desktopHandFarM);
    expect(walk.lowM).toBeGreaterThanOrEqual(0);
    // The cue of the start of the walk, the bow against the dock, was set off once in the whole walk, by the scene that draws the boat.
    expect(walk.events.flatMap((e) => (e.kind === 'cue' && walk.of.table.start.cues.includes(e.cue) ? [e.from] : []))).toEqual(walk.of.table.start.cues.map(() => NEAR[0]));

    // The rows of the table that were done, the goings among them, are the outline's, each once and in its order.
    expect(actsIn(walk.events)).toEqual(want.acts.map((a) => a.id).filter((id) => id));
  });

  it('hands over no shape for a thing the hands take in the near half: the hands have it lying, and their own measure takes it', () => {
    // One drawer, one place and one measure for each thing (the rulings of 4:00 and 6:01 AM MT): the hands say
    // where it lies found, and no scene hands over a shape for the taking, in the state the taking starts from.
    // Every shape the thing's own scene does hand over is for an act of its own.
    const of = makeWorld(sources, [...sceneSystems, ...handSystems]);
    const takes = outline(of).acts.flatMap((a) => allActs(of.table).filter((row) => row.id === a.id && row.gives !== undefined));
    expect(takes.length).toBeGreaterThan(2);
    for (const row of takes) {
      const thing = row.gives as string;
      const state = stateIn(unitOf.get(row.from) as string, tableBefore(row.id), of);
      const lies = handsOf(state).things[thing].pose?.p;
      if (!lies) throw new Error(`the hands have no place for ${thing} in ${row.from}`);
      expect(reachAt(of, state).filter((r) => r.thing === thing && r.verb === row.verb), row.id).toEqual([]);
      for (const r of reachAt(of, state).filter((x) => x.unit === unitOf.get(row.from))) {
        expect(r.by, `${row.id}: ${r.verb} ${r.thing}`).toBe('scene');
        expect(allActs(of.table).some((act) => act.verb === r.verb && act.thing === r.thing && unitOf.get(act.from) === r.unit && act.gives === undefined), `${row.id}: ${r.verb} ${r.thing}`).toBe(true);
      }
    }
  });

  it('does not cut the curtain for a walker who took no tool: his swings cut nothing and the vines stop him', () => {
    const [unit, row] = [...cuts][0];
    const walk = new Walk({ takes: false });
    const vines = thingOf(sources, unit, 'cut');
    // He walks past the tools and up to the curtain; the hands reach for nothing on the way.
    for (const p of route()) if (!walk.go(p, 0.05, () => walk.at === row.from)) break;
    expect(walk.at).toBe(row.from);
    walk.go(vines.centre, walk.nearM);
    walk.swing(unit, 'main', cutBuildOf(sources, unit).swings * 3);
    walk.swing(unit, 'other', cutBuildOf(sources, unit).swings * 3);
    expect(walk.log).toEqual([]);
    expect(actsIn(walk.events)).not.toContain(row.id);
    expect(walk.vinesOf(unit).cut).toBe(false);
    expect(walk.at).toBe(row.from);
    // He does not get past them: the far end of the unit's path is never reached.
    expect(walk.go(pathOf(unit).slice(-1)[0])).toBe(false);
    expect(walk.at).toBe(row.from);
  });

  it('counts the swings of the hand that holds the machete, whichever hand it is', () => {
    const [unit, row] = [...cuts][0];
    const blade = (row.needs?.inHand ?? [])[0];
    const given = sources.config.hands.items[blade].hand as HandName;
    const other = BOTH.find((h) => h !== given) as HandName;
    const lights = (sources.config.messages.items as { thing: string }[]).map((i) => i.thing).filter((t) => t !== blade);
    const walk = new Walk({ takeWith: { [blade]: other, ...Object.fromEntries(lights.map((t) => [t, given])) } });
    expect(walk.along(route(), () => walk.at === row.from)).toBeNull();
    expect(walk.at).toBe(row.from);
    expect(handsWith(walk.hands, blade)).toEqual([other]);
    walk.go(thingOf(sources, unit, 'cut').centre, walk.nearM);
    // The hand the config gives the machete is not the one that holds it: its swings cut nothing.
    walk.swing(unit, given, cutBuildOf(sources, unit).swings * 3);
    expect(walk.at).toBe(row.from);
    expect(walk.vinesOf(unit).cut).toBe(false);
    walk.swing(unit, other, cutBuildOf(sources, unit).swings * 3);
    expect(walk.at).toBe(row.to);
    expect(walk.log.filter((l) => l.input.verb === row.verb).map((l) => l.by)).toEqual([unit]);
  });
});
