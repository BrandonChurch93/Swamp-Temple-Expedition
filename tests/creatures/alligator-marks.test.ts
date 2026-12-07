// The alligator hands the water its marks through the drawing's member `marks` (src/core/draw.ts, WaterMark; the
// lead's ruling n2410, Dec 4, 2026): one mark for each animal that went on along its line in the tick and is drawn,
// at that tick, with its place, heading, speed and strength as `wakeOf` reads them from the state of the tick; one
// with its body's heading and the speed 0 for the animal that lies at its rest at the landing, where its middle
// lies, while it lies there (`restMarkOf`; the lead's ruling n2483, Dec 4, 2026); and none for an animal that lies
// still anywhere else or is wholly under. At the arrival it comes up behind its rest and swims in to it (the lead's
// ruling n2500, Dec 4, 2026): at the tick of the landing's judged view its mark moves, lies in the frame of the
// camera of picture S01 (world/layout.json) and heads away from that camera; the marks of its swim in and of its
// rest lie in that frame, where the marks of its crossing lie behind that camera. The contract's
// own check finds no fault in them, the same state gives the same marks, and the picture of the tick carries them.
// The check is shown failing on broken copies.
import { describe, expect, it } from 'vitest';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots } from '../../src/capture/world.ts';
import { markFaultsOf, type WaterMark } from '../../src/core/draw.ts';
import type { World, WorldState } from '../../src/walk/contract.ts';
import { arrivalOf } from '../../src/walk/arrival.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { systems } from '../../src/creatures/systems.ts';
import { ALLIGATOR_PARTS, drawing } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, alligatorNumbers, onLine, restMarkOf, wakeOf, type AlligatorNumbers, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { sources } from './hall.ts';

const seed = sources.config.seed;
const UNITS = Object.keys(sources.config.units);
/** How near a number of a mark must come to the one counted from the state: the test's own. */
const NEAR = 1e-9;

type Marks = (slot: AlligatorSlot, tick: number, world: World) => readonly WaterMark[];
interface MTick { tick: number; state: WorldState; slot: AlligatorSlot }

/** A walk from a preset with no inputs: the state after every tick, and the alligator's part of it. */
function played(world: World, preset: string, ticks: number): MTick[] {
  const out: MTick[] = [];
  let state: WorldState = makeState(world, seed, preset);
  for (let i = 0; i < ticks; i += 1) {
    state = stepState(world, state, stillInputs(world)).state;
    out.push({ tick: state.tick, state, slot: slotOf<AlligatorSlot>(state, ALLIGATOR) });
  }
  return out;
}

/**
 * What is wrong with the marks handed in over a walk. At every tick: the contract finds no fault in the list; there
 * is one mark for each animal that `wakeOf` or `restMarkOf` gives one for, in the animals' order, and no other; each
 * names its animal's part and the alligator's unit and was born at the tick; one that goes on has the place,
 * heading, speed and strength of `wakeOf`; one at its rest has the place, heading and strength of `restMarkOf` and
 * the speed 0; and the same state asked twice gives the same list.
 */
