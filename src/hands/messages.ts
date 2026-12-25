// The pick-up messages (kit/02-SUBJECT.md, The pick-up messages; kit/08-BUILD-ORDER.md, Phase 2, step 4): for
// every message of the table, where its words float, what they say and whether they show, from the table's
// state and the config. Nothing is drawn here; the letters are the engine's. A message floats in the world
// and is never fixed to the screen: words that show at reading distance are placed once, where they first
// show, and stay there; the words beside a thing that waits turn about the thing as the walker walks.
import type { Vec3, World } from '../walk/contract.ts';
import { messagesShowing } from '../walk/step.ts';
import { allActs, allMessages } from '../walk/table.ts';
import type { ToolPlace, ToolRow, Walker } from '../walk/types.ts';
import { wordsPlace } from '../walk/words.ts';
import { turned } from '../walk/geometry.ts';
import type { LayoutSolid } from '../walk/sources.ts';
import { insideSolid } from './sight.ts';
import { lineLengthM as engineLineLengthM } from '../core/words-length.ts';
import { buildOf, fadeTicksOf, letterHeightOf, takeWithinOf } from './numbers.ts';
import { foundPose, gripPoint, topOverThing } from './places.ts';
import { before, foundRound, readPlace } from './sight.ts';
import type { ThingPart } from './slot.ts';

/** Where a message floats: beside its thing while it waits, above it where it was dropped, or at reading distance toward it. */
export type WordsWhere = 'beside' | 'above' | 'far' | 'shut way';

export interface Message {
  /** The message's row in the table (`<thing>.<take|dropped|leftBehind>`), and for the dropped words where they float. */
  id: string;
  /** The row of the table it is the words of. */
  row: string;
  thing: string;
  text: string;
  floats: WordsWhere;
  /** The height of a capital of the line, in metres: the engine's, or less for the words beside a thing nearer than reading distance. */
  letterHeightM: number;
  /** The middle of the line; null while the message has no place (its thing is not there to point at). */
  at: Vec3 | null;
  showing: boolean;
  /** Why it shows, in a few plain words. */
  why: string;
  /**
   * For how many ticks the line has stood before this one: 0 at the tick it comes, and counted no further than
   * the ticks the engine takes to let a line come (`engine.wordsFadeInSeconds`), so that a line that stands
   * changes no more. A line that stands when the world is made is whole at once. A line that was going and
   * shows again counts on from the share it had gone to. 0 while it does not show and is not going.
   */
  shownTicks: number;
  /**
   * In how many ticks from this one the line is gone, once its going has begun; null while it is not going.
   * The words that show once at reading distance count their own time down here. Every other line goes when
   * what it says no longer holds: from that tick it shows no longer (`showing` is false), and is drawn still,
   * where it stood, for the ticks the engine takes to let a line go (`engine.wordsFadeOutSeconds`). The words of
   * a thing that came back to its place go at once (kit/02-SUBJECT.md, The pick-up messages).
   */
  goesInTicks: number | null;
}

/** The dropped words that show once at reading distance for a walker who went far from the thing. */
export interface FarWords { state: 'showing' | 'shown'; ticksLeft: number; at: Vec3 }

const withWalker = (place: ToolPlace): boolean => place === 'hand' || place === 'rides';

/**
 * The length of a line of words at the engine's letter height, as the engine draws it: the engine's own function
 * (src/core/words-length.ts, which reads a table of the font's widths and no font reader, so the world's part of
 * the page stays free of one).
 */
