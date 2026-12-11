// The spider's mercy (the deputy's notes n3845 and n3896 of Dec 10, 2026; a stand-in): a slower person must pass.
// After `creatures.spider.build.mercySetBacks` set-backs in one visit the spider gives way: it comes to its place and
// waits there, it holds its rear until he steps back, it stands off in the opening until he hits, and it sets nobody
// back. The step back and the hits are still his to give: the rows of the table are as they were. Nothing is drawn;
// the world is the site's own. The lead's terms (n3896), each by the name of its case:
//   Before   (a) until the count comes the fight is the kit's, unchanged: tick for tick it is the fight of a world
//            whose number is set so the count never comes.
//   Never    (b) with the number set so it never comes the strike gets a walker who gives nothing at every visit,
//            far past the count, each visit as the one before it; the spider never gives way.
//   Count    two set-backs, then none in that visit: for a walker who never steps back (at the rear) and for one who
//            steps back, steps in and gives nothing more (out of the opening). No strike comes at him after them.
//   Hits     (c) once it has given way the fight still ends only by his hits: with none it never falls, and it falls
//            to as many hits as after as many set-backs in a world whose count never comes.
//   Anew     a new visit counts anew: a state made at the cut webs carries no count, and the same walker is set back
//            the same number of times again. A walker who passes at once carries no count at any tick.
// The slower person himself and the take's sums are in ./spider-mercy-person.test.ts.
import { describe, expect, it } from 'vitest';
import type { TickEvent, World, WorldState } from '../../src/walk/contract.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { gaveWay } from '../../src/creatures/spider/system.ts';
import { atCutWebs, fighter, run, sources, type Drive, type Tick } from './hall.ts';

/** The tests' own: the longest run, the ticks he is watched after the spider has given way, the visits past the count in a world whose count never comes, and the number that never comes. */
const OWN = { ticks: 40000, afterTicks: 3000, visitsPast: 3, never: Number.MAX_SAFE_INTEGER } as const;

type Driver = (state: WorldState, spider: SpiderSlot) => Drive | null;

const world: World = makeWorld(sources, gatherSystems());
const n = spiderNumbers(world);
const seed = sources.config.seed;
const acts = world.table.areas.flatMap((a) => a.acts);
const stepBack = acts.find((a) => a.from === n.states.rears && a.to === n.states.opening && a.by === 'walker')!;

/** The site's own world with the mercy's number set so that the count never comes. */
function neverWorld(): World {
  const config = structuredClone(sources.config) as unknown as { creatures: Record<string, { build: Record<string, unknown> }> };
  config.creatures[SPIDER].build.mercySetBacks = OWN.never;
  return makeWorld({ ...sources, config: config as unknown as typeof sources.config }, gatherSystems());
}
const never = neverWorld();

const setBacks = (ticks: readonly Tick[]): number[] => ticks.flatMap((t, i) => (t.events.some((e) => e.kind === 'setBack') ? [i] : []));
const told = (ticks: readonly Tick[], act: string): number => ticks.reduce((sum, t) => sum + t.events.filter((e: TickEvent) => e.kind === 'table' && e.act === act).length, 0);

/** He backs to his place and gives nothing more: no step back, no hit. */
const stands = (w: World): Driver => fighter(w, { hits: false, stepsBack: false });
/** He steps back from each rear, steps in to the fight's distance as it stands off and gives nothing more. */
function stepsIn(w: World): Driver {
  const numbers = spiderNumbers(w);
  const first = fighter(w, { hits: false, stepsBack: true });
  return (state, spider) => {
    if (state.walker.table.at !== numbers.states.opening) return first(state, spider);
    return spider.action === 'standOff' && distFlat(state.walker.feet, spider.body.p) > numbers.fightGapM ? { forward: 1 } : {};
  };
}

/** A driver that ends once the spider has set him back `most` times. */
const upTo = (driver: Driver, most: number): Driver => (state, spider) => ((spider.backs ?? 0) >= most ? null : driver(state, spider));
/** A driver that goes on `more` ticks after the spider of world `w` has given way, and then ends. */
function past(w: World, driver: Driver, more: number): Driver {
  const numbers = spiderNumbers(w);
  let after = 0;
  return (state, spider) => (gaveWay(spider, numbers) && (after += 1) > more ? null : driver(state, spider));
}

/** A tick as it is written to be held against another: the whole state and its events, less the spider's count. */
function written(t: Tick): string {
  const { backs: _backs, ...spider } = t.state.slots[SPIDER] as SpiderSlot;
  return JSON.stringify({ state: { ...t.state, slots: { ...t.state.slots, [SPIDER]: spider } }, events: t.events });
}
/** The first tick at which two runs differ, or -1 where they are one run. */
function differsAt(a: readonly Tick[], b: readonly Tick[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) if (i >= a.length || i >= b.length || written(a[i]) !== written(b[i])) return i;
  return -1;
}

