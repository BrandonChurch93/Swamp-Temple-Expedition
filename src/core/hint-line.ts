// The page's line of the next owed act (the deputy's note n3812 of Dec 10, 2026, 6:16 PM MT). The world tells a
// walker four of the acts its table asks of him; this line tells him the next one where he has made no progress
// for a while: one sentence on the page, beside the list of keys, a desktop's in live alone. It is not in the
// world: no letter is drawn into the picture, no take holds it, and a headset shows none of it (an open item).
// Every sentence and the number of seconds are STAND-INS (./hints.json), for the manager's look in the quality round.
//
// This file holds the rule and the watcher that feeds it. Neither reads a device or a clock, draws anything or
// changes what it is given, so both run in node as they run on the page (../capture/interface.ts reads the
// state after a tick and writes the sentence into the page's element).
import data from './hints.json';
import type { HandsSlot } from '../hands/slot.ts';
import type { HandName } from '../walk/contract.ts';
import type { GateSlot } from '../scenes/gate/system.ts';
import type { LogRunSlot } from '../scenes/logrun/system.ts';

/** A row of ./hints.json: an act of the walk's outline, the states it is done in, and its sentence. */
export interface HintRow {
  /** The act as the outline names it: its verb, and its thing where it has one. */
  act: string;
  verb: string;
  thing: string | null;
  /** The states of the table the act is done in, by their ids. */
  states: readonly string[];
  words: string;
  standIn: boolean;
  /** Display only, in place of an already owed disc gesture. */
  recovery?: { words: string; desktop?: string; standIn: boolean };
  desktopTurn?: { turn: string; reset: string; missed?: string; standIn: boolean };
  /** Replaces only the owed pickup line on the live desktop, never in a session. */
  desktopMiss?: { words: string; standIn: boolean };
  pickupRecovery?: { desktop: string; loweredDesktop?: string; headset: string; approach: string; standIn: boolean };
  /** Show the way past the still logs before the door reaches its last gap. */
  beforeGap?: { words: string; standIn: boolean };
  /** In these states the thing still lies where it was found. Keep the row's place in the order. */
  whenFound?: { states: readonly string[]; words: string; standIn: boolean };
  /** Keep the tool in hand instead of stowing it if another thing has not yet been taken. */
  whenUncollected?: { states: readonly string[]; thing: string; words: string; standIn: boolean };
  /** Before an act that needs a free hand, when both palms are occupied. */
  whenHandsFull?: { tools: readonly string[]; words: string; standIn: boolean };
  /** Things the walker must carry first, in the order to fetch them. */
  whenMissing?: readonly { thing: string; found: string; dropped: string; droppedFrom: string; standIn: boolean }[];
  /** One group per shared place of the table; the words locate a thing out of hand's reach. */
  whenDown?: readonly { states: readonly string[]; words: string; standIn: boolean }[];
  /** Where the sentence is one the config already has: where. */
  wordsFrom?: string;
  /**
   * Said once: the act leaves no mark on the table's state, so nothing tells the watcher it is done. The line
   * (`HintWatch.shown`) gives its sentence in one telling and not again until the walk is started again. The rule
   * (`hintLine`) and the count (`HintWatch.after`) do not read it.
   */
  once?: boolean;
}

/**
 * A tell of ./hints.json: a sentence that tells the walker of something the world has done for him, not of an act
 * he owes (the deputy's note n3837 of Dec 10, 2026, 7:19 PM MT: the logs of the log run hang still once they have
 * set him back as often as the config says).
 */
export interface TellRow {
  tell: string;
  /** The states of the table it shows in, by their ids. */
  states: readonly string[];
  /** Where it waits on a count of the world's state: the slot (`state.slots`), the count in it, and the least that shows it. Without it the states alone show it. */
  when?: { slot: string; count: string; atLeast: number; atLeastFrom: string };
  words: string;
  standIn: boolean;
  wordsFrom?: string;
  /**
   * The keys the sentence names, each as the page's list of keys names it (../capture/desktop.ts, DESKTOP_KEYS).
   * A tell that names keys is given only where keys are in use: never in a headset (the lead's ruling of Dec 10,
   * 2026, 7:43 PM MT, the deputy's note n3856). tests/core/hint-tell-form.test.ts holds the sentence to them.
   */
  keys?: readonly string[];
  /** Where the sentence is true only once code that is not this file's is on main: what it waits on. Read by no code. */
  waitsOn?: string;
}

/** ./hints.json: the rows in the order of the outline, the seconds without an act after which a sentence shows, and the tells. */
export interface Hints {
  afterSeconds: number;
  rows: readonly HintRow[];
  tells?: readonly TellRow[];
  toolRecovery?: Partial<Record<'machete' | 'lantern', {
    rides: string; down: string; missedDesktop?: string; missedController?: string; missedHand?: string; approach?: string; standIn: boolean;
  }>>;
}

