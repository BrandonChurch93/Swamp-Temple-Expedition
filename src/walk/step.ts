// The one function that steps the walk's table: a state and an act in, the next state and what happened out.
// Pure and fixed: no clock, no draw of the language's own. The one drawn number, the hits a creature takes in a fight,
// comes from the seed (creatures.note). Time passes only by the input `wait`, in the seconds it names.
import { hash01, hashText } from '../core/random.ts';
import { acrossFloor, backInWater, gripsFoundDisc, type FloorGrip } from './floor-grip.ts';
import type { ActRow, BeatRow, Input, MechanismRow, MessageRow, SetBackRow, StateRow, StepResult, ToolPlace, ToolRow, WalkEvent, WalkTable, Walker } from './types.ts';

/** The inputs of the hands, good in every state. Every other verb is a row of the table. */
/** An act that changes no state: the world answers, and the walker stays where and as he was. Undefined where no such row holds here. */
function freeAct(table: WalkTable, walker: Walker, input: Input): StepResult | undefined {
  const free = table.free.find((f) => f.verb === input.verb && f.thing === input.thing && (f.holds === 'every state' || f.holds.includes(walker.at)));
  if (!free) return undefined;
  const notHeld = (free.needs?.inHand ?? []).filter((t) => walker.tools[t] !== 'hand');
  if (notHeld.length > 0) return { ...refuse(walker, `not in a hand: ${notHeld.join(', ')}`), act: free.id };
  return { ok: true, walker, act: free.id, events: [{ kind: 'free', id: free.id, cues: [...free.cues, ...(free.meets ?? []).map((m) => m.cue)] }] };
}

export const HAND_VERBS = ['stow', 'hold', 'set down', 'pick up', 'lose', 'wait'] as const;

interface Index {
  states: Map<string, StateRow>;
  actsFrom: Map<string, ActRow[]>;
  tools: Map<string, ToolRow>;
  mechanismsBy: Map<string, MechanismRow[]>;
  beatsByAct: Map<string, BeatRow[]>;
  beatsByState: Map<string, BeatRow[]>;
  setBackFor: Map<string, SetBackRow>;
  /** For the id of a set-back: the creature whose fight it is, where a hit on one is landed in a state of its obstacle. */
  fightOf: Map<string, string>;
  messages: Map<string, MessageRow>;
  /** For a state: the places that the walker's own rows lead to from it, itself among them. */
  reach: Map<string, Set<string>>;
}

const indexes = new WeakMap<WalkTable, Index>();

function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) list.push(value); else map.set(key, [value]);
}

function indexOf(table: WalkTable): Index {
  let ix = indexes.get(table);
  if (ix) return ix;
  ix = { states: new Map(), actsFrom: new Map(), tools: new Map(), mechanismsBy: new Map(), beatsByAct: new Map(), beatsByState: new Map(), setBackFor: new Map(), fightOf: new Map(), messages: new Map(), reach: new Map() };
  for (const a of table.areas) {
    for (const s of a.states) ix.states.set(s.id, s);
    for (const r of a.acts) push(ix.actsFrom, r.from, r);
    for (const m of a.mechanisms) for (const act of m.setOffBy) push(ix.mechanismsBy, act, m);
    for (const b of a.beats) if ('act' in b.on) push(ix.beatsByAct, b.on.act, b); else push(ix.beatsByState, b.on.state, b);
    for (const sb of a.setBacks) for (const s of sb.obstacle) ix.setBackFor.set(s, sb);
    for (const m of a.messages) ix.messages.set(m.id, m);
  }
  for (const t of table.tools) ix.tools.set(t.id, t);
  for (const a of table.areas) for (const r of a.acts) {
    const sb = r.hits === undefined ? undefined : ix.setBackFor.get(r.from);
    if (sb && r.hits !== undefined) ix.fightOf.set(sb.id, r.hits);
  }
  indexes.set(table, ix);
  return ix;
}

const withWalker = (p: ToolPlace) => p === 'hand' || p === 'rides';

/** The place of a state in the world: its own, or that of the state it shares it with. */
export function placeOf(table: WalkTable, state: string): string {
  return indexOf(table).states.get(state)?.place ?? state;
}

/** A dropped thing can stay on one floor across changes of movement place. */
function dropPlaceOf(ix: Index, state: string): string {
  const place = ix.states.get(state)?.place ?? state;
  return ix.states.get(place)?.dropPlace ?? place;
}

