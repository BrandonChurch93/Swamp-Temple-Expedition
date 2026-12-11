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
  /** Where the sentence is one the config already has: where. */
  wordsFrom?: string;
}

/** ./hints.json: the rows in the order of the outline, and the seconds without an act after which a sentence shows. */
export interface Hints {
  afterSeconds: number;
  rows: readonly HintRow[];
}

export const HINTS: Hints = data;

/**
 * The rule. From the table's state, the acts of that state's rows already done and the seconds since the table
 * last took an act: the sentence of the first act the state still owes, once those seconds have reached
 * `afterSeconds`; null before that, null where the state owes no act that has a sentence (a plain walk on, the
 * last state, a state off the rows), and null once every such act of the state is done.
 */
export function hintLine(hints: Hints, at: string, done: readonly string[], secondsSinceAct: number): string | null {
  const owed = hints.rows.find((row) => row.states.includes(at) && !done.includes(row.act));
  return owed !== undefined && secondsSinceAct >= hints.afterSeconds ? owed.words : null;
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
function tableOf(state: unknown): { at: string; tools: Record<string, string>; hits?: unknown; fight?: unknown } | null {
  const table = (state as { walker?: { table?: { at?: unknown; tools?: unknown; hits?: unknown; fight?: unknown } } } | null)?.walker?.table;
  if (!table || typeof table.at !== 'string' || typeof table.tools !== 'object' || table.tools === null) return null;
  return { at: table.at, tools: table.tools as Record<string, string>, hits: table.hits, fight: table.fight };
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

  constructor(private readonly hints: Hints = HINTS) {}

  /** After a tick: the sentence to show, or null. `tick` is the state's tick, and `tickHz` the ticks of a second. */
  after(state: unknown, tick: number, tickHz: number): string | null {
    const table = tableOf(state);
    if (table === null) return null;
    const mark = JSON.stringify([table.at, table.tools, table.hits, table.fight]);
    // A tick before the one counted from: the walk was started again.
    if (mark !== this.mark || tick < this.sinceTick) {
      this.mark = mark;
      this.sinceTick = tick;
    }
    return hintLine(this.hints, table.at, doneByTools(this.hints, table.at, table.tools), (tick - this.sinceTick) / tickHz);
  }
}
