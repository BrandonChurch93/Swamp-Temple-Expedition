// The pick-up messages (kit/02-SUBJECT.md, The pick-up messages; kit/08-BUILD-ORDER.md, Phase 2, step 4): for
// every message of the table, where its words float, what they say and whether they show, from the table's
// state and the config. Nothing is drawn here; the letters are the engine's. A message floats in the world
// and is never fixed to the screen: words that show at reading distance are placed once, where they first
// show, and stay there.
import type { Vec3, World } from '../walk/contract.ts';
import { messagesShowing } from '../walk/step.ts';
import { allActs, allMessages } from '../walk/table.ts';
import { turned, yawOf } from '../walk/geometry.ts';
import type { ToolPlace, ToolRow, Walker } from '../walk/types.ts';
import { wordsPlace } from '../walk/words.ts';
import { buildOf, letterHeightOf } from './numbers.ts';
import { foundPose, sizeOf, topOfThing } from './places.ts';
import type { ThingPart } from './slot.ts';

/** Where a message floats: beside or above its thing, or at reading distance toward it. */
export type WordsWhere = 'beside' | 'above' | 'far' | 'shut way';

export interface Message {
  /** The message's row in the table (`<thing>.<take|dropped|leftBehind>`), and for the dropped words where they float. */
  id: string;
  /** The row of the table it is the words of. */
  row: string;
  thing: string;
  text: string;
  floats: WordsWhere;
  /** The middle of the line; null while the message has no place (its thing is not there to point at). */
  at: Vec3 | null;
  showing: boolean;
  /** Why it shows, in a few plain words. */
  why: string;
}

/** The dropped words that show once at reading distance for a walker who went far from the thing. */
export interface FarWords { state: 'showing' | 'shown'; ticksLeft: number; at: Vec3 }

const withWalker = (place: ToolPlace): boolean => place === 'hand' || place === 'rides';

/**
 * The length of a line of words, as the hands reckon it from the engine's letter height; 0 where the config does
 * not hold that key. A reckoning, not the engine's measure: the reader of the font (src/core/words-font.ts) may
 * not come into the world's part of the page (tests/core/site.test.mjs), so the hands do not import it. The
 * test of the messages holds the places to the line as the engine draws it (./messages.test.ts).
 */
export function lineLengthM(world: World, text: string): number {
  return text.length * buildOf(world).wordsLetterWidthPerHeight * (letterHeightOf(world) ?? 0);
}

/**
 * The words of a message, from the config: `messages.items` and `messages.neededLater`, by the thing and the kind
 * of the message. Never from a line in code. Null where the config gives the thing no such words.
 */
export function textOf(world: World, thing: string, kind: string): string | null {
  const from = world.sources.config.messages;
  const item = [...from.items, ...from.neededLater].find((m) => m.thing === thing) as Record<string, unknown> | undefined;
  const text = item?.[kind];
  return typeof text === 'string' && text.length > 0 ? text : null;
}

/** The way forward that is shut for want of a thing: the state before it and the things it wants with the walker. */
export function shutWay(world: World): { from: string; wants: string[] } | null {
  const act = allActs(world.table).find((a) => a.wayForward === true);
  return act ? { from: act.from, wants: act.needs?.withWalker ?? [] } : null;
}

/** Where the words of a thing that waits to be taken float: above a thing that stands on top of its solid, beside one that hangs at its side, on the side free of the other things to take. */
function takePlace(world: World, tool: ToolRow, text: string, others: readonly Vec3[]): { at: Vec3; floats: WordsWhere } {
  const n = buildOf(world);
  const pose = foundPose(world, tool);
  if (n.foundAt[tool.id] !== 'hook') return { at: [pose.p[0], topOfThing(world, tool, pose) + n.wordsAboveM, pose.p[2]], floats: 'above' };
  // Beside: along the line that lies across the way the hook looks, so that the words stand to one side of the
  // thing for a walker who stands before it. The side is the one farther from the other things to take.
  const out = sizeOf(world, tool)[0] / 2 + n.wordsBesideM + lineLengthM(world, text) / 2;
  const sides = [1, -1].map((side): Vec3 => {
    const [x, z] = turned(side * out, 0, yawOf(pose.q));
    return [pose.p[0] + x, pose.p[1], pose.p[2] + z];
  });
  const clear = (p: Vec3) => Math.min(Infinity, ...others.map((o) => Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2])));
  return { at: clear(sides[1]) > clear(sides[0]) ? sides[1] : sides[0], floats: 'beside' };
}

/**
 * Every message of the table with its place, its words and whether it shows.
 * - take: beside its thing while the thing waits to be taken.
 * - dropped: above the thing once the table shows its dropped words (down for messages.dropSeconds); for a walker
 *   more than messages.dropFarM away the same words once more at reading distance, toward the thing, for
 *   hands.build.wordsFarSeconds; at the shut way forward at once, toward the thing.
 * - leftBehind: at the shut way forward, for a thing never taken.
 * A thing out of reach has no words. `sameTick` is true where `before` and `farBefore` were made earlier in this
 * same tick: the time of the words that show once is then counted no further.
 */
