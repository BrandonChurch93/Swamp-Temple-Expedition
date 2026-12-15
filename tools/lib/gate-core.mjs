// The checks of `npm run gate -- --phase N`. kit/08-BUILD-ORDER.md: each phase's "Done when" line is
// its gate; kit/07-QUALITY-BAR.md, Machine checks: "Every gate line printed as met, with its evidence".
// A gate line is read from the kit, never copied into this file, so a changed kit changes the gate.
// A line comes out as one of three: pass, fail, or not there. "not there" means the tool the line
// needs, or the check itself, does not exist yet. It is never counted as passed.
//
// Everything here works on a context `ctx` the caller gives, so the tests need no shell:
//   ctx.config                the config
//   ctx.read(path)            the text of a file under the repo, or null
//   ctx.exists(path)          whether a file or folder is there
//   ctx.sha256(path)          the sha256 of a file, or null
//   ctx.size(path)            its size in bytes, or null
//   ctx.run(cmd, args)        runs a command in the repo; { code, out }
//   ctx.list(dir)             every file under a folder, as paths from the repo's root
//   ctx.bytes(path, n)        the first n bytes of a file, or null (the size of a picture is read from them)
import { thingsOf } from './things.mjs';
import { pngSize } from './png.mjs';
import { checkCut, cuesText, gridMap, keptListText } from './cut-core.mjs';
import { ADDENDA, gatherParts, isEnded, partsSettings, registerText, standInState, statesOf } from './parts-core.mjs';
import { judgedCheck, judgedList } from './judged-core.mjs';
import { besideNone } from './judge-core.mjs';
import { WORLD_ADDRESS } from './preset-core.mjs';
import { laterChecks } from './gate-later.mjs';
import { sevenChecks } from './gate-seven.mjs';

export const PASS = 'pass';
export const FAIL = 'fail';
export const NOT_THERE = 'not there';

const pass = (evidence) => ({ status: PASS, evidence });
const fail = (evidence) => ({ status: FAIL, evidence });
const notThere = (evidence) => ({ status: NOT_THERE, evidence });
const short = (text, n = 150) => { const s = String(text).replace(/\s+/g, ' ').trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };

