// The walk as a state table (kit/08-BUILD-ORDER.md, Phase 1, step 1).
// The rows of each area are in src/walk/areas/, one file an area, in route order.
// Every id in a row is looked up here in the config or in a world file, and a missing one fails loudly:
// a row never carries a number, a name or words of its own where a source has them.
import type {
  ActRow, AreaRows, BeatRow, Input, MechanismRow, MessageKind, MessageRow, Needs, OpenMark, SetBackRow, StateRow, ToolPlace, ToolRow, WalkTable,
} from './types.ts';
import type { BigCreature, LayoutArea, LayoutSolid, MessageItem, WalkSources } from './sources.ts';
import { AREAS } from './areas/index.ts';

function fail(message: string): never {
  throw new Error(`The walk's table: ${message}`);
}

/**
 * The walker's hands, counted from the config: the single hands that hands.items names.
 * A thing given to both needs two of them, so anything but two fails where "both" stands.
 */
export function handsOf(src: WalkSources): number {
  const named = Object.values(src.config.hands.items).map((i) => i.hand);
  const single = new Set(named.filter((h) => h !== 'both' && h !== 'either'));
  if (single.size === 0) fail('hands.items names no hand.');
  if (named.includes('both') && single.size !== 2) fail(`hands.items gives a thing to both hands and names ${single.size} single hands.`);
  return single.size;
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** Reads the fewest and the most out of words such as the config's count of hits. */
export function countsInWords(words: string): { min: number; max: number } | null {
  const found = words.toLowerCase().split(/[^a-z0-9]+/).map((w) => (/^\d+$/.test(w) ? Number(w) : NUMBER_WORDS.indexOf(w))).filter((n) => n >= 0);
  if (found.length === 0) return null;
  return { min: Math.min(...found), max: Math.max(...found) };
}

export interface ActOptions {
  thing?: string;
  needs?: Needs;
  gives?: string;
  uses?: string;
  holdsWords?: string[];
  hits?: string;
  toWhenDown?: string;
  wayForward?: boolean;
  turn?: 'right' | 'wrong';
  open?: OpenMark;
}

/** What an area's file writes its rows with. */
export class AreaBuilder {
  readonly rows: AreaRows;
  private nextObstacle = 0;

  constructor(private readonly t: TableBuilder, private readonly layoutArea: LayoutArea) {
    this.rows = {
      area: layoutArea.id, unit: layoutArea.unit, name: layoutArea.name,
      states: [], acts: [], mechanisms: [], setBacks: [], messages: [], beats: [], outline: [], optional: [],
    };
  }

  /** A state of this area. Its id is the unit's id and a short word of the table's own. */
  state(key: string, what: string, extra: { noReach?: boolean; room?: string; at?: string; open?: OpenMark } = {}): string {
    const id = `${this.rows.unit}.${key}`;
    if (extra.room !== undefined) this.t.unit(extra.room);
    if (this.t.states.has(id)) fail(`the state \`${id}\` is written twice.`);
    const { at, ...rest } = extra;
    const same = at === undefined ? undefined : this.t.states.get(at) ?? fail(`the state \`${id}\` shares the place of \`${at}\`, which is no state.`);
    const row: StateRow = { id, area: this.rows.area, unit: this.rows.unit, what, ...rest, ...(same ? { place: same.place ?? same.id } : {}) };
    this.rows.states.push(row);
    this.t.states.set(id, row);
    return id;
  }

  /** A state of an area written before this one. */
  earlier(unit: string, key: string): string {
    const id = `${this.t.unit(unit)}.${key}`;
    if (!this.t.states.has(id)) fail(`the state \`${id}\` is not written before area ${this.rows.area}.`);
    return id;
  }

  private row(by: 'walker' | 'danger', from: string, verb: string, to: string, o: ActOptions): ActRow {
    const fromRow = this.t.states.get(from) ?? fail(`an act leaves \`${from}\`, which is no state.`);
    if (!this.t.states.has(to)) fail(`an act goes to \`${to}\`, which is no state.`);
    const id = `${from}:${verb}${o.thing === undefined ? '' : `:${o.thing}`}`;
    if (this.t.acts.has(id)) fail(`the act \`${id}\` is written twice.`);
    const row: ActRow = { id, area: fromRow.area, from, verb, to, by, ...o };
    // A row is filed with the area it leaves: it is what the walker does there to move on.
    this.t.areaOf(fromRow.area).acts.push(row);
    this.t.acts.set(id, row);
    return row;
  }

  /** Something the walker does. */
  act(from: string, verb: string, to: string, o: ActOptions = {}): ActRow {
    return this.row('walker', from, verb, to, o);
  }

  /** The acts of the outline here, in order: rows, or inputs of the hands. */
  outline(...steps: (ActRow | Input)[]): void {
    for (const s of steps) this.rows.outline.push('id' in s ? { verb: s.verb, ...(s.thing === undefined ? {} : { thing: s.thing }) } : s);
  }

  /** The outline's fight: step back and hit, as often as the creature can take; the hits past its fewest are passed over once it is down. */
  fight(dodge: ActRow, hit: ActRow, creature: string): void {
    const c = this.t.src.config.creatures[this.creature(creature)] as BigCreature;
    const counts = countsInWords(c.hitsToFall) ?? fail(`\`${creature}\` takes no hits in the config.`);
    for (let n = 0; n < counts.max; n += 1) {
      for (const row of [dodge, hit]) this.rows.outline.push({ verb: row.verb, ...(row.thing === undefined ? {} : { thing: row.thing }), ...(n >= counts.min ? { ifHere: true } : {}) });
    }
  }

  /** The outline's acts of a side way that may be left out. */
  optional(...steps: ActRow[]): void {
    for (const s of steps) {
      const input: Input = { verb: s.verb, ...(s.thing === undefined ? {} : { thing: s.thing }) };
      this.rows.outline.push(input);
      this.rows.optional.push(input);
    }
  }

  tool(id: string): string { return this.t.tool(id); }
  /** A solid of this area in world/layout.json, by its name there. */
  solid(name: string): string {
    return (this.layoutArea.solids.find((x) => x.name === name) ?? fail(`\`${name}\` is no solid of area ${this.rows.area} in world/layout.json.`)).name;
  }
  /** The solids of this area in world/layout.json that move and whose name starts with a word, in the list's order. */
  moving(word: string): LayoutSolid[] {
    const list = this.layoutArea.solids.filter((x) => x.moves && x.name.startsWith(word));
    if (list.length === 0) fail(`area ${this.rows.area} has no moving solid named "${word} ..." in world/layout.json.`);
    return list;
  }
  /** The place of a solid in the order of the path's stops: the stop of the layout's path that lies nearest to it. */
  stopOf(solid: LayoutSolid): number {
    const far = this.layoutArea.path.map((s) => Math.hypot(s.p[0] - solid.centre[0], s.p[2] - solid.centre[2]));
    return far.indexOf(Math.min(...far));
  }
  /** A creature with a unit of its own, by its key in creatures. */
  creature(id: string): string {
    const c = this.t.src.config.creatures[id];
    if (!c || Array.isArray(c) || typeof c === 'string') fail(`\`${id}\` is no creature of the config.`);
    return id;
  }
  /** The sentence of messages.neededLaterNote that says where a thing comes back, word for word. */
  comesBack(tool: string): string {
    const name = this.t.src.config.hands.items[this.t.tool(tool)].name;
    return this.t.src.config.messages.neededLaterNote.split(/(?<=\.)\s+/).find((s) => s.includes(name) && s.includes('comes back'))
      ?? fail(`messages.neededLaterNote has no sentence on where the ${name} comes back.`);
  }
  /** Every thing of messages.items: what the way forward asks for. */
  mustCarry(): string[] { return this.t.src.config.messages.items.map((i) => i.thing); }

  /** A mechanism of world/inventory.json, by its name there, with the acts that set it off. */
  mechanism(name: string, setOffBy: (ActRow | string)[], changes: string, open?: OpenMark): void {
    const m = this.t.src.inventory.mechanisms.find((x) => x.name === name) ?? fail(`\`${name}\` is no mechanism of world/inventory.json.`);
    const hands = setOffBy.filter((a): a is string => typeof a === 'string');
    const row: MechanismRow = {
      id: m.name, area: this.rows.area, setOffBy: setOffBy.filter((a): a is ActRow => typeof a !== 'string').map((a) => a.id),
      ...(hands.length > 0 ? { hands } : {}), changes, ...(open ? { open } : {}),
    };
    this.rows.mechanisms.push(row);
  }

  /**
   * The next obstacle of this area in world/layout.json, with its cause in danger.causes:
   * the states in which it can get the walker, and the state it puts the walker back to.
   */
  setBack(obstacle: string[], to: string, open?: OpenMark, again = false): ActRow[] {
    // `again`: one more row of the obstacle before, for a state of the walk that differs only in what is already done.
    if (again) this.nextObstacle -= 1;
    const o = this.layoutArea.obstacles[this.nextObstacle] ?? fail(`area ${this.rows.area} has no obstacle ${this.nextObstacle} in world/layout.json.`);
    this.nextObstacle += 1;
    const before = this.rows.setBacks[this.rows.setBacks.length - 1];
    if (again && !before) fail(`area ${this.rows.area} has no set-back to write again.`);
    const cause = again ? before.cause : this.t.nextCause(this.rows);
    const what = this.t.src.config.danger.causes[cause];
    const row: SetBackRow = {
      id: o.name, area: this.rows.area, cause, what: what.what, cue: what.cue,
      obstacle, to, point: [...o.start_point], pointUnit: o.start_unit, ...(open ? { open } : {}),
    };
    this.rows.setBacks.push(row);
    return obstacle.map((s) => this.row('danger', s, 'caught', to, {}));
  }

  /** A pick-up message: the words of a thing in messages, by their key there. */
  message(thing: string, kind: MessageKind, shows: string, clears: string, open?: OpenMark): void {
    const item = this.t.messageItem(thing);
    const words = item[kind] ?? fail(`\`${thing}\` has no \`${kind}\` words in messages.`);
    const row: MessageRow = { id: `${item.thing}.${kind}`, thing: item.thing, kind, words, area: this.rows.area, shows, clears, ...(open ? { open } : {}) };
    this.rows.messages.push(row);
  }

  /** A beat of a creature with a unit of its own: the line of its `does`, looked up by the words it starts with. */
  beat(creature: string, starts: string, on: ActRow | string, open?: OpenMark): void {
    const c = this.t.src.config.creatures[creature] as BigCreature | undefined;
    if (!c || Array.isArray(c) || typeof c === 'string') fail(`\`${creature}\` is no creature of the config.`);
    const lines = c.does.filter((line) => line.startsWith(starts));
    if (lines.length !== 1) fail(`\`${creature}\` has ${lines.length} lines in its \`does\` that start with "${starts}".`);
    const does = c.does.indexOf(lines[0]);
    const words = lines[0];
    this.pushBeat({ creature, does, words, area: this.rows.area, on: typeof on === 'string' ? { state: on } : { act: on.id }, ...(open ? { open } : {}) });
  }

  /** A beat of the small life: one of creatures.small, by its name there. */
  small(name: string, on: ActRow | string, open?: OpenMark, part?: string): void {
    const c = this.t.src.config.creatures.small.find((x) => x.name === name) ?? fail(`\`${name}\` is not in creatures.small.`);
    // A part of the line is looked up by its words: the sentence of `does` that holds them.
    const sentence = part === undefined ? undefined : c.does.split(/(?<=\.)\s+/).find((s) => s.includes(part)) ?? fail(`the \`does\` of \`${name}\` has no words "${part}".`);
    this.pushBeat({
      creature: c.name, does: -1, words: c.does, ...(sentence === undefined ? {} : { part: sentence }),
      area: this.rows.area, on: typeof on === 'string' ? { state: on } : { act: on.id }, ...(open ? { open } : {}),
    });
  }

  private pushBeat(row: BeatRow): void {
    this.rows.beats.push(row);
  }

  /** Where a tool is found: the state, in this area. */
  found(tool: string, state: string): void {
    this.t.foundIn.set(this.t.tool(tool), { state, area: this.rows.area });
  }
}

export class TableBuilder {
  readonly states = new Map<string, StateRow>();
  readonly acts = new Map<string, ActRow>();
  readonly foundIn = new Map<string, { state: string; area: string }>();
  readonly areas: AreaRows[] = [];
  private causesUsed = new Set<number>();

  constructor(readonly src: WalkSources) {}

  unit(id: string): string {
    if (!(id in this.src.config.units)) fail(`\`${id}\` is no unit of the config.`);
    return id;
  }

  tool(id: string): string {
    if (!(id in this.src.config.hands.items)) fail(`\`${id}\` is no thing of hands.items.`);
    return id;
  }

  messageItem(thing: string): MessageItem {
    const m = this.src.config.messages;
    return [...m.items, ...m.neededLater].find((i) => i.thing === thing) ?? fail(`\`${thing}\` is no thing of messages.`);
  }

  areaOf(id: string): AreaRows {
    return this.areas.find((a) => a.area === id) ?? fail(`area ${id} is not written yet.`);
  }

  /**
   * The next cause of danger.causes that belongs to an area: the cause's unit is the area's own,
   * or a creature's unit whose creature lives in that area.
   */
  nextCause(area: AreaRows): number {
    const { causes } = this.src.config.danger;
    const creatures = this.src.config.creatures;
    const index = causes.findIndex((c, i) => {
      if (this.causesUsed.has(i)) return false;
      if (c.unit === area.unit) return true;
      const creature = creatures[c.unit] as BigCreature | undefined;
      return !!creature && !Array.isArray(creature) && typeof creature !== 'string' && creature.unit === c.unit && creature.area === area.area;
    });
    if (index < 0) fail(`no cause of danger.causes is left for area ${area.area}.`);
    this.causesUsed.add(index);
    return index;
  }
}

function returnPlace(returnsTo: string, ridesAt: string | null): ToolPlace {
  if (ridesAt !== null && ridesAt.startsWith(returnsTo)) return 'rides';
  if (/\bhand\b/.test(returnsTo.split(':')[0])) return 'hand';
  if (/\bground\b/.test(returnsTo)) return 'down';
  return fail(`the words of returnsTo, "${returnsTo}", name no place the table knows.`);
}

/**
 * Builds the table from the checked config and the world files.
 * `upTo` is for a test: the table of the first areas only.
 */
export function buildWalkTable(src: WalkSources, upTo?: number): WalkTable {
  const t = new TableBuilder(src);
  // Route order is the order of the areas in world/layout.json.
  const written = src.layout.areas.filter((a) => a.unit in AREAS).slice(0, upTo);
  if (written.length === 0) fail('no area is written.');
  for (const layoutArea of written) {
    t.unit(layoutArea.unit);
    if (src.config.units[layoutArea.unit].area !== layoutArea.id) fail(`the unit \`${layoutArea.unit}\` is area ${src.config.units[layoutArea.unit].area} in the config and area ${layoutArea.id} in world/layout.json.`);
    const b = new AreaBuilder(t, layoutArea);
    t.areas.push(b.rows);
    AREAS[layoutArea.unit](b);
    if (b.rows.states.length === 0) fail(`area ${layoutArea.id} has no state.`);
  }

  const m = src.config.messages;
  const hands = handsOf(src);
  const tools: ToolRow[] = [];
  for (const [list, mustCarry] of [[m.items, true], [m.neededLater, false]] as const) {
    for (const item of list) {
      const found = t.foundIn.get(item.thing);
      if (!found) continue; // Its area is not written yet.
      const hand = src.config.hands.items[item.thing] ?? fail(`\`${item.thing}\` of messages is no thing of hands.items.`);
      const ridesAt = hand.ridesAt.startsWith('none') ? null : hand.ridesAt;
      tools.push({
        id: item.thing, name: hand.name, mustCarry, ridesAt, returnsTo: item.returnsTo, hands: hand.hand === 'both' ? hands : 1,
        returnPlace: returnPlace(item.returnsTo, ridesAt), foundIn: found.state, foundArea: found.area,
      });
    }
  }

  const hitsToFall: Record<string, { min: number; max: number }> = {};
  for (const [id, c] of Object.entries(src.config.creatures)) {
    if (Array.isArray(c) || typeof c === 'string') continue;
    const counts = countsInWords(c.hitsToFall);
    if (counts) hitsToFall[id] = counts;
  }

  const lastArea = t.areas[t.areas.length - 1];
  return {
    first: t.areas[0].states[0].id,
    last: lastArea.states[lastArea.states.length - 1].id,
    areas: t.areas,
    tools,
    numbers: {
      dropSeconds: m.dropSeconds, dropFarM: m.dropFarM, returnSeconds: m.returnSeconds, readDistanceM: m.readDistanceM, hands,
      flashSeconds: src.config.danger.flashSeconds, returnCue: src.config.danger.returnCue, hitsToFall,
    },
    wayForward: m.wayForward,
  };
}

/** Every row of one kind, in route order. */
export const allStates = (t: WalkTable) => t.areas.flatMap((a) => a.states);
export const allActs = (t: WalkTable) => t.areas.flatMap((a) => a.acts);
export const allMechanisms = (t: WalkTable) => t.areas.flatMap((a) => a.mechanisms);
export const allSetBacks = (t: WalkTable) => t.areas.flatMap((a) => a.setBacks);
export const allMessages = (t: WalkTable) => t.areas.flatMap((a) => a.messages);
export const allBeats = (t: WalkTable) => t.areas.flatMap((a) => a.beats);
export const outlineOf = (t: WalkTable, withOptional = true) =>
  t.areas.flatMap((a) => (withOptional ? a.outline : a.outline.filter((i) => !a.optional.includes(i))));
