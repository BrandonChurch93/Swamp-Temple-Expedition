// What sounds after a tick (kit/12-SOUND.md, 8. In the world): the sums of the live voice. For one tick of the walk
// this file gives every sound that is to be heard after it, each with its file, where in the file it stands, its
// level, its two sides, its place and what muffles it, and the room they are heard in. It joins the other files of
// src/sound and adds no rule of the mix: the beds are the table's (./beds.ts) with the words they wait for
// (./triggers.ts); a level, a side, a muffle and a shift by seed are ./mixing.ts; the room is ./mixing.ts on the
// faces of ./faces.ts; the set-back is ./setback.ts; life is ./life.ts. Every number is the config's
// (./numbers.ts), handed in.
//
// The layer that plays (./live.ts) asks this file once a tick and makes what it gives: it decides nothing itself.
//
// WHAT THIS FILE DOES NOT YET KNOW, and so does not make up:
//   - The place of a bed the list calls placed, where none is ruled (./places.ts) and none is handed in with the
//     tick: the bed is left out and named in `faults`.
//   - A shut door between a sound and the head: nothing is handed in that says so, so no sound is muffled by a door.
//   - The stretches in which the hands keep a mechanism moving (./loops.ts): the walk gives a mechanism's loop as one
//     cue, and it is played once, whole, as src/capture/cue-sound.ts plays it ("A loop is played once, as a shot is").
//   - The speed of a thing (./mixing.ts, forceOf): a cue of the walk carries none. Of a cue with several files they
//     are given in turn, by count and by no chance, as src/capture/cue-sound.ts gives them.
//   - Where the things of life could be: the places are handed in, and with none handed in no life sounds.
//
// THE CROSS-OVER of the beds at the edge of two areas (./beds.ts, crossAt) is asked with how far the walker's feet
// have gone, on the plan, from where they stood at the tick the unit of his state changed, less half the width: the
// walk says when an edge is passed and not how far ahead one lies, so the cross-over begins at the edge and is done
// one width further on.
//
// A PLACED BED WITH RULED PLACES (./places.ts, the lead's ruling of Dec 14, 2026) has one voice or more in each of
// its units, each with a name of its own. Through a cross-over the voices of the unit left go out and those of the
// unit entered come in, by the shares of the cross-over. "Where two voices of one bed sound at once, the second is
// played from the file's middle, so that the two are not one sound": a voice that begins while another of its bed
// sounds stands half the file further on, and keeps that as long as it sounds, so that it does not jump when the
// other ends. No rule says where a third would stand: it is named in `faults`.
//
// THE BEDS OF THE ESCAPE run by the walk's own rows for them (./triggers.ts, runsByTheWalk), not by the unit alone.
// They begin and end at the tick the walker's state changes, with no cross-over: the kit gives one at the edges of
// areas, and none within a unit.
//
// THE LIVE TRIM (the lead's ruling SB-14 of Dec 14, 2026): every sound's two factors are turned down by one amount,
// `mix.live.trimDb`, all alike, so the balance the sums ask stands as it stood. A sound's level in dB is its level
// in the mix and does not carry the trim; the factors, which are what a device makes, do. The trim is a number
// worked out and not heard (the config's note says from what).
//
// Sums alone: nothing is played, no device is named, no clock of the machine is read, and chance comes only from
// the seeded stream handed in.
import type { Stream } from '../core/random.ts';
import type { Pose, TickEvent, Vec3 } from '../walk/contract.ts';
import { BED_ASKS, bedShares, bedsFor, crossAt, type Bed } from './beds.ts';
import { floorUnderWater, keepsOf, type FaceIs, type RoomFaceRows } from './faces.ts';
import { NO_SOUND, lifePlays, type LifePlace } from './life.ts';
import { placeAt, type PlacedVoice } from './places.ts';
import { bedDb, dbOf, gainOf, heardPlay, muffleHz, roomOf, sidesOf, variationOf } from './mixing.ts';
import type { SoundNumbers } from './numbers.ts';
import { setBackPlays, worldDropDb, type SetBack } from './setback.ts';
import { bedHolds, runsByTheWalk, type Stands } from './triggers.ts';

