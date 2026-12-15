// The air of the inside (src/world/air.ts): how much of a shaft's light stands at a point of the air, how dense
// the mist is at a height, what the mist's pass is handed for a sample, where the specks of dust lie, and that
// the look lays both into a clean sample of a room and into no other. Nothing here draws: the pictures are held
// by the stills beside the hall's picture.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { InsideAir, airFrag, airTintOf, beamGainOf, beamOf, beamShareAt, dustBoxOf, floorsOf, hazeOf, lampGlowOf, mistAt, mistShareAt, murkBeamOf, roomMurkOf, specksOf } from '../../src/world/air.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { InsideLook, type Shaft, cutOf, shaftsOf, splitShareAt } from '../../src/world/inside.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';
import { LIGHT_VIEW } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; tiers: Record<string, unknown>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; floor_y?: number; fog_end_m?: number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const openings = config.look.lightGroups[2];
const n = look.inside;
const light = look.lightGroups[openings];
const shafts = new InsideLook({ look, layout, openings }).shafts;
const areas = areasOf(layout);
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
// A room with shafts whose middle stands in itself: the eyes are put there.
const room = areas.find((a) => !a.outside && areaAt(areas, middle(a))?.id === a.id && shafts.some((s) => s.area === a.id))!;
const roomShafts = shafts.filter((s) => s.area === room.id);
const eyesAt = (p: number[]) => ({ things: [], eyes: { p: p as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] } });
// A cube of noise of this file's own: the pass is handed the one it is given, whatever it holds.
const noise = new THREE.Data3DTexture(new Uint8Array(8), 2, 2, 2);
const airOf = (seed = config.seed) => new InsideAir({ look, seed, shafts, floors: floorsOf(layout), noise, openings, steps: marchStepsOf(look.fog) });

// A shaft of this file's own, straight down through a flat hole in a roof: its numbers are told here, apart from the layout.
const down: Shaft = { area: 'a room of this test', name: 'a hole of this test', at: [0, 5, 0], through: [0, 5, 0], along: [0, -1, 0], halfWidthM: 1, fromM: 10, tint: [1, 1, 1], opening: { centre: [0, 5, 0], size: [2, 0.4, 1], out: 1 } };
const softM = 0.1;

describe('the share of a shaft\'s light at a point of the air', () => {
  const beam = beamOf(down, n.shaftSoft01);
  // The light's place, the face it leaves by and where a ray past a place on that face stands at a height: by this file's own arithmetic.
  const fromY = down.through[1] + down.fromM;
  const faceY = down.opening!.centre[1] - down.opening!.size[1] / 2;
  const under = (xOnFace: number, y: number) => xOnFace * (fromY - y) / (fromY - faceY);

  it('starts the light behind the opening and leaves by the face the light goes out of', () => {
    expect(beam.from).toEqual([0, fromY, 0]);
    expect(beam.face?.at).toEqual([0, faceY, 0]);
    expect(beam.face?.out).toEqual([0, -1, 0]);
    expect(beam.face?.half).toEqual([down.opening!.size[0] / 2, down.opening!.size[2] / 2]);
  });

  it('is whole under the opening, none beside it and none before the face the light leaves by', () => {
    expect(beamShareAt(beam, [0, 2, 0], softM)).toBe(1);
    expect(beamShareAt(beam, [0.5, 0, 0.2], softM)).toBe(1);
    expect(beamShareAt(beam, [3, 2, 0], softM)).toBe(0);
    expect(beamShareAt(beam, [0, 2, 1.5], softM)).toBe(0);
    // In the thickness of the roof and over it the air has none of this light, though it lies on the light's own line.
    expect(beamShareAt(beam, [0, faceY + 0.1, 0], softM)).toBe(0);
    expect(beamShareAt(beam, [0, 7, 0], softM)).toBe(0);
  });

  it('is cut by the opening\'s own edge, carried on from the light\'s place: a half on the edge\'s line, eased across the soft width', () => {
    const half = down.opening!.size[0] / 2;
    for (const y of [4, 2, 0]) {
      expect(beamShareAt(beam, [under(half, y), y, 0], softM)).toBeCloseTo(0.5, 6);
      expect(beamShareAt(beam, [under(half - softM / 2, y), y, 0], softM)).toBeCloseTo(1, 6);
      expect(beamShareAt(beam, [under(half + softM / 2, y), y, 0], softM)).toBeCloseTo(0, 6);
      // A quarter of the soft width in from the edge's line: the eased three quarters, t t (3 - 2 t).
      expect(beamShareAt(beam, [under(half - softM / 4, y), y, 0], softM)).toBeCloseTo(0.75 * 0.75 * (3 - 1.5), 6);
    }
    // The other pair of edges cuts as well: the hole is half as long that way.
    const halfZ = down.opening!.size[2] / 2;
    expect(beamShareAt(beam, [0, 2, under(halfZ, 2)], softM)).toBeCloseTo(0.5, 6);
    // The shaft widens as it falls: a place whole at the floor lies outside the hole's own outline.
    expect(under(half, 0)).toBeGreaterThan(half);
  });

  it('is a round cone with a soft rim where the layout gives the shaft no opening', () => {
    const { opening: _none, ...bare } = down;
    const cone = beamOf(bare, n.shaftSoft01);
    expect(cone.face).toBeNull();
    const angle = Math.atan2(bare.halfWidthM, bare.fromM);
    expect(cone.cone[0]).toBeCloseTo(Math.cos(angle), 12);
    expect(cone.cone[1]).toBeCloseTo(Math.cos(angle * (1 - n.shaftSoft01)), 12);
    const at = (a: number, d: number): [number, number, number] => [Math.sin(a) * d, fromY - Math.cos(a) * d, 0];
    expect(beamShareAt(cone, at(0, 12), softM)).toBe(1);
    expect(beamShareAt(cone, at(angle * 1.2, 12), softM)).toBe(0);
    // Halfway between the two cosines: a half.
    const mid = Math.acos((cone.cone[0] + cone.cone[1]) / 2);
    expect(beamShareAt(cone, at(mid, 12), softM)).toBeCloseTo(0.5, 6);
  });

  it('gives every shaft of the layout its whole light on its own line a little below its face, or its edge\'s share there', () => {
    expect(shafts.length).toBeGreaterThan(0);
    for (const s of shafts) {
      const b = beamOf(s, n.shaftSoft01);
      const p: [number, number, number] = [s.through[0] + s.along[0] * 2, s.through[1] + s.along[1] * 2, s.through[2] + s.along[2] * 2];
      const share = beamShareAt(b, p, n.shaftEdgeSoftM);
      // The light's line goes through the middle of the opening: where it leaves by the face, it is inside the face or on its edge.
      expect(share, s.name).toBeGreaterThanOrEqual(0.5 - 1e-6);
      const before: [number, number, number] = [s.through[0] - s.along[0] * 2, s.through[1] - s.along[1] * 2, s.through[2] - s.along[2] * 2];
      if (b.face) expect(beamShareAt(b, before, n.shaftEdgeSoftM), s.name).toBe(0);
    }
  });
});

