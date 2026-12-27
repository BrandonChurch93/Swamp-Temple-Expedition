// The contract of the one state (kit/05-ARCHITECTURE.md, The state; Determinism).
// Every folder that puts something into the walk builds against this file. It holds types only: no three.js,
// no drawing, no clock of the wall. The functions that make and step the state are in ./state.ts.
//
// THE FRAME. Metres, in the frame of world/layout.json: +y is up, -z leads into the site, +x is the walker's
// right when facing in. An angle about y is in degrees, counter-clockwise seen from above: at 0 a thing faces
// -z, at 90 it faces -x (the walker's left). A pose's `q` is a quaternion [x, y, z, w] in the same frame.
//
// THE RIG. The walker has a rig: a point on the floor and a heading (`walker.rig`). The poses of an input are
// in the rig's frame: its origin is the rig's point, its -z the rig's heading. A headset gives the tracked
// poses as they are; a desktop and the performer give a head at the walker's eye height and hands where they
// aim them. The body (round, walk.bodyWidthM across) stands under the head: `walker.feet`.
//
// ONE TICK, in this order, always (stepState in ./state.ts):
//   1. The walker turns and moves by the inputs, against the ground of every system and against the moving
//      shapes that are solid, as they stood after the tick before.
//   2. Every system steps, in the order they are gathered. Each reads the state of the tick before (`before`,
//      every slot of it) and the walker as moved in this tick, and returns its own slot for this tick. It
//      reports an act of the table with `act`, asks for a set-back with `setBack`, sets off a cue with `cue`.
//   3. The walk takes what moves of every system as it stands now. A walker who stands on a floor that moves
//      is carried with it. A shape with `touch` that meets the walker's body asks for the set-back, like a
//      system's `setBack`.
//   4. If a set-back was asked for: the table gives the row of the obstacle the walker is in; the walker
//      stands at its point; the flash starts; every system's `putBack` puts its part of that obstacle back.
//
// WHAT ANOTHER FOLDER WRITES. One file, `systems.ts`, at the root of its folder, that exports one name:
//
//     export const systems: readonly System[] = [ ... ];
//
// ./systems.ts gathers them in this order and no other, each list in its own order:
//     src/scenes/systems.ts     a system for each unit of an area: its ground, its mechanisms
//     src/hands/systems.ts      the hands and the tools, where each rides; the pick-up messages
//     src/creatures/systems.ts  a system for each creature
// A folder whose file is not there yet gives no system, and the walk runs without it. A system's `name` is its
// slot in `state.slots`: a unit's id for a unit, a creature's key for a creature, as the config has them. Two
// systems never share a name. The type of a slot is declared by the folder that owns it, beside its system:
// `System<TheirSlot>`, read back by others with `slotOf<TheirSlot>(state, name)` of ./state.ts.
//
// THE RULES OF A SYSTEM. `make` and `step` are pure: the same seed, preset, inputs and state give the same
// slot. No wall clock and no draw of the language's own (src/walk/clock.test.ts): chance is drawn from `stream()`,
// which is the seeded generator of src/core/random.ts with a stream of the system's own name, made new for
// each tick from the seed, so that nothing of it has to be kept. A slot is plain data (numbers, strings,
// booleans, lists and records of them): it is copied, compared and written into a take. `step` returns the
// slot of this tick and never changes the one it was given, nor anything else of `before`.
// A thing that is a function of the tick (a swinging log until its rope is cut) keeps no state for it: its
// `moving` reads the tick.
//
// A change to this file is a message to the lead first, with the reason: the other folders build against it.
import type { Stream } from '../core/random.ts';
import type { WalkSources } from './sources.ts';
import type { ActRow, Input, SetBackRow, StepResult, WalkEvent, WalkTable, Walker } from './types.ts';

/** [x, y, z] in metres, in the frame of world/layout.json. */
export type Vec3 = [number, number, number];
/** A turn in space: [x, y, z, w]. */
export type Quat = [number, number, number, number];
/** Where a thing is and how it is turned. */
export interface Pose { p: Vec3; q: Quat }

/** The walker's two hands, in the config's words for them (hands.items, `hand`). */
export type HandName = 'main' | 'other';

