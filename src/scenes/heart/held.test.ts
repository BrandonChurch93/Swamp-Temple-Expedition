// The far half (the hall of roots, the flooded room, the side room, the heart), for a person at the desktop who
// holds W and touches no mouse (the deputy's notes n3920 and n3937 of Dec 10, 2026): from every start of the far
// half, at headings 15 degrees apart, he holds W until he stands. Where he comes to stand, one sidestep (A or D,
// held until he is a body's width off or stands) and then W take him a body's width from where he stood: he is
// held nowhere. A walk in which he is set back, or still walks when the longest hold ends, holds him nowhere either.
//
// ONE PLACE IS NAMED, a known gap and no more (named to the deputy Dec 10, 2026, 10:58 PM MT; his note n3937:
// "the case goes in now with the sentence that holds, the place named in it, a second place red"). In the flooded
// room's far right corner, feet [1.564, -2.200, -38.351], he stands in the throat between two solids of the
// layout, "Carved head on the back wall, right (ring)" and "Carved head on the right wall, far (ring half in the
// water)": the throat is 0.385 m wide and his body 0.4 m, so neither sidestep moves him and W presses him in. S
// alone walks him out. The case holds that sentence: there, and nowhere else, S frees him where no sidestep does;
// he is held for good nowhere. A mend of the throat is handed in and lands as a batch of its own (the deputy's
// note n3979); this file stands on main without it, and once the mend is on main the named place goes from here.
//
// By node alone: the desktop's own device and its keys, the walk's own step. Nothing is drawn.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import type { MovingShape, System, World, WorldState } from '../../walk/contract.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { enterPresets, makeState, makeWorld, setBackPresets, stepState } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { UNIT as FLOODED } from '../flooded/system.ts';
import { areaOf, boundsOf } from '../logrun/blockout.ts';
import { UNIT as ROOTS } from '../roots/system.ts';
import { UNIT as SIDEROOM } from '../sideroom/system.ts';
import { UNIT as HEART } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const systems = gatherSystems();
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const body = sources.config.walk.bodyWidthM;
const FAR = [ROOTS, FLOODED, SIDEROOM, HEART];

/** The case's own numbers. The headings lie 15 degrees apart; a person lets a key go when he has not moved for half a second; no key is held longer than 50 s. */
const HEADINGS = 24;
const STILL = Math.round(0.5 / world.tickSeconds);
const MOST = Math.round(50 / world.tickSeconds);
/** The one named place (see the head of this file): its x and z, and how near it a walk's stand counts as that place. */
const NAMED = { at: [1.564, -38.351], withinM: 0.05, unit: FLOODED };

/** The unit of the state a start stands in: a unit's own name, a state's own id, or the state a set-back puts him back to. */
const unitOf = (start: string): string => start.split('.').filter((word) => word !== 'setback')[0];
/** The starts of the far half: each unit's own, every state that is a start by its own id, and every set-back's. */
const STARTS = [...FAR, ...enterPresets(world).map((x) => x.name), ...setBackPresets(world).map((x) => x.name)].filter((name) => FAR.includes(unitOf(name)));

interface Leg { state: WorldState; ticks: number; setBack: boolean; farM: number; stands: boolean }
/** One key held from a state, and no other: until he has stood still half a second, or is set back, or, where `freeM` is given, is that far from `from`. */
function hold(w: World, begin: WorldState, key: string, from: readonly number[], freeM = Infinity): Leg {
  const dev = new DesktopDevice(desktopNumbersOf(w));
  if (begin.walker.grip.main) dev.press(0);
  if (begin.walker.grip.other) dev.press(2);
  dev.key(key, true);
  let state = begin; let still = 0; let ticks = 0; let setBack = false; let farM = 0;
  while (ticks < MOST && still < STILL && farM < freeM && !setBack) {
    const was = state.walker.feet;
    const got = stepState(w, state, dev.take());
    state = got.state; ticks += 1;
    setBack = got.events.some((e) => e.kind === 'setBack');
    const now = state.walker.feet;
    farM = Math.max(farM, Math.hypot(now[0] - from[0], now[2] - from[2]));
    still = Math.hypot(now[0] - was[0], now[2] - was[2]) < 1e-9 ? still + 1 : 0;
  }
  return { state, ticks, setBack, farM, stands: still >= STILL };
}

interface Walk { start: string; yawDeg: number; ticks: number; wentM: number; stands: boolean; setBack: boolean; at: string; place: number[]; freedBy: string | null }
/**
 * W held from a start at a heading. Where he comes to stand: the first sidestep key that frees him (the key until
 * he is a body's width off or stands, then W likewise; a set-back on the way frees him too), or S where neither
 * does, or nothing: held for good.
 */
function walkFrom(w: World, start: string, yawDeg: number): Walk {
  const base = makeState(w, seed, start);
  const turned = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, yawDeg } } } as WorldState;
  const leg = hold(w, turned, 'KeyW', base.walker.feet);
  const place = [...leg.state.walker.feet];
  const walk: Walk = { start, yawDeg, ticks: leg.ticks, wentM: leg.farM, stands: leg.stands && !leg.setBack, setBack: leg.setBack, at: leg.state.walker.table.at, place, freedBy: null };
  if (!walk.stands) return walk;
  const free = (x: Leg): boolean => x.setBack || x.farM >= body;
  for (const key of ['KeyA', 'KeyD']) {
    const aside = hold(w, leg.state, key, place, body);
    if (free(aside) || free(hold(w, aside.state, 'KeyW', place, body))) return { ...walk, freedBy: key };
  }
  return free(hold(w, leg.state, 'KeyS', place, body)) ? { ...walk, freedBy: 'KeyS' } : walk;
}

