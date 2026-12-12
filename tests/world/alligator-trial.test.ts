// The four trial pieces for the alligator (the helper's note n4253 of Dec 11, 2026): the light an eye sends back
// toward the lantern, the wet line where the hide crosses the water, the hide's own wet band, and the lantern's
// shine on a wake. Each stands on keys the look file may leave out, and a look without them is drawn by the lines
// and the uniforms of before the keys stood. Every case here builds its looks from the file with the trial keys
// taken out and set by the case itself, so that it proves the same whatever the file holds of them.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { swampWaterLines, wakeLampFall, wakeLampLines, wakeLampNumbers, wakeLampOn } from '../../src/world/outside.ts';
import { RoomWater } from '../../src/world/pool.ts';
import { lampBackLines, lampBackOf, lampBackShare, surfaceMaterial, surfaceNames, wetBandOf, wetLineLines, wetLineOf, wetLineShare } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const sides = config.engine.standInRoundSidesCount;

const EYE = 'alligator-eye';
const HIDE = 'alligator-hide';
const EYE_KEYS = ['lanternBack', 'lanternBackSharp', 'lanternBackColour'];
const LINE_KEYS = ['wetLine01', 'wetLineM', 'wetLineColour'];
const WAKE_KEYS = ['wakeLampShine01', 'wakeLampSharp'];

type Raw = { water: Record<string, unknown>; surfaces: { wetBandM: number; byName: Record<string, Record<string, unknown>> } };

/** The look file with every trial key taken out of it: the file of before the keys stood. */
const bareRaw = (): Raw => {
  const raw = read(config.look.file) as Raw;
  for (const key of EYE_KEYS) { delete raw.surfaces.byName[EYE][key]; delete raw.surfaces.byName[EYE][`${key}Note`]; }
  for (const key of [...LINE_KEYS, 'wetBandM']) { delete raw.surfaces.byName[HIDE][key]; delete raw.surfaces.byName[HIDE][`${key}Note`]; }
  for (const key of WAKE_KEYS) { delete raw.water[key]; delete raw.water[`${key}Note`]; }
  return raw;
};
const set = (row: Record<string, unknown>, keys: Record<string, unknown>): void => {
  for (const [key, value] of Object.entries(keys)) { row[key] = value; row[`${key}Note`] = 'A number of the test.'; }
};
const lookOf = (change: (raw: Raw) => void = () => undefined) => {
  const raw = bareRaw();
  change(raw);
  return readLook(raw, config.look.lightGroups, areaIds);
};
const bare = lookOf();
const EYE_ROW = { lanternBack: 4, lanternBackSharp: 6, lanternBackColour: [1, 0.72, 0.3] };
const LINE_ROW = { wetLine01: 0.7, wetLineM: 0.015, wetLineColour: [0.5, 0.46, 0.36] };
const WAKE_ROW = { wakeLampShine01: 0.5, wakeLampSharp: 2 };
const withEye = lookOf((raw) => set(raw.surfaces.byName[EYE], EYE_ROW));
const withLine = lookOf((raw) => set(raw.surfaces.byName[HIDE], LINE_ROW));
const withBand = lookOf((raw) => set(raw.surfaces.byName[HIDE], { wetBandM: 0.06 }));
const withWake = lookOf((raw) => set(raw.water, WAKE_ROW));

const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };
const compiled = (look: typeof bare, name: string) => {
  // As the dresser of a model asks: with the pieces of the surface's own row (the last word).
  const m = surfaceMaterial(name, look, facts, 'attribute', null, false, false, false, false, false, false, true);
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader as never, null as never);
  return { ...shader, key: m.customProgramCacheKey() };
};
/** A text with one piece taken out of it: the piece must stand in it exactly once. */
const without = (text: string, piece: string): string => {
  expect(text.split(piece), piece.slice(0, 60)).toHaveLength(2);
  return text.replace(piece, '');
};
const plain = (uniforms: Record<string, { value: unknown }>): string => JSON.stringify(Object.keys(uniforms).sort().map((k) => [k, uniforms[k].value]));

