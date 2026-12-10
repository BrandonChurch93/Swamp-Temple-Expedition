// What rides the swamp's water beside the duckweed (kit/03-METHOD.md, Water: "Duckweed, scum and floating leaves
// ride the surface and part where something passes"): the scum, the floating leaves, and the parting of all three
// where a ring or a wake has passed. The water's shader in ./outside.ts draws them; the same sums stand here in
// plain numbers, so that a test can hold them without a picture.
//
// Every number is the look file's (config/look.json, water). Nothing here is drawn, and nothing reads the clock:
// a leaf's place is a function of the seed, its cell and the time handed in.
import type { LookNumbers } from './look.ts';
import type { Ring, WakeSlot } from './outside.ts';

type Water = LookNumbers['water'];

const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Three whole numbers of 32 bits from three: the same steps the shader takes (`leafHash`), bit for bit. The
 * shares the leaves use are the upper 24 bits of each, over 2 to the 24th.
 */
export function leafHash(x: number, y: number, z: number): [number, number, number] {
  let a = (Math.imul(x, 1664525) + 1013904223) >>> 0;
  let b = (Math.imul(y, 1664525) + 1013904223) >>> 0;
  let c = (Math.imul(z, 1664525) + 1013904223) >>> 0;
  a = (a + Math.imul(b, c)) >>> 0; b = (b + Math.imul(c, a)) >>> 0; c = (c + Math.imul(a, b)) >>> 0;
  a = (a ^ (a >>> 16)) >>> 0; b = (b ^ (b >>> 16)) >>> 0; c = (c ^ (c >>> 16)) >>> 0;
  a = (a + Math.imul(b, c)) >>> 0; b = (b + Math.imul(c, a)) >>> 0; c = (c + Math.imul(a, b)) >>> 0;
  return [a, b, c];
}

const shares = (h: readonly [number, number, number]): [number, number, number] => [(h[0] >>> 8) / 16777216, (h[1] >>> 8) / 16777216, (h[2] >>> 8) / 16777216];

/** One floating leaf: where it lies at rest, how it is turned, how long and how wide it is, how dark, and where on its small round it began. */
export interface Leaf { homeX: number; homeZ: number; turn: number; lengthM: number; widthM: number; shade01: number; swing: number }

/**
 * The leaf of one cell of the water, or none. The seed and the cell place it; `gather01` is the shore's share at
 * its place (./shore.ts: 1 at the foot of what stands in the water, 0 on open water): leaves lie thick where they
 * would gather and thin on open water (kit/03-METHOD.md, Scattered pieces).
 */
export function leafOf(cellX: number, cellZ: number, seed: number, water: Water, gatherAt: (x: number, z: number) => number): Leaf | null {
  const s = seed | 0;
  const r0 = shares(leafHash(cellX | 0, cellZ | 0, s));
  const r1 = shares(leafHash(cellX | 0, cellZ | 0, (s + 1) | 0));
  const r2 = shares(leafHash(cellX | 0, cellZ | 0, (s + 2) | 0));
  const homeX = (cellX + r0[0]) * water.leafCellM;
  const homeZ = (cellZ + r0[1]) * water.leafCellM;
  if (r0[2] >= water.leafShare01 + water.leafShore01 * gatherAt(homeX, homeZ)) return null;
  const lengthM = water.leafLengthM * (1 - water.leafSmall01 * r1[2]);
  return { homeX, homeZ, turn: 2 * Math.PI * r1[0], lengthM, widthM: lengthM * water.leafWidth01, shade01: 1 - water.leafShade01 * r2[0], swing: 2 * Math.PI * r1[1] };
}

/** Where a leaf lies at a time: on its small round about its place of rest, `leafDriftM` wide, at `leafDriftMps`. */
export function leafPlace(leaf: Leaf, seconds: number, water: Water): [number, number] {
  const swing = leaf.swing + seconds * (water.leafDriftM > 0 ? water.leafDriftMps / water.leafDriftM : 0);
  return [leaf.homeX + water.leafDriftM * Math.cos(swing), leaf.homeZ + water.leafDriftM * Math.sin(swing)];
}

/**
 * How much of one place of the water a leaf covers at a time, 0 to 1, and how dark that leaf is: the nearest four
 * cells are asked, as the shader asks them. `pixelM` is the length of water one pixel holds there (the soft edge).
 */
