// The page's line of the next owed act (./hint-line.ts) in a headset's session, where the page's own line is
// not seen: the same sentence as one more line of words in the world (./draw.ts, Words), the kind the hands'
// messages are, drawn by the drawer that draws those (./words.ts). A STAND-IN, as every row of ./hints.json is
// (the lead's ruling of Dec 10, 2026, 10:51 PM MT, the deputy's note n3927: "how it draws is tools' to choose
// from what is already built, the start messages' words in the world being one way; no new look").
// No number of its own: the line stands before the walker's rig, the way it is turned, as far as the world's
// words are read from (messages.readDistanceM), at the height of a walker's eyes over the rig (walk.eyeHeightM),
// its letters as tall as the world's words (engine.wordsLetterHeightM). It reads no clock and writes no state.
// The height in a session (the lead's ruling SS-3 of Dec 14, 2026, thing 5): the page hands in, in the place of
// walk.eyeHeightM, the height of the wearer's own head over the rig's floor as the device had it at the moment the
// line appeared, held between a lowest and a highest height, less a drop (sessionWordsHeightM, below; the keys
// messages.headsetLineLowestM, headsetLineHighestM and headsetLineDropM). It does not follow the head afterwards.
// With the keys' starting numbers a head at walk.eyeHeightM has the line where it stood before, to the last bit.
// Whether a line at that height is comfortable to read in a real headset is UNKNOWN.
import type { Pose, Vec3, Words } from './draw.ts';

/** The id of the line among the words the drawer draws: no message of the config has it. */
export const HINT_WORDS_ID = 'hint';

/** Why the line shows, for the `messages` view. */
export const HINT_WORDS_WHY = 'the next owed act, said in a session';

/** The three numbers of the config the line is placed and sized by. */
export interface HintWordsNumbers {
  /** messages.readDistanceM. */
  readDistanceM: number;
  /** walk.eyeHeightM; in a headset's session, the height read from the wearer's own head (sessionWordsHeightM). */
  eyeHeightM: number;
  /** engine.wordsLetterHeightM. */
  letterHeightM: number;
}

/** The three numbers of the config the height of a line of words is taken by in a session. */
export interface SessionHeightNumbers {
  /** messages.headsetLineLowestM. */
  lowestM: number;
  /** messages.headsetLineHighestM. */
  highestM: number;
  /** messages.headsetLineDropM. */
  dropM: number;
}

/**
 * The height of a line of words over the rig's floor in a headset's session: the height of the wearer's own head
 * over that floor, no lower than the lowest and no higher than the highest, less the drop. The page reads the
 * head once, at the moment the line appears, and hands the answer to hintWordsAt as its `eyeHeightM`.
 */
export function sessionWordsHeightM(headHeightM: number, numbers: SessionHeightNumbers): number {
  return Math.min(numbers.highestM, Math.max(numbers.lowestM, headHeightM)) - numbers.dropM;
}

/** The unit a state of the table lies in: the part of its id before the first dot (`landing.dock`: landing). */
export const unitOfState = (at: string): string => (at.includes('.') ? at.slice(0, at.indexOf('.')) : at);

/** The state of the table a state of the world has the walker in (src/walk/types.ts, Walker), or null where it has none. */
export function tableAtOf(state: unknown): string | null {
  const at = (state as { walker?: { table?: { at?: unknown } } } | null)?.walker?.table?.at;
  return typeof at === 'string' && at !== '' ? at : null;
}

/** Where the line stands: before the rig, the way it is turned in plan, at the height of a walker's eyes over it. */
export function hintWordsAt(rig: Pose, numbers: HintWordsNumbers): Vec3 {
  const [x, y, z, w] = rig.q;
  // The rig's way ahead, (0, 0, -1) turned by its turn, laid flat: a rig that is turned about the upright alone has it whole.
  const ahead: [number, number] = [-2 * (x * z + w * y), -(1 - 2 * (x * x + y * y))];
  const long = Math.hypot(ahead[0], ahead[1]);
  const flat: [number, number] = long > 0 ? [ahead[0] / long, ahead[1] / long] : [0, -1];
  return [rig.p[0] + flat[0] * numbers.readDistanceM, rig.p[1] + numbers.eyeHeightM, rig.p[2] + flat[1] * numbers.readDistanceM];
}

/**
 * The sentence as a line of words in the world, or null where there is no sentence. `at` is the state of the
 * table the walker stands in (tableAtOf): the line is of that state's unit, whose act it names; with no such
 * state there is no line.
 */
export function hintWordsOf(text: string | null, at: string | null, rig: Pose, numbers: HintWordsNumbers): Words | null {
  if (text === null || text === '' || at === null) return null;
  return { is: 'words', id: HINT_WORDS_ID, unit: unitOfState(at), text, at: hintWordsAt(rig, numbers), letterHeightM: numbers.letterHeightM, why: HINT_WORDS_WHY };
}