export function lineLengthM(world: World, text: string, letterM: number = letterHeightOf(world)): number {
  return engineLineLengthM(text, letterM);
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

/**
 * The solid of world/layout.json that shuts the way forward: in the area of the act that opens the way, the solid
 * whose name holds the thing the act is done on (the first vine curtain). Null where the layout has none.
 */
export function shutSolid(world: World): LayoutSolid | null {
  const act = allActs(world.table).find((a) => a.wayForward === true);
  if (!act || act.thing === undefined) return null;
  const thing = act.thing.toLowerCase();
  const area = world.sources.layout.areas.find((a) => a.id === act.area);
  return area?.solids.find((s) => s.size?.length === 3 && s.name.toLowerCase().includes(thing)) ?? null;
}

/** The point of a solid's outline on the plan that is nearest to a point, and how far off it is on the plan (0 inside it). */
export function nearestOn(solid: LayoutSolid, from: Vec3): { p: [number, number]; awayM: number } {
  const size = solid.size as number[];
  const turn = solid.turn_y_deg ?? 0;
  const [x, z] = turned(from[0] - solid.centre[0], from[2] - solid.centre[2], -turn);
  const half = solid.shape === 'cylinder' ? null : [size[0] / 2, size[2] / 2];
  let near: [number, number];
  if (half) near = [Math.max(-half[0], Math.min(half[0], x)), Math.max(-half[1], Math.min(half[1], z))];
  else { const r = Math.max(size[0], size[2]) / 2; const far = Math.hypot(x, z); near = far > r ? [(x / far) * r, (z / far) * r] : [x, z]; }
  const [bx, bz] = turned(near[0], near[1], turn);
  return { p: [solid.centre[0] + bx, solid.centre[2] + bz], awayM: Math.hypot(x - near[0], z - near[1]) };
}

/** The points of a line of words that are held in sight: its two ends, its middle, and as many between as the line has letter heights. */
export function linePoints(world: World, at: Vec3, eyes: Vec3, text: string, letterM: number = letterHeightOf(world)): Vec3[] {
  const half = lineLengthM(world, text, letterM) / 2;
  const [dx, dz] = [at[0] - eyes[0], at[2] - eyes[2]];
  const far = Math.hypot(dx, dz);
  // The engine turns the line to the eyes about its middle: it lies across the way the eyes look at it.
  const across = far > 0 ? [-dz / far, dx / far] : [1, 0];
  const steps = Math.max(1, Math.ceil(half / letterM));
  return Array.from({ length: 2 * steps + 1 }, (_, i): Vec3 => { const out = ((i - steps) / steps) * half; return [at[0] + across[0] * out, at[1], at[2] + across[1] * out]; });
}

/**
 * Where the words of a thing that waits to be taken float: beside it (kit/02-SUBJECT.md, The pick-up messages,
 * first point; the lead's ruling of Dec 3, 2026, 4:31 AM MT), never above it. Beside is as the walker sees it
 * from where he is: the line lies across his line of sight to the thing, at the height where a hand takes the
 * thing, its near end hands.build.wordsBesideM clear of the thing. As he walks, the line turns about the thing
 * with him: it is never nearer to him than the thing is, so that he never walks through it, and it stays on
 * the one side of the thing as he sees it.
 *
 * Nearer to his eyes than messages.readDistanceM the line grows no larger in his view than it stands at that
 * distance (the lead's ruling of Dec 3, 2026, 5:30 AM MT, point 1): the height of its letters, and with it
 * its length, falls with its distance from his eyes, and its near end stays hands.build.wordsBesideM clear of
 * the thing. So the line draws in to its thing as he comes near, and follows no walker who passes the thing.
 *
 * The side is settled once, from the layout, at the place where he reads the words (./sight.ts, readPlace:
 * messages.readDistanceM before the thing on the way in), by this rule, in this order: the side on which fewer
 * points of the line have a solid of the area or a thing that waits standing before them; then the side
 * nearer the way he walks in (the lead's note of 5:08 AM MT: a line beside a thing off the path lies between
 * the thing and the way ahead, so that it leaves a view that looks along the path no sooner than its thing,
 * as long as he is far enough from the thing for the view to hold both side by side);
 * then the side farther from the other things to take; then the walker's right.
 */
export function takeWords(world: World, tool: ToolRow, text: string, waiting: readonly ToolRow[], eyes: Vec3): { at: Vec3; letterHeightM: number } {
  return besideWords(world, besideOf(world, tool, text, waiting), eyes);
}

/** The line of `takeWords` from what of it is kept for the world (`besideOf`) and the eyes. */
function besideWords(world: World, b: Beside, eyes: Vec3): { at: Vec3; letterHeightM: number } {
  const share = shareAt(b, world.table.numbers.readDistanceM, eyes);
  return { at: besideAt(b.grip, (b.clearM + share * b.halfM) * b.side, eyes), letterHeightM: share * letterHeightOf(world) };
}

/** The middle of the line of `takeWords`. */
export function takeAt(world: World, tool: ToolRow, text: string, waiting: readonly ToolRow[], eyes: Vec3): Vec3 {
  return takeWords(world, tool, text, waiting, eyes).at;
}

/**
 * The share of the engine's letter height a line beside a thing has for these eyes: 1 where its middle is
 * `readM` or more from the eyes; nearer, the share at which the middle's distance from the eyes is that share
 * of `readM`, so that a letter is as large in the view as at `readM`. The middle lies `clearM` and half the
 * line's own length across the sight of the thing, so its distance hangs on the share: with R the way from the
 * eyes to the grip, (share * readM)^2 = R^2 + (clearM + share * halfM)^2, solved here for the share.
 */
function shareAt(b: Beside, readM: number, eyes: Vec3): number {
  const r2 = (b.grip[0] - eyes[0]) ** 2 + (b.grip[1] - eyes[1]) ** 2 + (b.grip[2] - eyes[2]) ** 2;
  const room = readM * readM - b.halfM * b.halfM;
  // A line longer than twice the reading distance has no such share: it keeps the engine's height.
  if (room <= 0) return 1;
  const share = (b.clearM * b.halfM + Math.sqrt(b.clearM * b.clearM * b.halfM * b.halfM + room * (r2 + b.clearM * b.clearM))) / room;
  return Math.min(1, share);
}

/** The middle of a line that lies `outM` to the right (to the left where it is less than nothing) of a thing as seen from the eyes. */
function besideAt(grip: Vec3, outM: number, eyes: Vec3): Vec3 {
  const [dx, dz] = [grip[0] - eyes[0], grip[2] - eyes[2]];
  const far = Math.hypot(dx, dz);
  const across = far > 0 ? [-dz / far, dx / far] : [1, 0];
  return [grip[0] + outM * across[0], grip[1], grip[2] + outM * across[1]];
}

/** What of a line beside a thing hangs on the layout, the config and the words alone: worked out once for a world's sources and kept. */
/** `clearM` is from the grip to the near end of the line, `halfM` half the line's length at the engine's letter height. */
interface Beside { grip: Vec3; clearM: number; halfM: number; side: 1 | -1 }

const besides = new WeakMap<object, Map<string, Beside>>();

function besideOf(world: World, tool: ToolRow, text: string, waiting: readonly ToolRow[]): Beside {
  const kept = besides.get(world.sources) ?? new Map<string, Beside>();
  besides.set(world.sources, kept);
  const key = JSON.stringify([tool.id, text, waiting.map((t) => t.id)]);
  const had = kept.get(key);
  if (had) return had;
  const n = buildOf(world);
  const grip = gripPoint(world, tool, foundPose(world, tool));
  const { eyes, ahead } = readPlace(world, tool);
  const clearM = foundRound(world, tool).radiusM + n.wordsBesideM;
  const halfM = lineLengthM(world, text) / 2;
  const outM = clearM + halfM;
  const others = waiting.filter((t) => t.id !== tool.id).map((t) => foundPose(world, t).p);
  const sides = ([1, -1] as const).map((side) => {
    const at = besideAt(grip, outM * side, eyes);
    const [x, z] = [at[0] - eyes[0], at[2] - eyes[2]];
    return {
      side,
      hidden: linePoints(world, at, eyes, text).filter((p) => before(world, tool, waiting, eyes, p).length > 0).length,
      // How far the line's middle lies along the way he walks, for each metre of the way to it: 1 is straight ahead.
      ahead: Math.hypot(x, z) > 0 ? (x * ahead[0] + z * ahead[1]) / Math.hypot(x, z) : 1,
      clear: Math.min(Infinity, ...others.map((o) => Math.hypot(o[0] - at[0], o[1] - at[1], o[2] - at[2]))),
    };
  });
  const [right, left] = sides;
  const takesLeft = left.hidden !== right.hidden ? left.hidden < right.hidden : left.ahead !== right.ahead ? left.ahead > right.ahead : left.clear > right.clear;
  const made: Beside = { grip, clearM, halfM, side: takesLeft ? left.side : right.side };
  kept.set(key, made);
  return made;
}

/**
 * Every message of the table with its place, its words and whether it shows.
 * - take: beside its thing as the walker sees it from where he is, while the thing waits to be taken and his
 *   eyes are no farther than messages.takeWithinM from where a hand takes it, measured flat (./numbers.ts, takeWithinOf).
 * - dropped: above the thing once the table shows its dropped words (down for messages.dropSeconds); for a walker
 *   more than messages.dropFarM away the same words once more at reading distance, toward the thing, for
 *   hands.build.wordsFarSeconds; at the shut way forward at once, toward the thing.
 * - leftBehind: at the shut way forward, for a thing never taken, before the solid that shuts the way.
 * The lines of the shut way are placed once he is within messages.readDistanceM of that solid, each clear of
 * every solid and one over the other with empty rows between; a line that shows stays until the table leaves
 * the state before the shut way or the thing is with him.
 * A thing out of reach has no words. `sameTick` is true where `before` and `farBefore` were made earlier in this
 * same tick: the time of the words that show once is then counted no further.
 */
export function wordsOf(world: World, table: Walker, things: Record<string, ThingPart>, eyes: Vec3, before: readonly Message[], farBefore: Record<string, FarWords>, sameTick = false, worldMade = false): { messages: Message[]; far: Record<string, FarWords> } {
  // Made on a change only (the lead's note n2550, point 3): what the words hang on is written down as a row of
  // plain values, and where that row is the row of the last time, value for value, the words of the last time
  // are handed back and nothing is made. One row is kept for each of the two times a tick asks (`sameTick`).
  const fixed = fixedOf(world);
  const showing = messagesShowing(world.table, table);
  const key = keyOf(world, table, things, eyes, before, farBefore, showing);
  key.push(worldMade);
  const kept = lastWords.get(world) ?? [null, null];
  lastWords.set(world, kept);
  const last = kept[sameTick ? 1 : 0];
  if (last !== null && last.fixed === fixed && sameKey(last.key, key)) return last.words;
  const words = wordsMade(world, table, things, eyes, before, farBefore, sameTick, worldMade);
  kept[sameTick ? 1 : 0] = { fixed, key, words };
  return words;
}

/** What of the words hangs on the world's table, layout and config alone: found once for a world and kept. */
interface Fixed {
  table: World['table'];
  /** The rows of the table that have a thing and words, in the table's order, each with its thing and its words. */
  rows: { row: ReturnType<typeof allMessages>[number]; tool: ToolRow; text: string }[];
  /** Every thing with words to take it. */
  waiting: ToolRow[];
  shut: ReturnType<typeof shutWay>;
  curtain: LayoutSolid | null;
  solids: LayoutSolid[];
  /** For each thing with words to take it, what of its line is kept (`besideOf`). */
  beside: Map<string, Beside>;
}

const fixedBySources = new WeakMap<object, Fixed>();

function fixedOf(world: World): Fixed {
  const had = fixedBySources.get(world.sources);
  if (had && had.table === world.table) return had;
  const all = allMessages(world.table);
  const rows: Fixed['rows'] = [];
  for (const row of all) {
    const tool = world.table.tools.find((t) => t.id === row.thing);
    if (!tool) continue;
    const text = textOf(world, tool.id, row.kind);
    if (text !== null) rows.push({ row, tool, text });
  }
  const made: Fixed = {
    table: world.table, rows,
    // Every thing with words to take it, taken or not: the words of one do not move when a hand takes another.
    waiting: world.table.tools.filter((t) => all.some((r) => r.id === `${t.id}.take`)),
    shut: shutWay(world), curtain: shutSolid(world), solids: world.sources.layout.areas.flatMap((a) => a.solids), beside: new Map(),
  };
  fixedBySources.set(world.sources, made);
  return made;
}

/** The words made last for a world, and the row of values they were made from: one for a tick's first asking, one for its second. */
type Key = (number | string | boolean | null)[];
interface Last { fixed: Fixed; key: Key; words: { messages: Message[]; far: Record<string, FarWords> } }
const lastWords = new WeakMap<World, [Last | null, Last | null]>();

/** How many times the words of a world were made, not handed back: for the test that holds them to a change. */
const madeTimes = new WeakMap<World, number>();
export function wordsMadeTimes(world: World): number { return madeTimes.get(world) ?? 0; }

/**
 * Everything `wordsMade` reads that is not the world's own, as a row of plain values: the eyes; the table's state
 * and where it has each thing; which words the table shows; where a thing lies that is down; of each line of
 * the tick before its id, how it floats, whether it showed, where, how high its letters were, how long it had
 * stood and in how many ticks it goes; and the far words as they stood.
 */
function keyOf(world: World, table: Walker, things: Record<string, ThingPart>, eyes: Vec3, before: readonly Message[], farBefore: Record<string, FarWords>, showing: readonly string[]): Key {
  const key: Key = [eyes[0], eyes[1], eyes[2], table.at, showing.length, ...showing];
  for (const t of world.table.tools) {
    const place = table.tools[t.id];
    key.push(place);
    const pose = place === 'down' ? things[t.id]?.pose : null;
    if (pose) key.push(pose.p[0], pose.p[1], pose.p[2], pose.q[0], pose.q[1], pose.q[2], pose.q[3]); else key.push(null);
  }
  key.push(before.length);
  for (const m of before) { key.push(m.id, m.floats, m.showing, m.letterHeightM, m.shownTicks, m.goesInTicks); if (m.at) key.push(m.at[0], m.at[1], m.at[2]); else key.push(null); }
  const far = Object.keys(farBefore);
  key.push(far.length);
  for (const id of far) { const f = farBefore[id]; key.push(id, f.state, f.ticksLeft, f.at[0], f.at[1], f.at[2]); }
  return key;
}

/** Whether two rows are the same, value for value: 0 and -0 are two values here. */
function sameKey(a: Key, b: Key): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) return false;
  return true;
}

