// What the floors of the far units are made of, for the walker's steps (the lead's notes n2440, point 4, and
// n2460, point 1, of Dec 4, 2026; src/walk/steps.ts): every floor a far unit hands in carries the kind the cue
// list names for it, and the walk finds that kind under the walker's feet at every stop of the layout's path. The
// rows below are the test's own reading of kit/12-SOUND.md, Footsteps by surface, and of the ruling, written out
// floor by floor: a floor that is in no row, or in two, is a fault. Each test also shows a broken copy failing.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Floor, GroundKind, World } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { floorUnder, GROUND_KINDS, surfaceOf } from '../../walk/steps.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { areaOf, GROUND_OF_FLOOR, GROUND_OF_UNIT, groundKindOf, statesOf } from './blockout.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const systems = gatherSystems();
const world = makeWorld(sources, systems);

/** The cue list's rows, floor by floor: F09 "Wet stone: Causeway and temple floors"; F11 "Stone with leaf litter and roots: Hall of roots, the heart". */
const JOINED = 'Floor joined where the layout lists none, \\d+';
const ROWS: readonly { unit: string; floors: RegExp; kind: GroundKind }[] = [
  { unit: 'logrun', floors: new RegExp(`^(Floor slabs|${JOINED})$`), kind: 'stone' },
  { unit: 'roots', floors: new RegExp(`^(Floor slabs|${JOINED})$`), kind: 'litter' },
  { unit: 'flooded', floors: new RegExp(`^(Step down \\d+|Wading ledge: .+|Floor of the deep pool, .+|Kerb along .+|${JOINED})$`), kind: 'stone' },
  { unit: 'sideroom', floors: new RegExp(`^(Side passage .+|Cell floor|Raised slab|${JOINED})$`), kind: 'stone' },
  { unit: 'heart', floors: new RegExp(`^(Chamber paving|Stepping slabs in front of the altar|${JOINED})$`), kind: 'litter' },
  // The passage up out of the flooded room's water lies in the area of the heart and is stone (the lead's ruling of Dec 4, 2026, 12:07 PM MT).
  { unit: 'heart', floors: /^(Step up to the heart \d+|Passage landing)$/, kind: 'stone' },
];
/** The far units, and the one of them that hands in no floor of its own: the escape runs over the floors of the others. */
const UNITS = [...new Set(ROWS.map((row) => row.unit))];
const NO_FLOORS = 'escape';

type Grounds = Record<string, readonly Floor[]>;
const groundsOf = (): Grounds => Object.fromEntries([...UNITS, NO_FLOORS].map((unit) => [unit, systems.find((s) => s.name === unit)?.ground?.(sources).floors ?? []]));

/** What is wrong with the kinds of the floors the units hand in, against the rows. */
function kindFaults(grounds: Grounds): string[] {
  const faults: string[] = [];
  for (const unit of UNITS) {
    const floors = grounds[unit] ?? [];
    if (floors.length === 0) faults.push(`${unit}: it hands in no floor`);
    for (const floor of floors) {
      const rows = ROWS.filter((row) => row.unit === unit && row.floors.test(floor.id));
      if (rows.length !== 1) faults.push(`${unit}: the floor "${floor.id}" is in ${rows.length} rows of the reading`);
      else if (floor.ground !== rows[0].kind) faults.push(`${unit}: the floor "${floor.id}" names ${String(floor.ground)}, and the cue list reads ${String(rows[0].kind)}`);
      if (floor.ground !== undefined && !GROUND_KINDS.includes(floor.ground)) faults.push(`${unit}: the floor "${floor.id}" names "${floor.ground}", which is no kind of the walk`);
    }
    for (const row of ROWS.filter((r) => r.unit === unit)) if (!floors.some((floor) => row.floors.test(floor.id))) faults.push(`${unit}: no floor is in the row ${String(row.floors)}`);
  }
  if ((grounds[NO_FLOORS] ?? []).length > 0) faults.push(`${NO_FLOORS}: it hands in ${grounds[NO_FLOORS].length} floors, and the reading has no row for them`);
  return faults;
}

