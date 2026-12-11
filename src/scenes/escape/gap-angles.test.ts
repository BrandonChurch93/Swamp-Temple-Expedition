// The round door's last gap for a walker whose heading is off straight (the deputy's notes n4000, n4006 and n4018
// of Dec 11, 2026, on a measure of the hands' folder: "a head 5.5 degrees off straight stands"; the task: "a mend
// within your own folder that lets a walker through at every heading that faces the gap, from the hall and from
// the lane, and pins nobody on a thing of the hall"; the lead's word of 1:04 AM MT: "far mends first, with added
// cases at several angles on both sides of straight"). ./gap.test.ts holds the gap for one who walks straight at
// the door; this case, by node, with the desktop's own device (src/capture/desktop.ts) and no key but W, holds it
// for one whose head is turned.
// Why he stood: the walk slides a stopped body only along the first shape that stopped it (src/walk/state.ts,
// `moved`): along a box's two sides, along a round's rim. At the near corner of the steering side, a box, its
// straight slide opens a hair of room, the part of his move across the floor fits into it and puts him back. So
// the side's near end stands a second time as a round within the side's own depth, and the escape hands it first
// to a walker who is at the end or past it (./system.ts, `gapSteerEnd`).
// What is held here: (1) from every free place of three lines across the hall and three across the pocket beside
// the gap, at every heading 2.5 degrees apart whose straight line meets the door's inner face inside the gap, he
// is through, set back nowhere; (2) so he is with his head kept on a point two steps ahead, beside the gap's
// line, as a headset walker holds it; (3) one who walks straight at the door from the hall is through as before;
// (4) what the escape hands: short of the end the side alone, as it was; at the end and past it the round first,
// within the side's own footprint, and the side behind it; (5) two broken copies are caught: the round asked
// first everywhere (straight from the hall he stands), and the side alone everywhere (off straight he stands).
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import type { System, World, WorldState } from '../../walk/contract.ts';
import { bottomOf, facing, gapOrDepth, headingOf, topOf } from '../../walk/geometry.ts';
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
const { gapM } = (sources.config.units as unknown as Record<string, { build: { shut: { gapM: number } } }>)[GATE].build.shut;
/** The case's own numbers. W is held 20 s at the most; one who has not moved for 90 ticks stands. */
const MOST_TICKS = 20 * sources.config.clock.tickHz;
const STILL_TICKS = 90;
/** The hall: lines 1.2, 0.75 and 0.55 m inside the door's middle, places 0.2 m apart from 0.4 m on the jamb's side of the gap's line to 2.2 m on the door's side. */
const HALL_IN_M = [1.2, 0.75, 0.55];
const HALL_APART_M = 0.2;
const HALL_FROM = -2;
const HALL_TO = 11;
/** The pocket beside the gap: lines 0.6, 0.5 and 0.42 m inside, places 0.05 m apart from 0.05 m on the jamb's side to 0.25 m on the door's side. */
const POCKET_IN_M = [0.6, 0.5, 0.42];
const POCKET_APART_M = 0.05;
const POCKET_FROM = -1;
const POCKET_TO = 5;
/** Headings 2.5 degrees apart, to 85 degrees on both sides of straight; one faces the gap where its line meets the door's inner face 0.01 m or more inside the gap's two edges. */
const STEP_DEG = 2.5;
const MOST_DEG = 85;
const EDGE_M = 0.01;
/** A headset walker's head: kept on a point 1.08 m outside the door's middle (two steps ahead of one who stands before the door), 0.21 m and 0.35 m beside the gap's line on the door's side. */
const AIM_OUT_M = 1.08;
const AIM_BESIDE_M = [0.21, 0.35];
/** The hands' measure: a head 5.5 degrees off straight, toward the door's side. */
const HANDS_DEG = 5.5;

const follows = shutRows(world).follows;
const g = gapPoint(sources, 0);
const g1 = gapPoint(sources, 1);
const inward = [g1[0] - g[0], g1[2] - g[2]];
const door = thingOf(sources, GATE, 'door');
const doorSize = door.size ?? [0, 0, 0];
const thickM = Math.min(doorSize[0], doorSize[2]);
const side = Math.sign(-inward[1] * (door.centre[0] - g[0]) + inward[0] * (door.centre[2] - g[2])) || 1;
const across = [-inward[1] * side, inward[0] * side];
const way = wayOut(sources);
const r2 = (v: readonly number[]) => `[${v[0].toFixed(2)}, ${v[2].toFixed(2)}]`;