/** A visit as the spider went through it: each action with the ticks it lasted, in order. */
function visit(ticks: readonly Tick[]): string {
  const out: string[] = [];
  let [action, since] = ['', 0];
  ticks.forEach((t, i) => {
    if (t.spider.action === action) return;
    if (action !== '') out.push(`${action} ${i - since}`);
    [action, since] = [t.spider.action, i];
  });
  return [...out, `${action} ${ticks.length - since}`].join(', ');
}
/** The visits of a run: the ticks from one set-back to the next, each up to and with the tick of its set-back. */
function visits(ticks: readonly Tick[]): string[] {
  const backs = setBacks(ticks);
  return backs.map((b, i) => visit(ticks.slice(i === 0 ? 0 : backs[i - 1] + 1, b + 1)));
}

/** What is wrong with a run in which the spider should have given way to a walker who stood in `stoodIn` and was then watched. */
function mercyFaults(from: WorldState, ticks: readonly Tick[], stoodIn: string, heldIn: SpiderSlot['action']): string[] {
  const out: string[] = [];
  const backs = setBacks(ticks);
  if (backs.length !== n.mercySetBacks) out.push(`${backs.length} set-backs, not the ${n.mercySetBacks} of the mercy`);
  for (const i of backs) {
    const was = (i === 0 ? from : ticks[i - 1].state).walker.table.at;
    if (was !== stoodIn) out.push(`a set-back in \`${was}\`, not in \`${stoodIn}\``);
  }
  const after = ticks.slice((backs.at(-1) ?? -1) + 1);
  if (after.length < OWN.afterTicks) out.push(`he is watched ${after.length} ticks after the last set-back, fewer than ${OWN.afterTicks}`);
  const caught = after.filter((t) => t.spider.action === 'strike' && t.spider.catches).length;
  if (caught > 0) out.push(`${caught} ticks of a strike that would get him after the last set-back`);
  if (after.some((t) => t.spider.action === 'fall' || t.spider.action === 'fallen')) out.push('the spider falls with no hit of his');
  const end = ticks.at(-1);
  if (end?.state.walker.table.at !== stoodIn) out.push(`the run ends in \`${end?.state.walker.table.at}\`, not in \`${stoodIn}\``);
  if (end?.spider.action !== heldIn) out.push(`the spider ends in its ${end?.spider.action}, not held in its ${heldIn}`);
  if (end?.spider.backs !== n.mercySetBacks) out.push(`the slot's count is ${end?.spider.backs}`);
  return out;
}

/** What is wrong with a run that should end with the spider fallen and no set-back in it. */
function passFaults(ticks: readonly Tick[], rows: readonly string[]): string[] {
  const out: string[] = [];
  for (const act of rows) if (told(ticks, act) === 0) out.push(`the row \`${act}\` is never told`);
  if (setBacks(ticks).length > 0) out.push(`${setBacks(ticks).length} set-backs`);
  const at = ticks.at(-1)?.state.walker.table.at;
  if (at !== n.states.fallen) out.push(`the run ends in \`${at}\`, not in \`${n.states.fallen}\``);
  return out;
}

