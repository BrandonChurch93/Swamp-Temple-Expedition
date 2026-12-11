// `npm run sound`: the one command that buys sound (kit/05-ARCHITECTURE.md, The helper commands;
// kit/12-SOUND.md, 4 to 6). With no flag it is a dry run: it makes no call and prints every call
// it would make. It buys only where `--buy` names a kind of call, and only that kind.
//
//   npm run sound                              the dry run of all of row 1, and the list's sums
//   npm run sound -- --dry-run price|model|bracket|list|all
//   npm run sound -- --prompts                 writes the records of the prompts, at no cost
//   npm run sound -- --format                  the format the world loads, by measurement, at no cost
//   npm run sound -- --account                 the two free reads: plan active, models listed
//   npm run sound -- --check <file> --type shot|loop [--seconds n] [--clip]   --clip: a clip of the bracket test
//   npm run sound -- --buy price|model|bracket a paid run; started through the credentials wrapper
//   npm run sound -- --fix <take> --do up|down|trim|join[,...]   the free fixes: no call, no credit
//        [--from s] [--to s]      the cut of a trim, in seconds of the take
//        [--crossfade s]          the fade of a join; [--with <take>] a second take joined into one bed
//        [--try]                  a trial: nothing is written
//   npm run sound -- --cause <take> --words "<one line>" [--try]
//                                 writes the cause of a failed check on the take's record: no call, no credit
//   npm run sound -- --pack [--write]          the packs the world loads and their index: no call, no credit.
//                                 Dry unless --write. While lib/pack.mjs holds PLACING_HOLD it lists, from the
//                                 ledger and the records of this repo alone, which takes may go in a pack, and
//                                 stops: no file of the private sound repo is read and nothing is written
//   npm run sound -- --place [--write]         PLACEHOLDERS (lib/place.mjs): copies into ship the takes whose sums
//                                 are on audio/ALLOW-LIST.csv, from a private tree at the head the list names, and
//                                 stamps each a placeholder. It moves nothing and writes over nothing. Dry unless
//                                 --write. No call, no credit, no address opened: it does not fetch
//   npm run sound -- --pack --placeholders [--write]   the one way past PLACING_HOLD: packs what --place stamped,
//                                 each file only with the sum it was stamped with; the other cues stay silent
//                                 and are listed. No call, no credit, no address opened: it does not fetch
//
// A paid run is refused while a refusal of the kit stands. The test list is bought by the manager's
// mail of Dec 3, 2026, 1:19 PM MT, as row 1 has it and no wider (FACTS.testListRelease in
// lib/plan.mjs): one take of file 1 of each cue of elevenlabs.soundTest.cues, on
// elevenlabs.soundModel. No path buys a remake or a second take. A paid run and a fix are both refused while
// the code under pipeline/sound/ is not the code on the build's own branch (addendum 005, rule 26).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { readConfig, readFlags, rootPath, mountainTime } from '../../tools/lib/config.mjs';
import { FACTS, bracketCalls, cueOf, limitFor, listTotals, modelTestCalls, notBoughtCues, readCues, rowOfCall, testListCalls, testListFault } from './lib/plan.mjs';
import { OUTCOME, fileLedger, ledgerFaults, runningTotal } from './lib/ledger.mjs';
import { readPrompts, promptText } from './lib/prompts.mjs';
import { buy, dryRun } from './lib/buy.mjs';
import { writeTake } from './lib/wav.mjs';
import { checkFile } from './lib/checks.mjs';
import { addAssetsRow, addTake, promptRecord, recordPath, takeSection, writePromptRecord } from './lib/records.mjs';
import { liveService, handleGiven, NO_HANDLE } from './lib/service.mjs';
import { createHash } from 'node:crypto';
import { codeOnBranch } from './lib/code.mjs';
import { codeAsFetched, fileAsFetched } from './lib/onmain.mjs';
import { MB, PLACING_HOLD, runPack, takesToPack } from './lib/pack.mjs';
import { ALLOW_LIST_PATH, STAMP_FILE, parseAllowList, readPlacing, runPlace } from './lib/place.mjs';

export const LEDGER_PATH = 'audio/LEDGER.csv';
export const FORMAT_RECORD = 'audio/records/FORMAT.md';
const KINDS = ['price', 'model', 'bracket', 'list'];

