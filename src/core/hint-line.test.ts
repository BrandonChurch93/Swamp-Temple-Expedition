// The case of the page's line of the next owed act (./hint-line.ts; the deputy's note n3812 of Dec 10, 2026,
// 6:16 PM MT). The walk's own outline is played act by act with the table's own step, with no drawing and no page:
// every state of the outline that owes an act of the rows gives that act's sentence after the rows' seconds, none
// before them, none once the act is taken, and none in the last state. The proof fails on broken copies of the
// rows. The sentences and the seconds are stand-ins; the case holds them to the form they were ordered in.
import { beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { ringsOf } from '../scenes/flooded/system.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import { allStates, buildWalkTable, outlineOf } from '../walk/table.ts';
import { startWalk, step } from '../walk/step.ts';
import type { WalkTable } from '../walk/types.ts';
import { HINTS, HintWatch, doneByTools, hintLine, type Hints } from './hint-line.ts';

const ROOT = resolve(__dirname, '..', '..');
let table: WalkTable;
let seed: number;
let tickHz: number;

beforeAll(() => {
  const src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  seed = src.config.seed;
  tickHz = src.config.clock.tickHz;
});

const nameOf = (input: { verb: string; thing?: string }): string => `${input.verb}${input.thing ? ` ${input.thing}` : ''}`;

/**
 * Plays the outline and holds the rule and the watcher to it at every act. Gives what does not hold, in words,
 * the acts that have a sentence, those of them that leave no mark on the table's state, and where the watcher,
 * which has no memory beside the table's state, therefore gives a sentence the rule would not.
 */
function proveOutline(hints: Hints): { faults: string[]; told: string[]; plain: string[]; noMark: string[]; behind: string[]; acts: number; lastAt: string } {
  const faults: string[] = [];
  const told: string[] = [];
  const plain = new Set<string>();
  const noMark = new Set<string>();
  const behind: string[] = [];
  /** The acts taken in the state the walker stands in that left no mark on it. */
  let here: string[] = [];
  const n = hints.afterSeconds;
  const watch = new HintWatch(hints);
  let { walker } = startWalk(table, seed);
  let tick = 0;
  let acts = 0;
  for (const input of outlineOf(table)) {
    acts += 1;
    const at = walker.at;
    const name = nameOf(input);
    const where = `act ${acts}, ${name} in ${at}`;
    // The act's row, whatever states it names: an act that has a sentence is owed it in every state the outline does it in.
    const row = hints.rows.find((r) => r.act === name);
    const byTools = doneByTools(hints, at, walker.tools);
    const done = [...byTools, ...here];
    const owed = row?.words ?? null;
    // What the watcher is to give: the rule's sentence by the table's state alone.
    const seen = hintLine(hints, at, byTools, n);
    if (seen !== owed) behind.push(`${name} in ${at}: ${JSON.stringify(seen)}`);
    // The rule: the sentence at the seconds and after, none a tick before.
    if (hintLine(hints, at, done, n) !== owed) faults.push(`${where}: after ${n} s the rule gives ${JSON.stringify(hintLine(hints, at, done, n))}, not ${JSON.stringify(owed)}`);
    if (hintLine(hints, at, done, n * 100) !== owed) faults.push(`${where}: long after ${n} s the rule gives ${JSON.stringify(hintLine(hints, at, done, n * 100))}, not ${JSON.stringify(owed)}`);
    if (hintLine(hints, at, done, n - 1 / tickHz) !== null) faults.push(`${where}: a tick before ${n} s the rule gives a sentence`);
    if (hintLine(hints, at, done, 0) !== null) faults.push(`${where}: at once the rule gives a sentence`);
    // The watcher, given the state as the page gives it: nothing until the last tick before the seconds, then the sentence.
    const state = { walker: { table: walker } };
    watch.after(state, tick, tickHz);
    tick += n * tickHz - 1;
    if (here.length === 0 && watch.after(state, tick, tickHz) !== null) faults.push(`${where}: a tick before ${n} s the watcher gives a sentence`);
    tick += 1;
    if (watch.after(state, tick, tickHz) !== seen) faults.push(`${where}: after ${n} s the watcher gives ${JSON.stringify(watch.after(state, tick, tickHz))}, not ${JSON.stringify(seen)}`);
    // The act is taken.
    const r = step(table, walker, input);
    if (!r.ok) { faults.push(`${where}: the table refuses the outline's act`); break; }
    walker = r.walker;
    tick += 1;
    if (walker.at !== at) here = [];
    if (!row) plain.add(name);
    else {
      told.push(name);
      // The rule, told the act is done: not its sentence, at any time.
      if (walker.at === at && hintLine(hints, at, [...done, name], n * 100) === row.words) faults.push(`${where}: the rule gives the sentence of an act that is done`);
      // The watcher at the tick after the act: nothing, where the act left a mark on the table's state.
      const after = watch.after({ walker: { table: walker } }, tick, tickHz);
      const marked = walker.at !== at || JSON.stringify([walker.tools, walker.hits, walker.fight]) !== JSON.stringify([state.walker.table.tools, state.walker.table.hits, state.walker.table.fight]);
      if (!marked) { noMark.add(name); here.push(name); }
      else if (after !== null) faults.push(`${where}: the watcher still gives ${JSON.stringify(after)} at the tick after the act`);
    }
  }
  return { faults, told, plain: [...plain].sort(), noMark: [...noMark], behind, acts, lastAt: walker.at };
}

describe('the page\'s line of the next owed act', () => {
  it('every state of the outline that owes an act gives its sentence after N seconds, none before N, none once the act is taken', () => {
    const proof = proveOutline(HINTS);
    expect(proof.faults).toEqual([]);
    expect(proof.lastAt).toBe(table.last);
    expect(proof.acts).toBe(outlineOf(table).length);
    // Every row is met on the way, in every state it names; and the rows stand in the order the outline first meets them.
    expect([...new Set(proof.told)]).toEqual(HINTS.rows.map((r) => r.act));
    // The acts of the outline that have no sentence are the plain moves, whose way on is plain from the state, and no other.
    expect(proof.plain).toEqual(['climb', 'go', 'run', 'step off', 'turn aside', 'wade', 'walk', 'walk back']);
    expect(HINTS.rows.length).toBe(33);
    // The one act that leaves no mark on the table's state: its sentence clears only as the walker goes on (named in ./hint-line.ts).
    expect(proof.noMark).toEqual(['light murals']);
    // So in that one state the watcher's count (HintWatch.after), which keeps no memory beside the table's state, is behind the rule: by it a walker who has lit the murals and stands on is still owed the sentence. The line (HintWatch.shown) therefore says that sentence once and not again until the walk is started again: tests/core/hint-once.test.ts holds it.
    expect(proof.behind).toEqual(['walk in roots.murals: "Light the murals."']);
  });

  it('gives the wall clue only after twelve seconds at the third catch, until a correct or wrong pull', () => {
    const clue = 'Follow the wall to ring four.';
    const wait = 12 * tickHz;
    for (const session of [false, true]) for (const [ring, next] of [['ring 4', 'flooded.open'], ['ring 2', 'flooded.foot']] as const) {
      const watch = new HintWatch();
      let { walker } = startWalk(table, seed);
      let tick = 0;
      const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, session);
      for (const input of outlineOf(table)) {
        if (walker.at === 'flooded.catch3') break;
        expect(shown(0)).not.toBe(clue);
        expect(shown(wait)).not.toBe(clue);
        walker = step(table, walker, input).walker;
        tick += wait + 1;
      }
      expect(walker.at).toBe('flooded.catch3');
      expect(shown(0)).toBeNull();
      expect(shown(wait - 1)).toBeNull();
      expect(shown(wait)).toBe(clue);
      walker = step(table, walker, { verb: 'pull', thing: ring }).walker;
      tick += wait + 1;
      expect(walker.at).toBe(next);
      expect(shown(0)).toBeNull();
      expect(shown(wait)).not.toBe(clue);
    }
  });

  it('puts stowing first and points back to the stairs after a second pull of ring three', () => {
    const wait = 12 * tickHz;
    for (const session of [false, true]) {
      const watch = new HintWatch();
      let { walker } = startWalk(table, seed);
      let tick = 0;
      const delayed = (at: string, words: string) => {
        expect(walker.at).toBe(at);
        const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, session);
        expect(shown(0)).toBeNull();
        expect(shown(wait - 1)).toBeNull();
        expect(shown(wait)).toBe(words);
        tick += wait + 1;
      };
      for (const input of outlineOf(table)) {
        if (walker.at === 'flooded.foot') break;
        walker = step(table, walker, input).walker;
      }
      delayed('flooded.foot', 'Stow the lantern.');
      walker = step(table, walker, { verb: 'stow', thing: 'lantern' }).walker;
      delayed('flooded.foot', 'Duck underwater by the stairs.');
      walker = step(table, walker, { verb: 'duck' }).walker;
      delayed('flooded.under', 'Pull the ring by the stairs.');
      walker = step(table, walker, { verb: 'pull', thing: 'ring 1' }).walker;
      delayed('flooded.under1', 'Lift your head.');
      walker = step(table, walker, { verb: 'rise' }).walker;
      walker = step(table, walker, { verb: 'pull', thing: 'ring 2' }).walker;
      walker = step(table, walker, { verb: 'pull', thing: 'ring 3' }).walker;
      delayed('flooded.catch3', 'Follow the wall to ring four.');
      walker = step(table, walker, { verb: 'pull', thing: 'ring 3' }).walker;
      delayed('flooded.foot', 'Duck underwater by the stairs.');
      walker = step(table, walker, { verb: 'duck' }).walker;
      delayed('flooded.under', 'Pull the ring by the stairs.');
      walker = step(table, walker, { verb: 'pull', thing: 'ring 1' }).walker;
      delayed('flooded.under1', 'Lift your head.');
    }
  });

  it('none in the last state, and none in a state no row names', () => {
    expect(hintLine(HINTS, table.last, [], HINTS.afterSeconds * 1000)).toBe(null);
    const named = new Set(HINTS.rows.flatMap((r) => r.states));
    const ids = allStates(table).map((s) => s.id);
    for (const id of named) expect(ids, id).toContain(id);
    for (const id of ids) if (!named.has(id)) expect(hintLine(HINTS, id, [], HINTS.afterSeconds * 1000), id).toBe(null);
    const watch = new HintWatch();
    expect(watch.after({ walker: { table: { ...startWalk(table, seed).walker, at: table.last } } }, 0, tickHz)).toBe(null);
    expect(watch.after({ walker: { table: { ...startWalk(table, seed).walker, at: table.last } } }, HINTS.afterSeconds * tickHz * 10, tickHz)).toBe(null);
    // A state that is no walk's state (the test scene of Phase 0) gives none and does not throw.
    expect(watch.after({}, 0, tickHz)).toBe(null);
    expect(watch.after(null, 0, tickHz)).toBe(null);
  });

  it('the watcher counts from the table\'s last act, and from the start where the walk is started again', () => {
    const start = startWalk(table, seed).walker;
    const dock = step(table, start, outlineOf(table)[0]).walker;
    const n = HINTS.afterSeconds * tickHz;
    const watch = new HintWatch();
    expect(dock.at).toBe('landing.dock');
    expect(watch.after({ walker: { table: dock } }, 100, tickHz)).toBe(null);
    expect(watch.after({ walker: { table: dock } }, 100 + n - 1, tickHz)).toBe(null);
    expect(watch.after({ walker: { table: dock } }, 100 + n, tickHz)).toBe('Take the machete.');
    const taken = step(table, dock, { verb: 'take', thing: 'machete' }).walker;
    expect(watch.after({ walker: { table: taken } }, 101 + n, tickHz)).toBe(null);
    expect(watch.after({ walker: { table: taken } }, 101 + 2 * n, tickHz)).toBe('Take the lantern.');
    // Started again: the tick is before the one counted from.
    expect(watch.after({ walker: { table: taken } }, 5, tickHz)).toBe(null);
    expect(watch.after({ walker: { table: taken } }, 5 + n, tickHz)).toBe('Take the lantern.');
    // What it is given is not changed.
    expect(taken).toEqual(step(table, dock, { verb: 'take', thing: 'machete' }).walker);
  });

  it('the rows keep the form they were ordered in: stand-ins, a sentence of at most six words with no key in it, and 12 seconds', () => {
    expect(HINTS.afterSeconds).toBe(12);
    const acts = new Set(outlineOf(table).map(nameOf));
    for (const row of HINTS.rows) {
      expect(row.standIn, row.act).toBe(true);
      expect(acts, row.act).toContain(row.act);
      expect(row.act).toBe(nameOf({ verb: row.verb, thing: row.thing ?? undefined }));
      expect(row.words, row.act).toMatch(/^[A-Z][a-z ]+\.$/);
      expect(row.words.split(' ').length, row.act).toBeLessThanOrEqual(6);
      expect(row.words, row.act).not.toMatch(/\b(key|keys|press|click|mouse|wheel|button)\b/i);
    }
    expect(new Set(HINTS.rows.map((r) => r.act)).size).toBe(HINTS.rows.length);
  });

  it('the proof fails on broken copies of the rows', () => {
    const copy = (change: (rows: Hints['rows'][number][]) => Hints['rows'][number][], afterSeconds = HINTS.afterSeconds): Hints => ({ afterSeconds, rows: change(HINTS.rows.map((r) => ({ ...r }))) });
    // A sentence that is lost from a state of its act.
    expect(proveOutline(copy((rows) => rows.map((r) => (r.act === 'cut vines' ? { ...r, states: ['causeway.vines'] } : r)))).faults.join('\n')).toContain('cut vines in gate.vines');
    // A sentence laid in a state where its act is not owed.
    expect(proveOutline(copy((rows) => rows.map((r) => (r.act === 'cut rope' ? { ...r, states: [...r.states, 'landing.boat'] } : r)))).faults.join('\n')).toContain('step off in landing.boat');
    // Two rows of one state out of the outline's order.
    expect(proveOutline(copy((rows) => [rows[1], rows[0], ...rows.slice(2)])).faults.join('\n')).toContain('take machete in landing.dock');
    // A row that is lost whole: its act is then among the plain moves.
    expect(proveOutline(copy((rows) => rows.filter((r) => r.act !== 'fit disc'))).plain).toContain('fit disc');
    // Seconds of nought: a sentence at once.
    expect(proveOutline(copy((rows) => rows, 0)).faults.join('\n')).toContain('at once the rule gives a sentence');
  });
});

