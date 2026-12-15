// The copy of the walk's table that a person can read: one Markdown text made from the data, one section an area.
// Pure: the table and the text of the kit's subject file in, the Markdown out.
import { HAND_VERBS } from './step.ts';
import { allActs, allBeats, allMechanisms, allMessages, allSetBacks, allStates } from './table.ts';
import type { ActRow, AreaRows, FreeRow, Input, Meets, OpenMark, WalkTable } from './types.ts';

/**
 * The kit file whose section rules the open points, and that section's heading. Step 1 of Phase 1 names both.
 * SUBJECT_FILE is a path of the repo and no setting: the kit's own file, which the config does not name.
 */
export const SUBJECT_FILE = 'kit/02-SUBJECT.md';
export const POINTS_HEADING = '## Points the pictures do not settle';

function fail(message: string): never {
  throw new Error(`The walk's copy: ${message}`);
}

/** The lines of the subject file that an open mark rests on, counted from 1. */
export function linesOf(mark: OpenMark, subject: string): number[] {
  const lines = subject.split('\n');
  const named = (mark.where ?? []).map((words) => {
    const at = lines.findIndex((l) => l.startsWith(words));
    return at < 0 ? fail(`no line of ${SUBJECT_FILE} starts with "${words}".`) : at + 1;
  });
  // A mark that is no point of the section rests on the lines it names alone.
  if (mark.where && !/^\d+$/.test(mark.point)) return named;
  const start = lines.findIndex((l) => l.trim() === POINTS_HEADING);
  if (start < 0) fail(`${SUBJECT_FILE} has no section "${POINTS_HEADING}".`);
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end < 0) end = lines.length;
  const found: number[] = [];
  for (let i = start + 1; i < end; i += 1) {
    const l = lines[i];
    if (/^\d+$/.test(mark.point)) {
      if (l.startsWith(`${mark.point}. `)) found.push(i + 1);
      // A ruling's line: "- Point 3: ...", "- Points 1, 2, 8 and 9: ...", "- Point 23, added (...): ...".
      const ruling = /^- Points? ([0-9, and]+)/.exec(l);
      if (ruling && Array.from(ruling[1].match(/\d+/g) ?? [], String).includes(mark.point)) found.push(i + 1);
    } else if (l.startsWith(`- ${mark.point}`)) found.push(i + 1);
  }
  if (found.length === 0) fail(`the section "${POINTS_HEADING}" has no line for the point "${mark.point}".`);
  return [...found, ...named];
}

const code = (s: string) => `\`${s}\``;
const list = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const said = (i: { verb: string; thing?: string; seconds?: number }) => `${i.verb}${i.thing === undefined ? '' : ` ${i.thing}`}${i.seconds === undefined ? '' : ` ${i.seconds} s`}`;
const end = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

function openLine(what: string, mark: OpenMark, subject: string): string {
  const at = linesOf(mark, subject);
  const numbered = /^\d+$/.test(mark.point);
  const name = numbered ? `point ${mark.point}` : `"${mark.point}"`;
  const where = `${SUBJECT_FILE}, line${at.length > 1 ? 's' : ''} ${list(at.map(String))}`;
  let rule: string;
  if (numbered && mark.where) rule = `The last line${mark.where.length > 1 ? 's' : ''} named rule${mark.where.length > 1 ? '' : 's'} what sets it off; the point leaves the rest open.`;
  else if (numbered) rule = mark.ruled ? 'The kit rules it so.' : 'The kit leaves it open; this reading is the table\'s.';
  else rule = mark.ruled ? 'It stands as named, beside the lines of the kit it reads.' : 'The mark is the table\'s own, beside the line of the kit it reads.';
  return `- ${what}: ${name} (${where}). The reading taken: ${end(mark.reading)} ${rule}`;
}

