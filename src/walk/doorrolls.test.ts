// The list of the door's roll (./doorrolls.ts; kit/08-BUILD-ORDER.md, Phase 4, step 2: the round door "rolls as
// he comes down the log run, is down to its last gap as he reaches it, and shuts behind him once he is through";
// the lead's word of Dec 11, 2026, 2:01 AM MT: "add a list proving the door rolls as he comes down the log run").
// Held here: the list is the middle place's list at the round door under its own name, the same made twice; played
// on the site, with the config as it stands, the door moves while his feet are in the log run, one way only, and
// he comes through; and a broken copy fails: a door that never moves, a door that stands aside until he has left
// the log run, a door that moves back, and a walker a step short.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { MovingShape, System, World } from './contract.ts';
import { DOOR_ROLLS_NAME, doorRollList, doorRollVerdictOf, type DoorRollVerdict } from './doorrolls.ts';
import { escapeWayOf, placesOf, roundDoorList, type EscapeList, type EscapeWay } from './escapelists.ts';
import { logRunOf } from './logline.ts';
import { playList, type Played, type TimedEvent } from './play.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, stepState } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
// The site itself, with the config as it stands: the list is played on no stand-in.
const systems = gatherSystems();
const world = makeWorld(sources, systems);
const bounds = logRunOf(sources).area.bounds!;
const inRun = (feet: readonly number[]): boolean => feet[0] >= bounds.min[0] && feet[0] <= bounds.max[0] && feet[2] >= bounds.min[2] && feet[2] <= bounds.max[2];

