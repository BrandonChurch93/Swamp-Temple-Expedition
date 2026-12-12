// The walks that still stand before the round door's last gap, and whether one of them holds a visitor (the
// deputy's note n4198 of Dec 11, 2026, the end list's item 12: "54 walk at 90 degrees along the wall (27 each
// side)"; "what you would build so that a visitor is not left standing there"). ./gap-leads.test.ts holds the gap
// to 45 degrees on both sides of straight and ./gap-corner.test.ts from 50 to 85 degrees on the door's side. What
// is left of the sweep of 999 walks is its two headings square to the way through: 54 walks, none through.
// This case, by node, with the desktop's own device, holds three things.
// (1) What the 54 are. Each stands, set back nowhere, and is of one of three kinds, no more of a kind than was
//     measured: A, away from the door's side, he stands at the side before the gap on the line he started on;
//     B, toward the door's side, he stands at the far side on the line he started on; C, toward the door's side
//     from the nearest line, he meets the door, is led toward the gap and stands at its mouth.
// (2) The same by the keys a visitor has: facing the gap, a sidestep key held alone ends where W ends at 90 degrees.
// (3) Nobody is left standing there: from every place where one of them stands, W takes him through at every
//     heading from 85 degrees on one side to 85 on the other, set back nowhere. He need only turn or press W.
// It fails on a broken copy: in a copy whose side names no point, (3) does not hold.
// Nothing of the walk is changed by this file, and no line of another test.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import type { Shape, System, World, WorldState } from '../../walk/contract.ts';
import { bottomOf, facing, gapOrDepth, topOf } from '../../walk/geometry.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../walk/state.ts';
import { thingOf } from '../area.ts';
import { gapPoint, insideM, shutRows, UNIT as GATE } from '../gate/system.ts';
import { slotAt } from '../logrun/blockout.ts';
import { systems } from '../systems.ts';
import { alongOf, mechanism, system, UNIT, wayOut } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const half = sources.config.walk.bodyWidthM / 2;
/** The case's own numbers. A key is held 20 s at the most; one who has not moved for 90 ticks stands. */
const MOST_TICKS = 20 * sources.config.clock.tickHz;
const STILL_TICKS = 90;
/** The sweep of ./gap-leads.test.ts: its lines and places. */
const LINES_IN_M = [1.2, 0.75, 0.55];
const APART_M = 0.2;
const PLACES_TO = 11;
/** The sweep's free places, as counted. */
const PLACES = 27;
/** The two headings this case reads: square to the way through, away from the door's side and toward it. */
const SQUARE_DEG = 90;
/** The most of each kind, as measured on main (out/work/n4104/cone-3.tsv of the corner's mend: 27, 22 and 5 of 54). */
const MOST = { A: 27, B: 22, C: 5 };
/** He is on the line he started on where his distance inside differs from his start's by less than this. */
const ON_LINE_M = 0.02;
/** Kind A stands no farther beside the gap's line than this, on either side of it. */
const A_BESIDE_M = 0.25;
/** Kind B stands at the far side: at least so far beside the gap's line on the door's side. */
const B_BESIDE_M = 2.2;
/** Kind C stands at the gap's mouth: within so far beside the gap's line, and no farther inside than this. */
const C_BESIDE_M = 0.1;
const C_IN_M = 0.2;
/** A sidestep key's end is the end of W at 90 degrees where they are within this. */
const SAME_M = 0.03;
/** Two ends are one place where they are within this. */
const ONE_PLACE_M = 0.01;
/** From a place where he stands, the headings at which W must take him through: so far on both sides of straight, so far apart. */
const OUT_TO_DEG = 85;
const OUT_STEP_DEG = 5;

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
const where = (p: readonly number[]): string => `${besideM(p).toFixed(2)} m beside, ${insideM(sources, p).toFixed(2)} m inside`;

/** A copy of the escape whose side names no point: the walk slides along it as along any solid. */
const noPoint: World = makeWorld(sources, systems.map((s): System => (s.name !== system.name ? s : { ...s, moving: (slot: unknown, tick: number, w: World) => { const m = s.moving!(slot as never, tick, w); return { ...m, shapes: m.shapes.map(({ leadsTo: _none, ...x }) => x) }; } })));

/** A state of the walk in the state in which the door follows the walker, the walker put at a point, his rig turned. */
function stateAt(p: readonly number[], yawDeg: number, w: World = world): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  return { ...base, walker: { ...base.walker, rig: { p: [...p], yawDeg }, feet: [...p], table: { ...base.walker.table, at: follows, tools } }, slots: { ...base.slots, [UNIT]: { ...slotAt(mechanism, w, seed, follows), alongM: alongOf(way, p) } } } as unknown as WorldState;
}

