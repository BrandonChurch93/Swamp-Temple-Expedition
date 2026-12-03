// The format of a list of inputs: what `npm run walk -- --inputs <file>` plays and the performer's helper writes.
// A list is a JSON file. It names a preset and may name a seed; its steps are read in order. A step is either
// the inputs of ticks as they are (`ticks`), or one thing a person can read (walk to, turn to, look at, reach,
// grip, let go, wait), which the walk's own code turns into the inputs of each tick. Nothing but the inputs of
// a tick ever reaches the state: a step that names a place is steered to from where the walker is, tick by tick.
import type { HandName, TickInputs, Vec3 } from './contract.ts';

/** The name of the format, which a list carries so that an old file is known for one. */
export const INPUT_LIST_FORMAT = 'walk-inputs/1';

export type ListStep =
  /** Walk to a place on the floor ([x, z]), straight, at `share` of the speed for where the walker is (1 where it is left out). */
  | { do: 'walk to'; p: [number, number]; share?: number; run?: boolean }
  /** Turn the rig until it faces this heading, in degrees (0 faces -z, 90 the walker's left when facing in). */
  | { do: 'turn to'; yawDeg: number }
  /** Turn the head to look at a point of the world. */
  | { do: 'look at'; p: Vec3 }
  /** Bring a hand to a point of the world, in `seconds` (at once where it is left out). */
  | { do: 'reach'; hand: HandName; p: Vec3; seconds?: number }
  /** Bring a hand back to where it rests. */
  | { do: 'rest'; hand: HandName }
  /** Close a hand, and open it. */
  | { do: 'grip'; hand: HandName }
  | { do: 'let go'; hand: HandName }
  /** Stand for a while. */
  | { do: 'wait'; seconds: number }
  /** The inputs of ticks, as they are. */
  | { do: 'ticks'; inputs: TickInputs[] };

export interface InputList {
  format: typeof INPUT_LIST_FORMAT;
  /** A line for a person: what the list is for. */
  what?: string;
  /** The preset it starts from (src/capture/presets.ts). */
  preset: string;
  /** The seed, where it is not the config's. */
  seed?: number;
  steps: ListStep[];
}
