// The working picks of the cue list (the lead's notes n2590 and n2600 of Dec 4, 2026, 5:14 and 5:20 PM MT): where the
// cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md reads two ways and no ruling has come yet, the row of
// the cue says which reading the walk works by, and says that it is a pick. Words of rows only: a pick adds no cue to
// a row and takes none from one. Each proof is shown failing on a copy of the table broken in the way it guards against.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { WORKING_PICK, WORKING_PICKS, allMechanisms, buildWalkTable } from './table.ts';
import { SUBJECT_FILE, renderCopy } from './copy.ts';
import type { WalkSources } from './sources.ts';
import type { WalkTable } from './types.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const ROOT = resolve(__dirname, '..', '..');
let src: WalkSources;
let table: WalkTable;
let nameOf: Map<string, string>;

beforeAll(() => {
  src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  const file = JSON.parse(readFileSync(resolve(ROOT, src.config.elevenlabs.list.file), 'utf8')) as { cues: { id: string; name: string }[] };
  nameOf = new Map(file.cues.map((c) => [c.name, c.id]));
});

const cue = (name: string): string => { const id = nameOf.get(name); if (id === undefined) throw new Error(`the sound list has no cue named "${name}".`); return id; };
const marked = (words: string) => words.includes(WORKING_PICK) || words.includes(WORKING_PICKS);

/** Every text of a table that the copy prints for a row with cues, with the cues that text stands for. */
function textsOf(t: WalkTable): { row: string; words: string; cues: string[] }[] {
  const out: { row: string; words: string; cues: string[] }[] = [];
  for (const h of t.handRows) {
    out.push({ row: `${h.verb} ${h.thing}`, words: h.what, cues: [...h.cues, ...(h.meets ?? []).map((m) => m.cue)] });
    for (const m of h.meets ?? []) out.push({ row: `${h.verb} ${h.thing}`, words: m.what, cues: [m.cue] });
  }
  for (const f of t.free) {
    out.push({ row: f.id, words: f.what, cues: [...f.cues, ...(f.meets ?? []).map((m) => m.cue)] });
    for (const m of f.meets ?? []) out.push({ row: f.id, words: m.what, cues: [m.cue] });
  }
  for (const m of allMechanisms(t)) out.push({ row: m.id, words: m.changes, cues: m.cues ?? [] });
  return out;
}

/** The ten places of the list, each by the name of its cue in the sound list and a word of the reading picked. */
const PLACES: { name: string; says: string }[] = [
  { name: 'Insects at the lantern', says: 'every area under the sky' },
  { name: 'Insects at the lantern', says: 'loses its swarm as one clipped to the belt does' },
  { name: 'Moth taps the lantern glass', says: 'uneven gaps drawn from the seed' },
  { name: 'Lantern set down or dropped into water', says: 'in every other water' },
  { name: 'Tool set down or dropped in mud and shallows', says: 'by the place and not by the water\'s depth' },
  { name: 'Stone disc knocks', says: 'the reeds or the leaf litter that lie over them' },
  { name: 'Stone disc or idol picked up again', says: 'Lifted again out of the shallows' },
  { name: 'Idol set down or dropped on stone', says: 'the boat\'s or any other' },
  { name: 'Wrong order', says: 'by where his head is, and not by where the ring hangs' },
  { name: 'Disc comes to rest', says: 'before it was turned at all gives no cue' },
];

/** The places that no marked row of a table speaks for, and the marked texts that stand on a row of no place. */
function faultsOf(t: WalkTable): string[] {
  const faults: string[] = [];
  const texts = textsOf(t).filter((x) => marked(x.words));
  for (const p of PLACES) {
    if (!texts.some((x) => x.cues.includes(cue(p.name)) && x.words.includes(p.says))) faults.push(`no row of "${p.name}" says "${p.says}" as a working pick`);
  }
  const placed = new Set(PLACES.map((p) => cue(p.name)));
  for (const x of texts) if (!x.cues.some((c) => placed.has(c))) faults.push(`\`${x.row}\` is marked as a working pick and names no cue of the ten places`);
  return faults;
}

describe('the working picks of the cue list', () => {
  it('each of the ten places is said on a row of its cue, marked as a pick, and no other row is marked', () => {
    expect(PLACES.length).toBe(10);
    expect(faultsOf(table)).toEqual([]);

    // Broken tables: a row that lost its mark, a row that lost its reading, a mark on a row of no place.
    const broken = (change: (t: WalkTable) => void) => { const t = structuredClone(table); change(t); return faultsOf(t).join('\n'); };
    const unmark = (words: string) => words.split(WORKING_PICK).join('a reading').split(WORKING_PICKS).join('readings');
    expect(broken((t) => { for (const f of t.free) f.what = unmark(f.what); })).toContain('no row of "Disc comes to rest"');
    expect(broken((t) => { for (const m of allMechanisms(t)) m.changes = unmark(m.changes); })).toContain('no row of "Wrong order"');
    expect(broken((t) => { for (const h of t.handRows) for (const m of h.meets ?? []) m.what = unmark(m.what); })).toContain('no row of "Idol set down or dropped on stone"');
    expect(broken((t) => { for (const h of t.handRows) h.what = h.what.replace('every area under the sky', 'the way in'); })).toContain('says "every area under the sky"');
    expect(broken((t) => { t.handRows.find((h) => h.cues.includes(cue('Machete picked up')))!.what += ` (${WORKING_PICK})`; })).toContain('names no cue of the ten places');
  });

  it('the copy prints every marked row with its mark', () => {
    const copy = renderCopy(table, readFileSync(resolve(ROOT, SUBJECT_FILE), 'utf8'));
    const texts = textsOf(table).filter((x) => marked(x.words));
    expect(texts.length).toBeGreaterThanOrEqual(PLACES.length);
    for (const x of texts) expect(copy, x.row).toContain(x.words);
  });
});
