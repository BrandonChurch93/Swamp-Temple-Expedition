// The room's own soft light in the silt of a room's water (src/world/pool.ts, `water.roomSiltSoft01` of the look
// file): of the daylight a room throws back onto its water the silt gives back a share; a shaft's own light keeps its
// own share (`water.roomSiltSun01`), and an eye under the water's top sees the room's light itself.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { RoomWater } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const file = read(config.look.file).water as { roomSiltSoft01: number; roomSiltSoft01Note: string };

describe('the room\'s soft light in the silt of a room\'s water', () => {
  it('is a share of the look file with its note: the silt gives back a tenth of that light at the least and never more than the whole', () => {
    expect(typeof file.roomSiltSoft01).toBe('number');
    expect(typeof file.roomSiltSoft01Note).toBe('string');
    expect(file.roomSiltSoft01Note.length).toBeGreaterThan(0);
    expect(look.water.roomSiltSoft01).toBe(file.roomSiltSoft01);
    // Water under a roof is not a black hole under the room's own light, and it makes no light.
    expect(look.water.roomSiltSoft01).toBeGreaterThanOrEqual(0.1);
    expect(look.water.roomSiltSoft01).toBeLessThanOrEqual(1);
  });

  it('is refused by the look file\'s reader where it is out of 0 to 1 or has no note', () => {
    const broken = (change: (w: { roomSiltSoft01: number; roomSiltSoft01Note?: string }) => void) => {
      const o = read(config.look.file);
      change(o.water);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((w) => { w.roomSiltSoft01 = 1.2; })).toThrow(/roomSiltSoft01/);
    expect(broken((w) => { w.roomSiltSoft01 = -0.1; })).toThrow(/roomSiltSoft01/);
    expect(broken((w) => { delete w.roomSiltSoft01Note; })).toThrow(/roomSiltSoft01Note/);
    expect(broken(() => {})).not.toThrow();
  });

  it('reaches the water\'s sheets: the soft light on the water is multiplied by it once, a shaft\'s light is not, and an eye under the top sees the room\'s light whole', () => {
    const water = new RoomWater(look, config.engine.standInRoundSidesCount, 2);
    for (const m of [water.under, water.over]) {
      expect(m.uniforms.uDeepSoft.value).toBe(look.water.roomSiltSoft01);
      expect(m.fragmentShader.split('uniform float uDeepSoft;')).toHaveLength(2);
      expect(m.fragmentShader.split('  vec3 light = uSoft * uDeepSoft;\n')).toHaveLength(2);
      // The share stands in the shader twice: its own line and the light's line; in no line of a shaft.
      expect(m.fragmentShader.match(/uDeepSoft/g)).toHaveLength(2);
      expect(m.fragmentShader).toContain('light += uConeLight[i] * (uDeepSun * mix(plain, cut, uBeamOn[i]) * max(-d.y, 0.0));');
      // Under the top: the window overhead shows the room by the light that falls on its water, whole.
      expect(m.fragmentShader.split('    vec3 above = uSoft;\n')).toHaveLength(2);
      // The light's line stands before the shafts add theirs and before the colour is laid.
      const f = m.fragmentShader;
      expect(f.indexOf('  vec3 light = uSoft * uDeepSoft;\n')).toBeLessThan(f.indexOf('light += uConeLight[i] * (uDeepSun * mix(plain, cut, uBeamOn[i])'));
      expect(f.indexOf('  vec3 light = uSoft * uDeepSoft;\n')).toBeGreaterThan(f.indexOf('    vec3 above = uSoft;\n'));
    }
    const source = readFileSync(resolve(root, 'src/world/pool.ts'), 'utf8');
    expect(source.split('uDeepSoft: { value: w.roomSiltSoft01 }')).toHaveLength(2);
  });
});
