// How one sound is heard from the walker's head (kit/12-SOUND.md, 8. In the world): "The files are dry. The engine
// adds the room, the distance and the direction". This file works those out as numbers and nothing else: how far and
// from where a place is heard, how much quieter it is at that distance, how a room of a size rings, what muffles it,
// how each play is shifted by seed, and how the speed of a thing chooses its file and its level.
//
// It is sums alone. It plays nothing and opens no device; it reads no clock of the machine; chance comes only from a
// seeded stream handed in (src/core/random.ts); and it holds no number of its own: every number is an argument, to
// be handed from the config's `mix` once its keys are ruled. It names no music and no file of a video: the world's
// sound is worked out here by itself, so the world's sound, his music and the joined soundtrack can stay three files.
//
// THE FRAME is the walk's (src/walk/contract.ts): metres, +y up, -z ahead at a heading of 0, +x to the right; a
// pose's `q` is a quaternion [x, y, z, w].
import type { Stream } from '../core/random.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
function need(numbers: object, names: readonly string[], what: string): void {
  for (const name of names) {
    if (!finite((numbers as Record<string, unknown>)[name])) throw new Error(`${what}: the number \`${name}\` is not handed in`);
  }
}

/** A level in dB as a factor of the samples, and back. Silence is minus infinity. */
export const gainOf = (db: number): number => 10 ** (db / 20);
export const dbOf = (gain: number): number => (gain > 0 ? 20 * Math.log10(gain) : Number.NEGATIVE_INFINITY);

/** Where a place is heard from a head. */
export interface Heard {
  distanceM: number;
  /** The way to the place in the head's own frame, of length 1: to the right, up, and ahead. All 0 at the head itself. */
  right: number;
  up: number;
  ahead: number;
}

/** Where a place is heard from the walker's head: how far, and in which way of the head's own frame. */
export function heardFrom(head: Pose, place: Vec3): Heard {
  const d: Vec3 = [place[0] - head.p[0], place[1] - head.p[1], place[2] - head.p[2]];
  const distanceM = Math.hypot(d[0], d[1], d[2]);
  if (!(distanceM > 0)) return { distanceM: 0, right: 0, up: 0, ahead: 0 };
  // The way, turned by the head's turn the other way round: v' = q* v q, with q of length 1.
  const [x, y, z, w] = head.q;
  const n = Math.hypot(x, y, z, w);
  if (!(n > 0)) throw new Error('the head\'s turn is no turn (a quaternion of length 0)');
  const [qx, qy, qz, qw] = [-x / n, -y / n, -z / n, w / n];
  const tx = 2 * (qy * d[2] - qz * d[1]);
  const ty = 2 * (qz * d[0] - qx * d[2]);
  const tz = 2 * (qx * d[1] - qy * d[0]);
  const lx = d[0] + qw * tx + (qy * tz - qz * ty);
  const ly = d[1] + qw * ty + (qz * tx - qx * tz);
  const lz = d[2] + qw * tz + (qx * ty - qy * tx);
  return { distanceM, right: lx / distanceM, up: ly / distanceM, ahead: (0 - lz) / distanceM };
}

/** The numbers of the distance: where a take plays at its own level, how fast it falls, and past where it is not played. */
export interface DistanceNumbers { nearM: number; rolloff: number; farM: number }

/**
 * How far under its own level a sound is heard at a distance, in dB (0 or less), or null where it is not played.
 * At `nearM` or nearer: its own level. Further: near / (near + rolloff x (distance - near)); with a rolloff of 1 that
 * is the inverse law, 6 dB down for each doubling. Past `farM` it is not played.
 */
export function distanceDb(distanceM: number, numbers: DistanceNumbers): number | null {
  need(numbers, ['nearM', 'rolloff', 'farM'], 'the distance');
  if (!finite(distanceM) || distanceM < 0) throw new Error(`a distance of ${distanceM} m is no distance`);
  if (!(numbers.nearM > 0) || numbers.rolloff < 0 || !(numbers.farM >= numbers.nearM)) throw new Error('the distance: nearM is over 0, rolloff is 0 or more, farM is nearM or more');
  if (distanceM > numbers.farM) return null;
  if (distanceM <= numbers.nearM) return 0;
  return dbOf(numbers.nearM / (numbers.nearM + numbers.rolloff * (distanceM - numbers.nearM)));
}

