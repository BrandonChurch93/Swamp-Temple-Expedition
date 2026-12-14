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

// Mist (`puffMistM`, `puffMist01` under surfaces.byName of the look file; the deputy's note n4813 of Dec 13, 2026,
// 5:07 PM MT, on the blind reader's word of the escape's spray: "a clump of same-size round beads, like polystyrene
// balls": it wants mist). Two keys a row may leave out, both or neither, read only where `puffSoft01` stands. A
// source whose particles are wider than the row's first number is laid thinner, down to `puffMist01` of a particle
// at the second; no line of a shader is added: the thinner material is the row's round one made again with
// three.js's own opacity. Added below the cases of before and changing no line of them: every look here is built
// from the file with all three keys taken out of every row and set by the case itself.
// A stand-in: nothing here says how mist reads; fresh readers look and score.
import { flyingMistOf, flyingMistShare, flyingSizeOf, sizesDrawnOf } from '../../src/world/flying.ts';

const MIST_KEYS = ['puffMistM', 'puffMist01'] as const;
type MistRow = { puffSoft01?: number; puffMistM?: unknown; puffMist01?: unknown };
const rawMist = (rows: Record<string, MistRow> = {}, note = true): Raw => {
  const raw = read(config.look.file) as Raw;
  for (const row of Object.values(raw.surfaces.byName)) if (row !== null && typeof row === 'object' && !Array.isArray(row)) for (const key of [KEY, ...MIST_KEYS]) { delete row[key]; delete row[`${key}Note`]; }
  for (const [name, keys] of Object.entries(rows)) for (const [key, value] of Object.entries(keys)) { raw.surfaces.byName[name][key] = value; if (note) raw.surfaces.byName[name][`${key}Note`] = 'A number of the test.'; }
  return raw;
};
const mistLook = (rows: Record<string, MistRow> = {}, note = true) => readLook(rawMist(rows, note), config.look.lightGroups, areaIds);
const MIST = { puffMistM: [0.1, 0.3], puffMist01: 0.2 };
const noKeys = mistLook();
const roundOnly = mistLook({ [WATER]: { puffSoft01: SOFT } });
const misty = mistLook({ [WATER]: { puffSoft01: SOFT, ...MIST } });
const UNIT_OF_TEST = 'a-unit-of-the-test';
/** A source of particles as far as the look reads one, and the mesh the drawer lays for it, in a material of its own. */
const sourceAndMesh = (piece: string, surface: string, sizeM: number): { source: Record<string, unknown>; mesh: THREE.Mesh; own: THREE.Material } => {
  const own = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), own);
  mesh.userData = { part: `${UNIT_OF_TEST}.a-torrent`, unit: UNIT_OF_TEST, piece, standIn: false, particles: true };
  return { source: { is: 'particles', part: `${UNIT_OF_TEST}.a-torrent`, piece, surface, sizeM }, mesh, own };
};

