// The corner beside the round door's last gap where a walker who pressed on stood, and the walk's mend there (the
// deputy's note n4091 of Dec 11, 2026: "The 30 that stop at one place are an OPEN walking fault: far finds the cause
// after the second way and pins the place with a case"; n4104: "A visitor who stands there for good comes before a
// case that pins him standing: so the mend is tried NOW ... the one line in moved, the stops that lead asked before
// the rest; gap-corner.test.ts with the two cases turned so that they hold the mended walk"). ./gap-leads.test.ts
// holds the gap to 45 degrees on both sides of straight; of its sweep's headings from 50 to 85 degrees on the door's
// side, 30 walks ended standing, all at one place. This case, by node, with the desktop's own device and no key but
// W, holds that place and the walk through it.
// The place: on the door's side, where the far end of the escape's steering side comes to the end of the layout's
// right wall. A body's middle there is within half a body of both. It is found here in a copy whose side names no
// point: there he still stands in it.
// The cause, as it was: the walk slides a stopped body along the first solid that stops its whole move, and asked
// the ground's solids before the systems' moving ones (src/walk/state.ts, `stops`, `stopOf`, `moved`). In the
// corner the wall was asked first, so the slide was laid along the wall's sides alone: one part is stopped by the
// wall, the other by the steering side. The steering side names where it leads (`MovingShape.leadsTo`), and the
// part along it toward the gap is free; the walk never came to ask it there.
// The mend: `moved` asks the stops that lead before the rest. Where the wall and the side both stop his move the
// slide is laid along the side, toward the gap. He is turned by his own walking: nothing carries him
// (kit/02-SUBJECT.md, Moving and hands).
// What is held here: (1) every walk of the sweep at 50 to 85 degrees on the door's side is through, set back
// nowhere; (2) the place; (3) both stop his move there, the wall's parts are stopped, the part along the side is
// free, and pressed on at 45 to 85 degrees he is through; (4) turned to the other side, to 75 degrees, he is through.
// On the walk before the mend (1) and (3) are red: 30 walks stand, and he stands at 45 degrees and over.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import type { Shape, System, World, WorldState } from '../../walk/contract.ts';
import { bottomOf, facing, gapOrDepth, topOf, turned } from '../../walk/geometry.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../walk/state.ts';
import { thingOf } from '../area.ts';
import { gapPoint, insideM, shutRows, UNIT as GATE } from '../gate/system.ts';
import { slotAt } from '../logrun/blockout.ts';
import { systems } from '../systems.ts';
import { alongOf, GAP_STEER, mechanism, system, UNIT, wayOut } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const half = sources.config.walk.bodyWidthM / 2;
/** The length of one tick's move at a walk. */
const tickM = sources.config.walk.walkSpeedMps / sources.config.clock.tickHz;
/** The case's own numbers. W is held 20 s at the most; one who has not moved for 90 ticks stands. */
const MOST_TICKS = 20 * sources.config.clock.tickHz;
const STILL_TICKS = 90;
/** The sweep of ./gap-leads.test.ts: its lines and places, and its headings past those it holds, on the door's side. */
const LINES_IN_M = [1.2, 0.75, 0.55];
const APART_M = 0.2;
const PLACES_TO = 11;
const FROM_DEG = 50;
const TO_DEG = 85;
const STEP_DEG = 5;
/** How near the place is to its measured numbers. */
const WITHIN_M = 0.03;
/** The place, as measured: so far beside the gap's line on the door's side, so far inside the door's middle. */
const PLACE_BESIDE_M = 2.33;
const PLACE_IN_M = 0.74;
/** The layout's solid at the corner. */
const WALL = 'Right wall';
/** A solid counts as at his body where its gap to his middle is no more than half a body and this. */
const TOUCH_M = 0.005;
/** The start of the walk that reads the corner: on the sweep's first line, its second place, its last heading. */
const READ_FROM = { inM: 1.2, besideM: 0.2, deg: 85 };
/** From the place, the headings at which W takes him through: from so far on the other side to so far on the door's, so far apart. */
const OUT_FROM_DEG = -75;
const OUT_TO_DEG = 30;
const OUT_STEP_DEG = 15;
/** From the place, the headings on the door's side at which he stood before the mend and is through with it: from so far to so far, so far apart. */
const ON_FROM_DEG = 45;
const ON_TO_DEG = 85;
const ON_STEP_DEG = 10;

const follows = shutRows(world).follows;
const g = gapPoint(sources, 0);
const g1 = gapPoint(sources, 1);
const inward = [g1[0] - g[0], g1[2] - g[2]];
const door = thingOf(sources, GATE, 'door');
const side = Math.sign(-inward[1] * (door.centre[0] - g[0]) + inward[0] * (door.centre[2] - g[2])) || 1;
const across = [-inward[1] * side, inward[0] * side];
const way = wayOut(sources);
const besideM = (p: readonly number[]): number => (p[0] - g[0]) * across[0] + (p[2] - g[2]) * across[1];
const at = (inM: number, beside: number): number[] => { const on = gapPoint(sources, inM); return [on[0] + across[0] * beside, on[1], on[2] + across[1] * beside]; };