/** A cue of the sound list, as far as the voice reads it: whether it is a loop, and how long each of its files is, in the list's order. */
export interface CueRow { id: string; loop: boolean; seconds: readonly number[] }

/** What is fixed for a walk. */
export interface VoiceWorld {
  /** The length of a tick (the world's own). */
  tickSeconds: number;
  numbers: SoundNumbers;
  beds: readonly Bed[];
  cues: ReadonlyMap<string, CueRow>;
  /** The six faces of each room, by unit, with the box they were measured on (./faces.ts). A room that is not here has no ring. */
  faces: ReadonlyMap<string, RoomFaceRows>;
  /** The height of each room's floor, by unit, as the layout has it. */
  floorYM: ReadonlyMap<string, number>;
  /** The voices of the placed beds whose places are ruled, by the bed's id (./places.ts). */
  placed: ReadonlyMap<string, readonly PlacedVoice[]>;
  /** The states at which a bed runs by its row of the walk's table, by the bed's id (./triggers.ts, runsAtOf). A bed that is not here runs by its unit alone. */
  runsAt: ReadonlyMap<string, ReadonlySet<string>>;
  /** Where the things of life could be. */
  life: readonly LifePlace[];
  /** The units of the walk in which no sound of life begins; left out, none. */
  noLifeIn?: readonly string[];
}

/** What the walk gives at a tick: the state after it, as far as the voice reads it, and what happened in it. */
export interface VoiceTick {
  tick: number;
  /** The walker's head, in the world's frame. */
  head: Pose;
  /** The middle of his body on the floor. */
  feet: Vec3;
  stands: Stands;
  headUnder: boolean;
  /** The surface of the water he stands in, or null on dry ground. */
  waterYM: number | null;
  /** The ticks of the flash that are left. */
  flashTicks: number;
  events: readonly TickEvent[];
  /** The places of the placed beds that move with a thing of the walk (the boat's), by the bed's id, where one is known at this tick. */
  places: Readonly<Record<string, Vec3>>;
  /** Where the lantern is, while it lights; null where it does not. */
  lantern: Vec3 | null;
  /** The level of the water that rises in the room he is in, at this tick; null where none does. */
  levelYM: number | null;
}

/** One sound that goes on after its tick. */
interface Shot { id: string; cue: string; take: number; p: Vec3 | null; fromSeconds: number; untilSeconds: number; rate: number; levelDb: number; world: boolean }

/** What the voice keeps from one tick to the next: plain data. */
export interface VoiceKept {
  /** Of the voices of placed beds that sound: 1 where the voice stands half its file further on, 0 where it does not. */
  halves: Record<string, number>;
  /** The unit of the state of the tick before; null before the first. */
  unit: string | null;
  /** A cross-over that runs: the unit left, and where the feet stood at the tick it was left. */
  cross: { from: string; feet: Vec3 } | null;
  /** The set-backs whose drop is not yet wholly back. */
  setBacks: SetBack[];
  /** How many times each cue has played. */
  played: Record<string, number>;
  shots: Shot[];
}

/** One sound to be heard after a tick. */
export interface Ask {
  /** Its own name, the same from its first tick to its last. */
  id: string;
  cue: string;
  /** Which of the cue's files, from 0, in the list's order. */
  take: number;
  loop: boolean;
  /** Where in the file it stands at this tick, in seconds of the file. */
  offsetSeconds: number;
  /** The speed the file plays at. */
  rate: number;
  /** Its level against the file's own, in dB, as the mix has it: the live trim is not in it. */
  levelDb: number;
  /** The factor of the samples in the left and in the right channel: the level less the live trim, as a factor, times the share of the side. */
  gainLeft: number;
  gainRight: number;
  /** Where it is, in the world's frame; null where it is everywhere in its area. */
  place: Vec3 | null;
  /** Above how many Hz nothing of it comes through; null where nothing muffles it. */
  muffleHz: number | null;
}

