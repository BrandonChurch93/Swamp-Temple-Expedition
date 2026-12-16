// The tests of the wait for a settled hand (./performer.ts, Performer.settled): its two numbers are keys of
// performer.build (addendum 005, rule 23), read by the performer and by no step of a route. Held here: each key has
// its unit, its reason and its note; a hand counts as settled at the first tick at which its move has ended and its
// speed is under handSettledUnderMps, sooner with a looser speed and later with a tighter one; where a step names no
// time the wait ends at handSettledMostSeconds whether the hand rests or not; a time the step names rules over the
// key, and the speed holds beside it; a key that is missing, is no number or is not over 0 stops the build by name;
// and the stone take, which waits through these keys, is the same take with the keys as they stand, stops by name
// where the time is too short, and is another take where the speed is looser. No command is started and no file is
// written: every play is a call in this process.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { HandName, World } from '../walk/contract.ts';
import { buildOf } from './numbers.ts';
import { worldOf } from './perform-node.ts';
import { Performer } from './performer.ts';
import { Missed } from './route.ts';
import { perform } from './take.ts';

const root = resolve(import.meta.dirname, '..', '..');
const world = worldOf(root);
const n = buildOf(world);
const seed: number = world.sources.config.seed;
const KEYS = ['handSettledMostSeconds', 'handSettledUnderMps'] as const;
const HAND_NAMES: readonly HandName[] = ['main', 'other'];
/** Still ground: the boards the stone take starts from. At the first preset the boat's ride carries his hands, and no hand rests there. */
const STILL: string = n.stoneTakePreset;
/** What he does before the reach of a test: he stands for this long, in seconds. */
const STAND_SECONDS = 0.5;
/** The reach of a test: the hand goes this far straight up from where it is, in metres. */
const RISE_M = 0.3;
/** A reach that outlasts every wait of these tests, in seconds: the hand is on its way throughout. */
const LONG_REACH_SECONDS = 30;
/** A speed no hand has, in metres per second: under it a hand is settled as soon as its move has ended. */
const ANY_SPEED_MPS = 1e6;
/** No watching by ticks goes on beyond this count. */
const MOST_TICKS = 3600;

/** The world with other keys of performer.build: a key given as undefined is left out. Nothing of the tree is changed. */
function withBuild(change: Record<string, unknown>): World {
  const config = world.sources.config as unknown as { performer: { build: Record<string, unknown> } };
  const build: Record<string, unknown> = { ...config.performer.build, ...change };
  for (const key of Object.keys(change)) if (change[key] === undefined) delete build[key];
  return { ...world, sources: { ...world.sources, config: { ...config, performer: { ...config.performer, build } } } } as unknown as World;
}

/** A performer on still ground whose hand has just set out on a reach: one of its own time, which ends soon, or one of `seconds`. */
function reaching(of: World, hand: HandName, seconds?: number): Performer {
  const p = new Performer(of, seed, STILL);
  p.wait(STAND_SECONDS);
  const at = p.handAt(hand);
  p.reach(hand, [at[0], at[1] + RISE_M, at[2]], seconds === undefined ? {} : { seconds });
  return p;
}

/**
 * The same reach watched tick by tick, by the performer's own ticks and with no wait of his: the ticks from the
 * setting out to the end of the hand's move, and to the first tick at which the move has ended and the hand is slower
 * than `under`.
 */
function watched(of: World, hand: HandName, under: number): { freed: number; rested: number } {
  const p = reaching(of, hand);
  const from = p.state.tick;
  let freed = -1;
  for (let i = 0; i < MOST_TICKS; i++) {
    if (!p.handBusy(hand)) {
      if (freed < 0) freed = p.state.tick - from;
      if (p.handSpeed(hand) < under) return { freed, rested: p.state.tick - from };
    }
    p.tick();
  }
  throw new Error(`the ${hand} hand was not under ${under} m/s within ${MOST_TICKS} ticks`);
}

/** The wait as the performer runs it: whether the hand settled, and the ticks it took. */
function waited(p: Performer, hand: HandName, seconds?: number): { held: boolean; ticks: number } {
  const from = p.state.tick;
  const held = seconds === undefined ? p.settled(hand) : p.settled(hand, seconds);
  return { held, ticks: p.state.tick - from };
}

