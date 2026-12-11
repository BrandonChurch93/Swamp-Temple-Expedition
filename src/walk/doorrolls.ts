// The door's roll (kit/08-BUILD-ORDER.md, Phase 4, step 2: the round door "rolls as he comes down the log run, is
// down to its last gap as he reaches it, and shuts behind him once he is through"; the lead's word of Dec 11,
// 2026, 2:01 AM MT: "add a list proving the door rolls as he comes down the log run"). One list more of the
// escape's test, beside the lists of ./escapelists.ts and not among them: `escapeLists` stays what it was, three
// for each room, one for each doorway and one for each place. `npm run walk -- --escape` writes this list after
// those and plays it (./run-walk.mjs): its report holds the block `escapeList`, as theirs do, with the walker
// `round door` and, beside what is held of every walker at the round door, the block `doorRolls`.
//
// The list is the list of the middle place at the round door: from the preset of the last room of the escape,
// down the log run, to the end of the corridor's walls, through the last gap and out. What is held of it more: the
// door moved while his feet were in the log run, and only one way. Everything is measured from the world it is
// played on: the door is the moving solid ./escapelists.ts measures as the round door; the log run is the area
// of world/layout.json that ./logline.ts reads, by its bounds. No number of a room or of the door is written here.
import type { BoxShape, World, WorldState } from './contract.ts';
import { escapeVerdictOf, escapeWayOf, placesOf, roundDoorList, type EscapeList, type EscapeVerdict, type EscapeWay } from './escapelists.ts';
import { logRunOf } from './logline.ts';
import type { Played } from './play.ts';
import { makeState, movingOf, stepState } from './state.ts';

/** The name of the list's file, without its ending. */
export const DOOR_ROLLS_NAME = 'escape-round-door-rolls';

/** The list of the door's roll: the list of the middle place at the round door, under its own name. */
export function doorRollList(world: World, way: EscapeWay = escapeWayOf(world)): EscapeList {
  const places = placesOf(way);
  const middle = roundDoorList(world, way, (places.length - 1) / 2);
  const last = way.rooms[way.rooms.length - 1];
  return {
    walker: 'round door', shouldStandIn: middle.shouldStandIn, name: DOOR_ROLLS_NAME,
    list: {
      ...middle.list,
      what: `Escape list, the round door's roll. From the preset of \`${last.row.to}\` he walks down the log run on the middle between the corridor's walls to the end of the walls and, from there, heads for the middle of the last gap and out. The door should move while his feet are in the log run, and only one way; he should come into \`${way.door.through}\` without coming to a stop, and no water should take him.`,
    },
  };
}

/** What is held of the door in the list of its roll: counted over the ticks before the walker is through the gap. */
export interface DoorRoll {
  /** The moving solid that is the door: the system that hands it in, and its id. */
  system: string;
  shape: string;
  /** The log run along the way out: the two ends of its bounds in world/layout.json (z). */
  runFromZ: number;
  runToZ: number;
  /** The tick he first stood in the state through the gap: the ticks before it are counted. Null where he never did: every tick is counted. */
  throughAtTick: number | null;
  /** The ticks in which his feet were in the log run, at the tick's start or at its end; and those of them in which the door moved. */
  ticksInRun: number;
  rollingTicksInRun: number;
  /** The first and the last tick in which the door moved with his feet in the log run, and where his feet stood along the way at the end of each (z). */
  firstRollTick: number | null;
  firstRollFeetZ: number | null;
  lastRollTick: number | null;
  lastRollFeetZ: number | null;
  /** How far the door moved across the way in those ticks (m). */
  rolledInRunM: number;
  /** The ticks in which the door moved with his feet outside the log run, and how far it moved in them (m). */
  rollingTicksBeyond: number;
  rolledBeyondM: number;
  /** The ticks in which the door moved against the way it first moved. */
  backTicks: number;
}

export type DoorRollVerdict = EscapeVerdict & { doorRolls: DoorRoll };

const isBox = (s: { kind: string; turnYDeg?: number }): s is BoxShape => s.kind === 'box' && s.turnYDeg === 0;