describe('the gaps the light of an opening comes through', () => {
  // Gaps of this file's own across the hole of `down`: every half metre, a fifth of a metre wide, none of them wandering.
  const split = { across: [1, 0, 0] as [number, number, number], everyM: 0.5, passM: 0.2, softM: 0.05, wanderM: 0, wanderEveryM: 1 };
  const whole = beamOf(down, n.shaftSoft01);
  const gapped = beamOf({ ...down, split }, n.shaftSoft01);
  const fromY = down.through[1] + down.fromM;
  const faceY = down.opening!.centre[1] - down.opening!.size[1] / 2;
  const under = (onFace: number, y: number) => onFace * (fromY - y) / (fromY - faceY);

  it('lets the light through in rays side by side: whole in a gap, none between two, a half at a gap\'s edge, and carried on from the light\'s place as the opening\'s own edge is', () => {
    expect(whole.split).toBeNull();
    expect(gapped.split).toEqual(split);
    for (const y of [4, 2, 0]) {
      expect(beamShareAt(gapped, [under(0, y), y, 0], softM)).toBe(1);
      expect(beamShareAt(gapped, [under(split.everyM, y), y, 0], softM)).toBeCloseTo(1, 9);
      expect(beamShareAt(gapped, [under(-split.everyM, y), y, 0], softM)).toBeCloseTo(1, 9);
      expect(beamShareAt(gapped, [under(split.everyM / 2, y), y, 0], softM)).toBe(0);
      expect(beamShareAt(gapped, [under(split.passM / 2, y), y, 0], softM)).toBeCloseTo(0.5, 9);
      // Along the gaps, not across them, the light is as it is without them.
      expect(beamShareAt(gapped, [under(0, y), y, under(0.3, y)], softM)).toBe(beamShareAt(whole, [under(0, y), y, under(0.3, y)], softM));
      for (let k = -20; k <= 20; k += 1) {
        const onFace = k * 0.057;
        const p: [number, number, number] = [under(onFace, y), y, under(0.1, y)];
        expect(beamShareAt(gapped, p, softM)).toBeCloseTo(beamShareAt(whole, p, softM) * splitShareAt(split, onFace), 9);
      }
    }
    // Before the face the light leaves by there is none, gaps or not.
    expect(beamShareAt(gapped, [0, faceY + 0.1, 0], softM)).toBe(0);
  });

  it('is handed to the mist and to the dust as two fours for each shaft, from the look file\'s row, and as no gaps for a shaft with no row (`inside.shaftSplitByFire`)', () => {
    const withGaps = shafts.filter((s) => s.split);
    expect(withGaps.length).toBe(Object.keys(n.shaftSplitByFire).length);
    expect(withGaps.length).toBeGreaterThan(0);
    expect(airFrag(24, 3)).toContain('uniform vec4 uSplit[3];');
    expect(airFrag(24, 3)).toContain('uniform vec4 uGap[3];');
    expect(airFrag(12, 0)).toContain('uniform vec4 uSplit[1];');
    expect(airFrag(24, 3)).toContain('uSoftM, uSplit[k], uGap[k])');
    const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 100);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const ctx = { camera, sceneTarget: { texture: new THREE.Texture(), depthTexture: new THREE.Texture() }, sample: { dither: 0 }, time: 3, width: 640, height: 360, diagnostic: null } as unknown as SampleContext;
    const air = airOf();
    const rooms = areas.filter((a) => !a.outside && shafts.some((s) => s.area === a.id));
    let gaps = 0;
    let none = 0;
    for (const a of rooms) {
      const mine = shafts.filter((s) => s.area === a.id);
      const u = air.passOf(a.id, a.bounds, ctx).uniforms;
      expect(u.uSplit.value.length).toBe(mine.length);
      expect(u.uGap.value.length).toBe(mine.length);
      const clouds = (air.dustOf(a.id, a.bounds, ctx).children as THREE.Points[]).map((c) => (c.material as THREE.ShaderMaterial).uniforms);
      const dusty = mine.filter((s) => specksOf(config.seed, s, dustBoxOf(s, a.bounds, n.shaftEdgeSoftM), look.dust.perCubicM).length > 0);
      expect(clouds.length).toBe(dusty.length);
      mine.forEach((s, i) => {
        const row = n.shaftSplitByFire[s.name];
        const wantSplit = row ? [...s.split!.across, row.everyM] : [0, 0, 0, 0];
        const wantGap = row ? [row.passM, row.softM, row.wanderM, row.wanderEveryM] : [0, 1, 0, 1];
        expect(u.uSplit.value[i].toArray(), s.name).toEqual(wantSplit);
        expect(u.uGap.value[i].toArray(), s.name).toEqual(wantGap);
        const d = dusty.indexOf(s);
        if (d >= 0) {
          expect(clouds[d].uSplit.value.toArray(), s.name).toEqual(wantSplit);
          expect(clouds[d].uGap.value.toArray(), s.name).toEqual(wantGap);
        }
        if (row) gaps += 1;
        else none += 1;
      });
    }
    expect(gaps).toBe(withGaps.length);
    expect(none).toBeGreaterThan(0);
  });
});

