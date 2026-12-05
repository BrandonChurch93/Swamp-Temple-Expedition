// The water that stands in a room (src/world/pool.ts): the room's own sheets are found in the tick's picture,
// the room is turned over at the water's line and drawn once into a mirror, the look's two sheets lie where the
// drawer's sheet lay for the sample, and afterwards the group stands as it stood. An eye under the surface, a
// room without water and the view of the light are drawn as before. Nothing here draws.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { LIGHT_VIEW, wakeSlots, type Wake } from '../../src/world/outside.ts';
import { readLook } from '../../src/world/look.ts';
import { RoomWater, poolHue, poolThrough, roomSheetsOf } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; water_level_y?: number; bed_y?: number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const sides = config.engine.standInRoundSidesCount;
const w = look.water;
const areas = areasOf(layout);
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
// The rooms of the layout that hold water, found here apart from the code under test: no fog, a water line and a bed.
const wetRooms = layout.areas.filter((a) => typeof a.fog_end_m !== 'number' && typeof a.water_level_y === 'number' && typeof a.bed_y === 'number');
const wet = wetRooms[0];
const room = { bounds: wet.bounds, waterY: wet.water_level_y!, bedY: wet.bed_y! };
const dryRoom = areas.find((a) => !a.outside && a.waterY === null && areaAt(areas, middle(a))?.id === a.id)!;
const NO_TURN: [number, number, number, number] = [0, 0, 0, 1];
const unit = 'a unit';
const mid = middle(wet);
const half = Math.min(wet.bounds.max[0] - wet.bounds.min[0], wet.bounds.max[2] - wet.bounds.min[2]) / 4;
/** A sheet of water as a folder hands it: an outline about a place, at a height. */
const sheetAt = (part: string, x: number, y: number, z: number) => ({ is: 'standin' as const, part, unit, standIn: true as const, shape: { kind: 'water' as const, outline: [[-half, -half], [half, -half], [half, half], [-half, half]] as [number, number][], depthM: null }, pose: { p: [x, y, z] as [number, number, number], q: NO_TURN } });
const boxAt = (part: string) => ({ is: 'standin' as const, part, unit, standIn: true as const, shape: { kind: 'box' as const, size: [1, 1, 1] as [number, number, number] }, pose: { p: [mid[0], mid[1], mid[2]] as [number, number, number], q: NO_TURN } });
const pictureOf = (things: unknown[], eyes: number[]): WorldPicture => ({ things, eyes: { p: eyes, q: NO_TURN } }) as unknown as WorldPicture;
const overWater = [mid[0], room.waterY + 1, mid[2]];
const underWater = [mid[0], (room.waterY + room.bedY) / 2, mid[2]];