/** Cues as the copy names them: the id and the name of the sound list beside it. */
const cueName = (id: string, table: WalkTable) => `${id} "${table.cueNames[id] ?? fail(`the cue ${id} is not in the sound list.`)}"`;
const cuesOf = (ids: string[] | undefined, table: WalkTable) => (ids?.length ? ` Cue${ids.length > 1 ? 's' : ''}: ${list(ids.map((id) => cueName(id, table)))}.` : '');
const timesOfMeet = (m: Meets) => [m.withinSeconds === undefined ? '' : `within ${m.withinSeconds} s`, m.leastGapSeconds === undefined ? '' : `at least ${m.leastGapSeconds} s between two`].filter(Boolean).join(', ');
const meetsOf = (meets: Meets[] | undefined, table: WalkTable) => (meets?.length ? ` By what is met: ${meets.map((m) => `${m.what}, ${cueName(m.cue, table)}${timesOfMeet(m) ? ` (${timesOfMeet(m)})` : ''}`).join('; ')}.` : '');

/** An act, written one way everywhere: the words of its input, with its id beside it. */
const actName = (r: { id: string; verb: string; thing?: string }) => `${code(said(r))} (${code(r.id)})`;

function actLine(r: ActRow, table: WalkTable): string {
  const parts: string[] = [];
  const n = r.needs ?? {};
  if (n.withWalker?.length) parts.push(`${list(n.withWalker)} with the walker, in a hand or where it rides`);
  if (n.inHand?.length) parts.push(`${list(n.inHand)} in a hand`);
  if (n.riding?.length) parts.push(`${list(n.riding)} riding, the hands free`);
  const given = r.gives === undefined ? undefined : table.tools.find((t) => t.id === r.gives);
  if (given && given.hands > 1) parts.push('both hands free: what they hold is stowed or set down first');
  let line = r.from === r.to ? `${actName(r)}: the walker stays in ${code(r.from)}.` : `${actName(r)}: leads to ${code(r.to)}.`;
  if (parts.length) line += ` It asks for ${parts.join('; ')}.`;
  if (r.line) line += ` It is the passing of the line through a set-back point, across the way, going ${r.line === 'out' ? 'out' : 'back'}: the walk sets it off from where the walker's feet are.`;
  if (r.step) line += ` It is a step of the feet, not a place: the two states are one place, and the walk sets it off when the walker's feet have gone the ground of one step (walk.stepLengthM) ${r.step}, from where they stood as the table came to ${code(r.from)} or from the farthest forward they have stood there since.`;
  if (r.head) line += ` It is told by the walker's head, not by a place: he stands where both states are, and the walk sets it off when the walker's eyes are ${r.head === 'under' ? 'below the surface of the water at his feet' : 'at the surface of the water at his feet or above it, or when he stands in no water'}.`;
  if (given) line += ` It puts the ${given.id} in the hand${given.hands > 1 ? 's' : ''}.`;
  if (r.uses) line += ` The ${r.uses} stays there and is not carried on.`;
  if (r.hits) line += ` It is a hit on the ${r.hits}; at the last hit it leads to ${code(r.toWhenDown ?? r.to)}.`;
  if (r.holdsWords?.length) line += ` While it is done, the dropped words of the ${list(r.holdsWords)} wait.`;
  if (r.wayForward) line += ' This is the way forward that is shut.';
  if (r.turn === 'right') line += ' It is in its turn.';
  if (r.turn === 'wrong') line += ' It is out of its turn.';
  line += cuesOf(r.cues, table);
  return `- ${line}`;
}

/** The rows of the outline's inputs, found by following the table from the state the outline has come to. */
function outlineRows(table: WalkTable): Map<Input, ActRow> {
  const rows = new Map<Input, ActRow>();
  const acts = allActs(table);
  const rowAt = (state: string, i: Input) => acts.find((r) => r.from === state && r.verb === i.verb && r.thing === i.thing);
  const inputs = table.areas.flatMap((a) => a.outline);
  let at = table.first;
  for (const [n, i] of inputs.entries()) {
    const r = rowAt(at, i);
    if (!r) continue; // An input of the hands.
    rows.set(i, r);
    at = r.to;
    // A fight's last hit: the outline goes on from where the creature is down.
    const next = inputs.slice(n + 1).find((x) => !(HAND_VERBS as readonly string[]).includes(x.verb));
    if (r.toWhenDown !== undefined && next && !rowAt(r.to, next) && rowAt(r.toWhenDown, next)) at = r.toWhenDown;
  }
  return rows;
}

interface Told { rows: Map<Input, ActRow>; acts: Map<string, ActRow>; words: Map<string, string> }