/** A copy of the escape whose side names no point: the walk slides along it as along any solid. */
const noPoint: World = makeWorld(sources, systems.map((s): System => (s.name !== system.name ? s : { ...s, moving: (slot: unknown, tick: number, w: World) => { const m = s.moving!(slot as never, tick, w); return { ...m, shapes: m.shapes.map(({ leadsTo: _none, ...x }) => x) }; } })));

/** A state of the walk in the state in which the door follows the walker, the walker put at a point, his rig turned. */
function stateAt(p: readonly number[], yawDeg: number, w: World = world): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  return { ...base, walker: { ...base.walker, rig: { p: [...p], yawDeg }, feet: [...p], table: { ...base.walker.table, at: follows, tools } }, slots: { ...base.slots, [UNIT]: { ...slotAt(mechanism, w, seed, follows), alongM: alongOf(way, p) } } } as unknown as WorldState;
}

/** A desktop's device, the hands closed as the state has them, W held and no other key. No move of the mouse. */
function deviceOf(state: WorldState): DesktopDevice {
  const device = new DesktopDevice(desktopNumbersOf(world));
  if (state.walker.grip.main) device.press(0);
  if (state.walker.grip.other) device.press(2);
  device.key('KeyW', true);
  return device;
}

/** W held from a place at one heading: whether he came through the gap, whether he was set back, and where he stood at the end. */
function walk(p: readonly number[], yawDeg: number, w: World = world): { through: boolean; setBack: boolean; endsAt: number[] } {
  let state = stateAt(p, yawDeg, w);
  const device = deviceOf(state);
  let still = 0;
  for (let i = 1; i <= MOST_TICKS; i++) {
    const was = state.walker.feet;
    const stepped = stepState(w, state, device.take());
    state = stepped.state;
    if (stepped.events.some((e) => e.kind === 'setBack')) return { through: false, setBack: true, endsAt: [...state.walker.feet] };
    if (state.walker.table.at !== follows) return { through: true, setBack: false, endsAt: [...state.walker.feet] };
    still = Math.hypot(state.walker.feet[0] - was[0], state.walker.feet[2] - was[2]) < 1e-7 ? still + 1 : 0;
    if (still >= STILL_TICKS) return { through: false, setBack: false, endsAt: [...state.walker.feet] };
  }
  return { through: false, setBack: false, endsAt: [...state.walker.feet] };
}

/** The heading at which W takes him out toward the door: the one of four that takes him farthest out in ten ticks. */
const yawOut = [0, 90, 180, 270].map((yawDeg) => {
  let state = stateAt(gapPoint(sources, 3), yawDeg);
  const device = deviceOf(state);
  for (let i = 0; i < 10; i++) state = stepState(world, state, device.take()).state;
  return { yawDeg, inM: insideM(sources, state.walker.feet) };
}).sort((a, b) => a.inM - b.inM)[0].yawDeg;
/** The yaw of a heading so many degrees off straight, toward the door's side where it is over 0: read from the plan, not typed. */
const turnsToDoor = ((): number => { const f = facing(yawOut + 1); return f[0] * across[0] + f[1] * across[1] > 0 ? 1 : -1; })();
const yawOfOff = (off: number): number => yawOut + off * turnsToDoor;

/** A solid as the walk asks it: its name, its shape, whether it names where it leads, whether it is the ground's. */
interface Stop { id: string; shape: Shape; led: boolean; ground: boolean }

/** The solids in the walk's own order for a walker at a place: the ground's first, then the systems' moving ones (src/walk/state.ts, `stops`). */
function stopsAt(p: readonly number[], w: World): Stop[] {
  const state = stateAt(p, yawOut);
  return [
    ...w.ground.solids.map((s): Stop => ({ id: s.id, shape: s.shape, led: false, ground: true })),
    ...w.systems.flatMap((s) => (s.moving?.(state.slots[s.name] as never, state.tick, w)?.shapes ?? []).filter((m) => m.solid).map((m): Stop => ({ id: m.id, shape: m.shape, led: m.leadsTo !== undefined, ground: false }))),
  ];
}

/** Whether a solid is at the height of his body where he stands. */
const atBody = (s: Shape, y: number): boolean => !(topOf(s) <= y + sources.config.walk.build.stepRiseM || bottomOf(s) >= y + sources.config.walk.eyeHeightM);
/** Whether a solid stops a move from a place, as the walk's `stopOf` has it: the move ends within half a body of it, and nearer to it than it began. */
const stopsMove = (s: Shape, p: readonly number[], mx: number, mz: number): boolean => { const gap = gapOrDepth(s, p[0] + mx, p[2] + mz); return atBody(s, p[1]) && gap < half && gap < gapOrDepth(s, p[0], p[2]); };