interface PickupReader {
  pickupKind(name: HandName): 'controller' | 'hand' | undefined;
}

export const HINTS: Hints = data;

/**
 * The rule. From the table's state, the acts of that state's rows already done and the seconds since the table
 * last took an act: the sentence of the first act the state still owes, once those seconds have reached
 * `afterSeconds`; null before that, null where the state owes no act that has a sentence (a plain walk on, the
 * last state, a state off the rows), and null once every such act of the state is done.
 */
export function hintLine(hints: Hints, at: string, done: readonly string[], secondsSinceAct: number, tools?: Readonly<Record<string, string>>, lies?: Readonly<Record<string, string>>): string | null {
  return lineFor(undefined, hints, at, done, secondsSinceAct, tools, lies);
}

/** Loose things have no table place. Count palms, not objects or closed grips.
 * Read this at display time only: letting go of a prop does not restart the wait. */
function bothOccupied(state: unknown): boolean {
  const slot = (state as { slots?: { hands?: HandsSlot } } | null)?.slots?.hands;
  if (!slot) return false;
  const stones = slot.stones?.stones;
  const occupied = (hand: 'main' | 'other') => {
    const holds = slot.hands?.[hand]?.holds;
    return (typeof holds === 'string' && holds.length > 0) || slot.spanner?.hand === hand ||
      (Array.isArray(stones) && stones.some((stone) => stone?.is === 'held' && stone.hand === hand));
  };
  return occupied('main') && occupied('other');
}

function lineFor(state: unknown, hints: Hints, at: string, done: readonly string[], secondsSinceAct: number, tools?: Readonly<Record<string, string>>, lies?: Readonly<Record<string, string>>): string | null {
  if (!(secondsSinceAct >= hints.afterSeconds)) return null;
  for (const row of hints.rows) {
    if (done.includes(row.act)) continue;
    if (row.whenDown && row.thing !== null && tools?.[row.thing] === 'down' && row.whenDown.some((place) => place.states.includes(at))) {
      const droppedAt = lies?.[row.thing];
      const where = row.whenDown.find((place) => place.states.includes(droppedAt ?? ''));
      // There is no walk back until the second cut. Name the place without telling him to turn back.
      if (!where?.states.includes(at)) return where?.words ?? null;
      const stow = hints.rows.find((r) => r.verb === 'stow' && r.thing !== null && tools[r.thing] === 'hand');
      return stow?.words ?? row.words;
    }
    if (row.whenFound?.states.includes(at) && row.thing !== null && tools?.[row.thing] === 'found') return row.whenFound.words;
    if (row.states.includes(at)) {
      if (tools && row.whenMissing) {
        let missing = false;
        for (const need of row.whenMissing) {
          const place = tools[need.thing];
          if (place === 'hand' || place === 'rides') continue;
          if (place === 'found') return need.found;
          if (place === 'down') return need.dropped;
          // A lost thing comes back by itself. Another might still be fetched.
          missing = true;
        }
        if (missing) return null;
      }
      const keep = row.whenUncollected;
      if (keep && row.verb === 'stow' && typeof row.thing === 'string' && tools?.[row.thing] === 'hand'
        && Array.isArray(keep.states) && keep.states.includes(at)
        && typeof keep.thing === 'string' && keep.thing && tools[keep.thing] === 'found'
        && typeof keep.words === 'string' && keep.words.trim()) return keep.words;
      const full = row.whenHandsFull;
      return full && (full.tools.every((tool) => tools?.[tool] === 'hand') || bothOccupied(state)) ? full.words : row.words;
    }
  }
  return null;
}

/**
 * For an act of the hands on a tool: the one place of the tool from which the act is owed (src/walk/types.ts,
 * ToolPlace). A tool that waits where it was found is taken; one that lies is picked up; one in a hand is stowed or
 * set down; one that rides is held. From every other place the act is done already, or is not the next thing to do.
 */
const OWED_FROM: Readonly<Record<string, string>> = { take: 'found', 'pick up': 'down', stow: 'hand', 'set down': 'hand', hold: 'rides' };

/**
 * The acts of a state's rows that the walker's tools show as done (or as not to be done, as the tools lie): what
 * the table's own state says of them, with no memory beside it. An act that moves the table to another state is
 * never among them: the new state has rows of its own. An act that leaves no mark on the table's state (to light
 * the murals) is never among them either: its sentence clears only as the walker goes on.
 */
