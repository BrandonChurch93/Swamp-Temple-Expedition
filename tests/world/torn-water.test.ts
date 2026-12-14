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

// ---------------------------------------------------------------------------------------------------------------------
// How torn, by the maker (`_torn`, TORN_ATTRIBUTE of src/world/surfaces.ts; the lead's rulings DD3 and II2, the
// deputy's notes n4837 and n4843 of Dec 13, 2026: "The _FLOW sentence in src/world/surfaces.ts stays word for word and
// _FLOW keeps its one meaning everywhere. The 'how torn, 0 to 1' number gets its own name and its own sentence beside
// it, added lines only"; "a mesh without the name must draw byte for byte as before, and the added test must prove
// that"). Added below the cases above; no line above is changed.
// A stand-in: nothing here says how torn water reads; a fresh reader looks and scores.
// ---------------------------------------------------------------------------------------------------------------------
import { FLOW_ATTRIBUTE, TINT_ATTRIBUTE, TORN_ATTRIBUTE, layTornShare, tearCutShare, tornShareLines } from '../../src/world/surfaces.ts';
import { makeLook } from '../../src/world/index.ts';

/** A surface as the drawer is handed it after its mesh was asked for the maker's number (`has`), or was never asked (null). */
const asked = (look: typeof bare, name: string | null, grain: GrainFrom, tint: boolean, has: boolean | null) => {
  const m = surfaceMaterial(name, look, facts, grain, null, false, false, false, tint);
  const [was, defines] = [m.onBeforeCompile, m.defines];
  if (has !== null) layTornShare(m, has);
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader as never, null as never);
  return { ...shader, key: m.customProgramCacheKey(), material: m, untouched: m.onBeforeCompile === was && m.defines === defines };
};
const SHARE_TRACES = ['vLookTorn', TORN_ATTRIBUTE, tornShareLines.define];