/**
 * The words as they are made, whatever was made before: `wordsOf` asks here on a change. `worldMade` is true
 * where there is no tick before (the world is made in this state): a line that stands then is whole at once.
 */
export function wordsMade(world: World, table: Walker, things: Record<string, ThingPart>, eyes: Vec3, before: readonly Message[], farBefore: Record<string, FarWords>, sameTick = false, worldMade = false): { messages: Message[]; far: Record<string, FarWords> } {
  madeTimes.set(world, (madeTimes.get(world) ?? 0) + 1);
  const n = buildOf(world);
  const numbers = world.table.numbers;
  const fixed = fixedOf(world);
  const showing = messagesShowing(world.table, table);
  const shut = fixed.shut;
  const atShut = shut !== null && table.at === shut.from;
  // The lines of the shut way are placed when he comes within messages.readDistanceM of the solid that shuts it
  // (the lead's ruling of Dec 3, 2026, 6:46 AM MT, point 1), not when the table steps into the state before it.
  // Where the layout has no such solid, the table's state alone tells.
  const curtain = fixed.curtain;
  const toCurtain = curtain ? nearestOn(curtain, eyes) : null;
  const within = atShut && (toCurtain === null || toCurtain.awayM <= numbers.readDistanceM);
  const solids = fixed.solids;
  const letterM = letterHeightOf(world);
  const lineStepM = letterM + n.wordsLineGapM;
  const takeWithinM = takeWithinOf(world);
  // All straight segments from the eyes to a sample stay in this box. Grow the list only here, never across calls.
  let boxM = -1;
  let nearby = solids;
  /** No line stands inside or behind a solid: the line is brought toward his eyes, a letter's height at a time, until the way to every point of it is clear. A solid he stands in is no solid here. */
  const hidden = (p: Vec3): boolean => {
    const reach = Math.max(Math.abs(p[0] - eyes[0]), Math.abs(p[1] - eyes[1]), Math.abs(p[2] - eyes[2]));
    if (Number.isFinite(reach) && reach > boxM) {
      boxM = reach + numbers.readDistanceM;
      nearby = solids.filter(s => {
        const size = s.size;
        if (!size || size.length !== 3) return true;
        // Half the sum covers every yaw, and either cylinder radius. Separation must be strict.
        const side = boxM + (Math.abs(size[0]) + Math.abs(size[2])) / 2;
        return !(Math.abs(s.centre[2] - eyes[2]) > side || Math.abs(s.centre[0] - eyes[0]) > side ||
          Math.abs(s.centre[1] - eyes[1]) > boxM + Math.abs(size[1]) / 2);
      });
    }
    const list = reach <= boxM ? nearby : solids;
    return list.some(s => { const part = insideSolid(eyes, p, s); return part !== null && part[0] > 0; });
  };
  /**
   * A line of the shut way nearer to his eyes than messages.readDistanceM is as large in his view as at that
   * distance (the lead's ruling of Dec 3, 2026, 9:26 AM MT): the height of its letters, and with it its length
   * and the step to the line over it, is this share of the engine's.
   */
  const shareOf = (at: Vec3): number => Math.min(1, Math.hypot(at[0] - eyes[0], at[1] - eyes[1], at[2] - eyes[2]) / numbers.readDistanceM);
  const heightAt = (at: Vec3): number => letterM * shareOf(at);
  /**
   * The engine turns a line's letters fully to his eyes, so the lower edge of a line that stands over his eyes, and
   * the upper edge of one under them, lie farther from him than its middle. A line is therefore held clear of a solid
   * half the height of its letters beyond each of its points, on his sight of that point: no edge of it dips into a face.
   */
  const beyond = (p: Vec3, byM: number): Vec3 => { const [dx, dz] = [p[0] - eyes[0], p[2] - eyes[2]]; const far = Math.hypot(dx, dz); return far > 0 ? [p[0] + (dx / far) * byM, p[1], p[2] + (dz / far) * byM] : p; };
  const cut = (at: Vec3, text: string): boolean => { const high = heightAt(at); return linePoints(world, at, eyes, text, high).some((p) => hidden(beyond(p, high / 2))); };
  /**
   * The same ruling: in open air such a line never stands nearer to his eyes than hands.build.wordsNearLeastM,
   * measured on the plan. A solid goes before the least distance (the lead's ruling of Dec 3, 2026, 10:12 AM MT):
   * where the face of a solid is nearer to him than the least distance and what the line needs, the line stands
   * before that face, nearer than the least distance, its letters at the same angle. No line stands in or behind
   * a solid, ever.
   */
  const leastM = n.wordsNearLeastM;
  const along = (at: Vec3, reach: number): Vec3 => {
    const [dx, dz] = [at[0] - eyes[0], at[2] - eyes[2]];
    const far = Math.hypot(dx, dz);
    return far > 0 ? [eyes[0] + (dx / far) * reach, at[1], eyes[2] + (dz / far) * reach] : [eyes[0], at[1], eyes[2] - reach];
  };
  /** Out to the least distance on his sight of it. Whether a solid stands there is `clear`'s to say, which comes after this at every use. */
  const noNearer = (at: Vec3): Vec3 => (Math.hypot(at[0] - eyes[0], at[2] - eyes[2]) >= leastM ? at : along(at, leastM));
  /** How far a line is brought toward his eyes in one try: the height of its letters where it stands, which shrinks as it comes. */
  const tryM = (reach: number): number => letterM * Math.min(1, reach / numbers.readDistanceM);
  const clear = (at: Vec3, text: string): Vec3 => {
    // Where it is clear as it stands, it stands: not a digit of its place moves.
    if (!cut(at, text)) return at;
    const far = Math.hypot(at[0] - eyes[0], at[2] - eyes[2]);
    // Toward his eyes a letter's height at a time until it is clear, then back toward the solid as far as the
    // solid lets it (halved eight times), so that the line gives way by as much as the solid asks and no more:
    // a walker who walks on at the solid sees it draw back evenly, not a letter's height at a time.
    // Nearer than the least distance too: a solid goes before it. Down to the height of one letter at reading distance from his eyes.
    for (let [reach, back] = [far - tryM(far), tryM(far)]; reach > letterM; back = tryM(reach), reach -= back) {
      if (cut(along(at, reach), text)) continue;
      let [open, shut] = [reach, reach + back];
      for (let halving = 0; halving < 8; halving += 1) { const mid = (open + shut) / 2; if (cut(along(at, mid), text)) shut = mid; else open = mid; }
      return along(at, open);
    }
    // No place on that sight is clear (he stands with his eyes at a solid's face): it stands at the least distance, and no nearer.
    return far > leastM ? along(at, leastM) : at;
  };
  /** The same ruling: a line that stood a tick ago goes toward its place no faster than hands.build.wordsMoveMps: no jump from one tick to the next. */
  const moveM = n.wordsMoveMps * world.tickSeconds;
  const toward = (from: Vec3, to: Vec3): Vec3 => {
    const far = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    return far <= moveM ? to : [from[0] + ((to[0] - from[0]) / far) * moveM, from[1] + ((to[1] - from[1]) / far) * moveM, from[2] + ((to[2] - from[2]) / far) * moveM];
  };
  /** Before the solid that shuts the way, where he looks as he comes: toward its nearest point, at the height of his eyes, at reading distance or a letter's height before its face, whichever is nearer. */
  const beforeCurtain = (thing: Vec3): Vec3 => {
    if (toCurtain === null || toCurtain.awayM <= 0) return wordsPlace(numbers, thing, eyes, true).p;
    const [dx, dz] = [toCurtain.p[0] - eyes[0], toCurtain.p[1] - eyes[2]];
    // What the line needs before the face: the height of its letters as they are there. With reach = awayM - letterM * reach / readDistanceM:
    const reach = Math.min(numbers.readDistanceM, toCurtain.awayM / (1 + letterM / numbers.readDistanceM));
    return [eyes[0] + (dx / toCurtain.awayM) * reach, eyes[1], eyes[2] + (dz / toCurtain.awayM) * reach];
  };
  const farTicks = Math.max(1, Math.round(n.wordsFarSeconds / world.tickSeconds));
  const messages: Message[] = [];
  const far: Record<string, FarWords> = {};
  const was = (id: string) => before.find((m) => m.id === id);
  const waiting = fixed.waiting;
  // The lines that stand at reading distance are stacked, so that two never lie across each other.
  let lines = 0;
  const lineUp = (p: Vec3): Vec3 => { const at: Vec3 = [p[0], p[1] + lines * lineStepM, p[2]]; lines += 1; return at; };
  /**
   * A line of the shut way, at every tick it shows, while he is within reading distance of the solid that shuts
   * the way. Where it stood a tick ago it stands, as long as no solid cuts it there: a line turns with his eyes, so one that stood clear can turn an end into a solid as he walks
   * round it; then it is brought toward his eyes until it is clear. Where no place on that sight is clear, and
   * when it first shows, it is placed by its own rule (`fresh`) and brought toward his eyes until it is clear.
   * And it stands one over the other with every line of the shut way that stands already (the lead's ruling of
   * Dec 3, 2026, 6:51 AM MT: left behind with left behind, dropped with left behind, dropped with dropped). Where two of them stand at different distances
   * from his eyes, the step of a line is measured at the nearer of the two as it stands on the plan
   * (upOnPlan), and the new line is lifted a step at a time until it is that far above.
   */
  const shutLine = (id: string, thing: string, text: string, stood: Vec3 | null, fresh: () => Vec3): Vec3 => {
    // Farther from the solid than reading distance a line that stands is not there to be read: it stays where it stood, and follows him nowhere.
    // And a line that was come to earlier in this same tick has gone its way for this tick: it is moved no second time.
    if (stood !== null && (!within || sameTick)) { lines += 1; return stood; }
    // Where the face of the solid that shuts the way is nearer to him than the least distance and what a line needs,
    // every line of the shut way is placed by its own rule at every tick (before that face for a thing left behind),
    // and goes there at its bounded speed: it stands before the face where he looks at it, nearer than the least distance.
    const atFace = toCurtain !== null && toCurtain.awayM > 0 && toCurtain.awayM / (1 + letterM / numbers.readDistanceM) < leastM;
    const kept = stood !== null && !atFace ? clear(noNearer(stood), text) : null;
    let at: Vec3;
    if (kept !== null && !cut(kept, text)) { at = kept; lines += 1; } else at = clear(noNearer(lineUp(fresh())), text);
    // The lines that stand already: those come to in this tick; and, for a line placed anew, those that stood a
    // tick ago and are not yet come to in this one. A line that stays is not lifted off its place for one that
    // is itself looked at again later in this tick.
    const anew = at !== kept && !atFace;
    const stand = [...messages, ...(anew ? before.filter((m) => m.id !== id && !messages.some((now) => now.id === m.id)) : [])].filter((m) => m.floats === 'shut way' && m.showing && m.at !== null);
    // The step between the lines keeps its size in his view as their letters do: a line over others starts from the
    // lowest row that stands and is lifted from there, a step at a time, so that it sinks toward that row as he comes near.
    // It stands over every line that stands, also over one it would stand beside (the lead's ruling of
    // Dec 3, 2026, 6:51 AM MT: one over the other with empty rows between, in every pair): two lines of the shut way never share a row.
    const low = Math.min(...stand.map((m) => (m.at as Vec3)[1]));
    if (low < at[1]) at = [at[0], low, at[2]];
    const probe = (p: Vec3): Message => ({ id, row: id, thing, text, floats: 'shut way', at: p, letterHeightM: heightAt(p), showing: true, why: '', shownTicks: 0, goesInTicks: null });
    // The step between two lines is as large in his view as at reading distance: it shrinks with the nearer of the two.
    const stepTo = (m: Message, p: Vec3): number => lineStepM * Math.min(shareOf(m.at as Vec3), shareOf(p));
    for (let pass = 0; pass < numbers.readDistanceM / letterM; pass += 1) {
      const near = stand.find((m) => Math.abs(upOnPlan(m.at as Vec3, at, eyes)) < stepTo(m, at) - 1e-9);
      if (!near) break;
      // Onto the row a step over that line as he sees the two, not a step over where it was: two lines a hair apart
      // in their distance from him would else measure a hair under a step, and the line would go up a second one.
      const [mine, its] = [Math.hypot(at[0] - eyes[0], at[2] - eyes[2]), Math.hypot((near.at as Vec3)[0] - eyes[0], (near.at as Vec3)[2] - eyes[2])];
      const over = ((near.at as Vec3)[1] - eyes[1]) * (its > mine && its > 0 ? mine / its : 1) + stepTo(near, at);
      at = [at[0], eyes[1] + over * (mine > its && its > 0 ? mine / its : 1), at[2]];
    }
    // A line that stood a tick ago goes to its place at its bounded speed, whatever moved that place (a solid that
    // cuts it, a line it must stand over, a place anew), and in open air never nearer than the least distance.
    // At the solid's face its place is nearer than the least distance by the ruling: there the least distance asks nothing of it on its way.
    if (stood === null) return at;
    // In open air a place on its way that is nearer than the least distance is put out to it, within the same bound:
    // a walker who walks at a stood line pushes it before him by what he walks, which is less than the bound.
    return atFace ? toward(stood, clear(toward(stood, at), text)) : toward(stood, clear(noNearer(toward(stood, at)), text));
  };

  for (const { row, tool, text } of fixed.rows) {
    const place = table.tools[tool.id];
    const thing = things[tool.id];
    const missing = atShut && (shut as { wants: string[] }).wants.includes(tool.id) && !withWalker(place);
    const base = { row: row.id, thing: tool.id, text, letterHeightM: letterM, shownTicks: 0, goesInTicks: null };

    if (row.kind === 'take') {
      let beside = fixed.beside.get(tool.id);
      if (!beside) { beside = besideOf(world, tool, text, waiting); fixed.beside.set(tool.id, beside); }
      const words = besideWords(world, beside, eyes);
      // Bounded by one named distance of the config (the lead's rulings of Dec 11, 2026, 8:31 and 9:41 AM MT,
      // ASK 24 and ASK 27): a take message shows while its thing waits and his eyes are no farther than
      // messages.takeWithinM from where a hand takes the thing, measured flat as ./sight.ts readPlace measures the
      // place where its words are read. Farther off it does not show: from the boat its letters were a few pixels high.
      const near = Math.hypot(beside.grip[0] - eyes[0], beside.grip[2] - eyes[2]) <= takeWithinM;
      const shows = place === 'found' && near;
      messages.push({ ...base, id: row.id, floats: 'beside', at: words.at, letterHeightM: words.letterHeightM, showing: shows, why: shows ? `the ${tool.name} waits to be taken` : place === 'found' ? `the ${tool.name} waits, and the walker is more than ${takeWithinM} m from it` : `the ${tool.name} is taken` });
    } else if (row.kind === 'dropped') {
      const lies = place === 'down' && thing?.pose ? thing.pose : null;
      const count = lies !== null && showing.includes(row.id);
      // Above the thing, and above the water where the thing lies under it.
      messages.push({ ...base, id: row.id, floats: 'above', at: lies ? [lies.p[0], topOverThing(world, tool, lies) + n.wordsAboveM, lies.p[2]] : null, showing: count, why: count ? `the ${tool.name} has lain for ${numbers.dropSeconds} s` : lies ? `the ${tool.name} has not lain for ${numbers.dropSeconds} s yet` : `the ${tool.name} does not lie on the ground` });
      // At the shut way forward: at once, toward the thing, placed where it first shows.
      const shutId = `${row.id}.shutWay`;
      const shutShows = missing && lies !== null && (within || was(shutId)?.showing === true);
      const stood = was(shutId)?.showing ? (was(shutId) as Message).at : null;
      const shutAt = shutShows ? shutLine(shutId, tool.id, text, stood, () => wordsPlace(numbers, lies.p, eyes, true).p) : null;
      messages.push({ ...base, id: shutId, floats: 'shut way', at: shutAt, letterHeightM: shutAt ? heightAt(shutAt) : base.letterHeightM, showing: shutShows, why: shutShows ? `the way forward is shut: the ${tool.name} was let go on the way` : 'the walker is not at the shut way forward without it' });
      // Once at reading distance for a walker who went far, unless the shut way already shows them: over the height of
      // his eyes by hands.build.wordsFarAboveEyesM, so that they do not lie across the thing where his eyes stand at its height.
      const farId = `${row.id}.far`;
      let state: FarWords | undefined = lies ? farBefore[tool.id] : undefined;
      if (count && !shutShows) {
        const spot = wordsPlace(numbers, lies.p, eyes, false);
        if (state === undefined && spot.awayM > numbers.dropFarM) state = { state: 'showing', ticksLeft: farTicks, at: lineUp([spot.p[0], spot.p[1] + n.wordsFarAboveEyesM, spot.p[2]]) };
        else if (state?.state === 'showing') { if (!sameTick) state = state.ticksLeft > 1 ? { ...state, ticksLeft: state.ticksLeft - 1 } : { ...state, state: 'shown', ticksLeft: 0 }; if (state.state === 'showing') lines += 1; }
      } else if (state?.state === 'showing') state = { ...state, state: 'shown', ticksLeft: 0 };
      if (state) far[tool.id] = state;
      const farShows = state?.state === 'showing';
      messages.push({ ...base, id: farId, floats: 'far', at: farShows ? (state as FarWords).at : null, showing: farShows, why: farShows ? `the walker is more than ${numbers.dropFarM} m from the ${tool.name}: its words show once` : state ? 'its words have shown once at reading distance' : `the walker has not gone more than ${numbers.dropFarM} m from it while it lay` });
    } else {
      // leftBehind: at the shut way forward, for a thing never taken, before the solid that shuts the way, placed where it first shows.
      const shows = missing && place === 'found' && (within || was(row.id)?.showing === true);
      const stood = was(row.id)?.showing ? (was(row.id) as Message).at : null;
      const at = shows ? shutLine(row.id, tool.id, text, stood, () => beforeCurtain(foundPose(world, tool).p)) : null;
      messages.push({ ...base, id: row.id, floats: 'shut way', at, letterHeightM: at ? heightAt(at) : base.letterHeightM, showing: shows, why: shows ? `the way forward is shut: the ${tool.name} was never taken` : 'the walker is not at the shut way forward without it' });
    }
  }
  // How long each line has stood, and in how many ticks it goes (the lead's note n2550, point 1): the engine
  // lets a line come and go softly by these two counts. A tick asked a second time counts once.
  const fade = fadeTicksOf(world);
  const ticked = sameTick ? 0 : 1;
  const timed = liftedApart(world, messages, eyes).map((m): Message => {
    const last = was(m.id);
    if (m.showing) {
      // A line that was going and shows again comes from where it had gone to, not from nothing.
      const back = last && !last.showing && last.goesInTicks !== null && fade.goes > 0 ? Math.round((last.shownTicks * Math.min(last.goesInTicks, fade.goes)) / fade.goes) : 0;
      const stood = worldMade ? fade.comes : last?.showing ? Math.min(fade.comes, last.shownTicks + ticked) : back;
      // The words that show once: their own time, counted down.
      return { ...m, shownTicks: stood, goesInTicks: m.floats === 'far' && far[m.thing] ? far[m.thing].ticksLeft : null };
    }
    // It shows no longer. Where it stood a tick ago, or was going, it goes on going, where it stood; else it is not there.
    if (!last || last.at === null || !(last.showing || last.goesInTicks !== null)) return m;
    // The words of a thing that came back to its place go at once: the words above a thing that lay, the same
    // words at reading distance and at the shut way, when the thing neither lies nor is in a hand.
    const lay = m.floats === 'above' || m.floats === 'far' || m.id.endsWith('.shutWay');
    const place = table.tools[m.thing];
    // A tool can be taken and lost while its dock or curtain words are still fading.
    if (place === 'lost' || (lay && place !== 'down' && place !== 'hand')) return m;
    // The tick it shows no longer is the first tick of its going, whichever asking of that tick finds it so.
    const left = last.showing ? Math.min(last.goesInTicks ?? fade.goes, fade.goes) - 1 : (last.goesInTicks as number) - ticked;
    if (left <= 0) return m;
    return { ...m, at: m.at ?? last.at, letterHeightM: m.at ? m.letterHeightM : last.letterHeightM, shownTicks: last.shownTicks, goesInTicks: left };
  });
  // The count in lineUp knows only earlier rows. A line already standing may come
  // later in the table, or its neighbours may have gone. Once fades are known,
  // give only new far lines room. Keep every old anchor and countdown intact.
  const arriving = (m: Message) => m.floats === 'far' && m.showing && farBefore[m.thing] === undefined;
  if (timed.some(arriving)) {
    const placed = timed.filter(m => m.floats === 'far' && !arriving(m) && (m.showing || (m.goesInTicks ?? 0) > 0));
    for (const m of timed) {
      if (!arriving(m) || !m.at) continue;
      const [x, y, z] = m.at;
      const dx = x - eyes[0], dz = z - eyes[2];
      const depth = Math.hypot(dx, dz);
      const bands: [number, number][] = [];
      for (const old of placed) {
        if (!old.at) continue;
        const ox = old.at[0] - eyes[0], oz = old.at[2] - eyes[2];
        if (dx * ox + dz * oz <= 0) continue; // Behind the eyes or directly over them.
        const apart = linesApart(world, old, m, eyes);
        if (apart.acrossM >= apart.sideBySideM) continue;
        // A step at the nearer depth (upOnPlan), expressed at the new line's depth.
        const ratio = depth / Math.hypot(ox, oz);
        const middle = eyes[1] + (old.at[1] - eyes[1]) * ratio;
        const step = lineStepM * Math.max(1, ratio);
        // Walking right up to an old anchor must not send a new one arbitrarily high.
        if (middle + step <= y + numbers.readDistanceM) bands.push([middle - step, middle + step]);
      }
      let height = y;
      for (const [low, high] of bands.sort(([a], [b]) => a - b)) {
        if (height > low + 1e-9 && height < high - 1e-9) height = high;
      }
      if (height > y) {
        m.at = [x, height, z];
        far[m.thing] = { ...far[m.thing], at: m.at };
      }
      placed.push(m);
    }
  }
  return { messages: timed, far };
}

