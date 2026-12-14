// The set-back in sound (kit/12-SOUND.md, 8. In the world): "A set-back's sound plays at the walker's head with the
// flash, the world's sound drops away, and the return brings it back." This file gives the two things that sentence
// asks: which cue plays at the head and when, and how far down the world's sound stands at any time.
//
// Sums alone: nothing is played, no clock of the machine is read, no chance is drawn, and no number is held here.
// Times are the world's own (a tick times the length of a tick), handed in. Which cue a cause plays is handed in as
// the config has it (`danger.causes`, `danger.returnCue`); a cause with no cue is refused, never given one by a guess.

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** One set-back of a take: when it happened, what caused it, and when the walker was brought back (null: not yet). */
export interface SetBack { atSeconds: number; cause: string; returnSeconds: number | null }
/** How the world's sound drops and comes back: how far down, how long the drop takes, how long the way back takes. */
export interface SetBackNumbers { dropDb: number; dropSeconds: number; returnSeconds: number }
/** A sound of a set-back: it plays at the walker's head and is not of the world's sound that drops. */
export interface SetBackPlay { seconds: number; cue: string; what: 'set-back' | 'return'; atHead: true }

function held(setBacks: readonly SetBack[]): void {
  setBacks.forEach((s, i) => {
    if (!finite(s.atSeconds) || s.atSeconds < 0) throw new Error(`set-back ${i}: its time is no time`);
    if (s.returnSeconds !== null && (!finite(s.returnSeconds) || s.returnSeconds < s.atSeconds)) throw new Error(`set-back ${i}: its return stands before it`);
  });
}

/** The cues of the set-backs, in the order of their times: the cause's cue at the set-back, the return's cue at the return. */
export function setBackPlays(setBacks: readonly SetBack[], cues: { causes: Readonly<Record<string, string>>; returnCue: string }): SetBackPlay[] {
  held(setBacks);
  if (typeof cues.returnCue !== 'string' || cues.returnCue === '') throw new Error('the cue of the return is not handed in');
  const plays: SetBackPlay[] = [];
  for (const s of setBacks) {
    const cue = Object.prototype.hasOwnProperty.call(cues.causes, s.cause) ? cues.causes[s.cause] : undefined;
    if (typeof cue !== 'string' || cue === '') throw new Error(`the cause ${JSON.stringify(s.cause)} has no cue handed in`);
    plays.push({ seconds: s.atSeconds, cue, what: 'set-back', atHead: true });
    if (s.returnSeconds !== null) plays.push({ seconds: s.returnSeconds, cue: cues.returnCue, what: 'return', atHead: true });
  }
  return plays.map((p, i) => ({ p, i })).sort((a, b) => a.p.seconds - b.p.seconds || a.i - b.i).map(({ p }) => p);
}

/**
 * How far down the world's sound stands at a time, in dB (0 or less). From a set-back it goes down in a straight
 * line of dB over `dropSeconds` to `dropDb` under, and stays; from its return it comes back in a straight line over
 * `returnSeconds`. A return that comes while it is still going down starts from where it stands. Where two
 * set-backs overlap, the lower of the two holds. The sounds of the set-back itself are not under this.
 */
export function worldDropDb(seconds: number, setBacks: readonly SetBack[], numbers: SetBackNumbers): number {
  for (const name of ['dropDb', 'dropSeconds', 'returnSeconds'] as const) if (!finite(numbers[name]) || numbers[name] < 0) throw new Error(`the set-back: the number \`${name}\` is not handed in, or is under 0`);
  if (!finite(seconds)) throw new Error('the time is no time');
  held(setBacks);
  const downAt = (s: SetBack, t: number): number => (numbers.dropSeconds === 0 ? numbers.dropDb : Math.min(1, (t - s.atSeconds) / numbers.dropSeconds) * numbers.dropDb);
  let lowest = 0;
  for (const s of setBacks) {
    if (seconds < s.atSeconds) continue;
    let down: number;
    if (s.returnSeconds === null || seconds < s.returnSeconds) down = downAt(s, seconds);
    else {
      const from = downAt(s, s.returnSeconds);
      down = numbers.returnSeconds === 0 ? 0 : from * (1 - Math.min(1, (seconds - s.returnSeconds) / numbers.returnSeconds));
    }
    lowest = Math.max(lowest, down);
  }
  return lowest === 0 ? 0 : -lowest;
}
