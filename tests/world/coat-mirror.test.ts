// The mirrored light under a coat of hair (src/world/surfaces.ts, `surfaces.coatMirrorByName` of the look file): where
// a coat stands over a skin, the drawer's standard mirrored light goes out by the row's number; where no coat stands
// (a fang, an eye) and on every surface without a row it stays whole.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { coatLines, coatMirror, coatMirrorLines, coatMirrorOf, coatOf, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };

type MirrorRow = { mirror01: number; mirror01Note: string };
const file = read(config.look.file).surfaces.coatMirrorByName as Record<string, MirrorRow> & { note: string };
const rows = Object.keys(file).filter((k) => typeof file[k] === 'object');

describe('the mirrored light under a coat of hair', () => {
  it('is a table of the look file: each row a surface that has a coat, one share with its note; a coat leaves less than half of the mirrored light', () => {
    expect(typeof file.note).toBe('string');
    expect(file.note.length).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
    expect(Object.keys(look.surfaces.coatMirrorByName)).toEqual(rows);
    for (const name of rows) {
      expect(names, name).toContain(name);
      // A row wants a coat: without one there is nothing that hides the skin's gleam.
      expect(coatOf(look, name), name).not.toBeNull();
      const row = file[name];
      expect(typeof row.mirror01, name).toBe('number');
      expect(typeof row.mirror01Note, name).toBe('string');
      expect(row.mirror01Note.length, name).toBeGreaterThan(0);
      expect(coatMirrorOf(look, name), name).toEqual({ mirror01: row.mirror01 });
      expect(row.mirror01, name).toBeGreaterThanOrEqual(0);
      // Hair breaks a skin's mirror up: under a whole coat less than half of it is left.
      expect(row.mirror01, name).toBeLessThan(0.5);
    }
    for (const name of names) if (!rows.includes(name)) expect(coatMirrorOf(look, name), name).toBeNull();
    expect(coatMirrorOf(look, null)).toBeNull();
  });

  it('is refused by the look file\'s reader where the share is out of 0 to 1, its note is empty, or the surface has no coat', () => {
    const broken = (change: (r: MirrorRow, all: Record<string, MirrorRow>) => void) => {
      const o = read(config.look.file);
      change(o.surfaces.coatMirrorByName[rows[0]], o.surfaces.coatMirrorByName);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((r) => { r.mirror01 = 1.2; })).toThrow(/mirror01/);
    expect(broken((r) => { r.mirror01 = -0.1; })).toThrow(/mirror01/);
    expect(broken((r) => { r.mirror01Note = ''; })).toThrow(/mirror01Note/);
    const uncoated = names.find((name) => coatOf(look, name) === null) as string;
    expect(typeof uncoated).toBe('string');
    expect(broken((r, all) => { all[uncoated] = { ...r }; })).toThrow(new RegExp(`coatMirrorByName.*${uncoated}.*no coat of that name`));
    expect(broken((r, all) => { all['a surface that is not there'] = { ...r }; })).toThrow(/coatMirrorByName.*a surface that is not there.*no coat of that name/);
    expect(broken(() => {})).not.toThrow();
  });

  it('goes by how long the coat stands: none taken where no coat stands, the row\'s share left under a whole coat, and evenly between', () => {
    for (const name of rows) {
      const { mirror01 } = look.surfaces.coatMirrorByName[name];
      // A fang or an eye (no coat) keeps all of its glint; the body (a whole coat) keeps the row's share alone.
      expect(coatMirror(0, mirror01)).toBe(1);
      expect(coatMirror(1, mirror01)).toBeCloseTo(mirror01, 12);
      // A shorter coat leaves more: step by step from none to whole the share only falls.
      let before = 1;
      for (let i = 1; i <= 10; i++) {
        const now = coatMirror(i / 10, mirror01);
        expect(now, `${name} ${i}`).toBeLessThan(before);
        expect(now, `${name} ${i}`).toBeCloseTo(1 - (i / 10) * (1 - mirror01), 12);
        before = now;
      }
      // A coat is a length from 0 to 1: a number outside counts as the nearer end.
      expect(coatMirror(-0.5, mirror01)).toBe(1);
      expect(coatMirror(1.5, mirror01)).toBeCloseTo(mirror01, 12);
    }
    // A share of 1 leaves the light as it stands whatever the coat, and a share of 0 takes all of it under a whole coat.
    expect(coatMirror(0.7, 1)).toBe(1);
    expect(coatMirror(1, 0)).toBe(0);
    expect(coatMirror(0.8, 0)).toBeCloseTo(0.2, 12);
  });

  it('reaches the shader: the row\'s share on a surface with a row and 1 on every other; the mirrored light alone is multiplied, the direct and the soft, after the lights and the sheen', () => {
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    for (const name of names) {
      const shader = compile(surfaceMaterial(name, look, facts, 'attribute'));
      const own = coatMirrorOf(look, name);
      expect(shader.uniforms.uSfCoatMirror.value, name).toBe(own ? own.mirror01 : 1);
      const f = shader.fragmentShader;
      expect(f.split('uniform float uSfCoatMirror;'), name).toHaveLength(2);
      expect(f.split(coatMirrorLines), name).toHaveLength(2);
      expect(f.indexOf(coatMirrorLines), name).toBeGreaterThan(f.indexOf('#include <lights_fragment_end>'));
      expect(f.indexOf(coatMirrorLines), name).toBeGreaterThan(f.indexOf(coatLines.sheen));
      // The light is summed up after these lines, so they count.
      expect(f.indexOf(coatMirrorLines), name).toBeLessThan(f.indexOf('#include <opaque_fragment>'));
    }
    expect(coatMirrorLines).toBe('\nif (sfCoat > 0.0 && uSfCoatMirror < 1.0) {\n  float sfMirror = 1.0 - sfCoat * (1.0 - uSfCoatMirror);\n  reflectedLight.directSpecular *= sfMirror;\n  reflectedLight.indirectSpecular *= sfMirror;\n}\n');
    // The light a surface scatters is not touched: a coat takes the mirror away, not the colour.
    expect(coatMirrorLines).not.toContain('Diffuse');
    // The same line in numbers.
    const source = readFileSync(resolve(root, 'src/world/surfaces.ts'), 'utf8');
    expect(source.split('  return 1 - Math.min(Math.max(coat, 0), 1) * (1 - mirror01);\n')).toHaveLength(2);
  });
});