/** The inputs of one tick. A desktop, a headset and the performer all give this and nothing else. */
export interface TickInputs {
  /** The head, in the rig's frame. Its height above the rig's floor is the height of the eyes. */
  head: Pose;
  /** Both hands, in the rig's frame. */
  hands: Record<HandName, Pose>;
  /** True while a hand is closed. A hand grips at the tick it closes and lets go at the tick it opens. */
  grip: Record<HandName, boolean>;
  /**
   * The move asked for, along the ground, from where the head faces: `forward` and `right`, each from -1 to 1. Their length
   * is the share of the speed the config gives for where the walker is; a length over 1 counts as 1.
   * `run` asks for walk.runSpeedMps on dry ground.
   */
  move: { forward: number; right: number; run: boolean };
  /** The turn of the rig asked for in this tick, in degrees, to the left: a snap in one tick, a smooth turn a little each tick. */
  turnDeg: number;
}

/** A box as world/layout.json writes one: its centre, its size along x, y and z, and its turn about y. */
export interface BoxShape { kind: 'box'; centre: Vec3; size: Vec3; turnYDeg: number }
/** An upright round thing: the centre of its whole height, its radius and its height. */
export interface RoundShape { kind: 'round'; centre: Vec3; radiusM: number; heightM: number }
export type Shape = BoxShape | RoundShape;

/**
 * The top of a shape is a floor: the walker may stand on it. He comes onto it by a rise or a drop he can step.
 * `fall` marks a floor he can also come down onto from any height above it: where a fall is in the plan
 * (the bed beside the broken end of the boardwalk). What a fall does is its system's to say (`setBack`).
 * `notIn` names units of the table: while the table stands in a state of one of them it is no floor of the walk
 * (the bed under the crossing in the escape, where the crossing is "crossed by boat, not on foot":
 * kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rule 3; the lead's ruling of Dec 3, 2026,
 * 8:44 PM MT, point 7). It is drawn as ever, and in every other state it is a floor like any.
 * `ground` names what the floor is made of, for the walker's steps: the walk gives one step cue for every
 * walk.stepLengthM he covers on it, of the row that kind picks (./steps.ts, SURFACES; kit/12-SOUND.md, Footsteps
 * by surface). The unit that hands the floor in names it; a floor that names none has no step cue. Water he
 * wades in needs no kind: its depth at his feet picks the row.
 */
export interface Floor { id: string; shape: Shape; fall?: boolean; notIn?: readonly string[]; ground?: GroundKind }
/** What a floor is made of: the boat's deck, old planks, a plank that creaks under his weight, mud, wet stone, stone with leaf litter and roots. */
export type GroundKind = 'deck' | 'planks' | 'creaking plank' | 'mud' | 'stone' | 'litter';
/** A shape that stops the walker's body: a wall, a pillar, a thing in the way. */
export interface Solid { id: string; shape: Shape }
/** Water: the top of the shape is its surface. How deep it is at a place is the surface less the floor there. */
export interface Water { id: string; shape: Shape }
/** Where a state of the table is in the world: the walker is in that place when his feet stand inside the shape, seen from above. */
export interface Place { state: string; shape: Shape }
/**
 * A roof over the way: a solid that world/layout.json lists as a ceiling, as it stands still. It stops nobody and
 * is no solid of the ground. The walk reads only its underside and its plan: where a head would stand in its stone
 * the walk lays the head and both hands lower (WalkerPart.sunkM).
 */
export interface Ceiling { id: string; shape: Shape }

/**
 * What a unit hands the walk once, as it stands at every tick: plain data, in metres.
 * The walker cannot leave the floors: where no floor is under his feet he cannot go.
 */
export interface Ground {
  floors: Floor[];
  solids: Solid[];
  waters: Water[];
  places: Place[];
  /**
   * The layout's ceilings, each once, by the unit that hands the layout's solids in; a unit that has none leaves the
   * list out. Read by the hold under a low roof alone (./state.ts, placed); the moving never reads it: a roof stops
   * nobody (the lead's ruling of Dec 9, 2026, 12:23 AM MT, point 5b).
   */
  ceilings?: Ceiling[];
  /** Still, axis-aligned solids too low to stop the body whose closed footprint excludes the sole alone. */
  soleObstacles?: BoxShape[];
  /** Outside a low stone along z, a wing ends at a tread wide enough to walk round the stone.
   * These are the shapes already in solids and floors, not extra ground. */
  wingReturns?: { stone: BoxShape; wing: BoxShape; tread: BoxShape }[];
}