/** A copy of the escape that hands the steering side as it would to a walker so far along the way out, wherever he is, and with no point named on its parts (`leadsTo`; ./gap-leads.test.ts): the walk as it slid before a side led. */
const copyAt = (alongM: number): World => makeWorld(sources, systems.map((s): System => (s.name !== system.name ? s : { ...s, moving: (slot: unknown, tick: number, w: World) => { const m = s.moving!(slot as never, tick, w); const as = s.moving!({ ...(slot as object), alongM } as never, tick, w); return { ...m, shapes: [...as.shapes.filter((x) => x.id === GAP_STEER), ...m.shapes.filter((x) => x.id !== GAP_STEER)].map(({ leadsTo: _none, ...x }) => x) }; } })));
/** The round end asked first everywhere; and the side alone everywhere, as it was before the round end. */
const roundFirst = copyAt(Infinity);
const sideAlone = copyAt(-Infinity);

/** A state of the walk in the state in which the door follows the walker, the walker put at a point, his rig turned; the escape's slot knows where he is along the way out, as its own `make` has it. */
function stateAt(p: readonly number[], yawDeg: number, w: World): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  return { ...base, walker: { ...base.walker, rig: { p: [...p], yawDeg }, feet: [...p], table: { ...base.walker.table, at: follows, tools } }, slots: { ...base.slots, [UNIT]: { ...slotAt(mechanism, w, seed, follows), alongM: alongOf(way, p) } } } as unknown as WorldState;
}

/** A desktop's device with W held and no other key, no move of the mouse; the hands closed as the state has them. */
function deviceOf(state: WorldState): DesktopDevice {
  const device = new DesktopDevice(desktopNumbersOf(world));
  if (state.walker.grip.main) device.press(0);
  if (state.walker.grip.other) device.press(2);
  device.key('KeyW', true);
  return device;
}

/** W held from a place, his head turned at every tick as `yawOf` says for where he stands: whether he came through the gap, in how many ticks, whether he was set back, and where he stood at the end. */
function walk(p: readonly number[], yawOf: (feet: readonly number[]) => number, w: World): { through: boolean; ticks: number; setBack: boolean; endsAt: number[] } {
  let state = stateAt(p, yawOf(p), w);
  const device = deviceOf(state);
  let still = 0;
  for (let i = 1; i <= MOST_TICKS; i++) {
    state = { ...state, walker: { ...state.walker, rig: { ...state.walker.rig, yawDeg: yawOf(state.walker.feet) } } } as WorldState;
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
  let state = stateAt(gapPoint(sources, 3), yawDeg, sideAlone);
  const device = deviceOf(state);
  for (let i = 0; i < 10; i++) state = stepState(sideAlone, state, device.take()).state;
  return { yawDeg, inM: insideM(sources, state.walker.feet) };
}).sort((a, b) => a.inM - b.inM)[0].yawDeg;

/** Whether a body can stand at a place: no solid of the ground or of the systems, at the height of his body, within half a body of it. */
function free(p: readonly number[], w: World): boolean {
  const state = stateAt(p, yawOut, w);
  const shapes = [...w.ground.solids.map((s) => s.shape), ...w.systems.flatMap((s) => (s.moving?.(state.slots[s.name] as never, state.tick, w)?.shapes ?? []).filter((m) => m.solid).map((m) => m.shape))];
  return shapes.every((s) => topOf(s) <= p[1] + sources.config.walk.build.stepRiseM || bottomOf(s) >= p[1] + sources.config.walk.eyeHeightM || gapOrDepth(s, p[0], p[2]) >= half);
}

/** The free places of lines across the way, so far inside the door's middle. */
function placesOf(insideOfM: readonly number[], apartM: number, from: number, to: number, w: World): number[][] {
  const places: number[][] = [];
  for (const inM of insideOfM) {
    const on = gapPoint(sources, inM);
    for (let k = from; k <= to; k++) { const p = [on[0] + across[0] * apartM * k, on[1], on[2] + across[1] * apartM * k]; if (free(p, w)) places.push(p); }
  }
  return places;
}

