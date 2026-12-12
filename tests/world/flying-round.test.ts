// Round particles (`puffSoft01` under surfaces.byName of the look file; the lead's ruling of Dec 12, 2026, 3:12 PM
// MT, on the escape: "the spray reads as square confetti: soft round puffs"; the deputy's note n4651 of that day:
// "by a row that only the torrents' surfaces name, off everywhere else; one added case the same way"). One number a
// row may leave out. A surface without it, foam, and the white of the view of the light wear the plain material of
// before the key stood: no line of the look's in its shaders, no uniform, three.js's own program. A surface with it
// wears a material whose shaders leave out the pixels of each square outside the circle in it and thin the circle
// toward its rim, laid over what stands behind it. The drawer's mesh is not touched. Every case builds its looks from the file with the key taken out
// of every row and set by the case itself, so that it proves the same whatever a row of the file holds of it later.
// A stand-in: nothing here says how spray reads; the deputy looks and scores.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { PARTICLE_NUMBERS } from '../../src/core/particles.ts';
import { PARTICLE_TRIANGLE_NUMBERS, particleTriangles } from '../../src/core/standins.ts';
import { FLYING_CORNERS, FOAM, FlyingWater, flyingRoundLines, flyingRoundOf, flyingRoundShare, flyingToneOf } from '../../src/world/flying.ts';
import { readLook } from '../../src/world/look.ts';
import { surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));

const KEY = 'puffSoft01';
const WATER = 'torrent-water';
const STONE = 'causeway-paving';

type Raw = { surfaces: { byName: Record<string, Record<string, unknown>> } };
const rawWith = (rows: Record<string, number> = {}, note = true): Raw => {
  const raw = read(config.look.file) as Raw;
  for (const row of Object.values(raw.surfaces.byName)) if (row !== null && typeof row === 'object' && !Array.isArray(row)) { delete row[KEY]; delete row[`${KEY}Note`]; }
  for (const [name, soft] of Object.entries(rows)) { raw.surfaces.byName[name][KEY] = soft; if (note) raw.surfaces.byName[name][`${KEY}Note`] = 'A number of the test.'; }
  return raw;
};
const lookOf = (rows: Record<string, number> = {}) => readLook(rawWith(rows), config.look.lightGroups, areaIds);
const SOFT = 0.6;
const bare = lookOf();
const round = lookOf({ [WATER]: SOFT });

const plainOf = new THREE.MeshStandardMaterial();
const compiled = (m: THREE.Material) => {
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader as never, null as never);
  return { ...shader, key: m.customProgramCacheKey() };
};
/** A material is three.js's own plain one: its shaders are not touched, it has no uniform of the look's, and its program is the one every plain standard material shares. */
const isPlain = (m: THREE.Material, what: string): void => {
  expect(m.onBeforeCompile, what).toBe(plainOf.onBeforeCompile);
  expect(m.customProgramCacheKey, what).toBe(plainOf.customProgramCacheKey);
  const c = compiled(m);
  expect(c.vertexShader, what).toBe(THREE.ShaderLib.standard.vertexShader);
  expect(c.fragmentShader, what).toBe(THREE.ShaderLib.standard.fragmentShader);
  expect(Object.keys(c.uniforms), what).toEqual([]);
  expect(m.defines, what).toEqual(plainOf.defines);
  expect([m.transparent, m.opacity, m.depthWrite, m.alphaTest], what).toEqual([false, 1, true, 0]);
};

