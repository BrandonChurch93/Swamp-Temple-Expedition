// The placing: a take as it was bought, copied into ship as a PLACEHOLDER, so that the packer has something to
// pack while no sound has been heard by anyone (kit/12-SOUND.md, 10: "Packs are built from
// `audio/private/sfx/ship/`").
//
// The lead's terms, word for word (the deputy's note n4180 of Dec 11, 2026), built in here:
//   of 11:10 AM MT: "no ElevenLabs call, nothing bought, nothing from outside. No sound piece goes into the main
//     repository, which is public; the pieces stay in the private sound repo and reach the site the kit's way";
//     "Originals untouched; edits on copies with free local tools. Each placed piece traced to its ledger row and
//     named a placeholder. Nothing about sound is marked approved, passed or complete. Events without a fitting
//     piece stay silent, listed."
//   of 11:52 AM MT: "An allow list lands as text: for each of the 57 rows the sha256 of its take in the private
//     sound repo now, and that head. The command places only a hash on the list; a test pins it."; "The command
//     copies, never moves; stamps placeholder and unfixed; cannot stamp approved."; "Packs only, no piece at an
//     address by itself."
//   the deputy's note n4182: the line runs with no network at all, and refuses a private tree whose head is not
//     the head the allow list names.
//
// What this file does and does not do. It reads the allow list (text of this repo), the ledger and the records,
// and the files of the private sound repo as they lie on this machine. It copies; it moves nothing, removes
// nothing and writes over nothing: a file that stands in ship is left as it is, and one that the allow list does
// not know stops the run. It writes two kinds of file, both in ship: the copy of a take, and the stamp
// (STAMP_FILE), which says of every placed take that it is a placeholder and whether it is unfixed. There is no
// way to make it write another word there: the stamp's words are the constants below and no flag reaches them.
// It makes no call and opens no address: the only programs it starts are git, to read the head of the private
// tree, and none other (tests/sound/no-network.test.mjs).
import { createHash } from 'node:crypto';
import { constants, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { checkSound } from './checks.mjs';
import { readWav } from './wav.mjs';
import { foldToOne, takesToPack } from './pack.mjs';

/** The allow list: text of the public repo, under audio/. */
export const ALLOW_LIST_PATH = 'audio/ALLOW-LIST.csv';
/** The columns of the allow list, in their order. */
export const ALLOW_COLUMNS = Object.freeze(['ledger_row', 'cue', 'take', 'sha256', 'ship_sha256']);
/** The stamp: one text in ship, beside the copies. */
export const STAMP_FILE = 'PLACED.json';
/** The only words a stamp can say of a take. There is no other status, and nothing sets one. */
export const STAMP = Object.freeze({
  status: 'placeholder',
  unfixed: 'unfixed',
  mended: 'mended before the placing',
});
/** Words no stamp and no index may hold: nothing about sound is marked so (the lead, 11:10 AM MT). */
export const NEVER_STAMPED = Object.freeze(['approved', 'final', 'passed', 'complete']);

const SUM = /^[0-9a-f]{64}$/;
const HEAD = /^[0-9a-f]{40}$/;
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// ---------------------------------------------------------------------------------------------------------------
// The allow list as text.
// ---------------------------------------------------------------------------------------------------------------

/**
 * Reads the allow list. Lines that begin `#` are its head: among them `# head: <40 hex>` names the head of the
 * private sound repo the sums were read at and `# repo: <name>` the repo. Then the line of the columns, then
 * one line a take. Answers { repo, head, rows: [{ row, cue, take, sha256, shipSha256 }], faults }.
 */
export function parseAllowList(text) {
  const faults = [];
  const lines = String(text).split('\n').map((l) => l.replace(/\r$/, ''));
  const said = (key) => { const m = lines.map((l) => new RegExp(`^# ${key}: (.*)$`).exec(l)).find(Boolean); return m ? m[1].trim() : null; };
  const head = said('head');
  const repo = said('repo');
  if (!head || !HEAD.test(head)) faults.push(`the allow list names no head of the private sound repo: a line \`# head: <40 hex digits>\`; got ${JSON.stringify(head)}`);
  if (!repo) faults.push('the allow list names no repo: a line `# repo: <name>`');
  const body = lines.filter((l) => l !== '' && !l.startsWith('#'));
  if (body[0] !== ALLOW_COLUMNS.join(',')) faults.push(`the allow list's line of columns is \`${ALLOW_COLUMNS.join(',')}\`; got ${JSON.stringify(body[0] ?? null)}`);
  const rows = [];
  const takes = new Set();
  const sums = new Set();
  body.slice(1).forEach((line, at) => {
    const cells = line.split(',');
    const where = `line ${at + 1} of the allow list's takes`;
    if (cells.length !== ALLOW_COLUMNS.length) { faults.push(`${where} has ${cells.length} cells, not ${ALLOW_COLUMNS.length}`); return; }
    const [row, cue, take, sum, shipSum] = cells;
    if (!/^[1-9]\d*$/.test(row)) faults.push(`${where}: \`ledger_row\` is a whole number from 1; got ${JSON.stringify(row)}`);
    if (!take.startsWith(`${cue}.`) || cue === '') faults.push(`${where}: the take ${JSON.stringify(take)} is no take of the cue ${JSON.stringify(cue)}`);
    if (!SUM.test(sum)) faults.push(`${where} (${take}): \`sha256\` is 64 hex digits; got ${JSON.stringify(sum)}`);
    if (shipSum !== '' && !SUM.test(shipSum)) faults.push(`${where} (${take}): \`ship_sha256\` is empty or 64 hex digits; got ${JSON.stringify(shipSum)}`);
    if (takes.has(take)) faults.push(`the allow list names the take ${take} twice`);
    if (sums.has(sum)) faults.push(`the allow list holds the sum of ${take} twice`);
    takes.add(take); sums.add(sum);
    rows.push({ row: Number(row), cue, take, sha256: sum, shipSha256: shipSum === '' ? null : shipSum });
  });
  return { repo, head, rows, faults };
}

/**
 * What is wrong with an allow list against the ledger: each of its takes stands in the ledger's row it names
 * (rows count from 1 under the line of columns). An empty list is a pass.
 */
export function allowFaults(allow, ledgerRows) {
  const faults = [...allow.faults];
  for (const a of allow.rows) {
    const row = ledgerRows[a.row - 1];
    if (!row || String(row.cue_file) !== a.take) faults.push(`the allow list sets ${a.take} at row ${a.row} of the ledger, which holds ${row ? JSON.stringify(String(row.cue_file)) : 'no such row'}`);
  }
  return faults;
}

// ---------------------------------------------------------------------------------------------------------------
// The stamp.
// ---------------------------------------------------------------------------------------------------------------

/** The entry of one placed take. The status is the constant; nothing passes one in. */
const stampEntry = ({ take, cue, row, mended, sourceSha256, shipSha256 }) => ({
  take, cue, row, status: STAMP.status, fix: mended ? STAMP.mended : STAMP.unfixed, file: `${take}.wav`, sourceSha256, shipSha256,
});

/** The text of the stamp: the same placing gives the same bytes. No date and no path of a machine. */
export const stampText = (stamp) => `${JSON.stringify(stamp, null, 2)}\n`;

/**
 * Every word a value holds, however deep: for the search of a word that is never stamped. The reason a take was
 * NOT placed (`why`) is no stamp on a take and is not searched: it names the machine check that failed.
 */
function wordsOf(value, out = [], key = '') {
  if (Array.isArray(value)) value.forEach((v) => wordsOf(v, out, key));
  else if (typeof value === 'object' && value !== null) for (const [k, v] of Object.entries(value)) { out.push(k); wordsOf(v, out, k); }
  else if (key !== 'why') out.push(String(value));
  return out;
}

/** A word that is never stamped, where a value holds one; else null. Sums of hex digits hold no word. */
export function neverStampedIn(value) {
  for (const text of wordsOf(value)) {
    if (SUM.test(text) || HEAD.test(text)) continue;
    const hit = NEVER_STAMPED.find((w) => new RegExp(`\\b${w}\\b`, 'i').test(text));
    if (hit) return hit;
  }
  return null;
}

/**
 * What is wrong with a stamp against the allow list. A stamp passes only where every take it places is on the
 * list at its row with its sum, is a placeholder, says whether it is unfixed in the words of STAMP, and where no
 * word of NEVER_STAMPED stands anywhere in it. An empty list is a pass.
 */
export function stampFaults(stamp, allow) {
  if (typeof stamp !== 'object' || stamp === null || !Array.isArray(stamp.placed)) return ['the stamp is not an object with a list `placed`'];
  const faults = [];
  const never = neverStampedIn(stamp);
  if (never) faults.push(`the stamp holds the word "${never}": nothing about sound is marked approved, passed or complete, and no stamp is final`);
  if (stamp.head !== allow.head) faults.push(`the stamp was made at the head ${JSON.stringify(stamp.head)} of the private sound repo, and the allow list names ${allow.head}`);
  const seen = new Set();
  stamp.placed.forEach((p, at) => {
    const where = `entry ${at} of the stamp`;
    if (typeof p !== 'object' || p === null) { faults.push(`${where} is not an object`); return; }
    const a = allow.rows.find((r) => r.take === p.take);
    if (!a) { faults.push(`${where}: the take ${JSON.stringify(p.take)} is not on the allow list`); return; }
    if (seen.has(p.take)) faults.push(`the stamp places ${p.take} twice`);
    seen.add(p.take);
    if (p.status !== STAMP.status) faults.push(`${where} (${p.take}): its status is ${JSON.stringify(p.status)}; a placed take is a "${STAMP.status}" and nothing else`);
    if (p.fix !== STAMP.unfixed && p.fix !== STAMP.mended) faults.push(`${where} (${p.take}): \`fix\` is "${STAMP.unfixed}" or "${STAMP.mended}"; got ${JSON.stringify(p.fix)}`);
    if (p.row !== a.row || p.cue !== a.cue) faults.push(`${where} (${p.take}): the allow list has it at row ${a.row}, cue ${a.cue}; the stamp says row ${JSON.stringify(p.row)}, cue ${JSON.stringify(p.cue)}`);
    if (p.sourceSha256 !== a.sha256) faults.push(`${where} (${p.take}): its sum as bought is not the allow list's: a hash off the list is never placed`);
    const shipWanted = p.fix === STAMP.mended ? a.shipSha256 : a.sha256;
    if (p.shipSha256 !== shipWanted) faults.push(`${where} (${p.take}): the sum of its file in ship is not the one the allow list gives a take that is ${p.fix === STAMP.mended ? 'mended at the head' : 'unfixed'}`);
    if (p.file !== `${p.take}.wav`) faults.push(`${where} (${p.take}): its file is \`${p.take}.wav\`; got ${JSON.stringify(p.file)}`);
  });
  return faults;
}

// ---------------------------------------------------------------------------------------------------------------
// The run.
// ---------------------------------------------------------------------------------------------------------------

/**
 * What else lies in ship: every entry that is neither the stamp nor the file of a take in `known`. Each is refused
 * by its name, never passed over in silence and never touched (the deputy's note n4184).
 */
export function strangersInShip(shipDir, known) {
  if (!existsSync(shipDir)) return [];
  const files = new Set([STAMP_FILE, ...[...known].map((take) => `${take}.wav`)]);
  return readdirSync(shipDir).filter((name) => !name.startsWith('.') && !files.has(name)).sort()
    .map((name) => ({ name, why: 'it is not the file of a take placed by the allow list: it goes in no pack, and it is left as it lies' }));
}

/** The head of a git tree, read from the tree itself: no network. Null where it cannot be read. */
export function headOfTree(dir) {
  const run = spawnSync('git', ['-C', dir, 'rev-parse', '--verify', 'HEAD'], { encoding: 'utf8' });
  const out = String(run.stdout ?? '').trim();
  return run.status === 0 && HEAD.test(out) ? out : null;
}

/** A take in one channel, with the machine checks of its cue: what the packer will run on its slice of the pack. */
function checkedInOne(bytes, take, config) {
  let sound;
  try { sound = readWav(bytes); } catch (e) { return { ok: false, why: `its file does not read: ${e.message}` }; }
  if (!(sound.frames > 0)) return { ok: false, why: 'its file holds no sample' };
  const one = foldToOne(sound);
  const res = checkSound({ sampleRate: sound.sampleRate, channels: [Float32Array.from(one, (x) => x / 32768)], frames: sound.frames, fullScale: 1 }, { type: take.type, seconds: take.seconds }, config);
  return res.passed ? { ok: true, why: '' } : { ok: false, why: `in one channel, as the world loads it, it fails the machine checks of its cue (${res.failed.join(', ')}): its cue stays silent` };
}

/**
 * One run of the placing. `allow` is the parsed allow list, `rows` the ledger's rows, `recordOf` gives a cue's
 * record; `sourceDir` and `shipDir` are the two folders of the private tree at `privateDir`; `headOf` reads its
 * head. With `write` false it is a dry run: every file is read and summed and nothing is written.
 *
 * Answers { ok: false, refusal } and has written nothing, or { ok: true, written, placed, notPlaced, refused, stamp, text }:
 * `placed` are the stamp's entries, each with `copied` (true where this run makes the copy); `notPlaced` are the
 * takes that stay silent, each with its row and the reason; `refused` is whatever else lies in ship, by name.
 */
// The lead, Dec 11, 2026, 1:24 PM MT, as the deputy's note n4201 brought it: "L01.1 stays off, its check as written,
// no mend now; onto the fault list of sound with the reason. A test pins 56 placed and 110 silent." The count is of
// the allow list whose text has this sum: 57 takes on it, one of which (L01.1) fails a check of its cue in one
// channel and is not placed, so 56; the sound list holds 166 cues, 56 of them then have a sound, so 110 stay silent.
// Both lines hold their own count to it BEFORE anything is written, and stop on another. Another list, another
// ruling: these numbers change only with the list's pin (tests/sound/allow-list.test.mjs), on the lead's word.
export const PLACEHOLDERS_RULED = Object.freeze({
  allowListSha256: 'ad0ab12f3b60c80531ed479d2911bb7c555821a7bd9b2daca712eb5e232cf579',
  placed: 56,
  silentCues: 110,
});

/** The ruling that holds for a list with this sum: `ruled` itself, or null where it is of another list. */
export const ruledFor = (ruled, allowSha256) => (ruled && ruled.allowListSha256 === allowSha256 ? ruled : null);

/** What a run's count has against the ruling: null where they agree or no ruling holds, else the words. */
export function ruledFault(ruled, { placed, silentCues }) {
  if (!ruled || (placed === ruled.placed && silentCues === ruled.silentCues)) return null;
  return `by this tree ${placed} takes would be placed and ${silentCues} cues would stay silent, and the count ruled for this allow list is ${ruled.placed} placed and ${ruled.silentCues} silent: nothing is placed or packed by another count`;
}

export function runPlace({ config, cues, rows, recordOf, allow, allowSha256, privateDir, sourceDir, shipDir, headOf = headOfTree, write = false, ruled = null }) {
  const no = (refusal) => ({ ok: false, refusal });
  const faults = allowFaults(allow, rows);
  if (faults.length > 0) return no(`the allow list is not one to place by: ${faults.join('; ')}`);
  if (!existsSync(privateDir)) return no(`the private sound repo is not at its path (${privateDir})`);
  const head = headOf(privateDir);
  if (head !== allow.head) return no(`the private sound repo on this machine stands at the head ${head ?? 'that cannot be read'}, and the allow list names ${allow.head}: nothing is placed from another tree`);

  const { takes } = takesToPack({ rows, cues, recordOf });
  const takeIds = new Set(takes.map((t) => t.id));
  const strangers = allow.rows.filter((a) => !takeIds.has(a.take));
  if (strangers.length > 0) return no(`the allow list names takes that the ledger and the records do not let into a pack: ${strangers.map((a) => a.take).join(', ')}`);

  const placed = [];
  const notPlaced = [];
  const copies = [];
  for (const take of takes) {
    const a = allow.rows.find((r) => r.take === take.id);
    const rowAt = rows.findIndex((r) => String(r.cue_file) === take.id) + 1;
    if (!a) { notPlaced.push({ take: take.id, cue: take.cue, row: rowAt, why: 'it is not on the allow list' }); continue; }
    const sourcePath = join(sourceDir, `${take.id}.wav`);
    const shipPath = join(shipDir, `${take.id}.wav`);
    if (!existsSync(sourcePath)) return no(`${take.id} has no file as it was bought (${sourcePath})`);
    const source = readFileSync(sourcePath);
    const sourceSum = sha256(source);
    if (sourceSum !== a.sha256) return no(`${take.id} as it lies in the private sound repo has the sum ${sourceSum}, which is not on the allow list for it: a hash off the list is never placed`);
    let bytes = source;
    let mended = false;
    let copied = true;
    if (existsSync(shipPath)) {
      const ship = readFileSync(shipPath);
      const shipSum = sha256(ship);
      copied = false;
      if (a.shipSha256 !== null) {
        if (shipSum !== a.shipSha256) return no(`the file of ${take.id} in ship has the sum ${shipSum}, which is not the sum the allow list holds for its mended copy: a hash off the list is never placed, and nothing is written over`);
        mended = true;
        bytes = ship;
      } else if (shipSum !== a.sha256) {
        return no(`a file of ${take.id} stands in ship that is not the take as it was bought and that the allow list does not know (${shipSum}): nothing is written over`);
      }
    } else if (a.shipSha256 !== null) {
      return no(`the allow list holds a mended copy of ${take.id} in ship, and no file stands there: the tree is not the one the list was made from`);
    }
    const checked = checkedInOne(bytes, take, config);
    if (!checked.ok) { notPlaced.push({ take: take.id, cue: take.cue, row: a.row, why: checked.why }); continue; }
    placed.push({ ...stampEntry({ take: take.id, cue: take.cue, row: a.row, mended, sourceSha256: sourceSum, shipSha256: mended ? a.shipSha256 : sourceSum }), copied });
    if (copied) copies.push({ from: sourcePath, to: shipPath, sum: sourceSum, take: take.id });
  }
  // The count against the ruling, before anything is written.
  const silentCues = cues.cues.map((c) => c.id).filter((id) => !placed.some((p) => p.cue === id));
  const off = ruledFault(ruled, { placed: placed.length, silentCues: silentCues.length });
  if (off) return no(off);

  const stamp = {
    what: 'The takes placed in ship as PLACEHOLDERS for the packer, each traced to its row of audio/LEDGER.csv and to its sum on the allow list. Nobody has heard them; none is a choice of anyone. A take that is "unfixed" is a copy, byte for byte, of the take as it was bought.',
    repo: allow.repo, head: allow.head, allowList: ALLOW_LIST_PATH, allowListSha256: allowSha256 ?? null,
    placed: placed.map(({ copied, ...entry }) => entry),
    notPlaced,
  };
  const wrong = stampFaults(stamp, allow);
  if (wrong.length > 0) return no(`the stamp would not pass its own reading: ${wrong.join('; ')}`);
  const text = stampText(stamp);
  const refused = strangersInShip(shipDir, placed.map((p) => p.take));
  const stampPath = join(shipDir, STAMP_FILE);
  if (existsSync(stampPath) && readFileSync(stampPath, 'utf8') !== text) return no(`a stamp stands in ship (${STAMP_FILE}) that is not the one this run makes: nothing is written over`);
  if (!write) return { ok: true, written: false, placed, notPlaced, refused, stamp, text, silentCues };

  mkdirSync(shipDir, { recursive: true });
  const done = [];
  // A run that stops here has made copies and no stamp: it says which, removes none, and a second run takes them up.
  const stopped = (what) => ({ ...no(`${what}. ${done.length} copies of this run stand in ship${done.length > 0 ? ` (${done.join(', ')})` : ''}; none was written over and no stamp was written`), partial: done.length > 0 });
  for (const c of copies) {
    // A copy, never a move, and never over a file: COPYFILE_EXCL fails where one stands.
    try { copyFileSync(c.from, c.to, constants.COPYFILE_EXCL); } catch (e) { return stopped(`the copy of ${c.take} into ship failed: ${e.message}`); }
    done.push(c.take);
    if (sha256(readFileSync(c.to)) !== c.sum) return stopped(`the copy of ${c.take} in ship is not the take byte for byte`);
    if (sha256(readFileSync(c.from)) !== c.sum) return stopped(`the take ${c.take} as it was bought changed while it was copied`);
  }
  if (!existsSync(stampPath)) writeFileSync(stampPath, text, { flag: 'wx' });
  return { ok: true, written: true, placed, notPlaced, refused, stamp, text, silentCues };
}

/**
 * The placing as it stands in ship, for the packer. Answers { none: true } where no stamp stands (nothing was read),
 * { ok: false, refusal } where the stamp or a file under it is not what the allow list lets through, or
 * { ok: true, placed: Map(take -> entry), notPlaced }.
 */
export function readPlacing({ shipDir, allow, allowSha256 = null }) {
  const path = join(shipDir, STAMP_FILE);
  if (!existsSync(path)) return { none: true, ok: false, refusal: `nothing is placed: no stamp stands in ship (${STAMP_FILE})` };
  if (allow.faults.length > 0) return { ok: false, refusal: `the allow list is not one to pack by: ${allow.faults.join('; ')}` };
  let stamp;
  try { stamp = JSON.parse(readFileSync(path, 'utf8')); } catch (e) { return { ok: false, refusal: `the stamp in ship does not read: ${e.message}` }; }
  const faults = stampFaults(stamp, allow);
  if (faults.length > 0) return { ok: false, refusal: `the stamp in ship is not one to pack by: ${faults.join('; ')}` };
  if (allowSha256 !== null && stamp.allowListSha256 !== allowSha256) return { ok: false, refusal: 'the stamp in ship was made by another allow list than the one this repo holds' };
  const placed = new Map();
  for (const p of stamp.placed) {
    const file = join(shipDir, p.file);
    if (!existsSync(file)) return { ok: false, refusal: `the stamp places ${p.take}, and no file of it stands in ship` };
    const sum = sha256(readFileSync(file));
    if (sum !== p.shipSha256) return { ok: false, refusal: `the file of ${p.take} in ship has the sum ${sum}, not the one it was stamped with: it changed after the placing` };
    placed.set(p.take, p);
  }
  return { ok: true, placed, notPlaced: Array.isArray(stamp.notPlaced) ? stamp.notPlaced : [], refused: strangersInShip(shipDir, placed.keys()), stamp };
}