export function doneByTools(hints: Hints, at: string, tools: Readonly<Record<string, string>>): string[] {
  return hints.rows
    .filter((row) => row.states.includes(at) && row.thing !== null && row.verb in OWED_FROM && row.thing in tools && tools[row.thing] !== OWED_FROM[row.verb])
    .map((row) => row.act);
}

/** What the watcher reads of a state: the table's part of the walker (src/walk/types.ts, Walker), or null where a state has none. */
function tableOf(state: unknown): { at: string; tools: Record<string, string>; lies?: Record<string, string>; hits?: unknown; fight?: unknown } | null {
  const table = (state as { walker?: { table?: { at?: unknown; tools?: unknown; lies?: Record<string, string>; hits?: unknown; fight?: unknown } } } | null)?.walker?.table;
  if (!table || typeof table.at !== 'string' || typeof table.tools !== 'object' || table.tools === null) return null;
  return { at: table.at, tools: table.tools as Record<string, string>, lies: table.lies, hits: table.hits, fight: table.fight };
}

/**
 * The tell of a state of the world, or null: the first tell whose states hold the table's state and whose count,
 * where it waits on one, the state's slot has reached. At once: a tell waits on no seconds. A state with no
 * table, no such slot or no such count gives none. In a headset (`inHeadset`) a tell that names keys is passed
 * over: a headset has none of them. It reads the state and changes nothing.
 */
export function tellLine(hints: Hints, state: unknown, inHeadset = false): string | null {
  const table = tableOf(state);
  if (table === null) return null;
  const slots = (state as { slots?: Record<string, Record<string, unknown> | undefined> | null }).slots;
  const reached = (when: NonNullable<TellRow['when']>): boolean => {
    const count = slots?.[when.slot]?.[when.count];
    return typeof count === 'number' && count >= when.atLeast;
  };
  const row = (hints.tells ?? []).find((t) => t.states.includes(table.at) && (t.when === undefined || reached(t.when)) && !(inHeadset && (t.keys?.length ?? 0) > 0));
  return row?.words ?? null;
}

/** A closed grip alone tells us nothing about what the palm carries. */
function missedDisc(slot: HandsSlot | undefined, tools: Record<string, string>, place: 'found' | 'down' = 'found'): boolean {
  if (!slot || tools.disc !== place || Object.values(tools).includes('hand')) return false;
  const { main, other } = slot.hands ?? {};
  if (main?.closed !== true || main.holds !== null || other?.closed !== true || other.holds !== null) return false;
  return clearOfProps(slot);
}

function clearOfProps(slot: HandsSlot): boolean {
  if (slot.journal !== undefined || (slot.spanner !== undefined && slot.spanner?.hand !== null)) return false;
  const stones = slot.stones?.stones;
  return slot.stones === undefined || (Array.isArray(stones) &&
    stones.every(stone => stone?.is === 'lies' || stone?.is === 'flies' || stone?.is === 'gone'));
}

/** A miss at the altar is a closed, empty main palm, not just a long wait.
 * Leave the other hand free to carry the light. Never infer a miss from a
 * missing pose, a tool on the floor or contradictory inventory. */
function missedIdol(state: unknown, table: NonNullable<ReturnType<typeof tableOf>>): boolean {
  const { tools, lies } = table;
  if (tools.idol !== 'found' || tools.machete !== 'rides' || tools.disc !== 'done' ||
      (tools.lantern !== 'rides' && tools.lantern !== 'hand') ||
      !lies || typeof lies !== 'object' || Array.isArray(lies) || Object.keys(lies).length) return false;
  const slot = (state as { slots?: { hands?: HandsSlot } }).slots?.hands;
  if (!slot || slot.blade !== null || !clearOfProps(slot) ||
      slot.things?.disc?.place !== 'done' || slot.things.disc.pose !== null) return false;
  const { main, other } = slot.hands ?? {};
  if (main?.closed !== true || main.holds !== null || typeof other?.closed !== 'boolean' ||
      !pickupPoint(main.pose?.p) || !pickupPoint(other.pose?.p)) return false;
  if (tools.lantern === 'hand'
    ? !other.closed || other.holds !== 'lantern' || slot.light?.hand !== 'other'
    : other.holds !== null || slot.light !== null) return false;
  for (const id of ['idol', 'machete', 'lantern']) {
    const thing = slot.things[id];
    if (thing?.place !== tools[id] || !pickupPoint(thing.pose?.p)) return false;
  }
  return Object.keys(tools).every(id => id === 'lantern' || tools[id] !== 'hand') &&
    Object.entries(slot.things).every(([id, thing]) => thing?.place && thing.place === tools[id]);
}

