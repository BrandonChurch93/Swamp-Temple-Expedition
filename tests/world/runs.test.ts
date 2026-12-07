// The moss that runs down a wall where water seeps (src/world/surfaces.ts, `surfaces.mossRunsByName` of the look
// file): streaks far longer down than across, laid by the world's place, on the surfaces that have a row and on no other.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { coursesOf, mossRunAt, mossRunsOf, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };

type RunRow = { run01: number; run01Note: string; runAcrossM: number; runAcrossMNote: string; runDownM: number; runDownMNote: string };
const file = read(config.look.file).surfaces.mossRunsByName as Record<string, RunRow> & { note: string };
const rows = Object.keys(file).filter((k) => typeof file[k] === 'object');

describe('the moss that runs down a wall', () => {
  it('is a table of the look file: each row a surface of the look that wears moss, three numbers each with its note; a run is seen, narrower than half a block and far longer down than across', () => {
    expect(typeof file.note).toBe('string');
    expect(file.note.length).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
    for (const name of rows) {
      expect(names, name).toContain(name);
      const row = file[name];
      for (const key of ['run01', 'runAcrossM', 'runDownM'] as const) {
        expect(typeof row[key], `${name}.${key}`).toBe('number');
        expect(typeof row[`${key}Note`], `${name}.${key}Note`).toBe('string');
        expect(row[`${key}Note`].length, `${name}.${key}Note`).toBeGreaterThan(0);
      }
      expect(mossRunsOf(look, name), name).toEqual({ run01: row.run01, runAcrossM: row.runAcrossM, runDownM: row.runDownM });
      // A run is seen: it adds a fifth of the moss's field at the least; and it lies on a surface that wears moss
      // at all (the shader lays no moss where the surface's own moss01 is nothing and the maker's mask is bare).
      expect(row.run01, name).toBeGreaterThanOrEqual(0.2);
      expect(look.surfaces.byName[name].moss01, name).toBeGreaterThan(0);
      // It is a streak: four times as long down the wall as across at the least, and narrower than half a block.
      expect(row.runDownM, name).toBeGreaterThanOrEqual(4 * row.runAcrossM);
      const courses = coursesOf(look, name);
      if (courses) expect(row.runAcrossM * 2, name).toBeLessThanOrEqual(courses.blockM);
    }
    for (const name of names) if (!rows.includes(name)) expect(mossRunsOf(look, name), name).toBeNull();
    expect(mossRunsOf(look, null)).toBeNull();
  });

  it('is refused by the look file\'s reader where a share is out of 0 to 1, a run has no width, a run is not longer down than across, a number has no note, or the surface is not there', () => {
    const broken = (change: (r: RunRow, all: Record<string, RunRow>) => void) => {
      const o = read(config.look.file);
      change(o.surfaces.mossRunsByName[rows[0]], o.surfaces.mossRunsByName);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((r) => { r.run01 = 1.2; })).toThrow(/run01/);
    expect(broken((r) => { r.run01 = -0.1; })).toThrow(/run01/);
    expect(broken((r) => { r.runAcrossM = 0; })).toThrow(/runAcrossM/);
    expect(broken((r) => { r.runDownM = 1.5 * r.runAcrossM; })).toThrow(/runDownM/);
    expect(broken((r, all) => { all['a surface that is not there'] = { ...r }; })).toThrow(/mossRunsByName.*a surface that is not there.*no surface of that name/);
    expect(broken((r) => { r.run01Note = ''; })).toThrow(/run01Note/);
    expect(broken(() => {})).not.toThrow();
  });

  it('lies in streaks: part of a wall has none and part is whole, a run changes far more often across the wall than down it, and the same place has the same run at any size', () => {
    const row = file[rows[0]];
    let none = 0;
    let whole = 0;
    const count = 40;
    for (let i = 0; i < count; i++) for (let j = 0; j < count; j++) {
      const at = mossRunAt([1.3 + i * row.runAcrossM * 0.43, 0.7 + j * row.runAcrossM * 0.41, -4.1], row);
      expect(at).toBeGreaterThanOrEqual(0);
      expect(at).toBeLessThanOrEqual(1);
      if (at === 0) none++;
      else if (at === 1) whole++;
    }
    const all = count * count;
    expect(none / all).toBeGreaterThan(0.3);
    expect(whole / all).toBeGreaterThan(0.1);
    // Twice the sizes at twice the place is the same run.
    for (const place of [[0.31, 1.27, -2.2], [5.5, 0.4, 3.3], [-7.1, 2.9, 0.05]] as [number, number, number][]) {
      expect(mossRunAt([2 * place[0], 2 * place[1], 2 * place[2]], { runAcrossM: 2 * row.runAcrossM, runDownM: 2 * row.runDownM })).toBeCloseTo(mossRunAt(place, row), 9);
    }
    // Over the same stretch of wall the run changes at least three times as often across it (along x, and along z
    // on a wall turned the other way) as down it: a streak, not a blotch.
    const changesAlong = (way: [number, number, number]) => {
      let changes = 0;
      for (let line = 0; line < 12; line++) {
        let before = false;
        for (let i = 0; i < 300; i++) {
          const d = i * row.runAcrossM * 0.1;
          const o = line * 1.37;
          const now = mossRunAt([0.2 + o + way[0] * d, 0.9 + o + way[1] * d, 1.7 + o + way[2] * d], row) > 0.5;
          if (i > 0 && now !== before) changes++;
          before = now;
        }
      }
      return changes;
    };
    const down = changesAlong([0, 1, 0]);
    expect(changesAlong([1, 0, 0])).toBeGreaterThanOrEqual(3 * Math.max(down, 1));
    expect(changesAlong([0, 0, 1])).toBeGreaterThanOrEqual(3 * Math.max(down, 1));
  });

  it('reaches the shader: the row\'s numbers on a surface with a row and none on a surface without; a run adds to the moss\'s own field after the joints, lies on upright faces alone and lets go far off', () => {
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    for (const name of names) {
      const shader = compile(surfaceMaterial(name, look, facts, 'attribute'));
      const run = shader.uniforms.uSfRun.value as THREE.Vector3;
      const own = mossRunsOf(look, name);
      if (own) expect([run.x, run.y, run.z], name).toEqual([own.run01, own.runAcrossM, own.runDownM]);
      else expect(run.x, name).toBe(0);
      expect(run.y, name).toBeGreaterThan(0);
      expect(run.z, name).toBeGreaterThan(0);
      expect(shader.fragmentShader.split('uniform vec3 uSfRun;'), name).toHaveLength(2);
    }
    const source = readFileSync(resolve(root, 'src/world/surfaces.ts'), 'utf8');
    const once = (line: string) => expect(source.split(line), line).toHaveLength(2);
    once('  float sfRun = 0.0;\n  if (uSfRun.x > 0.0) {\n');
    once('    sfRun = smoothstep(0.5, 0.62, sfFbm(vec3(sfC.x / uSfRun.y, sfC.y / uSfRun.z, sfC.z / uSfRun.y) + 67.0)) * (1.0 - smoothstep(0.5, 0.8, abs(sfN.y))) * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfRun.y));\n');
    once('  sfField += uSfRun.x * sfRun;\n');
    // The same numbers in the shader's line and in mossRunAt.
    once('  const field = grainFbm(place[0] / row.runAcrossM + 67, place[1] / row.runDownM + 67, place[2] / row.runAcrossM + 67);\n');
    once('  const t = clamp01((field - 0.5) / (0.62 - 0.5));\n');
    // After a pixel's width is known; into the moss's field after the joints' share and before the moss is laid.
    expect(source.indexOf('  float sfRun = 0.0;\n')).toBeGreaterThan(source.indexOf('  float sfWide = length(fwidth(vLookWorld));\n'));
    expect(source.indexOf('  sfField += uSfRun.x * sfRun;\n')).toBeGreaterThan(source.indexOf('  sfField += uSfCourse.w * sfJoint;\n'));
    expect(source.indexOf('  sfField += uSfRun.x * sfRun;\n')).toBeLessThan(source.indexOf('  float sfMoss = '));
  });
});
