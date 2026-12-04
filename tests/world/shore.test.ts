// The shore of the water (src/world/shore.ts): where the duckweed gathers. Read from world/layout.json by code.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { shoreAt, shoreDistance, shoreFeet, shoreMap, shoreShare, weedWithShore, type ShoreFoot } from '../../src/world/shore.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; water_level_y?: number; bounds: { min: number[]; max: number[] }; solids: { name: string; kind: string; shape: string; centre: number[]; size: number[]; turn_y_deg?: number; moves: boolean }[] }[] };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const water = look.water;
const wet = layout.areas.filter((a) => typeof a.fog_end_m === 'number' && typeof a.water_level_y === 'number');
const feet = shoreFeet(layout, water.weedShoreUnderM, water.weedShoreRiseM);
const min: [number, number] = [Math.min(...wet.map((a) => a.bounds.min[0])), Math.min(...wet.map((a) => a.bounds.min[2]))];
const max: [number, number] = [Math.max(...wet.map((a) => a.bounds.max[0])), Math.max(...wet.map((a) => a.bounds.max[2]))];
const map = shoreMap(feet, min, max, water.weedShoreCellM, water.weedShoreReachM);
const crosses = (s: { centre: number[]; size: number[] }, waterY: number) => s.centre[1] + s.size[1] / 2 > waterY + water.weedShoreRiseM && s.centre[1] - s.size[1] / 2 < waterY + water.weedShoreUnderM;