it('delays the same disc gestures on screen and in a headset, after stowing and picking up in order', () => {
  const prompts = [
    ['crossing.shallows', 'stow machete', 'Stow the machete.'],
    ['crossing.shallows', 'stow lantern', 'Stow the lantern.'],
    ['crossing.shallows', 'take disc', 'Lift the disc with both hands.'],
    ['causeway.open', 'stow machete', 'Stow the machete.'],
    ['causeway.open', 'pick up disc', 'Pick up the stone disc.'],
    ['gate.socket', 'stow machete', 'Stow the machete.'],
    ['gate.socket', 'pick up disc', 'Pick up the stone disc.'],
    ['gate.socket', 'fit disc', 'Release the disc in the socket.'],
    ['gate.fitted', 'turn disc', 'Turn the disc with both hands.'],
  ] as const;
  const wait = HINTS.afterSeconds * tickHz;
  for (const inHeadset of [false, true]) {
    const watch = new HintWatch();
    let { walker } = startWalk(table, seed);
    let tick = 0;
    let next = 0;
    const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, inHeadset);
    for (const input of outlineOf(table)) {
      const [at, act, words] = prompts[next];
      const checking = walker.at === at && nameOf(input) === act;
      if (checking) {
        expect(shown(0), act).toBeNull();
        expect(shown(wait - 1), act).toBeNull();
        expect(shown(wait), act).toBe(words);
        tick += wait;
      }
      const result = step(table, walker, input);
      expect(result.ok, nameOf(input)).toBe(true);
      walker = result.walker;
      tick += 1;
      if (checking) {
        expect(shown(0), act).toBeNull();
        next += 1;
        if (next === prompts.length) break;
      }
    }
    expect(next).toBe(prompts.length);
  }
});

it('guides both policies back for a missed disc, never for a carried or dropped one', () => {
  const find = 'Find the disc in the shallows.';
  const wait = HINTS.afterSeconds * tickHz;
  for (const inHeadset of [false, true]) {
    const watch = new HintWatch();
    let { walker } = startWalk(table, seed);
    let tick = 0;
    const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, inHeadset);
    const act = (verb: string, thing?: string) => {
      const result = step(table, walker, { verb, thing });
      expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
      walker = result.walker;
      tick += 1;
      expect(shown(0)).toBeNull();
    };
    const delayed = (at: string, words: string | null) => {
      expect(walker.at).toBe(at);
      expect(shown(0)).toBeNull();
      expect(shown(wait - 1)).toBeNull();
      expect(shown(wait)).toBe(words);
      tick += wait;
    };

    // Leave both tools in hand, walk past the disc and cut both sets of vines.
    for (const input of outlineOf(table)) {
      if (walker.at === 'crossing.shallows') break;
      walker = step(table, walker, input).walker;
    }
    expect(walker.at).toBe('crossing.shallows');
    act('climb');
    act('walk');
    act('cut', 'vines');
    act('walk');
    act('cut', 'vines');
    expect(walker.tools.disc).toBe('found');
    delayed('gate.socket', 'Stow the machete.');
    act('stow', 'machete');
    for (const at of ['gate.socket', 'gate.backCauseway', 'gate.backFlight']) {
      delayed(at, find);
      act('walk back');
    }
    act('hold', 'machete');
    delayed('gate.backShallows', 'Stow the machete.');
    act('stow', 'machete');
    delayed('gate.backShallows', 'Stow the lantern.');
    act('stow', 'lantern');
    delayed('gate.backShallows', 'Lift the disc with both hands.');
    act('take', 'disc');
    expect(walker.tools.disc).toBe('hand');
    delayed('gate.backShallows', null);
    act('climb');
    delayed('gate.backFlight', null);
    act('walk');
    delayed('gate.backCauseway', null);
    act('walk');
    delayed('gate.socket', 'Release the disc in the socket.');
    act('set down', 'disc');
    expect(walker.tools.disc).toBe('down');
    delayed('gate.socket', 'Pick up the stone disc.');
    act('pick up', 'disc');
    delayed('gate.socket', 'Release the disc in the socket.');
    act('fit', 'disc');
    delayed('gate.fitted', 'Turn the disc with both hands.');
    act('turn', 'disc');
    expect(walker.at).toBe('gate.open');
  }
});

it('locates a dropped disc and waits for both hands at its shared place under either policy', () => {
  const drops = [
    ['crossing.shallows', 'gate.backShallows', 'The disc lies in the shallows.'],
    ['causeway.flight', 'gate.backFlight', 'The disc lies on the steps.'],
    ['causeway.vines', 'gate.backCauseway', 'The disc lies on the causeway.'],
    ['gate.vines', 'gate.socket', 'The disc lies at the gate.'],
  ];
  const pick = 'Pick up the stone disc.';
  const wait = HINTS.afterSeconds * tickHz;
  for (const inHeadset of [false, true]) for (const [drop, returnAt, location] of drops) {
    const watch = new HintWatch();
    let { walker } = startWalk(table, seed);
    let tick = 0;
    const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, inHeadset);
    const act = (verb: string, thing?: string) => {
      const result = step(table, walker, { verb, thing });
      expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
      walker = result.walker;
      tick += 1;
      expect(shown(0)).toBeNull();
    };
    const delayed = (words: string | null) => {
      expect(shown(wait - 1)).toBeNull();
      expect(shown(wait), `${drop} from ${walker.at}`).toBe(words);
      tick += wait;
    };
    for (const input of outlineOf(table)) {
      act(input.verb, input.thing);
      if (walker.tools.disc === 'hand') break;
    }
    expect(walker.at).toBe('crossing.shallows');
    const leave = () => {
      if (walker.at !== drop) return;
      act('set down', 'disc');
      expect(walker.lies.disc).toBe(drop);
    };
    leave();
    delayed(drop === walker.at ? pick : null);
    act('climb');
    leave();
    delayed(drop === walker.at ? pick : walker.tools.disc === 'down' ? location : null);
    act('walk');
    for (const opening of ['causeway.open', 'gate.socket']) {
      leave();
      if (walker.tools.disc === 'hand') act('set down', 'disc');
      delayed('Hold the machete.');
      act('hold', 'machete');
      delayed('Cut the vines.');
      act('cut', 'vines');
      expect(walker.at).toBe(opening);
      delayed('Stow the machete.');
      act('stow', 'machete');
      if (opening === 'causeway.open') {
        delayed(walker.lies.disc === 'causeway.vines' ? pick : location);
        if (drop === 'gate.vines') act('pick up', 'disc');
        act('walk');
      }
    }
    expect(walker.lies.disc).toBe(drop);
    delayed(returnAt === walker.at ? pick : location);
    act('hold', 'lantern');
    delayed(returnAt === walker.at ? 'Stow the lantern.' : location);
    if (returnAt === 'gate.socket') {
      act('walk back');
      delayed(location);
      act('walk');
    } else {
      for (const at of ['gate.backCauseway', 'gate.backFlight', 'gate.backShallows']) {
        act('walk back');
        expect(walker.at).toBe(at);
        if (at === returnAt) break;
        delayed(location);
      }
    }
    expect(walker.at).toBe(returnAt);
    act('hold', 'machete');
    delayed('Stow the machete.');
    act('stow', 'machete');
    delayed('Stow the lantern.');
    act('stow', 'lantern');
    delayed(pick);
    act('pick up', 'disc');
    expect(walker.tools.disc).toBe('hand');
    for (const at of ['gate.backShallows', 'gate.backFlight', 'gate.backCauseway']) {
      if (walker.at !== at) continue;
      delayed(null);
      act(at === 'gate.backShallows' ? 'climb' : 'walk');
    }
    expect(walker.at).toBe('gate.socket');
    delayed('Release the disc in the socket.');
    act('fit', 'disc');
  }
});

it('ties the two middle pulls to the water surface and the raised right grip facing from the stairs', () => {
  const sources = readWalkSources(ROOT);
  const room = sources.layout.areas.find(a => a.unit === 'flooded')!;
  const water = room.solids.find(s => s.kind === 'water')!;
  const surface = water.centre[1] + water.size![1] / 2;
  expect(surface).toBe(-1.2);
  const rings = ringsOf(sources, table);
  expect(rings).toHaveLength(4);
  const grip = (id: string) => rings.find(r => r.verb === 'pull' && r.thing === id)!.part.solid;
  expect(rings.filter(r => r.part.solid.centre[1] === surface).map(r => r.thing)).toStrictEqual(['ring 2']);
  expect(grip('ring 2').centre).toStrictEqual([1.6, -1.2, -37.8]);
  const right = grip('ring 3');
  const left = grip('ring 4');
  expect(right.name).toBe('Ring, back wall right head');
  expect(right.centre).toStrictEqual([1.19, -0.8, -38.45]);
  expect(right.centre[1]).toBeGreaterThan(surface);
  expect(right.centre[2]).toBe(left.centre[2]);
  const stairs = room.path[0].p;
  const door = room.path[room.path.length - 1].p;
  expect(door[2]).toBeLessThan(stairs[2]);
  expect(door[0]).toBe(stairs[0]);
  expect(left.centre[0]).toBeLessThan(door[0]);
  expect(right.centre[0]).toBeGreaterThan(door[0]);
  expect(right.centre[2]).toBeLessThan(grip('ring 2').centre[2]);
});