describe('the spider\'s mercy: after its set-backs of one visit it gives way, and the fight is still his to win', () => {
  const start = atCutWebs(world, seed);
  const passes = run(world, start, OWN.ticks, fighter(world, { hits: true, stepsBack: true }));

  it('Before: until the count comes the fight is the kit\'s, tick for tick the fight of a world whose count never comes', () => {
    expect(spiderNumbers(never).mercySetBacks).toBe(OWN.never);
    for (const driver of [stands, stepsIn]) {
      const here = run(world, start, OWN.ticks, upTo(driver(world), n.mercySetBacks));
      const there = run(never, atCutWebs(never, seed), OWN.ticks, upTo(driver(never), n.mercySetBacks));
      expect(setBacks(here).length).toBe(n.mercySetBacks);
      expect(setBacks(here).at(-1)).toBe(here.length - 1);
      expect(differsAt(here, there)).toBe(-1);
    }
    // A walker who passes at once: the same fight in both worlds, to its end.
    const there = run(never, atCutWebs(never, seed), OWN.ticks, fighter(never, { hits: true, stepsBack: true }));
    expect(passFaults(passes, [n.meets.act, stepBack.id, n.hit.act])).toEqual([]);
    expect(differsAt(passes, there)).toBe(-1);
    // Broken: two runs that are not one run are told apart, at their first tick that differs.
    const other = run(world, start, OWN.ticks, upTo(stepsIn(world), n.mercySetBacks));
    expect(differsAt(run(world, start, OWN.ticks, upTo(stands(world), n.mercySetBacks)), other)).toBeGreaterThan(0);
  });

  it('Never: with the number set so the count never comes the strike gets him at every visit, far past the count, each visit as the one before', () => {
    const most = n.mercySetBacks + OWN.visitsPast;
    for (const [driver, stoodIn] of [[stands, n.states.rears], [stepsIn, n.states.opening]] as const) {
      const from = atCutWebs(never, seed);
      const ticks = run(never, from, OWN.ticks, upTo(driver(never), most));
      const backs = setBacks(ticks);
      expect(backs.length).toBe(most);
      for (const i of backs) expect((i === 0 ? from : ticks[i - 1].state).walker.table.at).toBe(stoodIn);
      expect(ticks.filter((t) => gaveWay(t.spider, spiderNumbers(never))).length).toBe(0);
      const each = visits(ticks);
      console.log(`Never, a walker set back in ${stoodIn}: set-backs at ${backs.join(', ')}; a visit: ${each.at(-1)}`);
      // Each visit past the first is the one before it: the spider's actions and their lengths, one for one.
      for (let i = 2; i < each.length; i += 1) expect(each[i]).toBe(each[i - 1]);
      // Broken: the same walker for the same ticks in the world as built is set back the mercy's number of times and no more.
      const built = run(world, atCutWebs(world, seed), ticks.length, driver(world));
      expect(setBacks(built).length).toBe(n.mercySetBacks);
    }
  });

  it('Count: two set-backs, then none in that visit, at the rear and out of the opening; no strike comes at him after them', () => {
    const rear = run(world, start, OWN.ticks, past(world, stands(world), OWN.afterTicks));
    expect(mercyFaults(start, rear, n.states.rears, 'rear')).toEqual([]);
    const opening = run(world, start, OWN.ticks, past(world, stepsIn(world), OWN.afterTicks));
    expect(mercyFaults(start, opening, n.states.opening, 'standOff')).toEqual([]);
    console.log(`Count: at the rear set-backs at ${setBacks(rear).join(', ')} of ${rear.length} ticks; out of the opening at ${setBacks(opening).join(', ')} of ${opening.length} ticks`);
    // Broken: a run cut off at its last set-back was not watched after it; and the run at the rear is no run of the opening.
    expect(mercyFaults(start, rear.slice(0, setBacks(rear).at(-1)! + 1), n.states.rears, 'rear')).not.toEqual([]);
    expect(mercyFaults(start, rear, n.states.opening, 'standOff')).not.toEqual([]);
  });

  it('Hits: once it has given way the fight still ends only by his hits: with none it never falls, and it falls to as many as in a world whose count never comes', () => {
    for (const [driver, rows] of [[stands, [stepBack.id, n.hit.act]], [stepsIn, [n.hit.act]]] as const) {
      // The kit's fight after as many set-backs, in the world whose count never comes: the hits it takes there.
      const before = run(never, atCutWebs(never, seed), OWN.ticks, upTo(driver(never), n.mercySetBacks));
      const kit = run(never, before.at(-1)!.state, OWN.ticks, fighter(never, { hits: true, stepsBack: true }));
      expect(passFaults(kit, rows)).toEqual([]);
      const needs = told(kit, n.hit.act);
      expect(needs).toBeGreaterThan(0);
      const waited = run(world, start, OWN.ticks, past(world, driver(world), OWN.afterTicks));
      // It has given way, at the mercy's number of set-backs, and he has waited on.
      expect(setBacks(waited).length).toBe(n.mercySetBacks);
      expect(gaveWay(waited.at(-1)!.spider, n)).toBe(true);
      expect(waited.filter((t) => t.state.walker.table.at === n.states.fallen).length).toBe(0);
      expect(told(waited, n.hit.act)).toBe(0);
      const on = run(world, waited.at(-1)!.state, OWN.ticks, fighter(world, { hits: true, stepsBack: true }));
      expect(passFaults(on, rows)).toEqual([]);
      expect(told(on, n.hit.act)).toBe(needs);
      console.log(`Hits: after ${setBacks(waited).length} set-backs and ${OWN.afterTicks} ticks of waiting it falls ${on.length} ticks on; the table tells the hit ${told(on, n.hit.act)} times, in the world whose count never comes ${needs} times`);
      // Broken: the same run cut off before its last hit has not felled it.
      const lastHit = on.reduce((last, t, i) => (t.events.some((e: TickEvent) => e.kind === 'table' && e.act === n.hit.act) ? i : last), -1);
      expect(passFaults(on.slice(0, lastHit), rows)).not.toEqual([]);
    }
  });

  it('Anew: a new visit counts anew; a walker who passes at once carries no count at any tick', () => {
    const first = run(world, start, OWN.ticks, past(world, stands(world), 0));
    expect(first.at(-1)!.spider.backs).toBe(n.mercySetBacks);
    // A state made anew at the cut webs: no count in the spider's slot, and the same walker is set back as often again.
    const anew = atCutWebs(world, seed);
    expect(Object.hasOwn(anew.slots[SPIDER] as SpiderSlot, 'backs')).toBe(false);
    const second = run(world, anew, OWN.ticks, past(world, stands(world), OWN.afterTicks));
    expect(mercyFaults(anew, second, n.states.rears, 'rear')).toEqual([]);
    expect(passes.filter((t) => Object.hasOwn(t.spider, 'backs')).length).toBe(0);
    // Broken: a walker who was set back once does carry a count.
    expect(run(world, start, OWN.ticks, upTo(stands(world), 1)).at(-1)!.spider.backs).toBe(1);
  });
});
