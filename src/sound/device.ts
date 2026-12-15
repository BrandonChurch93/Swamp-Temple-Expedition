// The device of the live voice: what makes sound in the page (./live.ts, SoundOutput). It makes what it is asked and
// nothing more: the gain of each side, the speed, where a sound stands in its file and what muffles it are the sums'
// (./voice.ts), and no level, side, distance or rule of the mix is worked out here. It holds no number of the mix.
//
// A sound is a slice of a pack (../capture/cue-sound.ts: several sounds in one file, with an index that names each
// sound's start and length). The pack is asked for once, when the first sound of it is asked, and is decoded once.
//
// HOW A SOUND IS MADE. One source of the pack's file, run from the slice's start at the speed asked; a loop runs
// round within its slice. After it, one filter that lets nothing through above the Hz asked (where nothing muffles
// it: above half the device's rate, which is all the device has). After that, two gains, one for each side, joined
// into the two channels of one joiner. A sound that goes on and is asked otherwise goes there over one tick of the
// walk, not at once; a sound that is ended goes to nothing over one tick and is then stopped. A sound's own
// beginning is not softened: it starts as it is asked.
//
// THE LIMITER STANDS AT THE END (the lead's ruling SB-14 of Dec 14, 2026; ./limiter.ts, in the page a sound worklet).
// Every sound's joiner goes to the limiter, and the limiter alone goes to the device's output: there is one way out.
// NO LIMITER, NO SOUND. The limiter is asked for once, when the device is made. Until it stands nothing is joined
// to the output, no pack is asked for and nothing sounds: a loop waits and begins when it stands, a sound that is
// no loop is not begun late. Where it cannot be made, nothing is ever joined to the output: the device stays
// silent, says once in words why, asks for no pack and is asked to run no more. There is no second way round it,
// and none is to be built.
//
// BEFORE THE VISITOR HAS TOUCHED THE PAGE nothing is made and nothing is asked for: no device and no file. A browser
// lets no sound out before that touch, and a page nobody has touched asks for no sound file.
//
// WHAT THE DEVICE CANNOT DO IS NOT MADE UP FOR. While the page is not touched, while the device does not run, or
// while the pack is not yet decoded, nothing can sound. A loop that is still wanted when it can sound begins then.
// A sound that is no loop and could not begin at its tick is not begun late: it is counted in `missed`. So is one
// that is asked while the device is told that the ticks it hears of are gone (`past`). A cue the packs have no slice
// for stays silent and is counted in `silent`.
//
// THE ROOM is kept as it was last asked and is not yet made: how loud a room's ring stands against the sound itself
// is no number of the config, and none is made up here (audio/records/live-voice.md).
//
// The audio context, the fetching of a file and the words of a fault are handed in, so this file runs in node
// against a made-up context as it runs on the page. It reads no clock but the device's own.
import type { SoundOutput } from './live.ts';
import type { Ask, RoomAsk } from './voice.ts';

/** One slice of a pack: the pack's file, where the slice starts in it and how long it is, in seconds of the file. */
export interface Slice { file: string; startSeconds: number; seconds: number }

/** A number of the device that can be set now or led to a value by a time. */
export interface DeviceParam {
  value: number;
  setValueAtTime(value: number, at: number): unknown;
  linearRampToValueAtTime(value: number, at: number): unknown;
  cancelScheduledValues(from: number): unknown;
}
export interface DeviceNode {
  connect(to: never, output?: number, input?: number): unknown;
  disconnect(): void;
}
export interface DeviceSource extends DeviceNode {
  buffer: unknown;
  loop: boolean;
  loopStart: number;
  loopEnd: number;
  playbackRate: DeviceParam;
  start(when?: number, offset?: number, duration?: number): void;
  stop(when?: number): void;
}
export interface DeviceGain extends DeviceNode { gain: DeviceParam }
export interface DeviceFilter extends DeviceNode { type: string; frequency: DeviceParam }
/** The part of a browser's audio context this file uses. */
export interface DeviceContext {
  readonly state: string;
  readonly currentTime: number;
  readonly sampleRate: number;
  readonly destination: unknown;
  resume(): Promise<unknown>;
  decodeAudioData(bytes: ArrayBuffer): Promise<unknown>;
  createBufferSource(): DeviceSource;
  createGain(): DeviceGain;
  createBiquadFilter(): DeviceFilter;
  createChannelMerger(inputs?: number): DeviceNode;
}

/** What the device is handed. */
export interface DeviceDoors {
  /** Makes the device's audio context. Called once, when a sound that has a slice is wanted and the page has been touched. */
  context(): DeviceContext;
  /** Makes the limiter of this context: one node that takes both channels in and gives both out. Called once, when the context is made. */
  limiter(context: DeviceContext): Promise<DeviceNode>;
  /** The bytes of a pack's file. */
  bytes(file: string): Promise<ArrayBuffer>;
  /** The words of a fault, said once each. */
  say(text: string): void;
  /** The length of a tick of the walk, in seconds: over it a sound that goes on is led to what is asked of it. */
  tickSeconds: number;
}