function areaSection(a: AreaRows, subject: string, table: WalkTable, told: Told): string[] {
  const out: string[] = [];
  // A mark that stands on several rows of the area is printed once, with every row it stands on named.
  const open = new Map<string, { whats: string[]; m: OpenMark }>();
  const mark = (what: string, m: OpenMark | undefined) => {
    if (!m) return;
    const key = openLine('', m, subject);
    const g = open.get(key) ?? { whats: [], m };
    if (!g.whats.includes(what)) g.whats.push(what);
    open.set(key, g);
  };
  out.push(`## Area ${a.area} · ${a.name} (${code(a.unit)})`, '');

  out.push('States:', '');
  for (const s of a.states) {
    const notes = [s.room ? `in the room of ${code(s.room)}` : '', s.place ? `the same place as ${code(s.place)}` : '', s.stop !== undefined ? `made by a preset, it stands at stop ${s.stop} of the area's path in ${code('world/layout.json')}, counted from 0` : '', s.enters !== undefined ? `a preset of its own name starts the world in it, at stop ${s.enters.stop} of the area's path, counted from 0` : '', s.noReach ? 'a thing let go here cannot be reached' : ''].filter(Boolean);
    out.push(`- ${code(s.id)}: ${s.what}${notes.length ? ` (${notes.join('; ')})` : ''}.`);
    mark(`The state ${code(s.id)}`, s.open);
  }

  const acts = a.acts.filter((r) => r.by === 'walker');
  out.push('', 'What the walker does to move on:', '');
  let from = '';
  for (const r of acts) {
    if (r.from !== from) { from = r.from; out.push(`- In ${code(from)}:`); }
    out.push(`  ${actLine(r, table)}`);
    mark(r.turn === 'wrong' ? `An act out of its turn (${code(r.verb)})` : `The act ${actName(r)}`, r.open);
  }
  if (a.outline.length) {
    const optional = new Set(a.optional.map(said));
    const name = (i: Input) => { const r = told.rows.get(i); return r ? actName(r) : `${code(said(i))} (the hands)`; };
    out.push('', `The outline here: ${a.outline.map((i) => `${name(i)}${i.ifHere ? ' (if the creature still stands)' : ''}`).join('; ')}.${a.optional.length ? ` This side way may be left out: ${[...optional].map(code).join('; ')}.` : ''}`);
  }

  if (a.mechanisms.length) {
    out.push('', 'Mechanisms:', '');
    for (const m of a.mechanisms) {
      const by = [...m.setOffBy.map((id) => { const r = told.acts.get(id); return r ? actName(r) : code(id); }), ...(m.hands ?? []).map((v) => `the hand input ${code(v)}`)];
      out.push(`- ${m.id}. Set off by ${list(by)}. It changes: ${end(m.changes)}${m.lastsSeconds === undefined ? '' : ` It takes ${m.lastsSeconds} s.`}${cuesOf(m.cues, table)}${m.cuesLater ? ' Given when it happens, after the act, by the unit\'s system.' : ''}${m.cuesAtEvents ? ' Given by the unit\'s system, each at the tick and the place of an event of its own, as often as it happens; the act gives none.' : ''}`);
      mark(`The mechanism "${m.id}"`, m.open);
    }
  }
  if (a.setBacks.length) {
    out.push('', 'Set-backs:', '');
    for (const s of a.setBacks) {
      out.push(`- ${s.id}. The cause: ${s.what}. Cues: ${cueName(s.cue, table)} at the flash${s.cues.filter((c) => c !== s.cue).map((c) => `, ${cueName(c, table)} on the return`).join('')}. It gets the walker in ${list(s.obstacle.map(code))} and puts the walker in ${code(s.to)}, at the point [${s.point.join(', ')}] of ${code(s.pointUnit)}.`);
      mark(`The set-back "${s.id}"`, s.open);
    }
  }
  if (a.messages.length) {
    out.push('', 'Pick-up messages:', '');
    for (const m of a.messages) {
      out.push(`- ${code(m.id)}, "${m.words}" It shows: ${end(m.shows)} It clears: ${end(m.clears)}${cuesOf(m.cues, table)}`);
      mark(`The message ${code(m.id)}`, m.open);
    }
  }
  if (a.beats.length) {
    out.push('', 'Creature beats:', '');
    // The beats of one creature that are the same words stand in one line, and the words stand once in the whole copy.
    const groups = new Map<string, typeof a.beats>();
    for (const b of a.beats) {
      const key = `${b.creature}|${b.does}|${b.part ?? ''}|${(b.cues ?? []).join(' ')}`;
      groups.set(key, [...(groups.get(key) ?? []), b]);
    }
    for (const [key, beats] of groups) {
      const b = beats[0];
      const atActs = beats.flatMap((x) => ('act' in x.on ? [x.on.act] : [])).map((id) => { const r = told.acts.get(id); return r ? actName(r) : code(id); });
      const atStates = beats.flatMap((x) => ('state' in x.on ? [x.on.state] : [])).map(code);
      const on = [atActs.length ? `at ${list(atActs)}` : '', atStates.length ? `as the walker comes to ${list(atStates)}` : ''].filter(Boolean).join(', and ');
      const first = told.words.get(key);
      out.push(`- The ${b.creature}, ${on}: ${first === undefined ? end(b.part ?? b.words) : `the same words as in area ${first}.`}${b.lastsSeconds === undefined ? '' : ` It lasts ${b.lastsSeconds} s.`}${b.goes === undefined ? '' : ` In that state it goes by the walk's timetable: ${end(b.goes)}`}${b.then === undefined ? '' : ` In that state it begins later: ${end(b.then)}`}${cuesOf(b.cues, table)}${beats.some((x) => x.cuesLater) ? ` Given by the ${b.creature}'s own code, from its body, once each time this begins, which may be before the act or after it; the act gives no cue of it.` : ''}${beats.some((x) => x.open?.ruled) ? ' The words are the config\'s; a ruling reads them, under the open points below.' : ''}`);
      if (first === undefined) told.words.set(key, a.area);
      mark(`The beats of the ${b.creature}`, b.open);
    }
  }
  out.push('', 'Open points:', '');
  out.push(...(open.size ? [...open.values()].map((g) => openLine(list(g.whats.map((w, i) => (i ? `${w[0].toLowerCase()}${w.slice(1)}` : w))), g.m, subject)) : ['- None.']), '');
  return out;
}

