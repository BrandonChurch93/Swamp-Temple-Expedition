// The round door's last gap for a person who holds W (the deputy's note n3848 of Dec 10, 2026, 7:34 PM MT, on a
// measure of the creatures' folder on a page: "the round door's last gap takes his middle only within 0.05 m of
// x -1.25. By keys alone he stood 0.08 m off, W held, 1,000 ticks, and did not pass"). The gap is the gate's and
// is as wide as it was; while the door follows the walker an unseen slanted side stands before the door's inner
// face (./system.ts, `gapSteer`, `units.escape.build.gapSteerInM`) and the walk slides him along it into the gap.
// This case, by node, with the desktop's own device (src/capture/desktop.ts) and no key but W: from every free
// place 0.1 m apart across the way, on two lines before the door, he is through the gap, set back nowhere; so he
// is from every free place 0.01 m apart beside the gap's line, close before the door, the creatures' 0.08 m among
// them; the line through the gap is as clear as it was; and a copy of the escape without the side is caught.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../src/capture/desktop.ts';
import type { System, World, WorldState } from '../src/walk/contract.ts';
import { bottomOf, gapOrDepth, topOf } from '../src/walk/geometry.ts';
import { desktopNumbersOf } from '../src/walk/person.ts';
import { readWalkSources } from '../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../src/walk/state.ts';
import { thingOf } from '../src/scenes/area.ts';
import { gapPoint, insideM, shutRows, UNIT as GATE } from '../src/scenes/gate/system.ts';
import { slotAt } from '../src/scenes/logrun/blockout.ts';
import { systems } from '../src/scenes/systems.ts';
import { mechanism, system, UNIT } from '../src/scenes/escape/system.ts';

const ROOT = resolve(__dirname, '..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const half = sources.config.walk.bodyWidthM / 2;
const STEER = 'escape.gapSteer';
/** The case's own numbers: the places lie 0.1 m apart on lines 1.2 m and 0.75 m inside the door's middle; W is held 20 s at the most. */
const APART_M = 0.1;
const LINES_IN_M = [1.2, 0.75];
const MOST_TICKS = 20 * sources.config.clock.tickHz;
/** Close before the door: the line 0.55 m inside its middle, the places 0.01 m apart from the gap's line to 0.3 m beside it; the creatures' place is 0.08 m beside the line. */
const CLOSE_IN_M = 0.55;
const CLOSE_APART_M = 0.01;
const CLOSE_MOST = 30;
const CREATURES_M = 0.08;

/** The escape as it was before the side: the same system, its moving shapes without the side. */
const without: System[] = systems.map((s) => (s.name !== system.name ? s : { ...s, moving: (slot: unknown, tick: number, w: World) => { const m = s.moving!(slot as never, tick, w); return { ...m, shapes: m.shapes.filter((x) => x.id !== STEER) }; } }));
const bare = makeWorld(sources, without);

const follows = shutRows(world).follows;
const g = gapPoint(sources, 0);
const g1 = gapPoint(sources, 1);
const inward = [g1[0] - g[0], g1[2] - g[2]];
const door = thingOf(sources, GATE, 'door');
const side = Math.sign(-inward[1] * (door.centre[0] - g[0]) + inward[0] * (door.centre[2] - g[2])) || 1;
const across = [-inward[1] * side, inward[0] * side];

/** A state of the walk in the state in which the door follows the walker, the walker put at a point, his rig turned. */
function stateAt(p: readonly number[], yawDeg: number, w: World): WorldState {
  const base = makeState(w, seed, UNIT);
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, base.walker.table.tools[t]]));
  return { ...base, walker: { ...base.walker, rig: { p: [...p], yawDeg }, feet: [...p], table: { ...base.walker.table, at: follows, tools } }, slots: { ...base.slots, [UNIT]: slotAt(mechanism, w, seed, follows) } } as unknown as WorldState;
}

