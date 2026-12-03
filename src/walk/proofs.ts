// The proofs of the walk's table (kit/08-BUILD-ORDER.md, Phase 1, step 2), by program, with no drawing.
// Each proof takes a table and gives back what is wrong with it, in words; an empty list is a pass.
// The tests run them on the real table and on broken copies of it.
import { HAND_VERBS, fightOf, hitsToFall, messagesShowing, play, startWalk, step } from './step.ts';
import { allActs, allBeats, allSetBacks, allStates, outlineOf, type ConfigTimes } from './table.ts';
import type { ActRow, Input, WalkTable, Walker } from './types.ts';

const withWalker = (w: Walker, tool: string) => w.tools[tool] === 'hand' || w.tools[tool] === 'rides';

const keyOf = (w: Walker) => JSON.stringify([w.at, w.tools, w.seconds, w.lies, w.hits, w.fight]);

/** For every creature that takes hits: one fight number for each count the seed can draw. */
function fightsToTry(table: WalkTable, seed: number): number[] {
  const fights = new Set<number>([0]);
  for (const [creature, range] of Object.entries(table.numbers.hitsToFall)) {
    for (let need = range.min; need <= range.max; need += 1) {
      for (let fight = 0; fight < 4096; fight += 1) {
        if (hitsToFall(table, { at: '', tools: {}, seconds: {}, lies: {}, hits: 0, fight, seed }, creature) === need) { fights.add(fight); break; }
      }
    }
  }
  return [...fights];
}

export interface Explored {
  /** Every state of the walk the inputs can bring about, by its key. */
  walkers: Map<string, Walker>;
  /** For each key: the keys one input leads to, with the row taken, if the input was a row. */
  next: Map<string, { key: string; act?: string }[]>;
}

/**
 * Every state of the walk that any list of inputs can bring about from the first state: every row,
 * every input of the hands on every tool, and waits of both of the messages' times.
 * A walk starts with every count of hits the seed can draw, and after a creature's own set-back, which draws
 * the count anew, every count is followed again, so no fight is left out. Every other set-back leaves the fight
 * as it stands (the lead's ruling of Dec 3, 2026, 5:08 AM MT), and so does the walk of the states.
 */
export function explore(table: WalkTable, seed: number): Explored {
  const times = [table.numbers.dropSeconds, table.numbers.returnSeconds];
  if (!times.every((s) => Number.isFinite(s) && s > 0)) throw new Error('The walk\'s table: the times of the messages are not numbers above zero, so its states cannot be counted.');
  const fights = fightsToTry(table, seed);
  const inputsAt = new Map<string, Input[]>();
  const handInputs: Input[] = [{ verb: 'wait', seconds: table.numbers.dropSeconds }, { verb: 'wait', seconds: table.numbers.returnSeconds }];
  for (const t of table.tools) for (const verb of HAND_VERBS) if (verb !== 'wait') handInputs.push({ verb, thing: t.id });
  for (const r of allActs(table)) {
    const list = inputsAt.get(r.from) ?? [];
    list.push({ verb: r.verb, ...(r.thing === undefined ? {} : { thing: r.thing }) });
    inputsAt.set(r.from, list);
  }
  const walkers = new Map<string, Walker>();
  const next = new Map<string, { key: string; act?: string }[]>();
  const queue: Walker[] = [];
  // Time is never walked. A thing that lies down is before its dropped words or at them; a thing out of reach is
  // out of reach until the one wait of messages.returnSeconds brings it back. So the search costs the same
  // whatever the config's numbers are.
  const settle = (w: Walker): Walker => {
    const seconds = { ...w.seconds };
    for (const t of table.tools) {
      if (w.tools[t.id] === 'lost') seconds[t.id] = 0;
      else if (w.tools[t.id] === 'down') seconds[t.id] = seconds[t.id] >= table.numbers.dropSeconds ? table.numbers.dropSeconds : 0;
    }
    return { ...w, seconds };
  };
  const add = (found: Walker) => { const w = settle(found); const k = keyOf(w); if (!walkers.has(k)) { walkers.set(k, w); queue.push(w); } return k; };
  for (const fight of fights) add({ ...startWalk(table, seed).walker, fight });
  while (queue.length > 0) {
    const w = queue.pop()!;
    const out: { key: string; act?: string }[] = [];
    for (const input of [...(inputsAt.get(w.at) ?? []), ...handInputs]) {
      const r = step(table, w, input);
      if (!r.ok) continue;
      const anew = r.events.some((e) => e.kind === 'setBack' && fightOf(table, e.id) !== null);
      for (const fight of anew ? fights : [r.walker.fight]) out.push({ key: add({ ...r.walker, fight }), act: r.act });
    }
    next.set(keyOf(w), out);
  }
  return { walkers, next };
}

