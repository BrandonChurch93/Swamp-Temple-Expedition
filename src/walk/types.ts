// The walk as a state table (kit/08-BUILD-ORDER.md, Phase 1, step 1): the types of its rows.
// Data only: nothing here draws, and nothing here knows three.js or a browser.

/**
 * Where a tool is. found: where the world has it, not yet taken. rides: on its holder. down: let go, within reach.
 * lost: where it cannot be reached. done: it has done its work and stays where the walker put it.
 */
export type ToolPlace = 'found' | 'hand' | 'rides' | 'down' | 'lost' | 'done';

/** A row that rests on a point of kit/02-SUBJECT.md, Points the pictures do not settle. */
export interface OpenMark {
  /** The start of the point's own line in that section: its number, or the first words of an unnumbered line. */
  point: string;
  /** The reading the table takes, short. */
  reading: string;
  /** True where the section rules the point; false where it leaves the reading to the builder. */
  ruled: boolean;
  /** For a point that is not of that section (a call of the manager's on lines elsewhere): the first words of each line of kit/02-SUBJECT.md it rests on. */
  where?: string[];
}

/**
 * What a thing meets, where the world and not the table knows it (wood, stone, water, mud, reeds):
 * the row names every cue it may set off, and the world gives the one of what was met, at the place of contact.
 */
export interface Meets {
  what: string;
  /** The id of the cue in the sound list. */
  cue: string;
  /** Where the config gives it a time (addendum 006, rule 11): the seconds within which it has come up, once what the row tells holds. */
  withinSeconds?: number;
  /** Where the config gives it a time: the least seconds between two of it. */
  leastGapSeconds?: number;
}

export interface StateRow {
  id: string;
  area: string;
  unit: string;
  what: string;
  /** A thing let go here cannot be reached (messages.unreachable): under the water of the escape, or left as the boat goes. */
  noReach?: boolean;
  /** The unit of the room it stands in, where that is not the area's own unit (the escape runs through the rooms of the way in). */
  room?: string;
  /** The state whose place in the world this one shares: the same spot, later in the walk. A thing set down in one is within reach in the other. */
  place?: string;
  /** Where things put down belong when distinct movement places share one floor. */
  dropPlace?: string;
  /**
   * The stop of the layout's path of its unit at which a state made by a preset of the unit stands, counted from 0,
   * where that is not the path's first point: the stop at which the row's words hold (the lead's call of Dec 3,
   * 2026, 5:44 AM MT, on the foot of the stair of the flooded room, waist-deep; his ruling of Dec 3, 2026, 9:00 AM MT,
   * on the cell of the side room, whose path starts in the pool of the room before).
   */
  stop?: number;
  /**
   * A preset of this state's own id starts the world in it (the lead's note n3041 of Dec 5, 2026, 1:33 PM MT: one
   * preset that starts the world at the fight, for the still beside S08): the walker as he first stands in it
   * along the outline, at this stop of the layout's path of its unit, counted from 0, facing along the path. No
   * other preset reads it: the preset of the unit and the set-backs' presets stand where they stood.
   */
  enters?: { stop: number };
  open?: OpenMark;
}

/** What an act asks of the tools. */
export interface Needs {
  /** Each of these is with the walker: in a hand or in the place where it rides. */
  withWalker?: string[];
  /** Each of these is in a hand. */
  inHand?: string[];
  /** Each of these rides, so that both hands are free of it. */
  riding?: string[];
}

