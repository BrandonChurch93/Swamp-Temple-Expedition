// The spider's wait in the webs and a blade that is still at work (the deputy's note n3853 of Dec 10, 2026, 7:43 PM
// MT). The wait has an end for a walker who stands at the cut webs and gives nothing (./spider-person.test.ts,
// Stands). It runs only while his blade is still: a swing starts it again. The person at the desktop cuts the webs
// before the take does and follows the take's hand there; the spider must not come down on him by the wait while
// he still works the blade (src/walk/person.test.ts). Nothing is drawn; the world is the site's own.
//   Works   a walker who stands at the cut webs and swings his blade at every tick is waited for, for several
//           waits' length: the spider stays up, he is not set back. He rests the blade: it drops a wait's length
//           after his last swing.
//   Still   a walker who stands there with the blade held out still is met after one wait's length, as one who
//           gives nothing is.
//   Quiet   a walker who backs a little, stands short of his place and goes on swinging his blade is not met where
//           he stands, for several waits' length: the spider has come to him and tells no going. He rests the
//           blade: a wait's length after his last swing the spider tells the going to the rear itself.
import { describe, expect, it } from 'vitest';
import type { World, WorldState } from '../../src/walk/contract.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { dist, distFlat } from '../../src/creatures/math.ts';
import { spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { atCutWebs, run, sources, type Drive, type Tick } from './hall.ts';

/** The tests' own: how many waits' length he works the blade, and the two places ahead of him the blade goes between, a tick each. */
const OWN = { waits: 4, comeWaits: 10, aheadM: [0.7, 0.45], highM: 1.1 } as const;

const world: World = makeWorld(sources, gatherSystems());
const n = spiderNumbers(world);
const start = atCutWebs(world, sources.config.seed);

const works = (state: WorldState): Drive => ({ blade: { aheadM: OWN.aheadM[state.tick % OWN.aheadM.length], highM: OWN.highM } });
const still = (): Drive => ({ blade: { aheadM: OWN.aheadM[0], highM: OWN.highM } });
const rests = (): Drive => ({});

/** The ticks of a run at which the blade went as fast as a swing since the tick before. */
function swings(from: SpiderSlot | null, ticks: readonly Tick[]): number[] {
  const out: number[] = [];
  let was = from?.blade ?? null;
  for (const t of ticks) {
    if (was !== null && t.spider.blade !== null && dist(t.spider.blade, was) >= n.hitSwingMps * world.tickSeconds) out.push(t.state.tick);
    was = t.spider.blade;
  }
  return out;
}
/** The ticks at which the table's going `act` was told. */
const toldAt = (ticks: readonly Tick[], act: string): number[] => ticks.flatMap((t) => (t.events.some((e) => e.kind === 'table' && e.act === act) ? [t.state.tick] : []));
/** He backs until he stands the fight's distance from where the spider lands, and stands there, short of his place: working the blade, or resting it. */
const shortOf = (then: (state: WorldState) => Drive) => (state: WorldState): Drive => (distFlat(state.walker.feet, n.landed) < n.fightGapM ? { forward: -1 } : then(state));
const setBacks = (ticks: readonly Tick[]): number => ticks.filter((t) => t.events.some((e) => e.kind === 'setBack')).length;

describe('the spider\'s wait in the webs runs only while his blade is still', () => {
  it('Works: a walker who swings his blade at the cut webs is waited for, however long; he rests it, and the spider drops a wait\'s length after his last swing', () => {
    const working = run(world, start, OWN.waits * n.standOffTicks, works);
    expect(working.length).toBe(OWN.waits * n.standOffTicks);
    // He swings at every tick but the first, and the spider stays up in the webs: no drop, no set-back, the table where it stood.
    expect(swings(null, working).length).toBe(working.length - 1);
    expect(working.filter((t) => t.spider.action !== 'webs').map((t) => t.state.tick)).toEqual([]);
    expect(working.at(-1)!.spider.waits).toBe(true);
    expect(setBacks(working)).toBe(0);
    expect(working.every((t) => t.state.walker.table.at === n.states.webs)).toBe(true);
    // He rests the blade: the wait runs from his last swing, its own length and no longer.
    const resting = run(world, working.at(-1)!.state, 2 * n.standOffTicks, rests);
    const dropped = resting.find((t) => t.spider.action === 'drop');
    expect(dropped).toBeDefined();
    const last = swings(working.at(-1)!.spider, resting).at(-1) ?? working.at(-1)!.state.tick;
    const before = resting[resting.indexOf(dropped!) - 1];
    expect(before.spider.waitsSince).toBeGreaterThanOrEqual(working.at(-1)!.state.tick);
    expect(dropped!.state.tick - before.spider.waitsSince!).toBe(n.standOffTicks);
    expect(dropped!.state.tick - last).toBeGreaterThanOrEqual(n.standOffTicks);
    expect(dropped!.state.tick - last).toBeLessThanOrEqual(n.standOffTicks + 1);
  });

  it('Quiet: a walker who stands short of his place and still swings his blade is not met there; he rests it, and the spider tells the going a wait\'s length after his last swing', () => {
    const working = run(world, start, OWN.comeWaits * n.standOffTicks, shortOf(works));
    // The spider has come to him and stands so for several waits' length: no going is told, he is not set back.
    const stood = working.filter((t) => t.spider.action === 'come' && t.spider.quietSince !== undefined);
    expect(stood.length).toBeGreaterThanOrEqual(OWN.waits * n.standOffTicks);
    expect(stood.every((t) => t.spider.quietSince === t.state.tick)).toBe(true);
    expect(working.at(-1)!.spider.action).toBe('come');
    expect(toldAt(working, n.meets.act)).toEqual([]);
    expect(setBacks(working)).toBe(0);
    expect(working.at(-1)!.state.walker.table.at).toBe(n.states.webs);
    // He rests the blade: a wait's length on the spider tells the going itself and rears where he stands.
    const resting = run(world, working.at(-1)!.state, 2 * n.standOffTicks, rests);
    const told = toldAt(resting, n.meets.act);
    expect(told.length).toBe(1);
    const met = resting.find((t) => t.state.tick === told[0])!;
    const before = resting[resting.indexOf(met) - 1];
    expect(met.spider.action).toBe('rear');
    expect(met.spider.quietSince).toBeUndefined();
    expect(before.spider.quietSince).toBeGreaterThanOrEqual(working.at(-1)!.state.tick);
    expect(met.state.tick - before.spider.quietSince!).toBe(n.standOffTicks);
    // One who gives nothing from the first is met the same wait's length after the spider has come to him.
    const nothing = run(world, start, OWN.comeWaits * n.standOffTicks, shortOf(rests));
    const first = nothing.find((t) => t.spider.quietSince !== undefined)!;
    expect(toldAt(nothing, n.meets.act)[0]).toBe(first.spider.quietSince! + n.standOffTicks);
  });

  it('Still: a walker who holds the blade out still at the cut webs is met after one wait\'s length, as one who gives nothing is', () => {
    const held = run(world, start, OWN.waits * n.standOffTicks, still);
    const nothing = run(world, start, OWN.waits * n.standOffTicks, rests);
    const dropAt = (ticks: readonly Tick[]): number | undefined => ticks.find((t) => t.spider.action === 'drop')?.state.tick;
    const due = (ticks: readonly Tick[]): number | undefined => ticks.find((t) => t.spider.waits)?.spider.waitsSince;
    expect(dropAt(nothing)).toBeDefined();
    expect(dropAt(nothing)! - due(nothing)!).toBe(n.standOffTicks);
    expect(dropAt(held)).toBeDefined();
    expect(dropAt(held)! - due(held)!).toBeLessThanOrEqual(n.standOffTicks + 1);
    expect(dropAt(held)! - dropAt(nothing)!).toBeLessThanOrEqual(1);
  });
});