describe('the trial keys of the look file', () => {
  it('are read where they stand, each with its note, and a look that leaves them out carries no field of them', () => {
    for (const key of [...EYE_KEYS, ...LINE_KEYS, 'wetBandM']) {
      expect(Object.hasOwn(bare.surfaces.byName[EYE], key), key).toBe(false);
      expect(Object.hasOwn(bare.surfaces.byName[HIDE], key), key).toBe(false);
    }
    for (const key of WAKE_KEYS) expect(Object.hasOwn(bare.water, key), key).toBe(false);
    expect(withEye.surfaces.byName[EYE]).toMatchObject(EYE_ROW);
    expect(withLine.surfaces.byName[HIDE]).toMatchObject(LINE_ROW);
    expect(withBand.surfaces.byName[HIDE].wetBandM).toBe(0.06);
    expect(withWake.water).toMatchObject(WAKE_ROW);
    // Nothing else of the look moves by a key: the look with a key, less that key, is the bare look.
    const less = (look: typeof bare, at: (l: typeof bare) => object, keys: string[]) => {
      const copy = structuredClone(look);
      for (const key of keys) delete (at(copy) as Record<string, unknown>)[key];
      return copy;
    };
    expect(less(withEye, (l) => l.surfaces.byName[EYE], EYE_KEYS)).toEqual(bare);
    expect(less(withLine, (l) => l.surfaces.byName[HIDE], LINE_KEYS)).toEqual(bare);
    expect(less(withBand, (l) => l.surfaces.byName[HIDE], ['wetBandM'])).toEqual(bare);
    expect(less(withWake, (l) => l.water, WAKE_KEYS)).toEqual(bare);
  });

  it('stand in whole sets, with a note beside each, and in their ranges: anything else is refused by name', () => {
    for (const [name, row] of [[EYE, EYE_ROW], [HIDE, LINE_ROW]] as const) {
      for (const key of Object.keys(row)) {
        const part = { ...row } as Record<string, unknown>;
        delete part[key];
        expect(() => lookOf((raw) => set(raw.surfaces.byName[name], part)), key).toThrow(/stand together or not at all/);
        expect(() => lookOf((raw) => { set(raw.surfaces.byName[name], row); delete raw.surfaces.byName[name][`${key}Note`]; }), key).toThrow(new RegExp(`${key}Note`));
      }
    }
    expect(() => lookOf((raw) => set(raw.water, { wakeLampShine01: 0.5 }))).toThrow(/stand together or not at all/);
    expect(() => lookOf((raw) => set(raw.water, { wakeLampSharp: 2 }))).toThrow(/stand together or not at all/);
    expect(() => lookOf((raw) => { set(raw.water, WAKE_ROW); delete raw.water.wakeLampSharpNote; })).toThrow(/wakeLampSharpNote/);
    expect(() => lookOf((raw) => { set(raw.surfaces.byName[HIDE], { wetBandM: 0.06 }); delete raw.surfaces.byName[HIDE].wetBandMNote; })).toThrow(/wetBandMNote/);
    const bad: [string, Record<string, unknown>, Record<string, unknown>, RegExp][] = [
      [EYE, EYE_ROW, { lanternBack: -1 }, /lanternBack.*0 or more/],
      [EYE, EYE_ROW, { lanternBackSharp: 0 }, /lanternBackSharp.*over 0/],
      [EYE, EYE_ROW, { lanternBackColour: [1, 1] }, /lanternBackColour.*3 numbers/],
      [HIDE, LINE_ROW, { wetLine01: 1.5 }, /wetLine01.*share/],
      [HIDE, LINE_ROW, { wetLine01: -0.1 }, /wetLine01.*share/],
      [HIDE, LINE_ROW, { wetLineM: 0 }, /wetLineM.*over 0/],
      [HIDE, {}, { wetBandM: 0 }, /wetBandM.*over 0/],
      [HIDE, {}, { wetBandM: -0.1 }, /wetBandM.*over 0/],
    ];
    for (const [name, row, wrong, says] of bad) expect(() => lookOf((raw) => set(raw.surfaces.byName[name], { ...row, ...wrong })), JSON.stringify(wrong)).toThrow(says);
    expect(() => lookOf((raw) => set(raw.water, { ...WAKE_ROW, wakeLampShine01: -0.5 }))).toThrow(/wakeLampShine01.*0 or more/);
    expect(() => lookOf((raw) => set(raw.water, { ...WAKE_ROW, wakeLampSharp: 0 }))).toThrow(/wakeLampSharp.*over 0/);
  });
});