/** A fitted disc cannot move until both tools ride. A blocked stroke can leave the angle at zero. */
function gearBeforeTurn(hints: Hints, state: unknown, table: NonNullable<ReturnType<typeof tableOf>>, missed?: string, resetting = false): string | null {
  const { tools, lies } = table;
  const slots = (state as { slots?: { hands?: HandsSlot; gate?: GateSlot } }).slots;
  const gate = slots?.gate, slot = slots?.hands;
  if (tools.disc !== 'done' || slot?.things?.disc?.place !== 'done' || lies?.disc !== undefined ||
      gate?.disc !== 'fitted' || !Number.isFinite(gate.turnedDeg) || gate.handsDeg !== null ||
      gate.turning !== false || gate.rolledTicks !== 0 || gate.closing !== 'no' || !clearOfProps(slot)) return null;

  const main = slot.hands?.main, other = slot.hands?.other;
  for (const palm of [main, other]) {
    if (typeof palm?.closed !== 'boolean' || (palm.holds !== null &&
        (!palm.closed || (palm.holds !== 'machete' && palm.holds !== 'lantern')))) return null;
  }
  const ids = ['machete', 'lantern'] as const;
  for (const id of ids) {
    const place = tools[id], thing = slot.things[id];
    // A lost tool returns on its own. Do not send the walker after it or guess from partial state.
    if ((place !== 'hand' && place !== 'rides' && place !== 'down') || thing?.place !== place) return null;
    const grip = id === 'machete' ? slot.blade : slot.light;
    const count = Number(main.holds === id) + Number(other.holds === id);
    if (place === 'hand' ? count !== 1 || grip?.hand !== (main.holds === id ? 'main' : 'other')
      : count !== 0 || grip !== null) return null;
    // All three states share the forecourt (04-gate.ts). Do not suggest a pickup elsewhere.
    if (place === 'down' ? !['gate.vines', 'gate.socket', 'gate.fitted'].includes(lies?.[id] ?? '') ||
        !pickupPoint(thing.pose?.p) : lies?.[id] !== undefined) return null;
  }

  const held = ids.find(id => tools[id] === 'hand');
  const down = ids.find(id => tools[id] === 'down');
  // Only a reset already shown survives opening either hand or a partial turn.
  if (!held && !down && (resetting || (gate.turnedDeg === 0 && main.closed && other.closed)) &&
      typeof missed === 'string' && missed.trim() && lies && typeof lies === 'object' && !Array.isArray(lies) &&
      slot.things.disc.pose === null && !Object.values(tools).includes('hand') &&
      Object.values(slot.things).every(thing => thing?.place && thing.place !== 'hand')) return missed;
  const words = held ? hints.rows.find(r => r.act === 'stow ' + held && r.verb === 'stow' && r.thing === held)?.words
    : down ? hints.toolRecovery?.[down]?.down : undefined;
  return typeof words === 'string' && words.trim() ? words : null;
}

type DiscCue = () => 'turn' | 'reset' | null;

/** Tag reset advice so only a displayed reset can carry over to the next tick. */
function discWords(hints: Hints, state: unknown, table: NonNullable<ReturnType<typeof tableOf>>, owed: string, resetting: boolean, cue?: DiscCue): string | null | { reset: string } {
  const { at, tools } = table;
  const turning = at === 'gate.fitted';
  if (!turning && at !== 'crossing.shallows' && at !== 'gate.backShallows') return owed;
  const verb = turning ? 'turn' : 'take';
  const row = hints.rows.find(r => r.act === verb + ' disc' && r.verb === verb && r.thing === 'disc' &&
    r.states.includes(at) && r.words === owed);
  if (row && turning && ((tools.machete !== undefined && tools.machete !== 'rides') ||
      (tools.lantern !== undefined && tools.lantern !== 'rides'))) return gearBeforeTurn(hints, state, table);
  const words = row?.recovery?.words;
  if (typeof words !== 'string' || !words.trim()) return owed;
  const slots = (state as { slots?: { hands?: HandsSlot; gate?: GateSlot } }).slots;
  if (!turning) {
    const slot = slots?.hands;
    if (!slot || !missedDisc(slot, tools)) return owed;
    // The stone is still on its original bed. A dropped stone needs a different angle.
    // A visible desktop supplies the turn reader; there is no turn to sample here.
    const keys = row?.recovery?.desktop;
    if (!cue || typeof keys !== 'string' || !keys.trim()) return words;
    const { lies } = table;
    if (!lies || typeof lies !== 'object' || Array.isArray(lies) || !slot.things ||
        slot.blade !== null || slot.light !== null || tools.machete !== 'rides' || tools.lantern !== 'rides' ||
        !pickupPoint(slot.hands.main.pose?.p) || !pickupPoint(slot.hands.other.pose?.p) ||
        Object.values(slot.things).some(thing => !thing?.place || thing.place === 'hand')) return words;
    for (const id of ['disc', 'machete', 'lantern']) {
      const thing = slot.things[id];
      if (lies[id] !== undefined || thing?.place !== tools[id] || !pickupPoint(thing.pose?.p)) return words;
    }
    return keys;
  }
  const gate = slots?.gate;
  if (resetting && cue && row?.desktopTurn && gate?.handsDeg === null) {
    const reset = gearBeforeTurn(hints, state, table, row.desktopTurn.reset, true);
    if (reset) return { reset };
  }
  if (cue && row?.desktopTurn?.missed && gate?.handsDeg === null && gate.turnedDeg === 0) {
    return gearBeforeTurn(hints, state, table, row.desktopTurn.missed) ?? owed;
  }
  if (cue && row?.desktopTurn && gate?.disc === 'fitted' && Number.isFinite(gate.handsDeg) &&
      Number.isFinite(gate.turnedDeg) && tools.disc === 'done' && tools.machete === 'rides' && tools.lantern === 'rides') {
    const next = cue();
    const line = next && row.desktopTurn[next];
    if (typeof line === 'string' && line.trim()) return next === 'reset' ? { reset: line } : line;
  }
  return gate?.disc === 'fitted' && Number.isFinite(gate.turnedDeg) && gate.turnedDeg !== 0 &&
    gate.turning === false && gate.handsDeg === null ? words : owed;
}

