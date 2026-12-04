// The landing (src/scenes/landing/): what it draws against world/layout.json, its floors from the boat to the
// first run, the machete and the lantern at every state of the table (the hands draw them and take them), the cue of
// the start of the walk set off once at the bow, the one flat boat (here on the way in, gone in the tick the
// escape's folder has it at the foot of the flight, and neither place in sight from the walker's eyes at that
// tick), and the same frame from the same tick.
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { buildOf, groundOf, grown, partOf, shapeOf, thingOf, within } from '../area.ts';
import { reachAt } from '../reach.ts';
import { bottomOf, gapTo, topOf, turned } from '../../walk/geometry.ts';
import { floorAt, makeState, stillInputs } from '../../walk/state.ts';
import { step } from '../../walk/step.ts';
import { actsIn, drawn, foundIn, handAt, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, SEED, sources, stateIn, tableIn, tick, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent, WorldState } from '../../walk/contract.ts';
import { boatOf as waitingBoatOf, UNIT as ESCAPE } from '../escape/system.ts';
import { allStates } from '../../walk/table.ts';
import type { Shape } from '../../walk/contract.ts';
import { UNIT, boatFloor, boatHere, bowPoint, system, underWater, type LandingBuild, type LandingSlot } from './system.ts';

const build = buildOf<LandingBuild>(sources, UNIT);
/** The things the table has found here, each with the act that takes it and where a hand grips it (the hands' own measure). */
const tools = foundIn(UNIT);
const post = partOf(UNIT, thingOf(sources, UNIT, 'post').name);
const toolsDrawn = (state: WorldState) => standInsOf(drawn(UNIT, state)).filter((t) => t.part === post && t.piece !== undefined).map((t) => t.piece).sort();

