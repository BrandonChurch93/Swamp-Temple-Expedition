// Tests of `npm run sheet -- --unit <unit>`: a unit's sheet made again from the config, the layout and the kit's lines it copies.
// They run on a made-up repo held in memory; the last ones read the real one. No picture is read or made.
import { describe, it, expect } from 'vitest';
import { CONFIG_FILE, readConfig } from '../../tools/lib/config.mjs';
import { lookSampleUnit } from '../../tools/lib/gate-core.mjs';
import { AREA_LISTS, oneLine, overLines, readRaw, sheetAgain } from '../../tools/lib/unit-sheet-core.mjs';
import { SHEETS, repoFiles, runUnitSheet } from '../../tools/lib/unit-sheet-run.mjs';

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

describe('the sheet of the look sample as it is committed', () => {
  const config = readConfig();
  const disk = repoFiles();
  // The sheet the phase's gate holds is the look sample's; a sheet of another form (a creature's, the hands') is named as not read, by its blocks.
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
