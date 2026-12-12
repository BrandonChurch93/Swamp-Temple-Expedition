// The torrents through the side walls of the hall of roots as water that flies (src/core/draw.ts, `Particles`; the
// lead's ruling of Dec 11, 2026, 4:54 AM MT; the deputy's notes n4106, n4122 and n4127 of Dec 11, 2026): a first
// pass, unjudged. Beside the made file of the torrents (./made.ts, the bake's `dressing`), which stays as it is,
// the escape hands four sources under the torrents' own part: at each side wall a fall, born in the lip the made
// file leaves that wall by, thrown into the hall and pulled down, and a spray, born where that fall meets what
// it falls into, thrown up. A source is plain data and holds no particle: the engine reckons each particle from
// the source and the tick alone (src/core/particles.ts). So nothing is added to the state and no stream is
// drawn from: every source began at tick 0 and its seed is the bake's table's, and the torrents are in full flow
// in the first picture of the escape, as the made file is.
//
// They are in the scene where the made file is (./draw.ts: from the escape's first state on) and lower with the
// temple as it is. What a fall falls into is the rising water's sheet where it stands over the hall, or the
// hall's floor where it stands under it: under that height no particle is drawn (`floorYM`), and a side whose
// lip the water has reached hands no source. Every number is the config's (`units.escape.build.torrents`,
// addendum 005, rule 23); the one name of surface, the fall's and the spray's alike, is a row of the look's (src/world/flying.ts). The row of the
// part reads what `npm run parts` writes: nothing here says built or stand-in.
//
// The arc filled (the deputy's note n4352 of Dec 11, 2026, 11:28 PM MT, point a): at each lip the one fall has
// further falls beside it (`more` of the config), born in the same lip, of other sizes and slower, so that what
// flies fills the arc between the wall and where the first fall lands and is seen to run. They are handed after
// the four first sources of a part, in the config's order, so the first four of the list are what they were; no
// further fall leaves faster than the first, so none lands further in than it; no source is added at the
// water's line; and once the water stands within `moreLeastDropM` under a lip its further falls are held back,
// so that none of them is ever born at the water's height. A first pass, unjudged: the row stays as the command reads it.
//
// The boil at the feet (the deputy's notes n4432 and n4438 of Dec 12, 2026, point 3): where the falls of a lip
// meet what they fall into, one more source a side (`boil` of the config; none where the config has none), handed
// after every other source by `boilSources`, so the list `torrentSources` gives is what it was. It is born over
// the strip in which that lip's falls come down, from the slowest handed fall's foot to the first fall's, along
// the lip's length, and thrown up low and wide; it stands at the height of that water and so rises with the
// sheet. It is born `overM` over the water, more than the look's reach of a foot (src/world/pool.ts, `feetOf`),
// so it adds no foot and the sheet's own foam is where the sprays put it. A lip whose water stands nearer under
// it than `overM` has no boil. A first pass, unjudged.
import { NO_TURN, type DrawList, type Particles } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildOf, type UnitBuild } from '../area.ts';
import { boundsOf, routeAreas } from '../logrun/blockout.ts';
import { bake, type Dressed } from './made.ts';
import { rising, UNIT } from './system.ts';

/** The lip a fall leaves its wall by: a box by its least and its greatest corner, in the layout's frame, in metres. */
export interface Lip { min: number[]; max: number[] }

/** The numbers of the torrents' sources (`units.escape.build.torrents`). */
export interface TorrentsBuild {
  /** The lip of each side, under the side's name ("left", "right"). */
  lips: Record<string, Lip>;
  /** How fast flying water is pulled down, in metres a second squared. */
  pullMps2: number;
  fall: { surface: string; speedMps: number; scatterMps: number; perSecond: number; lifeS: number; sizeM: number };
  spray: { surface: string; upMps: number; scatterMps: number; perSecond: number; lifeS: number; sizeM: number; halfWidthM: number };
  /** The further falls of each lip, beside the first: each by the name its piece ends with, and its own numbers as the first fall has them. */
  more: { name: string; surface: string; speedMps: number; scatterMps: number; perSecond: number; lifeS: number; sizeM: number }[];
  /** The least height, in metres, between a lip's foot and the water under it at which the further falls of that lip are handed. */
  moreLeastDropM: number;
  /**
   * The boil at the feet of a lip's falls: thrown up at `upMps` from `overM` over what the falls fall into, over the
   * strip the falls come down in, wider by `halfWidthM` at each end. Left out: no boil.
   */
  boil?: { surface: string; upMps: number; scatterMps: number; perSecond: number; lifeS: number; sizeM: number; halfWidthM: number; overM: number };
}