/** From the first state, the acts of the outline reach the last state. */
export function proveOutlineReachesLast(table: WalkTable, seed: number): string[] {
  const faults: string[] = [];
  for (const withOptional of [true, false]) {
    const inputs = outlineOf(table, withOptional);
    const what = withOptional ? 'the outline' : 'the outline without its optional side way';
    if (inputs.length === 0) { faults.push(`${what} has no act`); continue; }
    const r = play(table, startWalk(table, seed).walker, inputs);
    if (r.stoppedAt >= 0) faults.push(`${what} stops at its act ${r.stoppedAt} in \`${r.walker.at}\` (${r.why})`);
    else if (r.walker.at !== table.last) faults.push(`${what} ends in \`${r.walker.at}\`, not in the last state \`${table.last}\``);
  }
  return faults;
}

/** No state is a dead end. */
export function proveNoDeadEnd(table: WalkTable, seed: number, explored = explore(table, seed)): string[] {
  const faults: string[] = [];
  // By the rows alone: every state but the last has something the walker does that leads to another state.
  const acts = allActs(table);
  for (const s of allStates(table)) {
    if (s.id === table.last) continue;
    if (!acts.some((r) => r.from === s.id && r.by === 'walker' && r.to !== s.id)) faults.push(`\`${s.id}\` has no act of the walker that leads on`);
  }
  // By every state of the walk that can come about, the tools and the fight counted in: the last state can still be reached.
  const before = new Map<string, string[]>();
  for (const [from, outs] of explored.next) for (const o of outs) { const l = before.get(o.key) ?? []; l.push(from); before.set(o.key, l); }
  const good = new Set<string>();
  const queue: string[] = [];
  for (const [k, w] of explored.walkers) if (w.at === table.last) { good.add(k); queue.push(k); }
  if (queue.length === 0) faults.push(`the last state \`${table.last}\` is never reached`);
  while (queue.length > 0) for (const from of before.get(queue.pop()!) ?? []) if (!good.has(from)) { good.add(from); queue.push(from); }
  const stuck = new Map<string, Walker>();
  for (const [k, w] of explored.walkers) if (!good.has(k) && !stuck.has(w.at)) stuck.set(w.at, w);
  for (const [at, w] of stuck) faults.push(`from \`${at}\` with the tools ${JSON.stringify(w.tools)} the last state cannot be reached`);
  return faults;
}

/** The states that the rows lead to from the first state, with some states and rows left out. */
function reachedByRows(table: WalkTable, without: (r: ActRow) => boolean, closed: Set<string> = new Set()): Set<string> {
  const acts = allActs(table);
  const seen = new Set<string>();
  if (closed.has(table.first)) return seen;
  seen.add(table.first);
  const queue = [table.first];
  while (queue.length > 0) {
    const s = queue.pop()!;
    for (const r of acts) {
      if (r.from !== s || without(r)) continue;
      for (const to of [r.to, ...(r.toWhenDown === undefined ? [] : [r.toWhenDown])]) if (!closed.has(to) && !seen.has(to)) { seen.add(to); queue.push(to); }
    }
  }
  return seen;
}

/**
 * Every set-back returns to a state before its obstacle: every way from the first state to a state
 * of the obstacle goes through the state it returns to, whatever the order of the rows.
 */
