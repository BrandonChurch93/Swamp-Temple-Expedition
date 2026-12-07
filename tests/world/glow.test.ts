// The glow of a room's shafts in its mist, as a wet surface mirrors it (src/world/surfaces.ts, src/world/air.ts,
// src/world/index.ts; `inside.wetGlow01` of the look file): beside S06, S08 and S12, whose wet paving mirrors the
// pale haze of the shaft over it. Nothing glows by itself: with no beam handed in nothing is mirrored, and a dry
// surface mirrors none. Nothing here draws.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { airTintOf, beamGainOf, beamOf, floorsOf, glowBeamsOf, hazeOf, spreadMeanOf } from '../../src/world/air.ts';
import { shaftsOf } from '../../src/world/inside.ts';
import { readLook, type Triple } from '../../src/world/look.ts';
import { GLOW_BEAMS, glowAt, glowLines, glowParsLines, glowUniforms, setGlow, surfaceMaterial, surfaceNames, thrownUniforms, wetMirrorAt, wetStandAt, type GlowBeam, type GlowMist } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file);
const ids = layout.areas.map((a) => String(a.id));
const look = readLook(lookFile, config.look.lightGroups, ids);
const shafts = shaftsOf(layout, look.inside);
const floors = floorsOf(layout);
const openings = config.look.lightGroups[2];
const len = (v: readonly number[]) => Math.hypot(v[0], v[1], v[2]);
const unit = (v: readonly number[]): Triple => [v[0] / len(v), v[1] / len(v), v[2] / len(v)];
// One plain beam, straight down on a floor at 0: its light starts 6 m up, its lit mist stands from 4 m up to the floor.
const down: GlowBeam = { from: [0, 6, 0], along: [0, -1, 0], widenPerM: 0.25, startM: 2, endM: 6, light: [1, 0.8, 0.6] };
const thin: GlowMist = [0.1, 0, 1, 0];
const up: Triple = [0, 1, 0];

