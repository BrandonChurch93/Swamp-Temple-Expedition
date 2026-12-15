// Tests of `npm run sheet -- --unit <unit>`: a unit's sheet made again from the config, the layout and the kit's lines it copies.
// They run on a made-up repo held in memory; the last ones read the real one. No picture is read or made.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { CONFIG_FILE, ROOT, readConfig } from '../../tools/lib/config.mjs';
import { lookSampleUnit } from '../../tools/lib/gate-core.mjs';
import { AREA_LISTS, oneLine, overLines, readRaw, sheetAgain, tight, unitAreas } from '../../tools/lib/unit-sheet-core.mjs';
import { SHEETS, partLine, repoFiles, runUnitSheet } from '../../tools/lib/unit-sheet-run.mjs';

const LAYOUT = 'place/plan.json';
const WORDS = 'kit/words.md';
const unit = 'deck';
const fence = (rows) => ['```json', ...rows, '```'];
const pretty = (v) => overLines(readRaw(JSON.stringify(v))).split('\n');

// A small repo: one unit with one view, one picture, one settled point, an area with two lists, a sun, a difference and two kit lines.
function repo() {
  const config = {
    world: { layout: { path: LAYOUT } },
    units: { [unit]: { name: 'The deck', area: 3, keys: ['K1'], pending: [], build: { hidden: true } }, far: { name: 'Far', area: 4, keys: [], pending: [] } },
    views: { 'deck.test': { unit, state: { preset: 'deck', tick: 4 }, note: 'from the end' }, 'far.test': { unit: 'far' } },
    keys: { K1: { file: 'k1.png', shows: 'the deck' } },
    keysPending: {},
    settled: [{ id: 'SP1', point: 'One moment.' }, { id: 'SP2', point: 'Another.' }],
  };
  const layoutText = `{
  "areas": [
    {"id": "3", "name": "Deck", "bounds": [0, 1.0, -2.50], "solids": [{"name": "Plank", "size": [1.0, 0.1, 6.0], "turn_y_deg": 180.0}, {"name": "Post", "size": [0.15, 1.3, 0.15], "turn_y_deg": 0}], "path": [], "note": "Laid."},
    {"id": "4", "name": "Far", "solids": [], "path": []}
  ],
  "sun": {"height_deg": 15, "direction": [0.33, -0.908]},
  "differences": ["01 (passes): nothing.", "02 (does not pass): the deck is drawn longer."]
}`;
  const words = ['# Words', '', '## The route', '', 'The deck is 1.4 m wide.', '', '| Thing | Size |', '| --- | --- |', '| Plank | 6 m |'].join('\n');
  const layout = readRaw(layoutText);
  const area = layout.areas[0];
  const sheet = [
    '# The deck', '',
    `\`${CONFIG_FILE}\`, \`units.${unit}\` (without \`build\`, which is the builder's):`, '', ...fence(pretty({ name: 'The deck', area: 3, keys: ['K1'], pending: [] })), '',
    '## The route', '',
    `\`${WORDS}\`, The route, line 5:`, '', '> The deck is 1.4 m wide.', '',
    `\`${WORDS}\`, The route, line 9:`, '', '| Thing | Size |', '| --- | --- |', '| Plank | 6 m |', '',
    'A line of the writer that no tool moves.', '',
    '## Its views', '', '`views["deck.test"]`:', '', ...fence(pretty(config.views['deck.test'])), '',
    '## Its keys', '', `\`${CONFIG_FILE}\`, \`units.${unit}.keys\`: \`K1\`. \`units.${unit}.pending\`: []. \`keysPending\`: {}.`, '',
    '`keys.K1`:', '', ...fence(pretty(config.keys.K1)), '',
    '## Its settled points', '', `\`${CONFIG_FILE}\`, \`settled\`, \`SP2\`:`, '', ...fence(pretty(config.settled[1])), '',
    `\`${LAYOUT}\`, \`differences\`:`, '', '> 02 (does not pass): the deck is drawn longer.', '',
    '## Its area', '', 'The area:', '', ...fence(overLines(Object.fromEntries(Object.entries(area).filter(([k]) => !AREA_LISTS.includes(k)))).split('\n')), '',
    '`solids` (2):', '', ...fence(area.solids.map(oneLine)), '',
    '`path` (0):', '', ...fence([]), '',
    `The sun (\`${LAYOUT}\`, \`sun\`):`, '', ...fence(overLines(layout.sun).split('\n')), '',
  ].join('\n');
  const files = new Map([[CONFIG_FILE, JSON.stringify(config, null, 2)], [LAYOUT, layoutText], [WORDS, words], [`${SHEETS}/${unit}.md`, sheet]]);
  const written = [];
  return { files, written, config, sheet, io: { read: (p) => (files.has(p) ? files.get(p) : null), write: (p, text) => { written.push(p); files.set(p, text); } } };
}
const again = (r) => sheetAgain({ sheet: r.files.get(`${SHEETS}/${unit}.md`), unit, config: r.files.get(CONFIG_FILE), layout: r.files.get(LAYOUT), paths: { config: CONFIG_FILE, layout: LAYOUT }, readFile: r.io.read });
const setConfig = (r, change) => { change(r.config); r.files.set(CONFIG_FILE, JSON.stringify(r.config, null, 2)); };
const setLayout = (r, from, to) => { const text = r.files.get(LAYOUT); expect(text).toContain(from); r.files.set(LAYOUT, text.replace(from, to)); };

