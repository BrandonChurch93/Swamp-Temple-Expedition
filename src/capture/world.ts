// The world as the frame interface holds it (kit/05-ARCHITECTURE.md, The state; Determinism).
// Three things live here, and none of them knows a device or draws a pixel:
//   1. The seam: what the page's start hands the frame interface so that it can make the one state, step
//      it and ask what stands in the world. ./walked.ts fills it from src/walk/ (the function that makes
//      the state and the one that steps it); a test fills it the same way, with a small system of its own.
//   2. The gathering of the folders' drawings (src/core/draw.ts): every `draw.ts` of a unit, a creature
//      and the hands, found by its place when the site is built. A new unit needs no edit here.
//   3. The run: the state at a tick, from a preset, a seed and a list of inputs, and from nothing else.
//      A tick asked for twice, alone or after any other, is the same state.
import type { LookHook } from '../core/look-hook.ts';
import type { ViewCameras } from '../core/view-camera.ts';
import { faultsOf, type DrawList, type FolderDrawing, type Standing } from '../core/draw.ts';
import type { WorldPicture } from '../core/standins.ts';
import type { Pose, World } from '../walk/contract.ts';
import type { HandsSlot } from '../hands/shapes.ts';
import { folioAt, tuckJournal } from '../hands/slot.ts';
import { journalInHand } from '../scenes/sideroom/draw.ts';

/** What the page's start hands over. `S` is the one state and `I` the inputs of one tick, as src/walk/ has them. */
export interface WorldSeam<S = unknown, I = unknown> {
  /** The look's hook, where src/world/ hands one in (src/core/look-hook.ts); null or left out while it does not. */
  readonly look?: LookHook | null;
  /** The cameras of the judged views, as the layout carries them (src/core/view-camera.ts): `still(view)` is drawn from the view's own. Left out where the build hands none. */
  readonly viewCameras?: ViewCameras | null;
  /** The slots of the folders that hand over a drawing. Empty while no folder does: nothing stands in the world yet. */
  readonly drawings: readonly string[];
  /**
   * Why a preset is not built, in one line; null where it is. A preset is built where the state has a name for it
   * and a folder hands in what it shows: a floor stands at the place the preset puts the walker.
   */
  presetLacks(preset: string): string | null;
  /** True where the preset is built: `presetLacks` has nothing to say. */
  presetBuilt(preset: string): boolean;
  /** The presets of the set-back points, by the names the state's own code gives them, in its order. */
  readonly setBacks: readonly { name: string; what: string }[];
  /**
   * The presets that start the world in a state of its own by that state's name, in its order (the lead's notes
   * n3041 and n3043 of Dec 5, 2026: the world started at the fight, for the still beside S08). They are no
   * set-back points. Left out where the state has none.
   */
  readonly enters?: readonly { name: string; what: string }[];
  /** The whole state, from a seed and a preset. */
  make(seed: number, preset: string): S;
  /** One tick: the state after it and what happened in it. It never changes the state it was given. */
  step(state: S, inputs: I): { state: S; events: readonly unknown[] };
  /** Only a fresh input from the flat page's desktop in live, before the tick. */
  desktopInput?(state: S, input: I): I;
  /** Visitor only: project one final tick, including a tick with no recorded events. */
  visitorEvents?(state: S, raw: readonly unknown[]): readonly unknown[];
  /** The inputs of a tick in which nothing is asked for: the walker stands and keeps his head and hands where they are. */
  still(state: S): I;
  /** An input of a list, as it was written down, read as the inputs of a tick. Throws, in words, on one that is none. */
  read(written: Record<string, unknown>, state: S): I;
  /**
   * What stands in the world with this state: the things of every folder, the walker's eyes, and what the views show.
   * With `leave.hands` nothing that the hands' folder hands in and that is on the walker is in the list, and the
   * picture names what was left out and what of that folder stays because it waits in the world
   * (`handsLeftOut`): the stills that sit beside a picture (kit/04-LOOK.md, 4. The lens and camera). With
   * `leave.standing` the carried light is asked for a walker who stands there, in place of where the state has it:
   * where the lantern is on the walker, and with `eyesY` for a walker whose eyes are at that height (the camera
   * taken as his eyes), whatever floor lies under the place; where the lantern hangs or lies in the world, the
   * light stays at the lantern, and the picture says which (`carriedBy`).
   * With `leave.stood` the whole picture is of a walker who stands there in place of the state's own (a still
   * beside no picture whose view names a place): the eyes are his, at the config's eye height over the floor
   * under the place, looking straight ahead; what the hands' folder hands in is on him (the contract's `stand`), and the
   * carried light is where that folder has it on him, so that the still is lit by the lantern that is seen.
   * It throws, in words, where no floor lies under the place.
   * With `leave.tracked` (a frame of a session in a headset) what the hands' folder hands in is drawn where the
   * device has each hand it tracks at that frame, the poses in the rig's frame as an input has them, and what a
   * hand holds with it (the contract's `tracked`); the carried light is where that folder has it so. The picture
   * names the slots (`tracked`). The state is not moved. Not with `hands`, `stood` or `shows`: those are stills.
   */
  picture(state: S, leave?: PictureLeave): WorldPicture;
  /** The state as plain data, for state(). */
  plain(state: S): Record<string, unknown>;
  /** While both hands grip the fitted disc, the direction to continue. Zero means no contact. */
  discTurn?(state: S): -1 | 0 | 1;
  /** True where the walk has ended in this state: nothing the walker does leads on from it. Left out where the state has no end. */
  ended?(state: S): boolean;
  /** How strong the set-back's flash stands in this state, from 0 (none) to 1 (the whole picture). Left out where the state has no set-back. */
  flash?(state: S): number;
}