/** The line of the kit's table "What the walker can do" that a row names by its first words: its number and its own words of what answers. */
function kitAnswer(f: FreeRow, subject: string): string {
  const lines = subject.split('\n');
  const i = lines.findIndex((l) => l.startsWith(f.kit));
  if (i < 0) fail(`no line of ${SUBJECT_FILE} starts with "${f.kit}".`);
  const cells = lines[i].split('|').map((c) => c.trim()).filter(Boolean);
  const words = lines[i].startsWith('|') ? cells[cells.length - 1] : lines[i].replace(/^- /, '');
  return `${SUBJECT_FILE}, line ${i + 1}: "${words}"`;
}

/** The marks of the beds: one line a mark, with every bed it stands on named. */
function bedMarks(table: WalkTable, subject: string): string[] {
  const marks = new Map<string, { beds: string[]; m: OpenMark }>();
  for (const b of table.beds) {
    if (!b.open) continue;
    const key = openLine('', b.open, subject);
    const g = marks.get(key) ?? { beds: [], m: b.open };
    g.beds.push(cueName(b.cue, table));
    marks.set(key, g);
  }
  return [...marks.values()].map((g) => openLine(`The bed${g.beds.length > 1 ? 's' : ''} ${list(g.beds)}`, g.m, subject));
}