export interface ActRow {
  id: string;
  area: string;
  from: string;
  verb: string;
  thing?: string;
  to: string;
  /** walker: the walker does it. danger: it gets the walker (a set-back). */
  by: 'walker' | 'danger';
  needs?: Needs;
  /** The tool this act puts into the walker's hand for the first time. */
  gives?: string;
  /** The tool this act uses up: it leaves the hand and stays where the act puts it. */
  uses?: string;
  /** The things whose dropped words wait while this act is done: their count starts when it ends. */
  holdsWords?: string[];
  /** The act that counts a hit on a creature; the creature's id. */
  hits?: string;
  /** Where this act goes once the creature has taken its hits. */
  toWhenDown?: string;
  /** For things that are worked in an order: this act works the right one of its state, or one out of its turn. */
  turn?: 'right' | 'wrong';
  /**
   * The act is the passing of a line: the line through a set-back point, across the way (kit/02-SUBJECT.md, How
   * danger works: "A room counts as come into when he passes its point going out"). out: the point of the
   * set-back that returns to this act's `to`, passed going on. back: the point of the set-back that returns to
   * this act's `from`, or that `from` is of the obstacle of, passed going back. The walk sets the act off from where the walker's feet are.
   */
  line?: 'out' | 'back';
  /**
   * The act is a step of the walker's feet, between two states that are one place (kit/02-SUBJECT.md, What the
   * walker can do: "It rears before each strike. Step back, then hit it"). His feet stand in the place of both
   * states, so the place cannot tell the act; the feet do. back: they have gone the ground of one step
   * (walk.stepLengthM) back, against the way the set-back of this act's `from` faces, from where they stood as
   * the table came to `from`. Where he walked into `from` going back, the step is counted from where he first
   * stands or goes forward there; where he steps in again, from the farthest forward he has stood. The walk sets
   * the act off from where the walker's feet are (contract.ts, WalkerPart.stoodAt).
   */
  step?: 'back';
  /**
   * The act is told by the walker's head against the water he stands in, between two states of one water
   * (kit/02-SUBJECT.md, Ring heads and the far door: "one is found by putting the head under the water").
   * His feet stand where both states are, so the place cannot tell the act; his eyes do. under: they are
   * below the surface of the water at his feet. up: they are at that surface or above it, or he stands in no
   * water. The walk sets the act off from the walker's head and the waters of the world, standing and rising.
   */
  head?: 'under' | 'up';
  /** The way forward of messages.wayForward. */
  wayForward?: boolean;
  /** The cues of the sound list that this act sets off, by their ids there. */
  cues?: string[];
  open?: OpenMark;
}

export interface MechanismRow {
  /** The mechanism's name in world/inventory.json. */
  id: string;
  area: string;
  /** The acts that set it off. */
  setOffBy: string[];
  /** The inputs of the hands that set it off, in every state from this area on. */
  hands?: string[];
  changes: string;
  /** How long its change takes, in seconds, where the unit's own numbers in the config give it a length (units.<unit>.build). */
  lastsSeconds?: number;
  /** The cues of the sound list that it sets off, by their ids there. */
  cues?: string[];
  /**
   * Its change comes after the act that sets it off, at a moment of the world's (the wave that is born as the boat
   * leaves, reaches the boat, and has passed it): the unit's system gives its cues then, each once, by `cue` of the
   * step (./contract.ts), and the walk gives none of them at the act.
   */
  cuesLater?: true;
  /**
   * Its cues are given by the unit's system, each at the tick and the place of an event of its own, as often as
   * that happens (what falls in the escape: a block that breaks on the floor, a root that snaps overhead), by `cue`
   * of the step (./contract.ts), and the walk gives none of them at the act. Unlike `cuesLater`, none of them is a
   * moment the route waits for: whether one falls in a walk, and how often, is the system's.
   */
  cuesAtEvents?: true;
  open?: OpenMark;
}

export interface SetBackRow {
  /** The obstacle's name in world/layout.json. */
  id: string;
  area: string;
  /** The index of its cause in danger.causes. */
  cause: number;
  /** What gets the walker: danger.causes[cause].what. */
  what: string;
  cue: string;
  /** The cues it sets off: its own and the cue of the return (danger.returnCue). */
  cues: string[];
  /** The states in which it can get the walker. */
  obstacle: string[];
  /** The state the walker is put back to. */
  to: string;
  /** The set-back point and the unit it stands in, from world/layout.json. */
  point: number[];
  pointUnit: string;
  open?: OpenMark;
}

