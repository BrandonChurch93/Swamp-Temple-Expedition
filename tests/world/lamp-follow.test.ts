// The carried light along the walk: from the landing to the escape the look lays the lantern's light at the place
// the hands hand in, by the number of the area the walker stands in (outside the look file's own strength, inside
// times the room's number), and hands none where none is carried. The walks here are real ones, tick by tick, by
// the walk's own step. No picture is drawn here.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { lightOf } from '../../src/hands/light.ts';
import { handsOf } from '../../src/hands/shapes.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import type { WorldState } from '../../src/walk/contract.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { areaAt, areasOf, carriedLightOf, flameAreaAt, makeLook } from '../../src/world/index.ts';
import { lanternTimesAt, readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; units: Record<string, unknown> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const areas = areasOf(layout);
const lantern = config.look.lightGroups[3];
const hook = makeLook({ config, layout, inventory: null, lookFile });
const sources = readWalkSources(root);
const world = makeWorld(sources, gatherSystems());
const seed = config.seed;

// The stands of the way, in its order: the units a walk can be started in, from the landing to the escape.
const WAY = ['landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'logrun', 'roots', 'flooded', 'sideroom', 'heart', 'escape'];

type Area = (typeof areas)[number];
type Triple = [number, number, number];
type Light = { kind: string; at: readonly number[]; strength: number; leastM?: number };

// The escape's box holds other areas' boxes whole, the swamp's and the rooms' alike: it spans the way back and is
// no room of its own. The areas a walker stands in are the others, none of which holds another whole.
const holds = (outer: Area, inner: Area) => [0, 1, 2].every((i) => outer.bounds.min[i] <= inner.bounds.min[i] && outer.bounds.max[i] >= inner.bounds.max[i]);
const rooms = areas.filter((a) => !areas.some((b) => b !== a && holds(a, b)));
const roomAt = (p: readonly number[]) => areaAt(rooms, p);
// The carried light's two numbers in an area: its strength and its least distance.
const numbersIn = (a: Area) => ({ strength: look.lantern.strength * (a.outside ? 1 : lanternTimesAt(look, a.id)), leastM: a.outside ? look.lantern.leastM : look.inside.lanternLeastM });
const numbersOf = (l: Light) => ({ strength: l.strength, leastM: l.leastM ?? 0 });
const flameOf = (state: WorldState) => lightOf(world, handsOf(state)) as Triple | null;
const lit = (flame: Triple) => hook.lights(0, null, flame)[lantern] as Light;

// The ground of an opening can lie in no room's box: the layout's boxes of two rooms need not meet at their door.
// kit/02-SUBJECT.md (the row of the escape's point of the hall of roots, row 274 on Dec 14, 2026) names the one
// such place of the way as a fact: the top of the flooded room's stair "stands in the doorway, 0.6 m before the
// hall's own box" (the hall is area 6, z -28.0 to -13.0; the flooded room is area 7, its door at z -28.6), and rules
// that the room a walker is in is the one the state keeps, "not the one a point happens to lie in". The lamp's code
// has its own rule for such a place, `flameAreaAt` (src/world/index.ts): where the spanning box alone holds it, "the
// light burns by the nearest of the other areas ... one in the strip between two rooms as inside" (the lead's ruling
// FF-13 of Dec 14, 2026, point 4: the layout's number does not move; the test holds the code's rule there).
const APART = { ids: ['6', '7'], m: 0.6, kit: 'kit/02-SUBJECT.md, the row of the escape\'s point of the hall of roots' };

type Stood = { own: Area | null; between: boolean; fault: string | null };
/**
 * The area the lamp of a walker is asked by, where his head stands. In a room it is that room. Where no room's box
 * holds the head, it is the area the code's own rule gives for that place (`flameAreaAt`), and only where that is a
 * room and not outside: the strip between two rooms. Anywhere else a head in no room is a fault, as it was before
 * this check stood. No number of the layout is typed to decide it.
 */
const stood = (head: readonly number[]): Stood => {
  const room = roomAt(head);
  if (room !== null) return { own: room, between: false, fault: null };
  const by = flameAreaAt(areas, head);
  if (by === null) return { own: null, between: true, fault: 'the head is in no room, and the lamp\'s own rule (flameAreaAt) gives no area for its place' };
  if (!rooms.includes(by)) return { own: null, between: true, fault: `the head is in no room, and the lamp's own rule (flameAreaAt) gives area ${by.id}, which is no room` };
  if (by.outside) return { own: null, between: true, fault: `the head is in no room, and the lamp's own rule (flameAreaAt) gives area ${by.id} of the outside: this is no strip between two rooms` };
  return { own: by, between: true, fault: null };
};
/**
 * The same check as the walks from every stand hold it (the lead's ruling FF-22 of Dec 14, 2026, point 2): a head
 * that is in no room passes only where the lamp's own rule (`flameAreaAt`) gives one of the two rooms the kit names
 * as standing apart (APART: areas 6 and 7, the strip at the top of the flooded room's stair). `stood` alone lets
 * such a head through beside any room of the inside; the way has one such strip and no other. The fault's words,
 * or null.
 */
const strayFault = (head: readonly number[], check: (p: readonly number[]) => Stood = stood): string | null => {
  const at = check(head);
  if (at.fault !== null) return at.fault;
  if (!at.between) return null;
  if (at.own === null || !APART.ids.includes(at.own.id)) return `the head is in no room, and the lamp's own rule (flameAreaAt) gives area ${at.own === null ? 'none' : at.own.id}, which is neither of the areas ${APART.ids.join(' and ')} that ${APART.kit} names`;
  return null;
};
// Broken copies of that check. The first lets every head without a room through; the second lets one through
// wherever the rule gives any area, the outside too.
const letsAll = (head: readonly number[]): Stood => {
  const room = roomAt(head);
  return { own: room ?? flameAreaAt(areas, head) ?? rooms[0], between: room === null, fault: null };
};
const letsOutside = (head: readonly number[]): Stood => {
  const room = roomAt(head);
  const by = room ?? flameAreaAt(areas, head);
  return { own: by, between: room === null, fault: by === null ? 'the head is in no area' : null };
};

// The rooms that stand next to each other on the way, read from the layout's own doors: a door from one unit to
// another joins the areas of the two.
type DoorIn = { from_unit: string; to_unit: string };
const doorAreas = (layout as unknown as { areas: { id: string | number; unit: string; doors: DoorIn[] }[] }).areas;
const idOfUnit = new Map(doorAreas.map((a) => [a.unit, String(a.id)]));
const roomIds = new Set(rooms.map((a) => a.id));
const joined: [string, string][] = [];
for (const a of doorAreas) {
  for (const d of a.doors) {
    const pair = [idOfUnit.get(d.from_unit), idOfUnit.get(d.to_unit)];
    if (pair[0] === undefined || pair[1] === undefined || pair[0] === pair[1] || !pair.every((id) => roomIds.has(id!))) continue;
    const key = [...pair].sort() as [string, string];
    if (!joined.some((j) => j[0] === key[0] && j[1] === key[1])) joined.push(key);
  }
}
/** How far two boxes stand apart on each axis: 0 where they meet or overlap on it. */
const apartOf = (a: Area, b: Area) => [0, 1, 2].map((i) => Math.max(a.bounds.min[i] - b.bounds.max[i], b.bounds.min[i] - a.bounds.max[i], 0));
/**
 * What is wrong with the boxes of the rooms along the way: every two rooms that a door joins meet or overlap, but
 * for the one pair the kit names (APART), which stands apart by the kit's number, along the way alone.
 */
function wayFaults(boxes: readonly Area[]): string[] {
  const faults: string[] = [];
  const named = [...APART.ids].sort();
  for (const [x, y] of joined) {
    const a = boxes.find((r) => r.id === x)!;
    const b = boxes.find((r) => r.id === y)!;
    const apart = apartOf(a, b);
    const far = Math.hypot(...apart);
    if (x === named[0] && y === named[1]) {
      if (Math.abs(far - APART.m) > 1e-9 || apart.filter((v) => v > 0).length !== 1) faults.push(`the boxes of areas ${x} and ${y} stand ${far} m apart (${apart.join(', ')}), not the ${APART.m} m on one axis that ${APART.kit} names`);
    } else if (far > 0) faults.push(`the boxes of areas ${x} and ${y}, which a door joins, stand ${far} m apart (${apart.join(', ')}): the ground between them lies in no room, and no row of the kit names it`);
  }
  return faults;
}

/** A real walk: from a stand of the way, one turn, then straight on for `ticks` ticks. Each tick's head and flame are handed to `see`. */
function walk(preset: string, turnDeg: number, ticks: number, see: (head: readonly number[], flame: Triple | null, tick: number) => void): void {
  let state = makeState(world, seed, preset);
  for (let t = 0; t < ticks; t++) {
    state = stepState(world, state, { ...stillInputs(world), move: { forward: t > 0 ? 1 : 0, right: 0, run: false }, turnDeg: t === 0 ? turnDeg : 0 }).state;
    see(state.walker.head.p, flameOf(state), t);
  }
}

describe('the carried light along the walk', () => {
  it('has one box that holds other areas whole, and it is no room: every stand of the way is in an area of its own', () => {
    expect(areas.length - rooms.length).toBe(1);
    for (const preset of WAY) {
      expect(Object.hasOwn(config.units, preset), preset).toBe(true);
      expect(roomAt(makeState(world, seed, preset).walker.head.p), preset).not.toBeNull();
    }
  });

  it('is laid at the flame the hands hand in, at every stand from the landing to the escape, by the numbers of the area the walker stands in', () => {
    const seen = new Set<string>();
    for (const preset of WAY) {
      const state = makeState(world, seed, preset);
      const flame = flameOf(state);
      expect(flame, preset).not.toBeNull();
      const own = roomAt(state.walker.head.p)!;
      const light = lit(flame!);
      expect(light.kind, preset).toBe('point');
      expect(light.at, preset).toEqual(flame);
      expect(numbersOf(light), preset).toEqual(numbersIn(own));
      expect(light, preset).toEqual(carriedLightOf(look, flame!, !own.outside, own.id));
      seen.add(own.outside ? 'outside' : `inside ${numbersIn(own).strength}`);
    }
    // The way holds the outside, the rooms of the one number and the room with a number of its own.
    expect(seen.has('outside')).toBe(true);
    expect([...seen].filter((k) => k.startsWith('inside')).length).toBeGreaterThan(1);
  });

  it('hands no carried light where none is carried: the list is the one of a world without it', () => {
    const plain = hook.lights(0, null);
    expect(Object.hasOwn(plain, lantern)).toBe(false);
    expect(hook.lights(0, null, null)).toBe(plain);
    for (const preset of WAY) {
      const flame = flameOf(makeState(world, seed, preset))!;
      const { [lantern]: _carried, ...rest } = hook.lights(0, null, flame);
      expect(rest, preset).toEqual(plain);
    }
  });

  it('takes the room for a flame in a room, the nearest of the other areas for a flame that only the spanning box holds, and none in no box', () => {
    const span = areas.find((a) => !rooms.includes(a))!;
    expect(span.outside).toBe(false);
    for (const a of rooms) {
      const middle = [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
      if (areaAt(areas, middle) === a) expect(flameAreaAt(areas, middle), a.id).toBe(a);
    }
    expect(flameAreaAt(areas, [0, 1e6, 0])).toBeNull();
    // A hand's width over the side of the crossing's box, at the height of the walker's head there.
    const head = makeState(world, seed, 'crossing').walker.head.p;
    const crossing = roomAt(head)!;
    const over = [crossing.bounds.max[0] + 0.25, head[1], (crossing.bounds.min[2] + crossing.bounds.max[2]) / 2];
    expect(crossing.outside).toBe(true);
    expect(areaAt(areas, over)).toBe(span);
    expect(flameAreaAt(areas, over)).toBe(crossing);
    expect(numbersOf(lit(over as Triple))).toEqual(numbersIn(crossing));
  });

  it('keeps the outside\'s numbers for a walker who wades to the outer side of the crossing, where the flame leaves the crossing\'s box', () => {
    let beyond = 0;
    walk('crossing', -90, 1800, (head, flame, tick) => {
      const own = roomAt(head);
      expect(own?.outside, `tick ${tick}`).toBe(true);
      if (flame === null || roomAt(flame) !== null) return;
      beyond++;
      expect(numbersOf(lit(flame)), `tick ${tick}: the head at ${head.join(', ')} in area ${own!.id}, the flame at ${flame.join(', ')} in no area but the box that spans the others`).toEqual(numbersIn(own!));
    });
    // The case is met: the walk does carry the flame over the box's side.
    expect(beyond).toBeGreaterThan(0);
  });

  it('burns, tick by tick of a walk from every stand, by the numbers of the walker\'s own area or, at an opening, by those of the area the flame has reached', () => {
    let ticks = 0;
    let ahead = 0;
    for (const preset of WAY) {
      for (const turnDeg of [0, 180]) {
        walk(preset, turnDeg, 400, (head, flame, tick) => {
          if (flame === null) return;
          ticks++;
          // The walker's own area: his room, or, on the ground of an opening that lies in no room's box, the room
          // the lamp's own rule gives for his head (`stood`, above). Any other head in no room fails here, as before.
          const at = stood(head);
          expect(at.fault, `${preset} ${turnDeg} tick ${tick}: the head at ${head.join(', ')}`).toBeNull();
          // The lead's ruling FF-22, point 2: a head in no room passes here only between the two rooms the kit names.
          expect(strayFault(head), `${preset} ${turnDeg} tick ${tick}: the head at ${head.join(', ')}`).toBeNull();
          const own = at.own;
          const reached = roomAt(flame);
          expect(own, `${preset} ${turnDeg} tick ${tick}`).not.toBeNull();
          if (at.between) {
            // The code's own rule on that ground: a room, not none, and not outside. What is asked of the lamp
            // below is asked here too, with that room.
            const by = flameAreaAt(areas, head);
            expect(by, `${preset} ${turnDeg} tick ${tick}`).not.toBeNull();
            expect(rooms.includes(by!), `${preset} ${turnDeg} tick ${tick}`).toBe(true);
            expect(by!.outside, `${preset} ${turnDeg} tick ${tick}`).toBe(false);
            expect(own, `${preset} ${turnDeg} tick ${tick}`).toBe(by);
          }
          if (reached !== null && reached !== own) ahead++;
          const got = numbersOf(lit(flame));
          const allowed = [own!, ...(reached ? [reached] : [])].map(numbersIn);
          expect(allowed, `${preset} ${turnDeg} tick ${tick}: the head at ${head.join(', ')} in area ${own!.id}, the flame at ${flame.join(', ')} in ${reached ? `area ${reached.id}` : 'no area but the box that spans the others'}`).toContainEqual(got);
          // Where the flame has reached an area, it burns by that area: the number steps at the area's wall (config/look.json, inside.lanternTimesByArea).
          if (reached) expect(got).toEqual(numbersIn(reached));
        });
      }
    }
    expect(ticks).toBeGreaterThan(8000);
    expect(ahead).toBeGreaterThan(0);
  });

  it('still fails on a head in no room where the lamp\'s own rule gives no room: nowhere, and over the side of an outdoor area; and each broken copy of the check is caught', () => {
    const head = makeState(world, seed, 'crossing').walker.head.p;
    const crossing = roomAt(head)!;
    const [a, b] = APART.ids.map((id) => rooms.find((r) => r.id === id)!);
    const made: { name: string; p: number[] }[] = [
      { name: 'in no box at all', p: [0, 1e6, 0] },
      { name: 'over the side of the crossing\'s box', p: [crossing.bounds.max[0] + 0.25, head[1], (crossing.bounds.min[2] + crossing.bounds.max[2]) / 2] },
      // Between the two boxes the kit names, at the middle of the strip, read from the boxes.
      { name: 'in the strip between two rooms', p: [0, 1, 2].map((i) => (Math.max(a.bounds.min[i], b.bounds.min[i]) + Math.min(a.bounds.max[i], b.bounds.max[i])) / 2) },
    ];
    for (const m of made) expect(roomAt(m.p), m.name).toBeNull();
    expect(flameAreaAt(areas, made[0].p)).toBeNull();
    expect(flameAreaAt(areas, made[1].p)).toBe(crossing);
    expect(crossing.outside).toBe(true);
    const red = (check: (p: readonly number[]) => Stood) => made.filter((m) => check(m.p).fault !== null).map((m) => m.name);
    // The check: the two heads that are in no strip between rooms are red; the head in the strip is let through, to a room of the inside.
    expect(red(stood)).toEqual([made[0].name, made[1].name]);
    expect(stood(made[0].p).fault).toMatch(/gives no area/);
    expect(stood(made[1].p).fault).toMatch(/of the outside/);
    const strip = stood(made[2].p);
    expect(strip).toMatchObject({ between: true, fault: null });
    expect(APART.ids).toContain(strip.own!.id);
    expect(strip.own!.outside).toBe(false);
    expect(numbersOf(lit(made[2].p as Triple))).toEqual(numbersIn(strip.own!));
    // The broken copies: the one that lets every head without a room through shows none of them red; the one that
    // takes any area the rule gives lets the head over the outdoor area's side through.
    expect(red(letsAll)).toEqual([]);
    expect(red(letsOutside)).toEqual([made[0].name]);
  });

  it('lets a head in no room pass, in the walks from every stand, only between the two rooms the kit names: a head beside another room of the inside is red, and the check without that rule is caught', () => {
    // A head beside a room of the inside that is neither of the two named: past one of its box's faces by a hand's
    // width, at the box's middle on the two other axes, where no room's box holds it and the lamp's own rule gives
    // that room. Found from the boxes; no number of the layout is typed.
    const made: { name: string; p: number[]; room: Area }[] = [];
    for (const r of rooms) {
      if (r.outside || APART.ids.includes(r.id)) continue;
      const mid = [0, 1, 2].map((i) => (r.bounds.min[i] + r.bounds.max[i]) / 2);
      for (const i of [0, 1, 2]) for (const side of [-1, 1]) {
        const p = [...mid];
        p[i] = side < 0 ? r.bounds.min[i] - 0.25 : r.bounds.max[i] + 0.25;
        if (roomAt(p) === null && flameAreaAt(areas, p) === r) made.push({ name: `beside area ${r.id}, past its ${side < 0 ? 'low' : 'high'} side on axis ${i}`, p, room: r });
      }
    }
    // The case is met: there is such a place.
    expect(made.length).toBeGreaterThan(0);
    for (const m of made) {
      // The older check alone lets it through, to that room of the inside; the walks' check is red and names the area.
      expect(stood(m.p), m.name).toMatchObject({ own: m.room, between: true, fault: null });
      expect(strayFault(m.p), m.name).toMatch(new RegExp(`gives area ${m.room.id}, which is neither of the areas ${APART.ids.join(' and ')}`));
    }
    // The strip the kit names passes, to one of its two rooms; a head in a room passes; the heads that were red stay red, by their own words.
    const [a, b] = APART.ids.map((id) => rooms.find((r) => r.id === id)!);
    const strip = [0, 1, 2].map((i) => (Math.max(a.bounds.min[i], b.bounds.min[i]) + Math.min(a.bounds.max[i], b.bounds.max[i])) / 2);
    expect(roomAt(strip)).toBeNull();
    expect(APART.ids).toContain(flameAreaAt(areas, strip)!.id);
    expect(strayFault(strip)).toBeNull();
    for (const preset of WAY) expect(strayFault(makeState(world, seed, preset).walker.head.p), preset).toBeNull();
    expect(strayFault([0, 1e6, 0])).toMatch(/gives no area/);
    // The broken copy: the walks' check with the new rule left out is `stood` itself, which shows none of the made heads red.
    expect(made.filter((m) => stood(m.p).fault !== null)).toEqual([]);
    // And the new rule over a broken copy of the older check still catches them: the copy that lets every head through gives a room, and the rule names it.
    for (const m of made) expect(strayFault(m.p, letsOutside), m.name).not.toBeNull();
    console.log(`LAMP-FOLLOW stray: ${made.length} made heads in no room beside rooms of the inside other than areas ${APART.ids.join(' and ')} (areas ${[...new Set(made.map((m) => m.room.id))].join(', ')}): each passes the older check and is red by the walks' check`);
  });

  it('meets that ground on the walk back up the flooded room\'s stair: an unbroken run of ticks with the head in no room, between the two rooms the kit names, and says how many', () => {
    const none: number[] = [];
    const order: string[] = [];
    let ticks = 0;
    walk('flooded', 180, 400, (head, _flame, tick) => {
      ticks++;
      const at = stood(head);
      expect(at.fault, `tick ${tick}: the head at ${head.join(', ')}`).toBeNull();
      const key = at.between ? 'none' : at.own!.id;
      if (order.at(-1) !== key) order.push(key);
      if (!at.between) return;
      none.push(tick);
      expect(APART.ids, `tick ${tick}`).toContain(at.own!.id);
    });
    expect(none.length).toBeGreaterThan(0);
    expect(none.at(-1)! - none[0] + 1).toBe(none.length);
    // Out of the flooded room, over the ground that lies in no room, into the hall.
    expect(order).toEqual([APART.ids[1], 'none', APART.ids[0]]);
    console.log(`LAMP-FOLLOW flooded 180: ${none.length} of ${ticks} ticks with the head in no room, ticks ${none[0]} to ${none.at(-1)}, between areas ${APART.ids[1]} and ${APART.ids[0]}`);
  });

  it('stands on a layout whose rooms meet or overlap wherever a door joins two of them, but for the one pair the kit names; fails on a copy with another pair apart and on one where the named pair meets', () => {
    // Every room is joined to the way by a door, and the named pair is among the joined.
    expect(joined.length).toBeGreaterThanOrEqual(rooms.length - 1);
    for (const r of rooms) expect(joined.some((j) => j.includes(r.id)), r.id).toBe(true);
    const named = [...APART.ids].sort();
    expect(joined.some((j) => j[0] === named[0] && j[1] === named[1])).toBe(true);
    expect(wayFaults(rooms)).toEqual([]);
    // Broken copies: each other pair in turn, its second box moved off along the way by a hand's width past touching.
    const moved = (id: string, by: number[]) => rooms.map((r) => (r.id === id ? { ...r, bounds: { min: r.bounds.min.map((v, i) => v + by[i]), max: r.bounds.max.map((v, i) => v + by[i]) } } : r)) as Area[];
    let tried = 0;
    for (const [x, y] of joined) {
      if (x === named[0] && y === named[1]) continue;
      tried++;
      const got = wayFaults(moved(y, [1000, 0, 0]));
      expect(got.some((f) => f.includes(`areas ${x} and ${y}, which a door joins`)), `${x} ${y}`).toBe(true);
    }
    expect(tried).toBe(joined.length - 1);
    // The named pair made to meet, and moved to another distance: both are named.
    const [a, b] = APART.ids.map((id) => rooms.find((r) => r.id === id)!);
    const gap = apartOf(a, b);
    expect(wayFaults(moved(APART.ids[1], gap)).some((f) => f.includes(`not the ${APART.m} m on one axis`))).toBe(true);
    expect(wayFaults(moved(APART.ids[1], gap.map((v) => v / 2))).some((f) => f.includes(`not the ${APART.m} m on one axis`))).toBe(true);
  });

  it('steps at the side room\'s doorway from the room\'s own number to the flooded room\'s, and nowhere else on the way through', () => {
    const steps: string[] = [];
    let last = '';
    walk('sideroom', -90, 1100, (head, flame) => {
      const got = numbersOf(lit(flame!)).strength;
      const reached = roomAt(flame!)!;
      expect(got).toBe(numbersIn(reached).strength);
      const key = `${reached.id} ${got}`;
      if (key !== last) steps.push(key);
      last = key;
      expect(Math.abs(head[0] - flame![0])).toBeLessThan(look.lantern.reachM);
    });
    const own = areas.find((a) => Object.hasOwn(look.inside.lanternTimesByArea, a.id))!;
    expect(steps.length).toBe(2);
    expect(steps[0]).toBe(`${own.id} ${look.lantern.strength * lanternTimesAt(look, own.id)}`);
    expect(steps[1].endsWith(` ${look.lantern.strength * look.inside.lanternTimes}`)).toBe(true);
  });
});
