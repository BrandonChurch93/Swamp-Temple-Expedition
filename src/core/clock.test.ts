import { describe, expect, it } from 'vitest';
import { FixedClock } from './clock.ts';
import { Stream } from './random.ts';

const numbers = { tickHz: 60, physicsSubsteps: 2, captureFps: 30, maxCatchUpTicks: 4 };

/** A small stepped world: its state at tick N depends on the seed and on the inputs given by tick number. */
function run(groups: number[], inputs: Map<number, number>): { tick: number; state: number[] } {
  const clock = new FixedClock(numbers);
  const random = new Stream(1936, 'clock-test');
  const state = [0, 0];
  clock.onTick((tick) => {
    const push = inputs.get(tick) ?? 0;
    state[1] += push + (random.next() - 0.5) * 0.01;
    state[0] += state[1] * clock.tickSeconds;
  });
  for (const g of groups) clock.step(g);
  return { tick: clock.tick, state };
}

describe('the fixed clock', () => {
  it('gives the same state at tick N whether the ticks ran one at a time or in groups', () => {
    const inputs = new Map([[3, 1], [40, -2], [41, 0.5], [119, 3]]);
    const single = run(new Array(120).fill(1), inputs);
    const grouped = run([7, 1, 50, 0, 2, 60], inputs);
    const once = run([120], inputs);
    expect(single.tick).toBe(120);
    expect(grouped).toEqual(single);
    expect(once).toEqual(single);
  });
  it('lands every captured frame on a whole tick', () => {
    const clock = new FixedClock(numbers);
    expect(clock.ticksPerFrame).toBe(2);
    expect(clock.tickOfFrame(45)).toBe(90);
    expect(() => new FixedClock({ ...numbers, tickHz: 50 })).toThrow(/does not divide/);
  });
  it('follows real time in whole ticks, and never more than maxCatchUpTicks for one drawn frame', () => {
    const clock = new FixedClock(numbers);
    expect(clock.follow(1 / 60)).toBe(1);
    expect(clock.follow(0.008)).toBe(0);
    expect(clock.follow(0.009)).toBe(1);
    expect(clock.follow(5)).toBe(4);
    expect(clock.tick).toBe(6);
    expect(clock.follow(1 / 60)).toBe(1);
  });
  it('stops following real time once it is stepped', () => {
    const clock = new FixedClock(numbers);
    clock.step(3);
    expect(clock.followsRealTime).toBe(false);
    expect(clock.follow(1)).toBe(0);
    expect(clock.tick).toBe(3);
    expect(clock.seconds).toBeCloseTo(0.05, 12);
    clock.resume();
    expect(clock.follow(1 / 60)).toBe(1);
  });
  it('refuses a step that is not a whole number of ticks', () => {
    const clock = new FixedClock(numbers);
    expect(() => clock.step(1.5)).toThrow();
    expect(() => clock.step(-1)).toThrow();
  });
});
