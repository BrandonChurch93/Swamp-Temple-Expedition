// The plain rules of `compare`, `pack` and `keep`, with no disk in them: what a view is put beside, how a file of
// a pack is named, and where a kept file may go. Every name and number is read from the config.

/** Whether a view stands beside no picture. */
export const besideNone = (view) => !view.beside || String(view.beside).toLowerCase() === 'none';

/**
 * What a still's own record says of the still, for the record of `npm run compare`: the view it is of and the state
 * of the world it was drawn in (`views.<view>.state`; tools/still.mjs writes both as `view`). `record` is the JSON
 * that lies beside the still, or null; `sha256` is the still's own. A record that names another file's sha256 is
 * not this still's record and says nothing of it. Returns { standIn, says, still }: standIn true or false only where
 * the record says so in `drawn.standIn`, and null where nothing is known (no record, another file's record, or a
 * record without that word: a still is never taken for "no stand-in" by silence); `says` is the line that tells
 * which; still { view, state: { preset, tick } | null, tick, tickAsked, ofState } or null.
 * `refuse` is null, or the line of why the still is put beside no picture (the lead's ruling of 3:37 PM MT, Dec 3,
 * 2026): a still of a view of the world is judged only where its own record says `view.ofState` is true, that is,
 * drawn in the state the view names. One drawn at a tick asked for (`npm run still -- --tick <n>`) is a working
 * still; a record of a view without the word was written before the word and is drawn again. A still with no
 * record of its own, or one that is no view of the world, is not refused here: it says UNKNOWN as before.
 */
export function stillSays(record, sha256) {
  if (!record || typeof record !== 'object') return { standIn: null, says: 'UNKNOWN: no record of the still lies beside it', still: null, refuse: null };
  if (typeof record.sha256 === 'string' && record.sha256 !== sha256) return { standIn: null, says: 'UNKNOWN: the record beside the still names another file (another sha256)', still: null, refuse: null };
  const state = record.view?.state;
  const whole = state && typeof state.preset === 'string' && Number.isInteger(state.tick);
  const standIn = typeof record.drawn?.standIn === 'boolean' ? record.drawn.standIn : null;
  const ofView = record.view && typeof record.view === 'object';
  const ofState = ofView && typeof record.view.ofState === 'boolean' ? record.view.ofState : null;
  const tickAsked = ofView && Number.isInteger(record.view.tickAsked) ? record.view.tickAsked : null;
  const named = whole ? `the preset ${state.preset} at tick ${state.tick}` : 'not in its record';
  let refuse = null;
  if (ofView && ofState === false) refuse = `the still is a working one, by its own record: it was drawn at tick ${Number.isInteger(record.view.tick) ? record.view.tick : String(tickAsked)}, the tick asked for, and the state its view names is ${named}. A working still is never the judged one and is put beside no picture. Draw the view without --tick.`;
  else if (ofView && ofState !== true) refuse = `the record of the still does not say that it was drawn in the state its view names (no view.ofState): it was written before that word. Draw the still again (npm run still -- --scene <scene> --view ${String(record.view.id ?? '<view>')}).`;
  return {
    refuse,
    standIn,
    says: standIn === null ? 'UNKNOWN: the record beside the still does not say whether it is a stand-in (no drawn.standIn)' : (standIn ? 'the still is a stand-in, by its own record' : 'the still is no stand-in, by its own record'),
    still: { view: record.view?.id ?? record.drawn?.view ?? null, state: whole ? { preset: state.preset, tick: state.tick } : null, tick: Number.isInteger(record.drawn?.tick) ? record.drawn.tick : null, tickAsked, ofState },
  };
}

/**
 * What `npm run compare` puts beside the still of a view (kit/07-QUALITY-BAR.md, Judged views; kit/05, the row of
 * compare): its picture, or its look targets where it stands beside none. A walker's still is put beside nothing.
 * Returns { view, unit, unitName, beside: [{ key, file }], lookTargets: bool, pattern }.
 */