describe('the light an eye sends back toward the lantern', () => {
  it('is the surface\'s own: with the keys its lines, its two uniforms and its word in the key are laid, and taken out again the shader is the bare one to the letter', () => {
    const before = compiled(bare, EYE);
    const after = compiled(withEye, EYE);
    expect(lampBackOf(bare, EYE)).toBeNull();
    expect(lampBackOf(withEye, EYE)).toEqual({ back: 4, sharp: 6, colour: [1, 0.72, 0.3] });
    expect(before.fragmentShader).not.toContain('uSfLampBack');
    expect(before.key).not.toContain('lampback');
    expect(Object.keys(before.uniforms).filter((k) => k.startsWith('uSfLampBack'))).toEqual([]);
    expect(without(without(after.fragmentShader, lampBackLines.light), lampBackLines.pars)).toBe(before.fragmentShader);
    expect(after.vertexShader).toBe(before.vertexShader);
    expect(after.key).toBe(`${before.key}-lampback`);
    expect(Object.keys(after.uniforms).filter((k) => !Object.hasOwn(before.uniforms, k)).sort()).toEqual(['uSfLampBack', 'uSfLampBackSharp']);
    expect((after.uniforms.uSfLampBack.value as THREE.Vector4).toArray()).toEqual([1, 0.72, 0.3, 4]);
    expect(after.uniforms.uSfLampBackSharp.value).toBe(6);
    const rest = { ...after.uniforms };
    delete rest.uSfLampBack;
    delete rest.uSfLampBackSharp;
    expect(plain(rest)).toBe(plain(before.uniforms));
    // It comes after the light that goes through thin parts and before the coat's sheen: among the lights' own sums.
    const f = after.fragmentShader;
    expect(f.indexOf(lampBackLines.light)).toBeGreaterThan(f.indexOf('#include <lights_fragment_end>'));
    expect(f.indexOf(lampBackLines.light)).toBeGreaterThan(f.indexOf('uSfLampThrough * max('));
  });

  it('changes no other surface: every other name of the look compiles to the same shader, key and numbers with the eye\'s keys or without', () => {
    for (const name of surfaceNames(bare).filter((n) => n !== EYE)) {
      const a = compiled(bare, name);
      const b = compiled(withEye, name);
      expect(b.fragmentShader === a.fragmentShader && b.vertexShader === a.vertexShader && b.key === a.key && plain(b.uniforms) === plain(a.uniforms), name).toBe(true);
      expect(lampBackOf(withEye, name), name).toBeNull();
    }
    // The number 0 is the keys left out: no lines, no uniforms.
    const zero = lookOf((raw) => set(raw.surfaces.byName[EYE], { ...EYE_ROW, lanternBack: 0 }));
    expect(lampBackOf(zero, EYE)).toBeNull();
    expect(compiled(zero, EYE).fragmentShader).toBe(compiled(bare, EYE).fragmentShader);
    expect(compiled(zero, EYE).key).toBe(compiled(bare, EYE).key);
  });

  it('is light given, never light of its own: it is a sum over the point lights that reach the point, strongest on the line from the light and none on a face turned from it', () => {
    const lines = lampBackLines.light;
    expect(lines.trim().startsWith('#if NUM_POINT_LIGHTS > 0')).toBe(true);
    expect(lines.trim().endsWith('#endif')).toBe(true);
    expect(lines).toContain('getPointLightInfo(pointLights[sfB], geometryPosition, sfBack);');
    expect(lines).toContain('if (sfBack.visible) reflectedLight.directSpecular += uSfLampBack.rgb * (uSfLampBack.a * pow(max(dot(sfBack.direction, geometryViewDir), 0.0), uSfLampBackSharp) * max(dot(geometryNormal, sfBack.direction), 0.0)) * sfBack.color;');
    expect(lines).not.toMatch(/totalEmissiveRadiance|emissive/);
    // The switch of the plain view and of a surface without a row closes it, as it closes the other passes.
    expect(lines).toContain('if (uSfOn > 0.5 && uLookPlain < 0.5) {');
    // The lines' own sum: on the line, square to the face, the whole number; off the line it falls by the power; turned away, none.
    expect(lampBackShare(4, 6, 1, 1)).toBe(4);
    expect(lampBackShare(4, 6, Math.cos(Math.PI / 12), 1)).toBeCloseTo(4 * Math.cos(Math.PI / 12) ** 6, 12);
    expect(lampBackShare(4, 6, Math.cos(Math.PI / 12), 1)).toBeLessThan(4);
    expect(lampBackShare(4, 12, Math.cos(Math.PI / 12), 1)).toBeLessThan(lampBackShare(4, 6, Math.cos(Math.PI / 12), 1));
    expect(lampBackShare(4, 6, 1, 0.5)).toBe(2);
    expect(lampBackShare(4, 6, -0.2, 1)).toBe(0);
    expect(lampBackShare(4, 6, 1, -0.2)).toBe(0);
  });
});