/** The rows that belong to no one area: the acts that change no state, the cues of the hands' inputs, and the beds that an event starts and ends. */
function everywhereSection(table: WalkTable, subject: string, told: Told): string[] {
  const out: string[] = ['## Acts that change no state', ''];
  out.push('These rows are a kind of their own. Each is an act of the walker\'s that the world answers and that leaves the state as it was: the step of the table gives the walker back unchanged, with the cues. Where the cue depends on what a thing meets, the row names every cue, and the world gives the one of what was met, at the place of contact. No state of the table holds a ground kind.', '');
  const marks: string[] = [];
  for (const f of table.free) {
    const where = f.holds === 'every state' ? 'It holds in every state' : `It holds in ${list(f.holds.map(code))}`;
    const asks = [f.needs?.inHand?.length ? `the ${list(f.needs.inHand)} in a hand` : '', f.asks ?? ''].filter(Boolean).join('; ');
    out.push(`- ${actName(f)}: ${end(f.what)} ${where}${f.mechanism ? `; ${code('world/inventory.json')} has it as "${f.mechanism}"` : ''}. It asks for ${asks === '' ? 'nothing' : asks}. What answers, in the kit's words (${kitAnswer(f, subject)}).${cuesOf(f.cues, table)}${meetsOf(f.meets, table)} The state stays as it was.`);
    if (f.open) marks.push(openLine(`The act ${actName(f)}`, f.open, subject));
  }
  out.push(...(marks.length ? ['', ...marks] : []));
  out.push('', 'The hand inputs and their cues. What an input does to the walker\'s hands is told above, under the things the walker carries; these lines name what sounds:', '');
  for (const h of table.handRows) out.push(`- ${code(`${h.verb} ${h.thing}`)}: ${end(h.what)}${cuesOf(h.cues, table)}${meetsOf(h.meets, table)}`);
  out.push('', '## Beds that an event starts and ends', '');
  for (const b of table.beds) {
    const name = (id: string) => { const r = told.acts.get(id); return r ? actName(r) : code(id); };
    out.push(`- ${cueName(b.cue, table)}: starts at ${name(b.starts)}; ${b.ends.length ? `ends at ${b.ends.map(name).join(' or at ')}` : 'runs to the end of the walk'}.`);
  }
  out.push('', 'Open points:', '', ...(bedMarks(table, subject).length ? bedMarks(table, subject) : ['- None.']), '');
  return out;
}

/** The foot of the copy: the cues that no act of the walker and no event of the walk sets off, each with its reason. */
function noEventLines(table: WalkTable): string[] {
  const out = ['## Cues with no event', '', `No act of the walker and no event of the walk sets these ${table.noEvent.length} cues off. Every other cue of the sound list is named above by the row that sets it off, and none stands in both places: a test reads the list's own file and proves it.`, ''];
  const reasons = new Map<string, string[]>();
  for (const n of table.noEvent) reasons.set(n.why, [...(reasons.get(n.why) ?? []), n.cue]);
  for (const [why, cues] of reasons) out.push(`- ${why[0].toUpperCase()}${why.slice(1)}: ${list(cues.map((c) => cueName(c, table)))}.`);
  out.push('');
  return out;
}

const tellOf = (table: WalkTable): Told => ({ rows: outlineRows(table), acts: new Map(allActs(table).map((r) => [r.id, r])), words: new Map() });

/** The lines of the kit that the table of Phase 1 left to Phase 2, each looked up by the words it starts with, and where each stands now. */
const LATER: { what: string; from: string; to?: string; now: string }[] = [
  {
    what: 'The timing of the logs: what counts as passable, and the check that is run on it', from: 'A log can be dodged or cut down.', to: '- The check is run in Phase 2 on stand-in logs',
    now: 'the check is `src/walk/logs.test.ts`. It runs on the logs of the unit\'s own folder where a system hands them in, and on stand-in logs where none does; its last line says which. It is given the swing\'s time and phase, the reach of the spikes and the walker\'s line from `walk.build` (`logSwingSeconds`, `logSwingPhaseTurns`, `logSpikeReachM`, `logLineSide`, `logLineGapFromWallM`, `logLineStepInAlongM`), and the swing\'s width from `world/layout.json`',
  },
  {
    what: 'The timing of the spider\'s strike', from: 'The spider shows each strike before it comes',
    now: 'the drop after a set-back comes not sooner than `walk.build.spiderDropAfterReturnSeconds` after the return, read by `spiderDropTicks` in `src/walk/timing.ts`, and not before the walker stands off from the place it lands on (`kit/addenda/008-the-layouts-sixth-pass.md`, rule 10), which the creature tests. How long the spider rears before a strike is the creature\'s own, in `src/creatures/`, and is not in the walk',
  },
  {
    what: 'The timing of the water, of the round door and of what falls in the escape', from: '- The water gets the walker when it closes over his eyes', to: '- Nothing that falls in the escape lands on the walker',
    now: 'the rule of the water\'s rise is `standingRiseMps` and `waterNext` in `src/walk/timing.ts`, with `walk.build.escapeWaterStandingTimes` and `walk.build.escapeWaterHeldBelowEyesM`; the escape\'s unit calls it for each room with the room\'s own time. The round door and what falls are mechanisms of the unit\'s own folder, and their timing is not in the walk',
  },
  {
    what: 'Whether a walker who waits in the escape is caught', from: '- The water gains on a walker who stops or turns back',
    now: 'he is. The table has no row for it, because no set-back leads to a state of its own obstacle; the walk does it: a walker who stands on a set-back point with its room\'s water over his eyes is put back on that point, and the room is put back (`src/walk/state.ts`, `src/walk/going.test.ts`)',
  },
  {
    what: 'The metres of the pick-up messages', from: '- The way forward stays shut until the walker has them all', to: '- Dropped: after `messages.dropSeconds`',
    now: '`wordsPlace` in `src/walk/words.ts` reads `messages.dropFarM` and `messages.readDistanceM` from the table\'s numbers and says where the dropped words show',
  },
  {
    what: 'How far the stone disc is turned before it locks: a number for the config. The table has the turning as one act with a length, and no measure of it', from: '| Finds, carries, fits and turns the stone disc',
    now: 'the number is in the config, `units.gate.build.disc.turnHomeDeg`, and is read by the mechanism of the gate in its unit\'s folder, which reports the act `turn` to the table when the disc locks. The walk has no measure of it',
  },
  {
    what: 'The rows of the side room from the ledge at every count of rings pulled', from: '- Area 7: The stair comes down into waist-deep water',
    now: 'the table has them: the side room is entered from every state of the flooded room in which the walker stands on the ledge, and he comes back to the state he left',
  },
];