/** A thing that moves, as it stands at one tick: a swinging log with its spikes, the rolling door, a piece that falls. */
export interface MovingShape {
  id: string;
  /** The shape at this tick. A log with its spikes is the box of the whole, or a box for the log and one for each row of spikes. */
  shape: Shape;
  /** It stops the walker's body like a wall (the round door; a log that lies fallen). */
  solid: boolean;
  /** The box of a log already lying on the floor, not one stopped in midair. */
  fallenLog?: true;
  /** On a solid: even the last part above the floor stops the body. A sinking door is never a step. */
  blocksStep?: true;
  /** Meeting the walker's body gets the walker: the set-back of the obstacle the walker is in. */
  touch: boolean;
  /**
   * Where it leads a body it stops: a point of the plan (x, z). The part of his move that slides along its side
   * then goes toward that point, as long as his whole move, whichever way it lay (./state.ts, `alongLed`): he is
   * turned along it by his own walking and moved by nothing else. Left out: he slides the way his move lies. A
   * solid one alone leads. (The side that steers him into the round door's last gap in the escape names the gap.)
   */
  leadsTo?: readonly [number, number];
}

/** What a system hands the walk at every tick: its moving shapes, the water that rises or falls, and a floor that moves. */
export interface Moving {
  shapes: MovingShape[];
  /** Water whose surface moves (the rooms of the escape). It counts with the waters of the ground. */
  waters: Water[];
  /**
   * A floor that moves: the two boats, and nothing else (kit/02-SUBJECT.md, Moving and hands). The walker who
   * stands on one is carried with it, by as much as it moved since the tick before. It keeps its id from tick to tick.
   */
  floors: Floor[];
}

/** What is fixed for the whole walk: made once by makeWorld (./state.ts) and never changed. */
export interface World {
  /** The config, world/layout.json, world/inventory.json and the sound list, as loaded. */
  sources: WalkSources;
  /** The state table of Phase 1. */
  table: WalkTable;
  /** The systems, in the order they step. */
  systems: readonly System[];
  /** The ground of every system, in one. */
  ground: Ground;
  /** The length of a tick in seconds: 1 over clock.tickHz. */
  tickSeconds: number;
}

