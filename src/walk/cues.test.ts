// The sound list read against the walk's table (the manager's call of Dec 2, 2026, 10:03 PM MT, and the lead's note of 10:20 PM MT):
// every cue of the list is named by a row that sets it off or stands on the list of cues with no event, never both,
// and every cue the table names is in the list. The ids are read here from the list's own file, never from a copy.
// Each proof is shown failing on a copy of the table broken in the way it guards against.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { allActs, allBeats, allMechanisms, buildWalkTable, outlineOf, timesOf, wetStatesOf, type ConfigTimes } from './table.ts';
import { SUBJECT_FILE, openPoints } from './copy.ts';
import { cuesNamed, proveCuesHaveRows, proveFreeActsStay, proveTimesOnRows } from './proofs.ts';
import { HAND_VERBS, play, startWalk, step } from './step.ts';
import type { WalkSources } from './sources.ts';
import type { ActRow, WalkTable } from './types.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// The hook of this file does not fail by the machine's time alone (./testworld.ts): it reads the sources and builds the table.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const ROOT = resolve(__dirname, '..', '..');
let src: WalkSources;
let table: WalkTable;
let seed: number;
/** The ids and the names of the sound list, from its file as the config names it. */
let ids: string[];
let nameOf: Map<string, string>;
/** What the list says of each cue, by its id. */
let saidOf: Map<string, string>;

beforeAll(() => {
  src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  seed = src.config.seed;
  const file = JSON.parse(readFileSync(resolve(ROOT, src.config.elevenlabs.list.file), 'utf8')) as { cues: { id: string; name: string; description: string }[] };
  ids = file.cues.map((c) => c.id);
  nameOf = new Map(file.cues.map((c) => [c.name, c.id]));
  saidOf = new Map(file.cues.map((c) => [c.id, c.description]));
});

function broken(change: (t: WalkTable) => void): WalkTable {
  const t = structuredClone(table);
  change(t);
  return t;
}
/** The id that the file gives the cue of a name. The names are the list's own; the test fails where one is gone. */
const cue = (name: string): string => { const id = nameOf.get(name); if (id === undefined) throw new Error(`the sound list has no cue named "${name}".`); return id; };
/** Takes a cue off every row of a table. */
function takeOff(t: WalkTable, id: string): void {
  const not = (c: string) => c !== id;
  t.start.cues = t.start.cues.filter(not);
  for (const a of t.areas) {
    for (const r of [...a.acts, ...a.mechanisms, ...a.messages, ...a.beats]) if (r.cues) r.cues = r.cues.filter(not);
    for (const s of a.setBacks) s.cues = s.cues.filter(not);
  }
  for (const r of [...t.free, ...t.handRows]) { r.cues = r.cues.filter(not); if (r.meets) r.meets = r.meets.filter((m) => m.cue !== id); }
  t.beds = t.beds.filter((b) => b.cue !== id);
}
/** An id that is not in the file, made from the file's own ids. */
const noSuchId = () => `${ids[0]}${ids[ids.length - 1]}`;
const mechanismsNaming = (id: string) => allMechanisms(table).filter((m) => (m.cues ?? []).includes(id));
const actsNaming = (id: string) => allActs(table).filter((r) => (r.cues ?? []).includes(id));