export function proveSetBacksBefore(table: WalkTable, seed: number): string[] {
  const faults: string[] = [];
  const states = new Set(allStates(table).map((s) => s.id));
  const setBacks = allSetBacks(table);
  if (setBacks.length === 0) faults.push('the table has no set-back');
  const start = startWalk(table, seed).walker;
  const all = reachedByRows(table, () => false);
  for (const sb of setBacks) {
    if (!states.has(sb.to)) { faults.push(`the set-back \`${sb.id}\` returns to \`${sb.to}\`, which is no state`); continue; }
    if (sb.obstacle.length === 0) faults.push(`the set-back \`${sb.id}\` has no state in which it gets the walker`);
    if (sb.obstacle.includes(sb.to)) faults.push(`the set-back \`${sb.id}\` returns to \`${sb.to}\`, which is not before its obstacle: it is a state of it`);
    if (!all.has(sb.to)) faults.push(`the set-back \`${sb.id}\` returns to \`${sb.to}\`, which the walker never comes to`);
    // With the state it returns to shut, no state of the obstacle may still be come to.
    const round = reachedByRows(table, () => false, new Set([sb.to]));
    for (const s of sb.obstacle) {
      if (!states.has(s)) { faults.push(`the set-back \`${sb.id}\` names \`${s}\`, which is no state`); continue; }
      if (round.has(s)) faults.push(`the set-back \`${sb.id}\` returns to \`${sb.to}\`, which is not before \`${s}\` of its obstacle: a way leads there that does not pass it`);
      // The step itself: caught there, the walker stands at the set-back's state.
      const r = step(table, { ...start, at: s }, { verb: 'caught' });
      if (!r.ok) faults.push(`in \`${s}\` nothing gets the walker, though the set-back \`${sb.id}\` names it`);
      else if (r.walker.at !== sb.to) faults.push(`caught in \`${s}\`, the walker stands in \`${r.walker.at}\`, not in \`${sb.to}\``);
      else if (!r.events.some((e) => e.kind === 'setBack' && e.id === sb.id)) faults.push(`caught in \`${s}\`, the step does not name the set-back \`${sb.id}\``);
    }
  }
  // Nothing gets the walker outside a set-back's own states.
  for (const r of allActs(table)) {
    if (r.by !== 'danger') continue;
    const sb = setBacks.find((x) => x.obstacle.includes(r.from));
    if (!sb) faults.push(`\`${r.id}\` gets the walker, and no set-back names \`${r.from}\``);
    else if (sb.to !== r.to) faults.push(`\`${r.id}\` goes to \`${r.to}\`, not to \`${sb.to}\` of the set-back \`${sb.id}\``);
  }
  return faults;
}

/** How many states the rows lead to from the first state when the marked acts of the way forward are left out. */
export function statesRoundTheWayForward(table: WalkTable): Set<string> {
  return reachedByRows(table, (r) => r.wayForward === true);
}

/** The way forward is shut until every tool in messages.items is with the walker, in a hand or in the place where it rides. */
export function proveWayForwardShut(table: WalkTable, seed: number, items: string[], explored = explore(table, seed)): string[] {
  const faults: string[] = [];
  const acts = allActs(table);
  const gates = acts.filter((r) => r.wayForward);
  if (gates.length === 0) return ['the table has no way forward that is shut'];
  if (items.length === 0) faults.push('messages.items names no tool');
  for (const tool of items) if (!table.tools.some((t) => t.id === tool && t.mustCarry)) faults.push(`\`${tool}\` of messages.items is no tool the table asks for`);

  // The rows: without the marked acts, nothing leads from the first state to the last. A fight's last hit is followed too.
  if (statesRoundTheWayForward(table).has(table.last)) faults.push('a way round leads to the last state without the way forward');

  // Every state of the walk that can come about at a gate: it opens with every tool, and is shut without one.
  // Every marked act of a state is tried, not the first alone.
  let opened = 0;
  for (const w of explored.walkers.values()) {
    for (const g of gates) {
      if (g.from !== w.at) continue;
      const missing = items.filter((t) => !withWalker(w, t));
      const r = step(table, w, { verb: g.verb, ...(g.thing === undefined ? {} : { thing: g.thing }) });
      if (r.act !== g.id) { faults.push(`\`${g.id}\` cannot be told from another act of its state`); continue; }
      if (missing.length > 0) {
        if (r.ok) faults.push(`\`${g.id}\` opens without ${missing.join(' and ')} (${JSON.stringify(w.tools)})`);
        else {
          const shut = r.events.find((e) => e.kind === 'shut');
          if (!shut || shut.kind !== 'shut' || shut.missing.join() !== missing.join()) faults.push(`\`${g.id}\` is shut without ${missing.join(' and ')}, and the step does not name them`);
          for (const t of missing) {
            const id = `${t}.${w.tools[t] === 'found' ? 'leftBehind' : 'dropped'}`;
            if (!r.events.some((e) => e.kind === 'message' && e.id === id && e.change === 'shows')) faults.push(`at the shut way the words \`${id}\` do not show`);
          }
        }
      } else if (r.ok) opened += 1;
    }
  }
  if (opened === 0) faults.push('the way forward never opens');
  // And over every step that can come about: none takes a gate without every tool.
  for (const [k, outs] of explored.next) {
    const w = explored.walkers.get(k)!;
    for (const o of outs) if (o.act && gates.some((g) => g.id === o.act) && items.some((t) => !withWalker(w, t))) faults.push(`a step takes \`${o.act}\` without every tool`);
  }
  return [...new Set(faults)];
}

