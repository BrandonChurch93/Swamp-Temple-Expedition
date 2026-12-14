// The glass of a lamp and the edge of a flame's glow (the deputy's note n4848 of Dec 13, 2026, on a blind reader's
// line of the hands' view: "lantern flame a small flat cream teardrop with a hard dark outline and no glow, globe
// almost invisible (no smoke stain, crack or reflections)"). Keys a row of surfaces.byName may leave out:
//   the soot on a lamp's glass (`soot01`, `sootM`, `sootRagM`, `sootColour`), the light it mirrors drawn whole
//   (`clearMirror01`), the glow round the flame behind it (`lampHalo`, `lampHaloM`, `lampHaloUp`, `lampHaloUpM`);
//   the share of its own glow a surface keeps at its edge (`glowEdge01`).
// A row without them is drawn by the lines, the uniforms and the program's key of before the keys stood; a row with
// them gets its lines and its uniforms more, and nothing else. Every case builds its looks from the file with the
// keys taken out of every row and set by the case itself, so that it proves the same whatever a row holds later.
// A stand-in: nothing here says how a lamp reads; the helper looks and scores.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { glowCoreLines, glowEdgeLines, glowEdgeOf, glowEdgeShare, lampGlassDrawn, lampGlassLines, lampGlassOf, surfaceMaterial } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));

const SOOT = ['soot01', 'sootM', 'sootRagM', 'sootColour'] as const;
const HALO = ['lampHalo', 'lampHaloM', 'lampHaloUp', 'lampHaloUpM'] as const;
const KEYS = [...SOOT, 'clearMirror01', ...HALO, 'glowEdge01'] as const;
const GLASS = 'lantern-glass';
const FLAME = 'lantern-flame';
const STONE = 'causeway-paving';

type Row = Record<string, unknown>;
type Raw = { surfaces: { byName: Record<string, Row> } };
const rowsOf = (raw: Raw): [string, Row][] => Object.entries(raw.surfaces.byName).filter(([, row]) => row !== null && typeof row === 'object' && !Array.isArray(row)) as [string, Row][];

/** The look file with the keys taken out of every row: the file of before the keys stood. */
const bareRaw = (): Raw => {
  const raw = read(config.look.file) as Raw;
  for (const [, row] of rowsOf(raw)) for (const key of KEYS) { delete row[key]; delete row[`${key}Note`]; }
  return raw;
};
const rawWith = (rows: Record<string, Row> = {}): Raw => {
  const raw = bareRaw();
  for (const [name, keys] of Object.entries(rows)) for (const [key, value] of Object.entries(keys)) { raw.surfaces.byName[name][key] = value; raw.surfaces.byName[name][`${key}Note`] = 'A number of the test.'; }
  return raw;
};
const lookOf = (rows: Record<string, Row> = {}) => readLook(rawWith(rows), config.look.lightGroups, areaIds);
const bare = lookOf();

const SOOT_ROW = { soot01: 0.8, sootM: [-0.17, -0.13], sootRagM: 0.02, sootColour: [0.3, 0.3, 0.3] };
const HALO_ROW = { lampHalo: 0.03, lampHaloM: [0.013, 0.12], lampHaloUp: 0.006, lampHaloUpM: [0.004, 0.06] };
const WHOLE = { ...SOOT_ROW, clearMirror01: 0.5, ...HALO_ROW };
const withGlass = lookOf({ [GLASS]: WHOLE });
const EDGE = 0.4;
const withEdge = lookOf({ [FLAME]: { glowEdge01: EDGE } });