/** The walk's own part of the state: where the walker is, the set-back, and the state of the table. */
export interface WalkerPart {
  /** The rig: its point on the floor and its heading. */
  rig: { p: Vec3; yawDeg: number };
  /** The head and both hands at this tick, in the world's frame. The head's place is the eyes. */
  head: Pose;
  hands: Record<HandName, Pose>;
  /** True while a hand is closed. */
  grip: Record<HandName, boolean>;
  /**
   * How far the head and both hands are laid lower than the inputs give them, in metres, so that no head stands in
   * the stone of a roof (Ground.ceilings): the head's height over the roof's underside and the room the eye needs
   * under it, whole where the head stands under the roof's plan and sloping to nothing outside its edge. Left out
   * where it is 0. `rig.p` stays the point on the floor; a headset's own rig is lowered by this much by the engine,
   * since the wearer's head is his own (the lead's ruling of Dec 9, 2026, 12:43 AM MT, on the low roof).
   */
  sunkM?: number;
  /** The middle of the body on the floor, under the head. */
  feet: Vec3;
  /** The surface of the water at the feet, or null on dry ground; and how deep it is there. */
  waterYM: number | null;
  depthM: number;
  /** The gait of this tick. */
  gait: 'still' | 'walk' | 'wade' | 'run';
  /** The set-back point of the obstacle the walker is in, where the table's state has one. */
  setBack: { id: string; point: Vec3 } | null;
  /** The ticks of the flash that are left; 0 when no flash runs. */
  flashTicks: number;
  /**
   * The stand after a set-back: he stands for the ticks of danger.flashSeconds, by the flash's own count where
   * the set-back laid one and by `holdTicks`, counted down, where it laid none; then till the first of two,
   * `restTicks` at walk.build.setBackRestTicks (the ticks in a row whose inputs held no move, TickInputs.move,
   * since the set-back) or `outTicks` at walk.build.setBackStandSeconds (the ticks since that time was out).
   * While it is there, and while a flash runs, the move of the inputs is taken as none: he stands where the
   * set-back put him. The turn, the head and the hands are taken as ever, and what carries him carries him on
   * (How danger works; the lead's rulings VD-12, VD-14 and VD-19 of Dec 14, 2026). Left out where he does not.
   */
  stands?: { restTicks: number; outTicks: number; holdTicks?: number };
  /**
   * The floor under the flash: the ticks that have yet to pass before a set-back may lay a new flash, counted
   * down by one a tick from walk.build.flashApartSeconds in the tick a flash began. A set-back that comes while
   * more than 1 is left puts him back as ever, with its stand and its cues, and lays no flash: a flash that runs,
   * runs out as it was (kit/02-SUBJECT.md, How danger works: never a strobe; the lead's ruling VD-17 of
   * Dec 14, 2026). Left out at 0: where no flash began within that time.
   */
  flashApart?: number;
  /** The state of the table of Phase 1: its state row, the tools, the fight. */
  table: Walker;
  /**
   * Where a step of the table is counted from (types.ts, ActRow.step): where his feet stood as the table came to
   * the state it stands in, or the farthest forward they have stood there since. Only in a state that such an
   * act leaves, and not while he has only gone back since he walked into it.
   */
  stoodAt?: Vec3;
  /** The ground his own moving has covered since his last step, in metres (./steps.ts). Left out where it is 0. */
  trodM?: number;
  /** True from the tick his head went under the water he stands in till it has come up again (./steps.ts, headOf). */
  headUnder?: true;
}

/** The slots of the systems, by their names. The folder that owns a system declares the type of its slot. The walk reserves WALKER_SLOT (./marks.ts) for a water mark or remaining rings, and LAMP_SLOT (./lampstep.ts) for a gathering or thinning swarm and its last contact. */
export interface Slots { [system: string]: unknown }

/** The one state. Plain data: it can be copied, compared and written down. */
export interface WorldState {
  /** The ticks stepped since the state was made. */
  tick: number;
  seed: number;
  preset: string;
  walker: WalkerPart;
  slots: Slots;
}

/** What a system is given to make its slot at a preset. */
export interface MakeContext {
  world: World;
  seed: number;
  /** The name of the preset, one of src/capture/presets.ts. */
  preset: string;
  /** The state of the table at the preset: which state row, which tools are where. A system makes its part to fit it. */
  table: Walker;
  /** The walker as the preset places him. */
  walker: WalkerPart;
  /** A stream of this system's own, new for this preset. `part` names a second one under it. */
  stream(part?: string): Stream;
}