describe('the wait for a settled hand: its two numbers are keys of performer.build', () => {
  it('each key stands in config/showcase.json with its unit, its reason and its note of rule 23, and the performer reads it', () => {
    const build = (JSON.parse(readFileSync(resolve(root, 'config', 'showcase.json'), 'utf8')) as { performer: { build: Record<string, unknown> } }).performer.build;
    const units: Record<(typeof KEYS)[number], string> = { handSettledMostSeconds: 'in seconds', handSettledUnderMps: 'in metres per second' };
    for (const key of KEYS) {
      expect(key.startsWith('stone')).toBe(false);
      expect(typeof build[key]).toBe('number');
      expect(build[key] as number).toBeGreaterThan(0);
      expect(n[key]).toBe(build[key]);
      const note = String(build[`${key}Note`] ?? '');
      expect(note).toContain(units[key]);
      expect(note).toContain(': ');
      expect(note).toContain("The build's starting number");
      expect(note).toContain('addendum 005, rule 23');
      expect(note).toContain('free to tune');
    }
  });

  it('a hand is settled at the first tick at which its move has ended and its speed is under handSettledUnderMps: sooner with a looser speed, later with a tighter one', () => {
    for (const hand of HAND_NAMES) {
      const speeds = { loose: ANY_SPEED_MPS, asItStands: n.handSettledUnderMps, tight: n.handSettledUnderMps / 100 };
      const took: Record<string, number> = {};
      let freed = -1;
      for (const [name, under] of Object.entries(speeds)) {
        const of = withBuild({ handSettledUnderMps: under });
        const p = reaching(of, hand);
        const wait = waited(p, hand);
        expect(wait.held).toBe(true);
        expect(p.handBusy(hand)).toBe(false);
        expect(p.handSpeed(hand)).toBeLessThan(under);
        const seen = watched(of, hand, under);
        expect(wait.ticks).toBe(seen.rested);
        took[name] = wait.ticks;
        freed = seen.freed;
      }
      // Under a speed no hand has, the wait ends at the tick the move ends; at that tick the hand is still faster
      // than the key as it stands, and it is slower than a hundredth of the key only later.
      expect(took.loose).toBe(freed);
      expect(took.loose).toBeLessThan(took.asItStands);
      expect(took.asItStands).toBeLessThan(took.tight);
      expect(took.tight).toBeLessThan(Math.round(n.handSettledMostSeconds / world.tickSeconds));
    }
  });

  it('where the step names no time the wait ends at handSettledMostSeconds, whether the hand rests or not', () => {
    for (const hand of HAND_NAMES) {
      const counts: number[] = [];
      for (const most of [n.handSettledMostSeconds, n.handSettledMostSeconds / 3, n.handSettledMostSeconds / 12]) {
        const p = reaching(withBuild({ handSettledMostSeconds: most }), hand, LONG_REACH_SECONDS);
        const wait = waited(p, hand);
        expect(wait.held).toBe(false);
        expect(p.handBusy(hand)).toBe(true);
        expect(wait.ticks).toBe(Math.round(most / p.dt));
        counts.push(wait.ticks);
      }
      expect(counts[0]).toBeGreaterThan(counts[1]);
      expect(counts[1]).toBeGreaterThan(counts[2]);
      expect(counts[2]).toBeGreaterThan(0);

      // A reach of its own time: settled within the key as it stands, and not within half the time it takes to settle.
      const asItStands = waited(reaching(world, hand), hand);
      expect(asItStands.held).toBe(true);
      const short = (asItStands.ticks * world.tickSeconds) / 2;
      const cut = waited(reaching(withBuild({ handSettledMostSeconds: short }), hand), hand);
      expect(cut.held).toBe(false);
      expect(cut.ticks).toBe(Math.round(short / world.tickSeconds));
      expect(cut.ticks).toBeLessThan(asItStands.ticks);
    }
  });

  it('a time the step names rules over handSettledMostSeconds, and handSettledUnderMps holds beside it', () => {
    for (const hand of HAND_NAMES) {
      const asItStands = waited(reaching(world, hand), hand);
      const named = 2 * asItStands.ticks * world.tickSeconds;
      for (const most of [n.handSettledMostSeconds, n.handSettledMostSeconds / 3, world.tickSeconds]) {
        const of = withBuild({ handSettledMostSeconds: most });
        // A hand on its way: the wait is the named time to the tick, twice over, whatever the key says.
        const p = reaching(of, hand, LONG_REACH_SECONDS);
        for (const seconds of [named, named / 4]) {
          const wait = waited(p, hand, seconds);
          expect(wait.held).toBe(false);
          expect(wait.ticks).toBe(Math.round(seconds / p.dt));
        }
        // A reach of its own time under a named time long enough: settled at the tick of the key's own wait as it stands.
        const quick = waited(reaching(of, hand), hand, named);
        expect(quick.held).toBe(true);
        expect(quick.ticks).toBe(asItStands.ticks);
      }
      // The speed is the key's under a named time too.
      const loose = withBuild({ handSettledUnderMps: ANY_SPEED_MPS });
      const sooner = waited(reaching(loose, hand), hand, named);
      expect(sooner.held).toBe(true);
      expect(sooner.ticks).toBe(watched(loose, hand, ANY_SPEED_MPS).freed);
      expect(sooner.ticks).toBeLessThan(asItStands.ticks);
    }
  });
});