// The calls of one kind, in the order they are bought.
export function callsOf(kind, config, cues, prompts) {
  const promptOf = (id, n) => promptText(prompts, config, id, n);
  if (kind === 'price') return modelTestCalls(config, cues, promptOf).filter((c) => c.kind === 'price');
  if (kind === 'model') return modelTestCalls(config, cues, promptOf);
  if (kind === 'bracket') return bracketCalls(config, cues);
  if (kind === 'list') return testListCalls(config, cues, promptOf);
  if (kind === 'all') return [...modelTestCalls(config, cues, promptOf), ...bracketCalls(config, cues), ...testListCalls(config, cues, promptOf)];
  throw new Error(`no kind of call is named "${kind}": the kinds are ${KINDS.join(', ')}`);
}

// The value of the "Opener hold" line under Status in kit/PROGRESS.md.
export function openerHoldOf(progressText) {
  const status = progressText.slice(progressText.indexOf('\n## Status'));
  const part = status.slice(0, status.indexOf('\n## ', 1) > 0 ? status.indexOf('\n## ', 1) : undefined);
  const m = /^- Opener hold:\s*(.*)$/m.exec(part);
  return m ? m[1].trim() : 'no such line';
}

function git(cwd, args) {
  const run = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { ok: run.status === 0, out: String(run.stdout).trim(), err: String(run.stderr).trim() };
}

// The newest push to the private sound repo has gone through: nothing unsaved, nothing unpushed.
function privatePushed(config) {
  const dir = rootPath(config.elevenlabs.sourceRepo.path);
  if (!existsSync(`${dir}/.git`)) return { ok: false, why: 'the private sound repo is not cloned at its path' };
  if (!git(dir, ['fetch', 'origin']).ok) return { ok: false, why: 'the fetch of the private sound repo failed' };
  const dirty = git(dir, ['status', '--porcelain']).out;
  if (dirty) return { ok: false, why: 'the private sound repo holds files that are not committed' };
  const head = git(dir, ['rev-parse', 'HEAD']).out;
  const up = git(dir, ['rev-parse', '@{u}']);
  if (!up.ok) return { ok: false, why: 'the private sound repo has no branch it pushes to' };
  if (git(dir, ['merge-base', '--is-ancestor', head, up.out]).ok) return { ok: true, why: '' };
  return { ok: false, why: 'the private sound repo holds commits that are not pushed' };
}

// Commits as the build's own commits are made: the author and the Co-authored-by line of the
// newest commit on the build's own branch (repo.branch) that carries one.
function commitAs(cwd, message, config) {
  const ref = `origin/${config.repo.branch}`;
  const log = git(rootPath(), ['log', '-30', '--format=%H%x00%an%x00%ae%x00%B%x01', ref]);
  if (!log.ok) return { ok: false, err: `the commits of ${ref} cannot be read` };
  for (const entry of log.out.split('\x01')) {
    const [, name, mail, body] = entry.trim().split('\x00');
    const trailer = String(body || '').split('\n').filter((l) => l.startsWith('Co-authored-by:')).pop();
    if (name && mail && trailer) return git(cwd, ['-c', `user.name=${name}`, '-c', `user.email=${mail}`, 'commit', '-m', `${message}\n\n${trailer}`]);
  }
  return { ok: false, err: `no commit of ${ref} carries a Co-authored-by line to copy` };
}

