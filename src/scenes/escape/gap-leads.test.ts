// The round door's last gap for a walker who comes at the door's side of straight (the deputy's note n4058 of
// Dec 11, 2026: "A desktop walker who comes at the door's side of straight by 10 degrees or more still slides away
// and may never get out: that is what a visitor cannot do"; the lead: "The second way opens on its own branch with
// added cases"). ./gap.test.ts holds the gap for one who walks straight at the door, ./gap-angles.test.ts for one
// whose heading faces the gap; this case, by node, with the desktop's own device (src/capture/desktop.ts) and no
// key but W, holds it at the headings of the hands' sweep (agent/hands-report, records/n3999: 5 degrees apart, from
// the lines 1.2, 0.75 and 0.55 m inside, places 0.2 m apart), on both sides of straight.
// Why he slid away: the walk slides a stopped body by the part of his own move that lies along the side that
// stopped it (src/walk/state.ts, `moved`). The steering side is slanted by a few degrees; a move turned further
// than that toward the door's side has its part along the side pointing away from the gap. So the side, and its
// round end, name the point they lead to, the gap's middle (src/walk/contract.ts, `MovingShape.leadsTo`), and the
// walk lays the slide along such a side toward that point, as long as the whole move (`alongLed`). He is turned by
// his own walking: nothing carries him (kit/02-SUBJECT.md, Moving and hands).
// What is held here: (1) from every free place of the sweep's three lines, at every heading 5 degrees apart to 45
// degrees on both sides of straight, he is through, set back nowhere; (2) every part of the side that the escape
// hands names the gap's middle, and nothing else it hands names a point; (3) one who holds no key at the side's
// face is moved by nothing; (4) a broken copy is caught: the side with no point named (toward the door's side he
// is not through).
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import type { System, World, WorldState } from '../../walk/contract.ts';
import { bottomOf, facing, gapOrDepth, topOf } from '../../walk/geometry.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../walk/state.ts';
import { thingOf } from '../area.ts';
import { gapPoint, insideM, shutRows, UNIT as GATE } from '../gate/system.ts';
import { slotAt } from '../logrun/blockout.ts';
import { systems } from '../systems.ts';
import { alongOf, GAP_STEER, gapSteer, mechanism, system, UNIT, wayOut } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const half = sources.config.walk.bodyWidthM / 2;
/** The case's own numbers. W is held 20 s at the most; one who has not moved for 90 ticks stands. */
const MOST_TICKS = 20 * sources.config.clock.tickHz;
const STILL_TICKS = 90;
/** The sweep's lines and places: 1.2, 0.75 and 0.55 m inside the door's middle, 0.2 m apart from the gap's line to 2.2 m on the door's side. */
const LINES_IN_M = [1.2, 0.75, 0.55];
const APART_M = 0.2;
const PLACES_TO = 11;
/** The sweep's headings, 5 degrees apart; held here to 45 degrees on both sides of straight, and counted, not held, from there to 85. */
const STEP_DEG = 5;
const HELD_DEG = 45;
const COUNTED_DEG = 85;
/** One who holds no key: so many ticks. */
const IDLE_TICKS = 120;

const follows = shutRows(world).follows;
const g = gapPoint(sources, 0);
const g1 = gapPoint(sources, 1);
const inward = [g1[0] - g[0], g1[2] - g[2]];
const door = thingOf(sources, GATE, 'door');
const side = Math.sign(-inward[1] * (door.centre[0] - g[0]) + inward[0] * (door.centre[2] - g[2])) || 1;
const across = [-inward[1] * side, inward[0] * side];
const way = wayOut(sources);
const r2 = (v: readonly number[]) => `[${v[0].toFixed(2)}, ${v[2].toFixed(2)}]`;

/** A copy of the escape whose side names no point: the walk slides along it as along any solid. */
const noPoint: World = makeWorld(sources, systems.map((s): System => (s.name !== system.name ? s : { ...s, moving: (slot: unknown, tick: number, w: World) => { const m = s.moving!(slot as never, tick, w); return { ...m, shapes: m.shapes.map(({ leadsTo: _none, ...x }) => x) }; } })));

/** A state of the walk in the state in which the door follows the walker, the walker put at a point, his rig turned; the escape's slot knows where he is along the way out, as its own `make` has it. */
function stateAt(p: readonly number[], yawDeg: number, w: World): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  return { ...base, walker: { ...base.walker, rig: { p: [...p], yawDeg }, feet: [...p], table: { ...base.walker.table, at: follows, tools } }, slots: { ...base.slots, [UNIT]: { ...slotAt(mechanism, w, seed, follows), alongM: alongOf(way, p) } } } as unknown as WorldState;
}