/** A missed pickup needs a closed, empty palm on the side that dropped the tool.
 * Stones and the spanner do not appear in holds. An incomplete prop record proves nothing. */
function missedPickup(slot: HandsSlot | undefined, tool: string): HandName | false {
  const thing = slot?.things?.[tool];
  if (!slot || thing?.place !== 'down') return false;
  const hand = thing.lastHand;
  if (hand !== 'main' && hand !== 'other') return false;
  const palm = slot.hands?.[hand];
  if (palm?.closed !== true || palm.holds !== null) return false;
  const opposite = hand === 'main' ? 'other' : 'main';
  if (slot.spanner !== undefined && slot.spanner?.hand !== null && slot.spanner?.hand !== opposite) return false;
  if (slot.stones === undefined) return hand;
  const stones = slot.stones?.stones;
  if (!Array.isArray(stones)) return false;
  for (const stone of stones) {
    if (stone?.is === 'held' && stone.hand === opposite) continue;
    if (stone?.is !== 'lies' && stone?.is !== 'flies' && stone?.is !== 'gone') return false;
  }
  return hand;
}

function pickupPoint(p: unknown): p is [number, number, number] {
  return Array.isArray(p) && p.length === 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
}

/** Before the gate cut the route can still name dry ground. Reading distance
 * beside the untouched disc selects a line, not proof that either palm can reach it. */
function besideFoundDisc(state: unknown, table: NonNullable<ReturnType<typeof tableOf>>, distance?: number): boolean {
  const { at, tools, lies } = table;
  if (!['causeway.flight', 'causeway.vines', 'causeway.open', 'gate.vines'].includes(at) ||
      tools.disc !== 'found' || tools.idol !== 'found' || !lies || typeof lies !== 'object' ||
      Array.isArray(lies) || Object.keys(lies).length || distance === undefined || !Number.isFinite(distance) || distance <= 0) return false;
  const view = state as { walker?: { feet?: unknown; waterYM?: unknown }; slots?: { hands?: HandsSlot } };
  const feet = view.walker?.feet, water = view.walker?.waterYM, slot = view.slots?.hands;
  const disc = slot?.things?.disc?.pose?.p;
  if (!slot || !pickupPoint(feet) || !pickupPoint(disc) || typeof water !== 'number' || !Number.isFinite(water) ||
      water <= feet[1] || water <= disc[1] || Math.hypot(feet[0] - disc[0], feet[2] - disc[2]) > distance ||
      !clearOfProps(slot)) return false;

  const { main, other } = slot.hands ?? {};
  for (const palm of [main, other]) {
    if (typeof palm?.closed !== 'boolean' || !pickupPoint(palm.pose?.p) || (palm.holds !== null &&
        (!palm.closed || (palm.holds !== 'machete' && palm.holds !== 'lantern')))) return false;
  }
  for (const id of ['machete', 'lantern']) {
    const place = tools[id], grip = id === 'machete' ? slot.blade : slot.light;
    const count = Number(main.holds === id) + Number(other.holds === id);
    if (place === 'hand' ? count !== 1 || grip?.hand !== (main.holds === id ? 'main' : 'other')
      : place !== 'rides' || count !== 0 || grip !== null) return false;
  }
  const ids = ['disc', 'idol', 'machete', 'lantern'];
  return Object.keys(tools).length === ids.length && Object.keys(slot.things).length === ids.length &&
    ids.every(id => slot.things[id]?.place === tools[id] && pickupPoint(slot.things[id].pose?.p));
}

