// The far half with the hands of src/hands/, in the whole world (the scenes, the hands and the creatures, as
// src/walk/systems.ts gathers them): at every state of the table that names an act on a thing of a far folder,
// the walker's hand does the act with inputs made by code, through the hands' own system, and the act is heard
// once, from its one reporter: the scene for an act on its mechanism, the hands for an act of gripping.
import { describe, expect, it } from 'vitest';
import type { System, TickContext, TickInputs, World, WorldState } from '../../walk/contract.ts';
import { bottomOf, topOf } from '../../walk/geometry.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { gatherSystems } from '../../walk/systems.ts';
import type { ActRow, Input } from '../../walk/types.ts';
import { HANDS, HAND_NAMES, handsOf, holding, type HandName } from '../../hands/shapes.ts';
import { sources, stateIn } from '../../../tests/scenes/checks.ts';
import type { Reach, ReachOf } from '../reach.ts';
import * as flooded from '../flooded/system.ts';
import * as heart from '../heart/system.ts';
import * as roots from '../roots/system.ts';
import * as sideroom from '../sideroom/system.ts';
import { areaOf, statesOf } from './blockout.ts';
import { standsOf, withHandAt } from './checks.ts';
import * as logrun from './system.ts';
import { BY_WALKER } from './words.ts';

interface Folder { UNIT: string; reach: ReachOf<never> }
const folders = [logrun, roots, flooded, sideroom, heart] as unknown as Folder[];

interface Said { by: string; input: Input }

/** Every system with each act it reports written down under its name. */
function spied(systems: readonly System[], log: Said[]): System[] {
  return systems.map((system) => ({
    ...system,
    step: (slot: unknown, tick: TickContext) => system.step(slot, { ...tick, act: (input, where) => { log.push({ by: system.name, input }); return tick.act(input, where); } }),
  }));
}

/** The middle of a reach shape. */
const middle = (r: Reach): number[] => [r.shape.centre[0], (bottomOf(r.shape) + topOf(r.shape)) / 2, r.shape.centre[2]];

/** The numbers of the hands that say when the blade swings and when the light is held up, and which things those are. */
const handsBuild = (sources.config.hands as unknown as { build: { swingMinSpeedMps: number; lanternUpBelowEyesM: number; bladeThing: string; lightThing: string } }).build;

/**
 * What goes wrong when the hands do every act of the far folders in a world of these systems; and how many acts
 * were heard from a scene and from the hands. `lazy`: only the acts of a tool are tried, with the tool in its
 * shape as the hands do not count it (the blade brought in below the speed of a swing and held still, the light
 * held low), and then no act may be heard; `tried` counts those.
 */