/** How two lines of words stand to each other in a walker's view, measured across his sight at the nearer of the two. */
export interface LinesApart { nearer: Message; farther: Message; acrossM: number; upM: number; sideBySideM: number }

/**
 * Two lines as a walker sees them from `eyes`: the farther one is brought along his sight of it to the distance
 * of the nearer one; `acrossM` is then how far its middle stands from the nearer line's middle on the plan,
 * `upM` how far above it (below: less than 0), and `sideBySideM` half the length of the one plus half the
 * length of the other as it is seen there. Lines whose middles are less than `sideBySideM` apart on the plan
 * stand one over the other in his view.
 */
export function linesApart(world: World, a: Message, b: Message, eyes: Vec3): LinesApart {
  const far = (m: Message): number => Math.hypot((m.at as Vec3)[0] - eyes[0], (m.at as Vec3)[1] - eyes[1], (m.at as Vec3)[2] - eyes[2]);
  const [nearer, farther] = far(a) <= far(b) ? [a, b] : [b, a];
  const [n, f] = [nearer.at as Vec3, farther.at as Vec3];
  const scale = far(farther) > 0 ? far(nearer) / far(farther) : 1;
  const seen: Vec3 = [eyes[0] + (f[0] - eyes[0]) * scale, eyes[1] + (f[1] - eyes[1]) * scale, eyes[2] + (f[2] - eyes[2]) * scale];
  return {
    nearer, farther, acrossM: Math.hypot(seen[0] - n[0], seen[2] - n[2]), upM: seen[1] - n[1],
    sideBySideM: lineLengthM(world, nearer.text, nearer.letterHeightM) / 2 + (lineLengthM(world, farther.text, farther.letterHeightM) / 2) * scale,
  };
}

