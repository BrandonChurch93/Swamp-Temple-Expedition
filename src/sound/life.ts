// The sounds of life (kit/12-SOUND.md, 8. In the world): "The sounds of group L play at seeded times and places,
// `mix.lifeGapSeconds` apart, where the thing could be, so no area plays the same minute twice. The seed makes the
// same walk sound the same every time." The config's note on the key: "lifeGapSeconds is the least and the most time
// between two sounds of life in one place, picked by seed."
//
// This file gives the times: for each place a thing could be, when it sounds and which of its cues, from the start
// of the take. Each place draws from a stream of its own under the one handed in, named by the place, so a place
// added or taken away moves no other place's times. The times are counted from 0 every time, so the plays of any
// stretch are the same whatever stretch is asked for.
//
// Sums alone: nothing is played, no clock of the machine is read, chance comes only from the seeded stream handed
// in (src/core/random.ts), and no number is held here: the gap is an argument. Where a thing could be is handed in;
// this file places nothing by itself.
import type { Stream } from '../core/random.ts';
import type { Vec3 } from '../walk/contract.ts';

/** A place a thing of life could be, with the cues of group L that could sound there. Its name is its own, never used twice. */
export interface LifePlace { name: string; p: Vec3; cues: readonly string[] }
/** The least and the most time between two sounds of life in one place (`mix.lifeGapSeconds`). */
export interface LifeGap { min: number; max: number }
export interface LifePlay {
  seconds: number;
  cue: string;
  place: string;
  p: Vec3;
  /** Its number among the plays of its place, from 0. */
  n: number;
  /** A stream of its own for this one play (its shift in pitch and level), so drawing it moves no time. */
  streamName: string;
}

/**
 * The plays of life from `fromSeconds` up to, not with, `toSeconds`, in the order of their times (two at one time:
 * in the order of the places handed in). In each place the first play comes one gap after 0, and each next one a
 * gap after the last; each gap is drawn by seed from the least to the most.
 */
export function lifePlays(stream: Stream, places: readonly LifePlace[], gap: LifeGap, fromSeconds: number, toSeconds: number): LifePlay[] {
  for (const name of ['min', 'max'] as const) if (typeof gap[name] !== 'number' || !Number.isFinite(gap[name])) throw new Error(`the gap of life: the number \`${name}\` is not handed in`);
  if (!(gap.min > 0) || gap.max < gap.min) throw new Error('the gap of life: its least is over 0 and its most is its least or more');
  if (![fromSeconds, toSeconds].every((v) => typeof v === 'number' && Number.isFinite(v)) || fromSeconds < 0 || toSeconds < fromSeconds) throw new Error('the stretch of time is no stretch');
  const names = new Set<string>();
  const plays: { play: LifePlay; order: number }[] = [];
  places.forEach((place, order) => {
    if (typeof place.name !== 'string' || place.name === '') throw new Error(`place ${order} has no name`);
    if (names.has(place.name)) throw new Error(`the place ${JSON.stringify(place.name)} is named twice`);
    names.add(place.name);
    if (place.cues.length === 0) throw new Error(`the place ${JSON.stringify(place.name)} has no cue`);
    const own = stream.fork(`life/${place.name}`);
    let seconds = 0;
    for (let n = 0; ; n += 1) {
      seconds += gap.min + own.next() * (gap.max - gap.min);
      const cue = place.cues[Math.min(place.cues.length - 1, Math.floor(own.next() * place.cues.length))];
      if (seconds >= toSeconds) break;
      if (seconds >= fromSeconds) plays.push({ play: { seconds, cue, place: place.name, p: place.p, n, streamName: `life/${place.name}/${n}` }, order });
    }
  });
  return plays.sort((a, b) => a.play.seconds - b.play.seconds || a.order - b.order).map(({ play }) => play);
}
