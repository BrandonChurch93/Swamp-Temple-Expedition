// The sheets of water of the rooms in the contract's built form (src/core/draw.ts, builtWaterOf): each keeps what
// it has as a stand-in sheet. The room it makes wet stays wet at the same height and bed, the room's water holds the
// same parts and the same triangles, the look's record names it by the same word, and the drawer's flat shape of it
// is hidden where the room's water holds it. By sums alone: no page, no picture.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, waterSheetsOf, type BuiltWater, type DrawList, type DrawThing, type StandIn } from '../../src/core/draw.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { risingOf } from '../../src/scenes/escape/draw.ts';
import { swampOver } from '../../src/scenes/escape/sinking.ts';
import { mechanism, UNIT, type EscapeSlot } from '../../src/scenes/escape/system.ts';
import { drawing as flooded } from '../../src/scenes/flooded/draw.ts';
import { drawing as heart } from '../../src/scenes/heart/draw.ts';
import { slotAt, statesOf } from '../../src/scenes/logrun/blockout.ts';
import { drawing as roots } from '../../src/scenes/roots/draw.ts';
import { drawing as sideroom } from '../../src/scenes/sideroom/draw.ts';
import { systems } from '../../src/scenes/systems.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { areaAt, areasOf, hidesBuiltWater, makeLook, waterFactsOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { hidesRoomSheet, roomPartsOf, roomSheetsOf, wetRoomOf } from '../../src/world/pool.ts';
import { waterDrawnOf } from '../../src/world/water-drawn.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const areas = areasOf(layout);
const facts = waterFactsOf(areas, look);
const roundSides = config.engine.standInRoundSidesCount;
const nearM = look.water.mirrorKeepUnderM;
const sources = readWalkSources(root);
const world = makeWorld(sources, systems);
type Seen = Parameters<typeof flooded.draw>[2];

// The six sheets of the rooms, by their parts.
const FLOODED = 'flooded.water-of-the-flooded-room';
const PASSAGE = 'sideroom.water-in-the-side-passage';
const FOOT = 'heart.water-at-the-foot-of-the-steps';
const PUDDLE = 'heart.puddle-in-front-of-the-altar';
const RISING = 'escape.the-rising-water';
const SWAMP = 'escape.the-swamp-over-the-temple';
const SIX = [FLOODED, PASSAGE, FOOT, PUDDLE, RISING, SWAMP];

// A place of the eyes in each room: one the layout's areas give back as that room.
const EYES: Record<string, [number, number, number]> = { '5': [0, 1.6, -7], '6': [0, 1.6, -20], '7': [0, 0.4, -34], '7a': [-5, 0.6, -37], '8': [0, 0.6, -45], '9': [15, 1.6, -20] };
const indoor = areas.filter((a) => !a.outside);
const outdoorEyes: [number, number, number] = [3, 1.6, 67];

const isSheet = (thing: DrawThing): thing is StandIn | BuiltWater => waterSheetsOf([thing]).length === 1;
/** A sheet as the stand-in it is or was: a built sheet's fields with the stand-in's two words. */
const greyOf = (thing: StandIn | BuiltWater): StandIn => (thing.is === 'standin' ? thing : ({ ...thing, is: 'standin', standIn: true } as unknown as StandIn));
/** A list with each of the six sheets in one form: `built` false, every one a stand-in sheet; true, every one built. */
const formOf = (list: DrawList, built: boolean): DrawThing[] => list.map((thing) => (isSheet(thing) && SIX.includes(thing.part) ? (built ? builtWaterOf(greyOf(thing)) : greyOf(thing)) : thing));
const picture = (things: DrawThing[], eyes: readonly number[]) => ({ things, eyes: { p: eyes, q: [0, 0, 0, 1] } }) as unknown as WorldPicture;

