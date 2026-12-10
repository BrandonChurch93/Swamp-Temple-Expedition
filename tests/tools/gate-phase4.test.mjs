// Tests of the Phase 4 lines of `npm run gate`. They run the checks on a made-up repo held in memory: the kit's
// own build order, the config, made-up sheets, made-up lists of parts and their register, made-up kept comparison
// images and made-up reports of the walk. No test here starts the real gate, a shell, a build or a browser.
//
// The gate of Phase 4 has eight lines and each has a check. For five the kit says where the record lies. For three
// the lead ruled it (Dec 9, 2026, 4:16 PM MT): the walker's still of every low view, the escape test of step 2 with its
// numbers, and the log lists on the built `logrun` are read from records under out/keep, put there by `npm run keep`,
// held by git, and held to the head by the hashes of what each was made from; else the line reads "not there".
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath, ROOT } from '../../tools/lib/config.mjs';
import { gateOf, runGate, phaseText, KEPT_RECORDS, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
import { keepPlan } from '../../tools/lib/judge-core.mjs';
import { ADDENDA, folderOfUnit, gatherParts, partsSettings, registerText, standInState, statesOf } from '../../tools/lib/parts-core.mjs';
import { thingsOf } from '../../tools/lib/things.mjs';

// The config, with a state for each view beside a picture where it names none yet: the test's own preset and tick.
const config = readConfig();
for (const view of Object.values(config.views)) if (view.unit && view.beside && view.beside !== 'none' && !view.state) view.state = { preset: 'a.preset.of.the.test', tick: 12 };
const real = (p) => readFileSync(rootPath(p), 'utf8');
const ORDER = 'kit/08-BUILD-ORDER.md';
const gate = gateOf(real(ORDER), 4);
const text3 = phaseText(real(ORDER), 3);
const text4 = phaseText(real(ORDER), 4);
const units = Object.keys(config.units);
const parts = partsSettings(config);
const [standIn, built] = statesOf(parts);
const g = config.tools.gate.phase2;
const causes = config.danger.causes;

// The lines of the kit, each found by its own words.
const lineWith = (words) => gate.lines.find((line) => line.includes(words));
const LINE = {
  sheets: lineWith('a sheet written for every unit'),
  built: lineWith('no stand-in left'),
  parts: lineWith('parts check green'),
  compare: lineWith('a comparison image for every picture'),
  walkers: lineWith('walker\'s still for every low view'),
  escape: lineWith('the escape test of step 2'),
  walk: lineWith('`npm run walk` still ends in the last state'),
  logs: lineWith('the log lists green again'),
};
const CHECKED = [LINE.sheets, LINE.built, LINE.parts, LINE.compare, LINE.walkers, LINE.escape, LINE.walk, LINE.logs];
const UNCHECKED = [];

// ---- the made-up records ----------------------------------------------------------------------
// The sheets: the file is the kit's own pattern of Phase 4; the sections are the ones the kit names in Phase 3.
const sheetPattern = text4.match(/writes its sheet, `([^`]*<unit>[^`]*)`/)[1];
const sheetFile = (unit) => sheetPattern.replace('<unit>', unit);
const sheetSections = text3.match(/The sheet holds the unit's rows of `[^`]+` \(([^)]+)\)/)[1].split(/,\s*/);
const sheet = (sections = sheetSections) => ['# The sheet', '', ...sections.flatMap((s) => [`## ${s}`, '', 'a line with its file and heading', ''])].join('\n');
const sheets = Object.fromEntries(units.map((unit) => [sheetFile(unit), sheet()]));
const addendum = { [`${ADDENDA}/001-a-pass.md`]: `It moves a post of \`${units[0]}\`.`, [`${ADDENDA}/README.md`]: 'The addenda.' };

// The lists of parts, one a unit, every row built by a script whose files git holds; and the register made from them.
const methodText = ['# Method', '## The parts register and fallback chain', '### The places'].join('\n');
const drawOf = (unit) => `${folderOfUnit(parts, unit)}/draw.ts`;
const modelOf = (unit) => `public/models/${unit}.glb`;
const script = { branch: 'work/blender', commit: '0123abc', path: 'blender/body.py' };
const builtRow = (unit, more = {}) => ({ id: `${unit}.body`, name: `the body of ${unit}`, method: 'The places', state: built, madeOf: { by: parts.scriptMade, files: [drawOf(unit), modelOf(unit)], script }, ...more });
const standInRow = (unit, more = {}) => ({ id: `${unit}.body`, name: `the body of ${unit}`, method: 'The places', state: standIn, madeOf: { by: parts.madeBy[standIn][0], files: [drawOf(unit)] }, ...more });
function partsFiles({ rowsOf = (unit) => [builtRow(unit)], register = true } = {}) {
  const files = { [parts.methodFile]: methodText };
  for (const unit of units) {
    files[drawOf(unit)] = `// the drawing of ${unit}`;
    files[modelOf(unit)] = `a model of ${unit}`;
    files[`${folderOfUnit(parts, unit)}/${parts.file}`] = JSON.stringify({ unit, parts: rowsOf(unit) });
  }
  const under = (path) => Object.keys(files).filter((f) => f.startsWith(`${path}/`));
  const repo = {
    tracked: (path) => path in files, trackedUnder: (folder) => under(folder).sort(), behindHead: () => true, within: () => true,
    exists: (path) => path in files, isFolder: (path) => under(path).length > 0, read: (path) => files[path] ?? null, sha256: (path) => `sha-of:${files[path]}`,
    folders: (path) => [...new Set(under(path).map((f) => f.slice(path.length + 1)).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))].sort(),
  };
  if (register) files[parts.register] = registerText(gatherParts({ settings: parts, repo, before: null }).register);
  return files;
}

// The kept comparison images: one for every picture of keys. A picture a view sits beside is kept as that view's
// still beside it; a further picture as a compare still, a frame beside it, of no view (npm run compare -- --key).
const keepFolder = `${config.tools.keep.folders[0]}/keep/phase-4`;
const keptFile = (id) => `${keepFolder}/compare-${id}.png`;
const viewOf = (key, cfg = config) => (Object.entries(cfg.views).find(([, view]) => view.unit && view.beside === key) || [null])[0];
const stateOf = (id) => ({ preset: config.views[id].state.preset, tick: config.views[id].state.tick });
function keptRecord(key, { cfg = config, view = viewOf(key, cfg), standInStill = false, beside = (cfg.keys[key] ?? cfg.keysPending[key]).sha256, sha = `sha-of:png of ${key}`, still } = {}) {
  const stillOf = still !== undefined ? still : view ? { view, state: stateOf(view), tick: stateOf(view).tick, tickAsked: null, ofState: true } : null;
  return JSON.stringify({
    tool: 'keep', kept: keptFile(key), sha256: sha,
    madeWith: { file: `out/work/compare/compare-${key}.png.json`, record: { tool: 'compare', view, unit: view ? cfg.views[view]?.unit ?? null : null, standIn: standInStill, still: stillOf, sha256: sha, pictures: [{ what: 'still', sha256: 'a' }, { what: key, sha256: beside }] } },
  });
}
const keys = thingsOf(config.keys).map(([id]) => id);
const keptFiles = (more = {}, cfg = config, ids = keys) => Object.fromEntries(ids.flatMap((id) => [[keptFile(id), `png of ${id}`], [`${keptFile(id)}.record.json`, keptRecord(id, { cfg, ...more[id] })]]));

// The walk: its command, its notes, the report of the whole route and one report for each cause of a set-back.
const lastState = 'the.last.state';
const walkFiles = { 'tools/walk.mjs': '//', [g.walkNotes]: `# The walk\n\nThe walk starts in \`the.first.state\` and ends in \`${lastState}\`.\n` };
const report = ({ standIn: on = null, ends = lastState, setBacks = [], minutes = 11.5 } = {}) => JSON.stringify({
  format: g.walkReportFormat, standIn: on, take: { ticks: 1, seconds: minutes * 60, minutes, tickHz: config.clock.tickHz },
  endedIn: { tableState: ends, flashTicks: 0 }, counts: { setBacks: setBacks.length },
  setBacks: setBacks.map((cause) => ({ kind: 'setBack', id: `setback.${cause}`, cause, point: [0, 0, 0], by: 'a thing' })),
});
const reportsFor = (list = causes.map((_, i) => i), route = report()) => ({
  [`${g.walkReports}/route.report.json`]: route,
  ...Object.fromEntries(list.map((i) => [`${g.walkReports}/cause-${i}.report.json`, report({ ends: 'somewhere.else', setBacks: [i], minutes: 0.4 })])),
});

// ---- the records under out/keep (the lead's ruling of Dec 9, 2026, 4:16 PM MT) ------------------------------------------
// The head of the made-up repo: the hashes of tools/ and src/, and the commit every made-up record was made on. The
// config and the world's two files lie in it as `{}`, so the hash a record carries of each is the made-up one of `{}`.
const HEAD = { tools: { files: 3, sha256: 'the-hash-of-tools' }, src: { files: 5, sha256: 'the-hash-of-src' } };
const MADE_ON = 'c'.repeat(40);
const CONFIG = 'config/showcase.json';
const [LAYOUT, INVENTORY] = [config.world.layout.path, config.world.inventory.path];
const headFiles = { [CONFIG]: '{}', [LAYOUT]: '{}', [INVENTORY]: '{}' };
const AS_HEAD = 'sha-of:{}';

// The walker's stills: one kept still for every view that stands at the place of a low view (place.ofView).
const walkers = Object.entries(config.views).filter(([, view]) => typeof view?.place?.ofView === 'string').map(([id]) => id);
const stillFile = (id, folder = keepFolder) => `${folder}/view-${id}.png`;
function stillRecord(id, { state = config.views[id].state, ofState = true, tier = config.views[id].tier, size = config.formats.sceneStill, standIn = false, sha = `sha-of:png of ${id}`, kept = stillFile(id), code = {}, drawnBy = {}, tools = HEAD.tools.sha256 } = {}) {
  const view = { id, state: { preset: state.preset, tick: state.tick }, tick: state.tick, tickAsked: null, ofState };
  return JSON.stringify({
    tool: 'keep', kept, from: `out/work/stills/view-${id}.png`, sha256: sha, view: { id, tick: state.tick, tickAsked: null, ofState },
    madeWith: { file: `out/work/stills/view-${id}.json`, record: {
      code: { commit: MADE_ON, commitDirty: false, config: AS_HEAD, layout: AS_HEAD, inventory: AS_HEAD, ...code },
      drawnBy: { commit: MADE_ON, changed: false, tools: { files: 3, sha256: tools }, ...drawnBy },
      file: `out/work/stills/view-${id}.png`, sha256: sha, width: size.width, height: size.height, tier, view,
      drawn: { kind: 'still', view: id, ...(standIn === null ? {} : { standIn }) },
    } },
  });
}
const stillFiles = (more = {}, ids = walkers) => Object.fromEntries(ids.flatMap((id) => [[stillFile(id), `png of ${id}`], [`${stillFile(id)}.record.json`, stillRecord(id, more[id])]]));

// The walk tool's kept reports of the two tests: each list's report with its block, kept by `npm run keep`.
const rooms = causes.map((c, i) => ({ c, i })).filter(({ c }) => c.unit === 'escape').map(({ i }) => i);
const logCause = causes.findIndex((c) => c.unit === 'logrun');
const reportFile = (name, folder = keepFolder) => `${folder}/${name}.report.json`;
function listReport(block, { name, setBacks = [], touches = 0, standIn: on = null, code = {}, minutes = 0.5, ...list }) {
  return JSON.stringify({
    record: { tool: 'walk', code: { commit: MADE_ON, changed: false, hashes: HEAD, ...code }, inputs: `out/work/walk/lists/${name}.json` },
    format: g.walkReportFormat, standIn: on, take: { ticks: 1, seconds: minutes * 60, minutes, tickHz: config.clock.tickHz }, endedIn: { tableState: 'a.state', flashTicks: 0 },
    counts: { setBacks: setBacks.length, touches }, setBacks: setBacks.map((cause) => ({ kind: 'setBack', id: `setback.${cause}`, cause, point: [0, 0, 0], by: 'a thing' })),
    [block]: { name, verdict: 'PASS', why: '', inputsSha256: 'f'.repeat(64), ...list },
  });
}
const keptReport = (name, text, { folder = keepFolder, sha = `sha-of:${text}` } = {}) => ({
  [reportFile(name, folder)]: text,
  [`${reportFile(name, folder)}.record.json`]: JSON.stringify({ tool: 'keep', kept: reportFile(name, folder), from: `${g.walkReports}/${name}.report.json`, sha256: sha, madeWith: 'no record lay beside the output: what made it is not known to this record' }),
});
const listFiles = (block, lists) => Object.assign({}, ...lists.map((list) => keptReport(list.name, listReport(block, list))));
const escapeLists = () => [
  ...rooms.flatMap((room) => [
    { name: `escape-${room}-stops`, walker: 'stops', room, setBacks: [room] },
    { name: `escape-${room}-turns-back`, walker: 'turns back', room, setBacks: [room] },
    { name: `escape-${room}-keeps-moving`, walker: 'keeps moving', room },
  ]),
  ...rooms.slice(1).map((room) => ({ name: `escape-doorway-${room}`, walker: 'doorway', room, setBacks: [room] })),
  ...[0, 1, 2].map((n) => ({ name: `escape-round-door-${n}`, walker: 'round door' })),
];
// The log lists as the walk tool writes them (src/walk/loglists.ts): each start's number in the order of the starts, from 0,
// how many starts the run has and how far apart they are. `logStart(n)` passes untouched; `hitStart(n)` is hit by a log.
const LOG_RUN = { starts: 60, apartSeconds: 0.1 };
const logStart = (n, more = {}) => ({ name: `logs-start-${n}`, run: 'untouched', start: n, ...LOG_RUN, ...more });
const hitStart = (n, more = {}) => ({ name: `logs-start-${n}`, run: 'hit', start: n, ...LOG_RUN, setBacks: [logCause], touches: 1, ...more });
const logLists = () => [...[0, 1, 2, 3, 4].map((n) => logStart(n)), hitStart(7, { name: 'logs-hit' })];
// The lists of a test with one of them changed, or left out (null).
const changed = (lists, name, change) => lists.flatMap((list) => (list.name !== name ? [list] : change === null ? [] : [{ ...list, ...change }]));
// The files of a made-up repo whose name the pattern finds.
const named = (files, pattern) => Object.keys(files).filter((f) => pattern.test(f));
// The made-up repo with the kept reports of one test (those the pattern finds) put aside and these in their place.
const inPlaceOf = (pattern, files, options = {}) => repo({ without: named(repo().files, pattern).filter((f) => !(f in files)), more: files, ...options });

const sheetCommit = 'abcdef1234567';
function repo({ more = {}, without = [], uncommitted = [], untracked = null, times = {}, whole = true, config: cfg = config, testsEnd = 0, head = HEAD, since = [], diff = null } = {}) {
  const base = whole ? { ...sheets, ...addendum, ...partsFiles(), ...keptFiles({}, cfg), ...walkFiles, ...reportsFor(), ...headFiles, ...stillFiles(), ...listFiles('escapeList', escapeLists()), ...listFiles('logList', logLists()) } : {};
  const files = { [ORDER]: real(ORDER), 'package.json': JSON.stringify({ scripts: whole ? { walk: 'node tools/walk.mjs' } : {} }), 'node_modules/vitest': 'dir', ...base, ...more };
  for (const f of without) delete files[f];
  // Each sheet is committed after the one addendum that names a unit.
  const when = { ...Object.fromEntries(units.map((unit) => [sheetFile(unit), 100])), [`${ADDENDA}/001-a-pass.md`]: 50, ...times };
  return {
    config: cfg, files,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: (p) => `sha-of:${files[p]}`,
    size: (p) => (p in files ? files[p].length : null),
    list: (dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`)),
    bytes: () => null,
    codeHashes: () => head,
    run: (cmd, args) => {
      // git diff --quiet <commit> HEAD -- <paths>: 0 where none of the paths changed since, 1 where one did, 128 where git does not know the commit.
      if (cmd === 'git' && args[0] === 'diff' && untracked !== 'silent') return { code: diff ?? (args[2] !== `${MADE_ON}^{commit}` ? 128 : args.slice(args.indexOf('--') + 1).some((path) => since.includes(path)) ? 1 : 0), out: '' };
      if (cmd === 'npx') return { code: testsEnd, out: '\n Test Files  1 passed (1)\n      Tests  7 passed (7)\n' };
      if (cmd === 'git' && untracked === 'silent') return { code: 128, out: 'fatal: not a git repository' };
      if (cmd === 'git' && args[0] === 'ls-files') return { code: 0, out: Object.keys(files).filter((f) => !(untracked ?? []).includes(f)).map((f) => `${f}\0`).join('') };
      if (cmd === 'git' && args[0] === 'ls-tree') return { code: 0, out: Object.keys(files).filter((f) => cfg.tools.keep.folders.some((folder) => f.startsWith(`${folder}/`)) && !uncommitted.includes(f)).join('\0') };
      if (cmd === 'git' && args[0] === 'rev-list') return { code: 0, out: `${sheetCommit}\n` };
      if (cmd === 'git' && args[0] === 'show') { const was = files[args[1].slice(sheetCommit.length + 1)]; return was === undefined ? { code: 128, out: 'fatal: no such path' } : { code: 0, out: was }; }
      if (cmd === 'git' && args[0] === 'log') { const path = args[args.length - 1]; return { code: 0, out: path in files && when[path] !== null ? `${when[path] ?? 10}\n` : '' }; }
      return { code: 0, out: '' };
    },
  };
}
const gateRows = (ctx) => runGate(ctx, 4).results.filter((r) => !r.line.startsWith('machine check'));
const lineOf = (ctx, line) => gateRows(ctx).find((r) => r.line === line);

describe('the gate of Phase 4', () => {
  it('has a check for each of its eight lines: five whose record the kit places, three whose record the lead placed under out/keep', () => {
    expect(gate.lines).toHaveLength(8);
    expect(Object.values(LINE).every(Boolean)).toBe(true);
    expect(new Set(CHECKED).size).toBe(8);
    const unwritten = (ctx) => gateRows(ctx).filter((r) => /no check is written/.test(r.evidence)).map((r) => r.line);
    expect(unwritten(repo())).toEqual(UNCHECKED);
    expect(unwritten(repo({ whole: false }))).toEqual(UNCHECKED);
  });

  it('reads the eight lines as met when every record is there, whole and of the head', () => {
    const got = gateRows(repo());
    expect(got.filter((r) => CHECKED.includes(r.line)).map((r) => `${r.status}: ${r.line.slice(0, 40)}: ${r.evidence.slice(0, 120)}`).filter((r) => !r.startsWith(PASS))).toEqual([]);
    expect(got).toHaveLength(gate.lines.length);
    expect(got.filter((r) => r.status === NOT_THERE).map((r) => r.line)).toEqual(UNCHECKED);
    expect(got.some((r) => r.status === FAIL)).toBe(false);
    // The gate as a whole stays not met on the made-up repo: it holds none of what the machine checks read.
    const whole = runGate(repo(), 4);
    expect(whole.results.filter((r) => gate.lines.includes(r.line)).map((r) => r.status)).toEqual(gate.lines.map(() => PASS));
    expect(whole.results.filter((r) => !gate.lines.includes(r.line) && r.status !== PASS).length).toBeGreaterThan(0);
    expect(runGate(repo(), 4).pass).toBe(false);
  });

  it('reads none of the three as met from a record that lies under out/work, however whole it is', () => {
    const work = 'out/work/kept';
    const stills = Object.fromEntries(walkers.flatMap((id) => [[stillFile(id, work), `png of ${id}`], [`${stillFile(id, work)}.record.json`, stillRecord(id, { kept: stillFile(id, work) })]]));
    const lists = (block, all) => Object.assign({}, ...all.map((list) => keptReport(list.name, listReport(block, list), { folder: work })));
    const gone = named(repo().files, /^out\/keep\/.*(view-|escape-|logs-)/);
    const got = gateRows(repo({ without: gone, more: { ...stills, ...lists('escapeList', escapeLists()), ...lists('logList', logLists()) } }));
    for (const line of [LINE.walkers, LINE.escape, LINE.logs]) expect(got.find((r) => r.line === line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for .* under out\/keep\//) });
  });

  it('passes no line by silence: on a repo that holds none of the records no line reads as met', () => {
    const got = gateRows(repo({ whole: false }));
    expect(got.filter((r) => r.status === PASS).map((r) => r.line)).toEqual([]);
    expect(got.some((r) => /the check itself broke/.test(r.evidence))).toBe(false);
    for (const r of got.filter((x) => x.status === NOT_THERE && CHECKED.includes(x.line))) expect(r.evidence).toMatch(/waits for/);
  });

  it('holds the folder of its kept records to the folder the keep command writes for out: tools.keep.folders names out, the command takes a place under it and names it in its own examples, and git ignores nothing there', () => {
    const folders = config.tools.keep.folders;
    expect(folders).toContain('out');
    expect(KEPT_RECORDS).toBe(`${folders.find((f) => f === 'out')}/keep`);
    // The keep command, with the config as it stands, takes a file to a folder under it.
    const report = 'logs-start-00.report.json';
    expect(keepPlan(config, { file: `${g.walkReports}/${report}`, to: `${KEPT_RECORDS}/phase-4`, bytes: 1 })).toEqual({ to: `${KEPT_RECORDS}/phase-4/${report}`, record: `${KEPT_RECORDS}/phase-4/${report}.record.json` });
    // The command's own examples (its head comment and its usage line) name that folder, and no other.
    const examples = [...readFileSync(rootPath('tools/keep.mjs'), 'utf8').matchAll(/--to ((?:[\w.-]+\/)*[\w.-]+)/g)].map((m) => m[1]);
    expect(examples.length).toBeGreaterThan(1);
    for (const to of examples) expect(to.split('/').slice(0, -1).join('/')).toBe(KEPT_RECORDS);
    // git ignores nothing under it, so a record kept there can be committed (git check-ignore ends 1 on a path it does not ignore).
    let ended = 0;
    try { execFileSync('git', ['check-ignore', '-q', `${KEPT_RECORDS}/phase-4/${report}`], { cwd: ROOT, stdio: 'ignore' }); } catch (e) { ended = e.status; }
    expect(ended).toBe(1);
  });

  it('reads on the real repo without a check that breaks', () => {
    const ctx = repo({ whole: false });
    const here = { ...ctx, config: readConfig(), read: (p) => { try { return real(p); } catch { return null; } }, exists: () => false, list: () => [], run: () => ({ code: 0, out: '' }) };
    for (const r of gateRows(here)) expect(r.evidence).not.toMatch(/the check itself broke/);
  });
});

describe('a sheet written for every unit', () => {
  it('passes with one sheet a unit, each with the sections the kit names, and names the count', () => {
    const got = lineOf(repo(), LINE.sheets);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`${units.length} sheets`);
  });

  it('waits for the sheet of any one unit that is not there, and names its file: no unit is passed over', () => {
    for (const unit of units) {
      const got = lineOf(repo({ without: [sheetFile(unit)] }), LINE.sheets);
      expect(got.status).toBe(NOT_THERE);
      expect(got.evidence).toContain(sheetFile(unit));
      expect(got.evidence).toContain(`${units.length - 1} of ${units.length} are there`);
    }
  });

  it('fails on a sheet that lacks a section the kit names, on one that is not committed, and on one left behind by an addendum', () => {
    const last = units[units.length - 1];
    const lacks = lineOf(repo({ more: { [sheetFile(last)]: sheet(sheetSections.slice(1)) } }), LINE.sheets);
    expect(lacks).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${sheetFile(last)} has no section: ${sheetSections[0]}`) });
    expect(lineOf(repo({ times: { [sheetFile(last)]: null } }), LINE.sheets)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${sheetFile(last)} is not committed`) });
    // The addendum names the first unit and is newer than that unit's sheet; the sheet cites no file, so what it is made from cannot be read.
    const behind = lineOf(repo({ times: { [`${ADDENDA}/001-a-pass.md`]: 200 } }), LINE.sheets);
    expect(behind).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/is older than .*001-a-pass\.md/) });
    expect(behind.evidence).toContain(sheetFile(units[0]));
    // A fault outweighs a wait: one sheet wrong and another not there reads FAIL.
    expect(lineOf(repo({ more: { [sheetFile(last)]: sheet([]) }, without: [sheetFile(units[0])] }), LINE.sheets)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`1 of the ${units.length} sheets is not as the kit asks (and 1 more is not there yet)`) });
  });
});

describe('every unit built with no stand-in left', () => {
  const registerOf = (rowsOf) => ({ [parts.register]: JSON.stringify({ marks: {}, units: Object.fromEntries(units.map((unit) => [unit, { parts: rowsOf(unit) }])) }) });

  it('passes where no row of the register reads as a stand-in, and names the rows and the units', () => {
    const got = lineOf(repo(), LINE.built);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`${units.length} parts of the ${units.length} units`);
    expect(got.evidence).toContain(parts.register);
  });

  it('waits for a part that still reads as a stand-in, in any one unit, and names the unit and the part', () => {
    for (const unit of units) {
      const got = lineOf(repo({ more: registerOf((of) => (of === unit ? [builtRow(of), standInRow(of, { id: `${of}.web` })] : [builtRow(of)])) }), LINE.built);
      expect(got.status).toBe(NOT_THERE);
      expect(got.evidence).toMatch(/waits for/);
      expect(got.evidence).toContain(`${unit}.web`);
      expect(got.evidence).toContain(`1 of the ${units.length + 1} parts`);
    }
  });

  it('fails where the register is missing, cannot be read, or lists no part of a unit', () => {
    expect(lineOf(repo({ without: [parts.register] }), LINE.built).status).toBe(FAIL);
    expect(lineOf(repo({ more: { [parts.register]: '{ not json' } }), LINE.built).status).toBe(FAIL);
    const none = lineOf(repo({ more: registerOf((of) => (of === units[2] ? [] : [builtRow(of)])) }), LINE.built);
    expect(none).toMatchObject({ status: FAIL, evidence: expect.stringContaining(units[2]) });
  });

  it('counts a row ended by an addendum apart, and names a row that carries a mark without failing it', () => {
    const ended = lineOf(repo({ more: registerOf((of) => (of === units[0] ? [builtRow(of), standInRow(of, { id: `${of}.web`, mark: parts.endedMark, ended: { addendum: '012-x.md', rule: 7, commit: 'abc1234' } })] : [builtRow(of)])) }), LINE.built);
    expect(ended.status).toBe(PASS);
    expect(ended.evidence).toContain(`1 row(s) carry the mark \`${parts.endedMark}\``);
    const marked = lineOf(repo({ more: registerOf((of) => (of === units[0] ? [builtRow(of, { mark: parts.marks[0] })] : [builtRow(of)])) }), LINE.built);
    expect(marked.status).toBe(PASS);
    expect(marked.evidence).toContain(`1 row(s) carry the mark \`${parts.marks[0]}\``);
    // A stand-in that carries a mark of the register is still a stand-in.
    expect(lineOf(repo({ more: registerOf((of) => (of === units[0] ? [standInRow(of, { mark: parts.marks[0] })] : [builtRow(of)])) }), LINE.built).status).toBe(NOT_THERE);
  });
});

