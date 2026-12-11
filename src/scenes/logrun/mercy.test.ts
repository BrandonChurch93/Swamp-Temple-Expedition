// The log run's mercy (the deputy's note n3810 of Dec 10, 2026, 6:11 PM MT). The three logs stop an ordinary
// person: down the middle none of the 180 starts of a swing gets through, and along a wall 35 of them. So after
// the second set-back by the logs in one visit (units.logrun.build.mercySetBacks) the logs that still hang give
// way: they hang still at the far side of their swing, away from the wall the logged line goes along, they touch
// nobody, and a plain walk passes at any start, down the middle and along that wall. The tries before that stay
// as they were, so a walker who is never set back (the performer's take) meets the same logs tick for tick and
// his slot carries no count. Each check here finds a broken copy of what it holds.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INPUT_LIST_FORMAT, type InputList } from '../../walk/inputs.ts';
import { logList, logRunOf, logShape, swingAt } from '../../walk/logline.ts';
import { playList, type Played } from '../../walk/play.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { makeWorld } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { areaOf, stateRow } from './blockout.ts';
import { gaveWay, logAt, logsOf, mechanism, mercySetBacks, stillAcrossM, swingOf, UNIT, type LogRunSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const base = readWalkSources(ROOT);
/** The fewest systems that play the log run as the whole site does: the sill's ground is the gate's. */
const NAMES = ['gate', UNIT];
const worldOf = (sources: WalkSources) => makeWorld(sources, gatherSystems().filter((s) => NAMES.includes(s.name)));
const world = worldOf(base);
const run = logRunOf(base);
const hz = base.config.clock.tickHz;
const period = Math.round(run.swing.seconds * hz);
const logs = logsOf(base);
const slotOf = (played: Played): LogRunSlot => (played.state.slots as unknown as Record<string, LogRunSlot>)[UNIT];
const backsOf = (played: Played): number => played.events.filter((e) => e.kind === 'setBack').length;
const through = (played: Played): boolean => played.state.walker.table.at === run.past && played.state.walker.feet[2] <= run.farSideZ;
const far = run.line[run.line.length - 1][1];
/** A plain walk down the middle of the corridor, as W alone makes it from the sill: as many tries as are given, one after the other. */
const middle = (tries: number) => Array.from({ length: tries }, () => ({ do: 'walk to' as const, p: [run.row.point[0], far] }));
/** The walk along a wall: the logged line, or the same on the other side. */
const wall = (side: 1 | -1) => run.line.map(([x, z]) => ({ do: 'walk to' as const, p: [side * x, z] }));
/** A list from the sill that starts at a tick of the swing. */
const from = (of: typeof world, start: number, steps: unknown[]): Played =>
  playList(of, { format: INPUT_LIST_FORMAT, what: 'a try at the logs', preset: run.preset, steps: [{ do: 'wait', seconds: start / hz }, ...steps] } as unknown as InputList);
const starts = Array.from({ length: period }, (_, s) => s);

describe('the log run\'s mercy', () => {
  it('lets a walker who walks straight down the middle through at his third try at the latest, from every start of the swing', () => {
    const faults: string[] = [];
    for (const s of starts) {
      const played = from(world, s, middle(mercySetBacks(base) + 1));
      if (!through(played)) faults.push(`start ${s}: after ${backsOf(played)} set-backs he stands in ${played.state.walker.table.at} at z ${played.state.walker.feet[2].toFixed(2)}`);
      else if (backsOf(played) > mercySetBacks(base)) faults.push(`start ${s}: ${backsOf(played)} set-backs`);
    }
    expect(faults).toEqual([]);
  });

  it('lets a walk along the wall of the logged line through at any start once the logs have given way', () => {
    const faults: string[] = [];
    for (const s of starts) {
      const played = from(world, s, [...middle(mercySetBacks(base)), ...wall(1)]);
      if (backsOf(played) !== mercySetBacks(base)) faults.push(`start ${s}: ${backsOf(played)} set-backs, not the ${mercySetBacks(base)} of the two tries down the middle`);
      else if (!through(played)) faults.push(`start ${s}: he stands in ${played.state.walker.table.at} at z ${played.state.walker.feet[2].toFixed(2)}`);
    }
    expect(faults).toEqual([]);
  });

  it('fails on a broken copy: with the mercy further off than his tries, the third try down the middle is a third set-back', () => {
    const config = structuredClone(base.config) as unknown as { units: Record<string, { build: Record<string, unknown> }> };
    config.units[UNIT].build.mercySetBacks = 99;
    const never = worldOf({ ...base, config: config as unknown as WalkSources['config'] });
    const played = from(never, 0, middle(3));
    expect(backsOf(played)).toBe(3);
    expect(through(played)).toBe(false);
  });

  it('hangs the logs still at the far side of their swing, away from the logged line, and they touch nobody', () => {
    const played = from(world, 0, middle(mercySetBacks(base)));
    const slot = slotOf(played);
    expect(slot.backs).toBe(mercySetBacks(base));
    expect(gaveWay(slot, base)).toBe(true);
    const swing = swingOf(base);
    const lineSide = Math.sign(run.line[0][0]);
    for (const [i, log] of logs.entries()) {
      expect(Math.sign(stillAcrossM(base, i))).toBe(-lineSide);
      expect(Math.abs(stillAcrossM(base, i))).toBeCloseTo(swing.widthM[i], 9);
      for (const tick of [0, 17, 45, 90, 135, 179]) {
        const at = logAt(slot, i, tick, world);
        expect(at.stands).toBe('still');
        expect(at.shape).toEqual(logShape(log.solid, swing.spikeReachM, stillAcrossM(base, i)));
      }
    }
    for (const moving of gatherSystems().filter((s) => s.name === UNIT)) {
      for (const shape of moving.moving!(slot, 33, world).shapes) expect({ id: shape.id, solid: shape.solid, touch: shape.touch }).toEqual({ id: shape.id, solid: true, touch: false });
    }
  });

  it('leaves the tries before it as they were: the same logs at every tick, and no count in the slot of a walker who is never set back', () => {
    const rest = mechanism.rest(world);
    const swing = swingOf(base);
    for (const slot of [rest, { ...rest, backs: mercySetBacks(base) - 1 }]) {
      expect(gaveWay(slot, base)).toBe(false);
      for (const [i, log] of logs.entries()) for (const tick of starts) {
        const at = logAt(slot, i, tick, world);
        if (at.stands !== 'swings' || at.shape.centre[0] !== logShape(log.solid, swing.spikeReachM, swingAt(swing, i, tick * world.tickSeconds)).centre[0]) throw new Error(`log ${i + 1} at tick ${tick} is not where its swing has it`);
      }
    }
    // The logged line, at the start the layout's walker takes it: through, never set back, and the slot has no key of the count.
    const played = playList(world, logList(run, 0.3));
    expect(backsOf(played)).toBe(0);
    expect(through(played)).toBe(true);
    expect('backs' in slotOf(played)).toBe(false);
    // One set-back: counted, and the logs swing on.
    const once = from(world, 0, middle(1));
    expect(backsOf(once)).toBe(1);
    expect(slotOf(once).backs).toBe(1);
    expect(gaveWay(slotOf(once), base)).toBe(false);
  });

  it('ends the count with the visit: a row of the table that leads out of the area leaves a slot without it', () => {
    const area = areaOf(base, UNIT);
    const out = actsFrom(world.table, run.past).find((row) => stateRow(world.table, row.to)?.area !== area.id);
    expect(out).toBeDefined();
    const slot: LogRunSlot = { ...mechanism.rest(world), at: run.past, backs: mercySetBacks(base) };
    const left = mechanism.on(slot, out!, world);
    expect('backs' in left).toBe(false);
    // A row that stays in the area keeps it.
    const stays = actsFrom(world.table, run.beside).find((row) => stateRow(world.table, row.to)?.area === area.id);
    expect(stays).toBeDefined();
    expect(mechanism.on({ ...slot, at: run.beside }, stays!, world).backs).toBe(mercySetBacks(base));
  });
});
