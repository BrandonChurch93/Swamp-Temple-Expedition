// The two waters under a roof that the far rooms hold: the water of the flooded room and the water in the side
// passage. Each scene hands its water in by the contract's built form (src/core/draw.ts, `builtWaterOf`; the lead's
// water rule on ruling W3, his word of Dec 11, 2026, 1:16 AM MT; the helper's note n4030): at rest, at every state
// of the table that names the room and with the temple down, the water is in the list ONCE, as a built sheet that
// carries the flag false, in the shape world/layout.json gives it, at the layout's place and height, and nowhere
// as a stand-in; and its row reads built, by code, as ruling W3 asks of a water drawn so. Each case also shows a
// broken copy failing: the sheet as the stand-in it was, and the row as it read.
// A first pass, unjudged: no unit's number is touched and nothing here says a water is done. No value of the look
// is moved. The last case (the lead's term of Dec 11, 2026, 2:36 AM MT; the helper's note n4061) pins that each
// room's sheet, as its scene hands it in, wears the look's water surface: for the eyes in the flooded room the look's
// own record (src/world/water-drawn.ts) names it a built sheet drawn by the water of a room. By node alone: no page,
// no picture.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtWaterOf, faultsOf, standInsOf, waterSheetsOf, type DrawList, type StandIn } from '../../src/core/draw.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { slotAt, standIn, statesOf, thingsOf, withSink } from '../../src/scenes/logrun/blockout.ts';
import { KIND } from '../../src/scenes/logrun/words.ts';
import { drawing as floodedDrawing } from '../../src/scenes/flooded/draw.ts';
import { mechanism as floodedMechanism, system as floodedSystem, UNIT as FLOODED, type FloodedSlot } from '../../src/scenes/flooded/system.ts';
import { drawing as sideroomDrawing } from '../../src/scenes/sideroom/draw.ts';
import { mechanism as sideroomMechanism, system as sideroomSystem, UNIT as SIDEROOM } from '../../src/scenes/sideroom/system.ts';
import { builtByCode, partsFaults, partsFileOf } from '../scenes/checks.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { areasOf, waterFactsOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { roomPartsOf } from '../../src/world/pool.ts';
import { waterDrawnOf } from '../../src/world/water-drawn.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const units = Object.keys(sources.config.units);
const EPS = 1e-9;
/** The row's note (the format has no key for one): the row's name is the layout's name, then this. */
const NOTE = ' (first pass, unjudged: handed in as a built sheet of water by builtWaterOf)';
/** The metres the temple is down in the lists drawn lower (a number of this file alone: any drop shows the sheet goes with its room). */
const DOWN_M = 1.5;

/** One of the two rooms: its unit, the part of its water as the row names it, and its lists: at rest, at every state of the table, and with the temple down. */
interface Room { unit: string; part: string; lists: [string, DrawList, number][] }

const floodedWorld = makeWorld(sources, [floodedSystem]);
const sideroomWorld = makeWorld(sources, [sideroomSystem]);
const floodedRest = floodedMechanism.rest(floodedWorld);
const floodedSlots: [string, FloodedSlot | undefined, number][] = [
  ['at rest', undefined, 0],
  ['the far door down', { ...floodedRest, sunk: true, share: 1 }, 0],
  ...statesOf(floodedWorld.table, sources, FLOODED).map((state): [string, FloodedSlot, number] => [state.id, slotAt(floodedMechanism, floodedWorld, seed, state.id), 0]),
  ['the temple down', withSink(floodedRest, { fromM: 0, downM: DOWN_M }), DOWN_M],
];
const sideroomRest = sideroomMechanism.rest(sideroomWorld);
const sideroomSlots: [string, typeof sideroomRest | undefined, number][] = [
  ['at rest', undefined, 0],
  ...statesOf(sideroomWorld.table, sources, SIDEROOM).map((state): [string, typeof sideroomRest, number] => [state.id, slotAt(sideroomMechanism, sideroomWorld, seed, state.id), 0]),
  ['the temple down', withSink(sideroomRest, { fromM: 0, downM: DOWN_M }), DOWN_M],
];
const ROOMS: Room[] = [
  { unit: FLOODED, part: 'flooded.water-of-the-flooded-room', lists: floodedSlots.map(([id, slot, down]) => [id, floodedDrawing.draw(slot, 0, floodedWorld), down]) },
  { unit: SIDEROOM, part: 'sideroom.water-in-the-side-passage', lists: sideroomSlots.map(([id, slot, down]) => [id, sideroomDrawing.draw(slot, 0, sideroomWorld), down]) },
];
const roomOf = (unit: string): Room => ROOMS.find((room) => room.unit === unit)!;

