// What the floors of the near half are made of, for the walker's steps (the lead's note n2440 of Dec 4, 2026,
// 10:24 AM MT, point 5; src/walk/contract.ts, Floor.ground; src/walk/steps.ts): each floor a near unit hands in
// names the kind the layout and the cue list say (kit/12-SOUND.md, Footsteps by surface), and none where neither
// says. What each floor is wanted to name is found here from world/layout.json and the config alone, apart from
// the code that names it (src/scenes/named.ts), and each check is run on broken copies too.
import { describe, expect, it } from 'vitest';
import { areaOf, buildOf, partOf, roleOf, type UnitBuild } from '../../src/scenes/area.ts';
import { STUFF as BOARDWALK, UNIT as boardwalk } from '../../src/scenes/boardwalk/system.ts';
import { STUFF as CAUSEWAY, UNIT as causeway } from '../../src/scenes/causeway/system.ts';
import { STEPS as CROSSING, UNIT as crossing } from '../../src/scenes/crossing/system.ts';
import { STUFF as GATE, UNIT as gate } from '../../src/scenes/gate/system.ts';
import { boatFloor, STUFF as LANDING, UNIT as landing } from '../../src/scenes/landing/system.ts';
import { dry, floorOf, named } from '../../src/scenes/named.ts';
import { systems } from '../../src/scenes/systems.ts';
import type { Floor, Ground, GroundKind } from '../../src/walk/contract.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { floorUnder, GROUND_KINDS } from '../../src/walk/steps.ts';
import { sources, world } from './checks.ts';

/**
 * What the cue list says of each near unit (kit/12-SOUND.md, Footsteps by surface): the kind of its floors that
 * lie dry, and the kind of the steps of its own ways of steps (`units.<unit>.build.stairs`). No word: no kind.
 * "Boat deck. Landing and ending."; "Old planks. Steps on wet boards. Dock and boardwalk."; "Wet stone. Causeway
 * and temple floors.". The way down off the broken end is the boardwalk's own boards.
 */
const WANTED: Record<string, { dry?: GroundKind; steps?: GroundKind; wet?: GroundKind }> = {
  [landing]: { dry: 'planks', steps: 'deck' },
  [boardwalk]: { dry: 'planks' },
  [crossing]: { steps: 'planks' },
  [causeway]: { dry: 'stone', wet: 'stone' },
  [gate]: { dry: 'stone', wet: 'stone' },
};
const UNITS = Object.keys(WANTED);

const groundOfUnit = (unit: string): Ground => {
  const system = systems.find((s) => s.name === unit);
  if (!system?.ground) throw new Error(`the unit \`${unit}\` hands in no ground.`);
  return system.ground(sources);
};

/** What a floor of a unit is wanted to name, from the layout and the config: a kind, or none. */
function wanted(unit: string, floor: Floor): GroundKind | undefined {
  if (floor.fall) return undefined;
  const of = floor.id.split('/join/')[0];
  const want = WANTED[unit];
  const stairs = Object.keys(buildOf<UnitBuild>(sources, unit).stairs);
  if (stairs.some((key) => of.startsWith(`${unit}.${key}/`))) return want.steps;
  const area = areaOf(sources, unit) as unknown as { water_level_y: number; solids: { name: string; kind: string; centre: number[]; size?: number[] }[] };
  const solid = area.solids.find((s) => roleOf(sources, unit, s.kind) === 'floors' && partOf(unit, s.name) === of);
  if (!solid || !solid.size) throw new Error(`${floor.id}: no floor of the layout and no step of the unit.`);
  return solid.centre[1] + solid.size[1] / 2 > area.water_level_y ? want.dry : want.wet;
}

/** What is wrong with the kinds a unit's floors name. */
function faults(unit: string, floors: readonly Floor[]): string[] {
  return floors.flatMap((floor) => {
    const want = wanted(unit, floor);
    return floor.ground === want ? [] : [`${floor.id}: names ${floor.ground ?? 'no kind'}, wanted ${want ?? 'no kind'}`];
  });
}

