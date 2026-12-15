// A hall to test the spider in: a flat floor at the height of the hall of world/layout.json, the two places of
// the fight for the table's goings, and a walker who is driven by hand. The sizes of the places are the tests'
// own; where the spider and the walker stand comes from world/layout.json through the spider's numbers.
import { fileURLToPath } from 'node:url';
import type { Ground, Shape, TickEvent, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { flatFloor, idleSystem } from '../../src/walk/testworld.ts';
import { systems } from '../../src/creatures/systems.ts';
import { systems as handsSystems } from '../../src/hands/systems.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const sources = readWalkSources(ROOT);

/** The sizes of the test hall, the tests' own. */
const HALL = { floorM: 40, placeAcrossM: 5, placeAlongM: 1, placeHighM: 1, handRestHighM: 0.9, bladeAheadM: 0.7, bladeHighM: 1.1, lampHighM: 1.6 } as const;

/**
 * The world of the test hall. `apart` puts the place of the step back one place's length behind the place of the
 * rear, up the hall; without it the two are the same place, as src/walk/WALK.md has them.
 * `from` is for a broken copy: the same hall on sources whose config a test has changed.
 */
export function hallWorld(apart: boolean, from: typeof sources = sources): World {
  // A first world, only to read the names of the states and the places of the fight.
  const n = spiderNumbers(makeWorld(from, systems));
  const place = (state: string, backM: number): { state: string; shape: Shape } => ({
    state,
    shape: { kind: 'box', centre: [n.walkerFight[0], n.floorY + HALL.placeHighM / 2, n.walkerFight[2] + backM], size: [HALL.placeAcrossM, HALL.placeHighM, HALL.placeAlongM], turnYDeg: 0 },
  });
  const floor = flatFloor({ x: n.fight[0], y: n.floorY, z: n.fight[2] }, HALL.floorM);
  const ground: Ground = { ...floor, places: [place(n.states.rears, 0), place(n.states.opening, apart ? HALL.placeAlongM : 0)] };
  // The hands' own system stands in the hall with the creatures': the spider reads the swing and the light from what the hands hand over.
  return makeWorld(from, [idleSystem('test hall', ground), ...handsSystems, ...systems]);
}

/** How the walker is driven in one tick of a test. */
export interface Drive {
  /** Metres a tick are the walk's; this is the share of the walking speed, forward of where he faces (he faces down the hall, at the spider). */
  forward?: number;
  /** The hand with the machete held out ahead by this many metres, at this height above the floor. */
  blade?: { aheadM: number; highM: number };
  /** The hand with the lantern held at this height above the floor. */
  lampHighM?: number;
}

export function inputsOf(world: World, drive: Drive): TickInputs {
  const still = stillInputs(world);
  const hand = (name: string): 'main' | 'other' => (world.sources.config.hands.items[name].hand === 'main' ? 'main' : 'other');
  const n = spiderNumbers(world);
  // The hands hang at rest unless the drive raises one: a hand that stands still at the head would hold the lantern up at every tick.
  const rest = { p: [0, HALL.handRestHighM, 0] as Vec3, q: still.hands.main.q };
  const out: TickInputs = { ...still, hands: { main: { ...rest }, other: { ...rest } }, move: { forward: drive.forward ?? 0, right: 0, run: false } };
  if (drive.blade) out.hands[hand(n.hit.tools[0])] = { p: [0, drive.blade.highM, -drive.blade.aheadM], q: [0, 0, 0, 1] };
  if (drive.lampHighM !== undefined) out.hands[hand(n.light.tools[0])] = { p: [0, drive.lampHighM, 0], q: [0, 0, 0, 1] };
  return out;
}

export interface Tick { state: WorldState; events: TickEvent[]; spider: SpiderSlot; inputs: TickInputs; from: number }

/** Steps a state by a driver, tick by tick, until the driver says stop or the ticks run out. Every tick is kept. */
export function run(world: World, from: WorldState, maxTicks: number, driver: (state: WorldState, spider: SpiderSlot) => Drive | null): Tick[] {
  const out: Tick[] = [];
  let state = from;
  for (let i = 0; i < maxTicks; i += 1) {
    const drive = driver(state, slotOf<SpiderSlot>(state, SPIDER));
    if (drive === null) break;
    const inputs = inputsOf(world, drive);
    const from = state.tick;
    const stepped = stepState(world, state, inputs);
    state = stepped.state;
    out.push({ state, events: stepped.events, spider: slotOf<SpiderSlot>(state, SPIDER), inputs, from });
  }
  return out;
}

/** The preset at which the walker stands at the cut webs, the spider up in them: the set-back point of the spider. */
export function atCutWebs(world: World, seed: number): WorldState {
  const n = spiderNumbers(world);
  const name = `setback.${n.states.webs}`;
  return makeState(world, seed, name);
}

/**
 * A walker who fights as the outline has it: he backs up the hall to his place, steps back as the spider rears,
 * steps in and hits it as it stands off, until it has fallen. `hits` false leaves the hits out. `holdsOn` has him
 * keep his push through the stand of a set-back, where the others let go.
 */
export function fighter(world: World, how: { hits: boolean; stepsBack: boolean; lamp?: boolean; stopsShort?: boolean; holdsOn?: boolean }): (state: WorldState, spider: SpiderSlot) => Drive | null {
  const n = spiderNumbers(world);
  const reach = { aheadM: HALL.bladeAheadM, highM: HALL.bladeHighM };
  let flinched = false;
  return (state, spider) => {
    const at = state.walker.table.at;
    const z = state.walker.feet[2];
    const behind = z - n.walkerFight[2];
    if (spider.action === 'fallen') return null;
    // After a set-back he lets go while the sign runs and until his stand is out (src/walk/state.ts, `stands`), and backs up the hall then.
    if (at === n.states.webs) return { forward: behind < 0 && (how.holdsOn || (!state.walker.stands && state.walker.flashTicks === 0)) ? -1 : 0 };
    // He backs all the way to his place while the spider is still on its way; `stopsShort` has him stand as soon as the table is in the fight.
    if (!how.stopsShort && spider.action === 'come' && behind < 0) return { forward: -1 };
    if (at === n.states.rears) {
      // He goes on back to his place while he is before it, whatever the spider does, and only then stands: a step back is told from where he has stood.
      if (!how.stopsShort && behind < 0) return { forward: -1 };
      // The lantern goes up to the first rear; once the spider has flinched from it, the fight goes on by the step back.
      if (spider.action === 'flinch') flinched = true;
      if (how.lamp && !flinched) return { lampHighM: spider.action === 'rear' ? HALL.lampHighM : undefined };
      return { forward: how.stepsBack && spider.action === 'rear' ? -1 : 0 };
    }
    if (at === n.states.opening) {
      if (spider.action === 'standOff' && how.hits) return behind > 0 ? { forward: 1 } : { blade: reach };
      return {};
    }
    return {};
  };
}

/**
 * A run as a take of the page: its preset, its seed and its inputs as a list, each written at the tick its step
 * leaves, an input only where it differs from the one before it (a written input holds until the next).
 */
export function takeOf(preset: string, seed: number, ticks: readonly Tick[]): { preset: string; seed: number; inputs: ({ tick: number } & TickInputs)[] } {
  const inputs: ({ tick: number } & TickInputs)[] = [];
  let last = '';
  for (const t of ticks) {
    const now = JSON.stringify(t.inputs);
    if (now !== last) inputs.push({ tick: t.from, ...t.inputs });
    last = now;
  }
  return { preset, seed, inputs };
}

export const feetOf = (state: WorldState): Vec3 => state.walker.feet;