/** The door in a state: the moving solid at the walker's height that stands across the way where ./escapelists.ts measured the round door. */
function doorIn(world: World, state: WorldState, way: EscapeWay, known?: { system: string; shape: string }): { system: string; shape: string; at: readonly number[] } | null {
  const door = way.door;
  const [lo, hi] = [Math.min(door.nearZ, door.farZ), Math.max(door.nearZ, door.farZ)];
  for (const { system, moving } of movingOf(world, state)) {
    if (known && system !== known.system) continue;
    for (const m of moving.shapes) {
      if (known ? m.id !== known.shape : !(m.solid && isBox(m.shape) && m.shape.centre[2] - m.shape.size[2] / 2 <= lo + 1e-9 && m.shape.centre[2] + m.shape.size[2] / 2 >= hi - 1e-9)) continue;
      return { system, shape: m.id, at: m.shape.centre };
    }
  }
  return null;
}

/**
 * The door's roll in a played list: the list's inputs, stepped again; at every tick, where the door stands and
 * where his feet stand. A tick is in the log run where his feet stood in the bounds of its area at the tick's
 * start or at its end.
 */
export function doorRollOf(world: World, way: EscapeWay, of: EscapeList, played: Played): DoorRoll {
  const bounds = logRunOf(world.sources).area.bounds;
  if (!bounds) throw new Error('The door\'s roll: the log run of world/layout.json has no bounds.');
  const inRun = (feet: readonly number[]): boolean => feet[0] >= bounds.min[0] && feet[0] <= bounds.max[0] && feet[2] >= bounds.min[2] && feet[2] <= bounds.max[2];
  const out = way.door.out;
  let state = makeState(world, of.list.seed ?? world.sources.config.seed, of.list.preset);
  const first = doorIn(world, state, way);
  if (!first) throw new Error('The door\'s roll: no moving solid stands across the way where the round door was measured.');
  const through = played.stood.find((s) => s.at === way.door.through)?.tick ?? null;
  const roll: DoorRoll = {
    system: first.system, shape: first.shape,
    runFromZ: out > 0 ? bounds.min[2] : bounds.max[2], runToZ: out > 0 ? bounds.max[2] : bounds.min[2], throughAtTick: through,
    ticksInRun: 0, rollingTicksInRun: 0, firstRollTick: null, firstRollFeetZ: null, lastRollTick: null, lastRollFeetZ: null, rolledInRunM: 0, rollingTicksBeyond: 0, rolledBeyondM: 0, backTicks: 0,
  };
  let [was, way1] = [first.at, 0];
  for (const inputs of played.inputs) {
    const next = stepState(world, state, inputs).state;
    if (through !== null && next.tick >= through) break;
    const now = doorIn(world, next, way, first)?.at ?? was;
    const moved = Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]);
    const here = inRun(state.walker.feet) || inRun(next.walker.feet);
    if (here) roll.ticksInRun += 1;
    if (moved > 0) {
      const toward = Math.sign(now[0] - was[0]) || Math.sign(now[1] - was[1]) || Math.sign(now[2] - was[2]);
      if (way1 === 0) way1 = toward;
      else if (toward !== way1) roll.backTicks += 1;
      if (here) {
        roll.rollingTicksInRun += 1;
        roll.rolledInRunM += moved;
        if (roll.firstRollTick === null) [roll.firstRollTick, roll.firstRollFeetZ] = [next.tick, next.walker.feet[2]];
        [roll.lastRollTick, roll.lastRollFeetZ] = [next.tick, next.walker.feet[2]];
      } else {
        roll.rollingTicksBeyond += 1;
        roll.rolledBeyondM += moved;
      }
    }
    [state, was] = [next, now];
  }
  return roll;
}

/**
 * PASS when the walker holds as every walker at the round door holds (./escapelists.ts: no set-back, every step
 * done, nothing refused, his feet moving in every tick, through the gap), and the door moved in a tick in which
 * his feet were in the log run, and never against the way it first moved before he was through. A door that
 * stands while he comes down the log run is a fault, and so is one that moves only once he has left it.
 */
export function doorRollVerdictOf(world: World, of: EscapeList, played: Played, way: EscapeWay = escapeWayOf(world)): DoorRollVerdict {
  const held = escapeVerdictOf(world, of, played);
  const doorRolls = doorRollOf(world, way, of, played);
  const faults = held.why === '' ? [] : [held.why];
  if (doorRolls.rollingTicksInRun === 0) faults.push(`the door did not move in any of the ${doorRolls.ticksInRun} ticks in which his feet were in the log run${doorRolls.rollingTicksBeyond > 0 ? `: it moved in ${doorRolls.rollingTicksBeyond} ticks, all with his feet outside it` : ''}`);
  if (doorRolls.backTicks > 0) faults.push(`the door moved back in ${doorRolls.backTicks} ticks before he was through`);
  return { ...held, doorRolls, verdict: faults.length === 0 ? 'PASS' : 'FAIL', why: faults.join('; ') };
}
