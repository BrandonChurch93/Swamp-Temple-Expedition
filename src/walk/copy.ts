// The copy of the walk's table that a person can read: one Markdown text made from the data, one section an area.
// Pure: the table and the text of the kit's subject file in, the Markdown out.
import { HAND_VERBS } from './step.ts';
import { allActs, allBeats, allMechanisms, allMessages, allSetBacks, allStates } from './table.ts';
import type { ActRow, AreaRows, OpenMark, WalkTable } from './types.ts';

/** The kit file whose section rules the open points, and that section's heading. Step 1 of Phase 1 names both. */
export const SUBJECT_FILE = 'kit/02-SUBJECT.md';
export const POINTS_HEADING = '## Points the pictures do not settle';

function fail(message: string): never {
  throw new Error(`The walk's copy: ${message}`);
}

/** The lines of the subject file that an open mark rests on, counted from 1. */
export function linesOf(mark: OpenMark, subject: string): number[] {
  const lines = subject.split('\n');
  if (mark.where) {
    return mark.where.map((words) => {
      const at = lines.findIndex((l) => l.startsWith(words));
      return at < 0 ? fail(`no line of ${SUBJECT_FILE} starts with "${words}".`) : at + 1;
    });
  }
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
  return found;
}

const code = (s: string) => `\`${s}\``;
const list = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const said = (i: { verb: string; thing?: string; seconds?: number }) => `${i.verb}${i.thing === undefined ? '' : ` ${i.thing}`}${i.seconds === undefined ? '' : ` ${i.seconds} s`}`;
const end = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

function openLine(what: string, mark: OpenMark, subject: string): string {
  const at = linesOf(mark, subject);
  const name = /^\d+$/.test(mark.point) ? `point ${mark.point}` : `"${mark.point}"`;
  const where = `${SUBJECT_FILE}, line${at.length > 1 ? 's' : ''} ${list(at.map(String))}`;
  return `- ${what}: ${name} (${where}). The reading taken: ${end(mark.reading)} ${mark.ruled ? (mark.where ? 'The call rules it so; the lines named are the kit\'s two that it reads together.' : 'The kit rules it so.') : 'The kit leaves it open; this reading is the table\'s.'}`;
}

function actLine(r: ActRow): string {
  const parts: string[] = [];
  const n = r.needs ?? {};
  if (n.withWalker?.length) parts.push(`${list(n.withWalker)} with the walker, in a hand or where it rides`);
  if (n.inHand?.length) parts.push(`${list(n.inHand)} in a hand`);
  if (n.riding?.length) parts.push(`${list(n.riding)} riding, the hands free`);
  let line = r.from === r.to
    ? `In ${code(r.from)} the walker can ${code(said(r))} and stays there.`
    : `From ${code(r.from)}, ${code(said(r))} leads to ${code(r.to)}.`;
  if (parts.length) line += ` It asks for ${parts.join('; ')}.`;
  if (r.gives) line += ` It puts the ${r.gives} in the hand.`;
  if (r.uses) line += ` The ${r.uses} stays there and is not carried on.`;
  if (r.hits) line += ` It is a hit on the ${r.hits}; at the last hit it leads to ${code(r.toWhenDown ?? r.to)}.`;
  if (r.holdsWords?.length) line += ` While it is done, the dropped words of the ${list(r.holdsWords)} wait.`;
  if (r.wayForward) line += ' This is the way forward that is shut.';
  return `- ${line}`;
}