function handsOnFaults(systems: readonly System[], lazy = false): { faults: string[]; scene: number; hands: number; tried: number; stops: number } {
  const faults: string[] = [];
  // `stops` counts the acts of a scene heard from a stop of the path beyond the first place he is stood at.
  let [scene, hands, tried, stops] = [0, 0, 0, 0];
  const log: Said[] = [];
  const w: World = makeWorld(sources, spied(systems, log));
  for (const folder of folders) {
    const area = areaOf(sources, folder.UNIT);
    for (const at of statesOf(w.table, sources, folder.UNIT)) {
      const rows = actsFrom(w.table, at.id).filter((r) => r.by === BY_WALKER && r.thing !== undefined);
      // He stands where the checks stand him for a state: in its own place, in no place a going of it leads to.
      // And at every other stop of the path in the state's own place (the stop before the thin roots, a body's width from them).
      const stands = standsOf(w, area, at.id, statesOf(w.table, sources, folder.UNIT).map((state) => state.id));
      for (const stand of stands) {
      // The table stands in the state, with a thing an act of this state gives lying where it is found and every other tool where it rides.
      const made = makeState(w, sources.config.seed, folder.UNIT).walker.table;
      const found = actsFrom(w.table, at.id).map((r) => r.gives);
      const tools = Object.fromEntries(Object.keys(made.tools).map((t) => [t, found.includes(t) ? 'found' : 'rides']));
      const base = stateIn(folder.UNIT, { ...made, at: at.id, tools } as typeof made, w);
      const placed = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...stand] }, feet: [...stand] } } as unknown as WorldState;
      for (const reach of folder.reach(placed.slots[folder.UNIT] as never, w)) {
        const row: ActRow | undefined = rows.find((r) => r.verb === reach.verb && r.thing === reach.thing);
        if (!row) continue;
        const what = `${at.id}, standing at (${stand.join(', ')}): ${row.verb} ${row.thing}`;
        let s = placed;
        let still = stillInputs(w);
        // The ticks at which the table took the row: one act gives several events of a tick, so it is counted once a tick.
        let taken = 0;
        const step = (inputs: TickInputs): void => {
          const stepped = stepState(w, s, inputs);
          s = stepped.state;
          if (stepped.events.some((e) => e.kind === 'table' && e.act === row.id)) taken += 1;
        };
        const put = (hand: HandName, p: readonly number[], closed: boolean, from: TickInputs = still): TickInputs => {
          const moved = withHandAt(from, s.walker.rig, hand, p);
          return { ...moved, grip: { ...moved.grip, [hand]: closed } };
        };
        const stood = s;
        step(still);
        // A state under the water holds only while his head is under it (the walk tells it by his eyes against the
        // surface): where standing does not hold him and he stands in water, he rests with his eyes halfway down it.
        if (s.walker.table.at !== at.id && s.walker.depthM > 0) { still = { ...still, head: { ...still.head, p: [still.head.p[0], s.walker.depthM / 2, still.head.p[2]] } }; s = stood; step(still); }
        if (s.walker.table.at !== at.id) { faults.push(`${what}: the walker at rest left the state for ${s.walker.table.at}`); continue; }
        // The tool of the row comes into its hand through the hands' own system: the hand closes where the tool rides.
        const tool = row.needs?.inHand?.[0];
        const given = tool === undefined ? undefined : sources.config.hands.items[tool]?.hand;
        const hand: HandName = HAND_NAMES.includes(given as HandName) ? (given as HandName) : HAND_NAMES[0];
        if (tool !== undefined && holding(handsOf(s))[hand] !== tool) {
          const ride = handsOf(s).rides[tool];
          if (!ride) { faults.push(`${what}: the ${tool} rides nowhere and is in no hand`); continue; }
          step(put(hand, ride, false));
          step(put(hand, ride, true));
          if (holding(handsOf(s))[hand] !== tool) { faults.push(`${what}: the hand that closed where the ${tool} rides does not hold it`); continue; }
        }
        log.length = 0;
        const to = middle(reach);
        const closed = tool !== undefined;
        if (lazy && (tool === undefined || reach.by === 'hands')) continue;
        if (tool !== undefined && reach.by !== 'hands') {
          // An act of a tool: the tool itself comes to the middle of the shape, as the hands' slot has it in the hand
          // (the middle of the blade, the light), and the hand stands as far beside that as it holds it.
          const slot = handsOf(s);
          const grip = slot.hands[hand].pose.p;
          const held = slot.blade?.hand === hand ? slot.blade.from.map((v, i) => (v + slot.blade!.tip[i]) / 2) : slot.light?.hand === hand ? slot.light.at : grip;
          const goal = to.map((v, i) => v - (held[i] - grip[i]));
          // The light counts while its hand is no further below the eyes than the hands' number: held up, the hand
          // stands at half of that below them where the shape's middle lies lower; held low, as far again below it.
          const eyes = s.walker.head.p[1];
          if (tool === handsBuild.lightThing) goal[1] = lazy ? eyes - 2 * handsBuild.lanternUpBelowEyesM : Math.max(goal[1], eyes - handsBuild.lanternUpBelowEyesM / 2);
          const swing = handsBuild.swingMinSpeedMps * w.tickSeconds;
          if (lazy) {
            tried += 1;
            // The blade comes in at half the speed of a swing, and is held still in the shape.
            if (tool === handsBuild.bladeThing) {
              const away = Math.hypot(...goal.map((v, i) => v - grip[i]));
              const ticks = Math.ceil(away / (swing / 2));
              for (let i = 1; i <= ticks; i += 1) step(put(hand, goal.map((v, j) => grip[j] + ((v - grip[j]) * i) / ticks), true));
            }
            for (let i = 0; i < 6; i += 1) step(put(hand, goal, true));
          } else {
            // The blade swings through the shape: to and fro across its middle, its tip at one and a half times the speed of a swing.
            for (let i = 0; i < 6; i += 1) step(put(hand, tool === handsBuild.bladeThing ? [goal[0], goal[1] + (i % 2 === 0 ? 0.75 : -0.75) * swing, goal[2]] : goal, true));
          }
        } else if (reach.by === 'hands') {
          // An act of gripping: every hand the thing asks for comes to it open, and closes on it.
          step(HAND_NAMES.reduce((inputs, h) => put(h, to, false, inputs), still));
          for (let i = 0; i < 4; i += 1) step(HAND_NAMES.reduce((inputs, h) => put(h, to, true, inputs), still));
        } else {
          // An act of an empty hand on a mechanism: the hand comes into the shape open, and closes inside it.
          if (!closed) step(put(hand, to, false));
          for (let i = 0; i < 4; i += 1) step(put(hand, to, true));
        }
        const heard = log.filter((x) => x.input.verb === row.verb && x.input.thing === row.thing);
        if (lazy) {
          if (heard.length !== 0 || taken !== 0) faults.push(`${what}: reported ${heard.length} times and taken ${taken} times with the ${tool} in the shape as the hands do not count it`);
          continue;
        }
        const reporter = reach.by === 'hands' ? HANDS : folder.UNIT;
        if (heard.length !== 1) faults.push(`${what}: reported ${heard.length} times (${heard.map((x) => x.by).join(', ')})`);
        else if (heard[0].by !== reporter) faults.push(`${what}: reported by ${heard[0].by}, and it is for ${reporter} to report`);
        if (taken !== 1) faults.push(`${what}: the table took the row ${taken} times`);
        if (reach.by === 'hands') hands += heard.length; else scene += heard.length;
        if (reach.by !== 'hands' && stand !== stands[0] && heard.length === 1 && taken === 1) stops += 1;
      }
      }
    }
  }
  return { faults, scene, hands, tried, stops };
}

