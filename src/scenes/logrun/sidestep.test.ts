// The dead logs on the way out, passed by a person's keys alone (the lead's ruling of Dec 10, 2026, 8:15 PM MT;
// the deputy's note n3877). Addendum 008, rule 12, stands word for word: the dead logs hang where the layout has
// them, on the axis, and are passed beside, on the side of the gap (x below 0). A person at the desktop who only
// holds W from the hall door comes to stand against the first of them (MEASURED by node, Dec 10, 2026: feet
// [0, 0, -7.402]). A log in the way is no stop if he can step aside. Here he does, by the desktop's own device
// and its keys, with no mouse: W to the log; the sidestep key to what stands at the gap's side; W along it past
// all three logs and on to the round door. Nothing sets him back on the way.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import type { WorldState } from '../../walk/contract.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, setBackPresets, stepState } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import * as gate from '../gate/system.ts';
import { thingOf } from '../area.ts';
import { areaOf, boundsOf } from './blockout.ts';
import { logAt, logsOf, UNIT, type LogRunSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, gatherSystems());
const seed = sources.config.seed;
const body = sources.config.walk.bodyWidthM;
const logs = logsOf(sources);
const axis = logs[0].solid.centre[0];
const bounds = boundsOf(areaOf(sources, UNIT));
const inRun = (p: readonly number[]): boolean => p[0] >= bounds.min[0] && p[0] <= bounds.max[0] && p[2] >= bounds.min[2] && p[2] <= bounds.max[2];
/** The set-back point that stands the walker in the log run on the way out, the logs dead: the hall door's. */
const hallDoor = setBackPresets(world).map((x) => x.name).find((name) => { const s = makeState(world, seed, name); return inRun(s.walker.feet) && (s.slots[UNIT] as LogRunSlot).dead; });
/** The side of the last gap of the round door, across the corridor: below zero. */
const gapSide = Math.sign(gate.gapPoint(sources, 0)[0] - axis);
const door = thingOf(sources, gate.UNIT, 'door');
/** A person lets a key go when he has not moved for half a second. */
const STILL = Math.round(0.5 / world.tickSeconds);
/** The most ticks one key is held: far more than any leg here takes. */
const MOST = 3000;

interface Person { state: WorldState; setBacks: number; ticks: number }
/** The person holds one key until he has stood still for half a second, and lets it go. Nothing else is touched: no mouse. */
function hold(p: Person, dev: DesktopDevice, key: string): void {
  dev.key(key, true);
  let still = 0;
  for (let n = 0; n < MOST && still < STILL; n++) {
    const was = p.state.walker.feet;
    const got = stepState(world, p.state, dev.take());
    p.state = got.state; p.ticks += 1;
    p.setBacks += got.events.filter((e) => e.kind === 'setBack').length;
    const now = p.state.walker.feet;
    still = Math.hypot(now[0] - was[0], now[2] - was[2]) < 1e-9 ? still + 1 : 0;
  }
  dev.key(key, false);
}
const start = (): { p: Person; dev: DesktopDevice } => ({ p: { state: makeState(world, seed, hallDoor!), setBacks: 0, ticks: 0 }, dev: new DesktopDevice(desktopNumbersOf(world)) });
/** The key that steps him toward the gap's side as he faces out: found by pressing each for a few ticks at the log. */
function sideKey(): string | undefined {
  return ['KeyA', 'KeyD'].find((key) => {
    const { p, dev } = start();
    hold(p, dev, 'KeyW');
    dev.key(key, true);
    for (let n = 0; n < 10; n++) p.state = stepState(world, p.state, dev.take()).state;
    return Math.sign(p.state.walker.feet[0] - axis) === gapSide;
  });
}
/** The logs as they stand in the escape, seen from above: the near and far ends of the three together, and their face on the gap's side. */
const hung = logs.map((_, i) => logAt(makeState(world, seed, hallDoor!).slots[UNIT] as LogRunSlot, i, 0, world).shape);
const nearEnd = Math.max(...hung.map((x) => x.centre[2] + x.size[2] / 2));
const farEnd = Math.min(...hung.map((x) => x.centre[2] - x.size[2] / 2));
const at = (p: Person): string => `[${p.state.walker.feet.map((v) => v.toFixed(3)).join(', ')}] in ${p.state.walker.table.at} at tick ${p.ticks}, ${p.setBacks} set-backs`;

describe('the dead logs on the way out, by a person\'s keys alone', () => {
  it('stand where the layout has them, on the axis, in the escape', () => {
    expect(hallDoor).toBeDefined();
    expect(gapSide).toBe(-1);
    for (const [i, shape] of hung.entries()) expect(shape.centre[0]).toBeCloseTo(logs[i].solid.centre[0], 9);
  });

  it('W to the log, the sidestep key to the gap\'s side, W along it past all three logs and on to the round door: never set back', () => {
    const key = sideKey();
    expect(key).toBeDefined();
    const { p, dev } = start();
    // W: he comes to stand against the first log, on the axis.
    hold(p, dev, 'KeyW');
    const atLog = at(p);
    expect(Math.abs(p.state.walker.feet[0] - axis), atLog).toBeLessThan(body / 20);
    expect(p.state.walker.feet[2], atLog).toBeLessThan(farEnd);
    expect(p.state.walker.feet[2], atLog).toBeGreaterThan(farEnd - body);
    // The sidestep key: he goes to the gap's side until something stops him, clear of the logs' faces.
    hold(p, dev, key!);
    const aside = at(p);
    const faceOnGapSide = Math.max(...hung.map((x) => gapSide * (x.centre[0] - axis) + x.size[0] / 2));
    expect(gapSide * (p.state.walker.feet[0] - axis), aside).toBeGreaterThanOrEqual(faceOnGapSide + body / 2);
    // W: along it, past all three logs, to the door's inner face.
    hold(p, dev, 'KeyW');
    const atDoor = at(p);
    console.log(`SIDESTEP ${key}: at the log ${atLog}; aside ${aside}; then W: ${atDoor}`);
    expect(p.state.walker.feet[2], atDoor).toBeGreaterThan(nearEnd);
    const reach = (door.size?.[2] ?? 0) / 2 + body / 2;
    expect(gate.insideM(sources, p.state.walker.feet), atDoor).toBeLessThan(reach + body / 4);
    expect(gapSide * (p.state.walker.feet[0] - axis), atDoor).toBeGreaterThan(0);
    expect(p.setBacks, atDoor).toBe(0);
  });

  it('and from the door the same two keys bring him out: the sidestep key along the door to the gap, W through it to the forecourt', () => {
    const key = sideKey()!;
    const { p, dev } = start();
    for (const k of ['KeyW', key, 'KeyW', key, 'KeyW']) hold(p, dev, k);
    console.log(`SIDESTEP ON ${key}: ${at(p)}`);
    expect(p.setBacks, at(p)).toBe(0);
    expect(gate.insideM(sources, p.state.walker.feet), at(p)).toBeLessThan(0);
    expect(gate.shutRows(world).shut.has(p.state.walker.table.at), at(p)).toBe(true);
  });
});