/** What the device has done, counted. */
export interface DeviceCounts {
  /** Sounds that sound now. */
  sounding: number;
  /** Sounds that are wanted and do not sound: the device does not run yet, or their pack is not yet decoded. */
  waiting: number;
  /** Sounds begun, in all. */
  begun: number;
  /** Sounds that were no loop and could not begin at their tick: not begun late. */
  missed: number;
  /** Sounds asked whose cue the packs have no slice for. */
  silent: number;
  /** Packs asked for. */
  packs: number;
}

/** The word of a context that runs, and the kind of the filter. */
const RUNS = 'running';
const LOW_PASS = 'lowpass';
/** The two sides, as the device counts its channels: left, then right. */
const SIDES = [0, 1] as const;

interface Made { source: DeviceSource; filter: DeviceFilter; sides: [DeviceGain, DeviceGain]; join: DeviceNode }
interface Wanted { ask: Ask; slice: Slice; made: Made | null }

export class DeviceOutput implements SoundOutput {
  private made: DeviceContext | null = null;
  /** Whether the device was asked to run. */
  private asked = false;
  private touched = false;
  private failed = false;
  /** The limiter, once it stands and is joined to the device's output; `refused`: it could not be made, and nothing sounds. */
  private limiter: DeviceNode | null = null;
  private refused = false;
  /** While true, the ticks the device hears of are gone already: a sound that is no loop is not begun. */
  past = false;
  private readonly packs = new Map<string, { buffer: unknown | null; failed: boolean }>();
  private readonly wanted = new Map<string, Wanted>();
  private readonly said = new Set<string>();
  private roomNow: RoomAsk | null = null;
  private begun = 0;
  private missed = 0;
  private silent = 0;

  constructor(private readonly slices: ReadonlyMap<string, readonly Slice[]>, private readonly doors: DeviceDoors) {
    if (!(doors.tickSeconds > 0)) throw new Error('the length of a tick is not handed to the device');
  }

  start(id: string, ask: Ask): void {
    const takes = this.slices.get(ask.cue);
    if (takes === undefined || takes.length === 0) {
      this.silent += 1;
      return;
    }
    // The takes of a cue are given in turn by the sums; where the packs hold fewer of them, the turn goes round those they hold.
    const want: Wanted = { ask, slice: takes[ask.take % takes.length], made: null };
    // A sound that is no loop and stands past the end of its slice has nothing left to sound: that is no fault.
    if (!ask.loop && !(ask.offsetSeconds < want.slice.seconds)) return;
    if (!this.past || ask.loop) this.reach(want);
    // What cannot begin now: a loop waits; a sound that is no loop is not begun late.
    if (want.made === null && !ask.loop) {
      this.missed += 1;
      return;
    }
    this.wanted.set(id, want);
  }

  set(id: string, ask: Ask): void {
    const want = this.wanted.get(id);
    if (want === undefined) return;
    want.ask = ask;
    if (want.made === null || this.made === null) return;
    const to = this.made.currentTime + this.doors.tickSeconds;
    this.lead(want.made.source.playbackRate, ask.rate, to);
    this.lead(want.made.filter.frequency, this.above(ask, this.made), to);
    this.lead(want.made.sides[0].gain, ask.gainLeft, to);
    this.lead(want.made.sides[1].gain, ask.gainRight, to);
  }

  end(id: string): void {
    const want = this.wanted.get(id);
    if (want === undefined) return;
    this.wanted.delete(id);
    if (want.made === null || this.made === null) return;
    const to = this.made.currentTime + this.doors.tickSeconds;
    for (const side of want.made.sides) this.lead(side.gain, 0, to);
    try {
      want.made.source.stop(to);
    } catch (e) {
      this.sayOnce(`A sound could not be stopped: ${e instanceof Error ? e.message : String(e)}.`);
    }
  }

  room(room: RoomAsk | null): void {
    this.roomNow = room;
  }

  /** The room as it was last asked. It is kept, and no ring is made of it yet. */
  roomAsked(): RoomAsk | null {
    return this.roomNow;
  }

  /**
   * Once a tick, and at the visitor's touch (`touched`). While the page is not touched, or nothing is wanted that
   * has a slice, there is no device and nothing is done. From then: a device that does not run is asked to, once
   * when it is made and again at every touch; once the limiter stands, the pack of every sound that waits is asked
   * for; and where the device runs, every loop that waits and whose pack is decoded begins. Where the limiter was
   * refused, nothing is done any more.
   */
  wake(touched = false): void {
    if (touched) this.touched = true;
    if (this.refused || (this.made === null && this.wanted.size === 0)) return;
    const context = this.context();
    if (context === null) return;
    for (const want of this.wanted.values()) if (want.made === null) this.reach(want);
    if (context.state === RUNS || (this.asked && !touched)) return;
    this.asked = true;
    context.resume().then(undefined, () => undefined);
  }

