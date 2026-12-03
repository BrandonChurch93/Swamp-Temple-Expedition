// The words of the table and the layout that the far scenes name once (./words.ts): each is a word the walk's
// table or world/layout.json really has (where the table has a tool is held by the walk's own type), every kind of the far areas' solids is one of the named kinds, and no
// file of the far folders compares against one of them as a bare word again. Each test also shows a broken copy
// failing.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readWalkSources } from '../../walk/sources-node.ts';
import { buildWalkTable } from '../../walk/table.ts';
import { routeAreas } from './blockout.ts';
import * as words from './words.ts';
import { BY_DANGER, BY_WALKER, KIND, LAYOUT_CYLINDER, START_UNIT_KEY, TOOL_IN_HAND, TOOL_RIDES, TURN_RIGHT, UPRIGHT_AXIS } from './words.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const table = buildWalkTable(sources);
/** The far folders: the folders beside this one that name this file's words. */
const HERE = resolve(__dirname, '..');
const OWN_FILE = 'words.ts';
/** A far folder is this one, or one whose system is built on this folder's blockout. */
const SYSTEM_FILE = 'system.ts';
const folders = readdirSync(HERE, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  .filter((name) => name === 'logrun' || (readdirSync(resolve(HERE, name)).includes(SYSTEM_FILE) && readFileSync(resolve(HERE, name, SYSTEM_FILE), 'utf8').includes('\'../logrun/')));
const units = Object.keys(sources.config.units).filter((u) => folders.includes(u));
const areas = routeAreas(sources).filter((a) => units.includes(a.unit));

/** What is wrong with a set of words against the table and the layout. */
function wordFaults(w: { walker: string; danger: string; right: string; kinds: readonly string[]; cylinder: string; axis: string; startUnit: string }): string[] {
  const faults: string[] = [];
  const rows = table.areas.flatMap((a) => a.acts);
  for (const [name, word] of [['a row told by the walker', w.walker], ['a row told by a danger', w.danger]] as const) if (!rows.some((r) => r.by === word)) faults.push(`the table has no ${name} as "${word}"`);
  if (!rows.some((r) => r.turn === w.right)) faults.push(`the table has no row whose turn is "${w.right}"`);
  const solids = areas.flatMap((a) => a.solids);
  for (const kind of new Set(solids.map((s) => s.kind))) if (!w.kinds.includes(kind)) faults.push(`the layout's kind "${kind}" is not named`);
  for (const kind of w.kinds) if (!routeAreas(sources).some((a) => a.solids.some((s) => s.kind === kind))) faults.push(`no solid of the layout is a "${kind}"`);
  if (!solids.some((s) => s.shape === w.cylinder)) faults.push(`no solid of the far areas has the shape "${w.cylinder}"`);
  if (!solids.some((s) => s.shape === w.cylinder && (s.axis === undefined || s.axis === w.axis))) faults.push(`no round solid of the far areas stands about "${w.axis}"`);
  if (!areas.some((a) => (a.obstacles ?? []).some((o) => typeof (o as unknown as Record<string, unknown>)[w.startUnit] === 'string'))) faults.push(`no obstacle of the far areas has the key "${w.startUnit}"`);
  return faults;
}
const named = { walker: BY_WALKER, danger: BY_DANGER, right: TURN_RIGHT, kinds: Object.values(KIND), cylinder: LAYOUT_CYLINDER, axis: UPRIGHT_AXIS, startUnit: START_UNIT_KEY };

/** The comparisons a file may not make with a bare word, since the word has a name. */
const BARE: readonly RegExp[] = [
  new RegExp(`\\.by\\s*[!=]==\\s*'(${BY_WALKER}|${BY_DANGER})'`),
  new RegExp(`\\.turn\\s*[!=]==\\s*'${TURN_RIGHT}'`),
  new RegExp(`\\.kind\\s*[!=]==\\s*'(${Object.values(KIND).filter((k) => k !== KIND.water).join('|')})'`),
  new RegExp(`\\]\\s*[!=]==\\s*'(${TOOL_IN_HAND}|${TOOL_RIDES})'`),
  new RegExp(`\\.shape\\s*[!=]==\\s*'${LAYOUT_CYLINDER}'`),
  new RegExp(`\\['${START_UNIT_KEY}'\\]`),
];
/** The lines of a text that compare against a named word as a bare word; a comment is no code. */
const bareLines = (text: string): string[] => text.split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line) && BARE.some((re) => re.test(line)));

describe('the words of the table and the layout, each named once', () => {
  it('are words the table and the layout have, and every kind of the far areas\' solids is named', () => {
    expect(areas.length).toBeGreaterThan(3);
    expect(wordFaults(named)).toEqual([]);
    expect(Object.keys(words).length).toBeGreaterThan(5);
  });
  it('fail on a broken copy: a word the table does not have, a kind left out, a key the layout does not have', () => {
    expect(wordFaults({ ...named, walker: `${BY_WALKER}s` })).not.toEqual([]);
    expect(wordFaults({ ...named, right: `${TURN_RIGHT}ly` })).not.toEqual([]);
    expect(wordFaults({ ...named, kinds: named.kinds.filter((k) => k !== KIND.wall) })).not.toEqual([]);
    expect(wordFaults({ ...named, kinds: [...named.kinds, 'cloud'] })).not.toEqual([]);
    expect(wordFaults({ ...named, startUnit: `${START_UNIT_KEY}s` })).not.toEqual([]);
    expect(wordFaults({ ...named, cylinder: 'ball' })).not.toEqual([]);
  });
  it('stand as bare words in no file of the far folders, and a line that compares against one is caught', () => {
    expect(folders.length).toBeGreaterThan(3);
    const faults: string[] = [];
    for (const folder of folders) for (const file of readdirSync(resolve(HERE, folder)).filter((f) => f.endsWith('.ts') && !(folder === 'logrun' && (f === OWN_FILE || f === 'words.test.ts')))) {
      for (const line of bareLines(readFileSync(resolve(HERE, folder, file), 'utf8'))) faults.push(`${folder}/${file}: ${line.trim().slice(0, 80)}`);
    }
    expect(faults).toEqual([]);
    expect(bareLines(`  if (row.by === '${BY_WALKER}') return;`)).toHaveLength(1);
    expect(bareLines(`  const piers = solids.filter((s) => s.kind === '${KIND.pillar}');`)).toHaveLength(1);
    expect(bareLines(`  // a comment that says row.by === '${BY_WALKER}' is no code`)).toHaveLength(0);
  });
});
