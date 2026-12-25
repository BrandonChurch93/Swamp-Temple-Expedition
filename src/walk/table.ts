// The walk as a state table (kit/08-BUILD-ORDER.md, Phase 1, step 1).
// The rows of each area are in src/walk/areas/, one file an area, in route order.
// Every id in a row is looked up here in the config or in a world file, and a missing one fails loudly:
// a row never carries a number, a name or words of its own where a source has them.
import type {
  ActRow, AreaRows, BeatRow, BedRow, FreeRow, HandRow, Input, MechanismRow, Meets, MessageKind, MessageRow, Needs, NoEventRow, OpenMark, SetBackRow, StateRow,
  ToolPlace, ToolRow, WalkTable,
} from './types.ts';
import type { BigCreature, LayoutArea, LayoutSolid, MessageItem, WalkSources } from './sources.ts';
import { AREAS } from './areas/index.ts';
import { everywhere } from './everywhere.ts';
import { lineLengthM } from './geometry.ts';

/**
 * The times the config gives a row of the table (addendum 006, rule 11), each with the thing or the creature it
 * belongs to: the seconds within which the swarm has gathered at a thing held up, the least seconds between two
 * taps on it, and the seconds a creature stands off. `strict` fails in words on one that is no number above zero.
 * And the times a unit's own numbers give a change of its mechanisms (the lead's ruling of Dec 3, 2026, 5:08 AM MT:
 * how long the far door and the falling blocks take are the far scenes' own starting numbers), by the unit and its key.
 */
export interface ConfigTimes {
  within: { thing: string; seconds: number }[];
  leastGap: { thing: string; seconds: number }[];
  lasts: { creature: string; seconds: number }[];
  takes: { unit: string; key: string; seconds: number }[];
}

/** The keys of `units.<unit>.build` that are the seconds a change of a mechanism takes: the far door's sinking, the blocks' fall. */
export const UNIT_SECONDS = ['doorSinkSeconds', 'blockFallSeconds'] as const;

export function timesOf(config: WalkSources['config'], strict = false): ConfigTimes {
  const out: ConfigTimes = { within: [], leastGap: [], lasts: [], takes: [] };
  const good = (value: unknown, path: string): value is number => {
    if (value === undefined) return false;
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) return true;
    return strict ? fail(`\`${path}\` of the config is ${JSON.stringify(value)}, no number of seconds above zero.`) : true;
  };
  for (const [thing, item] of Object.entries(config.hands.items)) {
    if (good(item.swarmGatherSeconds, `hands.items.${thing}.swarmGatherSeconds`)) out.within.push({ thing, seconds: item.swarmGatherSeconds });
    if (good(item.mothTapLeastGapSeconds, `hands.items.${thing}.mothTapLeastGapSeconds`)) out.leastGap.push({ thing, seconds: item.mothTapLeastGapSeconds });
  }
  for (const [creature, c] of Object.entries(config.creatures)) {
    if (Array.isArray(c) || typeof c === 'string') continue;
    if (good(c.standOffSeconds, `creatures.${creature}.standOffSeconds`)) out.lasts.push({ creature, seconds: c.standOffSeconds });
  }
  for (const [unit, u] of Object.entries(config.units)) {
    for (const key of UNIT_SECONDS) {
      const seconds = u.build?.[key];
      if (good(seconds, `units.${unit}.build.${key}`)) out.takes.push({ unit, key, seconds });
    }
  }
  return out;
}

// Where the cue list of addendum 006 reads two ways and no ruling has come yet, a row carries the walk's working pick
// and says so in these words (the lead's notes n2590 and n2600 of Dec 4, 2026, 5:14 and 5:20 PM MT): words of rows
// only. No row's cue, state or time goes by a pick, so no tick of a take moves with one.
const PICK_UNTIL = 'until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md';
export const WORKING_PICK = `a working pick, ${PICK_UNTIL}`;
export const WORKING_PICKS = `working picks, ${PICK_UNTIL}`;

export function fail(message: string): never {
  throw new Error(`The walk's table: ${message}`);
}

/**
 * The walker's hands, counted from the config: the single hands that hands.items names.
 * A thing given to both needs two of them, so anything but two fails where "both" stands.
 */