/**
 * The share of a sound in the left and in the right channel from how far to the right it is heard (-1 wholly left,
 * 0 in the middle, 1 wholly right), by the law of equal power: the two shares squared sum to 1 everywhere, so a
 * sound that moves across keeps one loudness.
 */
export function sidesOf(right: number): { left: number; right: number } {
  if (!finite(right)) throw new Error(`a side of ${right} is no side`);
  const angle = ((Math.min(1, Math.max(-1, right)) + 1) * Math.PI) / 4;
  return { left: Math.cos(angle), right: Math.sin(angle) };
}

/** The size of a room, as `mix.rooms` holds it. */
export interface RoomSize { widthM: number; lengthM: number; heightM: number }
/** How much of the sound each face of the room keeps (0 gives all back, 1 gives nothing back): the floor, the four walls, the top. */
export interface RoomFaces { floor: number; walls: number; top: number }
/** The numbers of a room's ring: the speed of sound, and the number of Sabine's rule (seconds a metre). */
export interface RoomNumbers { speedOfSoundMs: number; sabine: number }
export interface Room {
  volumeM3: number;
  /** The area of its six faces. */
  areaM2: number;
  /** The area that keeps the sound: each face times what it keeps. */
  keepsM2: number;
  /** How long the room rings until it is 60 dB down (Sabine's rule: the number, times the volume, over the area that keeps). */
  ringSeconds: number;
  /** How long a sound travels between two faces on the average (four volumes over the area, over the speed of sound). */
  firstEchoSeconds: number;
}

/** How a room of a size rings. A room whose faces keep nothing has no ring this rule can give: refused. */
export function roomOf(size: RoomSize, faces: RoomFaces, numbers: RoomNumbers): Room {
  need(size, ['widthM', 'lengthM', 'heightM'], 'the size of a room');
  need(faces, ['floor', 'walls', 'top'], 'the faces of a room');
  need(numbers, ['speedOfSoundMs', 'sabine'], 'the ring of a room');
  const { widthM: w, lengthM: l, heightM: h } = size;
  if (!(w > 0 && l > 0 && h > 0)) throw new Error('the size of a room: each of its three sizes is over 0');
  for (const [name, v] of Object.entries(faces)) if (v < 0 || v > 1) throw new Error(`the faces of a room: \`${name}\` is from 0 to 1`);
  if (!(numbers.speedOfSoundMs > 0 && numbers.sabine > 0)) throw new Error('the ring of a room: both numbers are over 0');
  const volumeM3 = w * l * h;
  const floorM2 = w * l;
  const wallsM2 = 2 * (w + l) * h;
  const areaM2 = 2 * floorM2 + wallsM2;
  const keepsM2 = floorM2 * faces.floor + wallsM2 * faces.walls + floorM2 * faces.top;
  if (!(keepsM2 > 0)) throw new Error('a room whose faces keep nothing rings for ever: no ring is given');
  return { volumeM3, areaM2, keepsM2, ringSeconds: (numbers.sabine * volumeM3) / keepsM2, firstEchoSeconds: (4 * volumeM3) / areaM2 / numbers.speedOfSoundMs };
}

/** What may muffle a sound (kit/12-SOUND.md, 8: a shut door; the walker's head under the water). */
export interface MuffleState { behindShutDoor: boolean; headUnderWater: boolean; sourceAboveSurface: boolean }
export interface MuffleNumbers { shutDoorHz: number; underWaterHz: number }

/**
 * Above how many Hz nothing of a sound comes through, or null where nothing muffles it. A shut door: `shutDoorHz`.
 * The head under the water and the sound above the surface: `underWaterHz`. Both: the lower of the two.
 */
export function muffleHz(state: MuffleState, numbers: MuffleNumbers): number | null {
  need(numbers, ['shutDoorHz', 'underWaterHz'], 'the muffle');
  const cuts: number[] = [];
  if (state.behindShutDoor) cuts.push(numbers.shutDoorHz);
  if (state.headUnderWater && state.sourceAboveSurface) cuts.push(numbers.underWaterHz);
  return cuts.length === 0 ? null : Math.min(...cuts);
}

