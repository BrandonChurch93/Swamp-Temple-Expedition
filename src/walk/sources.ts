// What the walk's table is made from: the checked config, the two world files and the sound list.
// The loader of src/core checks the config; this file only names the parts the table reads.
import type { HandRestKeys } from '../capture/hand-rest.ts';
import type { ShowcaseConfig } from '../core/config.ts';

export interface LayoutObstacle { name: string; start_point: number[]; start_unit: string; faces?: number[] }
export interface LayoutSolid {
  name: string; kind: string; moves: boolean; centre: number[]; note?: string;
  shape?: string; size?: number[]; turn_y_deg?: number;
  /** A thing that swings: the axis it lies along, its length along it, and how far it travels to each side. */
  axis?: string; length?: number; travel?: number[];
  /** A thing that comes in before the walk's first act: the line its centre comes along, from where it starts to where it lies (the flat boat of the landing). */
  line_in?: number[][];
  /** A thing that goes along a line from where the layout has it: the line of its centre, from its place on (the flat boat that waits in the escape). */
  line?: number[][];
  /** A thing that crosses the water before the walk's first act: the line it crosses on, from its start to its end (the animal of the landing's arrival; ./arrival.ts). */
  line_before?: number[][];
  /** A second thing of the same solid that goes along a line of its own: that line, from its rest on (the big one of the two alligators of the escape; ./scatter.ts). */
  line_2?: number[][];
}
export interface LayoutArea { id: string; name: string; unit: string; obstacles: LayoutObstacle[]; solids: LayoutSolid[]; path: { p: number[]; stop_s?: number }[]; bounds?: { min: number[]; max: number[] };
  /** The cameras of the area's pictures, each where it stands (./state.ts, presetPlace: the walker on a thing that rides in stands beside the one over it). */
  cameras?: { p: number[] }[];
}
export interface WorldLayout { areas: LayoutArea[] }
export interface InventoryMechanism { name: string; areas: string[] }
/** A cue of the sound list (elevenlabs.list.file). */
export interface SoundCue { id: string; name: string; description: string; priority: string; type: string }
export interface InventoryCreature { name: string }
export interface WorldInventory { areas: { id: string; name: string }[]; mechanisms: InventoryMechanism[]; creatures: InventoryCreature[] }

export interface MessageItem { thing: string; take?: string; dropped: string; leftBehind?: string; returnsTo: string }
export interface HandsItem {
  name: string; hand: string; ridesAt: string; mustCarry: boolean;
  /** The lantern's: the seconds within which the swarm has gathered at its glass, and the least seconds between two taps of a moth on it. */
  swarmGatherSeconds?: number; mothTapLeastGapSeconds?: number;
}
export interface DangerCause { what: string; unit: string; cue: string }
export interface BigCreature {
  name: string; unit: string; area: string; does: string[]; hitsToFall: string;
  /** The spider's: the seconds it stands off between a strike and its next rear. */
  standOffSeconds?: number;
}
export interface SmallCreature { name: string; area: string; does: string }

/** The numbers of walk.build in the config: the unit of each is in its name. */
export interface WalkBuild {
  stepRiseM: number;
  /** The three logs: one swing time, the phase of each log, the reach of the spikes, and the scripted walker's line. */
  logSwingSeconds: number;
  logSwingPhaseTurns: number[];
  logSpikeReachM: number;
  logLineSide: 'right' | 'left';
  logLineGapFromWallM: number;
  logLineStepInAlongM: number;
  /** How long after the walker's return the spider drops again. */
  spiderDropAfterReturnSeconds: number;
  /** The water of the escape: how many times a room's time until it is at a standing walker's eyes, and how far below the eyes it is held while he moves on. */
  escapeWaterStandingTimes: number;
  escapeWaterHeldBelowEyesM: number;
  /** The depth of water at the feet at which the wading speed is full; from dry feet to it the speed comes in with the depth. */
  wadeFullDepthM: number;
  /** The figures of rule 4 of addendum 013 for the lists of free walkers (./free.ts). */
  freeWalkers: { startsApartSeconds: number; standSeconds: number; pressSeconds: number; headBelowM: number; atLeastLists: number };
  /** The walk's timetable of the landing's arrival, in seconds (addendum 009, rule 6; ./arrival.ts). */
  arrival: { crossSeconds: number; underSeconds: number; hiddenSeconds: number; upSeconds: number };
  /** The walk's timetable of the two alligators of the escape, in metres of the boat's line (addendum 009, rule 9; ./scatter.ts). */
  scatter: { startBoatM: number; runBoatM: number; sinkBoatM: number };
  /** The hold under a low roof (./state.ts, sunkOf): how far outside the roof's plan the lowering of the head slopes to nothing. */
  lowRoofMarginM: number;
  /** The stand after a set-back (./state.ts; WalkerPart.stands): the ticks in a row his push has read at rest that end it, and the seconds after the flash went out that end it. */
  setBackRestTicks: number;
  setBackStandSeconds: number;
  /** The floor under the flash (./state.ts; WalkerPart.flashApart): the least seconds from the beginning of one flash to the beginning of the next. */
  flashApartSeconds: number;
}

/** The config as the table reads it. */
export type WalkConfig = ShowcaseConfig & {
  /** A unit's own numbers, each the build's starting number (config, units.<unit>.build): the table reads the times of UNIT_SECONDS (table.ts). */
  units: Record<string, { build?: Record<string, unknown> }>;
  danger: { flashSeconds: number; returnCue: string; causes: DangerCause[] };
  walk: {
    eyeHeightM: number; bodyWidthM: number; walkSpeedMps: number; wadeSpeedMps: number; runSpeedMps: number;
    /** The ground covered by one step (kit/12-SOUND.md: a footstep sounds every one of it). A step of the table is this long (types.ts, ActRow.step). */
    stepLengthM: number;
    /** How far over the water's surface his eyes stand before his head has come up (./steps.ts). */
    headUnderBandM: number;
    /** How long the walk keeps a ring the walker has left on the water, in seconds (./marks.ts). */
    ringKeepSeconds: number;
    /** How strong a ring is that a hand of the walker leaves on the water, from 0 to 1 (./marks.ts). */
    handRingStrength: number;
    /** How many rings of his hands the walk hands on to be drawn at a tick, at most: the newest (./marks.ts). */
    handRingMax: number;
    turn: { snapDegrees: number; smoothDegreesPerSecond: number };
    /** The walk's own numbers, each the build's starting number (config, walk.build). */
    build: WalkBuild;
  };
  clock: { tickHz: number; captureFps: number };
  seed: number;
  hands: { items: Record<string, HandsItem> };
  messages: {
    items: MessageItem[]; neededLater: MessageItem[]; neededLaterNote: string; wayForward: string;
    dropSeconds: number; dropFarM: number; returnSeconds: number; readDistanceM: number;
  };
  creatures: Record<string, BigCreature | SmallCreature[] | string> & { small: SmallCreature[] };
  elevenlabs: { list: { file: string } };
  /**
   * Where a hand rests that no input moves: the three keys of src/capture/hand-rest.ts, the engine's. And the near
   * distance of the engine's camera: the room the eye needs under the stone of a low roof (./state.ts, sunkOf).
   */
  engine: HandRestKeys & { cameraNearM: number };
};

export interface WalkSources {
  config: WalkConfig;
  layout: WorldLayout;
  inventory: WorldInventory;
  /** The cues of the sound list, in its order. */
  cues: SoundCue[];
}