function laterLines(subject: string): string[] {
  const lines = subject.split('\n');
  const at = (words: string) => { const i = lines.findIndex((l) => l.startsWith(words)); return i < 0 ? fail(`no line of ${SUBJECT_FILE} starts with "${words}".`) : i + 1; };
  return LATER.map((l) => `- ${l.what} (${SUBJECT_FILE}, ${l.to === undefined ? `line ${at(l.from)}` : `lines ${at(l.from)} to ${at(l.to)}`}). Now: ${l.now}.`);
}

/**
 * The readings of the kit that the builder of the walk took where the kit leaves the rule to the builder, and that stand
 * for Phase 2 by the lead's ruling. Each is looked up in the kit by the words its lines start with.
 */
export const READINGS: { what: string; lines: string[]; reading: string; where: string }[] = [
  {
    what: '`waterNext`, the rise of the water in a room of the escape', lines: ['- The water gets the walker when it closes over his eyes', '- The water gains on a walker who stops or turns back'],
    reading: 'the water gains, at the standing rise, in every tick in which the walker came no nearer the way out. Through the stand after a set-back the escape holds the water, in its own file (`src/scenes/escape/system.ts`, `stood`). While he comes nearer, however slowly, it rises no higher than `walk.build.escapeWaterHeldBelowEyesM` below the lower of his eyes and the eyes he will have on the lowest floor of the way out still ahead of him in the room, which the room\'s owner reads from the layout and hands in (the lead\'s ruling of Dec 3, 2026, 10:04 AM MT). It never falls: it rises or holds, so he wades down a flight into deeper water. Every caller hands those eyes in: the rule of before, with the ceiling under his eyes now alone, is gone',
    where: '`src/walk/timing.ts`, proved by `src/walk/timing.test.ts`',
  },
  {
    what: '`wordsPlace`, where the dropped words of a thing stand', lines: ['- The way forward stays shut until the walker has them all', '- Dropped: after `messages.dropSeconds`'],
    reading: 'the words stand above the thing while the walker is no more than `messages.dropFarM` from it, measured on the plan. Beyond that, and at the shut way forward however near the thing lies, they stand before him at `messages.readDistanceM` from his eyes, at their height, in the direction of the thing, and never beyond the thing itself',
    where: '`src/walk/words.ts`, proved by `src/walk/timing.test.ts`',
  },
  {
    what: 'The catch of the escape, done by the walk and not as a row of the table', lines: ['- The water gains on a walker who stops or turns back'],
    reading: 'a walker who waits in the escape is caught. No row of the table says so, because no set-back leads to a state of its own obstacle: the walk does it. With the water of his room over his eyes he is put back on that room\'s set-back point, even where he stands on it, and the room is put back',
    where: '`src/walk/state.ts`, proved by `src/walk/going.test.ts`',
  },
  {
    what: 'The torrent of the escape, which moves nothing', lines: ['- Nothing that falls in the escape lands on the walker', '- The walker is moved only by their own walking'],
    reading: 'the torrent may hit the walker. It is no set-back, the walk moves neither his body nor his view for it, and no state of the walk changes (the manager\'s call of Dec 2, 2026, 9:31 PM MT, as the lead passed it on, which the row of the mechanism carries)',
    where: 'the mechanism of the wave in `src/walk/areas/09-escape.ts`; the moving walk has nothing that pushes',
  },
];