describe('parts check green for those units', () => {
  it('passes where the register is as the folders\' lists stand and git holds the files of every built row', () => {
    const got = lineOf(repo(), LINE.parts);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`0 \`${standIn}\`, ${units.length} \`${built}\``);
  });

  it('fails where a list was changed after the register was written, where a built row\'s file is not in git, and where git gives no answer', () => {
    const first = units[0];
    const stale = lineOf(repo({ more: { [`${folderOfUnit(parts, first)}/${parts.file}`]: JSON.stringify({ unit: first, parts: [builtRow(first), builtRow(first, { id: `${first}.web` })] }) } }), LINE.parts);
    expect(stale).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/run npm run parts/) });
    expect(lineOf(repo({ untracked: [modelOf(first)] }), LINE.parts).status).toBe(FAIL);
    expect(lineOf(repo({ untracked: 'silent' }), LINE.parts).status).toBe(FAIL);
    expect(lineOf(repo({ without: [parts.register] }), LINE.parts).status).toBe(FAIL);
  });

  it('fails where a part of the register stands in no folder\'s list', () => {
    const last = units[units.length - 1];
    const folder = folderOfUnit(parts, last);
    const got = lineOf(repo({ without: [`${folder}/${parts.file}`, drawOf(last)] }), LINE.parts);
    expect(got).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/stands in the register and in no folder's list/) });
  });
});