describe('the list of the door\'s roll', () => {
  let way: EscapeWay;
  let list: EscapeList;
  let played: Played;
  let held: DoorRollVerdict;
  /** The door as it stands at the list's first tick, and the tick of the first state in which his feet stand outside the log run. */
  let aside: MovingShape;
  let leftAtTick = -1;
  /** The site with the door's system changed: a broken copy of the door. */
  const withDoor = (change: (s: System) => System): World => makeWorld(sources, systems.map((s) => (s.name === held.doorRolls.system ? change(s) : s)));
  const heldIn = (of: World): DoorRollVerdict => doorRollVerdictOf(of, list, playList(of, list.list), way);
  beforeAll(() => {
    way = escapeWayOf(world);
    list = doorRollList(world, way);
    played = playList(world, list.list);
    held = doorRollVerdictOf(world, list, played, way);
    let state = makeState(world, list.list.seed ?? cfg.seed, list.list.preset);
    aside = movingOf(world, state).flatMap((m) => m.moving.shapes).find((m) => m.id === held.doorRolls.shape)!;
    for (const inputs of played.inputs) {
      if (leftAtTick < 0 && !inRun(state.walker.feet)) leftAtTick = state.tick;
      state = stepState(world, state, inputs).state;
    }
  }, SLOW_TEST_MS);

  it('is the list of the middle place at the round door under its own name, from the far end of the log run, and the same made twice', () => {
    const places = placesOf(way);
    const middle = roundDoorList(world, way, (places.length - 1) / 2);
    expect(middle.offsetM).toBe(0);
    expect(list.name).toBe(DOOR_ROLLS_NAME);
    expect(list.name).not.toBe(middle.name);
    expect(list.name.startsWith('escape-round-door-')).toBe(true);
    expect(list.walker).toBe('round door');
    expect(list.room).toBeUndefined();
    expect(list.place).toBeUndefined();
    expect(list.list.preset).toBe(way.rooms.at(-1)!.preset);
    expect(list.list.steps).toEqual(middle.list.steps);
    expect(list.shouldStandIn).toEqual(middle.shouldStandIn);
    expect(list.shouldStandIn.at(-1)).toBe(way.door.through);
    expect(list.list.what).not.toBe(middle.list.what);
    expect(doorRollList(world, way)).toEqual(list);
    expect(doorRollList(world)).toEqual(list);
    // He starts with his feet in the log run, and walks every step: he never waits.
    expect(inRun(makeState(world, list.list.seed ?? cfg.seed, list.list.preset).walker.feet)).toBe(true);
    expect(list.list.steps.every((s) => s.do === 'walk to' && s.share === undefined)).toBe(true);
  });

  it('on the site, the config as it stands, the door moves while his feet are in the log run, one way only, and he comes through the last gap', () => {
    expect(held.why).toBe('');
    expect(held.verdict).toBe('PASS');
    // He holds as every walker at the round door holds.
    expect(held).toMatchObject({ name: DOOR_ROLLS_NAME, walker: 'round door', setBacks: 0, caughtAtTick: null, standingTicks: 0, endedIn: way.door.through });
    expect(played.steps.map((s) => s.end)).toEqual(played.steps.map(() => 'done'));
    expect(played.events.filter((e) => e.kind === 'setBack' || e.kind === 'refused')).toEqual([]);
    const roll = held.doorRolls;
    // The door is a moving solid of the world, and the log run is the layout's.
    expect(aside).toMatchObject({ id: roll.shape, solid: true });
    expect(world.systems.some((s) => s.name === roll.system)).toBe(true);
    expect([roll.runFromZ, roll.runToZ].sort((a, b) => a - b)).toEqual([bounds.min[2], bounds.max[2]]);
    expect((roll.runToZ - roll.runFromZ) * way.door.out).toBeGreaterThan(0);
    // It moved in ticks in which his feet were in the log run: from one tick to a later one, his feet in the run at both and nearer the way out at the later.
    expect(roll.ticksInRun).toBeGreaterThan(0);
    expect(roll.rollingTicksInRun).toBeGreaterThan(1);
    expect(roll.rollingTicksInRun).toBeLessThanOrEqual(roll.ticksInRun);
    expect(roll.rollingTicksInRun).toBeLessThanOrEqual(roll.lastRollTick! - roll.firstRollTick! + 1);
    expect(roll.lastRollTick!).toBeGreaterThan(roll.firstRollTick!);
    for (const z of [roll.firstRollFeetZ!, roll.lastRollFeetZ!]) {
      expect(z).toBeGreaterThanOrEqual(bounds.min[2]);
      expect(z).toBeLessThanOrEqual(bounds.max[2]);
    }
    expect((roll.lastRollFeetZ! - roll.firstRollFeetZ!) * way.door.out).toBeGreaterThan(0);
    expect(roll.rolledInRunM).toBeGreaterThan(0);
    // Never back, and he was through after it.
    expect(roll.backTicks).toBe(0);
    expect(roll.throughAtTick).not.toBeNull();
    expect(roll.throughAtTick!).toBeGreaterThan(roll.lastRollTick!);
    expect(held.endedAtTick).toBeGreaterThanOrEqual(roll.throughAtTick!);
    // He had left the log run before he was through: the ticks beyond it were looked at.
    expect(leftAtTick).toBeGreaterThan(roll.firstRollTick!);
    expect(leftAtTick).toBeLessThan(roll.throughAtTick!);
  });

  it('played twice, what is held is the same', () => {
    expect(doorRollVerdictOf(world, list, playList(world, list.list), way)).toEqual(held);
  });

  it('a broken copy of the door fails: a door that never moves, a door that stands aside until he has left the log run, a door that moves back', () => {
    // A system that does not step its door: the door stands where it stood.
    const idle = heldIn(withDoor((s) => ({ ...s, step: (slot: unknown) => slot }) as System));
    expect(idle.verdict).toBe('FAIL');
    expect(idle.why).toMatch(/the door did not move in any of the \d+ ticks in which his feet were in the log run/);
    expect(idle.doorRolls).toMatchObject({ rollingTicksInRun: 0, rolledInRunM: 0, firstRollTick: null, lastRollTick: null });
    expect(idle.doorRolls.ticksInRun).toBeGreaterThan(0);
    // A door that stands aside while his feet are in the log run and is where its system has it from then on: it moves, and only beyond the run.
    const late = heldIn(withDoor((s) => ({
      ...s,
      moving: (slot: unknown, tick: number, w: World) => {
        const real = s.moving!(slot, tick, w);
        return tick <= leftAtTick ? { ...real, shapes: real.shapes.map((m) => (m.id === aside.id ? aside : m)) } : real;
      },
    }) as System));
    expect(late.verdict).toBe('FAIL');
    expect(late.why).toMatch(/the door did not move in any of the \d+ ticks in which his feet were in the log run: it moved in \d+ ticks, all with his feet outside it/);
    expect(late.doorRolls.rollingTicksInRun).toBe(0);
    expect(late.doorRolls.rollingTicksBeyond).toBeGreaterThan(0);
    expect(late.doorRolls.rolledBeyondM).toBeGreaterThan(0);
    expect(late.doorRolls.ticksInRun).toBe(held.doorRolls.ticksInRun);
    // A door that moves back: in every other tick it stands a tenth of his body's width aside of where its system has it.
    const back = heldIn(withDoor((s) => ({
      ...s,
      moving: (slot: unknown, tick: number, w: World) => {
        const real = s.moving!(slot, tick, w);
        const off = (tick % 2) * (cfg.walk.bodyWidthM / 10) * Math.sign(aside.shape.centre[0] - way.door.gapX);
        return { ...real, shapes: real.shapes.map((m) => (m.id === aside.id ? { ...m, shape: { ...m.shape, centre: [m.shape.centre[0] + off, m.shape.centre[1], m.shape.centre[2]] } } : m)) };
      },
    }) as System));
    expect(back.verdict).toBe('FAIL');
    expect(back.why).toMatch(/the door moved back in \d+ ticks before he was through/);
    expect(back.doorRolls.backTicks).toBeGreaterThan(0);
  });

  it('a broken copy of the walker fails as at the round door: a step short he never comes through, set back he was caught, standing a tick his feet stood', () => {
    const short = { ...list, list: { ...list.list, steps: list.list.steps.slice(0, -2) } };
    const never = doorRollVerdictOf(world, short, playList(world, short.list), way);
    expect(never).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/he never stood in/) });
    // Not through, every tick of his is counted: the door had moved in the log run all the same.
    expect(never.doorRolls.throughAtTick).toBeNull();
    expect(never.doorRolls.rollingTicksInRun).toBe(held.doorRolls.rollingTicksInRun);
    // A moving walker who is caught: the same play with a set-back put in.
    const room = way.rooms.at(-1)!;
    const back: TimedEvent = { kind: 'setBack', id: room.row.id, cause: room.cause, point: [room.row.point[0], room.row.point[1], room.row.point[2]], by: 'a broken copy', flashSeconds: 0, flashTicks: 0, tick: played.state.tick };
    const caught = doorRollVerdictOf(world, list, { ...played, events: [...played.events, back] }, way);
    expect(caught).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/a moving walker was caught/) });
    // He stands a tick on his way down.
    const stands = { ...list, list: { ...list.list, steps: [list.list.steps[0], { do: 'wait' as const, seconds: 1 / cfg.clock.tickHz }, ...list.list.steps.slice(1)] } };
    expect(doorRollVerdictOf(world, stands, playList(world, stands.list), way)).toMatchObject({ verdict: 'FAIL', why: expect.stringMatching(/his feet stood for/) });
  });
});
