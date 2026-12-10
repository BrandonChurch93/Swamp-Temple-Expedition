// Whether the look draws a surface of water for a built sheet (src/core/draw.ts, `BuiltWater`) in the clean
// picture of a tick, with the eyes in an area: the one function of src/world/built-surface.ts. The cases say what
// the look does today, and one of them holds the function against the draw itself (the sample of src/world/index.ts,
// with a renderer that draws nothing). Nothing here draws, and nothing here says how the water looks.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, waterSheetsOf, type BuiltWater, type DrawList, type StandIn } from '../../src/core/draw.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { drawing as floodedDrawing } from '../../src/scenes/flooded/draw.ts';
import { system as floodedSystem, UNIT as FLOODED } from '../../src/scenes/flooded/system.ts';
import { drawing as sideroomDrawing } from '../../src/scenes/sideroom/draw.ts';
import { system as sideroomSystem, UNIT as SIDEROOM } from '../../src/scenes/sideroom/system.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { builtSurfaceDrawn } from '../../src/world/built-surface.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { standInTriangles } from '../../src/world/outside.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number }; units: Record<string, unknown> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; water_level_y?: number; bed_y?: number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const sides = config.engine.standInRoundSidesCount;
const near = look.water.mirrorKeepUnderM;
const areas = areasOf(layout);
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
// The rooms of the layout that hold water, found here apart from the code under test: no fog, a water line and a bed.
const wetRooms = layout.areas.filter((a) => typeof a.fog_end_m !== 'number' && typeof a.water_level_y === 'number' && typeof a.bed_y === 'number');
const wet = wetRooms[0];
const room = { bounds: wet.bounds, waterY: wet.water_level_y!, bedY: wet.bed_y! };
const wetArea = areas.find((a) => a.id === String(wet.id))!;
const dryRoom = areas.find((a) => !a.outside && a.waterY === null && areaAt(areas, middle(a))?.id === a.id)!;
const openArea = areas.find((a) => a.outside)!;
const NO_TURN: [number, number, number, number] = [0, 0, 0, 1];
const unit = Object.keys(config.units)[0];
const mid = middle(wet);
const half = Math.min(wet.bounds.max[0] - wet.bounds.min[0], wet.bounds.max[2] - wet.bounds.min[2]) / 4;
const sheetAt = (part: string, x: number, y: number, z: number, depthM: number | null = null, span = half): StandIn => ({ is: 'standin', part, unit, standIn: true, shape: { kind: 'water', outline: [[-span, -span], [span, -span], [span, span], [-span, span]], depthM }, pose: { p: [x, y, z], q: NO_TURN } });
const builtAt = (part: string, x: number, y: number, z: number, depthM: number | null = null, span = half) => builtWaterOf(sheetAt(part, x, y, z, depthM, span));
const boxAt = (part: string): StandIn => ({ is: 'standin', part, unit, standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose: { p: [mid[0], mid[1], mid[2]], q: NO_TURN } });
const pictureOf = (things: unknown[], eyes: number[]): WorldPicture => ({ things, eyes: { p: eyes, q: NO_TURN } }) as unknown as WorldPicture;
const overWater = [mid[0], room.waterY + 1, mid[2]];
const underWater = [mid[0], (room.waterY + room.bedY) / 2, mid[2]];
/** The function as a caller asks it: the area is the one the eyes stand in, found as src/world/index.ts finds it. */
const drawnFor = (things: unknown[], sheet: BuiltWater, eyes: number[]) => builtSurfaceDrawn(pictureOf(things, eyes), sheet, areaAt(areas, eyes), sides, near);

// The two room waters as their folders hand them at rest, read from the folders' own drawings.
const sources = readWalkSources(root);
const FLOODED_WATER = 'flooded.water-of-the-flooded-room';
const PASSAGE_WATER = 'sideroom.water-in-the-side-passage';
const floodedList: DrawList = floodedDrawing.draw(undefined, 0, makeWorld(sources, [floodedSystem]));
const sideroomList: DrawList = sideroomDrawing.draw(undefined, 0, makeWorld(sources, [sideroomSystem]));

