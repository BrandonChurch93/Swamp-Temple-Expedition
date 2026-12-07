// The drawn courses stay off a shape whose file carries laid stones of its own (src/world/surfaces.ts, drawnCourseM):
// the maker's tone a point (the attribute `_TONE`) says the stones are laid in the shape; joints drawn over them read
// as new brick (the walk builder's ask 9; the deputy's note n3050, Dec 7, 2026). The stains that run down a wall stay.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { coursesOf, drawnCourseM, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };
const coursed = names.filter((name) => coursesOf(look, name) !== null);

type Compiled = { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string };
const compile = (m: THREE.Material): Compiled => {
  const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader as never, null as never);
  return shader as Compiled;
};

describe('the drawn courses and a shape of laid stones', () => {
  it('are drawn at the row\'s own height on a shape without laid stones, and not at all on one that carries them or on a surface without a row', () => {
    expect(coursed.length).toBeGreaterThan(0);
    for (const name of coursed) {
      const row = coursesOf(look, name)!;
      expect(row.courseM, name).toBeGreaterThan(0);
      expect(drawnCourseM(look, name, false), name).toBe(row.courseM);
      expect(drawnCourseM(look, name, true), name).toBe(0);
    }
    for (const name of names) if (!coursed.includes(name)) expect(drawnCourseM(look, name, false), name).toBe(0);
    expect(drawnCourseM(look, null, false)).toBe(0);
    expect(drawnCourseM(look, null, true)).toBe(0);
  });

  it('reach the shader so: the material of a shape with the maker\'s tone has no course to draw and keeps the row\'s stains; the same surface without the tone has both', () => {
    for (const name of coursed) {
      const row = coursesOf(look, name)!;
      const plain = compile(surfaceMaterial(name, look, facts, 'attribute'));
      const laid = compile(surfaceMaterial(name, look, facts, 'attribute', null, false, true));
      expect((plain.uniforms.uSfCourse.value as THREE.Vector4).x, name).toBe(row.courseM);
      expect((laid.uniforms.uSfCourse.value as THREE.Vector4).x, name).toBe(0);
      expect((plain.uniforms.uSfWear.value as THREE.Vector4).w, name).toBe(row.stain01);
      expect((laid.uniforms.uSfWear.value as THREE.Vector4).w, name).toBe(row.stain01);
      expect(laid.fragmentShader, name).toContain('#define LOOK_TONE');
      expect(plain.fragmentShader, name).not.toContain('#define LOOK_TONE');
    }
  });

  it('leave the stains their own lines in the shader: joints and wear are asked only where a course is drawn, the stain wherever the row has one', () => {
    const text = compile(surfaceMaterial(coursed[0], look, facts, 'attribute')).fragmentShader;
    const courses = text.indexOf('if (uSfCourse.x > 0.0) {');
    const stains = text.indexOf('if (uSfWear.w > 0.0) {');
    expect(courses).toBeGreaterThan(0);
    expect(stains).toBeGreaterThan(courses);
    const inCourses = text.slice(courses, stains);
    expect(inCourses).toContain('sfJoint =');
    expect(inCourses).toContain('sfWorn =');
    expect(inCourses).not.toContain('sfStained =');
    const after = text.slice(stains, stains + 400);
    expect(after).toContain('sfStained = uSfWear.w *');
    expect(after).not.toContain('uSfCourse');
  });
});
