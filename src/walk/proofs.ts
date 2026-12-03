// The proofs of the walk's table (kit/08-BUILD-ORDER.md, Phase 1, step 2), by program, with no drawing.
// Each proof takes a table and gives back what is wrong with it, in words; an empty list is a pass.
// The tests run them on the real table and on broken copies of it.
import { HAND_VERBS, hitsToFall, messagesShowing, play, startWalk, step } from './step.ts';
import { allActs, allSetBacks, allStates, outlineOf } from './table.ts';
import type { ActRow, Input, WalkTable, Walker } from './types.ts';

const withWalker = (w: Walker, tool: string) => w.tools[tool] === 'hand' || w.tools[tool] === 'rides';

const keyOf = (w: Walker) => JSON.stringify([w.at, w.tools, w.seconds, w.hits, w.fight]);

/** For every creature that takes hits: one fight number for each count the seed can draw. */
function fightsToTry(table: WalkTable, seed: number): number[] {
  const fights = new Set<number>([0]);
  for (const [creature, range] of Object.entries(table.numbers.hitsToFall)) {
    for (let need = range.min; need <= range.max; need += 1) {
      for (let fight = 0; fight < 4096; fight += 1) {
        if (hitsToFall(table, { at: '', tools: {}, seconds: {}, hits: 0, fight, seed }, creature) === need) { fights.add(fight); break; }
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
 * After a set-back every count of hits the seed can draw is followed, so no fight is left out.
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
  const add = (w: Walker) => { const k = keyOf(w); if (!walkers.has(k)) { walkers.set(k, w); queue.push(w); } return k; };
  for (const fight of fights) add({ ...startWalk(table, seed).walker, fight });
  while (queue.length > 0) {
    const w = queue.pop()!;
    const out: { key: string; act?: string }[] = [];
    for (const input of [...(inputsAt.get(w.at) ?? []), ...handInputs]) {
      const r = step(table, w, input);
      if (!r.ok) continue;
      const setBack = r.events.some((e) => e.kind === 'setBack');
      for (const fight of setBack ? fights : [r.walker.fight]) out.push({ key: add({ ...r.walker, fight }), act: r.act });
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

/** Every set-back returns to a state before its obstacle. */
export function proveSetBacksBefore(table: WalkTable, seed: number): string[] {
  const faults: string[] = [];
  const order = new Map(allStates(table).map((s, i) => [s.id, i]));
  const setBacks = allSetBacks(table);
  if (setBacks.length === 0) faults.push('the table has no set-back');
  const start = startWalk(table, seed).walker;
  for (const sb of setBacks) {
    const to = order.get(sb.to);
    if (to === undefined) { faults.push(`the set-back \`${sb.id}\` returns to \`${sb.to}\`, which is no state`); continue; }
    if (sb.obstacle.length === 0) faults.push(`the set-back \`${sb.id}\` has no state in which it gets the walker`);
    for (const s of sb.obstacle) {
      const at = order.get(s);
      if (at === undefined) { faults.push(`the set-back \`${sb.id}\` names \`${s}\`, which is no state`); continue; }
      if (to >= at) faults.push(`the set-back \`${sb.id}\` returns to \`${sb.to}\`, which is not before \`${s}\` of its obstacle`);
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

/** The way forward is shut until every tool in messages.items is with the walker, in a hand or in the place where it rides. */
export function proveWayForwardShut(table: WalkTable, seed: number, items: string[], explored = explore(table, seed)): string[] {
  const faults: string[] = [];
  const acts = allActs(table);
  const gates = acts.filter((r) => r.wayForward);
  if (gates.length === 0) return ['the table has no way forward that is shut'];
  if (items.length === 0) faults.push('messages.items names no tool');
  for (const tool of items) if (!table.tools.some((t) => t.id === tool && t.mustCarry)) faults.push(`\`${tool}\` of messages.items is no tool the table asks for`);

  // The rows: without the gates, nothing leads from the first state to the last.
  const seen = new Set([table.first]);
  const queue = [table.first];
  while (queue.length > 0) {
    const s = queue.pop()!;
    for (const r of acts) if (r.from === s && !r.wayForward && !seen.has(r.to)) { seen.add(r.to); queue.push(r.to); }
  }
  if (seen.has(table.last)) faults.push('a way round leads to the last state without the way forward');

  // Every state of the walk that can come about at a gate: it opens with every tool, and is shut without one.
  const gateOf = new Map<string, ActRow>(gates.map((g) => [g.from, g]));
  let opened = 0;
  for (const w of explored.walkers.values()) {
    const g = gateOf.get(w.at);
    if (!g) continue;
    const missing = items.filter((t) => !withWalker(w, t));
    const r = step(table, w, { verb: g.verb, ...(g.thing === undefined ? {} : { thing: g.thing }) });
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
  if (opened === 0) faults.push('the way forward never opens');
  // And over every step that can come about: none takes a gate without every tool.
  for (const [k, outs] of explored.next) {
    const w = explored.walkers.get(k)!;
    for (const o of outs) if (o.act && gateOf.get(w.at)?.id === o.act && items.some((t) => !withWalker(w, t))) faults.push(`a step takes \`${o.act}\` without every tool`);
  }
  return [...new Set(faults)];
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
      else if (place !== t.returnPlace) bad.add(`it is back at \`${place}\`, not at its returnsTo (\`${t.returnPlace}\`)`);
      if (!whole.events.some((e) => e.kind === 'tool' && e.tool === t.id && e.how === 'came back')) bad.add('the step does not say that it came back');
      if (whole.events.some((e) => e.kind === 'message' && e.id.startsWith(`${t.id}.`) && e.change === 'shows')) bad.add('it comes back with a message');
    }
    if (tried === 0) faults.push(`\`${t.id}\` is never with the walker, so nothing shows that it comes back`);
    for (const b of bad) faults.push(`\`${t.id}\`: ${b}`);
  }
  return faults;
}