describe('a comparison image for every picture in keys and keysPending', () => {
  const beside = keys.find((id) => viewOf(id));
  const further = keys.find((id) => !viewOf(id));
  const kept = (id, more) => ({ [`${keptFile(id)}.record.json`]: keptRecord(id, more) });

  it('passes with one kept, committed comparison image a picture: a view\'s still beside its picture, or a compare still beside a further one', () => {
    expect(beside).toBeTruthy();
    expect(further).toBeTruthy();
    const got = lineOf(repo(), LINE.compare);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`${keys.length} pictures`);
  });

  it('waits for the comparison image of any one picture that has none, and names it: no picture is passed over', () => {
    for (const id of keys) {
      const got = lineOf(repo({ without: [`${keptFile(id)}.record.json`] }), LINE.compare);
      expect(got.status).toBe(NOT_THERE);
      expect(got.evidence).toMatch(new RegExp(`waits for the comparison image of 1 of the ${keys.length} pictures`));
      expect(got.evidence).toContain(id);
    }
    // One that is kept and not committed is not there either.
    expect(lineOf(repo({ uncommitted: [`${keptFile(further)}.record.json`] }), LINE.compare).status).toBe(NOT_THERE);
  });

  it('holds a picture of keysPending as it holds a key', () => {
    const cfg = structuredClone(config);
    cfg.keysPending = { 'P-1': { file: 'references/pending/p1.png', sha256: 'the-sha-of-p1' } };
    const waits = lineOf(repo({ config: cfg }), LINE.compare);
    expect(waits).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining('P-1') });
    const there = lineOf(repo({ config: cfg, more: keptFiles({}, cfg, ['P-1']) }), LINE.compare);
    expect(there.status).toBe(PASS);
    expect(there.evidence).toContain(`${keys.length + 1} pictures`);
    expect(lineOf(repo({ config: cfg, more: keptFiles({ 'P-1': { beside: 'another-sha' } }, cfg, ['P-1']) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not stand beside P-1 as keysPending has it/) });
  });

  it('fails on a comparison of a stand-in, on one that does not say, on a file that is not committed or not the one its record names, and on another picture than keys has', () => {
    for (const id of [beside, further]) {
      expect(lineOf(repo({ more: kept(id, { standInStill: true }) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/is of a stand-in/) });
      expect(lineOf(repo({ more: kept(id, { standInStill: null }) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not say whether its still is a stand-in/) });
      expect(lineOf(repo({ uncommitted: [keptFile(id)] }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/which is not committed/) });
      expect(lineOf(repo({ more: { [keptFile(id)]: 'other bytes' } }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/another sha256/) });
      expect(lineOf(repo({ more: kept(id, { beside: 'another-sha' }) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(new RegExp(`does not stand beside ${id} as keys has it`)) });
    }
  });

  it('holds a view\'s still to the state its view names, as Phase 3 does, and a compare still of no view to no state', () => {
    const view = viewOf(beside);
    const state = stateOf(view);
    const still = (more) => ({ view, state, tick: state.tick, tickAsked: null, ofState: true, ...more });
    expect(lineOf(repo({ more: kept(beside, { still: still({ state: { preset: state.preset, tick: state.tick + 1 } }) }) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/names the preset/) });
    expect(lineOf(repo({ more: kept(beside, { still: still({ ofState: false }) }) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/a working still, never the judged one/) });
    expect(lineOf(repo({ more: kept(beside, { still: null }) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not say that it is of/) });
    expect(lineOf(repo({ more: kept(beside, { view: 'no.such.view', still: still() }) }), LINE.compare)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/no\.such\.view, which is no view of views/) });
    // A compare still: a frame beside a further picture, of no view. No state is asked of it.
    expect(lineOf(repo({ more: kept(further, { still: null }) }), LINE.compare).status).toBe(PASS);
  });

  it('takes one good comparison of a picture where another of the same picture is wrong', () => {
    const second = `${keepFolder}/again-${further}.png`;
    const again = JSON.parse(keptRecord(further, { standInStill: true }));
    again.kept = second;
    const got = lineOf(repo({ more: { [second]: `png of ${further}`, [`${second}.record.json`]: JSON.stringify(again) } }), LINE.compare);
    expect(got.status).toBe(PASS);
  });
});

describe('npm run walk still ends in the last state, and every set-back list still ends where it should', () => {
  it('passes with the report of the whole route and one list for every cause, the tests green', () => {
    const got = lineOf(repo(), LINE.walk);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`ends in \`${lastState}\``);
    expect(got.evidence).toContain(`${causes.length} causes`);
  });

  it('waits for the command, for the reports, and for reports played on the rooms of the site', () => {
    expect(lineOf(repo({ without: ['tools/walk.mjs'] }), LINE.walk)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for npm run walk on this branch/) });
    expect(lineOf(repo({ without: Object.keys(reportsFor()) }), LINE.walk)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for the reports of npm run walk/) });
    const onStandIn = Object.fromEntries(Object.keys(reportsFor()).map((f) => [f, report({ standIn: 'a stand-in world' })]));
    expect(lineOf(repo({ more: onStandIn }), LINE.walk)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for the rooms of the site/) });
  });

  it('fails where the route ends in another state, where a cause has no list, and where the walk\'s own tests are red', () => {
    expect(lineOf(repo({ more: reportsFor(undefined, report({ ends: 'somewhere.else' })) }), LINE.walk)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(lastState) });
    const short = lineOf(repo({ without: [`${g.walkReports}/cause-${causes.length - 1}.report.json`] }), LINE.walk);
    expect(short).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${causes.length - 1} of ${causes.length} causes`) });
    expect(lineOf(repo({ testsEnd: 1 }), LINE.walk).status).toBe(FAIL);
    expect(lineOf(repo({ more: { [`${g.walkReports}/route.report.json`]: '{ not json' } }), LINE.walk).status).toBe(FAIL);
  });
});

describe('a walker\'s still for every low view in views', () => {
  const line = (options) => lineOf(repo(options), LINE.walkers);
  const one = walkers[0];
  const withStill = (change, options = {}) => line({ more: { [`${stillFile(one)}.record.json`]: stillRecord(one, change) }, ...options });

  it('holds the three walker\'s views of the kit, each named by the low view it stands at', () => {
    expect([...walkers].sort()).toEqual(['escape.walker', 'roots.walker', 'spider.walker']);
    expect(walkers.map((id) => config.views[id].place.ofView).sort()).toEqual(['escape.test', 'roots.test', 'spider.test']);
  });
  it('passes with one still of each, kept under out/keep and committed, and names each', () => {
    const got = line();
    expect(got.status).toBe(PASS);
    expect(got.evidence).toMatch(new RegExp(`^${walkers.length} walker's stills kept under out/keep/ and committed, one for each low view`));
    for (const id of walkers) expect(got.evidence).toContain(`${id} of ${config.views[id].place.ofView} (${stillFile(id)})`);
  });
  it('waits for the still of any one view that has none kept and committed, and names the view: no view is passed over', () => {
    for (const id of walkers) {
      for (const options of [{ without: [stillFile(id), `${stillFile(id)}.record.json`] }, { uncommitted: [`${stillFile(id)}.record.json`] }]) {
        const got = line(options);
        expect(got.status).toBe(NOT_THERE);
        expect(got.evidence).toMatch(new RegExp(`^waits for the walker's still of 1 of the ${walkers.length} low views, kept under out/keep/.*${id.replace('.', '\\.')} \\(of ${config.views[id].place.ofView.replace('.', '\\.')}\\): no still of it is kept`));
      }
    }
    expect(line({ whole: false })).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(new RegExp(`of ${walkers.length} of the ${walkers.length} low views`)) });
  });
  it('waits where a still was made from another config, layout, inventory, tools, code or models than the head\'s, or on a tree with changes', () => {
    const waits = (got, words) => { expect(got.status).toBe(NOT_THERE); expect(got.evidence).toMatch(words); };
    waits(withStill({ code: { config: 'another' } }), /config\/showcase\.json is not as it was when it was made/);
    waits(withStill({ code: { layout: 'another' } }), new RegExp(`${LAYOUT.replace('.', '\\.')} is not as it was when it was made`));
    waits(withStill({ code: { inventory: 'another' } }), new RegExp(`${INVENTORY.replace('.', '\\.')} is not as it was when it was made`));
    waits(withStill({ tools: 'the-hash-of-older-tools' }), /tools\/ is not as it was when it was made/);
    waits(withStill({}, { since: ['src'] }), /src or public changed since the commit it was made on \(ccccccccc\)/);
    waits(withStill({}, { since: ['public'] }), /src or public changed since the commit it was made on/);
    waits(withStill({ code: { commitDirty: true } }), /made on a tree with changes that no commit holds/);
    waits(withStill({ drawnBy: { changed: true } }), /made on a tree with changes that no commit holds/);
    waits(withStill({ code: { commit: 'd'.repeat(40) } }), /git does not say whether src, public changed since the commit it was made on/);
    waits(withStill({ code: { config: undefined } }), /its record carries no hash of config\/showcase\.json/);
    waits(withStill({}, { head: null }), /the hash of tools\/ at the head cannot be read/);
    // An old still fails on nothing: a state the config has since changed is the head's change, not the still's fault.
    waits(withStill({ code: { config: 'another' }, state: { preset: 'another.preset', tick: 3 } }), /is not as it was when it was made/);
  });
  it('waits for a still that was drawn while a stand-in stood in the world', () => {
    expect(withStill({ standIn: true })).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/was drawn while a stand-in stood in the world, by its own record/) });
  });
  it('fails on a still of the head that is not what its view names, or not the file its records name', () => {
    const fails = (got, words) => { expect(got.status).toBe(FAIL); expect(got.evidence).toMatch(words); };
    const want = config.views[one].state;
    fails(withStill({ state: { preset: want.preset, tick: want.tick + 1 } }), new RegExp(`its still was drawn in the preset ${want.preset.replace('.', '\\.')} at tick ${want.tick + 1}, and views\\.${one.replace('.', '\\.')}\\.state names the preset .* at tick ${want.tick}`));
    fails(withStill({ ofState: false }), /view\.ofState is false: a working still, never the judged one/);
    fails(withStill({ tier: 'rough' }), new RegExp(`was drawn at the tier rough, and views\\.${one.replace('.', '\\.')}\\.tier names ${config.views[one].tier}`));
    fails(withStill({ size: { width: 320, height: 180 } }), new RegExp(`is 320 by 180, and views\\.${one.replace('.', '\\.')}\\.format \\(formats\\.sceneStill\\) names ${config.formats.sceneStill.width} by ${config.formats.sceneStill.height}`));
    fails(withStill({ standIn: null }), /does not say whether a stand-in stood in the world/);
    fails(withStill({ sha: 'sha-of:another png' }), /is not the file its records name \(another sha256\)/);
    fails(line({ uncommitted: [stillFile(one)] }), /which git does not hold under out\/keep\//);
    fails(withStill({ kept: `cut/view-${one}.png` }), /which git does not hold under out\/keep\//);
    expect(line({ untracked: 'silent' })).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/git ls-tree did not run/) });
  });
  it('takes one good still of a view where another of the same view is wrong or old', () => {
    const second = { [`${keepFolder}/older-${one}.png`]: 'an older png', [`${keepFolder}/older-${one}.png.record.json`]: stillRecord(one, { kept: `${keepFolder}/older-${one}.png`, sha: 'sha-of:an older png', code: { config: 'another' } }) };
    expect(line({ more: second }).status).toBe(PASS);
    const wrong = { [`${keepFolder}/working-${one}.png`]: 'a working png', [`${keepFolder}/working-${one}.png.record.json`]: stillRecord(one, { kept: `${keepFolder}/working-${one}.png`, sha: 'sha-of:a working png', ofState: false }) };
    expect(line({ more: wrong }).status).toBe(PASS);
  });
  it('fails where no view stands at the place of another, or where one stands at the place of no view', () => {
    const cfg = structuredClone(config);
    for (const id of walkers) delete cfg.views[id].place.ofView;
    expect(line({ config: cfg })).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/no view in `views` stands at the place of another/) });
    const lost = structuredClone(config);
    lost.views[one].place.ofView = 'no.such.view';
    expect(line({ config: lost })).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/stands at the place of no\.such\.view, which is no view/) });
  });
});