describe('the far half with the hands of src/hands/', () => {
  it('hears every act on a thing of a far folder once, from its one reporter, when the hands do it in the whole world', () => {
    const got = handsOnFaults(gatherSystems());
    expect(got.faults).toEqual([]);
    expect(got.scene).toBeGreaterThan(0);
    expect(got.hands).toBeGreaterThan(0);
    // From the stops of the path too, where he stands a body's width from the thing: the blade's swing is counted there.
    expect(got.stops).toBeGreaterThan(0);
  });
  it('fails on a broken copy: far scenes deaf where he stands at a stop of the path beyond the first', () => {
    const w = makeWorld(sources, gatherSystems());
    const later = folders.flatMap((folder) => { const ids = statesOf(w.table, sources, folder.UNIT).map((state) => state.id); return ids.flatMap((at) => standsOf(w, areaOf(sources, folder.UNIT), at, ids).slice(1)); });
    expect(later.length).toBeGreaterThan(0);
    const atStop = (feet: readonly number[]) => later.some((p) => p[0] === feet[0] && p[2] === feet[2]);
    const deaf = gatherSystems().map((system) => (folders.some((f) => f.UNIT === system.name) ? ({ ...system, step: (slot: unknown, tick: TickContext) => (atStop(tick.walker.feet) ? slot : system.step(slot, tick)) } as System) : system));
    const got = handsOnFaults(deaf);
    expect(got.faults).not.toEqual([]);
    expect(got.stops).toBe(0);
  });
  it('counts a tool by the hands\' own shapes: a blade that does not swing cuts nothing, and a light held low lights nothing', () => {
    const got = handsOnFaults(gatherSystems(), true);
    expect(got.faults).toEqual([]);
    expect(got.tried).toBeGreaterThan(0);
  });
  it('fails on a broken copy: far scenes that are not shown the hands\' slot, and so count the hand\'s point', () => {
    const blind = gatherSystems().map((system) => (folders.some((f) => f.UNIT === system.name)
      ? ({ ...system, step: (slot: unknown, tick: TickContext) => system.step(slot, { ...tick, before: { ...tick.before, slots: Object.fromEntries(Object.entries(tick.before.slots).filter(([name]) => name !== HANDS)) } }) } as System)
      : system));
    expect(handsOnFaults(blind, true).faults).not.toEqual([]);
  });
  it('fails on a broken copy: scenes that report nothing, and hands that grip nothing', () => {
    const idle = (names: (name: string) => boolean): System[] => gatherSystems().map((s) => (names(s.name) ? ({ ...s, step: (slot: unknown) => slot } as System) : s));
    expect(handsOnFaults(idle((name) => folders.some((f) => f.UNIT === name))).faults).not.toEqual([]);
    expect(handsOnFaults(idle((name) => name === HANDS)).faults).not.toEqual([]);
  });
});