export function livePorts(config) {
  const service = liveService(config);
  const ledger = fileLedger(rootPath(LEDGER_PATH));
  const src = config.elevenlabs.sourceRepo;
  const privateDir = rootPath(src.path);
  let publicFails = 0;
  return {
    ledger,
    now: () => mountainTime(new Date()),
    say: (line) => console.log(line),
    openerHold: () => openerHoldOf(readFileSync(rootPath('kit', 'PROGRESS.md'), 'utf8')),
    codeOnMain: () => codeOnMain(config),
    privatePushed: () => privatePushed(config),
    account: () => service.account(),
    call: (call, format) => service.call(call, format),
    write: (call, bytes, format) => writeTake({ bytes, api: call.api, format, basePath: `${privateDir}/${src.folders.source}/${call.take}` }),
    check: (path, call) => checkFile(path, rowOfCall(call), config),
    record: ({ call, file, checks, format, charged, total, time, status }) => {
      const privatePath = file.path.slice(privateDir.length + 1);
      addTake(rootPath(recordPath(call.id)), takeSection({ call, file, checks, format, charged, total, time, config, privatePath, status }));
      const assets = rootPath('ASSETS.md');
      const row = `- Kept sound (${call.kind === 'bracket' ? 'the bracket test' : call.kind === 'list' ? 'the test list' : 'the model test'}): \`${call.take}\`, made with \`${call.model}\`, ${time}. Its record: \`${recordPath(call.id)}\`. The file is in the private sound repo and not in this one.`;
      writeFileSync(assets, addAssetsRow(readFileSync(assets, 'utf8'), row));
    },
    // After each cue: the kept file to the private sound repo, then the ledger row, the record and
    // the row of ASSETS.md to this repo, each committed and pushed before the next cue is started.
    afterCue: ({ call, file }) => {
      const what = file ? `kept ${call.take}` : `a call for ${call.take} that kept no file`;
      if (file) {
        git(privateDir, ['add', '-A']);
        const c = commitAs(privateDir, `Sound: ${call.take} as bought`, config);
        if (!c.ok) return { ok: false, why: `the commit in the private sound repo failed: ${c.err.split('\n').pop()}` };
        git(privateDir, ['fetch', 'origin']);
        const m = git(privateDir, ['merge', '--no-edit', '@{u}']);
        if (!m.ok) return { ok: false, why: 'the merge in the private sound repo failed' };
        const p = git(privateDir, ['push', 'origin', 'HEAD']);
        if (!p.ok) return { ok: false, why: `the push to the private sound repo failed: ${p.err.split('\n').pop()}` };
      }
      const branch = git(rootPath(), ['rev-parse', '--abbrev-ref', 'HEAD']).out;
      git(rootPath(), ['add', '--', LEDGER_PATH, recordPath(call.id), 'ASSETS.md']);
      const staged = git(rootPath(), ['diff', '--cached', '--name-only']).out.split('\n').filter(Boolean);
      const allowed = new Set([LEDGER_PATH, recordPath(call.id), 'ASSETS.md']);
      if (staged.some((f) => !allowed.has(f))) return { ok: false, why: `files are staged that are no part of this cue: ${staged.filter((f) => !allowed.has(f)).join(', ')}` };
      console.log(`staged for this cue: ${staged.join(', ') || 'nothing'}`);
      if (staged.length) {
        const c = commitAs(rootPath(), `Sound: the ledger row and the record of ${what}`, config);
        if (!c.ok) return { ok: false, why: `the commit in this repo failed: ${c.err.split('\n').pop()}` };
      }
      const p = git(rootPath(), ['push', 'origin', `HEAD:refs/heads/${branch}`]);
      if (!p.ok) {
        publicFails += 1;
        console.log(`the push of ${branch} failed (${p.err.split('\n').pop()}); it is tried again at the next commit (addendum 001, Part B, rule 5)`);
        if (publicFails >= 2) return { ok: false, why: 'pushing this repo failed twice in a row (addendum 001, Part B, rule 3)' };
      } else publicFails = 0;
      return { ok: true, why: '' };
    },
  };
}

// The sound code on this machine is the code on the build's own branch (addendum 005, rule 26: a
// paid call is made, and a kept file is mended, only from code that is on `main` and has a test).
function codeOnMain(config) {
  return codeOnBranch({ root: rootPath(), branch: config.repo.branch });
}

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
    config, cues, rows, recordOf, write, allow: list.allow, allowSha256: list.allowSha256, privateDir,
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

