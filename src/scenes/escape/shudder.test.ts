// The shudder in the world (for the view, kit/02-SUBJECT.md row 376: "Nothing shakes the walker's view: the flood
// shakes things in the world, not the view", and kit/04-LOOK.md row 67: "No camera path, no zoom, no added shake";
// the lead's rulings EC-2, EC-3 and EC-6 of Dec 14, 2026): from the tick of the escape's shudder (E11) the
// named made things of its room rattle for a while, a few millimetres off their places, and nothing else of the
// world answers. Which things may rattle (the plan's row 19: over the walker's head, or beside his way); how far
// each stands off its place at a tick; the mark a room's slot keeps, which runs out as it would where he leaves
// the room and is taken away by a set-back; the drawing with and without it; what the gathering of frames is
// told (src/core/moved.ts; EC-3, point 3 (e)); and the walk's shapes, which are the same with and without it.
// The flooded room has no such thing: its shudder is heard and not seen (EC-3, point 3 (c)). ./event-cues.test.ts
// holds the cues and the walker's view. Each test also shows a broken copy of what it guards failing.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList, DrawThing, FolderDrawing } from '../../core/draw.ts';
import { Moved, MOVED_MOST, type Stood } from '../../core/moved.ts';
import type { System, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { drawing as floodedDrawing } from '../flooded/draw.ts';
import { drawing as heartDrawing } from '../heart/draw.ts';
import { system as heartSystem } from '../heart/system.ts';
import { areaOf, boundsOf, thingsOf } from '../logrun/blockout.ts';
import { drawing as logRunDrawing } from '../logrun/draw.ts';
import { system as logRunSystem } from '../logrun/system.ts';
import { drawing as hallDrawing } from '../roots/draw.ts';
import { system as hallSystem } from '../roots/system.ts';
import { systems } from '../systems.ts';
import { cueLog, walkOut, withNumbers, withoutEventCues, withSystem } from './event-cues-checks.ts';
import { eventCuesOf, headOverFloorM, mayRattle, namedToRattle, rattleBy, rattleNext, rattleOff, rattlersOf, rattlesOf, rattleTicks, rattleUnits, stayStill, withRattle, type Rattle, type Rattler, type Shook, type Whipped } from './shudder.ts';
import { roomsOf, UNIT } from './system.ts';
import { wayOut } from './way.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const hz = sources.config.clock.tickHz;
const body = sources.config.walk.bodyWidthM;
const numbers = eventCuesOf(sources)!;
const whole = rattleTicks(numbers, hz);
const way = wayOut(sources);
const ROOMS = ['heart', 'roots', 'logrun'];
const drawings: Record<string, FolderDrawing<never>> = { heart: heartDrawing as FolderDrawing<never>, roots: hallDrawing as FolderDrawing<never>, logrun: logRunDrawing as FolderDrawing<never>, flooded: floodedDrawing as FolderDrawing<never> };
const roomSystems: Record<string, System> = { heart: heartSystem as System, roots: hallSystem as System, logrun: logRunSystem as System };

// The plain walk from the altar, once, with the cues on.
const walked = walkOut(world, seed);
const log = cueLog(world, walked.watch, walked.events);
const rooms = roomsOf(world);
/** The shudders of the walk, each with the unit of the room it was given in. */
const shudders = log.given.filter((g) => g.kind === 'shudder').map((g) => ({ tick: g.tick, unit: rooms[g.owed!.room].area.unit, phase: g.owed!.phase }));

/** The highest floor of the way out in a unit's room, read here from the layout's box of the room and the way's points. */
function floorOf(unit: string): number {
  const b = boundsOf(areaOf(sources, unit));
  return Math.max(...way.filter((p) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2]).map((p) => p[1]));
}

/** How far a box lies from the way's line, seen from above, by the test's own sum: the way walked in millimetres, each point held against the box. */
function boxOffTheWay(min: readonly number[], max: readonly number[]): number {
  let best = Infinity;
  for (let i = 0; i + 1 < way.length; i += 1) {
    const [a, b] = [way[i], way[i + 1]];
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.001));
    for (let k = 0; k <= steps; k += 1) {
      const [x, z] = [a[0] + ((b[0] - a[0]) * k) / steps, a[2] + ((b[2] - a[2]) * k) / steps];
      best = Math.min(best, Math.hypot(Math.max(min[0] - x, 0, x - max[0]), Math.max(min[2] - z, 0, z - max[2])));
    }
  }
  return best;
}

