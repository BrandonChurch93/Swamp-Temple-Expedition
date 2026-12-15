// The part of `npm run parts` that touches the disk: the repo as the gathering reads it, and the register as it stands.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { rootPath } from './config.mjs';
import { sha256OfFile } from './record.mjs';
import { gatherParts, partsSettings, registerText } from './parts-core.mjs';

/** The paths git tracks, from the root of the repo, as a set; null where git gives no answer. `run` is for tests. */
export function trackedFiles(run = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })) {
  let got;
  try { got = run(['ls-files', '-z']); } catch { return null; }
  if (!got || got.status !== 0 || typeof got.stdout !== 'string') return null;
  return new Set(got.stdout.split('\0').filter(Boolean));
}

/**
 * Whether a commit is one git knows that lies behind the head of the tree: true, false, or null where git gave no
 * answer. `run` is for tests.
 */
export function commitBehindHead(commit, run = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8' })) {
  let got;
  try { got = run(['merge-base', '--is-ancestor', `${commit}^{commit}`, 'HEAD']); } catch { return null; }
  if (!got || typeof got.status !== 'number') return null;
  return got.status === 0;
}

/**
 * Whether a commit lies in another (is the same, or an ancestor of it): true, false, or null where git cannot tell
 * (a commit it does not know, or no answer). `run` is for tests.
 */
export function commitWithin(commit, of, run = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8' })) {
  let got;
  try { got = run(['merge-base', '--is-ancestor', `${commit}^{commit}`, `${of}^{commit}`]); } catch { return null; }
  return got && got.status === 0 ? true : got && got.status === 1 ? false : null;
}