// After a fix: the mended file to the private sound repo, then the take's record to this repo, each
// committed and pushed. Nothing else is staged in either.
function afterFix({ take, kept, shipPath, record, steps, config }) {
  const privateDir = rootPath(config.elevenlabs.sourceRepo.path);
  if (kept) {
    git(privateDir, ['add', '--', shipPath.slice(privateDir.length + 1)]);
    const c = commitAs(privateDir, `Sound: ${take} mended at no cost (${steps.join(', ')})`, config);
    if (!c.ok) return { ok: false, why: `the commit in the private sound repo failed: ${c.err.split('\n').pop()}` };
    git(privateDir, ['fetch', 'origin']);
    if (!git(privateDir, ['merge', '--no-edit', '@{u}']).ok) return { ok: false, why: 'the merge in the private sound repo failed' };
    const p = git(privateDir, ['push', 'origin', 'HEAD']);
    if (!p.ok) return { ok: false, why: `the push to the private sound repo failed: ${p.err.split('\n').pop()}` };
  }
  const branch = git(rootPath(), ['rev-parse', '--abbrev-ref', 'HEAD']).out;
  git(rootPath(), ['add', '--', record]);
  const staged = git(rootPath(), ['diff', '--cached', '--name-only']).out.split('\n').filter(Boolean);
  if (staged.some((f) => f !== record)) return { ok: false, why: `files are staged that are no part of this fix: ${staged.filter((f) => f !== record).join(', ')}` };
  console.log(`staged for this fix: ${staged.join(', ') || 'nothing'}`);
  if (staged.length) {
    const c = commitAs(rootPath(), `Sound: the record of the free fix of ${take} (${steps.join(', ')})`, config);
    if (!c.ok) return { ok: false, why: `the commit in this repo failed: ${c.err.split('\n').pop()}` };
  }
  const p = git(rootPath(), ['push', 'origin', `HEAD:refs/heads/${branch}`]);
  return p.ok ? { ok: true, why: '' } : { ok: false, why: `the push of ${branch} failed (${p.err.split('\n').pop()}); the commit stands and is pushed with the next (addendum 001, Part B)` };
}

// The free fixes on one kept take (kit/12-SOUND.md, 4 and 6; addendum 005, rules 26, 30, 31 and 39).
// No call is made and no credential is asked for.
async function fixCommand(flags, config, cues, prompts) {
  const { runFix, rowOfTake, sourceOf, FIXES } = await import('./lib/fix.mjs');
  const stop = (why) => { console.log('no call was made; nothing was charged'); console.log(`STOPPED: ${why}`); process.exitCode = 2; };
  const text = (v) => (typeof v === 'string' ? v : undefined);
  const take = text(flags.fix);
  const steps = String(text(flags.do) ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!take || steps.length === 0) return stop(`a fix names a take and what is done: --fix <take> --do ${FIXES.join('|')}`);
  const trial = flags.try === true;
  const calls = callsOf('all', config, cues, prompts);
  const row = rowOfTake(take, calls, cues);
  if (!row) return stop(`no take is named ${take} in the plans or in the sound list`);
  const withTake = text(flags.with) ?? null;
  const withRow = withTake ? rowOfTake(withTake, calls, cues) : null;
  if (withTake && !withRow) return stop(`no take is named ${withTake} in the plans or in the sound list`);
  if (!trial) {
    const code = codeOnMain(config);
    if (!code.ok) return stop(code.why);
    const pushed = privatePushed(config);
    if (!pushed.ok) return stop(pushed.why);
  }
  const src = config.elevenlabs.sourceRepo;
  const privateDir = rootPath(src.path);
  const sourceDir = `${privateDir}/${src.folders.source}`;
  const shipName = withTake ? `${take}+${withTake.split('/').pop()}` : take;
  const res = runFix({
    take, steps, row, config, write: !trial, time: mountainTime(new Date()),
    options: { from: text(flags.from), to: text(flags.to), crossfade: text(flags.crossfade), withTake, withRow },
    paths: {
      source: sourceOf(sourceDir, take, config), withSource: withTake ? sourceOf(sourceDir, withTake, config) : null,
      ship: `${privateDir}/${src.folders.ship}/${shipName}.wav`, record: rootPath(recordPath(row.id)), privateRoot: privateDir,
    },
  });
  if (!res.ok) return stop(res.refusal);
  console.log(res.section);
  console.log(`no call was made; nothing was charged. ${trial ? 'A trial: nothing was written.' : res.kept ? `The mended file is kept; the file as bought is as it came. Record: ${recordPath(row.id)}` : `The mended sound failed its checks and is not kept. Record: ${recordPath(row.id)}`}`);
  if (!trial) {
    const after = afterFix({ take, kept: res.kept, shipPath: res.shipPath, record: recordPath(row.id), steps, config });
    if (!after.ok) return stop(after.why);
  }
  if (!res.kept) process.exitCode = 1;
  return undefined;
}