/** The room the sounds of a tick are heard in. */
export interface RoomAsk { unit: string; floor: FaceIs; ringSeconds: number; firstEchoSeconds: number }

/**
 * `gaveWay`: the names of the sounds that gave way at this tick because more would have sounded at once than the
 * config allows (`mix.voicesAtOnce`). Each is ended there and is not brought back.
 */
export interface Voiced { kept: VoiceKept; asks: Ask[]; room: RoomAsk | null; faults: string[]; gaveWay: string[] }

/** The voice before the first tick. */
export function voiceStart(): VoiceKept {
  return { halves: {}, unit: null, cross: null, setBacks: [], played: {}, shots: [] };
}

/**
 * The room a walker stands in: of the room of his state where the row has one, else of its unit. Its size is that of
 * the box its faces were measured on, the layout's (the config, `mix.roomsNote`: "the layout wins if the two ever
 * differ"), so the size and the faces of a room are of one box.
 */
function roomOfTick(world: VoiceWorld, tick: VoiceTick, faults: string[]): RoomAsk | null {
  const unit = tick.stands.room ?? tick.stands.unit;
  const rows = world.faces.get(unit);
  if (rows === undefined) {
    faults.push(`the room of ${unit} has no faces handed in: no ring is given`);
    return null;
  }
  const [x, y, z] = [0, 1, 2].map((k) => rows.box.max[k] - rows.box.min[k]);
  // A state that stands in a room not its unit's own is of the way back out: there the floor counts as water from the tick the level stands over it.
  const floorYM = world.floorYM.get(unit);
  const flooded = tick.stands.room !== undefined && floorYM !== undefined && floorUnderWater(tick.levelYM, floorYM);
  const floor: FaceIs = flooded ? 'water' : rows.faces.find((f) => f.face === 'floor')!.is;
  const room = roomOf({ widthM: x, lengthM: z, heightM: y }, keepsOf(rows, world.numbers.absorption, floor), world.numbers.room);
  return { unit, floor, ringSeconds: room.ringSeconds, firstEchoSeconds: room.firstEchoSeconds };
}

