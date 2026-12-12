// A TRIAL, on the branch agent/walk-spider-stand, by the deputy's note n4358 of Dec 11, 2026, 11:32 PM MT: the
// spider's place in the fight set back by one number of the config (creatures.spider.build.fightBackM), read in
// src/creatures/spider/rig.ts. It reads against world/layout.json and waits on its branch for the lead's ruling.
// These cases are additions; no standing case is changed. They hold:
//   1. at 0 the place is the layout's own, by the layout's own sum, and so are the two distances of the fight;
//   2. at a number the place stands that far back down the hall, the fight's distance longer and the spider's way
//      shorter by the same, and the walker's place not moved;
//   3. at the number the config holds, the strike still gets a walker who backs to his place and stays there.
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../../src/walk/contract.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { SPIDER, spiderNumbers } from '../../src/creatures/spider/rig.ts';
import { atCutWebs, fighter, hallWorld, run, sources } from '../creatures/hall.ts';

/** The longest run of a case, in ticks: the tests' own (the same as tests/creatures/spider.test.ts). */
const MAX_TICKS = 1500;

/** The numbers of the fight with this much set back; `undefined` leaves the config as it stands. */
function numbersWith(backM: number | undefined) {
  const config = structuredClone(sources.config);
  if (backM !== undefined) (config.creatures[SPIDER] as unknown as { build: Record<string, unknown> }).build.fightBackM = backM;
  const world = hallWorld(true, { ...sources, config });
  return { world, n: spiderNumbers(world) };
}

/** The layout's own place of the fight and the walker's place there, read here by a way of the test's own. */
function layoutPlaces(): { fight: Vec3; walker: Vec3 } {
  const unit = sources.config.creatures[SPIDER] as { unit: string };
  const area = sources.layout.areas.find((a) => a.id === sources.config.units[unit.unit].area)!;
  const body = area.solids.filter((s) => s.moves && s.travel)[0];
  const floorY = (area as unknown as { floor_y: number }).floor_y;
  const fight: Vec3 = [body.centre[0] + body.travel![0], floorY, body.centre[2] + body.travel![2]];
  const stops = area.path.map((p) => p.p as Vec3);
  const back = stops.findIndex((p, i) => i > 0 && distFlat(p, stops[0]) < distFlat(stops[i - 1], stops[0]));
  return { fight, walker: stops[back] };
}

describe('the trial of the spider\'s stand (creatures.spider.build.fightBackM)', () => {
  it('at 0 the place of the fight is the layout\'s own, to the last bit, and the fight\'s two distances are the layout\'s', () => {
    const { n } = numbersWith(0);
    const { fight, walker } = layoutPlaces();
    // In plan the layout's own sum; the height is the body's stand, the build's (standLowerM), which this number does not touch.
    expect([n.fight[0], n.fight[2]]).toEqual([fight[0], fight[2]]);
    expect(n.fight[1]).toBe(n.landed[1]);
    expect(n.fight[2]).toBe(-18.5);
    expect(n.walkerFight).toEqual(walker);
    expect(n.fightGapM).toBe(distFlat(fight, walker));
    expect(n.fightGapM).toBe(2.5);
    expect(n.travelM).toBe(8.5);
  });

  it('at a number the place stands that far back down the hall: the fight\'s distance longer and the spider\'s way shorter by the same, the walker\'s place where it was', () => {
    const { fight, walker } = layoutPlaces();
    const { n: at0 } = numbersWith(0);
    for (const backM of [0.1, 0.3, 0.5]) {
      const { n } = numbersWith(backM);
      expect(n.fight[0], `${backM}`).toBeCloseTo(fight[0], 9);
      expect(n.fight[1], `${backM}`).toBe(at0.fight[1]);
      expect(n.fight[2], `${backM}`).toBeCloseTo(fight[2] - backM, 9);
      expect(n.walkerFight, `${backM}`).toEqual(walker);
      expect(n.landed, `${backM}`).toEqual(at0.landed);
      expect(n.fightGapM, `${backM}`).toBeCloseTo(at0.fightGapM + backM, 9);
      expect(n.travelM, `${backM}`).toBeCloseTo(at0.travelM - backM, 9);
    }
    expect(numbersWith(0.3).n.fight[2]).toBeCloseTo(-18.8, 9);
  });

  it('at the number the config holds, the strike still gets a walker who backs to his place and stays there', () => {
    const { world, n } = numbersWith(undefined);
    const ticks = run(world, atCutWebs(world, sources.config.seed), MAX_TICKS, fighter(world, { hits: false, stepsBack: false }));
    const strikes = ticks.filter((t, i) => t.spider.action === 'strike' && (i === 0 || ticks[i - 1].spider.action !== 'strike'));
    const setBacks = ticks.filter((t) => t.events.some((e) => e.kind === 'setBack' && e.by === n.setBackWhat));
    expect(strikes.length).toBeGreaterThan(0);
    // Where the two stand as the first strike begins: the spider at its place, the walker at his, a step of the walk past it at the most.
    const first = strikes[0];
    expect(distFlat(first.spider.body.p, n.fight)).toBeLessThan(1e-6);
    const apartM = distFlat(first.state.walker.feet as Vec3, first.spider.body.p);
    expect(apartM, `the walker stands ${apartM} m from the spider, the strike reaches ${n.strikeReachM} m`).toBeLessThanOrEqual(n.strikeReachM);
    expect(setBacks.length, 'the strike sets him back').toBeGreaterThan(0);
  });
});
