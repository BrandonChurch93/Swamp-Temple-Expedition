// The hands and the tools stand in the list the hands' drawing hands the page, over the states of the whole
// route (the deputy's note n3946 of Dec 10, 2026, 11:15 PM MT, by the lead's ruling of 11:12 PM MT on the tools'
// list: "creatures and hands answer lines 3 and 4 with a node case each, as tools' all-drawn does for scenes").
// The tools' own reading asks each scene for its list in the states of its way; the world it asks in is made of
// the scenes' systems alone and holds no part of the state for the hands, so it could not ask them. This file
// asks, in node, with the world as the page makes it (every folder's system):
//   1. along the outline of the table, the acts of the route in their order from the first state to the last:
//      after each act the hands' part of the state is settled as the table then has the things (./slot.ts,
//      `settle`, as the hands' system makes it), on a walker who stands in that state's unit; and from there
//      every state off the outline that the walker's own acts lead to, so that every state of the table is asked;
//   2. at every preset the page can start from: the start, each unit, each point a set-back puts him back to and
//      each state that is entered by its own name, the hands' part as the world's own state has it; and there
//      the page's whole list too, every folder's drawing of that state (src/capture/world.ts, gatherDrawings).
// In each of the hands' lists, every part of the hands' own rows (src/hands/parts.json) that a built file is
// drawn for (the two hands, the machete and its sheath, the lantern and the two hooks it hangs on, the disc, the
// idol) stands once, as a built model of the hands' unit, not flagged a stand-in, drawing a file its row names
// and the disk has; the list meets the drawing contract (src/core/draw.ts, faultsOf); and a thing is told as
// waiting in the world (`waiting`) where the table has it found or down, and nowhere else.
// One thing leaves the hands' list on the way, and the case holds where: a thing the table has used up or lost
// has no place in the hands' part of the state (./slot.ts), and the hands hand none of it. The stone disc is
// used up when it is fitted; from there the gate's drawing hands it in, in the hole of the door, under the
// hands' own part id (src/scenes/gate/draw.ts; the lead's words in the deputy's note n3317). So in the page's
// whole list every one of the parts stands once at every preset, the disc past the gate among them.
// (No act of the table alone loses a thing, so no list here is of a thing lost: src/hands/tools.test.ts has those.)
// Each test here fails on a broken copy of what it guards: the copies are made inside the first case.
// NOT held here: where on him or in the world each thing lies (src/hands/draw.test.ts, standing.test.ts and
// built.test.ts hold the places), the list at every tick between two states (tests/core/whole-take-draws.test.ts
// plays the whole take through the contract), and whether the page's drawer places the files (a browser: the
// page's own count of n3934 is in the hands' report). No page, no picture.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gatherDrawings } from '../../src/capture/world.ts';
import { faultsOf, type BuiltModel, type DrawThing } from '../../src/core/draw.ts';
import { drawing } from '../../src/hands/draw.ts';
import { HANDS } from '../../src/hands/numbers.ts';
import { handsOf } from '../../src/hands/shapes.ts';
import { settle, type HandsSlot } from '../../src/hands/slot.ts';
import type { WalkerPart, World } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { enterPresets, makeState, makeWorld, setBackPresets } from '../../src/walk/state.ts';
import { actsFrom, play, startWalk, step } from '../../src/walk/step.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allStates, outlineOf } from '../../src/walk/table.ts';
import type { ToolPlace, Walker } from '../../src/walk/types.ts';

const ROOT = resolve(__dirname, '..', '..');
const world: World = makeWorld(readWalkSources(ROOT), gatherSystems());
const config = world.sources.config;
const units = Object.keys(config.units);
const partsOf = (config as unknown as { tools: { parts: { file: string; folders: Record<string, string> } } }).tools.parts;
interface Row { id: string; state: string; madeOf: { files: string[] } }
const rows = (JSON.parse(readFileSync(resolve(ROOT, partsOf.folders.hands, partsOf.file), 'utf8')) as { parts: Row[] }).parts;
/** The rows a built file is drawn for: a model under the folder the page serves. */
const isModel = (path: string): boolean => path.endsWith('.glb');
const built = rows.filter((row) => row.madeOf.files.some(isModel));
/** The places of the table where a thing is in the world and not on the walker. */
const OFF_THE_WALKER: readonly ToolPlace[] = ['found', 'down'];
/** The places of the table where a thing has no place in the hands' part of the state: used up, or out of reach. */
const NOT_THE_HANDS: readonly ToolPlace[] = ['done', 'lost'];
const drawings = gatherDrawings();
const partOfTool = (id: string): string => `${HANDS}.${id}`;

