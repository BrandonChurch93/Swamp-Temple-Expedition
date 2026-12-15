// The sounds of life (kit/12-SOUND.md, 8. In the world): "The sounds of group L play at seeded times and places,
// `mix.lifeGapSeconds` apart, where the thing could be, so no area plays the same minute twice. The seed makes the
// same walk sound the same every time." The config's note on the key: "lifeGapSeconds is the least and the most time
// between two sounds of life in one place, picked by seed."
//
// This file gives the times: for each place a thing could be, when it sounds and which of its cues, from the start
// of the take. Each place draws from a stream of its own under the one handed in, named by the place, so a place
// added or taken away moves no other place's times. The times are counted from 0, so the plays of any stretch are
// the same whatever stretch is asked for, and in whatever order.
//
// The counting is not done again at every asking. The voice asks for the plays of one tick at each tick, with the
// one stream it holds: counted from 0 each time, the work of a tick would grow with the length of the walk. So for
// each stream handed in and each place under it, this file remembers how far the counting has come: the next play
// that no asking has passed yet, and the time of the last one that was passed. An asking that lies after that goes
// on from there; any other is counted from 0 again, and so is a place whose gap or cues are not the ones that were
// counted with. What is remembered changes no answer: tests/sound/life.test.ts holds every answer to the counting
// from 0. It is held by the stream object itself and goes when the stream goes.
//
// Sums alone: nothing is played, no clock of the machine is read, chance comes only from the seeded stream handed
// in (src/core/random.ts), and no number is held here: the gap is an argument. Where a thing could be is handed in;
// this file places nothing by itself.
import type { Stream } from '../core/random.ts';
import type { Vec3 } from '../walk/contract.ts';

/** A lot at which nothing sounds: a place's time comes and goes in silence (./life-places.ts: a cue the sound list calls rare). */
export const NO_SOUND = '';
/**
 * A place a thing of life could be, with the cues of group L that could sound there. Its name is its own, never
 * used twice. `cues` are its lots, each as likely as the next at each of its times: a cue named twice has two, and
 * NO_SOUND is a lot at which nothing sounds. `heardFrom`: the areas the walker may stand in for the place to sound
 * (the lead's ruling SB-40 of Dec 14, 2026, point 7 (b)); where it is left out the place sounds wherever he stands.
 * This file gives every time of a place with its lot; the voice leaves out what may not sound (./voice.ts).
 */
export interface LifePlace { name: string; p: Vec3; cues: readonly string[]; heardFrom?: readonly string[] }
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

/** How far the counting of one place under one stream has come, and what it was counted with. */
interface Reached {
  /** The place's own stream, drawn as far as the next play. */
  own: Stream;
  min: number;
  max: number;
  cues: readonly string[];
  /** The next play that no asking has passed: its number, its time and its cue. */
  n: number;
  seconds: number;
  cue: string;
  /** The time of the last play that was passed; null while none was. */
  passed: number | null;
}
/** For each stream handed in, by the object itself: its places by name. */
const reached = new WeakMap<Stream, Map<string, Reached>>();

/** The counting of a place, begun: its stream made and its first play drawn. */
function begun(stream: Stream, place: LifePlace, gap: LifeGap): Reached {
  const at: Reached = { own: stream.fork(`life/${place.name}`), min: gap.min, max: gap.max, cues: [...place.cues], n: -1, seconds: 0, cue: '', passed: null };
  next(at);
  return at;
}

/** The play after the next one: a gap further, with a cue drawn for it. The time is drawn first and the cue second, at every play. */
function next(at: Reached): void {
  at.passed = at.n < 0 ? null : at.seconds;
  at.n += 1;
  at.seconds += at.min + at.own.next() * (at.max - at.min);
  at.cue = at.cues[Math.min(at.cues.length - 1, Math.floor(at.own.next() * at.cues.length))];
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
    let ofStream = reached.get(stream);
    if (!ofStream) { ofStream = new Map(); reached.set(stream, ofStream); }
    let at = ofStream.get(place.name);
    // Counted from 0 again: a place not counted yet; one counted with another gap or other cues; and a stretch that
    // begins at or before a play that was passed already.
    const asCounted = at !== undefined && at.min === gap.min && at.max === gap.max && at.cues.length === place.cues.length && at.cues.every((cue, i) => cue === place.cues[i]);
    if (at === undefined || !asCounted || (at.passed !== null && at.passed >= fromSeconds)) {
      at = begun(stream, place, gap);
      ofStream.set(place.name, at);
    }
    for (; at.seconds < toSeconds; next(at)) {
      if (at.seconds >= fromSeconds) plays.push({ play: { seconds: at.seconds, cue: at.cue, place: place.name, p: place.p, n: at.n, streamName: `life/${place.name}/${at.n}` }, order });
    }
  });
  return plays.sort((a, b) => a.play.seconds - b.play.seconds || a.order - b.order).map(({ play }) => play);
}
