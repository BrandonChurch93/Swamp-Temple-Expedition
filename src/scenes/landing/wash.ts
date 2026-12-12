// The boat's marks on the water (kit/04-LOOK.md, The water: "It answers everything"; the deputy's note n4654 of
// Dec 12, 2026: ripples have a cause, the boat's wake at the glide in among them, and die away with distance). The
// landing gives the marks and draws nothing of them (src/core/draw.ts, `marks`): the look draws a wake and rings
// in the water's own surface, as it does for the walker and the alligator.
//
// While the boat glides in, its bow parts the water: a wake at the bow, heading as the boat goes, as fast as the
// boat goes on from that tick. And the wash it has pushed up runs on when the boat slows: at each whole second of
// the glide a ring is born where the bow was then, as strong as the share of its first speed the boat still had.
// The boat comes to the dock with no speed left ("slowing to nudge the dock", world/layout.json), so no ring is
// born of the nudge. A ring is handed for as long as the walk keeps a ring of the walker (walk.ringKeepSeconds).
//
// Nothing here is a number of its own: the line and the time of the glide are the layout's and the config's, the
// second is the fixed clock's, the strengths are shares of the boat's own speed. A walk that did not begin with
// the glide has no marks of the boat, and none once the boat has left the landing.
import type { WaterMark } from '../../core/draw.ts';
import type { Vec3, World } from '../../walk/contract.ts';
import { headingOf } from '../../walk/geometry.ts';
import { partOf, thingOf } from '../area.ts';
import { UNIT, boatAway, boatHere, bowPoint, glideTicks, type LandingSlot } from './system.ts';

/** Where the bow parts the water at a tick: the bow at its rest, as far from there as the boat lies, at the height of the boat's line on the water. */
export function bowOnWater(slot: Pick<LandingSlot, 'glides'>, tick: number, world: Pick<World, 'sources'>): Vec3 {
  const line = thingOf(world.sources, UNIT, 'boat').line_in as Vec3[];
  const bow = bowPoint(world.sources);
  const away = boatAway(slot, tick, world.sources);
  return [bow[0] + away[0], line[line.length - 1][1], bow[2] + away[2]];
}

/** How fast the boat goes on from a tick, in metres a second: the way it makes to the next tick, on the fixed clock. Nothing from the tick the glide ends. */
export function boatSpeedMps(slot: Pick<LandingSlot, 'glides'>, tick: number, world: Pick<World, 'sources' | 'tickSeconds'>): number {
  const [a, b] = [boatAway(slot, tick, world.sources), boatAway(slot, tick + 1, world.sources)];
  return Math.hypot(a[0] - b[0], a[2] - b[2]) / world.tickSeconds;
}

/** The boat's marks on the water at a tick: its wake while it glides, and the rings of its wash that are still kept. */
export function boatMarks(slot: LandingSlot, tick: number, world: Pick<World, 'sources' | 'table' | 'tickSeconds'>): WaterMark[] {
  const line = thingOf(world.sources, UNIT, 'boat').line_in as Vec3[] | undefined;
  const ticks = glideTicks(world.sources);
  if (!slot.glides || !boatHere(slot, world) || !line || line.length < 2 || !(ticks > 0)) return [];
  const part = partOf(UNIT, thingOf(world.sources, UNIT, 'boat').name);
  const [start, end] = [line[0], line[line.length - 1]];
  const first = boatSpeedMps(slot, 0, world);
  if (!(first > 0)) return [];
  const second = Math.round(1 / world.tickSeconds);
  const keep = Math.round(world.sources.config.walk.ringKeepSeconds / world.tickSeconds);
  const marks: WaterMark[] = [];
  // The rings of the wash, the oldest first: one at each whole second of the glide that has come, while it is kept.
  for (let born = 0; born < ticks && born <= tick; born += second) {
    const strength = boatSpeedMps(slot, born, world) / first;
    if (tick - born <= keep && strength > 0) marks.push({ part, unit: UNIT, at: bowOnWater(slot, born, world), bornTick: born, strength: Math.min(1, strength) });
  }
  // The wake, while the boat still goes on.
  const speedMps = boatSpeedMps(slot, tick, world);
  if (speedMps > 0) marks.push({ part, unit: UNIT, at: bowOnWater(slot, tick, world), bornTick: tick, strength: 1, headingDeg: headingOf(end[0] - start[0], end[2] - start[2]), speedMps });
  return marks;
}