export type MessageKind = 'take' | 'dropped' | 'leftBehind';

export interface MessageRow {
  /** `<thing>.<key>`, the thing and the key of its words in messages. */
  id: string;
  thing: string;
  kind: MessageKind;
  words: string;
  area: string;
  shows: string;
  clears: string;
  /** The cues it sets off; none while a message is floating words (messages.soundNote). */
  cues?: string[];
  open?: OpenMark;
}

export interface BeatRow {
  /** The creature: a key of creatures, or the name of one of creatures.small. */
  creature: string;
  /** The index in the creature's `does`; -1 for a small creature, whose `does` is one line. */
  does: number;
  /** The config's own words for it. */
  words: string;
  /** For a line of creatures.small that tells more than one thing: the words of the part this row is. */
  part?: string;
  area: string;
  /** What sets it off: an act, or the walker coming to a state. */
  on: { act: string } | { state: string };
  /**
   * Where a beat on a state begins later than the coming to it: what it waits for in that state and how it then
   * goes, in words. Its cues fall then, given by the creature's own code (the two alligators of the escape, which
   * lie at their rests until the wave is in sight from the boat: ./scatter.ts).
   */
  then?: string;
  /**
   * Where a beat on a state begins with the coming to it and goes by a timetable of the walk's: how it goes there,
   * in words. The creature's own code lays the animal by the timetable itself (the animal of the landing's
   * arrival, which crosses behind the boat as it glides in: ./arrival.ts).
   */
  goes?: string;
  /** The cues of the sound list that the beat sets off, by their ids there. */
  cues?: string[];
  /**
   * On a beat that an act sets off: the beat begins at a moment of the creature's, which may lie before the act or
   * after it (the spider's stand-off, which begins as its strike ends, whether the walker has stepped back by then
   * or not). The creature's own code gives its cues then, from its body, once each time the beat begins, by `cue`
   * of the step (./contract.ts), and the walk gives none of them at the act. The row keeps the cues by their ids:
   * the creature's code reads them there.
   */
  cuesLater?: true;
  /** How long the beat lasts, in seconds, where the config gives it a length (addendum 006, rule 11). */
  lastsSeconds?: number;
  open?: OpenMark;
}

/**
 * An act that changes no state: the walker does it, the world answers, and the walk stays where it was.
 * `holds`: in every state, or in the states named.
 */
export interface FreeRow {
  /** `free:<verb>` or `free:<verb>:<thing>`. */
  id: string;
  verb: string;
  thing?: string;
  holds: 'every state' | string[];
  needs?: Needs;
  /** What it asks for that the table does not carry, in words. */
  asks?: string;
  /** The mechanism of world/inventory.json it belongs to, where that file has one for it. */
  mechanism?: string;
  /** What answers: the first words of its line in kit/02-SUBJECT.md, What the walker can do. The copy prints that line's own words. */
  kit: string;
  /** The table's own words for this act. */
  what: string;
  cues: string[];
  meets?: Meets[];
  open?: OpenMark;
}

/** An input of the hands and a thing: the cues it sets off. The inputs of the hands hold in every state. */
export interface HandRow {
  verb: string;
  thing: string;
  what: string;
  cues: string[];
  meets?: Meets[];
}

/** A bed of the sound list that an event starts and an event ends: the acts, by their ids. No act in `ends`: it runs to the end of the walk. */
export interface BedRow {
  cue: string;
  starts: string;
  ends: string[];
  open?: OpenMark;
}

/** A cue that no act of the walker and no event of the walk sets off, with the reason in a few words. */
export interface NoEventRow {
  cue: string;
  why: string;
}

