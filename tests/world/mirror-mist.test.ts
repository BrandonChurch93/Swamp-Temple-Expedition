// The mirror of water that has risen in a room takes the room's mist before the water's sheets read it
// (src/world/index.ts, the inside's sample; src/world/pool.ts, `begin`; src/world/air.ts, `onMirror`). The picture
// takes its mist as the sample's last pass, after the sheets are drawn; a mirror that was drawn before it and held
// no mist was black where the picture shows a place by its mist alone, and the risen water of the escape, which
// shows little but its mirror, showed a black hole there. Every other room's water is drawn by the lines it was
// drawn by: its mirror, then the picture, and nothing between them. Nothing here draws.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { risenOf, wetRoomOf } from '../../src/world/pool.ts';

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
// A room the layout gives no water, and the room it gives water (found here apart from the code under test).
const dryRoom = areas.find((a) => !a.outside && a.waterY === null && areaAt(areas, middle(a))?.id === a.id)!;
const wetArea = layout.areas.find((a) => typeof a.fog_end_m !== 'number' && typeof a.water_level_y === 'number' && typeof a.bed_y === 'number')!;
const NO_TURN: [number, number, number, number] = [0, 0, 0, 1];
const unit = 'a unit';
const part = 'room.water';
const dry = middle(dryRoom);
const spanX = dryRoom.bounds.max[0] - dryRoom.bounds.min[0];
const spanZ = dryRoom.bounds.max[2] - dryRoom.bounds.min[2];
/** The height of the water in the dry room: half the way up it. */
const y = (dryRoom.bounds.min[1] + dryRoom.bounds.max[1]) / 2;
const sheetAt = (at: readonly number[], height: number, half: number, depthM: number | null) => ({ is: 'standin' as const, part, unit, standIn: true as const, shape: { kind: 'water' as const, outline: [[-half, -half], [half, -half], [half, half], [-half, half]] as [number, number][], depthM }, pose: { p: [at[0], height, at[2]] as [number, number, number], q: NO_TURN } });
/** Water that has risen: one sheet over the whole plan of the room and out past it on every side. */
const risenSheet = sheetAt(dry, y, Math.max(spanX, spanZ) / 2 + 5, y - dryRoom.bounds.min[1]);
/** Water that lies in the room alone, at the same height: no risen water (the sheet of tests/world/pool.test.ts). */
const smallSheet = sheetAt(dry, y, Math.min(spanX, spanZ) / 4, y - dryRoom.bounds.min[1]);
/** The flooded room's own water at the layout's line. */
const wetMid = middle(wetArea);
const ownSheet = sheetAt(wetMid, wetArea.water_level_y!, Math.min(wetArea.bounds.max[0] - wetArea.bounds.min[0], wetArea.bounds.max[2] - wetArea.bounds.min[2]) / 4, null);
const pictureOf = (things: unknown[], eyes: number[]): WorldPicture => ({ things, eyes: { p: eyes, q: NO_TURN } }) as unknown as WorldPicture;
const eyesOver = [dry[0], (y + dryRoom.bounds.max[1]) / 2, dry[2]];
const eyesUnder = [dry[0], (y + dryRoom.bounds.min[1]) / 2, dry[2]];

interface Target { texture: unknown; depthTexture: unknown; width: number; height: number }
/** What the pass of the air held at a draw of it. */
interface Air { material: unknown; text: string; colour: unknown; depth: unknown; air: number; eye: number[]; boxMin: number[]; boxMax: number[]; size: number[]; weight: number; sunk: number; dither: number; point: number[] }
interface Seen { turned: number; planes: number; target: unknown; water: boolean; reads: unknown; air: Air | null }
/** A place of a target, between -1 and 1 each way and in depth, that the cases carry through the pass's matrix. */
const PLACE = [0.3, -0.4, 0.2];
const airOf = (material: THREE.RawShaderMaterial): Air => {
  const u = material.uniforms;
  const at = new THREE.Vector4(PLACE[0], PLACE[1], PLACE[2], 1).applyMatrix4(u.uInvViewProj.value as THREE.Matrix4);
  return {
    material, text: material.fragmentShader, colour: u.tColor.value, depth: u.tDepth.value, air: u.uAir.value as number,
    eye: (u.uCamPos.value as THREE.Vector3).toArray(), boxMin: (u.uBoxMin.value as THREE.Vector3).toArray(), boxMax: (u.uBoxMax.value as THREE.Vector3).toArray(),
    size: (u.uResolution.value as THREE.Vector2).toArray(), weight: u.uWeight.value as number, sunk: (u.uSunk.value as THREE.Vector4).z, dither: u.uDither.value as number,
    point: [at.x / at.w, at.y / at.w, at.z / at.w],
  };
};