describe('the wet line where the hide crosses the water', () => {
  it('is the surface\'s own: with the keys its lines, its two uniforms and its word in the key are laid, and taken out again the shader is the bare one to the letter', () => {
    const before = compiled(bare, HIDE);
    const after = compiled(withLine, HIDE);
    expect(wetLineOf(bare, HIDE)).toBeNull();
    expect(wetLineOf(withLine, HIDE)).toEqual({ line01: 0.7, halfM: 0.015, colour: [0.5, 0.46, 0.36] });
    expect(before.fragmentShader).not.toContain('uSfWetLine');
    expect(before.fragmentShader).not.toContain('WET_LINE');
    expect(before.key).not.toContain('wetline');
    expect(without(without(after.fragmentShader, wetLineLines.body), wetLineLines.pars)).toBe(before.fragmentShader);
    expect(after.vertexShader).toBe(before.vertexShader);
    expect(after.key).toBe(`${before.key}-wetline`);
    expect(Object.keys(after.uniforms).filter((k) => !Object.hasOwn(before.uniforms, k)).sort()).toEqual(['uSfWetLine', 'uSfWetLineM']);
    expect((after.uniforms.uSfWetLine.value as THREE.Vector4).toArray()).toEqual([0.5, 0.46, 0.36, 0.7]);
    expect(after.uniforms.uSfWetLineM.value).toBe(0.015);
    const rest = { ...after.uniforms };
    delete rest.uSfWetLine;
    delete rest.uSfWetLineM;
    expect(plain(rest)).toBe(plain(before.uniforms));
    // It is laid after the wet has darkened the surface and set its gloss, and before the colour and the roughness are handed on: it is lit as the surface is lit.
    const f = after.fragmentShader;
    expect(f.indexOf(wetLineLines.body)).toBeGreaterThan(f.indexOf('sfWetGloss = sfWet * (1.0 - sfMoss) * uSfWetOwn;'));
    expect(f.indexOf(wetLineLines.body)).toBeLessThan(f.indexOf('diffuseColor.rgb = sfAlbedo;'));
    expect(wetLineLines.body).toContain('float sfLine = uSfWetLine.a * (1.0 - smoothstep(0.0, uSfWetLineM, abs(sfOverWater)));');
    expect(wetLineLines.body).toContain('sfAlbedo = mix(sfAlbedo, uSfWetLine.rgb, sfLine);');
    expect(wetLineLines.body).not.toMatch(/totalEmissiveRadiance|emissive/);
  });

  it('changes no other surface, and a share of 0 is the keys left out', () => {
    for (const name of surfaceNames(bare).filter((n) => n !== HIDE)) {
      const a = compiled(bare, name);
      const b = compiled(withLine, name);
      expect(b.fragmentShader === a.fragmentShader && b.vertexShader === a.vertexShader && b.key === a.key && plain(b.uniforms) === plain(a.uniforms), name).toBe(true);
    }
    const zero = lookOf((raw) => set(raw.surfaces.byName[HIDE], { ...LINE_ROW, wetLine01: 0 }));
    expect(wetLineOf(zero, HIDE)).toBeNull();
    expect(compiled(zero, HIDE).fragmentShader).toBe(compiled(bare, HIDE).fragmentShader);
  });

  it('stands at the water and nowhere else: the whole share at the water\'s height, none a half height over or under it, alike on both sides', () => {
    expect(wetLineShare(0.7, 0.015, 0)).toBe(0.7);
    expect(wetLineShare(0.7, 0.015, 0.015)).toBe(0);
    expect(wetLineShare(0.7, 0.015, -0.015)).toBe(0);
    expect(wetLineShare(0.7, 0.015, 0.2)).toBe(0);
    expect(wetLineShare(0.7, 0.015, 0.0075)).toBeCloseTo(0.35, 12);
    expect(wetLineShare(0.7, 0.015, -0.004)).toBe(wetLineShare(0.7, 0.015, 0.004));
    expect(wetLineShare(0.7, 0.015, 0.004)).toBeGreaterThan(wetLineShare(0.7, 0.015, 0.008));
  });
});

