// The place line and the pack line of `npm run sound` (`--place`, `--pack`), in a file of their own.
//
// The lead, Dec 11, 2026, 11:52 AM MT, as the deputy's note n4180 brought it: "A test asserts the placing code makes
// no network call." The lead, 12:35 PM MT, as note n4191 brought it: "no fetch path at all." So this file and every
// file it loads hold no fetch, behind a switch or otherwise, name no module that opens an address, and start three
// programs and no more: git, with three words that ask of the tree on this machine (lib/onmain.mjs, lib/place.mjs),
// and ffmpeg and ffprobe on files (lib/pack.mjs, lib/wav.mjs). It does not load `sound.mjs`, which holds the paths
// that buy and mend and their fetches, nor `lib/code.mjs`, whose question fetches first, nor `lib/service.mjs`.
// `sound.mjs` loads this file and hands `--place` and `--pack` to it. tests/sound/no-network.test.mjs reads every
// file this one loads and runs both lines where no network is.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { fileLedger } from './lib/ledger.mjs';
import { recordPath } from './lib/records.mjs';
import { codeAsFetched, fileAsFetched } from './lib/onmain.mjs';
import { MB, PLACING_HOLD, runPack, takesToPack } from './lib/pack.mjs';
import { ALLOW_LIST_PATH, PLACEHOLDERS_RULED, STAMP_FILE, parseAllowList, readPlacing, ruledFor, runPlace } from './lib/place.mjs';

export const LEDGER_PATH = 'audio/LEDGER.csv';

// The question of the placing and of the packing (lib/onmain.mjs): the code and the allow list against the build's
// own branch as this machine last fetched it. It holds no fetch and starts none: these two lines open no address
// (the deputy's notes n4182 and n4189 of Dec 11, 2026).
export function placingOnMain(config) {
  const code = codeAsFetched({ root: rootPath(), branch: config.repo.branch });
  return code.ok ? fileAsFetched({ root: rootPath(), branch: config.repo.branch, path: ALLOW_LIST_PATH }) : code;
}

// The allow list of this repo, read: its text's sum and what it holds. Null where the file is not there.
function allowListOf(ports) {
  const text = ports.allowText !== undefined ? ports.allowText : (existsSync(rootPath(ALLOW_LIST_PATH)) ? readFileSync(rootPath(ALLOW_LIST_PATH), 'utf8') : null);
  return text === null ? null : { allow: parseAllowList(text), allowSha256: createHash('sha256').update(text).digest('hex') };
}

// The count ruled for the allow list of this repo (lib/place.mjs, PLACEHOLDERS_RULED): it holds where the list read
// is the list it was ruled for. `ports.ruled` is for the tests, whose lists are their own.
const ruledOf = (ports, list) => ruledFor(ports.ruled === undefined ? PLACEHOLDERS_RULED : ports.ruled, list.allowSha256);

