// The rim from an inside cone (src/world/surfaces.ts, `surfaces.rimConeByName` of the look file): under a roof no sun
// falls, and the light of an opening stands in the room as a cone. A surface with a row catches that light on its
// edge where the cone's light comes from behind the shape, as its rim catches the sun's outside: hair lit along a
// leg, never a glow of the shape's own. A surface without a row takes its rim from the sun alone, as before.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { coatMirrorLines, rimConeCoated, rimConeGain, rimConeLines, rimConeOf, rimShare, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };

type ConeRow = { cone01: number; cone01Note: string; coated01: number; coated01Note: string };
const file = read(config.look.file).surfaces.rimConeByName as Record<string, ConeRow> & { note: string };
const rows = Object.keys(file).filter((k) => typeof file[k] === 'object');

describe('the rim from an inside cone', () => {
  it('is a table of the look file: each row a surface that has a rim, one share with its note, seen and no more than the sun\'s own', () => {
    expect(typeof file.note).toBe('string');
    expect(file.note.length).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
    expect(Object.keys(look.surfaces.rimConeByName)).toEqual(rows);
    for (const name of rows) {
      expect(names, name).toContain(name);
      // A row wants a rim: a cone adds to the rim a surface has, and to none where it has none.
      expect(look.surfaces.byName[name].rim01, name).toBeGreaterThan(0);
      const row = file[name];
      expect(typeof row.cone01, name).toBe('number');
      expect(typeof row.cone01Note, name).toBe('string');
      expect(row.cone01Note.length, name).toBeGreaterThan(0);
      expect(typeof row.coated01, name).toBe('number');
      expect(typeof row.coated01Note, name).toBe('string');
      expect(row.coated01Note.length, name).toBeGreaterThan(0);
      expect(row.coated01, name).toBeGreaterThanOrEqual(0);
      expect(row.coated01, name).toBeLessThanOrEqual(1);
      expect(rimConeOf(look, name), name).toEqual({ cone01: row.cone01, coated01: row.coated01 });
      // A row of nothing is no row, and a cone gives no more than the sun's own light would.
      expect(row.cone01, name).toBeGreaterThan(0);
      expect(row.cone01, name).toBeLessThanOrEqual(1);
    }
    for (const name of names) if (!rows.includes(name)) expect(rimConeOf(look, name), name).toBeNull();
    expect(rimConeOf(look, null)).toBeNull();
  });

  it('is refused by the look file\'s reader where the share is out of 0 to 1, its note is empty, or the surface is not there or has no rim', () => {
    const broken = (change: (r: ConeRow, all: Record<string, ConeRow>) => void) => {
      const o = read(config.look.file);
      change(o.surfaces.rimConeByName[rows[0]], o.surfaces.rimConeByName);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((r) => { r.cone01 = 1.2; })).toThrow(/cone01/);
    expect(broken((r) => { r.cone01 = -0.1; })).toThrow(/cone01/);
    expect(broken((r) => { r.cone01Note = ''; })).toThrow(/cone01Note/);
    expect(broken((r) => { r.coated01 = 1.2; })).toThrow(/coated01/);
    expect(broken((r) => { r.coated01 = -0.1; })).toThrow(/coated01/);
    expect(broken((r) => { r.coated01Note = ''; })).toThrow(/coated01Note/);
    const rimless = names.find((name) => look.surfaces.byName[name].rim01 === 0) as string;
    expect(typeof rimless).toBe('string');
    expect(broken((r, all) => { all[rimless] = { ...r }; })).toThrow(new RegExp(`rimConeByName.*${rimless}.*no rim`));
    expect(broken((r, all) => { all['a surface that is not there'] = { ...r }; })).toThrow(/rimConeByName.*a surface that is not there.*no surface of that name/);
    expect(broken(() => {})).not.toThrow();
  });

  it('is the sun\'s rim with the way to the cone: whole where the cone stands straight behind a grazing edge, none where its light comes from the eye\'s side, none on a face turned to the eye', () => {
    const { rimGain, rimPower, rimWrap } = look.surfaces;
    for (const name of rows) {
      const { cone01 } = look.surfaces.rimConeByName[name];
      const rim01 = look.surfaces.byName[name].rim01;
      const gain = rimConeGain(rimGain, rim01, cone01);
      expect(gain, name).toBeCloseTo(rimGain * rim01 * cone01, 12);
      // The cone gives a share of what the sun would give the same edge, never more.
      expect(gain, name).toBeGreaterThan(0);
      expect(gain, name).toBeLessThanOrEqual(rimGain * rim01);
    }
    // A grazing edge (the normal across the way to the eye), the cone straight behind the shape, the face turned to the cone: the whole.
    expect(rimShare(0, 1, 1, rimPower, rimWrap)).toBe(1);
    // The cone's light from the eye's side: no rim, however grazing the edge.
    expect(rimShare(0, 0, 1, rimPower, rimWrap)).toBe(0);
    expect(rimShare(0, -0.7, 1, rimPower, rimWrap)).toBe(0);
    // A face turned to the eye has no edge to catch it.
    expect(rimShare(1, 1, 1, rimPower, rimWrap)).toBe(0);
    // The nearer the edge, the more; and the further the face is turned from the cone, the less, to none at the reach round the shape.
    expect(rimShare(0.2, 1, 1, rimPower, rimWrap)).toBeGreaterThan(rimShare(0.5, 1, 1, rimPower, rimWrap));
    expect(rimShare(0, 1, -rimWrap / 2, rimPower, rimWrap)).toBeCloseTo(0.5, 12);
    expect(rimShare(0, 1, -rimWrap, rimPower, rimWrap)).toBe(0);
  });

  it('reaches the shader: the row\'s share on a surface with a row and 0 on every other; the cones alone, the scattered light alone, after the lights and before the light is summed up', () => {
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    for (const name of names) {
      const shader = compile(surfaceMaterial(name, look, facts, 'attribute'));
      const own = rimConeOf(look, name);
      expect(shader.uniforms.uSfRimCone.value, name).toBe(own ? own.cone01 : 0);
      expect(shader.uniforms.uSfRimConeCoated.value, name).toBe(own ? own.coated01 : 1);
      expect(shader.fragmentShader.split('uniform float uSfRimConeCoated;'), name).toHaveLength(2);
      const f = shader.fragmentShader;
      expect(f.split('uniform float uSfRimCone;'), name).toHaveLength(2);
      expect(f.split(rimConeLines), name).toHaveLength(2);
      expect(f.indexOf(rimConeLines), name).toBeGreaterThan(f.indexOf('#include <lights_fragment_end>'));
      expect(f.indexOf(rimConeLines), name).toBeGreaterThan(f.indexOf(coatMirrorLines));
      expect(f.indexOf(rimConeLines), name).toBeLessThan(f.indexOf('#include <opaque_fragment>'));
    }
    // Shut where the surface has no rim, where it has no share, on the plain pass; and only where the drawer has cones.
    expect(rimConeLines).toContain('if (uSfOn > 0.5 && uLookPlain < 0.5 && uSfRim.x > 0.0 && uSfRimCone > 0.0) {');
    expect(rimConeLines).toContain('#if NUM_SPOT_LIGHTS > 0');
    expect(rimConeLines).toContain('getSpotLightInfo(spotLights[sfK], geometryPosition, sfRimCone);');
    // The sun's rim in the cone's terms: the same narrowness, the cone behind the shape, the same reach round it, the surface's own colour.
    expect(rimConeLines).toContain('float sfRimEdge = pow(1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0), uSfRim.y);');
    expect(rimConeLines).toContain('if (sfRimCone.visible) reflectedLight.directDiffuse += uSfRim.x * uSfRimCone * sfRimEdge * max(-dot(sfRimCone.direction, geometryViewDir), 0.0) * clamp((dot(geometryNormal, sfRimCone.direction) + uSfRim.w) / max(uSfRim.w, 0.0001), 0.0, 1.0) * sfRimCone.color * BRDF_Lambert(material.diffuseColor);');
    // The sun is not asked, the mirrored light is not touched, and nothing is lit that no cone lights: no light of the shape's own.
    expect(rimConeLines).not.toContain('directionalLights');
    expect(rimConeLines).not.toContain('Specular');
    expect(rimConeLines).not.toContain('totalEmissiveRadiance');
    expect(rimConeLines.split('reflectedLight.').length).toBe(2);
  });

  it('is the hairs\' under a coat: the skin they stand on keeps the row\'s share where the coat has its full length, the whole where none stands, and the hard band on a coated limb goes', () => {
    for (const name of rows) {
      const { coated01 } = look.surfaces.rimConeByName[name];
      // A hair (no coat on its own points) takes the cone's rim whole; skin under the full coat keeps the row's share alone.
      expect(rimConeCoated(0, coated01), name).toBe(1);
      expect(rimConeCoated(1, coated01), name).toBeCloseTo(coated01, 12);
      // Between them by the coat's length, never more under a longer coat; out of range is held to 0 and 1.
      expect(rimConeCoated(0.8, coated01), name).toBeCloseTo(1 - 0.8 * (1 - coated01), 12);
      expect(rimConeCoated(0.8, coated01), name).toBeLessThanOrEqual(rimConeCoated(0.4, coated01));
      expect(rimConeCoated(-1, coated01), name).toBe(1);
      expect(rimConeCoated(2, coated01), name).toBeCloseTo(coated01, 12);
      // A surface with a coat (the spider's row): its skin under the coat keeps under a third of the rim (the peer's measure: a band of 125 of 255 beside skin of 13).
      // A surface without one (the hanging roots) has nothing to hide a band under: its rim is left whole, and the number says so.
      if (Object.hasOwn(look.surfaces.coatByName, name)) expect(rimConeCoated(0.8, coated01), name).toBeLessThan(1 / 3);
      else expect(coated01, name).toBe(1);
    }
    // Both kinds stand in the table: a coated animal, and bare strands that catch a room's beam from behind (the hall of roots beside S07).
    expect(rows.filter((name) => Object.hasOwn(look.surfaces.coatByName, name)).length).toBeGreaterThan(0);
    const bare = rows.filter((name) => !Object.hasOwn(look.surfaces.coatByName, name));
    expect(bare.length).toBeGreaterThan(0);
    for (const name of bare) expect(rimConeGain(look.surfaces.rimGain, look.surfaces.byName[name].rim01, look.surfaces.rimConeByName[name].cone01), name).toBeGreaterThanOrEqual(look.surfaces.rimGain * 0.5 * 0.6);
    // The shader's own line, on the edge's share, before the cones are walked; the coat's length is the one COAT_SOFT reads.
    expect(rimConeLines).toContain('sfRimEdge *= 1.0 - sfCoat * (1.0 - uSfRimConeCoated);');
    expect(rimConeLines.indexOf('sfRimEdge *= 1.0 - sfCoat * (1.0 - uSfRimConeCoated);')).toBeGreaterThan(rimConeLines.indexOf('float sfRimEdge = pow('));
    expect(rimConeLines.indexOf('sfRimEdge *= 1.0 - sfCoat * (1.0 - uSfRimConeCoated);')).toBeLessThan(rimConeLines.indexOf('for (int sfK = 0;'));
  });
});