it('restarts the middle clues after a visit or a wrong pull and clears them on opening under both policies', () => {
  const wait = 12 * tickHz;
  const second = 'Pull the ring at the waterline.';
  const third = 'Pull the upper right ring.';
  // Ring one can be pulled again at the first catch only before rising, not from catch1.
  const wrong = [[1, 3], [1, 4], [2, 1], [2, 2], [2, 4]] as const;
  for (const headset of [false, true]) for (const [stage, mistake] of wrong) {
    const watch = new HintWatch();
    let { walker } = startWalk(table, seed);
    let tick = 0;
    const act = (verb: string, thing?: string) => {
      const result = step(table, walker, { verb, thing });
      expect(result.ok, `${walker.at}: ${verb} ${thing ?? ''}`).toBe(true);
      walker = result.walker;
      tick++;
    };
    const delayed = (at: string, words: string | null) => {
      expect(walker.at).toBe(at);
      const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, headset);
      expect(shown(0)).toBeNull();
      expect(shown(wait - 1)).toBeNull();
      expect(shown(wait)).toBe(words);
      expect(shown(2 * wait)).toBe(words);
      tick += 2 * wait;
    };
    for (const input of outlineOf(table)) {
      if (walker.at === 'flooded.foot') break;
      act(input.verb, input.thing);
    }
    act('stow', 'lantern');
    const begin = () => {
      delayed('flooded.foot', 'Duck underwater by the stairs.');
      act('duck');
      delayed('flooded.under', 'Pull the ring by the stairs.');
      act('pull', 'ring 1');
      delayed('flooded.under1', 'Lift your head.');
      act('rise');
      delayed('flooded.catch1', second);
    };
    begin();
    if (stage === 2) {
      act('pull', 'ring 2');
      delayed('flooded.catch2', third);
    }
    act('pull', `ring ${mistake}`);
    begin();
    for (const [catchNo, clue] of [[1, second], [2, third]] as const) {
      act('turn aside');
      delayed(`sideroom.cellCatch${catchNo}`, 'Read the journal.');
      act('walk back');
      delayed(`flooded.catch${catchNo}`, clue);
      act('pull', `ring ${catchNo + 1}`);
      if (catchNo === 1) delayed('flooded.catch2', third);
    }
    delayed('flooded.catch3', 'Follow the wall to ring four.');
    act('pull', 'ring 4');
    delayed('flooded.open', null);
  }
});

it('offers the optional journal from every ledge and returns to the same catches under both policies', () => {
  const visits = [
    ['flooded.foot', 'Foot', 'Duck underwater by the stairs.'],
    ['flooded.catch1', 'Catch1', 'Pull the ring at the waterline.'],
    ['flooded.catch2', 'Catch2', 'Pull the upper right ring.'],
    ['flooded.catch3', 'Catch3', 'Follow the wall to ring four.'],
    ['flooded.open', '', null],
  ] as const;
  const wait = HINTS.afterSeconds * tickHz;
  for (const inHeadset of [false, true]) {
    const watch = new HintWatch();
    let { walker } = startWalk(table, seed);
    let tick = 0;
    const act = (verb: string, thing?: string) => {
      const result = step(table, walker, { verb, thing });
      expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
      walker = result.walker;
      tick += 1;
    };
    const delayed = (at: string, words: string | null) => {
      expect(walker.at).toBe(at);
      const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, inHeadset);
      expect(shown(0)).toBeNull();
      expect(shown(wait - 1)).toBeNull();
      expect(shown(wait)).toBe(words);
      tick += wait;
    };
    for (const input of outlineOf(table)) {
      if (walker.at === 'flooded.foot') break;
      act(input.verb, input.thing);
    }
    for (const [i, [ledge, suffix, next]] of visits.entries()) {
      const cell = 'sideroom.cell' + suffix;
      expect(walker.at).toBe(ledge);
      act('turn aside');
      delayed(cell, 'Free a hand to read.');
      act('stow', 'machete');
      delayed(cell, 'Read the journal.');
      act('walk back');
      expect(walker.at).toBe(ledge);

      act('hold', 'machete');
      act('turn aside');
      delayed(cell, 'Free a hand to read.');
      act('set down', 'lantern');
      delayed(cell, 'Read the journal.');
      act('read', 'journal');
      delayed('sideroom.read' + suffix, null);
      act('close', 'journal');
      act('pick up', 'lantern');
      delayed('sideroom.read' + suffix, null);
      act('stow', 'lantern');
      act('walk back');
      delayed(ledge, next);
      if (ledge === 'flooded.open') break;

      if (i === 0) act('duck');
      act('pull', `ring ${i + 1}`);
      if (i === 0) act('rise');
      act('hold', 'lantern');
    }
  }
});

it('names only a reachable missing tool at the curtain, in dock order', () => {
  const at = 'boardwalk.curtain';
  const rows = HINTS.rows.filter((row) => row.whenMissing);
  expect(rows.map((row) => row.act)).toEqual(['cut curtain']);
  const needs = rows[0].whenMissing!;
  expect(needs.map((need) => need.thing)).toEqual(['machete', 'lantern']);
  for (const need of needs) {
    expect(need.standIn).toBe(true);
    expect(need.dropped).toBe(table.areas.flatMap((area) => area.messages).find((m) => m.id === `${need.thing}.dropped`)!.words);
    for (const words of [need.found, need.dropped]) {
      expect(words).toMatch(/^[A-Z][a-z ]+\.$/);
      expect(words.split(' ').length).toBeLessThanOrEqual(6);
      expect(words).not.toMatch(/\b(key|keys|press|click|mouse|wheel|button)\b/i);
    }
  }
  const line = (machete: string, lantern: string) => hintLine(HINTS, at, [], 12, { machete, lantern });
  expect(line('found', 'hand')).toBe('Get the machete from the dock.');
  expect(line('down', 'down')).toBe('Pick up your machete.');
  expect(line('lost', 'down')).toBe('Pick up your lantern.');
  expect(line('lost', 'rides')).toBeNull();
  expect(line('hand', 'lost')).toBeNull();
  expect(line('lost', 'lost')).toBeNull();
  expect(line('done', 'hand')).toBeNull();
  expect(line('rides', 'rides')).toBe('Cut the vine curtain.');
  expect(hintLine(HINTS, at, [], 12)).toBe('Cut the vine curtain.');
  expect(hintLine(HINTS, at, ['cut curtain'], 12, { machete: 'found', lantern: 'found' })).toBeNull();
});

it('waits anew at the curtain after each recovery, drop and return under both policies', () => {
  const wait = 12 * tickHz;
  for (const inHeadset of [false, true]) {
    const watch = new HintWatch();
    let { walker } = startWalk(table, seed);
    let tick = 0;
    const act = (verb: string, thing?: string, seconds?: number) => {
      const result = step(table, walker, { verb, thing, seconds });
      expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
      walker = result.walker;
      watch.shown({ walker: { table: walker } }, ++tick, tickHz, inHeadset);
    };
    const delayed = (words: string | null) => {
      expect(walker.at).toBe('boardwalk.curtain');
      const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, inHeadset);
      expect(shown(0)).toBeNull();
      expect(shown(wait - 1)).toBeNull();
      expect(shown(wait)).toBe(words);
      tick += wait;
    };
    act('step off');
    act('walk');
    act('walk');
    delayed('Get the machete from the dock.');
    for (const thing of ['machete', 'lantern']) {
      act('walk back');
      act('walk back');
      act('take', thing);
      act('walk');
      act('walk');
      delayed(thing === 'machete' ? 'Get the lantern from the dock.' : 'Cut the vine curtain.');
    }
    act('set down', 'lantern');
    delayed('Pick up your lantern.');
    act('pick up', 'lantern');
    delayed('Cut the vine curtain.');
    act('lose', 'lantern');
    delayed(null);
    act('wait', undefined, table.numbers.returnSeconds);
    expect(walker.tools.lantern).toBe('rides');
    delayed('Cut the vine curtain.');
    tick = 0;
    delayed('Cut the vine curtain.');
  }
});

describe('a free palm for the journal', () => {
  const row = HINTS.rows.find((r) => r.act === 'read journal')!;
  const full = row.whenHandsFull!;
  const cells = ['Foot', 'Catch1', 'Catch2', 'Catch3', ''].map((suffix) => 'sideroom.cell' + suffix);
  for (const headset of [false, true]) for (const hand of ['main', 'other'] as const) {
    it(`counts the ${hand} palm and the opposite loose prop without restarting the wait (headset: ${headset})`, () => {
      const other = hand === 'main' ? 'other' : 'main';
      const wait = HINTS.afterSeconds * tickHz;
      for (const at of cells) for (const tool of full.tools) {
        const watch = new HintWatch();
        const walker = { table: { at, tools: { [tool]: 'hand' } } };
        const hands = { [hand]: { holds: tool }, [other]: { holds: null, closed: true } };
        const show = (tick: number, loose: object) => {
          const state = { walker, slots: { hands: { hands, ...loose } } };
          const before = structuredClone(state);
          const words = watch.shown(state, tick, tickHz, headset);
          expect(state).toEqual(before);
          return words;
        };
        const spanner = { spanner: { hand: other } };
        const stone = { stones: { stones: [{ is: 'held', hand: other }] } };
        expect(show(0, {})).toBeNull();
        expect(show(wait - 1, spanner)).toBeNull();
        expect(show(wait, spanner)).toBe(full.words);
        expect(show(wait + 1, { spanner: { hand: null } })).toBe(row.words);
        expect(show(wait + 2, spanner)).toBe(full.words);
        expect(show(wait + 3, stone)).toBe(full.words);
        expect(show(wait + 4, {})).toBe(row.words);
        expect(show(wait + 5, stone)).toBe(full.words);
        expect(show(wait + 6, { spanner: { hand }, stones: { stones: [{ is: 'held', hand }] } })).toBe(row.words);
        for (const is of ['lies', 'flies', 'gone']) {
          expect(show(wait + 7, { stones: { stones: [{ is, hand: other }] } })).toBe(row.words);
        }
      }
    });
  }

  it('counts two distinct loose holds and ignores incomplete or duplicate assignments', () => {
    for (const at of cells) for (const headset of [false, true]) {
      const watch = new HintWatch(), walker = { table: { at, tools: {} } };
      const wait = HINTS.afterSeconds * tickHz;
      expect(watch.shown({ walker }, 0, tickHz, headset)).toBeNull();
      const show = (hands?: unknown) => watch.shown({ walker, slots: { hands } }, wait, tickHz, headset);
      expect(show()).toBe(row.words);
      expect(show({ hands: { main: { closed: true }, other: { closed: true } }, stones: {} })).toBe(row.words);
      const main = { is: 'held', hand: 'main' }, other = { is: 'held', hand: 'other' };
      expect(show({ stones: { stones: [main, main, { is: 'held' }] } })).toBe(row.words);
      expect(show({ stones: { stones: [main, other] } })).toBe(full.words);
      expect(show({ spanner: { hand: 'main' }, stones: { stones: [other] } })).toBe(full.words);
      expect(show({ spanner: { hand: 'other' }, stones: { stones: [main] } })).toBe(full.words);
      expect(show({ hands: { main: { holds: full.tools[0] }, other: { holds: full.tools[1] } } })).toBe(full.words);
      expect(watch.shown({ walker }, wait, tickHz, headset)).toBe(row.words);
      const tools = Object.fromEntries(full.tools.map((tool) => [tool, 'hand']));
      const tableOnly = { walker: { table: { at, tools } } };
      expect(watch.shown(tableOnly, wait + 1, tickHz, headset)).toBeNull();
      expect(watch.shown(tableOnly, 2 * wait + 1, tickHz, headset)).toBe(full.words);
      expect(hintLine(HINTS, at, [], HINTS.afterSeconds, tools)).toBe(full.words);
    }
  });
});