/**
 * The plan's row 19 by the test's own sums: a thing's box, moved by how far it stands off its place and grown by
 * `grow` on every side, lies wholly over the walker's head on the highest floor of the way in its room, or half a
 * body's width at least beside the way's line. Null where it does; what is wrong where it does not.
 */
function inTheWay(thing: Pick<Rattler, 'unit' | 'name' | 'min' | 'max'>, grow: number, by: readonly number[] = [0, 0, 0]): string | null {
  if (!thing.min || !thing.max) return `${thing.name}: its table gives it no box`;
  const head = floorOf(thing.unit) + sources.config.walk.eyeHeightM + body / 2;
  if (thing.min[1] + by[1] - grow >= head) return null;
  const beside = boxOffTheWay([thing.min[0] + by[0] - grow, 0, thing.min[2] + by[2] - grow], [thing.max[0] + by[0] + grow, 0, thing.max[2] + by[2] + grow]);
  // The sum above walks the way in millimetres: a box nearer than that to the half body's width is counted as in the way.
  return beside >= body / 2 + 0.001 ? null : `${thing.name}: its underside at ${thing.min[1] + by[1] - grow} m is under the head height of ${head} m, and it lies ${beside} m from the way's line`;
}

/** A model of a list as the test reads it. */
type Model = Extract<DrawThing, { is: 'model' }>;
const isModel = (thing: DrawThing): thing is Model => thing.is === 'model';
const minus = (a: readonly number[], b: readonly number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/**
 * What is wrong with a room's drawing at a tick against the same drawing with nothing rattling: a thing more or
 * fewer or in another order; a thing that is none of the room's rattling made things and is not as it was; a
 * rattling thing turned, changed in anything but its place, farther off its place than `rattleM`, moved up or
 * down where it sways, sideways or under its place where it hops, or brought into the walker's way.
 */
function drawFaults(unit: string, rest: DrawList, list: DrawList, what: string): string[] {
  if (rest.length !== list.length) return [`${what}: ${list.length} things are drawn for ${rest.length}`];
  const rattlers = rattlersOf(sources, unit);
  const out: string[] = [];
  for (const [i, was] of rest.entries()) {
    const now = list[i];
    if (JSON.stringify(now) === JSON.stringify(was)) continue;
    const of = isModel(was) ? rattlers.get(was.part) : undefined;
    if (!isModel(was) || !isModel(now) || of === undefined) { out.push(`${what}: ${was.is} ${(was as { part?: string }).part ?? i} is not as it stands at rest, and it is none of the room's rattling things`); continue; }
    if (JSON.stringify({ ...now, pose: null }) !== JSON.stringify({ ...was, pose: null })) out.push(`${what}: ${of.name} is changed in more than its pose`);
    if (JSON.stringify(now.pose.q) !== JSON.stringify(was.pose.q)) out.push(`${what}: ${of.name} is turned`);
    const by = minus(now.pose.p, was.pose.p);
    const far = Math.hypot(by[0], by[1], by[2]);
    if (far > numbers.rattleM + 1e-12) out.push(`${what}: ${of.name} stands ${far} m off its place, over the ${numbers.rattleM} m of rattleM`);
    if (of.how === 'sways' && by[1] !== 0) out.push(`${what}: ${of.name} sways, and stands ${by[1]} m off its height`);
    if (of.how === 'hops' && (by[0] !== 0 || by[2] !== 0)) out.push(`${what}: ${of.name} hops, and stands off its place sideways`);
    if (of.how === 'hops' && by[1] < 0) out.push(`${what}: ${of.name} stands ${-by[1]} m under its place`);
    const way = inTheWay(of, 0, by);
    if (way) out.push(`${what}: in the walker's way: ${way}`);
  }
  return out;
}

/** A room's drawing at a state of the walk, and the same with the room's mark taken away. */
const drawn = (unit: string, state: WorldState): { list: DrawList; rest: DrawList } => ({
  list: drawings[unit].draw(state.slots[unit] as never, state.tick, world),
  rest: drawings[unit].draw(rattleOff(state.slots[unit]) as never, state.tick, world),
});

describe('the things that rattle at a shudder', () => {
  it('are the named made things of the heart, the hall and the log run that the bake\'s tables hold and that lie wholly over the walker\'s head or half a body\'s width beside his way, grown by the most a rattle moves them; the others named stay still; the flooded room names none', () => {
    const named = namedToRattle();
    expect(named.length).toBeGreaterThanOrEqual(9);
    expect(rattleUnits.sort()).toEqual([...ROOMS].sort());
    expect(namedToRattle('flooded')).toEqual([]);
    expect(rattlersOf(sources, 'flooded').size).toBe(0);
    for (const unit of ROOMS) {
      const may = namedToRattle(unit).filter((r) => inTheWay(r, numbers.rattleM) === null);
      expect([...rattlersOf(sources, unit).values()].map((r) => r.name).sort(), unit).toEqual(may.map((r) => r.name).sort());
      expect(may.length, unit).toBeGreaterThanOrEqual(1);
      // At most four at once in a room: far under what the gathering of frames takes one by one.
      expect(may.length, unit).toBeLessThanOrEqual(4);
      // A rattling thing is dressing: no thing of the layout, so it has no solid, no floor and nothing to reach.
      const things = thingsOf(sources, unit).map((t) => t.part);
      for (const r of may) expect(things, r.name).not.toContain(r.part);
    }
    expect(stayStill(sources).map((r) => r.name).sort()).toEqual(named.filter((r) => inTheWay(r, numbers.rattleM) !== null).map((r) => r.name).sort());
    for (const r of stayStill(sources)) expect(mayRattle(sources, r), r.name).toBe(false);
    // The head height a thing is held over: the eyes' height and half a body's width more.
    expect(headOverFloorM(sources)).toBe(sources.config.walk.eyeHeightM + body / 2);
  });

  it('fail on a broken copy: a thing with no box, a low thing across the way, a thing that a rattle of a metre would carry into the way, and a world with the cues off, where nothing may rattle', () => {
    const hop = [...rattlersOf(sources, 'heart').values()].find((r) => r.how === 'hops')!;
    expect(mayRattle(sources, hop)).toBe(true);
    expect(mayRattle(sources, { unit: hop.unit })).toBe(false);
    const across = { unit: hop.unit, name: 'across', min: [-1, hop.min![1], hop.min![2]], max: [1, hop.max![1], hop.max![2]] };
    expect(mayRattle(sources, across)).toBe(false);
    expect(inTheWay(across, numbers.rattleM)).not.toBeNull();
    expect(mayRattle(sources, hop, { rattleM: 1 })).toBe(false);
    expect(inTheWay(hop, 1)).not.toBeNull();
    // The same thing lifted over his head may rattle whatever lies under it.
    const head = floorOf(hop.unit) + headOverFloorM(sources);
    expect(mayRattle(sources, { unit: hop.unit, min: [-1, head + numbers.rattleM, -44], max: [1, head + 1, -43] })).toBe(true);
    expect(mayRattle(sources, { unit: hop.unit, min: [-1, head + numbers.rattleM - 0.001, -44], max: [1, head + 1, -43] })).toBe(false);
    const off = withoutEventCues(sources);
    for (const unit of ROOMS) expect(rattlersOf(off, unit).size, unit).toBe(0);
  });
});

describe('how far a thing stands off its place', () => {
  const things = ROOMS.flatMap((unit) => [...rattlersOf(sources, unit).values()]);
  const rattle: Rattle = { fromTick: 1000, phase: 12345 };

  it('is nothing at the shudder\'s own tick, before it, at the tick its seconds end and after; between them never more than rattleM, sideways alone for a thing that sways and up alone, never under its place, for a thing that hops; it moves, and it fades', () => {
    for (const thing of things) {
      for (const tick of [0, 999, 1000, 1000 + whole, 1000 + whole + 1, 99999]) expect(rattleBy(numbers, hz, [rattle], thing.part, thing.how, tick), `${thing.name} at ${tick}`).toEqual([0, 0, 0]);
      const far: number[] = [];
      for (let tick = 1001; tick < 1000 + whole; tick += 1) {
        const by = rattleBy(numbers, hz, [rattle], thing.part, thing.how, tick);
        far.push(Math.hypot(by[0], by[1], by[2]));
        expect(far[far.length - 1], `${thing.name} at ${tick}`).toBeLessThanOrEqual(numbers.rattleM);
        if (thing.how === 'sways') expect(by[1], thing.name).toBe(0);
        else { expect(by[0], thing.name).toBe(0); expect(by[2], thing.name).toBe(0); expect(by[1], thing.name).toBeGreaterThanOrEqual(0); }
      }
      const third = Math.floor(far.length / 3);
      expect(Math.max(...far.slice(0, third)), thing.name).toBeGreaterThan(numbers.rattleM / 4);
      expect(Math.max(...far.slice(2 * third)), thing.name).toBeLessThan(Math.max(...far.slice(0, third)) / 2);
      expect(far.filter((v) => v > 0).length, thing.name).toBeGreaterThan(far.length * 0.9);
    }
  });

  it('is a function of the tick, the shudder\'s draw and the thing: the same again for the same, another for another draw or another thing; and two shudders at once sum and are held to rattleM', () => {
    const [a, b] = [things[0], things[things.length - 1]];
    const at = (thing: Rattler, rattles: Rattle[], tick: number) => rattleBy(numbers, hz, rattles, thing.part, thing.how, tick);
    expect(at(a, [rattle], 1030)).toEqual(at(a, [rattle], 1030));
    expect(at(a, [{ ...rattle, phase: 54321 }], 1030)).not.toEqual(at(a, [rattle], 1030));
    const sway = things.filter((t) => t.how === 'sways');
    expect(at(sway[0], [rattle], 1030)).not.toEqual(at(sway[1], [rattle], 1030));
    expect(a.part).not.toBe(b.part);
    const second: Rattle = { fromTick: 1010, phase: 777 };
    let [less, whole1] = [0, 0];
    for (const thing of things) {
      let last: number[] = [0, 0, 0];
      for (let tick = 1011; tick < 1000 + whole; tick += 1) {
        const [one, two, sum] = [at(thing, [rattle], tick), at(thing, [second], tick), at(thing, [rattle, second], tick)];
        const plain = [one[0] + two[0], one[1] + two[1], one[2] + two[2]];
        expect(Math.hypot(sum[0], sum[1], sum[2]), `${thing.name} at ${tick}`).toBeLessThanOrEqual(numbers.rattleM);
        // The plain sum, or the plain sum made smaller: never turned another way, never made larger.
        const share = Math.hypot(sum[0], sum[1], sum[2]) / (Math.hypot(plain[0], plain[1], plain[2]) || 1);
        expect(share).toBeLessThanOrEqual(1 + 1e-12);
        for (const k of [0, 1, 2]) expect(sum[k]).toBeCloseTo(plain[k] * share, 12);
        if (JSON.stringify(sum) === JSON.stringify(plain)) whole1 += 1; else less += 1;
        // It never stands held at one place off its own from one tick to the next.
        if (sum.some((v) => v !== 0)) expect(sum, `${thing.name} at ${tick}`).not.toEqual(last);
        last = sum;
      }
    }
    expect(whole1).toBeGreaterThan(0);
    expect(less).toBeGreaterThan(0);
    // The first shudder's end takes nothing from the second: after it the thing stands as the second alone has it.
    for (const thing of things) expect(at(thing, [rattle, second], 1000 + whole + 3)).toEqual(at(thing, [second], 1000 + whole + 3));
  });
});

describe('the mark a room\'s slot keeps of a shudder', () => {
  const before = (shook?: Shook) => ({ slots: { [UNIT]: shook ? { shook } : {} } }) as unknown as WorldState;
  const next = <S>(slot: S, was: S, unit: string, tick: number, shook?: Shook, of = world): S => rattleNext(slot, was, unit, { tick, before: before(shook), world: of });
  const plain = { at: 'a state', cut: 1 };

  it('is taken from the escape\'s slot of the tick before where the shudder was given in this room, once; lasts the rattle\'s seconds and is gone with its key; and a second shudder ends no first one', () => {
    const shook: Shook = { tick: 100, unit: 'roots', phase: 9 };
    const first = next(plain, plain, 'roots', 101, shook);
    expect(first).toEqual({ ...plain, rattle: [{ fromTick: 100, phase: 9 }] });
    // Another room's slot takes nothing of it, and gives back the slot it was handed.
    expect(next(plain, plain, 'logrun', 101, shook)).toBe(plain);
    // The escape's slot keeps the shudder while it lasts: the mark is not taken twice.
    const again = next(plain, first, 'roots', 102, shook);
    expect(rattlesOf(again)).toEqual([{ fromTick: 100, phase: 9 }]);
    // A second shudder while the first lasts: both marks, the older first; the first goes at its end, the second at its own.
    const second: Shook = { tick: 150, unit: 'roots', phase: 4 };
    const two = next(plain, again, 'roots', 151, second);
    expect(rattlesOf(two)).toEqual([{ fromTick: 100, phase: 9 }, { fromTick: 150, phase: 4 }]);
    expect(rattlesOf(next(plain, two, 'roots', 100 + whole - 1, second))).toEqual([{ fromTick: 100, phase: 9 }, { fromTick: 150, phase: 4 }]);
    const one = next(plain, two, 'roots', 100 + whole, second);
    expect(rattlesOf(one)).toEqual([{ fromTick: 150, phase: 4 }]);
    const none = next(plain, one, 'roots', 150 + whole, undefined);
    expect(none).toBe(plain);
    expect('rattle' in (none as object)).toBe(false);
  });

  it('runs out as it would where the walker has left the room: with no shudder in the escape\'s slot, or with one of another room, the mark is kept to its last tick; a set-back takes it away at once; with the cues off no mark is made', () => {
    const marked = { ...plain, rattle: [{ fromTick: 100, phase: 9 }] };
    const elsewhere: Shook = { tick: 130, unit: 'logrun', phase: 2 };
    for (const shook of [undefined, elsewhere]) {
      for (const tick of [131, 200, 100 + whole - 1]) expect(rattlesOf(next(plain, marked, 'roots', tick, shook)), `tick ${tick}`).toEqual([{ fromTick: 100, phase: 9 }]);
      expect(next(plain, marked, 'roots', 100 + whole, shook)).toBe(plain);
    }
    expect(rattleOff(marked)).toEqual(plain);
    expect(rattleOff(plain)).toBe(plain);
    const off = makeWorld(withoutEventCues(sources), systems);
    expect(next(plain, plain, 'roots', 101, { tick: 100, unit: 'roots', phase: 9 }, off)).toBe(plain);
    // The rooms' own systems take it away at a set-back (the escape's is held in ./event-cues.test.ts, in a walk).
    for (const unit of ROOMS) {
      const state = walked.states.find((s) => rattlesOf(s.slots[unit]).length > 0)!;
      expect(state, unit).toBeDefined();
      const room = rooms.find((r) => r.area.unit === unit)!;
      const back = roomSystems[unit].putBack!(state.slots[unit], { world, seed, tick: state.tick + 1, before: state, walker: { ...state.walker, feet: [...room.point] }, row: { id: room.id, to: room.back, point: room.point }, stream: () => { throw new Error('no stream is asked'); } } as never);
      expect(rattlesOf(back), unit).toEqual([]);
    }
  });

  it('in the walk each shudder marks its own room\'s slot from the next tick to the end of its seconds and no other slot; the flooded room\'s shudders mark nothing', () => {
    expect(shudders.length).toBeGreaterThanOrEqual(7);
    expect(shudders.some((s) => s.unit === 'flooded')).toBe(true);
    for (const state of walked.states) {
      for (const unit of [...ROOMS, 'flooded']) {
        const want = log.setBacks.some((t) => t <= state.tick && shudders.some((s) => s.unit === unit && s.tick < t && state.tick - s.tick < whole && state.tick >= t)) ? null
          : shudders.filter((s) => s.unit === unit && ROOMS.includes(unit) && state.tick > s.tick && state.tick - s.tick < whole).map((s) => ({ fromTick: s.tick, phase: s.phase }));
        if (want !== null) expect(rattlesOf(state.slots[unit]), `${unit} at tick ${state.tick}`).toEqual(want);
      }
    }
  });
});

/** The whips of the roots in the walk, by the escape's own key: the tick of each, its room and the one root it names. */
const whipsOfWalk: Whipped[] = [...new Map(walked.states.flatMap((s): [string, Whipped][] => { const w = (s.slots[UNIT] as { whipped?: Whipped }).whipped; return w ? [[`${w.tick}|${w.part}`, w]] : []; })).values()];

describe('the drawing of a room at a shudder', () => {
  /** The ticks of the walk at which a room's slot bears a mark, with two ticks before the first and after the last of each stretch. */
  const marked = (unit: string): number[] => walked.states.filter((s, i) => [-2, -1, 0, 1, 2].some((k) => rattlesOf(walked.states[i + k]?.slots[unit]).length > 0)).map((s) => s.tick);

  it('is the room\'s drawing at rest with its rattling things moved and nothing else: the same things in the same order, none turned, each within rattleM of its place, a hanging thing sideways alone, a lying thing up alone, none in the walker\'s way; every rattling thing is seen to move; outside a shudder\'s seconds every thing stands at its place, but the one root that a whip names, for the seconds of its own rattle and no longer', () => {
    for (const unit of ROOMS) {
      const ticks = marked(unit);
      expect(ticks.length, unit).toBeGreaterThan(whole);
      const movedParts = new Set<string>();
      const faults: string[] = [];
      for (const tick of ticks) {
        const state = walked.states[tick];
        const { list, rest } = drawn(unit, state);
        faults.push(...drawFaults(unit, rest, list, `${unit} at tick ${tick}`));
        const any = rattlesOf(state.slots[unit]).length > 0;
        // Outside a shudder's seconds every thing stands at rest. One exception (the lead's ruling EC-11, part C): the one
        // root that the escape's key `whipped` names, and only while its rattle runs, from the tick after the mark's to the
        // last of its rattleSeconds. Outside those ticks that root stands at rest too (./whip.test.ts holds the root itself).
        const whipped = new Set(whipsOfWalk.filter((w) => w.unit === unit && tick > w.tick && tick - w.tick < whole).map((w) => w.part));
        if (!any) expect(list.map((thing, i) => (isModel(thing) && whipped.has(thing.part) ? rest[i] : thing)), `${unit} at tick ${tick}`).toEqual(rest);
        // A thing is seen to move only at a tick at which no whip of its own runs (the lead's ruling EC-14, point 2b): so the one
        // whipped root of the hall and of the log run is seen to move by a shudder, as it was before the whip was built.
        for (const [i, was] of rest.entries()) if (isModel(was) && !whipped.has(was.part) && JSON.stringify(list[i]) !== JSON.stringify(was)) movedParts.add(was.part);
      }
      expect(faults, unit).toEqual([]);
      expect([...movedParts].sort(), unit).toEqual([...rattlersOf(sources, unit).keys()].sort());
    }
    // Every other tick of the walk: no mark, and the list is the one handed in, untouched.
    const still = walked.states.find((s) => ROOMS.every((unit) => rattlesOf(s.slots[unit]).length === 0) && s.tick > 300)!;
    for (const unit of ROOMS) {
      const list = drawings[unit].draw(still.slots[unit] as never, still.tick, world);
      expect(withRattle(list, unit, still.slots[unit], still.tick, world)).toBe(list);
    }
  });

  it('the flooded room draws the same at its shudders as without them: heard there and not seen', () => {
    const flooded = shudders.filter((s) => s.unit === 'flooded');
    expect(flooded.length).toBeGreaterThanOrEqual(2);
    const off = makeWorld(withoutEventCues(sources), systems);
    for (const s of flooded) for (const tick of [s.tick, s.tick + 1, s.tick + 10, s.tick + whole - 1]) {
      const state = walked.states[tick];
      expect(rattlesOf(state.slots.flooded)).toEqual([]);
      expect(drawings.flooded.draw(state.slots.flooded as never, tick, world)).toEqual(drawings.flooded.draw(state.slots.flooded as never, tick, off));
    }
  });

  it('fails on a broken copy: a rattle that drops a thing into the way, one that turns a thing, one that moves a thing of the layout, one that adds a thing, one a metre wide, and one that sinks a lying thing under its place', () => {
    const unit = 'logrun';
    const state = walked.states.find((s) => rattlesOf(s.slots[unit]).length > 0 && s.tick === rattlesOf(s.slots[unit])[0].fromTick + 10)!;
    const { list, rest } = drawn(unit, state);
    expect(drawFaults(unit, rest, list, 'own')).toEqual([]);
    const rattlers = rattlersOf(sources, unit);
    const change = (pick: (thing: DrawThing) => boolean, to: (thing: Model) => DrawThing): DrawList => { let done = false; return list.map((t) => (!done && pick(t) ? ((done = true), to(t as Model)) : t)); };
    const hung = (t: DrawThing): boolean => isModel(t) && rattlers.get(t.part)?.how === 'sways';
    const lying = (t: DrawThing): boolean => isModel(t) && rattlers.get(t.part)?.how === 'hops';
    const restOf = (t: Model): Model => rest.find((r): r is Model => isModel(r) && r.part === t.part)!;
    const moved = (t: Model, by: number[]): Model => ({ ...t, pose: { p: [restOf(t).pose.p[0] + by[0], restOf(t).pose.p[1] + by[1], restOf(t).pose.p[2] + by[2]], q: t.pose.q } });
    expect(drawFaults(unit, rest, change(hung, (t) => moved(t, [0, -1.5, 0])), 'dropped').join(' ')).toMatch(/in the walker's way/);
    expect(drawFaults(unit, rest, change(hung, (t) => ({ ...t, pose: { p: t.pose.p, q: [0, Math.sin(0.01), 0, Math.cos(0.01)] } })), 'turned').join(' ')).toMatch(/is turned/);
    expect(drawFaults(unit, rest, change((t) => !isModel(t) || !rattlers.has(t.part), (t) => ({ ...t, pose: { p: [t.pose.p[0] + 0.004, t.pose.p[1], t.pose.p[2]], q: t.pose.q } })), 'a thing of the layout').join(' ')).toMatch(/none of the room's rattling things/);
    expect(drawFaults(unit, rest, [...list, list[0]], 'added').join(' ')).toMatch(/things are drawn for/);
    expect(drawFaults(unit, rest, change(hung, (t) => moved(t, [1, 0, 0])), 'a metre').join(' ')).toMatch(/over the .* m of rattleM/);
    expect(drawFaults(unit, rest, change(lying, (t) => moved(t, [0, -0.004, 0])), 'sunk').join(' ')).toMatch(/under its place/);
    expect(drawFaults(unit, rest, change(lying, (t) => moved(t, [0.004, 0, 0])), 'slid').join(' ')).toMatch(/hops, and stands off its place sideways/);
    // And a config that asks for a rattle of a metre: nothing of the room may rattle then, and nothing moves.
    const wide = makeWorld(withNumbers(sources, { rattleM: 1 }), systems);
    expect(rattlersOf(wide.sources, unit).size).toBe(0);
    expect(drawings[unit].draw(state.slots[unit] as never, state.tick, wide)).toEqual(rest);
  });
});

describe('what the gathering of frames is told', () => {
  /** The numbers a drawer tells a made thing by (src/core/models.ts, `tell`): its place and its turn, then the bones it sets. */
  function numbersOf(thing: Model): { at: number[]; names: string } {
    const at = [...thing.pose.p, ...thing.pose.q];
    let names = '';
    for (const [name, set] of Object.entries((thing as { bones?: Record<string, { q: number[]; p?: number[] }> }).bones ?? {})) { names += `${name}${set.p ? '+' : ''}\u0000`; at.push(...set.q, ...(set.p ?? [])); }
    return { at, names };
  }

  /** Lays a room's lists tick by tick as a drawer does, and gives for each tick the things told as moved and the rattling things that stand off their places and were not told. */
  function told(unit: string, ticks: number[], by: (thing: Model) => { at: number[]; names: string }): { most: number; untold: string[]; off: number } {
    const moved = new Moved();
    const stood = new Map<number, Stood>();
    const rattlers = rattlersOf(sources, unit);
    const untold: string[] = [];
    let [most, off] = [0, 0];
    for (const [n, tick] of ticks.entries()) {
      const { list, rest } = drawn(unit, walked.states[tick]);
      const tellers = new Set<number>();
      for (const [i, thing] of list.entries()) {
        if (!isModel(thing) || !rattlers.has(thing.part)) continue;
        const { at, names } = by(thing);
        const was = stood.get(i) ?? null;
        const now = moved.tell(was, at, names, () => [thing.pose.p[0], thing.pose.p[1], thing.pose.p[2], 1]);
        if (now !== was) tellers.add(i);
        stood.set(i, now);
      }
      const balls = moved.take();
      if (n === 0) continue; // The first laying tells every thing: it stood nowhere before.
      most = Math.max(most, balls.length);
      for (const [i, thing] of list.entries()) {
        if (!isModel(thing) || !rattlers.has(thing.part) || JSON.stringify(thing.pose) === JSON.stringify((rest[i] as Model).pose)) continue;
        off += 1;
        if (!tellers.has(i)) untold.push(`${unit} at tick ${tick}: ${rattlers.get(thing.part)!.name} stands off its place and is not told`);
      }
    }
    return { most, untold, off };
  }

  it('every rattling thing is told in each tick it stands off its place: the drawer tells a thing by the numbers of its pose, a rattling thing\'s pose is another in each such tick, and at most two balls for each of a room\'s four are told in a tick, far under the gathering\'s most', () => {
    for (const unit of ROOMS) {
      const ticks = walked.states.filter((s, i) => [-2, -1, 0, 1, 2].some((k) => rattlesOf(walked.states[i + k]?.slots[unit]).length > 0)).map((s) => s.tick);
      // One stretch at a time, so that the ticks follow one another as frames do.
      const stretches: number[][] = [];
      for (const tick of ticks) { const last = stretches[stretches.length - 1]; if (last && last[last.length - 1] === tick - 1) last.push(tick); else stretches.push([tick]); }
      for (const stretch of stretches) {
        const got = told(unit, stretch, numbersOf);
        expect(got.untold, unit).toEqual([]);
        expect(got.off, unit).toBeGreaterThan(whole / 2);
        expect(got.most, unit).toBeLessThanOrEqual(2 * rattlersOf(sources, unit).size);
        expect(got.most, unit).toBeLessThanOrEqual(MOVED_MOST / 4);
        // A broken copy: a drawer that tells a thing by its turn alone never tells a thing that is only moved.
        const broken = told(unit, stretch, (thing) => ({ at: [...thing.pose.q], names: '' }));
        expect(broken.untold.length, unit).toBe(broken.off);
        expect(broken.untold.length, unit).toBeGreaterThan(0);
      }
    }
  });
});

describe('the walk\'s shapes at a shudder', () => {
  it('are the same with the mark and without it: the moving shapes, waters and floors of each of the three rooms, at every tick of a rattle; and the ground of the whole world is the same with the cues on and off', () => {
    const off = makeWorld(withoutEventCues(sources), systems);
    expect(JSON.stringify(world.ground)).toBe(JSON.stringify(off.ground));
    for (const unit of ROOMS) {
      const states = walked.states.filter((s) => rattlesOf(s.slots[unit]).length > 0);
      expect(states.length, unit).toBeGreaterThan(0);
      const system = roomSystems[unit];
      for (const state of states) {
        if (!system.moving) continue;
        expect(JSON.stringify(system.moving(state.slots[unit], state.tick, world)), `${unit} at tick ${state.tick}`).toBe(JSON.stringify(system.moving(rattleOff(state.slots[unit]), state.tick, world)));
      }
    }
  });

  it('fail on a broken copy: a log run that lays a solid shape while its things rattle', () => {
    const unit = 'logrun';
    const broken = withSystem(systems, unit, (s) => ({
      ...s,
      moving: (slot: unknown, tick: number, w: typeof world) => {
        const moving = s.moving!(slot, tick, w);
        return rattlesOf(slot).length > 0 ? { ...moving, shapes: [...moving.shapes, { id: 'shaken loose', shape: { kind: 'box' as const, centre: [0, 1, -10] as [number, number, number], size: [1, 1, 1] as [number, number, number], turnYDeg: 0 }, solid: true, touch: false }] } : moving;
      },
    })).find((s) => s.name === unit)!;
    const state = walked.states.find((s) => rattlesOf(s.slots[unit]).length > 0)!;
    expect(JSON.stringify(broken.moving!(state.slots[unit], state.tick, world))).not.toBe(JSON.stringify(broken.moving!(rattleOff(state.slots[unit]), state.tick, world)));
  });
});