describe('the pieces of a surface\'s own row', () => {
  it('are laid where the dresser of a model asks for them and nowhere else: asked without the word, the eye and the hide compile the program they share with every other surface, keys or no keys', () => {
    const plainly = (look: typeof bare, name: string) => {
      const m = surfaceMaterial(name, look, facts, 'attribute');
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return { fragmentShader: shader.fragmentShader, key: m.customProgramCacheKey(), names: Object.keys(shader.uniforms).sort() };
    };
    for (const [look, name] of [[withEye, EYE], [withLine, HIDE]] as const) {
      const none = plainly(bare, name);
      const asked = plainly(look, name);
      expect(asked.fragmentShader, name).toBe(none.fragmentShader);
      expect(asked.key, name).toBe(none.key);
      expect(asked.names, name).toEqual(none.names);
      expect(asked.key, name).not.toMatch(/lampback|wetline/);
      expect(compiled(look, name).key, name).toMatch(/-(lampback|wetline)$/);
    }
    // The dresser of a model (./outside.ts, dressModel) asks for them: the last word of its call.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source.match(/moves, tone, field, tint, thin, coat, true\);/g)).toHaveLength(1);
  });
});

describe('the hide\'s own wet band', () => {
  it('moves one number of one surface: the hide reads its own band, every other surface the look\'s one, and no line of any shader changes', () => {
    expect(wetBandOf(bare, HIDE)).toBe(bare.surfaces.wetBandM);
    expect(wetBandOf(withBand, HIDE)).toBe(0.06);
    expect(wetBandOf(withBand, EYE)).toBe(bare.surfaces.wetBandM);
    expect(wetBandOf(withBand, null)).toBe(bare.surfaces.wetBandM);
    const before = compiled(bare, HIDE);
    const after = compiled(withBand, HIDE);
    expect(after.fragmentShader).toBe(before.fragmentShader);
    expect(after.vertexShader).toBe(before.vertexShader);
    expect(after.key).toBe(before.key);
    expect(Object.keys(after.uniforms).sort()).toEqual(Object.keys(before.uniforms).sort());
    const wet = (u: Record<string, { value: unknown }>) => (u.uSfWet.value as THREE.Vector4).toArray();
    expect(wet(before.uniforms)).toEqual([bare.surfaces.wetBandM, bare.surfaces.wetDarken01, bare.surfaces.wetRoughness01, bare.surfaces.hollowDarken01]);
    expect(wet(after.uniforms)).toEqual([0.06, bare.surfaces.wetDarken01, bare.surfaces.wetRoughness01, bare.surfaces.hollowDarken01]);
    const less = (u: Record<string, { value: unknown }>) => { const rest = { ...u }; delete rest.uSfWet; return plain(rest); };
    expect(less(after.uniforms)).toBe(less(before.uniforms));
    for (const name of surfaceNames(bare).filter((n) => n !== HIDE)) expect(plain(compiled(withBand, name).uniforms), name).toBe(plain(compiled(bare, name).uniforms));
  });
});

