// Torn water (`tear01`, `tearM`, `tearOverM`, `tearFoam01` under surfaces.byName of the look file; the lead's ruling
// of Dec 12, 2026, 3:12 PM MT, on the escape's torrents: "the floods read as stiff draped sheets ... make broken
// water, with gaps, streaks, foam and mist at the foot, not one sheet"; the deputy's note n4651 of that day: "The new
// row number stands at 0 wherever a row does not name it, and at 0 the drawing is the same code path as today, so
// every other surface draws as before. Add one case ... that proves it"). Four keys a row may leave out, all or none.
// A row without them, or with `tear01` at 0, or on a mesh without the maker's flow, is drawn by the lines, the
// uniforms, the program's key and the defines of before the keys stood; a row with them on running water gets the
// lines of the tear, two uniforms and one define more, and nothing else. Every case builds its looks from the file
// with the keys taken out of every row and set by the case itself, so that it proves the same whatever a row of the
// file holds of them later.
// A stand-in: nothing here says how torn water reads; the deputy looks and scores.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { TEAR_EDGE, surfaceMaterial, surfaceNames, tearCut, tearGrainPlace, tearOf, tornLines, type GrainFrom } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));

const KEYS = ['tear01', 'tearM', 'tearOverM', 'tearFoam01'] as const;
const WATER = 'torrent-water';
const GRAINS: readonly GrainFrom[] = ['attribute', 'along', 'tangent', 'up', 'flow'];

type Raw = { surfaces: { byName: Record<string, Record<string, unknown>> } };
type Tear = { tear01: number; tearM: [number, number]; tearOverM: number; tearFoam01: number };
const rowsOf = (raw: Raw): [string, Record<string, unknown>][] => Object.entries(raw.surfaces.byName).filter(([, row]) => row !== null && typeof row === 'object' && !Array.isArray(row)) as [string, Record<string, unknown>][];

/** The look file with the keys taken out of every row: the file of before the keys stood. */
const bareRaw = (): Raw => {
  const raw = read(config.look.file) as Raw;
  for (const [, row] of rowsOf(raw)) for (const key of KEYS) { delete row[key]; delete row[`${key}Note`]; }
  return raw;
};
const rawWith = (rows: Record<string, Partial<Tear>>): Raw => {
  const raw = bareRaw();
  for (const [name, tear] of Object.entries(rows)) for (const [key, v] of Object.entries(tear)) { raw.surfaces.byName[name][key] = v; raw.surfaces.byName[name][`${key}Note`] = 'A number of the test.'; }
  return raw;
};
const lookOf = (rows: Record<string, Partial<Tear>> = {}) => readLook(rawWith(rows), config.look.lightGroups, areaIds);
const TEAR: Tear = { tear01: 0.5, tearM: [0.8, 0.06], tearOverM: 1.5, tearFoam01: 0.4 };
const bare = lookOf();
const torn = lookOf({ [WATER]: TEAR });

const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };
const compiled = (look: typeof bare, name: string | null, grain: GrainFrom, tint = false) => {
  const m = surfaceMaterial(name, look, facts, grain, null, false, false, false, tint);
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader as never, null as never);
  return { ...shader, key: m.customProgramCacheKey(), material: m };
};
const plain = (uniforms: Record<string, { value: unknown }>): string => JSON.stringify(Object.keys(uniforms).sort().map((k) => [k, uniforms[k].value]));
const TRACES = ['uSfTear', 'sfTear', 'discard', tornLines.define];
/** All of a compiled surface that the drawer is handed: both texts, the uniforms, the program's key, the defines, and how it is laid over what stands behind. */
const whole = (c: ReturnType<typeof compiled>): string => JSON.stringify([c.vertexShader, c.fragmentShader, plain(c.uniforms), c.key, c.material.defines ?? {}, c.material.transparent, c.material.opacity, c.material.depthWrite, c.material.side, c.material.alphaTest]);