describe('the sound list against the state table', () => {
  it('each cue of the list is named by a row or stands on the list of cues with no event, never both, and every cue the table names is in the file', () => {
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain(noSuchId());
    expect(proveCuesHaveRows(table, ids)).toEqual([]);
    const named = cuesNamed(table);
    expect(named.size + table.noEvent.length).toBe(ids.length);
    for (const n of table.noEvent) expect(n.why.trim(), n.cue).not.toBe('');

    // Broken: a cue taken off its row. Every cue that a row names is tried, each in its turn.
    for (const id of named.keys()) {
      expect(proveCuesHaveRows(broken((t) => takeOff(t, id)), ids), id).toEqual([`the cue \`${id}\` is named by no row and is not on the list of cues with no event`]);
    }
    // Broken: a cue that is in both, the one way and the other.
    const both = [...named.keys()][0];
    expect(proveCuesHaveRows(broken((t) => { t.noEvent.push({ cue: both, why: 'a bed' }); }), ids).join('\n')).toContain(`the cue \`${both}\` is on the list of cues with no event and is named by`);
    const silent = table.noEvent[0].cue;
    expect(proveCuesHaveRows(broken((t) => { allActs(t)[0].cues = [silent]; }), ids).join('\n')).toContain(`the cue \`${silent}\` is on the list of cues with no event and is named by`);
    // Broken: an id that is not in the file, on a row and on the list.
    expect(proveCuesHaveRows(broken((t) => { allActs(t)[0].cues = [noSuchId()]; }), ids).join('\n')).toContain(`the cue \`${noSuchId()}\`, named by the act \`${allActs(table)[0].id}\`, is not in the sound list`);
    expect(proveCuesHaveRows(broken((t) => { t.noEvent.push({ cue: noSuchId(), why: 'a bed' }); }), ids).join('\n')).toContain('on the list of cues with no event is not in the sound list');
    // Broken the other way round: the file gains a cue that no row names.
    expect(proveCuesHaveRows(table, [...ids, noSuchId()])).toEqual([`the cue \`${noSuchId()}\` is named by no row and is not on the list of cues with no event`]);
    // Broken: a cue that stands twice on the list, and one with no reason.
    expect(proveCuesHaveRows(broken((t) => { t.noEvent.push({ ...t.noEvent[0] }); }), ids).join('\n')).toContain('stands 2 times');
    expect(proveCuesHaveRows(broken((t) => { t.noEvent[0].why = ' '; }), ids).join('\n')).toContain('has no reason');
  });

  it('a bed that an event starts and ends names the row that starts it and the row that ends it, and is not on the list of cues with no event', () => {
    const acts = new Map(allActs(table).map((r) => [r.id, r]));
    expect(table.beds.length).toBeGreaterThan(0);
    for (const b of table.beds) {
      expect(acts.has(b.starts), b.cue).toBe(true);
      for (const e of b.ends) expect(acts.has(e), b.cue).toBe(true);
      expect(table.noEvent.some((n) => n.cue === b.cue), b.cue).toBe(false);
    }
    // Broken: a bed that names a row the table does not have.
    expect(proveCuesHaveRows(broken((t) => { t.beds[0].ends = [`${t.beds[0].starts}:${t.beds[0].starts}`]; }), ids).join('\n')).toContain('which is no act of the table');
    // The bed under the water starts at the duck and ends at the rise, with no catch held or with one.
    const under = table.beds.find((b) => b.cue === cue('Under the water'))!;
    expect(acts.get(under.starts)!.verb).toBe('duck');
    expect(under.ends.length).toBeGreaterThan(0);
    for (const e of under.ends) expect(acts.get(e)!.head).toBe('up');
    // The two cues of the head are on no act of the room: the walk gives them itself, at every water and in every state (./steps.ts).
    for (const name of ['Head goes under', 'Head comes up']) {
      expect(allActs(table).filter((r) => (r.cues ?? []).includes(cue(name))), name).toEqual([]);
      expect(table.free.filter((f) => f.cues.includes(cue(name))).map((f) => f.holds), name).toEqual(['every state']);
    }
    // One bed runs to the end of the walk: it starts at the act that leads to the last state.
    const last = table.beds.filter((b) => b.ends.length === 0);
    expect(last.map((b) => acts.get(b.starts)!.to)).toEqual([table.last]);
    // Where a bed of the escape starts and ends is a reading: each is marked as one in the data, and the copy names the mark among the open points.
    const lastArea = table.areas[table.areas.length - 1];
    const escape = table.beds.filter((b) => [b.starts, ...b.ends].some((id) => lastArea.acts.some((r) => r.id === id)));
    expect(escape.length).toBeGreaterThan(0);
    const points = openPoints(table, readFileSync(resolve(ROOT, SUBJECT_FILE), 'utf8')).join('\n');
    for (const b of escape) {
      expect(b.open?.ruled, b.cue).toBe(false);
      expect(points, b.cue).toContain(b.open!.reading);
    }
  });

  it('the one beat that names both cues of the alligator at the crossing is marked as a reading', () => {
    const two = [cue('Alligator breathes out'), cue('Alligator bellow')];
    const both = allBeats(table).filter((b) => two.every((id) => (b.cues ?? []).includes(id)));
    expect(both.length).toBe(1);
    expect(both[0].open?.ruled).toBe(false);
    for (const id of two) expect(both[0].open!.reading).toContain(id);
  });

  it('the start of the walk, and no act, sets off the cue of the boat coming in', () => {
    expect(table.start.cues.length).toBeGreaterThan(0);
    expect(table.start.what).not.toBe('');
    for (const c of table.start.cues) expect(actsNaming(c), c).toEqual([]);
  });
});