describe('the lantern\'s shine on a wake', () => {
  it('is laid in both waters only where the look holds the keys with a share over 0: taken out again, each water\'s lines are the bare ones to the letter', () => {
    expect(wakeLampOn(bare.water)).toBe(false);
    expect(wakeLampOn(withWake.water)).toBe(true);
    expect(wakeLampOn({ wakeLampShine01: 0 })).toBe(false);
    const pieces = (into: string) => [wakeLampLines.pars, wakeLampLines.start, wakeLampLines.sum, wakeLampLines.light(into)];
    // The swamp's water.
    const swamp = swampWaterLines(bare.water);
    expect(swamp).not.toContain('uWakeLamp');
    expect(swamp).not.toMatch(/\bgw\b/);
    expect(pieces('col').reduce((text, piece) => without(text, piece), swampWaterLines(withWake.water))).toBe(swamp);
    expect(swampWaterLines({ ...withWake.water, wakeLampShine01: 0 })).toBe(swamp);
    // A room's water: its three sheets.
    const dry = new RoomWater(bare, sides, 2);
    const lit = new RoomWater(withWake, sides, 2);
    for (const sheet of ['under', 'over', 'below'] as const) {
      expect(dry[sheet].fragmentShader, sheet).not.toContain('uWakeLamp');
      expect(pieces('gl_FragColor.rgb').reduce((text, piece) => without(text, piece), lit[sheet].fragmentShader), sheet).toBe(dry[sheet].fragmentShader);
      expect(lit[sheet].vertexShader, sheet).toBe(dry[sheet].vertexShader);
      expect(Object.keys(lit[sheet].uniforms).filter((k) => !Object.hasOwn(dry[sheet].uniforms, k)).sort(), sheet).toEqual(['uWakeLamp', 'uWakeLampAt', 'uWakeLampColor']);
      expect(Object.keys(dry[sheet].uniforms).filter((k) => !Object.hasOwn(lit[sheet].uniforms, k)), sheet).toEqual([]);
    }
    // The light is added after the wakes are summed, to the water's own colour: after the mirror and the silt in a room, before the scum and the duckweed on the swamp.
    const s = swampWaterLines(withWake.water);
    expect(s.indexOf(wakeLampLines.light('col'))).toBeGreaterThan(s.indexOf('col = mix(col, uWakeGlint.rgb, glint);'));
    expect(s.indexOf(wakeLampLines.light('col'))).toBeLessThan(s.indexOf('col = mix(col, uScum.rgb * light, scum);'));
    expect(lit.over.fragmentShader.indexOf(wakeLampLines.light('gl_FragColor.rgb'))).toBeGreaterThan(lit.over.fragmentShader.indexOf('gl_FragColor = vec4(shown, 1.0);'));
  });

  it('is the wakes\' own: the lean it reads is summed in the loop of the wakes alone, toward the flame, and the light falls as a point light\'s does', () => {
    expect(wakeLampLines.sum).toBe('    gw += out2 * (run.y * band * cos(6.2831853 * u / uWakeCrest.x) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));\n');
    const light = wakeLampLines.light('col');
    expect(light).toContain('float lean = clamp(dot(-gw, toLamp.xz / max(length(toLamp.xz), 0.0001)), 0.0, 1.0);');
    expect(light).toContain('col += uWakeLampColor * (uWakeLamp.x * pow(lean, uWakeLamp.y) * lampFall);');
    // In the swamp's lines the sum stands inside the loop of the wakes and after the rings' loop: a ring and the ripples add nothing to it.
    const s = swampWaterLines(withWake.water);
    expect(s.indexOf(wakeLampLines.sum)).toBeGreaterThan(s.indexOf('vec4 wake = uWakes[i];'));
    expect(s.indexOf(wakeLampLines.start)).toBeGreaterThan(s.indexOf('uRingSlope.x * ring.w * band'));
    expect(s.split('gw +=')).toHaveLength(2);
    // The fall: one over the distance squared, the least distance in its place nearer than that, cut to nothing at the reach.
    expect(wakeLampFall(1, 5.5, 3)).toBeCloseTo((1 - 1 / 5.5 ** 4) ** 2 / 9, 12);
    expect(wakeLampFall(4, 5.5, 3)).toBeCloseTo((1 - 4 ** 4 / 5.5 ** 4) ** 2 / 16, 12);
    expect(wakeLampFall(5.5, 5.5, 3)).toBe(0);
    expect(wakeLampFall(9, 5.5, 3)).toBe(0);
    expect(wakeLampFall(4, 5.5, 3)).toBeLessThan(wakeLampFall(3.5, 5.5, 3));
    expect(wakeLampNumbers(withWake.water, 5.5, 3)).toEqual([0.5, 2, 5.5, 3]);
    expect(wakeLampNumbers(withWake.water, 5.5, 0)).toEqual([0.5, 2, 5.5, 0.001]);
    expect(wakeLampNumbers({}, 5.5, 3)).toEqual([0, 1, 5.5, 3]);
  });

  it('follows the flame in a room: its place and light as they are handed in, nothing with no flame, nothing while the view of the light shows another group, and a look without the keys takes the calls and keeps nothing', () => {
    const lit = new RoomWater(withWake, sides, 2);
    const u = lit.over.uniforms;
    expect(lit.under.uniforms.uWakeLampAt).toBe(u.uWakeLampAt);
    expect(lit.below.uniforms.uWakeLampColor).toBe(u.uWakeLampColor);
    expect((u.uWakeLamp.value as THREE.Vector4).toArray()).toEqual([0.5, 2, withWake.lantern.reachM, withWake.inside.lanternLeastM]);
    expect((u.uWakeLampColor.value as THREE.Vector3).toArray()).toEqual([0, 0, 0]);
    lit.setLantern({ at: [1, 2, 3], colour: [1, 0.5, 0.25], strength: 8, reachM: 6, leastM: 1.5 });
    expect((u.uWakeLampAt.value as THREE.Vector3).toArray()).toEqual([1, 2, 3]);
    expect((u.uWakeLampColor.value as THREE.Vector3).toArray()).toEqual([8, 4, 2]);
    expect((u.uWakeLamp.value as THREE.Vector4).toArray()).toEqual([0.5, 2, 6, 1.5]);
    lit.showLantern(false);
    expect((u.uWakeLampColor.value as THREE.Vector3).toArray()).toEqual([0, 0, 0]);
    lit.showLantern(true);
    expect((u.uWakeLampColor.value as THREE.Vector3).toArray()).toEqual([8, 4, 2]);
    lit.setLantern({ at: [4, 5, 6], colour: [1, 0.5, 0.25], strength: 2, reachM: 6 });
    expect((u.uWakeLamp.value as THREE.Vector4).toArray()).toEqual([0.5, 2, 6, 0.001]);
    lit.setLantern(null);
    expect((u.uWakeLampColor.value as THREE.Vector3).toArray()).toEqual([0, 0, 0]);
    expect((u.uWakeLampAt.value as THREE.Vector3).toArray()).toEqual([4, 5, 6]);
    const dry = new RoomWater(bare, sides, 2);
    const names = Object.keys(dry.over.uniforms).sort();
    dry.setLantern({ at: [1, 2, 3], colour: [1, 0.5, 0.25], strength: 8, reachM: 6, leastM: 1.5 });
    dry.showLantern(false);
    dry.setLantern(null);
    expect(Object.keys(dry.over.uniforms).sort()).toEqual(names);
  });
});

