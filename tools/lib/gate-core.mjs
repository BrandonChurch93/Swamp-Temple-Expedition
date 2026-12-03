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
import { gatherParts, partsSettings, registerText, standInState } from './parts-core.mjs';
import { judgedCheck, judgedList } from './judged-core.mjs';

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

function runTool(ctx, name, args = []) {
  const missing = toolMissing(ctx, name);
  if (missing) return notThere(`npm run ${name}: ${missing}`);
  const pkg = JSON.parse(ctx.read('package.json'));
  const script = pkg.scripts[name];
  const file = script.match(/^node (\S+)/);
  const got = file ? ctx.run('node', [file[1], ...args]) : ctx.run('npm', ['run', '--silent', name, ...(args.length ? ['--', ...args] : [])]);
  const last = short(String(got.out).trim().split('\n').filter(Boolean).slice(-1)[0] || 'no output', 130);
  return got.code === 0 ? pass(`npm run ${name} ended 0: ${last}`) : fail(`npm run ${name} ended ${got.code}: ${last}`);
}

export function checkTests(ctx) {
  if (!ctx.exists('node_modules/vitest')) return notThere('vitest is not installed: run npm ci');
  const got = ctx.run('npx', ['vitest', 'run']);
  const text = String(got.out).replace(/\u001b\[[0-9;]*m/g, '');
  if (ctx.keep) ctx.keep('tests.txt', text);
  const files = (text.match(/Test Files\s+(.+)/) || [])[1];
  const tests = (text.match(/\n\s*Tests\s+(.+)/) || [])[1];
  const what = files ? `files ${short(files, 40)}; tests ${short(tests || '', 40)}` : short(text.trim().split('\n').slice(-1)[0] || 'no output', 100);
  return got.code === 0 ? pass(`npm test ended 0: ${what}`) : fail(`npm test ended ${got.code}: ${what}`);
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

// From Phase 1 on a gate line has no check written here yet. Its line is printed as not there.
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
  const route = site.filter((r) => r.report.setBacks.length === 0 && r.report.endedIn.tableState === last);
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

export function partsLine(ctx) {
  const settings = partsSettings(ctx.config);
  const under = (path) => ctx.list(path);
  const repo = {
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
  const standIn = standInState(settings);
  const other = rows.filter((row) => row.state !== standIn);
  if (other.length) return fail(`in Phase 2 every part is listed as \`${standIn}\` (step 8); ${other.length} read otherwise: ${short(other.map((row) => `${row.id} (${row.state})`).join(', '), 140)}`);
  return pass(`${rows.length} parts of ${settings.units.length} units in ${settings.register}, each listed as \`${standIn}\`; the register is as the folders' lists stand`);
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

export const CHECKS = { 0: { gate: phase0, machine: machine0 }, 1: { gate: phase1, machine: machineAlways }, 2: { gate: phase2, machine: machineAlways } };

/** Runs the gate of one phase. Returns { phase, name, results: [{ line, status, evidence }], pass, exitCode }. */
export function runGate(ctx, phase) {
  const gate = gateOf(ctx.read('kit/08-BUILD-ORDER.md') || '', phase);
  if (!gate) return { phase: Number(phase), name: null, results: [{ line: `the gate of phase ${phase}`, status: FAIL, evidence: `kit/08-BUILD-ORDER.md holds no "Done when" line for a phase ${phase}` }], pass: false, exitCode: 1 };
  let testsResult = null;
  const context = { ...ctx, tests: () => { if (!testsResult) testsResult = checkTests(ctx); return testsResult; } };
  const set = CHECKS[gate.phase] || { gate: [], machine: machineAlways };
  const results = [];
  const guarded = (line, run) => {
    let got;
    try { got = run(context); } catch (error) { got = fail(`the check itself broke: ${short(error.message, 120)}`); }
    // A line of the kit that holds more than one clause gives one result a clause.
    for (const one of Array.isArray(got) ? got : [{ line, ...got }]) results.push({ line: one.line, status: one.status, evidence: one.evidence });
  };
  for (const line of gate.lines) {
    const check = set.gate.find((c) => c.match.test(line));
    if (check) guarded(line, check.run);
    else results.push({ line, status: NOT_THERE, evidence: 'no check is written for this line yet, so it is not counted as met' });
  }
  for (const check of set.machine) guarded(check.line, check.run);
  const failed = results.filter((r) => r.status === FAIL).length;
  const absent = results.filter((r) => r.status === NOT_THERE).length;
  return { phase: gate.phase, name: gate.name, results, pass: failed === 0 && absent === 0, failed, absent, exitCode: failed ? 1 : (absent ? 2 : 0) };
}

/** One line a check. */
export function gateText(result) {
  const mark = { [PASS]: 'pass     ', [FAIL]: 'FAIL     ', [NOT_THERE]: 'not there' };
  const rows = result.results.map((r) => `${mark[r.status]}  ${r.line}: ${r.evidence}`);
  const n = result.results.length;
  const passed = n - (result.failed || 0) - (result.absent || 0);
  rows.push(`gate, phase ${result.phase}${result.name ? ` (${result.name})` : ''}: ${passed} of ${n} pass, ${result.failed ?? 1} fail, ${result.absent ?? 0} not there. ${result.pass ? 'The gate is met.' : 'The gate is not met.'}`);
  return rows;
}