function readingLines(subject: string): string[] {
  const lines = subject.split('\n');
  const at = (words: string) => { const i = lines.findIndex((l) => l.startsWith(words)); return i < 0 ? fail(`no line of ${SUBJECT_FILE} starts with "${words}".`) : i + 1; };
  const out = ['## The builder\'s readings that stand for Phase 2', '', `Where the kit leaves a rule to the builder, the builder of the walk read it as follows. By the lead's ruling of Dec 3, 2026, 1:28 AM MT, each of these ${READINGS.length} stands for Phase 2 as the builder's reading, until the builder of a unit or the lead reads the kit otherwise:`, ''];
  for (const r of READINGS) out.push(`- ${r.what} (${SUBJECT_FILE}, ${r.lines.length === 1 ? 'line' : 'lines'} ${list(r.lines.map((l) => String(at(l))))}). The builder's reading: ${r.reading}. It is in ${r.where}.`);
  out.push('');
  return out;
}

/** Every marked row of the table, as the lines of the copy name them. */
export function openPoints(table: WalkTable, subject: string): string[] {
  const out: string[] = [];
  for (const a of table.areas) {
    const lines = areaSection(a, subject, table, tellOf(table));
    const from = lines.lastIndexOf('Open points:');
    for (const l of lines.slice(from + 2)) if (l.startsWith('- ') && l !== '- None.') out.push(`- Area ${a.area}. ${l.slice(2)}`);
  }
  for (const l of bedMarks(table, subject)) out.push(`- The beds. ${l.slice(2)}`);
  return out;
}

/** The counts of the table's rows. An act is a row the walker does; a set-back's own rows are counted with the set-backs. */
export function counts(table: WalkTable): Record<string, number> {
  return {
    areas: table.areas.length,
    states: allStates(table).length,
    acts: allActs(table).filter((r) => r.by === 'walker').length,
    mechanisms: allMechanisms(table).length,
    'set-backs': allSetBacks(table).length,
    messages: allMessages(table).length,
    'creature beats': allBeats(table).length,
    'acts that change no state': table.free.length,
  };
}