  counts(): DeviceCounts {
    let sounding = 0;
    for (const want of this.wanted.values()) if (want.made !== null) sounding += 1;
    return { sounding, waiting: this.wanted.size - sounding, begun: this.begun, missed: this.missed, silent: this.silent, packs: this.packs.size };
  }

  private sayOnce(text: string): void {
    if (this.said.has(text)) return;
    this.said.add(text);
    this.doors.say(text);
  }

  /** Begins a sound that is wanted, where it can sound now; asks for its pack where the page has been touched and the limiter stands. */
  private reach(want: Wanted): void {
    const context = this.context();
    if (context === null || this.limiter === null) return;
    this.pack(want.slice.file, context);
    if (this.canSound(want.slice.file)) this.begin(want, context);
  }

  private context(): DeviceContext | null {
    if (this.made !== null) return this.made;
    if (!this.touched || this.failed) return null;
    try {
      this.made = this.doors.context();
    } catch (e) {
      this.failed = true;
      this.sayOnce(`The world's sound is not played: ${e instanceof Error ? e.message : String(e)}.`);
      return null;
    }
    this.guard(this.made);
    return this.made;
  }

  /**
   * Asks for the limiter of a context just made, and joins it, and it alone, to the device's output. Where it cannot
   * be made or joined, nothing is joined to the output by any other way: the device stays silent and says why.
   */
  private guard(context: DeviceContext): void {
    Promise.resolve().then(() => this.doors.limiter(context)).then((limiter) => {
      limiter.connect(context.destination as never);
      this.limiter = limiter;
      this.wake();
    }).then(undefined, (e: unknown) => {
      this.limiter = null;
      this.refused = true;
      this.sayOnce(`The world's sound is not played: its limiter could not be made, and without it no sound is let out: ${e instanceof Error ? e.message : String(e)}.`);
    });
  }

  private pack(file: string, context: DeviceContext): void {
    if (this.packs.has(file)) return;
    const row: { buffer: unknown | null; failed: boolean } = { buffer: null, failed: false };
    this.packs.set(file, row);
    this.doors.bytes(file).then((bytes) => context.decodeAudioData(bytes)).then(
      (buffer) => { row.buffer = buffer; this.wake(); },
      (e: unknown) => { row.failed = true; this.sayOnce(`The sound pack ${file} is not played: ${e instanceof Error ? e.message : String(e)}.`); },
    );
  }

  private canSound(file: string): boolean {
    return this.made !== null && this.made.state === RUNS && this.limiter !== null && this.packs.get(file)?.buffer != null;
  }

  /** Above how many Hz nothing comes through: what is asked, or all the device has. */
  private above(ask: Ask, context: DeviceContext): number {
    const all = context.sampleRate / SIDES.length;
    return ask.muffleHz === null ? all : Math.min(ask.muffleHz, all);
  }

  private lead(param: DeviceParam, value: number, to: number): void {
    const now = this.made!.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(value, to);
  }

  private begin(want: Wanted, context: DeviceContext): void {
    const { ask, slice } = want;
    const limiter = this.limiter;
    if (limiter === null) return;
    // Where it stands in its slice: a loop goes round the slice; a sound that is no loop and stands past its slice's end has nothing left to sound.
    const into = ask.loop ? ask.offsetSeconds % slice.seconds : ask.offsetSeconds;
    if (!(into >= 0) || into >= slice.seconds) return;
    try {
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const sides: [DeviceGain, DeviceGain] = [context.createGain(), context.createGain()];
      const join = context.createChannelMerger(SIDES.length);
      source.buffer = this.packs.get(slice.file)!.buffer;
      source.playbackRate.value = ask.rate;
      filter.type = LOW_PASS;
      filter.frequency.value = this.above(ask, context);
      sides[0].gain.value = ask.gainLeft;
      sides[1].gain.value = ask.gainRight;
      source.connect(filter as never);
      for (const side of SIDES) {
        filter.connect(sides[side] as never);
        sides[side].connect(join as never, 0, side);
      }
      // The one way out: the joiner goes to the limiter, never to the device's output.
      join.connect(limiter as never);
      if (ask.loop) {
        source.loop = true;
        source.loopStart = slice.startSeconds;
        source.loopEnd = slice.startSeconds + slice.seconds;
        source.start(context.currentTime, slice.startSeconds + into);
      } else {
        source.start(context.currentTime, slice.startSeconds + into, slice.seconds - into);
      }
      want.made = { source, filter, sides, join };
      this.begun += 1;
    } catch (e) {
      this.sayOnce(`The sound of ${ask.cue} is not played: ${e instanceof Error ? e.message : String(e)}.`);
    }
  }
}