// After a cause is written: the take's record to this repo, in a commit of its own, pushed.
function afterCause({ take, record, config }) {
  const before = git(rootPath(), ['diff', '--cached', '--name-only']).out.split('\n').filter(Boolean);
  if (before.some((f) => f !== record)) return { ok: false, why: `files are staged that are no part of this cause: ${before.filter((f) => f !== record).join(', ')}` };
  git(rootPath(), ['add', '--', record]);
  const staged = git(rootPath(), ['diff', '--cached', '--name-only']).out.split('\n').filter(Boolean);
  console.log(`staged for this cause: ${staged.join(', ') || 'nothing'}`);
  if (staged.length !== 1 || staged[0] !== record) return { ok: false, why: 'the record of the take is not what is staged' };
  const c = commitAs(rootPath(), `Sound: the cause of the failed check of ${take}, on its record`, config);
  if (!c.ok) return { ok: false, why: `the commit in this repo failed: ${c.err.split('\n').pop()}` };
  const branch = git(rootPath(), ['rev-parse', '--abbrev-ref', 'HEAD']).out;
  const p = git(rootPath(), ['push', 'origin', `HEAD:refs/heads/${branch}`]);
  return p.ok ? { ok: true, why: '' } : { ok: false, why: `the push of ${branch} failed (${p.err.split('\n').pop()}); the commit stands and is pushed with the next (addendum 001, Part B)` };
}

// The cause of a failed machine check, written on the take's record (addendum 005, rule 39).
// No call is made and no credential is asked for.
async function causeCommand(flags, config, cues, prompts) {
  const { writeCause } = await import('./lib/cause.mjs');
  const { rowOfTake } = await import('./lib/fix.mjs');
  const stop = (why) => { console.log('no call was made; nothing was charged'); console.log(`STOPPED: ${why}`); process.exitCode = 2; };
  const take = typeof flags.cause === 'string' ? flags.cause : undefined;
  const words = typeof flags.words === 'string' ? flags.words : undefined;
  if (!take || words === undefined) return stop('a cause names a take and its words: --cause <take> --words "<the cause, in one line>"');
  const row = rowOfTake(take, callsOf('all', config, cues, prompts), cues);
  if (!row) return stop(`no take is named ${take} in the plans or in the sound list`);
  const record = recordPath(row.id);
  const res = writeCause({
    record, take, words, time: mountainTime(new Date()), tryOnly: flags.try === true,
    ports: {
      exists: (r) => existsSync(rootPath(r)),
      read: (r) => readFileSync(rootPath(r), 'utf8'),
      write: (r, text) => writeFileSync(rootPath(r), text),
      staged: () => git(rootPath(), ['diff', '--cached', '--name-only']).out.split('\n').filter(Boolean),
      commitAndPush: () => afterCause({ take, record, config }),
    },
  });
  if (res.line) { console.log(`${record}, in the part of ${take}:`); console.log(res.line); }
  if (res.written) console.log('The cause is written on the record.');
  if (!res.ok) return stop(res.refusal);
  console.log(`no call was made; nothing was charged. ${res.written ? 'The cause is written, committed and pushed.' : 'A trial: nothing was written.'}`);
  return undefined;
}