/** How far beside the gap's line, toward the door's side, the straight line of a heading from a place meets the door's inner face; null where it does not go out toward the door. */
function meetsFaceAtM(p: readonly number[], yawDeg: number): number | null {
  const f = facing(yawDeg);
  const outward = -(f[0] * inward[0] + f[1] * inward[1]);
  if (!(outward > 1e-9)) return null;
  const toFaceM = (p[0] - g[0]) * inward[0] + (p[2] - g[2]) * inward[1] - thickM / 2;
  if (!(toFaceM > 0)) return null;
  const s = toFaceM / outward;
  return (p[0] + f[0] * s - g[0]) * across[0] + (p[2] + f[1] * s - g[2]) * across[1];
}

/** The headings of a place that face the gap, as how far off straight each is: over 0 toward the door's side. */
function facingOf(p: readonly number[]): number[] {
  const offs: number[] = [];
  for (let off = -MOST_DEG; off <= MOST_DEG; off += STEP_DEG) {
    // Which way round "toward the door's side" is in degrees of yaw is read from the plan, not typed.
    const yawDeg = yawOfOff(off);
    const at = meetsFaceAtM(p, yawDeg);
    if (at !== null && Math.abs(at) <= gapM / 2 - EDGE_M) offs.push(off);
  }
  return offs;
}
/** The yaw of a heading so many degrees off straight, toward the door's side where it is over 0. */
const turnsToDoor = ((): number => { const f = facing(yawOut + 1); return f[0] * across[0] + f[1] * across[1] > 0 ? 1 : -1; })();
function yawOfOff(off: number): number { return yawOut + off * turnsToDoor; }

/** What is wrong with a world at the headings that face the gap, from the places given. */
function facingFaults(places: readonly number[][], w: World): { faults: string[]; walks: number; most: number; least: number } {
  const faults: string[] = [];
  let [walks, most, least] = [0, -Infinity, Infinity];
  for (const p of places) for (const off of facingOf(p)) {
    walks += 1; most = Math.max(most, off); least = Math.min(least, off);
    const got = walk(p, () => yawOfOff(off), w);
    if (!got.through) faults.push(`from ${r2(p)} at ${off} degrees off straight he ${got.setBack ? 'is set back' : 'stands'} at ${r2(got.endsAt)} after ${got.ticks} ticks`);
  }
  return { faults, walks, most, least };
}

/** What is wrong with a world for one who walks straight at the door from the hall's line 0.75 m inside. */
function straightFaults(w: World): string[] {
  return placesOf([HALL_IN_M[1]], HALL_APART_M, 1, HALL_TO, w).map((p) => ({ p, ...walk(p, () => yawOut, w) })).filter((x) => !x.through).map((x) => `straight from ${r2(x.p)} he ${x.setBack ? 'is set back' : 'stands'} at ${r2(x.endsAt)}`);
}