const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };
const compiled = (look: typeof bare, name: string, grain: 'attribute' | 'tangent' | 'up' = 'attribute') => {
  const m = surfaceMaterial(name, look, facts, grain);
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
const GLASS_UNIFORMS = ['uSfSoot', 'uSfSootColour', 'uSfLampHalo', 'uSfLampHaloUp'];
const TRACES = [...GLASS_UNIFORMS, 'uSfGlowEdge', 'sfGlass', 'sfEdgeFace', 'LOOK_LAMP_GLASS', 'LOOK_GLOW_EDGE'];
const SHORT = ['#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>', '#include <common>\n#include <normal_fragment_maps>\n#include <lights_fragment_end>\n#include <opaque_fragment>', '#include <common>\n#include <normal_fragment_maps>'];
const lay = (look: typeof bare, name: string, fragmentShader: string) => {
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader };
  surfaceMaterial(name, look, facts, 'attribute').onBeforeCompile(shader as never, null as never);
  return shader;
};

describe('the keys of a lamp\'s glass and of a glow\'s edge, as the look reads them', () => {
  it('are keys a row may leave out: no field of them without them, each read with its note, a set whole or not at all', () => {
    for (const name of Object.keys(bare.surfaces.byName)) for (const key of KEYS) expect(Object.hasOwn(bare.surfaces.byName[name], key), `${name} ${key}`).toBe(false);
    const row = withGlass.surfaces.byName[GLASS];
    expect(row.soot01).toBe(0.8);
    expect(row.sootM).toEqual([-0.17, -0.13]);
    expect(row.sootRagM).toBe(0.02);
    expect(row.sootColour).toEqual([0.3, 0.3, 0.3]);
    expect(row.clearMirror01).toBe(0.5);
    expect(row.lampHalo).toBe(0.03);
    expect(row.lampHaloM).toEqual([0.013, 0.12]);
    expect(row.lampHaloUp).toBe(0.006);
    expect(row.lampHaloUpM).toEqual([0.004, 0.06]);
    expect(withEdge.surfaces.byName[FLAME].glowEdge01).toBe(EDGE);
    // Nothing else of the row moves, and no other row takes a field.
    const rest = Object.fromEntries(Object.entries(row).filter(([key]) => !(KEYS as readonly string[]).includes(key)));
    expect(rest).toEqual(bare.surfaces.byName[GLASS]);
    for (const name of Object.keys(withGlass.surfaces.byName)) if (name !== GLASS) expect(withGlass.surfaces.byName[name], name).toEqual(bare.surfaces.byName[name]);
    // A set stands whole or not at all.
    for (const set of [SOOT, HALO]) {
      for (const left of set) {
        const keys = Object.fromEntries(Object.entries(WHOLE).filter(([key]) => key !== left));
        expect(() => lookOf({ [GLASS]: keys }), left).toThrow(/stand together or not at all/);
      }
    }
    // Each number in its bounds.
    const wrong: [string, unknown][] = [['soot01', -0.1], ['soot01', 1.01], ['sootM', [-0.13, -0.17]], ['sootM', [-0.13, -0.13]], ['sootRagM', -0.01], ['clearMirror01', -0.1], ['clearMirror01', 1.2], ['lampHalo', 0], ['lampHalo', -1], ['lampHaloM', [0, 0.1]], ['lampHaloM', [0.01, 0]], ['lampHaloUp', -0.1], ['lampHaloUpM', [0.004, 0]]];
    for (const [key, value] of wrong) expect(() => lookOf({ [GLASS]: { ...WHOLE, [key]: value } }), `${key} ${JSON.stringify(value)}`).toThrow();
    for (const value of [-0.1, 1.01, Number.NaN]) expect(() => lookOf({ [FLAME]: { glowEdge01: value } }), String(value)).toThrow();
    // Each with its note.
    for (const key of [...Object.keys(WHOLE)]) {
      const raw = rawWith({ [GLASS]: WHOLE });
      delete raw.surfaces.byName[GLASS][`${key}Note`];
      expect(() => readLook(raw, config.look.lightGroups, areaIds), key).toThrow(new RegExp(`${key}Note`));
    }
    const noNote = rawWith({ [FLAME]: { glowEdge01: EDGE } });
    delete noNote.surfaces.byName[FLAME].glowEdge01Note;
    expect(() => readLook(noNote, config.look.lightGroups, areaIds)).toThrow(/glowEdge01Note/);
  });

  it('give nothing to a row without them, and nothing where a row holds them at nothing', () => {
    expect(lampGlassOf(bare, GLASS)).toBeNull();
    expect(lampGlassOf(withGlass, STONE)).toBeNull();
    expect(lampGlassOf(withGlass, null)).toBeNull();
    expect(lampGlassOf(lookOf({ [GLASS]: { ...SOOT_ROW, soot01: 0 } }), GLASS)).toBeNull();
    expect(lampGlassOf(lookOf({ [GLASS]: { clearMirror01: 0 } }), GLASS)).toBeNull();
    expect(lampGlassOf(withGlass, GLASS)).toEqual({ soot: { soot01: 0.8, fromM: -0.17, toM: -0.13, ragM: 0.02, colour: [0.3, 0.3, 0.3] }, mirror01: 0.5, halo: { halo: 0.03, aboutM: 0.013, reachM: 0.12, up: 0.006, upHalfM: 0.004, upHighM: 0.06 } });
    expect(lampGlassOf(lookOf({ [GLASS]: SOOT_ROW }), GLASS)).toEqual({ soot: { soot01: 0.8, fromM: -0.17, toM: -0.13, ragM: 0.02, colour: [0.3, 0.3, 0.3] }, mirror01: 0, halo: null });
    expect(lampGlassOf(lookOf({ [GLASS]: HALO_ROW }), GLASS)?.soot).toBeNull();
    expect(glowEdgeOf(bare, FLAME)).toBeNull();
    expect(glowEdgeOf(withEdge, FLAME)).toBe(EDGE);
    expect(glowEdgeOf(withEdge, STONE)).toBeNull();
    expect(glowEdgeOf(withEdge, null)).toBeNull();
    expect(glowEdgeOf(lookOf({ [FLAME]: { glowEdge01: 1 } }), FLAME)).toBeNull();
  });
});