/** A desktop's device, the hands closed as the state has them; with W held and no other key, or with no key at all. No move of the mouse. */
function deviceOf(state: WorldState, held: boolean): DesktopDevice {
  const device = new DesktopDevice(desktopNumbersOf(world));
  if (state.walker.grip.main) device.press(0);
  if (state.walker.grip.other) device.press(2);
  if (held) device.key('KeyW', true);
  return device;
}

/** W held from a place at one heading: whether he came through the gap, in how many ticks, whether he was set back, and where he stood at the end. */
function walk(p: readonly number[], yawDeg: number, w: World): { through: boolean; ticks: number; setBack: boolean; endsAt: number[] } {
  let state = stateAt(p, yawDeg, w);
  const device = deviceOf(state, true);
  let still = 0;
  for (let i = 1; i <= MOST_TICKS; i++) {
    const was = state.walker.feet;
    const stepped = stepState(w, state, device.take());
    state = stepped.state;
    if (stepped.events.some((e) => e.kind === 'setBack')) return { through: false, ticks: i, setBack: true, endsAt: [...state.walker.feet] };
    if (state.walker.table.at !== follows) return { through: true, ticks: i, setBack: false, endsAt: [...state.walker.feet] };
    still = Math.hypot(state.walker.feet[0] - was[0], state.walker.feet[2] - was[2]) < 1e-7 ? still + 1 : 0;
    if (still >= STILL_TICKS) return { through: false, ticks: i, setBack: false, endsAt: [...state.walker.feet] };
  }
  return { through: false, ticks: MOST_TICKS, setBack: false, endsAt: [...state.walker.feet] };
}

/** The heading at which W takes him out toward the door: the one of four that takes him farthest out in ten ticks. */
const yawOut = [0, 90, 180, 270].map((yawDeg) => {
  let state = stateAt(gapPoint(sources, 3), yawDeg, noPoint);
  const device = deviceOf(state, true);
  for (let i = 0; i < 10; i++) state = stepState(noPoint, state, device.take()).state;
  return { yawDeg, inM: insideM(sources, state.walker.feet) };
}).sort((a, b) => a.inM - b.inM)[0].yawDeg;
/** The yaw of a heading so many degrees off straight, toward the door's side where it is over 0: which way round that is in degrees of yaw is read from the plan, not typed. */
const turnsToDoor = ((): number => { const f = facing(yawOut + 1); return f[0] * across[0] + f[1] * across[1] > 0 ? 1 : -1; })();
const yawOfOff = (off: number): number => yawOut + off * turnsToDoor;

/** The solid shapes of the ground and of the systems, as they stand for a walker at a place. */
function solidsAt(p: readonly number[], w: World) {
  const state = stateAt(p, yawOut, w);
  return [...w.ground.solids.map((s) => s.shape), ...w.systems.flatMap((s) => (s.moving?.(state.slots[s.name] as never, state.tick, w)?.shapes ?? []).filter((m) => m.solid).map((m) => m.shape))];
}

/** Whether a body can stand at a place: no solid, at the height of his body, within half a body of it. */
function free(p: readonly number[], w: World): boolean {
  return solidsAt(p, w).every((s) => topOf(s) <= p[1] + sources.config.walk.build.stepRiseM || bottomOf(s) >= p[1] + sources.config.walk.eyeHeightM || gapOrDepth(s, p[0], p[2]) >= half);
}

/** The free places of the sweep's lines. */
function placesOf(w: World): number[][] {
  const places: number[][] = [];
  for (const inM of LINES_IN_M) {
    const on = gapPoint(sources, inM);
    for (let k = 0; k <= PLACES_TO; k++) { const p = [on[0] + across[0] * APART_M * k, on[1], on[2] + across[1] * APART_M * k]; if (free(p, w)) places.push(p); }
  }
  return places;
}

/** The headings from one number of degrees off straight to another, 5 degrees apart. */
const headings = (from: number, to: number): number[] => Array.from({ length: Math.round((to - from) / STEP_DEG) + 1 }, (_, i) => from + i * STEP_DEG);

