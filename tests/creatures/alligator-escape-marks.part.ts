// The two alligators of the escape and the water's marks (kit/addenda/009, rule 9: "Each then makes off along its
// line and draws a wake."; the lead's note n2590 of Dec 4, 2026, point 3). The water's own surface draws the wake
// from the mark an animal hands it (kit/03-METHOD.md, Water; the lead's ruling n2410), so what this part holds is
// the mark: over the performer's whole take, at every tick of the beat of the two,
//   Marks   each of the two hands one mark at every tick at which the walk's timetable has it draw a wake
//           (src/walk/scatter.ts, `scatterAt(world, boatM).wake`: drawn, and making off along its line), with a
//           speed above 0 and a strength above 0 that never rises; and none at any other tick of the beat: none
//           while it lies at its rest before it makes off, and none once it is wholly under, to the take's end.
//           Each has one unbroken run of such ticks, as long as the other's; the run begins at full strength,
//           after ticks at its rest, and ends weak, as it sinks.
// The boat's metres are read as the alligator's system reads them: from the state before the tick (one tick behind
// the boat, the walk's contract; the lead's note n2350, point 2). The check is shown failing on broken copies.
// The take is the performer's (src/perform/), read here and not changed. It is stepped once, by ./whole-take.ts,
// for this part and the parts beside it (the lead's note n2550, point 7); the file that vitest runs is
// ./whole-take.test.ts.
import { describe, expect, it } from 'vitest';
import { markFaultsOf, type WaterMark } from '../../src/core/draw.ts';
import type { World } from '../../src/walk/contract.ts';
import { slotOf } from '../../src/walk/state.ts';
import { scatterAt } from '../../src/walk/scatter.ts';
import { ALLIGATOR_PARTS, drawing } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, onLine, shows, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { sources } from './hall.ts';
import { real, watchWholeTake } from './whole-take.ts';

const n = alligatorNumbers(real);
const UNITS = Object.keys(sources.config.units);
/** The tests' own: below this strength a run's last mark is weak; and the strength a broken copy hands once under. */
const OWN = { weakBelow: 0.05, brokenStrength: 0.5 } as const;

type Marks = (slot: AlligatorSlot, tick: number, world: World) => readonly WaterMark[];
const own: Marks = (slot, tick, w) => drawing.marks!(slot, tick, w);

/** One tick of the beat of the two: the alligator's part of the state after it, and the boat's metres before it. */
interface ETick { tick: number; slot: AlligatorSlot; boatM: number }
const ticks: ETick[] = [];
let lastTick = -1;

watchWholeTake((was, _inputs, state) => {
  lastTick = state.tick;
  const slot = slotOf<AlligatorSlot>(state, ALLIGATOR);
  if (slot.beat < 0 || BEATS[slot.beat] !== 'scatter') return;
  const part = was.slots[n.boatUnit] as { boatM?: unknown } | undefined;
  const boatM = part !== undefined && typeof part.boatM === 'number' && Number.isFinite(part.boatM) ? part.boatM : 0;
  ticks.push({ tick: state.tick, slot: structuredClone(slot), boatM });
});

/** The run of an animal's marks: its first and last tick, their count, the strengths at both ends and the top speed. */
interface Run { part: string; first: number; last: number; count: number; strongFirst: number; strongLast: number; topMps: number }