/** The drop places the walker's own rows lead to from a state. What gets the walker is no way of his. */
function reachOf(ix: Index, state: string): Set<string> {
  let places = ix.reach.get(state);
  if (places) return places;
  places = new Set<string>();
  const seen = new Set<string>([state]);
  const queue = [state];
  while (queue.length > 0) {
    const s = queue.pop()!;
    places.add(dropPlaceOf(ix, s));
    for (const r of ix.actsFrom.get(s) ?? []) {
      if (r.by !== 'walker') continue;
      for (const to of [r.to, ...(r.toWhenDown === undefined ? [] : [r.toWhenDown])]) if (!seen.has(to)) { seen.add(to); queue.push(to); }
    }
  }
  ix.reach.set(state, places);
  return places;
}

/** True where a thing that is down lies within reach of the walker's hand: in the place where he stands. */
export function withinReach(table: WalkTable, w: Walker, tool: string): boolean {
  const ix = indexOf(table);
  return w.tools[tool] === 'down' && dropPlaceOf(ix, w.lies[tool] ?? '') === dropPlaceOf(ix, w.at);
}

function putDown(w: Walker, tool: string): void {
  w.tools[tool] = 'down';
  w.seconds[tool] = 0;
  w.lies[tool] = w.at;
}

/**
 * After a move: a thing that is down where the walker cannot come to it any more is out of reach.
 * That is so under the water of the escape and in a boat that is carried off (the state's own mark),
 * and, as a reading of the table's own, wherever no row of the walker's leads back to the place where it lies.
 */
function outOfReach(table: WalkTable, ix: Index, w: Walker, events: WalkEvent[]): void {
  const here = ix.states.get(w.at);
  const places = reachOf(ix, w.at);
  for (const t of table.tools) {
    if (w.tools[t.id] !== 'down') continue;
    if (here?.noReach !== true && places.has(dropPlaceOf(ix, w.lies[t.id] ?? ''))) continue;
    w.tools[t.id] = 'lost';
    w.seconds[t.id] = 0;
    delete w.lies[t.id];
    events.push({ kind: 'tool', tool: t.id, place: 'lost', how: 'lost' });
  }
}

function handsFull(table: WalkTable, w: Walker, without?: string): number {
  return table.tools.reduce((n, t) => n + (t.id !== without && w.tools[t.id] === 'hand' ? t.hands : 0), 0);
}

/** The creature whose fight a set-back starts again: the one a hit is landed on in a state of the set-back's obstacle. None for every other set-back. */
export function fightOf(table: WalkTable, setBack: string): string | null {
  return indexOf(table).fightOf.get(setBack) ?? null;
}

/** The hits the creature takes to fall in this fight: between the config's fewest and most, drawn from the seed. */
export function hitsToFall(table: WalkTable, walker: Walker, creature: string): number {
  const range = table.numbers.hitsToFall[creature];
  if (!range) throw new Error(`The walk's table: \`${creature}\` takes no hits.`);
  return range.min + Math.floor(hash01(walker.seed, hashText(`walk.hits.${creature}`), walker.fight) * (range.max - range.min + 1));
}

/**
 * Whether the dropped words of a thing wait in this state (kit/02-SUBJECT.md, The pick-up messages: "While the
 * walker cuts within reach of a stone disc he has set down, its dropped words wait: the count of
 * `messages.dropSeconds` starts when the cutting ends"; the lead's note n3030 of Dec 5, 2026, point 3). The table
 * has no swing: he cuts while he stands where a row that holds the thing's words leaves from, with what that
 * row needs in his hand. Its count stands still and its words do not show; the row itself sets the count to 0.
 */
export function wordsWait(table: WalkTable, walker: Walker, tool: string): boolean {
  // Only a thing set down at this cutting place waits. It may still lie on an earlier stretch.
  if (!withinReach(table, walker, tool)) return false;
  for (const r of indexOf(table).actsFrom.get(walker.at) ?? []) {
    if (r.holdsWords?.includes(tool) && (r.needs?.inHand ?? []).every((t) => walker.tools[t] === 'hand')) return true;
  }
  return false;
}