/** The most a play is shifted (`mix.variation`). */
export interface VariationNumbers { pitchCents: number; levelDb: number }
export interface Variation {
  pitchCents: number;
  /** The speed the file plays at for that shift: 2 to the power of the cents over 1200. */
  rate: number;
  levelDb: number;
}

/**
 * The shift of one play in pitch and in level, by seed: two draws of the stream handed in, each from the most
 * down to the most up. The same stream at the same place gives the same shift; nothing else is drawn.
 */
export function variationOf(stream: Stream, numbers: VariationNumbers): Variation {
  need(numbers, ['pitchCents', 'levelDb'], 'the variation');
  if (numbers.pitchCents < 0 || numbers.levelDb < 0) throw new Error('the variation: both numbers are 0 or more');
  const pitchCents = (stream.next() * 2 - 1) * numbers.pitchCents;
  const levelDb = (stream.next() * 2 - 1) * numbers.levelDb;
  return { pitchCents, rate: 2 ** (pitchCents / 1200), levelDb };
}

/** How the speed of a thing is read: at or under `quietSpeedMs` its quietest, at or over `fullSpeedMs` its own level; `quietDb` is how far under its own level the quietest sits. */
export interface ForceNumbers { quietSpeedMs: number; fullSpeedMs: number; quietDb: number }
export interface Force {
  /** From 0, the quietest, to 1, its own level. */
  share: number;
  /** 0 or less: how far under its own level this play sits. */
  levelDb: number;
  /** Which of the cue's files, from 0 (the softest) to `files - 1` (the hardest), in the order the sound list has them. */
  file: number;
}

/** "Speed and force choose the file and its level" (kit/12-SOUND.md, 8): the level in a straight line of dB between the two speeds, the file by equal parts of the way. */
export function forceOf(speedMs: number, files: number, numbers: ForceNumbers): Force {
  need(numbers, ['quietSpeedMs', 'fullSpeedMs', 'quietDb'], 'the force');
  if (!finite(speedMs) || speedMs < 0) throw new Error(`a speed of ${speedMs} m/s is no speed`);
  if (!Number.isInteger(files) || files < 1) throw new Error(`${files} files is no count of files`);
  if (!(numbers.fullSpeedMs > numbers.quietSpeedMs) || numbers.quietSpeedMs < 0 || numbers.quietDb < 0) throw new Error('the force: fullSpeedMs is over quietSpeedMs, and quietSpeedMs and quietDb are 0 or more');
  const share = Math.min(1, Math.max(0, (speedMs - numbers.quietSpeedMs) / (numbers.fullSpeedMs - numbers.quietSpeedMs)));
  return { share, levelDb: -(1 - share) * numbers.quietDb, file: Math.min(files - 1, Math.floor(share * files)) };
}

/** The level of a bed against a near event (`mix.bedsBelowEventsDb` under it). */
export function bedDb(nearEventDb: number, numbers: { bedsBelowEventsDb: number }): number {
  need(numbers, ['bedsBelowEventsDb'], 'the level of a bed');
  if (!finite(nearEventDb)) throw new Error('the level of a near event is not handed in');
  return nearEventDb - numbers.bedsBelowEventsDb;
}

/** One play as it is heard: its level against its own (null: not played), its two sides, where it is, and what muffles it. */
export interface HeardPlay extends Heard { levelDb: number | null; left: number; rightSide: number; muffleHz: number | null }

/** One sound at a place, heard from a head: the distance's level with the play's own shifts added, the two sides, the muffle. */
export function heardPlay(head: Pose, place: Vec3, levelsDb: readonly number[], muffle: MuffleState, numbers: { distance: DistanceNumbers; muffle: MuffleNumbers }): HeardPlay {
  const heard = heardFrom(head, place);
  const far = distanceDb(heard.distanceM, numbers.distance);
  for (const v of levelsDb) if (!finite(v)) throw new Error('a level of the play is no number');
  const sides = sidesOf(heard.right);
  return { ...heard, levelDb: far === null ? null : levelsDb.reduce((sum, v) => sum + v, far), left: sides.left, rightSide: sides.right, muffleHz: muffleHz(muffle, numbers.muffle) };
}