// The two lines read from the walk tool's kept reports: what holds for both is tried on both.
const listLines = [
  { title: 'the escape test of step 2 recorded with its numbers', key: 'escape', block: 'escapeList', lists: escapeLists, first: () => escapeLists()[0].name, files: /^out\/keep\/.*escape-/ },
  { title: 'the log lists green again on the built logrun', key: 'logs', block: 'logList', lists: logLists, first: () => logLists()[0].name, files: /^out\/keep\/.*logs-/ },
];
for (const of of listLines) {
  describe(`${of.title}: the walk tool's kept reports`, () => {
    const line = (options) => lineOf(repo(options), LINE[of.key]);
    // The gate with the lists of this test as given, in place of the whole set.
    const withLists = (lists, options = {}) => lineOf(inPlaceOf(of.files, listFiles(of.block, lists), options), LINE[of.key]);
    const withOne = (change, options) => withLists(changed(of.lists(), of.first(), change), options);
    const waits = (got, words) => { expect(got.status).toBe(NOT_THERE); expect(got.evidence).toMatch(words); };
    const fails = (got, words) => { expect(got.status).toBe(FAIL); expect(got.evidence).toMatch(words); };

    it('waits for the command and for the kept reports: none kept, none with the block of this test', () => {
      waits(line({ whole: false }), /waits for npm run walk on this branch/);
      waits(withLists([]), new RegExp(`waits for the walk tool's kept report of .* under out/keep/: none of the \\d+ report\\(s\\) of npm run walk kept there carries the block \`${of.block}\``));
      waits(line({ without: named(repo().files, /^out\/keep\/.*\.report\.json/) }), /no report of npm run walk is kept there and committed/);
      waits(line({ uncommitted: named(repo().files, of.files) }), new RegExp(`carries the block \`${of.block}\``));
    });
    it('waits where a report was played by other tools, code, config or layout than the head\'s, on a tree with changes, or on a stand-in world', () => {
      waits(withOne({ code: { hashes: { ...HEAD, tools: { files: 3, sha256: 'older' } } } }), /tools\/ is not as it was when it was made/);
      waits(withOne({ code: { hashes: { ...HEAD, src: { files: 5, sha256: 'older' } } } }), /src\/ is not as it was when it was made/);
      waits(withOne({ code: { hashes: undefined } }), /its record carries no hash of tools\//);
      waits(withOne({ code: { changed: true } }), /made on a tree with changes that no commit holds/);
      waits(withOne({}, { since: [CONFIG] }), /config\/showcase\.json or .* changed since the commit it was made on \(ccccccccc\)/);
      waits(withOne({}, { since: [LAYOUT] }), /changed since the commit it was made on/);
      waits(withOne({ code: { commit: 'short' } }), /git does not say whether .* changed since the commit it was made on/);
      waits(withOne({ standIn: 'the test world of the walk' }), /was played on a stand-in world \(the test world of the walk\)/);
    });
    it('fails on a list that did not hold by the tool\'s own verdict, on a block that says too little, and on a file that is not the kept one', () => {
      fails(withOne({ verdict: 'FAIL', why: 'ended elsewhere' }), new RegExp(`1 of the \\d+ lists of .* did not hold, by the walk tool's own verdict: ${of.first()}: ended elsewhere`));
      fails(withOne({ verdict: 'fine' }), new RegExp(`the block \`${of.block}\` does not give the list's name, the tool's verdict \\(PASS or FAIL\\) and the sha256 of its inputs`));
      fails(withOne({ inputsSha256: '' }), /does not give the list's name, the tool's verdict/);
      const name = of.first();
      fails(line({ more: { [`${reportFile(name)}.record.json`]: JSON.stringify({ tool: 'keep', kept: reportFile(name), sha256: 'sha-of:another report', madeWith: 'none' }) } }), /is not the file its record names \(another sha256\)/);
      const other = (text) => line({ more: { [reportFile(name)]: text, [`${reportFile(name)}.record.json`]: JSON.stringify({ tool: 'keep', kept: reportFile(name), sha256: `sha-of:${text}`, madeWith: 'none' }) } });
      fails(other(JSON.stringify({ format: g.walkReportFormat, [of.block]: { name } })), /is a report of the format walk-report\/1 with no list of set-backs/);
      // A kept report of another tool is no fault of the walk's: it is passed over, and the list it stood for is waited for.
      waits(other('{"format":"another"}'), /^waits for the walk tool's kept report of/);
      fails(line({ uncommitted: [reportFile(name)] }), /which git does not hold under out\/keep\//);
      fails(line({ untracked: 'silent' }), /git ls-tree did not run/);
    });
  });
}

describe('the escape test of step 2 recorded with its numbers', () => {
  const line = (lists) => lineOf(inPlaceOf(/^out\/keep\/.*escape-/, listFiles('escapeList', lists)), LINE.escape);
  const room = rooms[0];
  const change = (name, to) => line(changed(escapeLists(), name, to));

  it('reads the rooms of the escape from danger.causes: four here, each with its three walkers, three doorways, the round door', () => {
    expect(rooms).toHaveLength(4);
    expect(escapeLists()).toHaveLength(4 * 3 + 3 + 3);
  });
  it('passes with the whole set and gives its numbers', () => {
    const got = line(escapeLists());
    expect(got.status).toBe(PASS);
    expect(got.evidence).toMatch(/^the escape test in 4 rooms: 18 lists, 8 of walkers who stop or turn back and 3 of doorways, each set back by its room's water \(11 set-backs in all\), 4 of walkers who keep moving and 3 at the round door, none set back; the longest ran 0\.50 min; each list's report kept under out\/keep\/ by npm run keep and committed/);
  });
  it('waits for any one list that is missing and names it: no room and no walker is passed over', () => {
    for (const i of rooms) {
      for (const [word, walker] of [['stops', 'stops'], ['turns-back', 'turns back'], ['keeps-moving', 'keeps moving']]) {
        const got = change(`escape-${i}-${word}`, null);
        expect(got.status).toBe(NOT_THERE);
        expect(got.evidence).toContain(`no list of the walker who ${walker} in ${causes[i].what.slice(0, 40)}`);
      }
    }
    expect(change(`escape-doorway-${rooms[1]}`, null)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/2 of the 3 doorway lists/) });
    expect(line(escapeLists().filter((l) => l.walker !== 'round door' || l.name.endsWith('-0')))).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/1 list\(s\) at the round door, where walkers come at places 0\.1 m apart/) });
    // Two lists of one doorway are one doorway.
    expect(change(`escape-doorway-${rooms[1]}`, { room: rooms[2], setBacks: [rooms[2]] })).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/2 of the 3 doorway lists/) });
  });
  it('fails where the report\'s own set-backs speak against the tool\'s verdict: a walker who stops and is never caught, a moving walker who is caught', () => {
    const fails = (got, words) => { expect(got.status).toBe(FAIL); expect(got.evidence).toMatch(words); };
    fails(change(`escape-${room}-stops`, { setBacks: [] }), /the walker who stops was not set back by the rising water in the escape/);
    fails(change(`escape-${room}-stops`, { setBacks: [rooms[1]] }), /the walker who stops was not set back by/);
    fails(change(`escape-${room}-turns-back`, { setBacks: [] }), /the walker who turns back was not set back by/);
    fails(change(`escape-doorway-${rooms[1]}`, { setBacks: [] }), /the walker who turns back through a doorway was not set back by/);
    fails(change(`escape-${room}-keeps-moving`, { setBacks: [room] }), /the walker who keeps moving was set back 1 time\(s\), by the report's own set-backs/);
    fails(change('escape-round-door-1', { setBacks: [rooms[3]] }), /the walker at the round door was set back 1 time\(s\)/);
    fails(change(`escape-${room}-stops`, { walker: 'runs' }), /escapeList\.walker names none of stops, turns back, doorway, keeps moving, round door/);
    fails(change(`escape-${room}-stops`, { room: logCause }), /escapeList\.room names no cause of danger\.causes of the unit `escape`/);
  });
});

