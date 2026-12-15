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
// to the output, no pack is asked for by a sound that waits, and nothing sounds: a loop begins when it stands, one
// that is no loop is not begun late. Where it cannot be made, nothing is ever joined to the output: the device stays
// silent, says once in words why, asks for no pack by a sound and is asked to run no more. No second way round it.
//
// BEFORE THE VISITOR HAS TOUCHED THE PAGE no device is made and nothing sounds: a browser lets no sound out before
// that touch. By itself the device asks for no file then; asked to warm (`warm`: the page's door asks so at the
// page's load, the lead's ruling SB-65 of Dec 15, 2026), it asks for each file the index names, once, with no device.
//
// WHAT THE DEVICE CANNOT DO IS NOT MADE UP FOR. While the page is not touched, while the device does not run, or
// while the pack is not yet decoded, nothing can sound. A loop that is still wanted when it can sound begins then.
// A sound that is no loop and could not begin at its tick is not begun late: it is counted in `missed`. So is one
// that is asked while the device is told that the ticks it hears of are gone (`past`). A cue the packs have no slice
// for stays silent and is counted in `silent`.
//
// THE ROOM'S RING (the lead's ruling SB-39 of Dec 14, 2026, point 5; ./ring.ts). The room is kept as it was last
// asked. Where the door `ring` is handed in and the device's context gives a delay, the room rings: every sound's
// joiner goes, beside its way to the limiter, to one bus; the bus goes to the send of each room rung so far; behind
// a room's send stands one delay of the room's first echo, fed back through a gain, and from the delay one gain
// leads to the limiter and nowhere else. The three numbers of a room's ring are the door's: none is worked out
// here. The send of the room asked is led to 1 over one tick of the walk and the send of every other room to 0, so
// a room that is left rings out and takes in nothing new. A ring is made once for a room and kept. Where the door
// is not handed in, or the context gives no delay, no ring is made and the device sounds as it did without one;
// `rung()` tells how many rooms have a ring. A ring that cannot be made is said once and no ring is tried again.
// A browser lets a delay that is fed back be no shorter than one block of its own (128 samples: 2.9 ms at 44100
// samples a second); the shortest first echo of the world's rooms is 8.77 ms (audio/records/live-voice.md).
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
export interface DeviceDelay extends DeviceNode { delayTime: DeviceParam }
/** A room's ring as the sums give it (./ring.ts, Ring): the delay between two echoes, what each echo is of the one before it, and what the first is of the sound. */
export interface DeviceRing { delaySeconds: number; feedback: number; firstEcho: number }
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
  /** A delay of up to so many seconds. A context that gives none rings no room. */
  createDelay?(maxSeconds?: number): DeviceDelay;
}