/** A desktop's device, the hands closed as the state has them, one key held and no other. No move of the mouse. */
function deviceOf(state: WorldState, key: string): DesktopDevice {
  const device = new DesktopDevice(desktopNumbersOf(world));
  if (state.walker.grip.main) device.press(0);
  if (state.walker.grip.other) device.press(2);
  device.key(key, true);
  return device;
}

/** One key held from a place at one heading: whether he came through the gap, whether he was set back, and where he stood at the end. */
interface End { through: boolean; setBack: boolean; endsAt: number[] }
function walk(p: readonly number[], yawDeg: number, key = 'KeyW', w: World = world): End {
  let state = stateAt(p, yawDeg, w);
  const device = deviceOf(state, key);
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

/** Where one key held for ten ticks from a free place well inside takes him, at one heading. */
function tenTicks(yawDeg: number, key: string): number[] {
  let state = stateAt(gapPoint(sources, 3), yawDeg);
  const device = deviceOf(state, key);
  for (let i = 0; i < 10; i++) state = stepState(world, state, device.take()).state;
  return state.walker.feet;
}
/** The heading at which W takes him out toward the door: the one of four that takes him farthest out in ten ticks. */
const yawOut = [0, 90, 180, 270].map((yawDeg) => ({ yawDeg, inM: insideM(sources, tenTicks(yawDeg, 'KeyW')) })).sort((a, b) => a.inM - b.inM)[0].yawDeg;
/** The yaw of a heading so many degrees off straight, toward the door's side where it is over 0: read from the plan, not typed. */
const turnsToDoor = ((): number => { const f = facing(yawOut + 1); return f[0] * across[0] + f[1] * across[1] > 0 ? 1 : -1; })();
const yawOfOff = (off: number): number => yawOut + off * turnsToDoor;
/** The sidestep key that takes one who faces the gap toward the door's side, and the other: read from ten ticks, not typed. */
const keyToDoor = besideM(tenTicks(yawOut, 'KeyD')) > besideM(tenTicks(yawOut, 'KeyA')) ? 'KeyD' : 'KeyA';
const keyOfOff = (off: number): string => (off > 0 ? keyToDoor : keyToDoor === 'KeyD' ? 'KeyA' : 'KeyD');

/** Whether a solid is at the height of his body where he stands. */
const atBody = (s: Shape, y: number): boolean => !(topOf(s) <= y + sources.config.walk.build.stepRiseM || bottomOf(s) >= y + sources.config.walk.eyeHeightM);
/** The solids at one place, the ground's and the systems' moving ones. */
function solidsAt(p: readonly number[]): Shape[] {
  const state = stateAt(p, yawOut);
  return [...world.ground.solids.map((s) => s.shape), ...world.systems.flatMap((s) => (s.moving?.(state.slots[s.name] as never, state.tick, world)?.shapes ?? []).filter((m) => m.solid).map((m) => m.shape))];
}
/** The free places of the sweep's lines. */
function placesOf(): number[][] {
  const places: number[][] = [];
  for (const inM of LINES_IN_M) for (let k = 0; k <= PLACES_TO; k++) { const p = at(inM, APART_M * k); if (solidsAt(p).every((s) => !atBody(s, p[1]) || gapOrDepth(s, p[0], p[2]) >= half)) places.push(p); }
  return places;
}

/** A walk square to the way through, and its kind where he stands: A, B, C, or none of the three. */
interface Square { from: number[]; off: number; end: End; kind: 'A' | 'B' | 'C' | 'none' }
function kindOf(from: readonly number[], off: number, end: End): Square['kind'] {
  const onLine = Math.abs(insideM(sources, end.endsAt) - insideM(sources, from)) < ON_LINE_M;
  const beside = besideM(end.endsAt);
  if (off < 0) return onLine && Math.abs(beside) <= A_BESIDE_M ? 'A' : 'none';
  if (onLine && beside >= B_BESIDE_M) return 'B';
  return Math.abs(beside) <= C_BESIDE_M && insideM(sources, end.endsAt) <= C_IN_M ? 'C' : 'none';
}
const places = placesOf();
/** W at 90 degrees on both sides, from every place of the sweep. */
const square: Square[] = places.flatMap((from) => [-SQUARE_DEG, SQUARE_DEG].map((off) => { const end = walk(from, yawOfOff(off)); return { from, off, end, kind: kindOf(from, off, end) }; }));
const told = (x: Square): string => `from ${where(x.from)}, at ${x.off} degrees: ${x.end.through ? 'through' : x.end.setBack ? 'set back' : 'stands'} at ${where(x.end.endsAt)}, kind ${x.kind}`;
/** The places where one of them stands, each once. */
function standingPlaces(of: readonly End[]): number[][] {
  const out: number[][] = [];
  for (const e of of) if (!e.through && !e.setBack && !out.some((p) => Math.hypot(p[0] - e.endsAt[0], p[2] - e.endsAt[2]) < ONE_PLACE_M)) out.push(e.endsAt);
  return out;
}
/** From a place, the headings at which W does not take him through. */
function notThroughFrom(p: readonly number[], w: World): string[] {
  const bad: string[] = [];
  for (let off = -OUT_TO_DEG; off <= OUT_TO_DEG; off += OUT_STEP_DEG) {
    const r = walk(p, yawOfOff(off), 'KeyW', w);
    if (!r.through) bad.push(`from ${where(p)}, at ${off} degrees: ${r.setBack ? 'set back' : 'stands'} at ${where(r.endsAt)}`);
  }
  return bad;
}

describe('the walks square to the way through the round door\'s last gap (the deputy\'s note n4198, the end list\'s item 12)', () => {
  it('at 90 degrees on both sides none is set back; each that stands is of kind A, B or C, and no more of a kind than was measured', () => {
    const count = (k: Square['kind']): number => square.filter((x) => !x.end.through && x.kind === k).length;
    console.log(`GAP-SIDEWAYS ${square.length} walks from ${places.length} places: ${square.filter((x) => x.end.through).length} through, ${square.filter((x) => x.end.setBack).length} set back, ${square.filter((x) => !x.end.through && !x.end.setBack).length} stand: A ${count('A')}, B ${count('B')}, C ${count('C')}, none of the three ${count('none')}`);
    expect(places.length).toBe(PLACES);
    expect(square.length).toBe(2 * PLACES);
    expect(square.filter((x) => x.end.setBack).map(told)).toEqual([]);
    expect(square.filter((x) => !x.end.through && x.kind === 'none').map(told)).toEqual([]);
    expect(count('A')).toBeLessThanOrEqual(MOST.A);
    expect(count('B')).toBeLessThanOrEqual(MOST.B);
    expect(count('C')).toBeLessThanOrEqual(MOST.C);
  });

  it('by the keys a visitor has: facing the gap, a sidestep key held alone ends where W ends at 90 degrees', () => {
    expect(new Set([keyOfOff(-SQUARE_DEG), keyOfOff(SQUARE_DEG)])).toEqual(new Set(['KeyA', 'KeyD']));
    const apart: string[] = [];
    for (const x of square) {
      const r = walk(x.from, yawOut, keyOfOff(x.off));
      const d = Math.hypot(r.endsAt[0] - x.end.endsAt[0], r.endsAt[2] - x.end.endsAt[2]);
      if (r.through !== x.end.through || r.setBack !== x.end.setBack || d >= SAME_M) apart.push(`${told(x)}; by ${keyOfOff(x.off)}: ${r.through ? 'through' : r.setBack ? 'set back' : 'stands'} at ${where(r.endsAt)}`);
    }
    expect(apart).toEqual([]);
  });

  it('nobody is left standing: from every place where one of them stands, W takes him through at every heading to 85 degrees on both sides', { timeout: 10 * 60 * 1000 }, () => {
    const stood = standingPlaces(square.map((x) => x.end));
    const bad = stood.flatMap((p) => notThroughFrom(p, world));
    console.log(`GAP-SIDEWAYS ${stood.length} places where one stands, ${stood.length * (2 * OUT_TO_DEG / OUT_STEP_DEG + 1)} walks from them: ${bad.length} not through`);
    for (const b of bad) console.log(`GAP-SIDEWAYS ${b}`);
    expect(bad).toEqual([]);
  });

  it('fails on a broken copy: where the side names no point, some heading from one of those places leaves him standing', { timeout: 10 * 60 * 1000 }, () => {
    const stood = standingPlaces(square.map((x) => x.end));
    const bad = stood.flatMap((p) => notThroughFrom(p, noPoint));
    console.log(`GAP-SIDEWAYS in the copy whose side names no point: ${bad.length} not through of ${stood.length * (2 * OUT_TO_DEG / OUT_STEP_DEG + 1)}`);
    expect(bad.length).toBeGreaterThan(0);
  });
});