describe('the look back on the outgoing boat, at display time only', () => {
  const at = 'escape.boat';
  const row = HINTS.rows.find(r => r.act === 'look back' && r.states.includes(at))!;
  const away = [0, 1, 0, 0], temple = [0, 0, 0, 1];
  const born = 100;
  // The escape system stamps a successful boarding but not a preset (src/walk/fireflies.test.ts).
  const rider = (boatM: number, q: unknown = away) => ({
    walker: { table: { at, tools: {} }, head: { q }, rig: { yawDeg: 0 } },
    slots: { escape: { at, boatM, fireflies: { born, seed } } },
  });

  for (const headset of [false, true]) {
    it(`uses the world head, not rig yaw, only in the half-open distance window (headset: ${headset})`, () => {
      const watch = new HintWatch();
      let tick = born;
      const show = (state: unknown) => watch.shown(state, tick++, tickHz, headset);
      expect(show(rider(0.02))).toBeNull();
      expect(show(rider(3.25 - 1e-8))).toBeNull();
      const start = rider(3.25, Object.freeze([...away]));
      const saved = JSON.stringify(start);
      Object.freeze(start.slots.escape);
      Object.freeze(start.walker);
      expect(show(Object.freeze(start))).toBe(row.words);
      expect(JSON.stringify(start)).toBe(saved);
      const turned = rider(4, temple);
      turned.walker.rig.yawDeg = 180;
      expect(show(turned)).toBeNull();
      // Pitch sixty degrees while looking away; the same pitch toward the temple.
      expect(show(rider(4.1, [0, Math.sqrt(3) / 2, -0.5, 0]))).toBe(row.words);
      expect(show(rider(4.2, [0.5, 0, 0, Math.sqrt(3) / 2]))).toBeNull();
      for (const sign of [-1, 1]) {
        const s = sign * Math.SQRT1_2;
        expect(show(rider(5, [0, s, 0, Math.SQRT1_2]))).toBeNull();
        expect(show(rider(5, [s, 0, 0, Math.SQRT1_2]))).toBeNull();
      }
      const nearSide = (z: number) => [0, Math.sqrt((1 + z) / 2), 0, Math.sqrt((1 - z) / 2)];
      expect(show(rider(6, nearSide(5e-10)))).toBeNull();
      expect(show(rider(6, nearSide(2e-9)))).toBe(row.words);
      expect(show(rider(7.8 - 1e-8))).toBe(row.words);
      expect(show(rider(7.8))).toBeNull();
      expect(show(rider(8))).toBeNull();
    });

    it(`keeps the raw wait, suppresses late repeats and starts fresh on rewind (headset: ${headset})`, () => {
      const watch = new HintWatch();
      const wait = tickHz * HINTS.afterSeconds;
      expect(watch.shown(rider(0.02), born, tickHz, headset)).toBeNull();
      expect(watch.shown(rider(4), born + 180, tickHz, headset)).toBe(row.words);
      expect(watch.after(rider(4), born + 180, tickHz)).toBeNull();
      expect(watch.after(rider(15), born + wait - 1, tickHz)).toBeNull();
      expect(watch.after(rider(15.6), born + wait, tickHz)).toBe(row.words);
      expect(hintLine(HINTS, at, [], HINTS.afterSeconds)).toBe(row.words);
      for (const q of [away, temple, null]) {
        expect(watch.shown(rider(15.6, q), born + wait, tickHz, headset)).toBeNull();
        expect(watch.shown(rider(25, q), born + 2 * wait, tickHz, headset)).toBeNull();
      }
      const end = rider(5);
      end.walker.table.at = end.slots.escape.at = 'escape.away';
      expect(watch.shown(end, born + 3 * wait, tickHz, headset)).toBeNull();
      expect(watch.shown(rider(0.02), born, tickHz, headset)).toBeNull();
      expect(watch.shown(rider(4), born + 180, tickHz, headset)).toBe(row.words);
    });

    it(`leaves unlinked states on their ordinary timer (headset: ${headset})`, () => {
      const { walker, slots } = rider(4);
      for (const escape of [undefined, { at, boatM: 4 }, { ...slots.escape, at: 'escape.flight' },
        { ...slots.escape, fireflies: { born: NaN } }, { ...slots.escape, boatM: Infinity }, { ...slots.escape, boatM: -1 }]) {
        const state = escape ? { walker, slots: { escape } } : { walker: { table: walker.table } };
        const watch = new HintWatch();
        expect(watch.shown(state, born, tickHz, headset)).toBeNull();
        expect(watch.shown(state, born + HINTS.afterSeconds * tickHz, tickHz, headset)).toBe(row.words);
      }
      const wrong = rider(4);
      wrong.walker.table.at = 'escape.flight';
      expect(new HintWatch().shown(wrong, born, tickHz, headset)).toBeNull();
      expect(new HintWatch().shown({ slots }, born, tickHz, headset)).toBeNull();
    });

    it(`rejects malformed poses and reads the supplied row beneath tells (headset: ${headset})`, () => {
      const watch = new HintWatch();
      for (const q of [null, {}, [], [0, 1, 0], [...away, 0], [0, '1', 0, 0], [0, NaN, 0, 0],
        [0, Infinity, 0, 0], [0, 0, 0, 0], [0, 2, 0, 0], [0, 1e-20, 0, 0]]) {
        expect(watch.shown(rider(4, q), born, tickHz, headset)).toBeNull();
      }
      const state = rider(4);
      expect(watch.shown({ ...state, walker: { table: state.walker.table } }, born, tickHz, headset)).toBeNull();
      const rows = [{ ...row, words: 'Alternate wording.' }];
      expect(new HintWatch({ ...HINTS, rows }).shown(state, born, tickHz, headset)).toBe(rows[0].words);
      expect(new HintWatch({ ...HINTS, rows: [] }).shown(state, born, tickHz, headset)).toBeNull();
      const tells = [{ tell: 'priority', states: [at], words: 'Tell first.', standIn: true }];
      const priority = new HintWatch({ ...HINTS, rows, tells });
      expect(priority.shown(state, born, tickHz, headset)).toBe(tells[0].words);
      expect(priority.shown(rider(10), born + 500, tickHz, headset)).toBe(tells[0].words);
    });
  }
});

describe('a free palm for the flooded rings', () => {
  const full = { machete: 'hand', lantern: 'hand' };
  const stowed = { ...full, lantern: 'rides' };
  const rings = [
    ['flooded.under', 'Stand and free a hand.', 'Pull the ring by the stairs.'],
    ['flooded.catch1', 'Free a hand for the ring.', 'Pull the ring at the waterline.'],
    ['flooded.catch2', 'Free a hand for the ring.', 'Pull the upper right ring.'],
    ['flooded.catch3', 'Free a hand for the ring.', 'Follow the wall to ring four.'],
  ] as const;

  for (const headset of [false, true]) {
    for (const [index, [at, prompt, location]] of rings.entries()) {
      it(`waits again after stowing at ${at} (headset: ${headset})`, () => {
        const watch = new HintWatch();
        const wait = HINTS.afterSeconds * tickHz;
        const show = (tick: number, tools: typeof full, hands?: object) =>
          watch.shown({ walker: { table: { at, tools } }, slots: { hands } }, tick, tickHz, headset);
        expect(show(0, full)).toBeNull();
        expect(show(wait - 1, full)).toBeNull();
        expect(show(wait, full)).toBe(prompt);
        expect(hintLine(HINTS, at, [`pull ring ${index + 1}`], HINTS.afterSeconds, full)).toBeNull();

        const freed = wait + 1;
        expect(show(freed, stowed)).toBeNull();
        expect(show(freed + wait - 1, stowed)).toBeNull();
        expect(show(freed + wait, stowed)).toBe(location);

        const hands = { main: { holds: 'machete' }, other: { holds: null, closed: true } };
        const next = freed + wait + 1;
        expect(show(next, stowed, { hands })).toBe(location);
        expect(show(next + 1, stowed, { hands, spanner: { hand: 'other' } })).toBe(prompt);
        expect(show(next + 2, stowed, { hands, stones: { stones: [{ is: 'held', hand: 'other' }] } })).toBe(prompt);
        expect(show(next + 3, stowed, { hands })).toBe(location);
      });
    }

    it(`leaves stow, duck, rise and the open door alone (headset: ${headset})`, () => {
      const wait = HINTS.afterSeconds * tickHz;
      for (const [at, tools, words] of [
        ['flooded.foot', full, 'Stow the lantern.'],
        ['flooded.foot', stowed, 'Duck underwater by the stairs.'],
        ['flooded.under1', full, 'Lift your head.'],
        ['flooded.open', full, null],
      ] as const) {
        const state = { walker: { table: { at, tools } } };
        const watch = new HintWatch();
        expect(watch.shown(state, 0, tickHz, headset)).toBeNull();
        expect(watch.shown(state, wait - 1, tickHz, headset)).toBeNull();
        expect(watch.shown(state, wait, tickHz, headset)).toBe(words);
      }
    });
  }
});

describe('keeping the machete between the two vine cuts', () => {
  for (const headset of [false, true]) {
    for (const lantern of ['hand', 'rides']) {
      it(`waits and clears on the missed-disc walk (headset ${headset}, lantern ${lantern})`, () => {
        const watch = new HintWatch();
        const wait = HINTS.afterSeconds * tickHz;
        expect(wait).toBe(720);
        let { walker } = startWalk(table, seed);
        let tick = 0;
        const shown = (elapsed: number) => watch.shown({ walker: { table: walker } }, tick + elapsed, tickHz, headset);
        const act = (verb: string, thing?: string) => {
          const result = step(table, walker, { verb, thing });
          expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
          walker = result.walker;
          tick++;
          expect(shown(0)).toBeNull();
        };
        const delayed = (at: string, words: string | null) => {
          expect(walker.at).toBe(at);
          expect(shown(wait - 1)).toBeNull();
          expect(shown(wait)).toBe(words);
          tick += wait;
        };
        for (const input of outlineOf(table)) {
          if (walker.at === 'crossing.shallows') break;
          walker = step(table, walker, input).walker;
        }
        if (lantern === 'rides') act('stow', 'lantern');
        act('climb');
        act('walk');
        delayed('causeway.vines', 'Cut the vines.');
        act('cut', 'vines');
        expect(walker.tools).toMatchObject({ disc: 'found', machete: 'hand', lantern });
        delayed('causeway.open', 'Keep the machete for the gate.');
        act('walk');
        delayed('gate.vines', 'Cut the vines.');
        act('cut', 'vines');
        delayed('gate.socket', 'Stow the machete.');
        act('stow', 'machete');
        for (const at of ['gate.socket', 'gate.backCauseway', 'gate.backFlight']) {
          delayed(at, 'Find the disc in the shallows.');
          act('walk back');
        }
        if (lantern === 'hand') act('stow', 'lantern');
        delayed('gate.backShallows', 'Lift the disc with both hands.');
        act('take', 'disc');
        expect(walker.tools.disc).toBe('hand');
        delayed('gate.backShallows', null);
      });
    }

    it(`still stows for the disc set down beside the vines (headset ${headset})`, () => {
      let { walker } = startWalk(table, seed);
      for (const input of outlineOf(table)) {
        walker = step(table, walker, input).walker;
        if (walker.at === 'causeway.open') break;
      }
      expect(walker.at).toBe('causeway.open');
      expect(walker.tools).toMatchObject({ disc: 'down', machete: 'hand' });
      const watch = new HintWatch();
      const state = { walker: { table: walker } };
      expect(watch.shown(state, 0, tickHz, headset)).toBeNull();
      expect(watch.shown(state, 719, tickHz, headset)).toBeNull();
      expect(watch.shown(state, 720, tickHz, headset)).toBe('Stow the machete.');
    });
  }

  it('requires a pending stow, a held tool and an explicitly uncollected thing', () => {
    const row = HINTS.rows.find(r => r.act === 'stow machete')!;
    const hints = { ...HINTS, rows: [row] };
    const at = 'causeway.open';
    const held = { machete: 'hand', disc: 'found' };
    const fallback: (Record<string, string> | undefined)[] = [
      undefined, {}, { disc: 'found' }, { machete: 'hand' },
      { ...held, machete: 'rides' }, { ...held, disc: 'unknown' }, { ...held, disc: 'hand' },
    ];
    for (const tools of fallback) {
      expect(hintLine(hints, at, [], 12, tools)).toBe(row.words);
    }
    expect(hintLine(hints, at, [row.act], 12, held)).toBeNull();
    expect(hintLine(hints, 'gate.vines', [], 12, held)).toBeNull();
    const keep = { ...row.whenUncollected!, words: 'Keep it.', thing: 'token' };
    const custom = { ...hints, rows: [{ ...row, whenUncollected: keep }] };
    expect(hintLine(custom, at, [], 12, held)).toBe(row.words);
    expect(hintLine(custom, at, [], 12, { ...held, token: 'found' })).toBe(keep.words);
  });
});

