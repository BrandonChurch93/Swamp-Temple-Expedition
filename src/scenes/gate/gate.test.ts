// The gate (src/scenes/gate/): what it draws against world/layout.json, its floors to the door and through it,
// the vines over the door, the stone disc, the socket and the round door at every state of the table, the acts
// the scene reports (cut, fit, turn) and none of another folder, and the same frame from the same tick.
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { partOf, pointAt, shapeOf, thingOf } from '../area.ts';
import { cutBuildOf, cutRow } from '../cut.ts';
import { reachAt } from '../reach.ts';
import { makeState, movingOf, stillInputs } from '../../walk/state.ts';
import { actsIn, bladeHand, cutFaults, drawn, fallTicks, farFrom, handAt, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, SEED, sources, stateIn, swing, tableBefore, tick, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent, TickInputs, Vec3, WorldState } from '../../walk/contract.ts';
import { UNIT, discRows, rollTicks, socketShape, type GateSlot } from './system.ts';

const slotOf = (state: WorldState) => state.slots[UNIT] as GateSlot;
const door = thingOf(sources, UNIT, 'door');
const part = partOf(UNIT, door.name);
const travel = door.travel as number[];
const { fit, turn } = discRows(world);
const socket = socketShape(sources).centre;
const front = socket[2] + (door.size as number[])[2];

/** Both hands at the socket, a hand's breadth either side of its centre, the line between them turned by `deg`. */
function atSocket(state: WorldState, deg: number, grip: boolean, hands: ('main' | 'other')[] = ['main', 'other']): TickInputs {
  const r = ((door.size as number[])[0] / 2) * 0.1;
  const rad = (deg * Math.PI) / 180;
  const at = (sign: number): Vec3 => [socket[0] + sign * r * Math.cos(rad), socket[1] + sign * r * Math.sin(rad), front];
  let inputs: TickInputs = { ...stillInputs(world), grip: { main: grip && hands.includes('main'), other: grip && hands.includes('other') } };
  if (hands.includes('main')) inputs = handAt(state, 'main', at(-1), inputs);
  if (hands.includes('other')) inputs = handAt(state, 'other', at(1), inputs);
  return inputs;
}

/** Grips the disc at the socket with both hands and turns it by `toDeg`, a few degrees a tick. */
function turnDisc(state: WorldState, toDeg: number, events: TickEvent[], hands: ('main' | 'other')[] = ['main', 'other']): WorldState {
  let now = state;
  const stepDeg = Math.sign(toDeg) * 5;
  for (let deg = 0; Math.abs(deg) <= Math.abs(toDeg); deg += stepDeg) now = tick(now, atSocket(now, deg, true, hands), events);
  return tick(now, atSocket(now, toDeg, false, hands), events);
}

