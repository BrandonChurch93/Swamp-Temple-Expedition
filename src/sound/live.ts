// The live voice: the one layer that joins the sums of the world's sound to a device. By the lead's ruling of
// Dec 14, 2026, 3:57 PM MT, it "holds no rule and no number of its own: every gain, place, room, muffle, start and
// end comes from the code of src/sound, and the layer makes what the sums ask and nothing more."
//
// Once a tick it asks the sums what sounds after the tick (./voice.ts, voiceAfter) and tells the output the
// difference from the tick before: a sound that was not there is started, one that is there no more is ended, one
// that goes on is set where something the output can hear of it has moved, and the room is told where it has
// changed. The output is whatever makes sound: a device in the page, or in a test a made-up one that only writes
// down what it was asked.
//
// Where in its file a sound stands is told at its start alone: from there the output runs the file itself at the
// speed asked, so a sound that goes on is never set for that.
import type { Stream } from '../core/random.ts';
import { voiceAfter, voiceStart, type Ask, type RoomAsk, type VoiceKept, type VoiceTick, type VoiceWorld, type Voiced } from './voice.ts';

/** What makes sound. Each call is one thing asked; it answers nothing. */
export interface SoundOutput {
  /** A sound begins: its name, and all of what the sums ask of it. */
  start(id: string, ask: Ask): void;
  /** A sound that goes on is to be heard otherwise: all of what the sums ask of it now. */
  set(id: string, ask: Ask): void;
  /** A sound is over, or is to be heard no more. */
  end(id: string): void;
  /** The room the sounds are heard in from now; null: none. */
  room(room: RoomAsk | null): void;
}

/** What of an ask the output is set for while the sound goes on: all but where it stands in its file. */
const HEARD: readonly (keyof Ask)[] = ['cue', 'take', 'loop', 'rate', 'levelDb', 'gainLeft', 'gainRight', 'muffleHz'];

function same(a: Ask, b: Ask): boolean {
  if (!HEARD.every((name) => a[name] === b[name])) return false;
  if (a.place === null || b.place === null) return a.place === b.place;
  return a.place.every((v, i) => v === b.place![i]);
}

const sameRoom = (a: RoomAsk | null, b: RoomAsk | null): boolean =>
  a === null || b === null ? a === b : a.unit === b.unit && a.floor === b.floor && a.ringSeconds === b.ringSeconds && a.firstEchoSeconds === b.firstEchoSeconds;

export class LiveVoice {
  private kept: VoiceKept = voiceStart();
  /** What sounds now, by name, as it was last asked of the output. */
  private sounding = new Map<string, Ask>();
  private roomNow: RoomAsk | null = null;
  private over = false;

  constructor(private readonly world: VoiceWorld, private readonly stream: Stream, private readonly output: SoundOutput) {}

  /** After a tick of the walk: the output is asked what the sums give for it. Gives back the sums' answer, as they gave it. */
  after(tick: VoiceTick): Voiced {
    if (this.over) throw new Error('the voice is ended: it sounds no more');
    const voiced = voiceAfter(this.world, this.kept, tick, this.stream);
    this.kept = voiced.kept;
    const next = new Map<string, Ask>();
    for (const ask of voiced.asks) {
      if (next.has(ask.id)) throw new Error(`the sums ask twice for the sound ${ask.id} at tick ${tick.tick}`);
      next.set(ask.id, ask);
    }
    for (const id of this.sounding.keys()) if (!next.has(id)) this.output.end(id);
    if (!sameRoom(this.roomNow, voiced.room)) this.output.room(voiced.room);
    for (const [id, ask] of next) {
      const was = this.sounding.get(id);
      if (was === undefined) this.output.start(id, ask);
      else if (!same(was, ask)) this.output.set(id, ask);
    }
    this.sounding = next;
    this.roomNow = voiced.room;
    return voiced;
  }

  /** The names of what sounds now, in the order the sums gave them. */
  names(): string[] {
    return [...this.sounding.keys()];
  }

  /** The walk is over, or the page lets go of it: every sound that still sounds is ended, and the room is none. */
  end(): void {
    if (this.over) return;
    this.over = true;
    for (const id of this.sounding.keys()) this.output.end(id);
    this.sounding = new Map();
    if (this.roomNow !== null) this.output.room(null);
    this.roomNow = null;
  }
}