describe('the sheets of a room\'s water', () => {
  it('the layout has a room that holds water, with its bed under its water', () => {
    expect(wetRooms.length).toBeGreaterThan(0);
    expect(room.bedY).toBeLessThan(room.waterY);
  });

  it('are the picture\'s sheets that lie in the room\'s box at the height of its water, and no other', () => {
    const inRoom = sheetAt('room.water', mid[0], room.waterY, mid[2]);
    const got = roomSheetsOf(pictureOf([inRoom], overWater), sides, room, w.mirrorKeepUnderM);
    expect(got.parts).toEqual(['room.water']);
    expect(got.triangles.length).toBeGreaterThanOrEqual(18);
    for (let i = 0; i < got.triangles.length; i += 3) {
      expect(got.triangles[i + 1]).toBeCloseTo(room.waterY, 5);
      expect(Math.abs(got.triangles[i] - mid[0])).toBeLessThanOrEqual(half + 1e-5);
      expect(Math.abs(got.triangles[i + 2] - mid[2])).toBeLessThanOrEqual(half + 1e-5);
    }
    // A sheet at another height, and one that lies outside the room's box, are not the room's.
    const high = sheetAt('high.water', mid[0], room.waterY + 2 * w.mirrorKeepUnderM, mid[2]);
    const away = sheetAt('away.water', wet.bounds.max[0] + 4 * half, room.waterY, mid[2]);
    expect(roomSheetsOf(pictureOf([high, away], overWater), sides, room, w.mirrorKeepUnderM)).toEqual({ triangles: new Float32Array(0), parts: [] });
    const both = roomSheetsOf(pictureOf([high, inRoom, away], overWater), sides, room, w.mirrorKeepUnderM);
    expect(both.parts).toEqual(['room.water']);
    expect(both.triangles).toEqual(got.triangles);
  });

  it('name no part that holds anything else: a part with a box beside its sheet keeps the drawer\'s own drawing', () => {
    const got = roomSheetsOf(pictureOf([sheetAt('mixed', mid[0], room.waterY, mid[2]), boxAt('mixed'), sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater), sides, room, w.mirrorKeepUnderM);
    expect(got.parts).toEqual(['room.water']);
  });
});

describe('what the water lets through', () => {
  it('wears the water\'s own hue: its dark colour over its largest share, so that one share is whole', () => {
    const hue = poolHue(w.deepColour);
    expect(Math.max(...hue)).toBe(1);
    const most = Math.max(...w.deepColour);
    expect(hue).toEqual(w.deepColour.map((c) => c / most));
    expect(poolHue([0, 0, 0])).toEqual([1, 1, 1]);
  });

  it('at the room\'s own depth shows the bed in amber: most of the red, less of the green, little of the blue, and none of it brighter than it lies', () => {
    const depth = room.waterY - room.bedY;
    const [r, g, b] = poolThrough(w, depth);
    expect(r).toBeLessThanOrEqual(1);
    expect(r).toBeGreaterThan(0.5);
    expect(g).toBeLessThan(r);
    expect(b).toBeLessThan(g / 2);
    // No water, nothing taken; deeper water, less through.
    expect(poolThrough(w, 0)).toEqual([1, 1, 1]);
    const deeper = poolThrough(w, 2 * depth);
    expect(deeper[0]).toBeLessThan(r);
    expect(deeper[1]).toBeLessThan(g);
    expect(deeper[2]).toBeLessThan(b);
  });

  it('is laid by two sheets with the look file\'s numbers: the first multiplies what stands under it and writes no depth, the second adds the mirror and writes it; both before every other thing that lets light through', () => {
    const water = new RoomWater(look, sides, 2);
    const [first, second] = water.sheets.children as THREE.Mesh[];
    expect(first.material).toBe(water.under);
    expect(second.material).toBe(water.over);
    expect([water.under.blending, water.under.blendSrc, water.under.blendDst, water.under.depthWrite]).toEqual([THREE.CustomBlending, THREE.ZeroFactor, THREE.SrcColorFactor, false]);
    expect([water.over.blending, water.over.blendSrc, water.over.blendDst, water.over.depthWrite]).toEqual([THREE.CustomBlending, THREE.OneFactor, THREE.OneFactor, true]);
    // Neither changes the picture's fourth share.
    for (const m of [water.under, water.over]) expect([m.blendSrcAlpha, m.blendDstAlpha]).toEqual([THREE.ZeroFactor, THREE.OneFactor]);
    expect(first.renderOrder).toBeLessThan(second.renderOrder);
    expect(second.renderOrder).toBeLessThan(0);
    expect([water.under.uniforms.uAdds.value, water.over.uniforms.uAdds.value]).toEqual([0, 1]);
    const u = water.over.uniforms;
    expect((u.uFresnel.value as THREE.Vector2).toArray()).toEqual([w.fresnelFloor01, w.fresnelPower]);
    expect((u.uHue.value as THREE.Vector3).toArray()).toEqual(poolHue(w.deepColour));
    expect((u.uDeep.value as THREE.Vector3).toArray()).toEqual([...w.deepColour]);
    expect((u.uSee.value as THREE.Vector4).x).toBeCloseTo(1 / w.seeIntoM, 9);
    expect((u.uSee.value as THREE.Vector4).y).toBeCloseTo(1 / w.murkSightM, 9);
    expect((u.uSee.value as THREE.Vector4).w).toBeCloseTo(1 - w.underWindowCos ** 2, 9);
    expect((u.uRipple.value as THREE.Vector4).x).toBe(w.rippleSlope);
    // The two sheets read the same numbers: one set of uniforms but for which of the two each is.
    for (const name of Object.keys(u)) if (name !== 'uAdds') expect(water.under.uniforms[name]).toBe(u[name]);
  });

  it('draws behind what moves through a room\'s water the same V of crests as the swamp\'s water: the tick\'s wakes by the look file\'s numbers, the strongest first, and none of a mark that stands still (the lead\'s note n2940 of Dec 5, 2026, point 6: rings and wakes)', () => {
    const water = new RoomWater(look, sides, 1);
    const u = water.over.uniforms;
    const count = Math.max(1, w.wakeMax);
    const at = u.uWakes.value as THREE.Vector4[];
    const run = u.uWakeRun.value as THREE.Vector2[];
    expect(at).toHaveLength(count);
    expect(run).toHaveLength(count);
    // The opening's tangent, the crests' slope, the opening's cosine and sine; the crests' width and the half width of their band.
    const half = (w.wakeHalfAngleDeg * Math.PI) / 180;
    const wake = (u.uWake.value as THREE.Vector4).toArray();
    expect(wake[0]).toBeCloseTo(Math.tan(half), 12);
    expect(wake[1]).toBe(w.wakeSlope);
    expect(wake[2]).toBeCloseTo(Math.cos(half), 12);
    expect(wake[3]).toBeCloseTo(Math.sin(half), 12);
    expect((u.uWakeCrest.value as THREE.Vector2).toArray()).toEqual([w.wakeCrestWidthM, (w.wakeCrests * w.wakeCrestWidthM) / 2]);
    expect((u.uFade.value as THREE.Vector2).toArray()).toEqual([...w.rippleFade]);
    // Before a wake is handed in none is drawn: every run is nothing.
    for (const r of run) expect(r.toArray()).toEqual([0, 0]);
    // Two that move and one that stands still: the stronger first, as the swamp's water orders them; the still one draws nothing.
    const wakes: Wake[] = [
      { x: 1, z: 2, heading: [0, -2], speedMps: 0.5, strong01: 0.4 },
      { x: 3, z: 4, heading: [3, 4], speedMps: 0.8, strong01: 0.9 },
      { x: 5, z: 6, heading: [1, 0], speedMps: 0, strong01: 1 },
    ];
    water.setWakes(wakes);
    wakeSlots(wakes, count, w.wakeLifeSeconds).forEach((slot, i) => {
      expect(at[i].toArray()).toEqual(slot.at);
      expect(run[i].toArray()).toEqual(slot.run);
    });
    expect(at[0].x).toBe(3);
    expect(at[0].y).toBe(4);
    expect(at[0].z).toBeCloseTo(3 / 5, 12);
    expect(at[0].w).toBeCloseTo(4 / 5, 12);
    expect(run[0].x).toBeCloseTo(0.8 * w.wakeLifeSeconds, 12);
    expect(run[0].y).toBe(0.9);
    expect(run.filter((r) => r.x > 0 && r.y > 0)).toHaveLength(Math.min(2, count));
    // With none handed in the water lies as it lay.
    water.setWakes([]);
    for (const r of run) expect(r.toArray()).toEqual([0, 0]);
    // Both sheets tilt the surface by the crests (what comes through and what is mirrored move together); no crest has a glint under a roof.
    for (const m of [water.under, water.over]) {
      expect(m.fragmentShader).toContain(`uniform vec4 uWakes[${count}];`);
      expect(m.fragmentShader).toContain(`uniform vec2 uWakeRun[${count}];`);
      expect(m.fragmentShader).toContain('float band = exp(-(u * u) / (uWakeCrest.y * uWakeCrest.y)) * exp(-behind / run.x) * smoothstep(0.0, uWakeCrest.x, behind);');
      expect(m.fragmentShader).toContain('g += out2 * (uWake.y * run.y * band * cos(6.2831853 * u / uWakeCrest.x) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));');
      expect(m.fragmentShader).not.toContain('glint');
    }
  });
});

describe('a sample of a room that holds water', () => {
  const part = 'room.water';
  /** The drawer's group for a tick: its own sheet of the room's water as a stand-in, a box, and a light. */
  const scene = (byHand: boolean) => {
    const group = new THREE.Scene();
    // A group whose place the drawer lays by hand keeps it only if it is put back as it was.
    group.matrixAutoUpdate = !byHand;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
    sheet.userData = { standIn: true, part, unit, piece: null };
    const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    box.userData = { standIn: true, part: 'a box', unit, piece: null };
    group.add(sheet, box);
    return { group, sheet, box };
  };
  interface Seen { turned: number; lift: number; planes: number; keeps: number | null; sheet: boolean; box: boolean; water: boolean; target: unknown }
  const draw = (eyes: number[], diagnostic: string | null, things: unknown[], fail = false, byHand = false) => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const picture = pictureOf(things, eyes);
    hook.setPicture(picture);
    const { group, sheet, box } = scene(byHand);
    const before = [...group.children];
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(eyes[0], eyes[1], eyes[2]);
    const seen: Seen[] = [];
    let target: unknown = 'none';
    const own: THREE.Plane[] = [];
    const renderer = {
      clippingPlanes: own,
      setRenderTarget: (t: unknown) => { target = t; }, setClearColor: () => undefined, clear: () => undefined,
      render: (s: THREE.Object3D) => {
        let water = false;
        s.traverse((o) => { if (o.name === 'the water of a room') water = true; });
        const planes = renderer.clippingPlanes as THREE.Plane[];
        seen.push({ turned: s.matrixWorld.elements[5], lift: s.matrixWorld.elements[13], planes: planes.length, keeps: planes.length ? planes[0].constant : null, sheet: sheet.visible, box: box.visible, water, target });
        if (fail) throw new Error('the draw broke');
      },
    };
    const sceneTarget = { texture: null, depthTexture: null };
    const ctx = { frame: { renderer }, camera, sceneTarget, sample: { dither: 0 }, time: 0, width: 64, height: 36, diagnostic, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    let threw = false;
    try {
      hook.drawSample(ctx, { group, camera, picture });
    } catch (e) {
      if (!fail) throw e;
      threw = true;
    }
    const after = { children: group.children.length === before.length && group.children.every((c, i) => c === before[i]), matrix: group.matrix.equals(new THREE.Matrix4()), world: group.matrixWorld.equals(new THREE.Matrix4()), auto: group.matrixAutoUpdate, sheet: sheet.visible, box: box.visible, planes: renderer.clippingPlanes === own };
    return { seen, sceneTarget, after, threw };
  };
  const asItStood = { children: true, matrix: true, world: true, auto: true, sheet: true, box: true, planes: true };
  const things = [sheetAt(part, mid[0], room.waterY, mid[2])];

  it('the eyes of these cases stand in the room that holds the water, and in a dry room', () => {
    expect(areaAt(areas, overWater)?.id).toBe(String(wet.id));
    expect(areaAt(areas, underWater)?.id).toBe(String(wet.id));
    expect(areaAt(areas, middle(dryRoom))?.id).toBe(dryRoom.id);
  });

  it('is drawn twice for an eye over the water: first the room turned over at the water\'s line into the mirror, cut a little under that line, then the room with the look\'s sheets where the drawer\'s sheet lay; afterwards the group stands as it stood', () => {
    const { seen, sceneTarget, after } = draw(overWater, null, things);
    expect(seen).toHaveLength(2);
    // The mirror: y is turned over about the water's line, the cut keeps what lies over the water, the drawer's sheet and the look's own are out of it.
    expect(seen[0].turned).toBe(-1);
    expect(seen[0].lift).toBeCloseTo(2 * room.waterY, 9);
    expect(seen[0].planes).toBe(1);
    expect(seen[0].keeps).toBeCloseTo(room.waterY + w.mirrorKeepUnderM, 9);
    expect([seen[0].sheet, seen[0].box, seen[0].water]).toEqual([false, true, false]);
    expect(seen[0].target).not.toBe(sceneTarget);
    const mirror = seen[0].target as THREE.WebGLRenderTarget;
    expect([mirror.width, mirror.height]).toEqual([Math.max(8, Math.round(64 * w.mirrorScale01)), Math.max(8, Math.round(36 * w.mirrorScale01))]);
    // The picture: the room as it stands, uncut, the look's sheets in it and the drawer's sheet out of it.
    expect(seen[1]).toEqual({ turned: 1, lift: 0, planes: 0, keeps: null, sheet: false, box: true, water: true, target: sceneTarget });
    expect(after).toEqual(asItStood);
  });

  it('stands as it stood also where the draw breaks', () => {
    const { after, threw } = draw(overWater, null, things, true);
    expect(threw).toBe(true);
    expect(after).toEqual(asItStood);
    // And a group laid by hand: its place is put back, and it stays laid by hand.
    const laid = draw(overWater, null, things, true, true);
    expect(laid.threw).toBe(true);
    expect(laid.after).toEqual({ ...asItStood, auto: false });
    expect(draw(overWater, null, things, false, true).after).toEqual({ ...asItStood, auto: false });
  });

  it('is drawn once, as before, for an eye under the surface, in the view of the light, in a room whose picture has no sheet of its water, and in a dry room', () => {
    const plain = [{ turned: 1, lift: 0, planes: 0, keeps: null, sheet: true, box: true, water: false }];
    const bare = (s: Seen[]) => s.map(({ target: _target, ...rest }) => rest);
    for (const got of [draw(underWater, null, things), draw(overWater, LIGHT_VIEW, things), draw(overWater, null, []), draw(overWater, null, [sheetAt(part, mid[0], room.waterY, mid[2]), boxAt(part)]), draw(middle(dryRoom), null, [sheetAt(part, middle(dryRoom)[0], room.waterY, middle(dryRoom)[2])])]) {
      expect(bare(got.seen)).toEqual(plain);
      expect(got.after).toEqual(asItStood);
    }
  });

  it('hands the sheets the depth of the room\'s bed, the size of the picture and the time of the sample', () => {
    const water = new RoomWater(look, sides, 2);
    const picture = pictureOf(things, overWater);
    expect(water.set(picture, room)).toBe(true);
    expect(water.set(pictureOf([], overWater), room)).toBe(false);
    expect(water.set(picture, room)).toBe(true);
    const { group } = scene(false);
    const renderer = { clippingPlanes: [], setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
    const camera = new THREE.PerspectiveCamera();
    const ctx = { frame: { renderer }, camera, time: 2.5, width: 64, height: 36 } as unknown as SampleContext;
    // The room's light at the sample: one shaft that falls straight down from over the water, one that is dark, and the daylight the room throws back.
    const lit = new THREE.SpotLight(new THREE.Color().setRGB(0.5, 0.25, 0.125, THREE.LinearSRGBColorSpace), 4, 0, 0.3, 0.5, 0);
    lit.position.set(mid[0], room.waterY + 3, mid[2]);
    lit.target.position.set(mid[0], room.waterY, mid[2]);
    const dark = new THREE.SpotLight(0xffffff, 0, 0, 0.3, 0.5, 0);
    const soft = new THREE.HemisphereLight(new THREE.Color().setRGB(0.25, 0.5, 1, THREE.LinearSRGBColorSpace), 0x000000, 0.5);
    for (const o of [lit, lit.target, dark, dark.target]) o.updateMatrixWorld(true);
    const pass = { uLookSee: { value: w.seeIntoM } };
    const dry = water.begin(ctx, group, room, { cones: [lit, dark], soft }, pass);
    // For the picture the surfaces lose no light of their own under the water's line: the first sheet lays the loss.
    expect(pass.uLookSee.value).toBeGreaterThan(1e6 * w.seeIntoM);
    const u = water.under.uniforms;
    const coneAt = u.uConeAt.value as THREE.Vector4[];
    const coneTo = u.uConeTo.value as THREE.Vector4[];
    const coneLight = u.uConeLight.value as THREE.Vector3[];
    expect(coneAt).toHaveLength(2);
    expect(coneAt[0].toArray().slice(0, 3)).toEqual([mid[0], room.waterY + 3, mid[2]]);
    expect(coneAt[0].w).toBeCloseTo(Math.cos(0.3), 9);
    expect(coneTo[0].x).toBeCloseTo(0, 9);
    expect(coneTo[0].y).toBeCloseTo(-1, 9);
    expect(coneTo[0].z).toBeCloseTo(0, 9);
    expect(coneTo[0].w).toBeCloseTo(Math.cos(0.15), 9);
    // Its light is its colour times its strength; a shaft at nothing gives none; the soft light likewise.
    expect(coneLight[0].toArray()).toEqual([2, 1, 0.5]);
    expect(coneLight[1].toArray()).toEqual([0, 0, 0]);
    expect((u.uSoft.value as THREE.Vector3).toArray()).toEqual([0.125, 0.25, 0.5]);
    // Of a shaft's light the water gives back the share the look file gives the sun's own light in it.
    expect(u.uDeepSun.value).toBe(look.water.deepSun01);
    expect(look.water.deepSun01).toBeLessThan(1);
    expect((u.uSee.value as THREE.Vector4).z).toBeCloseTo(room.waterY - room.bedY, 9);
    expect((u.uResolution.value as THREE.Vector2).toArray()).toEqual([64, 36]);
    expect((u.uRipple.value as THREE.Vector4).w).toBe(2.5);
    expect(u.tMirror.value).not.toBeNull();
    expect(group.children).toContain(water.sheets);
    dry();
    // Afterwards the surfaces see into water as deep as before.
    expect(pass.uLookSee.value).toBe(w.seeIntoM);
    expect(group.children).not.toContain(water.sheets);
  });
});
