// The escape's water after a set-back (the deputy's note n3814 of Dec 10, 2026, 6:19 PM MT, on the lead's word
// "In doubt, build the simplest thing that plays and move on"): a person whose keys stop and go is set back by the
// water of every room when he holds them a quarter of the time, and a set-back gave his next try the same water,
// so he never got out (far's measure of 6:17 PM MT, records/n3806/pace.md of agent/scenes-far-report). After each
// set-back in a room the water of the next try in that room rises slower, by `units.escape.build.setBackRiseShare`
// a set-back, and no slower than `units.escape.build.setBackRiseLeastShare` of the room's own rise. The first try
// is as it was. This case holds: with keys held a quarter and a third of the time he is out of every room by his
// third try; and a copy that gives every try the room's own rise, as it was, is caught.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Shape, System, World, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { bottomOf, topOf } from '../../walk/geometry.ts';
import { moveToward } from '../../walk/drive.ts';
import { systems } from '../systems.ts';
import { slotAt } from '../logrun/blockout.ts';
import { system as logs, UNIT as LOGRUN } from '../logrun/system.ts';
import { alongOf, mechanism, pointAlong, roomsOf, system, UNIT, wayOut, type EscapeSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const hz = sources.config.clock.tickHz;
const times = sources.config.walk.build.escapeWaterStandingTimes;
const body = sources.config.walk.bodyWidthM;
const way = wayOut(sources);
const rooms = roomsOf(world);
const build = (sources.config.units as unknown as Record<string, { build: { setBackRiseShare?: number; setBackRiseLeastShare?: number } }>)[UNIT].build;

/** A state of the walk with the walker put at a point in a state of the table, the idol in his hand, the unit's slot as it is made at once. */
function stateAt(id: string, p: readonly number[], w: World): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  return { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...p] }, feet: [...p], table: { ...base.walker.table, at: id, tools } }, slots: { ...base.slots, [UNIT]: slotAt(mechanism, w, seed, id) } } as unknown as WorldState;
}

// The lane beside the log run's dead logs, on the side of the gap (addendum 008, rule 12), read as ./escape.test.ts reads it.
type Box = Extract<Shape, { kind: 'box' }>;
const hung = (logs.moving?.(makeState(world, seed, UNIT).slots[LOGRUN] as never, 0, world)?.shapes ?? []).filter((m) => m.solid).map((m) => m.shape).filter((x): x is Box => x.kind === 'box');
const [zNear, zFar] = [Math.max(...hung.map((x) => x.centre[2] + x.size[2] / 2)), Math.min(...hung.map((x) => x.centre[2] - x.size[2] / 2))];
const clear = body / 2 + body / 20;
const leftFaces = world.ground.solids.map((x) => x.shape).filter((x): x is Box => x.kind === 'box' && x.centre[0] < 0 && x.centre[2] - x.size[2] / 2 < zNear && x.centre[2] + x.size[2] / 2 > zFar - (zNear - zFar) / 2 && topOf(x) > 0 && bottomOf(x) < sources.config.walk.eyeHeightM).map((x) => x.centre[0] + x.size[0] / 2);
const laneX = Math.max(...leftFaces) + clear;
const lane = [[laneX, 0, zFar - (zNear - zFar) / 4], [laneX, 0, zNear + clear]];
const laneRoom = rooms.find((room) => alongOf(way, room.point) < alongOf(way, [0, 0, zFar]) && room.endM > alongOf(way, [0, 0, zNear]));

/** The most tries a person whose keys stop and go may need in a room. */
const TRIES = 3;
/** The tick of his keys: whole for `on` ticks of every `period`, none held in the others. A second. */
const PERIOD = Math.round(hz);

/**
 * A person who goes a room of the way out from the point a set-back puts him back to, in the state it puts him
 * back to, the room's water as it is made at once: he walks the layout's way out to a body's width before the end
 * of the room's stretch, his keys whole for `on` ticks of every `PERIOD` and none held in the others, the count
 * his own from the start of a try. A set-back starts his next try from the state the walk gives him. For each
 * try the ticks it took, and whether it ended in a set-back.
 */
function goes(sys: System<EscapeSlot>, room: (typeof rooms)[number], on: number): { ticks: number; setBack: boolean; through: boolean }[] {
  const w = sys === system ? world : makeWorld(sources, systems.map((s) => (s.name === UNIT ? (sys as System) : s)));
  const still = stillInputs(w);
  const [from, to] = [alongOf(way, room.point), room.endM - body];
  const stops = [...way.filter((p) => alongOf(way, p) > from + 1e-9 && alongOf(way, p) < to - 1e-9), ...(room === laneRoom ? lane : []), pointAlong(way, to)];
  let state = stateAt(room.back, room.point, w);
  const tries: { ticks: number; setBack: boolean; through: boolean }[] = [];
  for (let t = 0; t < TRIES; t += 1) {
    // Every try has the time a standing walker has at the slowest rise there is, and his keys' share of it over again.
    const bound = Math.ceil((8 * times * room.seconds * hz * PERIOD) / on);
    let [n, at, setBack] = [0, 0, false];
    while (n < bound && at < stops.length && !setBack) {
      const stop = stops[at];
      if (Math.hypot(state.walker.feet[0] - stop[0], state.walker.feet[2] - stop[2]) <= 1e-6) { at += 1; continue; }
      const stepped = stepState(w, state, { ...still, move: n % PERIOD < on ? moveToward(w, state, still, [stop[0], stop[2]]) : still.move });
      state = stepped.state;
      n += 1;
      setBack = stepped.events.some((e) => e.kind === 'setBack');
    }
    tries.push({ ticks: n, setBack, through: !setBack && at >= stops.length });
    if (!setBack) break;
  }
  return tries;
}

