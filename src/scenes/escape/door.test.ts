// The way out through the round door, walked end to end in the whole world: from the far end of the log run, down
// the dead logs, onto the line through the door's last gap and out to the forecourt. The round door is the gate's
// through the whole walk (the lead's ruling of Dec 3, 2026, 3:18 AM MT): the gate's folder draws it, moves it and
// reports the act at it; this folder reads how it stands from what the gate's folder exports and reports nothing
// of it. Until that export stands on `main` these tests are skipped, and say so by their count.
import { describe, expect, it } from 'vitest';
import type { Shape, System, TickEvent, Vec3, World, WorldState } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { makeWorld, movingOf, stillInputs } from '../../walk/state.ts';
import type { ActRow } from '../../walk/types.ts';
import { actsIn, farFrom, sources, stateIn, tick, walkTo, world } from '../../../tests/scenes/checks.ts';
import * as gate from '../gate/system.ts';
import { systems } from '../systems.ts';
import { boundsOf } from '../logrun/blockout.ts';
import { reachOf, roomsOf, UNIT, wayOut, type EscapeSlot } from './system.ts';

/**
 * A STAND-IN of this folder, named as one: the form of what `src/scenes/gate/system.ts` exports of the round door
 * for the escape (scenes_near_builder, `agent/scenes-near` at `67fa094`), read here until it stands on `main`.
 * Nothing of the gate's file is copied: these are the names and the kinds this test reads, and no more.
 */
interface DoorExport {
  UNIT: string;
  system: System;
  doorState(slot: unknown, of: World): { stands: string; clearM: number };
  shutRows(of: World): { through: ActRow; follows: string; shut: Set<string> };
  gapPoint(from: WalkSources, byM: number): Vec3;
  insideM(from: WalkSources, p: readonly number[]): number;
  slamTicks(of: World): number;
}
const door = gate as unknown as DoorExport;
const stands = typeof (gate as unknown as Partial<DoorExport>).doorState === 'function';

const body = sources.config.walk.bodyWidthM;

/** The walk from the far end of the log run through the gap, in a world: what goes wrong on it. */
function wayFaults(of: World): string[] {
  const faults: string[] = [];
  const { through, follows, shut } = door.shutRows(of);
  const doorOf = (state: WorldState) => door.doorState(state.slots[door.UNIT], of);
  // The far end of the log run: the point the water of the log run puts the walker back to, in the state that row leads to.
  const room = roomsOf(of).find((r) => r.rising.includes(follows));
  if (!room) return [`no room of the escape has the state ${follows}`];
  const from = [room.point[0], room.point[1], room.point[2]];
  const base = stateIn(UNIT, room.back, of);
  let now = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: from }, feet: from } } as unknown as WorldState;
  if (doorOf(now).stands !== 'aside') faults.push(`at the far end of the log run the door stands ${doorOf(now).stands}`);
  const events: TickEvent[] = [];
  const seen: string[] = [];
  const go = (to: readonly number[]): void => {
    for (let i = 0; i < 6000 && farFrom(now, to) > 0.05; i += 1) {
      const before = now;
      now = walkTo(now, to, { of, events, maxTicks: 1 });
      const how = doorOf(now).stands;
      if (seen[seen.length - 1] !== how) seen.push(how);
      if (farFrom(now, before.walker.feet) === 0) { faults.push(`the walker is stopped at ${now.walker.feet.map((v) => v.toFixed(2)).join(', ')} on the way to ${to.map((v) => v.toFixed(2)).join(', ')}, the table in ${now.walker.table.at}, the door ${how}`); break; }
    }
  };
  // Down the log run to the last point of the layout's way out in the room, beside the dead logs, which hang and lie
  // on the axis and stop the body: on the gap's side, midway between the logs and what stands nearest to them there.
  const b = boundsOf(room.area);
  const inRoom = (p: readonly number[]): boolean => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2];
  const last = wayOut(sources).filter(inRoom).pop();
  if (!last) return ['no point of the way out lies in the log run'];
  const depth = door.insideM(sources, last);
  const side = Math.sign(door.gapPoint(sources, depth)[0] - last[0]) || 1;
  const reachOfX = (shape: Shape, toward: number): number => shape.centre[0] + (toward * (shape.kind === 'box' ? shape.size[0] : shape.radiusM * 2)) / 2;
  const logs = movingOf(of, now).flatMap((m) => m.moving.shapes).filter((m) => m.solid && inRoom(m.shape.centre)).map((m) => side * reachOfX(m.shape, side));
  const walls = of.ground.solids.filter((x) => inRoom(x.shape.centre) && side * (x.shape.centre[0] - last[0]) > 0).map((x) => side * reachOfX(x.shape, -side));
  const lane = last[0] + (side * (Math.max(0, ...logs) + Math.min(...walls))) / 2;
  go([lane, from[1], from[2] + (last[2] - from[2]) / 4]);
  go([lane, last[1], last[2]]);
  if (now.walker.table.at !== follows) faults.push(`in the log run the table stands in ${now.walker.table.at}, not in ${follows}`);
  // Past the end of the log run's wall, onto the line through the middle of the gap; then out along that line until the body is clear.
  go(door.gapPoint(sources, (depth + body / 2) / 2));
  if (doorOf(now).stands !== 'at the last gap') faults.push(`before the gap the door stands ${doorOf(now).stands}, not at its last gap`);
  if (doorOf(now).clearM < body) faults.push(`the last gap is ${doorOf(now).clearM} m wide, and the body ${body} m`);
  if (actsIn(events).includes(through.id)) faults.push('the walker is reported through the gap before he is through it');
  go(door.gapPoint(sources, -4 * body));
  const told = actsIn(events).filter((id) => id === through.id).length;
  if (told !== 1) faults.push(`${through.id} was reported ${told} times`);
  if (!shut.has(now.walker.table.at)) faults.push(`outside the door the table stands in ${now.walker.table.at}`);
  for (let i = 0; i < door.slamTicks(of); i += 1) { now = tick(now, stillInputs(of), events, of); const how = doorOf(now).stands; if (seen[seen.length - 1] !== how) seen.push(how); }
  // The door, in the order it stood: rolling shut after him, at its last gap, slamming, shut for good; and never back.
  const order = seen.filter((how, i) => how !== 'aside' && seen.indexOf(how) === i);
  if (order.join(', ') !== 'rolling shut, at the last gap, slamming, shut for good' || seen.length !== order.length + (seen[0] === 'aside' ? 1 : 0)) faults.push(`the door stood ${seen.join(', then ')}`);
  if (doorOf(now).clearM >= body) faults.push(`shut for good, the door leaves ${doorOf(now).clearM} m, and the body is ${body} m`);
  // The escape's own slot hands in no shape for the act at the door.
  const slot = now.slots[UNIT] as EscapeSlot;
  if (reachOf(slot, of).some((r) => r.verb === through.verb && r.thing === through.thing)) faults.push('the escape hands in a reach shape for the act at the door');
  return faults;
}

describe.skipIf(!stands)('the way out through the round door, which is the gate\'s', () => {
  it('is walked from the far end of the log run through the last gap: the door rolls shut after the walker, the gate reports him through once, the door slams, and the escape reports nothing of it', () => {
    expect(wayFaults(world)).toEqual([]);
  });
  it('fails on a broken copy: a gate that does not step its door, so that nobody reports the walker through', () => {
    const idle = makeWorld(sources, systems.map((s) => (s.name === door.UNIT ? ({ ...s, step: (slot: unknown) => slot } as System) : s)));
    expect(wayFaults(idle)).not.toEqual([]);
  });
});