/** What a system is given at a tick. */
export interface TickContext {
  world: World;
  seed: number;
  /** The number of the tick being made: `before.tick + 1`. */
  tick: number;
  /** The inputs of this tick. */
  inputs: TickInputs;
  /** The state of the tick before, whole: read it, never change it. */
  before: WorldState;
  /** The walker as moved in this tick. */
  walker: WalkerPart;
  /** True at the one tick a hand closes, and at the one tick it opens. */
  gripped: Record<HandName, boolean>;
  letGo: Record<HandName, boolean>;
  /** A scene marks the hand whose grip an accepted act used. Shared for this tick only;
   * the hands still see the original closing and opening edges. */
  readonly claimedGrip?: Partial<Record<HandName, true>>;
  /** A scene may cut off a resting centre or offer the finite boxes it
   * closed. The hands supply the resting shape. Shared for this tick only. */
  readonly dropRule?: {
    cutOff?: (centre: Vec3) => boolean;
    justClosed?: boolean;
    meetsStone?: (overlaps: (stone: BoxShape) => boolean) => boolean;
  };
  /** The state of the table now: the acts taken earlier in this tick are in it. */
  table(): Walker;
  /** Checks a competing grip against the current table and floor without committing
   * a step or reporting events. Only act can put the thing in a hand. */
  canPickUp?(thing: string, palm: Vec3): boolean;
  /** The same solids as the walk uses, never an inferred wall from a stage.
   * Fallen logs guard the lamp; the closed Causeway guards the disc. No boat. */
  readonly dropGround?: {
    logs: readonly BoxShape[];
    causewayVines?: BoxShape;
    /** Exact moving floors of this move, even when empty. */
    readonly movingFloors?: readonly Floor[];
    readonly resting?: {
      readonly floors: readonly Floor[];
      readonly carriers: readonly Floor[];
      readonly touches: readonly Shape[];
      readonly barriers: readonly [BoxShape];
    };
    readonly reseat?: {
      readonly at: 'causeway.open' | 'gate.socket';
      readonly floors: readonly Floor[];
      readonly touches: readonly Shape[];
    };
    stops: readonly Shape[];
    holes: readonly Shape[];
    waters: readonly Water[];
  };
  /** A stream of this system's own, new for this tick. `part` names a second one under it. */
  stream(part?: string): Stream;
  /**
   * Reports an act of the table: a verb and a thing of its rows (a vine cut, the disc fitted, a hit landed).
   * The table steps at once and says whether the act held from the state it is in. `p` is where it happened;
   * `met` is what a thing met, for a row whose cue goes by it (wood, stone, water, mud, reeds).
   */
  act(input: Input, where?: { p?: Vec3; met?: string }): StepResult;
  /** Asks for the set-back of the obstacle the walker is in. `by` says in a word what got the walker. False where the table has no set-back there. */
  setBack(by: string): boolean;
  /** Sets off a cue of the sound list that no row's act carries by itself (a bed, a sound that runs while a hand turns). */
  cue(id: string, p?: Vec3): void;
}

/** What a system is given when a set-back has put the walker back. */
export interface PutBackContext {
  world: World;
  seed: number;
  tick: number;
  before: WorldState;
  /** The walker, at the set-back point. */
  walker: WalkerPart;
  /** The row of the set-back in the table: the obstacle, its point, the state the walker is put back to. */
  row: SetBackRow;
  stream(part?: string): Stream;
}

/** A system: what a folder hands the walk so that its part of the state is made at a preset and stepped at a tick. */
export interface System<S = unknown> {
  /** Its slot in `state.slots`. */
  name: string;
  /** Its ground, once: the floors, the solids, the waters and the places of the table's states. */
  ground?(sources: WalkSources): Ground;
  /** Its slot at a preset. */
  make(at: MakeContext): S;
  /** Pure check on the prior slot. False defers only this automatic going, not movement or the systems' steps. */
  permitsGoing?(slot: S, act: ActRow, world: World): boolean;
  /** Its slot at this tick, from the one of the tick before. */
  step(slot: S, tick: TickContext): S;
  /** Purely reanchor this tick's slot to the final walker after a floor translation. No second step. */
  carriedByFloor?(slot: S, walker: WalkerPart, world: World, delta: Vec3): S;
  /** Its moving shapes and waters as they stand with this slot at this tick. */
  moving?(slot: S, tick: number, world: World): Moving;
  /** Its slot after a set-back: its part of the obstacle put back as kit/02-SUBJECT.md, How danger works, says for it. */
  putBack?(slot: S, back: PutBackContext): S;
}

/** What happened in a tick, for the take and for the drawing. */
export type TickEvent =
  /** A sound cue set off: its id in the sound list, the row or the system that named it, and where, when that is known. */
  | { kind: 'cue'; cue: string; from: string; p?: Vec3 }
  /** The table stepped: the act's row and one thing that happened by it. */
  | { kind: 'table'; act?: string; event: WalkEvent }
  /** A set-back: the obstacle's row, its cause in danger.causes, the point, what asked for it, and the flash it laid: 0 and 0 where it laid none (WalkerPart.flashApart). */
  | { kind: 'setBack'; id: string; cause: number; point: Vec3; by: string; flashSeconds: number; flashTicks: number }
  /** A moving shape met the walker's body, whether or not it sets back. */
  | { kind: 'touch'; system: string; shape: string }
  /** A report or an ask that did not hold, with the reason. */
  | { kind: 'refused'; system: string; what: string; why: string };

/** What a tick gives back. */
export interface Stepped { state: WorldState; events: TickEvent[] }