/** Where a thing comes back, read here from the config's own words: its returnsTo, and the place where it rides. */
export function placeInWords(returnsTo: string, ridesAt: string | null): 'rides' | 'hand' | 'down' | null {
  if (ridesAt !== null && ridesAt.startsWith(returnsTo)) return 'rides';
  if (/\bhand\b/.test(returnsTo.split(':')[0])) return 'hand';
  if (/\bground\b/.test(returnsTo)) return 'down';
  return null;
}

/** A tool that cannot be reached comes back (messages.returnSeconds). */
export function proveToolsComeBack(table: WalkTable, seed: number, things: string[], known?: Explored): string[] {
  const faults: string[] = [];
  const n = table.numbers;
  if (!(Number.isFinite(n.returnSeconds) && n.returnSeconds > 0)) return [`messages.returnSeconds is ${n.returnSeconds}, no time after which a thing comes back`];
  const explored = known ?? explore(table, seed);
  for (const thing of things) if (!table.tools.some((t) => t.id === thing)) faults.push(`\`${thing}\` of messages is no tool of the table`);
  for (const t of table.tools) {
    let tried = 0;
    const bad = new Set<string>();
    // The place is read from the words of returnsTo and ridesAt here, not taken from the table's own row.
    const want = placeInWords(t.returnsTo, t.ridesAt);
    if (want === null) { faults.push(`\`${t.id}\`: the words of its returnsTo, "${t.returnsTo}", name no place`); continue; }
    for (const w of explored.walkers.values()) {
      if (w.tools[t.id] !== 'hand' && w.tools[t.id] !== 'rides' && w.tools[t.id] !== 'down') continue;
      tried += 1;
      const lost = step(table, w, { verb: 'lose', thing: t.id });
      if (!lost.ok || lost.walker.tools[t.id] !== 'lost') { bad.add('it cannot be lost, so the proof has nothing to show'); continue; }
      const half = step(table, lost.walker, { verb: 'wait', seconds: n.returnSeconds / 2 });
      if (half.walker.tools[t.id] !== 'lost') bad.add('it is back before messages.returnSeconds');
      if (messagesShowing(table, lost.walker).includes(`${t.id}.dropped`) || messagesShowing(table, half.walker).includes(`${t.id}.dropped`)) bad.add('its dropped words show while it cannot be reached');
      const whole = step(table, half.walker, { verb: 'wait', seconds: n.returnSeconds / 2 });
      const place = whole.walker.tools[t.id];
      if (place === 'lost') bad.add('it is not back after messages.returnSeconds');
      else if (place !== want) bad.add(`it is back at \`${place}\`, not at its returnsTo (\`${want}\`: "${t.returnsTo}")`);
      if (!whole.events.some((e) => e.kind === 'tool' && e.tool === t.id && e.how === 'came back')) bad.add('the step does not say that it came back');
      if (whole.events.some((e) => e.kind === 'message' && e.id.startsWith(`${t.id}.`) && e.change === 'shows')) bad.add('it comes back with a message');
    }
    if (tried === 0) faults.push(`\`${t.id}\` is never with the walker, so nothing shows that it comes back`);
    for (const b of bad) faults.push(`\`${t.id}\`: ${b}`);
  }
  return faults;
}

/**
 * Things that are worked in an order (the rings): from every count of right acts done, an act out of turn
 * leads to the count of none, with no set-back and no message; and from every count the last can still be come to.
 */