/** The ids of the pick-up messages that show in this state. */
export function messagesShowing(table: WalkTable, walker: Walker): string[] {
  const ix = indexOf(table);
  const out: string[] = [];
  for (const t of table.tools) {
    if (walker.tools[t.id] === 'found' && ix.messages.has(`${t.id}.take`)) out.push(`${t.id}.take`);
    if (walker.tools[t.id] === 'down' && walker.seconds[t.id] >= table.numbers.dropSeconds && ix.messages.has(`${t.id}.dropped`) && !wordsWait(table, walker, t.id)) out.push(`${t.id}.dropped`);
  }
  return out;
}

/** The first state: every tool where the world has it. */
export function startWalk(table: WalkTable, seed: number): { walker: Walker; events: WalkEvent[] } {
  const ix = indexOf(table);
  const walker: Walker = { at: table.first, tools: {}, seconds: {}, lies: {}, hits: 0, fight: 0, seed };
  for (const t of table.tools) { walker.tools[t.id] = 'found'; walker.seconds[t.id] = 0; }
  const events: WalkEvent[] = messagesShowing(table, walker).map((id) => ({ kind: 'message', id, change: 'shows' }));
  for (const b of ix.beatsByState.get(table.first) ?? []) events.push({ kind: 'beat', creature: b.creature, does: b.does, ...(b.part === undefined ? {} : { part: b.part }) });
  return { walker, events };
}

/** The walker's acts that the table has from a state, and what can get the walker there. */
export function actsFrom(table: WalkTable, state: string): ActRow[] {
  return indexOf(table).actsFrom.get(state) ?? [];
}

function copyOf(w: Walker): Walker {
  return { ...w, tools: { ...w.tools }, seconds: { ...w.seconds }, lies: { ...w.lies } };
}

// A caller without physical hands still reports just a tool id or null. A carried
// object outside the table can reserve the spare hand on a set-back.
type ReturnHold = string | null | { held: string; spareBusy: true };

/** Puts a thing into a hand that may be full: what the hands hold goes to its own place until it fits. */
function intoHand(table: WalkTable, w: Walker, tool: ToolRow, events: WalkEvent[], hold?: ReturnHold): void {
  const pair = typeof hold === 'object' ? hold : null;
  const first = typeof hold === 'string' ? hold : pair?.held;
  const reserved = pair?.spareBusy && w.tools[pair.held] === 'hand' ? 1 : 0;
  const preferred = first == null ? undefined : indexOf(table).tools.get(first);
  const order = preferred ? [preferred, ...table.tools.filter((t) => t.id !== first)] : table.tools;
  for (const other of order) {
    if (handsFull(table, w, tool.id) + tool.hands + reserved <= table.numbers.hands) break;
    if (other.id === tool.id || w.tools[other.id] !== 'hand') continue;
    // What the hand holds goes to its own returnsTo, or is let fall where it has none (the pick-up messages, on a thing that comes back to a hand).
    if (other.returnPlace === 'rides') { w.tools[other.id] = 'rides'; w.seconds[other.id] = 0; } else putDown(w, other.id);
    events.push({ kind: 'tool', tool: other.id, place: w.tools[other.id], how: w.tools[other.id] === 'rides' ? 'stowed' : 'set down' });
  }
  w.tools[tool.id] = 'hand';
  w.seconds[tool.id] = 0;
  delete w.lies[tool.id];
}

function refuse(walker: Walker, why: string, events: WalkEvent[] = []): StepResult {
  return { ok: false, walker, why, events };
}

/** The same hand transaction as step, for a physical grip across a certified floor join. */
export function pickUpAtGrip(thing: string, grip: FloorGrip): StepResult {
  const table = grip.tick.world.table;
  return hand(table, indexOf(table), grip.tick.table(), { verb: 'pick up', thing }, grip);
}

/** Until the Gate vines are cut, walking back into the water has no reverse row.
 * Keep the climb and any cut already made. From the bare socket onward the
 * Gate owns the way back and its own lift at gate.backShallows. */
export function discOnReturn(tick: FloorGrip['tick']): ActRow | undefined {
  const w = tick.table();
  if (w.at !== 'causeway.flight' && w.at !== 'causeway.vines' &&
      w.at !== 'causeway.open' && w.at !== 'gate.vines') return;
  if (w.tools.disc !== 'found' || !backInWater(tick)) return;
  return actsFrom(tick.world.table, 'crossing.shallows').find(r => r.by === 'walker' &&
    r.to === r.from && r.verb === 'take' && r.thing === 'disc' && r.gives === 'disc');
}

