// The sound of a mechanism (kit/12-SOUND.md, 8. In the world): "A big move plays its start, then its moving loop for
// as long as the walker's hands keep it moving, then its stop." This file turns the stretches in which the hands
// kept a thing moving into the three parts with their times.
//
// It decides as the world can decide while it runs: that the hands have stopped is known only once they have been
// still for `stillSeconds`, so the stop plays then and not before. The same rule serves the live voice and the mix
// made afterwards from the event log, so the two give one soundtrack.
//
// Sums alone: nothing is played, no clock of the machine is read, no chance is drawn, and no number is held here.
// Times are the world's own (a tick times the length of a tick), handed in.

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** One stretch in which the hands kept the thing moving. */
export interface Moving { fromSeconds: number; toSeconds: number }
/** How long the files of the start and of the loop are. */
export interface MechanismLengths { startSeconds: number; loopSeconds: number }
/** How long the hands must be still before the stop plays, and how long two parts cross at a join. */
export interface MechanismNumbers { stillSeconds: number; joinSeconds: number }
export interface MechanismPlay {
  part: 'start' | 'loop' | 'stop';
  /** When the part begins. */
  seconds: number;
  /** For the loop: when it ends, its way out done. For the start and the stop: null, the file plays whole. */
  untilSeconds: number | null;
  /** How long it takes to come in and to go out, in seconds (0: at once). */
  inSeconds: number;
  outSeconds: number;
  /** For the loop: how many times the file comes round, the last one in part. */
  rounds: number | null;
}

/**
 * The parts of one mechanism's sound, in the order of their times. Stretches no further apart than `stillSeconds`
 * are one move: the hands were never still long enough to stop it. For each move: the start at its beginning, whole;
 * the loop from `joinSeconds` before the start's file ends, coming in over `joinSeconds`, until the stop, going out
 * over `joinSeconds` after it; the stop `stillSeconds` after the hands last moved it, whole. A move too short for
 * the start's file to end before its stop plays no loop, and its stop waits for the start's join.
 */
export function mechanismPlays(moves: readonly Moving[], lengths: MechanismLengths, numbers: MechanismNumbers): MechanismPlay[] {
  for (const name of ['startSeconds', 'loopSeconds'] as const) if (!finite(lengths[name]) || !(lengths[name] > 0)) throw new Error(`the mechanism: the length \`${name}\` is not handed in, or is not over 0`);
  for (const name of ['stillSeconds', 'joinSeconds'] as const) if (!finite(numbers[name]) || numbers[name] < 0) throw new Error(`the mechanism: the number \`${name}\` is not handed in, or is under 0`);
  if (numbers.joinSeconds > lengths.startSeconds || numbers.joinSeconds > lengths.loopSeconds) throw new Error('the mechanism: a join is no longer than the start\'s file or the loop\'s');
  let last = Number.NEGATIVE_INFINITY;
  const whole: Moving[] = [];
  moves.forEach((m, i) => {
    if (!finite(m.fromSeconds) || !finite(m.toSeconds) || m.fromSeconds < 0 || m.toSeconds < m.fromSeconds) throw new Error(`stretch ${i} is no stretch of time`);
    if (m.fromSeconds < last) throw new Error(`stretch ${i} begins before the stretch in front of it ends`);
    last = m.toSeconds;
    const before = whole[whole.length - 1];
    if (before && m.fromSeconds - before.toSeconds <= numbers.stillSeconds) before.toSeconds = m.toSeconds;
    else whole.push({ fromSeconds: m.fromSeconds, toSeconds: m.toSeconds });
  });
  const plays: MechanismPlay[] = [];
  for (const m of whole) {
    const loopFrom = m.fromSeconds + lengths.startSeconds - numbers.joinSeconds;
    const still = m.toSeconds + numbers.stillSeconds;
    plays.push({ part: 'start', seconds: m.fromSeconds, untilSeconds: null, inSeconds: 0, outSeconds: 0, rounds: null });
    if (loopFrom < still) {
      const until = still + numbers.joinSeconds;
      plays.push({ part: 'loop', seconds: loopFrom, untilSeconds: until, inSeconds: numbers.joinSeconds, outSeconds: numbers.joinSeconds, rounds: (until - loopFrom) / lengths.loopSeconds });
    }
    plays.push({ part: 'stop', seconds: Math.max(still, loopFrom), untilSeconds: null, inSeconds: 0, outSeconds: 0, rounds: null });
  }
  return plays;
}