// `--place`: placeholders into ship (lib/place.mjs). `ports` are for the tests and for a rehearsal in a scratch
// folder: where the ledger's rows, a cue's record, the allow list's text and the private tree come from.
export function placeCommand(flags, config, cues, ports = {}) {
  const say = ports.say ?? ((line) => console.log(line));
  const rows = ports.rows ?? fileLedger(rootPath(LEDGER_PATH)).read();
  const recordOf = ports.recordOf ?? ((id) => (existsSync(rootPath(recordPath(id))) ? readFileSync(rootPath(recordPath(id)), 'utf8') : null));
  const src = config.elevenlabs.sourceRepo;
  const privateDir = ports.privateDir ?? rootPath(src.path);
  const write = flags.write === true;
  say('npm run sound -- --place: no call is made, no credit is spent and no address is opened. It copies: it moves nothing and writes over nothing.');
  const list = allowListOf(ports);
  if (!list) { say(`STOPPED: the allow list is not there (${ALLOW_LIST_PATH}): no piece is placed without it`); say('Nothing was written.'); return { exitCode: 2 }; }
  say(`The allow list (${ALLOW_LIST_PATH}, SHA-256 ${list.allowSha256}): ${list.allow.rows.length} takes, at the head ${list.allow.head} of ${list.allow.repo}.`);
  if (write) {
    const code = ports.code ?? placingOnMain(config);
    if (!code.ok) { say(`STOPPED: ${code.why}`); say('Nothing was written.'); return { exitCode: 2 }; }
  }
  const res = runPlace({
    config, cues, rows, recordOf, write, allow: list.allow, allowSha256: list.allowSha256, privateDir, ruled: ruledOf(ports, list),
    sourceDir: `${privateDir}/${src.folders.source}`, shipDir: `${privateDir}/${src.folders.ship}`, ...(ports.headOf ? { headOf: ports.headOf } : {}),
  });
  if (!res.ok) { say(`STOPPED: ${res.refusal}`); if (!res.partial) say('Nothing was written.'); return { exitCode: 1, res }; }
  for (const p of res.placed) say(`PLACEHOLDER: row ${p.row}, ${p.take}, ${p.fix}, SHA-256 in ship ${p.shipSha256}: ${p.copied ? (write ? 'copied into ship' : 'would be copied into ship') : 'stands in ship, left as it is'}`);
  for (const n of res.notPlaced) say(`SILENT: row ${n.row}, ${n.take}: ${n.why}`);
  for (const r of res.refused) say(`REFUSED: ${src.folders.ship}/${r.name}: ${r.why}`);
  say(`${res.placed.length} takes ${write ? 'are' : 'would be'} placed as placeholders, ${res.placed.filter((p) => p.copied).length} of them by a copy of this run; ${res.notPlaced.length} stay silent; ${res.refused.length} other entries of ship refused by name.`);
  say(res.written ? `The stamp is written: ${src.folders.ship}/${STAMP_FILE}. Nothing is in the public repo and nothing was pushed.` : 'A dry run: every file was read and summed and nothing was written. Add --write to copy and to stamp.');
  return { exitCode: 0, res };
}