/** What a picture leaves out, or draws in place of what the state has (WorldSeam.picture). */
export interface PictureLeave {
  hands?: boolean;
  standing?: Standing & { eyesY?: number };
  stood?: Standing;
  shows?: string;
  /** Where the device has each hand it tracks at a frame, in the rig's frame; a hand left out is not tracked. */
  tracked?: Partial<Record<'main' | 'other', Pose>>;
}

/** An input as a list holds it: the tick from which it holds, and the inputs of a tick beside it. */
export interface WrittenInput {
  tick: number;
  [key: string]: unknown;
}

// The walk's own drawing lies at src/walk/draw.ts: it draws nothing of the walker's body and hands the walker's own
// marks on the water, through the member every folder's drawing may have (src/core/draw.ts, `marks`).
const found = import.meta.glob<{ drawing?: FolderDrawing }>(['../scenes/*/draw.ts', '../creatures/*/draw.ts', '../hands/draw.ts', '../walk/draw.ts'], { eager: true });

/** The two scenes a page can stand on: the world, and the heavy test scene. */
export type SceneName = 'world' | 'testscene';

/**
 * Which scene a page draws when its address names none. A visitor's page (live and autopilot) draws the world
 * once a folder hands in a drawing, and the heavy test scene while none does: an empty world is nothing to
 * open a page on. Capture and probe keep the heavy test scene, which is what the checks measure, until the
 * address asks for the world.
 */
export function sceneByDefault(mode: string, seam: { drawings: readonly unknown[] } | null): SceneName {
  const visitor = mode === 'live' || mode === 'autopilot';
  return visitor && seam !== null && seam.drawings.length > 0 ? 'world' : 'testscene';
}

/** Where the drawing of a rig that moves by itself lies: a creature's folder. */
const RIG_FOLDER = /^\.\.\/creatures\//;

/**
 * The slots of the rigs that move by themselves: those whose `draw.ts` lies in a creature's folder. The engine
 * tells such a rig by its place, as it gathers it by its place, and draws it in the rig's own set of greys.
 */
export function gatherRigSlots(files: Record<string, { drawing?: FolderDrawing }> = found): string[] {
  return Object.keys(files).sort().filter((path) => RIG_FOLDER.test(path)).flatMap((path) => (typeof files[path].drawing?.slot === 'string' ? [files[path].drawing!.slot] : []));
}

/** Where the drawing of the walker's hands and tools lies. */
const HANDS_FOLDER = /^\.\.\/hands\//;

