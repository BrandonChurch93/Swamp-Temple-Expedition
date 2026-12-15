// The numbers of the world's sound, read from config/showcase.json by code: no number of the mix is written here or
// in any other file of src/sound. Each is a starting number (the config's notes say whose and on what ground); they
// are kept by measurement and settled by Brandon's ear at Review stop 3 (`mix.note`).
//
// This file takes the config as an object handed in and gives each pure file of src/sound the numbers it asks for,
// in the shape it asks for them: mixing.ts (distance, room, muffle, variation, force, the beds under an event),
// ring.ts (how far a room's ring stands against the sound), beds.ts (the cross-over), life.ts (the gap), loops.ts
// (the mechanism), setback.ts (the drop and the cues) and limiter.ts (the ceiling, the look-ahead and the letting go).
// It opens no file and reads no clock. A number that is missing, or is no number, is refused with its path: nothing
// is filled in by a guess.
//
// One number is not of `mix`: the drop of the world's sound at a set-back takes `danger.flashSeconds`, since the
// set-back's sound plays with the flash (the lead's ruling, Dec 14, 2026: no second key).
import type { LifeGap } from './life.ts';
import type { LimiterNumbers } from './limiter.ts';
import type { MechanismNumbers } from './loops.ts';
import type { DistanceNumbers, ForceNumbers, MuffleNumbers, RoomNumbers, RoomSize, VariationNumbers } from './mixing.ts';
import type { SetBackNumbers } from './setback.ts';

/** The keys of config/showcase.json this file reads, each a path from the top joined by dots. A path to an object carries it whole. */
export const SOUND_PATHS: readonly string[] = [
  'danger.causes',
  'danger.flashSeconds',
  'danger.returnCue',
  'mix.bedCrossM',
  'mix.bedsBelowEventsDb',
  'mix.distance.farM',
  'mix.distance.nearM',
  'mix.distance.rolloff',
  'mix.force.fullSpeedMs',
  'mix.force.quietDb',
  'mix.force.quietSpeedMs',
  'mix.lifeGapSeconds.max',
  'mix.lifeGapSeconds.min',
  'mix.live.lookAheadSeconds',
  'mix.live.releaseSeconds',
  'mix.live.trimDb',
  'mix.mechanism.joinSeconds',
  'mix.mechanism.stillSeconds',
  'mix.muffle.shutDoorHz',
  'mix.muffle.underWaterHz',
  'mix.room.absorptionOpen',
  'mix.room.absorptionStone',
  'mix.room.absorptionWater',
  'mix.room.sabine',
  'mix.room.speedOfSoundMs',
  'mix.roomRingDb',
  'mix.rooms',
  'mix.setBack.dropDb',
  'mix.setBack.returnSeconds',
  'mix.truePeakMaxDb',
  'mix.variation.levelDb',
  'mix.variation.pitchCents',
  'mix.voicesAtOnce',
];

/** What a face of a room keeps of a sound, by what the face is: bare stone, water, or open. */
export interface Absorption { stone: number; water: number; open: number }
/** A room of the config: its unit, the config's own words for its kind, and its size where the config gives one. */
export interface RoomRow { unit: string; space: string; size: RoomSize | null }

export interface SoundNumbers {
  distance: DistanceNumbers;
  room: RoomNumbers;
  /** How far a room's whole ring stands against the sound itself, in dB (`mix.roomRingDb`; ./ring.ts). */
  ring: { ringDb: number };
  absorption: Absorption;
  rooms: RoomRow[];
  muffle: MuffleNumbers;
  variation: VariationNumbers;
  force: ForceNumbers;
  beds: { bedsBelowEventsDb: number };
  bedCross: { crossM: number };
  lifeGap: LifeGap;
  mechanism: MechanismNumbers;
  setBack: SetBackNumbers;
  /** Which cue a cause of a set-back plays, by the config's own words for the cause (`danger.causes[].what`), and the return's cue. */
  setBackCues: { causes: Record<string, string>; returnCue: string };
  /** How many sounds may be asked for at once (`mix.voicesAtOnce`): past it a cue gives way (./voice.ts). */
  voices: { atOnce: number };
  /** The live voice's fixed trim (`mix.live.trimDb`): by how many dB every sound is turned down, all alike (./voice.ts). */
  live: { trimDb: number };
  /** The limiter at the end of the live voice (./limiter.ts): the ceiling is `mix.truePeakMaxDb`, the look-ahead and the letting go are `mix.live`'s. */
  limiter: LimiterNumbers;
}

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