/** Only the distance on the ground matters, but an incomplete pose proves nothing. */
function beyondPickup(feet: unknown, palm: unknown, drop: unknown, distance?: number): boolean {
  if (distance === undefined || !Number.isFinite(distance) || distance <= 0) return false;
  return pickupPoint(feet) && pickupPoint(palm) && pickupPoint(drop) &&
    Math.hypot(feet[0] - drop[0], feet[2] - drop[2]) > distance &&
    Math.hypot(palm[0] - drop[0], palm[2] - drop[2]) > distance;
}

/** Opening either hand retires the advice immediately, without resetting the ordinary pickup wait. */
function droppedDiscWords(hints: Hints, state: unknown, table: NonNullable<ReturnType<typeof tableOf>>, owed: string, inHeadset: boolean, distance?: number, loweredHeadM?: number): string {
  const { at, tools, lies } = table;
  if (at !== 'causeway.open' && at !== 'gate.socket') return owed;
  const row = hints.rows.find(r => r.act === 'pick up disc' && r.verb === 'pick up' && r.thing === 'disc' &&
    r.states.includes(at) && r.words === owed);
  const advice = row?.pickupRecovery;
  const where = lies?.disc;
  if (!advice || typeof where !== 'string' || !row?.whenDown?.some(group => group.states.includes(at) && group.states.includes(where))) return owed;
  const view = state as { walker?: { feet?: unknown }; slots?: { hands?: HandsSlot } };
  const slot = view.slots?.hands;
  if (!slot || !missedDisc(slot, tools, 'down') || slot.things?.disc?.place !== 'down') return owed;
  if (Object.values(slot.things).some(thing => !thing?.place || thing.place === 'hand')) return owed;
  const feet = view.walker?.feet, drop = slot.things.disc.pose?.p;
  const main = slot.hands.main.pose?.p, other = slot.hands.other.pose?.p;
  if (!pickupPoint(feet) || !pickupPoint(drop) || !pickupPoint(main) || !pickupPoint(other) ||
      distance === undefined || !Number.isFinite(distance) || distance <= 0) return owed;
  const far = beyondPickup(feet, main, drop, distance) && beyondPickup(feet, other, drop, distance);
  const words = far ? advice.approach : inHeadset ? advice.headset : advice.desktop;
  if (!far && !inHeadset && typeof words === 'string' && words.trim() &&
      loweredHeadM !== undefined && Number.isFinite(loweredHeadM) && loweredHeadM > 0) {
    const eyes = slot.body?.eyesUpM, low = advice.loweredDesktop;
    // bodyOf subtracts the floor from the world head. Repeat that arithmetic rather than guessing a tolerance.
    if (Number.isFinite(eyes) && eyes > 0 && (eyes === loweredHeadM || eyes === feet[1] + loweredHeadM - feet[1]) &&
        typeof low === 'string' && low.trim()) return low;
  }
  return typeof words === 'string' && words.trim() ? words : owed;
}