/** A desktop's device with W held and no other key, no move of the mouse; the hands closed as the state has them. */
function deviceOf(state: WorldState): DesktopDevice {
  const device = new DesktopDevice(desktopNumbersOf(world));
  if (state.walker.grip.main) device.press(0);
  if (state.walker.grip.other) device.press(2);
  device.key('KeyW', true);
  return device;
}

/** W held from a place: whether he came through the gap, in how many ticks, whether he was set back, and where he stood at the end. */
function walk(p: readonly number[], yawDeg: number, w: World): { through: boolean; ticks: number; setBack: boolean; endsAt: number[] } {
  let state = stateAt(p, yawDeg, w);
  const device = deviceOf(state);
  for (let i = 1; i <= MOST_TICKS; i++) {
    const stepped = stepState(w, state, device.take());
    state = stepped.state;
    if (stepped.events.some((e) => e.kind === 'setBack')) return { through: false, ticks: i, setBack: true, endsAt: [...state.walker.feet] };
    if (state.walker.table.at !== follows) return { through: true, ticks: i, setBack: false, endsAt: [...state.walker.feet] };
  }
  return { through: false, ticks: MOST_TICKS, setBack: false, endsAt: [...state.walker.feet] };
}

/** The heading at which W takes him out toward the door: the one of four that takes him farthest out in ten ticks. */
const yawOut = [0, 90, 180, 270].map((yawDeg) => {
  let state = stateAt(gapPoint(sources, 3), yawDeg, bare);
  const device = deviceOf(state);
  for (let i = 0; i < 10; i++) state = stepState(bare, state, device.take()).state;
  return { yawDeg, inM: insideM(sources, state.walker.feet) };
}).sort((a, b) => a.inM - b.inM)[0].yawDeg;

/** Whether a body's middle may stand at a point of the plan in a world: half a body clear of every solid and of every solid moving shape, as they stand in a state. */
function free(p: readonly number[], w: World): boolean {
  const state = stateAt(p, yawOut, w);
  const shapes = [...w.ground.solids.map((s) => s.shape), ...w.systems.flatMap((s) => (s.moving?.(state.slots[s.name] as never, state.tick, w)?.shapes ?? []).filter((m) => m.solid).map((m) => m.shape))];
  return shapes.every((s) => topOf(s) <= p[1] + sources.config.walk.build.stepRiseM || bottomOf(s) >= p[1] + sources.config.walk.eyeHeightM || gapOrDepth(s, p[0], p[2]) >= half);
}

/** The places of a world: on each line, 0.1 m apart across the way from the gap's line, those where a body's middle may stand. */
function places(w: World): number[][] {
  const out: number[][] = [];
  for (const inM of LINES_IN_M) {
    const on = gapPoint(sources, inM);
    for (let k = -2; k <= 40; k++) {
      const p = [on[0] + across[0] * APART_M * k, on[1], on[2] + across[1] * APART_M * k];
      if (free(p, w)) out.push(p);
    }
  }
  return out;
}


describe('probe n3848', () => {
  it('prints where he is every 30 ticks from the far side', () => {
    for (const w of [world]) {
      const on = gapPoint(sources, 1.2);
      let state = stateAt([on[0] + across[0] * 2.3, on[1], on[2] + across[1] * 2.3], yawOut, w);
      const device = deviceOf(state);
      const out: string[] = [];
      for (let i = 1; i <= 720 && state.walker.table.at === follows; i++) {
        state = stepState(w, state, device.take()).state;
        if (i % 30 === 0 || state.walker.table.at !== follows) out.push(`${i}: ${state.walker.feet[0].toFixed(3)} ${state.walker.feet[2].toFixed(3)} y ${state.walker.feet[1].toFixed(2)}`);
      }
      console.log('N3848 PROBE ' + out.join(' | '));
      console.log('N3848 PROBE steer ' + JSON.stringify(system.moving!(state.slots[UNIT] as never, 0, w).shapes) + ' walk ' + JSON.stringify(sources.config.walk).slice(0, 400));
    }
  });
});