// The sound test by part: what the plan holds, what the ledger says was charged for its kept takes,
// and what a run started now would still add at the planned credits. All counted here, by code.
export function partLines(calls, rows) {
  const parts = [['the model test, with the price test', (c) => c.kind === 'price' || c.kind === 'model'], ['the bracket test', (c) => c.kind === 'bracket'], ['the test list', (c) => c.kind === 'list']];
  const keptRow = (c) => rows.find((r) => r.cue_file === c.take && r.outcome === OUTCOME.kept);
  const out = ['The sound test by part, as the plan and the ledger stand now:'];
  let all = { planned: 0, charged: 0, left: 0 };
  for (const [name, has] of parts) {
    const of = calls.filter(has);
    const kept = of.filter(keptRow);
    const planned = of.reduce((t, c) => t + c.planned, 0);
    const charged = kept.reduce((t, c) => t + Number(keptRow(c).charged_credits), 0);
    const left = of.filter((c) => !keptRow(c)).reduce((t, c) => t + c.planned, 0);
    all = { planned: all.planned + planned, charged: all.charged + charged, left: all.left + left };
    out.push(`- ${name}: ${of.length} calls planned at ${planned} credits; ${kept.length} kept, charged ${charged}; ${of.length - kept.length} not yet made, ${left} planned credits.`);
  }
  out.push(`- all of it: planned ${all.planned}; charged for what is kept ${all.charged}; not yet made ${all.left} planned credits.`);
  return out;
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
  const shipDir = `${privateDir}/${src.folders.ship}`;
  let placing = null;
  if (placeholders) {
    const list = allowListOf(ports);
    if (!list) { say(`STOPPED: the allow list is not there (${ALLOW_LIST_PATH}): no placeholder is packed without it`); say('Nothing was written.'); return { exitCode: 2, held: false, takes, leftOut }; }
    const read = readPlacing({ shipDir, allow: list.allow, allowSha256: list.allowSha256 });
    if (!read.ok) { say(`STOPPED: ${read.refusal}`); say('Nothing was written.'); return { exitCode: 1, held: false, takes, leftOut }; }
    placing = { placed: read.placed, notPlaced: read.notPlaced, repo: read.stamp.repo, head: read.stamp.head, allowList: ALLOW_LIST_PATH, allowListSha256: list.allowSha256 };
    say(`PLACEHOLDERS: ${read.placed.size} takes stand in ship with the stamp of a placeholder, each with the sum the allow list holds for it (${ALLOW_LIST_PATH}, SHA-256 ${list.allowSha256}). Nobody has heard them.`);
    for (const r of read.refused) say(`REFUSED: ${src.folders.ship}/${r.name}: ${r.why}`);
  }
  const res = runPack({
    config, cues, rows, recordOf, write, placing,
    shipDir, packsDir: `${privateDir}/${src.folders.packs}`, indexPath: ports.indexPath ?? rootPath(src.packIndex),
  });
  if (!res.ok) { say(`STOPPED: ${res.refusal}`); say('Nothing was written.'); return { exitCode: 1, held: false, takes, leftOut, res }; }
  for (const s of res.silent) say(`SILENT: row ${s.row}, ${s.take}: ${s.why}`);
  for (const p of res.plan) say(`${p.file}: ${p.sounds.length} sounds, ${p.frames} frames at ${res.sampleRate} Hz in one channel, at most ${(p.upperBytes / MB).toFixed(2)} MB of ${config.repo.hostedFileMaxMb}: ${p.sounds.map((s) => s.id).join(', ')}`);
  if (res.written) {
    for (const p of res.index.packs) say(`kept: ${src.folders.packs}/${p.file}, ${p.bytes} bytes, SHA-256 ${p.sha256}`);
    say(`The index is written: ${src.packIndex}.`);
  } else {
    say('A dry run: nothing was encoded and nothing was written. Add --write to keep the packs and the index.');
  }
  return { exitCode: 0, held: false, takes, leftOut, res };
}

