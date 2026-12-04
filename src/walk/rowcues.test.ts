// The cues of a mechanism are those of the row that the act set off (./state.ts, `cuesOfStep`). An area may hold
// several rows of one mechanism, each set off by its own acts and each with its own cues: the cut of a rope and the
// going past a log that swings, the right ring and the ring out of its turn, each part of the collapse. A step
// gives the cues of the rows its act set off and of no other row of that name. Every name is read from the table.
// A row marked `cuesLater` is the one kind left out: its change comes after the act (the wave that is born as the
// boat leaves, reaches the boat and passes it), its unit's system gives its cues then, and the walk gives none at the act.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { cuesOfStep, makeWorld } from './state.ts';
import { startWalk, step } from './step.ts';
import { allMechanisms, outlineOf } from './table.ts';
import type { MechanismRow, StepResult } from './types.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const world = makeWorld(sources, []);
const table = world.table;
const rows = allMechanisms(table);
const named = new Set(rows.map((m) => m.id));
/** The rows that an act sets off, in the table's order. */
const setOffBy = (act: string): MechanismRow[] => rows.filter((m) => m.setOffBy.includes(act));
const cuesOfRows = (of: MechanismRow[]) => of.flatMap((m) => (m.cuesLater ? [] : m.cues ?? []).map((cue) => ({ cue, from: m.id })));
/** A broken copy of the walk's rule: the mark is not read, so a row's cues fall at the act whatever it says. */
const cuesOfRowsUnmarked = (of: MechanismRow[]) => of.flatMap((m) => (m.cues ?? []).map((cue) => ({ cue, from: m.id })));
/** The cues a step gives for its mechanisms: those that name a mechanism as where they come from. */
const given = (r: StepResult) => cuesOfStep(world, r).filter((c) => named.has(c.from));
/** A broken copy, as it stood before: a mechanism's row looked up by its area and its name alone, so the last row of that name stands for all. */
const byNameAlone = (r: StepResult) => r.events.flatMap((e) => {
  if (e.kind !== 'mechanism') return [];
  const same = rows.filter((m) => m.area === e.area && m.id === e.id);
  return (same[same.length - 1].cues ?? []).map((cue) => ({ cue, from: e.id }));
});
/** The steps of the whole outline, each with the act it took. */
function outlineSteps(): StepResult[] {
  const out: StepResult[] = [];
  let walker = startWalk(table, sources.config.seed).walker;
  for (const input of outlineOf(table, true)) {
    const r = step(table, walker, input);
    if (!r.ok && input.ifHere && r.act === undefined) continue;
    expect(r.ok, `${input.verb} ${input.thing ?? ''}: ${r.why ?? ''}`).toBe(true);
    walker = r.walker;
    out.push(r);
  }
  return out;
}

