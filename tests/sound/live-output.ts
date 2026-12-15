// A made-up sound output for the tests of the live voice (src/sound/live.ts): it makes no sound and only writes down
// what is asked of it. It refuses what no layer may ask of a real one: a sound started twice, and a set or an end of
// a sound that does not sound. No test file: ./live.test.ts and ../apart-sound/live-whole.test.ts use it.
import { expect } from 'vitest';
import type { SoundOutput } from '../../src/sound/live.ts';
import type { Ask, RoomAsk } from '../../src/sound/voice.ts';

export interface Call { what: 'start' | 'set' | 'end' | 'room'; id?: string; ask?: Ask; room?: RoomAsk | null }

export class Written implements SoundOutput {
  /** Every call, in its order. */
  readonly calls: Call[] = [];
  /** What sounds now, as it was last asked: by name. */
  readonly sounding = new Map<string, Ask>();
  roomNow: RoomAsk | null = null;
  /** The most sounds that have sounded at once. */
  most = 0;
  /** The sounds started since they were last held to the sums (heldTo, below). */
  readonly fresh = new Set<string>();

  start(id: string, ask: Ask): void {
    if (this.sounding.has(id)) throw new Error(`the sound ${id} is started twice`);
    this.sounding.set(id, ask);
    this.most = Math.max(this.most, this.sounding.size);
    this.fresh.add(id);
    this.calls.push({ what: 'start', id, ask });
  }

  set(id: string, ask: Ask): void {
    if (!this.sounding.has(id)) throw new Error(`the sound ${id} is set and does not sound`);
    this.sounding.set(id, ask);
    this.calls.push({ what: 'set', id, ask });
  }

  end(id: string): void {
    if (!this.sounding.delete(id)) throw new Error(`the sound ${id} is ended and does not sound`);
    this.calls.push({ what: 'end', id });
  }

  room(room: RoomAsk | null): void {
    this.roomNow = room;
    this.calls.push({ what: 'room', room });
  }
}

/**
 * What the output holds after a tick is what the sums give for it: the same sounds by name, each with the same cue,
 * file, speed, level, two sides, place and muffle, and the same room. Where a sound stands in its file is told at
 * its start alone: a sound that began at this tick stands where the sums say; one that goes on is not told again.
 */
export function heldTo(out: Written, asks: readonly Ask[], room: RoomAsk | null, where: string): void {
  expect([...out.sounding.keys()].sort(), where).toEqual(asks.map((a) => a.id).sort());
  for (const ask of asks) {
    const { offsetSeconds: stands, ...held } = out.sounding.get(ask.id)!;
    const { offsetSeconds: due, ...asked } = ask;
    expect(held, `${where} ${ask.id}`).toEqual(asked);
    if (out.fresh.has(ask.id)) expect(stands, `${where} ${ask.id}`).toBe(due);
  }
  out.fresh.clear();
  expect(out.roomNow, where).toEqual(room);
}

/**
 * The highest sum at one tick of the gains of all sounds asked at once, a side, every source taken at full scale
 * (the lead's ruling SB-12 of Dec 14, 2026, row 6). The gains are those the sums ask at each ear, the live trim in
 * them, added as they stand: what the device's end would come to if every source stood at full scale and all rose
 * together. That is the plain sum. Beside it the power sum: the root of the sum of the squares of the same gains,
 * what sources unlike each other come to on the mean (the lead's ruling SB-14 of Dec 14, 2026, point 9). Both are
 * measures. `ceiling` is the factor the limiter holds the device's end under; with none handed in, full scale.
 */
export class HighestSum {
  highest: { sum: number; side: 'left' | 'right'; tick: number; unit: string; sounds: number } | null = null;
  highestPower: { sum: number; side: 'left' | 'right'; tick: number; unit: string; sounds: number } | null = null;
  /** Ticks at which the plain sum of a side stands over full scale. */
  over = 0;
  /** Ticks at which the plain sum of a side stands over the ceiling: where the limiter may work, by the plain bound. */
  overCeiling = 0;
  /** Ticks at which the power sum of a side stands over the ceiling. */
  powerOverCeiling = 0;
  ticks = 0;

  constructor(readonly ceiling = 1) {}

  add(tick: number, unit: string, asks: readonly Ask[]): void {
    this.ticks += 1;
    const sides = { left: asks.reduce((sum, ask) => sum + ask.gainLeft, 0), right: asks.reduce((sum, ask) => sum + ask.gainRight, 0) };
    const powers = { left: Math.sqrt(asks.reduce((sum, ask) => sum + ask.gainLeft ** 2, 0)), right: Math.sqrt(asks.reduce((sum, ask) => sum + ask.gainRight ** 2, 0)) };
    if (sides.left > 1 || sides.right > 1) this.over += 1;
    if (sides.left > this.ceiling || sides.right > this.ceiling) this.overCeiling += 1;
    if (powers.left > this.ceiling || powers.right > this.ceiling) this.powerOverCeiling += 1;
    for (const side of ['left', 'right'] as const) {
      if (this.highest === null || sides[side] > this.highest.sum) this.highest = { sum: sides[side], side, tick, unit, sounds: asks.length };
      if (this.highestPower === null || powers[side] > this.highestPower.sum) this.highestPower = { sum: powers[side], side, tick, unit, sounds: asks.length };
    }
  }

  /** The measure in words, for the print. */
  row(take: string): string {
    const h = this.highest;
    const p = this.highestPower;
    if (h === null || p === null) return `THE HIGHEST SUM, ${take}: no tick was handed`;
    const db = (factor: number): string => (20 * Math.log10(factor)).toFixed(2);
    return [
      `THE HIGHEST SUM, ${take}: ${db(h.sum)} dB against full scale (a sum of gains of ${h.sum.toFixed(4)}) at the ${h.side} ear, at tick ${h.tick} in the unit ${h.unit}, of ${h.sounds} sounds asked at once; ticks at which a side's sum stands over full scale: ${this.over} of ${this.ticks}`,
      `  the power sum, highest: ${(20 * Math.log10(p.sum)).toFixed(4)} dB against full scale (${p.sum.toFixed(4)}) at the ${p.side} ear, at tick ${p.tick} in the unit ${p.unit}, of ${p.sounds} sounds`,
      `  the ceiling: ${(20 * Math.log10(this.ceiling)).toFixed(2)} dB; ticks at which a side's plain sum stands over it: ${this.overCeiling} of ${this.ticks}; ticks at which a side's power sum stands over it: ${this.powerOverCeiling}`,
    ].join('\n');
  }
}