export function leafCover(x: number, z: number, seconds: number, seed: number, water: Water, gatherAt: (x: number, z: number) => number, pixelM: number): { cover01: number; shade01: number } {
  const baseX = Math.floor(x / water.leafCellM - 0.5);
  const baseZ = Math.floor(z / water.leafCellM - 0.5);
  let cover01 = 0;
  let shade01 = 1;
  for (let j = 0; j < 2; j += 1) for (let i = 0; i < 2; i += 1) {
    const leaf = leafOf(baseX + i, baseZ + j, seed, water, gatherAt);
    if (!leaf) continue;
    const [atX, atZ] = leafPlace(leaf, seconds, water);
    const along = [Math.cos(leaf.turn), Math.sin(leaf.turn)];
    const half = leaf.lengthM / 2;
    const s = ((x - atX) * along[0] + (z - atZ) * along[1]) / half;
    // A leaf's outline: widest at the middle, a point at either end.
    const t = Math.abs(-(x - atX) * along[1] + (z - atZ) * along[0]) - half * water.leafWidth01 * (1 - s * s);
    const one = 1 - smoothstep(-pixelM, pixelM, t);
    if (one > cover01) { cover01 = one; shade01 = leaf.shade01; }
  }
  return { cover01, shade01 };
}

/**
 * The share of open water the leaves cover, taken over all of it: what a stretch of far water shows when a leaf is
 * finer than the picture can hold. A leaf of the middle size, by the share of cells that hold one.
 */
export function leafMeanCover(water: Water): number {
  const length = water.leafLengthM * (1 - water.leafSmall01 / 2);
  return water.leafShare01 * (2 / 3) * length * length * water.leafWidth01 / (water.leafCellM * water.leafCellM);
}

/** How far a leaf reaches from its place of rest, at the most: half its length and its round. It stays inside half a cell (the look file's reader holds it to that). */
export function leafReachM(water: Water): number {
  return water.leafLengthM / 2 + water.leafDriftM;
}

/**
 * The scum at one place, 0 to 1: a thin skin in patches. `field01` is the patch noise there (0 to 1), `shore01`
 * the shore's share: the skin sits at every waterline (kit/03-METHOD.md, Water, the planning test) and in patches
 * on open water (kit/04-LOOK.md, 3).
 */
export function scumShare(field01: number, shore01: number, water: Water): number {
  const edge = 1 - water.scumCover01;
  return smoothstep(edge - water.scumEdge01, edge + water.scumEdge01, field01 + water.scumShore01 * shore01);
}

/**
 * How far the water lies open at one place, 0 to 1: the share of the duckweed, the scum and the leaves that a
 * ring or a wake has pushed aside there. Inside the round a ring has run over, and inside the V behind a thing
 * that moves, the surface lies open; it closes again as the ring or the wake dies.
 */
export function partOpen(x: number, z: number, seconds: number, rings: readonly Ring[], wakes: readonly WakeSlot[], water: Water): number {
  let open = 0;
  for (const ring of rings) {
    const age = seconds - ring.bornSeconds;
    if (ring.strength <= 0 || age < 0) continue;
    const u = Math.max(Math.hypot(x - ring.x, z - ring.z), 0.0001) - water.ringSpeedMps * age;
    open = Math.max(open, water.partShare01 * Math.min(ring.strength, 1) * Math.exp(-age / water.ringLifeSeconds) * (1 - smoothstep(-water.ringWidthM, water.ringWidthM, u)));
  }
  const half = water.wakeHalfAngleDeg * Math.PI / 180;
  const band = water.wakeCrests * water.wakeCrestWidthM / 2;
  for (const wake of wakes) {
    const [wx, wz, hx, hz] = wake.at;
    const [run, strong] = wake.run;
    if (run <= 0 || strong <= 0) continue;
    const offX = x - wx;
    const offZ = z - wz;
    const behind = -(offX * hx + offZ * hz);
    if (behind <= 0) continue;
    const side = offX * -hz + offZ * hx < 0 ? -1 : 1;
    const u = offX * (side * -hz * Math.cos(half) + hx * Math.sin(half)) + offZ * (side * hx * Math.cos(half) + hz * Math.sin(half));
    open = Math.max(open, water.partShare01 * strong * Math.exp(-behind / run) * (1 - smoothstep(-band, band, u)) * smoothstep(0, water.wakeCrestWidthM, behind));
  }
  return open;
}