function at(root: unknown, path: string): unknown {
  let v: unknown = root;
  for (const part of path.split('.')) {
    if (!isRecord(v) || !Object.prototype.hasOwnProperty.call(v, part)) return undefined;
    v = v[part];
  }
  return v;
}

function number(from: unknown, path: string, named: string = path): number {
  const v = at(from, path);
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`the config lacks the number \`${named}\``);
  return v;
}

function text(v: unknown, path: string): string {
  if (typeof v !== 'string' || v === '') throw new Error(`the config lacks the words \`${path}\``);
  return v;
}

/** The numbers of the world's sound, from the config handed in. */
export function soundNumbers(config: unknown): SoundNumbers {
  const n = (path: string): number => number(config, path);

  const rows = at(config, 'mix.rooms');
  if (!Array.isArray(rows)) throw new Error('the config lacks the list `mix.rooms`');
  const rooms = rows.map((row: unknown, i): RoomRow => {
    if (!isRecord(row)) throw new Error(`\`mix.rooms\`, row ${i}, is no row`);
    const sizes = (['widthM', 'lengthM', 'heightM'] as const).map((name) => row[name]);
    // A row with no size at all takes the room of another unit (the escape). A row with part of a size is refused.
    if (sizes.every((v) => v === undefined)) return { unit: text(row.unit, `mix.rooms.${i}.unit`), space: text(row.space, `mix.rooms.${i}.space`), size: null };
    const [widthM, lengthM, heightM] = (['widthM', 'lengthM', 'heightM'] as const).map((name) => number(row, name, `mix.rooms.${i}.${name}`));
    return { unit: text(row.unit, `mix.rooms.${i}.unit`), space: text(row.space, `mix.rooms.${i}.space`), size: { widthM, lengthM, heightM } };
  });

  const causeRows = at(config, 'danger.causes');
  if (!Array.isArray(causeRows)) throw new Error('the config lacks the list `danger.causes`');
  const causes: Record<string, string> = {};
  causeRows.forEach((row: unknown, i) => {
    if (!isRecord(row)) throw new Error(`\`danger.causes\`, row ${i}, is no row`);
    const what = text(row.what, `danger.causes.${i}.what`);
    if (Object.prototype.hasOwnProperty.call(causes, what)) throw new Error(`\`danger.causes\` names the cause ${JSON.stringify(what)} twice`);
    causes[what] = text(row.cue, `danger.causes.${i}.cue`);
  });

  return {
    distance: { nearM: n('mix.distance.nearM'), rolloff: n('mix.distance.rolloff'), farM: n('mix.distance.farM') },
    room: { speedOfSoundMs: n('mix.room.speedOfSoundMs'), sabine: n('mix.room.sabine') },
    ring: { ringDb: n('mix.roomRingDb') },
    absorption: { stone: n('mix.room.absorptionStone'), water: n('mix.room.absorptionWater'), open: n('mix.room.absorptionOpen') },
    rooms,
    muffle: { shutDoorHz: n('mix.muffle.shutDoorHz'), underWaterHz: n('mix.muffle.underWaterHz') },
    variation: { pitchCents: n('mix.variation.pitchCents'), levelDb: n('mix.variation.levelDb') },
    force: { quietSpeedMs: n('mix.force.quietSpeedMs'), fullSpeedMs: n('mix.force.fullSpeedMs'), quietDb: n('mix.force.quietDb') },
    beds: { bedsBelowEventsDb: n('mix.bedsBelowEventsDb') },
    bedCross: { crossM: n('mix.bedCrossM') },
    lifeGap: { min: n('mix.lifeGapSeconds.min'), max: n('mix.lifeGapSeconds.max') },
    mechanism: { stillSeconds: n('mix.mechanism.stillSeconds'), joinSeconds: n('mix.mechanism.joinSeconds') },
    setBack: { dropDb: n('mix.setBack.dropDb'), dropSeconds: n('danger.flashSeconds'), returnSeconds: n('mix.setBack.returnSeconds') },
    setBackCues: { causes, returnCue: text(at(config, 'danger.returnCue'), 'danger.returnCue') },
    voices: { atOnce: n('mix.voicesAtOnce') },
    live: { trimDb: n('mix.live.trimDb') },
    limiter: { ceilingDb: n('mix.truePeakMaxDb'), lookAheadSeconds: n('mix.live.lookAheadSeconds'), releaseSeconds: n('mix.live.releaseSeconds') },
  };
}