describe('the mist of a room', () => {
  const grain = (v: number) => look.fog.noiseFloor01 + look.fog.noiseGain * v;

  it('is the thin mist all through and the low mist on the floor, which thins by its own height', () => {
    expect(n.mistPerM).toBeGreaterThan(0);
    expect(n.lowMistPerM).toBeGreaterThan(0);
    expect(n.lowMistHeightM).toBeGreaterThan(0);
    expect(mistAt(look, 0, 0.5)).toBeCloseTo((n.mistPerM + n.lowMistPerM) * grain(0.5), 12);
    expect(mistAt(look, n.lowMistHeightM, 0.5)).toBeCloseTo((n.mistPerM + n.lowMistPerM / Math.E) * grain(0.5), 12);
    expect(mistAt(look, 3 * n.lowMistHeightM, 0.5)).toBeCloseTo((n.mistPerM + n.lowMistPerM * Math.exp(-3)) * grain(0.5), 12);
    // Under the floor it is what it is on the floor, and far over it the thin mist alone is left.
    expect(mistAt(look, -1, 0.5)).toBe(mistAt(look, 0, 0.5));
    expect(mistAt(look, 1000 * n.lowMistHeightM, 0.5)).toBeCloseTo(n.mistPerM * grain(0.5), 12);
  });

  it('drifts in the fog\'s own grain', () => {
    expect(mistAt(look, 1, 0)).toBeCloseTo((n.mistPerM + n.lowMistPerM * Math.exp(-1 / n.lowMistHeightM)) * look.fog.noiseFloor01, 12);
    expect(mistAt(look, 1, 1)).toBeGreaterThan(mistAt(look, 1, 0));
  });

  it('is refused where a number of it is under 0, or its height not over 0', () => {
    const with_ = (change: Partial<typeof n>) => () => new InsideAir({ look: { ...look, inside: { ...n, ...change } }, seed: config.seed, shafts, floors: {}, noise, openings, steps: 1 });
    expect(with_({ mistPerM: -0.01 })).toThrow(/mist/);
    expect(with_({ lowMistPerM: -0.01 })).toThrow(/mist/);
    expect(with_({ lowMistHeightM: 0 })).toThrow(/low mist/);
    expect(with_({ shaftMistTimes: -1 })).toThrow(/shaft's light/);
    expect(with_({})).not.toThrow();
  });
});

describe('the mist\'s pass', () => {
  const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 100);
  camera.position.set(...(middle(room) as [number, number, number]));
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const texture = new THREE.Texture();
  const depthTexture = new THREE.Texture();
  const ctx = { camera, sceneTarget: { texture, depthTexture }, sample: { dither: 0.25 }, time: 7, width: 640, height: 360, diagnostic: null } as unknown as SampleContext;

  it('marches the steps it is told through as many shafts as the room has, and reads the sample by the names the floating words need', () => {
    const text = airFrag(24, 3);
    expect(text).toContain('const int STEPS = 24;');
    expect(text).toContain('const int SHAFTS = 3;');
    expect(text).toContain('uniform vec3 uLight[3];');
    // A room without a shaft still has its mist: the lists keep one place, and the loop runs no turn.
    expect(airFrag(12, 0)).toContain('uniform vec3 uLight[1];');
    expect(airFrag(12, 0)).toContain('const int SHAFTS = 0;');
    expect(text).toContain('texelFetch(tColor, px, 0)');
    expect(text).toContain('texelFetch(tDepth, px, 0)');
  });

  it('is handed the room\'s box and floor, the look file\'s mist and each shaft\'s light for a sphere of air', () => {
    const air = airOf();
    const pass = air.passOf(room.id, room.bounds, ctx);
    const u = pass.uniforms;
    expect(pass.fragmentShader).toBe(airFrag(marchStepsOf(look.fog), roomShafts.length));
    expect(u.uBoxMin.value.toArray()).toEqual([...room.bounds.min]);
    expect(u.uBoxMax.value.toArray()).toEqual([...room.bounds.max]);
    const floor = layout.areas.find((a) => String(a.id) === room.id)!.floor_y;
    expect(u.uMist.value.toArray()).toEqual([n.mistPerM, n.lowMistPerM, n.lowMistHeightM, typeof floor === 'number' ? floor : room.bounds.min[1]]);
    expect(u.uSoftM.value).toBe(n.shaftEdgeSoftM);
    expect(u.uNoise.value.toArray()).toEqual([look.fog.noiseFloor01, look.fog.noiseGain]);
    expect(u.tNoise.value).toBe(noise);
    expect(u.uLight.value.length).toBe(roomShafts.length);
    roomShafts.forEach((s, i) => {
      const b = beamOf(s, n.shaftSoft01);
      for (let k = 0; k < 3; k += 1) expect(u.uLight.value[i].toArray()[k]).toBeCloseTo(light.colour[k] * light.strength * airTintOf(s)[k] * n.shaftMistTimes * (n.shaftMistTimesByFire[s.name] ?? 1) / (4 * Math.PI), 12);
      expect(u.uFrom.value[i].toArray()).toEqual(b.from);
      expect(u.uAlong.value[i].toArray()).toEqual([...s.along]);
      // A round cone has no face: its first number is under 0, its second is how far ahead of the light's start it passes its place (there a cone's gaps are counted).
      expect(u.uHalf.value[i].toArray()).toEqual(b.face ? b.face.half : [-1, b.throughM]);
      expect(u.uFaceAt.value[i].toArray()).toEqual(b.face ? b.face.at : [0, 0, 0]);
    });
    // What the room throws back, on the look file's one plain grey: the mean of the soft light above and below.
    const back = light.strength * n.bounce01 * (1 + n.bounceBelowTimes) / 2 / Math.PI * look.standIn.albedo01;
    for (let k = 0; k < 3; k += 1) expect(u.uAmbient.value.toArray()[k]).toBeCloseTo(light.colour[k] * back, 12);
  });

  it('is murk in place of mist for an eye under a room\'s water: as thick as the water\'s own length of sight, lit from above in the water\'s own hue, and only under the water\'s top', () => {
    const water = look.water;
    const air = airOf();
    // No water handed in, or an eye over it: the mist as it was.
    const dryPass = air.passOf(room.id, room.bounds, ctx).uniforms;
    expect(dryPass.uSunk.value.toArray()).toEqual([0, 1 / water.roomSightM, 0, 0]);
    const eyeY = camera.position.y;
    expect(air.passOf(room.id, room.bounds, ctx, eyeY - 0.5).uniforms.uSunk.value.toArray()).toEqual([eyeY - 0.5, 1 / water.roomSightM, 0, 0]);
    // The eye under the water's top: the switch is on, with the top's own height.
    expect(air.passOf(room.id, room.bounds, ctx, eyeY + 0.5).uniforms.uSunk.value.toArray()).toEqual([eyeY + 0.5, 1 / water.roomSightM, 1, 0]);
    // And off again at the next sample with no water.
    expect(air.passOf(room.id, room.bounds, ctx).uniforms.uSunk.value.toArray()).toEqual([0, 1 / water.roomSightM, 0, 0]);
    // The murk's own light: its colour, by the look file's share, of the daylight the room throws on its water from all round.
    const on = light.strength * n.bounce01 * (1 + n.bounceBelowTimes) / 2 * water.roomMurkLight;
    const murk = roomMurkOf(look, openings);
    for (let k = 0; k < 3; k += 1) {
      expect(murk[k]).toBeCloseTo(water.roomMurkColour[k] * light.colour[k] * on, 12);
      expect(dryPass.uMurk.value.toArray()[k]).toBeCloseTo(murk[k], 12);
    }
    // What it gives back of a shaft: its hue (its largest share whole) by the same share; no brighter than the shaft, and of the murk's colour.
    const beam = murkBeamOf(look);
    const most = Math.max(...water.roomMurkColour);
    for (let k = 0; k < 3; k += 1) {
      expect(beam[k]).toBeCloseTo(water.roomMurkColour[k] / most * water.murkLight, 12);
      expect(dryPass.uMurkBeam.value.toArray()[k]).toBeCloseTo(beam[k], 12);
    }
    expect(Math.max(...beam)).toBeCloseTo(water.murkLight, 12);
    expect(murkBeamOf({ ...look, water: { ...water, roomMurkColour: [0, 0, 0] } })).toEqual([0, 0, 0]);
    // A grey green, paler and cooler than the swamp's olive murk: green over red and over blue, each over the swamp's own, and no brighter than a half.
    // Restated at 9:37 PM MT, Dec 5, 2026, before any push of it: the line first asked red over blue, written before a frame was measured; beside S10 the measured
    // colour holds blue over red (the room's warm light turns it back in the frame), so green over both is what is asked.
    expect(water.roomMurkColour[1]).toBeGreaterThan(water.roomMurkColour[0]);
    expect(water.roomMurkColour[1]).toBeGreaterThan(water.roomMurkColour[2]);
    for (let k = 0; k < 3; k += 1) expect(water.roomMurkColour[k]).toBeGreaterThan(water.murkColour[k]);
    expect(Math.max(...water.roomMurkColour)).toBeLessThanOrEqual(0.5);
    expect(water.roomMurkColour[2] / water.roomMurkColour[1]).toBeGreaterThan(water.murkColour[2] / water.murkColour[1]);
    expect(water.roomMurkLight).toBeGreaterThan(0);
    // The march: under the top alone, with the drift's grain, the light less the deeper the place lies; over it the mist stays.
    const text = airFrag(24, 3);
    expect(text).toContain('if (uSunk.z > 0.5 && p.y < uSunk.x) {');
    expect(text).toContain('dens = uSunk.y * (uNoise.x + uNoise.y * n);');
    expect(text).toContain('S = (uMurk + (S - uAmbient) * uMurkBeam) * exp(-(uSunk.x - p.y) * uSunk.y);');
    expect(text.indexOf('if (uSunk.z > 0.5 && p.y < uSunk.x) {')).toBeGreaterThan(text.indexOf('S += uLight[k] * beamShare('));
    expect(text.indexOf('if (uSunk.z > 0.5 && p.y < uSunk.x) {')).toBeLessThan(text.indexOf('float a = exp(-dens * stepLen);'));
  });

  it('sends a shaft\'s light toward the eyes by the look file\'s gain, and leaves the light the room throws back as it is', () => {
    // One share in the whole sphere, times the gain: the beam stands against the haze beside it.
    expect(n.shaftMistTimes).toBeGreaterThanOrEqual(1);
    expect(beamGainOf(look)).toBeCloseTo(n.shaftMistTimes / (4 * Math.PI), 12);
    const of = (times: number) => {
      const other = { ...look, inside: { ...n, shaftMistTimes: times } };
      return new InsideAir({ look: other, seed: config.seed, shafts, floors: floorsOf(layout), noise, openings, steps: marchStepsOf(look.fog) }).passOf(room.id, room.bounds, ctx).uniforms;
    };
    const one = of(1);
    const three = of(3);
    expect(roomShafts.length).toBeGreaterThan(0);
    roomShafts.forEach((_s, i) => {
      for (let k = 0; k < 3; k += 1) expect(three.uLight.value[i].toArray()[k]).toBeCloseTo(3 * one.uLight.value[i].toArray()[k], 12);
    });
    expect(three.uAmbient.value.toArray()).toEqual(one.uAmbient.value.toArray());
    expect(three.uMist.value.toArray()).toEqual(one.uMist.value.toArray());
    // No gain leaves no beam in the mist.
    for (const v of of(0).uLight.value) expect(v.toArray()).toEqual([0, 0, 0]);
  });

  it('gives one shaft a share of its own of that gain by the name of its opening, and leaves a shaft with no row as it stands (the lead\'s note n2940 of Dec 5, 2026, point 4: `inside.shaftMistTimesByFire`)', () => {
    // A room with more shafts than one, so that a row is seen to leave its neighbours alone.
    const hall = areas.find((a) => !a.outside && shafts.filter((s) => s.area === a.id).length > 1)!;
    expect(hall).toBeDefined();
    const roomShafts = shafts.filter((s) => s.area === hall.id);
    const uniformsOf = (table: Record<string, number>) => {
      const other = { ...look, inside: { ...n, shaftMistTimesByFire: table } };
      return new InsideAir({ look: other, seed: config.seed, shafts, floors: floorsOf(layout), noise, openings, steps: marchStepsOf(look.fog) }).passOf(hall.id, hall.bounds, ctx).uniforms;
    };
    // With no row every shaft's light stands in the air by the one gain: the numbers of before the key (in the
    // shaft's air tint where it has one, which the case below holds).
    const plain = uniformsOf({});
    roomShafts.forEach((s, i) => {
      for (let k = 0; k < 3; k += 1) expect(plain.uLight.value[i].toArray()[k]).toBeCloseTo(light.colour[k] * light.strength * airTintOf(s)[k] * n.shaftMistTimes / (4 * Math.PI), 12);
    });
    expect(beamGainOf({ ...look, inside: { ...n, shaftMistTimesByFire: {} } }, roomShafts[0].name)).toBe(beamGainOf(look));
    expect(beamGainOf(look, 'a hole nobody cut')).toBe(beamGainOf(look));
    // A row moves its own shaft's light in the air by its number, and no other shaft's, nor the mist, nor what the room throws back.
    for (const named of roomShafts.map((s) => s.name)) for (const times of [0.25, 2.5]) {
      const own = uniformsOf({ [named]: times });
      roomShafts.forEach((s, i) => {
        const by = s.name === named ? times : 1;
        for (let k = 0; k < 3; k += 1) expect(own.uLight.value[i].toArray()[k]).toBeCloseTo(by * plain.uLight.value[i].toArray()[k], 12);
      });
      expect(own.uAmbient.value.toArray()).toEqual(plain.uAmbient.value.toArray());
      expect(own.uMist.value.toArray()).toEqual(plain.uMist.value.toArray());
      expect(beamGainOf({ ...look, inside: { ...n, shaftMistTimesByFire: { [named]: times } } }, named)).toBeCloseTo(times * n.shaftMistTimes / (4 * Math.PI), 12);
    }
    const named = roomShafts[1].name;
    // The light on the stone is not the air's: the shaft's tint is the same with a row and without.
    const lit = (table: Record<string, number>) => new InsideLook({ look: { ...look, inside: { ...n, shaftMistTimesByFire: table } }, layout, openings });
    expect(lit({ [named]: 2.5 }).shafts).toEqual(lit({}).shafts);
    expect(lit({ [named]: 2.5 }).cones.map((c) => [c.color.toArray(), c.intensity])).toEqual(lit({}).cones.map((c) => [c.color.toArray(), c.intensity]));
    // The look file's own rows: each names a shaft of the layout, has a number of 0 or more, and is read as it is written.
    const table = lookFile.inside.shaftMistTimesByFire as Record<string, { times: number } | string>;
    const rows = Object.keys(table).filter((name) => name !== 'note');
    expect(Object.keys(n.shaftMistTimesByFire).sort()).toEqual([...rows].sort());
    for (const name of rows) {
      expect(shafts.map((s) => s.name)).toContain(name);
      expect(n.shaftMistTimesByFire[name]).toBe((table[name] as { times: number }).times);
      expect(n.shaftMistTimesByFire[name]).toBeGreaterThanOrEqual(0);
      expect(beamGainOf(look, name)).toBeCloseTo(n.shaftMistTimesByFire[name] * n.shaftMistTimes / (4 * Math.PI), 12);
    }
    // A name the layout does not carry and a number under 0 are loud failures.
    expect(() => lit({ 'a hole nobody cut': 1 })).toThrow(/a hole nobody cut/);
    const ids = layout.areas.map((a) => String(a.id));
    const withRow = (name: string, times: number) => ({ ...lookFile, inside: { ...lookFile.inside, shaftMistTimesByFire: { ...lookFile.inside.shaftMistTimesByFire, [name]: { times, timesNote: 'a row of the test' } } } });
    expect(() => readLook(withRow(named, -0.1), config.look.lightGroups, ids)).toThrow(/under 0/);
    expect(readLook(withRow(named, 0), config.look.lightGroups, ids).inside.shaftMistTimesByFire[named]).toBe(0);
  });

  it('lights a shaft\'s air in a colour of its own where its row names one, and leaves its light on the stone as it stands (the lead\'s note n3047 of Dec 6, 2026, line 2: the hall of roots beside S07, a lit far end; the note n2720, point 2: that hole cool and dim on the stone; `airTint` of `inside.shaftMistTimesByFire`)', () => {
    const file = lookFile.inside.shaftMistTimesByFire as Record<string, Record<string, unknown> | string>;
    const rows = Object.keys(file).filter((name) => name !== 'note' && (file[name] as Record<string, unknown>).airTint !== undefined);
    // The look file names one for a shaft at least, each with its note, and each is read as it is written.
    expect(rows.length).toBeGreaterThan(0);
    expect(Object.keys(n.shaftAirTintByFire).sort()).toEqual([...rows].sort());
    for (const name of rows) {
      const row = file[name] as { airTint: number[]; airTintNote: string };
      expect(row.airTintNote.length, name).toBeGreaterThan(0);
      expect(n.shaftAirTintByFire[name], name).toEqual(row.airTint);
      const shaft = shafts.find((s) => s.name === name)!;
      expect(shaft, name).toBeDefined();
      // The shaft carries both: the air's colour, and its tint for the stone, which the row does not move.
      expect(shaft.airTint, name).toEqual(row.airTint);
      expect(shaft.tint, name).toEqual(n.shaftTintByFire[name] ?? [1, 1, 1]);
      expect(airTintOf(shaft), name).toEqual(row.airTint);
      expect(airTintOf(shaft), name).not.toEqual(shaft.tint);
      // The pass lays the air's colour in the mist: the group's light times the air tint times the shaft's gain.
      const area = areas.find((a) => a.id === shaft.area)!;
      const roomShafts = shafts.filter((s) => s.area === area.id);
      const u = new InsideAir({ look, seed: config.seed, shafts, floors: floorsOf(layout), noise, openings, steps: marchStepsOf(look.fog) }).passOf(area.id, area.bounds, ctx).uniforms;
      const i = roomShafts.indexOf(shaft);
      for (let k = 0; k < 3; k += 1) {
        expect(u.uLight.value[i].toArray()[k], name).toBeCloseTo(light.colour[k] * light.strength * row.airTint[k] * beamGainOf(look, name), 12);
        expect(Math.abs(u.uLight.value[i].toArray()[k] - light.colour[k] * light.strength * shaft.tint[k] * beamGainOf(look, name)), name).toBeGreaterThan(1e-6);
      }
    }
    // A shaft whose row names none, and one with no row, has its tint in the air as on the stone.
    const plain = shafts.filter((s) => !rows.includes(s.name));
    expect(plain.length).toBeGreaterThan(0);
    for (const s of plain) { expect(s.airTint, s.name).toBeUndefined(); expect(airTintOf(s), s.name).toEqual(s.tint); }
    // The light on the stone is not the air's: without the air tint the shafts' cones stand with the same colour and strength.
    const named = rows[0];
    const without = { ...look, inside: { ...n, shaftAirTintByFire: {} } };
    const cones = (l: typeof look) => new InsideLook({ look: l, layout, openings }).cones.map((c) => [c.color.toArray(), c.intensity]);
    expect(cones(without)).toEqual(cones(look));
    expect(new InsideLook({ look: without, layout, openings }).shafts.find((s) => s.name === named)!.airTint).toBeUndefined();
    // A share under 0 and a colour of nothing are loud failures.
    const ids = layout.areas.map((a) => String(a.id));
    const withTint = (airTint: number[]) => ({ ...lookFile, inside: { ...lookFile.inside, shaftMistTimesByFire: { ...lookFile.inside.shaftMistTimesByFire, [named]: { ...(file[named] as Record<string, unknown>), airTint } } } });
    expect(() => readLook(withTint([1, -0.1, 1]), config.look.lightGroups, ids)).toThrow(/air tint/);
    expect(() => readLook(withTint([0, 0, 0]), config.look.lightGroups, ids)).toThrow(/air tint/);
    expect(readLook(withTint([0.5, 0.25, 0.125]), config.look.lightGroups, ids).inside.shaftAirTintByFire[named]).toEqual([0.5, 0.25, 0.125]);
  });

  it('holds a share of a shaft\'s whole light in the mist between its rays, by its row\'s own number, and leaves the stone and a row without the number as they stand (the lead\'s note n3045 of Dec 5, 2026: the log run beside S06, whose rays stand in a glow of their own light; `haze01` of `inside.shaftSplitByFire`)', () => {
    const file = lookFile.inside.shaftSplitByFire as Record<string, Record<string, unknown> | string>;
    const hazed = shafts.filter((s) => s.split && s.split.haze01 !== undefined);
    expect(hazed.length).toBeGreaterThan(0);
    // Not every row names it: a row without the number keeps plain air between its rays.
    const dry = shafts.filter((s) => s.split && s.split.haze01 === undefined);
    expect(dry.length).toBeGreaterThan(0);
    for (const s of dry) expect(hazeOf(beamOf(s, n.shaftSoft01)), s.name).toBe(0);
    for (const s of shafts.filter((x) => !x.split)) {
      const b = beamOf(s, n.shaftSoft01);
      expect(hazeOf(b), s.name).toBe(0);
      expect(mistShareAt(b, [s.through[0] + s.along[0], s.through[1] + s.along[1], s.through[2] + s.along[2]], n.shaftEdgeSoftM)).toBe(beamShareAt(b, [s.through[0] + s.along[0], s.through[1] + s.along[1], s.through[2] + s.along[2]], n.shaftEdgeSoftM));
    }
    for (const s of hazed) {
      const row = file[s.name] as Record<string, number>;
      const split = s.split!;
      // The number is the look file's own, under its own name, a share.
      expect(split.haze01, s.name).toBe(row.haze01);
      expect(split.haze01!).toBeGreaterThan(0);
      expect(split.haze01!).toBeLessThanOrEqual(1);
      expect(typeof (file[s.name] as Record<string, unknown>).haze01Note).toBe('string');
      const b = beamOf(s, n.shaftSoft01);
      // The haze is that share of what the gaps let through on the mean: a gap's width over the step to the next, each way the row names.
      const second = !b.face && split.crossEveryM !== undefined && split.crossPassM !== undefined ? split.crossPassM / split.crossEveryM : 1;
      expect(hazeOf(b)).toBeCloseTo(split.haze01! * split.passM / split.everyM * second, 12);
      expect(hazeOf(b)).not.toBeCloseTo(split.haze01! * split.everyM / split.passM * second, 6);
      expect(hazeOf(b)).not.toBeCloseTo(split.haze01!, 6);
      expect(hazeOf({ ...b, split: { ...split, haze01: split.haze01! / 2 } })).toBeCloseTo(hazeOf(b) / 2, 12);
      expect(hazeOf({ ...b, split: { ...split, passM: split.passM / 2 } })).toBeCloseTo(hazeOf(b) / 2, 12);
      expect(hazeOf({ ...b, split: { ...split, everyM: split.everyM * 2 } })).toBeCloseTo(hazeOf(b) / 2, 12);
      expect(hazeOf({ ...b, split: null })).toBe(0);
      // A ray stays lighter than the haze beside it, and the haze is seen: a glow, no wall of light and no dark gap.
      expect(hazeOf(b)).toBeGreaterThan(0.05);
      expect(hazeOf(b)).toBeLessThan(0.5);
      // Across the light, a metre on from where it passes its place: in a ray the mist holds the ray and the haze,
      // between two rays the haze alone, beside the whole light nothing.
      const across = split.across;
      let inRay = 0;
      let between = 0;
      let beside = 0;
      // The walk across reaches past the light's own edge: a light under the open sky is wider than a hole's.
      const reach = Math.max(3, 2 * s.halfWidthM);
      for (let d = -reach; d <= reach; d += 0.004) {
        const p: [number, number, number] = [s.through[0] + s.along[0] + across[0] * d, s.through[1] + s.along[1] + across[1] * d, s.through[2] + s.along[2] + across[2] * d];
        const rays = beamShareAt(b, p, n.shaftEdgeSoftM);
        const whole = beamShareAt({ ...b, split: null }, p, n.shaftEdgeSoftM);
        const mist = mistShareAt(b, p, n.shaftEdgeSoftM);
        expect(mist).toBeCloseTo(rays + hazeOf(b) * whole, 12);
        expect(mist).toBeGreaterThanOrEqual(rays);
        if (whole === 0) { beside += 1; expect(mist).toBe(0); }
        if (whole === 1 && rays === 0) { between += 1; expect(mist).toBeCloseTo(hazeOf(b), 12); }
        if (whole === 1 && rays === 1) { inRay += 1; expect(mist).toBeCloseTo(1 + hazeOf(b), 12); }
      }
      expect(inRay).toBeGreaterThan(0);
      expect(between).toBeGreaterThan(0);
      expect(beside).toBeGreaterThan(0);
      // The pass is handed the same number for this shaft and 0 for a shaft without it, in the room's own order.
      const room = areas.find((a) => a.id === s.area)!;
      const roomShafts = shafts.filter((x) => x.area === room.id);
      const pass = new InsideAir({ look, seed: config.seed, shafts, floors: floorsOf(layout), noise, openings, steps: marchStepsOf(look.fog) }).passOf(room.id, room.bounds, ctx);
      expect(pass.uniforms.uHaze.value).toEqual(roomShafts.map((x) => hazeOf(beamOf(x, n.shaftSoft01))));
      expect(pass.uniforms.uHaze.value[roomShafts.indexOf(s)]).toBe(hazeOf(b));
      // The stone takes the rays alone: the sheet that cuts this shaft's light on the surfaces is the same without the number.
      const { haze01: _none, ...bare } = split;
      const plain = shaftsOf(layout, { ...n, shaftSplitByFire: { ...n.shaftSplitByFire, [s.name]: bare } }).find((x) => x.name === s.name)!;
      expect(plain.split!.haze01).toBeUndefined();
      const a = cutOf(s, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells);
      const c = cutOf(plain, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells);
      expect(a === null).toBe(c === null);
      if (a && c) expect(Array.from(a.share)).toEqual(Array.from(c.share));
      // And so do the specks' and the rays' own share.
      expect(beamShareAt(beamOf(plain, n.shaftSoft01), [s.through[0] + s.along[0], s.through[1] + s.along[1], s.through[2] + s.along[2]], n.shaftEdgeSoftM)).toBe(beamShareAt(b, [s.through[0] + s.along[0], s.through[1] + s.along[1], s.through[2] + s.along[2]], n.shaftEdgeSoftM));
    }
    // A room none of whose shafts names the number is handed 0 for each of them: plain air between its rays.
    const plainRooms = areas.filter((a) => !a.outside && shafts.some((x) => x.area === a.id) && !hazed.some((x) => x.area === a.id));
    expect(plainRooms.length).toBeGreaterThan(0);
    for (const room of plainRooms) {
      const pass = new InsideAir({ look, seed: config.seed, shafts, floors: floorsOf(layout), noise, openings, steps: marchStepsOf(look.fog) }).passOf(room.id, room.bounds, ctx);
      const handed = pass.uniforms.uHaze.value as number[];
      expect(handed.length, String(room.id)).toBeGreaterThan(0);
      for (const v of handed) expect(v, String(room.id)).toBe(0);
    }
    // On the card: one number a shaft, and a second line after the rays' own, the whole light of the opening at
    // that share (no gaps: the way across and the spacing are 0), before the place under a room's water is weighed.
    const text = airFrag(24, 3);
    expect(text).toContain('uniform float uHaze[3];');
    const rays = text.indexOf('for (int k = 0; k < SHAFTS; k++) S += uLight[k] * spreadShare(p, uFrom[k], uSpread[k]) * beamShare(');
    const haze = text.indexOf('for (int k = 0; k < SHAFTS; k++) if (uHaze[k] > 0.0) S += uLight[k] * spreadShare(p, uFrom[k], uSpread[k]) * (uHaze[k] * beamShare(p, uFrom[k], uAlong[k], uFaceAt[k], uFaceOut[k], uSideA[k], uSideB[k], uHalf[k], uCone[k], uSoftM, vec4(0.0), uGap[k]));');
    expect(rays).toBeGreaterThan(0);
    expect(haze).toBeGreaterThan(rays);
    expect(text.indexOf('if (uSunk.z > 0.5 && p.y < uSunk.x) {')).toBeGreaterThan(haze);
    expect(text.split('uHaze[k]').length - 1).toBe(2);
    // The look file's reader takes a row with or without the number, and refuses a share outside 0 to 1.
    const name = hazed[0].name;
    const withRow = (row: Record<string, unknown>) => readLook({ ...lookFile, inside: { ...lookFile.inside, shaftSplitByFire: { ...lookFile.inside.shaftSplitByFire, [name]: row } } }, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
    const row = file[name] as Record<string, unknown>;
    expect(withRow({ ...row, haze01: 0 }).inside.shaftSplitByFire[name].haze01).toBe(0);
    expect(withRow({ ...row, haze01: 1 }).inside.shaftSplitByFire[name].haze01).toBe(1);
    expect(() => withRow({ ...row, haze01: -0.1 })).toThrow(/a haze of -0\.1/);
    expect(() => withRow({ ...row, haze01: 1.5 })).toThrow(/a haze of 1\.5/);
    const { haze01: _gone, haze01Note: _note, ...rest } = row;
    expect(withRow(rest).inside.shaftSplitByFire[name].haze01).toBeUndefined();
  });

  it('is handed the sample: its picture and depth, its size, its time, its share of the dither and the eye', () => {
    const air = airOf();
    const u = air.passOf(room.id, room.bounds, ctx).uniforms;
    expect(u.tColor.value).toBe(texture);
    expect(u.tDepth.value).toBe(depthTexture);
    expect(u.uResolution.value.toArray()).toEqual([640, 360]);
    expect(u.uTime.value).toBe(7);
    expect(u.uDither.value).toBe(0.25);
    expect(u.uCamPos.value.toArray()).toEqual(middle(room));
    const want = new THREE.Matrix4().copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    expect(u.uInvViewProj.value.elements).toEqual(want.elements);
    // One pass for a room, made once; another room has its own.
    expect(air.passOf(room.id, room.bounds, ctx)).toBe(air.passOf(room.id, room.bounds, ctx));
    expect(air.passOf('another room', room.bounds, ctx)).not.toBe(air.passOf(room.id, room.bounds, ctx));
  });

  it('has the carried light glow in the mist round the flame: by the flame\'s colour and its strength inside, the fog\'s share and the glow\'s size and reach', () => {
    const l = look.lantern;
    // Nobody carries a light: no glow.
    const air = airOf();
    expect(air.passOf(room.id, room.bounds, ctx).uniforms.uLampColor.value.toArray()).toEqual([0, 0, 0]);
    expect(lampGlowOf(look, false)).toEqual([0, 0, 0]);
    // A light is carried: the pass has its place and what it gives the mist.
    const at: [number, number, number] = [middle(room)[0] + 0.5, middle(room)[1] - 0.25, middle(room)[2] - 1];
    air.setLantern(at);
    const u = air.passOf(room.id, room.bounds, ctx).uniforms;
    expect(u.uLampPos.value.toArray()).toEqual(at);
    expect(l.strength * n.lanternTimes * l.fogScatter).toBeGreaterThan(0);
    for (let k = 0; k < 3; k += 1) expect(u.uLampColor.value.toArray()[k]).toBeCloseTo(l.colour[k] * l.strength * n.lanternTimes * l.fogScatter, 12);
    expect(u.uLamp.value.toArray()).toEqual([l.nearM, l.reachM]);
    // In the mist of a room that has a number of its own (inside.lanternTimesByArea) the glow goes by that number.
    const dim = Object.keys(n.lanternTimesByArea)[0];
    expect(dim).toBeDefined();
    expect(dim).not.toBe(room.id);
    expect(n.lanternTimesByArea[dim]).not.toBe(n.lanternTimes);
    const dimmed = air.passOf(dim, room.bounds, ctx).uniforms.uLampColor.value.toArray();
    for (let k = 0; k < 3; k += 1) expect(dimmed[k]).toBeCloseTo(l.colour[k] * l.strength * n.lanternTimesByArea[dim] * l.fogScatter, 12);
    // It is put down again: the glow goes.
    air.setLantern(null);
    expect(air.passOf(room.id, room.bounds, ctx).uniforms.uLampColor.value.toArray()).toEqual([0, 0, 0]);
    // The sum stands in the pass, ended by the room's walls and by what the eyes meet, in the mist at the flame's height.
    const text = airFrag(12, 1);
    expect(text).toContain('float farT = min(tOut, along + uLamp.y);');
    expect(text).toContain('float nearT = max(tIn, along - uLamp.y);');
    expect(text).toContain('float lampDens = uMist.x + uMist.y * exp(-max(uLampPos.y - uMist.w, 0.0) / uMist.z);');
    expect(text).toContain('L += uLampColor * (0.0795775 * lampDens * max(atan((farT - along) / aside) - atan((nearT - along) / aside), 0.0) / aside);');
  });

  it('takes the fog\'s own steps for the tier, and keeps its bytes where the steps are the same', () => {
    const air = airOf();
    const pass = air.passOf(room.id, room.bounds, ctx);
    const first = pass.fragmentShader;
    air.setSteps(marchStepsOf(look.fog));
    expect(pass.fragmentShader).toBe(first);
    const other = Object.keys(look.fog.marchStepsByTier).map((t) => marchStepsOf(look.fog, t)).find((s) => s !== marchStepsOf(look.fog))!;
    air.setSteps(other);
    expect(pass.fragmentShader).toBe(airFrag(other, roomShafts.length));
    expect(pass.fragmentShader).not.toBe(first);
  });
});

describe('the dust in a shaft', () => {
  const box = { min: [-3, 0, -2] as [number, number, number], max: [3, 6, 2] as [number, number, number] };

  it('drifts in the box its shaft fills on the way to where it leaves the room', () => {
    const dustBox = dustBoxOf(down, box, softM);
    // From the opening's place down to the floor of the room.
    expect(dustBox.max[1]).toBe(down.through[1]);
    expect(dustBox.min[1]).toBe(box.min[1]);
    // As wide as the hole and its soft edge where the light comes in, and wider at the floor by the spread from the light's place.
    const spread = (down.fromM + (down.through[1] - box.min[1])) / down.fromM;
    expect(dustBox.max[0]).toBeCloseTo((down.opening!.size[0] / 2 + softM) * spread, 12);
    expect(dustBox.min[0]).toBeCloseTo(-(down.opening!.size[0] / 2 + softM) * spread, 12);
    expect(dustBox.max[2]).toBeCloseTo((down.opening!.size[2] / 2 + softM) * spread, 12);
    // It never leaves the room.
    const narrow = dustBoxOf(down, { min: [-0.5, 0, -2], max: [0.5, 6, 2] }, softM);
    expect([narrow.min[0], narrow.max[0]]).toEqual([-0.5, 0.5]);
  });

  it('is as many specks as the look file has to a cubic metre of that box, laid by the seed and the shaft\'s name alone', () => {
    const dustBox = dustBoxOf(down, box, softM);
    const size = [0, 1, 2].map((i) => dustBox.max[i] - dustBox.min[i]);
    const places = specksOf(config.seed, down, dustBox, look.dust.perCubicM);
    expect(places.length).toBe(3 * Math.round(size[0] * size[1] * size[2] * look.dust.perCubicM));
    expect(places.length).toBeGreaterThan(0);
    for (let i = 0; i < places.length; i += 1) {
      expect(places[i]).toBeGreaterThanOrEqual(0);
      expect(places[i]).toBeLessThan(size[i % 3]);
    }
    expect(specksOf(config.seed, down, dustBox, look.dust.perCubicM)).toEqual(places);
    expect(specksOf(config.seed + 1, down, dustBox, look.dust.perCubicM)).not.toEqual(places);
    expect(specksOf(config.seed, { ...down, name: 'another hole of this test' }, dustBox, look.dust.perCubicM)).not.toEqual(places);
    expect(specksOf(config.seed, down, dustBox, 2 * look.dust.perCubicM).length).toBeGreaterThan(places.length);
  });

  it('is one cloud for each shaft of the room, added over the picture and writing no depth, sized for the sample', () => {
    const air = airOf();
    const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 100);
    camera.updateProjectionMatrix();
    const ctx = { camera, sample: { dither: 0 }, time: 3, width: 640, height: 360, diagnostic: null } as unknown as SampleContext;
    const dust = air.dustOf(room.id, room.bounds, ctx);
    const clouds = dust.children as THREE.Points[];
    const want = roomShafts.filter((s) => specksOf(config.seed, s, dustBoxOf(s, room.bounds, n.shaftEdgeSoftM), look.dust.perCubicM).length > 0);
    expect(clouds.length).toBe(want.length);
    expect(clouds.length).toBeGreaterThan(0);
    clouds.forEach((cloud, i) => {
      const m = cloud.material as THREE.ShaderMaterial;
      expect(cloud.isPoints).toBe(true);
      expect(cloud.frustumCulled).toBe(false);
      expect(m.blending).toBe(THREE.AdditiveBlending);
      expect(m.depthWrite).toBe(false);
      expect(m.depthTest).toBe(true);
      expect(m.uniforms.uTime.value).toBe(3);
      expect(m.uniforms.uSizeM.value).toBe(look.dust.sizeM);
      expect(m.uniforms.uPxPerM.value).toBeCloseTo(360 * camera.projectionMatrix.elements[5] / 2, 12);
      for (let k = 0; k < 3; k += 1) expect(m.uniforms.uColour.value.toArray()[k]).toBeCloseTo(light.colour[k] * light.strength * want[i].tint[k] * look.dust.brightness / Math.PI, 12);
      const dustBox = dustBoxOf(want[i], room.bounds, n.shaftEdgeSoftM);
      expect(m.uniforms.uBoxMin.value.toArray()).toEqual(dustBox.min);
      expect((cloud.geometry.getAttribute('position') as THREE.BufferAttribute).array).toEqual(specksOf(config.seed, want[i], dustBox, look.dust.perCubicM));
    });
    expect(air.dustOf(room.id, room.bounds, ctx)).toBe(dust);
  });
});

