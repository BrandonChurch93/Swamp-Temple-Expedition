// The alligator's mark for a wake (kit/03-METHOD.md, Water; the lead's ruling n2410, Dec 4, 2026): the water's own
// surface draws the wake, and whoever moves through the water gives the mark and draws nothing of a wake itself.
// The alligator's part of the state says, in every tick in which an animal went on along its line, how far its nose
// went (`wentM`), and `wakeOf` reads the mark from the state of that tick alone: where, heading, speed, how strong.
// The check is shown failing on broken copies of what it guards.
import { describe, expect, it } from 'vitest';
import type { World, WorldState } from '../../src/walk/contract.ts';
import { arrivalBegins, arrivalOf } from '../../src/walk/arrival.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { systems } from '../../src/creatures/systems.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, onLine, shows, wakeOf, type AlligatorNumbers, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { sources } from './hall.ts';

const seed = sources.config.seed;
/** How near a number of the mark must come to the one counted from the state, in metres, degrees or metres a second: the test's own. */
const NEAR = 1e-9;

interface WTick { tick: number; before: AlligatorSlot; slot: AlligatorSlot }

/** A walk from a preset with no inputs: the alligator's part of the state before and after every tick. */
function played(world: World, preset: string, ticks: number): WTick[] {
  const out: WTick[] = [];
  let state: WorldState = makeState(world, seed, preset);
  for (let i = 0; i < ticks; i += 1) {
    const before = slotOf<AlligatorSlot>(state, ALLIGATOR);
    state = stepState(world, state, stillInputs(world)).state;
    out.push({ tick: state.tick, before, slot: slotOf<AlligatorSlot>(state, ALLIGATOR) });
  }
  return out;
}

/**
 * What is wrong with the marks of a walk. In every tick, for every animal: the way written beside it is the way its
 * nose went along its line since the tick before, and none where it went none or changed its line; it gives a mark
 * exactly where it went on and is drawn; the mark stands at its nose on its line, heads as the line does there,
 * goes as fast as the way of the tick says, and is as strong as the share of it above the water.
 */
function wakeFaults(ticks: WTick[], n: AlligatorNumbers): string[] {
  const faults: string[] = [];
  for (const t of ticks) {
    t.slot.animals.forEach((a, k) => {
      const was = t.before.animals[k];
      const went = was !== undefined && was.line === a.line ? a.alongM - was.alongM : 0;
      const says = a.wentM ?? 0;
      if (Math.abs(says - Math.max(went, 0)) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: its nose went ${went} m along its line and the state says ${says} m.`);
      if (a.wentM !== undefined && !(a.wentM > 0)) faults.push(`tick ${t.tick}, animal ${k}: the state writes a way of ${a.wentM} m; an animal that lay still carries none.`);
      const mark = wakeOf(a, n);
      const owed = went > 0 && shows(a, n);
      if (owed && mark === null) faults.push(`tick ${t.tick}, animal ${k}: it went on, afloat, and gives no mark.`);
      if (!owed && mark !== null) faults.push(`tick ${t.tick}, animal ${k}: it gives a mark and ${went > 0 ? 'is wholly under' : 'lay still'}.`);
      if (mark === null) return;
      const on = onLine(n.lines[a.line], a.alongM);
      if (Math.hypot(mark.p[0] - on.p[0], mark.p[1] - on.p[1], mark.p[2] - on.p[2]) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark stands off its nose on its line.`);
      if (Math.abs(mark.yawDeg - on.yawDeg) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark heads ${mark.yawDeg} and the line ${on.yawDeg}.`);
      if (Math.abs(mark.speedMps - went / n.tickSeconds) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark goes ${mark.speedMps} m/s and the animal ${went / n.tickSeconds} m/s.`);
      const strong = 1 - a.deepM / n.underDepthM;
      if (Math.abs(mark.strong01 - strong) > NEAR || !(mark.strong01 > 0) || mark.strong01 > 1) faults.push(`tick ${t.tick}, animal ${k}: the mark is ${mark.strong01} strong and ${strong} of the animal is above the water.`);
    });
  }
  return faults;
}