// `--pack`: the packs the world loads and their index (lib/pack.mjs). What may go in a pack is read from the
// ledger and the records of this repo; while the hold on placing stands the command stops there. `ports` are
// for the tests: where the ledger's rows and a cue's record come from, where the lines go, and the hold.
export function packCommand(flags, config, cues, ports = {}) {
  const say = ports.say ?? ((line) => console.log(line));
  const hold = ports.hold === undefined ? PLACING_HOLD : ports.hold;
  const rows = ports.rows ?? fileLedger(rootPath(LEDGER_PATH)).read();
  const recordOf = ports.recordOf ?? ((id) => (existsSync(rootPath(recordPath(id))) ? readFileSync(rootPath(recordPath(id)), 'utf8') : null));
  const src = config.elevenlabs.sourceRepo;
  const privateDir = ports.privateDir ?? rootPath(src.path);
  const write = flags.write === true;
  say('npm run sound -- --pack: no call is made and no credit is spent.');
  const { takes, leftOut } = takesToPack({ rows, cues, recordOf });
  say(`By the ledger and the records of this repo: ${takes.length} takes may go in a pack${takes.length > 0 ? `: ${takes.map((t) => t.id).join(', ')}` : ''}.`);
  say(`Left out: ${leftOut.length}.`);
  for (const o of leftOut) say(`  ${o.name}: ${o.why}`);
  // The one way past the hold: `--placeholders`, which packs what `--place` stamped by the allow list and no more.
  const placeholders = flags.placeholders === true;
  if (hold && !placeholders) {
    say(`HELD: ${hold}`);
    say('No file of the private sound repo was read and nothing was written.');
    return { exitCode: write ? 2 : 0, held: true, takes, leftOut };
  }
  if (write) {
    const code = ports.code ?? (placeholders ? placingOnMain(config) : codeAsFetched({ root: rootPath(), branch: config.repo.branch }));
    if (!code.ok) { say(`STOPPED: ${code.why}`); say('Nothing was written.'); return { exitCode: 2, held: false, takes, leftOut }; }
  }
  // `--weigh`: a dry run that encodes in a scratch folder and says the bytes; it keeps nothing, so it has no --write.
  const weigh = flags.weigh === true;
  if (weigh && write) { say('STOPPED: --weigh keeps nothing and --write keeps: one or the other'); say('Nothing was written.'); return { exitCode: 2, held: false, takes, leftOut }; }
  const shipDir = `${privateDir}/${src.folders.ship}`;
  let placing = null;
  let ruled = null;
  if (placeholders) {
    const list = allowListOf(ports);
    if (!list) { say(`STOPPED: the allow list is not there (${ALLOW_LIST_PATH}): no placeholder is packed without it`); say('Nothing was written.'); return { exitCode: 2, held: false, takes, leftOut }; }
    ruled = ruledOf(ports, list);
    let read = readPlacing({ shipDir, allow: list.allow, allowSha256: list.allowSha256 });
    if (read.none && weigh) {
      // Nothing is placed yet: weigh what the place line would place, by its own dry run. A take it would copy is
      // read where it was bought; nothing is copied and no stamp is written.
      const sourceDir = `${privateDir}/${src.folders.source}`;
      const dry = runPlace({
        config, cues, rows, recordOf, write: false, allow: list.allow, allowSha256: list.allowSha256, privateDir, ruled,
        sourceDir, shipDir, ...(ports.headOf ? { headOf: ports.headOf } : {}),
      });
      if (!dry.ok) { say(`STOPPED: ${dry.refusal}`); say('Nothing was written.'); return { exitCode: 1, held: false, takes, leftOut }; }
      say(`NOT PLACED YET: no stamp stands in ship. Weighed as --place would place: ${dry.placed.length} takes, ${dry.placed.filter((p) => p.copied).length} of them read where they were bought.`);
      read = {
        ok: true, placed: new Map(dry.placed.map(({ copied, ...entry }) => [entry.take, entry])), notPlaced: dry.notPlaced, refused: dry.refused,
        stamp: { repo: list.allow.repo, head: list.allow.head },
        from: new Map(dry.placed.filter((p) => p.copied).map((p) => [p.take, `${sourceDir}/${p.take}.wav`])),
      };
    }
    if (!read.ok) { say(`STOPPED: ${read.refusal}`); say('Nothing was written.'); return { exitCode: 1, held: false, takes, leftOut }; }
    placing = { placed: read.placed, notPlaced: read.notPlaced, repo: read.stamp.repo, head: read.stamp.head, allowList: ALLOW_LIST_PATH, allowListSha256: list.allowSha256, ...(read.from ? { from: read.from } : {}) };
    say(`PLACEHOLDERS: ${read.placed.size} takes stand in ship with the stamp of a placeholder, each with the sum the allow list holds for it (${ALLOW_LIST_PATH}, SHA-256 ${list.allowSha256}). Nobody has heard them.`);
    for (const r of read.refused) say(`REFUSED: ${src.folders.ship}/${r.name}: ${r.why}`);
  }
  const res = runPack({
    config, cues, rows, recordOf, write, placing, weigh, ruled,
    shipDir, packsDir: `${privateDir}/${src.folders.packs}`, indexPath: ports.indexPath ?? rootPath(src.packIndex),
  });
  if (!res.ok) { say(`STOPPED: ${res.refusal}`); say('Nothing was written.'); return { exitCode: 1, held: false, takes, leftOut, res }; }
  for (const s of res.silent) say(`SILENT: row ${s.row}, ${s.take}: ${s.why}`);
  for (const p of res.plan) say(`${p.file}: ${p.sounds.length} sounds, ${p.frames} frames at ${res.sampleRate} Hz in one channel, at most ${(p.upperBytes / MB).toFixed(2)} MB of ${config.repo.hostedFileMaxMb}: ${p.sounds.map((s) => s.id).join(', ')}`);
  if (placing) say(`${res.plan.reduce((t, p) => t + p.sounds.length, 0)} sounds in ${res.plan.length} ${res.plan.length === 1 ? 'pack' : 'packs'}; ${res.silentCues.length} cues of the sound list stay silent.`);
  if (res.written) {
    for (const p of res.index.packs) say(`kept: ${src.folders.packs}/${p.file}, ${p.bytes} bytes, SHA-256 ${p.sha256}`);
    say(`The index is written: ${src.packIndex}.`);
  } else if (res.weighed) {
    for (const p of res.index.packs) say(`weighed: ${p.file}, ${p.bytes} bytes, SHA-256 ${p.sha256}, ${p.sounds.length} sounds`);
    say(`In all: ${res.index.packs.length} ${res.index.packs.length === 1 ? 'pack' : 'packs'}, ${res.index.packs.reduce((t, p) => t + p.bytes, 0)} bytes.`);
    say('A dry run that weighs: the packs were encoded and proven in a scratch folder that went with the run. Nothing was kept: no pack, no index, no copy, no stamp.');
  } else {
    say('A dry run: nothing was encoded and nothing was written. Add --write to keep the packs and the index.');
  }
  return { exitCode: 0, held: false, takes, leftOut, res };
}