/** Undefined keeps the owed row. Silence and recovery are not a telling of that row. */
function toolWords(hints: Hints, state: unknown, table: NonNullable<ReturnType<typeof tableOf>>, owed: string, inHeadset: boolean, reader?: PickupReader | null, readDistanceM?: number): string | null | undefined {
  const { at, tools } = table;
  const curtain = at === 'boardwalk.curtain';
  const early = at === 'causeway.vines' || at === 'gate.vines' ? 'cut vines' : at === 'logrun.sill' ? 'cut rope' : undefined;
  const act = curtain ? 'cut curtain' : early ? early : at === 'roots.murals' ? 'light murals'
    : at === 'roots.curtains' || at === 'heart.altar' ? 'cut roots'
    : at === 'roots.thin' ? 'cut thin roots' : at === 'roots.webs' ? 'cut webs'
    : at === 'roots.opening' ? 'hit spider' : undefined;
  if (!act) return undefined;
  const row = hints.rows.find(r => r.states.includes(at) && (curtain || r.words === owed));
  if (row?.act !== act || row.verb + ' ' + row.thing !== act) return undefined;
  const lighting = act === 'light murals';
  if (lighting && (state as { slots?: { roots?: { lit?: unknown } } }).slots?.roots?.lit === true) return null;
  let tool: 'lantern' | 'machete' = lighting ? 'lantern' : 'machete';
  if (curtain) {
    // Follow the first reachable need in dock order, not whichever palm missed.
    const need = row.whenMissing?.find(n => tools[n.thing] === 'found' || tools[n.thing] === 'down');
    if (!need || (need.thing !== 'machete' && need.thing !== 'lantern') ||
      tools[need.thing] !== 'down' || need.dropped !== owed || hints.toolRecovery?.[need.thing]?.down !== owed) return undefined;
    tool = need.thing;
  }
  const place = tools[tool];
  if (place === 'lost') return null;
  if (early && place !== 'down') return undefined;
  if (place !== 'rides' && place !== 'down') return undefined;
  const recovery = hints.toolRecovery?.[tool];
  const words = recovery?.[place];
  if (typeof words !== 'string' || !words.trim()) return undefined;
  const fallback = curtain ? undefined : words;
  const where = table.lies?.[tool];
  if (place !== 'down' || (where !== undefined && where !== at) || (inHeadset && !reader)) return fallback;
  const view = state as { walker?: { feet?: unknown }; slots?: { hands?: HandsSlot } };
  const slot = view.slots?.hands;
  const hand = missedPickup(slot, tool);
  if (!hand) return fallback;
  const kind = inHeadset ? reader?.pickupKind(hand) : undefined;
  const missed = !inHeadset ? recovery?.missedDesktop
    : kind === 'controller' ? recovery?.missedController : kind === 'hand' ? recovery?.missedHand : undefined;
  if (typeof missed !== 'string' || !missed.trim()) return fallback;
  const approach = recovery?.approach;
  if (typeof approach === 'string' && approach.trim() &&
    beyondPickup(view.walker?.feet, slot?.hands?.[hand]?.pose?.p, slot?.things?.[tool]?.pose?.p, readDistanceM)) return approach;
  return missed;
}

/** The boat backs towards +Z without turning. The temple is behind the outgoing rider, towards -Z.
 * Read the world head, already turned by the rig. The Z component of its rotated forward vector
 * (0, 0, -1) is 2(x² + y²) - 1 for a unit quaternion. Sideways and vertical are not away. */
function facesAway(q: unknown): boolean {
  if (!Array.isArray(q) || q.length !== 4) return false;
  const [x, y, z, w] = q;
  if (![x, y, z, w].every(Number.isFinite)) return false;
  const norm = x * x + y * y + z * z + w * w;
  return Math.abs(norm - 1) < 1e-5 && 2 * (x * x + y * y) / norm - 1 > 1e-9;
}

/**
 * The watcher: given the state after each tick, it counts the ticks since the table last took an act and gives
 * the rule's sentence. The table took an act where its state, a tool's place or the fight's count differs from
 * the tick before (a set-back is one too: the table's own event). It keeps one mark and one tick of its own and
 * gives nothing back to the run: no state, input or sum is made from it.
 */
export class HintWatch {
  private mark: string | null = null;
  private sinceTick = 0;
  /** For `shown` alone: the acts said once (./hints.json, `once`) already told, each with the tick its telling began, and the last tick shown. */
  private readonly toldAt = new Map<string, number>();
  private shownTick = 0;
  private resetShown = false;

  constructor(private readonly hints: Hints = HINTS, private readonly readDistanceM?: number, private readonly desktopLoweredHeadM?: number) {}

  /** After a tick: the sentence to show, or null. `tick` is the state's tick, and `tickHz` the ticks of a second. */
  after(state: unknown, tick: number, tickHz: number): string | null {
    const table = tableOf(state);
    if (table === null) return null;
    const mark = JSON.stringify([table.at, table.tools, table.hits, table.fight]);
    // A tick before the one counted from: the walk was started again.
    if (mark !== this.mark || tick < this.sinceTick) {
      this.resetShown = false;
      this.mark = mark;
      this.sinceTick = tick;
    }
    return lineFor(state, this.hints, table.at, doneByTools(this.hints, table.at, table.tools), (tick - this.sinceTick) / tickHz, table.tools, table.lies);
  }

