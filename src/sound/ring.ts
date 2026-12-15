// The ring of a room, as sums (kit/12-SOUND.md, 8: "The files are dry. The engine adds the room"). This file reaches
// for nothing, reads no clock and holds no chance and no number of the mix: the room and the level are handed in.
//
// THE LEVEL (the lead's ruling SB-39 of Dec 14, 2026, point 5): "I RULE A STARTING NUMBER, as I ruled the number of
// voices at once: minus 12 dB, one number for all rooms alike. It is a starting number, not judged by ear by anyone;
// Brandon sets it by listening later". The number is `mix.roomRingDb` of the config (./numbers.ts).
//
// THE FORM is the build's, the one audio/records/live-voice.md held as proposed and not built since the ruling
// SB-12: one delay of the length of the room's first echo, fed back so that the ring is 60 dB down after the room's
// ring length. It is ruled by nobody and heard by nobody. What a room gives back is then a row of echoes, one each
// `delaySeconds`: the first at `firstEcho` times the sound, each later one `feedback` times the one before it.
//
// HOW THE LEVEL IS READ, the build's reading: the number says how far the whole ring stands under the sound itself,
// by energy (the sum of the squares of all its echoes against the square of the sound). So a room that rings long
// and a room that rings short stand alike under the sound, as "one number for all rooms alike" asks; the long one
// has the fainter first echo. A steady tone is not held by that sum: at a pitch whose period goes a whole number of
// times into `delaySeconds` the echoes add up, to `firstEcho / (1 - feedback)` times the tone at the most.
//
// The page's device makes the ring of these three numbers (./device.ts) and the film's mix lays it of the same three
// (pipeline/sound/lib/mix-core.mjs), so that both ring alike. How it sounds is not known here.

/** The room's two times, as the sums of the room give them (./mixing.ts, roomOf; ./voice.ts, RoomAsk). */
export interface RungRoom { ringSeconds: number; firstEchoSeconds: number }
/** The number of the ring: how many dB the whole ring stands against the sound itself (`mix.roomRingDb`; under it is less than 0). */
export interface RingNumbers { ringDb: number }
/** A room's ring: the delay between two echoes, what each echo is of the one before it, and what the first echo is of the sound. */
export interface Ring { delaySeconds: number; feedback: number; firstEcho: number }

/** By how many dB a room's ring is down after its ring length: Sabine's rule names that time so (./mixing.ts, `ringSeconds`: "until it is 60 dB down"). */
const DOWN_AFTER_THE_RING_DB = 60;

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The ring of a room at a level. A room with no time over 0, or a level that is no number, is refused: nothing is filled in. */
export function ringOf(room: RungRoom, numbers: RingNumbers): Ring {
  if (!isNumber(room?.ringSeconds) || !(room.ringSeconds > 0)) throw new Error('the ring of a room: `ringSeconds` is a number over 0');
  if (!isNumber(room?.firstEchoSeconds) || !(room.firstEchoSeconds > 0)) throw new Error('the ring of a room: `firstEchoSeconds` is a number over 0');
  if (!isNumber(numbers?.ringDb)) throw new Error('the ring of a room: `ringDb` is a number');
  // Each echo comes one delay after the one before it; over the ring length the echoes fall by the whole of the rule's dB.
  const feedback = 10 ** ((-DOWN_AFTER_THE_RING_DB / 20) * (room.firstEchoSeconds / room.ringSeconds));
  // The squares of the echoes add up to the square of the first over 1 less the square of the feedback: the first echo is set so that this sum is the level.
  const firstEcho = 10 ** (numbers.ringDb / 20) * Math.sqrt(1 - feedback * feedback);
  return { delaySeconds: room.firstEchoSeconds, feedback, firstEcho };
}
