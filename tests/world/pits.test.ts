// The pits and pocks in a stone's face (src/world/surfaces.ts, `surfaces.pitsByName` of the look file): dark specks
// laid by the world's place, each a dent in the face, on the surfaces that have a row and on no other.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { coursesOf, pitAt, pitsOf, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };

type PitRow = { pit01: number; pit01Note: string; pitM: number; pitMNote: string; pitDeepM: number; pitDeepMNote: string };
const file = read(config.look.file).surfaces.pitsByName as Record<string, PitRow> & { note: string };
const rows = Object.keys(file).filter((k) => typeof file[k] === 'object');

describe('the pits in a stone\'s face', () => {
  it('are a table of the look file: each row a surface of the look, three numbers each with its note; a pit is small beside a block and no deeper than a dent', () => {
    expect(typeof file.note).toBe('string');
    expect(file.note.length).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
    for (const name of rows) {
      expect(names, name).toContain(name);
      const row = file[name];
      for (const key of ['pit01', 'pitM', 'pitDeepM'] as const) {
        expect(typeof row[key], `${name}.${key}`).toBe('number');
        expect(typeof row[`${key}Note`], `${name}.${key}Note`).toBe('string');
        expect(row[`${key}Note`].length, `${name}.${key}Note`).toBeGreaterThan(0);
      }
      expect(pitsOf(look, name), name).toEqual({ pit01: row.pit01, pitM: row.pitM, pitDeepM: row.pitDeepM });
      // A pit is seen: it takes a fifth of the face's colour at the least; and it is a fine grain in a block, not a
      // blot on it: its field is a fiftieth of a course at the most (restated Dec 7, 2026, the deputy's note n3050:
      // at an eighth of a course the pits stood near the eye as dark hard blots two to three centimetres across),
      // and a pit no deeper than half its field.
      expect(row.pit01, name).toBeGreaterThanOrEqual(0.2);
      const courses = coursesOf(look, name);
      if (courses) expect(row.pitM * 50, name).toBeLessThanOrEqual(courses.courseM);
      expect(row.pitDeepM * 2, name).toBeLessThanOrEqual(row.pitM);
    }
    for (const name of names) if (!rows.includes(name)) expect(pitsOf(look, name), name).toBeNull();
    expect(pitsOf(look, null)).toBeNull();
  });

  it('are refused by the look file\'s reader where a share is out of 0 to 1, the field has no size, a pit is deeper than its field is wide, or the surface is not there', () => {
    const broken = (change: (r: PitRow, all: Record<string, PitRow>) => void) => {
      const o = read(config.look.file);
      change(o.surfaces.pitsByName[rows[0]], o.surfaces.pitsByName);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((r) => { r.pit01 = 1.2; })).toThrow(/pit01/);
    expect(broken((r) => { r.pit01 = -0.1; })).toThrow(/pit01/);
    expect(broken((r) => { r.pitM = 0; })).toThrow(/pitM/);
    expect(broken((r) => { r.pitDeepM = -0.001; })).toThrow(/pitDeepM/);
    expect(broken((r) => { r.pitDeepM = 2 * r.pitM; })).toThrow(/pitDeepM/);
    expect(broken((r, all) => { all['a surface that is not there'] = { ...r }; })).toThrow(/pitsByName.*a surface that is not there.*no surface of that name/);
    expect(broken((r) => { r.pit01Note = ''; })).toThrow(/pit01Note/);
    expect(broken(() => {})).not.toThrow();
  });

  it('have a row for the round door (the lead\'s word of 5:25 AM, Dec 8, 2026, passed on in the deputy\'s note n3088; ask 18): fine pits for the eye that stands before the door, each number with a note that says who, when and why, and the row moves the door\'s stone alone', () => {
    const door = 'round-door-stone';
    expect(rows).toContain(door);
    const row = file[door];
    for (const key of ['pit01', 'pitM', 'pitDeepM'] as const) {
      for (const said of ['the quality team', 'Dec 8, 2026', 'ask 18', 'the lead\'s word of 5:25 AM', 'Picture 05']) expect(row[`${key}Note`], `${key}Note: ${said}`).toContain(said);
    }
    // The walker stands before this door to cut the vines and fit the disc: its pits are no coarser and no darker
    // than the pits of the walls he passes at an arm's length (the deputy's note n3050: a wide field stands near
    // the eye as dark blots of two to three centimetres).
    const others = rows.filter((name) => name !== door);
    expect(others.length).toBeGreaterThan(0);
    expect(row.pitM).toBeLessThanOrEqual(Math.max(...others.map((name) => file[name].pitM)));
    expect(row.pit01).toBeLessThanOrEqual(Math.max(...others.map((name) => file[name].pit01)));
    // The row is the door's alone: a look read without it, and a look read with another row for the door, differ
    // from the look in that one row; the water's numbers (the swamp's, a room's), the air's, the light's and every
    // other surface's are what they were.
    expect(pitsOf(look, door)).toEqual({ pit01: row.pit01, pitM: row.pitM, pitDeepM: row.pitDeepM });
    const bareFile = read(config.look.file);
    delete bareFile.surfaces.pitsByName[door];
    const bare = readLook(bareFile, config.look.lightGroups, areaIds);
    expect(pitsOf(bare, door)).toBeNull();
    const otherFile = read(config.look.file);
    otherFile.surfaces.pitsByName[door] = { ...row, pit01: row.pit01 / 2, pitM: row.pitM * 2, pitDeepM: row.pitDeepM / 2 };
    const other = readLook(otherFile, config.look.lightGroups, areaIds);
    expect(pitsOf(other, door)).toEqual({ pit01: row.pit01 / 2, pitM: row.pitM * 2, pitDeepM: row.pitDeepM / 2 });
    const without = (l: typeof look) => {
      const { [door]: _own, ...rest } = l.surfaces.pitsByName;
      return { ...l, surfaces: { ...l.surfaces, pitsByName: rest } };
    };
    for (const read2 of [bare, other]) {
      expect(read2.water).toEqual(look.water);
      expect(without(read2)).toEqual(without(look));
    }
    // And in the drawer: every other surface is handed the same pits with the row and without it.
    const pitOf = (l: typeof look, name: string) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      surfaceMaterial(name, l, facts, 'attribute').onBeforeCompile(shader as never, null as never);
      return (shader.uniforms.uSfPit.value as THREE.Vector3).toArray();
    };
    for (const name of names) if (name !== door) expect(pitOf(bare, name), name).toEqual(pitOf(look, name));
    expect(pitOf(bare, door)[0]).toBe(0);
    expect(pitOf(look, door)).toEqual([row.pit01, row.pitM, row.pitDeepM]);
  });

  it('lie scattered in the face: most of a face has none, a pit\'s middle is whole, and the same place has the same pit at any size of the field', () => {
    const pitM = file[rows[0]].pitM;
    let none = 0;
    let whole = 0;
    let part = 0;
    const count = 40;
    for (let i = 0; i < count; i++) for (let j = 0; j < count; j++) {
      const at = pitAt([1.3 + i * pitM * 0.31, 0.7 + j * pitM * 0.29, -4.1], pitM);
      expect(at).toBeGreaterThanOrEqual(0);
      expect(at).toBeLessThanOrEqual(1);
      if (at === 0) none++;
      else if (at === 1) whole++;
      else part++;
    }
    const all = count * count;
    // More than half the face is bare; pits are there, some to their full depth, and each has a soft rim.
    expect(none / all).toBeGreaterThan(0.6);
    expect((whole + part) / all).toBeGreaterThan(0.03);
    expect(whole).toBeGreaterThan(0);
    expect(part).toBeGreaterThan(0);
    // The field is laid in the world's own metres over its size: twice the size at twice the place is the same pit.
    for (const place of [[0.31, 1.27, -2.2], [5.5, 0.4, 3.3], [-7.1, 2.9, 0.05]] as [number, number, number][]) {
      expect(pitAt([2 * place[0], 2 * place[1], 2 * place[2]], 2 * pitM)).toBeCloseTo(pitAt(place, pitM), 9);
    }
    // And a pit is no stripe: along each way of the world the face changes from bare to pit and back.
    for (const way of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as [number, number, number][]) {
      let changes = 0;
      let before = false;
      for (let i = 0; i < 400; i++) {
        const now = pitAt([0.2 + way[0] * i * pitM * 0.2, 0.9 + way[1] * i * pitM * 0.2, 1.7 + way[2] * i * pitM * 0.2], pitM) > 0.5;
        if (i > 0 && now !== before) changes++;
        before = now;
      }
      expect(changes, way.join(' ')).toBeGreaterThanOrEqual(4);
    }
  });

  it('reach the shader: the row\'s numbers on a surface with a row and none on a surface without; a pit darkens the face under the lichen and the moss, dents the height before the normal is bent, stays out of a joint and lets go far off', () => {
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    for (const name of names) {
      const shader = compile(surfaceMaterial(name, look, facts, 'attribute'));
      const pit = shader.uniforms.uSfPit.value as THREE.Vector3;
      const own = pitsOf(look, name);
      if (own) expect([pit.x, pit.y, pit.z], name).toEqual([own.pit01, own.pitM, own.pitDeepM]);
      else expect([pit.x, pit.z], name).toEqual([0, 0]);
      expect(pit.y, name).toBeGreaterThan(0);
      expect(shader.fragmentShader.split('uniform vec3 uSfPit;'), name).toHaveLength(2);
    }
    const source = readFileSync(resolve(root, 'src/world/surfaces.ts'), 'utf8');
    const once = (line: string) => expect(source.split(line), line).toHaveLength(2);
    once('  float sfPit = 0.0;\n  if (uSfPit.x > 0.0 || uSfPit.z > 0.0) {\n');
    once('    sfPit = smoothstep(0.6, 0.72, 0.65 * sfNoise(sfC / uSfPit.y + 53.0) + 0.35 * sfNoise(sfC / (uSfPit.y * 0.37) + 19.0)) * (1.0 - sfJoint) * (1.0 - smoothstep(0.12, 0.6, sfWide / uSfPit.y));\n');
    once('  sfAlbedo *= 1.0 - uSfPit.x * sfPit;\n');
    once('  sfHm -= uSfPit.z * sfPit;\n');
    // The same numbers in the shader's line and in pitAt.
    once('  const wide = grainNoise(place[0] / pitM + 53, place[1] / pitM + 53, place[2] / pitM + 53);\n');
    once('  const fine = grainNoise(place[0] / (pitM * 0.37) + 19, place[1] / (pitM * 0.37) + 19, place[2] / (pitM * 0.37) + 19);\n');
    once('  const t = clamp01((0.65 * wide + 0.35 * fine - 0.6) / (0.72 - 0.6));\n');
    // After the joints are known, under the lichen and the moss, and before the normal is bent.
    expect(source.indexOf('  float sfPit = 0.0;\n')).toBeGreaterThan(source.indexOf('    sfSeam = sfJoint;\n'));
    expect(source.indexOf('  sfAlbedo *= 1.0 - uSfPit.x * sfPit;\n')).toBeLessThan(source.indexOf('  float sfLichen = '));
    expect(source.indexOf('  sfAlbedo *= 1.0 - uSfPit.x * sfPit;\n')).toBeGreaterThan(source.indexOf('  sfAlbedo = mix(sfAlbedo, uSfDark * 0.5, sfSeam);\n'));
    expect(source.indexOf('  sfHm -= uSfPit.z * sfPit;\n')).toBeLessThan(source.indexOf('  normal = sfBump('));
    expect(source.indexOf('  sfHm -= uSfPit.z * sfPit;\n')).toBeGreaterThan(source.indexOf('  float sfHm = '));
  });
});
