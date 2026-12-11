// The fixed clock (kit/05-ARCHITECTURE.md, Determinism). The world steps clock.tickHz times a second,
// always by the same length. This is not the quality clock (kit/CLOCK.json).
// It never reads a wall clock: in live use the caller hands it the seconds that passed;
// in capture time is the frame index over clock.captureFps; in a test the test steps it.

export interface ClockNumbers {
  tickHz: number;
  physicsSubsteps: number;
  captureFps: number;
  maxCatchUpTicks: number;
}

export type TickListener = (tick: number, clock: FixedClock) => void;

export class FixedClock {
  readonly tickHz: number;
  readonly physicsSubsteps: number;
  readonly captureFps: number;
  readonly maxCatchUpTicks: number;
  /** Ticks in one captured frame. A whole number: the config check guarantees it. */
  readonly ticksPerFrame: number;
  private current = 0;
  private carry = 0;
  private following = true;
  private listeners: TickListener[] = [];

  constructor(n: ClockNumbers) {
    for (const [k, v] of Object.entries(n)) {
      if (!Number.isInteger(v) || v <= 0) throw new Error(`clock.${k} must be a whole number above 0, got ${String(v)}.`);
    }
    if (n.tickHz % n.captureFps !== 0) {
      throw new Error(`clock.captureFps (${n.captureFps}) does not divide clock.tickHz (${n.tickHz}) evenly.`);
    }
    this.tickHz = n.tickHz;
    this.physicsSubsteps = n.physicsSubsteps;
    this.captureFps = n.captureFps;
    this.maxCatchUpTicks = n.maxCatchUpTicks;
    this.ticksPerFrame = n.tickHz / n.captureFps;
  }

  /** The tick the world is at. */
  get tick(): number {
    return this.current;
  }

  /** The world's time in seconds: the tick over the tick rate. */
  get seconds(): number {
    return this.current / this.tickHz;
  }

  get tickSeconds(): number {
    return 1 / this.tickHz;
  }

  get substepSeconds(): number {
    return 1 / (this.tickHz * this.physicsSubsteps);
  }

  /** True while the clock follows real time (live). step() and seek() stop that. */
  get followsRealTime(): boolean {
    return this.following;
  }

  /** Called once for each tick stepped, in order, with the new tick number. */
  onTick(listener: TickListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private advance(ticks: number): void {
    for (let i = 0; i < ticks; i += 1) {
      this.current += 1;
      for (const l of this.listeners) l(this.current, this);
    }
  }

  /** For tests and capture: the clock stops following real time and is stepped that many ticks. */
  step(ticks: number): number {
    if (!Number.isInteger(ticks) || ticks < 0) throw new Error(`step(ticks) takes a whole number of ticks, 0 or more; got ${String(ticks)}.`);
    this.following = false;
    this.carry = 0;
    this.advance(ticks);
    return this.current;
  }

  /** The tick of a captured frame: the frame index times the ticks in a frame. */
  tickOfFrame(index: number): number {
    if (!Number.isInteger(index) || index < 0) throw new Error(`A frame index is a whole number, 0 or more; got ${String(index)}.`);
    return index * this.ticksPerFrame;
  }

  /**
   * Live use: real seconds have passed (handed in by the caller, never read here).
   * Runs whole ticks only, at most maxCatchUpTicks for one drawn frame, so a slow machine
   * runs slow and never skips or spirals. Returns the ticks run.
   * `most` takes the place of maxCatchUpTicks for this frame: a page's proof alone hands it in
   * (src/capture/catch-up.ts); everything else follows with the clock's own.
   */
  follow(elapsedSeconds: number, most: number = this.maxCatchUpTicks): number {
    if (!Number.isInteger(most) || most < 1) throw new Error(`The most ticks of a drawn frame is a whole number, 1 or more; got ${String(most)}.`);
    if (!this.following) return 0;
    if (!(elapsedSeconds > 0)) return 0;
    this.carry += elapsedSeconds * this.tickHz;
    let due = Math.floor(this.carry);
    this.carry -= due;
    if (due > most) {
      due = most;
      this.carry = 0;
    }
    this.advance(due);
    return due;
  }

  /** Back to following real time (live and autopilot), from the tick it is at. */
  resume(): void {
    this.following = true;
    this.carry = 0;
  }

  /** Puts the clock at tick 0 without calling listeners: a new take or a reload. */
  reset(): void {
    this.current = 0;
    this.carry = 0;
  }
}
