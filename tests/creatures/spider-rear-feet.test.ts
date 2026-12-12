// The hind feet of the reared spider: their reared place (the lead's word on ASK 71, the deputy's note n4453 of
// Dec 12, 2026, 3:46 AM MT: "The reared place is the rig's own number, as homes is; the tolerance and the other
// holds unchanged; steps only, one at a time, no slide; the stand's place again after; a new case faults a reared
// foot off its place.").
//
// Nothing is drawn here. What is held:
//   - the rig has a reared place for every foot (./rig.ts, `rearHomes`), read from the config: a hind foot's lies
//     farther from the body's middle than the stand's, at the same angle and height; a raised pair's is the stand's;
//   - in a rear of the test hall that runs its length every hind foot comes to its reared place by a step of its
//     own, none begins while another is in the air, nothing slides, no leg misses its foot, and each stands there
//     as the rear ends;
//   - a reared foot that is set down off its reared place is a fault (./checks.ts, plantAgainFaults);
//   - in the stand-off that follows a step back every hind foot that stood spread steps home and stands at the
//     stand's place under the body as the stand-off ends; there a foot set down at the reared place is a fault.
//     The stand-off is a gait of the rig (./system.ts, GAITS), and its feet step home by the gait's own rule, a
//     set of them together; in the rear, which is no gait, one goes at a time.
// The numbers of OWN are this case's own: none of them is a number of the build. Each hold is red once on a
// broken copy of the config or of the run.
import { describe, expect, it } from 'vitest';
import type { Vec3, World } from '../../src/walk/contract.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { PAIRS, RAISED_PAIRS, SIDES, homeOf, spiderNumbers, type SpiderAction } from '../../src/creatures/spider/rig.ts';
import { GAITS } from '../../src/creatures/spider/system.ts';
import { limitsOf, plantAgainFaults, reachFaults, slideFaults, spiderTicks, type SpiderTick } from './checks.ts';
import { atCutWebs, fighter, hallWorld, run, sources, type Tick } from './hall.ts';

/** This case's own numbers. */
const OWN = {
  /** A hind foot's reared place lies at least this many times as far from the body's middle as the stand's. */
  widerLeast: 1.2,
  /** The same angle about the body's middle: no farther off than this, in degrees. */
  angleMostDeg: 0.001,
  /** As long as a run of the hall may last, in ticks. */
  ticksMost: 6000,
};

type Sources = typeof sources;
const buildOf = (from: Sources): Record<string, unknown> => (from.config as unknown as { creatures: { spider: { build: Record<string, unknown> } } }).creatures.spider.build;
const r3 = (x: number): number => Math.round(x * 1000) / 1000;
const LEGS = Array.from({ length: SIDES * PAIRS }, (_, leg) => leg);
const HIND = LEGS.filter((leg) => leg % PAIRS >= RAISED_PAIRS);

/** A copy of the sources with numbers of the spider's build changed. */
function brokenBy(change: (build: Record<string, unknown>) => void): Sources {
  const copy = structuredClone(sources);
  change(buildOf(copy));
  return copy;
}

/** What of the rig's reared places does not hold. */
function placeFaults(from: Sources): string[] {
  const n = spiderNumbers(makeWorld(from, gatherSystems()));
  const out: string[] = [];
  const out01 = (p: Vec3): number => Math.hypot(p[0], p[2]);
  const angleDeg = (p: Vec3): number => (Math.atan2(p[0], p[2]) * 180) / Math.PI;
  if (n.rearHomes.length !== n.homes.length) return [`${n.rearHomes.length} reared places for ${n.homes.length} feet`];
  for (const leg of LEGS) {
    const [home, reared] = [n.homes[leg], n.rearHomes[leg]];
    if (!HIND.includes(leg)) {
      if (reared.some((v, axis) => v !== home[axis])) out.push(`leg ${leg}, of a raised pair, has a reared place that is not the stand's`);
      continue;
    }
    if (out01(reared) < out01(home) * OWN.widerLeast) out.push(`leg ${leg} stands ${r3(out01(reared))} m out as it rears and ${r3(out01(home))} m as it stands: not spread`);
    if (Math.abs(angleDeg(reared) - angleDeg(home)) > OWN.angleMostDeg) out.push(`leg ${leg} stands at another angle as it rears`);
    if (reared[1] !== home[1]) out.push(`leg ${leg} stands at another height as it rears`);
  }
  return out;
}