// The mend of Dec 12, 2026 (the helper's note n4341): the eye's shine lowered to dull, the wake's shine left out,
// the wet line kept. This case alone reads the look file as it stands.
describe('the look file as it stands after the mend', () => {
  const held = readLook(read(config.look.file), config.look.lightGroups, areaIds);
  it('leaves the lantern\'s shine on a wake out: both waters are drawn by the lines of before the keys stood', () => {
    expect(wakeLampOn(held.water)).toBe(false);
    expect(swampWaterLines(held.water)).toBe(swampWaterLines(bare.water));
    expect(Object.keys(new RoomWater(held, sides, 2).over.uniforms).sort()).toEqual(Object.keys(new RoomWater(bare, sides, 2).over.uniforms).sort());
  });
  it('keeps the eye\'s shine, dull (kit/04-LOOK.md, point 10: dull eyeshine only where the lantern catches it), and keeps the wet line', () => {
    const eye = lampBackOf(held, EYE);
    expect(eye).not.toBeNull();
    // No more than the light that falls on it: the eye gives light back, it never gathers it.
    expect(eye!.back).toBeGreaterThan(0);
    expect(eye!.back).toBeLessThanOrEqual(1);
    const line = wetLineOf(held, HIDE);
    expect(line).not.toBeNull();
  });
});