describe('the round door\'s last gap for a walker whose heading is off straight (the deputy\'s notes n4000 and n4006)', () => {
  const hall = placesOf(HALL_IN_M, HALL_APART_M, HALL_FROM, HALL_TO, world);
  const pocket = placesOf(POCKET_IN_M, POCKET_APART_M, POCKET_FROM, POCKET_TO, world);

  it('takes him through at every heading that faces the gap, on both sides of straight, from the hall and from the pocket beside the gap', () => {
    expect(hall.length).toBeGreaterThanOrEqual(20);
    expect(pocket.length).toBeGreaterThanOrEqual(10);
    const got = facingFaults([...hall, ...pocket], world);
    expect(got.walks).toBeGreaterThanOrEqual(400);
    // On both sides of straight: toward the jamb's side and toward the door's side, 20 degrees and more.
    expect(got.least).toBeLessThanOrEqual(-20);
    expect(got.most).toBeGreaterThanOrEqual(20);
    console.log(`N4006 GAP off straight: ${hall.length} places of the hall and ${pocket.length} of the pocket, ${got.walks} headings that face the gap, from ${got.least} to ${got.most} degrees off straight; not through: ${got.faults.length}`);
    expect(got.faults.join('\n')).toBe('');
  }, 600_000);

  it('takes him through at the hands\' 5.5 degrees from the gap\'s own line, and with his head kept on a point two steps ahead beside the gap\'s line', () => {
    const faults: string[] = [];
    // The free places of the gap's own line: before the end of the corridor's wall the line lies in the wall.
    const lane = [HALL_IN_M[2], ...POCKET_IN_M].map((inM) => gapPoint(sources, inM)).filter((p) => free(p, world));
    expect(lane.length).toBeGreaterThanOrEqual(3);
    for (const p of lane) for (const off of [-HANDS_DEG, HANDS_DEG]) {
      const got = walk(p, () => yawOfOff(off), world);
      if (!got.through) faults.push(`from ${r2(p)} on the gap's line at ${off} degrees off straight he ${got.setBack ? 'is set back' : 'stands'} at ${r2(got.endsAt)}`);
    }
    for (const besideOfM of AIM_BESIDE_M) {
      const aim = [g[0] + across[0] * besideOfM - inward[0] * AIM_OUT_M, g[1], g[2] + across[1] * besideOfM - inward[1] * AIM_OUT_M];
      for (const p of [...hall, ...pocket]) {
        const got = walk(p, (feet) => headingOf(aim[0] - feet[0], aim[2] - feet[2]), world);
        if (!got.through) faults.push(`from ${r2(p)}, his head on ${r2(aim)}, he ${got.setBack ? 'is set back' : 'stands'} at ${r2(got.endsAt)}`);
      }
    }
    console.log(`N4006 GAP head on a point: ${AIM_BESIDE_M.length} points, ${hall.length + pocket.length} places each; not through: ${faults.length}`);
    expect(faults.join('\n')).toBe('');
  }, 600_000);

  it('takes one who walks straight at the door from the hall through, as before', () => {
    expect(placesOf([HALL_IN_M[1]], HALL_APART_M, 1, HALL_TO, world).length).toBeGreaterThanOrEqual(8);
    expect(straightFaults(world).join('\n')).toBe('');
  }, 600_000);

  it('hands the side alone, as it was, short of its near end; at the end and past it the round first, within the side\'s own footprint, and the side behind it', () => {
    const slot = slotAt(mechanism, world, seed, follows);
    const handed = (alongM: number) => system.moving!({ ...slot, alongM } as never, 0, world).shapes.filter((x) => x.id === GAP_STEER);
    const whole = gapSteer(world);
    expect(whole).not.toBeNull();
    // Short of the end: where the hall begins along the way out, the side alone and the same.
    expect(handed(alongOf(way, gapPoint(sources, 3)))).toEqual([whole]);
    // Past the end: in the gap itself.
    const past = handed(alongOf(way, g));
    expect(past.map((x) => x.shape.kind)).toEqual(['round', 'box']);
    expect(past.every((x) => x.solid && !x.touch)).toBe(true);
    const [round, ended] = past.map((x) => x.shape);
    if (round.kind !== 'round' || ended.kind !== 'box' || whole!.shape.kind !== 'box') throw new Error('the kinds are not a round and a box');
    // Within the side's own footprint and height: the round's rim and the ended side's corners lie in the side, or on its outline.
    for (let k = 0; k < 16; k++) expect(gapOrDepth(whole!.shape, round.centre[0] + round.radiusM * Math.cos((k * Math.PI) / 8), round.centre[2] + round.radiusM * Math.sin((k * Math.PI) / 8))).toBeLessThanOrEqual(1e-9);
    expect(gapOrDepth(whole!.shape, ended.centre[0], ended.centre[2])).toBeLessThan(0);
    expect(ended.size[0]).toBeLessThan(whole!.shape.size[0]);
    expect([ended.size[1], ended.size[2], ended.turnYDeg]).toEqual([whole!.shape.size[1], whole!.shape.size[2], whole!.shape.turnYDeg]);
    expect([topOf(round), bottomOf(round)]).toEqual([topOf(whole!.shape), bottomOf(whole!.shape)]);
    // The gap is as wide as it was: on the line through its middle the round is no nearer than the side.
    for (const inM of [0, 0.2, 0.4, 0.6]) { const on = gapPoint(sources, inM); expect(gapOrDepth(round, on[0], on[2])).toBeGreaterThanOrEqual(gapOrDepth(whole!.shape, on[0], on[2]) - 1e-9); }
  });

  it('fails on a broken copy: the round end asked first everywhere; the side alone everywhere', () => {
    // The round asked first everywhere: one who walks straight at the door from the hall stands where the round's rim leads back into the side.
    expect(straightFaults(roundFirst).join('\n')).toMatch(/straight from .* he stands/);
    // The side alone everywhere, as it was: off straight toward the door's side he stands beside the gap.
    const lane = gapPoint(sources, HALL_IN_M[2]);
    expect(walk(lane, () => yawOfOff(2 * HANDS_DEG), sideAlone).through).toBe(false);
    expect(facingFaults(pocket, sideAlone).faults.join('\n')).toMatch(/degrees off straight he stands/);
  }, 600_000);
});
