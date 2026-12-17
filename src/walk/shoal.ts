// Where the flooded school's own frame goes (creatures/fish.ts). The room remembers one
// approach, not individual fish, and the walk never advances a random stream to react.
import { fishRow, schoolDrawn, schoolNumbers, schoolOf } from '../creatures/fish.ts';
import { ease, quatAbout, quatTimes, unit } from '../creatures/math.ts';
import type { Pose, TickContext, Vec3, World } from './contract.ts';
import type { LayoutArea } from './sources.ts';

export interface Shoal { startTick: number; dx: number; dz: number }

// Named solids in world/layout.json, in the area named by creatures.small.
const FLOOR = 'Floor of the deep pool, main part';
const HEAD = 'Ring head under the surface, in the pool';
const LIP = 'Kerb along the landing';
const school = schoolNumbers();
const half = school.longM / 2;
const across = school.wideM / 2;
const length = school.lengthMostM;
const spread = length * school.apartAcrossLengths;

function place(world: World) {
  const id = fishRow(world).area;
  const area: (LayoutArea & { water_level_y?: number }) | undefined = world.sources.layout.areas.find(a => a.id === id);
  if (area?.water_level_y === undefined) throw new Error('The school needs the surface of its area in world/layout.json.');
  const face = (name: string, axis: number, side: number) => {
    const box = area.solids.find(s => s.name === name);
    if (!box?.size || box.shape !== 'box' || box.turn_y_deg !== 0) throw new Error(`The school needs the upright box "${name}" in world/layout.json.`);
    return box.centre[axis] + side * box.size[axis] / 2;
  };
  // Swim across the approach, one fish length clear of the head and landing kerb.
  // The uppermost fish lies just below the brow. Even a half-length all around
  // each middle leaves the whole school above the toppled head and in the depth band.
  const x = face(HEAD, 0, -1) - half - length;
  const y = face(HEAD, 1, 1) - school.highM / 2 - length / 2;
  const z = face(LIP, 2, -1) - across - length;
  return { x, y, z, surface: area.water_level_y, left: face(FLOOR, 0, -1), rear: face(FLOOR, 2, -1) };
}

// One sway out, two to gather again at half pace. The same end tick clears
// the room's slot and produces precisely the undisturbed school.
const cycles = (world: World, tick: number, flight: Shoal) => (tick - flight.startTick) * world.tickSeconds * school.swayHz;
const end = 1 + 2;

/** Only an entering palm counts, not a duck, grip or a hand left among the fish. */
export function nextShoal(tick: TickContext, flight?: Shoal): Shoal | undefined {
  if (flight && cycles(tick.world, tick.tick, flight) < end) return flight;
  const { x, y, z, surface, left, rear } = place(tick.world);
  // Sense a school width and one fish length beyond the fish bodies. Around
  // the resting midline allow half the longest fish, just as for stone clearance.
  const nearM = school.wideM + length + length / 2;
  const near = (p: Vec3) => p[1] < surface &&
    Math.hypot(Math.max(0, Math.abs(p[0] - x) - half), p[1] - y, p[2] - z) <= nearM;
  for (const hand of ['main', 'other'] as const) {
    const p = tick.walker.hands[hand].p;
    if (!near(p) || near(tick.before.walker.hands[hand].p)) continue;
    // Flee one school length. Keep a half fish length around every middle and
    // one extra crosswise spacing on each flank for the fan. Slide along a
    // blocked side into open space when that still takes us away from the hand.
    const [ax, , az] = unit([x - p[0], 0, z - p[2]], [0, 0, -1]);
    const run = school.longM;
    let dx = Math.min(ax * run, length / 2);
    let dz = Math.min(az * run, length / 2 - spread);
    if (dx < ax * run && az <= 0) dz = -Math.sqrt(run * run - dx * dx);
    if (dz < az * run && ax <= 0) dx = -Math.sqrt(run * run - dz * dz);
    return { startTick: tick.tick, dx: Math.max(dx, left + half + length / 2 - x),
      dz: Math.max(dz, rear + across + spread + length / 2 - z) };
  }
  return undefined;
}

/** World poses in schoolOf order. Turn noses together rather than wheeling the
 * long axis through the kerb. A fish farther from the centre parts farther. */
export function shoalAt(world: World, seed: number, tick: number, flight?: Shoal): Pose[] {
  const { x, y, z } = place(world);
  const age = flight ? cycles(world, tick, flight) : 0;
  const out = age <= 1 ? ease(age) : ease((end - age) / (end - 1));
  const dx = flight?.dx ?? 0;
  const dz = flight?.dz ?? 0;
  const centre: Pose = { p: [x + dx * out, y, z + dz * out], q: quatAbout('y', 90) };
  const fish = schoolOf(seed, school);
  const poses = schoolDrawn(fish, centre, tick, world.sources.config.clock.tickHz, school);
  if (!out) return poses.map(f => f.pose);
  // The resting heading is +x. Start the turn ahead of the dart and unwind
  // it on the way home. Keep the individual's own yaw, pitch and sway.
  const yaw = Math.atan2(-dz, dx) * 180 / Math.PI;
  const turn = quatAbout('y', yaw * ease(age * 2) * ease((end - age) / (end - 1)));
  return poses.map(({ pose: { p, q } }) => ({
    p: [p[0], p[1], p[2] + (p[2] - centre.p[2]) * spread * out / across],
    q: quatTimes(turn, q),
  }));
}