/** What a list lacks of one built row that should stand in it so many times, in words. */
function stands(list: readonly DrawThing[], row: Row, times: number): string[] {
  const out: string[] = [];
  const models = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === row.id);
  if (models.length !== times) return [`${row.id}: ${models.length} models of it in the list, not ${times}`];
  for (const model of models) {
    if (model.unit !== HANDS) out.push(`${row.id}: of the unit ${model.unit}`);
    if (model.standIn !== false) out.push(`${row.id}: flagged a stand-in`);
    for (const file of [model.file, ...Object.values(model.files ?? {})]) {
      if (!row.madeOf.files.includes(file)) out.push(`${row.id}: draws ${file}, which its row does not name`);
      else if (!existsSync(resolve(ROOT, file))) out.push(`${row.id}: ${file} is not on the disk`);
    }
  }
  return out;
}

/** What the hands' own list lacks of the built rows, in words; none where every one stands in it as it should. */
function gaps(list: readonly DrawThing[], waiting: readonly string[], table: Walker): string[] {
  const out: string[] = [];
  for (const row of built) {
    const tool = world.table.tools.find((t) => partOfTool(t.id) === row.id);
    out.push(...stands(list, row, tool && NOT_THE_HANDS.includes(table.tools[tool.id]) ? 0 : 1));
    if (!tool) continue;
    const off = OFF_THE_WALKER.includes(table.tools[tool.id]);
    if (waiting.includes(row.id) !== off) out.push(`${row.id}: the table has it ${table.tools[tool.id]}, and it is ${waiting.includes(row.id) ? '' : 'not '}told as waiting in the world`);
  }
  for (const id of waiting) if (!list.some((t) => t.is === 'model' && t.part === id)) out.push(`${id}: told as waiting, and not in the list`);
  for (const fault of faultsOf(list, units)) out.push(`the contract: ${fault}`);
  return out;
}

/** What the page's whole list lacks of the built rows: each stands in it once, whichever folder hands it in. */
const pageGaps = (whole: readonly DrawThing[]): string[] => built.flatMap((row) => stands(whole, row, 1));

interface Asked { where: string; table: Walker; list: DrawThing[]; waiting: readonly string[]; whole?: DrawThing[] }
const ask = (where: string, slot: HandsSlot, tick: number, table: Walker): Asked => ({ where, table, list: drawing.draw(slot, tick, world), waiting: drawing.waiting(slot, tick, world) });

/** How many of the lists of `alongTheOutline` are the outline's own: the rest are of the states off it. */
let onTheOutline = 0;

