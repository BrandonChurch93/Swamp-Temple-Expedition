// The register of parts (kit/03-METHOD.md, The parts register and fallback chain; kit/05-ARCHITECTURE.md,
// Placeholders; addendum 005, Part J). The owner of a folder keeps a list of its parts beside its drawing;
// `npm run parts` gathers every such list and writes the register. This file holds the format of a list
// and the gathering, as plain functions on data: no file is read here but through the `repo` handed in.
//
// THE FORMAT OF A FOLDER'S LIST (the file `tools.parts.file`, beside the folder's draw.ts):
//
//   {
//     "unit": "<a key of units in config/showcase.json: the unit of this folder>",
//     "parts": [
//       {
//         "id": "<the part's own id, never used twice in the world; the `part` of its things in draw.ts>",
//         "name": "<what it is, in plain words>",
//         "method": "<the heading of the section of kit/03-METHOD.md that plans how it is made>",
//         "state": "<a state of the kit: a key of tools.parts.madeBy>",
//         "madeOf": {
//           "by": "<how it is made as it stands: one of tools.parts.madeBy[state]>",
//           "files": ["<each file it is made of, from the root of the repo>"],
//           "script": { "branch": "...", "commit": "...", "path": "..." },   only for a part made by script
//           "planned": { "file": "kit/...", "heading": "...", "words": ["..."] },   only for a built part made by code:
//                      the line of the kit that plans code for it, as the file under kit/, the heading in it, and
//                      the words quoted from under that heading (each is looked up when the lists are gathered)
//           "assets": ["<the row of ASSETS.md for what came from outside>"]   where there is one
//         },
//         "usedBy": ["<another unit that uses the part>"],                    where there is one
//         "mark": "<a mark of tools.parts.marks, or the mark tools.parts.endedMark>",   where it carries one
//         "ended": { "addendum": "<the name of the file in kit/addenda that ends the part>", "rule": <the number of
//                    its rule>, "commit": "<the commit at which the last of the part left the drawing, the solids
//                    and the code>" },                                         with the mark of an ended part, and only with it
//         "light": "<its group in look.lightGroups>",                         for a part that is a source of light
//         "fallback": { "named": "<which fallback of the kit>", "logged": "<where it is logged>" }   for the state of a fallback
//       }
//     ]
//   }
//
// A row reads as built only when the part is made by the method the kit plans for it (addendum 005, rule 54);
// shapes and surfaces written in code that stand in a scene are staging, and their row reads as a stand-in
// (rule 55). The register gives for each row what it is made of, so that a gate reads that and not the
// mark alone (rule 56). A built part rests on files that are on `main`: where the repo handed in says what
// git tracks (`tracked`), a file of a built part that lies on the disk and is not tracked is a fault, and so
// is a built part of which git gives no answer.
//
// A PART THAT AN ADDENDUM ENDS (addendum 012, rule 7). No row leaves the register. The row of an ended part stays in
// its folder's list as it last stood and gains the mark `tools.parts.endedMark` and `ended`. `npm run parts` then keeps
// the row as the register last had it, with its state, its files and their hashes (its files are not read again: they
// may be gone), and writes the mark and the three beside it. Ended rows are counted apart, under the mark's own word in
// `counts`, and in no state's count. The mark stands only when the addendum named lies in kit/addenda and, under the
// rule named, holds in double quotes a name that the row's name is or begins with; the commit is one git knows and
// lies behind the head of the tree; the part's id stands in no file git tracks under the folder of the source but
// its folder's own list; the layout holds no solid of the part's name, and leaves nothing open between the solids
// that its name names (measured from the layout by code: the stand-in that fills a gap to a wall has no gap to
// fill); and the newest kept record that lists the stand-ins of its unit (a still of a view in the view's state, or
// a still of the world at the unit's own preset) does not hold the part among them, and was not drawn before the
// commit that ends the part. Where no such record is kept the mark does not stand, and the fault names the record
// that is missing (the lead's ruling of Dec 3, 2026, 7:16 PM MT: UNKNOWN does not let the mark stand).

import { WORLD_ADDRESS } from './preset-core.mjs';
import { LIST_OF, frameListOf, listOfSaid } from './record-list.mjs';

const named = (v) => typeof v === 'string' && v.trim().length > 0;
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const COMMIT = /^[0-9a-f]{7,40}$/;
/** Two faces of the layout that lie nearer than this, in metres, touch: the layout's numbers are written to the millimetre. */
const TOUCH_M = 1e-9;
/** Where the addenda lie (kit/00-README.md, Which file wins). A path of the kit: no key of the config holds it. */
export const ADDENDA = 'kit/addenda';

/** What the command reads of the config: `tools.parts`, the units, the creatures and the groups of light. */
export function partsSettings(config) {
  const from = config?.tools?.parts;
  const wrong = [];
  const text = (key) => { if (!named(from?.[key])) wrong.push(`tools.parts.${key}`); return from?.[key]; };
  const folders = from?.folders;
  for (const key of ['scenes', 'creatures', 'hands']) if (!named(folders?.[key])) wrong.push(`tools.parts.folders.${key}`);
  const madeBy = from?.madeBy;
  if (!isObject(madeBy) || Object.keys(madeBy).length === 0 || Object.values(madeBy).some((ways) => !Array.isArray(ways) || ways.length === 0 || !ways.every(named))) wrong.push('tools.parts.madeBy');
  if (!Array.isArray(from?.marks) || !from.marks.every(named)) wrong.push('tools.parts.marks');
  const keep = config?.tools?.keep?.folders;
  const settings = {
    register: text('register'), file: text('file'), folders, handsUnit: text('handsUnit'), methodFile: text('methodFile'),
    madeBy, scriptMade: text('scriptMade'), codeMade: text('codeMade'), marks: from?.marks, endedMark: text('endedMark'),
    keptFolders: Array.isArray(keep) ? keep.filter(named) : [],
    layout: config?.world?.layout?.path ?? null,
    areas: isObject(config?.units) ? Object.fromEntries(Object.entries(config.units).map(([unit, body]) => [unit, body?.area ?? null])) : {},
    views: isObject(config?.views) ? Object.fromEntries(Object.entries(config.views).filter(([, view]) => isObject(view) && named(view.unit)).map(([id, view]) => [id, view.unit])) : {},
    units: isObject(config?.units) ? Object.keys(config.units) : [],
    creatures: isObject(config?.creatures) ? Object.keys(config.creatures) : [],
    lightGroups: Array.isArray(config?.look?.lightGroups) ? config.look.lightGroups : [],
  };
  if (settings.units.length === 0) wrong.push('units');
  if (wrong.length) throw new Error(`config/showcase.json does not hold ${wrong.join(', ')}`);
  if (!settings.units.includes(settings.handsUnit)) throw new Error(`tools.parts.handsUnit "${settings.handsUnit}" is not a unit of the config`);
  if (settings.marks.includes(settings.endedMark) || Object.keys(madeBy).includes(settings.endedMark)) throw new Error(`tools.parts.endedMark "${settings.endedMark}" is also a mark of tools.parts.marks or a state of tools.parts.madeBy`);
  return settings;
}