/** The numbers of the torrents' sources as the config has them. */
export const torrentsOf = (sources: WalkSources): TorrentsBuild => buildOf<UnitBuild & { torrents: TorrentsBuild }>(sources, UNIT).torrents;

/** The name of a side's fall and of its spray as pieces of the torrents' part. */
export const fallPiece = (side: string): string => `${side}.fall`;
export const sprayPiece = (side: string): string => `${side}.spray`;
/** The name of a side's further fall as a piece of the torrents' part: the first fall's, and the name the config gives it. */
export const morePiece = (side: string, name: string): string => `${fallPiece(side)}.${name}`;
/** The name of a side's boil as a piece of the torrents' part. */
export const boilPiece = (side: string): string => `${side}.boil`;

/**
 * The seconds water takes to fall `dropM` metres from rest under a pull, and never more than `mostS`: found by
 * halving between 0 and `mostS` until the two ends no longer part, so by adding, multiplying and comparing alone,
 * as the engine reckons a particle (src/core/particles.ts: no root, whose last digit a machine may round its own
 * way). 0 where there is no drop or no pull.
 */
export function fallSeconds(dropM: number, pullMps2: number, mostS: number): number {
  if (!(dropM > 0) || !(pullMps2 > 0) || !(mostS > 0)) return 0;
  if ((pullMps2 * mostS * mostS) / 2 <= dropM) return mostS;
  let [low, high] = [0, mostS];
  for (;;) {
    const mid = (low + high) / 2;
    if (mid <= low || mid >= high) return mid;
    if ((pullMps2 * mid * mid) / 2 < dropM) low = mid; else high = mid;
  }
}

/** The height of the rising water's sheet over a point in plan, as a list has it drawn (stand-in or built); null where no sheet of it lies over the point. */
export function sheetOver(things: DrawList, x: number, z: number): number | null {
  const tops = things.flatMap((thing) => {
    if ((thing.is !== 'standin' && thing.is !== 'water') || thing.part !== rising.part || thing.shape.kind !== 'water') return [];
    const [xs, zs] = [thing.shape.outline.map((q) => q[0] + thing.pose.p[0]), thing.shape.outline.map((q) => q[1] + thing.pose.p[2])];
    return x >= Math.min(...xs) && x <= Math.max(...xs) && z >= Math.min(...zs) && z <= Math.max(...zs) ? [thing.pose.p[1]] : [];
  });
  return tops.length > 0 ? Math.max(...tops) : null;
}

/**
 * The sources of the torrents: for each part of the dressing and each side of the config, a fall and a spray, as
 * the head of this file says. `things` is the escape's list at this slot, read for where the rising water's sheet
 * stands; `downM` says by how many metres a part of the dressing is down with its room. The fall is born in its
 * lip, lower by that; it leaves toward the middle of the hall at the config's speed. The spray is born on what
 * the fall falls into, under where the middle of the lip's water comes down, over the lip's length along the wall.
 * After the first fall and the spray of every side come the further falls of every side (`more`), each born in
 * its side's lip as the first is and leaving the same way at its own speed.
 */