describe('the lines of a lamp\'s glass and of a glow\'s edge in a surface\'s shader', () => {
  it('without the keys every surface is drawn by the lines of before: no line, no uniform, no define and no word of them', () => {
    for (const name of Object.keys(bare.surfaces.byName)) {
      const c = compiled(bare, name);
      for (const trace of TRACES) {
        expect(c.fragmentShader.includes(trace), `${name}: ${trace}`).toBe(false);
        expect(c.vertexShader.includes(trace), `${name}: ${trace}`).toBe(false);
        expect(c.key.includes(trace), `${name}: ${trace}`).toBe(false);
      }
      for (const uniform of [...GLASS_UNIFORMS, 'uSfGlowEdge']) expect(Object.keys(c.uniforms), name).not.toContain(uniform);
      const defines = (c.material.defines ?? {}) as Record<string, unknown>;
      expect(Object.hasOwn(defines, lampGlassLines.define), name).toBe(false);
      expect(Object.hasOwn(defines, glowEdgeLines.define), name).toBe(false);
    }
    // A row that holds the keys at nothing is such a surface too.
    for (const [name, keys] of [[GLASS, { ...SOOT_ROW, soot01: 0 }], [GLASS, { clearMirror01: 0 }], [FLAME, { glowEdge01: 1 }]] as const) {
      const none = compiled(bare, name);
      const zero = compiled(lookOf({ [name]: keys }), name);
      expect(zero.fragmentShader).toBe(none.fragmentShader);
      expect(zero.vertexShader).toBe(none.vertexShader);
      expect(zero.key).toBe(none.key);
      expect(plain(zero.uniforms)).toBe(plain(none.uniforms));
      expect(zero.material.defines).toEqual(none.material.defines);
    }
    // A surface beside one that holds the keys is as before.
    for (const look of [withGlass, withEdge]) {
      const beside = compiled(look, STONE);
      const stone = compiled(bare, STONE);
      expect(beside.fragmentShader).toBe(stone.fragmentShader);
      expect(beside.vertexShader).toBe(stone.vertexShader);
      expect(beside.key).toBe(stone.key);
      expect(plain(beside.uniforms)).toBe(plain(stone.uniforms));
    }
  });

  it('with the keys of the glass the surface gets the glass\'s lines and four uniforms more, under its own key, and nothing else of it changes', () => {
    for (const grain of ['attribute', 'tangent', 'up'] as const) {
      const none = compiled(bare, GLASS, grain);
      const got = compiled(withGlass, GLASS, grain);
      expect(without(without(got.fragmentShader, lampGlassLines.glass), lampGlassLines.pars), grain).toBe(none.fragmentShader);
      expect(got.vertexShader, grain).toBe(none.vertexShader);
      expect(got.key, grain).toBe(none.key);
      expect((got.uniforms.uSfSoot.value as THREE.Vector4).toArray()).toEqual([-0.17, -0.13, 0.8, 0.02]);
      expect((got.uniforms.uSfSootColour.value as THREE.Vector4).toArray()).toEqual([0.3, 0.3, 0.3, 0.5]);
      expect((got.uniforms.uSfLampHalo.value as THREE.Vector3).toArray()).toEqual([0.03, 0.013, 0.12]);
      expect((got.uniforms.uSfLampHaloUp.value as THREE.Vector3).toArray()).toEqual([0.006, 0.004, 0.06]);
      const rest = Object.fromEntries(Object.entries(got.uniforms).filter(([key]) => !GLASS_UNIFORMS.includes(key)));
      expect(plain(rest), grain).toBe(plain(none.uniforms));
      const { [lampGlassLines.define]: _define, ...defines } = got.material.defines as Record<string, unknown>;
      expect(defines).toEqual(none.material.defines ?? {});
      // The lines stand after the surface's whole colour is written and right before it is handed on.
      const at = got.fragmentShader.indexOf(lampGlassLines.glass);
      expect(got.fragmentShader.slice(at + lampGlassLines.glass.length).startsWith('#include <tonemapping_fragment>')).toBe(true);
      expect(at).toBeGreaterThan(got.fragmentShader.indexOf('#include <opaque_fragment>'));
      // What the material itself says of the surface is as before: as clear, as rough, no glow of its own.
      expect(got.material.opacity).toBe(none.material.opacity);
      expect(got.material.transparent).toBe(none.material.transparent);
      expect(got.material.depthWrite).toBe(none.material.depthWrite);
      expect(got.material.emissiveIntensity).toBe(none.material.emissiveIntensity);
    }
    // A set left out stands at nothing in the uniforms.
    const soot = compiled(lookOf({ [GLASS]: SOOT_ROW }), GLASS);
    expect((soot.uniforms.uSfLampHalo.value as THREE.Vector3).x).toBe(0);
    expect((soot.uniforms.uSfSootColour.value as THREE.Vector4).w).toBe(0);
    const halo = compiled(lookOf({ [GLASS]: HALO_ROW }), GLASS);
    expect((halo.uniforms.uSfSoot.value as THREE.Vector4).z).toBe(0);
    // The lines read light only where the look is on and no plain picture is drawn, and they throw none: no light's sum is written.
    expect(lampGlassLines.glass).toContain('if (uSfOn > 0.5 && uLookPlain < 0.5) {');
    for (const word of ['reflectedLight.directDiffuse +=', 'reflectedLight.directSpecular +=', 'reflectedLight.indirectDiffuse +=', 'reflectedLight.indirectSpecular +=', 'totalEmissiveRadiance', 'fog']) expect(lampGlassLines.glass.includes(word), word).toBe(false);
    // The glow reads the point lights alone, and only one that stands near the surface.
    expect(lampGlassLines.glass).toContain('#if NUM_POINT_LIGHTS > 0');
    expect(lampGlassLines.glass).toContain('float sfGlassNear = 1.0 - smoothstep(0.6 * uSfLampHalo.z, uSfLampHalo.z, length(sfGlassLamp + vViewPosition));');
    expect(lampGlassLines.glass).toContain('sfGlassAdds += pointLights[sfG].color * (sfGlassGlow * sfGlassNear);');
  });

  it('with the key of the edge the surface gets two lines and one uniform more, under its own key, before the pale middle\'s lines where a row holds both', () => {
    const none = compiled(bare, FLAME);
    const got = compiled(withEdge, FLAME);
    expect(without(without(got.fragmentShader, glowEdgeLines.glow), glowEdgeLines.pars)).toBe(none.fragmentShader);
    expect(got.vertexShader).toBe(none.vertexShader);
    expect(got.key).toBe(none.key);
    expect(got.uniforms.uSfGlowEdge.value).toBe(EDGE);
    const { uSfGlowEdge: _edge, ...rest } = got.uniforms;
    expect(plain(rest)).toBe(plain(none.uniforms));
    const at = got.fragmentShader.indexOf(glowEdgeLines.glow);
    expect(got.fragmentShader.slice(0, at).endsWith('#include <emissivemap_fragment>')).toBe(true);
    expect(at).toBeLessThan(got.fragmentShader.indexOf('#include <lights_physical_fragment>'));
    for (const word of ['reflectedLight', 'diffuseColor', 'gl_FragColor', 'outgoingLight', 'Lights[', 'fog', 'uLook']) expect(glowEdgeLines.glow.includes(word), word).toBe(false);
    expect(got.material.emissive.toArray()).toEqual(none.material.emissive.toArray());
    expect(got.material.emissiveIntensity).toBe(none.material.emissiveIntensity);
    // With the pale middle: both pieces once each, the edge's first; the middle's own lines and uniform as they are without the edge.
    const raw = rawWith({ [FLAME]: { glowEdge01: EDGE } });
    raw.surfaces.byName[FLAME].glowCore01 = 0.5;
    raw.surfaces.byName[FLAME].glowCore01Note = 'A number of the test.';
    const both = readLook(raw, config.look.lightGroups, areaIds);
    const two = compiled(both, FLAME);
    expect(two.fragmentShader.split(glowEdgeLines.glow)).toHaveLength(2);
    expect(two.fragmentShader.split(glowCoreLines.glow)).toHaveLength(2);
    expect(two.fragmentShader.indexOf(glowEdgeLines.glow)).toBeLessThan(two.fragmentShader.indexOf(glowCoreLines.glow));
    expect(two.uniforms.uSfGlowCore.value).toBe(0.5);
    expect(two.uniforms.uSfGlowEdge.value).toBe(EDGE);
  });

  it('take no line and no uniform where the text is no whole shader of a standard surface, and fail loudly where light is counted and a place is not held exactly once', () => {
    for (const short of SHORT) {
      for (const [look, name] of [[withGlass, GLASS], [withEdge, FLAME]] as const) {
        const got = lay(look, name, short);
        const none = lay(bare, name, short);
        expect(got.fragmentShader).toBe(none.fragmentShader);
        expect(got.vertexShader).toBe(none.vertexShader);
        expect(plain(got.uniforms)).toBe(plain(none.uniforms));
        for (const trace of TRACES) expect(got.fragmentShader.includes(trace), trace).toBe(false);
      }
    }
    // The whole shader of three.js holds each place once, the colour written before it is handed on.
    const whole = THREE.ShaderLib.standard.fragmentShader;
    expect(whole).toBe(THREE.ShaderLib.physical.fragmentShader);
    for (const place of ['#include <common>', '#include <emissivemap_fragment>', '#include <lights_physical_fragment>', '#include <opaque_fragment>', '#include <tonemapping_fragment>']) expect(whole.split(place), place).toHaveLength(2);
    expect(whole.indexOf('#include <opaque_fragment>')).toBeLessThan(whole.indexOf('#include <tonemapping_fragment>'));
    expect(lay(withGlass, GLASS, whole).fragmentShader.split(lampGlassLines.glass)).toHaveLength(2);
    expect(lay(withEdge, FLAME, whole).fragmentShader.split(glowEdgeLines.glow)).toHaveLength(2);
    const short = SHORT[0];
    expect(() => lay(withGlass, GLASS, `${short}\n#include <lights_physical_fragment>`)).toThrow(/glass of a lamp.*#include <tonemapping_fragment>" 0 times/);
    expect(() => lay(withGlass, GLASS, `${short}\n#include <tonemapping_fragment>\n#include <tonemapping_fragment>`)).toThrow(/glass of a lamp.*#include <tonemapping_fragment>" 2 times/);
    expect(() => lay(withGlass, GLASS, '#include <normal_fragment_maps>\n#include <lights_physical_fragment>\n#include <tonemapping_fragment>')).toThrow(/glass of a lamp.*#include <common>" 0 times/);
    expect(() => lay(withEdge, FLAME, `${short}\n#include <lights_physical_fragment>`)).toThrow(/glowEdge01.*#include <emissivemap_fragment>" 0 times/);
    expect(() => lay(withEdge, FLAME, `${short}\n#include <emissivemap_fragment>\n#include <emissivemap_fragment>`)).toThrow(/glowEdge01.*#include <emissivemap_fragment>" 2 times/);
    expect(() => lay(bare, GLASS, `${short}\n#include <lights_physical_fragment>`)).not.toThrow();
    expect(() => lay(bare, FLAME, `${short}\n#include <lights_physical_fragment>`)).not.toThrow();
  });
});

describe('what a lamp\'s glass and a glow\'s edge hand on, as their lines count it', () => {
  const colour = [0.5, 0.4, 0.3] as const;
  const mirror = [0.2, 0.2, 0.1] as const;
  const none = [0, 0, 0] as const;
  const one = [1, 1, 1] as const;
  const adds = (drawn: { colour: [number, number, number]; close: number }) => drawn.colour.map((c) => c * drawn.close);

  it('the glass with every set at nothing is the surface as it was drawn', () => {
    const drawn = lampGlassDrawn(colour, 0.15, mirror, 0, 0, one, none);
    expect(drawn.close).toBe(0.15);
    for (let i = 0; i < 3; i++) expect(drawn.colour[i]).toBeCloseTo(colour[i], 12);
  });

  it('the soot closes the glass and darkens it, and gives no light', () => {
    const soot = [0.3, 0.3, 0.3] as const;
    let last = 0.15;
    for (const share of [0.2, 0.5, 0.8, 1]) {
      const drawn = lampGlassDrawn(colour, 0.15, none, 0, share, soot, none);
      expect(drawn.close).toBeCloseTo(0.15 + 0.85 * share, 12);
      expect(drawn.close).toBeGreaterThan(last);
      last = drawn.close;
      // What it adds never stands over the glass's own lit colour: soot is lit, it does not shine.
      for (let i = 0; i < 3; i++) expect(adds(drawn)[i]).toBeLessThanOrEqual(colour[i] + 1e-12);
    }
    const whole = lampGlassDrawn(colour, 0.15, none, 0, 1, soot, none);
    expect(whole.close).toBe(1);
    for (let i = 0; i < 3; i++) expect(whole.colour[i]).toBeCloseTo(colour[i] * soot[i], 12);
    // Under no light the soot is black, and nothing comes through it.
    expect(lampGlassDrawn(none, 0.15, none, 1, 1, soot, none)).toEqual({ colour: [0, 0, 0], close: 1 });
  });

  it('the mirrored light is drawn whole by its share, and closes nothing', () => {
    const thin = lampGlassDrawn(colour, 0.15, mirror, 0, 0, one, none);
    const half = lampGlassDrawn(colour, 0.15, mirror, 0.5, 0, one, none);
    const whole = lampGlassDrawn(colour, 0.15, mirror, 1, 0, one, none);
    for (const drawn of [thin, half, whole]) expect(drawn.close).toBe(0.15);
    for (let i = 0; i < 3; i++) {
      const body = (colour[i] - mirror[i]) * 0.15;
      expect(adds(thin)[i]).toBeCloseTo(body + mirror[i] * 0.15, 12);
      expect(adds(half)[i]).toBeCloseTo(body + mirror[i] * 0.575, 12);
      expect(adds(whole)[i]).toBeCloseTo(body + mirror[i], 12);
    }
  });

  it('the glow is added over what comes through, in full, and closes nothing', () => {
    const glow = [0.24, 0.144, 0.072] as const;
    const dark = lampGlassDrawn(colour, 0.15, mirror, 0, 0, one, none);
    const lit = lampGlassDrawn(colour, 0.15, mirror, 0, 0, one, glow);
    expect(lit.close).toBe(dark.close);
    for (let i = 0; i < 3; i++) expect(adds(lit)[i] - adds(dark)[i]).toBeCloseTo(glow[i], 12);
  });

  it('the edge keeps its share of the glow, and the middle the whole of it', () => {
    expect(glowEdgeShare(EDGE, 0)).toBe(EDGE);
    expect(glowEdgeShare(EDGE, 1)).toBe(1);
    expect(glowEdgeShare(1, 0.3)).toBe(1);
    let last = EDGE;
    for (const cos of [0.2, 0.4, 0.6, 0.8, 1]) {
      const here = glowEdgeShare(EDGE, cos);
      expect(here).toBeGreaterThan(last);
      expect(here).toBeCloseTo(EDGE + (1 - EDGE) * cos * cos, 12);
      expect(glowEdgeShare(EDGE, -cos)).toBe(here);
      last = here;
    }
    expect(glowEdgeLines.glow).toContain('float sfEdgeFace = abs(dot(nonPerturbedNormal, normalize(vViewPosition)));');
    expect(glowEdgeLines.glow).toContain('totalEmissiveRadiance *= mix(uSfGlowEdge, 1.0, sfEdgeFace * sfEdgeFace);');
  });
});

describe('the look file as it stands', () => {
  it('holds the keys in the hands\' own two rows alone: the shared glass and the shared flame are as they were', () => {
    const raw = read(config.look.file) as Raw & { surfaces: { wearByUnit: Record<string, Record<string, { wears: string }>> } };
    const own = new Set([raw.surfaces.wearByUnit.hands[GLASS].wears, raw.surfaces.wearByUnit.hands[FLAME].wears]);
    expect(own.has(GLASS)).toBe(false);
    expect(own.has(FLAME)).toBe(false);
    for (const [name, row] of rowsOf(raw)) {
      if (own.has(name)) continue;
      for (const key of KEYS) expect(Object.hasOwn(row, key), `${name} ${key}`).toBe(false);
    }
  });

  it('lays the lines for every row that holds a set, in the whole shader and in every way the grain is found, under the surface\'s own key', () => {
    const real = readLook(read(config.look.file), config.look.lightGroups, areaIds);
    for (const name of Object.keys(real.surfaces.byName)) {
      const glass = lampGlassOf(real, name);
      const edge = glowEdgeOf(real, name);
      for (const grain of ['attribute', 'tangent', 'up'] as const) {
        const got = compiled(real, name, grain);
        expect(got.key, `${name} ${grain}`).toBe(compiled(bare, name, grain).key);
        expect(got.fragmentShader.split(lampGlassLines.glass).length - 1, `${name} ${grain}`).toBe(glass === null ? 0 : 1);
        expect(got.fragmentShader.split(glowEdgeLines.glow).length - 1, `${name} ${grain}`).toBe(edge === null ? 0 : 1);
        if (glass !== null) {
          // A lamp's glass is a clear surface, and its soot lies by the shape's own place: the row is a carried one.
          expect(real.surfaces.byName[name].clear01, name).toBeGreaterThan(0);
          if (glass.soot !== null) expect(real.surfaces.byName[name].carried01, name).toBeGreaterThan(0);
          expect(got.fragmentShader.includes('#define LOOK_OWN_SPACE'), name).toBe(glass.soot !== null || real.surfaces.byName[name].carried01 > 0);
        }
        if (edge !== null) expect(real.surfaces.byName[name].glow, name).toBeGreaterThan(0);
      }
    }
  });
});