export function wordsOf(world: World, table: Walker, things: Record<string, ThingPart>, eyes: Vec3, before: readonly Message[], farBefore: Record<string, FarWords>, sameTick = false): { messages: Message[]; far: Record<string, FarWords> } {
  const n = buildOf(world);
  const numbers = world.table.numbers;
  const rows = allMessages(world.table);
  const showing = messagesShowing(world.table, table);
  const shut = shutWay(world);
  const atShut = shut !== null && table.at === shut.from;
  const farTicks = Math.max(1, Math.round(n.wordsFarSeconds / world.tickSeconds));
  const messages: Message[] = [];
  const far: Record<string, FarWords> = {};
  const was = (id: string) => before.find((m) => m.id === id);
  const waiting = world.table.tools.filter((t) => table.tools[t.id] === 'found' && rows.some((r) => r.id === `${t.id}.take`));
  // The lines that stand at reading distance are stacked, so that two never lie across each other.
  let lines = 0;
  const lineUp = (p: Vec3): Vec3 => { const at: Vec3 = [p[0], p[1] + lines * ((letterHeightOf(world) ?? 0) + n.wordsLineGapM), p[2]]; lines += 1; return at; };

  for (const row of rows) {
    const tool = world.table.tools.find((t) => t.id === row.thing);
    if (!tool) continue;
    const place = table.tools[tool.id];
    const thing = things[tool.id];
    const missing = atShut && (shut as { wants: string[] }).wants.includes(tool.id) && !withWalker(place);
    const text = textOf(world, tool.id, row.kind);
    if (text === null) continue;
    const base = { row: row.id, thing: tool.id, text };

    if (row.kind === 'take') {
      const shows = place === 'found';
      const others = waiting.filter((t) => t.id !== tool.id).map((t) => foundPose(world, t).p);
      const spot = takePlace(world, tool, text, others);
      messages.push({ ...base, id: row.id, floats: spot.floats, at: spot.at, showing: shows, why: shows ? `the ${tool.name} waits to be taken` : `the ${tool.name} is taken` });
    } else if (row.kind === 'dropped') {
      const lies = place === 'down' && thing?.pose ? thing.pose : null;
      const count = lies !== null && showing.includes(row.id);
      // Above the thing.
      messages.push({ ...base, id: row.id, floats: 'above', at: lies ? [lies.p[0], topOfThing(world, tool, lies) + n.wordsAboveM, lies.p[2]] : null, showing: count, why: count ? `the ${tool.name} has lain for ${numbers.dropSeconds} s` : lies ? `the ${tool.name} has not lain for ${numbers.dropSeconds} s yet` : `the ${tool.name} does not lie on the ground` });
      // At the shut way forward: at once, toward the thing, placed where it first shows.
      const shutId = `${row.id}.shutWay`;
      const shutShows = missing && lies !== null;
      const shutAt = shutShows ? was(shutId)?.showing ? (was(shutId) as Message).at : lineUp(wordsPlace(numbers, lies.p, eyes, true).p) : null;
      if (shutShows && was(shutId)?.showing) lines += 1;
      messages.push({ ...base, id: shutId, floats: 'shut way', at: shutAt, showing: shutShows, why: shutShows ? `the way forward is shut: the ${tool.name} was let go on the way` : 'the walker is not at the shut way forward without it' });
      // Once at reading distance for a walker who went far, unless the shut way already shows them.
      const farId = `${row.id}.far`;
      let state: FarWords | undefined = lies ? farBefore[tool.id] : undefined;
      if (count && !shutShows) {
        const spot = wordsPlace(numbers, lies.p, eyes, false);
        if (state === undefined && spot.awayM > numbers.dropFarM) state = { state: 'showing', ticksLeft: farTicks, at: lineUp(spot.p) };
        else if (state?.state === 'showing') { if (!sameTick) state = state.ticksLeft > 1 ? { ...state, ticksLeft: state.ticksLeft - 1 } : { ...state, state: 'shown', ticksLeft: 0 }; if (state.state === 'showing') lines += 1; }
      } else if (state?.state === 'showing') state = { ...state, state: 'shown', ticksLeft: 0 };
      if (state) far[tool.id] = state;
      const farShows = state?.state === 'showing';
      messages.push({ ...base, id: farId, floats: 'far', at: farShows ? (state as FarWords).at : null, showing: farShows, why: farShows ? `the walker is more than ${numbers.dropFarM} m from the ${tool.name}: its words show once` : state ? 'its words have shown once at reading distance' : `the walker has not gone more than ${numbers.dropFarM} m from it while it lay` });
    } else {
      // leftBehind: at the shut way forward, for a thing never taken, toward the thing, placed where it first shows.
      const shows = missing && place === 'found';
      const at = shows ? was(row.id)?.showing ? (was(row.id) as Message).at : lineUp(wordsPlace(numbers, foundPose(world, tool).p, eyes, true).p) : null;
      if (shows && was(row.id)?.showing) lines += 1;
      messages.push({ ...base, id: row.id, floats: 'shut way', at, showing: shows, why: shows ? `the way forward is shut: the ${tool.name} was never taken` : 'the walker is not at the shut way forward without it' });
    }
  }
  return { messages, far };
}