describe('a unit\'s sheet made again', () => {
  it('holds the same bytes where nothing it copies has changed, and writes nothing', () => {
    const r = repo();
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual([]);
    expect(got.text).toBe(r.sheet);
    expect(got.held).toBe(2);
    const ran = runUnitSheet({ unit, files: r.io });
    expect(ran.code).toBe(0);
    expect(r.written).toEqual([]);
  });

  it('keeps a number as its file writes it', () => {
    const raw = readRaw('{"a": [1.0, -2.50, 180.0, 0, 1e3], "b": {"c": 0.10}}');
    expect(oneLine(raw)).toBe('{"a": [1.0, -2.50, 180.0, 0, 1e3], "b": {"c": 0.10}}');
    expect(overLines(raw)).toBe('{\n  "a": [\n    1.0,\n    -2.50,\n    180.0,\n    0,\n    1e3\n  ],\n  "b": {\n    "c": 0.10\n  }\n}');
    expect(again(repo()).text).toContain('"size": [1.0, 0.1, 6.0], "turn_y_deg": 180.0}');
    expect(() => readRaw('{"a": 1,}')).toThrow(/no JSON/);
  });

  it('writes a changed view, key, settled point, unit and keys line as the config has them, and moves no other line', () => {
    const r = repo();
    setConfig(r, (c) => { c.views['deck.test'].state.tick = 479; c.keys.K1.shows = 'the deck, wet'; c.settled[1].point = 'Another, ruled again.'; c.units[unit].name = 'The long deck'; c.keysPending = { K9: 'asked' }; });
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual([`units.${unit}`, 'views["deck.test"]', `units.${unit}.keys, pending and keysPending`, 'keys.K1', 'settled SP2']);
    expect(got.text).toContain('    "tick": 479');
    expect(got.text).toContain('"shows": "the deck, wet"');
    expect(got.text).toContain('"point": "Another, ruled again."');
    expect(got.text).toContain('"name": "The long deck"');
    expect(got.text).toContain('`keysPending`: {"K9": "asked"}.');
    expect(got.text).not.toContain('hidden');
    // Every line the config did not move stands where it stood.
    const before = r.sheet.split('\n'); const after = got.text.split('\n');
    expect(after.length).toBe(before.length);
    const changed = after.filter((row, i) => row !== before[i]);
    expect(changed.length).toBe(5);
    expect(after).toContain('A line of the writer that no tool moves.');
    const ran = runUnitSheet({ unit, files: r.io });
    expect(ran.code).toBe(0);
    expect(r.written).toEqual([`${SHEETS}/${unit}.md`]);
    expect(r.files.get(`${SHEETS}/${unit}.md`)).toBe(got.text);
    // Made again a second time it holds its bytes.
    expect(again(r).moved).toEqual([]);
  });

  it('writes a changed area as the layout has it: the area, a list with its count, the sun and a difference', () => {
    const r = repo();
    setLayout(r, '{"name": "Post", "size": [0.15, 1.3, 0.15], "turn_y_deg": 0}', '{"name": "Post", "size": [0.15, 1.30, 0.15], "turn_y_deg": 0}, {"name": "Branch", "size": [1.13, 0.12, 0.12], "turn_y_deg": 33.4}');
    setLayout(r, '"note": "Laid."', '"note": "Laid again."');
    setLayout(r, '"height_deg": 15', '"height_deg": -4');
    setLayout(r, 'the deck is drawn longer.', 'the deck is drawn 2.8 times longer.');
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual(['differences, 02', 'area 3', 'area 3, solids', 'sun']);
    expect(got.text).toContain('`solids` (3):');
    expect(got.text).toContain('{"name": "Branch", "size": [1.13, 0.12, 0.12], "turn_y_deg": 33.4}\n```');
    expect(got.text).toContain('"size": [0.15, 1.30, 0.15]');
    expect(got.text).toContain('"note": "Laid again."');
    expect(got.text).toContain('"height_deg": -4');
    expect(got.text).toContain('> 02 (does not pass): the deck is drawn 2.8 times longer.');
    expect(got.text).toContain('`path` (0):\n\n```json\n```');
  });

  it('with --check writes nothing and ends 1 where the sheet is behind the tree', () => {
    const r = repo();
    setConfig(r, (c) => { c.views['deck.test'].note = 'from the side'; });
    const ran = runUnitSheet({ unit, check: true, files: r.io });
    expect(ran.code).toBe(1);
    expect(ran.lines[0]).toContain('views["deck.test"]');
    expect(r.written).toEqual([]);
    expect(r.files.get(`${SHEETS}/${unit}.md`)).toBe(r.sheet);
  });

  it('names a line copied from a kit file that no longer stands at its line number, and writes nothing', () => {
    const r = repo();
    r.files.set(WORDS, ['# Words', '', 'A new first line.', '', ...r.files.get(WORDS).split('\n').slice(2)].join('\n'));
    const got = again(r);
    const at = (label) => r.sheet.split('\n').indexOf(label) + 1;
    expect(got.faults).toEqual([`line ${at(`\`${WORDS}\`, The route, line 5:`)}: the line copied from ${WORDS}, line 5, no longer stands there`, `line ${at(`\`${WORDS}\`, The route, line 9:`)}: the line copied from ${WORDS}, line 9, no longer stands there`]);
    const ran = runUnitSheet({ unit, files: r.io });
    expect(ran.code).toBe(1);
    expect(r.written).toEqual([]);
    const gone = repo(); gone.files.delete(WORDS);
    expect(again(gone).faults[0]).toContain(`${WORDS} cannot be read`);
  });

  it('names what it cannot make again and never passes it by silence', () => {
    const block = repo();
    block.files.set(`${SHEETS}/${unit}.md`, `${block.sheet}\nThe wind:\n\n\`\`\`json\n{"from": "west"}\n\`\`\`\n`);
    expect(again(block).faults.join(' ')).toContain('a block under "The wind:" that this reader does not know how to read again');
    const view = repo(); setConfig(view, (c) => { c.views['deck.look'] = { unit }; });
    expect(again(view).faults).toEqual([`views["deck.look"] is a view of \`${unit}\` and the sheet holds no block of it`]);
    const gone = repo(); setConfig(gone, (c) => { delete c.views['deck.test']; });
    expect(again(gone).faults.join(' ')).toContain('views has no view "deck.test"');
    const key = repo(); setConfig(key, (c) => { c.units[unit].pending = ['K2']; c.keys.K2 = { file: 'k2.png' }; });
    expect(again(key).faults).toEqual([`keys.K2 is a picture of \`${unit}\` and the sheet holds no block of it`]);
    const dropped = repo(); setConfig(dropped, (c) => { c.units[unit].keys = []; });
    expect(again(dropped).faults).toEqual([`the sheet holds keys.K1, which \`${unit}\` no longer names`]);
    const point = repo(); setConfig(point, (c) => { c.settled.pop(); });
    expect(again(point).faults.join(' ')).toContain('settled has no point SP2');
    const difference = repo(); setLayout(difference, '"02 (does not pass)', '"05 (does not pass)');
    expect(again(difference).faults.join(' ')).toContain('is not one entry of');
    const area = repo(); setLayout(area, '{"id": "3"', '{"id": "7"');
    expect(again(area).faults[0]).toContain('has no area 3');
    const none = repo();
    expect(runUnitSheet({ unit: 'far', files: none.io }).lines[0]).toContain('writes no first one');
    expect(runUnitSheet({ unit: '../far', files: none.io }).code).toBe(1);
    expect(sheetAgain({ sheet: none.sheet, unit: 'nowhere', config: none.files.get(CONFIG_FILE), layout: none.files.get(LAYOUT), paths: { config: CONFIG_FILE, layout: LAYOUT }, readFile: none.io.read }).faults).toEqual(['units has no unit `nowhere`']);
  });
});