/** The states of the kit, in the order the config gives them. */
export function statesOf(settings) {
  return Object.keys(settings.madeBy);
}

/** The state in which a part is a stand-in: the first of the config's (kit/03-METHOD.md gives it first). */
export function standInState(settings) {
  return statesOf(settings)[0];
}

/** The state in which a part is built: the one whose ways of making hold the script's. */
export function builtState(settings) {
  return statesOf(settings).find((state) => settings.madeBy[state].includes(settings.scriptMade));
}

/** The folder of a unit, from the root of the repo, as the drawing contract has the three kinds. */
export function folderOfUnit(settings, unit) {
  if (unit === settings.handsUnit) return settings.folders.hands;
  if (settings.creatures.includes(unit)) return `${settings.folders.creatures}/${unit}`;
  return `${settings.folders.scenes}/${unit}`;
}

/** The folder of the source: the folder that the folders of the scenes, the creatures and the hands all lie in. */
export function sourceFolder(settings) {
  const paths = ['scenes', 'creatures', 'hands'].map((key) => settings.folders[key].split('/'));
  const shared = [];
  for (let i = 0; i < paths[0].length && paths.every((path) => path[i] === paths[0][i]); i += 1) shared.push(paths[0][i]);
  return shared.join('/');
}

/** Whether a row of a list or of the register carries the mark of an ended part. */
export function isEnded(settings, row) {
  return isObject(row) && row.mark === settings.endedMark;
}