/** The lists along the outline: the table's walker after each act of the route, the hands settled as the table has the things. */
function alongTheOutline(): Asked[] {
  const table = world.table;
  const unitOf = new Map(allStates(table).map((row) => [row.id, row.unit]));
  const stood = new Map<string, WalkerPart>();
  const standing = (unit: string): WalkerPart => {
    let walker = stood.get(unit);
    if (!walker) { walker = makeState(world, config.seed, unit).walker; stood.set(unit, walker); }
    return walker;
  };
  const out: Asked[] = [];
  const see = (w: Walker, after: string): void => {
    const unit = unitOf.get(w.at);
    if (unit === undefined) throw new Error(`The table has no state ${w.at}.`);
    const walker: WalkerPart = { ...standing(unit), table: w };
    out.push(ask(`the outline, ${after}: ${w.at}`, settle(world, null, walker, w, true), 0, w));
  };
  let w = startWalk(table, config.seed).walker;
  see(w, 'the start');
  for (const input of outlineOf(table)) {
    const played = play(table, w, [input]);
    if (played.why !== undefined) throw new Error(`The outline stops at ${w.at}, at "${input.verb}${input.thing === undefined ? '' : ` ${input.thing}`}": ${played.why}`);
    w = played.walker;
    see(w, `after "${input.verb}${input.thing === undefined ? '' : ` ${input.thing}`}"`);
  }
  if (w.at !== table.last) throw new Error(`The outline ends at ${w.at}, not at the table's last state ${table.last}.`);
  onTheOutline = out.length;
  // The states off the outline (a side way, a thing set down, a second try): each by the shortest row of the
  // walker's own acts from a state the outline passes, as the table lets him do them there.
  const seen = new Set(out.map((a) => a.table.at));
  const queue = out.map((a) => a.table);
  for (let n = 0; n < queue.length; n += 1) {
    for (const act of actsFrom(table, queue[n].at)) {
      if (act.by !== 'walker' || seen.has(act.to)) continue;
      const r = step(table, queue[n], { verb: act.verb, ...(act.thing === undefined ? {} : { thing: act.thing }) });
      if (!r.ok || seen.has(r.walker.at)) continue;
      seen.add(r.walker.at);
      queue.push(r.walker);
      see(r.walker, `off it, after "${act.verb}${act.thing === undefined ? '' : ` ${act.thing}`}" from ${queue[n].at}`);
    }
  }
  return out;
}

/** The lists at every preset the page can start from, the hands' part as the world's own state has it. */
function atThePresets(): Asked[] {
  const names = ['start', ...units, ...setBackPresets(world).map((x) => x.name), ...enterPresets(world).map((x) => x.name)];
  return [...new Set(names)].map((name) => {
    const state = makeState(world, config.seed, name);
    const whole = drawings.flatMap((d) => d.draw(state.slots[d.slot], state.tick, world));
    return { ...ask(`the preset ${name}: ${state.walker.table.at}`, handsOf(state), state.tick, state.walker.table), whole };
  });
}

