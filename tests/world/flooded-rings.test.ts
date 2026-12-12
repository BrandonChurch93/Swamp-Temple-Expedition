// The green bronze of the flooded room's pull rings (`surfaces.byName.green-bronze-ring` of the look file), beside
// S09: the rings stood a dark, full green where the picture's are a pale grey-green crust on old bronze (the
// helper's note n4414 of Dec 12, 2026, point 3: "the rings' bright green"). The row's character is held by the case
// of tests/world/surfaces.test.ts that names it (green leads, blue over red, dark in the hollows, dull, a part of a
// metal); this file holds what the mend adds: the green is a pale one. A trial: nothing here says how the rings
// read; the helper looks and scores.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));

describe('the green bronze of the flooded room\'s rings', () => {
  const ring = look.surfaces.byName['green-bronze-ring'];

  it('is a pale green: a crust, with red at two thirds of the green or more, and no share under a third', () => {
    expect(ring.colour[0]).toBeGreaterThanOrEqual((2 / 3) * ring.colour[1]);
    for (let i = 0; i < 3; i += 1) {
      expect(ring.colour[i]).toBeGreaterThan(1 / 3);
      expect(ring.colour[i]).toBeLessThan(0.7);
    }
  });

  it('is less of a metal than a quarter, so that the crust takes the room\'s light as stone does', () => {
    expect(ring.metal01).toBeGreaterThan(0);
    expect(ring.metal01).toBeLessThan(0.25);
  });

  it('is swapped for no other surface and stands in for none in the wear table, and is no stone: no moss and no lichen takes it', () => {
    for (const [unit, row] of Object.entries(look.surfaces.wearByUnit)) {
      expect(Object.keys(row), unit).not.toContain('green-bronze-ring');
      expect(Object.values(row), unit).not.toContain('green-bronze-ring');
    }
    expect(ring.moss01).toBe(0);
    expect(ring.lichen01).toBe(0);
  });
});
