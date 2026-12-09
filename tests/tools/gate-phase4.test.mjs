// Tests of the Phase 4 lines of `npm run gate`. They run the checks on a made-up repo held in memory: the kit's
// own build order, the config, made-up sheets, made-up lists of parts and their register, made-up kept comparison
// images and made-up reports of the walk. No test here starts the real gate, a shell, a build or a browser.
//
// The gate of Phase 4 has eight lines. Five have a check, because the kit says where the record of each lies.
// Three have none and read "not there" until the lead rules where their record lies: the walker's still of every
// low view, the escape test of step 2 with its numbers, and the log lists on the built `logrun`.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, phaseText, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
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
const CHECKED = [LINE.sheets, LINE.built, LINE.parts, LINE.compare, LINE.walk];
const UNCHECKED = [LINE.walkers, LINE.escape, LINE.logs];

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

const sheetCommit = 'abcdef1234567';
function repo({ more = {}, without = [], uncommitted = [], untracked = null, times = {}, whole = true, config: cfg = config, testsEnd = 0 } = {}) {
  const base = whole ? { ...sheets, ...addendum, ...partsFiles(), ...keptFiles({}, cfg), ...walkFiles, ...reportsFor() } : {};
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
    run: (cmd, args) => {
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
  it('has a check for the five lines whose record the kit places, and none for the three it does not', () => {
    expect(gate.lines).toHaveLength(8);
    expect(Object.values(LINE).every(Boolean)).toBe(true);
    const unwritten = (ctx) => gateRows(ctx).filter((r) => /no check is written/.test(r.evidence)).map((r) => r.line);
    expect(unwritten(repo())).toEqual(UNCHECKED);
    expect(unwritten(repo({ whole: false }))).toEqual(UNCHECKED);
    for (const line of UNCHECKED) expect(lineOf(repo(), line).status).toBe(NOT_THERE);
  });

  it('reads the five lines as met when every record is there and whole, and the gate still as not met: three lines have no check', () => {
    const got = gateRows(repo());
    expect(got.filter((r) => CHECKED.includes(r.line)).map((r) => `${r.status}: ${r.line.slice(0, 40)}: ${r.evidence.slice(0, 120)}`).filter((r) => !r.startsWith(PASS))).toEqual([]);
    expect(got).toHaveLength(gate.lines.length);
    expect(got.filter((r) => r.status === NOT_THERE).map((r) => r.line)).toEqual(UNCHECKED);
    expect(got.some((r) => r.status === FAIL)).toBe(false);
    expect(runGate(repo(), 4).pass).toBe(false);
  });

  it('passes no line by silence: on a repo that holds none of the records no line reads as met', () => {
    const got = gateRows(repo({ whole: false }));
    expect(got.filter((r) => r.status === PASS).map((r) => r.line)).toEqual([]);
    expect(got.some((r) => /the check itself broke/.test(r.evidence))).toBe(false);
    for (const r of got.filter((x) => x.status === NOT_THERE && CHECKED.includes(x.line))) expect(r.evidence).toMatch(/waits for/);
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