describe('torn water (tear01, tearM, tearOverM, tearFoam01 of a surface\'s row in the look file)', () => {
  it('is read from a row that holds all four keys, leaves a row without them with no field of them, and refuses a part of them, a number out of its range and a key without its note', () => {
    for (const name of surfaceNames(bare)) expect(bare.surfaces.byName[name].tear, name).toBeUndefined();
    expect(torn.surfaces.byName[WATER].tear).toEqual({ tear01: TEAR.tear01, tearM: TEAR.tearM, overM: TEAR.tearOverM, foam01: TEAR.tearFoam01 });
    for (const name of surfaceNames(torn)) if (name !== WATER) expect(torn.surfaces.byName[name], name).toEqual(bare.surfaces.byName[name]);
    const { tear: _tear, ...rest } = torn.surfaces.byName[WATER];
    expect(rest).toEqual(bare.surfaces.byName[WATER]);
    for (const key of KEYS) {
      const { [key]: _gone, ...part } = TEAR;
      expect(() => lookOf({ [WATER]: part }), key).toThrow(/all four keys or none/);
      const noNote = rawWith({ [WATER]: TEAR });
      delete noNote.surfaces.byName[WATER][`${key}Note`];
      expect(() => readLook(noNote, config.look.lightGroups, areaIds), key).toThrow(new RegExp(`${key}Note`));
    }
    for (const bad of [{ tear01: -0.1 }, { tear01: 1.1 }, { tearM: [0, 0.06] as [number, number] }, { tearM: [0.8, 0] as [number, number] }, { tearOverM: 0 }, { tearFoam01: -0.1 }, { tearFoam01: 1.1 }]) {
      expect(() => lookOf({ [WATER]: { ...TEAR, ...bad } }), JSON.stringify(bad)).toThrow(/tear/);
    }
    // The cut asked of the look: the row's own where `tear01` is over 0; none where the keys are left out or `tear01` is 0.
    expect(tearOf(torn, WATER)).toEqual(torn.surfaces.byName[WATER].tear);
    expect(tearOf(bare, WATER)).toBeNull();
    expect(tearOf(lookOf({ [WATER]: { ...TEAR, tear01: 0 } }), WATER)).toBeNull();
    expect(tearOf(torn, null)).toBeNull();
  });

  it('draws a surface without the keys as before the keys stood: every surface of the look file, by every way its grain is found, letter for letter', () => {
    // The file of before the keys stood holds no trace of the tear in any surface's shader: no uniform, no line, no define, and no pixel is left out.
    for (const name of surfaceNames(bare)) for (const grain of GRAINS) {
      const none = compiled(bare, name, grain);
      for (const trace of TRACES) expect(none.fragmentShader.includes(trace), `${name}, ${grain}, ${trace}`).toBe(false);
      expect(Object.keys(none.uniforms).some((k) => k.startsWith('uSfTear')), `${name}, ${grain}`).toBe(false);
      expect(Object.hasOwn(none.material.defines ?? {}, tornLines.define), `${name}, ${grain}`).toBe(false);
    }
    // With the keys in one row, every other surface is handed to the drawer as without them: texts, uniforms, key, defines.
    for (const name of surfaceNames(torn)) for (const grain of GRAINS) {
      if (name === WATER && grain === 'flow') continue;
      expect(whole(compiled(torn, name, grain)), `${name}, ${grain}`).toBe(whole(compiled(bare, name, grain)));
    }
    // A stand-in with no surface, too.
    for (const grain of GRAINS) expect(whole(compiled(torn, null, grain)), grain).toBe(whole(compiled(bare, null, grain)));
    // The row itself with `tear01` at 0, on running water: as without the keys.
    const zero = lookOf({ [WATER]: { ...TEAR, tear01: 0 } });
    expect(whole(compiled(zero, WATER, 'flow'))).toBe(whole(compiled(bare, WATER, 'flow')));
    expect(whole(compiled(zero, WATER, 'flow', true))).toBe(whole(compiled(bare, WATER, 'flow', true)));
  });

  it('lays the lines of the tear once, right before the surface\'s wear darkens its colour, with two uniforms and one define more and nothing else changed', () => {
    for (const tint of [false, true]) {
      const none = compiled(bare, WATER, 'flow', tint);
      const cut = compiled(torn, WATER, 'flow', tint);
      // Taken out again, the texts are those of the surface without the keys.
      expect(cut.fragmentShader.split(tornLines.torn)).toHaveLength(2);
      expect(cut.fragmentShader.split(tornLines.pars)).toHaveLength(2);
      expect(cut.fragmentShader.replace(tornLines.torn, '').replace(tornLines.pars, '')).toBe(none.fragmentShader);
      expect(cut.vertexShader).toBe(none.vertexShader);
      const at = cut.fragmentShader.indexOf(tornLines.torn);
      expect(cut.fragmentShader.slice(at + tornLines.torn.length).startsWith(tornLines.before)).toBe(true);
      expect(none.fragmentShader.split(tornLines.before)).toHaveLength(2);
      // The uniforms: the row's four numbers, and every other uniform as without the keys.
      const { uSfTear, uSfTearFoam, ...rest } = cut.uniforms;
      expect((uSfTear.value as THREE.Vector4).toArray()).toEqual([TEAR.tear01, TEAR.tearM[0], TEAR.tearM[1], TEAR.tearOverM]);
      expect(uSfTearFoam.value).toBe(TEAR.tearFoam01);
      expect(plain(rest)).toBe(plain(none.uniforms));
      // The program's key stays the surface's own; the define tells the two programs apart.
      expect(cut.key).toBe(none.key);
      const { [tornLines.define]: _define, ...defines } = cut.material.defines as Record<string, unknown>;
      expect(Object.hasOwn(cut.material.defines ?? {}, tornLines.define)).toBe(true);
      expect(defines).toEqual(none.material.defines ?? {});
      // The water is not laid over what stands behind it as a clear surface is: a pixel is drawn whole or not at all.
      expect([cut.material.transparent, cut.material.opacity, cut.material.depthWrite]).toEqual([none.material.transparent, none.material.opacity, none.material.depthWrite]);
    }
    // The lines: one pixel left out, the surface's own colour toward its foam; no light, no air and no other surface's number.
    expect(tornLines.torn.split('discard')).toHaveLength(2);
    expect(tornLines.torn).toContain('if (sfTearGrain < sfTearCut) discard;');
    expect(tornLines.torn).toContain('sfAlbedo = mix(sfAlbedo, uSfColour * uSfSecondTint,');
    for (const word of ['reflectedLight', 'gl_FragColor', 'outgoingLight', 'Lights[', 'fog', 'uLook', 'totalEmissiveRadiance']) expect(tornLines.torn.includes(word), word).toBe(false);
    // A text that holds the place twice: a loud failure, laid nowhere.
    const twice = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: `#include <common>\n#include <normal_fragment_maps>\n${tornLines.before}\n#include <opaque_fragment>` };
    expect(() => surfaceMaterial(WATER, torn, facts, 'flow').onBeforeCompile(twice as never, null as never)).toThrow(/tear01.*2 times/);
    expect(() => surfaceMaterial(WATER, bare, facts, 'flow').onBeforeCompile({ ...twice, uniforms: {} } as never, null as never)).not.toThrow();
  });

  it('cuts nothing at the lip, the row\'s number from `tearOverM` down, and nothing where a pixel is wider than two gaps; and reads the grain along the flow', () => {
    const tear = torn.surfaces.byName[WATER].tear!;
    const near = tear.tearM[1] / 10;
    expect(tearCut(tear, 0, near)).toBe(0);
    expect(tearCut(tear, tear.overM, near)).toBeCloseTo(tear.tear01, 12);
    expect(tearCut(tear, 10 * tear.overM, near)).toBeCloseTo(tear.tear01, 12);
    expect(tearCut(tear, tear.overM / 2, near)).toBeCloseTo(tear.tear01 / 2, 12);
    let last = -1;
    for (const down of [0, 0.25, 0.5, 0.75, 1]) {
      const cut = tearCut(tear, down * tear.overM, near);
      expect(cut).toBeGreaterThan(last);
      last = cut;
    }
    // Far water is whole: up to a pixel half as wide as a gap the cut stands, from a pixel twice as wide there is none.
    expect(tearCut(tear, tear.overM, 0.5 * tear.tearM[1])).toBeCloseTo(tear.tear01, 12);
    expect(tearCut(tear, tear.overM, tear.tearM[1])).toBeLessThan(tear.tear01);
    expect(tearCut(tear, tear.overM, tear.tearM[1])).toBeGreaterThan(0);
    expect(tearCut(tear, tear.overM, 2 * tear.tearM[1])).toBe(0);
    expect(tearCut(tear, tear.overM, 50 * tear.tearM[1])).toBe(0);
    // The grain of a gap: one gap's length down the fall is one step of it, one gap's width across the ground plan is one step; the height of the place and the flow's first number are not in it.
    const at = tearGrainPlace([1, 2, 3], [0.4, 5], tear.tearM);
    expect(tearGrainPlace([1, 2, 3], [0.4, 5 + tear.tearM[0]], tear.tearM)[1] - at[1]).toBeCloseTo(1, 12);
    expect(tearGrainPlace([1 + tear.tearM[1], 2, 3], [0.4, 5], tear.tearM)[0] - at[0]).toBeCloseTo(1, 12);
    expect(tearGrainPlace([1, 2, 3 + tear.tearM[1]], [0.4, 5], tear.tearM)[2] - at[2]).toBeCloseTo(1, 12);
    expect(tearGrainPlace([1, 99, 3], [7, 5], tear.tearM)).toEqual(at);
    expect(tornLines.torn).toContain('float sfTearGrain = sfFbm(vec3(sfP.x / uSfTear.z, vLookFlow.y / uSfTear.y, sfP.z / uSfTear.z) + 113.0);');
    expect(tornLines.torn).toContain('float sfTearCut = uSfTear.x * sfTearDown * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfTear.z));');
    expect(tornLines.torn).toContain(`smoothstep(0.0, ${TEAR_EDGE.toFixed(2)}, sfTearGrain - sfTearCut)`);
    expect(TEAR_EDGE).toBeGreaterThan(0);
  });
});
