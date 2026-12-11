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
          const own = roomAt(head);
          const reached = roomAt(flame);
          expect(own, `${preset} ${turnDeg} tick ${tick}`).not.toBeNull();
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
