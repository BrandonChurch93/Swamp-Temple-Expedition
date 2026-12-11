// What a person meets in the spider's hall (the deputy's notes n3787, point 1, and n3808 of Dec 10, 2026, after the
// run of the fight on a page of the built site by keys and mouse): three stops for a person, each mended in the
// spider's own files (src/creatures/spider/rig.ts and system.ts) in the simplest form that plays.
//   Stands   he stands at the cut webs and never backs away: the spider waits a stand-off's length after its drop
//            falls due, then drops all the same, clear of him, and the fight goes on where he stands.
//            Where he stands nearer than its body is wide it goes on waiting, and drops when he is clear.
//   Backs    he backs a little, the drop comes, he stands: the spider comes to the fight's distance from him and
//            the table goes to the rear there, far from his place of the fight, by the spider's own report.
//            A walker who backs all the way to his place is followed as before, and the walk tells the going.
//   Sweeps   a blade that never moves as fast as a swing (`hitSwingMps`) hits by its path within reach (`sweepM`);
//            a blade held still within reach hits nothing.
// The lines these read against, named and not settled here: kit/addenda/008, rule 10 ("There is no time-out, and
// that is meant"; "The 2.5 m governs") against the deputy's n3787 and n3808, the later word; and the config's note
// on `creatures.spider.build.hitSwingMps` ("a swing, and not a hand that only comes near") against n3808, point 3.
import { describe, expect, it } from 'vitest';
import type { TickEvent, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { makeWorld, slotOf, stepState } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { spiderDropTicks } from '../../src/walk/timing.ts';
import { dist, distFlat, dot, facing, sub } from '../../src/creatures/math.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { ontoWalkerFaults } from './checks.ts';
import { atCutWebs, fighter, inputsOf, run, sources, type Drive, type Tick } from './hall.ts';

/** The tests' own: the longest run, how the blade is held out, how far the sweep goes to each side, and its speed as a share of a swing's. */
const OWN = { ticks: 3000, waitTicks: 600, bladeAheadM: 0.7, bladeHighM: 1.1, sweepAsideM: 0.3, sweepSpeed01: 0.125, nearM: 0.05 } as const;

const world: World = makeWorld(sources, gatherSystems());
const n = spiderNumbers(world);
const seed = sources.config.seed;
const along = facing(n.upHallDeg);
const reach = { aheadM: OWN.bladeAheadM, highM: OWN.bladeHighM };
const hitHand = world.sources.config.hands.items[n.hit.tools[0]].hand === 'main' ? 'main' : 'other';

const feet = (t: Tick): Vec3 => t.state.walker.feet as Vec3;
const withFeet = (ticks: readonly Tick[]) => ticks.map((t) => ({ tick: t.state.tick, spider: t.spider, feet: feet(t) }));
const tableActs = (ticks: readonly Tick[], act: string): number[] => ticks.filter((t) => t.events.some((e: TickEvent) => e.kind === 'table' && e.act === act)).map((t) => t.state.tick);
const setBacks = (ticks: readonly Tick[]): number[] => ticks.filter((t) => t.events.some((e: TickEvent) => e.kind === 'setBack')).map((t) => t.state.tick);
const first = (ticks: readonly Tick[], action: SpiderSlot['action']): Tick => ticks.find((t) => t.spider.action === action) ?? (() => { throw new Error(`the spider never comes to "${action}"`); })();
/** The place of the rear in the world as built: whether his feet stand in it, seen from above. */
const place = world.ground.places.find((p) => p.state === n.states.rears)!;
const inPlace = (p: Vec3): boolean => place.shape.kind === 'box' && Math.abs(p[0] - place.shape.centre[0]) <= place.shape.size[0] / 2 && Math.abs(p[2] - place.shape.centre[2]) <= place.shape.size[2] / 2;

/**
 * A person in the fight: he backs up the hall from the cut webs for as long as `backs` says, then stands; he steps
 * back from each rear; as the spider stands off he steps in to the fight's distance and holds the blade out.
 */
function person(backs: (state: WorldState) => boolean, hits = true): (state: WorldState, spider: SpiderSlot) => Drive | null {
  return (state, spider) => {
    const at = state.walker.table.at;
    if (spider.action === 'fallen') return null;
    if (at === n.states.webs) return { forward: spider.action === 'webs' && backs(state) ? -1 : 0 };
    if (at === n.states.rears) return { forward: spider.action === 'rear' ? -1 : 0 };
    if (at === n.states.opening && spider.action === 'standOff' && hits) return distFlat(state.walker.feet as Vec3, spider.body.p) > n.fightGapM ? { forward: 1 } : { blade: reach };
    return {};
  };
}

describe('a person in the spider\'s hall, in the world as built', () => {
  it('stands at the cut webs: the spider waits a stand-off\'s length after its drop falls due, then drops clear of him, never onto him, and the fight goes on where he stands', () => {
    const ticks = run(world, atCutWebs(world, seed), OWN.ticks, person(() => false));
    const due = spiderDropTicks(world);
    const dropped = first(ticks, 'drop');
    // He stands nearer than the fight's distance to where it lands, and clear of where its body comes down.
    const off = distFlat(feet(ticks[0]), n.landed);
    expect(off).toBeLessThan(n.fightGapM);
    expect(off).toBeGreaterThanOrEqual(n.clearM);
    expect(n.clearM).toBeCloseTo((Math.max(n.body[0], n.body[2]) + sources.config.walk.bodyWidthM) / 2, 9);
    // It waits from the tick the drop falls due, a stand-off's length and no longer.
    expect(dropped.state.tick).toBe(due + n.standOffTicks);
    const before = ticks.filter((t) => t.state.tick < dropped.state.tick);
    expect(before.every((t) => t.spider.action === 'webs')).toBe(true);
    expect(before.map((t) => t.spider.waits === true)).toEqual(before.map((t) => t.state.tick >= due));
    expect(before.filter((t) => t.spider.waits).every((t) => t.spider.waitsSince === due)).toBe(true);
    expect(dropped.spider.waits).toBeUndefined();
    expect(dropped.spider.waitsSince).toBeUndefined();
    // Never onto him, at any tick of the whole fight.
    expect(ontoWalkerFaults(world, withFeet(ticks))).toEqual([]);
    // The table goes to the rear by the spider's report, with his feet where they stood: without his step back.
    const meets = tableActs(ticks, n.meets.act);
    expect(meets.length).toBe(1);
    const met = ticks.find((t) => t.state.tick === meets[0])!;
    expect(dist(feet(met), feet(ticks[0]))).toBe(0);
    expect(inPlace(feet(met))).toBe(false);
    expect(met.spider.action).toBe('rear');
    // And the fight is fought down there, with no set-back.
    expect(setBacks(ticks)).toEqual([]);
    expect(ticks.at(-1)!.state.walker.table.at).toBe(n.states.fallen);
    expect(tableActs(ticks, n.hit.act).length).toBeGreaterThan(0);
  });

  it('stands under it, nearer than its body is wide: it goes on waiting, and drops at the first tick he is clear', () => {
    // He walks on under it as far as the hall lets him, and stands there.
    const under = run(world, atCutWebs(world, seed), OWN.waitTicks, (state) => ({ forward: distFlat(state.walker.feet as Vec3, n.landed) > OWN.nearM ? 1 : 0 }));
    expect(distFlat(feet(under.at(-1)!), n.landed)).toBeLessThan(n.clearM);
    expect(under.at(-1)!.state.tick).toBeGreaterThan(spiderDropTicks(world) + 2 * n.standOffTicks);
    expect(under.every((t) => t.spider.action === 'webs')).toBe(true);
    expect(under.at(-1)!.spider.waits).toBe(true);
    // He backs away: it drops as soon as he is clear, and not onto him.
    const backs = run(world, under.at(-1)!.state, OWN.waitTicks, (_state, spider) => (spider.action === 'webs' ? { forward: -1 } : null));
    const dropped = first(backs, 'drop');
    expect(distFlat(feet(dropped), n.landed)).toBeGreaterThanOrEqual(n.clearM);
    expect(distFlat(feet(backs[backs.indexOf(dropped) - 1]), n.landed)).toBeLessThan(n.clearM);
    expect(ontoWalkerFaults(world, withFeet(backs))).toEqual([]);
  });

  it('backs a little and stands: the spider comes to the fight\'s distance from him and the table goes to the rear there, far from his place of the fight', () => {
    const ticks = run(world, atCutWebs(world, seed), OWN.ticks, person((state) => distFlat(state.walker.feet as Vec3, n.landed) < n.fightGapM));
    const dropped = first(ticks, 'drop');
    // The drop is the old one: as it falls due, he stands the fight's distance off; no wait.
    expect(dropped.state.tick).toBe(spiderDropTicks(world));
    expect(ticks.some((t) => t.spider.waits)).toBe(false);
    const meets = tableActs(ticks, n.meets.act);
    expect(meets.length).toBe(1);
    const met = ticks.find((t) => t.state.tick === meets[0])!;
    // He stands far short of his place of the fight, and outside the place by which the walk tells this going.
    expect(inPlace(feet(met))).toBe(false);
    expect(dot(sub(n.walkerFight, feet(met)), along)).toBeGreaterThan(n.fightGapM);
    expect(met.spider.action).toBe('rear');
    expect(distFlat(met.spider.body.p, feet(met))).toBeGreaterThanOrEqual(n.fightGapM - 1e-9);
    expect(ontoWalkerFaults(world, withFeet(ticks))).toEqual([]);
    expect(setBacks(ticks)).toEqual([]);
    expect(ticks.at(-1)!.state.walker.table.at).toBe(n.states.fallen);
  });

  it('backs all the way to his place: the spider follows and reports nothing; the walk tells the going as he comes into his place, as before', () => {
    const ticks = run(world, atCutWebs(world, seed), OWN.ticks, fighter(world, { hits: true, stepsBack: true }));
    const meets = tableActs(ticks, n.meets.act);
    expect(meets.length).toBe(1);
    const met = ticks.find((t) => t.state.tick === meets[0])!;
    expect(inPlace(feet(met))).toBe(true);
    expect(inPlace(feet(ticks[ticks.indexOf(met) - 1]))).toBe(false);
    expect(met.spider.action).toBe('come');
    expect(setBacks(ticks)).toEqual([]);
    expect(ticks.at(-1)!.state.walker.table.at).toBe(n.states.fallen);
  });

  it('a slow sweep hits: a blade that never moves as fast as a swing hits by its path within reach, and a blade held still hits nothing', () => {
    const dt = world.tickSeconds;
    const perTick = n.hitSwingMps * OWN.sweepSpeed01 * dt;
    /** The fight of the person who backs a little, the blade held out from the first tick: swept from side to side, or held still. */
    const fight = (sweeps: boolean): { ticks: Tick[]; fastest: number } => {
      const drive = person((state) => distFlat(state.walker.feet as Vec3, n.landed) < n.fightGapM, false);
      const out: Tick[] = [];
      let state = atCutWebs(world, seed);
      let [x, way, fastest] = [0, 1, 0];
      for (let i = 0; i < OWN.ticks; i += 1) {
        const spider = slotOf<SpiderSlot>(state, SPIDER);
        const d = drive(state, spider);
        if (d === null) break;
        const mayHit = state.walker.table.at === n.states.opening && (spider.action === 'standOff' || (spider.action === 'rear' && spider.own));
        // He steps in as the spider stands off; with the hand held still, already as its strike goes past, so that he stands as the stand-off opens.
        const stepsIn = (mayHit || (!sweeps && state.walker.table.at === n.states.opening)) && distFlat(state.walker.feet as Vec3, spider.body.p) > n.fightGapM;
        if (sweeps && mayHit && !stepsIn) {
          if (Math.abs(x + way * perTick) > OWN.sweepAsideM) way = -way;
          x += way * perTick;
        }
        const inputs: TickInputs = inputsOf(world, { ...d, forward: stepsIn ? 1 : d.forward, blade: reach });
        inputs.hands[hitHand] = { ...inputs.hands[hitHand], p: [x, OWN.bladeHighM, -OWN.bladeAheadM] };
        const from = state.tick;
        const stepped = stepState(world, state, inputs);
        const blade = stepped.state.slots[SPIDER] as SpiderSlot;
        // How far the blade went in this tick, as the spider read it, while a hit could count.
        if (mayHit && spider.blade && blade.blade) fastest = Math.max(fastest, dist(spider.blade, blade.blade) / dt);
        state = stepped.state;
        out.push({ state, events: stepped.events, spider: slotOf<SpiderSlot>(state, SPIDER), inputs, from });
        if (!sweeps && setBacks(out).length > 0) break;
      }
      return { ticks: out, fastest };
    };
    const swept = fight(true);
    // While a hit could count the blade never moved as fast as a swing: every hit is the sweep's.
    expect(swept.fastest).toBeGreaterThan(0);
    expect(swept.fastest).toBeLessThan(n.hitSwingMps);
    expect(n.sweepM).toBe((sources.config.creatures[SPIDER] as unknown as { build: { hipRadiusM: number } }).build.hipRadiusM);
    expect(tableActs(swept.ticks, n.hit.act).length).toBeGreaterThan(1);
    expect(setBacks(swept.ticks)).toEqual([]);
    expect(swept.ticks.at(-1)!.state.walker.table.at).toBe(n.states.fallen);
    // Each hit comes with the path within reach as long as the sweep asks, and the path starts again after it.
    for (const tick of tableActs(swept.ticks, n.hit.act)) {
      const at = swept.ticks.findIndex((t) => t.state.tick === tick);
      expect(swept.ticks[at].spider.sweptM ?? 0, `tick ${tick}`).toBeGreaterThanOrEqual(n.sweepM);
      expect(swept.ticks[at - 1].spider.sweptM ?? 0, `tick ${tick}`).toBeLessThan(n.sweepM);
      expect(swept.ticks[at + 1]?.spider.sweptM, `tick ${tick}`).toBeUndefined();
    }
    // Broken: the same fight with the hand held still, the blade within reach: it moves only as his feet carry it, which is no sweep; no hit comes, and the strike gets him.
    const still = fight(false);
    expect(still.ticks.every((t) => dist(t.inputs.hands[hitHand].p, still.ticks[0].inputs.hands[hitHand].p) === 0)).toBe(true);
    expect(still.fastest).toBeLessThan(n.hitSwingMps);
    const stoodOff = still.ticks.filter((t) => t.state.walker.table.at === n.states.opening && t.spider.action === 'standOff');
    expect(Math.max(...stoodOff.map((t) => t.spider.sweptM ?? 0))).toBeCloseTo(0, 9);
    expect(tableActs(still.ticks, n.hit.act)).toEqual([]);
    expect(setBacks(still.ticks).length).toBe(1);
  });
});