/** The slots of the walker's hands and tools: those whose `draw.ts` lies in the hands' folder, told by its place. */
export function gatherHandsSlots(files: Record<string, { drawing?: FolderDrawing }> = found): string[] {
  return Object.keys(files).sort().filter((path) => HANDS_FOLDER.test(path)).flatMap((path) => (typeof files[path].drawing?.slot === 'string' ? [files[path].drawing!.slot] : []));
}

/**
 * The folder each drawing lies in, by its slot: the name of the folder that holds its `draw.ts`, told by its
 * place. A unit of the config and the folder that builds it bear one name; a still of a view that names the
 * unit shows that folder's things held up (`heldUp`, src/core/draw.ts).
 */
export function gatherFolders(files: Record<string, { drawing?: FolderDrawing }> = found): Record<string, string> {
  const folders: Record<string, string> = {};
  for (const path of Object.keys(files).sort()) {
    const slot = files[path].drawing?.slot;
    const folder = path.split('/').at(-2);
    if (typeof slot === 'string' && folder !== undefined && folder !== '..') folders[slot] = folder;
  }
  return folders;
}

/**
 * A list that a folder's drawing handed over and the drawing contract refused. Its words are the refusal as it
 * was always said; beside them it carries what a reader of the state is told (state() of the frame interface):
 * the slot of the folder, the tick, and the names of the parts the faults were found in, in the list's order.
 */
export class DrawingRefused extends Error {
  readonly slot: string;
  readonly tick: number;
  readonly parts: readonly string[];
  constructor(words: string, slot: string, tick: number, parts: readonly string[]) {
    super(words);
    this.name = 'DrawingRefused';
    this.slot = slot;
    this.tick = tick;
    this.parts = parts;
  }
}

/**
 * The names of the things of a list that the contract's faults name, each once, in the list's order. A fault
 * begins with the place of its thing in the list (src/core/draw.ts: `thing 3 (...)`, `Mark 3 ...`); the name is
 * the thing's part, or the id of its words. A fault of the list as a whole names no thing.
 */
export function partsAtFault(list: unknown, faults: readonly string[]): string[] {
  if (!Array.isArray(list)) return [];
  const parts: string[] = [];
  for (const fault of faults) {
    const at = /^(?:thing|Mark) (\d+)\b/.exec(fault);
    if (!at) continue;
    const thing = list[Number(at[1])] as { part?: unknown; id?: unknown } | null | undefined;
    const name = thing && typeof thing === 'object' ? (typeof thing.part === 'string' && thing.part !== '' ? thing.part : typeof thing.id === 'string' && thing.id !== '' ? thing.id : null) : null;
    if (name !== null && !parts.includes(name)) parts.push(name);
  }
  return parts;
}