describe('a sample of a room and its air', () => {
  const draw = (diagnostic: string | null) => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    hook.setPicture(eyesAt(middle(room)));
    const group = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    const texture = new THREE.Texture();
    const depthTexture = new THREE.Texture();
    const dustSeen: number[] = [];
    const last: (THREE.RawShaderMaterial | undefined)[] = [];
    const renderer = {
      setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined,
      render: (s: THREE.Object3D) => {
        let clouds = 0;
        s.traverse((o) => { if ((o as THREE.Points).isPoints) clouds += 1; });
        dustSeen.push(clouds);
      },
    };
    const ctx = { frame: { renderer }, camera, sceneTarget: { texture, depthTexture }, sample: { dither: 0 }, time: 0, width: 4, height: 2, diagnostic, lightGroup: null, accumulate: (m?: THREE.RawShaderMaterial) => last.push(m) } as unknown as SampleContext;
    hook.drawSample(ctx, { group, camera, picture: eyesAt(middle(room)) });
    return { hook, group, dustSeen, last, texture, depthTexture };
  };

  it('has the dust in the scene while the clean picture is drawn and the mist as its last pass, and leaves the scene as it was', () => {
    const { group, dustSeen, last, texture, depthTexture } = draw(null);
    expect(dustSeen.length).toBe(1);
    expect(dustSeen[0]).toBeGreaterThan(0);
    expect(last.length).toBe(1);
    const pass = last[0]!;
    expect(pass.fragmentShader).toBe(airFrag(marchStepsOf(look.fog), roomShafts.length));
    expect(pass.uniforms.tColor.value).toBe(texture);
    expect(pass.uniforms.tDepth.value).toBe(depthTexture);
    expect(group.children.length).toBe(0);
  });

  it('hands the mist the place of the light the tick\'s picture carries', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const at = [middle(room)[0], middle(room)[1] - 0.3, middle(room)[2] - 0.5];
    hook.setPicture({ ...eyesAt(middle(room)), carriedLight: at } as never);
    const last: (THREE.RawShaderMaterial | undefined)[] = [];
    const camera = new THREE.PerspectiveCamera();
    const renderer = { setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
    const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2, diagnostic: null, lightGroup: null, accumulate: (m?: THREE.RawShaderMaterial) => last.push(m) } as unknown as SampleContext;
    hook.drawSample(ctx, { group: new THREE.Scene(), camera, picture: eyesAt(middle(room)) });
    expect(last[0]!.uniforms.uLampPos.value.toArray()).toEqual(at);
    expect(last[0]!.uniforms.uLampColor.value.toArray()).toEqual(lampGlowOf(look, true));
    // The next tick's picture carries none: the glow goes.
    hook.setPicture(eyesAt(middle(room)));
    hook.drawSample(ctx, { group: new THREE.Scene(), camera, picture: eyesAt(middle(room)) });
    expect(last[1]!.uniforms.uLampColor.value.toArray()).toEqual([0, 0, 0]);
  });

  it('gives a diagnostic view of a room neither the dust nor the mist', () => {
    const { group, dustSeen, last } = draw(LIGHT_VIEW);
    expect(dustSeen).toEqual([0]);
    expect(last).toEqual([undefined]);
    expect(group.children.length).toBe(0);
  });

  it('marches the tier\'s own steps inside, as the fog does outside', () => {
    const { hook } = draw(null);
    const tier = Object.keys(config.tiers).find((t) => marchStepsOf(look.fog, t) !== marchStepsOf(look.fog))!;
    hook.beginFrame({} as never, 0, 1, tier);
    const last: (THREE.RawShaderMaterial | undefined)[] = [];
    const camera = new THREE.PerspectiveCamera();
    const renderer = { setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
    const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2, diagnostic: null, lightGroup: null, accumulate: (m?: THREE.RawShaderMaterial) => last.push(m) } as unknown as SampleContext;
    hook.drawSample(ctx, { group: new THREE.Scene(), camera, picture: eyesAt(middle(room)) });
    expect(last[0]!.fragmentShader).toBe(airFrag(marchStepsOf(look.fog, tier), roomShafts.length));
  });
});