describe('whether a surface is drawn for a built sheet of water, with the eyes in an area', () => {
  it('is drawn in a room that holds water for the room\'s own built sheet, for an eye over the water and for an eye under it', () => {
    const sheet = builtAt('room.water', mid[0], room.waterY, mid[2]);
    expect(areaAt(areas, overWater)?.id).toBe(String(wet.id));
    expect(areaAt(areas, underWater)?.id).toBe(String(wet.id));
    expect(drawnFor([sheet], sheet, overWater)).toBe(true);
    expect(drawnFor([sheet], sheet, underWater)).toBe(true);
    // Among other things of the picture too: a box of another part, a stand-in sheet of another part.
    expect(drawnFor([boxAt('a box'), sheet, sheetAt('grey.water', mid[0], room.waterY, mid[2])], sheet, overWater)).toBe(true);
  });

  it('is not drawn for a sheet that is not the room\'s water: outside the room\'s box, over its roof, under a sheet that stands higher in the room, or of a part that holds anything else', () => {
    const inRoom = builtAt('room.water', mid[0], room.waterY, mid[2]);
    const away = builtAt('away.water', wet.bounds.max[0] + 4 * half, room.waterY, mid[2]);
    const roof = builtAt('roof.water', mid[0], wet.bounds.max[1] + 4 * near, mid[2]);
    expect(drawnFor([inRoom, away, roof], inRoom, overWater)).toBe(true);
    expect(drawnFor([inRoom, away, roof], away, overWater)).toBe(false);
    expect(drawnFor([inRoom, away, roof], roof, overWater)).toBe(false);
    // A second sheet that stands higher in the room's box is the room's water then (water that has risen, `wetRoomOf`):
    // the higher one has the surface, and the lower one, which no longer lies at the height of the room's water, has none.
    const high = builtAt('high.water', mid[0], room.waterY + 2 * near, mid[2]);
    expect(drawnFor([inRoom, high], high, overWater)).toBe(true);
    expect(drawnFor([inRoom, high], inRoom, overWater)).toBe(false);
    expect(drawnFor([high, inRoom], high, overWater)).toBe(true);
    expect(drawnFor([high, inRoom], inRoom, overWater)).toBe(false);
    // A part with a box beside its sheet keeps the drawer's own drawing: the look hides nothing of it, and the answer is no.
    const mixed = builtAt('mixed', mid[0], room.waterY, mid[2]);
    expect(drawnFor([mixed, boxAt('mixed'), inRoom], mixed, overWater)).toBe(false);
    expect(drawnFor([mixed, boxAt('mixed'), inRoom], inRoom, overWater)).toBe(true);
    // A part with one sheet in the room and one away: neither.
    const here = builtAt('split', mid[0], room.waterY, mid[2]);
    const there = builtAt('split', wet.bounds.max[0] + 4 * half, room.waterY, mid[2]);
    expect(drawnFor([here, there], here, overWater)).toBe(false);
  });

  it('is not drawn for a sheet the picture does not hold as built: no such part, or the part\'s sheet is a stand-in there', () => {
    const sheet = builtAt('room.water', mid[0], room.waterY, mid[2]);
    expect(drawnFor([], sheet, overWater)).toBe(false);
    expect(drawnFor([builtAt('other.water', mid[0], room.waterY, mid[2])], sheet, overWater)).toBe(false);
    expect(drawnFor([sheetAt('room.water', mid[0], room.waterY, mid[2])], sheet, overWater)).toBe(false);
  });

  it('is not drawn where the eyes stand in a room that holds no water, and is drawn there once water stands in it; is not drawn where the eyes stand in no area', () => {
    const dryMid = middle(dryRoom);
    expect(areaAt(areas, dryMid)?.id).toBe(dryRoom.id);
    // The wet room's own sheet, seen from a dry room: none.
    const sheet = builtAt('room.water', mid[0], room.waterY, mid[2]);
    expect(drawnFor([sheet], sheet, dryMid)).toBe(false);
    // Water that has risen in the dry room, built: drawn.
    const span = Math.min(dryRoom.bounds.max[0] - dryRoom.bounds.min[0], dryRoom.bounds.max[2] - dryRoom.bounds.min[2]) / 4;
    const floor = dryRoom.floorY as number;
    const y = floor + (dryRoom.bounds.max[1] - floor) / 4;
    const risen = builtAt('rising.water', dryMid[0], y, dryMid[2], (y - floor) / 2, span);
    expect(drawnFor([risen], risen, dryMid)).toBe(true);
    // Water that has not come over the floor: none.
    const low = builtAt('rising.water', dryMid[0], floor, dryMid[2], 1, span);
    expect(drawnFor([low], low, dryMid)).toBe(false);
    // Eyes in no area of the layout.
    const nowhere = [1e6, 1e6, 1e6];
    expect(areaAt(areas, nowhere)).toBeNull();
    expect(drawnFor([sheet], sheet, nowhere)).toBe(false);
    expect(builtSurfaceDrawn(pictureOf([sheet], overWater), sheet, null, sides, near)).toBe(false);
  });

  it('is not drawn under the open sky: the outside lays its water from the stand-in sheets alone, and its reader gives none for a built sheet', () => {
    const at = middle(openArea);
    const y = openArea.waterY ?? at[1];
    const grey = sheetAt('open.water', at[0], y, at[2]);
    const built = builtWaterOf(grey);
    expect(builtSurfaceDrawn(pictureOf([built], at), built, openArea, sides, near)).toBe(false);
    // What the answer rests on: the outside's own reader of a picture's water (src/world/outside.ts). The day it
    // reads a built sheet, this case fails and the function is due a line.
    expect(standInTriangles(pictureOf([grey], at), sides).water.length).toBeGreaterThan(0);
    expect(standInTriangles(pictureOf([built], at), sides).water.length).toBe(0);
  });
});