describe('the acts that change no state', () => {
  it('such an act leaves the state as it was', () => {
    expect(table.free.length).toBeGreaterThan(0);
    expect(proveFreeActsStay(table, seed)).toEqual([]);
    // By the step itself, at the start of the walk and at its end: the walker is handed back as he was, with the cues.
    const end = play(table, startWalk(table, seed).walker, outlineOf(table, true)).walker;
    expect(end.at).toBe(table.last);
    for (const walker of [startWalk(table, seed).walker, end]) {
      for (const f of table.free.filter((x) => x.holds === 'every state' && !x.needs)) {
        const out = step(table, walker, { verb: f.verb, ...(f.thing === undefined ? {} : { thing: f.thing }) });
        expect(out.ok, f.id).toBe(true);
        expect(out.walker, f.id).toEqual(walker);
        expect(out.events, f.id).toEqual([{ kind: 'free', id: f.id, cues: [...f.cues, ...(f.meets ?? []).map((m) => m.cue)] }]);
        for (const c of [...f.cues, ...(f.meets ?? []).map((m) => m.cue)]) expect(ids, f.id).toContain(c);
      }
    }
    // An act that asks for a thing in a hand is refused without it, and the walker stays as he was.
    const asks = table.free.find((f) => (f.needs?.inHand ?? []).length > 0)!;
    const start = startWalk(table, seed).walker;
    const refused = step(table, start, { verb: asks.verb, thing: asks.thing });
    expect(refused.ok).toBe(false);
    expect(refused.walker).toEqual(start);
    // An act that holds in some states only is no act elsewhere.
    const some = table.free.find((f) => f.holds !== 'every state' && !f.holds.includes(table.first))!;
    expect(step(table, start, { verb: some.verb, thing: some.thing }).ok).toBe(false);

    // Broken: a table where one of them moves the walker on. A row of the state with the same words leads to the next state.
    const on = allActs(table).find((r) => r.from === table.first && r.by === 'walker')!;
    const hands = HAND_VERBS as readonly string[];
    for (const free of [table.free.find((f) => f.holds === 'every state' && !f.needs && !hands.includes(f.verb))!, table.free.find((f) => f.holds === 'every state' && hands.includes(f.verb))!]) {
      const moved: ActRow = { ...on, id: `${table.first}:${free.verb}${free.thing === undefined ? '' : `:${free.thing}`}`, verb: free.verb };
      if (free.thing === undefined) delete moved.thing; else moved.thing = free.thing;
      const faults = proveFreeActsStay(broken((t) => { t.areas[0].acts.push(moved); }), seed).join('\n');
      expect(faults, free.id).toContain(`\`${free.id}\` changes no state, and \`${moved.id}\` has the same words in \`${table.first}\` and leads to \`${on.to}\``);
      // Where the step comes to the row of the state first, the walker is moved on by it.
      if (!hands.includes(free.verb)) expect(faults, free.id).toContain(`\`${free.id}\` done in \`${table.first}\` moves the walker on: it is the row \`${moved.id}\` there, and leads to \`${on.to}\``);
    }
    // Broken: an act of the kind that holds in a state the table does not have.
    expect(proveFreeActsStay(broken((t) => { t.free[0].holds = [`${table.first}.${table.first}`]; }), seed).join('\n')).toContain('which is no state');
  });

  it('the hand inputs name their cues, a thing each, and every state that stands in water has the hand through water', () => {
    const tools = new Set(table.tools.map((t) => t.id));
    for (const h of table.handRows) {
      expect(HAND_VERBS as readonly string[], `${h.verb} ${h.thing}`).toContain(h.verb);
      expect(tools.has(h.thing), `${h.verb} ${h.thing}`).toBe(true);
      expect(h.cues.length + (h.meets ?? []).length, `${h.verb} ${h.thing}`).toBeGreaterThan(0);
    }
    // Set down and let go: every thing the walker carries names what it sounds like.
    for (const verb of ['set down', 'lose']) for (const t of tools) expect(table.handRows.some((h) => h.verb === verb && h.thing === t), `${verb} ${t}`).toBe(true);
    const water = table.free.find((f) => f.cues.includes(cue('Hand through water')))!;
    // The list of the states that stand in water is the areas' own, by the builder run on the sources (the lead's rulings HR-4 and HR-6 of Dec 14, 2026): a list, not every state.
    const wet: readonly string[] = wetStatesOf(src);
    expect(wet.length).toBeGreaterThan(0);
    expect(new Set(wet).size).toBeLessThan(table.areas.flatMap((a) => a.states).length);
    // And every one of them has the hand through water: its row holds there (it holds in every state, the ruling HR-3 of the same day).
    for (const s of wet) expect(water.holds === 'every state' || water.holds.includes(s), s).toBe(true);
  });
});