describe('the wait for a settled hand: a key that is missing or bad stops the build by name', () => {
  it('a key that is missing or is no number is named', () => {
    for (const key of KEYS) {
      for (const bad of [undefined, null, '6', [6], true, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
        expect(() => buildOf(withBuild({ [key]: bad })), `${key}: ${String(bad)}`).toThrow(`The performer: performer.build.${key} is no number.`);
      }
    }
  });

  it('a key that is not over 0 is named with what it holds', () => {
    for (const key of KEYS) {
      for (const bad of [0, -0.08, -6]) {
        expect(() => buildOf(withBuild({ [key]: bad })), `${key}: ${bad}`).toThrow(`The performer: performer.build.${key} (${String(bad)}) is not over 0.`);
      }
      expect(buildOf(withBuild({ [key]: n[key] * 2 }))[key]).toBe(n[key] * 2);
    }
  });

  it('no performer is made and no take is played on such a config', () => {
    for (const key of KEYS) {
      expect(() => new Performer(withBuild({ [key]: 0 }), seed, STILL)).toThrow(`performer.build.${key} (0) is not over 0.`);
      for (const take of [n.landingTake, n.wholeTake, n.stoneTake]) expect(() => perform(withBuild({ [key]: undefined }), take, seed)).toThrow(`performer.build.${key} is no number.`);
    }
  });
});

describe('the wait for a settled hand: the stone take waits through the keys', () => {
  const bytes = (of: World): string => JSON.stringify(perform(of, n.stoneTake, seed).performer.inputs);

  it('the take is the same, byte for byte, with the keys as they stand written again, and with a longest time ten times as long: the time is a limit and no timing', () => {
    const asItStands = bytes(world);
    expect(bytes(withBuild({ handSettledMostSeconds: n.handSettledMostSeconds, handSettledUnderMps: n.handSettledUnderMps }))).toBe(asItStands);
    expect(bytes(withBuild({ handSettledMostSeconds: n.handSettledMostSeconds * 10 }))).toBe(asItStands);
  });

  it('a longest time too short for a hand to settle stops the take by name, and a looser speed gives another, shorter take', () => {
    const tooShort = withBuild({ handSettledMostSeconds: world.tickSeconds });
    expect(() => perform(tooShort, n.stoneTake, seed)).toThrow(Missed);
    expect(() => perform(tooShort, n.stoneTake, seed)).toThrow(/the stone take: the (main|other) hand did not settle/);
    const asItStands = perform(world, n.stoneTake, seed).performer.inputs;
    const loose = perform(withBuild({ handSettledUnderMps: ANY_SPEED_MPS }), n.stoneTake, seed).performer.inputs;
    expect(loose.length).toBeLessThan(asItStands.length);
    expect(JSON.stringify(loose)).not.toBe(JSON.stringify(asItStands));
  });
});
