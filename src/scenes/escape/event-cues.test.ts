// The escape's three cues at events of its own (the lead's orders EC-1, EC-2 and EC-3 of Dec 14, 2026): in each
// run inside the temple one shudder (E11), then one fall of small debris (E09), then, only in a room whose made
// parts hold roots overhead, one whip of roots (E10). None at the tick a run begins; each at a tick of its own
// from the seeded stream and from the numbers of `units.escape.build.eventCues`; no two of the five cues of the
// walk's row of what falls in one tick; the shudder with no place, the debris beside the way and never on the
// walker, inside the temple and in no solid, the roots at an overhead root of their own room; nothing for a room
// he has left; and the walker's view the same with the cues on and off, tick for tick, on the same inputs.
// These are the quick cases, on a plain walk from the altar; ./event-cues-take.test.ts plays the performer's whole
// take, and ./shudder.test.ts holds what rattles. Each test also shows a broken copy of what it guards failing.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../build/page-cut.ts';
import { readRawConfig } from '../../core/config-facts.ts';
import { Stream } from '../../core/random.ts';
import type { System, TickContext, Vec3, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { makeState, makeWorld } from '../../walk/state.ts';
import { allActs, allMechanisms, allStates } from '../../walk/table.ts';
import { slotAt } from '../logrun/blockout.ts';
import { bake as hallBake } from '../roots/dressing.ts';
import { configPaths as heartPaths } from '../heart/config-paths.ts';
import { configPaths as logRunPaths } from '../logrun/config-paths.ts';
import { configPaths as hallPaths } from '../roots/config-paths.ts';
import { systems } from '../systems.ts';
import { configPaths as escapePaths } from './config-paths.ts';
import { again, cueFaults, cueLog, countsOf, debrisFaults, eventsBut, insideTemple, PRESET, restOf, rootsOverhead, viewFault, walkOut, withBlock, withNumbers, withoutEventCues, withSystem, type Box, type Walked } from './event-cues-checks.ts';
import { eventCuesOf, type EventCues } from './shudder.ts';
import { debrisPlace, eventCueIds, eventCuesNext, fallCues, mechanism, owedBy, roomAt, roomsOf, rootsPlace, runActs, system, templeEndM, UNIT, withEventCues, type EscapeSlot, type OwedCue } from './system.ts';
import { alongOf, pointAlong, wayOut } from './way.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const hz = sources.config.clock.tickHz;
const body = sources.config.walk.bodyWidthM;
const way = wayOut(sources);
const rooms = roomsOf(world);
const numbers = eventCuesOf(sources)!;
const ids = eventCueIds(world);
const three = Object.values(ids);
const BLOCK = `units.${UNIT}.build.eventCues`;
const NUMBERS: (keyof EventCues)[] = ['shudderLeastSeconds', 'shudderMostSeconds', 'debrisLeastSeconds', 'debrisMostSeconds', 'rootsLeastSeconds', 'rootsMostSeconds', 'debrisAheadM', 'debrisOverM', 'debrisBesideM', 'rattleSeconds', 'rattleM', 'rattleHz'];

/** The faults of the block's keys in a config: each number a number with its note beside it, and the block's own note. */
function keyFaults(config: unknown): string[] {
  const block = ((config as { units?: Record<string, { build?: { eventCues?: Record<string, unknown> } }> }).units ?? {})[UNIT]?.build?.eventCues;
  if (!block) return [`the config has no ${BLOCK}`];
  const out: string[] = [];
  if (typeof block.note !== 'string' || block.note.length < 40) out.push(`${BLOCK}.note says too little`);
  for (const key of NUMBERS) {
    if (typeof block[key] !== 'number') out.push(`${BLOCK}.${key} is no number`);
    if (typeof block[`${key}Note`] !== 'string' || (block[`${key}Note`] as string).length < 20) out.push(`${BLOCK}.${key}Note says too little`);
  }
  for (const key of Object.keys(block)) if (key !== 'note' && !NUMBERS.includes(key as keyof EventCues) && !NUMBERS.some((n) => key === `${n}Note`)) out.push(`${BLOCK}.${key} is no key of the cues at events`);
  return out;
}

// The plain walk from the altar, once, with the cues on.
const walked = walkOut(world, seed);
const log = cueLog(world, walked.watch, walked.events);
const roots = (unit: string): Box[] => rootsOverhead(sources, unit);

/** How many ticks of the walk a broken copy is played for: past the last cue of the hall's runs. */
const BROKEN_TICKS = Math.max(...log.begun.filter((b) => rooms[b.owed[0].room].area.unit === hallBake.unit).flatMap((b) => b.owed.map((o) => o.tick))) + 60;

/** The log of the same walk in a world whose escape is a changed copy. */
function logWith(change: (inner: System<EscapeSlot>, slot: EscapeSlot, tick: TickContext) => EscapeSlot): string[] {
  const broken = makeWorld(sources, withSystem(systems, UNIT, (s) => ({ ...s, step: (slot: unknown, tick: TickContext) => change(s as System<EscapeSlot>, slot as EscapeSlot, tick) })));
  // As far as the hall's last whip of roots: the heart, the flooded room and the hall are all in it.
  const went = again(broken, seed, walked.inputs.slice(0, BROKEN_TICKS));
  return cueFaults(broken, cueLog(broken, went.watch, went.events), seed, roots);
}

describe('the numbers of the cues at events', () => {
  it('stand in the escape\'s build in the config, each number with its note, and are read as they stand', () => {
    expect(keyFaults(sources.config)).toEqual([]);
    for (const key of NUMBERS) expect(numbers[key], key).toBe((readRawConfig(ROOT) as { units: Record<string, { build: { eventCues: Record<string, number> } }> }).units[UNIT].build.eventCues[key]);
    for (const of of ['shudder', 'debris', 'roots'] as const) {
      expect(numbers[`${of}LeastSeconds`], of).toBeGreaterThan(0);
      expect(numbers[`${of}MostSeconds`], of).toBeGreaterThanOrEqual(numbers[`${of}LeastSeconds`]);
      // The least wait is a whole tick at least: no cue can fall on the tick before it.
      expect(Math.round(numbers[`${of}LeastSeconds`] * hz), of).toBeGreaterThanOrEqual(1);
    }
    // Beside the way by more than half a body's width, so that the debris never lies over the walker on the way's line.
    expect(numbers.debrisBesideM).toBeGreaterThan(body / 2);
    expect(numbers.debrisBesideM).toBeGreaterThanOrEqual(body);
  });

  it('fail on a broken copy: a config without the block, one without a number, one without a note, one with a key that is none of them, and a least wait over the most', () => {
    expect(keyFaults(withoutEventCues(sources).config)).not.toEqual([]);
    expect(eventCuesOf(withoutEventCues(sources))).toBeUndefined();
    expect(keyFaults(withBlock(sources, ({ rattleM: _out, ...rest }) => rest).config).join(' ')).toMatch(/rattleM is no number/);
    expect(() => eventCuesOf(withBlock(sources, ({ rattleM: _out, ...rest }) => rest))).toThrow(/eventCues\.rattleM is no number/);
    expect(keyFaults(withBlock(sources, ({ debrisBesideMNote: _out, ...rest }) => rest).config).join(' ')).toMatch(/debrisBesideMNote says too little/);
    expect(keyFaults(withBlock(sources, (block) => ({ ...block, shakeTheViewDeg: 2 })).config).join(' ')).toMatch(/shakeTheViewDeg is no key/);
    expect(() => eventCuesOf(withNumbers(sources, { shudderLeastSeconds: 3, shudderMostSeconds: 2 }))).toThrow(/shudderLeastSeconds is to be above zero and no more than shudderMostSeconds/);
    expect(() => eventCuesOf(withNumbers(sources, { debrisLeastSeconds: 0 }))).toThrow(/debrisLeastSeconds is to be above zero/);
  });

  it('reach the page: they are in the cut the build makes from every folder\'s list, the cues are read from that cut as from the whole config, and each of the four folders that read them names them in its own list', async () => {
    const paths = pathsForFolders(await gatherConfigPaths(ROOT));
    const cut = cutToPaths(readRawConfig(ROOT), paths) as WalkSources['config'];
    expect(keyFaults(cut)).toEqual([]);
    expect(eventCuesOf({ ...sources, config: cut })).toEqual(numbers);
    const carries = (p: string): boolean => p === BLOCK || BLOCK.startsWith(`${p}.`);
    for (const [folder, list] of Object.entries({ escape: escapePaths, heart: heartPaths, roots: hallPaths, logrun: logRunPaths })) {
      expect(list.some(carries), folder).toBe(true);
      // The head height a rattling thing is held over is read from the eyes' height and the body's width.
      for (const key of ['walk.eyeHeightM', 'walk.bodyWidthM', 'clock.tickHz']) expect(list, `${folder}: ${key}`).toContain(key);
    }
    // A broken copy: the lists without every path that carries the block leave a page with the cues off.
    const without = cutToPaths(readRawConfig(ROOT), paths.filter((p) => !carries(p))) as WalkSources['config'];
    expect(keyFaults(without)).not.toEqual([]);
  });
});

describe('the five cues of what falls', () => {
  it('are the cues of the walk\'s one row that leaves its cues to the escape\'s system at its own events: the two of a block that lands and the three at events, each named in the sound list, and a table that leaves one of them to the walk is caught', () => {
    const left = allMechanisms(world.table).filter((m) => m.cuesAtEvents);
    expect(left.length).toBe(1);
    const five = [...Object.values(fallCues(world)), ...three];
    expect(new Set(five).size).toBe(5);
    expect([...(left[0].cues ?? [])].sort()).toEqual([...five].sort());
    for (const id of five) expect(sources.cues.some((c) => c.id === id), id).toBe(true);
    expect(sources.cues.find((c) => c.id === ids.shudder)?.name).toBe('Shudder');
    expect(sources.cues.find((c) => c.id === ids.debris)?.name).toBe('Small debris patters down');
    expect(sources.cues.find((c) => c.id === ids.roots)?.name).toBe('Roots whip and snap overhead');
    // A broken copy: the sound list without the shudder. The walk's table says so itself, and so does the escape, which gives nothing in its place.
    const without = { ...sources, cues: sources.cues.filter((c) => c.id !== ids.shudder) };
    expect(() => makeWorld(without, systems)).toThrow(/"Shudder" is no cue of the sound list/);
    expect(() => eventCueIds({ sources: without, table: world.table })).toThrow(/no cue named "Shudder"/);
  });

  it('go with the runs inside the temple: the acts that set off that row and lead into a room, two for each room but the first', () => {
    const acts = allActs(world.table);
    const runs = runActs(world);
    expect(runs.length).toBe(7);
    for (const id of runs) expect(roomAt(world, acts.find((r) => r.id === id)!.to), id).toBeGreaterThanOrEqual(0);
    // Every room of the escape has a run into it.
    expect([...new Set(runs.map((id) => roomAt(world, acts.find((r) => r.id === id)!.to)))].sort()).toEqual(rooms.map((_r, i) => i));
  });
});

describe('the cues at events on a walk from the altar toward the round door', () => {
  it('each run gives one shudder, then one fall of small debris, then one whip of roots where the room holds roots overhead and none where it holds none; none at the tick the run begins; every wait within its least and most; no two of the five in one tick; the shudder with no place, the debris beside the way, a body\'s width from his feet, in no solid and inside the temple, the roots in an overhead root\'s box of their own room', () => {
    expect(cueFaults(world, log, seed, roots)).toEqual([]);
    // Every run inside the temple began, each of them paid what it owed, and nothing due went without its cue.
    expect([...new Set(log.begun.map((b) => b.run))].sort()).toEqual([...runActs(world)].sort());
    expect(log.notGiven).toEqual([]);
    const owed = log.begun.flatMap((b) => b.owed);
    const paid = log.given.filter((g) => g.owed !== undefined);
    expect(paid.length + log.dropped.length).toBe(owed.length);
    const counts = countsOf(log);
    expect(counts.shudder).toBe(owed.filter((o) => o.cue === 'shudder').length - log.dropped.filter((l) => l.owed.cue === 'shudder').length);
    expect(counts.debris).toBe(owed.filter((o) => o.cue === 'debris').length - log.dropped.filter((l) => l.owed.cue === 'debris').length);
    expect(counts.roots).toBe(owed.filter((o) => o.cue === 'roots').length - log.dropped.filter((l) => l.owed.cue === 'roots').length);
    expect(counts.shudder).toBeGreaterThanOrEqual(7);
    expect(counts.roots).toBeGreaterThanOrEqual(4);
    // A block of the hall lands in this walk, so the five are all among what is held apart.
    expect(log.given.filter((g) => g.kind === 'block').length).toBeGreaterThanOrEqual(1);
    // Every cue of the three is given by the escape's system and by no row of the walk.
    for (const e of walked.events) if (e.kind === 'cue' && three.includes(e.cue)) expect(e.from, `tick ${e.tick}`).toBe(UNIT);
  });

  it('the rooms that hold roots overhead are the hall and the log run, by the two bake tables as the test reads them; the heart and the flooded room hold none, their runs owe two cues, and no whip of roots is given while the walker is in them', () => {
    const units = rooms.map((r) => r.area.unit);
    expect(units.filter((u) => roots(u).length > 0).sort()).toEqual([hallBake.unit, 'logrun'].sort());
    expect(roots('heart')).toEqual([]);
    expect(roots('flooded')).toEqual([]);
    const acts = allActs(world.table);
    for (const b of log.begun) {
      const unit = rooms[roomAt(world, acts.find((r) => r.id === b.run)!.to)].area.unit;
      expect(b.owed.length, `${b.run} into ${unit}`).toBe(roots(unit).length > 0 ? 3 : 2);
    }
    for (const g of log.given) if (g.kind === 'roots') expect(['heart', 'flooded'], `tick ${g.tick}`).not.toContain(rooms[roomAt(world, log.stood.get(g.tick)!.at)]?.area.unit);
    // The place the code gives is the test's own: a root's box of the room, and nothing in a room with none.
    for (const [i, room] of rooms.entries()) {
      const p = rootsPlace(world, i, room.point);
      if (roots(room.area.unit).length === 0) expect(p, room.area.unit).toBeNull();
      else expect(roots(room.area.unit).some((box) => [0, 1, 2].every((k) => p![k] >= box.min[k] && p![k] <= box.max[k])), room.area.unit).toBe(true);
    }
  });

  it('the same seed gives the same ticks and the same places, and another seed gives other ticks by the same rules', () => {
    const second = walkOut(world, seed);
    const twice = cueLog(world, second.watch, second.events);
    expect(twice.given).toEqual(log.given);
    expect(twice.begun).toEqual(log.begun);
    const other = walkOut(world, seed + 1);
    const otherLog = cueLog(world, other.watch, other.events);
    expect(cueFaults(world, otherLog, seed + 1, roots)).toEqual([]);
    expect(otherLog.begun.flatMap((b) => b.owed.map((o) => o.tick - b.tick))).not.toEqual(log.begun.flatMap((b) => b.owed.map((o) => o.tick - b.tick)));
    // A broken copy: the other seed's walk held to this seed's stream.
    expect(cueFaults(world, otherLog, seed, roots).join(' ')).toMatch(/not the ones the seed gives/);
  });

  it('fails on a broken copy of the escape: one that gives all three at the tick the run begins; one that gives the debris before the shudder; one that whips roots in a room with none; one that drops the debris on the walker\'s own place; one whose ticks do not follow the seed', () => {
    const fresh = (was: EscapeSlot, now: EscapeSlot): OwedCue[] => (now.owed ?? []).filter((o) => !(was.owed ?? []).some((b) => b.run === o.run && b.cue === o.cue && b.tick === o.tick));
    const over = (feet: readonly number[]): Vec3 => [feet[0], feet[1] + numbers.debrisOverM, feet[2]];
    // All three at once, at the tick the run begins.
    const atOnce = logWith((inner, slot, tick) => {
      const next = inner.step(slot, { ...tick, cue: (id, p) => { if (!three.includes(id)) tick.cue(id, p); } });
      for (const o of fresh(slot, next)) tick.cue(ids[o.cue], o.cue === 'shudder' ? undefined : debrisPlace(world, o.room, tick.walker.feet, o.side) ?? undefined);
      return next;
    });
    expect(atOnce.join(' ')).toMatch(/cues of what falls share the tick/);
    expect(atOnce.join(' ')).toMatch(/no run owed it at that tick/);
    // The debris before the shudder: the two ids changed over.
    const swapped = logWith((inner, slot, tick) => inner.step(slot, { ...tick, cue: (id, p) => tick.cue(id === ids.shudder ? ids.debris : id === ids.debris ? ids.shudder : id, p) }));
    expect(swapped.join(' ')).toMatch(/the small debris has no place/);
    expect(swapped.join(' ')).toMatch(/the shudder is given a place/);
    // Roots in a room that holds none: a whip one tick after each fall of debris.
    let pending: Vec3 | null = null;
    const rootsEverywhere = logWith((inner, slot, tick) => {
      if (pending) { tick.cue(ids.roots, pending); pending = null; }
      return inner.step(slot, { ...tick, cue: (id, p) => { tick.cue(id, p); if (id === ids.debris && roots(rooms[roomAt(world, tick.table().at)]?.area.unit ?? '').length === 0) pending = over(tick.walker.feet); } });
    });
    expect(rootsEverywhere.join(' ')).toMatch(/the roots overhead are given in a room that holds none \((heart|flooded)\)/);
    // The debris over the walker's own place.
    const onWalker = logWith((inner, slot, tick) => inner.step(slot, { ...tick, cue: (id, p) => tick.cue(id, id === ids.debris ? over(tick.walker.feet) : p) }));
    expect(onWalker.join(' ')).toMatch(/m from the walker's feet, under a body's width/);
    expect(onWalker.join(' ')).toMatch(/m off the way's line, under the/);
    // Ticks from another stream than the seed's stream of the run's tick.
    const otherStream = logWith((inner, slot, tick) => inner.step(slot, { ...tick, stream: (part?: string) => tick.stream(`another/${part ?? ''}`) }));
    expect(otherStream.join(' ')).toMatch(/not the ones the seed gives/);
    // And each of them late by half a second, with free ticks before it.
    const queue: { id: string; p?: Vec3; at: number }[] = [];
    const late = logWith((inner, slot, tick) => {
      const next = inner.step(slot, { ...tick, cue: (id, p) => { if (three.includes(id)) queue.push({ id, p, at: tick.tick + 30 }); else tick.cue(id, p); } });
      while (queue.length > 0 && queue[0].at <= tick.tick) { const due = queue.shift()!; tick.cue(due.id, due.p); }
      return next;
    });
    expect(late.join(' ')).toMatch(/no run owed it at that tick/);
  });
});

describe('what a run owes', () => {
  const acts = allActs(world.table);
  const row = (id: string) => acts.find((r) => r.id === id)!;
  const stream = (tick: number, run: string): Stream => new Stream(seed, `${UNIT}/tick/${tick}/cues at events/${run}`);

  it('is drawn in one order whatever the room: the three waits, the side, the rattle\'s number; so the same run at the same tick owes the same, and at another tick or under another seed something else', () => {
    for (const run of runActs(world)) {
      const owed = owedBy(world, row(run), 1000, stream(1000, run));
      expect(owedBy(world, row(run), 1000, stream(1000, run)), run).toEqual(owed);
      const draws = stream(1000, run);
      const waits = (['shudder', 'debris', 'roots'] as const).map((of) => Math.max(1, Math.round(draws.range(numbers[`${of}LeastSeconds`], numbers[`${of}MostSeconds`]) * hz)));
      expect(owed.map((o) => o.tick), run).toEqual([1000 + waits[0], 1000 + waits[0] + waits[1], 1000 + waits[0] + waits[1] + waits[2]].slice(0, owed.length));
      for (const o of owed) { expect([1, -1]).toContain(o.side); expect(o.run).toBe(run); expect(o.tick).toBeGreaterThan(1000); }
      expect(owedBy(world, row(run), 1001, stream(1001, run)).map((o) => o.tick - 1001), run).not.toEqual(owed.map((o) => o.tick - 1000));
    }
    // With the cues off a run owes nothing.
    const off = makeWorld(withoutEventCues(sources), systems);
    for (const run of runActs(off)) expect(owedBy(off, row(run), 1000, stream(1000, run)), run).toEqual([]);
  });

  it('is nothing in a slot made at once: at every state of the table, at every preset of a room, no cue is owed and no shudder is marked', () => {
    for (const state of allStates(world.table)) {
      const slot = slotAt(mechanism, world, seed, state.id);
      expect(slot.owed, state.id).toBeUndefined();
      expect(slot.shook, state.id).toBeUndefined();
    }
    const made = makeState(world, seed, PRESET);
    expect((made.slots[UNIT] as EscapeSlot).owed).toBeUndefined();
    expect((made.slots[UNIT] as EscapeSlot).shook).toBeUndefined();
    for (const unit of ['heart', 'flooded', 'roots', 'logrun']) expect((made.slots[unit] as { rattle?: unknown } | undefined)?.rattle, unit).toBeUndefined();
  });
});

describe('no cue for a room he has left, and none after a set-back', () => {
  const acts = allActs(world.table);
  const row = (id: string) => acts.find((r) => r.id === id)!;
  const streamAt = (tick: number) => (part?: string): Stream => new Stream(seed, `${UNIT}/tick/${tick}/${part ?? ''}`);
  const at = (id: string): EscapeSlot => slotAt(mechanism, world, seed, id);
  /** The run into a room, the first of the table's. */
  const runInto = (room: number): string => runActs(world).find((id) => roomAt(world, row(id).to) === room)!;
  /** What the first run into a room owes from a tick. */
  const owes = (room: number, tick: number): OwedCue[] => owedBy(world, row(runInto(room)), tick, streamAt(tick)(`cues at events/${runInto(room)}`));
  const next = (slot: EscapeSlot, taken: string[], tick: number, feet: readonly number[], landed = false) => eventCuesNext(slot, taken.map(row), { tick, world, walker: { feet }, stream: streamAt(tick) }, landed);

  it('drops what an earlier room\'s runs still owe when a run of another room begins, and when the escape\'s state is in no room (past the round door): nothing of it is given, and the new run owes its own from that tick', () => {
    for (let k = 0; k + 1 < rooms.length; k += 1) {
      const earlier = owes(k, 100);
      expect(earlier.length, rooms[k].area.unit).toBeGreaterThanOrEqual(2);
      // He is in the next room, by the run that leads into it, a tick before anything of the earlier room is due.
      const tick = earlier[0].tick - 1;
      const got = next(withEventCues(at(rooms[k + 1].rising[0]), earlier, undefined), [runInto(k + 1)], tick, rooms[k + 1].point);
      expect(got.dropped, rooms[k].area.unit).toEqual(earlier);
      expect(got.give).toEqual([]);
      expect(got.slot.owed).toEqual(owes(k + 1, tick));
      for (const o of got.slot.owed!) { expect(o.room).toBe(k + 1); expect(o.tick).toBeGreaterThan(tick); }
      // Later, with every cue of the earlier room long due, still none of them is given.
      const late = next(withEventCues(at(rooms[k + 1].rising[0]), earlier, undefined), [], earlier[earlier.length - 1].tick + 5, rooms[k + 1].point);
      expect(late.dropped).toEqual(earlier);
      expect(late.give).toEqual([]);
      expect(late.slot.owed).toBeUndefined();
    }
    // Past the round door: every state of the table that is in no room of the escape.
    const last = rooms.length - 1;
    const outside = allStates(world.table).map((s) => s.id).filter((id) => roomAt(world, id) < 0);
    expect(outside.length).toBeGreaterThan(0);
    for (const id of outside) {
      const owed = owes(last, 100);
      const got = next(withEventCues(at(id), owed, undefined), [], owed[0].tick, pointAlong(way, templeEndM(world) + 1));
      expect(got.dropped, id).toEqual(owed);
      expect(got.give, id).toEqual([]);
      expect(got.slot.owed, id).toBeUndefined();
    }
    // The room he is in keeps what it owes, and pays it at its tick.
    const owed = owes(last, 100);
    const kept = next(withEventCues(at(rooms[last].rising[0]), owed, undefined), [], owed[0].tick - 1, rooms[last].point);
    expect(kept.dropped).toEqual([]);
    expect(kept.slot.owed).toEqual(owed);
    const paid = next(kept.slot, [], owed[0].tick, rooms[last].point);
    expect(paid.give.map((g) => g.cue)).toEqual([ids.shudder]);
    expect(paid.give[0].p).toBeUndefined();
    expect(paid.slot.owed).toEqual(owed.slice(1));
    expect(paid.slot.shook).toEqual({ tick: owed[0].tick, unit: rooms[last].area.unit, phase: owed[0].phase });
  });

  it('gives one cue in a tick and none in a tick a block lands in: a cue whose tick is taken is given at the next free tick, the one owed longer first', () => {
    const last = rooms.length - 1;
    const slot = at(rooms[last].rising[0]);
    const [first, second] = [owes(last, 100), owes(last, 100).map((o) => ({ ...o, run: `${o.run} again` }))];
    const both = withEventCues(slot, [...first, ...second], undefined);
    const tick = first[0].tick;
    // A block lands in the tick: nothing is given, and nothing is lost.
    const landed = next(both, [], tick, rooms[last].point, true);
    expect(landed.give).toEqual([]);
    expect(landed.slot.owed).toEqual([...first, ...second]);
    // The next tick is free: one of the two shudders, the first owed; the other a tick later.
    const one = next(landed.slot, [], tick + 1, rooms[last].point);
    expect(one.give.map((g) => g.owed)).toEqual([first[0]]);
    const two = next(one.slot, [], tick + 2, rooms[last].point);
    expect(two.give.map((g) => g.owed)).toEqual([second[0]]);
    expect(two.slot.owed!.length).toBe(first.length + second.length - 2);
  });

  it('a set-back drops what is owed and takes the shudder\'s mark away, in the escape\'s slot and in the room\'s; nothing of the three is given until the run is taken again, and that run owes its own; in the walk no cue is ever given for a room the walker has left', () => {
    // The walk itself: the water of the log run gets the plain walker once, and nothing is given for a room left.
    expect(log.setBacks.length).toBeGreaterThanOrEqual(1);
    for (const g of log.given) if (g.owed) expect(g.owed.room, `tick ${g.tick}`).toBe(roomAt(world, log.stood.get(g.tick)!.at));
    for (const state of walked.states) for (const o of (state.slots[UNIT] as EscapeSlot).owed ?? []) expect(o.room, `tick ${state.tick}`).toBe(roomAt(world, (state.slots[UNIT] as EscapeSlot).at));
    // A set-back asked for in the middle of a run, between its shudder and its debris, in the hall and in the log run.
    for (const unit of [hallBake.unit, 'logrun']) {
      const begun = log.begun.find((b) => rooms[b.owed[0].room].area.unit === unit)!;
      const when = begun.owed[0].tick + 20;
      const asked: boolean[] = [];
      const tester: System = { name: 'the test', make: () => 0, step: (slot, tick) => { if (tick.tick === when) asked.push(tick.setBack('the test')); return slot; } };
      const set = makeWorld(sources, [...systems, tester]);
      const went = again(set, seed, walked.inputs.slice(0, when + 600));
      expect(asked, unit).toEqual([true]);
      const [before, after] = [went.states[when - 1], went.states[when]];
      expect(((before.slots[UNIT] as EscapeSlot).owed ?? []).length, unit).toBeGreaterThan(0);
      expect((before.slots[UNIT] as EscapeSlot).shook, unit).toBeDefined();
      expect((before.slots[unit] as { rattle?: unknown }).rattle, unit).toBeDefined();
      expect((after.slots[UNIT] as EscapeSlot).owed, unit).toBeUndefined();
      expect((after.slots[UNIT] as EscapeSlot).shook, unit).toBeUndefined();
      expect((after.slots[unit] as { rattle?: unknown }).rattle, unit).toBeUndefined();
      const setLog = cueLog(set, went.watch, went.events);
      expect(setLog.dropped.filter((l) => l.tick === when).length, unit).toBe(((before.slots[UNIT] as EscapeSlot).owed ?? []).length);
      expect(cueFaults(set, setLog, seed, roots), unit).toEqual([]);
      const againBegun = setLog.begun.filter((b) => b.tick > when);
      expect(againBegun.length, unit).toBeGreaterThanOrEqual(1);
      // Between the set-back and the run taken again: none of the three. After it: that run's own, each later than its tick.
      for (const g of setLog.given) if (g.kind !== 'block' && g.tick >= when) expect(g.tick, unit).toBeGreaterThan(againBegun[0].tick);
      expect(setLog.given.filter((g) => g.kind === 'shudder' && g.tick > when).length, unit).toBeGreaterThanOrEqual(1);
    }
    // A broken copy: a set-back that leaves what was owed. The slot put back by the system itself owes nothing; the same slot left as it was still owes.
    const owed = owes(rooms.length - 1, 100);
    const held = withEventCues(at(rooms[rooms.length - 1].rising[0]), owed, { tick: 90, unit: 'logrun', phase: 1 });
    const room = rooms[rooms.length - 1];
    const back = system.putBack!(held, { world, seed, tick: 120, before: walked.states[0], walker: { ...walked.states[0].walker, feet: [...room.point] }, row: { id: room.id, to: room.back, point: room.point }, stream: streamAt(120) } as never);
    expect(back.owed).toBeUndefined();
    expect(back.shook).toBeUndefined();
    expect(held.owed).toEqual(owed);
  });
});

describe('the place of the small debris', () => {
  const sides = [1, -1];
  /** Feet to try in a room: on the way's line and off it to both sides, every half metre of the room's stretch. */
  function feetIn(room: number): Vec3[] {
    const fromM = room === 0 ? 0 : rooms[room - 1].endM;
    const out: Vec3[] = [];
    for (let m = fromM; m <= rooms[room].endM; m += 0.5) {
      const on = pointAlong(way, m);
      const ahead = pointAlong(way, m + 0.01);
      const length = Math.hypot(ahead[0] - on[0], ahead[2] - on[2]) || 1;
      const across = [-(ahead[2] - on[2]) / length, (ahead[0] - on[0]) / length];
      for (const by of [0, 0.3, -0.3, 0.6, -0.6]) out.push([on[0] + across[0] * by, on[1], on[2] + across[1] * by]);
    }
    return out;
  }

  it('lies beside the way and not over it, wherever the walker stands in a room and whichever side the run drew: off the way\'s line by debrisBesideM at least, a body\'s width at least from his feet, in no solid, inside the temple, and never behind him', () => {
    for (const [i, room] of rooms.entries()) {
      let [given, tried] = [0, 0];
      for (const feet of feetIn(i)) for (const side of sides) {
        tried += 1;
        const p = debrisPlace(world, i, feet, side);
        if (!p) continue;
        given += 1;
        expect(debrisFaults(world, p, feet, `${room.area.unit}, feet ${feet.join(', ')}, side ${side}`)).toEqual([]);
      }
      // A place is found for most feet in every room: the rule does not empty a room of its debris.
      expect(given, room.area.unit).toBeGreaterThan(tried / 2);
    }
    // In a wide place on the way's line it is the point debrisAheadM ahead, debrisOverM over the way's floor, debrisBesideM to the side the run drew.
    const hall = rooms.findIndex((r) => r.area.unit === hallBake.unit);
    const feet = pointAlong(way, rooms[hall - 1].endM + 2);
    const ahead = pointAlong(way, rooms[hall - 1].endM + 2 + numbers.debrisAheadM);
    const [left, right] = [debrisPlace(world, hall, feet, 1)!, debrisPlace(world, hall, feet, -1)!];
    for (const p of [left, right]) {
      expect(Math.hypot(p[0] - ahead[0], p[2] - ahead[2])).toBeCloseTo(numbers.debrisBesideM, 9);
      expect(p[1]).toBeCloseTo(ahead[1] + numbers.debrisOverM, 9);
    }
    expect(Math.hypot(left[0] - right[0], left[2] - right[2])).toBeCloseTo(2 * numbers.debrisBesideM, 9);
  });

  it('never lies outside the temple: near the round door it is held back to the last point inside, and where that brings it nearer to the walker than a body\'s width it is not given', () => {
    const last = rooms.length - 1;
    const endM = templeEndM(world);
    let [heldBack, none] = [0, 0];
    for (let back = 0; back <= numbers.debrisAheadM + 1; back += 0.05) for (const side of sides) {
      const feet = pointAlong(way, endM - back);
      const p = debrisPlace(world, last, feet, side);
      if (!p) { none += 1; continue; }
      expect(debrisFaults(world, p, feet, `${back} m before the round door, side ${side}`)).toEqual([]);
      expect(insideTemple(world, p)).toBe(true);
      const gone = alongOf(way, p) - alongOf(way, feet);
      expect(gone).toBeLessThanOrEqual(numbers.debrisAheadM + 1e-6);
      if (back < numbers.debrisAheadM - 1e-6) { heldBack += 1; expect(alongOf(way, p), `${back}`).toBeLessThan(endM); expect(gone, `${back}`).toBeLessThan(numbers.debrisAheadM); }
    }
    expect(heldBack).toBeGreaterThan(0);
    // At the last point inside itself there is no place: the cue is not given, takes no tick and is told as not given.
    expect(debrisPlace(world, last, pointAlong(way, endM), 1)).toBeNull();
    expect(none).toBeGreaterThan(0);
    const owed: OwedCue = { cue: 'debris', run: 'a run', room: last, tick: 500, side: 1, phase: 1 };
    const got = eventCuesNext(withEventCues(slotAt(mechanism, world, seed, rooms[last].rising[0]), [owed], undefined), [], { tick: 500, world, walker: { feet: pointAlong(way, endM) }, stream: () => new Stream(seed, 'none') }, false);
    expect(got.give).toEqual([]);
    expect(got.without).toEqual([owed]);
    expect(got.slot.owed).toBeUndefined();
    // Nearer than a body's width: with the debris a hand's width beside the way, a walker 0.3 m before the last point
    // inside would have it 0.05 m ahead and 0.1 m beside him. It is not given; farther back it is, a body's width off.
    const narrow = makeWorld(withNumbers(sources, { debrisBesideM: 0.1 }), systems);
    expect(debrisPlace(narrow, last, pointAlong(way, endM - 0.3), 1)).toBeNull();
    expect(debrisPlace(narrow, last, pointAlong(way, endM - 0.3), -1)).toBeNull();
    const farther = pointAlong(way, endM - 2);
    const p = debrisPlace(narrow, last, farther, 1)!;
    expect(p).not.toBeNull();
    expect(Math.hypot(p[0] - farther[0], p[2] - farther[2])).toBeGreaterThanOrEqual(body);
    expect(debrisFaults(narrow, p, farther, 'a hand\'s width beside the way')).toEqual([]);
  });

  it('fails on a broken copy: a place not held back at the round door, one over the walker, one over the way\'s line, one in a solid, one behind him', () => {
    const last = rooms.length - 1;
    const endM = templeEndM(world);
    const feet = pointAlong(way, endM - 1);
    const good = debrisPlace(world, last, feet, 1)!;
    expect(debrisFaults(world, good, feet, 'good')).toEqual([]);
    const beyond = pointAlong(way, endM - 1 + numbers.debrisAheadM);
    expect(debrisFaults(world, [beyond[0] + numbers.debrisBesideM, beyond[1] + numbers.debrisOverM, beyond[2]], feet, 'not held back').join(' ')).toMatch(/outside the temple/);
    expect(debrisFaults(world, [feet[0], feet[1] + numbers.debrisOverM, feet[2]], feet, 'over him').join(' ')).toMatch(/from the walker's feet, under a body's width/);
    expect(debrisFaults(world, [good[0] - numbers.debrisBesideM, good[1], good[2]], feet, 'over the way').join(' ')).toMatch(/off the way's line, under the/);
    const solid = world.ground.solids.find((s) => insideTemple(world, s.shape.centre) && Math.abs(s.shape.centre[0]) > 2);
    expect(solid).toBeDefined();
    expect(debrisFaults(world, solid!.shape.centre, feet, 'in stone').join(' ')).toMatch(/lies in a solid/);
    const behind = pointAlong(way, endM - 3);
    expect(debrisFaults(world, [behind[0] + numbers.debrisBesideM, behind[1] + numbers.debrisOverM, behind[2]], feet, 'behind').join(' ')).toMatch(/behind the walker/);
  });
});

describe('the view never answers', () => {
  const off = makeWorld(withoutEventCues(sources), systems);
  let offWalk: Walked | null = null;
  const walkedOff = (): Walked => (offWalk ??= again(off, seed, walked.inputs));

  it('on the same inputs the walker with the cues on is the walker with the cues off, tick for tick: his rig, his heading, his head\'s pose, his feet, the flash; and all else of the world is the same but what the cues write into the slots', () => {
    const without = walkedOff();
    expect(without.states.length).toBe(walked.states.length);
    const faults: string[] = [];
    for (let i = 0; i < walked.states.length && faults.length < 5; i += 1) {
      const fault = viewFault(walked.states[i], without.states[i]);
      if (fault) faults.push(fault);
      if (restOf(walked.states[i]) !== restOf(without.states[i])) faults.push(`tick ${walked.states[i].tick}: the world differs beyond what the cues write`);
    }
    expect(faults).toEqual([]);
    // The world with the cues off gives none of the three, owes none and marks none; the world with them on gives them.
    expect(without.events.filter((e) => e.kind === 'cue' && three.includes(e.cue))).toEqual([]);
    expect(without.watch.begun).toEqual([]);
    for (const state of without.states) expect(JSON.stringify(state.slots)).not.toMatch(/"(owed|shook|rattle)":/);
    expect(walked.events.filter((e) => e.kind === 'cue' && three.includes(e.cue)).length).toBeGreaterThan(0);
    expect(walked.states.some((s) => /"rattle":/.test(JSON.stringify(s.slots)))).toBe(true);
  });

  it('no set-back, no touch and no other event comes of the three: but for the three cues the two worlds give the same events at the same ticks', () => {
    expect(eventsBut(world, walked.events)).toEqual(eventsBut(off, walkedOff().events));
  });

  it('fails on a broken copy: a head tilted at a shudder, a rig moved by a millimetre, a flash begun, and a shudder that lays a solid thing across the way and sets the walker back', () => {
    const shudder = log.given.find((g) => g.kind === 'shudder')!;
    const [on, without] = [walked.states[shudder.tick], walkedOff().states[shudder.tick]];
    expect(on.tick).toBe(shudder.tick);
    expect(viewFault(on, without)).toBeNull();
    const withWalker = (change: (walker: WorldState['walker']) => WorldState['walker']): WorldState => ({ ...on, walker: change(on.walker) });
    const tilt = Math.sin((2 * Math.PI) / 360);
    expect(viewFault(withWalker((w) => ({ ...w, head: { p: w.head.p, q: [tilt, w.head.q[1], w.head.q[2], Math.cos((2 * Math.PI) / 360)] } })), without)).toMatch(/differs with the cues on and off in head/);
    expect(viewFault(withWalker((w) => ({ ...w, rig: { ...w.rig, p: [w.rig.p[0] + 0.001, w.rig.p[1], w.rig.p[2]] } })), without)).toMatch(/in rig/);
    expect(viewFault(withWalker((w) => ({ ...w, rig: { ...w.rig, yawDeg: w.rig.yawDeg + 0.5 } })), without)).toMatch(/in rig/);
    expect(viewFault(withWalker((w) => ({ ...w, flashTicks: w.flashTicks + 1 })), without)).toMatch(/in flashTicks/);
    // A world whose log run lays a solid thing that touches across the way while its things rattle.
    const logRun = rooms.findIndex((r) => r.area.unit === 'logrun');
    const across = pointAlong(way, rooms[logRun - 1].endM + 2);
    const broken = makeWorld(sources, withSystem(systems, 'logrun', (s) => ({
      ...s,
      moving: (slot: unknown, tick: number, w: typeof world) => {
        const moving = s.moving!(slot, tick, w);
        return (slot as { rattle?: unknown[] } | undefined)?.rattle ? { ...moving, shapes: [...moving.shapes, { id: 'a thing fallen into the way', shape: { kind: 'box' as const, centre: [across[0], across[1] + 1, across[2]] as Vec3, size: [6, 2, 0.4] as Vec3, turnYDeg: 0 }, solid: true, touch: true }] } : moving;
      },
    })));
    const went = again(broken, seed, walked.inputs.slice(0, BROKEN_LOG_RUN));
    const faults: string[] = [];
    for (let i = 0; i < went.states.length; i += 1) { const fault = viewFault(went.states[i], walkedOff().states[i]); if (fault) faults.push(fault); }
    expect(faults.length).toBeGreaterThan(0);
    expect(eventsBut(broken, went.events)).not.toEqual(eventsBut(off, walkedOff().events.filter((e) => e.tick <= BROKEN_LOG_RUN)));
  });
});

/** How many ticks of the walk the broken copy of the log run is played for: a second past the end of its first rattle. */
const BROKEN_LOG_RUN = Math.max(...log.begun.filter((b) => rooms[b.owed[0].room].area.unit === 'logrun').slice(0, 2).map((b) => b.owed[0].tick)) + Math.round((numbers.rattleSeconds + 1) * hz);
