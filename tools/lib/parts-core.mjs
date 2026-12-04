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
//           "planned": "<the line of the kit that plans code for it>",        only for a built part made by code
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
// its folder's own list; and the newest kept record of a still of a view of its unit does not hold the part among
// the stand-ins of the list it was drawn from. Where no such record is kept, that last is UNKNOWN and is said so.

const named = (v) => typeof v === 'string' && v.trim().length > 0;
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const COMMIT = /^[0-9a-f]{7,40}$/;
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
      if (made.by === settings.codeMade && !named(made.planned)) say('it is made by code and does not give the line of the kit that plans code for it (addendum 005, rule 55)');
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
 * (the files git tracks under a folder, or null) and the same for the kept folders. Returns { faults, unknown }:
 * `unknown` names the rows of which no kept record says what the `standins` view would flag.
 */
export function endedFaults({ settings, repo, rows, lists }) {
  const faults = [];
  const unknown = [];
  if (rows.length === 0) return { faults, unknown };
  const under = (folder) => (typeof repo.trackedUnder === 'function' ? repo.trackedUnder(folder) : null);
  const source = sourceFolder(settings);
  const sourceFiles = under(source);
  let texts = null;
  const textOf = (file) => { if (texts === null) texts = new Map(); if (!texts.has(file)) texts.set(file, repo.read(file) ?? ''); return texts.get(file); };
  // The kept records of stills of a view, the newest of each unit first: a record names its view and the stand-ins of the list it was drawn from.
  let kept = null;
  const keptOf = (unit) => {
    if (kept === null) {
      kept = [];
      for (const folder of settings.keptFolders) {
        for (const file of under(folder) ?? []) {
          if (!file.endsWith('.json')) continue;
          let record;
          try { record = JSON.parse(repo.read(file) ?? ''); } catch { continue; }
          const view = isObject(record) && isObject(record.view) ? record.view.id : null;
          if (!named(view) || !named(settings.views[view]) || !named(record.made) || !isObject(record.drawn)) continue;
          kept.push({ file, unit: settings.views[view], view, made: record.made, standIns: Array.isArray(record.standIns) ? record.standIns : null });
        }
      }
      kept.sort((a, b) => (a.made < b.made ? 1 : a.made > b.made ? -1 : a.file < b.file ? -1 : 1));
    }
    return kept.find((record) => record.unit === unit) ?? null;
  };
  for (const row of rows) {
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
    const record = keptOf(row.unit);
    if (record === null || record.standIns === null) unknown.push({ id: row.id, unit: row.unit, why: record === null ? `no record of a still of a view of \`${row.unit}\` is kept` : `the newest kept record of a still of \`${row.unit}\` (${record.file}) lists no stand-ins` });
    else if (record.standIns.some((s) => isObject(s) && s.part === row.id)) say(`the newest kept record of a still of \`${row.unit}\` (${record.file}, the view ${record.view}) holds the part among the stand-ins of the list it was drawn from`);
  }
  return { faults, unknown };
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
 * yet, `ended` is { rows, unknown } of the rows that carry the mark of an ended part (addendum 012, rule 7).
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
  return { register, faults, waits, ended: { rows: endedRows.length, unknown: ended.unknown } };
}

/** The register as the text of its file. */
export function registerText(register) {
  return `${JSON.stringify(register, null, 2)}\n`;
}
