// The acts he stays after (performer.build.stays; kit/03-METHOD.md, The performer, the named fallback of the length
// of the play: "more time at what already stands"): where he stands for such an act, which thing his blade goes
// into where the scene hands in more than one, and where his looks rest through the stay. No picture is drawn
// here: every reading is a sum from the layout, the scene's shapes and his feet and head at a tick.
//
// What it holds (the faults found on Dec 7, 2026, 11:39 AM MT, MEASURED on the take of 40,602 ticks): in the hall
// of roots he cut the roots at the near left, the nearest, and the roots over the murals fell with no blade near
// them; `light murals`, an act that leaves the table where it stands, was passed over; and the two stays, 40 s,
// were made at the hall's mouth, 2.8 m from the painted wall, where the layout has a stop of its own before it
// ("Hold the lantern up to the murals (5 s)").
import type { Shape, Vec3, World, WorldState } from '../walk/contract.ts';
import { gapTo, inside } from '../walk/geometry.ts';
import { actsFrom } from '../walk/step.ts';
import { reachAt } from '../scenes/reach.ts';
import { buildOf } from './numbers.ts';

/** Whether two shapes of the scene stand in one another, seen from above and by their heights (each taken as its box). */
export function meet(a: Shape, b: Shape): boolean {
  const span = (s: Shape): { min: number[]; max: number[] } => {
    const half = s.kind === 'box' ? [s.size[0] / 2, s.size[1] / 2, s.size[2] / 2] : [s.radiusM, s.heightM / 2, s.radiusM];
    return { min: s.centre.map((v, i) => v - half[i]), max: s.centre.map((v, i) => v + half[i]) };
  };
  const [x, y] = [span(a), span(b)];
  return [0, 1, 2].every((i) => x.min[i] < y.max[i] && y.min[i] < x.max[i]);
}

/** One act that took more than one shape of the scene at once: how far his feet stood from each, and which of them hangs over a thing that still stands there. */
export interface StayCut { tick: number; at: string; act: string; gaps: { part: string; gapM: number; over: string | null }[] }

/** A rest of his look on the thing, from the stop: the place his eyes were given, and for how many ticks. */
export interface StayRest { tick: number; ticks: number; at: Vec3 }

/** One stay after an act that leaves the table where it stands: the stop the layout's way has for it, and what he did there. */
export interface StayStand { from: string; act: string; id: string; looks: number; stop: Vec3 | null; ticks: number; onStop: number; /** The ticks on the stop with the light more than half way up before his eyes. */ up: number; rests: StayRest[] }

export interface StayWatch { see: (was: WorldState, inputs: unknown, state: WorldState, gaze?: Vec3 | null, raised?: number) => void; cuts: StayCut[]; stands: StayStand[] }

const unitOf = (state: string): string => state.split('.')[0];

/** Watches the take, tick by tick, for the acts he stays after. `gaze` is the place his eyes are given at the tick, and `raised` how far the light is up before them (0 to 1), where the performer says them. */
export function stayWatch(world: World): StayWatch {
  const n = buildOf(world);
  const stays = (world.sources.config as unknown as { performer: { build: { stays?: { from: string; act: string; looks: number }[] } } }).performer.build.stays ?? [];
  const cuts: StayCut[] = [];
  const stands: (StayStand & { shape: Shape | null; open: StayRest | null })[] = [];
  for (const stay of stays) {
    const row = actsFrom(world.table, stay.from).find((r) => r.by === 'walker' && r.thing !== undefined && `${r.verb} ${r.thing}` === stay.act);
    // Only an act that leaves the table where it stands: the thing is there to be looked at through the stay.
    if (row === undefined || row.to !== stay.from) continue;
    stands.push({ from: stay.from, act: stay.act, id: row.id, looks: stay.looks, stop: null, ticks: 0, onStop: 0, up: 0, rests: [], shape: null, open: null });
  }
  const areas = world.sources.layout.areas as unknown as { unit?: string; path?: { p: number[]; stop_s?: number }[] }[];
  const see = (was: WorldState, _inputs: unknown, state: WorldState, gaze: Vec3 | null = null, raised = 0): void => {
    const [before, now] = [was.walker.table.at, state.walker.table.at];
    if (before !== now) {
      // The shapes of one act that stood before the tick and are all gone after it.
      const unit = unitOf(before);
      const stood = reachAt(world, was).filter((x) => x.by === 'scene' && x.unit === unit);
      const left = reachAt(world, state).filter((x) => x.by === 'scene' && x.unit === unit);
      const acts = [...new Set(stood.map((x) => `${x.verb} ${x.thing}`))];
      for (const act of acts) {
        const shapes = stood.filter((x) => `${x.verb} ${x.thing}` === act);
        if (shapes.length < 2 || shapes.some((x) => left.some((y) => y.part === x.part))) continue;
        const others = left.filter((y) => `${y.verb} ${y.thing}` !== act);
        const gaps = shapes.map((x) => ({ part: x.part, gapM: Math.max(0, gapTo(x.shape, was.walker.feet[0], was.walker.feet[2])), over: others.find((y) => meet(x.shape, y.shape))?.thing ?? null }));
        if (gaps.some((g) => g.over !== null)) cuts.push({ tick: state.tick, at: before, act, gaps });
      }
    }
    for (const stand of stands) {
      if (now !== stand.from) { stand.open = null; continue; }
      if (stand.shape === null) {
        const row = reachAt(world, state).find((x) => x.by === 'scene' && `${x.verb} ${x.thing}` === stand.act);
        if (row === undefined) continue;
        stand.shape = row.shape;
        // The stop of the layout's way for it: of the stops of the unit's way that lie in the place the state stands in, the nearest to the thing.
        const places = world.ground.places.filter((x) => x.state === stand.from).map((x) => x.shape);
        const stops = areas.filter((a) => a.unit === unitOf(stand.from)).flatMap((a) => a.path ?? []).filter((at) => (at.stop_s ?? 0) > 0 && places.some((s) => inside(s, at.p[0], at.p[at.p.length - 1])));
        const far = (at: { p: number[] }): number => gapTo(row.shape, at.p[0], at.p[at.p.length - 1]);
        const best = [...stops].sort((a, b) => far(a) - far(b))[0];
        stand.stop = best === undefined ? null : [best.p[0], best.p.length > 2 ? best.p[1] : 0, best.p[best.p.length - 1]];
      }
      stand.ticks += 1;
      const feet = state.walker.feet;
      const on = stand.stop !== null && Math.hypot(feet[0] - stand.stop[0], feet[2] - stand.stop[2]) <= n.arriveWithinM;
      if (on) stand.onStop += 1;
      if (on && raised > 0.5) stand.up += 1;
      // A rest of his look on the thing: the ticks his eyes are given one place inside its shape, from the stop.
      const onIt = on && gaze !== null && inside(stand.shape, gaze[0], gaze[2]) && gaze[1] >= stand.shape.centre[1] - (stand.shape.kind === 'box' ? stand.shape.size[1] : stand.shape.heightM) / 2 && gaze[1] <= stand.shape.centre[1] + (stand.shape.kind === 'box' ? stand.shape.size[1] : stand.shape.heightM) / 2;
      if (!onIt || gaze === null) { stand.open = null; continue; }
      if (stand.open !== null && stand.open.at.every((v, i) => v === gaze[i])) stand.open.ticks += 1;
      else { stand.open = { tick: state.tick, ticks: 1, at: [gaze[0], gaze[1], gaze[2]] }; stand.rests.push(stand.open); }
    }
  };
  return { see, cuts, stands };
}