function areaSection(a: AreaRows, subject: string): string[] {
  const out: string[] = [];
  const open: string[] = [];
  const mark = (what: string, m: OpenMark | undefined) => { if (m) open.push(openLine(what, m, subject)); };
  out.push(`## Area ${a.area} · ${a.name} (${code(a.unit)})`, '');

  out.push('States:', '');
  for (const s of a.states) {
    const notes = [s.room ? `in the room of ${code(s.room)}` : '', s.noReach ? 'a thing let go here cannot be reached' : ''].filter(Boolean);
    out.push(`- ${code(s.id)}: ${s.what}${notes.length ? ` (${notes.join('; ')})` : ''}.`);
    mark(`The state ${code(s.id)}`, s.open);
  }

  const acts = a.acts.filter((r) => r.by === 'walker');
  out.push('', 'What the walker does to move on:', '');
  for (const r of acts) { out.push(actLine(r)); mark(`The act ${code(r.id)}`, r.open); }
  if (a.outline.length) {
    const optional = new Set(a.optional.map(said));
    out.push('', `The outline here: ${a.outline.map((i) => `${said(i)}${i.ifHere ? ' (if the creature still stands)' : ''}`).join('; ')}.${a.optional.length ? ` This side way may be left out: ${[...optional].join('; ')}.` : ''}`);
  }

  if (a.mechanisms.length) {
    out.push('', 'Mechanisms:', '');
    for (const m of a.mechanisms) {
      const by = [...m.setOffBy.map(code), ...(m.hands ?? []).map((v) => `the hand input ${code(v)}`)];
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
    for (const b of a.beats) {
      const on = 'act' in b.on ? `at the act ${code(b.on.act)}` : `as the walker comes to ${code(b.on.state)}`;
      out.push(`- The ${b.creature}, ${on}: ${end(b.words)}`);
      mark(`The beat of the ${b.creature} ${on}`, b.open);
    }
  }
  out.push('', 'Open points:', '');
  out.push(...(open.length ? [...new Set(open)] : ['- None.']), '');
  return out;
}

/** Every marked row of the table, as the lines of the copy name them. */
export function openPoints(table: WalkTable, subject: string): string[] {
  const out: string[] = [];
  for (const a of table.areas) {
    const lines = areaSection(a, subject);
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
  const out: string[] = [
    '# The walk on paper', '',
    'This file is made from the data under `src/walk/` by `node src/walk/write-copy.mjs`. It is not written by hand: a test fails when it is stale.', '',
    `The table has ${Object.entries(c).map(([k, v]) => `${v} ${k}`).join(', ')}. The walk starts in ${code(table.first)} and ends in ${code(table.last)}.`, '',
    'How to read it. A state is where the walker stands and what is done so far. An act is what the walker does there; it leads to the next state. The step of the table takes a state and an act and gives the next state and what happened.', '',
    '## The things the walker carries', '',
  ];
  for (const t of table.tools) {
    out.push(`- The ${t.name} (${code(t.id)}). Found in ${code(t.foundIn)}. ${t.ridesAt === null ? 'It has no place to ride' : `It rides at ${t.ridesAt}`}; held, it fills ${t.hands === 1 ? 'one hand' : 'both hands'}. ${t.mustCarry ? 'The way forward is shut without it. ' : ''}Where it cannot be reached, it comes back after ${n.returnSeconds} s to: ${end(t.returnsTo)}`);
  }
  out.push(
    '', `The way forward: ${end(table.wayForward)}`, '',
    `The hand inputs, which hold in every state: ${list(HAND_VERBS.map(code))}. ${code('stow')} puts a thing where it rides, ${code('hold')} takes it in the hand, ${code('set down')} lays it within reach, ${code('pick up')} takes it up again, ${code('lose')} lets it go where it cannot be reached, and ${code('wait')} lets seconds pass.`, '',
    `The times: the dropped words show after ${n.dropSeconds} s, and once more beyond ${n.dropFarM} m; a thing that cannot be reached is back after ${n.returnSeconds} s, with no words; words are read at ${n.readDistanceM} m. A set-back is one flash of ${n.flashSeconds} s (cue ${n.returnCue} on the return). ${Object.entries(n.hitsToFall).map(([k, v]) => `The ${k} falls after ${v.min === v.max ? v.min : `${v.min} or ${v.max}`} hits; the seed draws which.`).join(' ')}`, '',
  );
  for (const a of table.areas) out.push(...areaSection(a, subject));
  out.push('## Every open point, in route order', '');
  out.push(...openPoints(table, subject), '');
  return out.join('\n');
}
