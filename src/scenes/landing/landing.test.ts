// The landing (src/scenes/landing/): what it draws against world/layout.json, the boat gliding in along the
// layout's line with the walker on it, its floors from the boat to the first run, the machete and the lantern at every state of the table (the hands draw them and take them), the cue of
// the start of the walk set off once at the bow in the tick the bow meets the dock, the one flat boat (here on the way in, gone in the tick the
// escape's folder has it at the foot of the flight, and neither place in sight from the walker's eyes at that
// tick), and the same frame from the same tick.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { markFaultsOf } from '../../core/draw.ts';
import type { System, TickContext } from '../../walk/contract.ts';
import { moveToward } from '../../walk/drive.ts';
import { makeWorld, stepState } from '../../walk/state.ts';
import { pointAt } from '../area.ts';
import { drawing } from './draw.ts';
import { standInsOf, type BuiltModel } from '../../core/draw.ts';
import { ownParts, standInOf, stillStandIns } from '../standins.ts';
import { buildOf, grown, partOf, shapeOf, thingOf, within } from '../area.ts';
import { reachAt } from '../reach.ts';
import { bottomOf, gapTo, topOf, turned } from '../../walk/geometry.ts';
import { floorAt, makeState, presetPlace, rideIn, setBackPresets, stillInputs } from '../../walk/state.ts';
import { step } from '../../walk/step.ts';
import { actsIn, drawn, foundIn, handAt, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, ROOT, SEED, sources, stateIn, tableIn, tick, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent, WorldState } from '../../walk/contract.ts';
import { boatOf as waitingBoatOf, UNIT as ESCAPE } from '../escape/system.ts';
import { allStates } from '../../walk/table.ts';
import type { Shape } from '../../walk/contract.ts';
import { START_PRESET } from '../../capture/presets.ts';
import { UNIT, boatAway, boatFloor, boatHere, bowPoint, glideTicks, system, type LandingBuild, type LandingSlot } from './system.ts';

const build = buildOf<LandingBuild>(sources, UNIT);
/** The things the table has found here, each with the act that takes it and where a hand grips it (the hands' own measure). */
const tools = foundIn(UNIT);
const post = partOf(UNIT, thingOf(sources, UNIT, 'post').name);
const toolsDrawn = (state: WorldState) => standInsOf(drawn(UNIT, state)).filter((t) => t.part === post && t.piece !== undefined).map((t) => t.piece).sort();

/** The walk made at the landing, stood still for a number of ticks. */
const stoodStill = (ticks: number, events: TickEvent[] = [], preset: string = UNIT): WorldState => {
  let state = makeState(world, SEED, preset);
  for (let i = 0; i < ticks; i++) state = tick(state, stillInputs(world), events);
  return state;
};
const GLIDE = glideTicks(sources);