/** One sample of the look with a renderer that draws nothing and writes down what it is handed, in order. */
const draw = (hook: ReturnType<typeof makeLook>, eyes: number[], things: unknown[], breakAt = -1) => {
  const picture = pictureOf(things, eyes);
  hook.setPicture(picture);
  const group = new THREE.Scene();
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
  sheet.userData = { standIn: true, part, unit, piece: null };
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  box.userData = { standIn: true, part: 'a box', unit, piece: null };
  group.add(sheet, box);
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 200);
  camera.position.set(eyes[0], eyes[1], eyes[2]);
  camera.lookAt(eyes[0] + 3, eyes[1] - 1, eyes[2] + 2);
  camera.updateMatrixWorld(true);
  const seen: Seen[] = [];
  let target: unknown = 'none';
  const own: THREE.Plane[] = [];
  const renderer = {
    clippingPlanes: own,
    setRenderTarget: (t: unknown) => { target = t; }, setClearColor: () => undefined, clear: () => undefined,
    render: (s: THREE.Object3D) => {
      let water = false;
      let reads: unknown = null;
      let air: Air | null = null;
      s.traverse((o) => {
        if (o.name === 'the water of a room') water = true;
        const m = (o as THREE.Mesh).material as THREE.RawShaderMaterial | undefined;
        if (m && m.uniforms && m.uniforms.tMirror) reads = m.uniforms.tMirror.value;
        if (m && m.uniforms && m.uniforms.uBoxMin && m.uniforms.uInvViewProj) air = airOf(m);
      });
      seen.push({ turned: s.matrixWorld.elements[5], planes: (renderer.clippingPlanes as THREE.Plane[]).length, target, water, reads, air });
      if (seen.length - 1 === breakAt) throw new Error('the draw broke');
    },
  };
  const sceneTarget = { texture: { is: 'the picture' }, depthTexture: { is: 'the picture\'s depth' } };
  const handed: Air[] = [];
  const ctx = { frame: { renderer }, camera, sceneTarget, sample: { dither: 0.375 }, time: 2, width: 64, height: 36, diagnostic: null, lightGroup: null, accumulate: (m?: THREE.RawShaderMaterial) => { if (m) handed.push(airOf(m)); } } as unknown as SampleContext;
  let threw = false;
  try {
    hook.drawSample(ctx, { group, camera, picture });
  } catch (e) {
    if (breakAt < 0) throw e;
    threw = true;
  }
  return { seen, handed, sceneTarget, camera, sheet, threw, planes: renderer.clippingPlanes === own };
};
const newLook = () => makeLook({ config, layout, inventory: null, lookFile }, null);
const near = (got: readonly number[], want: readonly number[], digits = 5) => { expect(got).toHaveLength(want.length); got.forEach((v, i) => expect(v, `number ${i}`).toBeCloseTo(want[i], digits)); };