describe('the glow of a shaft in the mist, mirrored by a wet surface', () => {
  it('reads its share from the look file and refuses a number that is no share', () => {
    expect(look.inside.wetGlow01).toBe(lookFile.inside.wetGlow01);
    expect(look.inside.wetGlow01).toBeGreaterThan(0);
    expect(look.inside.wetGlow01).toBeLessThanOrEqual(1);
    expect(typeof lookFile.inside.wetGlow01Note).toBe('string');
    const bent = (value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      file.inside.wetGlow01 = value;
      return () => readLook(file, config.look.lightGroups, ids);
    };
    expect(bent(-0.1)).toThrow(/wetGlow01.*share/);
    expect(bent(1.1)).toThrow(/wetGlow01.*share/);
    expect(bent(0)).not.toThrow();
    expect(bent(1)).not.toThrow();
  });

  it('lets water stand in patches: the whole mirror where it stands, the damp share between, by two numbers of the look file', () => {
    expect(look.inside.wetGlowPatchM).toBe(lookFile.inside.wetGlowPatchM);
    expect(look.inside.wetGlowDamp01).toBe(lookFile.inside.wetGlowDamp01);
    expect(typeof lookFile.inside.wetGlowPatchMNote).toBe('string');
    expect(typeof lookFile.inside.wetGlowDamp01Note).toBe('string');
    // A patch is smaller than a slab is long and wider than a hand; the damp stone mirrors less than half.
    expect(look.inside.wetGlowPatchM).toBeGreaterThan(0.1);
    expect(look.inside.wetGlowPatchM).toBeLessThan(1.5);
    expect(look.inside.wetGlowDamp01).toBeLessThan(0.5);
    const bent = (key: string, value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      file.inside[key] = value;
      return () => readLook(file, config.look.lightGroups, ids);
    };
    expect(bent('wetGlowPatchM', 0)).toThrow(/wetGlowPatchM.*size/);
    expect(bent('wetGlowPatchM', -1)).toThrow(/wetGlowPatchM.*size/);
    expect(bent('wetGlowDamp01', -0.1)).toThrow(/wetGlowDamp01.*share/);
    expect(bent('wetGlowDamp01', 1.1)).toThrow(/wetGlowDamp01.*share/);
    expect(bent('wetGlowDamp01', 0)).not.toThrow();
    // The damp share under the field's cut, the whole over it, a soft edge between that rises all the way.
    expect(wetStandAt(0, 0.1)).toBeCloseTo(0.1, 12);
    expect(wetStandAt(0.42, 0.1)).toBeCloseTo(0.1, 12);
    expect(wetStandAt(0.5, 0.1)).toBeCloseTo(0.55, 12);
    expect(wetStandAt(0.58, 0.1)).toBeCloseTo(1, 12);
    expect(wetStandAt(1, 0.1)).toBeCloseTo(1, 12);
    expect(wetStandAt(0.46, 0.1)).toBeGreaterThan(wetStandAt(0.44, 0.1));
    expect(wetStandAt(0.46, 0.1)).toBeLessThan(wetStandAt(0.5, 0.1));
    expect(wetStandAt(0.3, 1)).toBe(1);
    expect(wetStandAt(0.3, 0)).toBe(0);
  });

  it('mirrors nothing until beams are handed in, takes at most its own count of them and puts the others out', () => {
    const glow = glowUniforms();
    expect(glow.uSfGlow.value).toBe(0);
    expect(glow.uSfGlowLight.value).toHaveLength(GLOW_BEAMS);
    for (const v of glow.uSfGlowLight.value) expect(v.x + v.y + v.z).toBe(0);
    const other: GlowBeam = { from: [1, 5, 2], along: unit([0.3, -0.9, 0.1]), widenPerM: 0.4, startM: 1.5, endM: 5.5, light: [0.2, 0.3, 0.4] };
    setGlow(glow, [down, other, down, down].slice(0, GLOW_BEAMS + 1), thin, 0.7);
    expect(glow.uSfGlow.value).toBe(0.7);
    expect(glow.uSfGlowFrom.value[0].toArray()).toEqual([...down.from, down.widenPerM]);
    expect(glow.uSfGlowAlong.value[0].toArray()).toEqual([...down.along, down.startM]);
    expect(glow.uSfGlowLight.value[0].toArray()).toEqual([...down.light, down.endM]);
    expect(glow.uSfGlowFrom.value[1].toArray()).toEqual([...other.from, other.widenPerM]);
    expect(glow.uSfGlowAlong.value[1].toArray()).toEqual([...other.along, other.startM]);
    expect(glow.uSfGlowLight.value[1].toArray()).toEqual([...other.light, other.endM]);
    expect(glow.uSfGlowMist.value.toArray()).toEqual([...thin]);
    // One beam: the second is put out. No beam: the share itself is put out.
    setGlow(glow, [other], thin, 0.7);
    expect(glow.uSfGlowLight.value[0].toArray()).toEqual([...other.light, other.endM]);
    const second = glow.uSfGlowLight.value[1];
    expect(second.x + second.y + second.z).toBe(0);
    setGlow(glow, [], thin, 0.7);
    expect(glow.uSfGlow.value).toBe(0);
    for (const v of glow.uSfGlowLight.value) expect(v.x + v.y + v.z).toBe(0);
  });

  it('mirrors little at a square look and the whole at a look along the face', () => {
    expect(wetMirrorAt(1)).toBeGreaterThan(0);
    expect(wetMirrorAt(1)).toBeLessThan(0.05);
    expect(wetMirrorAt(0)).toBeCloseTo(1, 12);
    let before = wetMirrorAt(1);
    for (const c of [0.8, 0.6, 0.4, 0.2, 0.1, 0]) {
      expect(wetMirrorAt(c)).toBeGreaterThan(before);
      before = wetMirrorAt(c);
    }
    // At the low look along a floor that a walker has of it some metres ahead, a third or more comes back.
    expect(wetMirrorAt(Math.cos(80 * Math.PI / 180))).toBeGreaterThan(0.3);
    expect(wetMirrorAt(-0.2)).toBe(wetMirrorAt(0));
    // Water's own curve: the fifth power of what the look lacks of square.
    expect(wetMirrorAt(0.5)).toBeCloseTo(wetMirrorAt(1) + (1 - wetMirrorAt(1)) / 32, 12);
  });

  it('finds the beam along the mirrored line of sight: bright under it, nothing beside it or behind the look', () => {
    // An eye 1.6 m up and 5 m short of a point of the floor that lies 5 m short of the beam: the mirrored line
    // meets the beam's middle line 1.6 m over the floor, 4.4 m of the light's way down.
    const p: Triple = [0, 0, 5];
    const toEye = unit([0, 1.6, 5]);
    const got = glowAt(p, up, toEye, 0, down, thin);
    const wide = down.widenPerM * 4.4;
    const sine = Math.sqrt(1 - (1.6 / len([0, 1.6, 5])) ** 2);
    const want = thin[0] * (2 * wide / sine);
    for (let i = 0; i < 3; i += 1) expect(got[i]).toBeCloseTo(down.light[i] * want, 9);
    // A point whose mirrored line passes far beside the beam mirrors next to none of it.
    const beside = glowAt([8, 0, 5], up, toEye, 0, down, thin);
    expect(beside[0]).toBeLessThan(got[0] * 1e-6);
    // Half the beam's width beside it: some, and less than under its middle.
    const near = glowAt([wide / 2, 0, 5], up, toEye, 0, down, thin);
    expect(near[0]).toBeGreaterThan(got[0] * 0.5);
    expect(near[0]).toBeLessThan(got[0]);
    // An eye that looks back from the beam's side sees the floor mirror the room behind it, not the beam.
    expect(glowAt(p, up, unit([0, 1.6, -3]), 0, down, thin)).toEqual([0, 0, 0]);
    // A wall that faces away from the beam mirrors none either.
    expect(glowAt([0, 1, 5], [0, 0, 1], unit([0, 0.2, 5]), 0, down, thin)).toEqual([0, 0, 0]);
    // Twice the mist, twice the glow; the low mist adds where the line meets the beam low over the floor.
    expect(glowAt(p, up, toEye, 0, down, [0.2, 0, 1, 0])[0]).toBeCloseTo(2 * got[0], 9);
    const low = glowAt(p, up, toEye, 0, down, [0.1, 0.5, 1, 0]);
    expect(low[0]).toBeCloseTo(down.light[0] * (0.1 + 0.5 * Math.exp(-1.6)) * (2 * wide / sine), 9);
    // No lit mist, no glow: a beam whose lit way is a hand long gives at most that way's worth.
    const short = glowAt(p, up, toEye, 0, { ...down, startM: 4.3, endM: 4.5 }, thin);
    expect(short[0]).toBeLessThanOrEqual(down.light[0] * thin[0] * 0.2 + 1e-12);
    expect(short[0]).toBeGreaterThan(0);
    // A beam whose lit mist ends well over where the mirrored line passes its middle line: the line meets no lit mist there, and only the rim of what stands higher up is mirrored.
    const clipped = glowAt(p, up, toEye, 0, { ...down, endM: 3 }, thin);
    expect(clipped[0]).toBeGreaterThan(0);
    expect(clipped[0]).toBeLessThan(got[0] * 0.1);
  });

  it('blurs the mirror by the roughness: dimmer under the beam, wider beside it, the same light in all', () => {
    const toEye = unit([0, 1.6, 5]);
    const at = (x: number, rough: number) => glowAt([x, 0, 5], up, toEye, rough, down, thin)[0];
    expect(at(0, 0.6)).toBeLessThan(at(0, 0));
    expect(at(0, 0.3)).toBeLessThan(at(0, 0));
    expect(at(0, 0.6)).toBeLessThan(at(0, 0.3));
    expect(at(3, 0.6)).toBeGreaterThan(at(3, 0));
    // Under the middle the glow falls as the beam's width squared over the blurred width squared.
    const wide = down.widenPerM * 4.4;
    const blur = 0.6 * 0.6 * len([0, 1.6, 5]);
    expect(at(0, 0.6) / at(0, 0)).toBeCloseTo(wide * wide / (wide * wide + blur * blur), 9);
  });

  it('makes a beam of each shaft that comes down on its room\'s floor, with the light the pass lays in its mist on the mean', () => {
    const light = look.lightGroups[openings];
    const grain = look.fog.noiseFloor01 + look.fog.noiseGain / 2;
    let seen = 0;
    let split = 0;
    let faced = 0;
    // A look whose drifting grain has another mean: the beams' light goes with it.
    const coarse = { ...look, fog: { ...look.fog, noiseGain: look.fog.noiseGain * 2 + 1 } };
    const coarseGrain = coarse.fog.noiseFloor01 + coarse.fog.noiseGain / 2;
    expect(coarseGrain).not.toBeCloseTo(grain, 6);
    for (const id of ids) {
      const own = shafts.filter((s) => s.area === id);
      if (own.length === 0) continue;
      const floor = floors[id];
      const beams = glowBeamsOf(look, own, openings, floor, own.length);
      const coarser = glowBeamsOf(coarse, own, openings, floor, own.length);
      expect(coarser).toHaveLength(beams.length);
      coarser.forEach((beam, i) => { for (let k = 0; k < 3; k += 1) expect(beam.light[k]).toBeCloseTo(beams[i].light[k] * coarseGrain / grain, 9); });
      const down = own.filter((s) => s.along[1] < 0);
      expect(beams).toHaveLength(down.length);
      beams.forEach((beam, i) => {
        const shaft = down[i];
        const b = beamOf(shaft, look.inside.shaftSoft01);
        seen += 1;
        expect(beam.from).toEqual(b.from);
        expect(beam.along).toEqual(b.along);
        // The lit mist ends where the middle line meets the floor, and begins at the opening's face (at the light's start where it lies in none).
        expect(beam.from[1] + beam.along[1] * beam.endM).toBeCloseTo(floor, 9);
        if (b.face) {
          const at = [0, 1, 2].map((k) => beam.from[k] + beam.along[k] * beam.startM - b.face!.at[k]);
          expect(at[0] * b.face.out[0] + at[1] * b.face.out[1] + at[2] * b.face.out[2]).toBeCloseTo(0, 9);
          expect(beam.widenPerM * beam.startM).toBeCloseTo((b.face.half[0] + b.face.half[1]) / 2, 9);
          // A floor between the light's start and its opening: the lit mist would end before it begins, so no beam.
          faced += 1;
          expect(beam.startM).toBeGreaterThan(0);
          expect(glowBeamsOf(look, [shaft], openings, beam.from[1] + beam.along[1] * beam.startM / 2, 1)).toEqual([]);
        } else {
          expect(beam.startM).toBe(0);
          expect(beam.widenPerM).toBeCloseTo(shaft.halfWidthM / shaft.fromM, 9);
        }
        expect(beam.endM).toBeGreaterThan(beam.startM);
        const s = shaft.split;
        if (s) split += 1;
        const second = s && !b.face && s.crossEveryM !== undefined && s.crossPassM !== undefined ? s.crossPassM / s.crossEveryM : 1;
        const through = s ? (s.passM / s.everyM) * second * (1 + (s.haze01 ?? 0)) : 1;
        expect((s ? (s.passM / s.everyM) * second : 1) + hazeOf(b)).toBeCloseTo(through, 12);
        // What its spread leaves of the glow on the mean along the lit way (tests/world/spread.test.ts): 1 where the row names none.
        const left = spreadMeanOf(b, beam.startM, beam.endM);
        for (let k = 0; k < 3; k += 1) expect(beam.light[k]).toBeCloseTo(light.colour[k] * light.strength * airTintOf(shaft)[k] * beamGainOf(look, shaft.name) * through * grain * left, 12);
        expect(beam.light[0] + beam.light[1] + beam.light[2]).toBeGreaterThan(0);
      });
      // At most as many as asked for, in the shafts' own order; none where none is asked for.
      expect(glowBeamsOf(look, own, openings, floor, 0)).toEqual([]);
      if (beams.length > 1) expect(glowBeamsOf(look, own, openings, floor, 1)).toEqual([beams[0]]);
      // A floor over the light's start: no lit mist over it, no beam.
      expect(glowBeamsOf(look, own, openings, 1000, own.length)).toEqual([]);
      // A shaft that runs up has no glow over a floor to mirror.
      expect(glowBeamsOf(look, own.map((s) => ({ ...s, along: [s.along[0], -s.along[1], s.along[2]] as Triple })), openings, floor, own.length)).toEqual([]);
    }
    expect(seen).toBeGreaterThan(2);
    expect(split).toBeGreaterThan(0);
    expect(faced).toBeGreaterThan(0);
  });

  it('lays the mirror in the shader by the same lines, on the wet\'s own gloss alone, and leaves it out of the room\'s turned mirror', () => {
    for (const line of [
      'float sfGOn = uSfGlow * sfWetGloss * sfWetStand;',
      'if (uSfThrowTurned > 0.5) sfGOn = 0.0;',
      'vec3 sfGR = reflect(-sfGV, sfGN);',
      'float sfGMirror = 0.02 + 0.98 * pow(1.0 - clamp(dot(sfGN, sfGV), 0.0, 1.0), 5.0);',
      'float sfGSpread = material.roughness * material.roughness;',
      'float sfGT = clamp((dot(sfGA, sfGW) - sfGB * sfGD) / sfGDen, uSfGlowAlong[i].w, uSfGlowLight[i].w);',
      'float sfGS = sfGB * sfGT - sfGD;',
      'if (sfGS > 0.0) {',
      'float sfGWide = uSfGlowFrom[i].w * sfGT;',
      'float sfGW2 = max(sfGWide * sfGWide + sfGBlur * sfGBlur, 0.000001);',
      'float sfGDens = uSfGlowMist.x + uSfGlowMist.y * exp(-max(uSfGlowFrom[i].y + sfGA.y * sfGT - uSfGlowMist.w, 0.0) / uSfGlowMist.z);',
      'float sfGChord = min(2.0 * sfGWide / sqrt(sfGDen), uSfGlowLight[i].w - uSfGlowAlong[i].w);',
      'sfGSum += uSfGlowLight[i].rgb * (sfGDens * sfGChord * sfGWide * sfGWide / sfGW2 * exp(-dot(sfGC, sfGC) / sfGW2));',
      'reflectedLight.indirectSpecular += sfGSum * (sfGMirror * sfGOn);',
    ]) expect(glowLines.split(line), line).toHaveLength(2);
    expect(glowParsLines).toContain(`#define LOOK_GLOW ${GLOW_BEAMS}`);
    expect(wetMirrorAt(1)).toBeCloseTo(0.02, 12);
    // A surface that is handed the glow carries the look's own uniforms (the same objects, set by sample) and the
    // lines; one that is handed none carries neither, and the two are two programs.
    const name = surfaceNames(look)[0];
    const facts = { seed: config.seed, waterY: 0, pass: { uLookSee: { value: 1 } } };
    const drawn = (more: Record<string, unknown>) => {
      const material = surfaceMaterial(name, look, { ...facts, ...more } as never, 'up');
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as never, null as never);
      return { shader, key: material.customProgramCacheKey() };
    };
    const glow = glowUniforms();
    const thrown = thrownUniforms();
    const plain = drawn({});
    const lit = drawn({ glow });
    const both = drawn({ glow, thrown });
    expect(plain.shader.fragmentShader).not.toContain('#define LOOK_GLOW');
    expect(plain.shader.fragmentShader).not.toContain('uniform float uSfGlow;');
    expect(plain.shader.uniforms.uSfGlow).toBeUndefined();
    expect(lit.shader.fragmentShader).toContain(glowParsLines);
    expect(lit.shader.fragmentShader.split(glowLines)).toHaveLength(2);
    expect(lit.shader.fragmentShader.indexOf(glowLines)).toBeLessThan(lit.shader.fragmentShader.indexOf('#include <lights_fragment_end>'));
    expect(lit.shader.uniforms.uSfGlow).toBe(glow.uSfGlow);
    expect(lit.shader.uniforms.uSfGlowFrom).toBe(glow.uSfGlowFrom);
    expect(lit.shader.uniforms.uSfGlowAlong).toBe(glow.uSfGlowAlong);
    expect(lit.shader.uniforms.uSfGlowLight).toBe(glow.uSfGlowLight);
    expect(lit.shader.uniforms.uSfGlowMist).toBe(glow.uSfGlowMist);
    expect(lit.key).toBe(`${plain.key}-glow`);
    // Where water stands: the surface's own lines, laid with the glow alone, and the look file's two numbers.
    const stand = 'sfWetStand = mix(uSfGlowPatch.y, 1.0, smoothstep(0.42, 0.58, sfFbm(sfP / uSfGlowPatch.x + 71.0)));';
    expect(lit.shader.fragmentShader.split(stand)).toHaveLength(2);
    expect(lit.shader.fragmentShader.split('float sfWetStand = 1.0;')).toHaveLength(2);
    expect(lit.shader.fragmentShader.indexOf('float sfWetStand = 1.0;')).toBeLessThan(lit.shader.fragmentShader.indexOf(stand));
    expect(lit.shader.fragmentShader.indexOf(stand)).toBeLessThan(lit.shader.fragmentShader.indexOf(glowLines));
    expect(glowParsLines).toContain('uniform vec2 uSfGlowPatch;');
    const patch = lit.shader.uniforms.uSfGlowPatch.value as THREE.Vector2;
    expect(patch.x).toBe(look.inside.wetGlowPatchM);
    expect(patch.y).toBe(look.inside.wetGlowDamp01);
    expect(plain.shader.uniforms.uSfGlowPatch).toBeUndefined();
    // Both of the surface's lines for it stand behind the glow's own define: a surface without the glow knows neither.
    expect(lit.shader.fragmentShader.split('#if defined( LOOK_GLOW )\n// How far water stands')).toHaveLength(2);
    expect(lit.shader.fragmentShader.split('#if defined( LOOK_GLOW )\n    // Water stands in patches')).toHaveLength(2);
    expect(both.key).toBe(`${plain.key}-thrown-glow`);
    expect(drawn({ thrown }).key).toBe(`${plain.key}-thrown`);
    expect(both.shader.fragmentShader.split(glowLines)).toHaveLength(2);
  });

  it('is handed in by the look for the room the eye stands in, by sample, and put out under the open sky', () => {
    const index = readFileSync(resolve(root, 'src/world/index.ts'), 'utf8');
    expect(index.split('const glow = room ? air.glowOf(room.id, room.bounds, GLOW_BEAMS) : null;')).toHaveLength(2);
    expect(index.split('setGlow(outside.glow, glow ? glow.beams : [], glow ? glow.mist : [0, 0, 1, 0], look.inside.wetGlow01);')).toHaveLength(2);
    expect(index.split('setGlow(outside.glow, [], [0, 0, 1, 0], look.inside.wetGlow01);')).toHaveLength(2);
    const outside = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(outside.split('readonly glow: Glow = glowUniforms();')).toHaveLength(2);
    expect(outside.split('thrown: this.thrown, glow: this.glow }')).toHaveLength(3);
    const air = readFileSync(resolve(root, 'src/world/air.ts'), 'utf8');
    expect(air.split('beams: glowBeamsOf(look, this.facts.shafts.filter((s) => s.area === id), openings, floor, most),')).toHaveLength(2);
    // The mirrored glow and the mist's pass take the room's mist from one function (restated Dec 7, 2026, with
    // `inside.lowMistTimesByArea`: the room's own low mist reaches both).
    expect(air.split('mist: [...roomMistOf(look, id), floor],')).toHaveLength(2);
    expect(air.split('uMist: { value: new THREE.Vector4(...roomMistOf(look, id), floor) },')).toHaveLength(2);
  });
});