export function proveOutOfTurnStartsAgain(table: WalkTable, seed: number): string[] {
  const faults: string[] = [];
  const acts = allActs(table);
  const right = acts.filter((r) => r.turn === 'right');
  if (right.length === 0) return ['the table has no act that is done in its turn'];
  // A count is the states that an act with no turn joins, among the states the acts with a turn touch:
  // the head up or under the water changes no count.
  const touched = new Set(acts.filter((r) => r.turn !== undefined).flatMap((r) => [r.from, r.to]));
  const count = new Map<string, string>([...touched].map((s) => [s, s]));
  const of = (s: string): string => { let c = s; while (count.get(c) !== c) c = count.get(c)!; return c; };
  for (const r of acts) if (r.turn === undefined && r.by === 'walker' && touched.has(r.from) && touched.has(r.to)) count.set(of(r.from), of(r.to));
  const firsts = [...new Set(right.filter((r) => !right.some((x) => of(x.to) === of(r.from))).map((r) => of(r.from)))];
  if (firsts.length === 0) return ['the acts done in their turn go round and have no first'];
  if (firsts.length !== 1) faults.push(`the acts done in their turn start in ${firsts.length} states, not in one`);
  // The counts: none, one, ... all.
  const counts = [firsts[0]];
  const things: string[] = [];
  for (let r = right.find((x) => of(x.from) === firsts[0]); r; r = right.find((x) => of(x.from) === counts[counts.length - 1])) {
    if (counts.includes(of(r.to))) { faults.push(`\`${r.id}\` is done in its turn and leads back to \`${r.to}\``); break; }
    counts.push(of(r.to));
    things.push(r.thing ?? '');
  }
  if (things.length !== right.length) faults.push(`the acts done in their turn are ${right.length}, and ${things.length} of them stand in one line`);
  // The last of the line: where the last act done in its turn leads, whether or not the line is whole.
  const last = [...right].reverse().find((r) => !right.some((x) => of(x.from) === of(r.to)))?.to ?? counts[counts.length - 1];
  const statesOf = (c: string) => [...touched].filter((s) => of(s) === c);
  const none = new Set(statesOf(counts[0]));
  const start = startWalk(table, seed).walker;
  for (let k = 0; k < things.length; k += 1) {
    const here = statesOf(counts[k]);
    for (const [j, thing] of things.entries()) {
      if (j === k) continue;
      const rows = acts.filter((r) => here.includes(r.from) && r.turn === 'wrong' && r.thing === thing);
      if (rows.length === 0) { faults.push(`at the count of ${k}, \`${thing}\` out of its turn has no row`); continue; }
      for (const r of rows) {
        if (!none.has(r.to)) faults.push(`\`${r.id}\` is out of turn and leads to \`${r.to}\`, not to the count of none`);
        const out = step(table, { ...start, at: r.from }, { verb: r.verb, ...(r.thing === undefined ? {} : { thing: r.thing }) });
        if (!out.ok) faults.push(`\`${r.id}\` cannot be done`);
        else if (out.events.some((e) => e.kind === 'setBack' || e.kind === 'message' || e.kind === 'tool')) faults.push(`\`${r.id}\` does more than let the catches go`);
      }
    }
  }
  for (const r of acts) if (r.turn === 'wrong' && r.by !== 'walker') faults.push(`\`${r.id}\` is out of turn and is no act of the walker's`);
  // From every count, and from the count of none, the last can still be come to by the walker's own rows.
  for (const s of new Set([...touched].filter((x) => x !== last))) {
    const seen = new Set([s]);
    const queue = [s];
    while (queue.length > 0) {
      const at = queue.pop()!;
      for (const r of acts) if (r.from === at && r.by === 'walker' && !seen.has(r.to)) { seen.add(r.to); queue.push(r.to); }
    }
    if (!seen.has(last)) faults.push(`from \`${s}\` the last of the line, \`${last}\`, cannot be come to: the walker is stuck`);
  }
  return faults;
}