describe('the rows the cue check asked for', () => {
  it('the pull of the ring under the surface leaves the walker under the water, and the rise stands on the outline before the first ring of the wall', () => {
    const right = allActs(table).filter((r) => r.turn === 'right');
    const first = right.find((r) => !right.some((x) => x.to === r.from) && (r.cues ?? []).includes(cue('Ring pulled under water')))!;
    expect(first).toBeDefined();
    const rise = allActs(table).find((r) => r.from === first.to && r.head === 'up')!;
    expect(rise).toBeDefined();
    const second = right.find((r) => r.from === rise.to)!;
    expect(second).toBeDefined();
    expect(second.cues).toContain(cue('Ring pulled'));
    // On the outline: the pull, then the rise, then the first ring of the wall.
    const outline = outlineOf(table, true);
    const start = startWalk(table, seed).walker;
    const rows: string[] = [];
    let w = start;
    for (const input of outline) { const out = step(table, w, input); expect(out.ok, JSON.stringify(input)).toBe(true); rows.push(out.act ?? ''); w = out.walker; }
    const at = rows.indexOf(first.id);
    expect(at).toBeGreaterThan(-1);
    expect(rows.slice(at, at + 3)).toEqual([first.id, rise.id, second.id]);
  });

  it('a hand is free at every pull of a ring on the outline: the light is stowed before the first, and the blade and the light are not both in the hands', () => {
    const pulls = new Set(allActs(table).filter((r) => r.turn === 'right').map((r) => r.id));
    /** The things in the hands at each pull of a ring in its turn, along an outline. */
    const handsAtPulls = (t: WalkTable): string[][] => {
      const out: string[][] = [];
      let w = startWalk(t, seed).walker;
      for (const input of outlineOf(t, true)) {
        const stepped = step(t, w, input);
        expect(stepped.ok, JSON.stringify(input)).toBe(true);
        // The hands as they are when the pull is asked for: before the act.
        if (stepped.act !== undefined && pulls.has(stepped.act)) out.push(Object.keys(w.tools).filter((tool) => w.tools[tool] === 'hand'));
        w = stepped.walker;
      }
      return out;
    };
    const held = handsAtPulls(table);
    expect(held.length).toBe(pulls.size);
    for (const hands of held) expect(hands.length, hands.join(', ')).toBeLessThan(2);
    // The stow stands on the outline of the rings' own area, before its first pull.
    const area = table.areas.find((a) => a.acts.some((r) => pulls.has(r.id)))!;
    const stow = area.outline.findIndex((i) => (HAND_VERBS as readonly string[]).includes(i.verb) && i.thing !== undefined && table.handRows.some((h) => h.verb === i.verb && h.thing === i.thing));
    const first = area.outline.findIndex((i) => area.acts.some((r) => pulls.has(r.id) && r.verb === i.verb && r.thing === i.thing));
    expect(stow).toBeGreaterThan(-1);
    expect(stow).toBeLessThan(first);
    // A broken copy: with the stow off the outline both hands are full at the first pull.
    const full = handsAtPulls(broken((t) => { t.areas.find((a) => a.area === area.area)!.outline.splice(stow, 1); }));
    expect(full[0].length).toBe(2);
  });

  it('each part of the collapse has a row where it happens, in the order of the kit, set off by the act that brings the walker there', () => {
    const outline = outlineOf(table, true);
    const rows: string[] = [];
    let w = startWalk(table, seed).walker;
    for (const input of outline) { const out = step(table, w, input); rows.push(out.act ?? ''); w = out.walker; }
    const at = (name: string) => {
      const ms = mechanismsNaming(cue(name));
      expect(ms.length, name).toBe(1);
      expect(ms[0].setOffBy.length, name).toBe(1);
      return rows.indexOf(ms[0].setOffBy[0]);
    };
    const flood = rows.indexOf(actsNaming(cue('Idol lifted free'))[0].id);
    expect(flood).toBeGreaterThan(-1);
    const order = ['Roof breaks open', 'The temple sinks', 'Giant air bubbles break the surface', 'The wave'].map(at);
    expect(order[0]).toBeGreaterThan(flood);
    for (let i = 1; i < order.length; i += 1) expect(order[i], String(i)).toBeGreaterThan(order[i - 1]);
    // The wave (addendum 009, rule 8): born as the boat leaves, at the boat, and past it. One act, the boarding, sets
    // the three off; they come after it, so each row is marked and they stand in the table in the order they happen.
    const wave = ['The wave', 'Wave reaches the boat', 'Last bubbles'];
    for (const name of wave) expect(at(name), name).toBe(order[3]);
    const all = allMechanisms(table);
    const places = wave.map((name) => all.indexOf(mechanismsNaming(cue(name))[0]));
    for (let i = 1; i < places.length; i += 1) expect(places[i], wave[i]).toBeGreaterThan(places[i - 1]);
    for (const name of wave) expect(mechanismsNaming(cue(name))[0].cuesLater, name).toBe(true);
    for (const name of ['Roof breaks open', 'The temple sinks', 'Giant air bubbles break the surface']) expect(mechanismsNaming(cue(name))[0].cuesLater, name).toBeUndefined();
    // The wave reaches the boat beside the alligators that scatter from it, and the act that ends the walk sets off no part of the wave.
    const scatter = allBeats(table).find((b) => (b.cues ?? []).includes(cue('Alligators thrash away')))!;
    const boat = allActs(table).find((r) => r.id === rows[order[3]])!;
    expect('state' in scatter.on ? scatter.on.state : '').toBe(boat.to);
    const last = allActs(table).find((r) => r.to === table.last && rows.includes(r.id))!;
    expect(rows.indexOf(last.id)).toBeGreaterThan(order[3]);
    expect(all.filter((m) => m.setOffBy.includes(last.id) && wave.some((name) => (m.cues ?? []).includes(cue(name))))).toEqual([]);
    // Fails on a broken copy: the order as it stood before, with the wave at the run to the flight and the last bubbles at the last act.
    expect(at('The wave')).not.toBe(at('Giant air bubbles break the surface'));
    expect(at('Last bubbles')).not.toBe(rows.indexOf(last.id));
  });

  it('the far door sinks when the last catch holds, the disc is lifted out of the shallows only, and one bat has its beat', () => {
    const right = allActs(table).filter((r) => r.turn === 'right');
    // The last pull in its turn: no pull, right or wrong, starts where it leads.
    const lastPull = right.find((r) => !allActs(table).some((x) => x.turn !== undefined && x.from === r.to))!;
    const door = mechanismsNaming(cue('Far door opens'));
    expect(door.map((m) => m.setOffBy)).toEqual([[lastPull.id]]);
    expect(door[0].changes).toContain('sinks');
    expect(door[0].open?.ruled).toBe(true);
    // The cue of the disc leaving the mud: only on an act that takes the disc, in a state that stands in water.
    const disc = table.tools.find((t) => t.hands === table.numbers.hands)!;
    const lifted = actsNaming(cue('Stone disc lifted out of the shallows'));
    const wet = wetStatesOf(src);
    expect(lifted.length).toBeGreaterThan(0);
    for (const r of lifted) { expect(r.gives, r.id).toBe(disc.id); expect(wet, r.id).toContain(r.from); }
    expect(lifted.some((r) => r.from === disc.foundIn)).toBe(true);
    // One bat now and then: a beat names its cue, and the cue is not on the list of cues with no event.
    expect(allBeats(table).some((b) => (b.cues ?? []).includes(cue('One bat passes')))).toBe(true);
    // One cut, one log: the rope, the log and its spikes go with the same rows.
    const drop = mechanismsNaming(cue('Rope snaps'));
    expect(drop.length).toBe(1);
    expect(drop[0].cues).toEqual(expect.arrayContaining([cue('Log crashes down'), cue('Spikes scrape stone')]));
    // The disc's turn has a length: the fit is one row, and the turn names the grinding, the lock and the door, in the order of the list.
    const fit = mechanismsNaming(cue('Disc set into the socket'));
    const turn = mechanismsNaming(cue('Disc turning'));
    expect(fit.length).toBe(1);
    expect(turn.length).toBe(1);
    expect(fit[0].setOffBy).not.toEqual(turn[0].setOffBy);
    expect(turn[0].cues).toEqual([...turn[0].cues!].sort());
    expect(turn[0].cues).toContain(cue('Disc locks'));
    expect(turn[0].open?.ruled).toBe(false);
  });
});