describe('the log lists green again on the built logrun', () => {
  const line = (lists) => lineOf(inPlaceOf(/^out\/keep\/.*logs-/, listFiles('logList', lists)), LINE.logs);
  const change = (name, to) => line(changed(logLists(), name, to));

  it('passes with five lists that pass untouched and one that is hit, and gives the counts', () => {
    const got = line(logLists());
    expect(got.status).toBe(PASS);
    expect(got.evidence).toMatch(/^the log lists: 5 pass the three logs untouched \(the kit asks at least 5 starts in a row\) and 1 is hit and set back/);
  });
  it('waits for the fifth untouched list and for the list that is hit', () => {
    expect(change('logs-start-4', null)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/4 of at least 5 lists that pass the three logs untouched/) });
    expect(change('logs-hit', null)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/no list that is hit and ends on the sill/) });
  });
  it('fails where the report\'s own counts speak against the tool\'s verdict', () => {
    const fails = (got, words) => { expect(got.status).toBe(FAIL); expect(got.evidence).toMatch(words); };
    fails(change('logs-start-2', { touches: 1 }), /logs-start-2: a list that is to pass untouched has 1 touch\(es\) and 0 set-back\(s\)/);
    fails(change('logs-start-2', { setBacks: [logCause] }), /a list that is to pass untouched has 0 touch\(es\) and 1 set-back\(s\)/);
    fails(change('logs-hit', { setBacks: [] }), /the list that is to be hit was set back by no log/);
    fails(change('logs-hit', { setBacks: [rooms[0]] }), /the list that is to be hit was set back by no log/);
    fails(change('logs-start-2', { run: 'lucky' }), /logList\.run names neither untouched nor hit/);
  });

  // kit/08-BUILD-ORDER.md, line 97: "At least five starts in a row reach the far side of the third log untouched."
  const failsWith = (got, words) => { expect(got.status).toBe(FAIL); expect(got.evidence).toMatch(words); };
  const waitsWith = (got, words) => { expect(got.status).toBe(NOT_THERE); expect(got.evidence).toMatch(words); };
  it('reads not there on five untouched lists that do not follow each other: a count of five passes is not the kit\'s line', () => {
    waitsWith(line([...[0, 1, 2, 3, 5].map((n) => logStart(n)), hitStart(7)]), /4 of at least 5 lists that pass the three logs untouched and follow each other by their start numbers \(5 untouched in all\)/);
    waitsWith(line([...[0, 2, 4, 6, 8].map((n) => logStart(n)), hitStart(7)]), /1 of at least 5 lists that pass the three logs untouched and follow each other/);
    waitsWith(line([...[0, 1, 2, 3, 10, 11, 12, 13].map((n) => logStart(n)), hitStart(7)]), /4 of at least 5 lists that pass the three logs untouched and follow each other by their start numbers \(8 untouched in all\)/);
    // A hit start in the middle cuts the row in two.
    waitsWith(line([...[0, 1, 3, 4, 5, 6].map((n) => logStart(n)), hitStart(2)]), /4 of at least 5 lists that pass the three logs untouched and follow each other/);
  });
  it('finds the longest row of starts that follow each other wherever it lies, in whatever order the reports are read, and names it with the hit start outside it', () => {
    // The run as walk states it: 60 starts, 1 to 6 and 31 to 36 untouched, the others hit.
    const all = Array.from({ length: 60 }, (_, n) => ((n >= 1 && n <= 6) || (n >= 31 && n <= 36) ? logStart(n) : hitStart(n)));
    const got = line(all);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toMatch(/^the log lists: 12 pass the three logs untouched \(the kit asks at least 5 starts in a row\) and 48 are hit and set back/);
    expect(got.evidence).toMatch(/in a row: starts 1 to 6 of 60, 6 that follow each other 0\.1 s apart; outside that row start 0 is hit/);
    expect(line([...all].reverse()).evidence).toBe(got.evidence);
    const late = line([hitStart(3), ...[59, 57, 55, 58, 56].map((n) => logStart(n))]);
    expect(late.status).toBe(PASS);
    expect(late.evidence).toMatch(/in a row: starts 55 to 59 of 60, 5 that follow each other 0\.1 s apart; outside that row start 3 is hit/);
    expect(line(logLists()).evidence).toMatch(/in a row: starts 0 to 4 of 60, 5 that follow each other 0\.1 s apart; outside that row start 7 is hit/);
  });
  it('reads not there until the walk tool writes each start\'s number, how many starts the run has and how far apart they are', () => {
    waitsWith(line(logLists().map(({ start, ...rest }) => rest)), /6 of the 6 lists give no start number \(logList\.start\)/);
    waitsWith(change('logs-start-2', { start: undefined }), /1 of the 6 lists give no start number \(logList\.start\): logs-start-2/);
    waitsWith(change('logs-start-2', { start: null }), /1 of the 6 lists give no start number \(logList\.start\): logs-start-2/);
    waitsWith(change('logs-start-2', { starts: undefined }), /1 of the 6 lists do not say how many starts their run has and how far apart they are \(logList\.starts, logList\.apartSeconds\): logs-start-2/);
    waitsWith(change('logs-hit', { apartSeconds: undefined }), /1 of the 6 lists do not say how many starts their run has and how far apart they are/);
    // A list with no number is in no row: the four that are numbered do not make five.
    waitsWith(change('logs-start-2', { start: undefined }), /2 of at least 5 lists that pass the three logs untouched and follow each other/);
  });
  it('fails on a start number that is no place in the run\'s order, on two reports of one start, on lists of more than one run and on starts that are not 0.1 s apart', () => {
    failsWith(change('logs-start-2', { start: 2.5 }), /logs-start-2: logList\.start is no whole number from 0/);
    failsWith(change('logs-start-2', { start: -1 }), /logs-start-2: logList\.start is no whole number from 0/);
    failsWith(change('logs-start-2', { start: '2' }), /logs-start-2: logList\.start is no whole number from 0/);
    failsWith(change('logs-start-2', { start: 60 }), /logs-start-2: logList\.start \(60\) is no start of a run of 60 starts/);
    failsWith(change('logs-start-2', { starts: 0 }), /logs-start-2: logList\.starts is no whole number over 0/);
    failsWith(change('logs-start-2', { apartSeconds: '0.1' }), /logs-start-2: logList\.apartSeconds is no number over 0/);
    failsWith(change('logs-hit', { start: 3 }), /start 3 is carried by two kept reports/);
    failsWith(change('logs-start-2', { starts: 61 }), /the lists are not of one run: /);
    failsWith(change('logs-start-2', { apartSeconds: 0.2 }), /the lists are not of one run: /);
    failsWith(line(logLists().map((list) => ({ ...list, apartSeconds: 0.2 }))), /the lists start 0\.2 s apart, and the kit's test starts them 0\.1 s apart/);
  });
});