/** What sounds after a tick, and what is kept for the next. `stream` is the seeded stream of the voice, the same one at every tick. */
export function voiceAfter(world: VoiceWorld, kept: VoiceKept, tick: VoiceTick, stream: Stream): Voiced {
  const { numbers } = world;
  if (!(world.tickSeconds > 0)) throw new Error('the length of a tick is not handed in');
  if (!(numbers.live.trimDb >= 0)) throw new Error('the live trim: trimDb is 0 or more');
  const seconds = tick.tick * world.tickSeconds;
  const faults: string[] = [];
  const bedIds = new Set(world.beds.map((b) => b.id));
  const cueEvents = tick.events.filter((e): e is Extract<TickEvent, { kind: 'cue' }> => e.kind === 'cue');

  // The set-backs: one begins at its event; its return is the tick the flash has run out.
  const causeWords = Object.keys(numbers.setBackCues.causes);
  const setBacks: SetBack[] = kept.setBacks.map((s) => ({ ...s }));
  for (const e of tick.events) {
    if (e.kind !== 'setBack') continue;
    const cause = causeWords[e.cause];
    if (cause === undefined) faults.push(`the set-back of tick ${tick.tick} has the cause ${e.cause}, which the config does not have`);
    else setBacks.push({ atSeconds: seconds, cause, returnSeconds: null });
  }
  for (const s of setBacks) if (s.returnSeconds === null && tick.flashTicks === 0) s.returnSeconds = seconds;
  const dropDb = worldDropDb(seconds, setBacks, numbers.setBack);

  const played = { ...kept.played };
  const shots: Shot[] = kept.shots.filter((s) => s.untilSeconds > seconds);
  const shot = (id: string, cue: string, p: Vec3 | null, inWorld: boolean): void => {
    const row = world.cues.get(cue);
    if (!row || row.seconds.length === 0) { faults.push(`the cue ${cue} of tick ${tick.tick} is no row of the sound list with a file`); return; }
    const take = (played[cue] ?? 0) % row.seconds.length;
    played[cue] = (played[cue] ?? 0) + 1;
    const shift = variationOf(stream.fork(id), numbers.variation);
    shots.push({ id, cue, take, p, fromSeconds: seconds, untilSeconds: seconds + row.seconds[take] / shift.rate, rate: shift.rate, levelDb: shift.levelDb, world: inWorld });
  };
  // The set-back's own sounds, at the head: not of the world's sound that drops.
  for (const play of setBackPlays(setBacks, numbers.setBackCues)) if (play.seconds === seconds) shot(`${play.what}/${tick.tick}`, play.cue, null, false);
  // The cues of the walk, each at its place where the walk gives it one.
  cueEvents.forEach((e, index) => {
    if (bedIds.has(e.cue)) { faults.push(`the cue ${e.cue} of tick ${tick.tick} is a bed: a bed runs by the table of beds, and no cue starts it`); return; }
    // A cue the walk gives with no place is heard all round and is not placed (the lead's word, Dec 14, 2026, 4:37 PM MT).
    shot(`cue/${tick.tick}/${index}`, e.cue, e.p === undefined ? null : [e.p[0], e.p[1], e.p[2]], true);
  });
  // Life: what has come due since the tick before. A place sounds only while the walker stands in an area it is
  // heard from (the lead's ruling SB-40 of Dec 14, 2026, point 7 (b)): the room of his state where the row has one,
  // else his unit, as the room's ring takes it below. A time that comes while he stands elsewhere passes in silence
  // and is not put off; so does a silent lot. What has begun is a sound like any other and plays to its end.
  // In a unit the world names for it none begins, whatever the room (the lead's ruling SB-43 of Dec 15, 2026, point 4,
  // L1: "while the walk's unit is the escape, no sound of life begins; one that began before plays on to its end"):
  // it is the unit of the state that is read there, not its room. The times are drawn all the same, so the times and
  // the lots of the walk after it are what they would have been; a cue's files take their turns by what sounded.
  if (world.life.length > 0) {
    const stoodIn = tick.stands.room ?? tick.stands.unit;
    const none = world.noLifeIn?.includes(tick.stands.unit) ?? false;
    for (const play of lifePlays(stream, world.life, numbers.lifeGap, Math.max(0, seconds - world.tickSeconds), seconds)) {
      if (none || play.cue === NO_SOUND) continue;
      const from = world.life.find((place) => place.name === play.place)?.heardFrom;
      if (from !== undefined && !from.includes(stoodIn)) continue;
      shot(play.streamName, play.cue, [play.p[0], play.p[1], play.p[2]], true);
    }
  }

  // The beds: the table's, with the words they wait for and by the walk's own rows where it has them, crossed over
  // where the unit has changed.
  const byTheWalk = (bed: Bed): boolean => runsByTheWalk(bed.id, tick.stands, world.runsAt);
  // The bed of the end is at its end where its row of the walk runs.
  const end = world.beds.some((b) => Object.values(b.asks).includes(BED_ASKS.atTheEnd) && byTheWalk(b));
  const holds = bedHolds({ stands: tick.stands, headUnder: tick.headUnder, atTheEnd: end }, world.beds);
  const unit = tick.stands.unit;
  let cross = kept.unit !== null && kept.unit !== unit ? { from: kept.unit, feet: [tick.feet[0], tick.feet[1], tick.feet[2]] as Vec3 } : kept.cross;
  const here = bedsFor({ unit, holds }, world.beds).filter(byTheWalk);
  let shares: { id: string; share: number }[] = here.map((b) => ({ id: b.id, share: 1 }));
  // The units whose beds sound, each with its share: the unit he stands in, and through a cross-over the unit left.
  let parts: { unit: string; share: number; beds: readonly Bed[] }[] = [{ unit, share: 1, beds: here }];
  if (cross !== null) {
    const gone = Math.hypot(tick.feet[0] - cross.feet[0], tick.feet[2] - cross.feet[2]);
    const at = crossAt(gone - numbers.bedCross.crossM / 2, numbers.bedCross);
    if (at.share >= 1) {
      cross = null;
    } else {
      const left = bedsFor({ unit: cross.from, holds }, world.beds).filter(byTheWalk);
      shares = bedShares(left, here, at);
      parts = [{ unit: cross.from, share: at.leaving, beds: left }, { unit, share: at.entering, beds: here }];
    }
  }

  const above = (p: Vec3): boolean => tick.waterYM === null || p[1] > tick.waterYM;
  const asks: Ask[] = [];
  const ask = (id: string, cue: string, take: number, loop: boolean, offsetSeconds: number, rate: number, levelDb: number, sides: { left: number; right: number }, place: Vec3 | null, muffle: number | null): void => {
    const gain = gainOf(levelDb - numbers.live.trimDb);
    asks.push({ id, cue, take, loop, offsetSeconds, rate, levelDb, gainLeft: gain * sides.left, gainRight: gain * sides.right, place, muffleHz: muffle });
  };
  const halves: Record<string, number> = {};
  for (const { id, share } of shares) {
    if (!(share > 0)) continue;
    const bed = world.beds.find((b) => b.id === id)!;
    const row = world.cues.get(id);
    if (!row || row.seconds.length === 0) { faults.push(`the bed ${id} is no row of the sound list with a file`); continue; }
    const levels = [bedDb(0, numbers.beds), dbOf(share), dropDb];
    const offsetSeconds = seconds % row.seconds[0];
    const ruled = bed.from === 'its place' ? world.placed.get(id) : undefined;
    if (ruled !== undefined) {
      // The voices of the bed that sound: those of each unit whose beds sound and that has the bed, with the unit's share.
      const sounding: { voice: PlacedVoice; share: number }[] = [];
      for (const part of parts) {
        if (!(part.share > 0) || !part.beds.some((b) => b.id === id)) continue;
        const voices = ruled.filter((v) => v.unit === part.unit);
        if (voices.length === 0) faults.push(`the bed ${id} is placed, and no place is ruled for it in ${part.unit}`);
        for (const voice of voices) sounding.push({ voice, share: part.share });
      }
      // Where in the file each stands: a voice that sounded before keeps its half; one that begins takes the half no other has.
      const taken = new Set<number>();
      for (const { voice } of sounding) {
        const had = Object.prototype.hasOwnProperty.call(kept.halves, voice.id) ? kept.halves[voice.id] : undefined;
        if (had !== undefined && !taken.has(had)) { halves[voice.id] = had; taken.add(had); }
      }
      for (const { voice } of sounding) {
        if (Object.prototype.hasOwnProperty.call(halves, voice.id)) continue;
        const free = [0, 1].find((h) => !taken.has(h));
        if (free === undefined) faults.push(`the bed ${id} has more than 2 voices at once at tick ${tick.tick}: no rule says where in the file ${voice.id} stands`);
        halves[voice.id] = free ?? 0;
        taken.add(halves[voice.id]);
      }
      // The top of the box of the room the walker stands in (the same room `roomOfTick` takes): a voice above the head is there.
      const roomUnit = tick.stands.room ?? tick.stands.unit;
      const roomTop = world.faces.get(roomUnit)?.box.max[1];
      for (const { voice, share: part } of sounding) {
        if (voice.rule.kind === 'above' && roomTop === undefined) { faults.push(`the bed ${id} is placed at the top of the room of here, and the room of ${roomUnit} has no box handed in: ${voice.id} is left out`); continue; }
        const place = placeAt(voice.rule, tick.head.p, roomTop);
        const heard = heardPlay(tick.head, place, [bedDb(0, numbers.beds), dbOf(part), dropDb], { behindShutDoor: false, headUnderWater: tick.headUnder, sourceAboveSurface: above(place) }, numbers);
        const from = (seconds + (halves[voice.id] * row.seconds[0]) / 2) % row.seconds[0];
        if (heard.levelDb !== null) ask(voice.id, id, 0, true, from, 1, heard.levelDb, { left: heard.left, right: heard.rightSide }, place, heard.muffleHz);
      }
      continue;
    }
    if (bed.from === 'everywhere in its area') {
      // A bed that waits for the head to be under is the bed under the water: it is not above the surface.
      const under = Object.values(bed.asks).includes(BED_ASKS.headUnder);
      ask(`bed/${id}`, id, 0, true, offsetSeconds, 1, levels.reduce((sum, v) => sum + v, 0), sidesOf(0), null, muffleHz({ behindShutDoor: false, headUnderWater: tick.headUnder, sourceAboveSurface: !under }, numbers.muffle));
      continue;
    }
    const place = bed.from === 'the lantern' ? tick.lantern : Object.prototype.hasOwnProperty.call(tick.places, id) ? tick.places[id] : undefined;
    if (place === undefined) { faults.push(`the bed ${id} is placed, and no place is handed in for it`); continue; }
    if (place === null) continue;
    const heard = heardPlay(tick.head, place, levels, { behindShutDoor: false, headUnderWater: tick.headUnder, sourceAboveSurface: above(place) }, numbers);
    if (heard.levelDb !== null) ask(`bed/${id}`, id, 0, true, offsetSeconds, 1, heard.levelDb, { left: heard.left, right: heard.rightSide }, [place[0], place[1], place[2]], heard.muffleHz);
  }
  for (const s of shots) {
    const place = s.p ?? tick.head.p;
    const heard = heardPlay(tick.head, place, [s.levelDb, s.world ? dropDb : 0], { behindShutDoor: false, headUnderWater: tick.headUnder, sourceAboveSurface: above(place) }, numbers);
    if (heard.levelDb !== null) ask(s.id, s.cue, s.take, false, (seconds - s.fromSeconds) * s.rate, s.rate, heard.levelDb, { left: heard.left, right: heard.rightSide }, s.p === null ? null : [s.p[0], s.p[1], s.p[2]], heard.muffleHz);
  }

  // The bound of voices (the lead's ruling of Dec 14, 2026, 4:34 PM MT). A bed never gives way, nor do the set-back's
  // own sounds. Where more would sound at once than the config allows, the cue with the lowest gain as it is heard at
  // this tick, after distance, gives way, the new one among them; two alike, the one started earlier. What gave way
  // is ended, is kept no more and so is not brought back, and is named in what is handed back.
  const gaveWay: string[] = [];
  const mayGiveWay = new Set(shots.filter((s) => s.world).map((s) => s.id));
  while (asks.length > numbers.voices.atOnce) {
    let least: { ask: Ask; from: number; order: number } | null = null;
    shots.forEach((s, order) => {
      if (!mayGiveWay.has(s.id)) return;
      const found = asks.find((x) => x.id === s.id);
      if (found === undefined) return;
      if (least === null || found.levelDb < least.ask.levelDb || (found.levelDb === least.ask.levelDb && (s.fromSeconds < least.from || (s.fromSeconds === least.from && order < least.order)))) least = { ask: found, from: s.fromSeconds, order };
    });
    if (least === null) { faults.push(`more sounds that may not give way are asked at tick ${tick.tick} than the config allows at once`); break; }
    const gone = (least as { ask: Ask }).ask.id;
    gaveWay.push(gone);
    asks.splice(asks.findIndex((x) => x.id === gone), 1);
    shots.splice(shots.findIndex((x) => x.id === gone), 1);
  }

  const still = setBacks.filter((s) => s.returnSeconds === null || seconds < s.returnSeconds + numbers.setBack.returnSeconds);
  return { kept: { halves, unit, cross, setBacks: still, played, shots }, asks, room: roomOfTick(world, tick, faults), faults, gaveWay };
}