  /**
   * What the line shows after a tick: the state's tell where it has one, else the sentence of the next owed act
   * (`after`, which counts on either way). `inHeadset`: a session in a headset runs, so no tell that names keys.
   * A sentence said once is given in one telling and no more while the table stands in the row's state
   * (tests/core/hint-once.test.ts); once the table has left that state it is told again on coming back.
   */
  shown(state: unknown, tick: number, tickHz: number, inHeadset = false, reader?: PickupReader | null, cue?: DiscCue): string | null {
    let owed = this.after(state, tick, tickHz);
    const resetting = this.resetShown && (tick === this.shownTick || tick === this.shownTick + 1);
    this.resetShown = false;
    // A tick before the last one shown: the walk was started again, and what was told is forgotten.
    if (tick < this.shownTick) this.toldAt.clear();
    this.shownTick = tick;
    // A sentence said once (the lead's ruling of Dec 10, 2026, 10:51 PM MT): one telling, as long as the wait
    // before it (`afterSeconds`), from the tick it first shows; after that not again, however long he stands.
    let table = tableOf(state);
    // Count the actual route above, even when it owes no line. Borrow only the display rows.
    const elapsed = (tick - this.sinceTick) / tickHz;
    if (table && elapsed >= this.hints.afterSeconds && besideFoundDisc(state, table, this.readDistanceM)) {
      table = { ...table, at: 'crossing.shallows' };
      owed = lineFor(state, this.hints, table.at, doneByTools(this.hints, table.at, table.tools), elapsed, table.tools, table.lies);
    }
    const at = table?.at;
    // The table has left the row's state: its telling is forgotten, so one who walks out and in again is told once more
    // (the deputy's note n3972 of Dec 10, 2026, 11:39 PM MT; tests/core/hint-again.test.ts).
    if (at !== undefined) for (const act of [...this.toldAt.keys()]) if (!this.hints.rows.some((row) => row.act === act && row.states.includes(at))) this.toldAt.delete(act);
    if (owed !== null && table) {
      const recovery = toolWords(this.hints, state, table, owed, inHeadset, reader, this.readDistanceM);
      if (recovery !== undefined) return tellLine(this.hints, state, inHeadset) ?? recovery;
    }
    const once = owed === null || at === undefined ? undefined : this.hints.rows.find((row) => row.once === true && row.words === owed && row.states.includes(at));
    if (once !== undefined) {
      const began = this.toldAt.get(once.act);
      if (began === undefined) this.toldAt.set(once.act, tick);
      else if ((tick - began) / tickHz >= this.hints.afterSeconds) owed = null;
    }
    // On page and in session the ride can end before the usual wait. The boarding stamp, unlike
    // boat travel alone, excludes presets. Show only during the early stretch, never again at 12 s.
    if (at === 'escape.boat') {
      const ride = state as { slots?: { escape?: { at?: string; boatM?: number; fireflies?: { born?: number } } }; walker?: { head?: { q?: unknown } } };
      const slot = ride.slots?.escape;
      const m = slot?.boatM;
      if (slot?.at === at && Number.isFinite(slot.fireflies?.born) && typeof m === 'number' && Number.isFinite(m) && m > 0) {
        const look = this.hints.rows.find(row => row.act === 'look back' && row.states.includes(at));
        if (look) owed = m >= 3.25 && m < 7.8 && facesAway(ride.walker?.head?.q) ? look.words : null;
      }
    }
    if (owed !== null && table) {
      const line = discWords(this.hints, state, table, owed, resetting, inHeadset ? undefined : cue);
      if (line !== null && typeof line === 'object') {
        const tell = tellLine(this.hints, state, inHeadset);
        this.resetShown = tell === null;
        return tell ?? line.reset;
      }
      owed = line;
    }
    if (owed !== null && table) owed = droppedDiscWords(this.hints, state, table, owed, inHeadset, this.readDistanceM, this.desktopLoweredHeadM);
    if (at === 'escape.logrun' && owed !== null) {
      // The door follows the walk, never the clock. At its last gap it stays there even if the walker backs up.
      const slots = (state as { slots?: { logrun?: LogRunSlot; gate?: GateSlot } }).slots;
      const gate = slots?.gate;
      if (slots?.logrun?.at === at && slots.logrun.dead === true && gate?.closing === 'follows' &&
          Number.isFinite(gate.closedShare) && gate.closedShare >= 0 && gate.closedShare < 1) {
        const row = this.hints.rows.find(r => r.act === 'squeeze through gap' && r.verb === 'squeeze through' &&
          r.thing === 'gap' && r.states.includes(at) && r.words === owed);
        const words = row?.beforeGap?.words;
        if (typeof words === 'string' && words.trim()) owed = words;
      }
    }
    if (!inHeadset && cue && owed !== null && table && at === 'heart.freed') {
      // Only a live desktop supplies the disc reader. Do not sample it at the altar.
      const row = this.hints.rows.find(r => r.act === 'take idol' && r.verb === 'take' &&
        r.thing === 'idol' && r.states.includes(at) && r.words === owed);
      const words = row?.desktopMiss?.words;
      if (typeof words === 'string' && words.trim() && missedIdol(state, table)) owed = words;
    }
    return tellLine(this.hints, state, inHeadset) ?? owed;
  }
}