function printDryRun(kind, config, cues, prompts) {
  const ledger = fileLedger(rootPath(LEDGER_PATH)).read();
  const start = runningTotal(ledger);
  const calls = callsOf(kind, config, cues, prompts);
  const lines = dryRun({ calls, config, cues, rows: ledger });
  const lim = limitFor(config, 1);
  const out = [];
  out.push(`DRY RUN of "${kind}": no call is made, nothing is charged, no row is written. ${mountainTime(new Date())}.`);
  out.push(`The ledger's running total now: ${start}. The limit of row 1 (elevenlabs.cap less elevenlabs.heldForNotes): ${lim.refusal ?? lim.limit}.`);
  if (calls.some((c) => c.kind === 'list')) {
    const fault = testListFault(calls, config, cues, 1);
    out.push(fault ? `The test list WOULD BE REFUSED: ${fault}` : `The test list is bought by ${FACTS.testListRelease}. Every call of it in this plan is that and nothing else.`);
  }
  for (const l of lines) {
    out.push('');
    out.push(`${l.n}. ${l.take}  [${l.kind === 'price' ? 'the price test' : l.kind === 'model' ? 'the model test' : l.kind === 'bracket' ? 'the bracket test' : 'the test list'}]`);
    out.push(`   model: ${l.model}`);
    out.push(`   text as it would be sent (${l.characters} characters): ${l.text}`);
    out.push(`   seconds: ${l.seconds === null ? 'none asked (a speech model takes no length)' : l.seconds}`);
    out.push(`   loop switch: ${l.seconds === null ? 'none (a speech model has no loop switch)' : l.loop ? 'on' : 'off'}`);
    if (l.promptInfluence !== null) out.push(`   prompt_influence: ${l.promptInfluence}`);
    out.push(`   planned credits: ${l.planned}`);
    if (l.keptAlready) out.push('   KEPT ALREADY: the ledger has its row; it is not bought twice, and a run now would be charged nothing for it');
    if (l.notBought) out.push(`   NOT BOUGHT: ${l.notBought}`);
    out.push(`   running total after it: ${l.totalAfter}${l.underLimit ? '' : '  (WOULD PASS THE LIMIT: not made)'}`);
    if (l.faults.length) out.push(`   FAULT, no call would be made with this text: ${l.faults.join('; ')}`);
  }
  const plannedNow = lines.reduce((t, l) => t + l.plannedNow, 0);
  const keptLines = lines.filter((l) => l.keptAlready);
  out.push('');
  out.push(`${lines.length} calls in this plan; ${keptLines.length} of them kept already and not bought twice; ${lines.length - keptLines.length} would be asked for, at ${plannedNow} planned credits; the running total would go from ${start} to ${start + plannedNow}${lim.refusal ? '' : ` of ${lim.limit}`}.`);
  const faulty = lines.filter((l) => l.faults.length).length;
  out.push(faulty ? `${faulty} text(s) have a fault and would be refused.` : 'No text has a fault.');
  if (kind === 'all') {
    const t = listTotals(cues);
    const st = config.elevenlabs.soundTest.credits;
    out.push(`The sound test as planned: model test ${st.modelTest}, bracket test ${st.bracketTest}, test list ${st.list}: ${st.modelTest + st.bracketTest + st.list} (elevenlabs.soundTest.credits.planned is ${st.planned}).`);
    out.push(...partLines(calls, ledger));
    out.push(`The whole sound list at the stated price: ${t.cues} cues, ${t.files} files, ${t.credits} credits; equal to the list's own totals: ${t.equal ? 'yes' : 'NO'}; equal to elevenlabs.list: ${t.cues === config.elevenlabs.list.cues && t.files === config.elevenlabs.list.files && t.credits === config.elevenlabs.list.firstPassCredits ? 'yes' : 'NO'}.`);
    const off = notBoughtCues(cues);
    out.push(`Of these the list marks as not bought (its row's description opens with "${FACTS.notBoughtMark}"): ${off.map((c) => c.id).join(', ') || 'none'}: ${off.reduce((n, c) => n + c.files, 0)} files and ${off.reduce((n, c) => n + c.credits_total, 0)} credits that stay unspent. They get no file and no row in the ledger, and a buying run refuses each.`);
  }
  const text = out.join('\n');
  console.log(text);
  const dir = rootPath('out', 'work', 'sound');
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/dry-run-${kind}.txt`, `${text}\n`);
  console.log(`\nkept as text: out/work/sound/dry-run-${kind}.txt`);
}

function writePromptRecords(config, cues, prompts) {
  const el = config.elevenlabs;
  const ids = Object.keys(prompts.ways.kit.cues);
  for (const id of ids) {
    const cue = cueOf(cues, id);
    const uses = [];
    if (el.modelTest.sounds.some((s) => s.cue === id)) uses.push(`the model test (${el.modelTest.sounds.find((s) => s.cue === id).seconds} s on each of the two sound models)`);
    if (el.bracketTest.sounds.includes(id)) uses.push('the bracket test');
    if (el.soundTest.cues.includes(id)) uses.push('the test list of the sound test (file 1)');
    if (FACTS.heldCues[id]) uses.push(`nothing yet: ${FACTS.heldCues[id]}`);
    writePromptRecord(rootPath(recordPath(id)), promptRecord({ cue, config, prompts, uses }));
  }
  console.log(`${ids.length} records written under audio/records/, at no cost.`);
}

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const cues = readCues();
  const prompts = readPrompts();

  if (flags.prompts) return writePromptRecords(config, cues, prompts);

  if (flags.format) {
    // The format the world loads, by measurement, at no cost (kit/12-SOUND.md, 4).
    const { measureFormats, formatRecord, pickFormat } = await import('./lib/format.mjs');
    const { launchBrowser } = await import('../../tools/lib/browser.mjs');
    const measured = await measureFormats({ config, cues, workDir: rootPath('out', 'work', 'sound', 'format'), launch: () => launchBrowser() });
    writeFileSync(rootPath(FORMAT_RECORD), formatRecord({ measured, cues, config, time: mountainTime(new Date()) }));
    const pick = pickFormat(measured, cues, config);
    console.log(`${measured.results.length} formats measured in Chromium build ${measured.browser.build}; the format the world loads: ${pick ? pick.name : 'NONE PASSED'}. Record: ${FORMAT_RECORD}`);
    return undefined;
  }

  // The handle of the saved credential is given to the tool when it is started; without it the tool
  // stops here, before anything else is done (addendum 005, rule 13).
  if ((flags.account || flags.buy) && !handleGiven()) {
    console.log('\ncalls that went out: 0; kept: 0');
    console.log(`STOPPED: ${NO_HANDLE}`);
    process.exitCode = 2;
    return undefined;
  }

  if (flags.account) {
    const a = await liveService(config).account();
    console.log(`plan active: ${a.active ? 'yes' : `no (${a.why})`}`);
    console.log(`on the list of models the account gives at no cost: ${a.freeModels.join(', ') || 'none of the models the config names'}`);
    console.log('no free list of sound models exists, so whether the account lists elevenlabs.soundModel is UNKNOWN until the first paid call (the lead\'s ruling of Dec 2, 2026).');
    return undefined;
  }

  if (flags.check) {
    const res = checkFile(String(flags.check), { type: flags.type === 'loop' ? 'loop' : 'shot', ...(flags.clip === true ? { clip: true } : {}), seconds: flags.seconds === undefined ? null : Number(flags.seconds) }, config);
    for (const r of res.results) console.log(`${r.pass === null ? 'NOT CHECKED' : r.pass ? 'pass' : 'FAIL'}  ${r.check}: ${r.measured}`);
    process.exitCode = res.passed ? 0 : 1;
    return undefined;
  }

  if (flags.fix) return fixCommand(flags, config, cues, prompts);

  if (flags.cause) return causeCommand(flags, config, cues, prompts);

  if (flags.place) { process.exitCode = placeCommand(flags, config, cues).exitCode; return undefined; }

  if (flags.pack) { process.exitCode = packCommand(flags, config, cues).exitCode; return undefined; }

  if (flags.buy) {
    const kind = String(flags.buy);
    if (!KINDS.includes(kind)) throw new Error(`no kind of call is named "${kind}": the kinds are ${KINDS.join(', ')}`);
    // Before any paid call the planned credits of every row must equal the list's own totals (kit/12-SOUND.md, 5).
    if (!listTotals(cues).equal) {
      console.log('\ncalls that went out: 0; kept: 0');
      console.log('STOPPED: the rows of the sound list do not add up to its own totals: no paid call is made');
      process.exitCode = 2;
      return undefined;
    }
    // A dry run comes before every kind of call: it is printed and kept as text before anything is bought.
    printDryRun(kind, config, cues, prompts);
    console.log(`\nBUYING "${kind}" now, one call after another, by the one rule for every paid call.`);
    const calls = callsOf(kind, config, cues, prompts);
    const ports = livePorts(config);
    const res = await buy({ calls, config, cues, ports, row: 1 });
    const rows = ports.ledger.read();
    console.log(`\ncalls that went out: ${res.made}; kept: ${res.kept.length}; the ledger's running total: ${runningTotal(rows)}; the ledger adds up: ${ledgerFaults(rows).length ? `NO (${ledgerFaults(rows).join('; ')})` : 'yes'}`);
    for (const line of res.lines) console.log(line);
    if (res.stopped) { console.log(`STOPPED: ${res.stopped}`); process.exitCode = 2; }
    return undefined;
  }

  const kind = flags['dry-run'] === undefined || flags['dry-run'] === true ? 'all' : String(flags['dry-run']);
  return printDryRun(kind, config, cues, prompts);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(`npm run sound: ${e.message}`); process.exitCode = 1; });
}