describe('the alligator gives the water its mark for a wake, and draws none', () => {
  const world = makeWorld(sources, systems);
  const n = alligatorNumbers(world);
  const a = arrivalOf(world);

  it('Arrival: it gives a mark at every tick of its crossing behind the boat, weaker as it goes under, and none as it comes up at its rest', () => {
    const from = makeState(world, seed, 'start');
    expect(arrivalBegins(world, { preset: 'start', table: from.walker.table })).toBe(true);
    const ticks = played(world, 'start', a.afloatTick + 60);
    expect(wakeFaults(ticks, n)).toEqual([]);
    const marks = ticks.map((t) => wakeOf(t.slot.animals[0], n));
    // On the line of the crossing, every tick that it is drawn; from the line's end on, none.
    const gives = ticks.filter((_, i) => marks[i] !== null).map((t) => t.tick);
    expect(gives[0]).toBe(1);
    expect(gives.at(-1)).toBe(a.underTick - 1);
    expect(gives.length).toBe(a.underTick - 1);
    // Afloat it is at its strongest; as it goes under, weaker with every tick.
    expect(marks[0]!.strong01).toBe(1);
    const sinking = marks.slice(a.underFromTick, a.underTick - 1).map((m) => m!.strong01);
    expect(sinking.length).toBeGreaterThan(10);
    expect(sinking.every((s, i) => i === 0 || s < sinking[i - 1])).toBe(true);
    // As it comes up at its rest it goes nowhere: no mark, though it is drawn.
    for (const t of ticks.slice(a.upFromTick, a.afloatTick)) {
      expect(shows(t.slot.animals[0], n)).toBe(true);
      expect(t.slot.animals[0].wentM).toBeUndefined();
    }
  });

  it('Pass: on its own glide past the broken end the mark goes at the speed of its glide, weaker as it slides under, and ends where it stops', () => {
    const ticks = played(world, 'setback.boardwalk.end', 1200);
    expect(BEATS[ticks[0].slot.beat]).toBe('pass');
    expect(wakeFaults(ticks, n)).toEqual([]);
    const marks = ticks.map((t) => wakeOf(t.slot.animals[0], n)).filter((m) => m !== null);
    expect(marks.length).toBeGreaterThan(100);
    const glide = n.glideTickM / n.tickSeconds;
    for (const m of marks.slice(0, -1)) expect(m!.speedMps).toBeCloseTo(glide, 9);
    expect(marks[0]!.strong01).toBe(1);
    // It slides under a little past the end, as it glides on: the mark is never stronger than the tick before, and weaker by the time it stops.
    expect(marks.every((m, i) => i === 0 || m!.strong01 <= marks[i - 1]!.strong01)).toBe(true);
    expect(marks.at(-1)!.strong01).toBeLessThan(1);
    // At the end of the walk it lies under at the end of its beat: still, not drawn, and no mark.
    expect(wakeOf(ticks.at(-1)!.slot.animals[0], n)).toBeNull();
    expect(ticks.at(-1)!.slot.animals[0].wentM).toBeUndefined();
  });

  it('Marks, broken: a state that writes no way, one that writes it for an animal that lay still, and a mark for one wholly under all fail', () => {
    const ticks = played(world, 'start', a.afloatTick + 60);
    // The state as it was before the mark: no way written beside any animal.
    const none = ticks.map((t) => ({ ...t, slot: { ...t.slot, animals: t.slot.animals.map((x) => ({ line: x.line, alongM: x.alongM, deepM: x.deepM })) } }));
    const noneFaults = wakeFaults(none, n);
    expect(noneFaults.length).toBeGreaterThan(a.underTick - 2);
    expect(noneFaults[0]).toMatch(/the state says 0 m/);
    // A way written for the animal as it lies afloat and still at its rest.
    const still = ticks.map((t) => (t.tick === a.afloatTick + 30 ? { ...t, slot: { ...t.slot, animals: t.slot.animals.map((x) => ({ ...x, wentM: n.glideTickM })) } } : t));
    expect(wakeFaults(still, n).join(' ')).toMatch(/it gives a mark and lay still/);
    // A way written for the animal while it is wholly under, between the line's end and its rest.
    const under = ticks.map((t) => (t.tick === a.underTick + 5 ? { ...t, slot: { ...t.slot, animals: t.slot.animals.map((x) => ({ ...x, wentM: n.glideTickM })) } } : t));
    const underFaults = wakeFaults(under, n);
    expect(underFaults.length).toBeGreaterThan(0);
    expect(underFaults.some((f) => /gives a mark/.test(f))).toBe(false);
    expect(underFaults.join(' ')).toMatch(/the state says/);
  });
});