const headings = (n: number): number[] => Array.from({ length: n }, (_, i) => (i * 360) / n);
const told = (x: Walk): string => `${x.start} at heading ${x.yawDeg}: W ${x.ticks} ticks, ${x.wentM.toFixed(3)} m, to [${x.place.map((v) => v.toFixed(3)).join(', ')}] in ${x.at}; freed by ${x.freedBy ?? 'nothing'}`;
/** The walks in which no sidestep and W freed him where he stood. */
const heldIn = (walks: readonly Walk[]): Walk[] => walks.filter((x) => x.stands && x.freedBy !== 'KeyA' && x.freedBy !== 'KeyD');
const atNamed = (x: Walk): boolean => Math.hypot(x.place[0] - NAMED.at[0], x.place[2] - NAMED.at[1]) <= NAMED.withinM && unitOf(x.at) === NAMED.unit;

/** A copy of the world with solid sides round a start: a box 0.1 m thick on each named side of the plan, 0.01 m clear of his body, handed by the first system that hands moving shapes. */
function penned(start: string, sides: readonly (readonly [number, number])[]): World {
  const p = makeState(world, seed, start).walker.feet;
  const off = body / 2 + 0.01 + 0.05;
  const pen: MovingShape[] = sides.map(([dx, dz], i) => ({ id: `held.pen.${i}`, solid: true, touch: false, shape: { kind: 'box', centre: [p[0] + dx * off, p[1] + 1, p[2] + dz * off], size: [dx === 0 ? 1 : 0.1, 2.4, dz === 0 ? 1 : 0.1], turnYDeg: 0 } }));
  const first = systems.find((s) => s.moving !== undefined)!;
  const with_: System[] = systems.map((s) => (s !== first ? s : { ...s, moving: (slot: unknown, tick: number, w: World) => { const m = first.moving!(slot as never, tick, w); return { ...m, shapes: [...m.shapes, ...pen] }; } }));
  return makeWorld(sources, with_);
}
const SIDES = { xMore: [1, 0], xLess: [-1, 0], zMore: [0, 1], zLess: [0, -1] } as const;

describe('the far half for a person who holds W: held nowhere (notes n3920, n3937)', () => {
  it('has a start in each of its four units, each standing in its unit\'s own area', () => {
    for (const unit of FAR) expect(STARTS, unit).toContain(unit);
    expect(STARTS.length).toBeGreaterThanOrEqual(FAR.length);
    for (const start of STARTS) {
      const b = boundsOf(areaOf(sources, unitOf(start)));
      const p = makeState(world, seed, start).walker.feet;
      expect(p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2], `${start} at [${p.join(', ')}]`).toBe(true);
    }
  });

  it('A and D are the sidestep keys: from a start they move him to opposite sides, across the way W moves him', () => {
    const base = makeState(world, seed, ROOTS);
    const by = (key: string): number[] => { const end = hold(world, base, key, base.walker.feet, body).state.walker.feet; return [end[0] - base.walker.feet[0], end[2] - base.walker.feet[2]]; };
    const [w, a, d] = ['KeyW', 'KeyA', 'KeyD'].map(by);
    const dot = (p: number[], q: number[]): number => (p[0] * q[0] + p[1] * q[1]) / (Math.hypot(p[0], p[1]) * Math.hypot(q[0], q[1]));
    expect(dot(a, d)).toBeCloseTo(-1, 6);
    expect(dot(a, w)).toBeCloseTo(0, 6);
  });

  it('W at 24 headings from every start: where he stands, one sidestep and W free him; at the one named place S does; held for good nowhere', { timeout: 20 * 60 * 1000 }, () => {
    const walks = STARTS.flatMap((start) => headings(HEADINGS).map((yawDeg) => walkFrom(world, start, yawDeg)));
    const held = heldIn(walks);
    console.log(`HELD-FAR ${walks.length} walks from ${STARTS.length} starts (${STARTS.join(', ')}): ${walks.filter((x) => x.stands).length} come to stand, ${walks.filter((x) => x.setBack).length} are set back, ${walks.filter((x) => !x.stands && !x.setBack).length} still walk after ${MOST} ticks; ${held.length} held where no sidestep frees him`);
    for (const x of held) console.log(`HELD-FAR ${told(x)}`);
    expect(walks.length).toBe(STARTS.length * HEADINGS);
    // Held for good: nowhere.
    expect(held.filter((x) => x.freedBy === null).map(told)).toEqual([]);
    // No sidestep frees him: at the named place alone. A second place is red.
    expect(held.filter((x) => !atNamed(x)).map(told)).toEqual([]);
  });

  it('fails on a broken copy: with sides on three sides of a start he is held at the one heading that faces them, S freeing him; with sides all round, at every heading, for good', () => {
    const three = penned(ROOTS, [SIDES.xMore, SIDES.xLess, SIDES.zLess]);
    const heldOfThree = heldIn([0, 90, 180, 270].map((yawDeg) => walkFrom(three, ROOTS, yawDeg)));
    expect(heldOfThree.map((x) => x.freedBy), heldOfThree.map(told).join('; ')).toEqual(['KeyS']);
    expect(heldOfThree.filter((x) => !atNamed(x)).length).toBe(1);
    const round = penned(ROOTS, [SIDES.xMore, SIDES.xLess, SIDES.zLess, SIDES.zMore]);
    const heldOfRound = heldIn([0, 90, 180, 270].map((yawDeg) => walkFrom(round, ROOTS, yawDeg)));
    expect(heldOfRound.map((x) => x.freedBy), heldOfRound.map(told).join('; ')).toEqual([null, null, null, null]);
  });
});