/** Splits on a mark where no bracket is open. */
function splitOutside(text, mark) {
  const parts = []; let depth = 0; let from = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(' || ch === '[') depth += 1;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (ch === mark && depth === 0) { parts.push(text.slice(from, i)); from = i + 1; }
  }
  parts.push(text.slice(from));
  return parts.map((s) => s.trim()).filter(Boolean);
}

/** The gate of a phase, from the text of kit/08-BUILD-ORDER.md: its name and the lines of its "Done when". */
export function gateOf(buildOrderText, phase) {
  const rows = buildOrderText.split('\n');
  const head = rows.findIndex((r) => new RegExp(`^## Phase ${phase} · `).test(r));
  if (head < 0) return null;
  let end = rows.findIndex((r, i) => i > head && /^## /.test(r));
  if (end < 0) end = rows.length;
  const done = rows.slice(head, end).find((r) => /^Done when: /.test(r));
  if (!done) return null;
  return { phase: Number(phase), name: rows[head].replace(/^## Phase \d+ · /, '').trim(), lines: splitOutside(done.replace(/^Done when: /, '').replace(/\.\s*$/, ''), ';') };
}

/** A section of kit/PROGRESS.md by its heading, as text; '' when it is not there. */
export function section(progress, heading) {
  const rows = progress.split('\n');
  const at = rows.findIndex((r) => r.trim() === `## ${heading}`);
  if (at < 0) return '';
  let end = rows.findIndex((r, i) => i > at && /^## /.test(r));
  if (end < 0) end = rows.length;
  return rows.slice(at + 1, end).join('\n').trim();
}

/** A line of the Status section: "- Wake-up: set. ..." gives "set. ...". */
export function statusLine(progress, label) {
  const row = section(progress, 'Status').split('\n').find((r) => r.startsWith(`- ${label}:`));
  return row ? row.slice(label.length + 3).trim() : null;
}

const isNone = (text) => !text || /^none\.?$/i.test(text.trim());
const holds = (row, words) => words.every((w) => (w instanceof RegExp ? w.test(row) : row.toLowerCase().includes(w.toLowerCase())));
/** The first line of the log that holds every word asked for. */
function logged(progress, words) {
  return progress.split('\n').find((r) => holds(r, words)) || null;
}
/** The last such line: where a thing is measured more than once, the newest measurement is the one that counts. */
function loggedLast(progress, words) {
  return progress.split('\n').filter((r) => holds(r, words)).pop() || null;
}

// ---- Checks that more than one phase uses ----------------------------------------------------

export function checkPictures(ctx) {
  const { config } = ctx;
  const wrong = []; let count = 0;
  for (const [id, key] of thingsOf(config.keys)) {
    const files = [...new Set([key.file, key.now].filter(Boolean))];
    const there = files.filter((f) => ctx.exists(f));
    if (there.length === 0) { wrong.push(`${id}: no file`); continue; }
    for (const f of there) { count += 1; if (ctx.sha256(f) !== key.sha256) wrong.push(`${id}: ${f} is changed`); }
  }
  const warn = [];
  for (const [id, key] of thingsOf(config.keysPending)) {
    const files = [...new Set([key.file, key.now].filter(Boolean))].filter((f) => ctx.exists(f));
    if (files.length === 0 || files.some((f) => ctx.sha256(f) !== key.sha256)) warn.push(id);
  }
  if (wrong.length) return fail(`a picture of keys is missing or changed, which is the stop of AGENTS.md: ${wrong.join('; ')}`);
  if (warn.length) {
    const told = logged(ctx.read('kit/PROGRESS.md') || '', ['keysPending', 'FOR THE MANAGER']);
    return told ? pass(`${count} files of keys equal their sha256; keysPending ${warn.join(', ')} missing or changed, the warning logged: "${short(told, 90)}"`) : fail(`keysPending ${warn.join(', ')} missing or changed and no line of kit/PROGRESS.md holds the warning with FOR THE MANAGER`);
  }
  return pass(`${count} files of ${thingsOf(config.keys).length} pictures in keys each equal their sha256; keysPending holds ${thingsOf(config.keysPending).length}`);
}

export function checkManifest(ctx) {
  const path = 'references/approved/MANIFEST.sha256';
  const text = ctx.read(path);
  if (text === null) return fail(`${path} is missing`);
  const rows = text.split('\n').map((r) => r.match(/^([0-9a-f]{64})\s+\*?(.+)$/)).filter(Boolean);
  const wrong = rows.filter((r) => ctx.sha256(`references/approved/${r[2]}`) !== r[1]).map((r) => r[2]);
  if (rows.length === 0) return fail(`${path} names no file`);
  return wrong.length ? fail(`${wrong.length} of ${rows.length} differ or are missing: ${short(wrong.join(', '), 120)}`) : pass(`${rows.length} of ${rows.length} hashes equal`);
}

export function checkWorldFiles(ctx) {
  const out = [];
  for (const which of ['inventory', 'layout']) {
    const { path, sha256 } = ctx.config.world[which];
    const got = ctx.sha256(path);
    if (got !== sha256) return fail(`${path} reads ${got || 'nothing: the file is missing'}, world.${which}.sha256 is ${sha256}`);
    out.push(`${which} ${sha256.slice(0, 12)}`);
  }
  return pass(`both equal the config: ${out.join(', ')}`);
}

/** Whether a command of package.json has its tool. Returns null when it has, else why not. */
export function toolMissing(ctx, name) {
  const pkg = JSON.parse(ctx.read('package.json') || '{}');
  const script = (pkg.scripts || {})[name];
  if (!script) return `package.json has no command "${name}"`;
  const file = script.match(/^node (\S+)/);
  if (file && !ctx.exists(file[1])) return `${file[1]} does not exist yet`;
  if (name === 'build' && !ctx.exists('index.html')) return 'index.html, the page vite builds, does not exist yet';
  return null;
}

// A command of package.json, run once. What it was asked with is named in the line; `said` picks the words of its
// output that the line quotes (the last line where it picks none).
function runTool(ctx, name, args = [], said = null) {
  const missing = toolMissing(ctx, name);
  if (missing) return notThere(`npm run ${name}: ${missing}`);
  const pkg = JSON.parse(ctx.read('package.json'));
  const script = pkg.scripts[name];
  const file = script.match(/^node (\S+)/);
  const got = file ? ctx.run('node', [file[1], ...args]) : ctx.run('npm', ['run', '--silent', name, ...(args.length ? ['--', ...args] : [])]);
  const rows = String(got.out).trim().split('\n').filter(Boolean);
  const picked = said ? said(rows) : '';
  const last = picked ? short(picked, 230) : short(rows.slice(-1)[0] || 'no output', 130);
  const asked = `npm run ${name}${args.length ? ` -- ${args.join(' ')}` : ''}`;
  return got.code === 0 ? pass(`${asked} ended 0: ${last}`) : fail(`${asked} ended ${got.code}: ${last}`);
}

// The reds of a test report, one for each heading the runner prints over a failed test or a failed file: its file, the
// words of the heading after the file, the line of the fault under it, and whether that line says the runner's own
// clock ended it (a test or a hook "timed out"). A red by time is a fact of the report, read from its words: the gate
// runs nothing a second time on it (the lead's ruling of Dec 3, 2026, 11:58 AM MT: "no second try in the gate; a red by
// time is run again, alone, by the one who reads it").
// A heading names a test file as the runner names one; a line of a test's own output that begins with the same word
// (a gate line printed by a test, for one) is no heading.
const RED_HEADING = /^\s*FAIL\s+(\S+\.(?:test|spec)\.[cm]?[jt]sx?)(?:\s+(.*))?$/;
const RED_BY_TIME = /^Error: (?:Test|Hook) timed out in \d+\s*ms\b/;
export function redsOfTestReport(report) {
  const lines = String(report).replace(/\u001b\[[0-9;]*m/g, '').split('\n');
  const reds = []; const seen = new Set();
  lines.forEach((line, at) => {
    const heading = line.match(RED_HEADING);
    if (!heading) return;
    const key = `${heading[1]} ${heading[2] || ''}`;
    if (seen.has(key)) return;
    seen.add(key);
    const fault = (lines.slice(at + 1).find((l) => l.trim().length > 0) || '').trim();
    reds.push({ file: heading[1], name: (heading[2] || '').trim(), fault, byTime: RED_BY_TIME.test(fault) });
  });
  return reds;
}

// What the gate's line says of the reds: the files, in the report's order, each once, apart by time and by what a test
// holds. A file with a red of each kind stands under what a test holds: running it again alone mends nothing there.
export function redsLine(reds) {
  if (!reds.length) return '';
  const files = [...new Set(reds.map((r) => r.file))];
  const held = files.filter((f) => reds.some((r) => r.file === f && !r.byTime));
  const byTime = files.filter((f) => !held.includes(f));
  const faultOf = (f, timed) => reds.find((r) => r.file === f && r.byTime === timed).fault;
  const list = (which, timed) => which.map((f) => `${f} ("${short(faultOf(f, timed), 60)}")`).join(', ');
  const parts = [];
  if (held.length) parts.push(`red by what a test holds: ${list(held, false)}`);
  if (byTime.length) parts.push(`red by time alone, not run a second time here (whoever reads this runs it again, alone): ${list(byTime, true)}`);
  return parts.join('; ');
}

export function checkTests(ctx) {
  if (!ctx.exists('node_modules/vitest')) return notThere('vitest is not installed: run npm ci');
  const got = ctx.run('npx', ['vitest', 'run']);
  const text = String(got.out).replace(/\u001b\[[0-9;]*m/g, '');
  if (ctx.keep) ctx.keep('tests.txt', text);
  const files = (text.match(/Test Files\s+(.+)/) || [])[1];
  const tests = (text.match(/\n\s*Tests\s+(.+)/) || [])[1];
  const what = files ? `files ${short(files, 40)}; tests ${short(tests || '', 40)}` : short(text.trim().split('\n').slice(-1)[0] || 'no output', 100);
  if (got.code === 0) return pass(`npm test ended 0: ${what}`);
  const reds = redsLine(redsOfTestReport(text));
  return fail(`npm test ended ${got.code}: ${what}${reds ? `; ${reds}` : ''}`);
}

export function checkFileSizes(ctx) {
  const limit = ctx.config.repo.maxFileMb;
  const got = ctx.run('git', ['ls-files', '-z']);
  if (got.code !== 0) return fail('git ls-files did not run');
  const files = String(got.out).split('\0').filter(Boolean);
  const over = files.filter((f) => (ctx.size(f) || 0) > limit * 1024 * 1024);
  return over.length ? fail(`over repo.maxFileMb (${limit} MB): ${short(over.join(', '), 120)}`) : pass(`${files.length} tracked files, none over repo.maxFileMb (${limit} MB)`);
}

// ---- Phase 0 ----------------------------------------------------------------------------------

const RESOLUTIONS = ['Ask before final render', '4K only', '1080p only', 'Both (1080p for portfolio)']; // kit/shared/openers.md
const PHASE0_COMMANDS = ['build', 'still', 'budget', 'determinism', 'gate', 'status', 'test', 'clock', 'look', 'caps', 'world']; // kit/05-ARCHITECTURE.md, The helper commands

const phase0 = [
  { match: /the start check logged/, run(ctx) {
    const c = ctx.config; const p = ctx.read('kit/PROGRESS.md') || ''; const wrong = [];
    const words = (v) => typeof v === 'string' && v.trim().length > 0;
    if (!words(c.hold?.liftedWords)) wrong.push('hold.liftedWords holds no words');
    if (typeof c.quality?.hours !== 'number') wrong.push('quality.hours is not a number');
    if (!words(c.quality?.pickedOn)) wrong.push('quality.pickedOn holds no words');
    if (!RESOLUTIONS.includes(c.film?.finalResolution)) wrong.push('film.finalResolution is none of the four answers of the opener');
    if (!words(c.film?.finalResolutionWords)) wrong.push('film.finalResolutionWords holds no words');
    if (!words(c.review?.words)) wrong.push('review.words holds no words');
    if (!words(c.keysPendingWords)) wrong.push('keysPendingWords holds no words');
    if (/draft/i.test(statusLine(p, 'Build') || '')) wrong.push('the "Build:" line says draft');
    if (!ctx.exists('kit/00-README.md') || ctx.exists('planning/kit-draft/00-README.md') && !ctx.exists('kit/08-BUILD-ORDER.md')) wrong.push('the kit does not lie in kit/');
    const log = logged(section(p, 'Session log'), ['the start check']);
    if (!log) wrong.push('the Session log of kit/PROGRESS.md holds no line on the start check');
    else if (!/\bpass\b/i.test(log)) wrong.push('the logged start check does not read Pass');
    return wrong.length ? fail(wrong.join('; ')) : pass(`the seven keys hold what they must (${c.quality.hours} hours, "${c.film.finalResolution}"); logged: "${short(log.replace(/^- /, ''), 80)}"`);
  } },
  { match: /a push succeeded/, run(ctx) {
    const p = ctx.read('kit/PROGRESS.md') || '';
    const rows = section(p, 'Push log').split('\n').filter((r) => /^- .*`[0-9a-f]{7,40}`/.test(r));
    const branch = ctx.config.repo.branch;
    const remote = ctx.run('git', ['rev-parse', '--short', '--verify', `origin/${branch}`]);
    if (rows.length === 0) return fail('the Push log of kit/PROGRESS.md names no pushed commit');
    if (remote.code !== 0) return fail(`this clone knows no origin/${branch}`);
    return pass(`${rows.length} pushes logged, the newest: "${short(rows[rows.length - 1].replace(/^- /, ''), 70)}"; origin/${branch} is at ${String(remote.out).trim()}`);
  } },
  { match: /`kit\/shared\/` copied with its commit/, run(ctx) {
    const row = statusLine(ctx.read('kit/PROGRESS.md') || '', 'Shared rules') || '';
    const commits = [...row.matchAll(/`([0-9a-f]{7,40})`/g)].map((m) => m[1]);
    const need = ['HOUSE-RULES.md', 'PERPLEXITY-FACTS.md', 'quality-bar.md', 'status.md', 'openers.md', 'closing-blocks.md'];
    const missing = need.filter((f) => !ctx.exists(`kit/shared/${f}`));
    if (missing.length) return fail(`kit/shared/ lacks ${missing.join(', ')}`);
    if (commits.length === 0 || !/cop(y|ied)/i.test(row)) return fail('the "Shared rules:" line of kit/PROGRESS.md names no commit of the copy');
    return pass(`the six files are in kit/shared/; the "Shared rules:" line names the commit ${commits[commits.length - 1]}`);
  } },
  { match: /the wake-up set/, run(ctx) {
    const p = ctx.read('kit/PROGRESS.md') || '';
    const wake = statusLine(p, 'Wake-up') || '';
    const hold = statusLine(p, 'Opener hold') || '';
    const opener = section(p, 'Opener');
    const wrong = [];
    const wakeOk = /^set\b/i.test(wake) || (/could not|cannot|not set/i.test(wake) && wake.length > 30);
    if (!wakeOk) wrong.push('the "Wake-up:" line reads neither set nor why it could not be set');
    if (!/```[\s\S]*BUILD MODE[\s\S]*```/.test(opener)) wrong.push('the Opener section holds no opener');
    if (!/opener check/i.test(opener)) wrong.push('the Opener section does not say what the opener check found');
    if (!hold || /^not checked/i.test(hold)) wrong.push('the "Opener hold:" line reads not checked');
    return wrong.length ? fail(wrong.join('; ')) : pass(`Wake-up: "${short(wake, 50)}"; the opener is recorded with its check; Opener hold: "${short(hold, 40)}"`);
  } },
  { match: /the private sound repo created and cloned/, run(ctx) {
    const repo = ctx.config.elevenlabs.sourceRepo;
    const p = ctx.read('kit/PROGRESS.md') || '';
    const row = logged(section(p, 'Sound'), ['private sound repo', 'created']) || '';
    const whyNot = logged(section(p, 'Sound'), ['private sound repo', /could not|cannot|was not|not created/i, 'FOR THE MANAGER']);
    if (!ctx.exists(`${repo.path}/.git`)) return whyNot ? pass(`not made, logged for the manager: "${short(whyNot, 100)}"`) : fail(`${repo.path}/ is no clone on this machine${row ? `, though kit/PROGRESS.md says: "${short(row, 70)}"` : ''}`);
    const url = ctx.run('git', ['-C', repo.path, 'remote', 'get-url', 'origin']);
    if (url.code !== 0 || !String(url.out).includes(repo.name)) return fail(`${repo.path}/ is not a clone of ${repo.name}`);
    const leak = ctx.run('git', ['status', '--short', '--', repo.path]);
    if (String(leak.out).trim()) return fail(`git status lists files under ${repo.path}/`);
    if (!/test push/i.test(row)) return fail('kit/PROGRESS.md, Sound, logs no test push to it');
    return pass(`${repo.path}/ is a clone of ${repo.name}, git status lists nothing under it; logged: "${short(row.replace(/^- /, ''), 70)}"`);
  } },
  { match: /every version pinned/, run(ctx) {
    const pkg = JSON.parse(ctx.read('package.json') || '{}');
    const all = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    const loose = Object.entries(all).filter(([, v]) => !/^(npm:[^@]+@)?\d+\.\d+\.\d+$/.test(v)).map(([k, v]) => `${k} ${v}`);
    const table = section(ctx.read('kit/PROGRESS.md') || '', 'Pinned versions');
    const unnamed = [...Object.keys(all), 'Chromium', 'Blender', 'ffmpeg'].filter((n) => !table.split('\n').some((r) => r.startsWith('|') && r.includes(n) && r.split('|')[2]?.trim()));
    const wrong = [];
    if (loose.length) wrong.push(`not exact in package.json: ${loose.join(', ')}`);
    if (!ctx.exists('package-lock.json')) wrong.push('no package-lock.json');
    if (unnamed.length) wrong.push(`no row under Pinned versions for: ${unnamed.join(', ')}`);
    return wrong.length ? fail(wrong.join('; ')) : pass(`${Object.keys(all).length} packages exact in package.json with a lockfile; Pinned versions names each, and the browser, Blender and ffmpeg`);
  } },
  { match: /Terms of the tools/, run(ctx) {
    const text = ctx.read('ASSETS.md');
    if (text === null) return fail('ASSETS.md is not written');
    const rows = text.split('\n'); const at = rows.findIndex((r) => /^#+ .*Terms of the tools/.test(r));
    if (at < 0) return fail('ASSETS.md has no heading "Terms of the tools"');
    let end = rows.findIndex((r, i) => i > at && /^#+ /.test(r)); if (end < 0) end = rows.length;
    const table = rows.slice(at + 1, end).filter((r) => r.startsWith('|') && !/^\|\s*-/.test(r)).slice(1);
    return table.length ? pass(`${table.length} rows: ${short(table.map((r) => r.split('|')[1].trim()).join(', '), 110)}`) : fail('no row under Terms of the tools');
  } },
  { match: /records, delivery test, PSNR and the cross-machine take hash logged/, run(ctx) {
    const p = ctx.read('kit/PROGRESS.md') || ''; const missing = []; const have = [];
    const need = (name, text, words) => { const row = logged(text, words); if (row) have.push(name); else missing.push(`${name} (a line with ${words.map((w) => (w instanceof RegExp ? w.source : `"${w}"`)).join(' and ')})`); };
    if (isNone(section(p, 'Workspace record'))) missing.push('the Workspace record'); else have.push('workspace');
    if (isNone(section(p, 'Tool record'))) missing.push('the Tool record'); else have.push('tools');
    need('npm run caps', p, ['npm run caps', 'out/work/caps/caps.json']);
    need('the delivery test', section(p, 'Workspace record'), [/delivered/i, /attached/i]);
    need('the cross-machine PSNR of the test scene', p, ['PSNR', /test scene/i, /\d(\.\d+)? dB|byte for byte|the same bytes/i]);
    need('the cross-machine take hash', p, [/\btake\b/i, /hash|sha256/i, /helper/i]);
    return missing.length ? fail(`not found in kit/PROGRESS.md: ${missing.join('; ')}`) : pass(`logged in kit/PROGRESS.md: ${have.join(', ')}`);
  } },
  { match: /the picture hashes match/, run: checkPictures },
  { match: /the two world files match/, run: checkWorldFiles },
  { match: /`npm run world` green/, run(ctx) {
    const got = runTool(ctx, 'world');
    if (got.status !== FAIL) return got;
    const told = logged(ctx.read('kit/PROGRESS.md') || '', ['npm run world', 'FOR THE MANAGER']);
    return told ? pass(`${got.evidence}; its mismatches are logged for the manager: "${short(told, 80)}"`) : fail(`${got.evidence}; no line of kit/PROGRESS.md sends its mismatches to the manager`);
  } },
  { match: /the timing and the bake of step 14 logged/, run(ctx) {
    const text = section(ctx.read('kit/PROGRESS.md') || '', 'Render budget');
    if (isNone(text)) return fail('the Render budget section of kit/PROGRESS.md reads none');
    const missing = [];
    for (const [tier] of thingsOf(ctx.config.tiers)) if (!new RegExp(`\\b${tier}\\b`, 'i').test(text)) missing.push(`the ${tier} tier`);
    if (!/load/i.test(text)) missing.push('the load time');
    if (!/\bbake/i.test(text)) missing.push('the bake of one light group');
    if (!/estimate/i.test(text)) missing.push('the first estimates');
    return missing.length ? fail(`the Render budget section does not name: ${missing.join(', ')}`) : pass(`the Render budget section names every tier, the load time, the bake and the estimates (${text.split('\n').filter(Boolean).length} lines)`);
  } },
  { match: /deployed or reason logged/, run(ctx) {
    const row = statusLine(ctx.read('kit/PROGRESS.md') || '', 'Live address');
    if (isNone(row)) return fail('the "Live address:" line of kit/PROGRESS.md reads none, with no reason');
    return /https?:\/\//.test(row) ? pass(`Live address: ${short(row, 110)}`) : pass(`not deployed, the reason logged: "${short(row, 110)}"`);
  } },
  { match: /config validation and its failure tests green/, run(ctx) {
    const files = [...ctx.list('tests'), ...ctx.list('src')].filter((f) => /config[^/]*\.test\.[cm]?[jt]s$/i.test(f) && !/^tests\/tools\//.test(f));
    if (files.length === 0) return notThere('no test file of the config loader exists yet (a file named *config*.test.* under tests/ or src/)');
    const got = ctx.tests();
    return got.status === PASS ? pass(`${files.join(', ')} with the rest: ${got.evidence}`) : { status: got.status, evidence: `${files.join(', ')}: ${got.evidence}` };
  } },
];

// The shared machine checks of kit/07-QUALITY-BAR.md that are due from Phase 0 or in every task.
const machine0 = [
  { line: 'machine check: the approved pictures match `references/approved/MANIFEST.sha256`', run: checkManifest },
  { line: 'machine check: `npm run build` ends 0', run: (ctx) => runTool(ctx, 'build') },
  { line: 'machine check: the tests end 0, the report kept', run: (ctx) => ctx.tests() },
  { line: 'machine check: `npm run caps`, its record in `kit/PROGRESS.md`', run(ctx) {
    const missing = toolMissing(ctx, 'caps'); if (missing) return notThere(missing);
    const row = logged(ctx.read('kit/PROGRESS.md') || '', ['npm run caps', 'out/work/caps/caps.json']);
    return row ? pass(`logged: "${short(row.replace(/^- /, ''), 110)}"`) : fail('the tool is there; kit/PROGRESS.md holds no line that names `npm run caps` and its record out/work/caps/caps.json');
  } },
  { line: 'machine check: `npm run budget`, its record in `kit/PROGRESS.md`', run(ctx) {
    const missing = toolMissing(ctx, 'budget'); if (missing) return notThere(missing);
    const text = section(ctx.read('kit/PROGRESS.md') || '', 'Render budget');
    return isNone(text) ? fail('the tool is there; the Render budget section of kit/PROGRESS.md reads none') : pass(`the Render budget section holds ${text.split('\n').filter(Boolean).length} lines`);
  } },
  { line: 'machine check: the commands Phase 0 must have are built', run(ctx) {
    const missing = PHASE0_COMMANDS.map((n) => [n, toolMissing(ctx, n)]).filter(([, why]) => why);
    return missing.length ? notThere(`${PHASE0_COMMANDS.length - missing.length} of ${PHASE0_COMMANDS.length} built; not there: ${missing.map(([n]) => n).join(', ')}`) : pass(`all ${PHASE0_COMMANDS.length}: ${PHASE0_COMMANDS.join(', ')}`);
  } },
  { line: 'machine check: no tracked file over `repo.maxFileMb`', run: checkFileSizes },
];

// A gate line with no check written yet is printed as not there, in any phase. The checks of the phases stand further down.
// These machine checks are due in every task, so every later gate runs them too.
const machineAlways = [
  { line: 'machine check: the approved pictures match `references/approved/MANIFEST.sha256`', run: checkManifest },
  { line: 'machine check: the two world files match the config', run: checkWorldFiles },
  { line: 'machine check: `npm run world` green', run: (ctx) => runTool(ctx, 'world') },
  { line: 'machine check: `npm run build` ends 0', run: (ctx) => runTool(ctx, 'build') },
  { line: 'machine check: the tests end 0, the report kept', run: (ctx) => ctx.tests() },
  { line: 'machine check: no tracked file over `repo.maxFileMb`', run: checkFileSizes },
];

// ---- Phase 1 ----------------------------------------------------------------------------------

const CUT_LIST = 'cut/CUTLIST.json';
const CUT_WORDS = 'cut/CUES.md';
const CUT_MAP = 'cut/MAP.json';
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The cut list as it stands in the repo, checked: { got: {problems, checked}, stale } or { missing }. */
export function readCutFor(ctx) {
  const text = ctx.read(CUT_LIST);
  if (text === null) return { missing: `${CUT_LIST} does not exist yet` };
  let list;
  try { list = JSON.parse(text); } catch (error) { return { got: { problems: [`${CUT_LIST} is not JSON: ${short(error.message, 60)}`], checked: null }, stale: [] }; }
  const mapText = ctx.read(CUT_MAP);
  const got = checkCut(list, {
    config: ctx.config,
    brief: ctx.read('kit/01-BRIEF.md') || '',
    map: mapText ? JSON.parse(mapText) : gridMap(ctx.config),
    pictureSize: (id) => { const key = ctx.config.keys[id]; const head = key && ctx.bytes ? ctx.bytes(key.file, 33) : null; const size = head ? pngSize(head) : null; return size ? { width: size.width, height: size.height } : null; },
  });
  const stale = [];
  if (got.checked) {
    if (keptListText(list, got.checked) !== text) stale.push(CUT_LIST);
    if (ctx.read(CUT_WORDS) !== cuesText(got.checked, ctx.config)) stale.push(CUT_WORDS);
  }
  return { got, stale };
}

/** The line of the Session log that says the rough cut went out with a delivered status, with its measured length. */
export function roughCutLine(ctx) {
  const name = new RegExp(escapeRe(ctx.config.export.files.previewRoughCut).replace('<NN>', '\\d{2}'));
  const row = logged(section(ctx.read('kit/PROGRESS.md') || '', 'Session log'), [name, 'attached', 'delivered', 'status', 'MEASURED', /\d+(\.\d+)? seconds/]);
  return row ? { row, file: row.match(name)[0], seconds: Number(row.match(/(\d+(?:\.\d+)?) seconds/)[1]) } : null;
}

/** The lines of the Session log that say the question for the prompt text was asked. */
export function promptQuestionLines(ctx) {
  const need = ['the question for the prompt text asked', 'Decision needed:', 'FOR THE MANAGER:'];
  return section(ctx.read('kit/PROGRESS.md') || '', 'Session log').split('\n').filter((r) => need.every((w) => r.includes(w)));
}

const phase1 = [
  { match: /the state table tests of step 2 green/, run(ctx) {
    const files = ctx.list('src/walk').filter((f) => /\.test\.ts$/.test(f)).sort();
    if (files.length === 0) return notThere('no test file of the state table exists yet (src/walk/*.test.ts)');
    if (!ctx.exists('node_modules/vitest')) return notThere('vitest is not installed: run npm ci');
    const got = ctx.run('npx', ['vitest', 'run', ...files]);
    const text = String(got.out).replace(/\u001b\[[0-9;]*m/g, '');
    if (ctx.keep) ctx.keep('walk-tests.txt', text);
    const tests = (text.match(/\n\s*Tests\s+(.+)/) || [])[1];
    const what = `${files.length} file(s) under src/walk: ${tests ? `tests ${short(tests, 40)}` : short(text.trim().split('\n').slice(-1)[0] || 'no output', 90)}`;
    return got.code === 0 ? pass(what) : fail(`ended ${got.code}; ${what}`);
  } },
  { match: /the cut list adds up to at most `film\.bodySeconds` and names a picture for every shot/, run(ctx) {
    const cut = readCutFor(ctx);
    if (cut.missing) return notThere(cut.missing);
    const { problems, checked } = cut.got;
    // The two points this gate line names are told first: the length of the body, and a picture for every shot.
    const own = problems.find((p) => /over film\.bodySeconds|no picture|picture of keys/.test(p));
    if (problems.length) return fail(`${problems.length} fault(s) in ${CUT_LIST}, ${own ? 'among them' : 'the first'}: ${short(own || problems[0], 110)}`);
    if (cut.stale.length) return fail(`not as the shots now stand: ${cut.stale.join(', ')} (npm run cut -- --keep)`);
    const pictures = new Set(checked.shots.map((s) => s.picture)).size;
    return pass(`${checked.shots.length} shots in ${checked.body.bars} bars add up to ${checked.body.seconds} s of at most ${checked.body.atMostSeconds}; every shot names a picture of keys (${pictures} pictures); ${CUT_WORDS} is as the shots stand`);
  } },
  { match: /the rough cut is attached to a delivered status, with its measured length/, run(ctx) {
    const line = roughCutLine(ctx);
    if (!line) return fail(`the Session log of kit/PROGRESS.md holds no line with the rough cut's file name ("${ctx.config.export.files.previewRoughCut}"), the words "attached", "delivered", "status" and "MEASURED", and its length as "<number> seconds"`);
    const frame = 1 / ctx.config.film.fps;
    if (line.seconds > ctx.config.film.bodySeconds + frame) return fail(`the rough cut logged is ${line.seconds} s long, over film.bodySeconds (${ctx.config.film.bodySeconds})`);
    const cut = readCutFor(ctx);
    const body = cut.got && cut.got.checked ? cut.got.checked.body.seconds : null;
    if (body === null) return fail(`the rough cut is logged (${line.seconds} s), and ${CUT_LIST} does not stand, so its length cannot be held against the list`);
    if (Math.abs(line.seconds - body) > frame) return fail(`the rough cut logged is ${line.seconds} s long and the cut list is ${body} s: the rough cut is not of this list`);
    return pass(`logged: "${short(line.row.replace(/^- /, ''), 120)}"; ${line.seconds} s, as the cut list (${body} s)`);
  } },
  { match: /the question for the prompt text asked once/, run(ctx) {
    const rows = promptQuestionLines(ctx);
    if (rows.length === 0) return fail('the Session log of kit/PROGRESS.md holds no line with the words "the question for the prompt text asked", "Decision needed:" and "FOR THE MANAGER:"');
    if (rows.length > 1) return fail(`the Session log of kit/PROGRESS.md holds ${rows.length} such lines: the question is asked once`);
    return pass(`asked once; logged: "${short(rows[0].replace(/^- /, ''), 120)}"`);
  } },
];

// ---- Phase 2 ----------------------------------------------------------------------------------
// kit/08-BUILD-ORDER.md, Phase 2 · Engine and blockout. A line whose tool or record does not exist yet reads
// "not there" and says what it waits for. A record that is there and broken reads FAIL.

/** What the Phase 2 lines read of `tools.gate.phase2`. */
function phase2Settings(ctx) {
  const g = ctx.config?.tools?.gate?.phase2 ?? {};
  const wrong = ['walkReports', 'walkReportFormat', 'walkNotes'].filter((k) => typeof g[k] !== 'string' || !g[k]);
  if (wrong.length) throw new Error(`config/showcase.json does not hold tools.gate.phase2.${wrong.join(', tools.gate.phase2.')}`);
  return g;
}

/** The reports `npm run walk` left: { file, report } each, or { file, broken } for one that cannot be read. */
export function walkReports(ctx) {
  const g = phase2Settings(ctx);
  return ctx.list(g.walkReports).filter((f) => /\.report\.json$/.test(f)).sort().map((file) => {
    try {
      const report = JSON.parse(ctx.read(file));
      if (report?.format !== g.walkReportFormat || typeof report.endedIn?.tableState !== 'string' || !Array.isArray(report.setBacks) || typeof report.take?.minutes !== 'number') return { file, broken: `is no report of the format ${g.walkReportFormat}` };
      return { file, report };
    } catch { return { file, broken: 'cannot be read as JSON' }; }
  });
}

/** The state the walk ends in, as the walk's own notes name it; null when they do not. */
export function lastStateOf(ctx) {
  const text = ctx.read(phase2Settings(ctx).walkNotes) || '';
  return (text.match(/\bends in `([^`]+)`/) || [])[1] ?? null;
}

/** The first line of the progress file that holds every word, as { row } or null. */
const loggedRow = (ctx, words) => logged(ctx.read('kit/PROGRESS.md') || '', words);
const quoted = (row) => `logged: "${short(row.replace(/^- /, ''), 120)}"`;
/** A check that needs the tests green: the tests' own result where they do not pass, else null. */
const testsHold = (ctx, what) => { const got = ctx.tests(); return got.status === PASS ? null : { status: got.status, evidence: `${what}: ${got.evidence}` }; };

/** The reports of the whole route among those played on the rooms of the site: no set-back, ended in the walk's last state. */
const routeOf = (site, last) => site.filter((r) => r.report.setBacks.length === 0 && r.report.endedIn.tableState === last);

export function walkLine(ctx) {
  const missing = toolMissing(ctx, 'walk');
  if (missing) return notThere(`waits for npm run walk on this branch: ${missing}`);
  const g = phase2Settings(ctx);
  const all = walkReports(ctx);
  if (all.length === 0) return notThere(`waits for the reports of npm run walk in ${g.walkReports}/: the kept list of the whole route and one list for each of the ${ctx.config.danger.causes.length} causes of danger.causes`);
  const broken = all.filter((r) => r.broken);
  if (broken.length) return fail(`${broken.map((r) => `${r.file} ${r.broken}`).join('; ')}`);
  const site = all.filter((r) => !r.report.standIn);
  if (site.length === 0) return notThere(`waits for the rooms of the site: all ${all.length} report(s) in ${g.walkReports}/ were played on a stand-in world (${short(String(all[0].report.standIn), 70)})`);
  const last = lastStateOf(ctx);
  if (!last) return notThere(`waits for ${g.walkNotes} to name the state the walk ends in (a sentence with "ends in \`<state>\`")`);
  const route = routeOf(site, last);
  if (route.length === 0) return fail(`no list with no set-back ends in \`${last}\`; the lists ended in: ${short(site.map((r) => `${r.file.split('/').pop()} in \`${r.report.endedIn.tableState}\` with ${r.report.setBacks.length} set-back(s)`).join(', '), 200)}`);
  const causes = ctx.config.danger.causes;
  const seen = new Set(site.flatMap((r) => r.report.setBacks.map((e) => e.cause)));
  const badEvent = site.flatMap((r) => r.report.setBacks.filter((e) => !Number.isInteger(e.cause) || e.cause < 0 || e.cause >= causes.length || !Array.isArray(e.point)).map(() => r.file));
  if (badEvent.length) return fail(`a set-back in ${[...new Set(badEvent)].join(', ')} names no cause of danger.causes or no point`);
  const unproved = causes.map((c, i) => ({ c, i })).filter(({ i }) => !seen.has(i));
  if (unproved.length) return fail(`no list takes the set-back of: ${short(unproved.map(({ c }) => c.what).join('; '), 200)} (${causes.length - unproved.length} of ${causes.length} causes of danger.causes have a list)`);
  const tests = testsHold(ctx, 'where each set-back list ends is held by the walk\'s own tests');
  if (tests) return tests;
  return pass(`${route[0].file.split('/').pop()} ends in \`${last}\` with no set-back after ${route[0].report.take.minutes.toFixed(2)} min; every one of the ${causes.length} causes of danger.causes has a list that takes its set-back (${site.length} reports, none on a stand-in world); where each ends is held by the walk's own tests, which are green`);
}

/** The line beside the four that the world's run of `npm run determinism` gets. */
export const WORLD_DETERMINISM_LINE = 'the world\'s `determinism` run green';

/**
 * `npm run determinism` again, where the page draws the world: the take of the whole route, as `npm run walk` wrote it
 * beside its report, played in fresh browser processes, the tool's own frames alone, in a run and out of order. The
 * four stay as the kit names them and this run is a fifth line of the phase's gate (the manager's word of Dec 3, 2026,
 * 1:34 PM MT, in the lead's note of 1:43 PM MT). The plain run draws the heavy test scene from a stand-in take: no
 * room, no hand and no floating word is in its frames, so it never stands in for this line.
 */
export function worldDeterminismLine(ctx) {
  const missing = toolMissing(ctx, 'determinism');
  if (missing) return notThere(`npm run determinism: ${missing}`);
  const g = phase2Settings(ctx);
  const last = lastStateOf(ctx);
  const route = last ? routeOf(walkReports(ctx).filter((r) => !r.broken && !r.report.standIn), last) : [];
  if (route.length === 0) return notThere(`waits for the take of the whole route: no report of npm run walk in ${g.walkReports}/ was played on the rooms of the site and ends in the walk's last state with no set-back`);
  const take = route[0].file.replace(/\.report\.json$/, '.take.json');
  if (!ctx.exists(take)) return notThere(`waits for the take npm run walk writes beside ${route[0].file}: ${take} is not there`);
  const said = (rows) => [rows.find((r) => /^take hash /.test(r)), rows.find((r) => /^determinism: (PASS|FAIL)/.test(r))].filter(Boolean).join('; ');
  return runTool(ctx, 'determinism', ['--scene', WORLD_ADDRESS.scene, '--take', take], said);
}

// The line "every part registered" (kit/08-BUILD-ORDER.md, Phase 2), as addendum 014, rule 6, reads it whole: it
// passes "when every part has its row and every row's state is `stand-in`, `built` or `fallback`", and "only if every
// `built` row also holds by rule 54 and passes rule 56, and every `fallback` row is one by the fallback chain". It
// fails "on a part without a row, on a state that is none of the three, on a `built` row that does not hold by rule 54
// or fails rule 56, and on a `fallback` row that is none by the fallback chain". "A mark stands beside a row's state
// and is no state": a row that carries the mark of the stop's frames (kit/05-ARCHITECTURE.md, Placeholders) or of an
// ended part (addendum 012, rule 7) "as those two have it does not fail for its mark". (The manager's mail of Dec 3,
// 2026, 5:49 PM MT, the lead's note n1810, read the line so for the three states, which it called marks.)
// What a row must hold is read by parts-core.mjs, the same check as npm run parts; here git is asked which files it
// tracks, once and only where a built row stands, and no answer is a fault. A row that carries the mark of an ended
// part is counted apart and in no state's count (addendum 012, rule 7); the same check as npm run parts says whether
// its mark stands as that rule has it: a row of which no kept record lists the stand-ins fails.
export function partsLine(ctx) {
  const settings = partsSettings(ctx.config);
  const under = (path) => ctx.list(path);
  let known;
  const tracked = (path) => {
    if (known === undefined) {
      let got = null;
      try { got = ctx.run('git', ['ls-files', '-z']); } catch { got = null; }
      known = got && got.code === 0 && typeof got.out === 'string' ? new Set(got.out.split('\0').filter(Boolean)) : null;
    }
    return known === null ? null : known.has(path);
  };
  const repo = {
    tracked,
    trackedUnder: (folder) => (tracked(folder) === null ? null : [...known].filter((path) => path.startsWith(`${folder}/`)).sort()),
    behindHead: (commit) => {
      let got = null;
      try { got = ctx.run('git', ['merge-base', '--is-ancestor', `${commit}^{commit}`, 'HEAD']); } catch { got = null; }
      if (!got || typeof got.code !== 'number') return null;
      return got.code === 0;
    },
    within: (commit, of) => {
      let got = null;
      try { got = ctx.run('git', ['merge-base', '--is-ancestor', `${commit}^{commit}`, `${of}^{commit}`]); } catch { got = null; }
      return got && got.code === 0 ? true : got && got.code === 1 ? false : null;
    },
    exists: (path) => ctx.read(path) !== null,
    isFolder: (path) => under(path).length > 0,
    read: (path) => ctx.read(path),
    sha256: (path) => ctx.sha256(path),
    folders: (path) => [...new Set(under(path).map((f) => f.slice(path.length + 1)).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))].sort(),
  };
  const onDisk = ctx.read(settings.register);
  if (onDisk === null) return fail(`${settings.register} is missing`);
  let before = null;
  try { before = JSON.parse(onDisk); } catch { return fail(`${settings.register} cannot be read as JSON`); }
  const got = gatherParts({ settings, repo, before, head: { about: before?.about ?? null, started: before?.started ?? null, marks: before?.marks ?? null } });
  if (got.faults.length) return fail(`${got.faults.length} fault(s) in the lists of parts, the first: ${short(got.faults[0], 140)}`);
  if (got.waits.length) return notThere(`waits for the list of parts (${settings.file}) of ${got.waits.length} of ${settings.units.length} units, whose folder is not there yet: ${short(got.waits.map((w) => (typeof w === 'string' ? w : w.unit)).join(', '), 160)}`);
  if (registerText(got.register) !== onDisk) return fail(`${settings.register} is not as the folders' lists now stand: run npm run parts`);
  const rows = Object.entries(got.register.units).flatMap(([unit, body]) => body.parts.map((row) => ({ unit, ...row })));
  const empty = settings.units.filter((unit) => !rows.some((row) => row.unit === unit));
  if (empty.length) return fail(`a unit lists no part: ${empty.join(', ')}`);
  const live = rows.filter((row) => !isEnded(settings, row));
  const counts = statesOf(settings).map((state) => `${live.filter((row) => row.state === state).length} \`${state}\``).join(', ');
  const ended = rows.length - live.length;
  // A mark stands beside a row's state and is no state (addendum 014, rule 6): the rows that carry one are named, and none fails for it.
  const marked = settings.marks.map((mark) => [mark, live.filter((row) => row.mark === mark).length]).filter(([, n]) => n > 0);
  const markedSays = marked.length === 0 ? '' : `; ${marked.map(([mark, n]) => `${n} row(s) carry the mark \`${mark}\``).join(', ')} beside their state, which fails no row`;
  const endedSays = ended === 0 ? '' : `; ${ended} row(s) carry the mark \`${settings.endedMark}\` and are counted apart: each is ended by name in the addendum it gives, its commit lies behind the head, its id stands in no tracked file of the source but its own list, the layout holds no solid of its name and leaves nothing open for it, and the newest kept record that lists the stand-ins of its unit holds none of them among the stand-ins it was drawn from (addendum 012, rule 7); the first: ${short(got.ended.lines[0]?.says ?? '', 200)}`;
  return pass(`${rows.length} parts of ${settings.units.length} units in ${settings.register}: ${counts}; every row's state is one of the ${statesOf(settings).length} and holds what that state asks (addendum 014, rule 6; addendum 005, rules 54 to 56), git holds the files of every built row, and the register is as the folders' lists stand${markedSays}${endedSays}`);
}

export function judgedLine(ctx) {
  const sizeOf = (id) => { const file = ctx.config.keys?.[id]?.file; const head = file ? ctx.bytes(file, 33) : null; const size = head ? pngSize(head) : null; return size ? { width: size.width, height: size.height } : null; };
  const check = judgedCheck(ctx.config, judgedList(ctx.config, sizeOf), ctx.read(ctx.config.tools.judged.progress) || '');
  if (check.ok) return pass(check.text);
  return /nothing is written under it yet/.test(check.text) ? notThere(`waits for the list under its heading: ${check.text}`) : fail(check.text);
}

/**
 * The length of the performer's first whole take, from its logged line: { row, minutes } or null. The take is measured
 * again when it is mended, so the last line that holds the words is read (the lead's word, Dec 3, 2026).
 */
export function firstTakeLine(ctx) {
  const row = loggedLast(ctx.read('kit/PROGRESS.md') || '', ['first whole take', 'walk.minPlayMinutes', /\d+(\.\d+)? min/]);
  if (!row) return null;
  return { row, minutes: Number(row.match(/(\d+(?:\.\d+)?) min/)[1]) };
}

const phase2 = [
  { match: /^build, tests, `determinism` and `hostcheck` green$/, run(ctx) {
    return [
      { line: 'build green', ...runTool(ctx, 'build') },
      { line: 'tests green', ...ctx.tests() },
      { line: '`determinism` green', ...runTool(ctx, 'determinism') },
      { line: '`hostcheck` green', ...runTool(ctx, 'hostcheck') },
      { line: WORLD_DETERMINISM_LINE, ...worldDeterminismLine(ctx) },
    ];
  } },
  { match: /`npm run walk` ends in the last state from inputs/, run: walkLine },
  { match: /the three logs can be passed green/, run(ctx) {
    const missing = toolMissing(ctx, 'walk');
    if (missing) return notThere(`waits for npm run walk on this branch: ${missing}`);
    const row = loggedRow(ctx, ['three logs', 'line', 'swing', 'phase', 'width', 'MEASURED']);
    if (!row) return notThere('waits for the line of kit/PROGRESS.md that logs the pass of the three logs: one line with the words "three logs", the builder\'s "line", the "swing" with its time, its "phase" and its "width", and "MEASURED"');
    if (!/swing[^,;.\d]{0,30}\d+(\.\d+)? s\b/.test(row)) return fail(`the line on the three logs gives no time of the swing as "swing <number> s": "${short(row, 110)}"`);
    return testsHold(ctx, 'the lists of the three logs run in the tests') ?? pass(`${quoted(row)}; the lists run in the tests, which are green`);
  } },
  { match: /the pick-up message tests green/, run(ctx) {
    const row = loggedRow(ctx, ['pick-up message', 'stills', 'both views', 'letter size']);
    if (!row) return notThere('waits for the line of kit/PROGRESS.md on the pick-up messages test: one line with the words "pick-up message", "stills", "both views" and "letter size", naming the kept stills as files');
    const stills = [...row.matchAll(/`([^`]+\.png)`/g)].map((m) => m[1]);
    if (stills.length < 2) return fail(`the line names ${stills.length} kept still(s) as a file in backticks; the messages are kept in both views: "${short(row, 100)}"`);
    const gone = stills.filter((f) => !ctx.exists(f));
    if (gone.length) return fail(`a kept still the line names is not there: ${gone.join(', ')}`);
    if (!/letter size[^.;]*?\d/.test(row)) return fail(`the line gives no number for the letter size the reading test set: "${short(row, 110)}"`);
    return testsHold(ctx, 'the pick-up message tests') ?? pass(`${quoted(row)}; ${stills.length} kept stills are there; the tests are green`);
  } },
  { match: /the creature checks of step 5 green/, run(ctx) {
    const folder = ctx.config.tools.parts.folders.creatures;
    const without = Object.keys(ctx.config.creatures).filter((id) => ctx.config.units[id] && ctx.list(`${folder}/${id}`).length === 0);
    if (without.length) return notThere(`waits for the creatures as grey rigs: no file under ${without.map((id) => `${folder}/${id}/`).join(', ')}`);
    const row = loggedRow(ctx, ['creature checks', 'no foot slides', 'MEASURED']);
    if (!row) return notThere('waits for the line of kit/PROGRESS.md on the creature checks of step 5: one line with the words "creature checks", "no foot slides" and "MEASURED"');
    return testsHold(ctx, 'the creature checks run in the tests') ?? pass(`${quoted(row)}; the tests are green`);
  } },
  { match: /the length of the performer's first whole take recorded beside `walk\.minPlayMinutes`/, run(ctx) {
    const took = firstTakeLine(ctx);
    const least = ctx.config.walk.minPlayMinutes;
    if (!took) return notThere('waits for the line of kit/PROGRESS.md on the performer\'s first whole take: one line with the words "first whole take" and "walk.minPlayMinutes" and its length as "<number> min"');
    if (took.minutes >= least) return pass(`${took.minutes} min, not under walk.minPlayMinutes (${least}); ${quoted(took.row)}`);
    const text = ctx.read('kit/PROGRESS.md') || '';
    const fallback = loggedLast(text, ['first whole take', 'fallback', 'measured again', /\d+(\.\d+)? min/]);
    if (!fallback) return fail(`the take is ${took.minutes} min, under walk.minPlayMinutes (${least}), and no line logs the fallback of step 6 taken and the take measured again (the words "first whole take", "fallback", "measured again" and "<number> min")`);
    const again = Number(fallback.match(/(\d+(?:\.\d+)?) min(?![\s\S]*\d+(?:\.\d+)? min)/)?.[1] ?? fallback.match(/(\d+(?:\.\d+)?) min/)[1]);
    if (again >= least) return pass(`${took.minutes} min at first, ${again} min after the fallback of step 6, not under walk.minPlayMinutes (${least}); ${quoted(fallback)}`);
    // Addendum 006, rule 6: the line to the manager goes by mail, never into a status; the log holds that it went.
    const told = loggedLast(text, ['first whole take', 'still short', 'manager', 'sent', /\d+(\.\d+)? min/]);
    if (!told) return fail(`the take is still short after the fallback (${again} min of ${least}) and no line of kit/PROGRESS.md logs the line to the manager as sent (the words "first whole take", "still short", "manager", "sent" and the length; addendum 006, rule 6: it goes by mail)`);
    return pass(`short, which does not hold this gate: ${again} min after the fallback, of walk.minPlayMinutes (${least}); the line to the manager is logged as sent: "${short(told.replace(/^- /, ''), 90)}"`);
  } },
  { match: /the blockout plays from the deployed address/, run(ctx) {
    const live = statusLine(ctx.read('kit/PROGRESS.md') || '', 'Live address');
    const address = live && !isNone(live) ? (live.match(/https?:\/\/[^\s),]+/) || [])[0] : null;
    if (!address) return notThere('waits for the "Live address:" line of the Status of kit/PROGRESS.md to name an address');
    const row = loggedRow(ctx, ['blockout', 'plays', address, 'MEASURED']);
    if (!row) return notThere(`waits for the line of kit/PROGRESS.md that logs the blockout played at ${address}: one line with the words "blockout", "plays", the address and "MEASURED"`);
    return pass(quoted(row));
  } },
  { match: /^every part registered$/, run: partsLine },
  { match: /^judged list written$/, run: judgedLine },
];

// ---- Phase 3 ----------------------------------------------------------------------------------
// kit/08-BUILD-ORDER.md, Phase 3 · The look sample (quality team). What a check looks for is read from the kit's
// own sentences of that phase and from the config: the file, the heading or the list a sentence names is taken
// from the sentence, so a changed kit changes the check. A record that is not there yet reads "not there" and
// says what it waits for; one that is there and wrong reads FAIL.

const PROGRESS = 'kit/PROGRESS.md';
/** Where the addenda lie (kit/00-README.md, Which file wins): parts-core.mjs holds the path, a path of the kit that no key of the config holds. */
export { ADDENDA };
/** The two words of the kit's sentence on the Look lock that every such section holds: "settings, what worked and its cost". */
const LOOK_LOCK_WORDS = ['settings', 'cost'];
/** A number with its word, as kit/PROGRESS.md, Units, writes one: "6, clear". */
const NUMBER_AND_WORD = /(?:^|[^\d.,])(\d+(?:\.\d+)?), ([a-z]+)/i;
/** A place: three numbers in brackets. */
const PLACE = /[[(]\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*[\])]/;

/** The text of one phase of the build order, from its heading to the next; '' when it is not there. */
export function phaseText(buildOrderText, phase) {
  const rows = buildOrderText.split('\n');
  const head = rows.findIndex((r) => new RegExp(`^## Phase ${phase} · `).test(r));
  if (head < 0) return '';
  let end = rows.findIndex((r, i) => i > head && /^## /.test(r));
  if (end < 0) end = rows.length;
  return rows.slice(head, end).join('\n');
}
const phase3Text = (ctx) => phaseText(ctx.read('kit/08-BUILD-ORDER.md') || '', 3);

/** The look-sample unit: the one unit of `units` that reads lookSample true. */
export function lookSampleUnit(config) {
  const ids = Object.keys(config.units ?? {}).filter((id) => config.units[id]?.lookSample === true);
  if (ids.length !== 1) throw new Error(`units holds ${ids.length} unit(s) with lookSample true; the look sample is one unit`);
  return ids[0];
}

/** The views of the look sample that stand beside a picture: the stills of Review stop 1. [[id, view]]. */
export function sampleViews(config) {
  const unit = lookSampleUnit(config);
  return Object.entries(config.views ?? {}).filter(([, view]) => view.unit === unit && !besideNone(view));
}

/** The test views that stand at no picture's camera and that the builder places: a view beside none whose unit has no view beside a picture. */
export function placedViews(config) {
  const views = Object.entries(config.views ?? {});
  return views.filter(([, view]) => config.units?.[view.unit] && besideNone(view) && !views.some(([, other]) => other !== view && other.unit === view.unit && !besideNone(other))).map(([id]) => id);
}

/** The recipes the Look lock holds, by the kit's sentence: ["black water", ...]; [] where the sentence is not found. */
export function recipesOf(text) {
  const list = (text.match(/recipes for ([^.]+?), for the units of Phase/) || [])[1];
  if (!list) return [];
  const items = list.split(/,\s*/);
  const last = items.pop();
  const at = last.lastIndexOf(' and ');
  return [...items, ...(at < 0 ? [last] : [last.slice(0, at), last.slice(at + 5)])].map((s) => s.trim().replace(/^the /, '')).filter(Boolean);
}

/** The method tests of the phase, by the kit's own list: [{ name, method, notRun }]. `notRun` says why a test is not run, where the kit's line says so of a key and the key reads so. */
export function methodTestsOf(text, config) {
  const rows = text.split('\n');
  const head = rows.findIndex((r) => /^The method tests of this phase\./.test(r));
  const out = [];
  for (let i = head + 1; head >= 0 && i < rows.length; i += 1) {
    if (!rows[i].trim()) { if (out.length) break; continue; }
    const row = rows[i].match(/^- ([^(:]+?) \(([^)]+)\): (.*)$/);
    if (!row) break;
    const off = row[3].match(/While `([\w.]+)` reads "([^"]+)", this test is not run/);
    const value = off ? off[1].split('.').reduce((at, key) => at?.[key], config) : undefined;
    out.push({ name: row[1].trim(), method: row[2].trim(), notRun: off && value === off[2] ? `${off[1]} reads "${off[2]}"` : null });
  }
  return out;
}

/** The heading of the Look lock, as the gate's own line quotes it. */
function lookLockHeading(ctx) {
  const gate = gateOf(ctx.read('kit/08-BUILD-ORDER.md') || '', 3);
  return ((gate?.lines ?? []).map((line) => line.match(/^"([^"]+)" written$/)).find(Boolean) || [])[1] ?? null;
}

/** What is committed under the folders `npm run keep` copies into: a set of paths, or null when git does not answer. */
function committedKept(ctx) {
  const got = ctx.run('git', ['ls-tree', '-r', '--name-only', '-z', 'HEAD', '--', ...ctx.config.tools.keep.folders]);
  return got.code === 0 ? new Set(String(got.out).split('\0').map((f) => f.trim()).filter(Boolean)) : null;
}

/** The state a view names, as { preset, tick }; null where it names none or it cannot be read. */
const stateOf = (view) => (view?.state && typeof view.state.preset === 'string' && view.state.preset && Number.isInteger(view.state.tick) && view.state.tick >= 0 ? { preset: view.state.preset, tick: view.state.tick } : null);

/** The kept comparison images that are committed: [{ file, record }], the record of `npm run keep` over the record of `npm run compare`. */
function keptComparisons(ctx, committed) {
  return [...committed].filter((f) => f.endsWith('.record.json')).sort().map((file) => { try { return { file, record: JSON.parse(ctx.read(file)) }; } catch { return { file, record: null }; } })
    .filter((r) => r.record?.tool === 'keep' && r.record.madeWith?.record?.tool === 'compare');
}

/**
 * Why one kept comparison image does not count for a picture; null where it counts. `picture` is the id of the picture and `sha256` its
 * hash as `from` (keys, or keysPending) has it. `view` is the view whose still it is, with its id; null for a compare still, of no view.
 */
function keptComparisonFault(ctx, committed, { file, record }, { id, view, picture, sha256, from = 'keys' }) {
  const made = record.madeWith.record;
  if (typeof record.kept !== 'string' || !committed.has(record.kept)) return `${file} names ${record.kept ?? 'no file'}, which is not committed`;
  if (ctx.sha256(record.kept) !== record.sha256 || made.sha256 !== record.sha256) return `${record.kept} is not the file its records name (another sha256)`;
  if (made.standIn === true) return `${record.kept} is of a stand-in, by the still's own record`;
  if (made.standIn !== false) return `${record.kept} does not say whether its still is a stand-in: ${typeof made.standInSays === 'string' && made.standInSays ? made.standInSays : 'its record holds no word of it'}`;
  const beside = (made.pictures ?? []).find((p) => p.what === picture);
  if (!beside || beside.sha256 !== sha256) return `${record.kept} does not stand beside ${picture} as ${from} has it`;
  // A compare still (npm run compare -- --key): a frame beside a further picture, of no view. No view names a state for it.
  if (view === null) return null;
  // The still is of this view, drawn in the state the view names: its preset and its tick (views.<view>.state).
  const want = stateOf(view);
  if (!want) return `views.${id}.state is not in the config as { preset, tick }: the state the still of ${record.kept} is judged in cannot be held`;
  const got = made.still?.state ?? null;
  if (made.still?.view !== id || !got) return `${record.kept}: the record of its still does not say that it is of ${id} and in which state it was drawn (npm run still -- --scene <scene> --view ${id} writes both)`;
  if (got.preset !== want.preset || got.tick !== want.tick) return `${record.kept}: its still was drawn in the preset ${got.preset} at tick ${got.tick}, and views.${id}.state names the preset ${want.preset} at tick ${want.tick}`;
  // Only a still whose own record says it was drawn in the state its view names is judged (the lead's ruling of Dec 3, 2026, 7:19 PM MT).
  if (made.still.ofState !== true) return `${record.kept}: the record of its still does not say that it was drawn in the state its view names (still.ofState is ${made.still.ofState === false ? 'false: a working still, never the judged one' : 'not there: the still was drawn before that word'}); draw it again (npm run still -- --scene <scene> --view ${id})`;
  return null;
}

export function comparisonLine(ctx) {
  const { config } = ctx;
  const wanted = sampleViews(config);
  if (wanted.length === 0) return fail(`no view of \`${lookSampleUnit(config)}\` stands beside a picture in views: there is nothing to compare`);
  const committed = committedKept(ctx);
  if (!committed) return fail('git ls-tree did not run: what is committed cannot be read');
  const kept = keptComparisons(ctx, committed);
  const waits = []; const faults = []; const fine = [];
  for (const [id, view] of wanted) {
    const of = kept.filter((r) => r.record.madeWith.record.view === id);
    if (of.length === 0) { waits.push(id); continue; }
    const why = of.map((one) => keptComparisonFault(ctx, committed, one, { id, view, picture: view.beside, sha256: config.keys?.[view.beside]?.sha256 }));
    const good = why.indexOf(null);
    if (good >= 0) fine.push(`${id} beside ${view.beside} (${of[good].record.kept})`); else faults.push(why[why.length - 1]);
  }
  // "The two stills of the look sample ... are taken at one tick, and that tick fixes the state of the world for both" (kit/08-BUILD-ORDER.md, Phase 3).
  const states = wanted.map(([id, view]) => [id, stateOf(view)]).filter(([, state]) => state);
  const apart = states.find(([, state]) => state.preset !== states[0][1].preset || state.tick !== states[0][1].tick);
  if (apart) faults.unshift(`views.${states[0][0]}.state (the preset ${states[0][1].preset} at tick ${states[0][1].tick}) and views.${apart[0]}.state (the preset ${apart[1].preset} at tick ${apart[1].tick}) name two states, and the stills of the look sample are taken at one tick`);
  if (faults.length) return fail(short(faults.join('; '), 260));
  if (waits.length) return notThere(`waits for the comparison image of ${waits.join(' and of ')}, kept and committed (${fine.length} of ${wanted.length} are there): npm run compare -- --view <view> --still <its still> --number NN, then npm run keep into one of ${config.tools.keep.folders.join(', ')}, then a commit`);
  return pass(`${fine.length} comparison images committed, none of a stand-in, each still drawn in the state its view names (the preset ${states[0][1].preset} at tick ${states[0][1].tick}): ${fine.join('; ')}`);
}

export function lookLockLine(ctx, line) {
  const heading = (String(line).match(/"([^"]+)"/) || [])[1];
  if (!heading) return fail('the line of the kit quotes no heading');
  const text = section(ctx.read(PROGRESS) || '', heading);
  if (isNone(text)) return notThere(`waits for the section "${heading}" of ${PROGRESS}: ${text ? `it reads "${short(text, 20)}"` : 'nothing stands under that heading'}`);
  const recipes = recipesOf(phase3Text(ctx));
  if (recipes.length === 0) return fail('the kit\'s sentence on the Look lock names no recipes ("recipes for ..., for the units of Phase 4"), so the check cannot read what the section must hold');
  const low = text.toLowerCase();
  const missing = [...LOOK_LOCK_WORDS, ...recipes].filter((word) => !low.includes(word.toLowerCase()));
  if (missing.length) return fail(`"${heading}" does not hold the word(s): ${missing.join(', ')} (the kit asks for settings, what worked and its cost, and a recipe for each of ${recipes.join(', ')})`);
  return pass(`"${heading}" of ${PROGRESS} holds its settings, the cost, and a recipe for each of the ${recipes.length} the kit names (${short(recipes.join(', '), 110)})`);
}

/** How kit/FAULTS.md says a fault is written: the cells of a row, the words for how bad and for the state. */
function faultForm(text) {
  const head = text.split('\n').find((r) => /^\|\s*No\.\s*\|/.test(r));
  const cells = head ? head.split('|').slice(1, -1).map((c) => c.trim()) : [];
  const stateRow = text.split('\n').find((r) => /^- State:/.test(r)) || '';
  const states = [...stateRow.split('.')[0].matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  const bad = (text.split('\n').find((r) => /^- How bad\b/.test(r)) || '').match(/: (\w+), (\w+) or (\w+)/);
  return { cells, states, howBad: bad ? bad.slice(1) : [] };
}

export function faultsLine(ctx, line) {
  const file = (String(line).match(/`([^`]+)`/) || [])[1];
  if (!file) return fail('the line of the kit names no file');
  const unit = lookSampleUnit(ctx.config);
  const text = ctx.read(file);
  if (text === null) return fail(`${file} is missing`);
  const rows = text.split('\n');
  const at = rows.findIndex((r) => new RegExp(`^### \`${escapeRe(unit)}\``).test(r));
  if (at < 0) return fail(`${file} holds no list of \`${unit}\` (a heading that begins "### \`${unit}\`")`);
  let end = rows.findIndex((r, i) => i > at && /^#{2,3} /.test(r));
  if (end < 0) end = rows.length;
  const body = rows.slice(at + 1, end).map((r) => r.trim()).filter(Boolean);
  const numberRow = body.find((r) => /\bnumber\b/i.test(r) && NUMBER_AND_WORD.test(r));
  const faults = body.filter((r) => new RegExp(`^\\|\\s*\`?${escapeRe(unit)}-\\d+\`?\\s*\\|`).test(r));
  const form = 'a line under its heading with the word "number" and the number with its word, as in "6, clear"';
  if (!numberRow && faults.length === 0) return notThere(`waits for the sample's first judged round: the list of \`${unit}\` in ${file} ${body.length === 1 && isNone(body[0]) ? 'reads "none"' : 'holds no fault'} and no line with the sample's number (${form})`);
  if (!numberRow) return fail(`the list of \`${unit}\` in ${file} holds ${faults.length} fault(s) and no line with the sample's number (${form})`);
  const [, number, word] = numberRow.match(NUMBER_AND_WORD);
  if (!(Number(number) >= 1 && Number(number) <= 10)) return fail(`the sample's number reads ${number}; a number is 1 to 10: "${short(numberRow, 90)}"`);
  const { cells, states, howBad } = faultForm(text);
  if (cells.length === 0 || states.length === 0 || howBad.length === 0) return fail(`${file} no longer says how a fault is written (the head of its table, "- How bad" and "- State:"), so its rows cannot be held to it`);
  if (faults.length === 0 && !body.some((r) => /\bno faults?\b/i.test(r))) return fail(`the list of \`${unit}\` in ${file} gives the number ${number} and neither a fault nor the words "no fault"`);
  const wrong = faults.map((r) => r.split('|').slice(1, -1).map((c) => c.trim().replace(/`/g, ''))).filter((c) => c.length !== cells.length || !states.includes(c[cells.indexOf('State')]) || !howBad.includes(String(c[cells.indexOf('How bad')]).toLowerCase())).map((c) => c[0]);
  if (wrong.length) return fail(`not written as ${file} says a fault is (${cells.length} cells; how bad one of ${howBad.join(', ')}; state one of ${states.join(', ')}): ${short(wrong.join(', '), 120)}`);
  const open = faults.filter((r) => r.split('|').slice(1, -1)[cells.indexOf('State')].replace(/`/g, '').trim() === states[0]).length;
  return pass(`the sample's number in ${file}: ${number}, ${word}; ${faults.length} fault(s) of \`${unit}\` listed, ${open} of them ${states[0]}`);
}

export function methodTestsLine(ctx) {
  const tests = methodTestsOf(phase3Text(ctx), ctx.config);
  if (tests.length === 0) return fail('the kit\'s list "The method tests of this phase" is not found, so the check cannot read which tests there are');
  const heading = lookLockHeading(ctx);
  const progress = ctx.read(PROGRESS) || '';
  const lock = heading ? section(progress, heading).split('\n') : [];
  return tests.map(({ name, method, notRun }) => {
    const line = `method test, ${name} (${method}): its result recorded, or its fallback logged`;
    if (notRun) return { line, ...pass(`not run, as the kit has it while ${notRun}`) };
    const begins = new RegExp(`^\\s*[-*]?\\s*${escapeRe(name)}\\b(.*)$`, 'i');
    const row = lock.find((r) => begins.test(r));
    if (row) return { line, ...(/\d/.test(row.match(begins)[1]) ? pass(`its line in "${heading}": "${short(row.replace(/^\s*[-*]\s*/, ''), 110)}"`) : fail(`its line in "${heading}" gives no number: "${short(row, 110)}"`)) };
    const fallback = loggedLast(progress, ['method test', new RegExp(`\\b${escapeRe(name)}\\b`, 'i'), 'fallback', 'manager']);
    if (fallback) return { line, ...pass(`its fallback is logged: "${short(fallback.replace(/^- /, ''), 110)}"`) };
    return { line, ...notThere(`waits for its line in "${heading}" of ${PROGRESS} (a line that begins with "${name}" and gives its number), or for the line that logs its fallback (the words "method test", "${name}", "fallback" and "manager")`) };
  });
}

export function placedViewsLine(ctx) {
  const where = phase3Text(ctx).match(/records the place and the tick of each in `([^`]+)` under "([^"]+)"/);
  if (!where) return fail('the kit\'s sentence on the two test views (it "records the place and the tick of each in `<file>` under \\"<heading>\\"") is not found');
  const [, file, heading] = where;
  const views = placedViews(ctx.config);
  if (views.length === 0) return fail('views holds no test view that stands at no picture\'s camera (beside "none", in a unit with no view beside a picture)');
  const rows = section(ctx.read(file) || '', heading).split('\n');
  const waits = []; const faults = []; const fine = [];
  for (const id of views) {
    const row = rows.filter((r) => r.includes(`\`${id}\``)).pop();
    const tick = row ? row.match(/\btick\s+(\d+)\b/) : null;
    if (!row) waits.push(id);
    else if (!tick) faults.push(`the line on \`${id}\` gives no tick as "tick <whole number>": "${short(row, 80)}"`);
    else if (!PLACE.test(row)) faults.push(`the line on \`${id}\` gives no place as three numbers in brackets: "${short(row, 80)}"`);
    else fine.push(`${id} at tick ${tick[1]}`);
  }
  if (faults.length) return fail(faults.join('; '));
  if (waits.length) return notThere(`waits for the line under "${heading}" of ${file} on ${waits.map((id) => `\`${id}\``).join(' and on ')}: one line a view, with the view's id in backticks, its place as three numbers in brackets and "tick <whole number>" (${fine.length} of ${views.length} are there)`);
  return pass(`recorded under "${heading}" of ${file}, each with its place: ${fine.join('; ')}`);
}

/**
 * What a unit's sheet is made from (`kit/08-BUILD-ORDER.md`, Phase 3: "the unit's rows of `kit/02-SUBJECT.md` ..., its views, its keys and any
 * picture of `keysPending`, its settled points, and its area in `world/layout.json`"), read at the sheet's last commit and in the tree.
 * The files are the ones the sheet itself cites at the head of a line. A file of words is held whole, byte for byte: the sheet copies its
 * lines by their numbers, so a line that moved changes the sheet. The config and the layout are held by value in the parts the sheet copies,
 * the unit's own `build` left out as the sheet leaves it out. What cannot be read counts as changed: the line never passes by silence.
 */
function sheetSourcesSince(ctx, { file, sheet, unit }) {
  const got = ctx.run('git', ['rev-list', '-1', 'HEAD', '--', file]);
  const commit = got.code === 0 ? String(got.out).trim().split('\n')[0] : '';
  if (!/^[0-9a-f]{7,40}$/.test(commit)) return { commit: null, same: [], changed: [`git does not give the last commit of ${file}`] };
  const then = (path) => { const was = ctx.run('git', ['show', `${commit}:${path}`]); return was.code === 0 ? String(was.out) : null; };
  const cited = [...new Set(sheet.split('\n').map((r) => (r.match(/^`([^`\s]+\.[a-z]+)`[,:]/) || [])[1]).filter(Boolean))].sort();
  const same = []; const changed = [];
  if (cited.length === 0) changed.push(`${file} cites no file at the head of a line, so what it is made from cannot be read`);
  const json = (text) => { try { return JSON.parse(text); } catch { return null; } };
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const layoutFile = ctx.config.world?.layout?.path;
  for (const path of cited) {
    const now = ctx.read(path); const was = then(path);
    if (now === null || was === null) { changed.push(`${path} cannot be read ${now === null ? 'in the tree' : `at ${commit.slice(0, 7)}`}`); continue; }
    if (!/\.json$/.test(path)) { (now === was ? same : changed).push(now === was ? `${path} the same bytes` : `${path} (its bytes differ)`); continue; }
    const a = json(was); const b = json(now);
    if (a === null || b === null) { changed.push(`${path} does not parse`); continue; }
    const parts = [];
    if (path === layoutFile) {
      const area = (doc) => (doc.areas || []).find((x) => String(x.id) === String(ctx.config.units[unit]?.area)) ?? null;
      parts.push(['differences', a.differences, b.differences], [`area ${ctx.config.units[unit]?.area}`, area(a), area(b)]);
      if (area(b) === null) { changed.push(`${path} has no area ${ctx.config.units[unit]?.area}`); continue; }
    } else if (b.units && b.units[unit]) {
      const own = (doc) => { const { build, ...rest } = doc.units?.[unit] ?? {}; return rest; };
      parts.push([`units.${unit} without build`, own(a), own(b)]);
      // Its views are the ones the sheet cites and the ones that name the unit; its keys are the ones the sheet cites and the unit names.
      const ids = (pattern) => [...sheet.matchAll(pattern)].map((m) => m[1]);
      const views = (doc) => { const all = doc.views ?? {}; const mine = new Set([...ids(/`views\["([^"]+)"\]`/g), ...Object.keys(a.views ?? {}).filter((id) => a.views[id]?.unit === unit), ...Object.keys(b.views ?? {}).filter((id) => b.views[id]?.unit === unit)]); return [...mine].sort().map((id) => [id, all[id] ?? null]); };
      const keys = (doc) => { const mine = new Set([...ids(/`keys\.([^`\s]+)`/g), ...(a.units?.[unit]?.keys ?? []), ...(b.units?.[unit]?.keys ?? []), ...(a.units?.[unit]?.pending ?? []), ...(b.units?.[unit]?.pending ?? [])]); return [...mine].sort().map((id) => [id, doc.keys?.[id] ?? null]); };
      const was = { views: new Map(views(a)), keys: new Map(keys(a)) };
      for (const [id, view] of views(b)) parts.push([`views["${id}"]`, was.views.get(id), view]);
      for (const [id, key] of keys(b)) parts.push([`keys.${id}`, was.keys.get(id), key]);
      for (const key of ['keysPending', 'settled']) parts.push([key, a[key], b[key]]);
    } else { changed.push(`${path} is neither the config nor the layout, so the check does not know what the sheet copies from it`); continue; }
    const moved = parts.filter(([, x, y]) => !equal(x, y)).map(([name]) => name);
    if (moved.length) changed.push(`${path}: ${moved.join(', ')}`);
    else same.push(`${path}: ${parts.map(([name]) => name).join(', ')} the same by value`);
  }
  return { commit: commit.slice(0, 7), same, changed };
}

export function sheetLine(ctx) {
  const unit = lookSampleUnit(ctx.config);
  const text = phase3Text(ctx);
  const file = (text.match(/writes its sheet, `([^`]+)`/) || [])[1];
  const sections = ((text.match(/The sheet holds the unit's rows of `[^`]+` \(([^)]+)\)/) || [])[1] || '').split(/,\s*/).map((s) => s.trim()).filter(Boolean);
  if (!file || sections.length === 0) return fail('the kit\'s sentences on the sheet (its file, and the rows it holds) are not found, so the check cannot read what the sheet must hold');
  if (!file.endsWith(`/${unit}.md`)) return fail(`the kit names the sheet ${file}, and the look-sample unit of units is \`${unit}\`: two lines that read against each other`);
  return sheetOf(ctx, { unit, file, sections });
}

/** The sheet of one unit, held to what the kit asks of a sheet: it is there, holds the sections the kit names, is committed, and is not left behind by an addendum that names its unit. */
function sheetOf(ctx, { unit, file, sections }) {
  const sheet = ctx.read(file);
  if (sheet === null) return notThere(`waits for ${file}, which its owner writes before work on the unit starts`);
  const headings = new Set(sheet.split('\n').filter((r) => /^## /.test(r)).map((r) => r.slice(3).trim()));
  const missing = sections.filter((s) => !headings.has(s));
  if (missing.length) return fail(`${file} has no section: ${missing.join(', ')} (the kit names ${sections.length})`);
  // "It is made again after any addendum that names the unit": the sheet's last commit is not older than such an addendum's.
  const when = (path) => { const got = ctx.run('git', ['log', '-1', '--format=%ct', '--', path]); const n = Number(String(got.out).trim()); return got.code === 0 && Number.isFinite(n) && n > 0 ? n : null; };
  const made = when(file);
  if (made === null) return fail(`${file} is not committed`);
  // An addendum names the unit by its id in backticks or by its name as units has it ("The boardwalk"), in either case of the letters.
  const name = String(ctx.config.units[unit]?.name ?? '').toLowerCase();
  const names = (text) => text.includes(`\`${unit}\``) || (name !== '' && text.toLowerCase().includes(name));
  const naming = ctx.list(ADDENDA).filter((f) => /\/\d+[^/]*\.md$/.test(f) && names(ctx.read(f) || '')).sort();
  const newer = naming.filter((f) => (when(f) ?? Infinity) > made);
  if (newer.length) {
    // The lead's note n2000 of Dec 3, 2026, 8:03 PM MT, point 2(d): a sheet whose bytes an addendum does not change passes. The check reads
    // what the sheet is made from, at the sheet's last commit and in the tree (`npm run sheet -- --unit <unit>` makes a sheet again: note n2100).
    const since = sheetSourcesSince(ctx, { file, sheet, unit });
    const older = `${file} is older than ${newer.join(', ')}, which name${newer.length === 1 ? 's' : ''} the unit`;
    if (since.changed.length) return fail(`${older}, and since its last commit ${since.commit ?? '(not found)'} this has changed: ${since.changed.join('; ')}: the sheet is made again after any addendum that names the unit`);
    return pass(`${file} holds the ${sections.length} sections the kit names; ${older}, and nothing the sheet is made from has changed since its last commit ${since.commit}, so made again it would hold the same lines: ${since.same.join('; ')}`);
  }
  return pass(`${file} holds the ${sections.length} sections the kit names; committed after the ${naming.length} addend${naming.length === 1 ? 'um' : 'a'} that name${naming.length === 1 ? 's' : ''} \`${unit}\``);
}

/** The words of a key, as the config writes keys: "toneCurve" gives "tone curve". */
const wordsOfKey = (key) => key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

export function lookFileLine(ctx, line) {
  const { look } = ctx.config;
  const named = (String(line).match(/`([^`]+)`/) || [])[1];
  if (named !== look.file) return fail(`the kit's line names ${named} and look.file is ${look.file}: two lines that read against each other`);
  const text = ctx.read(look.file);
  if (text === null) return notThere(`waits for ${look.file}, which the quality team creates in this phase`);
  let data;
  try { data = JSON.parse(text); } catch { return fail(`${look.file} cannot be read as JSON`); }
  const isNote = (key) => key === 'note' || key.endsWith('Note');
  const groups = Object.keys(data.lightGroups ?? {}).filter((key) => !isNote(key));
  const want = look.lightGroups;
  const off = [...want.filter((g) => !groups.includes(g)).map((g) => `no group ${g}`), ...groups.filter((g) => !want.includes(g)).map((g) => `a group ${g} that look.lightGroups does not name`)];
  if (off.length) return fail(`${look.file}, lightGroups: ${off.join('; ')}`);
  const colour = (c) => Array.isArray(c) && c.length === 3 && c.every((n) => typeof n === 'number');
  const bare = want.filter((g) => typeof data.lightGroups[g]?.strength !== 'number' || !colour(data.lightGroups[g]?.colour));
  if (bare.length) return fail(`${look.file}: a light group without a strength or without a colour of three numbers: ${bare.join(', ')}`);
  // The other keys, as look.note lists them in its bracket after the light groups.
  const listed = ((String(look.note).match(/\(strength and colour of each light group, ([^)]+)\)/) || [])[1] || '').split(/,\s*|\s+and\s+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (listed.length === 0) return fail('look.note no longer lists the keys of the file in a bracket that begins "(strength and colour of each light group, ...", so the check cannot read which keys the file must hold');
  const keys = Object.keys(data).filter((key) => !isNote(key));
  const missing = listed.filter((item) => !keys.some((key) => item === wordsOfKey(key) || item.startsWith(`${wordsOfKey(key)} `)));
  if (missing.length) return fail(`${look.file} has no key for: ${missing.join(', ')} (look.note lists ${listed.join(', ')})`);
  return pass(`${look.file} holds the ${want.length} light groups of look.lightGroups, each with its strength and colour, and a key for each of: ${listed.join(', ')} (look.note)`);
}

/** Whether a stand-in is left in the look-sample unit or in a part built for the frames of the stop, by the register and the log. */
function stopStandIns(ctx, stop) {
  const settings = partsSettings(ctx.config);
  const unit = lookSampleUnit(ctx.config);
  let register;
  try { register = JSON.parse(ctx.read(settings.register)); } catch { return fail(`${settings.register} is missing or cannot be read as JSON`); }
  // A row that carries the mark of an ended part is passed over here (addendum 012, rule 7): the line "every part registered" holds its mark to the rule.
  const rows = Object.entries(register?.units ?? {}).flatMap(([of, body]) => (body.parts ?? []).map((row) => ({ ...row, unit: of }))).filter((row) => !isEnded(settings, row));
  const standIn = standInState(settings);
  const own = rows.filter((row) => row.unit === unit);
  if (own.length === 0) return fail(`${settings.register} lists no part of \`${unit}\``);
  const left = own.filter((row) => row.state === standIn);
  if (left.length) return fail(`${left.length} of the ${own.length} parts of \`${unit}\` read \`${standIn}\` in ${settings.register}: ${short(left.map((row) => row.id).join(', '), 150)}`);
  const mark = Object.keys(register.marks ?? {}).find((key) => new RegExp(`\\bReview stop ${stop}\\b`).test(String(register.marks[key])));
  if (!mark) return fail(`${settings.register} names no mark for the parts built for the frames of Review stop ${stop}`);
  const others = rows.filter((row) => row.unit !== unit && row.mark === mark);
  const shown = others.filter((row) => row.state === standIn);
  if (shown.length) return fail(`${shown.length} part(s) of other units that carry the mark \`${mark}\` read \`${standIn}\`: ${short(shown.map((row) => row.id).join(', '), 150)}`);
  if (others.length === 0) return notThere(`waits for the parts of other units that a frame of the stop has in sight: no row of another unit carries the mark \`${mark}\` in ${settings.register} (kit/05-ARCHITECTURE.md, Folders)`);
  const ran = loggedLast(ctx.read(PROGRESS) || '', ['`standins`', `stop ${stop}`, 'every frame', 'MEASURED']);
  if (!ran) return notThere(`waits for the line of ${PROGRESS} that logs the \`standins\` view run on the stop's two stills and two clips: one line with the words "\`standins\`", "stop ${stop}", "every frame" and "MEASURED"`);
  return pass(`none of the ${own.length} parts of \`${unit}\` and none of the ${others.length} parts of other units marked \`${mark}\` reads \`${standIn}\`; logged: "${short(ran.replace(/^- /, ''), 100)}"`);
}

export function reviewLine(ctx, line) {
  const stop = Number((String(line).match(/\bstop (\d+)\b/) || [])[1]);
  const known = (ctx.config.review?.stops ?? []).find((s) => s.id === stop);
  const lines = ['no stand-in is left in the look-sample unit or shows in anything the stop shows', `the \`REVIEW\` block of stop ${stop} delivered`];
  if (!known || known.phase !== 3) return lines.map((one) => ({ line: one, ...fail(`review.stops holds no stop ${stop} of Phase 3, which the kit's line names: two lines that read against each other`) }));
  const standIns = stopStandIns(ctx, stop);
  const row = loggedLast(section(ctx.read(PROGRESS) || '', 'Session log'), ['REVIEW', `stop ${stop}`, 'delivered']);
  let delivered;
  if (!row) delivered = notThere(`waits for the line of the Session log of ${PROGRESS} that logs it: one line with the words "REVIEW", "stop ${stop}" and "delivered"`);
  else if (standIns.status !== PASS) delivered = fail(`logged as delivered, and a review stop never shows a stand-in: the line above is not met; ${quoted(row)}`);
  else delivered = pass(quoted(row));
  return [{ line: lines[0], ...standIns }, { line: lines[1], ...delivered }];
}

const phase3 = [
  { match: /^comparison images committed$/, run: comparisonLine },
  { match: /^"[^"]+" written$/, run: lookLockLine },
  { match: /the sample's number and faults in `[^`]+`/, run: faultsLine },
  { match: /every method test above has its result recorded, or its fallback logged/, run: methodTestsLine },
  { match: /the test views the builder places recorded with their place and tick/, run: placedViewsLine },
  { match: /the sheet of the look-sample unit written/, run: sheetLine },
  { match: /^`[^`]+` created$/, run: lookFileLine },
  { match: /the `REVIEW` block of stop \d+ delivered/, run: reviewLine },
];

// ---- Phase 4 ----------------------------------------------------------------------------------
// kit/08-BUILD-ORDER.md, Phase 4 · The remaining units. A line of the gate has a check here only where the kit says
// where its record lies:
//   a sheet for every unit            `kit/sheets/<unit>.md` (Phase 4, Rules for every unit), held as Phase 3 holds the look sample's;
//   no stand-in left                  the register of parts, `tools.parts.register` (Phase 4, step 4: "its row in `parts/PARTS.json`");
//   parts check green                 `npm run parts`, as the line "every part registered" of Phase 2 reads it;
//   a comparison image a picture      the kept, committed records of `npm run keep` over `npm run compare` (kit/05-ARCHITECTURE.md, The
//                                     helper commands, the rows of compare and keep; kit/06-ASSETS.md: "Kept stills and comparison images (`out/`)");
//   the walk and the set-back lists   the reports of `npm run walk`, as the line of Phase 2 reads them.
// The three other lines have their checks too, by the lead's ruling of where the record of each lies (Dec 9, 2026, 4:16 PM MT,
// under "Phase 4: the three lines whose record lies under out/keep" below): a walker's still for every low view, the escape test of
// step 2 with its numbers, and the log lists on the built `logrun`. So each of the eight lines of this gate has a check.

const phase4Text = (ctx) => phaseText(ctx.read('kit/08-BUILD-ORDER.md') || '', 4);

export function sheetsLine(ctx) {
  const units = Object.keys(ctx.config.units ?? {});
  const pattern = (phase4Text(ctx).match(/writes its sheet, `([^`]*<unit>[^`]*)`/) || [])[1];
  const sections = ((phase3Text(ctx).match(/The sheet holds the unit's rows of `[^`]+` \(([^)]+)\)/) || [])[1] || '').split(/,\s*/).map((s) => s.trim()).filter(Boolean);
  if (!pattern || sections.length === 0) return fail('the kit\'s sentences on the sheets (the file of a unit\'s sheet in Phase 4, and the rows a sheet holds in Phase 3) are not found, so the check cannot read what a sheet must hold');
  if (units.length === 0) return fail('units holds no unit');
  const fileOf = (unit) => pattern.replace('<unit>', unit);
  const got = units.map((unit) => ({ unit, ...sheetOf(ctx, { unit, file: fileOf(unit), sections }) }));
  const faults = got.filter((r) => r.status === FAIL);
  const waits = got.filter((r) => r.status === NOT_THERE);
  if (faults.length) return fail(short(`${faults.length} of the ${units.length} sheets ${faults.length === 1 ? 'is' : 'are'} not as the kit asks${waits.length ? ` (and ${waits.length} more ${waits.length === 1 ? 'is' : 'are'} not there yet)` : ''}: ${faults.map((r) => r.evidence).join('; ')}`, 420));
  if (waits.length) return notThere(`waits for the sheet of ${waits.length} of the ${units.length} units of units, which its owner writes before work on the unit starts (${units.length - waits.length} of ${units.length} are there): ${waits.map((r) => fileOf(r.unit)).join(', ')}`);
  return pass(`${units.length} sheets, one for every unit of units (${fileOf('<unit>')}): each holds the ${sections.length} sections the kit names and is committed, and none is left behind by an addendum that names its unit`);
}

export function builtLine(ctx) {
  const settings = partsSettings(ctx.config);
  let register;
  try { register = JSON.parse(ctx.read(settings.register)); } catch { return fail(`${settings.register} is missing or cannot be read as JSON`); }
  const all = Object.entries(register?.units ?? {}).flatMap(([unit, body]) => (body?.parts ?? []).map((row) => ({ ...row, unit }))).filter((row) => settings.units.includes(row.unit));
  // A row that carries the mark of an ended part is counted apart (addendum 012, rule 7): the parts check holds its mark to the rule.
  const rows = all.filter((row) => !isEnded(settings, row));
  const empty = settings.units.filter((unit) => !rows.some((row) => row.unit === unit));
  if (empty.length) return fail(`${settings.register} lists no part of: ${empty.join(', ')}`);
  const standIn = standInState(settings);
  const left = rows.filter((row) => row.state === standIn);
  if (left.length) {
    const by = settings.units.map((unit) => [unit, left.filter((row) => row.unit === unit)]).filter(([, of]) => of.length > 0);
    return notThere(`waits for ${left.length} of the ${rows.length} parts, in ${by.length} of the ${settings.units.length} units, which still read \`${standIn}\` in ${settings.register}: ${short(by.map(([unit, of]) => `${unit} ${of.length} (${of.map((row) => row.id).join(', ')})`).join('; '), 320)}`);
  }
  // A mark stands beside a row's state and is no state (addendum 014, rule 6): the rows that carry one are named, and none fails for it.
  const marked = settings.marks.map((mark) => [mark, rows.filter((row) => row.mark === mark).length]).filter(([, n]) => n > 0);
  const markedSays = marked.length === 0 ? '' : `; ${marked.map(([mark, n]) => `${n} row(s) carry the mark \`${mark}\``).join(', ')} beside their state, which fails no row`;
  const ended = all.length - rows.length;
  const endedSays = ended === 0 ? '' : `; ${ended} row(s) carry the mark \`${settings.endedMark}\` and are counted apart`;
  return pass(`none of the ${rows.length} parts of the ${settings.units.length} units reads \`${standIn}\` in ${settings.register}${markedSays}${endedSays}`);
}

export function comparisonsLine(ctx) {
  const { config } = ctx;
  const wanted = [...thingsOf(config.keys).map(([id, key]) => ({ id, sha256: key?.sha256, from: 'keys' })), ...thingsOf(config.keysPending).map(([id, key]) => ({ id, sha256: key?.sha256, from: 'keysPending' }))];
  if (wanted.length === 0) return fail('keys and keysPending hold no picture: there is nothing to compare');
  const committed = committedKept(ctx);
  if (!committed) return fail('git ls-tree did not run: what is committed cannot be read');
  const kept = keptComparisons(ctx, committed);
  const waits = []; const faults = []; let ofViews = 0; let ofNone = 0;
  for (const { id: picture, sha256, from } of wanted) {
    const of = kept.filter((r) => (r.record.madeWith.record.pictures ?? []).some((p) => p.what === picture));
    if (of.length === 0) { waits.push(picture); continue; }
    const why = of.map((one) => {
      const id = one.record.madeWith.record.view ?? null;
      // A view's still is held to the state its view names, as Phase 3 holds the look sample's; a compare still is of no view.
      if (id !== null && !config.views?.[id]) return `${one.record.kept ?? one.file} is the still of ${id}, which is no view of views`;
      return keptComparisonFault(ctx, committed, one, { id, view: id === null ? null : config.views[id], picture, sha256, from });
    });
    const good = why.indexOf(null);
    if (good < 0) faults.push(why[why.length - 1]);
    else if ((of[good].record.madeWith.record.view ?? null) === null) ofNone += 1; else ofViews += 1;
  }
  if (faults.length) return fail(short(`${faults.length} of the ${wanted.length} pictures of keys and keysPending ${faults.length === 1 ? 'has' : 'have'} no comparison image that counts: ${faults.join('; ')}`, 420));
  if (waits.length) return notThere(`waits for the comparison image of ${waits.length} of the ${wanted.length} pictures of keys and keysPending, kept and committed (${wanted.length - waits.length} of ${wanted.length} are there): ${short(waits.join(', '), 200)}: npm run compare -- --view <view> --still <its still> (a further picture: --key <picture> --still <a frame>), then npm run keep into one of ${config.tools.keep.folders.join(', ')}, then a commit`);
  return pass(`${wanted.length} pictures of keys and keysPending each stand in a kept, committed comparison image, none of a stand-in: ${ofViews} beside a view's still drawn in the state its view names, ${ofNone} beside a compare still`);
}

// ---- Phase 4: the three lines whose record lies under out/keep ---------------------------------------------------------
// The lead's ruling of Dec 9, 2026, 4:16 PM MT, word for word: "nothing under out/work is a record. A record lies under
// out/keep, put there by the keep command, held by git, with the hashes of what it was made from; the check holds them to
// the head, else it reads not there. 4.5: a kept still for each such view. 4.6, 4.8: the walk tool's kept report for those
// lists." So each of the three reads the records of `npm run keep` that git holds under out/keep, and a record made from
// another config, layout, code or models than the head's is no record of this head: the line then waits, it does not fail.
export const KEPT_RECORDS = 'out/keep';

/** The records of `npm run keep` that git holds under out/keep: [{ file, record }]. */
function keptUnderKeep(ctx, committed) {
  return [...committed].filter((f) => f.startsWith(`${KEPT_RECORDS}/`) && f.endsWith('.record.json')).sort()
    .map((file) => { try { return { file, record: JSON.parse(ctx.read(file)) }; } catch { return { file, record: null }; } })
    .filter((r) => r.record?.tool === 'keep' && typeof r.record.kept === 'string');
}

/** Whether the paths are the same at the commit and at the head: true, false, or null where git gives no answer. */
function sameSince(ctx, commit, paths) {
  if (typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit)) return null;
  let got = null;
  try { got = ctx.run('git', ['diff', '--quiet', `${commit}^{commit}`, 'HEAD', '--', ...paths]); } catch { got = null; }
  return got && got.code === 0 ? true : got && got.code === 1 ? false : null;
}

/** The two files of the world's data, as the config names them. */
const worldFiles = (config) => [config.world?.layout?.path, config.world?.inventory?.path].filter((path) => typeof path === 'string' && path);

/**
 * Why what a record was made from is not what the head holds; null where it is. `made` gives the commit it was made on and
 * whether the tree had changes then (`changed`), the hashes it carries of whole folders (`folders`, held to
 * `ctx.codeHashes()`, the hashes `tools/lib/record.mjs` makes) and of single files (`files`, held to `ctx.sha256`), and
 * the paths it carries no hash of (`since`): those are held by git, the commit against the head.
 */
function notOfTheHead(ctx, made) {
  if (made.changed !== false) return 'it was made on a tree with changes that no commit holds, or its record does not say';
  const head = typeof ctx.codeHashes === 'function' ? ctx.codeHashes() : null;
  for (const [folder, sha] of Object.entries(made.folders)) {
    if (typeof sha !== 'string' || !sha) return `its record carries no hash of ${folder}/`;
    if (typeof head?.[folder]?.sha256 !== 'string') return `the hash of ${folder}/ at the head cannot be read`;
    if (head[folder].sha256 !== sha) return `${folder}/ is not as it was when it was made (the hash of ${folder}/ in its record is not the head's)`;
  }
  for (const [path, sha] of Object.entries(made.files)) {
    if (typeof sha !== 'string' || !sha) return `its record carries no hash of ${path}`;
    if (ctx.sha256(path) !== sha) return `${path} is not as it was when it was made (its hash in the record is not the head's)`;
  }
  if (made.since.length) {
    const same = sameSince(ctx, made.commit, made.since);
    if (same === null) return `git does not say whether ${made.since.join(', ')} changed since the commit it was made on (${short(String(made.commit ?? 'none named'), 12)})`;
    if (!same) return `${made.since.join(' or ')} changed since the commit it was made on (${made.commit.slice(0, 9)})`;
  }
  return null;
}

/** The size a view's format names (`formats.<name>` in the config), as { width, height }; null where it names none. */
function sizeOfView(config, view) {
  const name = typeof view?.format === 'string' && view.format.startsWith('formats.') ? view.format.slice('formats.'.length) : null;
  const size = name ? config.formats?.[name] : null;
  return Number.isInteger(size?.width) && Number.isInteger(size?.height) ? { width: size.width, height: size.height } : null;
}

/**
 * One kept still of a walker's view: { fail } where the record is wrong, { wait } where it is no record of this head or
 * of the built world yet, null where it counts. The still's own record (`npm run still`) lies in the keep record.
 */
function keptStillFault(ctx, committed, { file, record }, { id, view }) {
  const made = record.madeWith.record;
  if (!record.kept.startsWith(`${KEPT_RECORDS}/`) || !committed.has(record.kept)) return { fail: `${file} names ${record.kept}, which git does not hold under ${KEPT_RECORDS}/` };
  if (ctx.sha256(record.kept) !== record.sha256 || made.sha256 !== record.sha256) return { fail: `${record.kept} is not the file its records name (another sha256)` };
  // What a still is made from: the config, the world's two files (their hashes are in its record), the tools that drew it
  // (their hash is in its record), and the world's code and models (no hash of them in it: held by its commit).
  const [layout, inventory] = [ctx.config.world?.layout?.path, ctx.config.world?.inventory?.path];
  const old = notOfTheHead(ctx, {
    commit: made.code?.commit, changed: made.code?.commitDirty === false && made.drawnBy?.changed === false ? false : null,
    folders: { tools: made.drawnBy?.tools?.sha256 },
    files: { 'config/showcase.json': made.code?.config, ...(layout ? { [layout]: made.code?.layout } : {}), ...(inventory ? { [inventory]: made.code?.inventory } : {}) },
    since: ['src', 'public'],
  });
  if (old) return { wait: `${record.kept}: ${old}` };
  const want = stateOf(view);
  if (!want) return { fail: `views.${id}.state is not in the config as { preset, tick }: the state the still of ${record.kept} is judged in cannot be held` };
  const got = stateOf(made.view);
  if (!got) return { fail: `${record.kept}: the record of its still does not say in which state it was drawn (npm run still -- --scene <scene> --view ${id} writes it)` };
  if (got.preset !== want.preset || got.tick !== want.tick) return { fail: `${record.kept}: its still was drawn in the preset ${got.preset} at tick ${got.tick}, and views.${id}.state names the preset ${want.preset} at tick ${want.tick}` };
  if (made.view.ofState !== true) return { fail: `${record.kept}: the record of its still does not say that it was drawn in the state its view names (view.ofState is ${made.view.ofState === false ? 'false: a working still, never the judged one' : 'not there'})` };
  if (typeof view.tier === 'string' && made.tier !== view.tier) return { fail: `${record.kept} was drawn at the tier ${made.tier ?? '(not named)'}, and views.${id}.tier names ${view.tier}` };
  const size = sizeOfView(ctx.config, view);
  if (size && (made.width !== size.width || made.height !== size.height)) return { fail: `${record.kept} is ${made.width} by ${made.height}, and views.${id}.format (${view.format}) names ${size.width} by ${size.height}` };
  if (made.drawn?.standIn === true) return { wait: `${record.kept} was drawn while a stand-in stood in the world, by its own record` };
  if (made.drawn?.standIn !== false) return { fail: `${record.kept}: the record of its still does not say whether a stand-in stood in the world it was drawn from` };
  return null;
}

/**
 * "a walker's still for every low view in `views`". The kit names the walker's still of a low view `<unit>.walker`, "the
 * same place in plan, the same heading, the same state and the same tick as the test view" (kit/08-BUILD-ORDER.md, Phase
 * 4): in `views` such a view names the low view it stands at (`place.ofView`). Each needs one still of it, kept under
 * out/keep by `npm run keep` and committed.
 */
export function walkerStillsLine(ctx) {
  const views = ctx.config.views ?? {};
  const wanted = Object.entries(views).filter(([, view]) => view && typeof view === 'object' && typeof view.place?.ofView === 'string');
  if (wanted.length === 0) return fail('no view in `views` stands at the place of another (place.ofView): no walker\'s still of a low view is named');
  const lost = wanted.filter(([, view]) => !views[view.place.ofView] || typeof views[view.place.ofView] !== 'object');
  if (lost.length) return fail(`${lost.map(([id, view]) => `views.${id} stands at the place of ${view.place.ofView}, which is no view`).join('; ')}`);
  const committed = committedKept(ctx);
  if (!committed) return fail('git ls-tree did not run: what is committed cannot be read');
  const kept = keptUnderKeep(ctx, committed).filter((r) => r.record.madeWith?.record && typeof r.record.madeWith.record === 'object' && typeof r.record.madeWith.record.view?.id === 'string');
  const waits = []; const faults = []; const fine = [];
  for (const [id, view] of wanted) {
    const of = kept.filter((r) => r.record.madeWith.record.view.id === id);
    if (of.length === 0) { waits.push(`${id} (of ${view.place.ofView}): no still of it is kept`); continue; }
    const why = of.map((one) => keptStillFault(ctx, committed, one, { id, view }));
    const good = why.indexOf(null);
    if (good >= 0) { fine.push(`${id} of ${view.place.ofView} (${of[good].record.kept})`); continue; }
    const wrong = why.filter((w) => w.fail);
    if (wrong.length) faults.push(wrong[wrong.length - 1].fail); else waits.push(why[why.length - 1].wait);
  }
  if (faults.length) return fail(short(faults.join('; '), 260));
  if (waits.length) return notThere(`waits for the walker's still of ${waits.length} of the ${wanted.length} low views, kept under ${KEPT_RECORDS}/, committed and made from what the head holds: ${short(waits.join('; '), 220)} (npm run still -- --scene <scene> --view <view>, then npm run keep -- --file <the still> --to ${KEPT_RECORDS}/<folder>, then a commit)`);
  return pass(`${fine.length} walker's stills kept under ${KEPT_RECORDS}/ and committed, one for each low view, each drawn in the state its view names, at its tier and size, of no stand-in, and made from the config, the layout, the tools, the code and the models the head holds: ${fine.join('; ')}`);
}

/**
 * The walk tool's reports that `npm run keep` put under out/keep and git holds: { file, kept, report } each, or
 * { file, broken }. A kept file of another format is another tool's report and is passed over: it is no fault of the walk's.
 */
function keptWalkReports(ctx, committed) {
  const g = phase2Settings(ctx);
  return keptUnderKeep(ctx, committed).filter((r) => /\.report\.json$/.test(r.record.kept)).map(({ file, record }) => {
    if (!record.kept.startsWith(`${KEPT_RECORDS}/`) || !committed.has(record.kept)) return { file, broken: `${file} names ${record.kept}, which git does not hold under ${KEPT_RECORDS}/` };
    if (ctx.sha256(record.kept) !== record.sha256) return { file, broken: `${record.kept} is not the file its record names (another sha256)` };
    let report = null;
    try { report = JSON.parse(ctx.read(record.kept)); } catch { report = null; }
    if (report?.format !== g.walkReportFormat) return null;
    if (!Array.isArray(report.setBacks)) return { file, broken: `${record.kept} is a report of the format ${g.walkReportFormat} with no list of set-backs` };
    return { file, kept: record.kept, report };
  }).filter(Boolean);
}

/**
 * The lists of one test of the walk, read from the walk tool's kept reports. A report belongs to the test where it carries
 * the block `block`, as a report of `npm run walk -- --set-backs` carries `setBackList`: the list's `name`, the tool's own
 * `verdict` (PASS or FAIL) with its `why`, and `inputsSha256`, the hash of the list it was played from. Where the walk
 * tool of the head writes no such block (walk's `--logs` writes `logList`, src/walk/loglists.ts; its `--escape` writes
 * `escapeList`, src/walk/escapelists.ts), or no report with it is kept, the line reads not there. A report played on a stand-in world, or by another code, config or layout than the
 * head's, is no record of this head. `judge(lists)` gives { faults, missing, numbers } for the lists that count.
 */
function keptListsLine(ctx, { block, what, judge }) {
  const missing = toolMissing(ctx, 'walk');
  if (missing) return notThere(`waits for npm run walk on this branch: ${missing}`);
  const committed = committedKept(ctx);
  if (!committed) return fail('git ls-tree did not run: what is committed cannot be read');
  const all = keptWalkReports(ctx, committed);
  const broken = all.filter((r) => r.broken);
  if (broken.length) return fail(short(broken.map((r) => r.broken).join('; '), 260));
  const of = all.filter((r) => r.report[block] && typeof r.report[block] === 'object');
  if (of.length === 0) return notThere(`waits for the walk tool's kept report of ${what} under ${KEPT_RECORDS}/: ${all.length === 0 ? 'no report of npm run walk is kept there and committed' : `none of the ${all.length} report(s) of npm run walk kept there carries the block \`${block}\``} (npm run walk plays the lists; npm run keep -- --file <each report> --to ${KEPT_RECORDS}/<folder>; then a commit)`);
  const waits = []; const lists = [];
  for (const one of of) {
    const code = one.report.record?.code;
    const old = notOfTheHead(ctx, { commit: code?.commit, changed: code?.changed, folders: { tools: code?.hashes?.tools?.sha256, src: code?.hashes?.src?.sha256 }, files: {}, since: ['config/showcase.json', ...worldFiles(ctx.config)] });
    if (old) waits.push(`${one.kept}: ${old}`);
    else if (one.report.standIn) waits.push(`${one.kept} was played on a stand-in world (${short(String(one.report.standIn), 60)})`);
    else lists.push({ ...one, list: one.report[block] });
  }
  const unsaid = lists.filter((r) => typeof r.list.name !== 'string' || !r.list.name || !['PASS', 'FAIL'].includes(r.list.verdict) || typeof r.list.inputsSha256 !== 'string' || !r.list.inputsSha256);
  if (unsaid.length) return fail(`${short(unsaid.map((r) => r.kept).join(', '), 160)}: the block \`${block}\` does not give the list's name, the tool's verdict (PASS or FAIL) and the sha256 of its inputs`);
  const failed = lists.filter((r) => r.list.verdict !== 'PASS');
  if (failed.length) return fail(`${failed.length} of the ${lists.length} lists of ${what} did not hold, by the walk tool's own verdict: ${short(failed.map((r) => `${r.list.name}: ${r.list.why || 'no reason given'}`).join('; '), 200)}`);
  const got = judge(lists);
  if (got.faults.length) return fail(short(got.faults.join('; '), 260));
  if (got.missing.length || waits.length) return notThere(`waits for the walk tool's kept report of ${what} under ${KEPT_RECORDS}/, made from what the head holds: ${short([...waits, ...got.missing].join('; '), 240)} (${lists.length} list(s) count so far)`);
  return pass(`${got.numbers}; each list's report kept under ${KEPT_RECORDS}/ by npm run keep and committed, played on no stand-in world, by the tools, the code, the config and the layout the head holds`);
}

const setBacksOf = (r, cause) => r.report.setBacks.filter((e) => e.cause === cause).length;
const minutesOf = (lists) => Math.max(...lists.map((r) => (typeof r.report.take?.minutes === 'number' ? r.report.take.minutes : 0)));

/**
 * "the escape test of step 2 recorded with its numbers" (kit/08-BUILD-ORDER.md, Phase 4, step 2; kit/05-ARCHITECTURE.md,
 * Tests): in each room of the escape three scripted walkers, one who stops and one who turns back, each caught and set
 * back to that room's point, and one who keeps moving, never caught; one list for each doorway between two rooms, caught
 * and set back; and the walkers at the round door, places 0.1 m apart, every one through. The rooms are the causes of
 * `danger.causes` whose unit is `escape`. The block is `escapeList`: beside the name, the verdict and the hash it gives
 * `walker` (stops, turns back, keeps moving, doorway, round door) and, but at the round door, `room`, the number of the
 * room's cause. The tool's verdict is held against the report's own set-backs: "A walker who stops and is never caught is
 * a fault, and so is a moving walker who is caught."
 */
export function escapeTestLine(ctx) {
  const causes = ctx.config.danger?.causes ?? [];
  const rooms = causes.map((c, i) => ({ c, i })).filter(({ c }) => c?.unit === 'escape');
  if (rooms.length === 0) return fail('danger.causes names no cause of the unit `escape`: the rooms of the escape cannot be read');
  const caught = ['stops', 'turns back', 'doorway']; const free = ['keeps moving', 'round door'];
  return keptListsLine(ctx, { block: 'escapeList', what: 'the escape test\'s lists', judge(lists) {
    const faults = []; const missing = [];
    for (const r of lists) {
      const { walker, room, name } = r.list;
      if (![...caught, ...free].includes(walker)) faults.push(`${name}: escapeList.walker names none of ${[...caught, ...free].join(', ')}`);
      else if (walker !== 'round door' && !rooms.some(({ i }) => i === room)) faults.push(`${name}: escapeList.room names no cause of danger.causes of the unit \`escape\``);
      else if (caught.includes(walker) && setBacksOf(r, room) === 0) faults.push(`${name}: the walker who ${walker === 'doorway' ? 'turns back through a doorway' : walker} was not set back by ${causes[room].what}, by the report's own set-backs`);
      else if (free.includes(walker) && r.report.setBacks.length > 0) faults.push(`${name}: the walker ${walker === 'round door' ? 'at the round door' : 'who keeps moving'} was set back ${r.report.setBacks.length} time(s), by the report's own set-backs`);
    }
    const has = (walker, room) => lists.some((r) => r.list.walker === walker && (room === undefined || r.list.room === room));
    for (const { c, i } of rooms) for (const walker of ['stops', 'turns back', 'keeps moving']) if (!has(walker, i)) missing.push(`no list of the walker who ${walker} in ${c.what}`);
    const doorways = new Set(lists.filter((r) => r.list.walker === 'doorway').map((r) => r.list.room)).size;
    if (doorways < rooms.length - 1) missing.push(`${doorways} of the ${rooms.length - 1} doorway lists`);
    const door = lists.filter((r) => r.list.walker === 'round door').length;
    if (door < 2) missing.push(`${door} list(s) at the round door, where walkers come at places 0.1 m apart`);
    const count = (names) => lists.filter((r) => names.includes(r.list.walker)).length;
    return { faults, missing, numbers: `the escape test in ${rooms.length} rooms: ${lists.length} lists, ${count(['stops', 'turns back'])} of walkers who stop or turn back and ${doorways} of doorways, each set back by its room's water (${lists.reduce((n, r) => n + r.report.setBacks.length, 0)} set-backs in all), ${count(['keeps moving'])} of walkers who keep moving and ${door} at the round door, none set back; the longest ran ${lists.length ? minutesOf(lists).toFixed(2) : '0.00'} min` };
  } });
}

/**
 * "the log lists green again on the built `logrun`" (kit/08-BUILD-ORDER.md, Phase 2, step 3, and Phase 4): "Scripted walkers
 * start from the sill 0.1 s apart through two whole swings ... At least five starts in a row reach the far side of the third
 * log untouched. One more list starts outside that run, is hit, and ends on the sill. Five and 0.1 s are the test's numbers."
 * The block is `logList`, as `npm run walk -- --logs` writes it for every start (src/walk/loglists.ts): beside the name, the
 * verdict and the hash it gives `run` (untouched, or hit), `start` (the start's number in the order of the starts, a whole
 * number from 0), `starts` (how many starts the run has) and `apartSeconds`. The line is met by five lists whose start
 * numbers follow each other, each untouched, and one more that starts outside that row and is hit: A COUNT OF FIVE PASSES
 * THAT DO NOT FOLLOW EACH OTHER IS NOT THE LINE. The tool writes these numbers; a kept list without one keeps the line at not there. The lists are of
 * one run, 0.1 s apart, one report a start. The tool's verdict is held against the report's own counts: an untouched list
 * with a touch or a set-back is a fault, and so is a hit list that no log set back. That `logrun` is built is the line of
 * the stand-ins' own (no stand-in left); this line holds that no report was played on a stand-in world.
 */
export function logListsLine(ctx) {
  const causes = ctx.config.danger?.causes ?? [];
  const logs = causes.map((c, i) => ({ c, i })).filter(({ c }) => c?.unit === 'logrun').map(({ i }) => i);
  if (logs.length === 0) return fail('danger.causes names no cause of the unit `logrun`: the set-back of a log cannot be read');
  const least = 5; const apart = 0.1;
  const given = (v) => v !== undefined && v !== null;
  const place = (v) => Number.isInteger(v) && v >= 0;
  return keptListsLine(ctx, { block: 'logList', what: 'the log lists', judge(lists) {
    const faults = []; const missing = [];
    const names = (rows) => short(rows.map((r) => r.list.name).join(', '), 80);
    for (const r of lists) {
      const { run, name, start, starts, apartSeconds } = r.list;
      const touches = r.report.counts?.touches;
      if (!['untouched', 'hit'].includes(run)) faults.push(`${name}: logList.run names neither untouched nor hit`);
      else if (run === 'untouched' && (touches !== 0 || r.report.setBacks.length > 0)) faults.push(`${name}: a list that is to pass untouched has ${touches ?? 'no count of'} touch(es) and ${r.report.setBacks.length} set-back(s), by the report's own counts`);
      else if (run === 'hit' && !logs.some((i) => setBacksOf(r, i) > 0)) faults.push(`${name}: the list that is to be hit was set back by no log, by the report's own set-backs`);
      if (given(start) && !place(start)) faults.push(`${name}: logList.start is no whole number from 0`);
      if (given(starts) && !(Number.isInteger(starts) && starts > 0)) faults.push(`${name}: logList.starts is no whole number over 0`);
      else if (place(start) && given(starts) && start >= starts) faults.push(`${name}: logList.start (${start}) is no start of a run of ${starts} starts`);
      if (given(apartSeconds) && !(typeof apartSeconds === 'number' && apartSeconds > 0)) faults.push(`${name}: logList.apartSeconds is no number over 0`);
    }
    // A kept list that lacks the start's number, or the run it is a start of, cannot be read as a row of starts: the tool writes both.
    const unnumbered = lists.filter((r) => !given(r.list.start));
    if (unnumbered.length) missing.push(`${unnumbered.length} of the ${lists.length} lists give no start number (logList.start): ${names(unnumbered)}`);
    const unsized = lists.filter((r) => !given(r.list.starts) || !given(r.list.apartSeconds));
    if (unsized.length) missing.push(`${unsized.length} of the ${lists.length} lists do not say how many starts their run has and how far apart they are (logList.starts, logList.apartSeconds): ${names(unsized)}`);
    // One run, the kit's 0.1 s apart, one report a start: else a start's number is no place in one order.
    const runs = [...new Set(lists.filter((r) => given(r.list.starts) && given(r.list.apartSeconds)).map((r) => `${r.list.starts} starts ${r.list.apartSeconds} s apart`))];
    const other = lists.find((r) => typeof r.list.apartSeconds === 'number' && r.list.apartSeconds !== apart);
    if (runs.length > 1) faults.push(`the lists are not of one run: ${short(runs.join('; '), 120)}`);
    else if (other) faults.push(`the lists start ${other.list.apartSeconds} s apart, and the kit's test starts them ${apart} s apart`);
    const numbered = lists.filter((r) => place(r.list.start)).sort((x, y) => x.list.start - y.list.start);
    numbered.forEach((r, i) => { if (i > 0 && r.list.start === numbered[i - 1].list.start) faults.push(`start ${r.list.start} is carried by two kept reports (${numbered[i - 1].kept}, ${r.kept}): one report a start`); });
    // The longest row of starts whose numbers follow each other, each untouched; and a hit start outside it.
    let row = { from: 0, length: 0 };
    for (let i = 0; i < numbered.length;) {
      if (numbered[i].list.run !== 'untouched') { i += 1; continue; }
      let j = i + 1;
      while (j < numbered.length && numbered[j].list.run === 'untouched' && numbered[j].list.start === numbered[j - 1].list.start + 1) j += 1;
      if (j - i > row.length) row = { from: numbered[i].list.start, length: j - i };
      i = j;
    }
    const outside = numbered.find((r) => r.list.run === 'hit' && (r.list.start < row.from || r.list.start >= row.from + row.length));
    const passed = lists.filter((r) => r.list.run === 'untouched').length; const hit = lists.filter((r) => r.list.run === 'hit').length;
    if (row.length < least) missing.push(`${row.length} of at least ${least} lists that pass the three logs untouched and follow each other by their start numbers (${passed} untouched in all)`);
    if (!outside) missing.push('no list that is hit and ends on the sill, starting outside that row');
    return { faults, missing, numbers: `the log lists: ${passed} pass the three logs untouched (the kit asks at least ${least} starts in a row) and ${hit} ${hit === 1 ? 'is' : 'are'} hit and set back, by the walk tool's verdict and by each report's own counts; in a row: starts ${row.from} to ${row.from + row.length - 1} of ${numbered[0]?.list.starts}, ${row.length} that follow each other ${apart} s apart; outside that row start ${outside?.list.start} is hit` };
  } });
}

const phase4 = [
  { match: /^a sheet written for every unit$/, run: sheetsLine },
  { match: /^every unit built with no stand-in left$/, run: builtLine },
  { match: /^parts check green for those units$/, run: partsLine },
  { match: /^a comparison image for every picture in `keys` and `keysPending`$/, run: comparisonsLine },
  { match: /^a walker's still for every low view in `views`$/, run: walkerStillsLine },
  { match: /^the escape test of step 2 recorded with its numbers$/, run: escapeTestLine },
  { match: /^`npm run walk` still ends in the last state, and every set-back list still ends where it should$/, run: walkLine },
  { match: /^the log lists green again on the built `logrun`\.?$/, run: logListsLine },
];

// ---- Phases 5, 6 and 7 -----------------------------------------------------------------------------------------------
// Their checks stand in tools/lib/gate-later.mjs (5 and 6) and tools/lib/gate-seven.mjs (7), which are handed this file's
// own helpers and write no check of an earlier phase a second time. Phase 7 is the kit's last phase; its machine checks
// are those of every gate and, by kit/09-QA-GAUNTLET.md, the walk, the two determinism runs and the frozen build.
const later = laterChecks({ pass, fail, notThere, short, section, statusLine, runTool, committedKept, keptUnderKeep, walkLine, partsLine, worldDeterminismLine, WORLD_DETERMINISM_LINE, KEPT_RECORDS });
const seven = sevenChecks({ pass, fail, notThere, short, section, statusLine, runTool, committedKept, keptUnderKeep, walkLine, worldDeterminismLine, WORLD_DETERMINISM_LINE, KEPT_RECORDS, machineAlways }, later.shared);

export const CHECKS = {
  0: { gate: phase0, machine: machine0 }, 1: { gate: phase1, machine: machineAlways }, 2: { gate: phase2, machine: machineAlways }, 3: { gate: phase3, machine: machineAlways }, 4: { gate: phase4, machine: machineAlways },
  5: { gate: later[5], machine: machineAlways }, 6: { gate: later[6], machine: machineAlways }, 7: { gate: seven.gate, machine: seven.machine },
};

/**
 * The print without the machine checks (the lead's ruling GC-12 of Dec 14, 2026): `npm run gate -- --phase N --no-machine`.
 * The machine checks are a runner's work: the build, the whole of the tests, the walk. Under the flag none of them is
 * started and each reads not there with the words below, so the print can be made on any machine to see where the other
 * lines stand. It is a look and never an answer: under the flag the gate is never met and the command never ends 0.
 * A line of the gate itself may ask for a command too. Under the flag the only commands that start are the reads named
 * here, by which a line reads the store of git or the numbers of a film file; the gate's lines use them to read and
 * for nothing else. A line that asks for any other command is not run: it reads not there, whole, every clause of it,
 * since a clause answered beside a command that did not start cannot be trusted either way.
 */
export const NOT_RUN = Object.freeze({ flag: 'no-machine', words: 'not run', reads: Object.freeze(['git', 'ffprobe']) });

/** How a gate ends: met only where nothing fails and nothing is absent, and never where the machine checks were not run. */
export function gateEnd({ failed, absent, notRun = false }) {
  return { pass: !notRun && failed === 0 && absent === 0, exitCode: failed ? 1 : (absent || notRun ? 2 : 0) };
}

/**
 * Runs the gate of one phase. Returns { phase, name, results: [{ line, status, evidence }], pass, exitCode }.
 * With `notRun` (see NOT_RUN) no machine check is started, and the result carries `notRun: true`.
 */
export function runGate(ctx, phase, { notRun = false } = {}) {
  const gate = gateOf(ctx.read('kit/08-BUILD-ORDER.md') || '', phase);
  if (!gate) return { phase: Number(phase), name: null, results: [{ line: `the gate of phase ${phase}`, status: FAIL, evidence: `kit/08-BUILD-ORDER.md holds no "Done when" line for a phase ${phase}` }], pass: false, failed: 1, absent: 0, exitCode: 1 };
  let testsResult = null;
  // The commands a line asked for and the flag did not start; emptied before each line.
  let stopped = [];
  // Under the flag a command that is no read is noted and not started, and the check that asked ends there. The tests
  // are asked through the same door, by the command that would run them.
  const door = (cmd, args = []) => {
    if (NOT_RUN.reads.includes(cmd)) return ctx.run(cmd, args);
    stopped.push(short([cmd, ...args].join(' '), 70));
    throw new Error(`${NOT_RUN.words}: --${NOT_RUN.flag} starts no command but a read by ${NOT_RUN.reads.join(' or ')}`);
  };
  const context = notRun
    ? { ...ctx, run: door, tests: () => door('npx', ['vitest', 'run']) }
    : { ...ctx, tests: () => { if (!testsResult) testsResult = checkTests(ctx); return testsResult; } };
  const set = CHECKS[gate.phase] || { gate: [], machine: machineAlways };
  const results = [];
  const guarded = (line, run) => {
    let got;
    stopped = [];
    try { got = run(context, line); } catch (error) { got = fail(`the check itself broke: ${short(error.message, 120)}`); }
    if (stopped.length > 0) {
      const evidence = `${NOT_RUN.words}: this line asks for ${[...new Set(stopped)].map((c) => `\`${c}\``).join(', ')}, and --${NOT_RUN.flag} starts no command but a read by ${NOT_RUN.reads.join(' or ')}; it is not counted as met`;
      got = Array.isArray(got) ? got.map((one) => ({ line: one.line, status: NOT_THERE, evidence })) : { status: NOT_THERE, evidence };
    }
    // A line of the kit that holds more than one clause gives one result a clause.
    for (const one of Array.isArray(got) ? got : [{ line, ...got }]) results.push({ line: one.line, status: one.status, evidence: one.evidence });
  };
  for (const line of gate.lines) {
    const check = set.gate.find((c) => c.match.test(line));
    if (check) guarded(line, check.run);
    else results.push({ line, status: NOT_THERE, evidence: 'no check is written for this line yet, so it is not counted as met' });
  }
  for (const check of set.machine) {
    if (notRun) results.push({ line: check.line, status: NOT_THERE, evidence: `${NOT_RUN.words}: --${NOT_RUN.flag} was given, so no machine check is started; it is not counted as met` });
    else guarded(check.line, check.run);
  }
  const failed = results.filter((r) => r.status === FAIL).length;
  const absent = results.filter((r) => r.status === NOT_THERE).length;
  const end = gateEnd({ failed, absent, notRun });
  return { phase: gate.phase, name: gate.name, results, pass: end.pass, failed, absent, exitCode: end.exitCode, ...(notRun ? { notRun: true } : {}) };
}

/** The name under which the lines of a phase are kept in out/work/gates/: a print without the machine checks has its own, so that it never lies where a whole gate's lines lie. */
export const keptGateName = (phase, notRun = false) => `phase-${phase}${notRun ? `-${NOT_RUN.words.replace(' ', '-')}` : ''}`;

/** One line a check. */
export function gateText(result) {
  const mark = { [PASS]: 'pass     ', [FAIL]: 'FAIL     ', [NOT_THERE]: 'not there' };
  const rows = result.results.map((r) => `${mark[r.status]}  ${r.line}: ${r.evidence}`);
  const n = result.results.length;
  const passed = n - (result.failed || 0) - (result.absent || 0);
  rows.push(`gate, phase ${result.phase}${result.name ? ` (${result.name})` : ''}: ${passed} of ${n} pass, ${result.failed ?? 1} fail, ${result.absent ?? 0} not there. ${result.pass ? 'The gate is met.' : 'The gate is not met.'}`);
  if (result.notRun) rows.push(`The machine checks were ${NOT_RUN.words} (--${NOT_RUN.flag}): this print is a look at the other lines and can never read met.`);
  return rows;
}