/**
 * How far one line stands above another in a walker's view, measured at the nearer of the two as it stands on
 * the plan: the farther one is brought along his sight of it to the nearer one's distance on the plan. Two
 * lines at one distance on the plan are as far apart as their heights are.
 */
export function upOnPlan(a: Vec3, b: Vec3, eyes: Vec3): number {
  const plan = (p: Vec3): number => Math.hypot(p[0] - eyes[0], p[2] - eyes[2]);
  const [nearer, farther] = plan(a) <= plan(b) ? [a, b] : [b, a];
  const scale = plan(farther) > 0 ? plan(nearer) / plan(farther) : 1;
  return (farther[1] - eyes[1]) * scale - (nearer[1] - eyes[1]);
}

/** Whether a line stands at its thing: beside it while it waits, or above it where it lies. The lines at reading distance are stacked where they are placed. */
const atItsThing = (m: Message): boolean => m.showing && m.at !== null && (m.floats === 'beside' || m.floats === 'above');

/**
 * The lines of two things near each other in one view (the lead's ruling of Dec 3, 2026, 5:44 AM MT, point 1):
 * where the lines of two things would stand one over the other in his view nearer than a letter's height plus
 * hands.build.wordsLineGapM, measured across his sight at the nearer line, the line of the thing farther from
 * his eyes is lifted straight up until it stands that far above the nearer one, as the lines at the shut way
 * are stacked. Only the lines that stand at their thing are lifted, and only against each other.
 */
