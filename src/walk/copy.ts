// The copy of the walk's table that a person can read: one Markdown text made from the data, one section an area.
// Pure: the table and the text of the kit's subject file in, the Markdown out.
import { HAND_VERBS } from './step.ts';
import { allActs, allBeats, allMechanisms, allMessages, allSetBacks, allStates } from './table.ts';
import type { ActRow, AreaRows, Input, OpenMark, WalkTable } from './types.ts';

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
  if (given) line += ` It puts the ${given.id} in the hand${given.hands > 1 ? 's' : ''}.`;
  if (r.uses) line += ` The ${r.uses} stays there and is not carried on.`;
  if (r.hits) line += ` It is a hit on the ${r.hits}; at the last hit it leads to ${code(r.toWhenDown ?? r.to)}.`;
  if (r.holdsWords?.length) line += ` While it is done, the dropped words of the ${list(r.holdsWords)} wait.`;
  if (r.wayForward) line += ' This is the way forward that is shut.';
  if (r.turn === 'right') line += ' It is in its turn.';
  if (r.turn === 'wrong') line += ' It is out of its turn.';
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
    const notes = [s.room ? `in the room of ${code(s.room)}` : '', s.place ? `the same place as ${code(s.place)}` : '', s.noReach ? 'a thing let go here cannot be reached' : ''].filter(Boolean);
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
      out.push(`- ${m.id}. Set off by ${list(by)}. It changes: ${end(m.changes)}`);
      mark(`The mechanism "${m.id}"`, m.open);
    }
  }
  if (a.setBacks.length) {
    out.push('', 'Set-backs:', '');
    for (const s of a.setBacks) {
      out.push(`- ${s.id}. The cause: ${s.what} (cue ${s.cue}). It gets the walker in ${list(s.obstacle.map(code))} and puts the walker in ${code(s.to)}, at the point [${s.point.join(', ')}] of ${code(s.pointUnit)}.`);
      mark(`The set-back "${s.id}"`, s.open);
    }
  }
  if (a.messages.length) {
    out.push('', 'Pick-up messages:', '');
    for (const m of a.messages) {
      out.push(`- ${code(m.id)}, "${m.words}" It shows: ${end(m.shows)} It clears: ${end(m.clears)}`);
      mark(`The message ${code(m.id)}`, m.open);
    }
  }
  if (a.beats.length) {
    out.push('', 'Creature beats:', '');
    // The beats of one creature that are the same words stand in one line, and the words stand once in the whole copy.
    const groups = new Map<string, typeof a.beats>();
    for (const b of a.beats) {
      const key = `${b.creature}|${b.does}|${b.part ?? ''}`;
      groups.set(key, [...(groups.get(key) ?? []), b]);
    }
    for (const [key, beats] of groups) {
      const b = beats[0];
      const atActs = beats.flatMap((x) => ('act' in x.on ? [x.on.act] : [])).map((id) => { const r = told.acts.get(id); return r ? actName(r) : code(id); });
      const atStates = beats.flatMap((x) => ('state' in x.on ? [x.on.state] : [])).map(code);
      const on = [atActs.length ? `at ${list(atActs)}` : '', atStates.length ? `as the walker comes to ${list(atStates)}` : ''].filter(Boolean).join(', and ');
      const first = told.words.get(key);
      out.push(`- The ${b.creature}, ${on}: ${first === undefined ? end(b.part ?? b.words) : `the same words as in area ${first}.`}`);
      if (first === undefined) told.words.set(key, a.area);
      mark(`The beats of the ${b.creature}`, b.open);
    }
  }
  out.push('', 'Open points:', '');
  out.push(...(open.size ? [...open.values()].map((g) => openLine(list(g.whats.map((w, i) => (i ? `${w[0].toLowerCase()}${w.slice(1)}` : w))), g.m, subject)) : ['- None.']), '');
  return out;
}

const tellOf = (table: WalkTable): Told => ({ rows: outlineRows(table), acts: new Map(allActs(table).map((r) => [r.id, r])), words: new Map() });

/** The lines of the kit that the table leaves to Phase 2, each looked up by the words it starts with. */
const LATER: { what: string; from: string; to?: string }[] = [
  { what: 'The timing of the logs: what counts as passable, and the check that is run on it', from: 'A log can be dodged or cut down.', to: '- The check is run in Phase 2 on stand-in logs' },
  { what: 'The timing of the spider\'s strike', from: 'The spider shows each strike before it comes' },
  { what: 'The timing of the water, of the round door and of what falls in the escape', from: '- The water gets the walker when it closes over his eyes', to: '- Nothing that falls in the escape lands on the walker' },
  { what: 'Whether a walker who waits in the escape is caught: the table has no row for it', from: '- The water gains on a walker who stops or turns back' },
  { what: 'The metres of the pick-up messages: the table has their words and what shows and clears them, and no distance', from: '- The way forward stays shut until the walker has them all', to: '- Dropped: after `messages.dropSeconds`' },
  { what: 'The rows of the side room from the ledge at every count of rings pulled', from: '- Area 7: The stair comes down into waist-deep water' },
];

function laterLines(subject: string): string[] {
  const lines = subject.split('\n');
  const at = (words: string) => { const i = lines.findIndex((l) => l.startsWith(words)); return i < 0 ? fail(`no line of ${SUBJECT_FILE} starts with "${words}".`) : i + 1; };
  return LATER.map((l) => `- ${l.what} (${SUBJECT_FILE}, ${l.to === undefined ? `line ${at(l.from)}` : `lines ${at(l.from)} to ${at(l.to)}`}).`);
}

/** Every marked row of the table, as the lines of the copy name them. */
export function openPoints(table: WalkTable, subject: string): string[] {
  const out: string[] = [];
  for (const a of table.areas) {
    const lines = areaSection(a, subject, table, tellOf(table));
    const from = lines.lastIndexOf('Open points:');
    for (const l of lines.slice(from + 2)) if (l.startsWith('- ') && l !== '- None.') out.push(`- Area ${a.area}. ${l.slice(2)}`);
  }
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
    `Where a thing lies. A thing set down lies in the state it was set down in, and ${code('pick up')} is good only in that place; states that are the same place say so. A walker who has gone on walks back to it by the rows named ${code('walk back')}. Under the water of the escape, and in the boat as it is carried off, a thing let go cannot be reached. A reading of the table's own, which the kit's list of such places does not name: a thing that lies where no row of the walker's leads back is out of reach too, so it shows no words and comes back, and nobody is stuck.`, '',
    `The times: the dropped words show after ${n.dropSeconds} s, and once more beyond ${n.dropFarM} m; a thing that cannot be reached is back after ${n.returnSeconds} s, with no words; words are read at ${n.readDistanceM} m. A set-back is one flash of ${n.flashSeconds} s (cue ${n.returnCue} on the return). ${Object.entries(n.hitsToFall).map(([k, v]) => `The ${k} falls after ${v.min === v.max ? v.min : `${v.min} or ${v.max}`} hits; the seed draws which.`).join(' ')}`, '',
  );
  const told = tellOf(table);
  for (const a of table.areas) out.push(...areaSection(a, subject, table, told));
  out.push('## Every open point, in route order', '');
  out.push(...openPoints(table, subject), '');
  out.push('## Left for Phase 2', '', 'For the owner of the moving. These lines of the kit are not in the table, or only in part:', '');
  out.push(...laterLines(subject), '');
  return out.join('\n');
}