describe('the landing', () => {
  it('keeps each landed foot on its sheet after the jump and drops only a reset tick’s splash', () => {
    let ctx!: TickContext;
    const tap: System<LandingSlot> = { ...system, step(s, t) { ctx = t; return system.step(s, t); } };
    const w = makeWorld(sources, [tap]);
    const still = stillInputs(w);
    const [x, , z] = pointAt(sources, UNIT, 1);
    let state = makeState(w, SEED, UNIT);
    const hits: NonNullable<LandingSlot['frogHits']> = [
      { bornTick: 768, at: [2.2, -1.2, 64] }, { bornTick: 780, at: [2.2, -1.2, 63.6] },
    ];
    const check = (s: LandingSlot, n: number) => {
      const saved = structuredClone(s);
      const live = hits.filter(h => n >= h.bornTick && n <= h.bornTick + 1080);
      if (!live.length) expect(s).not.toHaveProperty('frogHits');
      else expect(s.frogHits).toStrictEqual(live);
      const marks = drawing.marks!(s, n, w);
      expect(marks).toStrictEqual(live.map(h => ({ ...h, unit: UNIT, part: 'landing.swamp-water-landing', strength: 1 })));
      expect(markFaultsOf(marks, n, [UNIT])).toStrictEqual([]);
      expect(s).toStrictEqual(saved);
    };
    expect(makeState(w, SEED, 'boardwalk').slots[UNIT]).not.toHaveProperty('frogHits');
    while (state.tick < 782) {
      const input = state.tick < glideTicks(sources) ? still : { ...still, move: moveToward(w, state, still, [x, z]) };
      state = stepState(w, state, input).state;
      const s = state.slots[UNIT] as LandingSlot;
      if (state.tick >= glideTicks(sources)) check(s, state.tick);
      if (state.tick === 768 || state.tick === 780) {
        const reset = system.putBack!(s, { ...ctx, row: setBackPresets(w)[0].row });
        expect(reset).not.toHaveProperty('frogs');
        check(reset, state.tick - 1);
      }
      if (state.tick === 780) expect(s.frogs!.feet[0]).toBeNull();
    }
    let slot = state.slots[UNIT] as LandingSlot;
    expect(slot).not.toHaveProperty('frogs');
    slot = system.putBack!(slot, { ...ctx, row: setBackPresets(w)[0].row });
    for (const n of [783, 1848, 1849, 1860, 1861]) {
      slot = system.step(slot, { ...ctx, tick: n, table: () => ({ ...state.walker.table, at: 'landing.run' }) });
      expect(slot.at).toBe('landing.run');
      check(slot, n);
    }
  });

  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id or as its built file, once the boat has come in', () => {
    // Once the boat has come in, and in a walk made further along the way, from its first tick.
    for (const state of [stoodStill(GLIDE), stateIn(UNIT, lastStateOf(UNIT))]) {
      const list = drawn(UNIT, state);
      // A thing of the layout that a built file stands for hands in no stand-in: its stand-in takes the file's place here,
      // so that the one check of the layout reads the whole area (as ../crossing/crossing.test.ts does).
      const built = list.filter((thing): thing is BuiltModel => thing.is === 'model').map((thing) => thing.part);
      // The boat is drawn as the one made file of the flat boat (./boat.test.ts): its stand-in at its rest takes the file's place too.
      const replaced = [...stillStandIns(sources, UNIT), standInOf(UNIT, thingOf(sources, UNIT, 'boat'))].filter((thing) => built.includes(thing.part));
      expect(standInsOf(list).filter((thing) => built.includes(thing.part))).toEqual([]);
      expect(layoutFaults(UNIT, [...standInsOf(list), ...replaced])).toEqual([]);
      expect([...new Set(built)].sort()).toEqual(replaced.map((thing) => thing.part).sort());
      // The broken copy: without the stand-ins the files stand for, the layout's check finds each of them missing.
      expect(replaced.length).toBeGreaterThan(0);
      // A way of steps is no thing of the layout (./models.test.ts holds its boards to its footing): the layout's check misses the rest.
      expect(layoutFaults(UNIT, standInsOf(list)).length).toBe(replaced.filter((thing) => !ownParts(sources, UNIT).includes(thing.part)).length);
    }
  });

  it('lists in parts.json every part it draws under a heading of the kit: the built things as made by the script of the bake, with their files; the rest as stand-ins', () => {
    const lists = wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)));
    const models = lists.flatMap((list) => list.filter((t): t is BuiltModel => t.is === 'model'));
    // The stand-ins, and every other row of the file, are held as they were: the check reads the rows of the parts no model stands for.
    const others = partsFaults(UNIT, lists).filter((fault) => !models.some((m) => fault.startsWith(`${m.part} `) || fault.startsWith(`${m.part}:`)));
    expect(others).toEqual([]);
    expect(models.length).toBeGreaterThan(0);
    const partsOf = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; file: string } } }).tools.parts;
    const rows = (JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', UNIT, partsOf.file), 'utf8')) as { parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }[] }).parts;
    for (const part of new Set(models.map((m) => m.part))) {
      const row = rows.find((r) => r.id === part);
      expect(row, `${part} is drawn and is not in parts.json`).toBeDefined();
      expect(row!.madeOf.by, part).toBe(partsOf.scriptMade);
      expect(partsOf.madeBy[row!.state], `${part}: ${row!.state}`).toContain(row!.madeOf.by);
      expect(models.filter((m) => m.part === part).map((m) => m.file).filter((f) => !row!.madeOf.files.includes(f)), part).toEqual([]);
      expect(row!.madeOf.files.filter((f) => !existsSync(resolve(ROOT, f))), part).toEqual([]);
      expect(row!.madeOf.script?.branch, part).toBeTruthy();
      expect(row!.madeOf.script?.path, part).toBeTruthy();
      expect(row!.madeOf.script?.commit ?? '', part).toMatch(/^[0-9a-f]{7,40}$/);
      expect(lists.flatMap((list) => standInsOf(list)).some((t) => t.part === part), `${part} is a model and a stand-in`).toBe(false);
    }
  });

  it('stands the walker in the boat at the height the layout gives, and holds him from the boat to the first run', () => {
    const landed = stoodStill(GLIDE);
    // His first place is the walk's to give (`presetPlace`, src/walk/state.ts; the lead's note n2630 of Dec 4, 2026, 8:10 PM MT,
    // point 3): it is read there and held to the boat of the layout, on its floor at its rest and at the floor's height.
    const place = presetPlace(sources, UNIT).p;
    place.forEach((v, i) => expect(landed.walker.feet[i]).toBeCloseTo(v, 9));
    const floor = boatFloor(sources);
    expect(within(grown(floor.shape, 1e-9), [place[0], floor.shape.centre[1], place[2]])).toBe(true);
    expect(place[1]).toBeCloseTo(topOf(floor.shape), 9);
    expect(within(grown(floor.shape, 1e-9), [place[0] + thingOf(sources, UNIT, 'boat').size![0], floor.shape.centre[1], place[2]])).toBe(false);
    expect(floor.shape.centre[1] + (floor.shape.kind === 'box' ? floor.shape.size[1] : 0) / 2).toBeCloseTo(pathOf(UNIT)[build.boatFloorPoint][1], 9);
    expect(pathFaults(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT))).toEqual([]);
  });

  it('hands in the boat\'s floor as the one that moves and no floor of the ground, and leaves out of the ground every floor the config names under noFloor, still drawn', () => {
    const ground = system.ground?.(sources);
    if (ground === undefined) throw new Error('the landing hands in no ground');
    const kept = new Set(ground.floors.map((floor) => floor.id));
    // The boat's floor is a floor that moves (the glide) and no floor of the ground.
    expect(kept.has(boatFloor(sources).id)).toBe(false);
    expect(ground.floors.length).toBeGreaterThan(0);
    // A floor the config names under `noFloor` of the unit's `build` (addendum 013, rule 3; `groundOf` in ../area.ts) is no floor of the ground and is drawn as before.
    // Today the list is empty here: the landing's bed stays a floor of the walk for now (the lead's ruling of Dec 3, 2026, 9:48 PM MT), and this part runs over none.
    const off = ((build as LandingBuild & { noFloor?: string[] }).noFloor ?? []).map((name) => partOf(UNIT, name));
    // Drawn: as its stand-in, or as the built file that stands for it (./models.test.ts).
    const parts = new Set(drawn(UNIT, makeState(world, SEED, UNIT)).flatMap((t) => (t.is === 'standin' || t.is === 'model' ? [t.part] : [])));
    for (const id of off) {
      expect(kept.has(id), id).toBe(false);
      expect(parts.has(id), id).toBe(true);
    }
  });

  it('keeps no state of the tools found at the post, hands over no shape for them, and draws neither in any state the route stands in', () => {
    expect(tools.length).toBeGreaterThan(0);
    for (const stateId of wayStates()) {
      const state = stateIn(UNIT, stateId);
      // The scene keeps nothing of them (the lead's ruling of 7:25 AM MT): its slot holds the table's state and no more.
      expect(state.slots[UNIT], stateId).toEqual({ at: stateId, glides: stateId === world.table.first });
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
      expect(after.slots[UNIT], tool.id).toEqual({ at: taken.walker.at, glides: false });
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

  it('sets off the cue of the start of the walk once, at the bow of the boat, in the tick that brings the bow to the dock', () => {
    // The table names the cue (src/walk/WALK.md, the start of the walk); the scene draws the boat, so it sets it off.
    const cues = world.table.start.cues;
    expect(cues.length).toBeGreaterThan(0);
    const mine = (events: TickEvent[]) => events.flatMap((e) => (e.kind === 'cue' && e.from === UNIT ? [e] : []));
    const events: TickEvent[] = [];
    expect(GLIDE).toBeGreaterThan(1);
    // Not while the boat is on its way: through every tick but the last of the glide.
    let state = stoodStill(GLIDE - 1, events);
    expect(state.walker.table.at).toBe(world.table.first);
    expect(mine(events)).toEqual([]);
    expect(boatAway(state.slots[UNIT] as LandingSlot, state.tick, sources)).not.toEqual([0, 0, 0]);
    // In the tick after which the boat lies at its rest.
    state = tick(state, stillInputs(world), events);
    expect(boatAway(state.slots[UNIT] as LandingSlot, state.tick, sources)).toEqual([0, 0, 0]);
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
    // Once: not again while he stands in the boat at the dock, and not in a walk that begins further along the way.
    for (let i = 0; i < 120; i++) state = tick(state, stillInputs(world), events);
    expect(mine(events).length).toBe(cues.length);
    for (const stateId of wayStates().filter((s) => s !== world.table.first)) {
      const later: TickEvent[] = [];
      tick(stateIn(UNIT, stateId), stillInputs(world), later);
      expect(mine(later), stateId).toEqual([]);
    }
  });

  // The glide in (kit/addenda/009-the-layouts-seventh-pass.md, rule 6; src/walk/ride.test.ts holds the walk's half).
  const boatThing = thingOf(sources, UNIT, 'boat');
  const boatId = partOf(UNIT, boatThing.name);
  const floorOf = (state: WorldState) => system.moving!(state.slots[UNIT] as LandingSlot, state.tick, world).floors;
  /**
   * The boat as it is drawn, with the middle of its box at the tick: a stand-in's pose is that middle; the made file (./draw.ts)
   * stands in the box of the escape's waiting boat, and its pose is how far it is moved from there.
   */
  const drawnBoat = (state: WorldState) => drawn(UNIT, state).flatMap((t) => ((t.is === 'standin' || (t.is === 'model' && t.piece === undefined)) && t.part === boatId
    ? [{ pose: { p: t.pose.p.map((v, i) => (t.is === 'model' ? v + waitingBoatOf(sources).solid.centre[i] : v)) } }] : []));

  it('glides the boat in along the layout\'s line with the walker on it: at tick 0 its floor lies at the line\'s start under him, it slows all the way, and after the config\'s time it lies where the layout has it', () => {
    const line = boatThing.line_in as number[][];
    const [from, to] = [line[0], line[line.length - 1]];
    const way = Math.hypot(from[0] - to[0], from[2] - to[2]);
    expect(way).toBeGreaterThan(0);
    expect(GLIDE).toBe(Math.round(build.glideInS * sources.config.clock.tickHz));
    for (const preset of [UNIT, START_PRESET]) {
      const ride = rideIn(sources, preset);
      if (!ride) throw new Error(`the walk has no ride for ${preset}`);
      let state = makeState(world, SEED, preset);
      // Tick 0: one floor, under its own id, with its middle at the start of the line, and the walker on it there.
      expect(floorOf(state).map((f) => f.id), preset).toEqual([boatId]);
      const first = floorOf(state)[0].shape;
      expect([first.centre[0], first.centre[2]], preset).toEqual([from[0], from[2]]);
      expect(within(grown(first, 1e-9), [ride.from[0], first.centre[1], ride.from[2]]), preset).toBe(true);
      expect(state.walker.feet, preset).toEqual([ride.from[0], topOf(first), ride.from[2]]);
      expect(world.ground.floors.some((f) => f.id === boatId), preset).toBe(false);
      // Every tick of the glide: nearer its rest than the tick before, by less than in the tick before, the walker carried by as much, and the stand-in drawn where the floor is.
      let [left, stride] = [way, Infinity];
      for (let n = 1; n <= GLIDE; n++) {
        const before = state;
        state = tick(state, stillInputs(world));
        const [was, now] = [floorOf(before)[0].shape, floorOf(state)[0].shape];
        expect(floorOf(state)[0].id).toBe(boatId);
        const lies = Math.hypot(now.centre[0] - boatThing.centre[0], now.centre[2] - boatThing.centre[2]);
        const went = left - lies;
        expect(went, `${preset}, tick ${n}`).toBeGreaterThan(0);
        // It slows: each tick it goes less far than in the tick before.
        expect(went, `${preset}, tick ${n}`).toBeLessThan(stride);
        [left, stride] = [lies, went];
        for (const i of [0, 2]) expect(state.walker.feet[i] - before.walker.feet[i], `${preset}, tick ${n}`).toBeCloseTo(now.centre[i] - was.centre[i], 12);
        const drawnAt = drawnBoat(state);
        expect(drawnAt.length).toBe(1);
        for (const i of [0, 2]) expect(drawnAt[0].pose.p[i], `${preset}, tick ${n}`).toBeCloseTo(now.centre[i], 12);
      }
      // At the end: the boat where the layout has it, the walker at the place of the preset, and both still from then on.
      expect(left, preset).toBe(0);
      const place = presetPlace(sources, preset).p;
      place.forEach((v, i) => expect(state.walker.feet[i], preset).toBeCloseTo(v, 9));
      const later = tick(state, stillInputs(world));
      expect(floorOf(later), preset).toEqual(floorOf(state));
      expect(later.walker.feet, preset).toEqual(state.walker.feet);
    }
  });

  it('has the boat at the dock from the first tick in a walk made further along the way or behind a set-back', () => {
    const rest = boatFloor(sources);
    const later = wayStates().filter((s) => s !== world.table.first && boatHere({ at: s, glides: false }, world));
    expect(later.length).toBeGreaterThan(0);
    for (const stateId of later) {
      const state = stateIn(UNIT, stateId);
      expect((state.slots[UNIT] as LandingSlot).glides, stateId).toBe(false);
      expect(floorOf(state), stateId).toEqual([rest]);
      expect(drawnBoat(state).map((t) => [t.pose.p[0], t.pose.p[2]]), stateId).toEqual([[boatThing.centre[0], boatThing.centre[2]]]);
    }
    for (const back of setBackPresets(world)) {
      const state = makeState(world, SEED, back.name);
      expect((state.slots[UNIT] as LandingSlot).glides, back.name).toBe(false);
      expect(floorOf(state).filter((f) => f.id === boatId).every((f) => f.shape.centre[0] === rest.shape.centre[0] && f.shape.centre[2] === rest.shape.centre[2]), back.name).toBe(true);
    }
  });

  // The one flat boat (kit/addenda/009-the-layouts-seventh-pass.md, rule 12).
  const boat = partOf(UNIT, thingOf(sources, UNIT, 'boat').name);
  const waiting = waitingBoatOf(sources);
  // The boat itself is counted: what lies in it (a piece of its part, ./boat.test.ts) goes with it and is no boat.
  const here = (state: WorldState): number => drawn(UNIT, state).filter((t) => 'part' in t && t.part === boat && !('piece' in t && t.piece !== undefined)).length;
  const there = (state: WorldState): number => drawn(ESCAPE, state).filter((t) => 'part' in t && t.part === waiting.part).length;
  const unitOfState = new Map(allStates(world.table).map((s) => [s.id, s.unit]));
  /** The moment the boat leaves the landing, by the landing's own word: the first state of the route in which it is not here, and the state before it. */
  const trigger = (() => {
    const way = wayStates();
    const to = way.findIndex((s) => !boatHere({ at: s, glides: false }, world));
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