/** The waters of a unit as world/layout.json has them: the things of the kind. */
const watersOf = (unit: string) => thingsOf(sources, unit).filter((t) => t.solid.kind === KIND.water);

/**
 * What is wrong with a room's water as a list hands it in. Right is: the part stands in the list once; that once is
 * a built sheet of water with the flag false, of the room's unit; it is nowhere a stand-in; it is the built form of
 * the layout's own sheet, lower by `downM`; and by the layout's numbers alone it lies flat and square at the top
 * of the layout's water and reaches as far in the plan.
 */
function handInFaults(room: Room, list: DrawList, downM = 0): string[] {
  const faults: string[] = [];
  const [thing] = watersOf(room.unit);
  const mine = (list as unknown as { part?: string }[]).filter((t) => t.part === room.part);
  if (mine.length !== 1) faults.push(`${room.part} stands in the list ${mine.length} times, not once`);
  if (standInsOf(list).some((t) => t.part === room.part)) faults.push(`${room.part} is drawn as a stand-in`);
  const sheets = waterSheetsOf(list);
  if (sheets.length !== 1) faults.push(`${sheets.length} sheets of water are drawn, not one`);
  for (const t of sheets) {
    if (t.part !== room.part) { faults.push(`a sheet of the part ${t.part}, not ${room.part}`); continue; }
    if (t.is !== 'water') { faults.push(`${t.part} is no built sheet: it is "${t.is}"`); continue; }
    if ((t as { standIn: unknown }).standIn !== false) faults.push(`${t.part} says it is built and does not carry the flag false`);
    if (t.unit !== room.unit) faults.push(`${t.part}: its unit is ${t.unit}`);
    if (JSON.stringify(t) !== JSON.stringify(builtWaterOf(standIn(thing, [0, -downM, 0])))) faults.push(`${t.part} is not the built form of the layout's sheet${downM ? `, ${downM} m lower` : ''}`);
    const { centre, size } = thing.solid as { centre: number[]; size: number[] };
    const [qx, qy, qz, qw] = t.pose.q;
    if (Math.abs(qx) > EPS || Math.abs(qy) > EPS || Math.abs(qz) > EPS || Math.abs(qw - 1) > EPS) faults.push(`${t.part} is turned: it does not lie flat and square`);
    const top = centre[1] + size[1] / 2 - downM;
    if (Math.abs(t.pose.p[1] - top) > EPS) faults.push(`${t.part} lies at ${t.pose.p[1]}, not at ${top}`);
    const xs = t.shape.outline.map(([x]) => x + t.pose.p[0]);
    const zs = t.shape.outline.map(([, z]) => z + t.pose.p[2]);
    const reach = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    const want = [centre[0] - size[0] / 2, centre[2] - size[2] / 2, centre[0] + size[0] / 2, centre[2] + size[2] / 2];
    if (t.shape.outline.length !== 4 || reach.some((v, i) => Math.abs(v - want[i]) > EPS)) faults.push(`${t.part} reaches ${reach.join(', ')} in the plan, not ${want.join(', ')}`);
  }
  return faults;
}

/** A copy of a list with its built sheet changed. */
const withSheet = (list: DrawList, change: (sheet: DrawList[number] & { is: 'water' }) => DrawList): DrawList =>
  list.flatMap((t) => (t.is === 'water' ? change(t) : [t]));
