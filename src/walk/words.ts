// The metres of the pick-up messages (kit/02-SUBJECT.md, The pick-up messages): where the dropped words of a
// thing show. Above the thing while the walker is no more than messages.dropFarM from it; beyond that, and at
// the shut way forward, at messages.readDistanceM from his eyes, in the direction of the thing.
// The system of the messages draws nothing here: it asks where, and shows the words there.
import type { Vec3 } from './contract.ts';
import type { WalkTable } from './types.ts';

export interface WordsPlace {
  /** above: over the thing itself, as the look of the messages floats them. toward: before the walker, toward the thing. */
  where: 'above' | 'toward';
  /** The thing's own place for `above`; for `toward` the point at reading distance from the eyes, at their height. */
  p: Vec3;
  /** How far the walker is from the thing, on the plan, in metres. */
  awayM: number;
}

/**
 * Where the dropped words of a thing show for a walker whose eyes are at `eyes`. `atShutWay` is the walker at the
 * way forward that is shut for want of the thing: there the words show at reading distance however near the thing lies.
 * The direction is taken on the plan, so that the words stand at the height of the eyes and not on the floor.
 */
export function wordsPlace(numbers: Pick<WalkTable['numbers'], 'dropFarM' | 'readDistanceM'>, thing: Vec3, eyes: Vec3, atShutWay = false): WordsPlace {
  const [dx, dz] = [thing[0] - eyes[0], thing[2] - eyes[2]];
  const awayM = Math.hypot(dx, dz);
  // A thing right under the eyes has no direction: its words stay above it.
  if (awayM === 0 || (!atShutWay && awayM <= numbers.dropFarM)) return { where: 'above', p: [thing[0], thing[1], thing[2]], awayM };
  const reach = Math.min(numbers.readDistanceM, awayM);
  return { where: 'toward', p: [eyes[0] + (dx / awayM) * reach, eyes[1], eyes[2] + (dz / awayM) * reach], awayM };
}