/** Keep the row's id, checks, mechanism and cue. A lift is a self-loop here too:
 * no climb, replay of a creature beat or change of progress. Table-only step stays strict. */
export function liftDiscAtGrip(grip: FloorGrip): StepResult | undefined {
  const row = discOnReturn(grip.tick);
  if (!row) return;
  const table = grip.tick.world.table, ix = indexOf(table), w = grip.tick.table();
  const disc = ix.tools.get('disc');
  if (!disc || !gripsFoundDisc(grip, disc)) return;
  return applyRow(table, ix, w, { ...row, from: w.at, to: w.at });
}

/** Advance only an exact tick count by an exact tick. Repeated addition can leave a timer just
 * short on its due tick. Never round a free-duration wait or an off-tick starting time. */
export function handSecondsAfter(table: WalkTable, elapsed: number, dt: number): number {
  const hz = table.numbers.tickHz;
  if (dt === 1 / hz && Number.isSafeInteger(hz) && hz > 0) {
    const ticks = Math.round(elapsed * hz);
    if (ticks >= 0 && Number.isSafeInteger(ticks + 1) && elapsed === ticks / hz) return (ticks + 1) / hz;
  }
  return elapsed + dt;
}

function hand(table: WalkTable, ix: Index, walker: Walker, input: Input, grip?: FloorGrip): StepResult {
  const n = table.numbers;
  const events: WalkEvent[] = [];
  // The walker handed in is never changed: it is copied once the input is known to be one he can do, and not before.
  let w: Walker;

  if (input.verb === 'wait') {
    const dt = input.seconds ?? 0;
    if (!(Number.isFinite(dt) && dt >= 0)) return refuse(walker, 'a wait is a number of seconds, none below zero');
    w = copyOf(walker);
    for (const t of table.tools) {
      if (w.tools[t.id] === 'down' && !wordsWait(table, w, t.id)) {
        w.seconds[t.id] = Math.min(n.dropSeconds, handSecondsAfter(table, w.seconds[t.id], dt));
      }
      if (w.tools[t.id] === 'lost') {
        w.seconds[t.id] = handSecondsAfter(table, w.seconds[t.id], dt);
        if (w.seconds[t.id] >= n.returnSeconds) {
          // It comes back at its returnsTo, with no message.
          if (t.returnPlace === 'hand') intoHand(table, w, t, events);
          else if (t.returnPlace === 'down') { if (ix.states.get(w.at)?.noReach) { w.seconds[t.id] = 0; continue; } putDown(w, t.id); }
          else { w.tools[t.id] = t.returnPlace; w.seconds[t.id] = 0; }
          events.push({ kind: 'tool', tool: t.id, place: w.tools[t.id], how: 'came back' });
        }
      }
    }
  } else {
    const t = input.thing === undefined ? undefined : ix.tools.get(input.thing);
    if (!t) return freeAct(table, walker, input) ?? refuse(walker, 'no such thing of the hands');
    const place = walker.tools[t.id];
    if (input.verb === 'stow') {
      if (place !== 'hand') return refuse(walker, 'it is not in a hand');
      if (t.ridesAt === null) return refuse(walker, 'it has no place to ride');
      w = copyOf(walker);
      w.tools[t.id] = 'rides';
      events.push({ kind: 'tool', tool: t.id, place: 'rides', how: 'stowed' });
    } else if (input.verb === 'hold') {
      if (place !== 'rides') return refuse(walker, 'it does not ride');
      if (handsFull(table, walker) + t.hands > table.numbers.hands) return refuse(walker, 'the hands are full');
      w = copyOf(walker);
      w.tools[t.id] = 'hand';
      events.push({ kind: 'tool', tool: t.id, place: 'hand', how: 'held' });
    } else if (input.verb === 'set down') {
      if (place !== 'hand') return refuse(walker, 'it is not in a hand');
      w = copyOf(walker);
      const lost = ix.states.get(w.at)?.noReach === true;
      if (lost) { w.tools[t.id] = 'lost'; w.seconds[t.id] = 0; } else putDown(w, t.id);
      events.push({ kind: 'tool', tool: t.id, place: w.tools[t.id], how: lost ? 'lost' : 'set down' });
    } else if (input.verb === 'pick up') {
      if (place !== 'down') return refuse(walker, 'it does not lie within reach');
      // A table input alone can pick up only in the drop place.
      if (!withinReach(table, walker, t.id) && !(grip && acrossFloor(grip, t))) return refuse(walker, `it lies in \`${walker.lies[t.id]}\`, not here`);
      if (handsFull(table, walker) + t.hands > table.numbers.hands) return refuse(walker, 'the hands are full');
      w = copyOf(walker);
      w.tools[t.id] = 'hand';
      w.seconds[t.id] = 0;
      delete w.lies[t.id];
      events.push({ kind: 'tool', tool: t.id, place: 'hand', how: 'picked up' });
    } else {
      // lose: the thing comes to rest where the walker's hand cannot get to it.
      if (place !== 'hand' && place !== 'rides' && place !== 'down') return refuse(walker, 'it is not the walker\'s to lose');
      w = copyOf(walker);
      w.tools[t.id] = 'lost';
      w.seconds[t.id] = 0;
      delete w.lies[t.id];
      events.push({ kind: 'tool', tool: t.id, place: 'lost', how: 'lost' });
    }
  }
  messageChanges(table, messagesShowing(table, walker), w, events);
  return { ok: true, walker: w, events };
}