describe('recovering the disc gestures', () => {
  const fist = { closed: true, holds: null };
  const empty = { hands: { main: fist, other: fist }, spanner: { hand: null }, stones: { stones: [{ is: 'lies' }] } };
  const released = { disc: 'fitted', turnedDeg: -12, turning: false, handsDeg: null };
  const tools = { machete: 'rides', lantern: 'rides', disc: 'found' };
  const lift = 'Lift the disc with both hands.';
  const turn = 'Turn the disc with both hands.';
  const closer = 'Move closer and grip again.';
  const again = 'Regrip and turn the same way.';

  for (const headset of [false, true]) {
    for (const at of ['crossing.shallows', 'gate.backShallows']) {
      it(`needs two closed empty hands in ${at} (headset: ${headset})`, () => {
        const wait = HINTS.afterSeconds * tickHz;
        expect(Number.isFinite(wait)).toBe(true);
        const watch = new HintWatch();
        const state = (hands: unknown, places = tools) => ({ walker: { table: { at, tools: places } }, slots: { hands } });
        const show = (hands: unknown, tick = wait) => watch.shown(state(hands), tick, tickHz, headset);
        expect(show(empty, 0)).toBeNull();
        expect(show(empty, wait - 1)).toBeNull();
        expect(show(empty)).toBe(closer);
        expect(watch.after(state(empty), wait, tickHz)).toBe(lift);
        for (const hand of ['main', 'other']) {
          for (const palm of [undefined, { closed: true }, { holds: null }, { ...fist, closed: false }, { ...fist, holds: 'disc' }]) {
            expect(show({ hands: { ...empty.hands, [hand]: palm } })).toBe(lift);
          }
          for (const prop of [{ spanner: { hand } }, { journal: { hand } }, { stones: { stones: [{ is: 'held', hand }] } }]) {
            expect(show({ ...empty, ...prop })).toBe(lift);
          }
        }
        for (const missing of [undefined, {}, { ...empty, stones: {} }, { ...empty, spanner: {} }]) expect(show(missing)).toBe(lift);
        expect(show(empty, wait + 1)).toBe(closer);
        const busy = state(empty, { ...tools, lantern: 'hand' });
        expect(watch.shown(busy, wait + 2, tickHz, headset)).toBeNull();
        expect(watch.shown(busy, 2 * wait + 2, tickHz, headset)).toBe('Stow the lantern.');
        const taken = state(empty, { ...tools, disc: 'hand' });
        expect(watch.shown(taken, 3 * wait, tickHz, headset)).toBeNull();
        expect(watch.shown(taken, 4 * wait, tickHz, headset)).not.toBe(closer);
        const occupied = state(empty, { ...tools, ...{ rope: 'hand' } });
        expect(watch.shown(occupied, 5 * wait, tickHz, headset)).toBeNull();
        expect(watch.shown(occupied, 6 * wait, tickHz, headset)).toBe(lift);
      });
    }

    it(`only helps after releasing a partial turn (headset: ${headset})`, () => {
      const wait = HINTS.afterSeconds * tickHz;
      expect(Number.isFinite(wait)).toBe(true);
      const watch = new HintWatch();
      const state = (gate: unknown, at = 'gate.fitted') => ({ walker: { table: { at, tools: { ...tools, disc: 'done' } } }, slots: { gate } });
      const show = (gate: unknown, tick = wait) => watch.shown(state(gate), tick, tickHz, headset);
      expect(show(released, 0)).toBeNull();
      expect(show(released, wait - 1)).toBeNull();
      expect(show(released)).toBe(again);
      expect(watch.after(state(released), wait, tickHz)).toBe(turn);
      for (const gate of [undefined, {}, ...[0, NaN, Infinity, '12', undefined].map(turnedDeg => ({ ...released, turnedDeg })),
        ...[{ disc: 'home' }, { disc: 'none' }, { handsDeg: 0 }, { handsDeg: undefined }, { turning: true }, { turning: undefined }]
          .map(change => ({ ...released, ...change }))]) expect(show(gate)).toBe(turn);
      expect(show({ ...released, turnedDeg: 12 }, wait + 1)).toBe(again);
      expect(show({ ...released, handsDeg: 5 }, wait + 2)).toBe(turn);
      expect(watch.shown(state(released, 'gate.open'), 2 * wait, tickHz, headset)).toBeNull();
      expect(watch.shown(state(released, 'gate.open'), 3 * wait, tickHz, headset)).not.toBe(again);
    });

    it(`honours supplied rows and tell priority (headset: ${headset})`, () => {
      const wait = HINTS.afterSeconds * tickHz;
      expect(Number.isFinite(wait)).toBe(true);
      for (const [act, at, words] of [['take disc', 'crossing.shallows', lift], ['turn disc', 'gate.fitted', turn]]) {
        const row = HINTS.rows.find(r => r.act === act)!;
        const state = { walker: { table: { at, tools: { ...tools, disc: act === 'take disc' ? 'found' : 'done' } } },
          slots: { hands: empty, gate: released } };
        const delayed = (hints: Hints) => {
          const watch = new HintWatch(hints);
          watch.shown(state, 0, tickHz, headset);
          return watch.shown(state, wait, tickHz, headset);
        };
        expect(delayed({ ...HINTS, rows: [{ ...row, recovery: undefined }] })).toBe(words);
        expect(delayed({ ...HINTS, rows: [] })).toBeNull();
        expect(delayed({ ...HINTS, tells: [{ tell: 'first', states: [at], words: 'First.', standIn: true }] })).toBe('First.');
      }
    });
  }
});

describe('the tool for the next cut or the murals, on display only', () => {
  const places = [
    ['roots.curtains', 'machete', 'Cut the roots.'],
    ['heart.altar', 'machete', 'Cut the roots.'],
    ['roots.thin', 'machete', 'Cut the thin roots.'],
    ['roots.webs', 'machete', 'Cut the webs.'],
    ['roots.opening', 'machete', 'Hit the spider.'],
    ['roots.murals', 'lantern', 'Light the murals.'],
  ] as const;
  const state = (at: string, tools: Record<string, unknown>, lit?: unknown) => ({
    walker: { table: { at, tools } }, slots: { roots: { lit } },
  });
  for (const headset of [false, true]) {
    for (const [at, tool, normal] of places) {
      it(at + ' waits for the right tool without changing the raw rule, headset: ' + headset, () => {
        const wait = 12 * tickHz;
        const draw = tool === 'machete' ? 'Draw the machete from your hip.' : 'Take the lantern from your belt.';
        const pick = tool === 'machete' ? 'Pick up your machete.' : 'Pick up your lantern.';
        const watch = new HintWatch();
        let tick = 0;
        for (const [place, words] of [['rides', draw], ['down', pick], ['lost', null], ['rides', draw], ['hand', normal]] as const) {
          const tools = { [tool]: place };
          const current = state(at, tools);
          const before = structuredClone(current);
          expect(watch.shown(current, tick, tickHz, headset)).toBeNull();
          expect(watch.shown(current, tick + wait - 1, tickHz, headset)).toBeNull();
          expect(watch.shown(current, tick + wait, tickHz, headset)).toBe(words);
          expect(watch.after(current, tick + wait, tickHz)).toBe(normal);
          expect(hintLine(HINTS, at, [], 12, tools)).toBe(normal);
          expect(watch.shown(current, tick + 2 * wait, tickHz, headset)).toBe(place === 'hand' && tool === 'lantern' ? null : words);
          expect(current).toEqual(before);
          tick += 2 * wait + 1;
        }
        for (const tools of [{}, { [tool]: null }, { [tool]: 1 }, { [tool]: 'unknown' }]) {
          const fresh = new HintWatch();
          const current = state(at, tools, 'true');
          fresh.shown(current, 0, tickHz, headset);
          expect(fresh.shown(current, wait, tickHz, headset)).toBe(normal);
        }
      });
    }

    it('a lit mural needs neither the lamp nor more light, even mid-sentence, headset: ' + headset, () => {
      const wait = 12 * tickHz;
      for (const [lantern, words] of [['hand', 'Light the murals.'], ['rides', 'Take the lantern from your belt.'], ['down', 'Pick up your lantern.']]) {
        const watch = new HintWatch();
        const show = (lit: boolean, t: number) => watch.shown(state('roots.murals', { lantern }, lit), t, tickHz, headset);
        expect(show(true, 0)).toBeNull();
        expect(show(true, wait)).toBeNull();
        expect(show(false, 3 * wait)).toBe(words);
        expect(show(true, 3 * wait + 1)).toBeNull();
        expect(show(true, 4 * wait)).toBeNull();
      }
    });

    it('respects the supplied row, recovery and tell, headset: ' + headset, () => {
      const at = 'roots.webs';
      const row = { ...HINTS.rows.find(r => r.act === 'cut webs')!, words: 'Your cut.' };
      const delayed = (hints: Hints) => {
        const watch = new HintWatch(hints);
        const current = state(at, { machete: 'rides' });
        watch.shown(current, 0, tickHz, headset);
        return watch.shown(current, hints.afterSeconds * tickHz, tickHz, headset);
      };
      expect(delayed({ rows: [row], afterSeconds: 3 })).toBe('Your cut.');
      expect(delayed({ ...HINTS, rows: [] })).toBeNull();
      expect(delayed({ ...HINTS, rows: [{ ...row, act: 'wait', verb: 'wait', thing: null }, row] })).toBe('Your cut.');
      expect(delayed({ ...HINTS, rows: [row], toolRecovery: { machete: { rides: 'Draw your blade.', down: 'Retrieve it.', standIn: true } } })).toBe('Draw your blade.');
      expect(delayed({ ...HINTS, tells: [{ tell: 'first', states: [at], words: 'First.', standIn: true }] })).toBe('First.');
      const watch = new HintWatch();
      const board = state('boardwalk.curtain', { machete: 'rides', lantern: 'rides' });
      watch.shown(board, 0, tickHz, headset);
      expect(watch.shown(board, 12 * tickHz, tickHz, headset)).toBe('Cut the vine curtain.');
    });
  }
});

it('at the spider opening a missed machete grab needs help only until the main hand opens', () => {
  const watch = new HintWatch(), wait = HINTS.afterSeconds * tickHz;
  const table = { at: 'roots.opening', tools: { machete: 'down' } };
  const state = (closed: boolean) => ({
    walker: { table },
    slots: { hands: { hands: { main: { closed, holds: null } }, things: { machete: { place: 'down', lastHand: 'main' } } } },
  });
  const missed = state(true);
  const reader = (kind: 'controller' | 'hand') => ({
    pickupKind: (name: 'main' | 'other') => name === 'main' ? kind : undefined,
  });
  expect(watch.shown(missed, 0, tickHz)).toBeNull();
  expect(watch.shown(missed, wait, tickHz)).toBe('Open your hand, hold C, look down a little and grab the machete.');
  expect(watch.shown(missed, wait + 1, tickHz, true, reader('controller'))).toBe('Open, reach down, squeeze the machete.');
  expect(watch.shown(missed, wait + 2, tickHz, true, reader('hand'))).toBe('Open, reach down, pinch the machete.');
  expect(watch.shown(missed, wait + 3, tickHz, true)).toBe('Pick up your machete.');
  expect(watch.after(missed, wait + 3, tickHz)).toBe('Hit the spider.');
  expect(watch.shown(state(false), wait + 4, tickHz)).toBe('Pick up your machete.');
  expect(watch.shown(state(false), wait + 5, tickHz, true, reader('hand'))).toBe('Pick up your machete.');
});