/** Every folder's drawing, in the order of their paths, which is the same on every machine. */
export function gatherDrawings(files: Record<string, { drawing?: FolderDrawing }> = found): FolderDrawing[] {
  const out: FolderDrawing[] = [];
  for (const path of Object.keys(files).sort()) {
    const drawing = files[path].drawing;
    const where = path.replace(/^\.\.\//, 'src/');
    if (!drawing || typeof drawing.draw !== 'function' || typeof drawing.slot !== 'string' || drawing.slot === '') {
      throw new Error(`${where} exports no constant named \`drawing\` with a \`slot\` and a \`draw\` (src/core/draw.ts, the head comment).`);
    }
    if (out.some((d) => d.slot === drawing.slot)) throw new Error(`${where} names the slot "${drawing.slot}", which another folder's drawing has already.`);
    out.push(drawing);
  }
  return out;
}

/**
 * The things of every folder at a tick, in one list. `slots` holds each folder's part of the state by its slot;
 * `world` is the walk's world, made once, which every folder's `draw` is handed.
 * With `units` the list is checked against the contract, and a fault is loud: it names the folder.
 */
export function drawAll(drawings: readonly FolderDrawing[], slots: Record<string, unknown>, tick: number, world: World, units?: readonly string[]): DrawList {
  return drawEach(drawings, slots, tick, world, units).flatMap((each) => each.list);
}

/** The same things, each folder's list beside the name of its slot, in the order of the drawings. */
export function drawEach(drawings: readonly FolderDrawing[], slots: Record<string, unknown>, tick: number, world: World, units?: readonly string[]): { slot: string; list: DrawList }[] {
  const out: { slot: string; list: DrawList }[] = [];
  const effective = slots.hands as HandsSlot | undefined;
  const folio = effective?.journal && folioAt(effective.journal, tick, world);
  const slot = effective && folio ? tuckJournal(world, effective, folio.turn01) : effective;
  for (const d of drawings) {
    const list = d.draw(d.slot === 'hands' ? slot : slots[d.slot], tick, world);
    if (units) {
      const faults = faultsOf(list, units);
      if (faults.length) throw new DrawingRefused(`The drawing of the slot "${d.slot}" hands over a list the drawing contract finds fault in at tick ${tick}:\n${faults.map((f) => `- ${f}`).join('\n')}`, d.slot, tick, partsAtFault(list, faults));
    }
    out.push({ slot: d.slot, list });
  }
  // The effective slots already include any tracked poses. Transfer, don't copy: a
  // picture omitting carried things must omit the held book with the hands too.
  if (slot?.journal) {
    const room = out.find((d) => d.slot === 'sideroom');
    const hands = out.find((d) => d.slot === 'hands');
    const book = room?.list.find((t) => t.is !== 'words' && t.part === 'sideroom.journal-on-the-raised-slab');
    if (room && hands && book) {
      room.list = room.list.filter((t) => t !== book);
      hands.list = [...hands.list, journalInHand(book, slot, folio)];
      if (units) {
        const faults = faultsOf(hands.list, units);
        if (faults.length) throw new DrawingRefused(`The held journal at tick ${tick}: ${faults.join('; ')}`, hands.slot, tick, partsAtFault(hands.list, faults));
      }
    }
  }
  return out;
}

/** The ids of the parts that the drawings of the named slots handed in: the parts of the rigs that move by themselves. */
export function partsOfSlots(each: readonly { slot: string; list: DrawList }[], slots: readonly string[]): string[] {
  const parts = new Set<string>();
  for (const { slot, list } of each) {
    if (!slots.includes(slot)) continue;
    for (const thing of list) if (thing.is !== 'words') parts.add(thing.part);
  }
  return [...parts];
}

/** Checks a list of written inputs: each with a tick, in tick order, none before `from`. Throws in words. */
export function checkWritten(list: unknown, from: number, what: string): WrittenInput[] {
  if (!Array.isArray(list)) throw new Error(`${what} are a list of inputs, each with its tick number.`);
  let last = from;
  list.forEach((input: WrittenInput, i) => {
    if (!input || typeof input !== 'object' || !Number.isInteger(input.tick) || input.tick < 0) throw new Error(`Input ${i} has no tick number (a whole number, 0 or more).`);
    if (input.tick < last) throw new Error(i === 0 || from === last ? `Input ${i} is at tick ${input.tick}, and the state is already at tick ${last}: an input cannot run in the past.` : `Input ${i} is at tick ${input.tick}, before the input ahead of it (${last}): the list is in tick order.`);
    last = input.tick;
  });
  return list as WrittenInput[];
}

/**
 * The run of the world: the state at any tick, from a seed, a preset and a list of inputs.
 * An input holds from its own tick until the next input of the list: the step that leaves tick T is made
 * with the last input whose tick is T or earlier, and with standing still before the first.
 * The state is kept at the start and after every `keepEvery` ticks, so that a tick asked for out of order
 * is reached from the nearest kept one. What happened in each tick is kept the first time it is made.
 */
export class WorldRun<S, I> {
  readonly seam: WorldSeam<S, I>;
  readonly seed: number;
  readonly preset: string;
  private readonly keepEvery: number;
  private inputs: WrittenInput[] = [];
  private kept = new Map<number, S>();
  private happened = new Map<number, readonly unknown[]>();
  /** The state the run stands at, and its tick. */
  private now: S;
  private nowTick = 0;
  /** The first tick that was made by a device's inputs and by no list: before it the run can be made again, from it on it cannot. */
  private drivenFrom: number | null = null;
  private furthest = 0;

  constructor(seam: WorldSeam<S, I>, seed: number, preset: string, keepEvery: number) {
    if (!Number.isInteger(keepEvery) || keepEvery < 1) throw new Error(`A run keeps its state every whole number of ticks, 1 or more; got ${String(keepEvery)}.`);
    this.seam = seam;
    this.seed = seed;
    this.preset = preset;
    this.keepEvery = keepEvery;
    this.now = seam.make(seed, preset);
    this.kept.set(0, this.now);
  }

  get tick(): number {
    return this.nowTick;
  }

  get state(): S {
    return this.now;
  }

  /** How many inputs the list holds. */
  get inputCount(): number {
    return this.inputs.length;
  }

  /** The furthest tick that has been made. */
  get madeThrough(): number {
    return Math.max(this.nowTick, this.furthest);
  }

  /** Adds inputs to the end of the list. None may hold from a tick that is already made with another input. */
  add(list: readonly WrittenInput[]): void {
    const from = Math.max(this.madeThrough, this.inputs.length ? this.inputs[this.inputs.length - 1].tick : 0);
    checkWritten(list, from, 'The inputs');
    this.inputs.push(...list);
  }

  /** The input that holds for the step that leaves a tick, or null where none holds yet. */
  private written(tick: number): WrittenInput | null {
    // The last input whose tick is this one or earlier: the list is in tick order, so it is found by halving.
    let low = 0;
    let high = this.inputs.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.inputs[middle].tick <= tick) low = middle + 1;
      else high = middle;
    }
    return low > 0 ? this.inputs[low - 1] : null;
  }

  /**
   * One tick from where the run stands, with the inputs of a device as they are now (live). Such a tick is in
   * no list: the run goes on from it and cannot be made again from its start, and it says so when asked to.
   */
  drive(inputs: I | null): S {
    const stepped = this.seam.step(this.now, inputs ?? this.seam.still(this.now));
    if (this.drivenFrom === null) this.drivenFrom = this.nowTick + 1;
    this.nowTick += 1;
    this.now = stepped.state;
    if (stepped.events.length) this.happened.set(this.nowTick, stepped.events);
    return this.now;
  }

  private stepFrom(state: S, tick: number): S {
    const written = this.written(tick);
    const inputs = written ? this.seam.read(written, state) : this.seam.still(state);
    const stepped = this.seam.step(state, inputs);
    if (!this.happened.has(tick + 1) && stepped.events.length) this.happened.set(tick + 1, stepped.events);
    if ((tick + 1) % this.keepEvery === 0 && !this.kept.has(tick + 1)) this.kept.set(tick + 1, stepped.state);
    return stepped.state;
  }

  /** Puts the run at a tick, before or after where it stands, and gives the state there. */
  goTo(tick: number): S {
    if (!Number.isInteger(tick) || tick < 0) throw new Error(`A tick is a whole number, 0 or more; got ${String(tick)}.`);
    let from = this.nowTick;
    let state = this.now;
    if (this.drivenFrom !== null && tick < this.nowTick) throw new Error(`This run was driven by a device from tick ${this.drivenFrom}: those ticks are in no list, so tick ${tick} cannot be made again. Load a take to go back.`);
    if (tick < from) {
      from = Math.floor(tick / this.keepEvery) * this.keepEvery;
      while (!this.kept.has(from)) from -= this.keepEvery;
      state = this.kept.get(from) as S;
    }
    for (let t = from; t < tick; t += 1) state = this.stepFrom(state, t);
    this.now = state;
    this.nowTick = tick;
    this.furthest = Math.max(this.furthest, tick);
    return state;
  }

  /** What happened in one tick, as it was kept when the tick was made; nothing for a tick in which nothing happened. */
  eventsAt(tick: number): readonly unknown[] {
    return this.happened.get(tick) ?? [];
  }

  /** What happened in the ticks made so far, each with its tick, in tick order. */
  events(): { tick: number; event: unknown }[] {
    const out: { tick: number; event: unknown }[] = [];
    for (const tick of [...this.happened.keys()].sort((a, b) => a - b)) for (const event of this.happened.get(tick) ?? []) out.push({ tick, event });
    return out;
  }
}