describe('how torn, by the maker (`_torn`: one number a point beside the flow)', () => {
  it('has a name of its own, and the flow keeps its name and its two numbers', () => {
    expect(TORN_ATTRIBUTE).toBe('_torn');
    expect(FLOW_ATTRIBUTE).toBe('_flow');
    expect(TORN_ATTRIBUTE).not.toBe(FLOW_ATTRIBUTE);
    expect(tornShareLines.define).not.toBe(tornLines.define);
    // The tear's own lines are those of before the name stood: the way down the fall is read twice in them, the maker's number nowhere.
    for (const trace of SHARE_TRACES) expect(tornLines.torn.includes(trace) || tornLines.pars.includes(trace), trace).toBe(false);
    expect(tornLines.torn.split(tornShareLines.down)).toHaveLength(2);
    expect(tornLines.torn.split('vLookFlow.y')).toHaveLength(3);
  });

  it('draws a mesh without the number byte for byte as before the name stood: every surface of the look file, by every way its grain is found, torn or not; and a surface that is not torn the same on a mesh that carries the number', () => {
    for (const look of [bare, torn]) for (const name of [...surfaceNames(look), null]) for (const grain of GRAINS) for (const tint of name === WATER ? [false, true] : [false]) {
      const never = asked(look, name, grain, tint, null);
      // What the cases above prove of a surface, they prove of this one: it is the one they compile.
      expect(whole(never), `${name}, ${grain}`).toBe(whole(compiled(look, name, grain, tint)));
      const isTorn = look === torn && name === WATER && grain === 'flow';
      for (const has of isTorn ? [false] : [false, true]) {
        const told = asked(look, name, grain, tint, has);
        expect(whole(told), `${name}, ${grain}, ${has}`).toBe(whole(never));
        // Not one field of the material is set: the function the drawer calls and the defines are the very objects of before.
        expect(told.untouched, `${name}, ${grain}, ${has}`).toBe(true);
        for (const trace of SHARE_TRACES) expect(told.vertexShader.includes(trace) || told.fragmentShader.includes(trace) || Object.hasOwn(told.material.defines ?? {}, trace), `${name}, ${grain}, ${has}, ${trace}`).toBe(false);
      }
    }
  });

  it('on torn water whose mesh carries the number, lays one line of the tear otherwise, hands the number from the points to the pixels, and sets one define more; nothing else changes', () => {
    for (const tint of [false, true]) {
      const down = asked(torn, WATER, 'flow', tint, false);
      const by = asked(torn, WATER, 'flow', tint, true);
      expect(by.untouched).toBe(false);
      // The fragment's text: the one line otherwise, one varying more. Put back, it is the text of the tear by the way down the fall.
      expect(by.fragmentShader.split(tornShareLines.by)).toHaveLength(2);
      expect(by.fragmentShader.split(tornShareLines.down)).toHaveLength(1);
      expect(by.fragmentShader.split(tornShareLines.pars)).toHaveLength(2);
      expect(by.fragmentShader.replace(tornShareLines.pars, '').replace(tornShareLines.by, tornShareLines.down)).toBe(down.fragmentShader);
      // The gaps' grain is read down the flow as before; the tear's uniforms stand; the pixel is left out by the same line.
      expect(by.fragmentShader).toContain('float sfTearGrain = sfFbm(vec3(sfP.x / uSfTear.z, vLookFlow.y / uSfTear.y, sfP.z / uSfTear.z) + 113.0);');
      expect(by.fragmentShader).toContain('float sfTearCut = uSfTear.x * sfTearDown * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfTear.z));');
      expect(by.fragmentShader).toContain('if (sfTearGrain < sfTearCut) discard;');
      expect(by.fragmentShader.split('discard')).toHaveLength(down.fragmentShader.split('discard').length);
      // The vertex's text: the attribute and its varying declared once, handed on once. Taken out, it is the text of before.
      expect(by.vertexShader.split(tornShareLines.vertexPars)).toHaveLength(2);
      expect(by.vertexShader.split(tornShareLines.vertex)).toHaveLength(2);
      expect(by.vertexShader.replace(tornShareLines.vertexPars, '').replace(tornShareLines.vertex, '')).toBe(down.vertexShader);
      expect(tornShareLines.vertexPars).toContain(`attribute float ${TORN_ATTRIBUTE};`);
      expect(tornShareLines.vertex).toContain(`vLookTorn = ${TORN_ATTRIBUTE};`);
      // No uniform more, none less, none changed; the program's key the surface's own; one define more.
      expect(plain(by.uniforms)).toBe(plain(down.uniforms));
      expect(by.key).toBe(down.key);
      const { [tornShareLines.define]: _define, ...defines } = by.material.defines as Record<string, unknown>;
      expect(Object.hasOwn(by.material.defines ?? {}, tornShareLines.define)).toBe(true);
      expect(defines).toEqual(down.material.defines ?? {});
      expect([by.material.transparent, by.material.opacity, by.material.depthWrite, by.material.side, by.material.alphaTest]).toEqual([down.material.transparent, down.material.opacity, down.material.depthWrite, down.material.side, down.material.alphaTest]);
    }
    // The line laid: the number of the point, held in 0 to 1; no light, no air, no uniform.
    expect(tornShareLines.by).toBe('float sfTearDown = clamp(vLookTorn, 0.0, 1.0);');
    for (const word of ['uSf', 'uLook', 'vLookFlow', 'reflectedLight', 'gl_FragColor', 'discard']) expect(tornShareLines.by.includes(word), word).toBe(false);
  });

  it('is asked once for each mesh a material is worn by: the same answer again changes nothing, another answer is a loud failure, and a text that holds a place twice is one', () => {
    for (const first of [false, true]) {
      const m = surfaceMaterial(WATER, torn, facts, 'flow');
      layTornShare(m, first);
      const [was, defines] = [m.onBeforeCompile, m.defines];
      layTornShare(m, first);
      expect(m.onBeforeCompile).toBe(was);
      expect(m.defines).toBe(defines);
      expect(() => layTornShare(m, !first), String(first)).toThrow(/worn by a mesh that carries _torn and by a mesh that does not/);
      expect(m.onBeforeCompile).toBe(was);
      expect(m.defines).toBe(defines);
    }
    // A surface that is not torn may be worn by both: it reads neither.
    const dry = surfaceMaterial(WATER, bare, facts, 'flow');
    expect(() => { layTornShare(dry, true); layTornShare(dry, false); }).not.toThrow();
    // A vertex text that holds a place twice: laid nowhere.
    const m = surfaceMaterial(WATER, torn, facts, 'flow');
    layTornShare(m, true);
    const twice = { uniforms: {}, vertexShader: `${THREE.ShaderLib.standard.vertexShader}\n#include <project_vertex>`, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    expect(() => m.onBeforeCompile(twice as never, null as never)).toThrow(/_torn.*2 times/);
    // A text without the surface's body: the tear is not laid in it, and the number is not read.
    const none = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <opaque_fragment>' };
    expect(() => m.onBeforeCompile(none as never, null as never)).not.toThrow();
    for (const trace of SHARE_TRACES) expect(none.vertexShader.includes(trace) || none.fragmentShader.includes(trace), trace).toBe(false);
  });

  it('cuts by the number of the point: nothing at 0, the row\'s number at 1, in step between, held in 0 to 1, whatever the way down the fall; far water is whole as before', () => {
    const tear = torn.surfaces.byName[WATER].tear!;
    const near = tear.tearM[1] / 10;
    expect(tearCutShare(tear, 0, near)).toBe(0);
    expect(tearCutShare(tear, 1, near)).toBeCloseTo(tear.tear01, 12);
    expect(tearCutShare(tear, 0.5, near)).toBeCloseTo(tear.tear01 / 2, 12);
    expect(tearCutShare(tear, 0.25, near)).toBeCloseTo(tear.tear01 / 4, 12);
    expect(tearCutShare(tear, -3, near)).toBe(0);
    expect(tearCutShare(tear, 7, near)).toBeCloseTo(tear.tear01, 12);
    // Where the number is 1 the cut is the one of water `tearOverM` and more down its fall.
    expect(tearCutShare(tear, 1, near)).toBeCloseTo(tearCut(tear, tear.overM, near), 12);
    for (const pixel of [0.5, 1, 2, 50]) expect(tearCutShare(tear, 1, pixel * tear.tearM[1]), String(pixel)).toBeCloseTo(tearCut(tear, 10 * tear.overM, pixel * tear.tearM[1]), 12);
    expect(tearCutShare(tear, 1, 2 * tear.tearM[1])).toBe(0);
  });

  it('is asked by the dresser of a built model for every mesh: torn water without the number is dressed as before, with it by the number, and no other surface reads it', () => {
    const cfg = readRawConfig(root) as unknown as Record<string, unknown>;
    const layout = read(config.world.layout.path);
    const lookFile = read(config.look.file) as Raw;
    for (const [key, v] of Object.entries(TEAR)) { lookFile.surfaces.byName[WATER][key] = v; lookFile.surfaces.byName[WATER][`${key}Note`] = 'A number of the test.'; }
    const other = surfaceNames(torn).find((name) => name !== WATER) as string;
    const mesh = (name: string, torn01: boolean) => {
      const g = new THREE.BoxGeometry(1, 1, 1);
      const count = g.getAttribute('position').count;
      g.setAttribute(FLOW_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(2 * count), 2));
      g.setAttribute(TINT_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(count), 1));
      if (torn01) g.setAttribute(TORN_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(count), 1));
      return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name }));
    };
    const drawn = (m: THREE.Mesh) => {
      const material = m.material as THREE.MeshStandardMaterial;
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as never, null as never);
      return { ...shader, key: material.customProgramCacheKey(), defines: material.defines ?? {}, names: Object.keys(shader.uniforms).sort() };
    };
    const hook = makeLook({ config: cfg, layout, inventory: null, lookFile }, null);
    const [down, by, dry, dryWith] = [mesh(WATER, false), mesh(WATER, true), mesh(other, false), mesh(other, true)];
    for (const m of [down, by, dry, dryWith]) hook.dressModel(null, m);
    const [a, b, c, d] = [drawn(down), drawn(by), drawn(dry), drawn(dryWith)];
    // Torn water without the number: the tear by the way down the fall, no trace of the number.
    expect(a.fragmentShader.split(tornLines.torn)).toHaveLength(2);
    expect(Object.hasOwn(a.defines, tornLines.define)).toBe(true);
    for (const trace of SHARE_TRACES) expect(a.vertexShader.includes(trace) || a.fragmentShader.includes(trace) || Object.hasOwn(a.defines, trace), trace).toBe(false);
    // With the number: the same texts but for the one line, the varying and the attribute; the same uniforms and key; one define more.
    expect(b.fragmentShader.replace(tornShareLines.pars, '').replace(tornShareLines.by, tornShareLines.down)).toBe(a.fragmentShader);
    expect(b.fragmentShader).not.toBe(a.fragmentShader);
    expect(b.vertexShader.replace(tornShareLines.vertexPars, '').replace(tornShareLines.vertex, '')).toBe(a.vertexShader);
    expect(b.vertexShader).not.toBe(a.vertexShader);
    expect(b.names).toEqual(a.names);
    expect(b.key).toBe(a.key);
    const { [tornShareLines.define]: _define, ...defines } = b.defines as Record<string, unknown>;
    expect(Object.hasOwn(b.defines, tornShareLines.define)).toBe(true);
    expect(defines).toEqual(a.defines);
    // Another surface: the same with the number on its mesh as without.
    expect([d.vertexShader, d.fragmentShader, d.names, d.key, d.defines]).toEqual([c.vertexShader, c.fragmentShader, c.names, c.key, c.defines]);
    for (const trace of SHARE_TRACES) expect(d.vertexShader.includes(trace) || d.fragmentShader.includes(trace) || Object.hasOwn(d.defines, trace), trace).toBe(false);
    // One material of a file worn by a mesh with the number and by one without: the dresser fails loudly.
    const shared = new THREE.MeshStandardMaterial({ name: WATER });
    const [first, second] = [mesh(WATER, true), mesh(WATER, false)];
    first.material = shared;
    second.material = shared;
    expect(() => makeLook({ config: cfg, layout, inventory: null, lookFile }, null).dressModel(null, new THREE.Group().add(first, second))).toThrow(/carries _torn/);
  });

  it('stands in the torrents\' made files as the maker writes it: `_TORN` one number a point in 0 to 1, whole bodies and torn veils; `_FLOW` two numbers in metres, the second the way down the fall, never under 0', () => {
    const table = read('public/models/escape/made/models.json') as { parts: { part: string; file: string }[]; dressing: { part: string }[] };
    const row = table.parts.find((part) => part.part === table.dressing[0].part)!;
    for (const folder of ['public/models/escape/made', 'public/models/escape/made/rough']) {
      const bytes = readFileSync(resolve(root, folder, row.file));
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const jsonLength = view.getUint32(12, true);
      const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { meshes: { primitives: { attributes: Record<string, number> }[] }[]; accessors: { bufferView: number; componentType: number; count: number; type: string }[]; bufferViews: { byteOffset: number; byteLength: number }[]; materials: { name: string }[] };
      const bin = 20 + jsonLength + 8;
      expect(doc.meshes).toHaveLength(1);
      expect(doc.meshes[0].primitives).toHaveLength(1);
      expect(doc.materials.map((m) => m.name)).toEqual([WATER]);
      const attributes = doc.meshes[0].primitives[0].attributes;
      // The names the loader hands on as the look's (`_flow`, `_tint`, `_torn`).
      for (const name of [FLOW_ATTRIBUTE, TINT_ATTRIBUTE, TORN_ATTRIBUTE]) expect(Object.keys(attributes), name).toContain(name.toUpperCase());
      const floats = (name: string, type: string): Float32Array => {
        const accessor = doc.accessors[attributes[name]];
        expect([accessor.componentType, accessor.type], name).toEqual([5126, type]);
        const at = doc.bufferViews[accessor.bufferView];
        return new Float32Array(bytes.buffer.slice(bytes.byteOffset + bin + at.byteOffset, bytes.byteOffset + bin + at.byteOffset + at.byteLength));
      };
      const [tornOf, flow] = [floats('_TORN', 'SCALAR'), floats('_FLOW', 'VEC2')];
      const points = doc.accessors[attributes.POSITION].count;
      expect(tornOf).toHaveLength(points);
      expect(flow).toHaveLength(2 * points);
      let [least, most, whole01, torn01, leastDown, mostDown] = [Infinity, -Infinity, 0, 0, Infinity, -Infinity];
      for (let i = 0; i < points; i += 1) {
        least = Math.min(least, tornOf[i]);
        most = Math.max(most, tornOf[i]);
        if (tornOf[i] === 0) whole01 += 1;
        if (tornOf[i] > 0.5) torn01 += 1;
        leastDown = Math.min(leastDown, flow[2 * i + 1]);
        mostDown = Math.max(mostDown, flow[2 * i + 1]);
      }
      expect(least, folder).toBe(0);
      expect(most, folder).toBeLessThanOrEqual(1);
      // Whole water (the bodies) and torn water (the veils and the froth) both stand in the file.
      expect(whole01 / points, folder).toBeGreaterThan(0.1);
      expect(torn01 / points, folder).toBeGreaterThan(0.1);
      // The way down the fall in metres from the lip: from 0, and no longer than a fall from the hall's top and its run over the floor.
      expect(leastDown, folder).toBe(0);
      expect(mostDown, folder).toBeGreaterThan(1);
      expect(mostDown, folder).toBeLessThan(10);
    }
  });
});