/** A run of the hall as its actions in turn, each with its ticks. */
function partsOf(ticks: readonly Tick[]): { action: string; ticks: Tick[] }[] {
  const out: { action: string; ticks: Tick[] }[] = [];
  for (const t of ticks) {
    if (out.at(-1)?.action !== t.spider.action) out.push({ action: t.spider.action, ticks: [] });
    out.at(-1)!.ticks.push(t);
  }
  return out;
}

/** The parts of a run from its first rear on: as many as `actions` names, and nothing where they do not follow one another so. */
function fromFirstRear(ticks: readonly Tick[], actions: readonly string[]): SpiderTick[][] {
  const parts = partsOf(ticks);
  const at = parts.findIndex((p) => p.action === actions[0]);
  const got = at < 0 ? [] : parts.slice(at, at + actions.length);
  return got.length === actions.length && got.every((p, i) => p.action === actions[i]) ? got.map((p) => spiderTicks(p.ticks)) : [];
}

/**
 * What of the hind feet's way does not hold through one hold of a run: where the hold is no gait, a step begins
 * while no other foot is in the air; a hind foot that stands off its place as the hold begins takes a step; and as
 * the hold ends each stands at its place: the reared one where `reared`, the stand's otherwise. A foot stands at
 * its place where no step of the gait would be triggered.
 */
function wayFaults(world: World, hold: readonly SpiderTick[], reared: boolean): string[] {
  if (hold.length === 0) return ['no such hold in the run'];
  const n = spiderNumbers(world);
  const out: string[] = [];
  const what = hold[0].spider.action;
  const place = reared ? 'reared place' : 'place under the standing body';
  for (const t of GAITS.includes(what as SpiderAction) ? [] : hold) {
    t.spider.feet.forEach((f, leg) => {
      if (f.began === t.tick && t.spider.feet.some((other, at) => at !== leg && other.began >= 0)) out.push(`tick ${t.tick} (${what}): leg ${leg} lifts while another foot is in the air`);
    });
  }
  const last = hold.at(-1)!;
  for (const leg of HIND) {
    const foot = last.spider.feet[leg];
    const off = distFlat(foot.p, homeOf(world, n, last.spider.body, leg, reared));
    if (foot.began >= 0) out.push(`as the ${what} ends leg ${leg} is in the air`);
    else if (off > n.stepTriggerM) out.push(`as the ${what} ends leg ${leg} stands ${r3(off)} m from its ${place}`);
    const first = hold[0].spider.feet[leg];
    const began = distFlat(first.began >= 0 ? first.from : first.p, homeOf(world, n, hold[0].spider.body, leg, reared));
    if (began > n.stepTriggerM && !hold.some((t) => t.spider.feet[leg].began === t.tick)) out.push(`leg ${leg} stands ${r3(began)} m from its ${place} as the ${what} begins and takes no step in it`);
  }
  return out;
}

/** The same hold with every foot left where it stood on the floor as the hold began. */
const rooted = (hold: readonly SpiderTick[]): SpiderTick[] => hold.map((t) => ({ ...t, spider: { ...t.spider, feet: hold[0].spider.feet.map((f) => { const p = f.began >= 0 ? f.from : f.p; return { p, from: p, to: p, began: -1 }; }) } }));

/** The same hold with every step that begins in it set down at the place of the other stance. */
const otherPlace = (world: World, hold: readonly SpiderTick[], reared: boolean): SpiderTick[] => {
  const n = spiderNumbers(world);
  return hold.map((t) => ({ ...t, spider: { ...t.spider, feet: t.spider.feet.map((f, leg) => (f.began === t.tick ? { ...f, to: homeOf(world, n, t.spider.body, leg, reared) } : f)) } }));
};

const played = (world: World, stepsBack: boolean, actions: readonly string[]): SpiderTick[][] => fromFirstRear(run(world, atCutWebs(world, sources.config.seed), OWN.ticksMost, fighter(world, { hits: false, stepsBack })), actions);