function messageChanges(table: WalkTable, before: string[], w: Walker, events: WalkEvent[]): void {
  const after = messagesShowing(table, w);
  for (const id of before) if (!after.includes(id)) events.push({ kind: 'message', id, change: 'clears' });
  for (const id of after) if (!before.includes(id)) events.push({ kind: 'message', id, change: 'shows' });
}

/** What the hand that last held a returning thing holds now, where a hands system is present. */
type HeldInPriorHand = (thing: string) => ReturnHold;

/** Shared by a danger act and a set-back on the point itself. Only the caller's copy changes.
 * The disc stays in hand or down; out of reach it comes back by messages.returnSeconds. */
function restoreTools(table: WalkTable, w: Walker, events: WalkEvent[], heldInPriorHand?: HeldInPriorHand): void {
  for (const t of table.tools) {
    if (w.tools[t.id] !== 'down' && w.tools[t.id] !== 'lost') continue;
    if (t.ridesAt !== null) {
      w.tools[t.id] = 'rides';
      w.seconds[t.id] = 0;
      delete w.lies[t.id];
    } else if (t.returnPlace === 'hand') intoHand(table, w, t, events, heldInPriorHand?.(t.id));
    else continue;
    events.push({ kind: 'tool', tool: t.id, place: w.tools[t.id], how: 'came back' });
  }
}

/** Already on the point: no act, move or fight restart. Clear any words for things brought back. */
export function restoreAtPoint(table: WalkTable, walker: Walker, heldInPriorHand?: HeldInPriorHand): StepResult {
  const w = copyOf(walker);
  const events: WalkEvent[] = [];
  restoreTools(table, w, events, heldInPriorHand);
  messageChanges(table, messagesShowing(table, walker), w, events);
  return { ok: true, walker: w, events };
}

/** Steps the table: the walker's state and one input in; the next state and what happened out. */
export function step(table: WalkTable, walker: Walker, input: Input, heldInPriorHand?: HeldInPriorHand): StepResult {
  const ix = indexOf(table);
  if ((HAND_VERBS as readonly string[]).includes(input.verb)) return hand(table, ix, walker, input);

  const row = (ix.actsFrom.get(walker.at) ?? []).find((r) => r.verb === input.verb && r.thing === input.thing);
  if (!row) return freeAct(table, walker, input) ?? refuse(walker, 'no such act here');
  return applyRow(table, ix, walker, row, heldInPriorHand);
}