export function handsOf(src: WalkSources): number {
  const named = Object.values(src.config.hands.items).map((i) => i.hand);
  if (named.some((h) => typeof h !== 'string' || h === '')) fail('a thing of hands.items names no hand.');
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
  line?: 'out' | 'back';
  step?: 'back';
  head?: 'under' | 'up';
  open?: OpenMark;
}

/** An act that changes no state, as an area's file or everywhere.ts writes it. Cues are named by their names in the sound list. */
export interface FreeOptions {
  thing?: string;
  /** The states it holds in; left out, it holds in every state. */
  holds?: string[];
  needs?: Needs;
  asks?: string;
  /** Its mechanism in world/inventory.json, by its name there, where that file has one for it. */
  mechanism?: string;
  /** The first words of its line in kit/02-SUBJECT.md, What the walker can do. */
  kit: string;
  what: string;
  cues?: string[];
  /** What the thing may meet, and the cue of each. */
  meets?: [what: string, cue: string][];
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
  state(key: string, what: string, extra: { noReach?: boolean; room?: string; at?: string; dropPlace?: string; stop?: number; enters?: number; open?: OpenMark } = {}): string {
    const id = `${this.rows.unit}.${key}`;
    if (extra.stop !== undefined && this.layoutArea.path[extra.stop] === undefined) fail(`the state \`${id}\` stands at stop ${extra.stop} of the path of area ${this.rows.area}, which world/layout.json does not have.`);
    if (extra.enters !== undefined && this.layoutArea.path[extra.enters] === undefined) fail(`a preset enters the state \`${id}\` at stop ${extra.enters} of the path of area ${this.rows.area}, which world/layout.json does not have.`);
    if (extra.room !== undefined) this.t.unit(extra.room);
    if (this.t.states.has(id)) fail(`the state \`${id}\` is written twice.`);
    if (extra.dropPlace !== undefined) {
      const owner = this.t.states.get(extra.dropPlace);
      if (!owner || owner.unit !== this.rows.unit || owner.place || owner.dropPlace || owner.noReach) {
        fail(`the drop place of \`${id}\` must be a reachable place of its own in this unit.`);
      }
    }
    const { at, stop, enters, ...rest } = extra;
    const same = at === undefined ? undefined : this.t.states.get(at) ?? fail(`the state \`${id}\` shares the place of \`${at}\`, which is no state.`);
    const row: StateRow = { id, area: this.rows.area, unit: this.rows.unit, what, ...rest, ...(same ? { place: same.place ?? same.id } : {}), ...(stop === undefined ? {} : { stop }), ...(enters === undefined ? {} : { enters: { stop: enters } }) };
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

  /** The states of an area written before this one that are places of their own (none that shares another's place), in the order written. */
  placesOf(unit: string): string[] {
    const id = this.t.unit(unit);
    const list = [...this.t.states.values()].filter((s) => s.unit === id && s.place === undefined).map((s) => s.id);
    if (list.length === 0) fail(`no state of \`${unit}\` is written before area ${this.rows.area}.`);
    return list;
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
  /**
   * The first stop of the layout's path that stands in the area's water: under the top of a sheet of it, inside
   * the sheet seen from above. Nothing where the path has none: a state then stands at the path's first point.
   */
  stopInWater(): number | undefined {
    const sheets = this.layoutArea.solids.filter((x) => x.kind === 'water' && x.size !== undefined);
    const at = this.layoutArea.path.findIndex((s) => sheets.some((w) => {
      const [sx, sy, sz] = w.size as number[];
      return s.p[1] < w.centre[1] + sy / 2 && Math.abs(s.p[0] - w.centre[0]) <= sx / 2 && Math.abs(s.p[2] - w.centre[2]) <= sz / 2;
    }));
    return at < 0 ? undefined : at;
  }
  /**
   * The first stop of the layout's path that lies inside the area's own bounds, seen from above, where the path's
   * first point lies outside them: in the room before, at the way in. Nothing where the area has no bounds or the
   * path starts inside them: a state then stands at the path's first point.
   */
  stopInside(): number | undefined {
    const bounds = this.layoutArea.bounds;
    if (!bounds) return undefined;
    const at = this.layoutArea.path.findIndex((s) => s.p[0] >= bounds.min[0] && s.p[0] <= bounds.max[0] && s.p[2] >= bounds.min[2] && s.p[2] <= bounds.max[2]);
    return at > 0 ? at : undefined;
  }
  /**
   * The first stop of the layout's path that lies nearer to the path's first point, seen from above, than the stop
   * before it: where the walker backs up to. Nothing where the path never turns back.
   */
  stopBackedTo(): number | undefined {
    const path = this.layoutArea.path;
    const far = path.map((s) => Math.hypot(s.p[0] - path[0].p[0], s.p[2] - path[0].p[2]));
    const at = far.findIndex((d, i) => i > 0 && d < far[i - 1]);
    return at < 0 ? undefined : at;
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
  mechanism(name: string, setOffBy: (ActRow | string)[], changes: string, open?: OpenMark, lastsSeconds?: number): MechanismRow {
    const m = this.t.src.inventory.mechanisms.find((x) => x.name === name) ?? fail(`\`${name}\` is no mechanism of world/inventory.json.`);
    const hands = setOffBy.filter((a): a is string => typeof a === 'string');
    const row: MechanismRow = {
      id: m.name, area: this.rows.area, setOffBy: setOffBy.filter((a): a is ActRow => typeof a !== 'string').map((a) => a.id),
      ...(hands.length > 0 ? { hands } : {}), changes, ...(lastsSeconds === undefined ? {} : { lastsSeconds }), ...(open ? { open } : {}),
    };
    this.rows.mechanisms.push(row);
    return row;
  }

  /** Marks rows of a mechanism whose change comes after the act that sets them off: their cues are the unit's system's to give, when it happens. */
  later(...rows: MechanismRow[]): void {
    for (const r of rows) r.cuesLater = true;
  }

  /** Marks rows of a mechanism whose cues are the unit's system's to give, each at the tick and the place of an event of its own, as often as it happens. */
  atEvents(...rows: MechanismRow[]): void {
    for (const r of rows) r.cuesAtEvents = true;
  }

  /** The seconds a change of this area's unit takes, as the unit's own numbers in the config have them, by their key there. */
  unitSeconds(key: (typeof UNIT_SECONDS)[number]): number {
    const found = this.t.times().takes.find((x) => x.unit === this.rows.unit && x.key === key);
    return found ? found.seconds : fail(`\`units.${this.rows.unit}.build\` has no \`${key}\` in the config.`);
  }

  /** The cues that rows set off, by their names in the sound list (elevenlabs.list.file). A name that is not there fails. */
  sound(rows: { cues?: string[] } | { cues?: string[] }[], ...names: string[]): void {
    for (const r of Array.isArray(rows) ? rows : [rows]) r.cues = [...new Set([...(r.cues ?? []), ...names.map((n) => this.t.cue(n))])];
  }
  /** The id of a cue of the sound list, by its name there. */
  cue(name: string): string { return this.t.cue(name); }
  /** A cue of the sound list in its own words, by its name there: its id, its name and what the list says of it. */
  cueWords(name: string): string { return this.t.cueWords(this.t.cue(name)); }
  /** The cue of the last set-back written here, in the sound list's own words. */
  setBackCueWords(): string {
    const last = this.rows.setBacks[this.rows.setBacks.length - 1] ?? fail(`area ${this.rows.area} has no set-back yet.`);
    return this.t.cueWords(last.cue);
  }
  /** The words of a solid's note in world/layout.json that start with a word, to the end of that sentence. */
  layoutWords(solid: LayoutSolid, starts: string): string {
    const sentence = (solid.note ?? '').split(/(?<=\.)\s+/).find((x) => x.startsWith(starts)) ?? fail(`the note of "${solid.name}" in world/layout.json has no sentence that starts with "${starts}".`);
    return sentence.replace(/\.$/, '');
  }
  /** The start of the walk: what happens before the walker's first act, with its cues. */
  start(what: string, ...names: string[]): void { this.t.start = { what, cues: names.map((n) => this.t.cue(n)) }; }
  /** An act that changes no state, in states of this area. */
  free(verb: string, o: FreeOptions): FreeRow { return this.t.free(verb, o); }
  /** States that stand in water, as the area knows them. No act holds by the list (`wetStatesOf` hands it to the checks), and no state holds a ground kind; the row of the hand through water, which holds in every state, is laid only where this list is not empty (./everywhere.ts), as it is in the whole table. */
  wet(...states: string[]): void { this.t.wet.push(...states); }
  /** A bed of the sound list: the act that starts it and the acts that end it; none where it runs to the end of the walk. */
  bed(name: string, starts: ActRow, ends: ActRow[], open?: OpenMark): void {
    this.t.beds.push({ cue: this.t.cue(name), starts: starts.id, ends: ends.map((e) => e.id), ...(open ? { open } : {}) });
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
      cues: [this.t.cueById(what.cue), this.t.cueById(this.t.src.config.danger.returnCue)],
      obstacle, to, point: [...o.start_point], pointUnit: o.start_unit, ...(open ? { open } : {}),
    };
    this.rows.setBacks.push(row);
    return obstacle.map((s) => this.row('danger', s, 'caught', to, {}));
  }

  /** A pick-up message: the words of a thing in messages, by their key there. */
  message(thing: string, kind: MessageKind, shows: string, clears: string, open?: OpenMark): MessageRow {
    const item = this.t.messageItem(thing);
    const words = item[kind] ?? fail(`\`${thing}\` has no \`${kind}\` words in messages.`);
    const row: MessageRow = { id: `${item.thing}.${kind}`, thing: item.thing, kind, words, area: this.rows.area, shows, clears, ...(open ? { open } : {}) };
    this.rows.messages.push(row);
    return row;
  }

  /** A beat of a creature with a unit of its own: the line of its `does`, looked up by the words it starts with. */
  beat(creature: string, starts: string, on: ActRow | string, open?: OpenMark, lastsSeconds?: number): BeatRow {
    const c = this.t.src.config.creatures[creature] as BigCreature | undefined;
    if (!c || Array.isArray(c) || typeof c === 'string') fail(`\`${creature}\` is no creature of the config.`);
    const lines = c.does.filter((line) => line.startsWith(starts));
    if (lines.length !== 1) fail(`\`${creature}\` has ${lines.length} lines in its \`does\` that start with "${starts}".`);
    const does = c.does.indexOf(lines[0]);
    const words = lines[0];
    return this.pushBeat({
      creature, does, words, area: this.rows.area, on: typeof on === 'string' ? { state: on } : { act: on.id },
      ...(lastsSeconds === undefined ? {} : { lastsSeconds }), ...(open ? { open } : {}),
    });
  }

  /** The seconds a creature stands off, as the config has them for it. */
  standOffSeconds(creature: string): number {
    const found = this.t.times().lasts.find((x) => x.creature === creature);
    return found ? found.seconds : fail(`\`${creature}\` has no \`standOffSeconds\` in the config.`);
  }

  /** A beat of the small life: one of creatures.small, by its name there. */
  small(name: string, on: ActRow | string, open?: OpenMark, part?: string): BeatRow {
    const c = this.t.src.config.creatures.small.find((x) => x.name === name) ?? fail(`\`${name}\` is not in creatures.small.`);
    // A part of the line is looked up by its words: the sentence of `does` that holds them.
    const sentence = part === undefined ? undefined : c.does.split(/(?<=\.)\s+/).find((s) => s.includes(part)) ?? fail(`the \`does\` of \`${name}\` has no words "${part}".`);
    return this.pushBeat({
      creature: c.name, does: -1, words: c.does, ...(sentence === undefined ? {} : { part: sentence }),
      area: this.rows.area, on: typeof on === 'string' ? { state: on } : { act: on.id }, ...(open ? { open } : {}),
    });
  }

  /**
   * The walk's timetable of the two alligators of the escape (./scatter.ts) as the config and the layout have it,
   * for the words of their beat: the boat's metre at which the two make off (`walk.build.scatter.startBoatM`), the
   * unit's own boat speed, and how fast each then makes off at that speed: its line's length over the boat's
   * metres of the run, times the boat's speed.
   */
  scatterTold(): { unit: string; startBoatM: number; boatSpeedMps: number; speedsMps: number[] } {
    const keys = this.t.src.config.walk.build.scatter;
    const boatSpeedMps = this.t.src.config.units[this.rows.unit].build?.boatSpeedMps;
    if (typeof boatSpeedMps !== 'number' || !(boatSpeedMps > 0)) return fail(`\`units.${this.rows.unit}.build.boatSpeedMps\` of the config is ${JSON.stringify(boatSpeedMps)}, no speed above zero.`);
    const solids = this.layoutArea.solids.filter((x) => x.moves && x.line !== undefined && x.line_2 !== undefined);
    if (solids.length !== 1) return fail(`${solids.length} solids of area ${this.rows.area} move and have a \`line\` and a \`line_2\` in world/layout.json; the two alligators are the one.`);
    return { unit: this.rows.unit, startBoatM: keys.startBoatM, boatSpeedMps, speedsMps: [solids[0].line!, solids[0].line_2!].map((line) => (lineLengthM(line) / keys.runBoatM) * boatSpeedMps) };
  }

  /**
   * The walk's timetable of the landing's arrival (./arrival.ts) as the config and the layout have it, for the
   * words of its beat: the seconds of `walk.build.arrival`, and the length of the one `line_before` of the area's
   * solids that move. The timetable itself reads the same key and the same line, and fails where either is wrong.
   */
  arrivalTold(): { lengthM: number; crossSeconds: number; underSeconds: number; hiddenSeconds: number; upSeconds: number } {
    const keys = this.t.src.config.walk.build.arrival;
    if (keys === undefined) return fail('the config has no `walk.build.arrival`.');
    const solids = this.layoutArea.solids.filter((x) => x.moves && x.line_before !== undefined);
    if (solids.length !== 1) return fail(`${solids.length} solids of area ${this.rows.area} move and have a \`line_before\` in world/layout.json; the animal of the arrival is the one.`);
    return { lengthM: lineLengthM(solids[0].line_before!), crossSeconds: keys.crossSeconds, underSeconds: keys.underSeconds, hiddenSeconds: keys.hiddenSeconds, upSeconds: keys.upSeconds };
  }

  private pushBeat(row: BeatRow): BeatRow {
    this.rows.beats.push(row);
    return row;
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
  readonly freeRows: FreeRow[] = [];
  readonly handRows: HandRow[] = [];
  readonly beds: BedRow[] = [];
  readonly noEvent: NoEventRow[] = [];
  readonly wet: string[] = [];
  start: { what: string; cues: string[] } = { what: '', cues: [] };
  private causesUsed = new Set<number>();

  constructor(readonly src: WalkSources) {}

  /** The id of a cue of the sound list, by its name there. */
  cue(name: string): string {
    return (this.src.cues.find((c) => c.name === name) ?? fail(`"${name}" is no cue of the sound list (${this.src.config.elevenlabs.list.file}).`)).id;
  }
  cueWords(id: string): string {
    const c = this.src.cues.find((x) => x.id === id) ?? fail(`the cue \`${id}\` is not in the sound list.`);
    return `${c.id} "${c.name}": "${c.description}"`;
  }
  /** A cue id that a source gives (danger.causes, danger.returnCue): it must be in the sound list. */
  cueById(id: string): string {
    return (this.src.cues.find((c) => c.id === id) ?? fail(`the cue \`${id}\` is not in the sound list (${this.src.config.elevenlabs.list.file}).`)).id;
  }

  /** An act that changes no state. Its answer is the inventory's own line for its mechanism. */
  free(verb: string, o: FreeOptions): FreeRow {
    const m = o.mechanism === undefined ? undefined
      : this.src.inventory.mechanisms.find((x) => x.name === o.mechanism) ?? fail(`\`${o.mechanism}\` is no mechanism of world/inventory.json.`);
    const id = `free:${verb}${o.thing === undefined ? '' : `:${o.thing}`}`;
    if (this.freeRows.some((r) => r.id === id)) fail(`the act \`${id}\` is written twice.`);
    for (const s of o.holds ?? []) if (!this.states.has(s)) fail(`the act \`${id}\` holds in \`${s}\`, which is no state.`);
    const meets = (o.meets ?? []).map(([what, cue]) => ({ what, cue: this.cue(cue) }));
    const row: FreeRow = {
      id, verb, ...(o.thing === undefined ? {} : { thing: o.thing }), holds: o.holds ?? 'every state',
      ...(o.needs ? { needs: o.needs } : {}), ...(o.asks ? { asks: o.asks } : {}),
      ...(m ? { mechanism: m.name } : {}), kit: o.kit, what: o.what, cues: (o.cues ?? []).map((n) => this.cue(n)),
      ...(meets.length ? { meets } : {}), ...(o.open ? { open: o.open } : {}),
    };
    this.freeRows.push(row);
    return row;
  }

  /** An input of the hands and a thing, with its cues. */
  hand(verb: string, thing: string, what: string, cues: string[], meets: [what: string, cue: string, times?: Pick<Meets, 'withinSeconds' | 'leastGapSeconds'>][] = []): void {
    this.handRows.push({
      verb, thing: this.tool(thing), what, cues: cues.map((n) => this.cue(n)),
      ...(meets.length ? { meets: meets.map(([w, c, times]) => ({ what: w, cue: this.cue(c), ...(times ?? {}) })) } : {}),
    });
  }

  /** The times the config gives the rows, each a number above zero: a table is not made from a config that lacks one. */
  times(): ConfigTimes {
    return timesOf(this.src.config, true);
  }

  /** A cue that no act and no event sets off, by its name in the sound list, with the reason. */
  silent(why: string, ...names: string[]): void {
    for (const n of names) this.noEvent.push({ cue: this.cue(n), why });
  }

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

/** The builder with the rows of every written area said, in route order; `upTo` as in buildWalkTable. */
function areasWritten(src: WalkSources, upTo?: number): TableBuilder {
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
  return t;
}

/**
 * Builds the table from the checked config and the world files.
 * `upTo` is for a test: the table of the first areas only.
 */
export function buildWalkTable(src: WalkSources, upTo?: number): WalkTable {
  const t = areasWritten(src, upTo);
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

  everywhere(t);
  const cueNames: Record<string, string> = {};
  for (const c of src.cues) cueNames[c.id] = c.name;

  const lastArea = t.areas[t.areas.length - 1];
  return {
    first: t.areas[0].states[0].id,
    last: lastArea.states[lastArea.states.length - 1].id,
    areas: t.areas,
    tools,
    numbers: {
      tickHz: src.config.clock.tickHz,
      dropSeconds: m.dropSeconds, dropFarM: m.dropFarM, returnSeconds: m.returnSeconds, readDistanceM: m.readDistanceM, hands,
      flashSeconds: src.config.danger.flashSeconds, returnCue: src.config.danger.returnCue, hitsToFall,
    },
    wayForward: m.wayForward,
    start: t.start,
    free: t.freeRows,
    handRows: t.handRows,
    beds: t.beds,
    noEvent: t.noEvent,
    cueNames,
    cueFile: src.config.elevenlabs.list.file,
  };
}

/** Every row of one kind, in route order. */
export const allStates = (t: WalkTable) => t.areas.flatMap((a) => a.states);
/** The states that stand in water, as the areas name them (`wet` in ./areas/), each once: the builder run on the sources. Checks alone call it (the lead's ruling HR-6 of Dec 14, 2026). */
export const wetStatesOf = (src: WalkSources): string[] => [...new Set(areasWritten(src).wet)];

/** The acts of a table laid end to end, kept by the table. */
const actsKept = new WeakMap<WalkTable, ActRow[]>();

/**
 * Every act of a table, in route order. The step of the world and the folders ask for it many times a tick: it is
 * laid end to end once for a table and kept, and laid again where a row of an area's list is no longer the row
 * that was kept in its place (a test that pushes a row onto a copy, hands an area a new list, takes a row out or
 * puts another in its place): every row is looked at, each time, and no list is made where none changed. What is
 * handed back is read and not written.
 */
export function allActs(t: WalkTable): ActRow[] {
  const kept = actsKept.get(t);
  if (kept) {
    let n = 0;
    let same = true;
    for (const a of t.areas) {
      const acts = a.acts;
      for (let i = 0; i < acts.length; i += 1) {
        if (kept[n] !== acts[i]) {
          same = false;
          break;
        }
        n += 1;
      }
      if (!same) break;
    }
    if (same && n === kept.length) return kept;
  }
  const all = t.areas.flatMap((a) => a.acts);
  actsKept.set(t, all);
  return all;
}
export const allMechanisms = (t: WalkTable) => t.areas.flatMap((a) => a.mechanisms);
export const allSetBacks = (t: WalkTable) => t.areas.flatMap((a) => a.setBacks);
export const allMessages = (t: WalkTable) => t.areas.flatMap((a) => a.messages);
export const allBeats = (t: WalkTable) => t.areas.flatMap((a) => a.beats);
export const outlineOf = (t: WalkTable, withOptional = true) =>
  t.areas.flatMap((a) => (withOptional ? a.outline : a.outline.filter((i) => !a.optional.includes(i))));