/**
 * What is held against the acts he stays after:
 * - where one act took more than one shape of the scene and one of them hung over a thing that still stands (the
 *   roots over the murals), his feet stood nearer to that one than to any other: the blade went into it;
 * - a stay after an act that leaves the table where it stands (the murals lit): the way has a stop for it in the
 *   place of the state; the light is up before his eyes there for a shortest look or more; he stands on the stop for
 *   as many of the shortest looks as the stay has looks (performer.build.stays, lookSeconds); and of his looks at
 *   the thing from there, as many as half the stay's looks, no two that follow one another rest at one place.
 */
export function stayFaults(world: World, watch: Pick<StayWatch, 'cuts' | 'stands'>): string[] {
  const n = buildOf(world);
  const dt = world.tickSeconds;
  const out: string[] = [];
  for (const cut of watch.cuts) {
    const nearest = [...cut.gaps].sort((a, b) => a.gapM - b.gapM)[0];
    if (nearest.over === null) out.push(`tick ${cut.tick}, \`${cut.act}\` in \`${cut.at}\`: his feet stood nearest to \`${nearest.part}\` (${nearest.gapM.toFixed(2)} m), and ${cut.gaps.filter((g) => g.over !== null).map((g) => `\`${g.part}\`, which hangs over \`${g.over}\`, was ${g.gapM.toFixed(2)} m off`).join('; ')}: the blade did not go into what covers the thing of the next act`);
  }
  for (const stand of watch.stands) {
    const name = `the stay after \`${stand.act}\` in \`${stand.from}\``;
    if (stand.ticks === 0) { out.push(`${name}: the table never stands there`); continue; }
    if (stand.stop === null) { out.push(`${name}: the layout's way has no stop in the place of the state`); continue; }
    const at = `[${stand.stop.map((v) => v.toFixed(1)).join(', ')}]`;
    // The table's record holds no step for it (MEASURED Dec 7, 2026: the scene tells the table of the act only where the
    // light is within its margin of the thing itself, and the layout's stop is an arm and more from it; both lines are
    // named in REPORT.md). What is held: the light is up before his eyes, from the stop, for a shortest look or more.
    if (stand.up * dt < n.lookSeconds[0]) out.push(`${name}: on the layout's stop for it, ${at}, the light is up for ${(stand.up * dt).toFixed(1)} s: not ${n.lookSeconds[0].toFixed(1)} s (a shortest look) or more: he passed the act over`);
    const need = stand.looks * n.lookSeconds[0];
    if (stand.onStop * dt < need) out.push(`${name}: he stands on the layout's stop for it, ${at}, for ${(stand.onStop * dt).toFixed(2)} s: not ${need.toFixed(2)} s (${stand.looks} looks of the shortest look) or more`);
    const least = Math.ceil(stand.looks / 2);
    if (stand.rests.length < least) out.push(`${name}: from the stop his look rests on the thing ${stand.rests.length} times: not ${least} or more`);
    for (let i = 1; i < stand.rests.length; i += 1) {
      const [a, b] = [stand.rests[i - 1], stand.rests[i]];
      const apartM = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1], a.at[2] - b.at[2]);
      if (apartM <= n.arriveWithinM) out.push(`${name}: his look at the thing from tick ${b.tick} rests where the look before it rested (${apartM.toFixed(2)} m apart): not along it`);
    }
  }
  return out;
}