function applyRow(table: WalkTable, ix: Index, walker: Walker, row: ActRow, heldInPriorHand?: HeldInPriorHand): StepResult {

  const need = row.needs ?? {};
  const missing = (need.withWalker ?? []).filter((t) => !withWalker(walker.tools[t]));
  if (missing.length > 0) {
    const events: WalkEvent[] = [{ kind: 'shut', missing }];
    if (row.wayForward) {
      // A lost tool still shuts the way, but there is nothing to pick up until it returns.
      for (const t of missing) {
        const place = walker.tools[t];
        if (place !== 'found' && place !== 'down') continue;
        const id = `${t}.${place === 'found' ? 'leftBehind' : 'dropped'}`;
        if (ix.messages.has(id)) events.push({ kind: 'message', id, change: 'shows' });
      }
    }
    return { ...refuse(walker, 'shut', events), act: row.id };
  }
  const notInHand = (need.inHand ?? []).filter((t) => walker.tools[t] !== 'hand');
  if (notInHand.length > 0) return { ...refuse(walker, `not in a hand: ${notInHand.join(', ')}`), act: row.id };
  const notRiding = (need.riding ?? []).filter((t) => walker.tools[t] !== 'rides');
  if (notRiding.length > 0) return { ...refuse(walker, `in the way of both hands: ${notRiding.join(', ')}`), act: row.id };

  const w = copyOf(walker);
  const events: WalkEvent[] = [];
  const before = messagesShowing(table, walker);
  let to = row.to;

  if (row.gives !== undefined) {
    const t = ix.tools.get(row.gives);
    if (!t || w.tools[t.id] !== 'found') return { ...refuse(walker, 'it is not there to take'), act: row.id };
    if (handsFull(table, w) + t.hands > table.numbers.hands) return { ...refuse(walker, 'the hands are full'), act: row.id };
    w.tools[t.id] = 'hand';
    delete w.lies[t.id];
    events.push({ kind: 'tool', tool: t.id, place: 'hand', how: 'taken' });
  }

  if (row.uses !== undefined) {
    w.tools[row.uses] = 'done';
    w.seconds[row.uses] = 0;
    delete w.lies[row.uses];
    events.push({ kind: 'tool', tool: row.uses, place: 'done', how: 'used' });
  }
  // Check the same drop place as wordsWait, before moving to the next state.
  for (const t of row.holdsWords ?? []) if (withinReach(table, w, t)) w.seconds[t] = 0;

  if (row.hits !== undefined) {
    const of = hitsToFall(table, w, row.hits);
    w.hits += 1;
    events.push({ kind: 'hit', creature: row.hits, hits: w.hits, of });
    if (w.hits >= of) { to = row.toWhenDown ?? row.to; w.hits = 0; }
  }

  if (row.by === 'danger') {
    const sb = ix.setBackFor.get(row.from);
    if (!sb) return refuse(walker, 'no set-back belongs to this state');
    events.push({ kind: 'setBack', id: sb.id, to: sb.to, point: sb.point, flashSeconds: table.numbers.flashSeconds, cue: sb.cue, returnCue: table.numbers.returnCue });
    // Only a creature's own set-back starts its fight again with the creature whole: the hits landed do not count,
    // and the hits to its fall are drawn anew. Every other set-back leaves both as they stand, so the count a fight
    // draws does not hang on what got the walker elsewhere (the lead's ruling of Dec 3, 2026, 5:08 AM MT).
    if (ix.fightOf.has(sb.id)) { w.hits = 0; w.fight += 1; }
    restoreTools(table, w, events, heldInPriorHand);
  }

  for (const m of ix.mechanismsBy.get(row.id) ?? []) events.push({ kind: 'mechanism', id: m.id, area: m.area });
  const beat = (b: BeatRow): WalkEvent => ({ kind: 'beat', creature: b.creature, does: b.does, ...(b.part === undefined ? {} : { part: b.part }) });
  for (const b of ix.beatsByAct.get(row.id) ?? []) events.push(beat(b));
  if (to !== w.at) {
    events.push({ kind: 'moved', from: w.at, to });
    w.at = to;
    for (const b of ix.beatsByState.get(to) ?? []) events.push(beat(b));
  }
  outOfReach(table, ix, w, events);
  messageChanges(table, before, w, events);
  return { ok: true, walker: w, act: row.id, events };
}

/** Plays a list of inputs from a state. Stops at the first input that cannot be done. */
export function play(table: WalkTable, walker: Walker, inputs: Input[]): { walker: Walker; events: WalkEvent[]; stoppedAt: number; why?: string } {
  let w = walker;
  const events: WalkEvent[] = [];
  for (let i = 0; i < inputs.length; i += 1) {
    const r = step(table, w, inputs[i]);
    if (!r.ok && inputs[i].ifHere && r.act === undefined) continue;
    events.push(...r.events);
    if (!r.ok) return { walker: w, events, stoppedAt: i, why: `${inputs[i].verb}${inputs[i].thing ? ` ${inputs[i].thing}` : ''}: ${r.why}` };
    w = r.walker;
  }
  return { walker: w, events, stoppedAt: -1 };
}