// The forms beside the first ones: a creature's block, a unit whose area is a list, a unit whose area is `all`.
describe('a sheet of a creature, of a unit with a list of areas, of a unit whose area is all', () => {
  const FILE = `${SHEETS}/${unit}.md`;
  const sun = `The sun (\`${LAYOUT}\`, \`sun\`):`;
  // The made-up unit as a creature's unit: a creature of the config names it, and its sheet holds that creature's block.
  const creature = (r, id = unit) => {
    setConfig(r, (c) => { c.creatures = { [unit]: { unit, does: 'glides past the end', hitsToFall: 0, build: { rig: 'later' } }, moth: { unit: 'far', does: 'flies' }, note: 'Two creatures.' }; });
    const block = [`\`${CONFIG_FILE}\`, \`creatures.${id}\` (without \`build\`, which is the builder's):`, '', ...fence(pretty({ unit, does: 'glides past the end', hitsToFall: 0 })), ''];
    r.files.set(FILE, r.sheet.replace('## The route\n', `${block.join('\n')}\n## The route\n`));
    return r;
  };
  // The made-up unit with another area: its sheet without the blocks of the one area, which such a unit does not have.
  const areas = (r, area) => {
    setConfig(r, (c) => { c.units[unit].area = area; });
    const rows = r.sheet.split('\n');
    r.files.set(FILE, [...rows.slice(0, rows.indexOf('The area:')), ...rows.slice(rows.indexOf(sun))].join('\n').replace('  "area": 3,', `  "area": ${JSON.stringify(area)},`));
    return r;
  };

  it('reads the ids of a unit\'s area as the config writes them', () => {
    const lay = { areas: [{ id: '1' }, { id: '2' }, { id: '2a' }, { id: '9' }] };
    expect(unitAreas({ area: '2a' }, lay)).toEqual(['2a']);
    expect(unitAreas({ area: 3 }, lay)).toEqual(['3']);
    expect(unitAreas({ area: '1, 2, 2a, 9' }, lay)).toEqual(['1', '2', '2a', '9']);
    expect(unitAreas({ area: 'all' }, lay)).toEqual(['1', '2', '2a', '9']);
    expect(unitAreas({}, lay)).toEqual([]);
  });

  it('reads the block of the creature that names the unit, and writes it again as the config has it, without `build`', () => {
    const r = creature(repo());
    const first = again(r);
    expect(first.faults).toEqual([]);
    expect(first.moved).toEqual([]);
    expect(first.text).toBe(r.files.get(FILE));
    setConfig(r, (c) => { c.creatures[unit].hitsToFall = 3; c.creatures[unit].build.rig = 'now'; });
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual([`creatures.${unit}`]);
    expect(got.text).toContain('  "hitsToFall": 3');
    expect(got.text).not.toContain('rig');
    expect(runUnitSheet({ unit, check: true, files: r.io }).code).toBe(1);
    expect(r.written).toEqual([]);
  });

  it('names a creature\'s block that is another unit\'s creature, or no creature of the config', () => {
    const at = (r) => r.files.get(FILE).split('\n').findIndex((row) => row.includes('`creatures.')) + 1;
    const other = creature(repo(), 'moth');
    expect(again(other).faults).toEqual([`line ${at(other)}: creatures.moth is a creature of the unit \`far\`, not of \`${unit}\``, `line ${at(other) + 2}: a block under "${`\`${CONFIG_FILE}\`, \`creatures.moth\` (without \`build\`, which is the builder's):`.slice(0, 60)}" that this reader does not know how to read again`]);
    const none = creature(repo(), 'newt');
    expect(again(none).faults[0]).toBe(`line ${at(none)}: creatures has no creature newt`);
    const word = creature(repo(), 'note');
    expect(again(word).faults[0]).toBe(`line ${at(word)}: creatures has no creature note`);
    const gone = creature(repo()); setConfig(gone, (c) => { delete c.creatures; });
    expect(again(gone).faults[0]).toBe(`line ${at(gone)}: creatures has no creature ${unit}`);
    expect(runUnitSheet({ unit, files: gone.io }).code).toBe(1);
    expect(gone.written).toEqual([]);
  });

  it('takes a unit whose area is a list of areas, and demands every area of the list', () => {
    const r = areas(repo(), '3, 4');
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual([]);
    expect(got.text).toBe(r.files.get(FILE));
    setLayout(r, '{"id": "4"', '{"id": "5"');
    expect(again(r).faults).toEqual([`${LAYOUT} has no area 4, an area of \`${unit}\``]);
    setLayout(r, '{"id": "3"', '{"id": "7"');
    expect(again(r).faults).toEqual([`${LAYOUT} has no area 3, an area of \`${unit}\``, `${LAYOUT} has no area 4, an area of \`${unit}\``]);
    expect(runUnitSheet({ unit, files: r.io }).code).toBe(1);
    expect(r.written).toEqual([]);
  });

  it('takes a unit whose area is `all`, and demands no one area', () => {
    const r = areas(repo(), 'all');
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual([]);
    expect(got.text).toBe(r.files.get(FILE));
    setLayout(r, '{"id": "3"', '{"id": "7"');
    expect(again(r).faults).toEqual([]);
  });

  it('still fails a sheet of these forms that lacks what is demanded, and passes no block by silence', () => {
    for (const area of ['3, 4', 'all']) {
      const view = areas(repo(), area); setConfig(view, (c) => { c.views['deck.look'] = { unit }; });
      expect(again(view).faults, area).toEqual([`views["deck.look"] is a view of \`${unit}\` and the sheet holds no block of it`]);
      const key = areas(repo(), area); setConfig(key, (c) => { c.units[unit].pending = ['K2']; c.keys.K2 = { file: 'k2.png' }; });
      expect(again(key).faults, area).toEqual([`keys.K2 is a picture of \`${unit}\` and the sheet holds no block of it`]);
      expect(runUnitSheet({ unit, check: true, files: key.io }).code, area).toBe(1);
      const line = areas(repo(), area); line.files.set(WORDS, `A new first line.\n${line.files.get(WORDS)}`);
      expect(again(line).faults.length, area).toBe(2);
      // The blocks of one area are not this unit's: where its sheet holds them they are named, each one.
      const one = repo(); setConfig(one, (c) => { c.units[unit].area = area; });
      expect(again(one).faults.filter((f) => f.includes('that this reader does not know how to read again')).length, area).toBe(3);
      // A part of an area is a form of a unit with a list; single solids with their area, of a unit whose area is `all`. In the other's sheet each is named and not read.
      const part = areas(repo(), area); part.files.set(FILE, `${part.files.get(FILE)}\nArea 3:\n\n\`\`\`json\n{\n  "id": "3",\n  "name": "Deck"\n}\n\`\`\`\n`);
      expect(again(part).faults, area).toEqual(area === 'all' ? [`line ${part.files.get(FILE).split('\n').indexOf('Area 3:') + 3}: a block under "Area 3:" that this reader does not know how to read again`] : []);
      const solids = areas(repo(), area); solids.files.set(FILE, `${solids.files.get(FILE)}\n\`${CONFIG_FILE}\`, \`units.${unit}.area\`: \`${JSON.stringify(area)}\`. The solids:\n\n\`\`\`json\n{"area":"3","name":"Post","size":[0.15,1.3,0.15],"turn_y_deg":0}\n\`\`\`\n`);
      expect(again(solids).faults.filter((f) => f.includes('that this reader does not know how to read again')).length, area).toBe(area === 'all' ? 0 : 1);
      expect(again(solids).faults.length, area).toBe(area === 'all' ? 0 : 1);
    }
    // A unit of one area, as before: its area is demanded of the layout.
    const gone = repo(); setLayout(gone, '{"id": "3"', '{"id": "7"');
    expect(again(gone).faults[0]).toBe(`${LAYOUT} has no area 3, the area of \`${unit}\``);
  });

  // PART 2 OF THE OFFER, on the lead's ruling alone: the kit has no line for these two forms.
  it('holds a part of an area under "Area <id>:" to the layout in what the block names', () => {
    const r = areas(repo(), '3, 4');
    const block = (v) => `\nArea 3:\n\n\`\`\`json\n${overLines(readRaw(JSON.stringify(v)))}\n\`\`\`\n`;
    const base = r.files.get(FILE);
    r.files.set(FILE, `${base}${block({ id: '3', name: 'Deck', note: 'Laid.', solids: [{ name: 'Post', size: [0.15, 1.3, 0.15], turn_y_deg: 0 }] })}\nArea 4:\n\n\`\`\`json\n{\n  "id": "4",\n  "solids": []\n}\n\`\`\`\n`);
    const first = again(r);
    expect(first.faults).toEqual([]);
    expect(first.moved).toEqual([]);
    expect(first.text).toBe(r.files.get(FILE));
    // The layout moves: the key and the named solid are written again, whole, and the solid the block does not name is not added.
    setLayout(r, '"note": "Laid."', '"note": "Laid again."');
    setLayout(r, '{"name": "Post", "size": [0.15, 1.3, 0.15], "turn_y_deg": 0}', '{"name": "Post", "size": [0.15, 1.30, 0.15], "turn_y_deg": 0, "moves": false}');
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual(['area 3, what the sheet names of it']);
    expect(got.text).toContain('  "note": "Laid again.",');
    expect(got.text).toContain('      "size": [\n        0.15,\n        1.30,\n        0.15\n      ],');
    expect(got.text).toContain('      "moves": false');
    expect(got.text).not.toContain('Plank"');
    expect(runUnitSheet({ unit, check: true, files: r.io }).code).toBe(1);
    expect(runUnitSheet({ unit, files: r.io }).code).toBe(0);
    expect(again(r).moved).toEqual([]);
    // What the block names and the area has not is a fault by name; so is an area that is not the unit's.
    const at = (x) => x.files.get(FILE).split('\n').indexOf('Area 3:') + 3;
    const key = areas(repo(), '3, 4'); key.files.set(FILE, `${key.files.get(FILE)}${block({ id: '3', water: 'still' })}`);
    expect(again(key).faults).toEqual([`line ${at(key)}: the block under "Area 3:": area 3 of ${LAYOUT} has no \`water\``]);
    const solid = areas(repo(), '3, 4'); solid.files.set(FILE, `${solid.files.get(FILE)}${block({ id: '3', solids: [{ name: 'Rail' }] })}`);
    expect(again(solid).faults).toEqual([`line ${at(solid)}: the block under "Area 3:": \`solids\` of area 3 of ${LAYOUT} has not one thing named "Rail"`]);
    const list = areas(repo(), '3, 4'); list.files.set(FILE, `${list.files.get(FILE)}${block({ id: '3', solids: [] })}`);
    expect(again(list).moved).toEqual([]);
    const text = areas(repo(), '3, 4'); text.files.set(FILE, `${text.files.get(FILE)}${block({ id: '3', solids: 'the post' })}`);
    expect(again(text).faults[0]).toContain('`solids` of the block is no list of named things');
    const bad = areas(repo(), '3, 4'); bad.files.set(FILE, `${bad.files.get(FILE)}\nArea 3:\n\n\`\`\`json\n{"id": "3",}\n\`\`\`\n`);
    expect(again(bad).faults[0]).toContain('the block under "Area 3:": it is no JSON');
    const other = areas(repo(), '3'); other.files.set(FILE, `${other.files.get(FILE)}${block({ id: '3' })}`);
    expect(again(other).faults.join(' ')).toContain('a block under "Area 3:" that this reader does not know how to read again');
    const far = areas(repo(), '3, 4'); far.files.set(FILE, `${far.files.get(FILE)}${block({ id: '3' }).replace('Area 3:', 'Area 9:')}`);
    expect(again(far).faults[0]).toContain(`area 9 is no area of \`${unit}\``);
    const bare = areas(repo(), '3, 4'); bare.files.set(FILE, `${bare.files.get(FILE)}\nArea 3:\n\nNo block.\n`);
    expect(again(bare).faults[0]).toContain('"Area 3:" is followed by no fenced block');
  });

  it('holds the single solids of a unit whose area is `all` to the layout, each row with its area', () => {
    const label = `\`${CONFIG_FILE}\`, \`units.${unit}.area\`: \`"all"\`. The unit has no area of its own. The solids it carries, with the area of each:`;
    const rowsOf = (rows) => `\n${label}\n\n\`\`\`json\n${rows.join('\n')}\n\`\`\`\n`;
    const post = '{"area":"3","name":"Post","size":[0.15,1.3,0.15],"turn_y_deg":0}';
    expect(tight(readRaw('{"a": [1.0, -2.50, "x y"], "b": {"c": true, "d": null}}'))).toBe('{"a":[1.0,-2.50,"x y"],"b":{"c":true,"d":null}}');
    const r = areas(repo(), 'all'); r.files.set(FILE, `${r.files.get(FILE)}${rowsOf([post])}`);
    const first = again(r);
    expect(first.faults).toEqual([]);
    expect(first.moved).toEqual([]);
    expect(first.text).toBe(r.files.get(FILE));
    setLayout(r, '{"name": "Post", "size": [0.15, 1.3, 0.15], "turn_y_deg": 0}', '{"name": "Post", "size": [0.4, 0.10, 0.4], "turn_y_deg": 0}');
    const got = again(r);
    expect(got.faults).toEqual([]);
    expect(got.moved).toEqual(['the solids the sheet names, each with its area']);
    expect(got.text).toContain('{"area":"3","name":"Post","size":[0.4,0.10,0.4],"turn_y_deg":0}\n```');
    expect(runUnitSheet({ unit, check: true, files: r.io }).code).toBe(1);
    const at = (x) => x.files.get(FILE).split('\n').indexOf(label) + 3;
    const gone = areas(repo(), 'all'); gone.files.set(FILE, `${gone.files.get(FILE)}${rowsOf([post, '{"area":"3","name":"Rail"}'])}`);
    expect(again(gone).faults).toEqual([`line ${at(gone)}: the block under "${label.slice(0, 60)}": \`solids\` of area 3 of ${LAYOUT} has not one thing named "Rail"`]);
    const where = areas(repo(), 'all'); where.files.set(FILE, `${where.files.get(FILE)}${rowsOf([post.replace('"area":"3"', '"area":"4"')])}`);
    expect(again(where).faults[0]).toContain(`\`solids\` of area 4 of ${LAYOUT} has not one thing named "Post"`);
    const nowhere = areas(repo(), 'all'); nowhere.files.set(FILE, `${nowhere.files.get(FILE)}${rowsOf([post.replace('"area":"3"', '"area":"9"')])}`);
    expect(again(nowhere).faults[0]).toContain(`${LAYOUT} has no area 9, the area of "Post"`);
    const bare = areas(repo(), 'all'); bare.files.set(FILE, `${bare.files.get(FILE)}${rowsOf(['{"name":"Post"}'])}`);
    expect(again(bare).faults[0]).toContain('names no area and no solid');
    const list = areas(repo(), '3, 4'); list.files.set(FILE, `${list.files.get(FILE)}${rowsOf([post])}`);
    expect(again(list).faults.join(' ')).toContain('that this reader does not know how to read again');
  });

  it('with --check says in one line that a sheet copies a part of an area or single solids, with the reader\'s limit, and says it of no other sheet', () => {
    const said = (ran) => ran.lines.filter((l) => l.includes('by its writer\'s choice'));
    const check = (r) => runUnitSheet({ unit, check: true, files: r.io });
    const block = (id, v) => `\nArea ${id}:\n\n\`\`\`json\n${overLines(readRaw(JSON.stringify(v)))}\n\`\`\`\n`;
    const label = `\`${CONFIG_FILE}\`, \`units.${unit}.area\`: \`"all"\`. The unit has no area of its own. The solids it carries, with the area of each:`;
    const post = '{"area":"3","name":"Post","size":[0.15,1.3,0.15],"turn_y_deg":0}';
    const solids = (rows) => `\n${label}\n\n\`\`\`json\n${rows.join('\n')}\n\`\`\`\n`;
    // Two blocks under "Area <id>:" in one sheet: one line, which names both and says what the reader cannot know.
    const r = areas(repo(), '3, 4'); r.files.set(FILE, `${r.files.get(FILE)}${block('3', { id: '3', note: 'Laid.' })}${block('4', { id: '4', solids: [] })}`);
    const whole = check(r);
    expect(whole.code).toBe(0);
    expect(whole.lines).toHaveLength(2);
    expect(said(whole)).toEqual([partLine(FILE, [{ area: '3' }, { area: '4' }])]);
    expect(said(whole)[0]).toContain(`${FILE} copies a part of 2 area(s) (Area 3, Area 4), by its writer's choice`);
    expect(said(whole)[0]).toContain('held to the layout only in what it names');
    expect(said(whole)[0]).toContain('What it should name and does not (a solid laid later, a key left out) this command cannot know');
    // The line stands where the sheet is behind the tree and where a block has a fault: still one line, and nothing is written.
    setLayout(r, '"note": "Laid."', '"note": "Laid again."');
    const behind = check(r);
    expect(behind.code).toBe(1);
    expect(behind.lines[0]).toContain('is behind the tree in 1 block(s)');
    expect(said(behind)).toEqual(said(whole));
    const bad = areas(repo(), '3, 4'); bad.files.set(FILE, `${bad.files.get(FILE)}${block('3', { id: '3', water: 'still' })}`);
    const faulty = check(bad);
    expect(faulty.code).toBe(1);
    expect(faulty.faults).toHaveLength(1);
    expect(said(faulty)).toEqual([partLine(FILE, [{ area: '3' }])]);
    expect(faulty.lines[faulty.lines.length - 1]).toBe(said(faulty)[0]);
    expect(r.written).toEqual([]);
    expect(bad.written).toEqual([]);
    // Single solids, each with its area: one line, which says so.
    const all = areas(repo(), 'all'); all.files.set(FILE, `${all.files.get(FILE)}${solids([post])}`);
    expect(check(all).code).toBe(0);
    expect(said(check(all))).toEqual([partLine(FILE, [{ solids: true }])]);
    expect(said(check(all))[0]).toContain(`${FILE} copies single solids, each with its area, by its writer's choice`);
    expect(partLine(FILE, [{ area: '3' }, { solids: true }])).toContain('copies a part of 1 area(s) (Area 3) and single solids, each with its area, by');
    // No such line for a sheet that copies no part: one whole area, a list of areas with no part of one, a creature's block.
    for (const other of [repo(), areas(repo(), '3, 4'), areas(repo(), 'all'), creature(repo())]) {
      const ran = check(other);
      expect(ran.code).toBe(0);
      expect(ran.lines).toHaveLength(1);
      expect(said(ran)).toEqual([]);
    }
    // The line is --check's: where the sheet is made again and written, it is not printed.
    expect(said(runUnitSheet({ unit, files: r.io }))).toEqual([]);
    expect(r.written).toEqual([FILE]);
    const after = runUnitSheet({ unit, files: r.io });
    expect(after.lines[0]).toContain('made again holds the same bytes');
    expect(said(after)).toEqual([]);
    expect(said(check(r))).toEqual(said(whole));
  });
});

describe('the sheet of the look sample as it is committed', () => {
  const config = readConfig();
  const disk = repoFiles();
  // The sheet the phase's gate holds is the look sample's; a sheet that copies a part of an area or single solids (the alligator's, the hands') is named as not read, by its blocks.
  const units = [lookSampleUnit(config)];

  it('of the look sample is read whole by the tool: no block it does not know, every kit line at its number, and what it makes holds its bytes when made again', () => {
    expect(units.length).toBeGreaterThan(0);
    for (const id of units) {
      const ask = (sheet) => sheetAgain({ sheet, unit: id, config: disk.read(CONFIG_FILE), layout: disk.read(config.world.layout.path), paths: { config: CONFIG_FILE, layout: config.world.layout.path }, readFile: disk.read });
      const first = ask(disk.read(`${SHEETS}/${id}.md`));
      expect(first.faults, id).toEqual([]);
      expect(first.held, id).toBeGreaterThan(0);
      const second = ask(first.text);
      expect(second.moved, id).toEqual([]);
      expect(second.text, id).toBe(first.text);
    }
  });

  it('reads no file outside the repo', () => {
    expect(disk.read('../outside.md')).toBe(null);
    expect(disk.read('/etc/hostname')).toBe(null);
  });
});

describe('the sheets of the units as they are committed', () => {
  const disk = repoFiles();
  // The sections a sheet holds, as the kit names them (kit/08-BUILD-ORDER.md, Phase 3: "The sheet holds the unit's rows of ..."). The gate
  // reads the same sentence and fails a sheet that lacks one (tools/lib/gate-core.mjs, sheetOf); this holds every sheet to it without a gate asked.
  const NINE = ['The route', 'Light by area', 'Air and surface effects by area', 'Mechanisms', 'Creatures', 'Materials', 'The units', 'Views no picture shows', 'Framing checks'];
  const named = (((disk.read('kit/08-BUILD-ORDER.md') || '').match(/The sheet holds the unit's rows of `[^`]+` \(([^)]+)\)/) || [])[1] || '').split(/,\s*/).map((s) => s.trim()).filter(Boolean);
  const sheets = readdirSync(join(ROOT, SHEETS)).filter((f) => f.endsWith('.md')).sort();
  const headings = (file) => new Set((disk.read(`${SHEETS}/${file}`) || '').split('\n').filter((r) => /^## /.test(r)).map((r) => r.slice(3).trim()));

  it('the kit names the nine sections of a sheet, and they are these', () => {
    expect(named).toEqual(NINE);
  });

  it('every sheet under kit/sheets holds each of the nine as a heading, also where the unit has nothing of that kind', () => {
    expect(sheets.length).toBeGreaterThan(0);
    const lacking = sheets.map((file) => ({ file, lacks: NINE.filter((s) => !headings(file).has(s)) })).filter((r) => r.lacks.length > 0);
    expect(lacking).toEqual([]);
  });
});
