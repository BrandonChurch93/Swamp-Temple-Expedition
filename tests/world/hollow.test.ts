// The light deep in a hollow (src/world/surfaces.ts, `surfaces.hollowMirror01` and `surfaces.hollowSoft01` of the look
// file): where a built model's own mask says a face lies deep in a hollow (blue 0: an eye socket, a mouth, the gap
// under a root), the face mirrors next to nothing toward the eye and takes less of the room's soft light; an open
// face (blue 1, or no mask) keeps all of both.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { coatMirrorLines, hollowKeep, hollowLines, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };

describe('the light deep in a hollow', () => {
  it('is two shares of the look file with their notes: a hollow keeps under a quarter of the light it would mirror and no more of the soft light than an open face; each fails loudly where it is missing or no share', () => {
    const s = look.surfaces;
    expect(s.hollowMirror01).toBe(lookFile.surfaces.hollowMirror01);
    expect(s.hollowSoft01).toBe(lookFile.surfaces.hollowSoft01);
    for (const key of ['hollowMirror01', 'hollowSoft01']) expect(lookFile.surfaces[`${key}Note`], key).toContain('The build\'s starting number');
    // A socket that glints reads as a grey face: next to nothing of the mirrored light is left.
    expect(s.hollowMirror01).toBeLessThan(0.25);
    // The soft light goes down, not out: a hollow is dark, not a hole cut in the picture.
    expect(s.hollowSoft01).toBeGreaterThan(0.2);
    expect(s.hollowSoft01).toBeLessThan(1);
    const bent = (key: string, value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      if (value === undefined) delete file.surfaces[key];
      else file.surfaces[key] = value;
      return () => readLook(file, config.look.lightGroups, areaIds);
    };
    for (const key of ['hollowMirror01', 'hollowSoft01']) {
      expect(bent(key, undefined), key).toThrow(new RegExp(key));
      expect(bent(key, -0.1), key).toThrow(new RegExp(key));
      expect(bent(key, 1.1), key).toThrow(new RegExp(key));
      expect(bent(key, 0), key).not.toThrow();
      expect(bent(key, 1), key).not.toThrow();
    }
  });

  it('keeps all of the light on an open face and the share alone deep in the hollow, evenly between: the shader\'s line in numbers', () => {
    for (const keep of [look.surfaces.hollowMirror01, look.surfaces.hollowSoft01, 0, 1]) {
      expect(hollowKeep(1, keep)).toBe(1);
      expect(hollowKeep(0, keep)).toBe(keep);
      let before = hollowKeep(0, keep);
      for (let i = 1; i <= 10; i++) {
        const now = hollowKeep(i / 10, keep);
        expect(now).toBeGreaterThanOrEqual(before);
        expect(now).toBeCloseTo(keep + (1 - keep) * (i / 10), 12);
        before = now;
      }
      // The mask is a share: a number outside counts as the nearer end.
      expect(hollowKeep(-0.5, keep)).toBe(keep);
      expect(hollowKeep(1.5, keep)).toBe(1);
    }
  });

  it('reaches the shader of every surface: the mask\'s blue is kept as how open the face is (1 where there is no mask), and after the lights the mirrored light, direct and soft, and the soft light on the colour are multiplied; the lights\' own light on the colour is not', () => {
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    for (const name of names) {
      const shader = compile(surfaceMaterial(name, look, facts, 'attribute'));
      expect((shader.uniforms.uSfHollow.value as THREE.Vector2).toArray(), name).toEqual([look.surfaces.hollowMirror01, look.surfaces.hollowSoft01]);
      const f = shader.fragmentShader;
      expect(f.split('uniform vec2 uSfHollow;'), name).toHaveLength(2);
      expect(f.split(hollowLines), name).toHaveLength(2);
      expect(f.split('float sfOpen = 1.0;'), name).toHaveLength(2);
      expect(f.split('sfOpen = clamp(sfMask.b, 0.0, 1.0);'), name).toHaveLength(2);
      // The face is known before the lights, and the light is summed up after these lines, so they count.
      expect(f.indexOf('sfOpen = clamp(sfMask.b, 0.0, 1.0);'), name).toBeLessThan(f.indexOf('#include <lights_fragment_end>'));
      expect(f.indexOf(hollowLines), name).toBeGreaterThan(f.indexOf('#include <lights_fragment_end>'));
      expect(f.indexOf(hollowLines), name).toBeGreaterThan(f.indexOf(coatMirrorLines));
      expect(f.indexOf(hollowLines), name).toBeLessThan(f.indexOf('#include <opaque_fragment>'));
    }
    expect(hollowLines).toBe('\nif (sfOpen < 1.0) {\n  float sfHollowMirror = mix(uSfHollow.x, 1.0, sfOpen);\n  reflectedLight.directSpecular *= sfHollowMirror;\n  reflectedLight.indirectSpecular *= sfHollowMirror;\n  reflectedLight.indirectDiffuse *= mix(uSfHollow.y, 1.0, sfOpen);\n}\n');
    // A flame or a shaft that looks straight into a hollow still lights its colour.
    expect(hollowLines).not.toContain('reflectedLight.directDiffuse');
  });
});