function liftedApart(world: World, messages: readonly Message[], eyes: Vec3): Message[] {
  const gapM = letterHeightOf(world) + buildOf(world).wordsLineGapM;
  const far = (m: Message): number => Math.hypot((m.at as Vec3)[0] - eyes[0], (m.at as Vec3)[1] - eyes[1], (m.at as Vec3)[2] - eyes[2]);
  const out = [...messages];
  // From the nearest line outward: each is lifted clear of every nearer line of another thing.
  const order = out.map((m, i) => i).filter((i) => atItsThing(out[i])).sort((i, j) => far(out[i]) - far(out[j]) || i - j);
  const placed: Message[] = [];
  for (const i of order) {
    let line = out[i];
    for (let pass = 0; pass <= placed.length; pass += 1) {
      let lifted = false;
      for (const nearer of placed) {
        if (nearer.thing === line.thing) continue;
        const apart = linesApart(world, nearer, line, eyes);
        if (apart.farther !== line || apart.acrossM >= apart.sideBySideM || Math.abs(apart.upM) >= gapM) continue;
        // The height at which, brought to the nearer line's distance, it stands a line's step above the nearer one.
        const at = line.at as Vec3;
        const onPlanM = Math.hypot(at[0] - eyes[0], at[2] - eyes[2]);
        const wanted = (nearer.at as Vec3)[1] + gapM - eyes[1];
        const room = far(nearer) ** 2 - wanted ** 2;
        // Straight over or under his eyes, or steeper than his sight can be brought: no lift sets it apart, it stays.
        if (onPlanM <= 0 || room <= 0) continue;
        const y = eyes[1] + (wanted * onPlanM) / Math.sqrt(room);
        if (y <= at[1]) continue;
        line = { ...line, at: [at[0], y, at[2]] };
        lifted = true;
      }
      if (!lifted) break;
    }
    out[i] = line;
    placed.push(line);
  }
  return out;
}
