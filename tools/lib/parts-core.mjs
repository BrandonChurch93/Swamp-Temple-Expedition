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
//         "mark": "<a mark of tools.parts.marks>",                            where it carries one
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

const named = (v) => typeof v === 'string' && v.trim().length > 0;
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const COMMIT = /^[0-9a-f]{7,40}$/;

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
  const settings = {
    register: text('register'), file: text('file'), folders, handsUnit: text('handsUnit'), methodFile: text('methodFile'),
    madeBy, scriptMade: text('scriptMade'), codeMade: text('codeMade'), marks: from?.marks,
    units: isObject(config?.units) ? Object.keys(config.units) : [],
    creatures: isObject(config?.creatures) ? Object.keys(config.creatures) : [],
    lightGroups: Array.isArray(config?.look?.lightGroups) ? config.look.lightGroups : [],
  };
  if (settings.units.length === 0) wrong.push('units');
  if (wrong.length) throw new Error(`config/showcase.json does not hold ${wrong.join(', ')}`);
  if (!settings.units.includes(settings.handsUnit)) throw new Error(`tools.parts.handsUnit "${settings.handsUnit}" is not a unit of the config`);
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
  const known = ['id', 'name', 'method', 'state', 'madeOf', 'usedBy', 'mark', 'light', 'fallback'];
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
    if (row.mark !== undefined && row.mark !== null && !settings.marks.includes(row.mark)) say(`its mark "${String(row.mark)}" is not a mark of the register (${settings.marks.join(', ')})`);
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
 * Returns { register, faults, waits }: `faults` fail the command, `waits` are units whose folder is not there yet.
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
  const counts = Object.fromEntries(statesOf(settings).map((state) => [state, 0]));
  for (const body of Object.values(units)) for (const row of body.parts) counts[row.state] += 1;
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
      mark: `one of ${settings.marks.map((m) => `\`${m}\``).join(', ')}, or null`,
      madeOf: 'what the part is made of as it stands: `by` is how it is made (for each state, the ways of tools.parts.madeBy in config/showcase.json); `script` is the branch, the commit and the path of the script that made it, for a part made by script; `planned` is the line of the kit that plans code for it, for a built part made by code; `assets` are its rows in ASSETS.md',
      files: "the part's files, each as {path, sha256}",
      standInSha256: 'the sha256 of each of its stand-in files, by path, kept when the part stops being a stand-in: the parts check passes only when the hash has changed since',
      light: 'for a part that is a source of light: its group in `look.lightGroups`; else null',
      fallback: 'for a part in state `fallback`: which named fallback of the kit was taken, and where it is logged; else null',
    },
    counts,
    waiting: waits,
    units,
  };
  return { register, faults, waits };
}

/** The register as the text of its file. */
export function registerText(register) {
  return `${JSON.stringify(register, null, 2)}\n`;
}