/** What is wrong under the walker's feet at the stops of the layout's path of each unit: the floor the walk finds there, its kind, and the surface the walk picks on it when it is dry and he walks. */
function underFootFaults(w: World, grounds: Grounds): string[] {
  const faults: string[] = [];
  const eps = sources.config.walk.build.stepRiseM;
  for (const unit of UNITS) {
    const at = statesOf(w.table, sources, unit)[0]?.id;
    if (at === undefined) { faults.push(`${unit}: the table has no state of it`); continue; }
    let stood = 0;
    for (const stop of areaOf(sources, unit).path) {
      const [x, y, z] = stop.p as [number, number, number];
      const under = floorUnder(w.ground.floors, x, z, y, eps);
      if (under === null) continue;
      const own = (grounds[unit] ?? []).find((floor) => JSON.stringify(floor.shape) === JSON.stringify(under.shape));
      if (!own) continue;
      stood += 1;
      const kind = ROWS.find((row) => row.unit === unit && row.floors.test(own.id))?.kind;
      if (under.ground !== kind) faults.push(`${unit}: at the stop (${x}, ${y}, ${z}) the walk finds "${under.id}" with ${String(under.ground)} under his feet, and the cue list reads ${String(kind)}`);
      const surface = surfaceOf(w, { ground: under.ground, depthM: 0, gait: 'walk', at });
      if (surface !== (kind ?? null)) faults.push(`${unit}: at the stop (${x}, ${y}, ${z}), dry and walking, the step falls on ${String(surface)}, not on ${String(kind ?? null)}`);
    }
    if (stood === 0) faults.push(`${unit}: no stop of its path stands on a floor of its own`);
  }
  return faults;
}

describe('the ground of the far units, for the walker\'s steps', () => {
  it('names a kind on every floor as the cue list reads it: stone in the log run, the flooded room, the side room and on the passage up to the heart; litter in the hall of roots and in the heart\'s chamber', () => {
    expect(kindFaults(groundsOf())).toEqual([]);
    // The table of the kinds and the rows are one reading: a unit in one and not in the other is a fault of this file.
    expect(Object.keys(GROUND_OF_UNIT).sort()).toEqual([...UNITS].sort());
    for (const unit of Object.keys(GROUND_OF_UNIT)) expect(Object.keys(sources.config.units), unit).toContain(unit);
    for (const unit of Object.keys(GROUND_OF_FLOOR)) expect(Object.keys(GROUND_OF_UNIT), unit).toContain(unit);
    // No floor of a far unit is left without a kind, and both kinds of the heart are there.
    const grounds = groundsOf();
    expect(UNITS.flatMap((unit) => grounds[unit]).filter((floor) => floor.ground === undefined)).toEqual([]);
    expect([...new Set(grounds.heart.map((floor) => floor.ground))].sort()).toEqual(['litter', 'stone']);
  });
  it('fails on a broken copy: a kind taken off a floor, another kind on one, litter on the passage up to the heart, a floor no row knows, a floor of the escape', () => {
    const grounds = groundsOf();
    const change = (unit: string, to: (floor: Floor, i: number) => Floor): Grounds => ({ ...grounds, [unit]: grounds[unit].map(to) });
    expect(kindFaults(change('roots', (floor) => ({ id: floor.id, shape: floor.shape }))).join()).toContain('names undefined');
    expect(kindFaults(change('roots', (floor) => ({ ...floor, ground: 'stone' }))).join()).toContain('names stone, and the cue list reads litter');
    expect(kindFaults(change('flooded', (floor, i) => (i === 0 ? { ...floor, ground: 'mud' } : floor)))).toHaveLength(1);
    expect(kindFaults(change('heart', (floor) => ({ ...floor, ground: 'litter' })))).toHaveLength(7);
    expect(kindFaults(change('heart', (floor) => ({ ...floor, ground: 'litter' }))).join()).toContain('"Passage landing" names litter, and the cue list reads stone');
    expect(kindFaults(change('sideroom', (floor, i) => (i === 0 ? { ...floor, id: 'A floor of no row' } : floor))).join()).toContain('is in 0 rows');
    expect(kindFaults({ ...grounds, [NO_FLOORS]: grounds.logrun }).join()).toContain('the reading has no row for them');
    expect(groundKindOf('heart', 'Passage landing')).toBe('stone');
    expect(groundKindOf('heart', 'Step up to the heart 3')).toBe('stone');
    expect(groundKindOf('heart', 'Chamber paving')).toBe('litter');
    expect(groundKindOf('landing', 'Floor slabs')).toBeUndefined();
  });
  it('is found by the walk under the walker\'s feet at the stops of the layout\'s path, and picks the step\'s surface there', () => {
    expect(underFootFaults(world, groundsOf())).toEqual([]);
  });
  it('fails on a broken copy: a world whose floors name nothing, and one whose hall is stone', () => {
    const grounds = groundsOf();
    const bare = { ...world, ground: { ...world.ground, floors: world.ground.floors.map((floor) => ({ id: floor.id, shape: floor.shape })) } } as World;
    expect(underFootFaults(bare, grounds).length).toBeGreaterThan(0);
    const hall = grounds.roots.map((floor) => JSON.stringify(floor.shape));
    const stone = { ...world, ground: { ...world.ground, floors: world.ground.floors.map((floor) => (hall.includes(JSON.stringify(floor.shape)) ? { ...floor, ground: 'stone' as const } : floor)) } } as World;
    const faults = underFootFaults(stone, grounds);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.every((fault) => fault.startsWith('roots:'))).toBe(true);
  });
});
