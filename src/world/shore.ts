// The shore of the water: where the things that never move stand in it or hang low over it (the trunks' feet,
// the posts, the deck, the stone of the causeway). Duckweed gathers there. The places come from the solids of
// world/layout.json, read by code, never from what is drawn: a thing that moves (the boat, the alligator) gathers
// nothing, so the same frame has the same water whether it is drawn alone or in a run.

/** The ground plan of one thing that stands in the water: its centre, its half sizes along its own x and z, its turn about the upright axis, and whether it is round. */
export interface ShoreFoot { x: number; z: number; halfX: number; halfZ: number; turnRad: number; round: boolean }

/** The shore as one small picture seen from above: a byte a cell, 255 at a thing's foot and 0 beyond the reach. */
export interface ShoreMap { width: number; height: number; data: Uint8Array; minX: number; minZ: number; cellM: number }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isTriple = (v: unknown): v is [number, number, number] => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number');

/**
 * The things of the layout's outside (its areas with a fog and a water line) that gather duckweed: each solid that
 * does not move, rises more than `riseM` over its area's water, and has its underside less than `underM` above it.
 * The water's own sheet and the bed under it do neither.
 */
export function shoreFeet(layout: unknown, underM: number, riseM: number): ShoreFoot[] {
  if (!isRecord(layout) || !Array.isArray(layout.areas)) throw new Error('world/layout.json has no list `areas`.');
  const feet: ShoreFoot[] = [];
  for (const area of layout.areas as unknown[]) {
    if (!isRecord(area) || typeof area.fog_end_m !== 'number' || typeof area.water_level_y !== 'number' || !Array.isArray(area.solids)) continue;
    const waterY = area.water_level_y;
    for (const solid of area.solids as unknown[]) {
      if (!isRecord(solid) || solid.moves !== false || !isTriple(solid.centre) || !isTriple(solid.size)) continue;
      const [x, y, z] = solid.centre;
      const [sx, sy, sz] = solid.size;
      if (y + sy / 2 <= waterY + riseM || y - sy / 2 >= waterY + underM) continue;
      const turn = typeof solid.turn_y_deg === 'number' ? solid.turn_y_deg : 0;
      feet.push({ x, z, halfX: sx / 2, halfZ: sz / 2, turnRad: (turn * Math.PI) / 180, round: solid.shape === 'cylinder' });
    }
  }
  return feet;
}

/** How far a place on the water lies from a thing's ground plan, in metres: 0 inside it. */
export function shoreDistance(x: number, z: number, foot: ShoreFoot): number {
  const dx = x - foot.x;
  const dz = z - foot.z;
  if (foot.round) return Math.max(Math.hypot(dx, dz) - foot.halfX, 0);
  const c = Math.cos(foot.turnRad);
  const s = Math.sin(foot.turnRad);
  // Into the thing's own axes: the turn is about the upright axis, as src/core/draw.ts turns a stand-in.
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.hypot(Math.max(Math.abs(lx) - foot.halfX, 0), Math.max(Math.abs(lz) - foot.halfZ, 0));
}

/** How much the shore draws the duckweed at a distance from the nearest foot: 1 at the foot, falling to 0 at the reach, steepest near the foot. */
export function shoreShare(distanceM: number, reachM: number): number {
  const t = Math.min(1, Math.max(0, 1 - distanceM / reachM));
  return t * t;
}

/** The shore over a box of the ground (x and z), one byte a cell of `cellM`: the share at each cell's middle. */
export function shoreMap(feet: readonly ShoreFoot[], min: readonly [number, number], max: readonly [number, number], cellM: number, reachM: number): ShoreMap {
  const width = Math.max(1, Math.ceil((max[0] - min[0]) / cellM));
  const height = Math.max(1, Math.ceil((max[1] - min[1]) / cellM));
  const data = new Uint8Array(width * height);
  for (const foot of feet) {
    // Only the cells a foot can reach are visited.
    const r = Math.hypot(foot.halfX, foot.halfZ) + reachM;
    const i0 = Math.max(0, Math.floor((foot.x - r - min[0]) / cellM));
    const i1 = Math.min(width - 1, Math.ceil((foot.x + r - min[0]) / cellM));
    const j0 = Math.max(0, Math.floor((foot.z - r - min[1]) / cellM));
    const j1 = Math.min(height - 1, Math.ceil((foot.z + r - min[1]) / cellM));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const share = Math.round(255 * shoreShare(shoreDistance(min[0] + (i + 0.5) * cellM, min[1] + (j + 0.5) * cellM, foot), reachM));
        if (share > data[j * width + i]) data[j * width + i] = share;
      }
    }
  }
  return { width, height, data, minX: min[0], minZ: min[1], cellM };
}

/** The shore's share at a place, read from the map as the water's shader reads it (between the middles of four cells). */
export function shoreAt(map: ShoreMap, x: number, z: number): number {
  const u = (x - map.minX) / map.cellM - 0.5;
  const v = (z - map.minZ) / map.cellM - 0.5;
  const i = Math.floor(u);
  const j = Math.floor(v);
  const at = (a: number, b: number) => map.data[Math.min(map.height - 1, Math.max(0, b)) * map.width + Math.min(map.width - 1, Math.max(0, a))] / 255;
  const fu = u - i;
  const fv = v - j;
  return (at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv;
}

/** The drift of the duckweed at a place with the shore's pull added: the water's shader has the same line. */
export function weedWithShore(drift01: number, shore01: number, gain: number): number {
  return drift01 + gain * shore01;
}