describe('the table in line with the list as kit/addenda/006 has it (rules 10 to 12)', () => {
  /** The inputs of the hands that name a cue, as `verb thing`, in order. */
  const handsNaming = (id: string) => table.handRows.filter((r) => r.cues.includes(id) || (r.meets ?? []).some((m) => m.cue === id)).map((r) => `${r.verb} ${r.thing}`).sort();
  const freeNaming = (id: string) => table.free.filter((r) => r.cues.includes(id) || (r.meets ?? []).some((m) => m.cue === id));
  const thingOf = (name: string) => table.handRows.find((r) => r.cues.includes(cue(name)) || (r.meets ?? []).some((m) => m.cue === cue(name)))!.thing;
  const onList = (name: string) => table.noEvent.some((n) => n.cue === cue(name));
  const down = (...things: string[]) => things.flatMap((t) => [`lose ${t}`, `set down ${t}`]).sort();

  it('each of the six new cues has its row at the act its words name', () => {
    const [machete, lantern, disc, idol] = [thingOf('Machete picked up'), thingOf('Lantern unclipped'), thingOf('Stone disc knocks'), thingOf('Idol set down or dropped on stone')];
    expect(new Set([machete, lantern, disc, idol]).size).toBe(table.tools.length);
    expect(handsNaming(cue('Lantern set down or dropped into water'))).toEqual(down(lantern));
    expect(handsNaming(cue('Tool set down or dropped in mud and shallows'))).toEqual(down(machete, lantern));
    expect(handsNaming(cue('Heavy stone thing dropped into water'))).toEqual(down(disc, idol));
    expect(handsNaming(cue('Stone disc or idol picked up again'))).toEqual([`pick up ${disc}`, `pick up ${idol}`].sort());
    expect(handsNaming(cue('Something lands in reeds or leaf litter'))).toEqual(down(machete, lantern));
    expect(freeNaming(cue('Something lands in reeds or leaf litter')).map((r) => r.verb)).toEqual(['throw']);
    // The disc comes to rest: an act that changes no state, in the one state in which the disc is turned, and nowhere else.
    const rest = freeNaming(cue('Disc comes to rest'));
    expect(rest.length).toBe(1);
    const turned = allActs(table).filter((r) => (r.cues ?? []).includes(cue('Disc turning')) || mechanismsNaming(cue('Disc turning')).some((m) => m.setOffBy.includes(r.id)));
    expect(turned.length).toBe(1);
    expect(rest[0].holds).toEqual([turned[0].from]);
    expect(rest[0].thing).toBe(disc);
    for (const name of ['Lantern set down or dropped into water', 'Tool set down or dropped in mud and shallows', 'Heavy stone thing dropped into water', 'Stone disc or idol picked up again', 'Something lands in reeds or leaf litter', 'Disc comes to rest']) expect(onList(name), name).toBe(false);
  });

  it('the swarm at the lantern, the moth at its glass and the spider standing off each have an event, and are off the list of cues with no event', () => {
    const lantern = thingOf('Lantern unclipped');
    for (const name of ['Insects at the lantern', 'Moth taps the lantern glass']) {
      expect(handsNaming(cue(name)), name).toEqual([`hold ${lantern}`]);
      expect(onList(name), name).toBe(false);
    }
    // The spider stands off after its strike: a beat of its own, on the config's own line of `does` for it, set off by
    // the act that sets off the strike, right after that line.
    const beats = allBeats(table).filter((b) => (b.cues ?? []).includes(cue('Spider at rest')));
    expect(beats.length).toBe(1);
    expect(beats[0].cues).toEqual([cue('Spider at rest')]);
    expect(Object.keys(table.numbers.hitsToFall)).toContain(beats[0].creature);
    const strike = allBeats(table).filter((b) => (b.cues ?? []).includes(cue('Spider strikes')));
    expect(strike.length).toBe(1);
    expect(strike[0].cues).toEqual([cue('Spider strikes')]);
    expect(beats[0].on).toEqual(strike[0].on);
    expect(beats[0].does).toBe(strike[0].does + 1);
    const does = (src.config.creatures[beats[0].creature] as { does: string[] }).does;
    expect(beats[0].words).toBe(does[beats[0].does]);
    expect(onList('Spider at rest')).toBe(false);
  });

  it('the three times of the config stand each on its one row, with the config\'s number: the swarm, the tap and the stand-off', () => {
    const times = timesOf(src.config);
    const lantern = thingOf('Lantern unclipped');
    // The config gives the three, and the rows carry them: read here from the config's own keys, by the thing and the creature.
    expect(times.within).toEqual([{ thing: lantern, seconds: src.config.hands.items[lantern].swarmGatherSeconds }]);
    expect(times.leastGap).toEqual([{ thing: lantern, seconds: src.config.hands.items[lantern].mothTapLeastGapSeconds }]);
    const standsOff = allBeats(table).find((b) => (b.cues ?? []).includes(cue('Spider at rest')))!;
    expect(times.lasts).toEqual([{ creature: standsOff.creature, seconds: (src.config.creatures[standsOff.creature] as { standOffSeconds: number }).standOffSeconds }]);
    for (const t of [...times.within, ...times.leastGap, ...times.lasts]) expect(t.seconds).toBeGreaterThan(0);
    const meets = table.handRows.find((h) => h.verb === 'hold' && h.thing === lantern)!.meets!;
    expect(meets.find((m) => m.cue === cue('Insects at the lantern'))).toMatchObject({ withinSeconds: times.within[0].seconds });
    expect(meets.find((m) => m.cue === cue('Moth taps the lantern glass'))).toMatchObject({ leastGapSeconds: times.leastGap[0].seconds });
    expect(standsOff.lastsSeconds).toBe(times.lasts[0].seconds);
    // The words of the row say the config's numbers, and no round words stand in their place.
    const words = table.handRows.find((h) => h.verb === 'hold' && h.thing === lantern)!.what;
    expect(words).toContain(`within ${times.within[0].seconds} seconds`);
    expect(words).toContain(`once in ${times.leastGap[0].seconds} seconds`);
    expect(/a few seconds|half a minute/.test(words)).toBe(false);
    expect(proveTimesOnRows(table, times)).toEqual([]);

    // Broken tables: a time gone from its row, another number, a time on a second row, a time the config does not give, a beat with no cue.
    const holdOf = (t: WalkTable) => t.handRows.find((h) => h.verb === 'hold' && h.thing === lantern)!;
    const beatOf = (t: WalkTable) => allBeats(t).find((b) => b.lastsSeconds !== undefined)!;
    const fails = (change: (t: WalkTable) => void, with_: ConfigTimes = times): string => proveTimesOnRows(broken(change), with_).join('\n');
    expect(fails((t) => { delete holdOf(t).meets![0].withinSeconds; })).toContain('stand on 0 rows');
    expect(fails((t) => { delete holdOf(t).meets![1].leastGapSeconds; })).toContain('stand on 0 rows');
    expect(fails((t) => { holdOf(t).meets![0].withinSeconds! += 1; })).toContain(`and the config has ${times.within[0].seconds}`);
    expect(fails((t) => { holdOf(t).meets![1].leastGapSeconds = times.leastGap[0].seconds / 2; })).toContain(`and the config has ${times.leastGap[0].seconds}`);
    expect(fails((t) => { const other = t.handRows.find((h) => h.verb !== 'hold' && h.thing === lantern)!; other.meets = [{ ...holdOf(t).meets![0] }]; })).toContain('stand on 2 rows');
    expect(fails((t) => { const other = t.handRows.find((h) => h.thing !== lantern)!; other.meets = [...(other.meets ?? []), { ...holdOf(t).meets![1] }]; })).toContain('and the config gives');
    expect(fails((t) => { t.free.find((f) => f.meets?.length)!.meets![0].withinSeconds = 1; })).toContain('which only an input of the hands carries');
    expect(fails((t) => { delete beatOf(t).lastsSeconds; })).toContain('stand on 0 of its beats');
    expect(fails((t) => { beatOf(t).lastsSeconds! *= 2; })).toContain(`and the config has ${times.lasts[0].seconds}`);
    expect(fails((t) => { const b = beatOf(t); allBeats(t).find((x) => x.creature === b.creature && x !== b)!.lastsSeconds = b.lastsSeconds; })).toContain('stand on 2 of its beats');
    expect(fails((t) => { beatOf(t).cues = []; })).toContain('sets off no cue');
    expect(fails((t) => { allBeats(t).find((b) => b.creature !== beatOf(t).creature)!.lastsSeconds = 1; })).toContain('carries a length, and the config gives it none');
    // A config whose number is none above zero: the proof says so, and no table is made from it.
    expect(fails(() => {}, { ...times, within: [{ ...times.within[0], seconds: 0 }] })).toContain('no number above zero');
    expect(fails(() => {}, { ...times, lasts: [{ ...times.lasts[0], seconds: Number.NaN }] })).toContain('no number above zero');
    const without = (change: (c: WalkSources['config']) => void): (() => WalkTable) => () => { const c = structuredClone(src.config); change(c); return buildWalkTable({ ...src, config: c }); };
    expect(without((c) => { delete c.hands.items[lantern].swarmGatherSeconds; })).toThrow('swarmGatherSeconds');
    expect(without((c) => { delete c.hands.items[lantern].mothTapLeastGapSeconds; })).toThrow('mothTapLeastGapSeconds');
    expect(without((c) => { delete (c.creatures[standsOff.creature] as { standOffSeconds?: number }).standOffSeconds; })).toThrow('standOffSeconds');
    expect(without((c) => { c.hands.items[lantern].mothTapLeastGapSeconds = -1; })).toThrow('no number of seconds above zero');
    expect(without((c) => { const s = c.creatures[standsOff.creature] as { does: string[] }; s.does = s.does.filter((_, i) => i !== standsOff.does); })).toThrow('lines in its `does`');
  });

  it('the cues the list has as not bought stand on the list of cues with no event, each with that reason, and no other does', () => {
    const notBought = ids.filter((id) => saidOf.get(id)!.startsWith('Not bought'));
    expect(notBought.length).toBeGreaterThan(0);
    expect(table.noEvent.filter((n) => n.why.startsWith('not bought')).map((n) => n.cue).sort()).toEqual([...notBought].sort());
    // Broken: one of them is given a row.
    expect(proveCuesHaveRows(broken((t) => { allActs(t)[0].cues = [notBought[0]]; }), ids).join('\n')).toContain(`the cue \`${notBought[0]}\` is on the list of cues with no event and is named by`);
  });

  it('what a cue that exists carries gets no cue of its own: a ring out of its turn, above the water or under it, and the body in the last gap', () => {
    const wrong = allActs(table).filter((r) => r.turn === 'wrong');
    expect(wrong.length).toBeGreaterThan(0);
    const letGo = mechanismsNaming(cue('Wrong order'));
    expect(letGo.length).toBeGreaterThan(0);
    for (const r of wrong) expect(letGo.some((m) => m.setOffBy.includes(r.id)), r.id).toBe(true);
    // And nothing else sets it off: the catches let go for a ring out of its turn only.
    for (const m of letGo) for (const id of m.setOffBy) expect(wrong.some((r) => r.id === id), id).toBe(true);
    expect(actsNaming(cue('Wrong order'))).toEqual([]);
    // One of them is pulled from the state the ring under the surface leaves the walker in.
    const under = allActs(table).filter((r) => r.turn === 'right')[0].to;
    expect(wrong.some((r) => r.from === under)).toBe(true);
    // The body's own sounds, and the lantern's handle, stay sounds that only go with another: no row names them.
    for (const name of ['Clothes and kit', 'Lantern handle squeaks']) {
      expect(onList(name), name).toBe(true);
      expect(cuesNamed(table).has(cue(name)), name).toBe(false);
    }
  });
});
