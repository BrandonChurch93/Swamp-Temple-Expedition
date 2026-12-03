// The checks of kit/03-METHOD.md, The creatures, as the tests run them on a legged rig: each takes a run of ticks
// and gives back what is wrong in words, one line a fault, so that a test can show the check failing on a broken
// copy of the run. The limits are the config's (`method.creatureChecks`), read by code.
import type { DrawList } from '../../src/core/draw.ts';
import type { TickEvent, Vec3, World } from '../../src/walk/contract.ts';
import { dist, distFlat } from '../../src/creatures/math.ts';
import { floorUnder, spiderNumbers, spiderPose, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { sources, type Tick } from './hall.ts';

export interface Limits { footSlideMaxMm: number; legReachMissMaxMm: number; throughFloorOrBodyMaxMm: number; sameFrameDraws: number }

/** The limits of the config's checks on the creatures. A key that is no number fails by its name. */
export function limitsOf(): Limits {
  const checks = (sources.config as unknown as { method: { creatureChecks: Record<string, unknown> } }).method.creatureChecks;
  const n = (key: keyof Limits): number => {
    const v = checks[key];
    if (typeof v !== 'number') throw new Error(`method.creatureChecks.${key} is not a number in the config.`);
    return v;
  };
  return { footSlideMaxMm: n('footSlideMaxMm'), legReachMissMaxMm: n('legReachMissMaxMm'), throughFloorOrBodyMaxMm: n('throughFloorOrBodyMaxMm'), sameFrameDraws: n('sameFrameDraws') };
}

const MM = 1000;

/** A spider at a tick: its part of the state. */
export interface SpiderTick { tick: number; spider: SpiderSlot }
export const spiderTicks = (ticks: readonly Tick[]): SpiderTick[] => ticks.map((t) => ({ tick: t.state.tick, spider: t.spider }));

/** No foot slides: a foot that bears on the floor at two ticks that follow one another is at one place in both. */
export function slideFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const out: string[] = [];
  for (let i = 1; i < ticks.length; i += 1) {
    if (ticks[i].tick !== ticks[i - 1].tick + 1) continue;
    const before = spiderPose(ticks[i - 1].spider, ticks[i - 1].tick, world);
    const now = spiderPose(ticks[i].spider, ticks[i].tick, world);
    now.legs.forEach((leg, k) => {
      if (!leg.planted || !before.legs[k].planted) return;
      const mm = dist(leg.foot, before.legs[k].foot) * MM;
      if (mm > limits.footSlideMaxMm) out.push(`tick ${ticks[i].tick} (${ticks[i].spider.action}): the foot of leg ${k} slides ${mm.toFixed(3)} mm`);
    });
  }
  return out;
}

/** No leg fails to reach: the tip of every leg comes to where its foot is asked to be. */
export function reachFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const out: string[] = [];
  for (const t of ticks) {
    spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
      const mm = Math.max(leg.missM, dist(leg.tip, leg.foot)) * MM;
      if (mm > limits.legReachMissMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): leg ${k} misses its foot by ${mm.toFixed(3)} mm`);
    });
  }
  return out;
}

/** No leg goes into the floor: no tip of a leg and no knee lies under the floor below it. */
export function floorFaults(world: World, ticks: readonly SpiderTick[], limits: Limits): string[] {
  const n = spiderNumbers(world);
  const out: string[] = [];
  for (const t of ticks) {
    spiderPose(t.spider, t.tick, world).legs.forEach((leg, k) => {
      for (const [name, p] of [['tip', leg.tip], ['knee', leg.knee]] as const) {
        const mm = (floorUnder(world, n, p[0], p[2]) - p[1]) * MM;
        if (mm > limits.throughFloorOrBodyMaxMm) out.push(`tick ${t.tick} (${t.spider.action}): the ${name} of leg ${k} is ${mm.toFixed(3)} mm under the floor`);
      }
    });
  }
  return out;
}

/** The same tick draws the same frame: a part of the state drawn over and over at its tick gives one list, to the last figure. */
export function sameFrameFaults<S>(draw: (slot: S, tick: number) => DrawList, ticks: readonly { tick: number; slot: S }[], draws: number): string[] {
  const out: string[] = [];
  for (const t of ticks) {
    const first = JSON.stringify(draw(t.slot, t.tick));
    for (let i = 1; i < draws; i += 1) {
      // A copy of the part, as a take read back from a file gives it: the drawing reads nothing else.
      const again = JSON.stringify(draw(i % 2 === 1 ? (JSON.parse(JSON.stringify(t.slot)) as S) : t.slot, t.tick));
      if (again !== first) { out.push(`tick ${t.tick}: draw ${i + 1} of ${draws} is not the first`); break; }
    }
  }
  return out;
}

/** Not onto the walker: at every tick the spider's body, as long as it is, keeps clear of the walker's body. */
export function ontoWalkerFaults(world: World, ticks: readonly { tick: number; spider: SpiderSlot; feet: Vec3 }[]): string[] {
  const n = spiderNumbers(world);
  const clear = Math.max(n.body[0], n.body[2]) / 2 + world.sources.config.walk.bodyWidthM / 2;
  const out: string[] = [];
  for (const t of ticks) {
    if (t.spider.action === 'webs') continue; // Up in the webs it hangs over the hall, above the walker's head.
    const gap = distFlat(spiderPose(t.spider, t.tick, world).p, t.feet);
    if (gap < clear) out.push(`tick ${t.tick} (${t.spider.action}): the spider's body is ${gap.toFixed(3)} m from the walker, under ${clear.toFixed(3)} m`);
  }
  return out;
}

/**
 * Who reports an act (the lead's ruling of Dec 3, 2026, 2:43 AM MT): in a run where only the creatures' systems
 * report, every act of the table that names a thing is one of the creatures' own, and none is reported twice in a tick.
 */
export function actFaults(world: World, ticks: readonly { tick: number; events: readonly TickEvent[] }[], own: readonly string[]): string[] {
  const rows = new Map(world.table.areas.flatMap((a) => a.acts).map((a) => [a.id, a] as const));
  const out: string[] = [];
  for (const t of ticks) {
    const moved = new Map<string, number>();
    for (const e of t.events) {
      if (e.kind === 'refused') out.push(`tick ${t.tick}: ${e.system} was refused: ${e.what}: ${e.why}`);
      if (e.kind !== 'table' || e.act === undefined) continue;
      const row = rows.get(e.act);
      if (row?.thing !== undefined && row.by === 'walker' && !own.includes(e.act)) out.push(`tick ${t.tick}: the act \`${e.act}\` is another folder's to report`);
      if (e.event.kind === 'hit') moved.set(e.act, (moved.get(e.act) ?? 0) + 1);
    }
    for (const [act, count] of moved) if (count > 1) out.push(`tick ${t.tick}: the act \`${act}\` is reported ${count} times`);
  }
  return out;
}
