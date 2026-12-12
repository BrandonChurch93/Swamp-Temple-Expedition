// The pale middle of a surface's own glow (`glowCore01` under surfaces.byName of the look file; the helper's note
// n4404 of Dec 12, 2026, for the lantern's flame in the hands: "the flame's row draws one colour times one glow over
// the whole drop ... so the held flame is a flat shape where T-B's has a pale core and an orange rim"). One number a
// row may leave out: pale where the surface faces the eye, the row's colour at its edge. A row without the key is
// drawn by the lines, the uniforms and the program's key of before the key stood; a row with it gets two lines and
// one uniform more, and nothing else. Every case builds its looks from the file with the key taken out of every row
// and set by the case itself, so that it proves the same whatever a row of the file holds of it later.
// A stand-in: nothing here says how a flame reads; the helper looks and scores.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { glowCoreGlow, glowCoreLines, glowCoreOf, surfaceMaterial } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));

const KEY = 'glowCore01';
const FLAME = 'lantern-flame';
const STONE = 'causeway-paving';

type Raw = { surfaces: { byName: Record<string, Record<string, unknown>> } };
const rowsOf = (raw: Raw): [string, Record<string, unknown>][] => Object.entries(raw.surfaces.byName).filter(([, row]) => row !== null && typeof row === 'object' && !Array.isArray(row)) as [string, Record<string, unknown>][];

/** The look file with the key taken out of every row: the file of before the key stood. */
const bareRaw = (): Raw => {
  const raw = read(config.look.file) as Raw;
  for (const [, row] of rowsOf(raw)) { delete row[KEY]; delete row[`${KEY}Note`]; }
  return raw;
};
const lookOf = (rows: Record<string, number> = {}) => {
  const raw = bareRaw();
  for (const [name, core] of Object.entries(rows)) { raw.surfaces.byName[name][KEY] = core; raw.surfaces.byName[name][`${KEY}Note`] = 'A number of the test.'; }
  return readLook(raw, config.look.lightGroups, areaIds);
};
const bare = lookOf();
const CORE = 0.8;
const withCore = lookOf({ [FLAME]: CORE });

const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };
const compiled = (look: typeof bare, name: string) => {
  const m = surfaceMaterial(name, look, facts, 'attribute');
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader as never, null as never);
  return { ...shader, key: m.customProgramCacheKey(), material: m };
};
/** A text with one piece taken out of it: the piece must stand in it exactly once. */
const without = (text: string, piece: string): string => {
  expect(text.split(piece), piece.slice(0, 60)).toHaveLength(2);
  return text.replace(piece, '');
};
const plain = (uniforms: Record<string, { value: unknown }>): string => JSON.stringify(Object.keys(uniforms).sort().map((k) => [k, uniforms[k].value]));
const TRACES = ['uSfGlowCore', 'sfCoreFace', 'glowcore'];