// The pictures: the four units of the rooms as they stand at tick 0; the same with the escape's water at each
// state of the escape, as it stands there and risen by 1.1 m and 2.5 m; the swamp over the temple, alone.
const rest: DrawThing[] = [roots, flooded, sideroom, heart].flatMap((d) => [...d.draw(undefined, 0, world as Seen)]);
const scenes: { name: string; things: DrawThing[] }[] = [{ name: 'the rooms at rest', things: rest }];
for (const state of statesOf(world.table, sources, UNIT)) {
  for (const up of [0, 1.1, 2.5]) {
    const at: EscapeSlot = slotAt(mechanism, world, sources.config.seed, state.id);
    scenes.push({ name: `the escape at ${state.id}, the water ${up} m up`, things: [...rest, ...risingOf({ ...at, surfaceYM: at.surfaceYM + up }, world)] });
  }
}
for (const downM of [0.5, 3]) scenes.push({ name: `the temple ${downM} m down`, things: swampOver(world as Parameters<typeof swampOver>[0], { fromM: 0, downM } as Parameters<typeof swampOver>[1]) });

describe('a built sheet of water in a room', () => {
  it('stands in a place of the eyes that the layout gives back as each room', () => {
    expect(indoor.map((a) => a.id).sort()).toEqual(Object.keys(EYES).sort());
    for (const a of indoor) expect(areaAt(areas, EYES[a.id])?.id, a.id).toBe(a.id);
    expect(areaAt(areas, outdoorEyes)?.outside).toBe(true);
  });

  it('has all six sheets among the pictures, each a sheet of water', () => {
    const parts = new Set(scenes.flatMap((s) => s.things.filter(isSheet).map((t) => t.part)));
    for (const part of SIX) expect([...parts], part).toContain(part);
  });

  // Where the room's water holds each of the six, by the areas' ids, gathered while the two forms are compared.
  const held = new Map<string, Set<string>>(SIX.map((part) => [part, new Set<string>()]));

  it('keeps, as built, what it has as a stand-in: the room wet, the same parts and triangles, the same word, the flat shape hidden', () => {
    let wet = 0;
    for (const scene of scenes) {
      const grey = formOf(scene.things, false);
      const built = formOf(scene.things, true);
      expect(built.filter((t) => t.is === 'water').length, scene.name).toBeGreaterThan(0);
      for (const area of indoor) {
        const eyes = EYES[area.id];
        const at = `${scene.name}, area ${area.id}`;
        const was = wetRoomOf(picture(grey, eyes), roundSides, area, nearM);
        const now = wetRoomOf(picture(built, eyes), roundSides, area, nearM);
        expect(now, at).toEqual(was);
        const parts = roomPartsOf(picture(built, eyes), roundSides, area, nearM);
        expect(parts, at).toEqual(roomPartsOf(picture(grey, eyes), roundSides, area, nearM));
        if (was && now) {
          wet += 1;
          const a = roomSheetsOf(picture(grey, eyes), roundSides, was, nearM);
          const b = roomSheetsOf(picture(built, eyes), roundSides, now, nearM);
          expect(b.parts, at).toEqual(a.parts);
          expect([...b.triangles], at).toEqual([...a.triangles]);
          expect(b.parts, at).toEqual(parts);
        } else expect(parts, at).toEqual([]);
        // The record, sheet by sheet: line 358 of src/world/index.ts hands the room's parts as they are handed here.
        const greys = grey.filter(isSheet).filter((t) => SIX.includes(t.part));
        const builts = built.filter(isSheet).filter((t) => SIX.includes(t.part));
        const rowsWas = waterDrawnOf(greys, eyes, facts, parts);
        const rowsNow = waterDrawnOf(builts, eyes, facts, parts);
        expect(rowsNow.length, at).toBe(builts.length);
        rowsNow.forEach((row, i) => {
          const sheet = builts[i] as BuiltWater;
          expect(sheet.is, at).toBe('water');
          expect(row, at).toEqual({ ...rowsWas[i], built: true });
          expect(row.by === 'the water of a room', `${at}, ${row.part}`).toBe(parts.includes(row.part));
          expect(row.by === null, `${at}, ${row.part}`).toBe(!parts.includes(row.part));
          // The drawer's shape of the sheet, as src/core/standins.ts marks it in each form, is hidden with the room's water.
          const marks = { part: sheet.part, unit: sheet.unit, piece: sheet.piece ?? null };
          expect(hidesRoomSheet({ ...marks, standIn: false, water: true }, new Set(parts)), `${at}, ${row.part}`).toBe(row.by !== null);
          expect(hidesRoomSheet({ ...marks, standIn: true }, new Set(parts)), `${at}, ${row.part}`).toBe(row.by !== null);
          if (row.by !== null) held.get(row.part)!.add(area.id);
        });
      }
    }
    expect(wet).toBeGreaterThan(20);
  });

  it('is held, built as grey, by the rooms that hold it today', () => {
    const rooms = (part: string) => [...held.get(part)!].sort();
    expect(rooms(FLOODED)).toContain('7');
    expect(rooms(PASSAGE)).toContain('7');
    expect(rooms(PUDDLE)).toContain('8');
    for (const id of ['7', '7a', '8']) expect(rooms(RISING), id).toContain(id);
    expect(rooms(SWAMP)).toContain('9');
  });

  it('hides nothing but the room\'s own sheets', () => {
    const parts = new Set([FLOODED]);
    expect(hidesRoomSheet({ part: FLOODED, standIn: false, water: true }, parts)).toBe(true);
    expect(hidesRoomSheet({ part: FLOODED, standIn: true }, parts)).toBe(true);
    expect(hidesRoomSheet({ part: FLOODED, standIn: false }, parts)).toBe(false);
    expect(hidesRoomSheet({ part: PUDDLE, standIn: false, water: true }, parts)).toBe(false);
    expect(hidesRoomSheet({ standIn: true }, parts)).toBe(false);
    expect(hidesRoomSheet(null, parts)).toBe(false);
  });

  it('keeps the swamp over the temple in the open water for an eye outside, built as grey', () => {
    for (const downM of [0.5, 3]) {
      const pieces = swampOver(world as Parameters<typeof swampOver>[0], { fromM: 0, downM } as Parameters<typeof swampOver>[1]);
      expect(pieces.length).toBeGreaterThan(0);
      for (const piece of pieces) {
        const built = builtWaterOf(piece);
        const was = waterDrawnOf([piece], outdoorEyes, facts)[0];
        const now = waterDrawnOf([built], outdoorEyes, facts)[0];
        expect(now, piece.piece).toEqual({ ...was, built: true });
        expect(now.by, piece.piece).toBe('the open water');
        expect(hidesBuiltWater({ part: built.part, piece: built.piece ?? null, standIn: false, water: true }, [now]), piece.piece).toBe(true);
      }
    }
  });

  it('is what the hook says of a sheet alone that makes its own room wet, and what the hook records for an eye in the room', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile });
    const built = formOf(rest, true).filter((t): t is BuiltWater => t.is === 'water');
    const one = (part: string) => built.find((t) => t.part === part)!;
    expect(hook.surfaceOf(one(FLOODED))).toBe(true);
    expect(hook.surfaceOf(one(PUDDLE))).toBe(true);
    const at: EscapeSlot = slotAt(mechanism, world, sources.config.seed, statesOf(world.table, sources, UNIT)[0].id);
    const rising = risingOf(at, world).filter(isSheet).map((t) => builtWaterOf(greyOf(t)));
    expect(rising.length).toBeGreaterThan(0);
    for (const sheet of rising) expect(hook.surfaceOf(sheet)).toBe(true);
    // What the look left out names no sheet the hook answers true for.
    hook.setPicture(picture(formOf(rest, true), EYES['7']));
    const left = (hook.without ?? []).map((w) => (w as { part?: string }).part);
    expect(left).not.toContain(FLOODED);
    expect(left).not.toContain(PUDDLE);
  });
});