describe('the two room waters, as their folders hand them, were they built', () => {
  const sheetOf = (list: DrawList, part: string) => waterSheetsOf(list).filter((s) => s.part === part);
  const floodedSheets = sheetOf(floodedList, FLOODED_WATER);
  const passageSheets = sheetOf(sideroomList, PASSAGE_WATER);

  it('each folder hands its water as one stand-in sheet today, and no folder hands a built sheet', () => {
    expect(floodedSheets).toHaveLength(1);
    expect(passageSheets).toHaveLength(1);
    expect(floodedSheets[0].is).toBe('standin');
    expect(passageSheets[0].is).toBe('standin');
    expect([...floodedList, ...sideroomList].filter((t) => t.is === 'water')).toEqual([]);
    expect(floodedSheets[0].unit).toBe(FLOODED);
    expect(passageSheets[0].unit).toBe(SIDEROOM);
  });

  // The same two sheets as built, made here by the engine's own function for the question alone. No folder and no row is touched.
  const flooded = builtWaterOf(floodedSheets[0] as StandIn);
  const passage = builtWaterOf(passageSheets[0] as StandIn);
  const others = (list: DrawList, part: string) => list.filter((t) => t.is === 'standin' && t.part !== part);
  // The picture as the page has it: both folders' things, with the two waters built.
  const both = [...others(floodedList, FLOODED_WATER), flooded, ...others(sideroomList, PASSAGE_WATER), passage];
  const floodedArea = areas.find((a) => a.id === String(wet.id))!;
  const inFlooded = [middle(floodedArea)[0], room.waterY + 1, middle(floodedArea)[2]];
  // Over the passage's own water, at the height of a walker's eyes above it.
  const overPassage = [passage.pose.p[0] - 0.5, passage.pose.p[1] + 1, passage.pose.p[2]];

  it('the flooded room\'s water is drawn with the eyes in the flooded room; the passage\'s water is drawn there too, as one water with the room\'s, and only while the room\'s own sheet stands in the picture', () => {
    expect(areaAt(areas, inFlooded)?.id).toBe(floodedArea.id);
    expect(drawnFor(both, flooded, inFlooded)).toBe(true);
    expect(drawnFor(both, passage, inFlooded)).toBe(true);
    // The side room's list alone, as a picture of that one folder has it: the flooded room holds no water by it.
    const alone = [...others(sideroomList, PASSAGE_WATER), passage];
    expect(drawnFor(alone, passage, inFlooded)).toBe(false);
  });

  it('with the eyes in the side passage\'s own area no surface is drawn for either water: the passage\'s sheet lies partly outside that area\'s plan and makes no room wet', () => {
    const own = areaAt(areas, overPassage)!;
    expect(own).not.toBeNull();
    expect(own.id).not.toBe(floodedArea.id);
    expect(own.outside).toBe(false);
    expect(own.waterY).toBeNull();
    // The sheet reaches beyond the area's box by more than the look's small length.
    const reach = passage.pose.p[0] + Math.max(...passage.shape.outline.map(([x]) => x)) - own.bounds.max[0];
    expect(reach).toBeGreaterThan(near);
    expect(drawnFor(both, passage, overPassage)).toBe(false);
    expect(drawnFor(both, flooded, overPassage)).toBe(false);
    expect(drawnFor(both, passage, middle(own))).toBe(false);
  });
});

