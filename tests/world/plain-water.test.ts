// The plain tone of water under a roof (src/world/pool.ts, RoomWater.wearPlain): for one sample, every sheet of
// water of the picture that the room's water does not hold wears one matte colour from numbers the look file has
// (water.roomSiltColour, standIn.roughness01), as a stand-in sheet and as a built one; a sheet the room's water
// holds, and all that is no sheet of water, keeps what it wore; and all is put back after the sample. A first
// pass, to be seen as water and no more. By sums alone: no page, no picture.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, waterSheetsOf, type BuiltWater, type DrawList, type DrawThing, type StandIn } from '../../src/core/draw.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { risingOf } from '../../src/scenes/escape/draw.ts';
import { mechanism, UNIT, type EscapeSlot } from '../../src/scenes/escape/system.ts';
import { drawing as flooded } from '../../src/scenes/flooded/draw.ts';
import { drawing as heart } from '../../src/scenes/heart/draw.ts';
import { slotAt, statesOf } from '../../src/scenes/logrun/blockout.ts';
import { drawing as roots } from '../../src/scenes/roots/draw.ts';
import { drawing as sideroom } from '../../src/scenes/sideroom/draw.ts';
import { systems } from '../../src/scenes/systems.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { areaAt, areasOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { RoomWater, roomSheetsOf, wetRoomOf } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const areas = areasOf(layout);
const roundSides = config.engine.standInRoundSidesCount;
const nearM = look.water.mirrorKeepUnderM;
const sources = readWalkSources(root);
const world = makeWorld(sources, systems);
type Seen = Parameters<typeof flooded.draw>[2];

const FLOODED = 'flooded.water-of-the-flooded-room';
const PASSAGE = 'sideroom.water-in-the-side-passage';
const FOOT = 'heart.water-at-the-foot-of-the-steps';
const PUDDLE = 'heart.puddle-in-front-of-the-altar';
const RISING = 'escape.the-rising-water';
const ROOMS = [FLOODED, PASSAGE, FOOT, PUDDLE, RISING];

// A place of the eyes in each room that has a roof: one the layout's areas give back as that room.
const EYES: Record<string, [number, number, number]> = { '5': [0, 1.6, -7], '6': [0, 1.6, -20], '7': [0, 0.4, -34], '7a': [-5, 0.6, -37], '8': [0, 0.6, -45], '9': [15, 1.6, -20] };
const indoor = areas.filter((a) => !a.outside);

const partOf = (thing: DrawThing): string => (thing as { part?: string }).part ?? '';
const isSheet = (thing: DrawThing): thing is StandIn | BuiltWater => waterSheetsOf([thing]).length === 1;
const greyOf = (thing: StandIn | BuiltWater): StandIn => (thing.is === 'standin' ? thing : ({ ...thing, is: 'standin', standIn: true } as unknown as StandIn));
/** A list with each sheet of the rooms in one form: `built` false, every one a stand-in sheet; true, every one built. */
const formOf = (list: DrawList, built: boolean): DrawThing[] => list.map((thing) => (isSheet(thing) && ROOMS.includes(thing.part) ? (built ? builtWaterOf(greyOf(thing)) : greyOf(thing)) : thing));
const picture = (things: DrawThing[], eyes: readonly number[]) => ({ things, eyes: { p: eyes, q: [0, 0, 0, 1] } }) as unknown as WorldPicture;

// The pictures: the four units of the rooms as they stand at tick 0, and the same with the escape's water at its
// first state, as it stands there and risen by 1.1 m and 2.5 m.
const rest: DrawThing[] = [roots, flooded, sideroom, heart].flatMap((d) => [...d.draw(undefined, 0, world as Seen)]);
const scenes: { name: string; things: DrawThing[] }[] = [{ name: 'the rooms at rest', things: rest }];
const first = statesOf(world.table, sources, UNIT)[0];
for (const up of [0, 1.1, 2.5]) {
  const at: EscapeSlot = slotAt(mechanism, world, sources.config.seed, first.id);
  scenes.push({ name: `the escape at ${first.id}, the water ${up} m up`, things: [...rest, ...risingOf({ ...at, surfaceYM: at.surfaceYM + up }, world)] });
}

/** The drawer's group of a list: a mesh for each thing, marked as src/core/standins.ts and src/core/models.ts mark theirs, each in a material of its own. */
const groupOf = (things: DrawThing[]): { group: THREE.Group; meshes: { thing: DrawThing; mesh: THREE.Mesh; own: THREE.Material }[] } => {
  const group = new THREE.Group();
  const meshes = things.map((thing) => {
    const own = new THREE.MeshBasicMaterial();
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), own);
    const marks = { part: partOf(thing), unit: (thing as { unit?: string }).unit ?? null, piece: (thing as { piece?: string }).piece ?? null };
    mesh.userData = thing.is === 'water' ? { ...marks, standIn: false, water: true } : { ...marks, standIn: thing.is === 'standin' };
    group.add(mesh);
    return { thing, mesh, own };
  });
  return { group, meshes };
};

