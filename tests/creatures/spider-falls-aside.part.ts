// The spider falls aside (the lead's notes n2160, n2170 and n2185 of Dec 4, 2026): where the fight ends it goes over to
// its side and comes to lie beside the walker's way through the hall, between his line and the piers, its legs
// curled in; and it lies there still when he comes back (kit/02-SUBJECT.md, Consistency: what the walker did to
// a room is still done on the way out). The performer's whole take is played once in the world as built.
//   Beside   from the tick the spider lies fallen to the end of the take no part of it is nearer to the
//            performer's middle line than half of `walk.bodyWidthM` and 0.1 m more, and he passes it twice, on
//            the way in and on the way out. Broken: a spider that falls where it stood lies on his way.
//   Clear    at no tick of its fall and of its lying is a part of it inside a solid of the hall.
//            Broken: a spider that goes over twice as far lies in what stands at the hall's side.
//   Reach    at no tick of its fall and of its lying is a leg short of its foot.
//            Broken: a spider whose feet are laid three stances out as it lies cannot reach them.
//   Still    once its lagging legs have curled in it lies the same at every tick to the end of the take.
//            Broken: a run in which it is back on its feet at one later tick.
// The same take holds the stand-off's cues (kit/addenda/006, C13; the lead's ruling n2350 of Dec 4, 2026):
//   One      over the whole take there are as many of each cue of the stand-off as stand-offs that begin, each
//            comes at the tick its stand-off begins, and each from the spider's system: the walker's step back
//            brings none. Broken: the take with the step back's row sending the cue too, as it was; and the take
//            with one stand-off mute.
// The take is the performer's (src/perform/), read here and not changed. It is stepped once, by ./whole-take.ts,
// for this part and for ./alligator-gives-way-take.part.ts (the lead's note n2550, point 7); the file that vitest
// runs is ./whole-take.test.ts.
import { beforeAll, describe, expect, it } from 'vitest';
import type { TickEvent, Vec3, World } from '../../src/walk/contract.ts';
import { makeWorld, slotOf } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { SPIDER, SPIDER_DOES, spiderNumbers, spiderPose, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { beatOf } from '../../src/creatures/table.ts';
import { limitsOf, reachFaults, standOffCueFaults, wallFaults, wayFaults, type SpiderTick } from './checks.ts';
import { sources } from './hall.ts';
import { real, watchWholeTake, wholeTake } from './whole-take.ts';

/**
 * The tests' own: how far past half the walker's body the fallen spider keeps from his middle line, in metres (the
 * lead's note n2170); how many times as far the broken copy of Clear goes over; at how many stances out the broken
 * copy of Reach lays the feet; within how many times the length of its fall the legs that lag have curled in and it
 * lies still, counted from when it came to lie; and how long the whole may take, in ms.
 */
const OWN = { besideM: 0.1, brokenAsideTimes: 2, brokenCurlIn01: 3, settleFalls: 2, wholeMs: 1500000 } as const;

const FALL = 'fall';
const FALLEN = 'fallen';

/** The world as built, or with numbers of the spider's fall set otherwise: the broken copies. */
function worldWith(other?: { fallAsideM?: number; fallCurlIn01?: number }): World {
  if (other === undefined) return makeWorld(sources, gatherSystems());
  const config = structuredClone(sources.config);
  Object.assign((config.creatures as unknown as Record<string, { build: Record<string, unknown> }>)[SPIDER].build, other);
  return makeWorld({ ...sources, config }, gatherSystems());
}

const leastM = (sources.config as unknown as { walk: { bodyWidthM: number } }).walk.bodyWidthM / 2 + OWN.besideM;

type Seen = SpiderTick & { feet: Vec3 };
const seen = { ticks: 0, falling: [] as Seen[], lying: [] as Seen[] };

/** Every tick of the take with the spider as it stands after it and what was set off in it: for the stand-off's cues. */
type Heard = { tick: number; spider: SpiderSlot; events: TickEvent[] };
const heard: Heard[] = [];
/** The ticks at which the walker's act of the step back came, by the table. */
const stepBacks: number[] = [];
const STAND_OFF = 'standOff';
/** The words of the walker's act that sends the spider's strike past him, as the table's rows have them. */
const STEP_BACK = 'step back';

/** How the spider lies at a tick, as text: where its body is, its turn, and every joint of its legs. */
const lies = (world: World, t: SpiderTick): string => {
  const pose = spiderPose(t.spider, t.tick, world);
  return JSON.stringify([pose.p, pose.q, pose.legs.map((leg) => [leg.hip, leg.knee, leg.tip])]);
};

/** Once settled it lies the same to the end: one line for the first tick at which it does not, or none. */
function stillFaults(world: World, ticks: readonly Seen[]): string[] {
  if (ticks.length === 0) return ['the spider never lies fallen'];
  const last = ticks[ticks.length - 1];
  if (last.spider.action !== FALLEN) return [`tick ${last.tick}: at the end of the take the spider is in "${last.spider.action}"`];
  const settled = lies(world, last);
  let from = ticks.length - 1;
  while (from > 0 && ticks[from - 1].spider.action === FALLEN && lies(world, ticks[from - 1]) === settled) from -= 1;
  const settleTicks = spiderNumbers(world).fallTicks * OWN.settleFalls;
  return ticks[from].tick - ticks[0].tick > settleTicks ? [`tick ${ticks[from - 1].tick}: the spider does not lie as it lies at the end, ${ticks[from - 1].tick - ticks[0].tick} ticks after it came to lie (it settles within ${settleTicks})`] : [];
}

// What is watched at each tick of his take (./whole-take.ts plays it once for every part).
watchWholeTake((_was, _inputs, state) => {
  seen.ticks += 1;
  const spider = slotOf<SpiderSlot>(state, SPIDER);
  heard.push({ tick: state.tick, spider, events: [] });
  const at: Seen = { tick: state.tick, spider, feet: [state.walker.feet[0], state.walker.feet[1], state.walker.feet[2]] };
  if (spider.action === FALL) seen.falling.push(at);
  else if (spider.action === FALLEN || seen.lying.length > 0) seen.lying.push(at);
});

beforeAll(() => {
  const run = wholeTake();
  const at = new Map(heard.map((h) => [h.tick, h]));
  for (const { tick, ...event } of run.performer.events) {
    at.get(tick)?.events.push(event);
    if (event.kind === 'table' && event.act !== undefined && event.act.endsWith(STEP_BACK)) stepBacks.push(tick);
  }
}, OWN.wholeMs);

describe('the spider falls aside of the performer\'s way', () => {
  it('the take is whole: the spider falls in it, lies fallen to its end, and the performer passes it in and out', () => {
    expect(seen.ticks).toBeGreaterThan(0);
    expect(seen.falling.length).toBeGreaterThan(0);
    expect(seen.lying.length).toBeGreaterThan(0);
    const body = spiderPose(seen.lying[seen.lying.length - 1].spider, seen.lying[seen.lying.length - 1].tick, real).p;
    let passes = 0;
    for (let i = 1; i < seen.lying.length; i += 1) if ((seen.lying[i - 1].feet[2] - body[2]) * (seen.lying[i].feet[2] - body[2]) < 0) passes += 1;
    expect(passes).toBe(2);
  });

  it('Beside: no part of the fallen spider is nearer to the performer\'s middle line than half his body and the lead\'s 0.1 m', () => {
    expect(wayFaults(real, seen.lying, leastM)).toEqual([]);
  });

  it('Beside, broken: a spider that falls where it stood lies on his way', () => {
    expect(wayFaults(worldWith({ fallAsideM: 0 }), seen.lying, leastM).join('\n')).toMatch(/m from the walker's middle line, nearer than/);
  });

  it('Clear: no part of it is inside a solid as it falls and as it lies', () => {
    expect(wallFaults(real, [...seen.falling, ...seen.lying], limitsOf())).toEqual([]);
  });

  it('Clear, broken: a spider that goes over twice as far lies in what stands at the hall\'s side', () => {
    const far = worldWith({ fallAsideM: spiderNumbers(real).fallAsideM * OWN.brokenAsideTimes });
    expect(wallFaults(far, seen.lying.slice(-1), limitsOf()).join('\n')).toMatch(/mm inside the solid/);
  });

  it('Reach: no leg is short of its foot as it falls and as it lies', () => {
    expect(reachFaults(real, [...seen.falling, ...seen.lying], limitsOf())).toEqual([]);
  });

  it('Reach, broken: a spider whose feet are laid three stances out cannot reach them', () => {
    const out = worldWith({ fallCurlIn01: OWN.brokenCurlIn01 });
    expect(reachFaults(out, seen.lying.slice(-1), limitsOf()).join('\n')).toMatch(/misses its foot by/);
  });

  it('Still: once settled it lies the same to the end of the take', () => {
    expect(stillFaults(real, seen.lying)).toEqual([]);
  });

  it('Still, broken: a run in which it is back on its feet at one later tick', () => {
    const up = seen.falling[0];
    const at = Math.floor(seen.lying.length / 2);
    const broken = seen.lying.map((t, i) => (i === at ? { ...t, spider: up.spider } : t));
    expect(stillFaults(real, broken).join('\n')).toMatch(/does not lie as it lies at the end/);
  });
});

describe('the cues of the stand-off over the performer\'s whole take have one sender, the spider', () => {
  const cues = beatOf(real, SPIDER, SPIDER_DOES.standsOff).cues ?? [];
  /** The cues of the stand-off in the take, each with its tick and its sender. */
  const sent = (ticks: readonly Heard[]) => ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'cue' && cues.includes(e.cue) ? [{ tick: t.tick, cue: e.cue, from: e.from }] : [])));
  /** The ticks at which a stand-off begins. */
  const begun = (ticks: readonly Heard[]) => ticks.filter((t, i) => i > 0 && t.spider.action === STAND_OFF && ticks[i - 1].spider.action !== STAND_OFF).map((t) => t.tick);

  it('One: as many of each cue as stand-offs that begin, each at its beginning and each from the spider; the step back brings none', () => {
    expect(cues.length).toBeGreaterThan(0);
    const offs = begun(heard);
    const all = sent(heard);
    expect(offs.length).toBeGreaterThan(1);
    expect(stepBacks.length).toBeGreaterThan(0);
    for (const id of cues) expect(all.filter((c) => c.cue === id).length).toBe(offs.length);
    expect(all.filter((c) => c.from !== SPIDER)).toEqual([]);
    expect(all.filter((c) => stepBacks.includes(c.tick) && !offs.includes(c.tick))).toEqual([]);
    expect(standOffCueFaults(heard, cues, SPIDER)).toEqual([]);
  });

  it('One, broken: the take with the step back\'s row sending the cue too, as it was; and the take with one stand-off mute', () => {
    const row = `${SPIDER}/row`;
    const rowToo = heard.map((t) => (stepBacks.includes(t.tick) ? { ...t, events: [...t.events, ...cues.map((cue): TickEvent => ({ kind: 'cue', cue, from: row }))] } : t));
    expect(sent(rowToo).length).toBeGreaterThan(sent(heard).length);
    expect(standOffCueFaults(rowToo, cues, SPIDER).join('\n')).toMatch(new RegExp(`is set off by ${row}, and its one sender is ${SPIDER}`));
    const first = begun(heard)[0];
    const mute = heard.map((t) => (t.tick === first ? { ...t, events: t.events.filter((e) => !(e.kind === 'cue' && cues.includes(e.cue))) } : t));
    expect(sent(mute).length).toBeLessThan(sent(heard).length);
    expect(standOffCueFaults(mute, cues, SPIDER).join('\n')).toMatch(new RegExp(`is set off 0 times by ${SPIDER}, and once is asked`));
  });
});