describe('the mist on the mirror of risen water', () => {
  it('the waters of these cases are what they are called: one sheet over the dry room\'s whole plan and past it is risen water; a sheet in the room alone and the flooded room\'s own are not', () => {
    const tell = (things: unknown[], id: string) => {
      const area = areas.find((a) => a.id === id)!;
      const picture = pictureOf(things, middle(area));
      const stands = wetRoomOf(picture, sides, area, w.mirrorKeepUnderM);
      return stands === null ? null : risenOf(picture, sides, stands, area, areas, w.mirrorKeepUnderM);
    };
    expect(tell([risenSheet], dryRoom.id)).toBe(true);
    expect(tell([smallSheet], dryRoom.id)).toBe(false);
    expect(tell([ownSheet], String(wetArea.id))).toBe(false);
    expect(areaAt(areas, eyesOver)?.id).toBe(dryRoom.id);
    expect(areaAt(areas, eyesUnder)?.id).toBe(dryRoom.id);
    expect(dryRoom.bounds.min[1]).toBeLessThan(y);
  });

  it('is laid on the mirror before the sheets are drawn, for an eye over risen water: the mirror, the room\'s mist over it with the eye turned over at the water\'s line and the way begun at that line, then the picture, whose sheets read the misted mirror, then the picture\'s own mist as the last pass', () => {
    const got = draw(newLook(), eyesOver, [risenSheet]);
    expect(got.seen).toHaveLength(3);
    const [mirror, mist, picture] = got.seen;
    const drawn = mirror.target as Target;
    const misted = mist.target as Target;
    // First the room turned over at the water's line, cut a little under it, into a mirror that keeps how far each place lies.
    expect([mirror.turned, mirror.planes, mirror.water, mirror.air]).toEqual([-1, 1, false, null]);
    expect(drawn).not.toBe(got.sceneTarget);
    expect(drawn.depthTexture).not.toBeNull();
    expect([drawn.width, drawn.height]).toEqual([Math.max(8, Math.round(64 * w.mirrorScale01)), Math.max(8, Math.round(36 * w.mirrorScale01))]);
    // Then the room's mist over that mirror, into a second of its size: no group of the world is drawn, no plane cuts.
    expect(mist.air).not.toBeNull();
    const air = mist.air!;
    expect([mist.planes, mist.water]).toEqual([0, false]);
    expect(misted).not.toBe(drawn);
    expect(misted).not.toBe(got.sceneTarget);
    expect([misted.width, misted.height]).toEqual([drawn.width, drawn.height]);
    expect(air.colour).toBe(drawn.texture);
    expect(air.depth).toBe(drawn.depthTexture);
    expect(air.air).toBe(1);
    expect(air.size).toEqual([drawn.width, drawn.height]);
    expect([air.weight, air.sunk, air.dither]).toEqual([1, 0, 0.375]);
    // The eye turned over at the water's line, and a place of the mirror carried back to where it stands in the world.
    near(air.eye, [eyesOver[0], 2 * y - eyesOver[1], eyesOver[2]]);
    const there = new THREE.Vector3(PLACE[0], PLACE[1], PLACE[2]).unproject(got.camera);
    near(air.point, [there.x, 2 * y - there.y, there.z], 4);
    // The way begins at the water's line: the box of the room's air is cut there for this draw, and nowhere else.
    near(air.boxMin, [dryRoom.bounds.min[0], y, dryRoom.bounds.min[2]]);
    near(air.boxMax, [...dryRoom.bounds.max]);
    // Then the picture with the look's sheets, which read the misted mirror and not the bare one.
    expect([picture.turned, picture.planes, picture.water, picture.air]).toEqual([1, 0, true, null]);
    expect(picture.target).toBe(got.sceneTarget);
    expect(picture.reads).toBe(misted.texture);
    expect(picture.reads).not.toBe(drawn.texture);
    // And the picture's own mist is the sample's last pass, by the same pass with the same text, its numbers the picture's again.
    expect(got.handed).toHaveLength(1);
    const last = got.handed[0];
    expect(last.material).toBe(air.material);
    expect(last.text).toBe(air.text);
    expect(last.colour).toBe(got.sceneTarget.texture);
    expect(last.depth).toBe(got.sceneTarget.depthTexture);
    expect(last.air).toBe(1);
    expect(last.size).toEqual([64, 36]);
    near(last.eye, eyesOver);
    near(last.point, [there.x, there.y, there.z], 4);
    near(last.boxMin, [...dryRoom.bounds.min]);
    near(last.boxMax, [...dryRoom.bounds.max]);
    expect(last.sunk).toBe(0);
  });

  it('is laid for risen water alone: the flooded room\'s own water and a sheet that lies in a room alone are drawn as they were, the mirror and then the picture, whose sheets read the mirror as it was drawn; an eye under risen water has no mirror', () => {
    const waters: [string, number[], unknown[]][] = [
      ['the flooded room\'s own water', [wetMid[0], wetArea.water_level_y! + 1, wetMid[2]], [ownSheet]],
      ['a sheet in a dry room alone', eyesOver, [smallSheet]],
    ];
    for (const [name, eyes, things] of waters) {
      const got = draw(newLook(), eyes, things);
      expect(got.seen.map((s) => [s.turned, s.planes, s.water, s.air]), name).toEqual([[-1, 1, false, null], [1, 0, true, null]]);
      const drawn = got.seen[0].target as Target;
      expect(drawn.depthTexture, name).toBeNull();
      expect(got.seen[1].target, name).toBe(got.sceneTarget);
      expect(got.seen[1].reads, name).toBe(drawn.texture);
      expect(got.handed, name).toHaveLength(1);
      expect(got.handed[0].colour, name).toBe(got.sceneTarget.texture);
    }
    const under = draw(newLook(), eyesUnder, [risenSheet]);
    expect(under.seen.map((s) => [s.turned, s.planes, s.water, s.air])).toEqual([[1, 0, false, null]]);
    expect(under.handed).toHaveLength(1);
  });

  it('keeps one look\'s waters apart from sample to sample: risen water after a room\'s own water and before it, each drawn its own way, and the pass\'s box whole again each time', () => {
    const hook = newLook();
    const first = draw(hook, eyesOver, [smallSheet]);
    const second = draw(hook, eyesOver, [risenSheet]);
    const third = draw(hook, eyesOver, [smallSheet]);
    expect([first.seen.length, second.seen.length, third.seen.length]).toEqual([2, 3, 2]);
    expect(third.seen[0].target).toBe(first.seen[0].target);
    expect(third.seen[1].reads).toBe((first.seen[0].target as Target).texture);
    expect(second.seen[0].target).not.toBe(first.seen[0].target);
    for (const got of [first, second, third]) near(got.handed[0].boxMin, [...dryRoom.bounds.min]);
  });

  it('leaves all as it stood where the mist\'s draw breaks: the drawer\'s sheet shown, no plane left, the box of the room\'s air whole', () => {
    const hook = newLook();
    const broke = draw(hook, eyesOver, [risenSheet], 1);
    expect(broke.threw).toBe(true);
    expect(broke.seen).toHaveLength(2);
    expect(broke.sheet.visible).toBe(true);
    expect(broke.planes).toBe(true);
    expect(broke.handed).toHaveLength(0);
    const after = draw(hook, eyesOver, [risenSheet]);
    expect(after.seen).toHaveLength(3);
    near(after.handed[0].boxMin, [...dryRoom.bounds.min]);
    expect(after.handed[0].weight).toBe(1);
  });
});