describe('mist (puffMistM and puffMist01 of a surface\'s row in the look file)', () => {
  it('is read from a row that holds both keys and puffSoft01, leaves every other row with no field of it, and refuses one key alone, numbers out of range and a key without its note', () => {
    for (const name of surfaceNames(noKeys)) expect(Object.hasOwn(noKeys.surfaces.byName[name], 'puffMist'), name).toBe(false);
    for (const name of surfaceNames(roundOnly)) expect(Object.hasOwn(roundOnly.surfaces.byName[name], 'puffMist'), name).toBe(false);
    expect(misty.surfaces.byName[WATER].puffMist).toEqual({ fromM: 0.1, toM: 0.3, mist01: 0.2 });
    // Nothing else of the row and no other row is changed by the keys.
    const { puffMist: _mist, ...rest } = misty.surfaces.byName[WATER];
    expect(rest).toEqual(roundOnly.surfaces.byName[WATER]);
    for (const name of surfaceNames(misty)) if (name !== WATER) expect(misty.surfaces.byName[name], name).toEqual(noKeys.surfaces.byName[name]);
    // Without puffSoft01 the row carries the keys' numbers and nothing else new, and what flies reads no mist of it.
    const alone = mistLook({ [WATER]: { ...MIST } });
    const { puffMist: held, ...bareRest } = alone.surfaces.byName[WATER];
    expect(held).toEqual({ fromM: 0.1, toM: 0.3, mist01: 0.2 });
    expect(bareRest).toEqual(noKeys.surfaces.byName[WATER]);
    expect(flyingMistOf(WATER, alone)).toBeNull();
    for (const sizeM of [0.05, 0.3, 2]) expect(new FlyingWater(alone).mistOf(WATER, sizeM), String(sizeM)).toBeNull();
    for (const name of [...surfaceNames(alone), FOAM]) isPlain(new FlyingWater(alone).materialOf(name)!, name);
    // Both keys or neither; the first side over 0 and the second over the first; the share 0 to 1; each key with its note.
    expect(() => mistLook({ [WATER]: { puffSoft01: SOFT, puffMistM: [0.1, 0.3] } })).toThrow(/puffMistM and not puffMist01/);
    expect(() => mistLook({ [WATER]: { puffSoft01: SOFT, puffMist01: 0.2 } })).toThrow(/puffMist01 and not puffMistM/);
    for (const bad of [[0, 0.3], [-0.1, 0.3], [0.3, 0.3], [0.3, 0.1]]) expect(() => mistLook({ [WATER]: { puffSoft01: SOFT, puffMistM: bad, puffMist01: 0.2 } }), String(bad)).toThrow(/puffMistM/);
    for (const bad of [-0.1, 1.1]) expect(() => mistLook({ [WATER]: { puffSoft01: SOFT, puffMistM: [0.1, 0.3], puffMist01: bad } }), String(bad)).toThrow(/puffMist01/);
    expect(() => mistLook({ [WATER]: { puffSoft01: SOFT, ...MIST } }, false)).toThrow(/Note/);
    expect(mistLook({ [WATER]: { puffSoft01: SOFT, puffMistM: [0.1, 0.3], puffMist01: 0 } }).surfaces.byName[WATER].puffMist!.mist01).toBe(0);
    expect(mistLook({ [WATER]: { puffSoft01: SOFT, puffMistM: [0.1, 0.3], puffMist01: 1 } }).surfaces.byName[WATER].puffMist!.mist01).toBe(1);
    expect(flyingMistOf(WATER, misty)).toEqual({ fromM: 0.1, toM: 0.3, mist01: 0.2 });
    for (const look of [noKeys, roundOnly]) expect(flyingMistOf(WATER, look)).toBeNull();
    for (const name of [STONE, FOAM, 'toString']) expect(flyingMistOf(name, misty), name).toBeNull();
  });

  it('lays a particle whole up to the first side, the row\'s share from the second side on, and evenly less between them', () => {
    const mist = flyingMistOf(WATER, misty)!;
    for (const sizeM of [0.001, 0.05, 0.1]) expect(flyingMistShare(sizeM, mist), String(sizeM)).toBe(1);
    for (const sizeM of [0.3, 0.5, 40]) expect(flyingMistShare(sizeM, mist), String(sizeM)).toBeCloseTo(0.2, 12);
    expect(flyingMistShare(0.2, mist)).toBeCloseTo(0.6, 12);
    expect(flyingMistShare(0.15, mist) + flyingMistShare(0.25, mist)).toBeCloseTo(1.2, 12);
    let last = 1;
    for (const sizeM of [0.12, 0.16, 0.2, 0.24, 0.28]) {
      const share = flyingMistShare(sizeM, mist);
      expect(share, String(sizeM)).toBeLessThan(last);
      expect(share, String(sizeM)).toBeGreaterThan(0.2);
      last = share;
    }
    // A share of 1 thins nothing at any size.
    for (const sizeM of [0.05, 0.2, 9]) expect(flyingMistShare(sizeM, { fromM: 0.1, toM: 0.3, mist01: 1 })).toBe(1);
  });

  it('leaves the program of a row without the keys as it was, word for word, at every size of source; and adds no line, no uniform and no program for a row with them: the mist\'s material is the row\'s round one with three.js\'s own opacity', () => {
    // A row without the keys: the material of the look with the keys in no row and the one with puffSoft01 alone are the round material of before, text for text, key for key.
    const [before, after, withMist] = [new FlyingWater(roundOnly), new FlyingWater(misty), new FlyingWater(noKeys)];
    const L = flyingRoundLines;
    const was = compiled(before.materialOf(WATER)!);
    expect(was.vertexShader.replace(L.vertexPars, '').replace(L.vertex, '')).toBe(THREE.ShaderLib.standard.vertexShader);
    expect(was.fragmentShader.replace(L.pars, '').replace(L.lines, '')).toBe(THREE.ShaderLib.standard.fragmentShader);
    expect([was.key, Object.keys(was.uniforms)]).toEqual([L.key, ['uFlySoft']]);
    // No size of a source finds a thinner material where the row has not the keys, with puffSoft01 or without it.
    for (const sizeM of [0.001, 0.05, 0.12, 0.3, 2, 40]) {
      expect(before.mistOf(WATER, sizeM), String(sizeM)).toBeNull();
      expect(withMist.mistOf(WATER, sizeM), String(sizeM)).toBeNull();
      for (const name of [STONE, FOAM, 'no-row-of-the-look']) expect(after.mistOf(name, sizeM), `${name}, ${sizeM}`).toBeNull();
    }
    // A row with the keys: its own material is the round material of the row without them, in every word of both shaders, its key, its uniform and every number of the material.
    const own = after.materialOf(WATER)!;
    const now = compiled(own);
    expect([now.vertexShader, now.fragmentShader, now.key, Object.keys(now.uniforms), now.uniforms.uFlySoft.value]).toEqual([was.vertexShader, was.fragmentShader, was.key, Object.keys(was.uniforms), was.uniforms.uFlySoft.value]);
    const numbersOf = (m: THREE.MeshStandardMaterial) => [m.color.toArray(), m.roughness, m.metalness, m.side, m.flatShading, m.alphaTest, m.transparent, m.depthWrite, m.depthTest, m.defines];
    expect([...numbersOf(own), own.opacity]).toEqual([...numbersOf(before.materialOf(WATER)!), 1]);
    // A source at the first side or under it: no thinner material. Over it: the same shaders, key and uniform as the row's own, and nothing unlike but the opacity, which is the share.
    for (const sizeM of [0.001, 0.05, 0.1]) expect(after.mistOf(WATER, sizeM), String(sizeM)).toBeNull();
    const mist = flyingMistOf(WATER, misty)!;
    for (const sizeM of [0.15, 0.2, 0.3, 0.6]) {
      const thin = after.mistOf(WATER, sizeM)!;
      expect(thin, String(sizeM)).not.toBe(own);
      const c = compiled(thin);
      expect([c.vertexShader, c.fragmentShader, c.key, Object.keys(c.uniforms), c.uniforms.uFlySoft.value], String(sizeM)).toEqual([was.vertexShader, was.fragmentShader, was.key, ['uFlySoft'], SOFT]);
      expect(numbersOf(thin), String(sizeM)).toEqual(numbersOf(own));
      expect(thin.opacity, String(sizeM)).toBe(flyingMistShare(sizeM, mist));
      expect(thin.opacity, String(sizeM)).toBeLessThan(1);
      // One material for a surface and a share: asked again, the same object; two sizes of one share, the same object.
      expect(after.mistOf(WATER, sizeM), String(sizeM)).toBe(thin);
    }
    expect(after.mistOf(WATER, 0.3)).toBe(after.mistOf(WATER, 0.6));
    expect(after.mistOf(WATER, 0.15)).not.toBe(after.mistOf(WATER, 0.3));
    // The row's own material is not touched by the making of the thinner ones.
    expect(own.opacity).toBe(1);
    expect(after.materialOf(WATER)).toBe(own);
  });

  it('puts the thinner material on the mesh of a source of wide particles and the row\'s own on every other, puts back what each wore, and thins nothing in the view of the light alone or in a look without the keys', () => {
    const things = [sourceAndMesh('left.fall', WATER, 0.03), sourceAndMesh('left.fall.wide', WATER, 0.2), sourceAndMesh('left.fall.wider', WATER, 0.5), sourceAndMesh('left.fall.at', WATER, 0.1), sourceAndMesh('right.foam', FOAM, 0.5), sourceAndMesh('right.none', 'no-row-of-the-look', 0.5)];
    const group = new THREE.Group();
    for (const t of things) group.add(t.mesh);
    const sources = things.map((t) => t.source);
    // The sizes the look reads: of the sources it draws, by part and piece; none for a source it has no line for, or a thing that is no source.
    const sizes = sizesDrawnOf([...sources, { is: 'standin', part: 'x', piece: 'y', sizeM: 3 }, null], misty);
    expect([...sizes.values()]).toEqual([0.03, 0.2, 0.5, 0.1, 0.5]);
    expect(things.map((t) => flyingSizeOf(t.mesh.userData, sizes))).toEqual([0.03, 0.2, 0.5, 0.1, 0.5, null]);
    expect(flyingSizeOf({ ...things[0].mesh.userData, particles: false }, sizes)).toBeNull();
    expect(flyingSizeOf(null, sizes)).toBeNull();
    const flying = new FlyingWater(misty);
    const back = flying.wear(group, sources);
    const worn = things.map((t) => t.mesh.material);
    expect(worn[0]).toBe(flying.materialOf(WATER));
    expect(worn[3]).toBe(flying.materialOf(WATER));
    expect(worn[1]).toBe(flying.mistOf(WATER, 0.2));
    expect(worn[2]).toBe(flying.mistOf(WATER, 0.5));
    expect((worn[1] as THREE.Material).opacity).toBeCloseTo(0.6, 12);
    expect((worn[2] as THREE.Material).opacity).toBeCloseTo(0.2, 12);
    expect(worn[4]).toBe(flying.materialOf(FOAM));
    isPlain(worn[4] as THREE.Material, 'foam, wide');
    expect(worn[5]).toBe(things[5].own);
    back();
    for (const t of things) expect(t.mesh.material).toBe(t.own);
    // The view of the light alone: white for every source the look draws, wide or not.
    const light = flying.wear(group, sources, true);
    for (const t of things.slice(0, 5)) expect(t.mesh.material).toBe(flying.white);
    light();
    for (const t of things) expect(t.mesh.material).toBe(t.own);
    // A look without the keys, with puffSoft01 or without: every source of the row wears the row's one material, whatever its size.
    for (const look of [roundOnly, noKeys]) {
      const plain = new FlyingWater(look);
      const off = plain.wear(group, sources);
      for (const t of things.slice(0, 4)) expect(t.mesh.material).toBe(plain.materialOf(WATER));
      off();
      for (const t of things) expect(t.mesh.material).toBe(t.own);
    }
  });

  it('stands in the look file in no row but the torrents\', and there only beside its puffSoft01', () => {
    const file = read(config.look.file) as Raw;
    const holders = Object.entries(file.surfaces.byName).filter(([, row]) => row !== null && typeof row === 'object' && MIST_KEYS.some((key) => key in row)).map(([name]) => name);
    expect(holders.filter((name) => name !== WATER)).toEqual([]);
    if (holders.length > 0) expect(KEY in file.surfaces.byName[WATER]).toBe(true);
    const real = readLook(file, config.look.lightGroups, areaIds);
    expect(flyingMistOf(WATER, real) !== null).toBe(holders.length > 0);
    for (const name of surfaceNames(real)) if (name !== WATER) expect(flyingMistOf(name, real), name).toBeNull();
  });
});