/** The files of the repo, from its root, as `gatherParts` asks for them. */
export function repoOnDisk({ tracked = trackedFiles, behindHead = commitBehindHead, within = commitWithin } = {}) {
  const isFolder = (path) => existsSync(rootPath(path)) && statSync(rootPath(path)).isDirectory();
  let known;
  return {
    tracked: (path) => { if (known === undefined) known = tracked(); return known === null ? null : known.has(path); },
    // For the mark of an ended part (addendum 012, rule 7): the files git tracks under a folder, and whether a commit lies behind the head.
    trackedUnder: (folder) => { if (known === undefined) known = tracked(); return known === null ? null : [...known].filter((path) => path.startsWith(`${folder}/`)).sort(); },
    behindHead,
    within,
    exists: (path) => existsSync(rootPath(path)) && statSync(rootPath(path)).isFile(),
    isFolder,
    read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
    sha256: (path) => sha256OfFile(rootPath(path)),
    folders: (path) => (isFolder(path) ? readdirSync(rootPath(path), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []),
  };
}

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
/** The members of the register that the next making reads from the one on disk: the three of its head, and the units. */
export const REGISTER_MEMBERS = ['about', 'started', 'marks', 'units'];

/**
 * Why a value that was parsed from the register's file is no register, in plain words; null where it is one. A
 * register is an object that holds the members the next making reads from it (`REGISTER_MEMBERS`), with every unit an
 * object that holds its list of parts. `npm run parts` has written no other: the lead's ruling GC-27 row 5 (b).
 */
export function notARegister(value) {
  if (Array.isArray(value)) return value.length === 0 ? 'an empty list' : 'a list';
  if (!isObject(value)) return `the value ${JSON.stringify(value)}`;
  const lacks = REGISTER_MEMBERS.filter((member) => !(member in value));
  if (lacks.length > 0) return `an object without ${lacks.map((member) => `\`${member}\``).join(', ')}`;
  if (!isObject(value.units)) return 'its `units` is no object';
  const [unit] = Object.entries(value.units).find(([, body]) => !isObject(body) || !Array.isArray(body.parts)) ?? [];
  return unit === undefined ? null : `its unit ${unit} holds no list of parts`;
}

const named = (value) => typeof value === 'string' && value.trim().length > 0;
/** What a thing that is no row is, in plain words, for the fault. */
const kindOf = (value) => (value === null ? 'null' : Array.isArray(value) ? 'a list' : isObject(value) ? 'an object with no id' : `the ${typeof value} ${JSON.stringify(value)}`);

/**
 * What a register holds among its parts that breaks its own rules, in plain words that name the unit and the id; null
 * where it holds none. Every thing among the parts is a row with its id, and no id stands twice: the register says of
 * its own rows that an id is "never used twice", and `npm run parts` writes no register that holds one twice. The
 * words begin with "holds", for the caller to say which register. One reading for the join step
 * (tools/parts-join.mjs, registerOf) and for `npm run parts` (readParts): the lead's rulings GC-28 row 4 (b, c) and
 * GC-33 point 3 (d). `register` is one that has its units with their lists of parts.
 */
export function rowFaultOf(register) {
  const seen = new Map();
  for (const [unit, body] of Object.entries(register.units)) {
    for (const [at, row] of body.parts.entries()) {
      if (!isObject(row) || !named(row.id)) return `holds among the parts of the unit ${unit} a thing that is no row (${kindOf(row)}, at place ${at + 1} of its parts)`;
      if (seen.has(row.id)) return `holds the id ${row.id} twice (in the unit ${seen.get(row.id)}${seen.get(row.id) === unit ? ', twice' : ` and in the unit ${unit}`}), and an id of the register is never used twice`;
      seen.set(row.id, unit);
    }
  }
  return null;
}

/**
 * Gathers the register from the repo on disk. Returns the settings, the register as it would be written
 * (`text`), the faults, the waiting units, and whether the file on disk reads the same (`same`). A register that is
 * not there is read as no register; one that is there and is no JSON throws, with plain words (tools/parts.mjs ends 1),
 * and so does one that is JSON and no register (`notARegister`), and one that holds among its parts a thing that is no
 * row or an id twice (`rowFaultOf`): the gathering would pass over the one and keep the later of the two, with no word.
 */
export function readParts(config, repo = repoOnDisk()) {
  const settings = partsSettings(config);
  const onDisk = repo.read(settings.register);
  let before = null;
  // A register that lies on disk and is no JSON is a fault, never read as no register: made anew from nothing it would
  // lose every sum, start and mark it kept, with no word of it. After a join that clashed in it the file is such a file.
  if (onDisk !== null) {
    try { before = JSON.parse(onDisk); } catch { throw new Error(`${settings.register} is on disk and does not read as JSON: what it keeps of each part cannot be read, so the register is not made anew and nothing is written. Put the file right (after a join that clashed in it: node tools/parts-join.mjs lay TRAIN MEMBER), then run npm run parts again.`); }
    // One that is JSON and no register is the same fault: read as today it would be made anew from what it does not
    // hold, with no word of it.
    const why = notARegister(before);
    if (why !== null) throw new Error(`${settings.register} is on disk and reads as JSON that is no register (${why}): what it keeps of each part cannot be read, so the register is not made anew and nothing is written. Put the file right (after a join that clashed in it: node tools/parts-join.mjs lay TRAIN MEMBER), then run npm run parts again.`);
    // One that is a register and holds a thing that is no row, or an id twice, is the same fault: the gathering passes
    // over the thing and keeps the later of two rows with one id, so what it kept of that part would be a guess.
    const fault = rowFaultOf(before);
    if (fault !== null) throw new Error(`${settings.register} is on disk and ${fault}: what it keeps of each part cannot be read, so the register is not made anew and nothing is written. Put the file right by hand (which row is the part's is not for a tool to choose), then run npm run parts again.`);
  }
  const head = { about: before?.about ?? null, started: before?.started ?? null, marks: before?.marks ?? null };
  const got = gatherParts({ settings, repo, before, head });
  const text = registerText(got.register);
  return { settings, ...got, text, onDisk, same: onDisk === text };
}
