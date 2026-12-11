// The way out past the logs (the deputy's notes n3863, n3872 and n3873 of Dec 10, 2026). In the escape the logs
// that still hung hung dead on the axis and the cut log lay on it, and a person at the desktop who only holds W
// from the hall door stood against the first of them until the rising water set him back, and then again
// (MEASURED by node, Dec 10, 2026: feet [0, 0, -7.402], still from about tick 479, set back at tick 2057). So in
// the escape the logs hang still, and the cut one lies, at the wall away from the last gap of the round door:
// the axis is free, and so is the lane on the gap's side, which the performer and the scripted walkers take
// (addendum 008, rule 12). W alone then comes to the round door on the axis, and with the view turned 5 degrees
// toward the gap he slides along the door and comes out to the forecourt. Before the escape nothing is changed.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import { topOf } from '../../walk/geometry.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, setBackPresets, stepState } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import * as gate from '../gate/system.ts';
import { thingOf } from '../area.ts';
import { areaOf, boundsOf, groundOf } from './blockout.ts';
import { logAt, logsOf, swingOf, UNIT, type LogRunSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, gatherSystems());
const seed = sources.config.seed;
const body = sources.config.walk.bodyWidthM;
const DEG_A_PX = desktopNumbersOf(world).mouseDegreesPerPixel;
const logs = logsOf(sources);
const swing = swingOf(sources);
const slotOf = (preset: string): LogRunSlot => makeState(world, seed, preset).slots[UNIT] as LogRunSlot;
const bounds = boundsOf(areaOf(sources, UNIT));
const inRun = (p: readonly number[]): boolean => p[0] >= bounds.min[0] && p[0] <= bounds.max[0] && p[2] >= bounds.min[2] && p[2] <= bounds.max[2];
/** The set-back points' presets: those that stand the walker in the log run on the way out (the logs dead), and those of the way in with a rope cut (the logs alive, one lying). */
const inTheRun = setBackPresets(world).map((x) => x.name).filter((name) => inRun(makeState(world, seed, name).walker.feet));
const wayOut = inTheRun.filter((name) => slotOf(name).dead);
const wayIn = setBackPresets(world).map((x) => x.name).filter((name) => !slotOf(name).dead && slotOf(name).down.length > 0);
/** The side of the last gap of the round door, across the corridor: below zero or above. */
const gapSide = Math.sign(gate.gapPoint(sources, 0)[0] - logs[0].solid.centre[0]);
const out = gate.shutRows(world).through.to;
const door = thingOf(sources, gate.UNIT, 'door');
/** The ticks of the walk from the hall door to the round door and out, with room to spare: the rising water of the room sets a standing walker back at tick 2057. */
const TICKS = 2000;

interface Went { at: string; feet: readonly number[]; setBacks: number; outAt: number | null; sideAt60: number }
/** A person at the desktop's own device, from the hall door in the escape: the mouse moved once by so many pixels, W held from the first tick, nothing else. */
function person(px: number): Went {
  const dev = new DesktopDevice(desktopNumbersOf(world));
  let state = makeState(world, seed, wayOut[0]);
  if (px !== 0) dev.mouseMove(px, 0);
  dev.key('KeyW', true);
  let setBacks = 0; let outAt: number | null = null; let sideAt60 = 0;
  for (let n = 0; n < TICKS; n++) {
    const got = stepState(world, state, dev.take());
    state = got.state;
    setBacks += got.events.filter((e) => e.kind === 'setBack').length;
    if (n === 60) sideAt60 = state.walker.feet[0];
    if (outAt === null && state.walker.table.at === out) outAt = state.tick;
  }
  return { at: state.walker.table.at, feet: state.walker.feet, setBacks, outAt, sideAt60 };
}

describe('the way out past the logs', () => {
  it('has a set-back point in the log run on the way out and on the way in, and a gap of the round door to one side', () => {
    expect(wayOut.length).toBeGreaterThan(0);
    expect(wayIn.length).toBeGreaterThan(0);
    expect(Math.abs(gapSide)).toBe(1);
  });

  it('in the escape hangs each log that still hangs still at the end of its swing away from the gap, and lays the cut log there on the floor; none swings, none gets the walker', () => {
    const floor = Math.max(...groundOf(sources, UNIT, []).floors.map((f) => topOf(f.shape)));
    for (const name of wayOut) {
      const slot = slotOf(name);
      expect(slot.down.length).toBeGreaterThan(0);
      expect(slot.down.length).toBeLessThan(logs.length);
      logs.forEach((log, i) => {
        for (const tick of [0, 11, 95]) {
          const at = logAt(slot, i, tick, world);
          expect(at.stands).toBe(slot.down.includes(i) ? 'down' : 'dead');
          expect(at.shape.centre[0]).toBeCloseTo(log.solid.centre[0] - gapSide * swing.widthM[i], 9);
          expect(at.shape.centre[2]).toBeCloseTo(log.solid.centre[2], 9);
          if (slot.down.includes(i)) expect(topOf(at.shape)).toBeCloseTo(floor + at.shape.size[1], 9);
        }
      });
    }
  });

  it('leaves the axis and the lane on the gap\'s side free in the escape: no log reaches nearer to the axis than half a body and a twentieth', () => {
    for (const name of wayOut) {
      logs.forEach((log, i) => {
        const at = logAt(slotOf(name), i, 0, world).shape;
        const nearFace = -gapSide * (at.centre[0] - log.solid.centre[0]) - at.size[0] / 2;
        expect(nearFace).toBeGreaterThanOrEqual(body / 2 + body / 20);
      });
    }
  });

  it('before the escape lays a cut log on the axis as it always did', () => {
    for (const name of wayIn) {
      const slot = slotOf(name);
      for (const i of slot.down) {
        const at = logAt(slot, i, 0, world);
        expect(at.stands).toBe('down');
        expect(at.shape.centre[0]).toBeCloseTo(logs[i].solid.centre[0], 9);
      }
    }
  });

  it('brings a person who only holds W from the hall door, the view untouched, past the three logs to the round door on the axis, never set back', () => {
    const went = person(0);
    expect(went.setBacks).toBe(0);
    expect(Math.abs(went.feet[0] - logs[0].solid.centre[0])).toBeLessThan(body / 20);
    // He stands at the door's inner face: his middle half a body from it, and no log between.
    const reach = (door.size?.[2] ?? 0) / 2 + body / 2;
    expect(gate.insideM(sources, went.feet)).toBeGreaterThanOrEqual(reach);
    expect(gate.insideM(sources, went.feet)).toBeLessThan(reach + body / 4);
  });

  it('brings him out to the forecourt when the view is turned 5 degrees toward the gap, never set back; turned 5 degrees away from it he does not come out: no gap is there', () => {
    const px = Math.round(5 / DEG_A_PX);
    const both = [person(px), person(-px)];
    const toward = both.find((x) => Math.sign(x.sideAt60 - logs[0].solid.centre[0]) === gapSide);
    const away = both.find((x) => Math.sign(x.sideAt60 - logs[0].solid.centre[0]) === -gapSide);
    expect(toward).toBeDefined();
    expect(away).toBeDefined();
    expect(toward!.setBacks).toBe(0);
    expect(toward!.outAt).not.toBeNull();
    expect(away!.outAt).toBeNull();
  });
});