describe('the pale middle of a surface\'s own glow', () => {
  it('is a key a row may leave out: read with its note where it stands, a share from 0 to 1, and no field of it without it', () => {
    for (const name of Object.keys(bare.surfaces.byName)) expect(Object.hasOwn(bare.surfaces.byName[name], KEY), name).toBe(false);
    expect(withCore.surfaces.byName[FLAME].glowCore01).toBe(CORE);
    for (const name of Object.keys(withCore.surfaces.byName)) if (name !== FLAME) expect(Object.hasOwn(withCore.surfaces.byName[name], KEY), name).toBe(false);
    // Every other number of every row is read as without the key.
    const { glowCore01: _core, ...rest } = withCore.surfaces.byName[FLAME];
    expect(rest).toEqual(bare.surfaces.byName[FLAME]);
    for (const wrong of [-0.1, 1.01, Number.NaN]) expect(() => lookOf({ [FLAME]: wrong }), String(wrong)).toThrow();
    const noNote = bareRaw();
    noNote.surfaces.byName[FLAME][KEY] = CORE;
    expect(() => readLook(noNote, config.look.lightGroups, areaIds)).toThrow(/glowCore01Note/);
    expect(glowCoreOf(bare, FLAME)).toBeNull();
    expect(glowCoreOf(withCore, FLAME)).toBe(CORE);
    expect(glowCoreOf(withCore, STONE)).toBeNull();
    expect(glowCoreOf(withCore, null)).toBeNull();
    expect(glowCoreOf(lookOf({ [FLAME]: 0 }), FLAME)).toBeNull();
  });

  it('leaves the shared flame of the lantern as it is: the look file\'s row lantern-flame holds no such key', () => {
    const raw = read(config.look.file) as Raw;
    expect(Object.hasOwn(raw.surfaces.byName[FLAME], KEY)).toBe(false);
    expect(raw.surfaces.byName[FLAME].glow as number).toBeGreaterThan(0);
  });

  it('without the key every surface is drawn by today\'s lines: no line, no uniform and no word of the key in any surface\'s shader', () => {
    for (const name of Object.keys(bare.surfaces.byName)) {
      const c = compiled(bare, name);
      for (const trace of TRACES) {
        expect(c.fragmentShader.includes(trace), `${name}: ${trace}`).toBe(false);
        expect(c.vertexShader.includes(trace), `${name}: ${trace}`).toBe(false);
        expect(c.key.includes(trace), `${name}: ${trace}`).toBe(false);
      }
      expect(Object.keys(c.uniforms), name).not.toContain('uSfGlowCore');
    }
    // A row that holds the key at 0 is drawn as a row without it, to the letter.
    const none = compiled(bare, FLAME);
    const zero = compiled(lookOf({ [FLAME]: 0 }), FLAME);
    expect(zero.fragmentShader).toBe(none.fragmentShader);
    expect(zero.vertexShader).toBe(none.vertexShader);
    expect(zero.key).toBe(none.key);
    expect(plain(zero.uniforms)).toBe(plain(none.uniforms));
    // And a surface beside the one with the key is drawn as before, to the letter.
    const beside = compiled(withCore, STONE);
    const stone = compiled(bare, STONE);
    expect(beside.fragmentShader).toBe(stone.fragmentShader);
    expect(beside.vertexShader).toBe(stone.vertexShader);
    expect(beside.key).toBe(stone.key);
    expect(plain(beside.uniforms)).toBe(plain(stone.uniforms));
  });

  it('with the key the surface gets two lines and one uniform more, and nothing else of it changes', () => {
    const none = compiled(bare, FLAME);
    const core = compiled(withCore, FLAME);
    // The two pieces taken out again, the shader is the one of before, to the letter.
    expect(without(without(core.fragmentShader, glowCoreLines.glow), glowCoreLines.pars)).toBe(none.fragmentShader);
    expect(core.vertexShader).toBe(none.vertexShader);
    expect(core.key).toBe(`${none.key}${glowCoreLines.key}`);
    expect(core.uniforms.uSfGlowCore.value).toBe(CORE);
    const { uSfGlowCore: _core, ...rest } = core.uniforms;
    expect(plain(rest)).toBe(plain(none.uniforms));
    // The lines stand right after the surface's own glow is read and before any light is counted.
    const at = core.fragmentShader.indexOf(glowCoreLines.glow);
    expect(core.fragmentShader.slice(0, at).endsWith('#include <emissivemap_fragment>')).toBe(true);
    expect(at).toBeLessThan(core.fragmentShader.indexOf('#include <lights_physical_fragment>'));
    // They change the surface's own glow alone: no light that falls on it, none that is thrown, no air and no water.
    const lines = glowCoreLines.glow.split('\n').filter((l) => l.trim().length > 0);
    expect(lines).toHaveLength(2);
    expect(lines[1].trim().startsWith('totalEmissiveRadiance = mix(totalEmissiveRadiance,')).toBe(true);
    for (const word of ['reflectedLight', 'diffuseColor', 'gl_FragColor', 'outgoingLight', 'Lights[', 'fog', 'uLook']) expect(glowCoreLines.glow.includes(word), word).toBe(false);
    // The row's colour and its glow stand as without the key.
    expect(core.material.emissive.toArray()).toEqual(none.material.emissive.toArray());
    expect(core.material.emissiveIntensity).toBe(none.material.emissiveIntensity);
  });

  it('gives the pale middle: pale where the surface faces the eye, the row\'s colour at its edge', () => {
    const row = withCore.surfaces.byName[FLAME];
    const glow: [number, number, number] = [row.colour[0] * row.glow, row.colour[1] * row.glow, row.colour[2] * row.glow];
    const top = Math.max(...glow);
    const spread = (c: readonly number[]) => Math.max(...c) - Math.min(...c);
    // The flame's own colour is not a grey: there is something to turn pale.
    expect(spread(glow)).toBeGreaterThan(0.3 * top);
    // At the edge, where the face turns away from the eye: the row's colour times its glow, to the letter.
    expect(glowCoreGlow(glow, CORE, 0)).toEqual(glow);
    // At the middle: every share stands nearer the strongest one by the key's share, and none is over it.
    const middle = glowCoreGlow(glow, CORE, 1);
    for (let i = 0; i < 3; i++) {
      expect(middle[i]).toBeCloseTo(glow[i] + (top - glow[i]) * CORE, 10);
      expect(middle[i]).toBeLessThanOrEqual(top + 1e-12);
      expect(middle[i]).toBeGreaterThanOrEqual(glow[i]);
    }
    expect(spread(middle)).toBeCloseTo(spread(glow) * (1 - CORE), 10);
    // With the key at 1 the middle is the pale of the strongest share in all three.
    expect(glowCoreGlow(glow, 1, 1)).toEqual([top, top, top]);
    // It goes on evenly from the edge to the middle, by the square of how far the face looks at the eye, and alike for a face seen from behind.
    let last = spread(glow) + 1e-9;
    for (const cos of [0, 0.25, 0.5, 0.75, 1]) {
      const here = glowCoreGlow(glow, CORE, cos);
      expect(spread(here)).toBeLessThan(last);
      expect(spread(here)).toBeCloseTo(spread(glow) * (1 - CORE * cos * cos), 10);
      expect(glowCoreGlow(glow, CORE, -cos)).toEqual(here);
      last = spread(here);
    }
    // The key at 0 leaves the glow as the row gives it wherever the face looks.
    expect(glowCoreGlow(glow, 0, 1)).toEqual(glow);
    // The shader's own line counts the same: the square of the face toward the eye, times the key, toward the strongest share.
    expect(glowCoreLines.glow).toContain('float sfCoreFace = abs(dot(nonPerturbedNormal, normalize(vViewPosition)));');
    expect(glowCoreLines.glow).toContain('vec3(max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b))), uSfGlowCore * sfCoreFace * sfCoreFace);');
  });

  // The cases below are added on the helper's note n4434 of Dec 12, 2026, when the key was set in a row for the first
  // time (the hands' own flame): the program's key stays the surface's own, and a text that is no whole shader of a
  // standard surface takes no line. The cases above stand as they were written.
  it('leaves the program\'s key the surface\'s own, and tells the program with the two lines apart by a define of the material', () => {
    const none = compiled(bare, FLAME);
    const core = compiled(withCore, FLAME);
    expect(glowCoreLines.key).toBe('');
    expect(core.key).toBe(none.key);
    for (const grain of ['attribute', 'tangent', 'up'] as const) {
      expect(surfaceMaterial(FLAME, withCore, facts, grain).customProgramCacheKey(), grain).toBe(surfaceMaterial(FLAME, bare, facts, grain).customProgramCacheKey());
    }
    // The define: on the surface with the key, and on no other; nothing else of the material's defines changes.
    const has = (m: THREE.Material) => Object.hasOwn(m.defines ?? {}, glowCoreLines.define);
    expect(glowCoreLines.define).toBe('LOOK_GLOW_CORE');
    expect(has(core.material)).toBe(true);
    expect(has(none.material)).toBe(false);
    expect(has(compiled(lookOf({ [FLAME]: 0 }), FLAME).material)).toBe(false);
    expect(has(compiled(withCore, STONE).material)).toBe(false);
    const { [glowCoreLines.define]: _define, ...rest } = core.material.defines as Record<string, unknown>;
    expect(rest).toEqual(none.material.defines);
    // three.js counts a material's defines into its own key of a program, name and value, beside the material's key:
    // two surfaces with one key and other defines are two programs. The lines of its source that do so stand.
    const programs = readFileSync(resolve(root, 'node_modules/three/src/renderers/webgl/WebGLPrograms.js'), 'utf8');
    expect(programs).toMatch(/function getProgramCacheKey\( parameters \) \{[\s\S]{0,400}for \( const name in parameters\.defines \) \{\s*array\.push\( name \);\s*array\.push\( parameters\.defines\[ name \] \);[\s\S]{0,400}array\.push\( parameters\.customProgramCacheKey \);/);
    expect(programs).toMatch(/defines: material\.defines,/);
  });

  it('takes no line and no uniform where the text is no whole shader of a standard surface, and fails loudly where light is counted and the glow is not read exactly once', () => {
    const lay = (look: typeof bare, fragmentShader: string) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader };
      surfaceMaterial(FLAME, look, facts, 'attribute').onBeforeCompile(shader as never, null as never);
      return shader;
    };
    // The short texts that the cases of other terms compile: neither the place where the glow is read nor the one where light is counted.
    for (const short of ['#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>', '#include <common>\n#include <normal_fragment_maps>\n#include <lights_fragment_end>\n#include <opaque_fragment>']) {
      const got = lay(withCore, short);
      const none = lay(bare, short);
      expect(got.fragmentShader).toBe(none.fragmentShader);
      expect(got.vertexShader).toBe(none.vertexShader);
      expect(plain(got.uniforms)).toBe(plain(none.uniforms));
      for (const trace of TRACES) expect(got.fragmentShader.includes(trace), trace).toBe(false);
    }
    // The whole shader of three.js holds each place once, the glow read before light is counted: there the lines are laid.
    const whole = THREE.ShaderLib.standard.fragmentShader;
    for (const place of ['#include <common>', '#include <emissivemap_fragment>', '#include <lights_physical_fragment>']) expect(whole.split(place), place).toHaveLength(2);
    expect(whole.indexOf('#include <emissivemap_fragment>')).toBeLessThan(whole.indexOf('#include <lights_physical_fragment>'));
    expect(lay(withCore, whole).uniforms.uSfGlowCore.value).toBe(CORE);
    // Light counted and the glow not read, the glow read twice, or no place for the uniform: a loud failure, and no line laid.
    const short = '#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>';
    expect(() => lay(withCore, `${short}\n#include <lights_physical_fragment>`)).toThrow(/glowCore01.*#include <emissivemap_fragment>" 0 times/);
    expect(() => lay(withCore, `${short}\n#include <emissivemap_fragment>\n#include <emissivemap_fragment>`)).toThrow(/glowCore01.*#include <emissivemap_fragment>" 2 times/);
    expect(() => lay(withCore, '#include <normal_fragment_maps>\n#include <emissivemap_fragment>\n#include <lights_physical_fragment>')).toThrow(/glowCore01.*#include <common>" 0 times/);
    // Without the key the same texts are compiled in silence, as before the key stood.
    expect(() => lay(bare, `${short}\n#include <lights_physical_fragment>`)).not.toThrow();
  });

  it('lays the two lines for every row of the look file as it stands that holds the key over 0, in the whole shader and in every way the grain is found, under the surface\'s own key', () => {
    const real = readLook(read(config.look.file), config.look.lightGroups, areaIds);
    for (const name of Object.keys(real.surfaces.byName)) {
      const core = glowCoreOf(real, name);
      const got = compiled(real, name);
      const none = compiled(bare, name);
      expect(got.key, name).toBe(none.key);
      expect(got.vertexShader, name).toBe(none.vertexShader);
      if (core === null) {
        expect(got.fragmentShader, name).toBe(none.fragmentShader);
        expect(plain(got.uniforms), name).toBe(plain(none.uniforms));
        continue;
      }
      expect(got.uniforms.uSfGlowCore.value, name).toBe(core);
      expect(without(without(got.fragmentShader, glowCoreLines.glow), glowCoreLines.pars), name).toBe(none.fragmentShader);
      for (const grain of ['attribute', 'tangent', 'up'] as const) {
        const m = surfaceMaterial(name, real, facts, grain);
        const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
        m.onBeforeCompile(shader as never, null as never);
        expect(shader.uniforms.uSfGlowCore.value, `${name} ${grain}`).toBe(core);
        expect(m.customProgramCacheKey(), `${name} ${grain}`).toBe(surfaceMaterial(name, bare, facts, grain).customProgramCacheKey());
      }
    }
  });

  // Added on the lead's word on ASK 73 (the helper's note n4455, point 1, of Dec 12, 2026): the narrowed failure
  // stands if cases hold that three's text for a physical surface takes the two lines, and that a text with neither
  // place comes back as it came. The cases above stand as they were written.
  it('lays the two lines in the text three.js hands a surface of the world: its shader for a physical surface, and no other text', () => {
    // A surface of the world is a standard material, and three.js draws that kind by its shader named "physical":
    // the lines of its source that say so stand.
    const core = compiled(withCore, FLAME);
    expect(core.material).toBeInstanceOf(THREE.MeshStandardMaterial);
    expect(core.material.type).toBe('MeshStandardMaterial');
    const programs = readFileSync(resolve(root, 'node_modules/three/src/renderers/webgl/WebGLPrograms.js'), 'utf8');
    expect(programs).toMatch(/MeshStandardMaterial: 'physical',/);
    expect(programs).toMatch(/const shaderID = shaderIDs\[ material\.type \];/);
    expect(programs).toMatch(/const shader = ShaderLib\[ shaderID \];\s*vertexShader = shader\.vertexShader;\s*fragmentShader = shader\.fragmentShader;/);
    // That shader's text is the one the cases above compile, and it takes each of the two pieces exactly once.
    const physical = THREE.ShaderLib.physical.fragmentShader;
    expect(physical).toBe(THREE.ShaderChunk.meshphysical_frag);
    expect(THREE.ShaderLib.standard.fragmentShader).toBe(physical);
    const m = surfaceMaterial(FLAME, withCore, facts, 'attribute');
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: physical };
    m.onBeforeCompile(shader as never, null as never);
    expect(shader.fragmentShader.split(glowCoreLines.glow)).toHaveLength(2);
    expect(shader.fragmentShader.split(glowCoreLines.pars)).toHaveLength(2);
    expect(shader.uniforms.uSfGlowCore.value).toBe(CORE);
    expect(shader.fragmentShader).toBe(core.fragmentShader);
  });

  it('hands a text with neither place back as the surface without the key has it, letter for letter, whatever the row holds', () => {
    // Neither the place where the glow is read nor the one where light is counted: no text that three.js hands a
    // surface of the world is such a one (the case above); the short texts of the cases of other terms are.
    const texts = [
      '#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>',
      '#include <common>\n#include <normal_fragment_maps>\n#include <lights_fragment_end>\n#include <opaque_fragment>',
      '#include <common>\n#include <normal_fragment_maps>',
    ];
    for (const text of texts) {
      for (const place of ['#include <emissivemap_fragment>', '#include <lights_physical_fragment>']) expect(text.includes(place), place).toBe(false);
      for (const core01 of [0.12, CORE, 1]) {
        for (const grain of ['attribute', 'tangent', 'up'] as const) {
          const lay = (look: typeof bare) => {
            const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: text };
            surfaceMaterial(FLAME, look, facts, grain).onBeforeCompile(shader as never, null as never);
            return shader;
          };
          const got = lay(lookOf({ [FLAME]: core01 }));
          const none = lay(bare);
          expect(got.fragmentShader, `${core01} ${grain}`).toBe(none.fragmentShader);
          expect(got.vertexShader, `${core01} ${grain}`).toBe(none.vertexShader);
          expect(plain(got.uniforms), `${core01} ${grain}`).toBe(plain(none.uniforms));
          expect(Object.hasOwn(got.uniforms, 'uSfGlowCore'), `${core01} ${grain}`).toBe(false);
          for (const trace of TRACES) expect(got.fragmentShader.includes(trace), trace).toBe(false);
        }
      }
    }
  });
});
