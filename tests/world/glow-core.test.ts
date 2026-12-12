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
});