export interface ToolRow {
  id: string;
  name: string;
  /** True for a thing of messages.items: the way forward is shut without it. */
  mustCarry: boolean;
  /** Where it rides; null where hands gives it no place to ride. */
  ridesAt: string | null;
  returnsTo: string;
  /** The place the words of returnsTo mean. */
  returnPlace: ToolPlace;
  /** The hands it fills while it is held: two for a thing hands gives to both, else one. */
  hands: number;
  /** The state where it is found, and the area of that state. */
  foundIn: string;
  foundArea: string;
}

/** One input of a list. `seconds` is for `wait`. */
export interface Input {
  verb: string;
  thing?: string;
  seconds?: number;
  /** Passed over where the state has no such act: for the hits a fight may not need. */
  ifHere?: boolean;
}

export interface AreaRows {
  area: string;
  unit: string;
  name: string;
  states: StateRow[];
  acts: ActRow[];
  mechanisms: MechanismRow[];
  setBacks: SetBackRow[];
  messages: MessageRow[];
  beats: BeatRow[];
  /** The acts of the outline in this area, in order. */
  outline: Input[];
  /** The outline's acts that an optional side way adds; left out, the route is still finished. */
  optional: Input[];
}

export interface WalkTable {
  first: string;
  last: string;
  /** In route order. */
  areas: AreaRows[];
  tools: ToolRow[];
  numbers: {
    /** The fixed clock rate for a one-tick hand wait. Other waits still name seconds. */
    tickHz: number;
    dropSeconds: number;
    dropFarM: number;
    returnSeconds: number;
    readDistanceM: number;
    /** The walker's hands: the single hands that hands.items names. */
    hands: number;
    flashSeconds: number;
    returnCue: string;
    /** The fewest and the most hits a creature takes to fall, by creature id. */
    hitsToFall: Record<string, { min: number; max: number }>;
  };
  wayForward: string;
  /** The start of the walk: what happens before the walker's first act, and its cues. */
  start: { what: string; cues: string[] };
  /** The acts that change no state. */
  free: FreeRow[];
  /** The inputs of the hands, a thing each, with their cues. */
  handRows: HandRow[];
  beds: BedRow[];
  noEvent: NoEventRow[];
  /** The name of every cue the table names, from the sound list, for the copy a person reads. */
  cueNames: Record<string, string>;
  /** The file of the sound list, as the config names it (elevenlabs.list.file). */
  cueFile: string;
}

/** The state of the walk that the table steps. */
export interface Walker {
  /** The id of a state row. */
  at: string;
  tools: Record<string, ToolPlace>;
  /** Whole and part seconds since a tool was let go or lost; 0 while it is with the walker. */
  seconds: Record<string, number>;
  /** For a thing that is down: the state it was set down in. */
  lies: Record<string, string>;
  /** Hits landed in this fight, and the number of the fight. Only the creature's own set-back puts the first to nought and moves the second. */
  hits: number;
  fight: number;
  seed: number;
}

export type WalkEvent =
  | { kind: 'moved'; from: string; to: string }
  | { kind: 'mechanism'; id: string; area: string }
  | { kind: 'beat'; creature: string; does: number; part?: string }
  | { kind: 'setBack'; id: string; to: string; point: number[]; flashSeconds: number; cue: string; returnCue: string }
  | { kind: 'tool'; tool: string; place: ToolPlace; how: 'taken' | 'stowed' | 'held' | 'set down' | 'picked up' | 'lost' | 'came back' | 'used' }
  | { kind: 'message'; id: string; change: 'shows' | 'clears' }
  | { kind: 'hit'; creature: string; hits: number; of: number }
  | { kind: 'free'; id: string; cues: string[] }
  | { kind: 'shut'; missing: string[] };

export interface StepResult {
  /** False where the act cannot be done from here; the walker is then unchanged. */
  ok: boolean;
  walker: Walker;
  /** The row that was taken, if one was. */
  act?: string;
  why?: string;
  events: WalkEvent[];
}
