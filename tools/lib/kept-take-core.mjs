// The kept take (the lead's note n2410, Dec 4, 2026, point 2): one file in the repo keeps the count of ticks and the
// sum of the performer's whole take, and the world's line of the five (`npm run determinism -- --scene world --take
// <file>`) fails where the take a batch made differs from it. Until this file, a moved take showed only to one who
// read the printed lines of one batch against the last. A head that means to move the take writes the kept file
// again in its own commit (`npm run take -- --file <take> --write`) and says why in the message.
// No browser and no file is read here: tools/take.mjs and tools/determinism.mjs carry it out;
// tests/tools/kept-take.test.mjs holds it to its words.
import { createHash } from 'node:crypto';
import { posix } from 'node:path';

// Where the kept take lies, from the root of the repo. The config holds no key for it (a key of the config is the
// lead's to name), so it stands here once, beside the tool that reads and writes it.
export const KEPT_TAKE_FILE = ['tools', 'kept-take.json'];
// The format the kept file names itself by.
export const KEPT_TAKE_FORMAT = 'kept-take/1';
// How the sum is made, in words, as the kept file carries it.
export const SUM_OF = 'sha256 of the take (its preset, seed, inputs and frames, as loadTake of the page takes them) written as JSON on one line, the keys of every object in the order of their letters';

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A value as JSON on one line, the keys of every object sorted: the same take gives the same text whoever wrote it. */
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (isObject(value)) return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}

/** The take a file holds: the one under `take` where the walk or the performer wrote the file, else the file itself. */
export function takeOf(read) {
  const take = isObject(read) && isObject(read.take) && Array.isArray(read.take.inputs) ? read.take : read;
  if (!isObject(take) || !Array.isArray(take.inputs)) throw new Error('the file holds no take: neither it nor what lies under `take` has a list `inputs`');
  return take;
}

/** The count of ticks and the sum of a take: { ticks, sha256 }. */
export function sumOf(take) {
  return { ticks: take.inputs.length, sha256: createHash('sha256').update(canonical(take), 'utf8').digest('hex') };
}

/**
 * Whether a take file is the performer's whole take: a file the performer or the walk wrote names under `list` the
 * list of inputs it was made from, and the whole take's list lies in performer.build.takesFolder and begins with
 * the name performer.build.wholeTake gives. A file with no `list`, or with another, is some other take.
 */
export function isWholeTake(read, config) {
  const build = config?.performer?.build;
  if (!isObject(read) || typeof read.list !== 'string' || !isObject(build) || typeof build.takesFolder !== 'string' || typeof build.wholeTake !== 'string') return false;
  const list = posix.normalize(read.list.replace(/\\/g, '/'));
  return posix.dirname(list) === posix.normalize(build.takesFolder) && posix.basename(list).startsWith(`${build.wholeTake}.`);
}

/** Reads the kept file's text. Throws in words where it is no kept take. Returns { ticks, sha256 }. */
export function readKept(text) {
  let kept;
  try {
    kept = JSON.parse(text);
  } catch (e) {
    throw new Error(`the kept take (${KEPT_TAKE_FILE.join('/')}) is no JSON: ${e.message}`);
  }
  const faults = [];
  if (!isObject(kept)) faults.push('it is no object');
  else {
    if (kept.format !== KEPT_TAKE_FORMAT) faults.push(`its format is ${JSON.stringify(kept.format)}, not ${JSON.stringify(KEPT_TAKE_FORMAT)}`);
    if (!Number.isInteger(kept.ticks) || kept.ticks < 1) faults.push(`its ticks are ${JSON.stringify(kept.ticks)}, no whole number of 1 or more`);
    if (typeof kept.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(kept.sha256)) faults.push(`its sha256 is ${JSON.stringify(kept.sha256)}, no sum of 64 hex digits`);
  }
  if (faults.length) throw new Error(`the kept take (${KEPT_TAKE_FILE.join('/')}) does not read: ${faults.join('; ')}`);
  return { ticks: kept.ticks, sha256: kept.sha256 };
}

/** What the kept file holds for a sum, as it is written: the format, the two values and how the sum is made. */
export function keptOf(sum) {
  return {
    format: KEPT_TAKE_FORMAT,
    what: 'The performer\'s whole take as the last batch on main made it: its count of ticks and its sum. The world\'s line of the five fails where the take a batch makes differs from this file. A head that means to move the take writes this file again in its own commit (npm run take -- --file <take> --write) and says why in the message.',
    ticks: sum.ticks,
    sha256: sum.sha256,
    sha256Of: SUM_OF,
  };
}

/**
 * Holds a take's sum against the kept one. Returns { same, lines }: `lines` what is printed, the first the verdict.
 * `file` is the take file as it was named, for the lines.
 */
export function compareKept({ sum, kept, file }) {
  const same = sum.ticks === kept.ticks && sum.sha256 === kept.sha256;
  const where = KEPT_TAKE_FILE.join('/');
  if (same) return { same, lines: [`kept take: THE SAME: ${sum.ticks} ticks, sum ${sum.sha256}, as ${where} keeps it`] };
  const lines = [`kept take: DIFFERS: the performer's whole take in ${file} is not the one ${where} keeps`];
  lines.push(`  ticks: ${sum.ticks} made, ${kept.ticks} kept${sum.ticks === kept.ticks ? ' (the same count)' : ''}`);
  lines.push(`  sum: ${sum.sha256} made, ${kept.sha256} kept`);
  lines.push(`  A head that means to move the take writes the kept file again in its own commit and says why in the message: npm run take -- --file ${file} --write`);
  return { same, lines };
}