/** The whole copy. */
export function renderCopy(table: WalkTable, subject: string): string {
  const n = table.numbers;
  const c = counts(table);
  const toHand = list(table.tools.filter((t) => t.returnPlace === 'hand').map((t) => `the ${t.id}`));
  const out: string[] = [
    '# The walk on paper', '',
    'This file is made from the data under `src/walk/` by `node src/walk/write-copy.mjs`. It is not written by hand: a test fails when it is stale.', '',
    `The table has ${Object.entries(c).map(([k, v]) => `${v} ${k}`).join(', ')}. The walk starts in ${code(table.first)} and ends in ${code(table.last)}.`, '',
    `The start of the walk. Before the walker's first act: ${end(table.start.what)}${cuesOf(table.start.cues, table)}`, '',
    `The cues. Every row that sets something off names its cues, by the ids of ${code(table.cueFile)} with the name the list gives each. An act that moves the walker on is walked, waded or run: the cues of the feet go with its steps by the ground they meet, and the row ${code('step')} under "Acts that change no state" names them once. The cues that nothing sets off stand at the foot, each with its reason.`, '',
    'How to read it. A state is where the walker stands and what is done so far. An act is what the walker does there; it leads to the next state. The step of the table takes a state and an act and gives the next state and what happened. An act is written as the words of its input with its id beside it, `verb thing` (`state:verb:thing`).', '',
    `What ${code('caught')} is. It is no act of the walker's: it is the row by which a set-back gets him, in the states its set-back names. In the world the picture flashes once, for ${n.flashSeconds} s, and the walker stands at the set-back's point, in the state the row leads to (cue ${n.returnCue}). There is no health bar and no end of the walk. A thing with a place to ride that was down or out of reach rides again; ${toHand} is in the hand; a fight starts again with the creature whole. A set-back with more rows than one is one obstacle, for states that differ only in what is already done.`, '',
    '## The things the walker carries', '',
  ];
  for (const t of table.tools) {
    out.push(`- The ${t.name} (${code(t.id)}). Found in ${code(t.foundIn)}. ${t.ridesAt === null ? 'It has no place to ride' : `It rides at ${t.ridesAt}`}; held, it fills ${t.hands === 1 ? 'one hand' : `both hands, so both must be free before it is taken or picked up: the things that ride are stowed first`}. ${t.mustCarry ? 'The way forward is shut without it. ' : ''}Where it cannot be reached, it comes back after ${n.returnSeconds} s to: ${end(t.returnsTo)}`);
  }
  out.push(
    '', `The way forward: ${end(table.wayForward)}`, '',
    `The hand inputs, which hold in every state: ${list(HAND_VERBS.map(code))}. ${code('stow')} puts a thing where it rides, ${code('hold')} takes it in the hand, ${code('set down')} lays it within reach, ${code('pick up')} takes it up again, ${code('lose')} lets it go where it cannot be reached, and ${code('wait')} lets seconds pass.`, '',
    `The hands. The walker has ${n.hands} hands. ${code('hold')}, ${code('pick up')} and an act that takes a thing are refused while the hands it needs are full. A thing that comes back to a hand by itself (${toHand}) takes the hand that held it, or the other if that one is full; if both are full, what the first hand holds goes to the place where it rides, or is let fall where it has no such place, and the thing takes that hand.`, '',
    `Where a thing lies. A thing set down lies in the state it was set down in, and ${code('pick up')} is good only in that place; states that are the same place say so. A walker who has gone on walks back to it by the rows named ${code('walk back')}. Under the water of the escape, and in the boat as it is carried off, a thing let go cannot be reached. A reading of the table's own, which the kit's list of such places does not name: a thing that lies where no row of the walker's leads back is out of reach too, so it shows no words and comes back, and nobody is stuck. The lead ruled on Dec 2, 2026, 10:20 PM MT that this reading stands: it is ${code('messages.unreachable')}'s "behind a shut door" in the table's own terms, for where the walker cannot go back, the thing cannot be reached. It stays marked as a reading.`, '',
    `The stone disc and the way back. No row hands the walker a thing where it does not lie, and the table has no row named ${code('fetch')}: at the first check that row stood at the socket and put the disc in the hands there, and it is gone. A walker who comes to the gate without the disc finds the way forward shut, walks back by the rows named ${code('walk back')} to the shallows where the disc lies, and lifts it there with ${code('take disc')}. A disc lifted out of the shallows is the only lifting that names the cue of the mud letting go.`, '',
    `The times: the dropped words show after ${n.dropSeconds} s, and once more beyond ${n.dropFarM} m; a thing that cannot be reached is back after ${n.returnSeconds} s, with no words; words are read at ${n.readDistanceM} m. A set-back is one flash of ${n.flashSeconds} s (cue ${n.returnCue} on the return). ${Object.entries(n.hitsToFall).map(([k, v]) => `The ${k} falls after ${v.min === v.max ? v.min : `${v.min} or ${v.max}`} hits; the seed draws which.`).join(' ')}`, '',
  );
  const told = tellOf(table);
  for (const a of table.areas) out.push(...areaSection(a, subject, table, told));
  out.push(...everywhereSection(table, subject, told));
  out.push('## Every open point, in route order', '');
  out.push(...openPoints(table, subject), '');
  out.push('## Left for Phase 2, and where each stands', '', 'These lines of the kit were not in the table of Phase 1, or only in part. Each is followed by where it stands now, in the moving walk:', '');
  out.push(...laterLines(subject), '');
  out.push(...noEventLines(table));
  out.push(...readingLines(subject));
  return out.join('\n');
}