/** What is wrong with the marks handed in over the beat of the two, and the run of each animal's marks. */
function read(marks: Marks): { faults: string[]; runs: Run[] } {
  const faults: string[] = [];
  const runs: (Run | null)[] = ALLIGATOR_PARTS.map(() => null);
  const ended: boolean[] = ALLIGATOR_PARTS.map(() => false);
  for (const t of ticks) {
    const list = marks(t.slot, t.tick, real);
    for (const f of markFaultsOf(list, t.tick, UNITS)) faults.push(`tick ${t.tick}: ${f}`);
    const table = scatterAt(real, t.boatM);
    if (t.slot.animals.length !== ALLIGATOR_PARTS.length) faults.push(`tick ${t.tick}: ${t.slot.animals.length} animals in the beat of the two.`);
    for (const m of list) if (!(ALLIGATOR_PARTS as readonly string[]).includes(m.part)) faults.push(`tick ${t.tick}: a mark of "${m.part}", which is neither of the two.`);
    t.slot.animals.forEach((a, i) => {
      const part = ALLIGATOR_PARTS[i];
      const at = table[n.escapeLines.indexOf(a.line)];
      const got = list.filter((m) => m.part === part);
      if (at === undefined) { faults.push(`tick ${t.tick}: ${part} lies on line ${a.line}, which is none of the escape's.`); return; }
      if (!at.wake) {
        if (got.length > 0) faults.push(`tick ${t.tick}: ${part} hands ${got.length} mark(s) where the walk's timetable has no wake of it (${at.where}, ${shows(a, n) ? 'shown' : 'wholly under'}).`);
        if (runs[i] !== null) ended[i] = true;
        return;
      }
      if (got.length !== 1) { faults.push(`tick ${t.tick}: ${part} makes off afloat and hands ${got.length} marks; one is owed.`); return; }
      const m = got[0];
      const speed = m.speedMps ?? 0;
      if (!(speed > 0)) faults.push(`tick ${t.tick}: the mark of ${part} has the speed ${speed}; it makes off.`);
      if (!(m.strength > 0 && m.strength <= 1)) faults.push(`tick ${t.tick}: the mark of ${part} has the strength ${m.strength}.`);
      const run = runs[i];
      if (run === null) { runs[i] = { part, first: t.tick, last: t.tick, count: 1, strongFirst: m.strength, strongLast: m.strength, topMps: speed }; return; }
      if (ended[i]) faults.push(`tick ${t.tick}: ${part} hands a mark again after its run of marks had ended at tick ${run.last}.`);
      if (t.tick !== run.last + 1) faults.push(`tick ${t.tick}: the run of ${part} is broken after tick ${run.last}.`);
      if (m.strength > run.strongLast) faults.push(`tick ${t.tick}: the strength of ${part} rises from ${run.strongLast} to ${m.strength}.`);
      run.last = t.tick; run.count += 1; run.strongLast = m.strength; run.topMps = Math.max(run.topMps, speed);
    });
  }
  const whole: Run[] = [];
  runs.forEach((run, i) => {
    if (run === null) { faults.push(`${ALLIGATOR_PARTS[i]} hands no mark in the whole beat.`); return; }
    whole.push(run);
    if (run.strongFirst !== 1) faults.push(`${run.part} begins its run at the strength ${run.strongFirst}; afloat it is 1.`);
    if (!(run.strongLast < OWN.weakBelow)) faults.push(`${run.part} ends its run at the strength ${run.strongLast}; as it sinks it ends below ${OWN.weakBelow}.`);
    if (ticks.length > 0 && !(run.first > ticks[0].tick)) faults.push(`${run.part} hands a mark at the beat's first tick; it lies at its rest first.`);
    if (!(run.last < lastTick)) faults.push(`${run.part} still hands a mark at the take's last tick.`);
  });
  if (whole.length === 2 && whole[0].count !== whole[1].count) faults.push(`the runs differ: ${whole[0].count} ticks of ${whole[0].part}, ${whole[1].count} of ${whole[1].part}.`);
  return { faults, runs: whole };
}

describe("the escape's two hand the water their marks (kit/addenda/009, rule 9; the lead's note n2590, point 3)", () => {
  it('the take is whole: it comes to the beat of the two and ends in it', () => {
    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks[ticks.length - 1].tick).toBe(lastTick);
    for (let i = 1; i < ticks.length; i += 1) expect(ticks[i].tick).toBe(ticks[i - 1].tick + 1);
  });

  it("Marks: each of the two hands one mark at every tick the walk's timetable has it draw a wake, and none at its rest before or once it is under", () => {
    const { faults, runs } = read(own);
    console.log(`Escape: the beat of the two runs from tick ${ticks[0].tick} to ${lastTick}. ${runs.map((r) => `${r.part}: a mark at each of ${r.count} ticks, ${r.first} to ${r.last}, strength ${r.strongFirst.toFixed(3)} falling to ${r.strongLast.toFixed(3)}, top speed ${r.topMps.toFixed(3)} m/s`).join('; ')}.`);
    expect(faults).toEqual([]);
    expect(runs.length).toBe(2);
  });

  it('Marks, broken: a drawing that hands none for the second animal; and one that goes on handing a mark once an animal is under', () => {
    const noSecond: Marks = (slot, tick, w) => own(slot, tick, w).filter((m) => m.part !== ALLIGATOR_PARTS[1]);
    expect(read(noSecond).faults.length).toBeGreaterThan(0);
    const onceUnder: Marks = (slot, tick, w) => [
      ...own(slot, tick, w),
      ...slot.animals.flatMap((a, i): WaterMark[] => (shows(a, n) ? [] : [{ part: ALLIGATOR_PARTS[i], unit: n.unit, at: onLine(n.lines[a.line], a.alongM).p, bornTick: tick, strength: OWN.brokenStrength, headingDeg: 0, speedMps: 1 }])),
    ];
    const under = read(onceUnder).faults;
    expect(under.length).toBeGreaterThan(0);
    expect(under.some((f) => f.includes('wholly under'))).toBe(true);
  });
});