describe('the landing', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id', () => {
    expect(layoutFaults(UNIT, drawn(UNIT, makeState(world, SEED, UNIT)))).toEqual([]);
  });

  it('lists in parts.json every part it draws, each a stand-in under a heading of the kit', () => {
    expect(partsFaults(UNIT, wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s))))).toEqual([]);
  });

  it('stands the walker in the boat at the height the layout gives, and holds him from the boat to the first run', () => {
    const start = makeState(world, SEED, UNIT);
    expect(start.walker.feet).toEqual(pathOf(UNIT)[0]);
    const floor = boatFloor(sources);
    expect(floor.shape.centre[1] + (floor.shape.kind === 'box' ? floor.shape.size[1] : 0) / 2).toBeCloseTo(pathOf(UNIT)[build.boatFloorPoint][1], 9);
    expect(pathFaults(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT))).toEqual([]);
  });

  it('hands in no floor under its water: the bed under the landing is drawn and holds nobody, and every other floor stays', () => {
    // The landing's water is no floor of the walk (the manager's mail of Dec 3, 2026, 5:49 PM MT; the lead's note of 7:19 PM MT, point 4).
    const ground = system.ground?.(sources);
    if (ground === undefined) throw new Error('the landing hands in no ground');
    expect(ground.floors.filter((floor) => underWater(floor, ground.waters)).map((floor) => floor.id)).toEqual([]);
    // The layout has such a floor here, and it is drawn as before.
    const all = groundOf(sources, UNIT).floors;
    const beds = all.filter((floor) => underWater(floor, ground.waters));
    expect(beds.length).toBeGreaterThan(0);
    const parts = new Set(standInsOf(drawn(UNIT, makeState(world, SEED, UNIT))).map((t) => t.part));
    for (const bed of beds.filter((floor) => !floor.id.includes('/'))) expect(parts.has(bed.id), bed.id).toBe(true);
    // Every floor over the water stays, and the boat's with them.
    const kept = new Set(ground.floors.map((floor) => floor.id));
    for (const floor of all.filter((f) => !beds.includes(f))) expect(kept.has(floor.id), floor.id).toBe(true);
    expect(kept.has(boatFloor(sources).id)).toBe(true);
    expect(ground.floors.length).toBe(all.length - beds.length + 1);
  });

  it('keeps no state of the tools found at the post, hands over no shape for them, and draws neither in any state the route stands in', () => {
    expect(tools.length).toBeGreaterThan(0);
    for (const stateId of wayStates()) {
      const state = stateIn(UNIT, stateId);
      // The scene keeps nothing of them (the lead's ruling of 7:25 AM MT): its slot holds the table's state and no more.
      expect(state.slots[UNIT], stateId).toEqual({ at: stateId });
      // The tools are the hands' to draw in every state (the lead's ruling 5): the scene draws neither.
      expect(toolsDrawn(state), stateId).toEqual([]);
      // The taking is the hands' act, by the hands' own measure (the lead's ruling of 6:01 AM MT): the scene hands over no shape for it.
      expect(reachAt(world, state).filter((r) => r.unit === UNIT), stateId).toEqual([]);
    }
    // Each tool before and after its own taking, by the table's own act.
    const dock = tableIn(tools[0].take.from);
    for (const { tool, take } of tools) {
      const taken = step(world.table, dock, { verb: take.verb, thing: take.thing });
      expect(taken.ok, tool.id).toBe(true);
      const before = stateIn(UNIT, dock.at);
      const after = tick({ ...before, walker: { ...before.walker, table: taken.walker } }, stillInputs(world));
      expect(after.slots[UNIT], tool.id).toEqual({ at: taken.walker.at });
      expect(toolsDrawn(before)).toEqual([]);
      expect(toolsDrawn(after)).toEqual([]);
    }
  });

  it('reports no act of its own: the tools are the hands to take', () => {
    const events: TickEvent[] = [];
    // In the state in which the tools can be taken, with the hands closing and opening where a hand grips them.
    const dock = wayStates().find((s) => tools.every(({ take }) => step(world.table, tableIn(s), { verb: take.verb, thing: take.thing }).ok)) as string;
    let state = stateIn(UNIT, dock);
    for (let i = 0; i < 30; i++) state = tick(state, { ...handAt(state, i % 4 < 2 ? 'main' : 'other', tools[i % tools.length].at), grip: { main: i % 2 === 0, other: i % 2 === 1 } }, events);
    expect(state.walker.table.at).toBe(dock);
    expect(actsIn(events)).toEqual([]);
  });

  it('sets off the cue of the start of the walk once, at the bow of the boat, at the first tick of a walk that starts in the boat', () => {
    // The table names the cue (src/walk/WALK.md, the start of the walk); the scene draws the boat, so it sets it off.
    const cues = world.table.start.cues;
    expect(cues.length).toBeGreaterThan(0);
    const mine = (events: TickEvent[]) => events.flatMap((e) => (e.kind === 'cue' && e.from === UNIT ? [e] : []));
    const events: TickEvent[] = [];
    const start = makeState(world, SEED, UNIT);
    expect(start.walker.table.at).toBe(world.table.first);
    let state = tick(start, stillInputs(world), events);
    expect(mine(events).map((e) => e.cue)).toEqual(cues);
    // Where: at the rim of the boat's hull, in the middle of the end that lies toward the platform of the dock.
    const hull = shapeOf(thingOf(sources, UNIT, 'boat'));
    const dock = shapeOf(thingOf(sources, UNIT, 'platform'));
    const bow = bowPoint(sources);
    for (const e of mine(events)) expect(e.p).toEqual(bow);
    if (hull.kind !== 'box') throw new Error('the boat of the layout is no box');
    expect(within(grown(hull, 1e-6), bow)).toBe(true);
    expect(bow[1]).toBeCloseTo(hull.centre[1] + hull.size[1] / 2, 9);
    expect(Math.hypot(bow[0] - hull.centre[0], bow[2] - hull.centre[2])).toBeCloseTo(Math.max(hull.size[0], hull.size[2]) / 2, 9);
    const stern = [2 * hull.centre[0] - bow[0], bow[1], 2 * hull.centre[2] - bow[2]];
    expect(gapTo(dock, bow[0], bow[2])).toBeLessThan(gapTo(dock, stern[0], stern[2]));
    // Once: not again while he stands in the boat, and not in a walk that begins further along the way.
    for (let i = 0; i < 120; i++) state = tick(state, stillInputs(world), events);
    expect(mine(events).length).toBe(cues.length);
    for (const stateId of wayStates().filter((s) => s !== world.table.first)) {
      const later: TickEvent[] = [];
      tick(stateIn(UNIT, stateId), stillInputs(world), later);
      expect(mine(later), stateId).toEqual([]);
    }
  });

  // The one flat boat (kit/addenda/009-the-layouts-seventh-pass.md, rule 12).
  const boat = partOf(UNIT, thingOf(sources, UNIT, 'boat').name);
  const waiting = waitingBoatOf(sources);
  const here = (state: WorldState): number => standInsOf(drawn(UNIT, state)).filter((t) => t.part === boat).length;
  const there = (state: WorldState): number => standInsOf(drawn(ESCAPE, state)).filter((t) => t.part === waiting.part).length;
  const unitOfState = new Map(allStates(world.table).map((s) => [s.id, s.unit]));
  /** The moment the boat leaves the landing, by the landing's own word: the first state of the route in which it is not here, and the state before it. */
  const trigger = (() => {
    const way = wayStates();
    const to = way.findIndex((s) => !boatHere({ at: s }, world));
    return { from: way[to - 1], to: way[to] };
  })();

  it('has the one flat boat in every state of the way in and none from the state the escape begins in: in each state one boat is drawn, here or at the foot of the flight, and the two switch in one tick', () => {
    // The table's own moment (addendum 009, rule 12): the row that leads into the escape's area from outside it.
    expect(unitOfState.get(trigger.from)).not.toBe(ESCAPE);
    expect(unitOfState.get(trigger.to)).toBe(ESCAPE);
    const way = wayStates();
    for (const stateId of way) {
      const state = stateIn(UNIT, stateId);
      const left = way.indexOf(stateId) >= way.indexOf(trigger.to);
      // A walk made at a state, at a preset or behind a set-back, has the boat where that state has it.
      expect([here(state), there(state)], stateId).toEqual(left ? [0, 1] : [1, 0]);
    }
    // The tick the table takes the row: the tick before, the boat is here and not there; in that tick's own state, there and not here.
    const before = stateIn(UNIT, trigger.from);
    expect([here(before), there(before)]).toEqual([1, 0]);
    const after = tick({ ...before, walker: { ...before.walker, table: tableIn(trigger.to) } }, stillInputs(world));
    expect(after.tick).toBe(before.tick + 1);
    expect((after.slots[UNIT] as LandingSlot).at).toBe(trigger.to);
    expect([here(after), there(after)]).toEqual([0, 1]);
  });

  it('switches the boat out of the walker\'s sight: from his eyes wherever he can stand in the place he is in at that tick, every line to either boat is shut by a wall or a floor of the ground (the state the row is taken from has no place of its own: the test takes the altar\'s point, where that state is entered)', () => {
    // Where he stands when the row is taken: the place of the state it is taken from, or, where that state has none
    // of its own, the place of the last state before it on the way that has one (src/walk/WALK.md gives such a
    // state "the same place" as the one before). His eyes: over every floor of that place, on a net of points across it.
    const way = wayStates();
    const stood = way.slice(0, way.indexOf(trigger.from) + 1).reverse().find((s) => world.ground.places.some((p) => p.state === s));
    const places = world.ground.places.filter((p) => p.state === stood);
    expect(places.length).toBeGreaterThan(0);
    const eyeM = sources.config.walk.eyeHeightM;
    const NET = 6;
    const corners = (s: Shape, y: number[]): number[][] => {
      const half = s.kind === 'box' ? [s.size[0] / 2, s.size[2] / 2] : [s.radiusM, s.radiusM];
      const out: number[][] = y.map((h) => [s.centre[0], h, s.centre[2]]);
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const h of y) {
        const [dx, dz] = turned(a * half[0], b * half[1], s.kind === 'box' ? s.turnYDeg : 0);
        out.push([s.centre[0] + dx, h, s.centre[2] + dz]);
      }
      return out;
    };
    /** Whether the straight line from a to b passes through a box of the ground. */
    const shutBy = (s: Shape, a: number[], b: number[]): boolean => {
      if (s.kind !== 'box') return false;
      const local = (p: number[]): number[] => { const [x, z] = turned(p[0] - s.centre[0], p[2] - s.centre[2], -s.turnYDeg); return [x, p[1] - s.centre[1], z]; };
      const p = local(a); const q = local(b); let t0 = 0; let t1 = 1;
      for (const i of [0, 1, 2]) {
        const d = q[i] - p[i]; const h = s.size[i] / 2;
        if (Math.abs(d) < 1e-12) { if (Math.abs(p[i]) > h) return false; continue; }
        const u = (-h - p[i]) / d; const v = (h - p[i]) / d;
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
        if (t0 > t1) return false;
      }
      return true;
    };
    // What shuts a line of sight: the solids of the ground and its floors (a deck, a flight of steps, the slabs of a room), all but the boat's own floor.
    const walls = [...world.ground.solids, ...world.ground.floors.filter((floor) => floor.id !== boat)].map((body) => body.shape);
    const boats = [shapeOf(thingOf(sources, UNIT, 'boat')), shapeOf(waiting.solid)];
    let lines = 0;
    for (const place of places) {
      if (place.shape.kind !== 'box') throw new Error('the place is no box');
      const eyes: number[][] = [];
      for (let i = 0; i <= NET; i++) for (let k = 0; k <= NET; k++) {
        const [dx, dz] = turned((i / NET - 0.5) * place.shape.size[0], (k / NET - 0.5) * place.shape.size[2], place.shape.turnYDeg);
        const x = place.shape.centre[0] + dx; const z = place.shape.centre[2] + dz; const floorY = floorAt(world.ground, x, z);
        if (floorY !== null) eyes.push([x, floorY + eyeM, z]);
      }
      expect(eyes.length).toBeGreaterThan(NET);
      for (const eye of eyes) {
        for (const hull of boats) {
          for (const point of corners(hull, [bottomOf(hull), topOf(hull)])) {
            lines += 1;
            expect(walls.some((wall) => shutBy(wall, eye, point)), `from ${eye.map((v) => v.toFixed(2))} to ${point.map((v) => v.toFixed(2))}`).toBe(true);
          }
        }
      }
    }
    expect(lines).toBeGreaterThan(0);
  });

  it('draws the same frame from the same tick', () => {
    const run = () => {
      const events: TickEvent[] = [];
      const state = stateIn(UNIT, lastStateOf(UNIT));
      pathFaults(state, pathOf(UNIT).slice(0, 2), events);
      return JSON.stringify([drawn(UNIT, state), drawn(UNIT, makeState(world, SEED, UNIT))]);
    };
    expect(run()).toEqual(run());
  });
});