// Added Dec 12, 2026 (the lead's mail of 1:26 PM MST, term 4; the deputy's note n4605, point 1): a shaft's AIR may
// run a way of its own, apart from its cone on the stone (`airAlong`, `airAt` of `inside.shaftMistTimesByFire`).
// The key is read by the mist's pass alone, and that pass is drawn only for the room the eye stands in.
import { airShaftOf, splitOf } from '../../src/world/air.ts';

describe('the way of a shaft\'s light in its air alone (`airAlong`, `airAt` of `inside.shaftMistTimesByFire`)', () => {
  const file = lookFile.inside.shaftMistTimesByFire as Record<string, Record<string, unknown> | string>;
  const rows = Object.keys(file).filter((name) => name !== 'note' && (file[name] as Record<string, unknown>).airAlong !== undefined);
  const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 100);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const ctx = { camera, sceneTarget: { texture: new THREE.Texture(), depthTexture: new THREE.Texture() }, sample: { dither: 0.25 }, time: 7, width: 640, height: 360, diagnostic: null } as unknown as SampleContext;
  const unitOf = (v: readonly number[]) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const dotOf = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const airWith = (l: typeof look, all: readonly Shaft[]) => new InsideAir({ look: l, seed: config.seed, shafts: all, floors: floorsOf(layout), noise, openings, steps: marchStepsOf(look.fog) });
  const conesOf = (l: typeof look) => new InsideLook({ look: l, layout, openings }).cones.map((c) => [c.name, c.position.toArray(), c.target.position.toArray(), c.angle, c.color.toArray(), c.intensity]);

  it('is read as it is written, and the shaft carries both ways: the air\'s, and its own for the stone, which the row does not move', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(Object.keys(n.shaftAirWayByFire).sort()).toEqual([...rows].sort());
    for (const name of rows) {
      const row = file[name] as { airAlong: number[]; airAlongNote: string; airAt?: number[]; airAtNote?: string };
      expect(row.airAlongNote.length, name).toBeGreaterThan(0);
      expect(n.shaftAirWayByFire[name].along, name).toEqual(row.airAlong);
      if (row.airAt !== undefined) { expect(row.airAtNote!.length, name).toBeGreaterThan(0); expect(n.shaftAirWayByFire[name].at, name).toEqual(row.airAt); } else expect(n.shaftAirWayByFire[name].at, name).toBeUndefined();
      const shaft = shafts.find((s) => s.name === name)!;
      expect(shaft, name).toBeDefined();
      // The air has a way of its own only where the light has no hole to pass: here, under the open sky.
      expect(shaft.opening, name).toBeUndefined();
      expect(n.openSkyByArea[shaft.area], name).toBeDefined();
      // The shaft's own way and place stand as the rows for the stone have them.
      const own = unitOf(n.shaftAlongByFire[name] ?? n.shaftAlong);
      for (let k = 0; k < 3; k += 1) expect(shaft.along[k], name).toBeCloseTo(own[k], 12);
      expect(shaft.through, name).toEqual(shaft.at);
      // The air's way is a unit way, another than the stone's, through the row's place (the shaft's where it names none).
      const way = shaft.airWay!;
      expect(way, name).toBeDefined();
      const want = unitOf(row.airAlong);
      for (let k = 0; k < 3; k += 1) expect(way.along[k], name).toBeCloseTo(want[k], 12);
      expect(dotOf(way.along, shaft.along), name).toBeLessThan(1 - 1e-6);
      expect(way.through, name).toEqual(row.airAt ?? shaft.through);
      // Its gaps keep the shaft's own way across, which lies across the stone's way and not along the air's.
      if (shaft.split) {
        expect(Math.abs(dotOf(shaft.split.across, shaft.along)), name).toBeLessThan(1e-9);
        expect(Math.abs(dotOf(shaft.split.across, way.along)), name).toBeLessThan(1 - 1e-3);
      }
      expect(Object.keys(way).sort(), name).toEqual(['along', 'through']);
      // The shaft as its air has it: the air's way and place, and every other number its own.
      const inAir = airShaftOf(shaft);
      expect(inAir).not.toBe(shaft);
      expect(inAir.along, name).toEqual(way.along);
      expect(inAir.through, name).toEqual(way.through);
      for (const key of ['area', 'name', 'at', 'halfWidthM', 'fromM', 'tint', 'airTint', 'split'] as const) expect(inAir[key], `${name} ${key}`).toEqual(shaft[key]);
    }
  });

  it('is what the mist\'s pass of the shaft\'s own room is handed, and that pass alone: the dust and the cone on the stone keep the shaft\'s own way', () => {
    for (const name of rows) {
      const shaft = shafts.find((s) => s.name === name)!;
      const inAir = airShaftOf(shaft);
      const area = areas.find((a) => a.id === shaft.area)!;
      const mine = shafts.filter((s) => s.area === area.id);
      const i = mine.indexOf(shaft);
      const air = airWith(look, shafts);
      const u = air.passOf(area.id, area.bounds, ctx).uniforms;
      const b = beamOf(inAir, n.shaftSoft01);
      expect(u.uFrom.value[i].toArray(), name).toEqual(b.from);
      expect(u.uAlong.value[i].toArray(), name).toEqual([...shaft.airWay!.along]);
      expect(u.uAlong.value[i].toArray(), name).not.toEqual([...shaft.along]);
      expect(u.uHalf.value[i].toArray(), name).toEqual([-1, b.throughM]);
      expect(u.uSplit.value[i].toArray(), name).toEqual(splitOf(b).toArray());
      // The light starts as far behind the air's place as the shaft's does behind its own.
      expect(b.throughM, name).toBe(shaft.fromM);
      for (let k = 0; k < 3; k += 1) expect(b.from[k], name).toBeCloseTo(shaft.airWay!.through[k] - shaft.airWay!.along[k] * shaft.fromM, 12);
      // The gaps the pass is handed are the shaft's own, across the shaft's own way across.
      if (shaft.split) expect(u.uSplit.value[i].toArray().slice(0, 3), name).toEqual([...shaft.split.across]);
      // The specks keep the shaft's own way: each cloud lies in the box of a shaft as the stone has it.
      const dusty = mine.filter((s) => specksOf(config.seed, s, dustBoxOf(s, area.bounds, n.shaftEdgeSoftM), look.dust.perCubicM).length > 0);
      const clouds = air.dustOf(area.id, area.bounds, ctx).children as THREE.Points[];
      expect(clouds.map((c) => (c.material as THREE.ShaderMaterial).uniforms.uBoxMin.value.toArray()), name).toEqual(dusty.map((s) => dustBoxOf(s, area.bounds, n.shaftEdgeSoftM).min));
      expect(clouds.map((c) => (c.material as THREE.ShaderMaterial).uniforms.uAlong.value.toArray()), name).toEqual(dusty.map((s) => [...s.along]));
      // The cone on the stone: from behind the shaft's own place, down the shaft's own way.
      const cone = new InsideLook({ look, layout, openings }).cones.find((c) => c.name === name)!;
      const run = cone.target.position.clone().sub(cone.position).normalize().toArray();
      for (let k = 0; k < 3; k += 1) {
        expect(run[k], name).toBeCloseTo(shaft.along[k], 9);
        expect(cone.position.toArray()[k], name).toBeCloseTo(shaft.through[k] - shaft.along[k] * shaft.fromM, 9);
      }
    }
  });

  it('shows in the air of no other room: every other room\'s pass and dust are handed their own shafts\' own ways, and an eye that stands in another room is handed that room\'s pass', () => {
    const named = shafts.filter((s) => rows.includes(s.name));
    const plain = shafts.filter((s) => !rows.includes(s.name));
    expect(plain.length).toBeGreaterThan(0);
    // A shaft whose row names no way is, in the air, the shaft itself.
    for (const s of plain) { expect(s.airWay, s.name).toBeUndefined(); expect(airShaftOf(s), s.name).toBe(s); }
    const others = areas.filter((a) => !a.outside && shafts.some((s) => s.area === a.id) && !named.some((s) => s.area === a.id));
    expect(others.length).toBeGreaterThan(0);
    const air = airWith(look, shafts);
    for (const other of others) {
      const mine = shafts.filter((s) => s.area === other.id);
      const u = air.passOf(other.id, other.bounds, ctx).uniforms;
      expect(u.uAlong.value.length, String(other.id)).toBe(mine.length);
      mine.forEach((s, i) => {
        expect(u.uAlong.value[i].toArray(), s.name).toEqual([...s.along]);
        expect(u.uFrom.value[i].toArray(), s.name).toEqual(beamOf(s, n.shaftSoft01).from);
      });
      for (const cloud of air.dustOf(other.id, other.bounds, ctx).children as THREE.Points[]) {
        const boxes = mine.map((s) => dustBoxOf(s, other.bounds, n.shaftEdgeSoftM).min);
        expect(boxes, String(other.id)).toContainEqual((cloud.material as THREE.ShaderMaterial).uniforms.uBoxMin.value.toArray());
      }
    }
    // The eye in another room: the sample's one pass is that room's, with that room's shafts and none of the named.
    const stand = others.find((a) => areaAt(areas, middle(a))?.id === a.id)!;
    expect(stand).toBeDefined();
    const standShafts = shafts.filter((s) => s.area === stand.id);
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    hook.setPicture(eyesAt(middle(stand)));
    const last: (THREE.RawShaderMaterial | undefined)[] = [];
    const eye = new THREE.PerspectiveCamera();
    const renderer = { setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
    const sample = { frame: { renderer }, camera: eye, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2, diagnostic: null, lightGroup: null, accumulate: (m?: THREE.RawShaderMaterial) => last.push(m) } as unknown as SampleContext;
    hook.drawSample(sample, { group: new THREE.Scene(), camera: eye, picture: eyesAt(middle(stand)) });
    expect(last.length).toBe(1);
    expect(last[0]!.fragmentShader).toBe(airFrag(marchStepsOf(look.fog), standShafts.length));
    expect(last[0]!.uniforms.uAlong.value.map((v: THREE.Vector3) => v.toArray())).toEqual(standShafts.map((s) => [...s.along]));
    for (const s of named) expect(last[0]!.uniforms.uAlong.value.map((v: THREE.Vector3) => v.toArray()), s.name).not.toContainEqual([...s.airWay!.along]);
  });

  it('is nothing where the row names none: the same shafts, the same pass, the same dust and the same cones as a look without the key', () => {
    const without = { ...look, inside: { ...n, shaftAirWayByFire: {} } };
    const bare = new InsideLook({ look: without, layout, openings }).shafts;
    for (const s of bare) expect(s.airWay, s.name).toBeUndefined();
    expect(bare).toEqual(shafts.map((s) => { const { airWay: _airWay, ...rest } = s; return rest; }));
    // The cones on the stone are the same with the key and without it.
    expect(conesOf(without)).toEqual(conesOf(look));
    // Without the key the air of the named shafts' rooms is handed the shafts' own ways, as every room's was.
    const air = airWith(without, bare);
    for (const name of rows) {
      const shaft = bare.find((s) => s.name === name)!;
      const area = areas.find((a) => a.id === shaft.area)!;
      const mine = bare.filter((s) => s.area === area.id);
      const u = air.passOf(area.id, area.bounds, ctx).uniforms;
      mine.forEach((s, i) => {
        expect(u.uAlong.value[i].toArray(), s.name).toEqual([...s.along]);
        expect(u.uFrom.value[i].toArray(), s.name).toEqual(beamOf(s, n.shaftSoft01).from);
      });
      const dusty = mine.filter((s) => specksOf(config.seed, s, dustBoxOf(s, area.bounds, n.shaftEdgeSoftM), look.dust.perCubicM).length > 0);
      const clouds = air.dustOf(area.id, area.bounds, ctx).children as THREE.Points[];
      expect(clouds.map((c) => (c.material as THREE.ShaderMaterial).uniforms.uBoxMin.value.toArray()), name).toEqual(dusty.map((s) => dustBoxOf(s, area.bounds, n.shaftEdgeSoftM).min));
    }
  });

  it('fails loudly on a place without a way, a way of no length, and a way for a shaft that comes through an opening', () => {
    const ids = layout.areas.map((a) => String(a.id));
    const named = rows[0];
    const { airAlong: _along, airAlongNote: _alongNote, airAt: _at, airAtNote: _atNote, ...rest } = file[named] as Record<string, unknown>;
    const withRow = (more: Record<string, unknown>) => ({ ...lookFile, inside: { ...lookFile.inside, shaftMistTimesByFire: { ...lookFile.inside.shaftMistTimesByFire, [named]: { ...rest, ...more } } } });
    expect(readLook(withRow({}), config.look.lightGroups, ids).inside.shaftAirWayByFire[named]).toBeUndefined();
    expect(() => readLook(withRow({ airAt: [0, 1, 0], airAtNote: 'a place' }), config.look.lightGroups, ids)).toThrow(/airAt/);
    expect(() => readLook(withRow({ airAlong: [0, 0, 0], airAlongNote: 'no way' }), config.look.lightGroups, ids)).toThrow(/a way has a length/);
    expect(readLook(withRow({ airAlong: [0, -2, 0], airAlongNote: 'down' }), config.look.lightGroups, ids).inside.shaftAirWayByFire[named]).toEqual({ along: [0, -2, 0] });
    expect(shaftsOf(layout, readLook(withRow({ airAlong: [0, -2, 0], airAlongNote: 'down' }), config.look.lightGroups, ids).inside).find((s) => s.name === named)!.airWay!.along).toEqual([0, -1, 0]);
    const holed = shafts.find((s) => s.opening !== undefined)!;
    expect(holed).toBeDefined();
    expect(() => shaftsOf(layout, { ...n, shaftAirWayByFire: { ...n.shaftAirWayByFire, [holed.name]: { along: [0, -1, 0] } } })).toThrow(/only where the light has no hole to pass/);
  });
});