describe('the hind feet of the reared spider', () => {
  it('have a reared place of the rig, read from the config: spread out from the stand\'s, at the same angle', () => {
    expect(placeFaults(sources)).toEqual([]);
    // Broken: the hind pairs stand as far out reared as they do under a standing body.
    const under = brokenBy((b) => { b.rearStandRadiusM = (b.rearStandRadiusM as number[]).map(() => (b.legSpanM as number) / 2); });
    expect(placeFaults(under).filter((f) => f.includes('not spread')).length).toBe(HIND.length);
    // Broken: no such number in the config. The rig says so.
    const none = brokenBy((b) => { delete b.rearStandRadiusM; });
    expect(() => placeFaults(none)).toThrow(/rearStandRadiusM/);
  });

  it('step out to it as the spider rears, one at a time, nothing slides, and a reared foot set down off it is a fault', () => {
    const limits = limitsOf();
    const world = hallWorld(false);
    const stood = played(world, false, ['rear', 'strike']);
    expect(stood.length).toBe(2);
    const [rear] = stood;
    expect(wayFaults(world, rear, true)).toEqual([]);
    expect(slideFaults(world, stood.flatMap((part) => part), limits)).toEqual([]);
    expect(reachFaults(world, stood.flatMap((part) => part), limits)).toEqual([]);
    const planted = plantAgainFaults(world, rear);
    expect(planted.faults).toEqual([]);
    expect(planted.plants).toBeGreaterThan(0);
    const steps = rear.flatMap((t) => t.spider.feet.flatMap((f, leg) => (f.began === t.tick ? [`leg ${leg} at ${t.tick - t.spider.since}`] : [])));
    console.log(`spider, reared, the hind feet: a rear of ${rear.length} ticks; steps ${steps.join(', ')}; ${planted.plants} of them after the rise`);

    // Broken: every foot left where it stands as the rear begins. No hind foot comes to its reared place.
    const left = wayFaults(world, rooted(rear), true);
    expect(left.filter((f) => /^as the rear ends leg \d stands \d+\.\d+ m from its reared place$/.test(f)).length).toBe(HIND.length);
    expect(left.filter((f) => f.includes('takes no step in it')).length).toBe(HIND.length);
    // Broken: a reared foot set down at the stand's place under the body, as it was before the reared place.
    const home = plantAgainFaults(world, otherPlace(world, rear, false)).faults.join('\n');
    expect(home).toMatch(/\(rear\): the foot of leg \d is set down \d+\.\d+ m from its place under the body/);
    // Broken: a second foot lifts with each one that steps.
    const pairs = rear.map((t) => {
      const lifts = t.spider.feet.findIndex((f) => f.began === t.tick);
      const other = HIND.find((leg) => leg !== lifts)!;
      return lifts < 0 ? t : { ...t, spider: { ...t.spider, feet: t.spider.feet.map((f, leg) => (leg === other ? { ...f, began: t.tick } : f)) } };
    });
    expect(wayFaults(world, pairs, true).some((f) => f.includes('lifts while another foot is in the air'))).toBe(true);
  });

  it('step home in the stand-off after and stand at the stand\'s place again, and step out again in the rear that follows', () => {
    const limits = limitsOf();
    const apart = hallWorld(true);
    // The second stand-off of the run: the rear before it runs its length, so that all four hind feet stand spread as it begins.
    const backed = played(apart, true, ['rear', 'strike', 'standOff', 'rear', 'strike', 'standOff']);
    expect(backed.length).toBe(6);
    const [, , , again, , standOff] = backed;
    const n = spiderNumbers(apart);
    expect(again.length).toBe(n.rearTicks);
    for (const leg of HIND) expect(distFlat(standOff[0].spider.feet[leg].from, homeOf(apart, n, standOff[0].spider.body, leg, true)), `leg ${leg}`).toBeLessThanOrEqual(n.stepTriggerM);
    expect(wayFaults(apart, standOff, false)).toEqual([]);
    expect(plantAgainFaults(apart, standOff).faults).toEqual([]);
    expect(wayFaults(apart, again, true)).toEqual([]);
    expect(slideFaults(apart, backed.flatMap((part) => part), limits)).toEqual([]);
    expect(reachFaults(apart, backed.flatMap((part) => part), limits)).toEqual([]);

    // Broken: every foot left where it stands as the stand-off begins. The hind feet stay spread.
    expect(wayFaults(apart, rooted(standOff), false).filter((f) => /^as the standOff ends leg \d stands \d+\.\d+ m from its place under the standing body$/.test(f)).length).toBe(HIND.length);
    // Broken: in the stand-off a foot set down at the reared place. The other holds keep the stand's.
    expect(plantAgainFaults(apart, otherPlace(apart, standOff, true)).faults.join('\n')).toMatch(/\(standOff\): the foot of leg \d is set down \d+\.\d+ m from its place under the body/);
  });
});