describe('round particles (puffSoft01 of a surface\'s row in the look file)', () => {
  it('is read from a row that holds the key, leaves a row without it with no field of it, and refuses a number out of its range and a key without its note', () => {
    for (const name of surfaceNames(bare)) expect(bare.surfaces.byName[name].puffSoft01, name).toBeUndefined();
    expect(round.surfaces.byName[WATER].puffSoft01).toBe(SOFT);
    for (const name of surfaceNames(round)) if (name !== WATER) expect(round.surfaces.byName[name], name).toEqual(bare.surfaces.byName[name]);
    const { puffSoft01: _soft, ...rest } = round.surfaces.byName[WATER];
    expect(rest).toEqual(bare.surfaces.byName[WATER]);
    expect(lookOf({ [WATER]: 0 }).surfaces.byName[WATER].puffSoft01).toBe(0);
    expect(lookOf({ [WATER]: 1 }).surfaces.byName[WATER].puffSoft01).toBe(1);
    for (const bad of [-0.1, 1.1]) expect(() => lookOf({ [WATER]: bad }), String(bad)).toThrow(/puffSoft01/);
    expect(() => readLook(rawWith({ [WATER]: SOFT }, false), config.look.lightGroups, areaIds)).toThrow(/puffSoft01Note/);
    expect(flyingRoundOf(WATER, round)).toBe(SOFT);
    expect(flyingRoundOf(WATER, lookOf({ [WATER]: 0 }))).toBe(0);
    expect(flyingRoundOf(WATER, bare)).toBeNull();
    expect(flyingRoundOf(STONE, round)).toBeNull();
    expect(flyingRoundOf(FOAM, round)).toBeNull();
    expect(flyingRoundOf('toString', round)).toBeNull();
  });

  it('draws what flies in a surface without the key as before the key stood: three.js\'s own plain material for every row of the look file, for foam and for the view of the light', () => {
    // The file of before the key stood: every name the look has a line for.
    const before = new FlyingWater(bare);
    for (const name of [...surfaceNames(bare), FOAM]) isPlain(before.materialOf(name)!, name);
    isPlain(before.white, 'the view of the light');
    // With the key in one row: every other name as without it, and the white of the view of the light.
    const after = new FlyingWater(round);
    for (const name of [...surfaceNames(round), FOAM]) {
      if (name === WATER) continue;
      isPlain(after.materialOf(name)!, name);
      const [a, b] = [after.materialOf(name)!, before.materialOf(name)!];
      expect([a.color.toArray(), a.roughness, a.metalness, a.side, a.flatShading], name).toEqual([b.color.toArray(), b.roughness, b.metalness, b.side, b.flatShading]);
    }
    isPlain(after.white, 'the view of the light');
    // The tone of the row with the key is the tone without it: the key changes the particle's shape alone.
    expect(flyingToneOf(WATER, round)).toEqual(flyingToneOf(WATER, bare));
    const [a, b] = [after.materialOf(WATER)!, before.materialOf(WATER)!];
    expect([a.color.toArray(), a.roughness, a.metalness, a.side, a.flatShading, a.opacity, a.alphaTest]).toEqual([b.color.toArray(), b.roughness, b.metalness, b.side, b.flatShading, b.opacity, b.alphaTest]);
    // The round particle is laid over what stands behind it and writes no depth; the square of before the key is neither.
    expect([a.transparent, a.depthWrite, a.depthTest]).toEqual([true, false, true]);
    expect([b.transparent, b.depthWrite, b.depthTest]).toEqual([false, true, true]);
    // No surface of a shape reads the key: the row with it is handed to the drawer of shapes as without it.
    const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
    const facts = { seed: config.seed, waterY: 0, pass };
    for (const grain of ['attribute', 'along', 'tangent', 'up', 'flow'] as const) {
      const [x, y] = [compiled(surfaceMaterial(WATER, round, facts, grain)), compiled(surfaceMaterial(WATER, bare, facts, grain))];
      expect([x.vertexShader, x.fragmentShader, x.key, Object.keys(x.uniforms).sort()], grain).toEqual([y.vertexShader, y.fragmentShader, y.key, Object.keys(y.uniforms).sort()]);
    }
  });

  it('lays the lines of the round particle once in each shader, with one uniform and a program of its own, and fails loudly on a text without their places', () => {
    const m = new FlyingWater(round).materialOf(WATER)!;
    const c = compiled(m);
    const L = flyingRoundLines;
    // Taken out again, both texts are three.js's own.
    expect(c.vertexShader.replace(L.vertexPars, '').replace(L.vertex, '')).toBe(THREE.ShaderLib.standard.vertexShader);
    expect(c.fragmentShader.replace(L.pars, '').replace(L.lines, '')).toBe(THREE.ShaderLib.standard.fragmentShader);
    for (const [text, piece] of [[c.vertexShader, L.vertexPars], [c.vertexShader, L.vertex], [c.fragmentShader, L.pars], [c.fragmentShader, L.lines]]) expect(text.split(piece)).toHaveLength(2);
    // The corner is read right after the point's own place is begun; the pixels are left out before anything of the surface is counted.
    expect(c.vertexShader.slice(0, c.vertexShader.indexOf(L.vertex)).endsWith(L.at.vertex)).toBe(true);
    expect(c.fragmentShader.slice(0, c.fragmentShader.indexOf(L.lines)).endsWith(L.at.lines)).toBe(true);
    expect(c.fragmentShader.indexOf(L.lines)).toBeLessThan(c.fragmentShader.indexOf('#include <map_fragment>'));
    expect(Object.keys(c.uniforms)).toEqual(['uFlySoft']);
    expect(c.uniforms.uFlySoft.value).toBe(SOFT);
    expect(c.key).toBe(L.key);
    expect(c.key).not.toBe(plainOf.customProgramCacheKey());
    // The lines leave out the pixels outside the circle and thin how much of the particle is laid toward its rim: no colour, no light and no depth is changed.
    expect(L.lines.split('discard')).toHaveLength(2);
    expect(L.lines.split('diffuseColor')).toHaveLength(2);
    expect(L.lines).toContain('diffuseColor.a *=');
    for (const word of ['diffuseColor.rgb', 'diffuseColor =', 'reflectedLight', 'gl_FragColor', 'gl_FragDepth', 'outgoingLight', 'totalEmissiveRadiance']) expect(L.lines.includes(word), word).toBe(false);
    for (const word of ['gl_Position', 'transformed', 'mvPosition']) expect(L.vertex.includes(word), word).toBe(false);
    // A text without the places: laid nowhere, and said.
    expect(() => m.onBeforeCompile({ uniforms: {}, vertexShader: '#include <common>', fragmentShader: THREE.ShaderLib.standard.fragmentShader } as never, null as never)).toThrow(/puffSoft01.*begin_vertex>" 0 times/);
    expect(() => m.onBeforeCompile({ uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: '#include <common>' } as never, null as never)).toThrow(/puffSoft01.*clipping_planes_fragment>" 0 times/);
  });

  it('reads a point\'s place in its square from the order the drawer writes a particle\'s corners in, and draws a circle that thins toward its rim', () => {
    // The drawer's own triangles of two particles, eyes unturned, a square two metres wide: each corner's place from its particle's middle is the corner of FLYING_CORNERS of its number in the mesh, six a particle.
    const numbers = new Float32Array(2 * PARTICLE_NUMBERS);
    const middles = [[3, 5, -7], [-2, 1, 4]];
    middles.forEach((p, i) => p.forEach((v, axis) => { numbers[i * PARTICLE_NUMBERS + axis] = v; }));
    const out = new Float32Array(2 * PARTICLE_TRIANGLE_NUMBERS);
    expect(particleTriangles(numbers, 2, [0, 0, 0, 1], out)).toBe(2);
    expect(PARTICLE_TRIANGLE_NUMBERS).toBe(6 * 3);
    expect(FLYING_CORNERS).toHaveLength(6);
    for (let v = 0; v < 12; v += 1) {
      const [p, corner] = [middles[Math.floor(v / 6)], FLYING_CORNERS[v % 6]];
      expect([out[v * 3] - p[0], out[v * 3 + 1] - p[1], out[v * 3 + 2] - p[2]], `corner ${v}`).toEqual([corner[0], corner[1], 0]);
    }
    // The shader's line names the same corners by the same numbers.
    const left = FLYING_CORNERS.map((c, i) => (c[0] < 0 ? i : -1)).filter((i) => i >= 0);
    const low = FLYING_CORNERS.map((c, i) => (c[1] < 0 ? i : -1)).filter((i) => i >= 0);
    expect(flyingRoundLines.vertex).toContain('int flyCorner = gl_VertexID - 6 * (gl_VertexID / 6);');
    expect(flyingRoundLines.vertex).toContain(`vec2((${left.map((i) => `flyCorner == ${i}`).join(' || ')}) ? -1.0 : 1.0, (${low.map((i) => `flyCorner == ${i}`).join(' || ')}) ? -1.0 : 1.0)`);
    // The circle: whole at the middle, nothing at the square's corners and outside the circle, less toward the rim.
    expect(flyingRoundShare(0, 0, SOFT)).toBe(1);
    expect(flyingRoundShare(1, 1, SOFT)).toBe(0);
    expect(flyingRoundShare(0.8, 0.8, SOFT)).toBe(0);
    expect(flyingRoundShare(1, 0, SOFT)).toBeCloseTo(0, 12);
    expect(flyingRoundShare(1 - SOFT, 0, SOFT)).toBeCloseTo(1, 12);
    expect(flyingRoundShare(0, 1 - SOFT / 2, SOFT)).toBeCloseTo(0.5, 12);
    let last = 2;
    for (const from of [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
      const share = flyingRoundShare(from, 0, SOFT);
      expect(share).toBeLessThan(last);
      expect(flyingRoundShare(0, -from, SOFT)).toBeCloseTo(share, 12);
      last = share;
    }
    // At 0 the disc has a hard rim: whole up to the rim.
    expect(flyingRoundShare(0.99, 0, 0)).toBe(1);
    expect(flyingRoundShare(1.01, 0, 0)).toBe(0);
    expect(flyingRoundLines.lines).toContain('if (flyFromMiddle > 1.0) discard;');
    expect(flyingRoundLines.lines).toContain('diffuseColor.a *= 1.0 - smoothstep(1.0 - max(uFlySoft, 0.0001), 1.0, flyFromMiddle);');
  });
});