export function torrentSources(sources: WalkSources, things: DrawList, downM: (d: Dressed) => number): Particles[] {
  const t = torrentsOf(sources);
  return bake.dressing.flatMap((d) => {
    const area = routeAreas(sources).find((a) => a.id === d.area);
    const floorYM = area?.floor_y;
    if (!area || typeof floorYM !== 'number') throw new Error(`The escape: the torrents' area ${d.area} of world/layout.json has no floor_y.`);
    const bounds = boundsOf(area);
    const by = downM(d);
    const further: Particles[] = [];
    const first = Object.entries(t.lips).flatMap(([side, lip]): Particles[] => {
      const mid = lip.min.map((v, i) => (v + lip.max[i]) / 2);
      const into = mid[0] < (bounds.min[0] + bounds.max[0]) / 2 ? 1 : -1;
      const water = Math.max(floorYM - by, sheetOver(things, mid[0], mid[2]) ?? -Infinity);
      // The water has reached the lip: nothing falls from it and nothing is thrown up.
      if (water >= lip.min[1] - by) return [];
      const own = { is: 'particles' as const, part: d.part, unit: UNIT, standIn: false as const, pull: t.pullMps2, seed: bake.seed, bornTick: 0, floorYM: water };
      const fall: Particles = {
        ...own, piece: fallPiece(side), pose: { p: [0, 0 - by, 0], q: [...NO_TURN] }, box: { min: [lip.min[0], lip.min[1], lip.min[2]], max: [lip.max[0], lip.max[1], lip.max[2]] },
        speed: [into * t.fall.speedMps, 0, 0], scatter: t.fall.scatterMps, perSecond: t.fall.perSecond, lifeS: t.fall.lifeS, sizeM: t.fall.sizeM, surface: t.fall.surface,
      };
      const reachM = t.fall.speedMps * fallSeconds(mid[1] - by - water, t.pullMps2, t.fall.lifeS);
      const spray: Particles = {
        ...own, piece: sprayPiece(side), pose: { p: [mid[0] + into * reachM, water, mid[2]], q: [...NO_TURN] },
        box: { min: [0 - t.spray.halfWidthM, 0, lip.min[2] - mid[2]], max: [t.spray.halfWidthM, 0, lip.max[2] - mid[2]] },
        speed: [0, t.spray.upMps, 0], scatter: t.spray.scatterMps, perSecond: t.spray.perSecond, lifeS: t.spray.lifeS, sizeM: t.spray.sizeM, surface: t.spray.surface,
      };
      // A further fall is handed only while the water it falls into stands well under its lip.
      for (const m of lip.min[1] - by - water >= t.moreLeastDropM ? t.more : []) {
        further.push({ ...fall, piece: morePiece(side, m.name), pose: { p: [0, 0 - by, 0], q: [...NO_TURN] }, box: { min: [lip.min[0], lip.min[1], lip.min[2]], max: [lip.max[0], lip.max[1], lip.max[2]] }, speed: [into * m.speedMps, 0, 0], scatter: m.scatterMps, perSecond: m.perSecond, lifeS: m.lifeS, sizeM: m.sizeM, surface: m.surface });
      }
      return [fall, spray];
    });
    return [...first, ...further];
  });
}

/**
 * The boils of the torrents: for each part of the dressing and each side of the config one source, as the head of
 * this file says; none where the config has no `boil`. `things` and `downM` as `torrentSources` takes them. The
 * strip runs across the hall from where the slowest fall handed at that lip comes down to where the first fall
 * does (the same reckoning as the spray's place), wider by the config's half width at each end, and along the
 * wall over the lip's length. A side whose water stands within `overM` under its lip's foot hands none.
 */
export function boilSources(sources: WalkSources, things: DrawList, downM: (d: Dressed) => number): Particles[] {
  const t = torrentsOf(sources);
  const boil = t.boil;
  if (!boil) return [];
  return bake.dressing.flatMap((d) => {
    const area = routeAreas(sources).find((a) => a.id === d.area);
    const floorYM = area?.floor_y;
    if (!area || typeof floorYM !== 'number') throw new Error(`The escape: the torrents' area ${d.area} of world/layout.json has no floor_y.`);
    const bounds = boundsOf(area);
    const by = downM(d);
    return Object.entries(t.lips).flatMap(([side, lip]): Particles[] => {
      const mid = lip.min.map((v, i) => (v + lip.max[i]) / 2);
      const into = mid[0] < (bounds.min[0] + bounds.max[0]) / 2 ? 1 : -1;
      const water = Math.max(floorYM - by, sheetOver(things, mid[0], mid[2]) ?? -Infinity);
      const underLipM = lip.min[1] - by - water;
      // The water stands at the lip or too near under it: no boil.
      if (!(underLipM > boil.overM)) return [];
      const falls = [t.fall, ...(underLipM >= t.moreLeastDropM ? t.more : [])];
      const reaches = falls.map((f) => f.speedMps * fallSeconds(mid[1] - by - water, t.pullMps2, f.lifeS));
      const [nearM, farM] = [Math.min(...reaches), Math.max(...reaches)];
      const half = (farM - nearM) / 2 + boil.halfWidthM;
      return [{
        is: 'particles', part: d.part, unit: UNIT, standIn: false, piece: boilPiece(side),
        pose: { p: [mid[0] + (into * (nearM + farM)) / 2, water + boil.overM, mid[2]], q: [...NO_TURN] },
        box: { min: [0 - half, 0, lip.min[2] - mid[2]], max: [half, 0, lip.max[2] - mid[2]] },
        speed: [0, boil.upMps, 0], scatter: boil.scatterMps, pull: t.pullMps2, perSecond: boil.perSecond, lifeS: boil.lifeS, sizeM: boil.sizeM, surface: boil.surface,
        seed: bake.seed, bornTick: 0, floorYM: water,
      }];
    });
  });
}