describe('the hands and the tools in the list the page is handed, over the whole route', () => {
  const outline = alongTheOutline();
  const presets = atThePresets();

  it('tells a broken list: a part left out, a part twice, a part flagged a stand-in, a file its row does not name, a thing in the hand told as waiting, a thing used up still handed in', () => {
    expect(built.length, 'the hands\' rows that a built file is drawn for').toBeGreaterThan(0);
    const { list, waiting, table } = outline[0];
    expect(gaps(list, waiting, table)).toEqual([]);
    for (const row of built) {
      const one = list.find((t) => t.is === 'model' && t.part === row.id) as BuiltModel;
      expect(gaps(list.filter((t) => t !== one), waiting.filter((id) => id !== row.id), table).some((gap) => gap.startsWith(`${row.id}: 0 models`)), `${row.id} left out`).toBe(true);
      expect(pageGaps(list.filter((t) => t !== one)).some((gap) => gap.startsWith(`${row.id}: 0 models`)), `${row.id} left out of the page's list`).toBe(true);
      expect(gaps([...list, one], waiting, table).some((gap) => gap.startsWith(`${row.id}: 2 models`)), `${row.id} twice`).toBe(true);
      expect(gaps(list.map((t) => (t === one ? { ...one, standIn: true } : t)), waiting, table).some((gap) => gap === `${row.id}: flagged a stand-in`), `${row.id} flagged`).toBe(true);
      expect(gaps(list.map((t) => (t === one ? { ...one, file: `${one.file}.gone` } : t)), waiting, table).some((gap) => gap.startsWith(`${row.id}: draws `)), `${row.id} with another file`).toBe(true);
    }
    // A thing the table has in the hand, told as waiting in the world; and one that waits, not told.
    const held = outline.find((a) => world.table.tools.some((tool) => a.table.tools[tool.id] === 'hand'));
    expect(held, 'the outline has a thing in the hand').toBeDefined();
    if (!held) return;
    const tool = world.table.tools.find((t) => held.table.tools[t.id] === 'hand');
    if (!tool) return;
    expect(gaps(held.list, held.waiting, held.table)).toEqual([]);
    expect(gaps(held.list, [...held.waiting, partOfTool(tool.id)], held.table).some((gap) => gap.startsWith(`${partOfTool(tool.id)}: the table has it hand`))).toBe(true);
    const waits = world.table.tools.find((t) => OFF_THE_WALKER.includes(table.tools[t.id]) && built.some((row) => row.id === partOfTool(t.id)));
    expect(waits, 'a thing waits at the start').toBeDefined();
    if (waits) expect(gaps(list, waiting.filter((id) => id !== partOfTool(waits.id)), table).some((gap) => gap.startsWith(`${partOfTool(waits.id)}: the table has it `))).toBe(true);
    // A thing the table has used up, still handed in by the hands: the page would hold it twice past the gate.
    const used = outline.find((a) => world.table.tools.some((t) => NOT_THE_HANDS.includes(a.table.tools[t.id])));
    expect(used, 'the outline uses a thing up').toBeDefined();
    if (!used) return;
    const gone = world.table.tools.find((t) => NOT_THE_HANDS.includes(used.table.tools[t.id]));
    const model = list.find((t) => t.is === 'model' && t.part === partOfTool(gone?.id ?? '')) as BuiltModel | undefined;
    expect(model, 'the thing that is used up stands in the list of the start').toBeDefined();
    if (model) expect(gaps([...used.list, model], used.waiting, used.table).some((gap) => gap.startsWith(`${model.part}: 1 models of it in the list, not 0`))).toBe(true);
  });

  it('holds every built part of the hands once, unflagged, with its file, in the list after each act of the outline, from the first state of the table to the last; a thing used up, in none', () => {
    expect(outline[0].table.at).toBe(world.table.first);
    expect(outline[onTheOutline - 1].table.at).toBe(world.table.last);
    // The route puts each thing where the table can have it on the way: the lists are asked with it there.
    const places = new Map<string, Set<string>>();
    for (const a of outline) for (const tool of world.table.tools) places.set(tool.id, (places.get(tool.id) ?? new Set()).add(a.table.tools[tool.id]));
    for (const tool of world.table.tools) expect([...(places.get(tool.id) ?? [])], `${tool.id} along the outline`).toContain('hand');
    const lacking = outline.flatMap((a) => gaps(a.list, a.waiting, a.table).map((gap) => `${a.where}: ${gap}`));
    const reached = new Set(outline.map((a) => a.table.at));
    const never = allStates(world.table).map((row) => row.id).filter((id) => !reached.has(id));
    console.log(`the outline: ${onTheOutline} lists of its own, ${new Set(outline.slice(0, onTheOutline).map((a) => a.table.at)).size} states; with the states off it ${outline.length} lists, ${reached.size} states of the table's ${allStates(world.table).length}${never.length ? ` (not reached by the walker's own acts: ${never.join(', ')})` : ''}; ${built.length} built parts in each (${built.map((row) => row.id).join(', ')}); lacking ${lacking.length}; the places the things had: ${world.table.tools.map((tool) => `${tool.id} ${[...(places.get(tool.id) ?? [])].join('/')}`).join(', ')}`);
    expect(lacking).toEqual([]);
  });

  it('holds them at every preset the page can start from: the start, each unit, each set-back point and each state entered by its name; and the page\'s whole list holds each once, the fitted disc from the gate', () => {
    const lacking = presets.flatMap((a) => gaps(a.list, a.waiting, a.table).map((gap) => `${a.where}: ${gap}`));
    console.log(`the presets: ${presets.length} lists, ${new Set(presets.map((a) => a.table.at)).size} states of the table; lacking ${lacking.length}`);
    expect(presets.length).toBeGreaterThan(units.length);
    expect(lacking).toEqual([]);
    // The page's whole list, every folder's drawing of the same state: each part once, the used disc from the gate's.
    const past = presets.filter((a) => world.table.tools.some((t) => NOT_THE_HANDS.includes(a.table.tools[t.id])));
    const lackingOnThePage = presets.flatMap((a) => pageGaps(a.whole ?? []).map((gap) => `${a.where}: ${gap}`));
    console.log(`the presets, the page's whole list of ${drawings.length} folders' drawings: lacking ${lackingOnThePage.length}; ${past.length} of the ${presets.length} presets stand past a thing used up`);
    expect(past.length, 'presets past the fitting of the disc').toBeGreaterThan(0);
    expect(lackingOnThePage).toEqual([]);
  });
});
