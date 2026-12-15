// The whip of a root of the escape as the world shows it (./shudder.ts, ./system.ts; the lead's ruling EC-6,
// point 6, of Dec 14, 2026: "the whip of a root is heard and not seen. E10 leaves a mark for the one root it is
// given at, as E11 does for a room, and that root rattles by the rattle's own numbers from E10's tick; mayRattle's
// rule holds for it too ... The view never answers, as before"). Held here on a plain walk from the altar: the
// mark in the escape's slot and in the room's, the one root that moves and how far, that a set-back takes it,
// that the whip writes the one key `whipped` and nothing else, that there is none with the cues off, and THE VIEW:
// the walker with the cues on is the walker with the cues off at every tick. Each test also shows a broken copy
// of what it guards failing. No page is opened, no picture is read and no sound is made.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
import type { System, TickContext, World, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { drawing as logRunDrawing } from '../logrun/draw.ts';
import { drawing as hallDrawing } from '../roots/draw.ts';
import { systems } from '../systems.ts';
import { again, cueLog, viewFault, walkOut, withNumbers, withoutEventCues, withSystem } from './event-cues-checks.ts';
import { overheadRoots } from './overhead.ts';
import { eventCuesOf, mayRattle, rattleOff, rattleTicks, rattlersOf, rattlesOf, whipsOf, withRattle, withWhipped, type Whipped } from './shudder.ts';
import { rootsAt, roomsOf, UNIT, type EscapeSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const hz = sources.config.clock.tickHz;
const cues = eventCuesOf(sources)!;
const whole = rattleTicks(cues, hz);
/** The two rooms of E10, by their units, each with its folder's drawing. */
const drawings: Record<string, FolderDrawing<never>> = { roots: hallDrawing as FolderDrawing<never>, logrun: logRunDrawing as FolderDrawing<never> };
const ROOMS = Object.keys(drawings);
/** What a float of a place may be off by. */
const FLOAT_M = 1e-9;

const walked = walkOut(world, seed);
const log = cueLog(world, walked.watch, walked.events);
/** The roots' cues of the plain walk, each with the root it was given at: the one whose underside's middle is the cue's place. */
const whips = log.given.filter((g) => g.kind === 'roots').map((g) => {
  const unit = roomsOf(world)[g.owed!.room].area.unit;
  const root = overheadRoots(sources, unit).find((r) => Math.abs((r.min[0] + r.max[0]) / 2 - g.p![0]) < 1e-9 && Math.abs(r.min[1] - g.p![1]) < 1e-9 && Math.abs((r.min[2] + r.max[2]) / 2 - g.p![2]) < 1e-9)!;
  return { tick: g.tick, unit, root, phase: g.owed!.phase };
});
const escapeOf = (state: WorldState): EscapeSlot => state.slots[UNIT] as EscapeSlot;
/** The slots of a state as text, without the keys named. */
const slotsBut = (state: WorldState, keys: readonly string[]): string => JSON.stringify(state.slots, (key, value: unknown) => (keys.includes(key) ? undefined : value));
/** The models of a room's list at a state, by part: where each stands. */
function modelsOf(unit: string, state: WorldState, of: World = world, slot: unknown = state.slots[unit]): Map<string, readonly number[]> {
  const list = drawings[unit].draw(slot as never, state.tick, of) as DrawThing[];
  return new Map(list.flatMap((thing): [string, readonly number[]][] => (thing.is === 'model' ? [[thing.part, thing.pose.p]] : [])));
}
/** One model of a room's list at a state, by its part: the whole thing as it is handed to be drawn. */
function thingOf(unit: string, state: WorldState, part: string, slot: unknown = state.slots[unit]): Extract<DrawThing, { is: 'model' }> {
  const list = drawings[unit].draw(slot as never, state.tick, world) as DrawThing[];
  return list.find((thing): thing is Extract<DrawThing, { is: 'model' }> => thing.is === 'model' && thing.part === part)!;
}
/** A slot without its marks of the whips. */
const unwhipped = (slot: unknown): unknown => { const { whipped: _was, ...rest } = slot as Record<string, unknown>; return rest; };

describe('the whip of a root (E10), heard and not seen', () => {
  it('leaves a mark for the one root the cue is given at: in the escape\'s slot from the cue\'s tick, in the room\'s slot from the next, each for as long as the rattle lasts and no longer; the root is a root overhead of that room that may rattle, and the mark bears the draw of its run', () => {
    expect(whips.length).toBeGreaterThanOrEqual(2);
    expect(new Set(whips.map((w) => w.unit))).toEqual(new Set(ROOMS));
    for (const w of whips) {
      expect(w.root, `tick ${w.tick}`).toBeDefined();
      expect(mayRattle(sources, w.root), w.root.name).toBe(true);
      const mark: Whipped = { tick: w.tick, unit: w.unit, part: w.root.part, phase: w.phase };
      expect(escapeOf(walked.states[w.tick - 1]).whipped === undefined || escapeOf(walked.states[w.tick - 1]).whipped!.tick < w.tick, `tick ${w.tick}`).toBe(true);
      expect(escapeOf(walked.states[w.tick]).whipped, `tick ${w.tick}`).toEqual(mark);
      // The room takes it a tick later, so that the order of the systems says nothing.
      expect(whipsOf(walked.states[w.tick].slots[w.unit]).some((m) => m.fromTick === w.tick), `tick ${w.tick}`).toBe(false);
      for (let t = w.tick + 1; t < w.tick + whole && t < walked.states.length; t += 1) {
        const state = walked.states[t];
        if (log.setBacks.some((s) => s > w.tick && s <= t)) break;
        expect(whipsOf(state.slots[w.unit]).filter((m) => m.fromTick === w.tick), `tick ${t}`).toEqual([{ fromTick: w.tick, phase: w.phase, part: w.root.part }]);
      }
      const after = walked.states[w.tick + whole];
      if (after) expect(whipsOf(after.slots[w.unit]).some((m) => m.fromTick === w.tick), `tick ${w.tick + whole}`).toBe(false);
    }
    // No mark at any tick without a whip before it: every mark of every slot is one of the cues above.
    const ticks = new Set(whips.map((w) => w.tick));
    for (const state of walked.states) {
      const own = escapeOf(state).whipped;
      if (own) expect(ticks.has(own.tick) && state.tick - own.tick <= whole, `tick ${state.tick}`).toBe(true);
      for (const unit of ROOMS) for (const m of whipsOf(state.slots[unit])) expect(ticks.has(m.fromTick) && state.tick - m.fromTick < whole, `tick ${state.tick}, ${unit}`).toBe(true);
    }
    // Red: mayRattle's rule holds for it too. With a rattle so wide that no root may rattle, the cue is given as before and no mark is left.
    const wide = makeWorld(withNumbers(sources, { rattleM: 50 }), systems);
    const room = roomsOf(world).findIndex((r) => r.area.unit === whips[0].unit);
    const at = rootsAt(wide, room, walked.states[whips[0].tick - 1].walker.feet)!;
    expect(at.root.part).toBe(whips[0].root.part);
    expect(mayRattle(wide.sources, at.root)).toBe(false);
    const ran = again(wide, seed, walked.inputs.slice(0, whips[0].tick + 2));
    expect(cueLog(wide, ran.watch, ran.events).given.filter((g) => g.kind === 'roots').map((g) => g.tick)).toContain(whips[0].tick);
    for (const state of ran.states) expect(JSON.stringify(state.slots).includes('"whipped":'), `tick ${state.tick}`).toBe(false);
    // Red: a mark written or dropped by hand is seen by the slot's own writer.
    const slot = escapeOf(walked.states[whips[0].tick]);
    expect(withWhipped(slot, slot.whipped)).toBe(slot);
    expect(withWhipped(slot, undefined)).not.toHaveProperty('whipped');
    expect(withWhipped(slot, { ...slot.whipped!, part: 'another' }).whipped!.part).toBe('another');
  });

  it('moves that one root and no other thing by it: sideways only, never farther than rattleM from its place, with the shudders of its room together; it stands at its place at the cue\'s own tick and once the rattle has run out; no thing is added to the room\'s list and none is left out', () => {
    for (const w of whips) {
      let most = 0;
      let moved = 0;
      for (let t = w.tick; t <= w.tick + whole && t < walked.states.length; t += 1) {
        const state = walked.states[t];
        if (log.setBacks.some((s) => s > w.tick && s <= t)) break;
        const slot = state.slots[w.unit];
        const [withWhip, without] = [modelsOf(w.unit, state), modelsOf(w.unit, state, world, unwhipped(slot))];
        expect([...withWhip.keys()], `tick ${t}`).toEqual([...without.keys()]);
        // Every other thing stands where it stands without the whips' marks.
        for (const [part, p] of withWhip) if (!whipsOf(slot).some((m) => m.part === part)) expect(p, `tick ${t}, ${part}`).toEqual(without.get(part));
        // The root: against its place at rest, which is where it stands with no mark at all in the slot.
        const { rattle: _r, ...bare } = unwhipped(slot) as Record<string, unknown>;
        const rest = modelsOf(w.unit, state, world, bare).get(w.root.part)!;
        const p = withWhip.get(w.root.part)!;
        const off = Math.hypot(p[0] - rest[0], p[2] - rest[2]);
        expect(p[1], `tick ${t}`).toBe(rest[1]);
        expect(off, `tick ${t}`).toBeLessThanOrEqual(cues.rattleM + FLOAT_M);
        // Unturned, and changed in nothing but its place (the lead's ruling EC-14, point 2a): the root with its place set back is the root at rest.
        const [thing, atRest] = [thingOf(w.unit, state, w.root.part), thingOf(w.unit, state, w.root.part, bare)];
        expect({ ...thing, pose: { ...thing.pose, p: atRest.pose.p } }, `tick ${t}`).toStrictEqual(atRest);
        most = Math.max(most, off);
        // What the whip alone adds: the root with the whips' marks against the root without them.
        const by = Math.hypot(p[0] - without.get(w.root.part)![0], p[2] - without.get(w.root.part)![2]);
        if (by > 0) moved += 1;
        if (t === w.tick) expect(whipsOf(slot).some((m) => m.fromTick === w.tick), `tick ${t}`).toBe(false);
      }
      expect(moved, `whip of tick ${w.tick}`).toBeGreaterThan(whole / 2);
      expect(most, `whip of tick ${w.tick}`).toBeGreaterThan(cues.rattleM / 20);
    }
    // A function of the tick: the same slot at the same tick gives the same list, and a root no shudder names rattles from its whip alone.
    const w = whips[0];
    const t = w.tick + Math.round(hz / 4);
    const alone = { whipped: [{ fromTick: w.tick, phase: w.phase, part: w.root.part }] };
    const state = walked.states[t];
    const list = drawings[w.unit].draw(state.slots[w.unit] as never, t, world) as DrawThing[];
    const plain = withRattle(list, w.unit, {}, t, world);
    expect(plain).toBe(list);
    const shaken = withRattle(list, w.unit, alone, t, world);
    expect(shaken.length).toBe(list.length);
    const changed = shaken.filter((thing, i) => thing !== list[i]);
    expect(changed.map((thing) => (thing.is === 'model' ? thing.part : ''))).toEqual(list.filter((thing) => thing.is === 'model' && thing.part === w.root.part).map(() => w.root.part));
    expect(JSON.stringify(withRattle(list, w.unit, alone, t, world))).toBe(JSON.stringify(shaken));
    // Red: a mark for a part the room does not draw moves nothing.
    expect(withRattle(list, w.unit, { whipped: [{ fromTick: w.tick, phase: w.phase, part: 'no such part' }] }, t, world).every((thing, i) => thing === list[i])).toBe(true);
    // The shudders' own things are not moved by a whip: with the whip's mark alone, no thing named to rattle moves but the root itself.
    for (const part of rattlersOf(sources, w.unit).keys()) if (part !== w.root.part) expect(changed.some((thing) => thing.is === 'model' && thing.part === part), part).toBe(false);
    expect(rattlesOf(alone)).toEqual([]);
  });

  it('leaves every thing at rest outside a shudder\'s seconds and outside the seconds of its own root: at every tick of the walk at which a room\'s slot bears a mark, and three ticks before and after, and after every whip by the cue\'s own tick, a thing stands off its place only if a shudder runs and it is named to rattle, or it is the one root of a whip whose rattle runs then; that root stands at rest at its cue\'s tick, at the tick its rattle ends and after, as every other thing does (the lead\'s ruling EC-11, part C)', () => {
    /** The parts of a room's list that stand off their place at a tick though nothing lets them, with a slot of the room. */
    const strays = (unit: string, t: number, slot: unknown): string[] => {
      const state = walked.states[t];
      const list = drawings[unit].draw(slot as never, state.tick, world) as DrawThing[];
      const rest = drawings[unit].draw(rattleOff(slot) as never, state.tick, world) as DrawThing[];
      const shudder = rattlesOf(slot).length > 0;
      const rattlers = rattlersOf(sources, unit);
      // By the cues of the log alone, and not by the marks: a root is let off from the tick after its cue to the last tick of its rattle, unless a set-back came between.
      const roots = new Set(whips.filter((w) => w.unit === unit && t > w.tick && t - w.tick < whole && !log.setBacks.some((back) => back > w.tick && back <= t)).map((w) => w.root.part));
      expect(list.length, `${unit} at tick ${t}`).toBe(rest.length);
      return list.flatMap((thing, i) => {
        if (JSON.stringify(thing) === JSON.stringify(rest[i])) return [];
        const part = thing.is === 'model' ? thing.part : `thing ${i}`;
        return (shudder && rattlers.has(part)) || roots.has(part) ? [] : [`${part} at tick ${t}`];
      });
    };
    for (const unit of ROOMS) {
      let looked = 0;
      const faults: string[] = [];
      for (let t = 0; t < walked.states.length; t += 1) {
        const marked = [-3, -2, -1, 0, 1, 2, 3].some((k) => { const slot = walked.states[t + k]?.slots[unit]; return slot !== undefined && (rattlesOf(slot).length > 0 || whipsOf(slot).length > 0); });
        const afterWhip = whips.some((w) => w.unit === unit && t >= w.tick - 1 && t <= w.tick + whole + 3);
        if (!marked && !afterWhip) continue;
        looked += 1;
        faults.push(...strays(unit, t, walked.states[t].slots[unit]));
      }
      expect(looked, unit).toBeGreaterThan(whole);
      expect(faults, unit).toEqual([]);
    }
    // Red: a root kept off its place after its rattle has ended is found, the tick after the end and ten ticks on; and so is a root that rattles at its cue's own tick.
    for (const w of whips) {
      for (const t of [w.tick + whole, w.tick + whole + 10]) {
        if (t >= walked.states.length || whips.some((o) => o !== w && o.root.part === w.root.part && t > o.tick && t - o.tick < whole)) continue;
        const kept = { ...(rattleOff(walked.states[t].slots[w.unit]) as object), whipped: [{ fromTick: t - Math.round(whole / 3), phase: w.phase, part: w.root.part }] };
        expect(strays(w.unit, t, kept), `tick ${t}`).toEqual([`${w.root.part} at tick ${t}`]);
      }
    }
    const first = whips[0];
    const early = { ...(rattleOff(walked.states[first.tick].slots[first.unit]) as object), whipped: [{ fromTick: first.tick - Math.round(whole / 3), phase: first.phase, part: first.root.part }] };
    expect(strays(first.unit, first.tick, early)).toEqual([`${first.root.part} at tick ${first.tick}`]);
  });

  it('is taken by a set-back, in the escape\'s slot and in the room\'s at once, in the hall and in the log run; and is written by the cues alone: with the cues off no slot bears the key at any tick', () => {
    const off = makeWorld(withoutEventCues(sources), systems);
    const ranOff = again(off, seed, walked.inputs);
    for (const state of ranOff.states) expect(JSON.stringify(state.slots).includes('"whipped":'), `tick ${state.tick}`).toBe(false);
    // A set-back asked for while a root rattles from its whip, in each of the two rooms.
    for (const unit of ROOMS) {
      const w = whips.find((one) => one.unit === unit)!;
      const when = w.tick + 20;
      const asked: boolean[] = [];
      const tester: System = { name: 'the test', make: () => 0, step: (slot, tick) => { if (tick.tick === when) asked.push(tick.setBack('the test')); return slot; } };
      const set = makeWorld(sources, [...systems, tester]);
      const went = again(set, seed, walked.inputs.slice(0, when + 5));
      expect(asked, unit).toEqual([true]);
      const [before, after] = [went.states[when - 1], went.states[when]];
      expect(escapeOf(before).whipped, unit).toEqual({ tick: w.tick, unit, part: w.root.part, phase: w.phase });
      expect(whipsOf(before.slots[unit]).length, unit).toBeGreaterThan(0);
      for (const state of went.states.slice(when)) expect(JSON.stringify(state.slots).includes('"whipped":'), `${unit}, tick ${state.tick}`).toBe(false);
      // The root stands at its place again at once: where it stands with no mark in the slot.
      expect(modelsOf(unit, after, set).get(w.root.part), unit).toEqual(modelsOf(unit, went.states[w.tick], set, rattleOff(went.states[w.tick].slots[unit])).get(w.root.part));
      // Red: the same slot left as it was still bears its marks.
      expect(whipsOf(before.slots[unit]).length, unit).toBeGreaterThan(0);
      expect(whipsOf(rattleOff(before.slots[unit])), unit).toEqual([]);
      expect(rattlesOf(rattleOff(before.slots[unit])), unit).toEqual([]);
    }
  });

  it('THE WHIP WRITES ONE KEY, and THE VIEW: the world with the whip is the world whose escape never marks a root, at every tick but for the key `whipped` alone, in the slots, in the walker and in the events; and the walker with the cues on is the walker with the cues off, tick for tick, to the last bit', () => {
    const markless = makeWorld(sources, withSystem(systems, UNIT, (s) => ({ ...s, step: (slot: unknown, tick: TickContext) => withWhipped((s as System<EscapeSlot>).step(slot as EscapeSlot, tick), undefined) })));
    const off = makeWorld(withoutEventCues(sources), systems);
    const [ranMarkless, ranOff] = [again(markless, seed, walked.inputs), again(off, seed, walked.inputs)];
    let withKey = 0;
    for (let i = 0; i < walked.states.length; i += 1) {
      const text = JSON.stringify(ranMarkless.states[i].slots);
      expect(text.includes('"whipped":'), `tick ${i}`).toBe(false);
      expect(slotsBut(walked.states[i], ['whipped']), `tick ${i}`).toBe(text);
      expect(JSON.stringify(walked.states[i].walker), `tick ${i}`).toBe(JSON.stringify(ranMarkless.states[i].walker));
      expect(viewFault(walked.states[i], ranOff.states[i]), `tick ${i}`).toBeNull();
      if (JSON.stringify(walked.states[i].slots).includes('"whipped":')) withKey += 1;
    }
    expect(withKey).toBeGreaterThan(whole);
    expect(JSON.stringify(walked.events)).toBe(JSON.stringify(ranMarkless.events));
    // Red: a slot in which the whip had written a second key is found by the same holding, and a walker moved by a hair is found by the view's.
    const t = whips[0].tick + 1;
    const second: WorldState = { ...walked.states[t], slots: { ...walked.states[t].slots, [whips[0].unit]: { ...(walked.states[t].slots[whips[0].unit] as object), swung: 1 } } };
    expect(slotsBut(second, ['whipped'])).not.toBe(JSON.stringify(ranMarkless.states[t].slots));
    const head = walked.states[t].walker.head;
    const moved: WorldState = { ...walked.states[t], walker: { ...walked.states[t].walker, head: { ...head, p: [head.p[0] + 0.001, head.p[1], head.p[2]] } } };
    expect(viewFault(moved, ranOff.states[t])).toContain('head');
  });
});