/** Every id of a cue that the table names, with the rows that name it. */
export function cuesNamed(table: WalkTable): Map<string, string[]> {
  const named = new Map<string, string[]>();
  const add = (cue: string, row: string) => named.set(cue, [...(named.get(cue) ?? []), row]);
  for (const c of table.start.cues) add(c, 'the start of the walk');
  for (const a of table.areas) {
    for (const r of a.acts) for (const c of r.cues ?? []) add(c, `the act \`${r.id}\``);
    for (const m of a.mechanisms) for (const c of m.cues ?? []) add(c, `the mechanism "${m.id}" of area ${a.area}`);
    for (const s of a.setBacks) for (const c of s.cues) add(c, `the set-back "${s.id}"`);
    for (const m of a.messages) for (const c of m.cues ?? []) add(c, `the message \`${m.id}\``);
    for (const b of a.beats) for (const c of b.cues ?? []) add(c, `a beat of the ${b.creature} in area ${a.area}`);
  }
  for (const f of table.free) for (const c of [...f.cues, ...(f.meets ?? []).map((m) => m.cue)]) add(c, `the act \`${f.id}\``);
  for (const h of table.handRows) for (const c of [...h.cues, ...(h.meets ?? []).map((m) => m.cue)]) add(c, `the hands' input \`${h.verb} ${h.thing}\``);
  for (const b of table.beds) add(b.cue, `the bed that \`${b.starts}\` starts`);
  return named;
}

/**
 * The sound list against the table. `ids` are the ids of the list, read from its file by the caller and never from a copy:
 * each is named by a row or stands on the list of cues with no event, never both; and every id the table names is in the file.
 */
export function proveCuesHaveRows(table: WalkTable, ids: string[]): string[] {
  const faults: string[] = [];
  const inFile = new Set(ids);
  const named = cuesNamed(table);
  const silent = new Map<string, number>();
  for (const n of table.noEvent) silent.set(n.cue, (silent.get(n.cue) ?? 0) + 1);
  for (const id of ids) {
    if (!named.has(id) && !silent.has(id)) faults.push(`the cue \`${id}\` is named by no row and is not on the list of cues with no event`);
    if (named.has(id) && silent.has(id)) faults.push(`the cue \`${id}\` is on the list of cues with no event and is named by ${named.get(id)![0]}`);
  }
  for (const [id, rows] of named) if (!inFile.has(id)) faults.push(`the cue \`${id}\`, named by ${rows[0]}, is not in the sound list`);
  for (const [id, times] of silent) {
    if (!inFile.has(id)) faults.push(`the cue \`${id}\` on the list of cues with no event is not in the sound list`);
    if (times > 1) faults.push(`the cue \`${id}\` stands ${times} times on the list of cues with no event`);
  }
  for (const n of table.noEvent) if (n.why.trim() === '') faults.push(`the cue \`${n.cue}\` has no reason on the list of cues with no event`);
  // A bed that an event starts and ends names rows of the table.
  const acts = new Set(allActs(table).map((r) => r.id));
  for (const b of table.beds) {
    for (const id of [b.starts, ...b.ends]) if (!acts.has(id)) faults.push(`the bed \`${b.cue}\` names \`${id}\`, which is no act of the table`);
  }
  return faults;
}

/**
 * The times the config gives the rows (addendum 006, rule 11) against the table. `times` are read from the config by
 * the caller (`timesOf`): each stands on one row and no more, with the config's number, above zero; and no row carries
 * a time the config does not give. The swarm's and the tap's are on an input of the hands with their thing, each with a
 * cue; a creature's stand-off is on a beat of that creature that has a cue.
 */
