// Where the particles of a source are at a tick (./draw.ts, Particles; the plan of n4070 and the lead's word
// of Dec 11, 2026, 3:20 AM MT). One pure function: the source and the tick in, the places out. It steps no
// stream, reads no clock and keeps nothing, so the same source at the same tick gives the same numbers on any
// machine, alone or after any other tick. It adds, takes away, multiplies and divides, and nothing else: no
// sine and no root, whose last digit a machine may round its own way.

import { PARTICLES_MOST, type Particles } from './draw.ts';
import { hash01, hashText } from './random.ts';

/** How many numbers tell one particle: its place (x, y, z, metres, the world's frame) and how much of its life is spent (0 at birth, under 1). */
export const PARTICLE_NUMBERS = 4;

/** The seed of one source: its own seed with its part and piece, so that two sources of one seed do not fly alike. */
export function seedOfSource(source: Pick<Particles, 'seed' | 'part' | 'piece'>): number {
  return (source.seed ^ hashText(`${source.part}\u0000${source.piece ?? ''}`)) | 0;
}

/**
 * When particle `k` of a source (0, 1, 2 ...) is born, in ticks of the fixed clock since tick 0, not rounded:
 * the source's own tick and then one every `ticksPerSecond / perSecond` ticks.
 */
export function bornAtOf(source: Pick<Particles, 'bornTick' | 'perSecond'>, k: number, ticksPerSecond: number): number {
  return source.bornTick + (k * ticksPerSecond) / source.perSecond;
}

/**
 * The particles of a source that are in the air at a tick, `PARTICLE_NUMBERS` numbers each, the oldest first.
 * Particle k is born at `bornAtOf`; it is in the air from then for `lifeS` seconds; its place is where it was
 * born, a point of the box from the place of the pose, and from there its speed (the source's and its own stray) times its age, less the
 * pull on the height. Where it was born and how it strays come from `hash01` of the source's seed and k. Before
 * the source's tick nothing is in the air. A particle under `floorYM` is left out, and so is one inside the
 * round the source keeps clear (`clearOf`: nearer to its point than its distance, seen from above). Never more than
 * `PARTICLES_MOST` are told: of more, the newest.
 */
export function particlesAt(source: Particles, tick: number, ticksPerSecond: number): Float32Array {
  const sinceBorn = tick - source.bornTick;
  if (!(sinceBorn >= 0) || !(source.perSecond > 0) || !(source.lifeS > 0) || !(ticksPerSecond > 0)) return new Float32Array(0);
  const lifeTicks = source.lifeS * ticksPerSecond;
  // The window of k that can be in the air, one wider at each end; each k is then asked by its own birth.
  const newest = Math.floor((sinceBorn * source.perSecond) / ticksPerSecond) + 1;
  const oldest = Math.max(0, Math.floor(((sinceBorn - lifeTicks) * source.perSecond) / ticksPerSecond) - 1);
  const seed = seedOfSource(source);
  const { min, max } = source.box;
  const out: number[] = [];
  for (let k = oldest; k <= newest; k += 1) {
    const ageTicks = tick - bornAtOf(source, k, ticksPerSecond);
    if (ageTicks < 0 || ageTicks >= lifeTicks) continue;
    const age = ageTicks / ticksPerSecond;
    const place = [0, 1, 2].map((axis) => {
      const born = source.pose.p[axis] + min[axis] + (max[axis] - min[axis]) * hash01(seed, k, axis);
      const stray = source.scatter * (2 * hash01(seed, k, axis + 3) - 1);
      return born + (source.speed[axis] + stray) * age;
    });
    place[1] -= (source.pull * age * age) / 2;
    if (source.floorYM !== undefined && place[1] < source.floorYM) continue;
    // The round kept clear, by squares alone: no root is taken.
    if (source.clearOf !== undefined && (place[0] - source.clearOf.at[0]) * (place[0] - source.clearOf.at[0]) + (place[2] - source.clearOf.at[1]) * (place[2] - source.clearOf.at[1]) < source.clearOf.withinM * source.clearOf.withinM) continue;
    out.push(place[0], place[1], place[2], ageTicks / lifeTicks);
  }
  const most = PARTICLES_MOST * PARTICLE_NUMBERS;
  return Float32Array.from(out.length > most ? out.slice(out.length - most) : out);
}

/** How many particles a list of numbers of `particlesAt` tells. */
export const countOf = (numbers: Float32Array): number => numbers.length / PARTICLE_NUMBERS;
