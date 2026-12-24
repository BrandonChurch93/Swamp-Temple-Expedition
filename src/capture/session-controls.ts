// The buttons of a headset's session, as the page reads what the device counted of them (./headset.ts; the lead's
// rulings SS-10 and SS-12 of Dec 14, 2026): when a press of the rest's button holds the walk or lets it go, and for
// how long the line stands that names the way of turning. This file holds only those rules: it reads no device,
// no clock and no state and draws nothing, so it runs in node as it runs on the page (./interface.ts reads the
// device at each frame of the session and hands the rules what it found). The words stand in ./ending.ts, beside
// the session's other words.
import { SESSION_SETTLE_WORDS, sessionTurnWords } from './ending.ts';
import { liftFor, type HeadsetDevice } from './headset.ts';

/** Only a return needs the reminder. No height or lift carries over from the previous wearer. */
export class ReachCue {
  private visited = false;
  private state: 'off' | 'waiting' | 'low' = 'off';

  constructor(private readonly eyesM: number, private readonly marginM: number) {}

  entered(): void {
    this.state = this.visited ? 'waiting' : 'off';
    this.visited = true;
  }

  clear(): void { this.state = 'off'; }
  get watching(): boolean { return this.state !== 'off'; }

  tracked(headM: number | undefined, lift: HeadsetDevice['lift']): void {
    if (!this.watching || headM === undefined) return;
    // head() includes the lift but not the button's lowering. A high initial sample rules out a lift.
    if (lift.toM === null && liftFor(headM - lift.nowM, this.eyesM, this.marginM) === 0) return this.clear();
    this.state = 'low';
  }

  shown(lift: HeadsetDevice['lift']): string | null {
    if (lift.rests || (lift.toM !== null && lift.toM <= lift.nowM)) this.clear();
    return this.state === 'low' ? SESSION_SETTLE_WORDS : null;
  }
}

/**
 * Whether a press of the rest's button does anything, by the rule of the flat page's key (./pause.ts as
 * ./interface.ts reads it): on the visitor's own walk alone (live), never under a take that autopilot plays, and
 * not at the walk's end, where the walk stands already; a walk that is held is always let go by it.
 */
export function restPressed(o: { live: boolean; underTake: boolean; hasRun: boolean; held: boolean; ended: boolean }): boolean {
  if (!o.live || o.underTake || !o.hasRun) return false;
  return o.held || !o.ended;
}

/** A resume is read at the end of the interval. None of that interval belongs to the moving walk. */
export function walkFrameSeconds(seconds: number, resumed: boolean): number {
  return resumed ? 0 : seconds;
}

/** The line that names the way of turning: it stands from a change of the turn through a count of the walk's ticks, and a new change starts the count again. */
export class TurnLine {
  private left = 0;
  private words: string | null = null;
  private readonly ticks: number;

  /** `ticks`: how long the line stands, in ticks (engine.headsetTurnLineSeconds at the clock's ticks). */
  constructor(ticks: number) {
    if (!Number.isInteger(ticks) || ticks < 1) throw new Error(`engine.headsetTurnLineSeconds gives ${String(ticks)} ticks: a whole number of ticks, 1 or more.`);
    this.ticks = ticks;
  }

  /** The turn was changed, to smooth or to the snap: the line says so from now, for the whole count. */
  changed(smooth: boolean): void {
    this.words = sessionTurnWords(smooth);
    this.left = this.ticks;
  }

  /** After a tick of the walk: one tick less of the line; at none, no line. */
  after(): void {
    if (this.left > 0) this.left -= 1;
    if (this.left === 0) this.words = null;
  }

  /** The line shows no more. */
  clear(): void {
    this.left = 0;
    this.words = null;
  }

  /** What the line says now; null where none stands. */
  get shown(): string | null {
    return this.words;
  }
}