function markFaults(ticks: MTick[], marks: Marks, world: World, n: AlligatorNumbers): string[] {
  const faults: string[] = [];
  for (const t of ticks) {
    const list = marks(t.slot, t.tick, world);
    for (const f of markFaultsOf(list, t.tick, UNITS)) faults.push(`tick ${t.tick}: ${f}`);
    const owed: { k: number; w: ReturnType<typeof wakeOf>; rest: ReturnType<typeof restMarkOf> }[] = [];
    t.slot.animals.forEach((a, k) => {
      const w = wakeOf(a, n);
      const rest = w === null ? restMarkOf(a, n) : null;
      if (w !== null || rest !== null) owed.push({ k, w, rest });
    });
    if (list.length !== owed.length) { faults.push(`tick ${t.tick}: ${list.length} marks are handed in and ${owed.length} animals went on, drawn, or lie at the rest.`); continue; }
    owed.forEach(({ k, w, rest }, i) => {
      const m = list[i];
      if (m.part !== ALLIGATOR_PARTS[k] || m.unit !== n.unit) faults.push(`tick ${t.tick}, animal ${k}: the mark names ${m.part} of ${m.unit}.`);
      if (m.bornTick !== t.tick) faults.push(`tick ${t.tick}, animal ${k}: the mark was born at tick ${m.bornTick}.`);
      if (w !== null) {
        if (Math.hypot(m.at[0] - w.p[0], m.at[1] - w.p[1], m.at[2] - w.p[2]) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark stands off its nose on its line.`);
        if (m.headingDeg === undefined || Math.abs(m.headingDeg - w.yawDeg) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark heads ${m.headingDeg} and the animal ${w.yawDeg}.`);
        if (m.speedMps === undefined || Math.abs(m.speedMps - w.speedMps) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark goes ${m.speedMps} m/s and the animal ${w.speedMps} m/s.`);
        if (Math.abs(m.strength - w.strong01) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark is ${m.strength} strong and the animal's wake ${w.strong01}.`);
      } else if (rest !== null) {
        if (Math.hypot(m.at[0] - rest.p[0], m.at[1] - rest.p[1], m.at[2] - rest.p[2]) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark stands off its middle at its rest.`);
        if (m.speedMps !== 0) faults.push(`tick ${t.tick}, animal ${k}: the mark at its rest moves (${m.speedMps} m/s) and the animal lies still.`);
        if (m.headingDeg === undefined || Math.abs(m.headingDeg - rest.yawDeg) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark at its rest heads ${m.headingDeg} and the animal ${rest.yawDeg}.`);
        if (Math.abs(m.strength - rest.strong01) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark is ${m.strength} strong and the animal at its rest ${rest.strong01}.`);
      }
    });
    if (JSON.stringify(marks(t.slot, t.tick, world)) !== JSON.stringify(list)) faults.push(`tick ${t.tick}: the same state gives other marks the second time.`);
  }
  return faults;
}

/** A camera of world/layout.json as the layout writes it. */
interface LayoutCamera { picture: string; picture_size: [number, number]; p: [number, number, number]; look_at: [number, number, number]; vfov_deg: number }

/** The camera of picture S01: the one of world/layout.json whose picture is the file the config's key S01 names. */
function cameraOfS01(): LayoutCamera {
  const file = (sources.config as unknown as { keys: Record<string, { file: string }> }).keys.S01.file;
  const name = (path: string) => path.slice(path.lastIndexOf('/') + 1);
  const cameras = (sources.layout as unknown as { areas: { cameras?: LayoutCamera[] }[] }).areas.flatMap((a) => a.cameras ?? []);
  const found = cameras.filter((c) => name(c.picture) === name(file));
  if (found.length !== 1) throw new Error(`The marks' test: ${found.length} cameras of world/layout.json have the picture of the key S01.`);
  return found[0];
}

/** Where a place falls in a camera's picture: across and down as shares of its width and height, and how far in front of the camera it lies (under 0: behind it). */
function inPicture(c: LayoutCamera, at: readonly [number, number, number]): { across01: number; down01: number; aheadM: number } {
  const sub = (a: readonly number[], b: readonly number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: readonly number[], b: readonly number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a: readonly number[]) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const ahead = unit(sub(c.look_at, c.p));
  const right = unit(cross(ahead, [0, 1, 0]));
  const up = cross(right, ahead);
  const high = Math.tan(((c.vfov_deg / 2) * Math.PI) / 180);
  const wide = (high * c.picture_size[0]) / c.picture_size[1];
  const d = sub(at, c.p);
  const aheadM = dot(d, ahead);
  return { across01: (dot(d, right) / aheadM / wide + 1) / 2, down01: (1 - dot(d, up) / aheadM / high) / 2, aheadM };
}

/** True where a place lies in a camera's picture: in front of it, and within its width and its height. */
function inFrame(c: LayoutCamera, at: readonly [number, number, number]): boolean {
  const at01 = inPicture(c, at);
  return at01.aheadM > 0 && at01.across01 >= 0 && at01.across01 <= 1 && at01.down01 >= 0 && at01.down01 <= 1;
}

/** What the marks' test saw, for the report. */
const seen = { firstRestTick: 0, firstSwimTick: 0, judgedTick: 0, judgedAcross01: 0, judgedDown01: 0, judgedAheadM: 0, judgedSpeedMps: 0, judgedAwayDeg: 0, restAcross01: 0, restDown01: 0, restAheadM: 0, crossingBehindM: [0, 0] as [number, number] };

describe('the alligator hands the water its marks through the drawing', () => {
  const world = makeWorld(sources, systems);
  const n = alligatorNumbers(world);
  const a = arrivalOf(world);
  const own: Marks = (slot, tick, w) => drawing.marks!(slot, tick, w);
  // Its swim in to its rest (the lead's ruling n2500, Dec 4, 2026), by a sum of the test's own from the config's two
  // numbers and the walk's timetable: how far short of its rest its nose is at a tick, and the first tick it is at its rest.
  const build = (sources.config as unknown as { creatures: { alligator: { build: { swimInM: number; swimInMps: number } } } }).creatures.alligator.build;
  const shortAt = (tick: number): number => {
    const short = build.swimInM + (a.afloatTick - Math.max(tick, a.upFromTick)) * build.swimInMps * world.tickSeconds;
    return short > 1e-9 ? short : 0;
  };
  let restTick = a.afloatTick;
  while (shortAt(restTick) > 0) restTick += 1;
  /** How long the walks of these tests run: a second past the tick it comes to its rest. */
  const END = restTick + 60;

  it('Arrival: a mark at every tick of its crossing behind the boat, heading as the walk reads a heading; none while it lies under; a moving one at every tick of its swim in, from the tick it comes up behind its rest; and one with the speed 0 while it lies at its rest', () => {
    expect(restTick).toBeGreaterThan(a.afloatTick);
    const ticks = played(world, 'start', END);
    expect(markFaults(ticks, own, world, n)).toEqual([]);
    const lists = ticks.map((t) => own(t.slot, t.tick, world));
    const moving = ticks.filter((_, i) => lists[i].some((m) => (m.speedMps as number) > 0)).map((t) => t.tick);
    // It moves on its crossing, from the first tick to the last before it is under; and on its swim in, from the first tick it is drawn to the tick it comes to its rest.
    const crossing = moving.filter((tick) => tick < a.underTick);
    const swim = moving.filter((tick) => tick > a.upFromTick);
    expect(crossing.length + swim.length).toBe(moving.length);
    expect(crossing[0]).toBe(1);
    expect(crossing.at(-1)).toBe(a.underTick - 1);
    expect(crossing.length).toBe(a.underTick - 1);
    expect(swim[0]).toBe(a.upFromTick + 1);
    expect(swim.at(-1)).toBe(restTick);
    expect(swim.length).toBe(restTick - a.upFromTick);
    // The heading is the walk's: the way from its place at one tick to its place at the next, as the walk reads it.
    const first = lists[0][0];
    const next = lists[1][0];
    expect(first.headingDeg).toBeCloseTo(headingOf(next.at[0] - first.at[0], next.at[2] - first.at[2]), 6);
    expect(first.strength).toBe(1);
    expect(first.part).toBe(ALLIGATOR_PARTS[0]);
    // Under, from the end of the crossing until it comes up: no mark at all.
    const none = ticks.filter((_, i) => lists[i].length === 0).map((t) => t.tick);
    expect(none[0]).toBe(a.underTick);
    expect(none.at(-1)).toBe(a.upFromTick);
    expect(none.length).toBe(a.upFromTick - a.underTick + 1);
    // The swim in: one mark a tick, at its nose on the water, on its line carried straight back past its start;
    // stronger as it comes up and whole from the tick it lies afloat; heading as its line heads, at the config's speed.
    const way = headingOf(n.lines[0].points[1][0] - n.lines[0].points[0][0], n.lines[0].points[1][2] - n.lines[0].points[0][2]);
    const rising = lists[a.upFromTick][0];
    const judged = lists[a.afloatTick - 1][0];
    expect(rising.strength).toBeGreaterThan(0);
    expect(rising.strength).toBeLessThan(lists[a.upFromTick + 30][0].strength);
    expect(judged.strength).toBe(1);
    for (const tick of swim) {
      const mark = lists[tick - 1][0];
      expect(lists[tick - 1].length).toBe(1);
      expect(mark.headingDeg).toBeCloseTo(way, 6);
      const nose = onLine(n.lines[0], n.restM - shortAt(tick)).p;
      expect(Math.hypot(mark.at[0] - nose[0], mark.at[2] - nose[2])).toBeLessThan(1e-6);
      if (tick > a.upFromTick + 1 && tick < restTick) {
        const was = lists[tick - 2][0];
        expect(mark.speedMps).toBeCloseTo(build.swimInMps, 6);
        expect(headingOf(mark.at[0] - was.at[0], mark.at[2] - was.at[2])).toBeCloseTo(way, 4);
      }
    }
    // At the tick of the landing's judged view its nose is the config's metres short of its rest, and it moves.
    const restNose = onLine(n.lines[0], n.restM).p;
    expect(Math.hypot(judged.at[0] - restNose[0], judged.at[2] - restNose[2])).toBeCloseTo(build.swimInM, 6);
    expect(judged.speedMps).toBeCloseTo(build.swimInMps, 6);
    // At its rest: one mark at every tick after the one it comes to its rest in, at the middle of its solid on the water, whole, with the speed 0.
    const still = ticks.filter((_, i) => lists[i].some((m) => m.speedMps === 0)).map((t) => t.tick);
    expect(still[0]).toBe(restTick + 1);
    expect(still.at(-1)).toBe(ticks.at(-1)!.tick);
    expect(still.length).toBe(ticks.at(-1)!.tick - restTick);
    const lying = lists[restTick][0];
    const last = lists.at(-1)![0];
    expect(lying.strength).toBe(1);
    expect(last.strength).toBe(1);
    expect(Math.hypot(lying.at[0] - a.rest[0], lying.at[2] - a.rest[2])).toBeLessThan(1e-6);
    expect(last.at).toEqual(lying.at);
    // It heads as its line heads at its rest: the way it swam in, and the way it glides off when the walker leaves the landing.
    expect(last.headingDeg).toBe(lying.headingDeg);
    expect(last.headingDeg).toBeCloseTo(way, 6);
    expect(last.part).toBe(ALLIGATOR_PARTS[0]);
    Object.assign(seen, { firstRestTick: still[0], firstSwimTick: swim[0], judgedTick: a.afloatTick, judgedSpeedMps: judged.speedMps });
  });

  it('S01: at the tick of the landing\'s judged view its mark lies in the frame of the camera of picture S01, moves, and heads away from that camera; every mark of its swim in and of its rest lies in that frame, and the marks of its crossing lie behind that camera', () => {
    const camera = cameraOfS01();
    const ticks = played(world, 'start', END);
    const framed = (marks: Marks) => ticks.filter((t) => marks(t.slot, t.tick, world).some((m) => inFrame(camera, m.at))).map((t) => t.tick);
    // In the frame: at every tick from the first it is drawn as it comes up, and at no tick before.
    const mine = framed(own);
    expect(mine[0]).toBe(a.upFromTick + 1);
    expect(mine.length).toBe(ticks.at(-1)!.tick - a.upFromTick);
    const crossing = ticks.slice(0, a.underTick - 1).map((t) => inPicture(camera, own(t.slot, t.tick, world)[0].at).aheadM);
    expect(Math.max(...crossing)).toBeLessThan(0);
    // The judged view is the config's (views, landing.test): its tick is the tick the timetable has the animal afloat.
    const view = (sources.config as unknown as { views: Record<string, { state: { preset: string; tick: number } }> }).views['landing.test'].state;
    expect(view.preset).toBe('start');
    expect(view.tick).toBe(a.afloatTick);
    // A mark that moves, in the frame, heading away: the way it heads and the way the camera looks, seen from above, lie less than a quarter turn apart.
    const movesAway = (marks: Marks): { across01: number; down01: number; aheadM: number; awayDeg: number; speedMps: number }[] => {
      const t = ticks[view.tick - 1];
      const look = headingOf(camera.look_at[0] - camera.p[0], camera.look_at[2] - camera.p[2]);
      return marks(t.slot, t.tick, world).filter((m) => (m.speedMps as number) > 0 && inFrame(camera, m.at)).map((m) => {
        const apart = Math.abs((((m.headingDeg as number) - look + 540) % 360) - 180);
        return { ...inPicture(camera, m.at), awayDeg: apart, speedMps: m.speedMps as number };
      }).filter((m) => m.awayDeg < 90);
    };
    const judged = movesAway(own);
    expect(judged.length).toBe(1);
    const rest = inPicture(camera, own(ticks.at(-1)!.slot, ticks.at(-1)!.tick, world)[0].at);
    // It swims in from the right of its rest and from nearer: at the judged tick its mark lies further across the picture and lower than the mark of its rest.
    expect(judged[0].across01).toBeGreaterThan(rest.across01);
    expect(judged[0].down01).toBeGreaterThan(rest.down01);
    Object.assign(seen, { judgedAcross01: judged[0].across01, judgedDown01: judged[0].down01, judgedAheadM: judged[0].aheadM, judgedAwayDeg: judged[0].awayDeg, restAcross01: rest.across01, restDown01: rest.down01, restAheadM: rest.aheadM, crossingBehindM: [-Math.max(...crossing), -Math.min(...crossing)] });
    // Broken: as it was before (straight up at its rest, where it lay still at the judged tick) nothing moves in the frame at that tick; and with no mark for an animal that lies still, none of its rest lies in the frame.
    const wake = ticks[view.tick - 1].slot.beat;
    const straight: Marks = (slot, tick, w) => own(tick > a.upFromTick ? { beat: wake, animals: [{ line: 0, alongM: n.restM, deepM: slot.animals[0].deepM }] } : slot, tick, w);
    expect(movesAway(straight)).toEqual([]);
    const old: Marks = (slot, tick, w) => own(slot, tick, w).filter((m) => (m.speedMps as number) > 0);
    expect(framed(old).at(-1)).toBe(restTick);
  });

  it('Picture: the whole picture of a tick of the crossing carries the alligator\'s mark, the picture of the judged tick the moving one of its swim in, and the picture of a tick at its rest the one of its rest', () => {
    const whole = makeWorld(sources, gatherSystems());
    const roundSides = (sources.config as unknown as { engine: { standInRoundSidesCount: number } }).engine.standInRoundSidesCount;
    const seam = walkSeam(whole, gatherDrawings(), { roundSides, handsSlots: gatherHandsSlots() });
    const ticks = played(whole, 'start', END);
    const mine = (t: MTick) => (seam.picture(t.state).waterMarks ?? []).filter((m) => m.unit === n.unit);
    const crossing = ticks[9];
    expect(mine(crossing).length).toBe(1);
    expect(mine(crossing)).toEqual([...own(crossing.slot, crossing.tick, whole)]);
    const under = ticks[a.underTick + 9];
    expect(mine(under)).toEqual([]);
    const judged = ticks[a.afloatTick - 1];
    expect(mine(judged).length).toBe(1);
    expect(mine(judged)).toEqual([...own(judged.slot, judged.tick, whole)]);
    expect(mine(judged)[0].speedMps as number).toBeGreaterThan(0);
    const atRest = ticks.at(-1)!;
    expect(mine(atRest).length).toBe(1);
    expect(mine(atRest)).toEqual([...own(atRest.slot, atRest.tick, whole)]);
    expect(mine(atRest)[0].speedMps).toBe(0);
  });

  it('Pass: no mark while it waits at the corner, a mark at every tick of its glide past the broken end, and none once it lies under', () => {
    const ticks = played(world, 'setback.boardwalk.end', 1200);
    expect(markFaults(ticks, own, world, n)).toEqual([]);
    const lists = ticks.map((t) => own(t.slot, t.tick, world));
    expect(lists.filter((l) => l.length > 0).length).toBeGreaterThan(100);
    // Away from its rest it hands none that stands still.
    expect(lists.some((l) => l.some((m) => m.speedMps === 0))).toBe(false);
    expect(lists.at(-1)).toEqual([]);
  });

  it('Marks, broken: a mark born a tick late, one for an animal that lies wholly under, none at its rest, one at its rest that moves, one with no heading, and none at all all fail', () => {
    const ticks = played(world, 'start', END);
    const late: Marks = (slot, tick, w) => own(slot, tick, w).map((m) => ({ ...m, bornTick: tick + 1 }));
    expect(markFaults(ticks, late, world, n).join(' ')).toMatch(/was born at tick/);
    const under: Marks = (slot, tick, w) => (tick === a.underTick + 30 ? [{ part: ALLIGATOR_PARTS[0], unit: n.unit, at: [0, 0, 0], bornTick: tick, strength: 1, headingDeg: 0, speedMps: 1 }] : own(slot, tick, w));
    expect(markFaults(ticks, under, world, n).join(' ')).toMatch(/1 marks are handed in and 0 animals went on/);
    const noRest: Marks = (slot, tick, w) => own(slot, tick, w).filter((m) => (m.speedMps as number) > 0);
    expect(markFaults(ticks, noRest, world, n).join(' ')).toMatch(/0 marks are handed in and 1 animals went on, drawn, or lie at the rest/);
    const restMoves: Marks = (slot, tick, w) => own(slot, tick, w).map((m) => (m.speedMps === 0 ? { ...m, speedMps: 1 } : m));
    expect(markFaults(ticks, restMoves, world, n).join(' ')).toMatch(/the mark at its rest moves/);
    const aside: Marks = (slot, tick, w) => own(slot, tick, w).map((m) => (m.speedMps === 0 ? { ...m, at: [m.at[0] + 1, m.at[1], m.at[2]] as [number, number, number] } : m));
    expect(markFaults(ticks, aside, world, n).join(' ')).toMatch(/stands off its middle at its rest/);
    const blind: Marks = (slot, tick, w) => own(slot, tick, w).map(({ headingDeg: _heading, ...m }) => m);
    expect(markFaults(ticks, blind, world, n).join(' ')).toMatch(/the mark heads undefined/);
    expect(markFaults(ticks, blind, world, n).join(' ')).toMatch(/the mark at its rest heads undefined/);
    const none: Marks = () => [];
    expect(markFaults(ticks, none, world, n).length).toBeGreaterThan(a.underTick - 2);
  });

  it('prints what it saw', () => {
    console.log(`MARKS swim in from tick ${seen.firstSwimTick}; at the judged tick ${seen.judgedTick} in S01's picture ${(100 * seen.judgedAcross01).toFixed(1)}% across, ${(100 * seen.judgedDown01).toFixed(1)}% down, ${seen.judgedAheadM.toFixed(2)} m ahead, ${seen.judgedSpeedMps.toFixed(2)} m/s, heading ${seen.judgedAwayDeg.toFixed(1)} degrees off the camera's look`);
    console.log(`MARKS first tick at its rest ${seen.firstRestTick}; in S01's picture ${(100 * seen.restAcross01).toFixed(1)}% across, ${(100 * seen.restDown01).toFixed(1)}% down, ${seen.restAheadM.toFixed(2)} m ahead; the crossing ${seen.crossingBehindM[0].toFixed(2)} to ${seen.crossingBehindM[1].toFixed(2)} m behind the camera`);
    expect(seen.firstRestTick).toBeGreaterThan(0);
  });
});