export function comparePlan(config, viewId) {
  const view = config.views?.[viewId];
  if (!view) throw new Error(`"${viewId}" is no view of views in config/showcase.json`);
  const unit = config.units?.[view.unit];
  if (!unit) throw new Error(`the view ${viewId} belongs to no unit of units (it is the view of ${JSON.stringify(view.unit)}): it is not put beside a picture`);
  const keyOf = (id) => { const key = config.keys?.[id]; if (!key?.file) throw new Error(`views.${viewId} names ${id}, which is no key of keys with a file`); return { key: id, file: key.file }; };
  const files = config.export.files;
  if (!besideNone(view)) return { view: viewId, unit: view.unit, unitName: unit.name, beside: [keyOf(view.beside)], lookTargets: false, pattern: files.unitStill };
  // A walker's still: a view beside no picture in a unit that has a view beside one. It is for the critics, with nothing beside it.
  const walkers = Object.values(config.views).some((other) => other !== view && other.unit === view.unit && !besideNone(other));
  if (walkers) throw new Error(`${viewId} is a walker's still: it is put beside nothing (kit/05-ARCHITECTURE.md, the row of compare). Its look targets are read as they are: ${(view.lookTargets ?? []).join(', ')}`);
  if (!Array.isArray(view.lookTargets) || view.lookTargets.length === 0) throw new Error(`views.${viewId} stands beside no picture and names no look targets`);
  return { view: viewId, unit: view.unit, unitName: unit.name, beside: view.lookTargets.map(keyOf), lookTargets: true, pattern: files.unitStillLookTargets };
}

/** A further picture of the picture set a frame is put beside for R1 (a compare still): { key, file }. */
export function compareKey(config, keyId) {
  const key = config.keys?.[keyId];
  if (!key?.file) throw new Error(`"${keyId}" is no key of keys with a file`);
  return { key: keyId, file: key.file };
}

/** A unit's name as a file name carries it: each word begins with a capital. One rule for a still and for a clip (tools/lib/seq-core.mjs, unitClip). */
export const titled = (name) => name.split(' ').map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');

/** The name of a unit's still beside its picture, from the pattern of export.files: <Unit>, <NN> and <Res> filled in. */
export function compareFileName(pattern, { unitName, number, width, height }) {
  if (!/^\d{2}$/.test(String(number))) throw new Error(`the number of a still is two digits, as in --number 01; got "${number}"`);
  for (const mark of ['<Unit>', '<NN>', '<Res>']) if (!pattern.includes(mark)) throw new Error(`the pattern "${pattern}" has no ${mark}`);
  return pattern.replace('<Unit>', titled(unitName)).replace('<NN>', String(number)).replace('<Res>', `${width}x${height}`);
}

/** The names under the pictures of a compare: the build's still first, then each picture by its key. */
export function compareNames(plan) {
  return [`the build: ${plan.view}`, ...plan.beside.map((b) => (plan.lookTargets ? `look target ${b.key}: what this was made from` : `the picture: ${b.key}`))];
}

/**
 * The neutral names of a pack's files, in the order given: "<kind>-01.<ext>", the kind being picture, clip or file
 * by the ending. Returns [{ source, name }]. The key from name to source is kept outside the pack.
 */
export function packNames(sources) {
  const kinds = { png: 'picture', jpg: 'picture', jpeg: 'picture', mp4: 'clip', mov: 'clip', webm: 'clip' };
  const count = {};
  return sources.map((source) => {
    const ext = (source.split('.').pop() || '').toLowerCase();
    const kind = kinds[ext] ?? 'file';
    count[kind] = (count[kind] ?? 0) + 1;
    return { source, name: `${kind}-${String(count[kind]).padStart(2, '0')}.${ext}` };
  });
}

/** The name of a pack's folder. Throws on a unit the config does not have or a round that is no whole number from 1. */
export function packFolder(config, unit, round) {
  if (!config.units?.[unit]) throw new Error(`"${unit}" is no unit of units. The units are: ${Object.keys(config.units).join(', ')}`);
  if (!/^[1-9]\d*$/.test(String(round))) throw new Error(`--round is a whole number from 1; got "${round}"`);
  return `${unit}-round-${String(round).padStart(2, '0')}`;
}

/**
 * Where `npm run keep` copies a file: { to, record }. Throws when the folder is none of tools.keep.folders, when it
 * is one git ignores (`ignored` is a list of path prefixes), or when the file is over repo.maxFileMb.
 */
/** The word a still's name carries for a tick that was asked for, as `npm run still` writes it. */
export const tickWord = (tick) => `-tick-${tick}`;