export function proveTimesOnRows(table: WalkTable, times: ConfigTimes): string[] {
  const faults: string[] = [];
  const good = (seconds: number): boolean => typeof seconds === 'number' && Number.isFinite(seconds) && seconds > 0;
  const kinds = [
    { name: 'withinSeconds', given: times.within, words: 'the seconds within which the swarm has gathered at' },
    { name: 'leastGapSeconds', given: times.leastGap, words: 'the least seconds between two taps on' },
  ] as const;
  for (const kind of kinds) {
    const on = table.handRows.flatMap((h) => (h.meets ?? []).filter((m) => m[kind.name] !== undefined).map((m) => ({ thing: h.thing, row: `${h.verb} ${h.thing}`, seconds: m[kind.name]! })));
    for (const want of kind.given) {
      const rows = on.filter((x) => x.thing === want.thing);
      if (!good(want.seconds)) faults.push(`${kind.words} \`${want.thing}\` are ${String(want.seconds)} in the config, no number above zero`);
      if (rows.length !== 1) faults.push(`${kind.words} \`${want.thing}\` stand on ${rows.length} rows of the hands' inputs, not on one`);
      for (const r of rows) if (r.seconds !== want.seconds) faults.push(`the hands' input \`${r.row}\` has ${r.seconds} for ${kind.words} it, and the config has ${String(want.seconds)}`);
    }
    for (const r of on) if (!kind.given.some((w) => w.thing === r.thing)) faults.push(`the hands' input \`${r.row}\` carries \`${kind.name}\`, and the config gives \`${r.thing}\` none`);
    for (const f of table.free) for (const m of f.meets ?? []) if (m[kind.name] !== undefined) faults.push(`the act \`${f.id}\` carries \`${kind.name}\`, which only an input of the hands carries`);
  }
  const lasting = allBeats(table).filter((b) => b.lastsSeconds !== undefined);
  for (const want of times.lasts) {
    const beats = lasting.filter((b) => b.creature === want.creature);
    if (!good(want.seconds)) faults.push(`the seconds \`${want.creature}\` stands off are ${String(want.seconds)} in the config, no number above zero`);
    if (beats.length !== 1) faults.push(`the seconds \`${want.creature}\` stands off stand on ${beats.length} of its beats, not on one`);
    for (const b of beats) {
      if (b.lastsSeconds !== want.seconds) faults.push(`a beat of \`${b.creature}\` lasts ${b.lastsSeconds} s, and the config has ${String(want.seconds)}`);
      if (!(b.cues ?? []).length) faults.push(`the beat of \`${b.creature}\` that lasts ${b.lastsSeconds} s sets off no cue`);
    }
  }
  for (const b of lasting) if (!times.lasts.some((w) => w.creature === b.creature)) faults.push(`a beat of \`${b.creature}\` carries a length, and the config gives it none`);
  // The times of a unit's own numbers: each on one mechanism of its unit that an act sets off, with the config's number.
  const taking = table.areas.flatMap((a) => a.mechanisms.filter((m) => m.lastsSeconds !== undefined).map((m) => ({ unit: a.unit, m })));
  for (const want of times.takes) {
    const path = `units.${want.unit}.build.${want.key}`;
    if (!good(want.seconds)) faults.push(`\`${path}\` is ${String(want.seconds)} in the config, no number above zero`);
    const rows = taking.filter((x) => x.unit === want.unit && x.m.lastsSeconds === want.seconds);
    if (rows.length !== 1) faults.push(`\`${path}\` stands on ${rows.length} mechanisms of its unit, not on one`);
    for (const x of rows) if (x.m.setOffBy.length === 0) faults.push(`the mechanism "${x.m.id}" that takes \`${path}\` is set off by no act`);
  }
  for (const x of taking) if (!times.takes.some((w) => w.unit === x.unit && w.seconds === x.m.lastsSeconds)) faults.push(`a mechanism "${x.m.id}" of \`${x.unit}\` takes ${x.m.lastsSeconds} s, and the config gives its unit no such time`);
  return faults;
}

/**
 * The acts that change no state: done in any state where one holds, by a walker who has what it asks for,
 * the walker is where and as he was. A row of that state with the same words would move him on instead.
 */
export function proveFreeActsStay(table: WalkTable, seed: number): string[] {
  const faults: string[] = [];
  const start = startWalk(table, seed).walker;
  const states = allStates(table).map((s) => s.id);
  const known = new Set(states);
  const acts = allActs(table).filter((r) => r.by === 'walker');
  for (const f of table.free) {
    const input = { verb: f.verb, ...(f.thing === undefined ? {} : { thing: f.thing }) };
    for (const s of f.holds === 'every state' ? states : f.holds) {
      if (!known.has(s)) { faults.push(`\`${f.id}\` holds in \`${s}\`, which is no state`); continue; }
      // A row of the state with the same words would move the walker on, or stand in this one's way.
      for (const r of acts) if (r.from === s && r.verb === f.verb && r.thing === f.thing) faults.push(`\`${f.id}\` changes no state, and \`${r.id}\` has the same words in \`${s}\` and leads to \`${r.to}\``);
      const tools = { ...start.tools };
      for (const t of f.needs?.inHand ?? []) tools[t] = 'hand';
      const before = { ...start, at: s, tools };
      const out = step(table, before, input);
      if (!out.ok) faults.push(`\`${f.id}\` cannot be done in \`${s}\`: ${out.why ?? ''}`);
      else if (out.act !== f.id || JSON.stringify(out.walker) !== JSON.stringify(before)) faults.push(`\`${f.id}\` done in \`${s}\` moves the walker on: it is the row \`${out.act}\` there, and leads to \`${out.walker.at}\``);
    }
  }
  return faults;
}