describe('desktop relief for a closed empty hand after dropping a tool', () => {
  for (const [at, tool, act] of [['roots.webs', 'machete', 'Cut the webs.'], ['roots.murals', 'lantern', 'Light the murals.']] as const) {
    for (const hand of ['main', 'other'] as const) {
      const opposite = hand === 'main' ? 'other' : 'main';
      const thing = { place: 'down', lastHand: hand };
      const empty = { closed: true, holds: null };
      const slot = { hands: { [hand]: empty }, things: { [tool]: thing } };
      const state = (hands: unknown, lit = false) => ({
        walker: { table: { at, tools: { [tool]: 'down' } } }, slots: { hands, roots: { lit } },
      });
      const pick = 'Pick up your ' + tool + '.';
      const help = 'Open your hand, hold C, look down a little and grab the ' + tool + '.';

      it(tool + ' in the ' + hand + ' hand: only the desktop changes, after the same wait and only until the hand opens', () => {
        const wait = HINTS.afterSeconds * tickHz;
        const watch = new HintWatch();
        const missed = state(slot);
        const before = structuredClone(missed);
        expect(watch.shown(missed, 0, tickHz)).toBeNull();
        expect(watch.shown(missed, wait - 1, tickHz)).toBeNull();
        expect(watch.shown(missed, wait, tickHz)).toBe(help);
        expect(watch.after(missed, wait, tickHz)).toBe(act);
        expect(watch.shown(missed, wait + 1, tickHz, true)).toBe(pick);
        expect(watch.shown(state({ ...slot, hands: { [hand]: { ...empty, closed: false }, [opposite]: empty } }), wait + 2, tickHz)).toBe(pick);
        expect(watch.shown(missed, 2 * wait, tickHz)).toBe(help);
        expect(missed).toEqual(before);
        if (tool === 'lantern') {
          expect(watch.shown(state(slot, true), 2 * wait + 1, tickHz)).toBeNull();
          const held = { walker: { table: { at, tools: { lantern: 'hand' } } } };
          expect(watch.shown(held, 3 * wait, tickHz)).toBeNull();
          expect(watch.shown(held, 4 * wait, tickHz)).toBe(act);
          expect(watch.shown(held, 5 * wait, tickHz)).toBeNull();
        }
      });

      it(tool + ' needs a confirmed miss by the ' + hand + ' hand, not a prop or an incomplete record', () => {
        const watch = new HintWatch();
        watch.shown(state(slot), 0, tickHz);
        const show = (hands: unknown) => watch.shown(state(hands), HINTS.afterSeconds * tickHz, tickHz);
        for (const bad of [undefined, null, {}, { hands: slot.hands }, { things: slot.things },
          ...[{}, { closed: true }, { holds: null }, { ...empty, closed: 1 }, { ...empty, holds: 'disc' }]
            .map(palm => ({ ...slot, hands: { [hand]: palm } })),
          ...[{}, { ...thing, place: 'rides' }, { place: 'down' }, { ...thing, lastHand: 'left' }, { ...thing, lastHand: opposite }]
            .map(item => ({ ...slot, things: { [tool]: item } })),
          { ...slot, spanner: { hand } }, { ...slot, spanner: {} }, { ...slot, stones: {} },
          { ...slot, stones: { stones: [{ is: 'held' }] } }, { ...slot, stones: { stones: [{ is: 'held', hand }] } },
        ]) expect(show(bad)).toBe(pick);
        expect(show({ ...slot, spanner: { hand: opposite }, stones: { stones: [{ is: 'lies' }] } })).toBe(help);
        expect(show({ ...slot, spanner: { hand: null }, stones: { stones: [{ is: 'held', hand: opposite }] } })).toBe(help);
      });
    }
  }

  it('keeps tell priority and uses only supplied recovery words', () => {
    const at = 'heart.altar';
    const current = { walker: { table: { at, tools: { machete: 'down' } } },
      slots: { hands: { things: { machete: { place: 'down', lastHand: 'other' } }, hands: { other: { closed: true, holds: null } } } } };
    const show = (hints: Hints) => {
      const watch = new HintWatch(hints);
      watch.shown(current, 0, tickHz);
      return watch.shown(current, hints.afterSeconds * tickHz, tickHz);
    };
    const recovery = { down: 'Retrieve it.', rides: 'Draw it.', standIn: true };
    expect(show({ ...HINTS, toolRecovery: { machete: recovery } })).toBe(recovery.down);
    expect(show({ ...HINTS, toolRecovery: { machete: { ...recovery, missedDesktop: ' ' } } })).toBe(recovery.down);
    expect(show({ ...HINTS, toolRecovery: { machete: { ...recovery, missedDesktop: 'Try lower.' } } })).toBe('Try lower.');
    expect(show({ ...HINTS, tells: [{ tell: 'first', states: [at], words: 'First.', standIn: true }] })).toBe('First.');
  });
});

describe('a missed pickup in a headset session', () => {
  for (const [at, tool, act] of [['roots.webs', 'machete', 'Cut the webs.'], ['roots.murals', 'lantern', 'Light the murals.']] as const) {
    for (const hand of ['main', 'other'] as const) {
      const opposite = hand === 'main' ? 'other' : 'main';
      const slot = { hands: { [hand]: { closed: true, holds: null } }, things: { [tool]: { place: 'down', lastHand: hand } } };
      const state = (hands: unknown, lit = false) => ({
        walker: { table: { at, tools: { [tool]: 'down' } } }, slots: { hands, roots: { lit } },
      });
      const pick = 'Pick up your ' + tool + '.';
      const observed = (kind: 'controller' | 'hand', side = hand) => ({
        pickupKind: (name: 'main' | 'other') => name === side ? kind : undefined,
      });

      it(tool + ': follows only the ' + hand + ' grip, without a new wait or a key', () => {
        const watch = new HintWatch(), wait = HINTS.afterSeconds * tickHz;
        const missed = state(slot), before = structuredClone(missed);
        const show = (tick: number, kind: 'controller' | 'hand') => watch.shown(missed, tick, tickHz, true, observed(kind));
        expect(show(0, 'controller')).toBeNull();
        expect(show(wait - 1, 'hand')).toBeNull();
        expect(show(wait, 'controller')).toBe('Open, reach down, squeeze the ' + tool + '.');
        expect(show(wait + 1, 'hand')).toBe('Open, reach down, pinch the ' + tool + '.');
        expect(watch.shown(missed, wait + 2, tickHz, true, observed('controller', opposite))).toBe(pick);
        expect(watch.shown(missed, wait + 3, tickHz, true)).toBe(pick);
        expect(watch.after(missed, wait + 4, tickHz)).toBe(act);
        expect(watch.shown(missed, wait + 5, tickHz, false, observed('hand'))).toBe(HINTS.toolRecovery![tool]!.missedDesktop);
        expect(HINTS.toolRecovery![tool]!.standIn).toBe(true);
        expect(missed).toEqual(before);
        if (tool === 'lantern') {
          expect(watch.shown(state(slot, true), 2 * wait, tickHz, true, observed('hand'))).toBeNull();
          const held = { walker: { table: { at, tools: { lantern: 'hand' } } } };
          expect(watch.shown(held, 3 * wait, tickHz, true, observed('hand'))).toBeNull();
          expect(watch.shown(held, 4 * wait, tickHz, true, observed('hand'))).toBe(act);
          expect(watch.shown(held, 5 * wait, tickHz, true, observed('hand'))).toBeNull();
        }
      });

      it(tool + ': a tracked ' + hand + ' grip cannot prove a miss by itself', () => {
        const watch = new HintWatch();
        watch.shown(state(slot), 0, tickHz, true);
        for (const bad of [undefined, {}, { ...slot, hands: { [opposite]: { closed: true, holds: null } } },
          { ...slot, hands: { [hand]: { closed: true } } }, { ...slot, hands: { [hand]: { closed: false, holds: null } } },
          { ...slot, hands: { [hand]: { closed: true, holds: 'disc' } } }, { ...slot, spanner: { hand } },
          { ...slot, stones: { stones: [{ is: 'held', hand }] } }, { ...slot, things: { [tool]: { place: 'down' } } },
        ]) expect(watch.shown(state(bad), HINTS.afterSeconds * tickHz, tickHz, true, observed('hand'))).toBe(pick);
      });
    }
  }

  it('requires supplied words for this grip and leaves a keyless tell first', () => {
    const at = 'heart.altar';
    const current = { walker: { table: { at, tools: { machete: 'down' } } },
      slots: { hands: { things: { machete: { place: 'down', lastHand: 'other' } }, hands: { other: { closed: true, holds: null } } } } };
    const show = (hints: Hints) => {
      const watch = new HintWatch(hints);
      watch.shown(current, 0, tickHz, true);
      return watch.shown(current, hints.afterSeconds * tickHz, tickHz, true, { pickupKind: () => 'hand' });
    };
    const recovery = { down: 'Retrieve it.', rides: 'Draw it.', standIn: true, missedController: 'Squeeze.' };
    expect(show({ ...HINTS, toolRecovery: undefined })).toBe('Cut the roots.');
    expect(show({ ...HINTS, toolRecovery: { machete: recovery } })).toBe(recovery.down);
    expect(show({ ...HINTS, toolRecovery: { machete: { ...recovery, missedHand: ' ' } } })).toBe(recovery.down);
    expect(show({ ...HINTS, toolRecovery: { machete: { ...recovery, missedHand: 'Pinch.' } } })).toBe('Pinch.');
    expect(show({ ...HINTS, tells: [{ tell: 'first', states: [at], words: 'First.', standIn: true }] })).toBe('First.');
  });
});

describe('a dropped tool before the early cuts, on display only', () => {
  const curtain = 'boardwalk.curtain';
  const cuts = [
    ['causeway.vines', 'machete', 'Cut the vines.'],
    ['gate.vines', 'machete', 'Cut the vines.'],
    ['logrun.sill', 'machete', 'Cut the rope.'],
    [curtain, 'machete', 'Pick up your machete.'],
    [curtain, 'lantern', 'Pick up your lantern.'],
  ] as const;
  const tools = { disc: 'down', machete: 'down', lantern: 'hand' };
  const palm = (tool: string, hand: string, closed = true) => ({
    things: { [tool]: { place: 'down', lastHand: hand } }, hands: { [hand]: { holds: null, closed } },
  });
  const delayed = (at: string, places: Record<string, string>, hints = HINTS, hands = palm('machete', 'main')) => {
    const watch = new HintWatch(hints);
    const state = { walker: { table: { at, tools: places } }, slots: { hands } };
    watch.shown(state, 0, tickHz);
    return watch.shown(state, hints.afterSeconds * tickHz, tickHz);
  };

  for (const [at, tool, raw] of cuts) for (const hand of ['main', 'other'] as const) {
    it(at + ' waits for the row and reads the current ' + hand + ' grip for the ' + tool, () => {
      const watch = new HintWatch(), wait = HINTS.afterSeconds * tickHz;
      const places = tool === 'lantern' ? { ...tools, machete: 'rides', lantern: 'down' } : tools;
      const state = (closed: boolean, where = at as string) => ({
        walker: { table: { at, tools: places, lies: { [tool]: where } } }, slots: { hands: palm(tool, hand, closed) },
      });
      const current = state(true), before = structuredClone(current);
      const recovery = HINTS.toolRecovery![tool]!;
      const grip = (kind: 'hand' | 'controller') => ({ pickupKind: (name: string) => name === hand ? kind : undefined });
      expect(watch.shown(current, 0, tickHz)).toBeNull();
      expect(watch.shown(current, wait - 1, tickHz, true, grip('controller'))).toBeNull();
      expect(watch.shown(current, wait, tickHz)).toBe(recovery.missedDesktop);
      expect(watch.after(current, wait, tickHz)).toBe(raw);
      expect(hintLine(HINTS, at, doneByTools(HINTS, at, places), HINTS.afterSeconds, places)).toBe(raw);
      expect(watch.shown(current, wait + 1, tickHz, true)).toBe(recovery.down);
      expect(watch.shown(current, wait + 2, tickHz, true, grip('controller'))).toBe(recovery.missedController);
      expect(watch.shown(state(false), wait + 3, tickHz, true, grip('hand'))).toBe(recovery.down);
      expect(watch.shown(current, wait + 4, tickHz, true, grip('hand'))).toBe(recovery.missedHand);
      expect(watch.shown(state(true, 'landing.dock'), wait + 5, tickHz)).toBe(recovery.down);
      expect(watch.shown(state(true, 'landing.dock'), wait + 6, tickHz, true, grip('controller'))).toBe(recovery.down);
      expect(watch.shown(state(false), wait + 7, tickHz)).toBe(recovery.down);
      expect(watch.shown(current, wait + 8, tickHz)).toBe(recovery.missedDesktop);
      expect(current).toEqual(before);
    });
  }

  for (const at of ['causeway.vines', 'gate.vines', 'logrun.sill']) {
    it(at + ' leaves earlier acts and tells first and needs the exact cut', () => {
      const row = HINTS.rows.find(r => r.states.includes(at) && r.verb === 'cut')!;
      const show = (hints: Hints) => delayed(at, tools, hints);
      expect(delayed(at, { ...tools, machete: 'lost' })).toBeNull();
      expect(delayed(at, { ...tools, machete: 'rides' })).toBe('Hold the machete.');
      expect(delayed(at, { ...tools, machete: 'hand', lantern: 'down' })).toBe(row.words);
      expect(delayed(at, tools, HINTS, palm('lantern', 'main'))).toBe('Pick up your machete.');
      if (at === 'logrun.sill') expect(delayed(at, { ...tools, lantern: 'rides' })).toBe('Hold the lantern.');
      else expect(delayed(at, { ...tools, disc: 'hand' })).toBe('Set down the stone disc.');
      expect(show({ ...HINTS, tells: [{ tell: 'first', states: [at], words: 'First.', standIn: true }] })).toBe('First.');
      expect(show({ ...HINTS, rows: [] })).toBeNull();
      expect(show({ ...HINTS, toolRecovery: undefined })).toBe(row.words);
      for (const wrong of [{ act: 'wait' }, { verb: 'lift' }, { thing: 'roots' }]) {
        expect(show({ ...HINTS, rows: [{ ...row, ...wrong }, row] })).toBe(row.words);
      }
    });
  }

  it('uses only the selected curtain drop, never another missing tool or a custom sentence', () => {
    const row = HINTS.rows.find(r => r.act === 'cut curtain')!;
    const both = { machete: 'down', lantern: 'down' };
    const lamp = palm('lantern', 'other');
    expect(delayed(curtain, both, HINTS, lamp)).toBe('Pick up your machete.');
    expect(delayed(curtain, { ...both, machete: 'found' }, HINTS, lamp)).toBe('Get the machete from the dock.');
    expect(delayed(curtain, { ...both, machete: 'lost' }, HINTS, lamp)).toBe(HINTS.toolRecovery!.lantern!.missedDesktop);
    expect(delayed(curtain, { machete: 'rides', lantern: 'rides' })).toBe(row.words);
    expect(delayed(curtain, tools, { ...HINTS, rows: [{ ...row, whenMissing: undefined }] })).toBe(row.words);
    const need = row.whenMissing![0];
    expect(delayed(curtain, tools, { ...HINTS, rows: [{ ...row, whenMissing: [{ ...need, dropped: 'Fetch it.' }] }] })).toBe('Fetch it.');
    expect(delayed(curtain, tools, { ...HINTS, rows: [{ ...row, act: 'wait' }, row] })).toBe(need.dropped);
    expect(delayed(curtain, tools, { ...HINTS, toolRecovery: undefined })).toBe(need.dropped);
  });
});