describe('the shore of the water', () => {
  it('takes each thing of the outside that never moves and stands in the water or low over it, and no other', () => {
    const wanted = wet.flatMap((a) => a.solids.filter((s) => s.moves === false && crosses(s, a.water_level_y as number)));
    expect(feet).toHaveLength(wanted.length);
    expect(feet.length).toBeGreaterThan(0);
    // A thing that moves gathers nothing, however it lies in the water: the frame drawn alone is the frame of a run.
    const moving = wet.flatMap((a) => a.solids.filter((s) => s.moves === true && crosses(s, a.water_level_y as number)));
    expect(moving.length).toBeGreaterThan(0);
    for (const s of moving) expect(feet.some((f) => f.x === s.centre[0] && f.z === s.centre[2] && f.halfX === s.size[0] / 2 && f.halfZ === s.size[2] / 2)).toBe(false);
    // The water's own sheet and what lies under the surface gather nothing.
    for (const a of wet) {
      for (const s of a.solids.filter((x) => x.centre[1] + x.size[1] / 2 <= (a.water_level_y as number))) {
        expect(feet.some((f) => f.x === s.centre[0] && f.z === s.centre[2] && f.halfX === s.size[0] / 2 && f.halfZ === s.size[2] / 2)).toBe(false);
      }
    }
    // The round trunks and the deck are both among them.
    expect(feet.some((f) => f.round)).toBe(true);
    expect(feet.some((f) => !f.round && f.turnRad !== 0)).toBe(true);
  });

  it('measures from a round foot and from a turned box as the drawer turns it', () => {
    const round: ShoreFoot = { x: 2, z: -3, halfX: 1.5, halfZ: 1.5, turnRad: 0, round: true };
    expect(shoreDistance(2, -3, round)).toBe(0);
    expect(shoreDistance(2 + 1.5, -3, round)).toBeCloseTo(0, 9);
    expect(shoreDistance(2, -3 + 4, round)).toBeCloseTo(2.5, 9);
    // A long box turned a quarter about the upright axis lies along x where it lay along z.
    const long: ShoreFoot = { x: 0, z: 0, halfX: 0.5, halfZ: 4, turnRad: Math.PI / 2, round: false };
    expect(shoreDistance(3.9, 0, long)).toBeCloseTo(0, 9);
    expect(shoreDistance(0, 3.9, long)).toBeCloseTo(3.4, 9);
    expect(shoreDistance(5, 1.5, long)).toBeCloseTo(Math.hypot(1, 1), 9);
    // A sixth of a turn: the box's own z axis points to (sin, cos) of the turn, as a turn about +y sends it.
    const sixth: ShoreFoot = { x: 1, z: 1, halfX: 0.1, halfZ: 3, turnRad: Math.PI / 3, round: false };
    expect(shoreDistance(1 + 2.9 * Math.sin(Math.PI / 3), 1 + 2.9 * Math.cos(Math.PI / 3), sixth)).toBeCloseTo(0, 9);
    expect(shoreDistance(1 - 2.9 * Math.sin(Math.PI / 3), 1 + 2.9 * Math.cos(Math.PI / 3), sixth)).toBeGreaterThan(1);
  });

  it('is full at the foot of each trunk of the layout, falls with the distance, and is nothing beyond the reach', () => {
    expect(shoreShare(0, water.weedShoreReachM)).toBe(1);
    expect(shoreShare(water.weedShoreReachM / 2, water.weedShoreReachM)).toBeCloseTo(0.25, 9);
    expect(shoreShare(water.weedShoreReachM, water.weedShoreReachM)).toBe(0);
    expect(shoreShare(water.weedShoreReachM * 3, water.weedShoreReachM)).toBe(0);
    const round = feet.filter((f) => f.round);
    for (const f of round) {
      // Just outside the bark, toward the map's middle so the place lies on the map.
      const toward = Math.sign((min[0] + max[0]) / 2 - f.x) || 1;
      expect(shoreAt(map, f.x + toward * (f.halfX + water.weedShoreCellM), f.z)).toBeGreaterThan(0.6);
      // With that trunk alone on the map, the share falls with the distance from its bark (another foot may stand near it).
      const alone = shoreMap([f], min, max, water.weedShoreCellM, water.weedShoreReachM);
      const edge = shoreAt(alone, f.x + toward * (f.halfX + water.weedShoreCellM), f.z);
      const mid = shoreAt(alone, f.x + toward * (f.halfX + water.weedShoreReachM / 2), f.z);
      expect(edge).toBeGreaterThan(0.6);
      expect(mid).toBeLessThan(edge);
      expect(mid).toBeGreaterThan(0);
      expect(shoreAt(alone, f.x + toward * (f.halfX + water.weedShoreReachM + 2 * water.weedShoreCellM), f.z)).toBe(0);
    }
    // A place farther than the reach from every foot has none, and such open water is most of the map.
    let open = 0;
    for (let j = 0; j < map.height; j++) {
      for (let i = 0; i < map.width; i++) {
        const x = map.minX + (i + 0.5) * map.cellM;
        const z = map.minZ + (j + 0.5) * map.cellM;
        const nearest = Math.min(...feet.map((f) => shoreDistance(x, z, f)));
        const share = map.data[j * map.width + i];
        expect(share).toBe(Math.round(255 * shoreShare(nearest, water.weedShoreReachM)));
        if (share === 0) open++;
      }
    }
    expect(open / (map.width * map.height)).toBeGreaterThan(0.5);
  });

  it('is added to the drift in the water\'s shader by the look file\'s number, and the look hands the layout\'s feet to the water', () => {
    expect(weedWithShore(0.3, 1, water.weedShore01)).toBeCloseTo(0.3 + water.weedShore01, 12);
    expect(weedWithShore(0.3, 0, water.weedShore01)).toBe(0.3);
    expect(water.weedShore01).toBeGreaterThan(0);
    // At a trunk's foot the pull alone lifts a middling drift over the edge the weed needs; in open water it does not.
    expect(weedWithShore(0.5, 1, water.weedShore01)).toBeGreaterThan(1 - water.weedCover01);
    expect(weedWithShore(0.5, 0, water.weedShore01)).toBeLessThan(1 - water.weedCover01);
    const outside = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(outside.match(/at \+= uShoreGain \* texture\(tShore, \(vWorld\.xz - uShore\.xy\) \* uShore\.zw\)\.r;/g)).toHaveLength(1);
    expect(outside.match(/uShore: \{ value: new THREE\.Vector4\(shore\.minX, shore\.minZ, 1 \/ \(shore\.width \* shore\.cellM\), 1 \/ \(shore\.height \* shore\.cellM\)\) \}, uShoreGain: \{ value: w\.weedShore01 \}/g)).toHaveLength(1);
    expect(outside.match(/shoreMap\(facts\.shore \?\? \[\], \[facts\.covers\.min\[0\], facts\.covers\.min\[2\]\], \[facts\.covers\.max\[0\], facts\.covers\.max\[2\]\], w\.weedShoreCellM, w\.weedShoreReachM\)/g)).toHaveLength(1);
    const index = readFileSync(resolve(root, 'src/world/index.ts'), 'utf8');
    expect(index.match(/shore: shoreFeet\(facts\.layout, look\.water\.weedShoreUnderM, look\.water\.weedShoreRiseM\)/g)).toHaveLength(1);
  });
});