describe('the gate', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id', () => {
    expect(layoutFaults(UNIT, drawn(UNIT, makeState(world, SEED, UNIT)))).toEqual([]);
  });

  it('lists in parts.json every part it draws, each a stand-in under a heading of the kit', () => {
    expect(partsFaults(UNIT, wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s))))).toEqual([]);
  });

  it('holds the walker on its floors from the forecourt through the open door, and stops him at the door while it is shut', () => {
    const open = stateIn(UNIT, lastStateOf(UNIT));
    expect(pathFaults(open, [pointAt(sources, UNIT, -1), ...pathOf(UNIT)])).toEqual([]);
    const shut = pathFaults(stateIn(UNIT, turn.from), pathOf(UNIT));
    expect(shut.length).toBe(1);
    expect(shut[0]).toMatch(/does not reach/);
  });

  it('has the vines whole before the cut and cut from it on, at every state the route stands in', () => {
    expect(cutFaults(UNIT, (slot) => (slot as GateSlot).vines)).toEqual([]);
  });

  it('has the disc, the socket and the door as the table says, at every state the route stands in', () => {
    const way = wayStates();
    const seen = new Set<string>();
    way.forEach((stateId, i) => {
      const wanted = i >= way.indexOf(turn.to) ? 'home' : i >= way.indexOf(fit.to) ? 'fitted' : 'none';
      seen.add(wanted);
      const state = stateIn(UNIT, stateId);
      expect(slotOf(state).disc, stateId).toBe(wanted);
      const by = wanted === 'home' ? travel : [0, 0, 0];
      const centre = door.centre.map((v, k) => v + by[k]);
      // The door: drawn once at its place, and solid there for the walk.
      const things = standInsOf(drawn(UNIT, state)).filter((t) => t.part === part);
      const whole = things.filter((t) => t.piece === undefined);
      expect(whole.length, stateId).toBe(1);
      expect(whole[0].pose.p, stateId).toEqual(centre);
      const solid = movingOf(world, state).filter((m) => m.system === UNIT).flatMap((m) => m.moving.shapes).filter((s) => s.id === part);
      expect(solid.length, stateId).toBe(1);
      expect(solid[0].solid, stateId).toBe(true);
      expect(solid[0].shape.centre, stateId).toEqual(centre);
      expect({ ...solid[0].shape, centre: door.centre }, stateId).toEqual(shapeOf(door));
      // The disc: in the door once it is fitted, and it goes with the door.
      const disc = things.filter((t) => t.piece === 'disc');
      expect(disc.length, stateId).toBe(wanted === 'none' ? 0 : 1);
      if (disc.length) expect([disc[0].pose.p[0], disc[0].pose.p[1]], stateId).toEqual([centre[0], centre[1]]);
      // What a hand can do at the socket: fit it, then turn it, then nothing; each the scene's to report.
      const reach = reachAt(world, state).filter((r) => r.unit === UNIT && r.part === part);
      expect(reach.map((r) => `${r.verb} ${r.thing} ${r.by}`), stateId).toEqual(wanted === 'none' ? [`${fit.verb} ${fit.thing} scene`] : wanted === 'fitted' ? [`${turn.verb} ${turn.thing} scene`] : []);
    });
    expect([...seen].sort()).toEqual(['fitted', 'home', 'none']);
  });

  it('cuts the vines by the swings of the hand that holds the machete, and reports the cut once', () => {
    const { row } = cutRow(world, UNIT);
    const build = cutBuildOf(sources, UNIT);
    const start = stateIn(UNIT, tableBefore(row.id));
    const events: TickEvent[] = [];
    const almost = swing(start, UNIT, bladeHand(UNIT), build.swings - 1, events);
    expect(slotOf(almost).vines).toMatchObject({ cut: false, swings: build.swings - 1 });
    expect(actsIn(events)).toEqual([]);
    const cut = swing(almost, UNIT, bladeHand(UNIT), 3, events);
    expect(slotOf(cut).vines.cut).toBe(true);
    expect(actsIn(events)).toEqual([row.id]);
  });

  it('fits the disc when the hands that hold it let go of it at the socket, and reports the fit once and no act of the hands', () => {
    const start = stateIn(UNIT, tableBefore(fit.id));
    expect(slotOf(start).disc).toBe('none');
    const events: TickEvent[] = [];
    // Let go away from the socket: nothing is fitted.
    let away = tick(start, { ...stillInputs(world), grip: { main: true, other: true } }, events);
    away = tick(away, stillInputs(world), events);
    expect(slotOf(away).disc).toBe('none');
    // Held at the socket and not let go: nothing is fitted.
    let held = tick(start, atSocket(start, 0, true), events);
    held = tick(held, atSocket(held, 0, true), events);
    expect(slotOf(held).disc).toBe('none');
    expect(actsIn(events)).toEqual([]);
    let fitted = tick(held, atSocket(held, 0, false), events);
    for (let i = 0; i < 5; i++) fitted = tick(fitted, atSocket(fitted, 0, i % 2 === 0), events);
    expect(slotOf(fitted).disc).toBe('fitted');
    expect(fitted.walker.table.at).toBe(fit.to);
    expect(actsIn(events)).toEqual([fit.id]);
  });

  it('turns the disc home with both hands, reports the turn once, and rolls the door aside by the ticks of the slot', () => {
    const start = stateIn(UNIT, tableBefore(turn.id));
    expect(slotOf(start).disc).toBe('fitted');
    const events: TickEvent[] = [];
    // One hand turns nothing; both hands short of home turn it and do not lock it.
    expect(slotOf(turnDisc(start, 180, events, ['main'])).turnedDeg).toBe(0);
    const short = turnDisc(start, 60, events);
    expect(slotOf(short)).toMatchObject({ disc: 'fitted' });
    expect(Math.abs(slotOf(short).turnedDeg)).toBeCloseTo(60, 6);
    expect(actsIn(events)).toEqual([]);
    // On from where it stands, to home.
    let home = turnDisc(short, 60, events);
    expect(slotOf(home).disc).toBe('home');
    expect(home.walker.table.at).toBe(turn.to);
    expect(actsIn(events)).toEqual([turn.id]);
    // The door rolls: part of the way after part of its ticks, all the way after all, and the walker goes through.
    const total = rollTicks(world);
    const offsetOf = (state: WorldState) => movingOf(world, state).filter((m) => m.system === UNIT).flatMap((m) => m.moving.shapes).find((s) => s.id === part)!.shape.centre[0] - door.centre[0];
    const rolled = slotOf(home).rolledTicks;
    expect(offsetOf(home)).toBeCloseTo((travel[0] * rolled) / total, 9);
    for (let i = rolled; i < Math.floor(total / 2); i++) home = tick(home, stillInputs(world), events);
    expect(offsetOf(home)).toBeCloseTo((travel[0] * Math.floor(total / 2)) / total, 9);
    for (let i = 0; i < total; i++) home = tick(home, stillInputs(world), events);
    expect(offsetOf(home)).toBeCloseTo(travel[0], 9);
    expect(slotOf(home).rolledTicks).toBe(total);
    const path = pathOf(UNIT);
    expect(farFrom(walkTo(home, path[path.length - 1], { events }), path[path.length - 1])).toBeLessThan(0.06);
    expect(actsIn(events).filter((id) => id !== turn.id && !id.startsWith(turn.to))).toEqual([]);
  });

  it('draws the same frame from the same tick', () => {
    const run = () => {
      let state = swing(stateIn(UNIT, tableBefore(cutRow(world, UNIT).row.id)), UNIT, bladeHand(UNIT), cutBuildOf(sources, UNIT).swings);
      const frames = [JSON.stringify(drawn(UNIT, state))];
      for (let i = 0; i < fallTicks(world, UNIT) + 2; i++) frames.push(JSON.stringify(drawn(UNIT, (state = tick(state, stillInputs(world))))));
      state = turnDisc(stateIn(UNIT, tableBefore(turn.id)), 120, []);
      for (let i = 0; i < rollTicks(world) + 2; i++) frames.push(JSON.stringify(drawn(UNIT, (state = tick(state, stillInputs(world))))));
      return frames;
    };
    const a = run();
    expect(run()).toEqual(a);
    // The door is at another place at every tick of its rolling.
    expect(new Set(a).size).toBeGreaterThan(rollTicks(world));
    expect(a[a.length - 1]).toEqual(a[a.length - 2]);
  });
});