/**
 * The acts that are a step of the walker's feet (types.ts, ActRow.step). Each is the walker's, names no thing and
 * passes no line; its two states are one place, so that the place cannot tell it; and its `from` is of the obstacle
 * of a set-back, whose facing says which way is back. A state is left by one such act at most.
 */
export function proveStepActs(table: WalkTable): string[] {
  const faults: string[] = [];
  const states = new Map(allStates(table).map((s) => [s.id, s]));
  const placeOf = (id: string): string => states.get(id)?.place ?? id;
  const inObstacle = new Set(allSetBacks(table).flatMap((sb) => sb.obstacle));
  const left = new Map<string, number>();
  for (const r of allActs(table)) {
    if (r.step === undefined) continue;
    left.set(r.from, (left.get(r.from) ?? 0) + 1);
    if (r.by !== 'walker') faults.push(`${r.id} is a step and is not the walker's.`);
    if (r.thing !== undefined) faults.push(`${r.id} is a step and names a thing: the feet tell a step, a system tells an act on a thing.`);
    if (r.line !== undefined) faults.push(`${r.id} is a step and the passing of a line: it is one or the other.`);
    if (r.from === r.to) faults.push(`${r.id} is a step and leads nowhere.`);
    if (placeOf(r.from) !== placeOf(r.to)) faults.push(`${r.id} is a step between two places (${placeOf(r.from)}, ${placeOf(r.to)}): a going into another place is told by the place.`);
    if (!inObstacle.has(r.from)) faults.push(`${r.id} is a step out of ${r.from}, which is of no set-back's obstacle: nothing says which way is back.`);
  }
  for (const [from, n] of left) if (n > 1) faults.push(`${from} is left by ${n} steps of the feet: the walk tells one.`);
  // A going with no thing between two states of one place, told by no step, no head and no line, happens at once: his feet stand there already.
  for (const r of allActs(table)) {
    if (r.by !== 'walker' || r.thing !== undefined || r.step !== undefined || r.head !== undefined || r.line !== undefined || r.from === r.to) continue;
    if (placeOf(r.from) === placeOf(r.to)) faults.push(`${r.id} goes between two states of one place and is told by no step and by no head: it happens in the tick after its state is come to.`);
  }
  return faults;
}

/**
 * The acts that the walker's head tells against the water he stands in (types.ts, ActRow.head). Each is the
 * walker's, names no thing, passes no line and is no step. A state is left by one such act at most; a state
 * that a head going under leads to is left by a head coming up, so that nobody stays under; and a head coming up
 * leads to no state that a head coming up leaves. The places of its two states are not held to be one: the
 * ledge of the flooded room is one shape under a place for each count of its catches.
 */
export function proveHeadActs(table: WalkTable): string[] {
  const faults: string[] = [];
  const left = new Map<string, string[]>();
  for (const r of allActs(table)) {
    if (r.head === undefined) continue;
    left.set(r.from, [...(left.get(r.from) ?? []), r.head]);
    if (r.by !== 'walker') faults.push(`${r.id} is told by the head and is not the walker's.`);
    if (r.thing !== undefined) faults.push(`${r.id} is told by the head and names a thing: a system tells an act on a thing.`);
    if (r.line !== undefined || r.step !== undefined) faults.push(`${r.id} is told by the head and by the feet: it is one or the other.`);
    if (r.from === r.to) faults.push(`${r.id} is told by the head and leads nowhere.`);
  }
  for (const [from, kinds] of left) if (kinds.length > 1) faults.push(`${from} is left by ${kinds.length} acts of the head: the walk tells one.`);
  for (const r of allActs(table)) {
    if (r.head !== 'under') continue;
    if (!(left.get(r.to) ?? []).includes('up')) faults.push(`${r.id} leads under the water to ${r.to}, which no head coming up leaves.`);
  }
  for (const r of allActs(table)) {
    if (r.head !== 'up') continue;
    if ((left.get(r.to) ?? []).includes('up')) faults.push(`${r.id} brings the head up to ${r.to}, which a head coming up leaves: the two would follow each other in one breath.`);
  }
  return faults;
}