/** What is wrong with a person whose keys are held `on` ticks of a second: he is not through a room by his last try. */
function stopGoFaults(sys: System<EscapeSlot>, on: number): string[] {
  const faults: string[] = [];
  for (const room of rooms) {
    const tries = goes(sys, room, on);
    if (!tries[tries.length - 1].through) faults.push(`${room.id}: with his keys held ${on} ticks of ${PERIOD} he is not through by try ${TRIES} (${tries.map((t) => `${t.setBack ? 'set back' : 'stopped'} after ${t.ticks} ticks`).join(', ')})`);
  }
  return faults;
}

/** The rise of the room's water after each of `count` set-backs of a walker who stands on the room's point. */
function risesAfter(room: (typeof rooms)[number], count: number): number[] {
  const still = stillInputs(world);
  let state = stateAt(room.back, room.point, world);
  const out: number[] = [];
  for (let k = 0; k < count; k += 1) {
    let setBack = false;
    for (let n = 0; n < 64 * times * room.seconds * hz && !setBack; n += 1) {
      const stepped = stepState(world, state, still);
      state = stepped.state;
      setBack = stepped.events.some((e) => e.kind === 'setBack');
    }
    if (!setBack) break;
    out.push(slotOf<EscapeSlot>(state, UNIT).riseMps);
  }
  return out;
}

describe('the escape\'s water after a set-back (the deputy\'s note n3814 of Dec 10, 2026, 6:19 PM MT)', () => {
  it('has its two numbers in the config: a share of the rise for each set-back, and the least share of the room\'s own rise', () => {
    expect(build.setBackRiseShare).toBeGreaterThan(0);
    expect(build.setBackRiseShare).toBeLessThan(1);
    expect(build.setBackRiseLeastShare).toBeGreaterThan(0);
    expect(build.setBackRiseLeastShare).toBeLessThan(1);
  });
  it('leaves the first try as it was: a room made at once has the room\'s own rise', () => {
    expect(rooms.length).toBeGreaterThan(0);
    for (const room of rooms) expect(slotOf<EscapeSlot>(stateAt(room.back, room.point, world), UNIT).riseMps, room.id).toBe(room.riseMps);
  });
  it('rises slower after each set-back in a room, by the config\'s share a set-back, and no slower than the config\'s least share of the room\'s own rise', { timeout: 600000 }, () => {
    const [share, least] = [build.setBackRiseShare ?? NaN, build.setBackRiseLeastShare ?? NaN];
    const count = Math.ceil(Math.log(least) / Math.log(share)) + 2;
    for (const room of rooms) {
      const got = risesAfter(room, count);
      expect(got.length, room.id).toBe(count);
      got.forEach((rise, k) => expect(rise, `${room.id}, after set-back ${k + 1}`).toBeCloseTo(room.riseMps * Math.max(least, share ** (k + 1)), 12));
      expect(got[got.length - 1], room.id).toBeCloseTo(room.riseMps * least, 12);
    }
  });
  it('sets back a person who holds his keys a quarter of the time at his first try in every room, and has him through by his third', { timeout: 600000 }, () => {
    const on = Math.round(PERIOD / 4);
    for (const room of rooms) expect(goes(system, room, on)[0].setBack, room.id).toBe(true);
    expect(stopGoFaults(system, on)).toEqual([]);
  });
  it('has a person who holds his keys a third of the time through every room by his third try', { timeout: 600000 }, () => {
    expect(stopGoFaults(system, Math.round(PERIOD / 3))).toEqual([]);
  });
  it('fails on a broken copy: a water that every try finds at the room\'s own rise, as it was before the note', { timeout: 600000 }, () => {
    const asItWas: System<EscapeSlot> = { ...system, putBack: (slot, back) => { const next = system.putBack!(slot, back); const room = rooms[next.water]; return room ? { ...next, riseMps: room.riseMps } : next; } };
    const faults = stopGoFaults(asItWas, Math.round(PERIOD / 4));
    expect(faults.length).toBe(rooms.length);
    for (const room of rooms) expect(faults.some((fault) => fault.startsWith(`${room.id}: `)), room.id).toBe(true);
  });
});