/** The free places of the sweep's lines. */
function placesOf(): number[][] {
  const places: number[][] = [];
  for (const inM of LINES_IN_M) for (let k = 0; k <= PLACES_TO; k++) { const p = at(inM, APART_M * k); if (stopsAt(p, world).every((s) => !atBody(s.shape, p[1]) || gapOrDepth(s.shape, p[0], p[2]) >= half)) places.push(p); }
  return places;
}

/** The place: where the walk that reads the corner ends in the copy whose side names no point. */
const read = walk(at(READ_FROM.inM, READ_FROM.besideM), yawOfOff(READ_FROM.deg), noPoint);
const place = read.endsAt;

describe('the corner beside the round door\'s last gap (the deputy\'s notes n4091 and n4104)', () => {
  it('every walk of the sweep past 45 degrees on the door\'s side is through, set back nowhere', () => {
    const stand: string[] = [];
    for (const p of placesOf()) for (let off = FROM_DEG; off <= TO_DEG; off += STEP_DEG) {
      const r = walk(p, yawOfOff(off));
      expect(r.setBack, `from ${besideM(p).toFixed(2)} m beside, ${insideM(sources, p).toFixed(2)} m inside, at ${off} degrees`).toBe(false);
      if (!r.through) stand.push(`from ${besideM(p).toFixed(2)} m beside, ${insideM(sources, p).toFixed(2)} m inside, at ${off} degrees: stands ${Math.hypot(r.endsAt[0] - place[0], r.endsAt[2] - place[2]).toFixed(2)} m from the place`);
    }
    expect(stand).toEqual([]);
  });

  it('the place is on the door\'s side, where the steering side\'s far end comes to the end of the layout\'s right wall; in a copy whose side names no point he stands in it', () => {
    expect(read.through).toBe(false);
    expect(read.setBack).toBe(false);
    expect(Math.abs(besideM(place) - PLACE_BESIDE_M)).toBeLessThan(WITHIN_M);
    expect(Math.abs(insideM(sources, place) - PLACE_IN_M)).toBeLessThan(WITHIN_M);
    const near = stopsAt(place, world).filter((s) => atBody(s.shape, place[1]) && gapOrDepth(s.shape, place[0], place[2]) <= half + TOUCH_M);
    expect(near.map((s) => s.id)).toEqual([WALL, GAP_STEER]);
    expect(near.map((s) => s.ground)).toEqual([true, false]);
    expect(near.map((s) => s.led)).toEqual([false, true]);
  });

  it('both stop his move at the place and the wall\'s parts are stopped; the part along the steering side toward the gap is free, and pressed on at 45 to 85 degrees he is through', () => {
    const f = facing(yawOfOff(READ_FROM.deg));
    const [dx, dz] = [f[0] * tickM, f[1] * tickM];
    const stops = stopsAt(place, world);
    const blocking = stops.filter((s) => stopsMove(s.shape, place, dx, dz));
    expect(blocking.map((s) => s.id)).toEqual([WALL, GAP_STEER]);
    // The walk's `along` for a box: the move's parts along its two sides.
    const wall = blocking[0].shape;
    if (wall.kind !== 'box') throw new Error('the wall is no box');
    const [lx, lz] = turned(dx, dz, -wall.turnYDeg);
    const parts = [turned(lx, 0, wall.turnYDeg), turned(0, lz, wall.turnYDeg)];
    for (const [mx, mz] of parts) expect(stops.some((s) => stopsMove(s.shape, place, mx, mz)), `the part [${mx.toFixed(4)}, ${mz.toFixed(4)}] along the wall`).toBe(true);
    // The walk's `alongLed` for a box: a whole move along a side, toward the point the side names. The one along its long side is free.
    const steer = blocking[1].shape;
    if (steer.kind !== 'box') throw new Error('the steering side is no box');
    const [wx, wz] = turned(1, 0, steer.turnYDeg);
    const toward = Math.sign(wx * (g[0] - place[0]) + wz * (g[2] - place[2]));
    expect(stops.some((s) => stopsMove(s.shape, place, wx * toward * tickM, wz * toward * tickM))).toBe(false);
    // The side that leads is asked before the wall: he is led out of the corner by his own walking.
    for (let off = ON_FROM_DEG; off <= ON_TO_DEG; off += ON_STEP_DEG) {
      const r = walk(place, yawOfOff(off));
      expect(r.through, `at ${off} degrees`).toBe(true);
      expect(r.setBack, `at ${off} degrees`).toBe(false);
    }
  });

  it('from the place, turned to within 30 degrees of straight on the door\'s side or 75 on the other, W takes him through', () => {
    for (let off = OUT_FROM_DEG; off <= OUT_TO_DEG; off += OUT_STEP_DEG) {
      const r = walk(place, yawOfOff(off));
      expect(r.through, `at ${off} degrees`).toBe(true);
      expect(r.setBack, `at ${off} degrees`).toBe(false);
    }
  });
});