/** Where the record of an output may lie beside it: "<file>.json", "<file without its ending>.json" (as `npm run still` writes it), or "record.json" in its folder. */
export function recordsBeside(file) {
  const folder = file.includes('/') ? file.slice(0, file.lastIndexOf('/')) : '.';
  return [...new Set([`${file}.json`, `${file.replace(/\.[^./]+$/, '')}.json`, `${folder}/record.json`])].filter((path) => path !== file);
}

/**
 * What the record of a still says of its view, as { id, tick, tickAsked, ofState, working }; null where the record
 * is of no view. `working` is true where the record itself says the still was not drawn in the state its view
 * names (the lead's ruling of Dec 3, 2026, 7:19 PM MT): such a still is kept and packed as what it is.
 */
export function stillViewOf(record) {
  const view = record && typeof record === 'object' && record.view && typeof record.view === 'object' ? record.view : null;
  if (!view) return null;
  const ofState = typeof view.ofState === 'boolean' ? view.ofState : null;
  return { id: typeof view.id === 'string' ? view.id : null, tick: Number.isInteger(view.tick) ? view.tick : null, tickAsked: Number.isInteger(view.tickAsked) ? view.tickAsked : null, ofState, working: ofState === false };
}

/**
 * Why `npm run keep` refuses a name, or null: a still whose record does not say that it was drawn in the state its
 * view names keeps the tick it was asked for in its name, so a working still never lies under the name of a judged one.
 */
export function keptNameFault(view, name) {
  if (!view || view.ofState === true || view.tickAsked === null || String(name).includes(tickWord(view.tickAsked))) return null;
  return `the name ${name} drops the tick: the still is of the view ${view.id ?? '(not named)'} at tick ${view.tickAsked}, the tick asked for, and its record does not say that this is the state the view names (view.ofState is ${view.ofState === null ? 'not there' : 'false'}). A working still never lies under the name of a judged one: keep it under a name that holds "${tickWord(view.tickAsked)}", or give no --name`;
}

export function keepPlan(config, { file, to, name, bytes, ignored = [] }) {
  const folders = config.tools?.keep?.folders;
  if (!Array.isArray(folders) || folders.length === 0) throw new Error('config/showcase.json does not hold tools.keep.folders');
  const clean = String(to ?? '').replace(/\/+$/, '');
  if (!clean || clean.split('/').includes('..') || clean.startsWith('/')) throw new Error('--to names a folder of the repo, from its root');
  if (!folders.some((f) => clean === f || clean.startsWith(`${f}/`))) throw new Error(`--to ${clean} lies in none of the folders keep copies into: ${folders.join(', ')}`);
  const target = `${clean}/${name ?? file.split('/').pop()}`;
  const under = ignored.find((prefix) => target === prefix || target.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
  if (under) throw new Error(`${target} lies under ${under}, which git ignores: nothing is kept there`);
  const most = config.repo.maxFileMb;
  if (bytes > most * 1024 * 1024) throw new Error(`${file} is ${(bytes / 1048576).toFixed(1)} MB, over repo.maxFileMb (${most}): it is not kept in the repo`);
  return { to: target, record: `${target}.record.json` };
}

/** The address of the page in probe mode, from the address a server gave: ?mode=probe, and the tier when one is named. */
export function probeAddress(base, { tier } = {}) {
  const url = new URL(base);
  url.searchParams.set('mode', 'probe');
  if (tier) url.searchParams.set('tier', tier);
  return url.toString();
}

/**
 * What a probe's text is a measure of. The page says what drew it; a run in the build's own browser is drawn by
 * software and is labelled so: it is never reported as a graphics card or as a headset.
 */
export function probeLabel(text, { cloudRun }) {
  const drawnBy = (String(text).split('\n').find((l) => l.startsWith('drawn by:')) || '').slice('drawn by:'.length).trim();
  if (!drawnBy) return { software: null, label: 'UNKNOWN: the text does not say what drew it' };
  const software = /\(software/i.test(drawnBy);
  if (software || cloudRun) return { software: true, label: `SOFTWARE: drawn by ${drawnBy}${software ? '' : ' in a cloud run'}. This is not the frame rate of a graphics card or of a headset.` };
  return { software: false, label: `drawn by ${drawnBy}` };
}