describe('the plain tone of a sheet of water that no room\'s water holds', () => {
  it('stands in a place of the eyes that the layout gives back as each room', () => {
    expect(indoor.map((a) => a.id).sort()).toEqual(Object.keys(EYES).sort());
    for (const a of indoor) expect(areaAt(areas, EYES[a.id])?.id, a.id).toBe(a.id);
  });

  // Which rooms each sheet wears the tone in, as a stand-in and as built, gathered while every room is gone through.
  const worn = new Map<string, Set<string>>();
  const left = new Map<string, Set<string>>();
  const note = (map: Map<string, Set<string>>, key: string, id: string) => map.set(key, (map.get(key) ?? new Set<string>()).add(id));

  it('lies on every sheet the room\'s water does not hold, in both forms, on nothing else, and is put back', () => {
    const water = new RoomWater(look, roundSides, 2);
    let tones = 0;
    for (const scene of scenes) {
      for (const built of [false, true]) {
        const things = formOf(scene.things, built);
        const { group, meshes } = groupOf(things);
        for (const area of indoor) {
          const at = `${scene.name}, ${built ? 'built' : 'stand-in'}, area ${area.id}`;
          const seen = picture(things, EYES[area.id]);
          // As src/world/index.ts asks, sample by sample: the room's water, and whether it has sheets to draw.
          const pool = wetRoomOf(seen, roundSides, area, nearM);
          const stands = pool !== null && water.set(seen, pool);
          const held = new Set(stands && pool ? roomSheetsOf(seen, roundSides, pool, nearM).parts : []);
          const back = water.wearPlain(group, seen, stands);
          for (const { thing, mesh, own } of meshes) {
            const tone = isSheet(thing) && !held.has(thing.part);
            expect(mesh.material !== own, `${at}, ${partOf(thing)}`).toBe(tone);
            if (!tone) continue;
            tones += 1;
            if (scene.name === 'the rooms at rest') note(worn, `${thing.part} ${built ? 'built' : 'stand-in'}`, area.id);
            // One matte colour, lit as all else in the room: the look's own share for water under a roof, no shine, no mirror.
            const plain = mesh.material as THREE.MeshStandardMaterial;
            expect(plain.isMeshStandardMaterial, at).toBe(true);
            expect((plain as unknown as { isShaderMaterial?: boolean }).isShaderMaterial, at).not.toBe(true);
            expect(plain.color.toArray().map((v) => +v.toFixed(6)), at).toEqual(look.water.roomSiltColour.map((v) => +v.toFixed(6)));
            expect(plain.roughness, at).toBe(look.standIn.roughness01);
            expect(plain.metalness, at).toBe(0);
            expect(plain.envMap, at).toBe(null);
            expect(plain.transparent, at).toBe(false);
          }
          for (const { thing } of meshes) if (isSheet(thing) && held.has(thing.part) && scene.name === 'the rooms at rest') note(left, `${thing.part} ${built ? 'built' : 'stand-in'}`, area.id);
          back();
          for (const { thing, mesh, own } of meshes) expect(mesh.material === own, `${at}, ${partOf(thing)}, put back`).toBe(true);
        }
      }
    }
    expect(tones).toBeGreaterThan(50);
  });

  it('is worn at rest by the water at the foot of the steps and in the side passage where no room holds them, and not by a room\'s own water in its room', () => {
    const rooms = (map: Map<string, Set<string>>, key: string) => [...(map.get(key) ?? [])].sort();
    for (const form of ['stand-in', 'built']) {
      // The foot of the steps stands under the heart's own floor: no room's water holds it, in the heart or seen from the next room.
      expect(rooms(worn, `${FOOT} ${form}`), form).toEqual(Object.keys(EYES).sort());
      // The side passage's water is one water with the flooded room's for an eye in that room, and nobody's seen from the side room.
      expect(rooms(worn, `${PASSAGE} ${form}`), form).toContain('7a');
      // A room's water seen through a door from the next room.
      expect(rooms(worn, `${FLOODED} ${form}`), form).toContain('7a');
      expect(rooms(worn, `${FLOODED} ${form}`), form).toContain('8');
      expect(rooms(worn, `${PUDDLE} ${form}`), form).toContain('7');
    }
    // As stand-ins the rooms' own waters are held in their rooms today, and keep the room's own surface there.
    expect(rooms(left, `${FLOODED} stand-in`)).toEqual(['7']);
    expect(rooms(left, `${PASSAGE} stand-in`)).toEqual(['7']);
    expect(rooms(left, `${PUDDLE} stand-in`)).toContain('8');
    expect(rooms(worn, `${PUDDLE} stand-in`)).not.toContain('8');
    expect(rooms(left, `${FOOT} stand-in`)).toEqual([]);
    expect(rooms(left, `${FOOT} built`)).toEqual([]);
  });

  it('leaves a sheet with no part, a thing of the same part that is no sheet, and a group that is no mesh as they are', () => {
    const water = new RoomWater(look, roundSides, 2);
    const sheet = formOf(rest, false).filter(isSheet).find((t) => t.part === FOOT)!;
    const group = new THREE.Group();
    const own = new THREE.MeshBasicMaterial();
    const bare = new THREE.Mesh(new THREE.BufferGeometry(), own);
    const other = new THREE.Mesh(new THREE.BufferGeometry(), own);
    other.userData = { part: FOOT, piece: 'a piece the picture has no sheet under', standIn: true };
    const holder = new THREE.Group();
    holder.userData = { part: sheet.part, piece: (sheet as { piece?: string }).piece ?? null, standIn: true };
    const real = new THREE.Mesh(new THREE.BufferGeometry(), own);
    real.userData = { part: sheet.part, piece: (sheet as { piece?: string }).piece ?? null, standIn: true };
    group.add(bare, other, holder, real);
    const back = water.wearPlain(group, picture([sheet], EYES['8']), false);
    expect(bare.material).toBe(own);
    expect(other.material).toBe(own);
    expect((holder as unknown as { material?: unknown }).material).toBe(undefined);
    expect(real.material).not.toBe(own);
    back();
    expect(real.material).toBe(own);
  });
});