/** What the device is handed. */
export interface DeviceDoors {
  /** Makes the device's audio context. Called once, when a sound that has a slice is wanted and the page has been touched. */
  context(): DeviceContext;
  /** Makes the limiter of this context: one node that takes both channels in and gives both out. Called once, when the context is made. */
  limiter(context: DeviceContext): Promise<DeviceNode>;
  /** The bytes of a pack's file. */
  bytes(file: string): Promise<ArrayBuffer>;
  /**
   * Decodes the bytes of a pack with no device made: a door that needs no touch. Where it is not handed in, a pack
   * is decoded by the device's own context, and so not before the touch.
   */
  decode?(bytes: ArrayBuffer): Promise<unknown>;
  /** The words of a fault, said once each. */
  say(text: string): void;
  /** The length of a tick of the walk, in seconds: over it a sound that goes on is led to what is asked of it. */
  tickSeconds: number;
  /** The ring of a room, by the sums (./ring.ts). Where it is not handed in, no ring is made. */
  ring?(room: RoomAsk): DeviceRing;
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
/** A pack that was asked for: its bytes on their way, whether their decoding was begun, and what came of it. */
interface Pack { bytes: Promise<ArrayBuffer>; decoding: boolean; buffer: unknown | null; failed: boolean }
/** A room's ring as made: its send, and whether the send is led to 1 (the room asked) or to 0. */
interface Rung { send: DeviceGain; on: boolean }
/** A room by what makes its ring another one. */
const roomKey = (room: RoomAsk): string => [room.unit, room.floor, room.ringSeconds, room.firstEchoSeconds].join('|');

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
  private readonly packs = new Map<string, Pack>();
  private readonly wanted = new Map<string, Wanted>();
  private readonly said = new Set<string>();
  private roomNow: RoomAsk | null = null;
  /** The bus every sound's joiner goes to beside the limiter, once the limiter stands; null where no ring can be made. */
  private bus: DeviceGain | null = null;
  private readonly rings = new Map<string, Rung>();
  private noRing = false;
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
    this.ring();
  }

  /** The room as it was last asked. It is kept; its ring is made where the door `ring` and the context's delay allow (the notes above). */
  roomAsked(): RoomAsk | null {
    return this.roomNow;
  }

  /** How many rooms have a ring made. */
  rung(): number {
    return this.rings.size;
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
      this.ring();
      this.wake();
    }).then(undefined, (e: unknown) => {
      this.limiter = null;
      this.refused = true;
      this.sayOnce(`The world's sound is not played: its limiter could not be made, and without it no sound is let out: ${e instanceof Error ? e.message : String(e)}.`);
    });
  }

  /**
   * Asks for a pack's file, once, and has its bytes decoded, once: by the doors' own decoding where they have one,
   * which needs no device; else by the device's context (`context`), and where there is none yet the bytes wait for it.
   */
  private pack(file: string, context: DeviceContext | null): void {
    let row = this.packs.get(file);
    if (row === undefined) {
      row = { bytes: this.doors.bytes(file), decoding: false, buffer: null, failed: false };
      this.packs.set(file, row);
      // Bytes that do not come are said where they are decoded; while they wait for that, they are no fault unheard of.
      row.bytes.then(undefined, () => undefined);
    }
    if (row.decoding) return;
    const own = this.doors.decode;
    if (own === undefined && context === null) return;
    row.decoding = true;
    const held = row;
    held.bytes.then((bytes) => (own !== undefined ? own.call(this.doors, bytes) : context!.decodeAudioData(bytes))).then(
      (buffer) => { held.buffer = buffer; this.wake(); },
      (e: unknown) => { held.failed = true; this.sayOnce(`The sound pack ${file} is not played: ${e instanceof Error ? e.message : String(e)}.`); },
    );
  }

  /**
   * Asks for every file the index names, once each, whether or not the page was touched and before any sound is
   * wanted: no device is made for it. Asked again, it asks for nothing.
   */
  warm(): void {
    for (const file of this.files()) this.pack(file, this.made);
  }

  /** True once every file the index names was asked for and is decoded or has failed: nothing of the packs is on its way any more. */
  packsSettled(): boolean {
    for (const file of this.files()) {
      const row = this.packs.get(file);
      if (row === undefined || (row.buffer === null && !row.failed)) return false;
    }
    return true;
  }

  /** The files the index names, each once, in the index's order. */
  private files(): string[] {
    const files = new Set<string>();
    for (const takes of this.slices.values()) for (const slice of takes) files.add(slice.file);
    return [...files];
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

  /**
   * Leads the send of the room asked to 1 and the send of every other room to 0, over one tick; makes the ring of
   * the room asked where it is not made yet. Nothing is done before the limiter stands, where no door `ring` is
   * handed in, or where the context gives no delay.
   */
  private ring(): void {
    const context = this.made;
    const limiter = this.limiter;
    const door = this.doors.ring;
    if (context === null || limiter === null || door === undefined || context.createDelay === undefined || this.noRing) return;
    try {
      this.bus ??= context.createGain();
      const to = context.currentTime + this.doors.tickSeconds;
      const key = this.roomNow === null ? null : roomKey(this.roomNow);
      for (const [name, rung] of this.rings) {
        if (name === key || !rung.on) continue;
        this.lead(rung.send.gain, 0, to);
        rung.on = false;
      }
      if (this.roomNow === null || key === null) return;
      let rung = this.rings.get(key);
      if (rung === undefined) {
        const ring = door(this.roomNow);
        const send = context.createGain();
        const delay = context.createDelay(ring.delaySeconds);
        const back = context.createGain();
        const echo = context.createGain();
        send.gain.value = 0;
        delay.delayTime.value = ring.delaySeconds;
        back.gain.value = ring.feedback;
        echo.gain.value = ring.firstEcho;
        this.bus.connect(send as never);
        send.connect(delay as never);
        delay.connect(back as never);
        back.connect(delay as never);
        delay.connect(echo as never);
        // The one way out holds for the ring: its last gain goes to the limiter, never to the device's output.
        echo.connect(limiter as never);
        rung = { send, on: false };
        this.rings.set(key, rung);
      }
      if (!rung.on) {
        this.lead(rung.send.gain, 1, to);
        rung.on = true;
      }
    } catch (e) {
      this.noRing = true;
      this.sayOnce(`The room's ring is not made: ${e instanceof Error ? e.message : String(e)}.`);
    }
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
      // And to the bus of the rooms' rings, where one stands: the ring's own way ends at the limiter too.
      if (this.bus !== null) join.connect(this.bus as never);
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