/** The text of one rule of an addendum: from the line "Rule <n>." to the next rule or the next heading; null where it has none. */
export function ruleText(addendumText, rule) {
  const lines = (addendumText || '').split('\n');
  const from = lines.findIndex((line) => new RegExp(`^Rule ${rule}\\.(\\s|$)`).test(line));
  if (from < 0) return null;
  let to = lines.length;
  for (let i = from + 1; i < lines.length; i += 1) if (/^Rule \d+\./.test(lines[i]) || /^#{1,6} /.test(lines[i])) { to = i; break; }
  return lines.slice(from, to).join('\n');
}

/** The box of a solid of the layout that stands square to the axes: { min, max }, or null for a turned one or another shape. */
function boxOf(solid) {
  const three = (v) => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
  if (!isObject(solid) || solid.shape !== 'box' || !three(solid.centre) || !three(solid.size) || (solid.turn_y_deg ?? 0) !== 0) return null;
  return { min: solid.centre.map((c, i) => c - solid.size[i] / 2), max: solid.centre.map((c, i) => c + solid.size[i] / 2) };
}

/**
 * What the layout says of an ended part, measured by code and with no browser (the lead's ruling of Dec 3, 2026,
 * 7:16 PM MT, on addendum 012, rule 7: "no file draws the part or stops a body with it"). `layout` is the parsed
 * layout, `area` the id of the area of the part's unit (or null). Two things are read:
 *   - no solid of any area carries the part's name;
 *   - of the solids of the unit's area whose names stand in the part's name (a stand-in that fills what is open
 *     between a thing and a wall is named after both), the first named and each other one leave nothing open
 *     between them: where two boxes overlap on two axes and lie apart on the third, that much is open, and a part
 *     named after both could still stand there.
 * Returns { faults, says }: `says` is the line of what was measured.
 */
export function layoutSaysOf(row, layout, area) {
  const faults = [];
  const areas = Array.isArray(layout?.areas) ? layout.areas.filter(isObject) : [];
  if (areas.length === 0) return { faults: ['the layout cannot be read, or has no area'], says: 'the layout was not read' };
  const solidsOf = (a) => (Array.isArray(a.solids) ? a.solids.filter((s) => isObject(s) && named(s.name)) : []);
  const same = areas.filter((a) => solidsOf(a).some((s) => s.name === row.name));
  if (same.length) faults.push(`the layout still holds a solid of its name, in area ${same.map((a) => a.id).join(', ')}`);
  const said = [`no solid of the ${areas.length} areas of the layout carries its name`];
  const own = areas.find((a) => String(a.id) === String(area));
  const inName = own ? solidsOf(own).filter((s) => row.name.includes(s.name)).sort((a, b) => b.name.length - a.name.length) : [];
  // A name that stands inside a longer name that was found is the longer one's word, not a second solid.
  const found = inName.filter((s, i) => !inName.slice(0, i).some((longer) => longer.name.includes(s.name))).sort((a, b) => row.name.indexOf(a.name) - row.name.indexOf(b.name));
  if (found.length < 2) said.push(own ? `its name names ${found.length} solid(s) of area ${own.id}, so nothing between two solids was measured` : 'its unit has no one area of the layout, so nothing between two solids was measured');
  else {
    const [first, ...others] = found;
    const a = boxOf(first);
    for (const other of others) {
      const b = boxOf(other);
      if (!a || !b) { said.push(`"${first.name}" and "${other.name}" were not measured: one of them is no box square to the axes`); continue; }
      const gaps = [0, 1, 2].map((i) => Math.max(a.min[i] - b.max[i], b.min[i] - a.max[i]));
      const apart = gaps.map((gap, i) => ({ gap, axis: 'xyz'[i] })).filter(({ gap }) => gap > TOUCH_M);
      if (apart.length === 1 && gaps.filter((gap) => gap < -TOUCH_M).length === 2) {
        faults.push(`the layout leaves ${apart[0].gap.toFixed(3)} m open along ${apart[0].axis} between "${first.name}" and "${other.name}" in area ${own.id}: a part named after both could still stand there`);
        said.push(`${apart[0].gap.toFixed(3)} m lies open along ${apart[0].axis} between "${first.name}" and "${other.name}"`);
      } else if (apart.length === 0) {
        const along = gaps.map((gap, i) => ({ gap, axis: 'xyz'[i] })).sort((p, q) => q.gap - p.gap)[0];
        said.push(`"${first.name}" and "${other.name}" of area ${own.id} leave ${Math.max(0, along.gap).toFixed(3)} m open between them (along ${along.axis} their faces ${along.gap < -TOUCH_M ? `overlap by ${(-along.gap).toFixed(3)} m` : 'meet'})`);
      } else said.push(`"${first.name}" and "${other.name}" of area ${own.id} do not face each other (they lie apart along ${apart.map((p) => p.axis).join(' and ')}), so nothing between them was measured`);
    }
  }
  return { faults, says: said.join('; ') };
}

/** The keys of `planned`: the file under the kit, the heading in it, the words quoted from under that heading. */
export const PLANNED_KEYS = ['file', 'heading', 'words'];
/** Where the kit lies. A path of the kit: no key of the config holds it. */
export const KIT = 'kit';

/**
 * What is wrong with the `planned` of a row made by code, by its form alone (addendum 005, rule 55; the lead's
 * ruling of Dec 9, 2026, 8:31 PM MT, point 6: three keys, file, heading, words). Whether the file is there, has
 * the heading and holds the words under it is read when the lists are gathered (`plannedFaults`).
 */
export function plannedFormatFaults(planned) {
  const three = `\`planned\` is three keys: \`file\`, a file under ${KIT}/; \`heading\`, a heading in it; \`words\`, the words quoted from under that heading`;
  if (!isObject(planned)) return [`it is made by code and does not give the line of the kit that plans code for it (addendum 005, rule 55): ${three}`];
  const faults = [];
  const unknown = Object.keys(planned).filter((key) => !PLANNED_KEYS.includes(key));
  if (unknown.length) faults.push(`its planned has a key the format does not know: ${unknown.map((key) => `"${key}"`).join(', ')}`);
  const file = planned.file;
  if (!named(file) || !file.startsWith(`${KIT}/`) || file.split('/').some((part) => part === '..' || part === '.' || part === '') || file.includes('\\')) faults.push(`its planned.file ${named(file) ? `"${file}" ` : ''}is not a file under ${KIT}/, from the root of the repo`);
  if (!named(planned.heading)) faults.push('its planned.heading is not the words of a heading');
  if (!Array.isArray(planned.words) || planned.words.length === 0 || !planned.words.every(named)) faults.push('its planned.words is not a list of at least one quoted string');
  return faults;
}

/** A text with every run of white space as one space: a quoted string is looked up so. */
const flat = (text) => String(text).replace(/\s+/g, ' ').trim();

/**
 * What is wrong with a well-formed `planned` against the kit as it lies: the file is there, a heading of it reads
 * as `heading`, and each of `words` stands under that heading (from its line to the next heading of its own depth
 * or a shallower one; a heading that stands twice gives both texts). `read(path)` gives a file's text, or null.
 */
export function plannedFaults(planned, read) {
  const text = read(planned.file);
  if (text === null || text === undefined) return [`its planned names a file that is not there: ${planned.file}`];
  const lines = String(text).split('\n');
  const depthOf = (line) => { const m = /^(#{1,6}) +\S/.exec(line); return m ? m[1].length : 0; };
  const under = [];
  lines.forEach((line, at) => {
    const depth = depthOf(line);
    if (depth === 0 || flat(line.replace(/^#+ /, '')) !== flat(planned.heading)) return;
    let end = at + 1;
    while (end < lines.length && (depthOf(lines[end]) === 0 || depthOf(lines[end]) > depth)) end += 1;
    under.push(flat(lines.slice(at + 1, end).join('\n')));
  });
  if (under.length === 0) return [`its planned names a heading that ${planned.file} does not have: "${planned.heading}"`];
  return planned.words.filter((words) => !under.some((body) => body.includes(flat(words)))).map((words) => `its planned quotes words that do not stand under "${planned.heading}" in ${planned.file}: "${words}"`);
}

/** The headings of the method file, as a row's `method` names them. */
export function headingsOf(methodText) {
  return (methodText || '').split('\n').filter((line) => /^#{2,4} /.test(line)).map((line) => line.replace(/^#+ /, '').trim());
}

/**
 * What is wrong with a folder's list, in words, one line a fault; empty where nothing is.
 * `unit` is the unit of the folder the file lies in, `headings` the headings of the method file.
 */
export function partsFileFaults(data, { settings, unit, headings }) {
  const faults = [];
  if (!isObject(data)) return ['it is not an object with `unit` and `parts`'];
  for (const key of Object.keys(data)) if (key !== 'unit' && key !== 'parts') faults.push(`it has a key the format does not know: "${key}"`);
  if (data.unit !== unit) faults.push(`its unit reads "${String(data.unit)}" and its folder is the folder of "${unit}"`);
  if (!Array.isArray(data.parts)) return [...faults, 'its `parts` is not a list'];
  if (data.parts.length === 0) faults.push('it lists no part');
  const states = statesOf(settings);
  const known = ['id', 'name', 'method', 'state', 'madeOf', 'usedBy', 'mark', 'ended', 'light', 'fallback'];
  const seen = new Set();
  data.parts.forEach((row, i) => {
    const say = (text) => faults.push(`part ${i + 1}${isObject(row) && named(row.id) ? ` (${row.id})` : ''}: ${text}`);
    if (!isObject(row)) return say('it is not an object');
    for (const key of Object.keys(row)) if (!known.includes(key)) say(`it has a key the format does not know: "${key}"`);
    if (!named(row.id) || /\s/.test(row.id)) say('its id is empty or holds a space');
    else if (seen.has(row.id)) say('its id stands twice in this file');
    else seen.add(row.id);
    if (!named(row.name)) say('it has no name in plain words');
    if (!named(row.method)) say('it names no method section');
    else if (!headings.includes(row.method)) say(`its method "${row.method}" is no heading of ${settings.methodFile}`);
    const stateKnown = states.includes(row.state);
    if (!stateKnown) say(`its state "${String(row.state)}" is not a state of the kit (${states.join(', ')})`);
    const made = row.madeOf;
    if (!isObject(made)) say('it does not say what it is made of (`madeOf`)');
    else {
      for (const key of Object.keys(made)) if (!['by', 'files', 'script', 'planned', 'assets'].includes(key)) say(`its madeOf has a key the format does not know: "${key}"`);
      if (stateKnown && !settings.madeBy[row.state].includes(made.by)) say(`a part in state "${row.state}" is made by one of: ${settings.madeBy[row.state].join(', ')}; this one says "${String(made.by)}"`);
      if (!Array.isArray(made.files) || made.files.length === 0 || !made.files.every(named)) say('its madeOf names no file');
      else for (const file of made.files) if (file.startsWith('/') || file.split('/').includes('..') || file.includes('\\')) say(`its file "${file}" is not a path from the root of the repo`);
      if (made.by === settings.scriptMade) {
        const script = made.script;
        if (!isObject(script) || !named(script.branch) || !named(script.path) || !COMMIT.test(String(script.commit ?? ''))) say('it is made by a script and does not name the script\'s branch, commit and path (addendum 005, rule 56)');
      } else if (made.script !== undefined && made.script !== null) say('it names a script and is not made by one');
      if (made.by === settings.codeMade) for (const fault of plannedFormatFaults(made.planned)) say(fault);
      if (made.assets !== undefined && (!Array.isArray(made.assets) || !made.assets.every(named))) say('its assets are not a list of rows');
    }
    if (row.usedBy !== undefined && (!Array.isArray(row.usedBy) || row.usedBy.some((u) => !settings.units.includes(u) || u === unit))) say('its usedBy is not a list of other units of the config');
    if (row.mark !== undefined && row.mark !== null && !settings.marks.includes(row.mark) && row.mark !== settings.endedMark) say(`its mark "${String(row.mark)}" is not a mark of the register (${[...settings.marks, settings.endedMark].join(', ')})`);
    if (row.mark === settings.endedMark) {
      const ended = row.ended;
      if (!isObject(ended) || !named(ended.addendum) || /[\\/]/.test(String(ended.addendum)) || !Number.isInteger(ended.rule) || ended.rule < 1 || !COMMIT.test(String(ended.commit ?? '')) || Object.keys(ended).some((key) => !['addendum', 'rule', 'commit'].includes(key))) say(`it carries the mark \`${settings.endedMark}\` and its \`ended\` does not give the three, and no more: \`addendum\` (the name of the file in ${ADDENDA}), \`rule\` (the number of its rule) and \`commit\` (addendum 012, rule 7)`);
    } else if (row.ended !== undefined && row.ended !== null) say(`it has \`ended\` and does not carry the mark \`${settings.endedMark}\``);
    if (row.light !== undefined && row.light !== null && !settings.lightGroups.includes(row.light)) say(`its light "${String(row.light)}" is not a group of look.lightGroups`);
    const fell = stateKnown && row.state !== standInState(settings) && settings.madeBy[row.state].length === 1 && settings.madeBy[row.state][0] === row.state;
    if (fell) {
      if (!isObject(row.fallback) || !named(row.fallback.named) || !named(row.fallback.logged)) say('it is in the state of a fallback and does not say which fallback was taken and where it is logged');
    } else if (row.fallback !== undefined && row.fallback !== null) say('it names a fallback and is not in that state');
    return undefined;
  });
  return faults;
}

/** The row of the register for a row of a folder's list. `before` is its row in the register as it stood. */
function registerRow(row, unit, settings, repo, before) {
  const files = row.madeOf.files.map((path) => ({ path, sha256: repo.sha256(path) }));
  const standIn = standInState(settings);
  let standInSha256 = null;
  if (row.state !== standIn && before) {
    standInSha256 = before.state === standIn ? Object.fromEntries((before.files ?? []).map((f) => [f.path, f.sha256])) : before.standInSha256 ?? null;
  }
  return {
    id: row.id, name: row.name, unit, usedBy: row.usedBy ?? [], method: row.method, state: row.state, mark: row.mark ?? null,
    madeOf: { by: row.madeOf.by, script: row.madeOf.script ?? null, planned: row.madeOf.planned ?? null, assets: row.madeOf.assets ?? [] },
    files, standInSha256, light: row.light ?? null, fallback: row.fallback ?? null,
  };
}

/** What an ended row keeps of the register as it last stood: these stay, word for word. */
const KEPT_OF_ENDED = ['name', 'method', 'state'];

/**
 * The row of the register for an ended row of a folder's list: the row as the register last had it, with the mark
 * and the three. Its files are not read again. Returns { row } or { fault }.
 */
function endedRegisterRow(row, unit, settings, before) {
  if (!before) return { fault: `it carries the mark \`${settings.endedMark}\` and never stood in the register: the row of an ended part stays as it last stood (addendum 012, rule 7)` };
  const changed = KEPT_OF_ENDED.filter((key) => row[key] !== before[key]);
  if (before.unit !== unit) changed.push('unit');
  if (row.madeOf.by !== before.madeOf?.by) changed.push('madeOf.by');
  if (changed.length) return { fault: `it carries the mark \`${settings.endedMark}\` and its ${changed.join(', ')} ${changed.length === 1 ? 'is' : 'are'} not as the register last had ${changed.length === 1 ? 'it' : 'them'}: the row of an ended part stays as it last stood (addendum 012, rule 7)` };
  return {
    row: {
      id: before.id, name: before.name, unit, usedBy: before.usedBy ?? [], method: before.method, state: before.state, mark: settings.endedMark,
      madeOf: before.madeOf, files: before.files ?? [], standInSha256: before.standInSha256 ?? null, light: before.light ?? null, fallback: before.fallback ?? null,
      ended: { addendum: row.ended.addendum, rule: row.ended.rule, commit: row.ended.commit },
    },
  };
}

/**
 * Whether the mark of each ended row may stand (addendum 012, rule 7). `rows` are rows of the register that carry
 * the mark, `lists` the file of each unit's list. Asks of `repo`: exists, read, and three that only a repo with git
 * and a disk can give: behindHead(commit) (true, false, or null where git gave no answer), trackedUnder(folder)
 * (the files git tracks under a folder, or null) and the same for the kept folders, and `within(commit, of)`
 * (whether the first commit lies in the second: true, false, or null where git cannot tell). Returns { faults, lines }:
 * `lines` gives for each row whose mark stands what was measured, as { id, says }.
 */
export function endedFaults({ settings, repo, rows, lists }) {
  const faults = [];
  const lines = [];
  if (rows.length === 0) return { faults, lines };
  let layout = null;
  try { layout = settings.layout ? JSON.parse(repo.read(settings.layout) ?? '') : null; } catch { layout = null; }
  const under = (folder) => (typeof repo.trackedUnder === 'function' ? repo.trackedUnder(folder) : null);
  const source = sourceFolder(settings);
  const sourceFiles = under(source);
  let texts = null;
  const textOf = (file) => { if (texts === null) texts = new Map(); if (!texts.has(file)) texts.set(file, repo.read(file) ?? ''); return texts.get(file); };
  // The kept records that say what the `standins` view would flag, the newest first. Two kinds are taken (the lead's
  // rulings of Dec 3, 2026, 7:19 and 7:22 PM MT):
  //   - a still of a view of the unit whose `view.ofState` is true (a kept working still, drawn at a tick that is
  //     not the view's state, says nothing here) and whose list says it is of that draw (`listOf: draw`,
  //     ./record-list.mjs; the lead's ruling of Dec 9, 2026, 10:51 PM MT). A record without the word holds the list
  //     of the page as it opened, which for a view is not the view's state: it is never read as the view's;
  //   - a still of the world at the preset of the unit's own name, with no view and no tick asked for: its
  //     `standIns` is the list of the whole world that the `standins` view flags from, and a part that is not in
  //     that list has no pixel in any view. Such a record is a frame's (the first frame of a resting take), and
  //     the list in it is of the page as it opened, not of the frame's own draw (`listOf: opening`, or no word).
  //     This kind alone reads such a list as a frame's, as it stands on main, and the line of a row read from
  //     it says so (the lead's ruling of Dec 9, 2026, 11:44 PM MT). Whether the list of a page opened at a
  //     unit's preset is the same as its first frame's is UNKNOWN until the real page proves it.
  //     Where the page's record of that frame tells the stand-in parts of the frame's own list (`standInsOfDraw`),
  //     the frame's own rows are read instead, and only where they come out at the object's counts and its sum;
  //     where they do not, the record is refused and no older one is read in its place (the lead's ruling of
  //     Dec 10, 2026, 12:17 AM MT, 7 b; ./record-list.mjs, frameListOf).
  // A kept file is the still's own record, or the record of `npm run keep` that holds it (`madeWith.record`).
  let kept = null;
  const keptOf = (unit) => {
    if (kept === null) {
      kept = [];
      for (const folder of settings.keptFolders) {
        for (const file of under(folder) ?? []) {
          if (!file.endsWith('.json')) continue;
          let read;
          try { read = JSON.parse(repo.read(file) ?? ''); } catch { continue; }
          const record = isObject(read) && isObject(read.madeWith) && isObject(read.madeWith.record) ? read.madeWith.record : read;
          if (!isObject(record) || !named(record.made) || !isObject(record.drawn) || !Array.isArray(record.standIns)) continue;
          const drawnAt = isObject(record.code) && named(record.code.commit) ? record.code.commit : null;
          const view = isObject(record.view) ? record.view.id : null;
          if (named(view)) {
            if (named(settings.views[view]) && record.view.ofState === true && listOfSaid(record) === LIST_OF.draw) kept.push({ file, unit: settings.views[view], kind: `a still of the view ${view}, drawn in the state the view names`, made: record.made, standIns: record.standIns, drawnAt });
          } else if ((record.view === undefined || record.view === null) && record.drawn.scene === WORLD_ADDRESS.scene && settings.units.includes(record.drawn.preset) && (record.drawn.tick ?? 0) === 0 && (record.drawn.index ?? 0) === 0) {
            // The page's record of the frame may tell the stand-in parts of the frame's own list (`standInsOfDraw`;
            // the lead's ruling of Dec 10, 2026, 12:17 AM MT, 7 b). (1) It does, and the frame's rows come out at
            // its counts and its sum: those rows are read. (2) It does, and they do not: the record is refused, and
            // it stays the newest of its unit, so that no older record is read in its place. (3) It tells none:
            // read as before, by the line below, letter for letter.
            const framed = frameListOf(record.standIns, record.drawn.standInsOfDraw, { listOf: listOfSaid(record) });
            if (framed.there) kept.push({ file, unit: record.drawn.preset, kind: `a still of the world at the preset ${record.drawn.preset}, no tick asked for`, ...(framed.rows !== null ? { listSays: 'the list read is of the frame\'s own draw, held by the counts and the sum the page\'s record of the frame tells (`standInsOfDraw`)', rows: framed.rows } : { refused: framed.why }), made: record.made, drawnAt });
            else
              kept.push({ file, unit: record.drawn.preset, kind: `a still of the world at the preset ${record.drawn.preset}, no tick asked for`, listSays: 'the list read is of the page as it opened, not of the frame\'s own draw', made: record.made, standIns: record.standIns, drawnAt });
          }
        }
      }
      kept.sort((a, b) => (a.made < b.made ? 1 : a.made > b.made ? -1 : a.file < b.file ? -1 : 1));
    }
    return kept.find((record) => record.unit === unit) ?? null;
  };
  for (const row of rows) {
    const before = faults.length;
    const say = (text) => faults.push(`part (${row.id}): the mark \`${settings.endedMark}\` does not stand: ${text} (addendum 012, rule 7)`);
    const { addendum, rule, commit } = row.ended ?? {};
    const file = `${ADDENDA}/${addendum}`;
    const text = repo.exists(file) ? repo.read(file) : null;
    if (text === null) say(`the addendum it names, ${file}, is not there`);
    else {
      const ruled = ruleText(text, rule);
      if (ruled === null) say(`${file} has no rule ${rule}`);
      else {
        const names = [...ruled.matchAll(/"([^"\n]+)"/g)].map((m) => m[1].trim()).filter(Boolean);
        if (!names.some((name) => row.name === name || row.name.startsWith(name))) say(`rule ${rule} of ${file} holds no name in double quotes that the name of this part is or begins with: the addendum does not end it by name`);
      }
    }
    const behind = typeof repo.behindHead === 'function' ? repo.behindHead(commit) : null;
    if (behind === null) say(`git gave no answer on the commit ${commit}`);
    else if (behind !== true) say(`the commit ${commit} is not one git knows that lies behind the head of the tree`);
    if (sourceFiles === null) say(`git gave no answer on the files it tracks under ${source}`);
    else {
      const own = lists?.[row.unit] ?? null;
      const holds = sourceFiles.filter((path) => path !== own && textOf(path).includes(row.id));
      if (holds.length) say(`its id still stands in ${holds.length} file(s) under ${source}, the first: ${holds[0]}`);
    }
    const measured = layoutSaysOf(row, layout, settings.areas[row.unit] ?? null);
    for (const fault of measured.faults) say(`${fault} (${settings.layout})`);
    const record = keptOf(row.unit);
    const views = Object.keys(settings.views).filter((id) => settings.views[id] === row.unit);
    let drawn = '';
    if (record === null) say(`a record is missing: no kept record lists the stand-ins of \`${row.unit}\`, so whether the standins view flags a pixel of the part is UNKNOWN. Such a record is a tracked .json under ${settings.keptFolders.join(', ')} with \`drawn\` and \`standIns\`, of one of two kinds: a still of a view of the unit (${views.join(' or ') || 'the config names none'}) whose view.ofState is true, or a still of the world at the preset ${row.unit} with no tick asked for (npm run still -- --scene ${WORLD_ADDRESS.scene} --preset ${row.unit}); npm run keep copies it there. A record of a view is read only where it says its list is of the still's own draw (\`listOf\`: ${LIST_OF.draw}); one without that word holds the list of the page as it opened`);
    else if (record.refused) say(`the newest kept record that lists the stand-ins of \`${row.unit}\` (${record.file}, ${record.kind}) is refused: the page's record of the frame tells the stand-in parts of the frame's own list (\`standInsOfDraw\`) and the list beside the record does not come out at it: ${record.refused}. No older record is read in its place`);
    else {
      if ((record.rows ?? record.standIns).some((s) => isObject(s) && s.part === row.id)) say(`the newest kept record that lists the stand-ins of \`${row.unit}\` (${record.file}, ${record.kind}) holds the part among the stand-ins of the list it was drawn from`);
      // Where the record carries the commit it was drawn at and git can tell: the commit that ends the part must be in it.
      const within = record.drawnAt !== null && typeof repo.within === 'function' ? repo.within(commit, record.drawnAt) : null;
      if (within === false) say(`the newest kept record that lists the stand-ins of \`${row.unit}\` (${record.file}, ${record.kind}) was drawn at the commit ${record.drawnAt}, and the commit ${commit} that ends the part is not in it: the record is of the tree before the part was ended`);
      drawn = record.drawnAt === null ? 'the record names no commit it was drawn at' : within === true ? `it was drawn at ${record.drawnAt}, which holds the commit ${commit}` : `it was drawn at ${record.drawnAt}, of which git could not tell whether it holds the commit ${commit}`;
    }
    if (faults.length === before) lines.push({ id: row.id, says: `ended by rule ${rule} of ${file} at ${commit}, which lies behind the head; its id stands in none of the ${sourceFiles.length} tracked files under ${source} but its own list; ${measured.says} (${settings.layout}); the record read: ${record.file}, ${record.kind}, made ${record.made}: ${record.listSays ? `${record.listSays}; ` : ''}it holds ${(record.rows ?? record.standIns).length} stand-ins and the part is not among them; ${drawn}` });
  }
  return { faults, lines };
}

/** Every row of a register as it stands on disk, by id; an older or broken register gives none. */
export function rowsOfRegister(register) {
  const rows = new Map();
  if (!isObject(register?.units)) return rows;
  for (const body of Object.values(register.units)) for (const row of Array.isArray(body?.parts) ? body.parts : []) if (isObject(row) && named(row.id)) rows.set(row.id, row);
  return rows;
}

/**
 * Gathers every folder's list into the register.
 * `repo` gives the files: exists(path), isFolder(path), read(path) (text or null), sha256(path), folders(path)
 * (the names of the folders in a folder), and, where it can, tracked(path): true where git tracks the file,
 * false where it does not, null where git gave no answer. `before` is the register as it stands (parsed), or null.
 * Returns { register, faults, waits, ended }: `faults` fail the command, `waits` are units whose folder is not there
 * yet, `ended` is { rows, lines } of the rows that carry the mark of an ended part (addendum 012, rule 7): `lines`
 * says of each whose mark stands what was measured.
 */
export function gatherParts({ settings, repo, before = null, head = {} }) {
  const faults = [];
  const waits = [];
  const headings = headingsOf(repo.read(settings.methodFile));
  if (headings.length === 0) faults.push(`${settings.methodFile} is not there, or has no heading`);
  const was = rowsOfRegister(before);
  const owner = new Map();
  const units = {};
  for (const unit of settings.units) {
    const folder = folderOfUnit(settings, unit);
    const file = `${folder}/${settings.file}`;
    units[unit] = { folder, file: null, parts: [] };
    if (!repo.isFolder(folder)) { waits.push(unit); continue; }
    const text = repo.read(file);
    if (text === null) { faults.push(`the unit "${unit}" has its folder (${folder}) and no ${settings.file} in it`); continue; }
    let data;
    try { data = JSON.parse(text); } catch (error) { faults.push(`${file}: it is not JSON (${error.message})`); continue; }
    const own = partsFileFaults(data, { settings, unit, headings });
    if (own.length) { for (const f of own) faults.push(`${file}: ${f}`); continue; }
    units[unit].file = file;
    for (const row of data.parts) {
      if (owner.has(row.id)) { faults.push(`the part "${row.id}" is named twice: in ${owner.get(row.id)} and in ${file}`); continue; }
      owner.set(row.id, file);
      if (isEnded(settings, row)) {
        const kept = endedRegisterRow(row, unit, settings, was.get(row.id));
        if (kept.fault) faults.push(`${file}: part (${row.id}): ${kept.fault}`);
        else units[unit].parts.push(kept.row);
        continue;
      }
      const missing = row.madeOf.files.filter((path) => !repo.exists(path));
      if (missing.length) { faults.push(`${file}: part (${row.id}): its file is not in the repo: ${missing.join(', ')}`); continue; }
      // A row made by code: the line of the kit it gives is looked up, from the first such row on.
      if (row.madeOf.by === settings.codeMade) {
        const unplanned = plannedFaults(row.madeOf.planned, (path) => repo.read(path));
        if (unplanned.length) { for (const fault of unplanned) faults.push(`${file}: part (${row.id}): ${fault}`); continue; }
      }
      if (row.state === builtState(settings) && typeof repo.tracked === 'function') {
        const answers = row.madeOf.files.map((path) => [path, repo.tracked(path)]);
        const unknown = answers.filter(([, tracked]) => tracked !== true && tracked !== false).map(([path]) => path);
        const loose = answers.filter(([, tracked]) => tracked === false).map(([path]) => path);
        if (unknown.length) { faults.push(`${file}: part (${row.id}): it reads \`${row.state}\`, and git gave no answer on whether its files are tracked (addendum 005, rule 56): ${unknown.join(', ')}`); continue; }
        if (loose.length) { faults.push(`${file}: part (${row.id}): it reads \`${row.state}\` and its file lies on the disk but is not tracked by git, so it is not on main (addendum 005, rule 56): ${loose.join(', ')}`); continue; }
      }
      units[unit].parts.push(registerRow(row, unit, settings, repo, was.get(row.id)));
    }
  }
  // A folder that is the folder of no unit holds no list.
  for (const kind of ['scenes', 'creatures']) {
    for (const name of repo.folders(settings.folders[kind])) {
      const expected = settings.units.includes(name) && folderOfUnit(settings, name) === `${settings.folders[kind]}/${name}`;
      if (!expected && repo.exists(`${settings.folders[kind]}/${name}/${settings.file}`)) faults.push(`${settings.folders[kind]}/${name}/${settings.file} lies in a folder that is the folder of no unit of the config`);
    }
  }
  // Nothing is removed from the register.
  for (const id of was.keys()) if (!owner.has(id)) faults.push(`the part "${id}" stands in the register and in no folder's list: nothing is removed from the register`);
  // An ended row is counted apart, and in no state's count; its mark stands only where the check lets it.
  const counts = { ...Object.fromEntries(statesOf(settings).map((state) => [state, 0])), [settings.endedMark]: 0 };
  for (const body of Object.values(units)) for (const row of body.parts) counts[isEnded(settings, row) ? settings.endedMark : row.state] += 1;
  const endedRows = Object.values(units).flatMap((body) => body.parts.filter((row) => isEnded(settings, row)));
  const ended = endedFaults({ settings, repo, rows: endedRows, lists: Object.fromEntries(Object.entries(units).map(([unit, body]) => [unit, body.file])) });
  for (const fault of ended.faults) faults.push(fault);
  const register = {
    about: head.about ?? null,
    started: head.started ?? null,
    written: `By npm run parts, from the file ${settings.file} beside each folder's drawing. It is never edited by hand.`,
    states: statesOf(settings),
    marks: head.marks ?? null,
    row: {
      id: "the part's own id, never used twice",
      name: 'what it is, in plain words',
      unit: 'the unit that owns it: the unit it is listed under',
      usedBy: 'the other units that use the part, if any',
      method: `the heading of the section of ${settings.methodFile} that plans how the part is made`,
      state: 'one of `states`',
      mark: `one of ${settings.marks.map((m) => `\`${m}\``).join(', ')}, or \`${settings.endedMark}\` for a part that an addendum ended (addendum 012, rule 7), or null`,
      madeOf: 'what the part is made of as it stands: `by` is how it is made (for each state, the ways of tools.parts.madeBy in config/showcase.json); `script` is the branch, the commit and the path of the script that made it, for a part made by script; `planned` is the line of the kit that plans code for it, for a built part made by code; `assets` are its rows in ASSETS.md',
      files: "the part's files, each as {path, sha256}",
      standInSha256: 'the sha256 of each of its stand-in files, by path, kept when the part stops being a stand-in: the parts check passes only when the hash has changed since',
      light: 'for a part that is a source of light: its group in `look.lightGroups`; else null',
      fallback: 'for a part in state `fallback`: which named fallback of the kit was taken, and where it is logged; else null',
      ended: `only on a row that carries the mark \`${settings.endedMark}\`: \`addendum\`, the file in ${ADDENDA} that ends the part by name; \`rule\`, the number of its rule; \`commit\`, the commit at which the last of the part left the drawing, the solids and the code. Such a row stays as it last stood: its state, its files and their hashes are those of the last writing before the mark, and it is counted under \`${settings.endedMark}\` in \`counts\` and in no state's count`,
    },
    counts,
    waiting: waits,
    units,
  };
  return { register, faults, waits, ended: { rows: endedRows.length, lines: ended.lines } };
}

/** The register as the text of its file. */
export function registerText(register) {
  return `${JSON.stringify(register, null, 2)}\n`;
}

/**
 * The hash term of the parts check (kit/05-ARCHITECTURE.md, Placeholders: "the parts check passes only when the hash
 * has changed since"; addendum 005, rule 54), read against the sums the register keeps in `standInSha256`. A verdict
 * for every row that reads built, and no more than a verdict: it fails nothing, changes no return code, and turns no
 * row back (the lead's ruling of Dec 9, 2026, 8:31 PM MT, on tools' paper parts-hash/hash-term-paper.txt, point 3).
 *   passes        the files of the row are not the files kept of its stand-in, by path and sum; and, for a row made
 *                 by a script, a made file of it is new or stands at another sum. A change to code alone does not pass.
 *   relabel       every file stands at its kept sum, or (made by a script) no made file is new or changed. The row
 *                 keeps its word and does not pass.
 *   no kept sums  the register never wrote the row as a stand-in: there is nothing to hold it against.
 */
export const HASH_VERDICTS = ['passes', 'relabel', 'no kept sums'];

/**
 * A made file of a row made by a script: a model the bake wrote, as the paper counted them. No key of the config
 * holds this yet; where it should lie is the lead's call.
 */
export const isMadeFile = (path) => typeof path === 'string' && path.startsWith('public/') && path.endsWith('.glb');

/** The verdict of the hash term for one row of the register that reads built: { verdict, term, why }. */
export function hashVerdict(row, settings) {
  const kept = row.standInSha256;
  if (!isObject(kept) || Object.keys(kept).length === 0) return { verdict: HASH_VERDICTS[2], term: 'c', why: 'the register keeps no sums of a stand-in for it: it was never written there as a stand-in' };
  const files = Array.isArray(row.files) ? row.files : [];
  const changed = files.filter((file) => kept[file.path] !== file.sha256);
  const gone = Object.keys(kept).filter((path) => !files.some((file) => file.path === path));
  if (changed.length === 0 && gone.length === 0) return { verdict: HASH_VERDICTS[1], term: 'a', why: `each of its ${files.length} file(s) stands at the sum kept of its stand-in: nothing is new or changed` };
  if (row.madeOf?.by === settings.scriptMade) {
    const made = files.filter((file) => isMadeFile(file.path));
    const madeChanged = made.filter((file) => kept[file.path] !== file.sha256);
    if (madeChanged.length === 0) return { verdict: HASH_VERDICTS[1], term: 'b', why: `it is made by a script and none of its ${made.length} made file(s) is new or changed since the sums kept of its stand-in; only: ${[...changed.map((file) => file.path), ...gone].join(', ')}` };
    return { verdict: HASH_VERDICTS[0], term: null, why: `${madeChanged.length} of its ${made.length} made file(s) new or changed since the sums kept of its stand-in` };
  }
  return { verdict: HASH_VERDICTS[0], term: null, why: `${changed.length + gone.length} of its file(s) new, changed or gone since the sums kept of its stand-in` };
}

/**
 * The verdicts of the hash term for a register: one for every row that reads built and carries no mark of an ended
 * part, in the register's order. Returns { rows: [{ id, unit, verdict, term, why }], built, counts (by verdict),
 * relabels: { a, b } }. The register is not changed.
 */
export function hashVerdicts(register, settings) {
  const built = builtState(settings);
  const rows = [];
  for (const [unit, body] of Object.entries(isObject(register?.units) ? register.units : {})) {
    for (const row of Array.isArray(body?.parts) ? body.parts : []) {
      if (!isObject(row) || isEnded(settings, row) || row.state !== built) continue;
      rows.push({ id: row.id, unit, ...hashVerdict(row, settings) });
    }
  }
  const counts = Object.fromEntries(HASH_VERDICTS.map((verdict) => [verdict, rows.filter((row) => row.verdict === verdict).length]));
  const relabels = { a: rows.filter((row) => row.term === 'a').length, b: rows.filter((row) => row.term === 'b').length };
  return { rows, built: rows.length, counts, relabels };
}

/** What the command prints of the verdicts: a line for every row, and the count at their end. */
export function hashLines(hash) {
  const [passes, relabel, none] = HASH_VERDICTS;
  const wide = Math.max(...HASH_VERDICTS.map((verdict) => verdict.length));
  const lines = hash.rows.map((row) => `hash  ${row.verdict.padEnd(wide)}  ${row.id}: ${row.why}`);
  lines.push(`hash  of ${hash.built} part(s) that read built, by the sums the register keeps: ${hash.counts[passes]} ${passes}; ${hash.counts[relabel]} ${relabel} (${hash.relabels.a} with every file at its kept sum, ${hash.relabels.b} made by a script with no made file new or changed); ${hash.counts[none]} ${none}. A ${relabel} keeps its word and does not pass. Nothing is failed or turned back for it.`);
  return lines;
}