describe('distance after a missed pickup changes only the displayed advice', () => {
  const drop = (tool: 'machete' | 'lantern', hand: 'main' | 'other') => {
    const at = tool === 'machete' ? 'causeway.vines' : 'boardwalk.curtain';
    const tools = { disc: 'down', machete: 'rides', lantern: 'hand', [tool]: 'down' };
    const palm = { closed: true, holds: null as string | null, pose: { p: [1, 1, 1] as unknown } };
    const thing = { place: 'down', lastHand: hand, pose: { p: [3, 0, 3] as unknown } };
    const walker = { feet: [0, 0, 3] as unknown, table: { at, tools, lies: { [tool]: at } } };
    return { walker, slots: { hands: { hands: { [hand]: palm }, things: { [tool]: thing } } } };
  };
  for (const tool of ['machete', 'lantern'] as const) for (const hand of ['main', 'other'] as const) {
    it(tool + ' in the ' + hand + ' hand: waits, approaches and returns to each grip without another delay', () => {
      const state = drop(tool, hand), original = structuredClone(state);
      const watch = new HintWatch(undefined, 2), wait = HINTS.afterSeconds * tickHz;
      const raw = tool === 'machete' ? 'Cut the vines.' : 'Pick up your lantern.';
      const words = HINTS.toolRecovery![tool]!;
      const approach = 'Open your hand. Move closer to the ' + tool + '.';
      const reader = (kind: 'controller' | 'hand') => ({ pickupKind: (side: string) => side === hand ? kind : undefined });
      expect(watch.shown(state, 0, tickHz)).toBeNull();
      expect(watch.shown(state, wait - 1, tickHz)).toBeNull();
      expect(watch.after(state, wait, tickHz)).toBe(raw);
      expect(watch.shown(state, wait, tickHz)).toBe(approach);
      expect(watch.shown(state, wait + 1, tickHz, true, reader('controller'))).toBe(approach);
      expect(watch.shown(state, wait + 2, tickHz, true, reader('hand'))).toBe(approach);
      expect(state).toEqual(original);
      const palm = state.slots.hands.hands[hand];
      palm.closed = false;
      expect(watch.shown(state, wait + 3, tickHz)).toBe(words.down);
      palm.closed = true;
      expect(watch.shown(state, wait + 4, tickHz)).toBe(approach);
      palm.pose.p = [3, 100, 1];
      expect(watch.shown(state, wait + 5, tickHz)).toBe(words.missedDesktop);
      palm.pose.p = [3, 100, 2];
      expect(watch.shown(state, wait + 6, tickHz, true, reader('hand'))).toBe(words.missedHand);
      palm.pose.p = [3, 0, 0];
      state.walker.feet = [5, -100, 3];
      expect(watch.shown(state, wait + 7, tickHz, true, reader('controller'))).toBe(words.missedController);
      state.walker.feet = [3, 100, 3];
      expect(watch.shown(state, wait + 8, tickHz)).toBe(words.missedDesktop);
      expect(watch.after(state, wait + 9, tickHz)).toBe(raw);
    });
  }

  const words = HINTS.toolRecovery!.machete!;
  const show = (state: unknown, limit?: number, hints = HINTS) => {
    const watch = new HintWatch(hints, limit);
    watch.shown(state, 0, tickHz);
    return watch.shown(state, HINTS.afterSeconds * tickHz, tickHz);
  };
  it('requires all three finite coordinates of all three positions, and a positive finite cutoff', () => {
    const state = drop('machete', 'main');
    for (const limit of [undefined, 0, -1, NaN, Infinity]) expect(show(state, limit)).toBe(words.missedDesktop);
    for (const invalid of [null, undefined, [], [8, 8], [8, 8, 8, 8], [8, NaN, 8], [Infinity, 0, 8],
      [8, 0, '8'], [8, , 8], { 0: 8, 1: 0, 2: 8, length: 3 }]) {
      const a = structuredClone(state), b = structuredClone(state), c = structuredClone(state);
      a.walker.feet = invalid;
      b.slots.hands.hands.main.pose.p = invalid;
      c.slots.hands.things.machete.pose.p = invalid;
      for (const bad of [a, b, c]) expect(show(bad, 2)).toBe(words.missedDesktop);
    }
  });

  it('does not supply a new grip, location, device or sentence and never overrides a tell', () => {
    const state = drop('machete', 'main'), at = state.walker.table.at;
    const watch = new HintWatch(undefined, 2), wait = tickHz * HINTS.afterSeconds;
    watch.shown(state, 0, tickHz);
    expect(watch.shown(state, wait, tickHz, true)).toBe(words.down);
    expect(watch.shown(state, wait + 1, tickHz, true, { pickupKind: () => undefined })).toBe(words.down);
    const custom = (changes: Partial<typeof words>) => ({ ...HINTS, toolRecovery: { machete: { ...words, ...changes } } });
    for (const blank of [' ', undefined]) {
      expect(show(state, 2, custom({ approach: blank }))).toBe(words.missedDesktop);
      expect(show(state, 2, custom({ missedDesktop: blank }))).toBe(words.down);
    }
    expect(show(state, 2, { ...HINTS, tells: [{ tell: 'first', states: [at], words: 'First.', standIn: true }] })).toBe('First.');
    state.slots.hands.hands.main.holds = 'disc';
    expect(show(state, 2)).toBe(words.down);
    state.slots.hands.hands.main.holds = null;
    state.walker.table.lies.machete = 'landing.dock';
    expect(show(state, 2)).toBe(words.down);
  });
});

describe('the still logs on the way out', () => {
  const at = 'escape.logrun';
  const tools = { idol: 'hand' };
  const logrun = { at, dead: true };
  const gate = { closing: 'follows', closedShare: 0 };
  const state = (slots: unknown, where = at) => ({ walker: { table: { at: where, tools } }, slots });
  const gap = 'Squeeze through the gap.';
  const logs = 'Walk beside the logs.';
  const row = HINTS.rows.find(r => r.act === 'squeeze through gap')!;

  for (const headset of [false, true]) {
    it('shows the way around the logs until the last gap without a second wait, headset ' + headset, () => {
      const watch = new HintWatch();
      const wait = HINTS.afterSeconds * tickHz;
      const show = (tick: number, closedShare: number, where = at) =>
        watch.shown(state({ logrun, gate: { ...gate, closedShare } }, where), tick, tickHz, headset);
      expect(row.beforeGap).toEqual({ words: logs, standIn: true });
      expect(logs.split(' ').length).toBeLessThanOrEqual(6);
      expect(show(0, 0)).toBeNull();
      expect(show(wait - 1, 0)).toBeNull();
      expect(show(wait, 0)).toBe(logs);
      expect(show(wait + 1, 0.43)).toBe(logs);
      expect(show(wait + 2, 1 - Number.EPSILON)).toBe(logs);
      expect(watch.after(state({ logrun, gate }), wait + 2, tickHz)).toBe(gap);
      expect(show(wait + 3, 1)).toBe(gap);
      expect(show(wait + 4, 1, 'escape.forecourt')).toBeNull();
      expect(show(wait + 5, 0)).toBeNull();
      expect(show(2 * wait + 5, 0)).toBe(logs);
    });

    it('keeps the owed line without a matching log run and door, headset ' + headset, () => {
      const show = (slots: unknown, hints: Hints = HINTS) => {
        const watch = new HintWatch(hints);
        const s = state(slots);
        watch.shown(s, 0, tickHz, headset);
        return watch.shown(s, HINTS.afterSeconds * tickHz, tickHz, headset);
      };
      expect(show(undefined)).toBe(gap);
      expect(show({ gate })).toBe(gap);
      expect(show({ logrun })).toBe(gap);
      expect(show({ logrun: { ...logrun, at: 'logrun.sill' }, gate })).toBe(gap);
      expect(show({ logrun: { ...logrun, dead: false }, gate })).toBe(gap);
      expect(show({ logrun, gate: { ...gate, closing: 'slams' } })).toBe(gap);
      for (const closedShare of [undefined, null, '0', -1, NaN, Infinity, 1.1]) {
        expect(show({ logrun, gate: { ...gate, closedShare } })).toBe(gap);
      }
      const slots = { logrun, gate };
      const copy = (words: string) => ({ ...HINTS, rows: [{ ...row, beforeGap: { words, standIn: true } }] });
      expect(show(slots, { ...HINTS, rows: [{ ...row, beforeGap: undefined }] })).toBe(gap);
      expect(show(slots, copy(' '))).toBe(gap);
      expect(show(slots, copy('Step aside.'))).toBe('Step aside.');
      expect(show(slots, { ...HINTS, tells: [{ tell: 'first', states: [at], words: 'First.', standIn: true }] })).toBe('First.');
    });
  }
});