describe('the function against the draw: the look hides the drawer\'s flat shape of a built sheet and lays its own water exactly where the function says a surface is drawn', () => {
  /** One sample through the look's hook with a renderer that draws nothing: for each built part, whether its flat shape was hidden in the picture's own draw, and whether the look's water lay in it. */
  const sample = (things: unknown[], eyes: number[]) => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const picture = pictureOf(things, eyes);
    hook.setPicture(picture);
    const group = new THREE.Scene();
    const flats = new Map<string, THREE.Mesh>();
    for (const thing of things as { is: string; part: string; unit: string }[]) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
      // As the drawer marks what it keeps (src/core/standins.ts): a built sheet is water and no stand-in; a stand-in carries the flag.
      mesh.userData = thing.is === 'water' ? { standIn: false, water: true, part: thing.part, unit: thing.unit, piece: null } : { standIn: true, part: thing.part, unit: thing.unit, piece: null };
      if (thing.is === 'water') flats.set(thing.part, mesh);
      group.add(mesh);
    }
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(eyes[0], eyes[1], eyes[2]);
    const draws: { hidden: Set<string>; water: boolean }[] = [];
    let target: unknown = 'none';
    const sceneTarget = { texture: null, depthTexture: null };
    const renderer = {
      clippingPlanes: [] as THREE.Plane[],
      setRenderTarget: (t: unknown) => { target = t; }, setClearColor: () => undefined, clear: () => undefined,
      render: (s: THREE.Object3D) => {
        let water = false;
        s.traverse((o) => { if (o.name === 'the water of a room' || o.name === 'the top of a room\'s water, from under it') water = true; });
        // The picture's own draw is the one into the sample's target; the mirror's is another.
        if (target === sceneTarget) draws.push({ hidden: new Set([...flats].filter(([, m]) => !m.visible).map(([part]) => part)), water });
      },
    };
    const ctx = { frame: { renderer }, camera, sceneTarget, sample: { dither: 0 }, time: 0, width: 64, height: 36, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    hook.drawSample(ctx, { group, camera, picture });
    expect(draws).toHaveLength(1);
    expect([...flats.values()].every((m) => m.visible)).toBe(true);
    return (part: string) => draws[0].water && draws[0].hidden.has(part);
  };

  it('for sheets of a test\'s own: in the room, over and under; high, away, mixed; in a dry room, dry and risen; in no area', () => {
    const inRoom = builtAt('room.water', mid[0], room.waterY, mid[2]);
    const high = builtAt('high.water', mid[0], room.waterY + 2 * near, mid[2]);
    const away = builtAt('away.water', wet.bounds.max[0] + 4 * half, room.waterY, mid[2]);
    const mixed = builtAt('mixed', mid[0], room.waterY, mid[2]);
    const dryMid = middle(dryRoom);
    const span = Math.min(dryRoom.bounds.max[0] - dryRoom.bounds.min[0], dryRoom.bounds.max[2] - dryRoom.bounds.min[2]) / 4;
    const floor = dryRoom.floorY as number;
    const y = floor + (dryRoom.bounds.max[1] - floor) / 4;
    const risen = builtAt('rising.water', dryMid[0], y, dryMid[2], (y - floor) / 2, span);
    const roof = builtAt('roof.water', mid[0], wet.bounds.max[1] + 4 * near, mid[2]);
    // Each row: the picture's things, the eyes, and for each built part of the picture whether a surface is drawn for it.
    const table: [string, unknown[], number[], Record<string, boolean>][] = [
      ['over the room\'s water', [inRoom, away], overWater, { 'room.water': true, 'away.water': false }],
      ['under it', [inRoom, away], underWater, { 'room.water': true, 'away.water': false }],
      ['a higher sheet in the room over the room\'s own', [inRoom, high], overWater, { 'room.water': false, 'high.water': true }],
      ['a part with a box beside its sheet, alone', [mixed, boxAt('mixed')], overWater, { mixed: false }],
      ['the same beside the room\'s own sheet', [mixed, boxAt('mixed'), inRoom], overWater, { mixed: false, 'room.water': true }],
      ['no sheet of the room', [away, roof], overWater, { 'away.water': false, 'roof.water': false }],
      ['from a dry room', [inRoom], dryMid, { 'room.water': false }],
      ['water risen in a dry room, from over it', [risen], [dryMid[0], (y + dryRoom.bounds.max[1]) / 2, dryMid[2]], { 'rising.water': true }],
      ['water risen in a dry room, from under it', [risen], [dryMid[0], (y + floor) / 2, dryMid[2]], { 'rising.water': true }],
      ['eyes in no area', [inRoom], [1e6, 1e6, 1e6], { 'room.water': false }],
    ];
    for (const [name, things, eyes, want] of table) {
      const seen = sample(things, eyes);
      const built = things.filter((t): t is BuiltWater => (t as { is: string }).is === 'water');
      expect(built.map((t) => t.part).sort(), name).toEqual(Object.keys(want).sort());
      for (const sheet of built) {
        // What the draw did, what the function says, and what this row expects: all three are one answer.
        expect(seen(sheet.part), `${name}: ${sheet.part}, the draw`).toBe(want[sheet.part]);
        expect(drawnFor(things, sheet, eyes), `${name}: ${sheet.part}, the function`).toBe(want[sheet.part]);
      }
    }
  });

  it('for the two room waters as built: with the eyes in the flooded room and with the eyes over the passage\'s water', () => {
    const flooded = builtWaterOf(waterSheetsOf(floodedList).find((s) => s.part === FLOODED_WATER) as StandIn);
    const passage = builtWaterOf(waterSheetsOf(sideroomList).find((s) => s.part === PASSAGE_WATER) as StandIn);
    const both = [flooded, passage];
    const inFlooded = [mid[0], room.waterY + 1, mid[2]];
    const overPassage = [passage.pose.p[0] - 0.5, passage.pose.p[1] + 1, passage.pose.p[2]];
    for (const eyes of [inFlooded, overPassage]) {
      const seen = sample(both, eyes);
      for (const sheet of both) expect(drawnFor(both, sheet, eyes), `${sheet.part} from ${eyes.join(', ')}`).toBe(seen(sheet.part));
    }
    const seenFrom = (eyes: number[]) => { const seen = sample(both, eyes); return [seen(flooded.part), seen(passage.part)]; };
    expect([seenFrom(inFlooded), seenFrom(overPassage)]).toEqual([[true, true], [false, false]]);
    expect([drawnFor(both, flooded, inFlooded), drawnFor(both, passage, inFlooded), drawnFor(both, flooded, overPassage), drawnFor(both, passage, overPassage)]).toEqual([true, true, false, false]);
  });
});