/** Those not through, from the places, at the headings. */
function notThrough(places: readonly number[][], offs: readonly number[], w: World): string[] {
  const faults: string[] = [];
  for (const p of places) for (const off of offs) {
    const got = walk(p, yawOfOff(off), w);
    if (!got.through) faults.push(`from ${r2(p)} at ${off} degrees off straight he ${got.setBack ? 'is set back' : 'stands'} at ${r2(got.endsAt)} after ${got.ticks} ticks`);
  }
  return faults;
}

describe('the round door\'s last gap for a walker who comes at the door\'s side of straight (the deputy\'s note n4058)', () => {
  const places = placesOf(world);

  it('takes him through from every place of the sweep at every heading to 45 degrees on both sides of straight', () => {
    expect(places.length).toBeGreaterThanOrEqual(24);
    // Places beside the gap's line on the door's side, to 2 m and more: where a walker met the side and slid away.
    expect(Math.max(...places.map((p) => (p[0] - g[0]) * across[0] + (p[2] - g[2]) * across[1]))).toBeGreaterThanOrEqual(2);
    const held = headings(-HELD_DEG, HELD_DEG);
    const faults = notThrough(places, held, world);
    // Counted and not held: the headings past 45 degrees, to 85, on both sides.
    const past = [...headings(-COUNTED_DEG, -HELD_DEG - STEP_DEG), ...headings(HELD_DEG + STEP_DEG, COUNTED_DEG)];
    const pastFaults = notThrough(places, past, world);
    console.log(`N4058 GAP the door's side: ${places.length} places, ${held.length} headings to ${HELD_DEG} degrees on both sides, ${places.length * held.length} walks, not through: ${faults.length}; past ${HELD_DEG} to ${COUNTED_DEG} degrees, ${places.length * past.length} walks, not through: ${pastFaults.length} (counted, not held)`);
    expect(faults.join('\n')).toBe('');
  }, 600_000);

  it('names the gap\'s middle on every part of the side it hands, and no point on anything else', () => {
    const slot = slotAt(mechanism, world, seed, follows);
    for (const alongM of [alongOf(way, gapPoint(sources, 3)), alongOf(way, g)]) {
      const handed = system.moving!({ ...slot, alongM } as never, 0, world).shapes;
      const sides = handed.filter((x) => x.id === GAP_STEER);
      expect(sides.length).toBeGreaterThanOrEqual(1);
      for (const x of sides) expect(x.leadsTo).toEqual([g[0], g[2]]);
      for (const x of handed.filter((y) => y.id !== GAP_STEER)) expect(x.leadsTo).toBeUndefined();
    }
    // The point lies on the door's side of no part of the side: it is the middle of the gap, at the door's own middle.
    expect(gapSteer(world)?.leadsTo).toEqual([g[0], g[2]]);
  });

  it('moves one who holds no key at the side\'s face by nothing', () => {
    // He walks at the side from the hall, toward the door's side, until he has met it; then every key is let go.
    const from = places.find((p) => (p[0] - g[0]) * across[0] + (p[2] - g[2]) * across[1] >= 1.5);
    if (!from) throw new Error('no place of the sweep lies 1.5 m beside the gap\'s line');
    let state = stateAt(from, yawOfOff(20), world);
    const device = deviceOf(state, true);
    const whole = gapSteer(world);
    if (!whole) throw new Error('the escape hands no side');
    // Met: his middle stands within half a body and two ticks' walk of the side.
    const nearM = half + (2 * sources.config.walk.walkSpeedMps) / sources.config.clock.tickHz;
    let met = false;
    for (let i = 0; i < MOST_TICKS && !met; i++) {
      state = stepState(world, state, device.take()).state;
      met = gapOrDepth(whole.shape, state.walker.feet[0], state.walker.feet[2]) <= nearM;
    }
    expect(met).toBe(true);
    expect(state.walker.table.at).toBe(follows);
    device.key('KeyW', false);
    const stood = [...state.walker.feet];
    for (let i = 0; i < IDLE_TICKS; i++) state = stepState(world, state, device.take()).state;
    expect([...state.walker.feet]).toEqual(stood);
  }, 600_000);

  it('fails on a broken copy: the side with no point named', () => {
    const faults = notThrough(placesOf(noPoint), [20, 30, 45], noPoint);
    expect(faults.length).toBeGreaterThanOrEqual(60);
    expect(faults.join('\n')).toMatch(/at 20 degrees off straight he stands/);
  }, 600_000);
});