describe('a missed two-hand pickup of the dropped stone disc', () => {
  const pick = 'Pick up the stone disc.';
  const desktop = 'Open both hands. Hold C, look down a little, then press F and G.';
  const headset = 'Open both hands. Reach down and grip the disc again.';
  const closer = 'Open both hands. Move closer to the disc.';
  const dropped = (at = 'causeway.open', where = 'causeway.vines') => {
    const palm = () => ({ closed: true, holds: null as string | null, pose: { p: [1, 1, 0] as unknown } });
    return {
      walker: { feet: [0.501, 0, 0] as unknown, table: {
        at, tools: { disc: 'down', machete: 'rides', lantern: 'rides' }, lies: { disc: where },
      } },
      slots: { hands: {
        hands: { main: palm(), other: palm() },
        things: { disc: { place: 'down', pose: { p: [0, 0, 0] as unknown } } },
      } },
    };
  };
  function delayed(state: unknown, distance: number | undefined, xr = false, hints = HINTS) {
    const watch = new HintWatch(hints, distance);
    watch.shown(state, 0, tickHz, xr);
    return watch.shown(state, HINTS.afterSeconds * tickHz, tickHz, xr);
  }

  it('waits for the ordinary pickup at either site, including a drop at the previous vines', () => {
    for (const [at, vines] of [['causeway.open', 'causeway.vines'], ['gate.socket', 'gate.vines']] as const) {
      for (const where of [at, vines]) for (const xr of [false, true]) {
        const state = dropped(at, where), original = structuredClone(state);
        const watch = new HintWatch(HINTS, 2), wait = HINTS.afterSeconds * tickHz;
        const { tools, lies } = state.walker.table;
        expect(watch.shown(state, 0, tickHz, xr)).toBeNull();
        expect(watch.shown(state, wait - 1, tickHz, xr)).toBeNull();
        expect(watch.shown(state, wait, tickHz, xr)).toBe(xr ? headset : desktop);
        expect(watch.after(state, wait, tickHz)).toBe(pick);
        expect(hintLine(HINTS, at, doneByTools(HINTS, at, tools), HINTS.afterSeconds, tools, lies)).toBe(pick);
        expect(state).toEqual(original);
      }
    }
  });

  it('changes with either grip without another wait, and clears when the disc is taken', () => {
    for (const first of ['main', 'other'] as const) {
      const state = dropped('gate.socket', 'gate.vines'), { hands } = state.slots.hands;
      const watch = new HintWatch(HINTS, 2), wait = HINTS.afterSeconds * tickHz;
      const second = first === 'main' ? 'other' : 'main';
      watch.shown(state, 0, tickHz);
      expect(watch.shown(state, wait, tickHz)).toBe(desktop);
      hands[first].closed = false;
      expect(watch.shown(state, wait + 1, tickHz)).toBe(pick);
      hands[second].closed = false;
      expect(watch.shown(state, wait + 2, tickHz)).toBe(pick);
      hands[first].closed = true;
      expect(watch.shown(state, wait + 3, tickHz)).toBe(pick);
      hands[second].closed = true;
      expect(watch.shown(state, wait + 4, tickHz)).toBe(desktop);
      state.walker.table.tools.disc = state.slots.hands.things.disc.place = 'hand';
      hands.main.holds = hands.other.holds = 'disc';
      expect(watch.shown(state, wait + 5, tickHz)).toBeNull();
      expect(watch.shown(state, 2 * wait + 5, tickHz)).toBe('Release the disc in the socket.');
    }
  });

  it('requires proof of two empty hands and a dropped disc in both records', () => {
    const state = dropped(), slot = state.slots.hands;
    const show = (hands: unknown) => delayed({ ...state, slots: { hands } }, 2);
    for (const hand of ['main', 'other']) {
      for (const palm of [undefined, { closed: true }, { ...slot.hands.main, holds: 'machete' }]) {
        expect(show({ ...slot, hands: { ...slot.hands, [hand]: palm } })).toBe(pick);
      }
      for (const prop of [{ journal: { hand } }, { spanner: { hand } }, { stones: { stones: [{ is: 'held', hand }] } }]) {
        expect(show({ ...slot, ...prop })).toBe(pick);
      }
    }
    for (const bad of [undefined, {}, { ...slot, things: {} }, { ...slot, spanner: {} }, { ...slot, stones: {} },
      { ...slot, things: { ...slot.things, rope: { place: 'hand' } } }]) expect(show(bad)).toBe(pick);
    slot.things.disc.place = 'found';
    expect(show(slot)).toBe(pick);
    slot.things.disc.place = 'down';
    Object.assign(state.walker.table.tools, { rope: 'hand' });
    expect(show(slot)).toBe(pick);
  });

  it('needs all three ground distances strictly beyond the reading limit for either display', () => {
    for (const xr of [false, true]) {
      const state = dropped('gate.socket', 'gate.vines'), { hands } = state.slots.hands;
      state.walker.feet = [2.475, 0, 0];
      hands.main.pose.p = [0, 1, 2.01];
      hands.other.pose.p = [-2.01, 1, 0];
      expect(delayed(state, 2, xr)).toBe(closer);
      for (const hand of [hands.main, hands.other]) {
        hand.pose.p = [0, 100, 2];
        expect(delayed(state, 2, xr)).toBe(xr ? headset : desktop);
        hand.pose.p = [0, 1, 2.01];
      }
      state.walker.feet = [2, -100, 0];
      expect(delayed(state, 2, xr)).toBe(xr ? headset : desktop);
    }
  });

  it('does not infer near from missing or nonfinite evidence', () => {
    for (const limit of [undefined, NaN, Infinity, 0, -1]) expect(delayed(dropped(), limit)).toBe(pick);
    for (const bad of [undefined, null, [1, 1], [1, Infinity, 1], [NaN, 1, 0], [1, 1, '0'], [1, 1, 1, 1]]) {
      const a = dropped(), b = dropped(), c = dropped(), d = dropped();
      a.walker.feet = bad;
      b.slots.hands.hands.main.pose.p = bad;
      c.slots.hands.hands.other.pose.p = bad;
      d.slots.hands.things.disc.pose.p = bad;
      for (const state of [a, b, c, d]) expect(delayed(state, 2)).toBe(pick);
    }
  });

  it('keeps location and tell priority and falls back when advice is unavailable', () => {
    expect(delayed(dropped('gate.socket', 'causeway.vines'), 2)).toBe('The disc lies on the causeway.');
    expect(delayed(dropped('causeway.open', 'unknown'), 2)).toBeNull();
    const row = HINTS.rows.find(r => r.act === 'pick up disc')!;
    const advice = row.pickupRecovery!;
    expect(advice.standIn).toBe(true);
    const blank = { ...advice, desktop: ' ', headset: '', approach: ' ' };
    for (const pickupRecovery of [undefined, blank]) {
      const hints = { ...HINTS, rows: [{ ...row, pickupRecovery }] };
      for (const xr of [false, true]) for (const distance of [2, 0.25]) {
        expect(delayed(dropped(), distance, xr, hints)).toBe(pick);
      }
    }
    const tells = [{ tell: 'first', states: ['causeway.open'], words: 'First.', standIn: true }];
    expect(delayed(dropped(), 2, false, { ...HINTS, tells })).toBe('First.');
  });
});

describe('lining up a dropped disc while already crouching', () => {
  const low = 'Hold C. Step until the disc is between your hands. Open both, then press F and G.';
  const stand = 'Open both hands. Hold C, look down a little, then press F and G.';
  const xr = 'Open both hands. Reach down and grip the disc again.';
  const pick = 'Pick up the stone disc.';
  const sites = [['causeway.open', 'causeway.vines'], ['gate.socket', 'gate.vines']] as const;
  function miss(at = 'gate.socket', where = 'gate.vines', floor = 0) {
    const palm = () => ({ closed: true, holds: null as string | null, pose: { p: [1, floor, 0] } });
    const feet = [0.5, floor, 0];
    return {
      walker: { feet, table: { at, tools: { disc: 'down', machete: 'rides', lantern: 'rides' }, lies: { disc: where } } },
      slots: { hands: {
        body: { feet, eyesUpM: floor + 0.6 - floor },
        hands: { main: palm(), other: palm() },
        things: { disc: { place: 'down', pose: { p: [0, floor, 0] } } },
      } },
    };
  }
  function show(state: unknown, height?: number, hints = HINTS, distance = 2, headset = false) {
    const watch = new HintWatch(hints, distance, height);
    watch.shown(state, 0, tickHz, headset);
    return watch.shown(state, HINTS.afterSeconds * tickHz, tickHz, headset);
  }

  it('waits through the previous tick at both sites and never names desktop keys in a headset', () => {
    for (const [at, vines] of sites) for (const where of [at, vines]) for (const headset of [false, true]) {
      const state = miss(at, where), before = structuredClone(state);
      const watch = new HintWatch(HINTS, 2, 0.6), wait = HINTS.afterSeconds * tickHz;
      expect(watch.shown(state, 0, tickHz, headset)).toBeNull();
      expect(watch.shown(state, wait - 1, tickHz, headset)).toBeNull();
      expect(watch.shown(state, wait, tickHz, headset)).toBe(headset ? xr : low);
      expect(watch.after(state, wait, tickHz)).toBe(pick);
      expect(state).toEqual(before);
    }
  });

  it('follows current posture, either hand opening and a successful pickup without storing the miss', () => {
    for (const name of ['main', 'other'] as const) {
      const state = miss(), slot = state.slots.hands;
      const watch = new HintWatch(HINTS, 2, 0.6), wait = HINTS.afterSeconds * tickHz;
      slot.body.eyesUpM = 1.65;
      watch.shown(state, 0, tickHz);
      expect(watch.shown(state, wait, tickHz)).toBe(stand);
      slot.body.eyesUpM = 0.6;
      expect(watch.shown(state, wait + 1, tickHz)).toBe(low);
      slot.hands[name].closed = false;
      expect(watch.shown(state, wait + 2, tickHz)).toBe(pick);
      slot.hands[name].closed = true;
      expect(watch.shown(state, wait + 3, tickHz)).toBe(low);
      slot.hands.main.holds = slot.hands.other.holds = 'disc';
      state.walker.table.tools.disc = slot.things.disc.place = 'hand';
      expect(watch.shown(state, wait + 4, tickHz)).toBeNull();
      expect(watch.shown(state, 2 * wait + 4, tickHz)).toBe('Release the disc in the socket.');
    }
  });

  it('uses the supplied height and allows only the round trip through the floor', () => {
    for (const floor of [-2.8, 0, 4.25]) for (const height of [0.6, 0.73]) {
      const state = miss('causeway.open', 'causeway.vines', floor);
      state.slots.hands.body.eyesUpM = floor + height - floor;
      expect(show(state, height)).toBe(low);
      for (const delta of [-1e-9, 1e-9]) {
        state.slots.hands.body.eyesUpM = height + delta;
        expect(show(state, height)).toBe(stand);
      }
    }
  });

  it('requires finite positive evidence on both sides and never guesses from a missing body', () => {
    const state = miss(), slot = state.slots.hands;
    const withBody = (body: unknown) => ({ ...state, slots: { hands: { ...slot, body } } });
    expect(show(withBody(undefined), 0.6)).toBe(stand);
    for (const bad of [undefined, NaN, Infinity, 0, -1]) {
      expect(show(state, bad)).toBe(stand);
      expect(show(withBody({ eyesUpM: bad }), bad)).toBe(stand);
      expect(show(withBody({ eyesUpM: bad }), 0.6)).toBe(stand);
    }
    expect(show(withBody({ eyesUpM: '0.6' }), 0.6)).toBe(stand);
  });

  it('leaves far, wrong-place, invalid distance, occupied and incomplete poses alone', () => {
    for (const [at, vines] of sites) for (const headset of [true, false]) {
      const state = miss(at, vines);
      expect(show(state, 0.6, HINTS, 0.25, headset)).toBe('Open both hands. Move closer to the disc.');
      expect(show(state, 0.6, HINTS, NaN, headset)).toBe(pick);
      state.slots.hands.hands.other.holds = 'machete';
      expect(show(state, 0.6, HINTS, 2, headset)).toBe(pick);
      state.slots.hands.hands.other.holds = null;
      state.slots.hands.hands.main.pose.p = [0, NaN, 1];
      expect(show(state, 0.6, HINTS, 2, headset)).toBe(pick);
    }
    expect(show(miss('gate.socket', 'causeway.vines'), 0.6)).toBe('The disc lies on the causeway.');
  });

  it('keeps the existing answer when the optional stand-in is unavailable and preserves tell priority', () => {
    const row = HINTS.rows.find(r => r.act === 'pick up disc')!;
    const advice = row.pickupRecovery!;
    expect(advice.standIn).toBe(true);
    for (const loweredDesktop of [undefined, '', '  ', 'Line up.']) {
      const pickupRecovery = { ...advice, loweredDesktop };
      const hints = { ...HINTS, rows: [{ ...row, pickupRecovery }] };
      expect(show(miss(), 0.6, hints)).toBe(loweredDesktop?.trim() || stand);
    }
    const tells = [{ tell: 'first', states: ['gate.socket'], words: 'First.', standIn: true }];
    expect(show(miss(), 0.6, { ...HINTS, tells })).toBe('First.');
  });
});