describe('what the floors of the near half are made of', () => {
  it('names on every floor the kind the layout and the cue list say, and none where neither says', () => {
    for (const unit of UNITS) {
      const floors = groundOfUnit(unit).floors;
      expect(floors.length, unit).toBeGreaterThan(0);
      expect(faults(unit, floors), unit).toEqual([]);
      // The broken copies: one named floor that names another kind, one that names none, and one unnamed floor (or, where every floor is named, a floor a fall ends on) that names a kind.
      const other = (kind: GroundKind): GroundKind => GROUND_KINDS.find((k) => k !== kind) as GroundKind;
      const at = floors.findIndex((floor) => floor.ground !== undefined);
      expect(at, `${unit}: a floor that names its kind`).toBeGreaterThanOrEqual(0);
      expect(faults(unit, floors.map((floor, i) => (i === at ? { ...floor, ground: other(floor.ground as GroundKind) } : floor))).length, `${unit}: another kind`).toBe(1);
      expect(faults(unit, floors.map((floor, i) => (i === at ? { id: floor.id, shape: floor.shape } : floor))).length, `${unit}: no kind`).toBe(1);
      const bare = floors.find((floor) => floor.ground === undefined) ?? { ...floors[at], fall: true, ground: undefined };
      expect(faults(unit, [{ ...bare, ground: GROUND_KINDS[0] }]).length, `${unit}: a kind on a floor that names none`).toBe(1);
    }
  });

  it('names the kinds by each unit\'s own word, of the walk\'s kinds alone, and lists what names none', () => {
    const all = UNITS.flatMap((unit) => groundOfUnit(unit).floors.map((floor) => ({ unit, floor })));
    const used = [...new Set(all.flatMap(({ floor }) => (floor.ground === undefined ? [] : [floor.ground])))].sort();
    expect(used.filter((kind) => !GROUND_KINDS.includes(kind))).toEqual([]);
    expect(used).toEqual([...new Set([BOARDWALK, CAUSEWAY, CROSSING, GATE, LANDING.boat, LANDING.dock])].sort());
    expect([BOARDWALK, CROSSING, LANDING.dock].every((kind) => kind === WANTED[boardwalk].dry)).toBe(true);
    expect([CAUSEWAY, GATE].every((kind) => kind === WANTED[causeway].dry)).toBe(true);
    expect(LANDING.boat).toBe(WANTED[landing].steps);
    // The floors that name no kind: beds under the water (he wades there, and the depth picks the row) and the seams found from them.
    const bare = all.filter(({ floor }) => floor.ground === undefined);
    expect(bare.length).toBeGreaterThan(0);
    for (const { unit, floor } of bare) {
      const ground = groundOfUnit(unit);
      const of = ground.floors.find((f) => f.id === floorOf(floor.id)) ?? floor;
      expect(floor.fall === true || !dry(ground, of), `${floor.id}: names no kind and lies dry`).toBe(true);
    }
    // The kinds of the walk that no floor of the near half names (the list of the mail): the plank that creaks, mud, stone with leaf litter.
    expect(GROUND_KINDS.filter((kind) => !used.includes(kind)).sort()).toEqual(['creaking plank', 'litter', 'mud']);
  });

  it('gives the walk the named floor under his feet at the middle of every floor of the layout, and the boat\'s floor is its deck', () => {
    for (const unit of UNITS) {
      for (const floor of groundOfUnit(unit).floors.filter((f) => f.id === floorOf(f.id))) {
        const [x, , z] = floor.shape.centre;
        const top = Math.max(...world.ground.floors.filter((f) => inside(f.shape, x, z)).map((f) => topOf(f.shape)));
        if (top > topOf(floor.shape) + 1e-9) continue;
        expect(floorUnder(world.ground.floors, x, z, top, 1e-9)?.ground, floor.id).toBe(wanted(unit, floor));
      }
    }
    expect(boatFloor(sources).ground).toBe(WANTED[landing].steps);
    expect(boatFloor(sources, [1, 0, 1]).ground).toBe(WANTED[landing].steps);
  });

  it('changes nothing of a ground but the kinds: the same floors, shapes and marks in the same order, and a seam is of its floor', () => {
    for (const unit of UNITS) {
      const ground = groundOfUnit(unit);
      const plain = named(ground, () => undefined);
      expect(plain).toEqual(ground);
      const stripped = { ...ground, floors: ground.floors.map(({ ground: _kind, ...rest }) => rest) };
      const again = named(stripped, (floor) => ground.floors.find((f) => f.id === floor.id)?.ground);
      expect(JSON.stringify(again)).toBe(JSON.stringify(ground));
      for (const seam of ground.floors.filter((f) => f.id !== floorOf(f.id))) {
        expect(seam.ground, seam.id).toBe(ground.floors.find((f) => f.id === floorOf(seam.id))?.ground);
      }
    }
  });
});