describe('the cues of a mechanism are those of the row the act set off', () => {
  const steps = outlineSteps();
  /** The steps whose act sets off a row of a mechanism that shares its name with another row of its area. */
  const shared = steps.filter((r) => r.act !== undefined && setOffBy(r.act).some((m) => rows.some((o) => o !== m && o.area === m.area && o.id === m.id)));

  it('the table has areas with several rows of one mechanism whose cues differ, and the outline sets such rows off', () => {
    const keys = new Map<string, MechanismRow[]>();
    for (const m of rows) keys.set(`${m.area}/${m.id}`, [...(keys.get(`${m.area}/${m.id}`) ?? []), m]);
    const differ = [...keys.values()].filter((of) => of.length > 1 && new Set(of.map((m) => (m.cues ?? []).join())).size > 1);
    expect(differ.length).toBeGreaterThan(0);
    expect(shared.length).toBeGreaterThan(0);
  });

  it('every step of the outline gives the cues of the rows its act set off, in the table\'s order, and of no other row', () => {
    for (const r of steps) expect(given(r), r.act).toEqual(cuesOfRows(r.act === undefined ? [] : setOffBy(r.act)));
  });

  it('every act of the table that sets a row off gives that row\'s cues, also off the outline', () => {
    const acts = [...new Set(rows.flatMap((m) => m.setOffBy))];
    expect(acts.length).toBeGreaterThan(0);
    for (const act of acts) {
      const r: StepResult = { ok: true, walker: startWalk(table, sources.config.seed).walker, act, events: setOffBy(act).map((m) => ({ kind: 'mechanism', id: m.id, area: m.area })) };
      expect(given(r), act).toEqual(cuesOfRows(setOffBy(act)));
    }
  });

  it('no cue of a row that an act sets off is lost: each is given by a step of some act of the table', () => {
    const out = new Set<string>();
    for (const act of new Set(rows.flatMap((m) => m.setOffBy))) {
      const r: StepResult = { ok: true, walker: startWalk(table, sources.config.seed).walker, act, events: setOffBy(act).map((m) => ({ kind: 'mechanism', id: m.id, area: m.area })) };
      for (const c of given(r)) out.add(c.cue);
    }
    for (const m of rows) if (m.setOffBy.length > 0 && !m.cuesLater) for (const cue of m.cues ?? []) expect(out.has(cue), `${m.area}/${m.id}: ${cue}`).toBe(true);
  });

  it('a row whose cues fall later gives none of them at the act that sets it off, and the act\'s other rows give theirs', () => {
    const later = rows.filter((m) => m.cuesLater);
    expect(later.length).toBeGreaterThan(0);
    for (const m of later) {
      // The mark is for a row that has cues and an act: without either there is nothing to hold back.
      expect((m.cues ?? []).length, `${m.area}/${m.id}`).toBeGreaterThan(0);
      expect(m.setOffBy.length, `${m.area}/${m.id}`).toBeGreaterThan(0);
      for (const act of m.setOffBy) {
        const r: StepResult = { ok: true, walker: startWalk(table, sources.config.seed).walker, act, events: setOffBy(act).map((x) => ({ kind: 'mechanism', id: x.id, area: x.area })) };
        const cues = given(r).map((c) => c.cue);
        // No other row of the table gives the cue at this act either: it is the system's alone to give.
        for (const cue of m.cues ?? []) expect(cues, `${act}: ${cue}`).not.toContain(cue);
        expect(given(r), act).toEqual(cuesOfRows(setOffBy(act)));
      }
    }
  });

  it('fails on a broken copy: a walk that does not read the mark gives the later cues at the act', () => {
    const acts = [...new Set(rows.filter((m) => m.cuesLater).flatMap((m) => m.setOffBy))];
    expect(acts.length).toBeGreaterThan(0);
    for (const act of acts) {
      const r: StepResult = { ok: true, walker: startWalk(table, sources.config.seed).walker, act, events: setOffBy(act).map((x) => ({ kind: 'mechanism', id: x.id, area: x.area })) };
      expect(given(r), act).not.toEqual(cuesOfRowsUnmarked(setOffBy(act)));
    }
  });

  it('the wave of the escape: the bubbles at the run to the flight; born, at the boat and past it after the one boarding, in that order; none at the last look back', () => {
    const wave = rows.filter((m) => m.cuesLater);
    // Three rows of one mechanism in one area, set off by one act, each with one cue of its own.
    expect(wave.length).toBe(3);
    expect(new Set(wave.map((m) => `${m.area}/${m.id}`)).size).toBe(1);
    expect(new Set(wave.flatMap((m) => m.setOffBy)).size).toBe(1);
    expect(wave.every((m) => m.setOffBy.length === 1 && (m.cues ?? []).length === 1)).toBe(true);
    const ids = wave.map((m) => m.cues![0]);
    expect(new Set(ids).size).toBe(3);
    // In the table's order they are in the sound list's order.
    const inList = sources.cues.map((c) => c.id);
    expect(ids.map((id) => inList.indexOf(id))).toEqual([...ids.map((id) => inList.indexOf(id))].sort((a, b) => a - b));
    // The act is on the outline, and the last act of the outline sets off no row of that mechanism.
    const board = wave[0].setOffBy[0];
    const acts = steps.map((r) => r.act);
    expect(acts).toContain(board);
    const last = acts[acts.length - 1]!;
    expect(acts.indexOf(board)).toBeLessThan(acts.length - 1);
    expect(setOffBy(last).filter((m) => m.id === wave[0].id && m.area === wave[0].area)).toEqual([]);
    // The row before them, of the same mechanism, has the cue before theirs in the list and falls at its own act, before the boarding.
    const same = rows.filter((m) => m.id === wave[0].id && m.area === wave[0].area);
    const before = same[same.indexOf(wave[0]) - 1];
    expect(before.cuesLater).toBeUndefined();
    expect(before.cues).toEqual([inList[inList.indexOf(ids[0]) - 1]]);
    expect(acts.indexOf(before.setOffBy[0])).toBeLessThan(acts.indexOf(board));
    expect(acts.indexOf(before.setOffBy[0])).toBeGreaterThanOrEqual(0);
  });

  it('fails on a broken copy: rows looked up by area and name alone give another row\'s cues on the outline', () => {
    const wrong = shared.filter((r) => JSON.stringify(byNameAlone(r)) !== JSON.stringify(cuesOfRows(setOffBy(r.act!))));
    expect(wrong.length).toBeGreaterThan(0);
    // And where a name stands on one row alone, the broken copy and the row agree: the fault is the shared name's.
    const alone = steps.filter((r) => r.act !== undefined && setOffBy(r.act).length > 0 && !shared.includes(r));
    expect(alone.length).toBeGreaterThan(0);
    for (const r of alone) expect(byNameAlone(r), r.act).toEqual(cuesOfRows(setOffBy(r.act!)));
  });
});