/** The stand-in sheet a built sheet was made from: the drawing as it was before this hand-in. */
const asItWas = (sheet: DrawList[number] & { is: 'water' }): StandIn => ({ ...sheet, is: 'standin', standIn: true }) as unknown as StandIn;

describe('the two waters under a roof are handed in as built sheets', () => {
  it('the layout gives each room one water, the part its row names', () => {
    for (const room of ROOMS) expect(watersOf(room.unit).map((t) => t.part), room.unit).toEqual([room.part]);
    expect(ROOMS.map((room) => room.unit)).toEqual(['flooded', 'sideroom']);
  });

  it.each(ROOMS.map((room) => room.unit))('%s: its water once, a built sheet in the layout\'s shape and at its place, nowhere a stand-in: at rest, at every state of the table and with the temple down', (unit) => {
    const room = roomOf(unit);
    expect(room.lists.length).toBeGreaterThan(3);
    for (const [id, list, down] of room.lists) {
      expect(handInFaults(room, list, down), `${unit}, ${id}`).toEqual([]);
      expect(faultsOf(list, units), `${unit}, ${id}`).toEqual([]);
    }
    // The sheet goes down with its room: with the temple down it lies lower by those metres and is the same sheet.
    const [, rest] = room.lists[0];
    const [, sunk, down] = room.lists[room.lists.length - 1];
    expect(down).toBe(DOWN_M);
    expect(waterSheetsOf(sunk)[0].pose.p[1]).toBeCloseTo(waterSheetsOf(rest)[0].pose.p[1] - DOWN_M, 9);
    expect(handInFaults(room, sunk)).not.toEqual([]);
  });

  it.each(ROOMS.map((room) => room.unit))('%s: fails on a broken copy: the stand-in sheet it was, no sheet, two sheets, both kinds, lower, half as wide, tilted, of another part, the flag true', (unit) => {
    const room = roomOf(unit);
    const [, list] = room.lists[0];
    expect(handInFaults(room, list)).toEqual([]);
    const broken: [string, DrawList][] = [
      ['the stand-in sheet it was', withSheet(list, (s) => [asItWas(s)])],
      ['no sheet', withSheet(list, () => [])],
      ['two sheets', withSheet(list, (s) => [s, s])],
      ['both kinds', withSheet(list, (s) => [s, asItWas(s)])],
      ['lower', withSheet(list, (s) => [{ ...s, pose: { ...s.pose, p: [s.pose.p[0], s.pose.p[1] - 0.5, s.pose.p[2]] } }])],
      ['half as wide', withSheet(list, (s) => [{ ...s, shape: { ...s.shape, outline: s.shape.outline.map(([x, z]) => [x / 2, z] as [number, number]) } }])],
      ['tilted', withSheet(list, (s) => [{ ...s, pose: { ...s.pose, q: [Math.sin(0.05), 0, 0, Math.cos(0.05)] } }])],
      ['of another part', withSheet(list, (s) => [{ ...s, part: `${s.part}-2` }])],
      ['the flag true', withSheet(list, (s) => [{ ...s, standIn: true } as unknown as typeof s])],
    ];
    expect(broken.length).toBe(9);
    for (const [name, copy] of broken) expect(handInFaults(room, copy), `${unit}: ${name}`).not.toEqual([]);
    // The first of them by name: the drawing as it was before this hand-in is told apart by its kind.
    expect(handInFaults(room, broken[0][1])).toContain(`${room.part} is drawn as a stand-in`);
  });

  it.each(ROOMS.map((room) => room.unit))('%s: the water\'s row reads built, by code, and carries its note; the scenes\' check names nothing of it, and names the row as it read', (unit) => {
    const room = roomOf(unit);
    const made = builtByCode();
    const file = partsFileOf(unit);
    const lists = room.lists.map(([, list]) => list);
    const ofPart = (fault: string): boolean => fault.startsWith(`${room.part} `) || fault.startsWith(`${room.part}:`);
    const row = file.parts.find((p) => p.id === room.part)!;
    expect(row, room.part).toBeDefined();
    expect([row.method, row.state, row.madeOf.by]).toEqual(['Water', made.state, made.by]);
    expect(row.madeOf.files).toEqual(['src/core/draw.ts', `src/scenes/${unit}/draw.ts`]);
    expect(row.name).toBe(`${watersOf(unit)[0].name}${NOTE}`);
    expect(partsFaults(unit, lists, file).filter(ofPart)).toEqual([]);
    // The broken copy: the row as it read, a stand-in, while the room draws a built sheet.
    const old = { ...file, parts: file.parts.map((p) => (p.id === room.part ? { ...p, state: 'stand-in', madeOf: { ...p.madeOf, by: 'stand-in' } } : p)) };
    expect(partsFaults(unit, lists, old).filter((fault) => fault.startsWith(`${room.part} is drawn as a built sheet of water`)).length).toBe(1);
    // And the other way: the row as it reads now, while the room draws the stand-in sheet it drew.
    const greyLists = lists.map((list) => withSheet(list, (s) => [asItWas(s)]));
    expect(partsFaults(unit, greyLists, file).filter((fault) => fault.startsWith(`${room.part} is drawn as a stand-in sheet of water`)).length).toBe(1);
  });
  it('each room\'s sheet, as its scene hands it in, wears the look\'s water surface: for the eyes in the flooded room the look records it built and drawn by the water of a room', () => {
    const root = resolve(__dirname, '..', '..');
    const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
    const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
    const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
    const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
    const areas = areasOf(layout);
    const facts = waterFactsOf(areas, look);
    // The eyes in the flooded room, in the layout's area of that room (the place tests/world/built-rooms.test.ts reads it from).
    const FLOODED_AREA = '7';
    const eyes = [0, 0.4, -34];
    const area = areas.find((a) => a.id === FLOODED_AREA)!;
    expect(area).toBeDefined();
    // The two rooms' own lists at rest, as the scenes hand them in: nothing is turned to another form here.
    const rest = ROOMS.flatMap((room) => [...room.lists[0][1]]);
    const partOf = (t: DrawList[number]): string | null => ('part' in t ? t.part : null);
    const surfaceOf = (things: DrawList) => {
      const parts = roomPartsOf({ things, eyes: { p: eyes, q: [0, 0, 0, 1] } } as unknown as WorldPicture, config.engine.standInRoundSidesCount, area, look.water.mirrorKeepUnderM);
      return (part: string) => waterDrawnOf(things.filter((t) => waterSheetsOf([t]).length === 1 && partOf(t) === part), eyes, facts, parts).map((row) => ({ built: row.built, by: row.by }));
    };
    // The flooded room's sheet wears the look's water surface.
    expect(surfaceOf(rest)(roomOf(FLOODED).part)).toEqual([{ built: true, by: 'the water of a room' }]);
    // The side passage's sheet wears the look's water surface.
    expect(surfaceOf(rest)(roomOf(SIDEROOM).part)).toEqual([{ built: true, by: 'the water of a room' }]);
    // Broken copies: the sheet as the stand-in it was is not recorded built; the room with no sheet records none; eyes in no area of the layout have no room's water.
    for (const room of ROOMS) {
      const grey = rest.map((t) => (t.is === 'water' && t.part === room.part ? ({ ...t, is: 'standin', standIn: true } as unknown as StandIn) : t));
      expect(surfaceOf(grey)(room.part), room.unit).toEqual([{ built: false, by: 'the water of a room' }]);
      expect(surfaceOf(rest.filter((t) => partOf(t) !== room.part))(room.part), room.unit).toEqual([]);
      expect(waterDrawnOf(rest.filter((t) => partOf(t) === room.part), [0, 500, 5000], facts, [room.part]).map((row) => row.by), room.unit).toEqual([null]);
    }
  });
});
