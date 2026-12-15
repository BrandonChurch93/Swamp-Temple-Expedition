// The two faults of the voice that the two kept takes are held free of (./live.test.ts and
// ../apart-sound/live-whole.test.ts). No test file.
//
// The reader's small rows (f) and (g), ruled by the lead (SB-39 of Dec 14, 2026, point 3): "The behaviour stays as it
// stands in both"; "one check is added in each of the two test files"; "through the two kept takes no tick names
// either fault."
//
// (f) Where the sounds that may not give way alone are more than the config allows at once, the voice asks all of
//     them and names it (src/sound/voice.ts).
// (g) Where a set-back has a cause the config does not have, the voice names it, plays no sound of that set-back
//     and goes on (src/sound/voice.ts).
//
// The wordings are written here once more, as rows of their own, and `madeOnes` asks the voice for each on a made
// row: so a wording that changes in the voice reads red in ./live.test.ts, and the check cannot go blind.
import type { Stream } from '../../src/core/random.ts';
import type { TickEvent } from '../../src/walk/contract.ts';
import { voiceAfter, voiceStart, type VoiceTick, type VoiceWorld } from '../../src/sound/voice.ts';

/** (f): more sounds that may not give way than the config allows at once. */
export const OVER_THE_BOUND = /^more sounds that may not give way are asked at tick \d+ than the config allows at once$/;
/** (g): a set-back with a cause the config does not have. */
export const CAUSE_NOT_KNOWN = /^the set-back of tick \d+ has the cause \d+, which the config does not have$/;

/** Whether a fault of the voice is one of the two. */
export const ofTheTwo = (fault: string): boolean => OVER_THE_BOUND.test(fault) || CAUSE_NOT_KNOWN.test(fault);

/**
 * Made rows. The same tick is handed to the voice twice from its start: once in a world that allows no sound at
 * once, so that the beds alone pass the number; once with a set-back whose cause lies past the config's list.
 * What comes back: the faults of each asking, whole.
 */
export function madeOnes(world: VoiceWorld, tick: VoiceTick, stream: () => Stream): { overTheBound: string[]; causeNotKnown: string[] } {
  const none: VoiceWorld = { ...world, numbers: { ...world.numbers, voices: { ...world.numbers.voices, atOnce: 0 } } };
  const past = Object.keys(world.numbers.setBackCues.causes).length;
  const setBack: TickEvent = { kind: 'setBack', id: 'a made row', cause: past, point: [0, 0, 0], by: 'a made row', flashSeconds: 0, flashTicks: 0 };
  return {
    overTheBound: voiceAfter(none, voiceStart(), tick, stream()).faults,
    causeNotKnown: voiceAfter(world, voiceStart(), { ...tick, events: [...tick.events, setBack] }, stream()).faults,
  };
}
