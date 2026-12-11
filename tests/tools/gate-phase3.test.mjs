// Tests of the Phase 3 lines of `npm run gate`. They run the checks on a made-up repo held in memory: the kit's
// own build order, the config, a made-up kit/PROGRESS.md, a made-up fault list, sheet, register and kept
// comparison images. No test here starts the real gate, a shell, a build or a browser.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, lookSampleUnit, sampleViews, placedViews, recipesOf, methodTestsOf, phaseText, ADDENDA, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
import { partsSettings, standInState } from '../../tools/lib/parts-core.mjs';

// The config, with a state for each view of the look sample where it names none yet: the test's own preset and tick.
const config = readConfig();
for (const view of Object.values(config.views)) if (view.unit === lookSampleUnit(config) && view.beside && view.beside !== 'none' && !view.state) view.state = { preset: 'a.preset.of.the.test', tick: 12 };
const real = (p) => readFileSync(rootPath(p), 'utf8');
const ORDER = 'kit/08-BUILD-ORDER.md';
const text3 = phaseText(real(ORDER), 3);
const gate = gateOf(real(ORDER), 3);
const unit = lookSampleUnit(config);
const parts = partsSettings(config);
const standIn = standInState(parts);
const built = Object.keys(config.tools.parts.madeBy).find((state) => state !== standIn);
const mark = config.tools.parts.marks[0];
const marks = JSON.parse(real(parts.register)).marks;
const stop = config.review.stops.find((s) => s.phase === 3).id;
const progressFile = config.tools.judged.progress;

// What the kit's own sentences name, read as the checks read them.
const lockHeading = gate.lines.map((line) => line.match(/^"([^"]+)" written$/)).find(Boolean)[1];
const faultsFile = gate.lines.map((line) => line.match(/number and faults in `([^`]+)`/)).find(Boolean)[1];
const [, placedFile, placedHeading] = text3.match(/records the place and the tick of each in `([^`]+)` under "([^"]+)"/);
const sheetFile = text3.match(/writes its sheet, `([^`]+)`/)[1];
const sheetSections = text3.match(/The sheet holds the unit's rows of `[^`]+` \(([^)]+)\)/)[1].split(/,\s*/);
const recipes = recipesOf(text3);
const tests = methodTestsOf(text3, config);
const views = sampleViews(config);
// The config with the key that the kit's line switches a method test by set to another word than the line's.
function switchedOn() {
  const path = text3.match(/While `([\w.]+)` reads "[^"]+", this test is not run/)[1].split('.');
  const other = structuredClone(config);
  path.slice(0, -1).reduce((at, key) => at[key], other)[path[path.length - 1]] = 'another word';
  return other;
}
const placed = placedViews(config);

// ---- the made-up records ----------------------------------------------------------------------
const keepFolder = `${config.tools.keep.folders[0]}/keep/phase-3`;
const keptFile = (id) => `${keepFolder}/compare-${id}.png`;
const stateOf = (id) => ({ preset: config.views[id].state.preset, tick: config.views[id].state.tick });
const keptRecord = (id, { standInStill = false, beside = config.keys[config.views[id].beside].sha256, sha = `sha-of:png of ${id}`, still = { view: id, state: stateOf(id), tick: stateOf(id).tick, tickAsked: null, ofState: true } } = {}) => JSON.stringify({
  tool: 'keep', kept: keptFile(id), sha256: sha,
  madeWith: { file: `out/work/compare/compare-${id}.png.json`, record: { tool: 'compare', view: id, unit, standIn: standInStill, still, sha256: sha, pictures: [{ what: 'still', sha256: 'a' }, { what: config.views[id].beside, sha256: beside }] } },
});
const keptFiles = (more = {}) => Object.fromEntries(views.flatMap(([id]) => [[keptFile(id), `png of ${id}`], [`${keptFile(id)}.record.json`, keptRecord(id, more[id])]]));

const lockRows = ({ withoutRecipe = null, withoutTest = null, noNumber = null, words = 'Settings: the sun low, the fog thin. What worked and its cost: the baked maps, 3 h.' } = {}) => [
  words,
  ...recipes.filter((r) => r !== withoutRecipe).map((r) => `- Recipe, ${r}: as built in the sample.`),
  ...tests.filter((t) => t.name !== withoutTest).map((t) => `- ${t.name} (${t.method}): ${t.name === noNumber ? 'done, see the still' : '7, clear; still kept'}.`),
];
const placedRows = ({ without = null, noTick = null, noPlace = null } = {}) => placed.filter((id) => id !== without).map((id) => `- Dec 3, 2026, 3:00 PM MT: the view \`${id}\` is placed${id === noPlace ? '' : ' at [1.5, 0.95, 47.2]'}${id === noTick ? ', at its tick' : ', tick 420'}.`);
const ranRow = `- Dec 3, 2026, 4:00 PM MT: the \`standins\` view run on every frame of the two stills and the two clips of stop ${stop}, MEASURED: no stand-in in sight.`;
const deliveredRow = `- Dec 3, 2026, 4:10 PM MT: the REVIEW block of stop ${stop} delivered with the status of 4:10 PM MT.`;
const progress = ({ lock = lockRows(), decisions = placedRows(), log = [ranRow, deliveredRow] } = {}) => ['# Progress', '', '## Status', '', '- Phase: 3, in progress', '', `## ${lockHeading}`, '', ...lock, '', `## ${placedHeading}`, '', ...decisions, '', '## Session log', '', ...log].join('\n');

const faultRow = (n, { state = 'open', howBad = 'major' } = {}) => `| \`${unit}-${n}\` | round 1, Dec 3, 2026, 3:30 PM MT | 0:04 | lower left | Flat or plastic material | ${howBad} | out/keep/crops/${unit}-${n}.png | \`${state}\` | "the planks read as plastic" |`;
function faultsText(body) {
  const rows = real(faultsFile).split('\n');
  const at = rows.findIndex((r) => r.startsWith(`### \`${unit}\``));
  const end = rows.findIndex((r, i) => i > at && /^#{2,3} /.test(r));
  return [...rows.slice(0, at + 1), '', ...body, '', ...rows.slice(end)].join('\n');
}
const judged = ['The sample\'s number: 6, clear (round 1).', '', faultRow(1), faultRow(2, { state: 'fixed', howBad: 'minor' })];

const partRow = (of, more = {}) => ({ id: `${of}.body`, state: built, mark: null, ...more });
const register = ({ own = [partRow(unit)], others = [partRow('another', { mark })] } = {}) => JSON.stringify({ marks, units: { [unit]: { parts: own }, another: { parts: others } } });
const sheet = (sections = sheetSections) => ['# The sheet', '', ...sections.flatMap((s) => [`## ${s}`, '', 'a line with its file and heading', ''])].join('\n');
const addendum = { [`${ADDENDA}/001-a-pass.md`]: `It moves a post of \`${unit}\`.`, [`${ADDENDA}/002-other.md`]: 'It names another unit.', [`${ADDENDA}/README.md`]: `The addenda; one names \`${unit}\`.` };

const sheetCommit = 'abcdef1234567';
function repo({ more = {}, without = [], uncommitted = [], times = {}, whole = true, config: cfg = config, then = null } = {}) {
  const base = whole ? {
    [progressFile]: progress(), [faultsFile]: faultsText(judged), [sheetFile]: sheet(), [cfg.look.file]: real(config.look.file),
    [parts.register]: register(), ...keptFiles(), ...addendum,
  } : { [progressFile]: progress({ lock: ['none'], decisions: ['none'], log: [] }), [faultsFile]: real(faultsFile), [parts.register]: real(parts.register) };
  const files = { [ORDER]: real(ORDER), 'node_modules/vitest': 'dir', ...base, ...more };
  for (const f of without) delete files[f];
  const when = { [sheetFile]: 100, [`${ADDENDA}/001-a-pass.md`]: 50, [`${ADDENDA}/002-other.md`]: 200, ...times };
  return {
    config: cfg, files,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: (p) => `sha-of:${files[p]}`,
    size: (p) => (p in files ? files[p].length : null),
    list: (dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`)),
    bytes: () => null,
    run: (cmd, args) => {
      if (cmd === 'npx') return { code: 0, out: '\n Test Files  1 passed (1)\n      Tests  7 passed (7)\n' };
      if (cmd === 'git' && args[0] === 'ls-tree') return { code: 0, out: Object.keys(files).filter((f) => cfg.tools.keep.folders.some((folder) => f.startsWith(`${folder}/`)) && !uncommitted.includes(f)).join('\0') };
      if (cmd === 'git' && args[0] === 'rev-list') return { code: 0, out: then === null ? '' : `${sheetCommit}\n` };
      if (cmd === 'git' && args[0] === 'show') { const path = args[1].slice(sheetCommit.length + 1); const was = then && path in then ? then[path] : files[path]; return was === null || was === undefined ? { code: 128, out: 'fatal: no such path' } : { code: 0, out: was }; }
      if (cmd === 'git' && args[0] === 'log') { const path = args[args.length - 1]; return { code: 0, out: path in files && when[path] !== null ? `${when[path] ?? 10}\n` : '' }; }
      return { code: 0, out: '' };
    },
  };
}
const gateRows = (ctx) => runGate(ctx, 3).results.filter((r) => !r.line.startsWith('machine check'));
const lineOf = (ctx, words) => gateRows(ctx).find((r) => r.line.includes(words));
const statusOf = (ctx, words) => lineOf(ctx, words).status;

describe('the gate of Phase 3', () => {
  it('has a check for every clause of the kit\'s "Done when"', () => {
    expect(gate.lines).toHaveLength(8);
    expect(runGate(repo(), 3).results.some((r) => /no check is written/.test(r.evidence))).toBe(false);
    expect(runGate(repo({ whole: false }), 3).results.some((r) => /no check is written|the check itself broke/.test(r.evidence))).toBe(false);
  });

  it('is met when every record is there and whole: one line a clause, one a method test, and two for the stop', () => {
    const got = gateRows(repo());
    expect(got.map((r) => `${r.status}: ${r.line.slice(0, 40)}: ${r.evidence.slice(0, 80)}`).filter((r) => !r.startsWith(PASS))).toEqual([]);
    expect(got).toHaveLength(gate.lines.length - 2 + tests.length + 2);
  });

  it('passes no line by silence: on a repo that holds none of the records nothing reads as met but a method test the kit says is not run', () => {
    const got = gateRows(repo({ whole: false }));
    const notRun = tests.filter((t) => t.notRun).map((t) => t.name);
    expect(got.filter((r) => r.status === PASS).map((r) => r.line.match(/^method test, ([^(]+) \(/)?.[1])).toEqual(notRun);
    for (const r of got.filter((x) => x.status === NOT_THERE)) expect(r.evidence).toMatch(/^waits for /);
    // A register that lists a part of the look sample as a stand-in: that line fails, and says so, though no record is
    // there to wait for, and the gate ends with 1. The register is the test's own, with one such row, laid over the one
    // of today: the proof does not rest on which rows of today's register still read as a stand-in.
    const left = repo({ whole: false, more: { [parts.register]: register({ own: [partRow(unit, { state: standIn })] }) } });
    expect(lineOf(left, 'no stand-in is left')).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`parts of \`${unit}\` read \`${standIn}\``) });
    expect(runGate(left, 3).exitCode).toBe(1);
  });

  it('reads on the real repo without a check that breaks', () => {
    const ctx = repo({ whole: false });
    const here = { ...ctx, read: (p) => { try { return real(p); } catch { return null; } }, exists: () => false, list: () => [], run: () => ({ code: 0, out: '' }) };
    for (const r of gateRows(here)) expect(r.evidence).not.toMatch(/the check itself broke/);
  });

  it('reads its lists from the kit\'s own sentences', () => {
    expect(recipes.length).toBeGreaterThan(3);
    for (const r of recipes) expect(text3).toContain(r);
    expect(recipes.every((r) => !/^the /.test(r) && !r.includes(','))).toBe(true);
    expect(tests.length).toBeGreaterThan(3);
    for (const t of tests) expect(text3).toContain(`- ${t.name} (${t.method}): `);
    // A test the kit switches by a key of the config is not run while the key reads as the kit's line says, and is run when it reads otherwise.
    const switched = tests.filter((t) => t.notRun);
    expect(switched).toHaveLength(1);
    expect(methodTestsOf(text3, switchedOn()).filter((t) => t.notRun)).toEqual([]);
    // The views: those of the look sample beside a picture, and the test views that stand at no picture's camera.
    expect(views.map(([id]) => id).sort()).toEqual(Object.keys(config.views).filter((id) => config.views[id].unit === unit).sort());
    expect(placed.length).toBeGreaterThan(0);
    for (const id of placed) { expect(config.views[id].beside).toBe('none'); expect(Object.values(config.views).filter((v) => v.unit === config.views[id].unit)).toHaveLength(1); }
  });
});

describe('comparison images committed', () => {
  const line = 'comparison images committed';
  const [first] = views.map(([id]) => id);
  it('waits for the image of a view that has none kept, and names the view', () => {
    const ctx = repo({ without: [keptFile(first), `${keptFile(first)}.record.json`] });
    expect(lineOf(ctx, line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining(first) });
    expect(lineOf(ctx, line).evidence).toContain(`${views.length - 1} of ${views.length}`);
  });
  it('fails on one that is kept and not committed', () => {
    expect(lineOf(repo({ uncommitted: [keptFile(first)] }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('not committed') });
    expect(statusOf(repo({ uncommitted: [`${keptFile(first)}.record.json`] }), line)).toBe(NOT_THERE);
  });
  it('fails on a still that is a stand-in, and on one that does not say', () => {
    expect(lineOf(repo({ more: keptFiles({ [first]: { standInStill: true } }) }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('is of a stand-in') });
    expect(lineOf(repo({ more: keptFiles({ [first]: { standInStill: null } }) }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('does not say') });
  });
  it('fails on a still drawn in another state than its view names, on one that does not say its state, and on one of another view', () => {
    const want = stateOf(first);
    expect(lineOf(repo({ more: keptFiles({ [first]: { still: { view: first, state: { ...want, tick: want.tick + 1 } } } }) }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`at tick ${want.tick + 1}, and views.${first}.state names the preset ${want.preset} at tick ${want.tick}`) });
    expect(statusOf(repo({ more: keptFiles({ [first]: { still: { view: first, state: { ...want, preset: 'another.preset' } } } }) }), line)).toBe(FAIL);
    expect(lineOf(repo({ more: keptFiles({ [first]: { still: { view: first, state: null } } }) }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('does not say') });
    expect(statusOf(repo({ more: keptFiles({ [first]: { still: null } }) }), line)).toBe(FAIL);
    expect(statusOf(repo({ more: keptFiles({ [first]: { still: { view: 'another.view', state: want } } }) }), line)).toBe(FAIL);
    // Only a still whose record says it was drawn in the state its view names is judged: a working still and one from before that word are not.
    expect(lineOf(repo({ more: keptFiles({ [first]: { still: { view: first, state: want, tick: want.tick, tickAsked: want.tick + 3, ofState: false } } }) }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('a working still, never the judged one') });
    expect(lineOf(repo({ more: keptFiles({ [first]: { still: { view: first, state: want, tick: want.tick } } }) }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('drawn before that word') });
    expect(lineOf(repo(), line)).toMatchObject({ status: PASS, evidence: expect.stringContaining(`the preset ${want.preset} at tick ${want.tick}`) });
  });
  it('fails where a view of the look sample names no state, and where the two name two states: the stills are taken at one tick', () => {
    const none = structuredClone(config); delete none.views[first].state;
    expect(lineOf(repo({ config: none }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`views.${first}.state is not in the config`) });
    const two = structuredClone(config); two.views[first].state = { ...stateOf(first), tick: stateOf(first).tick + 2 };
    expect(lineOf(repo({ config: two }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('name two states') });
    // With no image kept yet, two states in the config are a fault all the same, and a state that is missing is not yet one: the line waits.
    expect(statusOf(repo({ whole: false, config: two }), line)).toBe(FAIL);
    expect(statusOf(repo({ whole: false, config: none }), line)).toBe(NOT_THERE);
  });
  it('fails on a file that is not the one its record names, and on one beside another picture', () => {
    expect(lineOf(repo({ more: { [keptFile(first)]: 'other bytes' } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('another sha256') });
    expect(lineOf(repo({ more: keptFiles({ [first]: { beside: 'the sha256 of another picture' } }) }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`beside ${config.views[first].beside}`) });
  });
});

describe('"Look lock" written', () => {
  const line = `"${lockHeading}" written`;
  it('waits while the section reads none', () => {
    expect(lineOf(repo({ more: { [progressFile]: progress({ lock: ['none'] }) } }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining('reads "none"') });
  });
  it('fails on a section without a recipe the kit names, and names it', () => {
    for (const recipe of [recipes[0], recipes[recipes.length - 1]]) {
      // The recipe's words stand nowhere else in the made-up section: the method tests are named by their own names.
      const lock = lockRows({ withoutRecipe: recipe }).filter((r) => !r.toLowerCase().includes(recipe.toLowerCase()));
      expect(lineOf(repo({ more: { [progressFile]: progress({ lock }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(recipe) });
    }
  });
  it('fails on a section that says nothing of the cost', () => {
    expect(lineOf(repo({ more: { [progressFile]: progress({ lock: lockRows({ words: 'Settings: the sun low.' }) }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/word\(s\): cost/) });
  });
});

describe('the sample\'s number and faults', () => {
  const line = 'number and faults';
  const withBody = (body) => repo({ more: { [faultsFile]: faultsText(body) } });
  it('waits while the list reads none, as it does today', () => {
    expect(lineOf(repo({ more: { [faultsFile]: real(faultsFile) } }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining('reads "none"') });
  });
  it('fails on faults with no number, on a number that is none, and on a number with neither a fault nor the words that there is none', () => {
    expect(lineOf(withBody([faultRow(1)]), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('no line with the sample\'s number') });
    expect(lineOf(withBody(['The sample\'s number: 12, clear.', '', faultRow(1)]), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('1 to 10') });
    expect(statusOf(withBody(['The sample\'s number: 8, clear.']), line)).toBe(FAIL);
    expect(statusOf(withBody(['The sample\'s number: 8, clear. No fault was found in round 2.']), line)).toBe(PASS);
  });
  it('fails on a row that is not written as the file says a fault is', () => {
    expect(lineOf(withBody([judged[0], '', faultRow(1, { state: 'done' })]), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${unit}-1`) });
    expect(statusOf(withBody([judged[0], '', faultRow(1, { howBad: 'bad' })]), line)).toBe(FAIL);
    expect(statusOf(withBody([judged[0], '', `| \`${unit}-1\` | round 1 | open |`]), line)).toBe(FAIL);
  });
});

describe('every method test has its result recorded, or its fallback logged', () => {
  const run = tests.filter((t) => !t.notRun);
  const of = (ctx, name) => gateRows(ctx).find((r) => r.line.startsWith(`method test, ${name} (`));
  it('waits for the line of a test that has none, and takes its logged fallback in its place', () => {
    const name = run[0].name;
    const lock = lockRows({ withoutTest: name });
    expect(of(repo({ more: { [progressFile]: progress({ lock }) } }), name)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining(`begins with "${name}"`) });
    const fallback = `- Dec 3, 2026, 5:00 PM MT: the method test ${name} fell short; the fallback of the register taken, and the manager told by mail.`;
    expect(of(repo({ more: { [progressFile]: progress({ lock, log: [ranRow, deliveredRow, fallback] }) } }), name)).toMatchObject({ status: PASS, evidence: expect.stringContaining('fallback is logged') });
    for (const other of run.slice(1)) expect(of(repo({ more: { [progressFile]: progress({ lock }) } }), other.name).status).toBe(PASS);
  });
  it('fails on a line that gives no number', () => {
    const name = run[run.length - 1].name;
    expect(of(repo({ more: { [progressFile]: progress({ lock: lockRows({ noNumber: name }) }) } }), name)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('gives no number') });
  });
  it('asks for the line of a switched test once its key reads otherwise', () => {
    const switched = tests.find((t) => t.notRun);
    expect(of(repo({ more: { [progressFile]: progress({ lock: lockRows({ withoutTest: switched.name }) }) } }), switched.name)).toMatchObject({ status: PASS, evidence: expect.stringContaining('not run') });
    const other = switchedOn();
    expect(of(repo({ config: other, more: { [progressFile]: progress({ lock: lockRows({ withoutTest: switched.name }) }) } }), switched.name).status).toBe(NOT_THERE);
  });
});

describe('the test views the builder places', () => {
  const line = 'the test views the builder places';
  const withRows = (rows) => repo({ more: { [progressFile]: progress({ decisions: rows }) } });
  it('waits for the line of a view that has none', () => {
    expect(lineOf(withRows(placedRows({ without: placed[0] })), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining(`\`${placed[0]}\``) });
  });
  it('fails on a line with no tick, and on one with no place', () => {
    expect(lineOf(withRows(placedRows({ noTick: placed[0] })), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('gives no tick') });
    expect(lineOf(withRows(placedRows({ noPlace: placed[placed.length - 1] })), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('gives no place') });
  });
  it('does not take a line that stands under another heading', () => {
    expect(statusOf(repo({ more: { [progressFile]: progress({ decisions: ['none'], log: [ranRow, deliveredRow, ...placedRows()] }) } }), line)).toBe(NOT_THERE);
  });
});

describe('the sheet of the look-sample unit', () => {
  const line = 'the sheet of the look-sample unit written';
  it('waits for a sheet that is not there', () => {
    expect(lineOf(repo({ without: [sheetFile] }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining(sheetFile) });
  });
  it('fails on a sheet without a section the kit names', () => {
    expect(lineOf(repo({ more: { [sheetFile]: sheet(sheetSections.slice(1)) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(sheetSections[0]) });
  });
  it('fails on a sheet that is older than an addendum that names the unit, and on one that is not committed', () => {
    expect(lineOf(repo({ times: { [`${ADDENDA}/001-a-pass.md`]: 150 } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('001-a-pass.md') });
    expect(lineOf(repo({ times: { [sheetFile]: null } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('not committed') });
    // A newer addendum that does not name the unit asks nothing of the sheet (002 is newer in every made-up repo), and the folder's README is no addendum.
    expect(lineOf(repo(), line)).toMatchObject({ status: PASS, evidence: expect.stringContaining('after the 1 addendum that names') });
    // An addendum names the unit by its name as well, as the layout's passes do ("left of the boardwalk"), in either case of the letters.
    const byName = { [`${ADDENDA}/003-by-name.md`]: `A trunk moves, left of ${config.units[unit].name.toLowerCase()}.` };
    expect(lineOf(repo({ more: byName, times: { [`${ADDENDA}/003-by-name.md`]: 150 } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('003-by-name.md') });
    expect(lineOf(repo({ more: byName, times: { [`${ADDENDA}/003-by-name.md`]: 60 } }), line)).toMatchObject({ status: PASS, evidence: expect.stringContaining('after the 2 addenda that name') });
  });
});

describe('a sheet that is older than an addendum which changes nothing of it', () => {
  // The lead's note n2000 of Dec 3, 2026, 8:03 PM MT, point 2(d): a sheet whose bytes an addendum does not change passes.
  const line = 'the sheet of the look-sample unit written';
  // The files a sheet is made from are the ones it cites at the head of a line: the made-up sheet cites the ones the real sheet cites.
  const cited = [...new Set(real(sheetFile).split('\n').map((r) => (r.match(/^`([^`\s]+\.[a-z]+)`[,:]/) || [])[1]).filter(Boolean))];
  const layoutFile = config.world.layout.path;
  const configFile = cited.find((f) => /\.json$/.test(f) && f !== layoutFile);
  const words = cited.filter((f) => !/\.json$/.test(f));
  const citing = (files = cited) => [sheet(), ...files.map((f) => `\`${f}\`, a heading, line 1:`), `\`views["${unit}.test"]\`:`].join('\n');
  const sources = Object.fromEntries(cited.map((f) => [f, real(f)]));
  const newer = { [`${ADDENDA}/001-a-pass.md`]: 150 };
  const tree = (o = {}) => repo({ more: { [sheetFile]: citing(), ...sources, ...(o.more ?? {}) }, times: newer, then: o.then ?? {} });
  const changedConfig = (change) => { const doc = JSON.parse(real(configFile)); change(doc); return JSON.stringify(doc); };
  const changedLayout = (change) => { const doc = JSON.parse(real(layoutFile)); change(doc); return JSON.stringify(doc); };
  const area = config.units[unit].area;

  it('cites the config, the layout and at least one file of words in the real sheet', () => {
    expect(configFile).toBeTruthy();
    expect(cited).toContain(layoutFile);
    expect(words.length).toBeGreaterThan(0);
  });
  it('passes where nothing the sheet is made from has changed since the sheet\'s last commit, and says what it read', () => {
    const got = lineOf(tree(), line);
    expect(got).toMatchObject({ status: PASS, evidence: expect.stringContaining('001-a-pass.md') });
    expect(got.evidence).toContain(`since its last commit ${sheetCommit.slice(0, 7)}`);
    for (const f of cited) expect(got.evidence).toContain(f);
  });
  it('passes where the unit\'s own build numbers alone, a view of another unit or another area of the layout have changed', () => {
    const other = Object.keys(config.views).find((id) => config.views[id].unit !== unit && !real(sheetFile).includes(`views["${id}"]`));
    const then = {
      [configFile]: changedConfig((doc) => { doc.units[unit].build = { changed: true }; doc.views[other].note = 'another note'; }),
      [layoutFile]: changedLayout((doc) => { doc.areas.find((x) => String(x.id) !== String(area)).name = 'another name'; }),
    };
    expect(lineOf(tree({ then }), line)).toMatchObject({ status: PASS });
  });
  it('fails where a file of words the sheet cites has changed, and names it', () => {
    expect(lineOf(tree({ then: { [words[0]]: `${real(words[0])}\none line more` } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${words[0]} (its bytes differ)`) });
  });
  it('fails where a view of the unit, the unit\'s words, a key of the unit or a settled point has changed in the config', () => {
    const cases = [
      [(doc) => { doc.views[`${unit}.test`].camera = 'another camera'; }, 'views'],
      [(doc) => { delete doc.views[`${unit}.test`]; }, 'views'],
      [(doc) => { doc.units[unit].what = 'another thing'; }, `units.${unit} without build`],
      [(doc) => { doc.keys[config.units[unit].keys[0]].shows = 'another picture'; }, 'keys'],
      [(doc) => { doc.settled = []; }, 'settled'],
    ];
    for (const [change, name] of cases) {
      const got = lineOf(tree({ then: { [configFile]: changedConfig(change) } }), line);
      expect(got, name).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${configFile}: ${name}`) });
    }
  });
  it('fails where the unit\'s area or the differences of the layout have changed', () => {
    expect(lineOf(tree({ then: { [layoutFile]: changedLayout((doc) => { doc.areas.find((x) => String(x.id) === String(area)).name = 'another name'; }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`area ${area}`) });
    expect(lineOf(tree({ then: { [layoutFile]: changedLayout((doc) => { doc.differences = []; }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('differences') });
  });
  it('fails where it cannot read what the sheet is made from: no commit, a file that was not there, a sheet that cites nothing', () => {
    expect(lineOf(repo({ more: { [sheetFile]: citing(), ...sources }, times: newer }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('git does not give the last commit') });
    expect(lineOf(tree({ then: { [words[0]]: null } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${words[0]} cannot be read`) });
    expect(lineOf(repo({ times: newer, then: {} }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('cites no file') });
  });
});

describe('config/look.json created', () => {
  const line = `\`${config.look.file}\` created`;
  const look = () => JSON.parse(real(config.look.file));
  const withLook = (change) => { const data = look(); change(data); return repo({ more: { [config.look.file]: JSON.stringify(data) } }); };
  it('passes on the file as it stands, and waits for one that is not there', () => {
    expect(statusOf(repo(), line)).toBe(PASS);
    expect(lineOf(repo({ without: [config.look.file] }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining(config.look.file) });
  });
  it('fails on a file that is no JSON, lacks a light group, holds one the config does not name, or gives a colour of two numbers', () => {
    const [group] = config.look.lightGroups;
    expect(statusOf(repo({ more: { [config.look.file]: '{' } }), line)).toBe(FAIL);
    expect(lineOf(withLook((d) => { delete d.lightGroups[group]; }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`no group ${group}`) });
    expect(lineOf(withLook((d) => { d.lightGroups.fill = d.lightGroups[group]; }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('a group fill') });
    expect(lineOf(withLook((d) => { d.lightGroups[group].colour = [1, 1]; }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(group) });
    expect(statusOf(withLook((d) => { d.lightGroups[group].strength = 'bright'; }), line)).toBe(FAIL);
  });
  it('fails on a file without a key that look.note lists, and where the kit and the config name two files', () => {
    const keys = Object.keys(look()).filter((key) => key !== 'note' && !key.endsWith('Note') && key !== 'lightGroups');
    const failing = keys.filter((key) => statusOf(withLook((d) => { delete d[key]; }), line) === FAIL);
    expect(failing.length).toBeGreaterThan(3);
    const other = structuredClone(config); other.look.file = 'config/another.json';
    expect(lineOf(repo({ config: other }), line)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('against each other') });
  });
});

describe('the REVIEW block of the stop, with no stand-in', () => {
  const none = 'no stand-in is left';
  const block = `block of stop ${stop} delivered`;
  it('fails while a part of the look sample is a stand-in, and a block logged as delivered then fails too', () => {
    const ctx = repo({ more: { [parts.register]: register({ own: [partRow(unit), { id: `${unit}.water`, state: standIn, mark: null }] }) } });
    expect(lineOf(ctx, none)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${unit}.water`) });
    expect(lineOf(ctx, block)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('never shows a stand-in') });
  });
  it('passes over a row that carries the mark of an ended part, in the look sample and among the other units (addendum 012, rule 7)', () => {
    const gone = { state: standIn, mark: parts.endedMark, ended: { addendum: '012-an-ended-part.md', rule: 7, commit: 'abc1234' } };
    const ctx = repo({ more: { [parts.register]: register({ own: [partRow(unit), { id: `${unit}.web`, ...gone }], others: [partRow('another', { mark }), { id: 'another.web', ...gone }] }) } });
    expect(lineOf(ctx, none)).toMatchObject({ status: PASS, evidence: expect.stringContaining(`none of the 1 parts of \`${unit}\``) });
    // The same row without the mark is a stand-in that still stands, and fails.
    const still = repo({ more: { [parts.register]: register({ own: [partRow(unit), { id: `${unit}.web`, state: standIn, mark: null }] }) } });
    expect(lineOf(still, none)).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${unit}.web`) });
  });
  it('fails on a stand-in among the parts of other units built for the frames of the stop, and waits while none carries the mark', () => {
    expect(lineOf(repo({ more: { [parts.register]: register({ others: [partRow('another', { mark, state: standIn })] }) } }), none)).toMatchObject({ status: FAIL, evidence: expect.stringContaining('another.body') });
    expect(lineOf(repo({ more: { [parts.register]: register({ others: [partRow('another', { state: standIn })] }) } }), none)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining(`\`${mark}\``) });
  });
  it('waits for the logged run of the standins view, and for the logged delivery', () => {
    expect(lineOf(repo({ more: { [progressFile]: progress({ log: [deliveredRow] }) } }), none)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining('`standins`') });
    const ctx = repo({ more: { [progressFile]: progress({ log: [ranRow] }) } });
    expect(statusOf(ctx, none)).toBe(PASS);
    expect(lineOf(ctx, block)).toMatchObject({ status: NOT_THERE, evidence: expect.stringContaining('"delivered"') });
  });
  it('fails where the kit\'s stop is no stop of Phase 3 in review.stops', () => {
    const other = structuredClone(config); other.review.stops.find((s) => s.id === stop).phase = 6;
    expect(gateRows(repo({ config: other })).filter((r) => /stand-in is left|block of stop/.test(r.line)).map((r) => r.status)).toEqual([FAIL, FAIL]);
  });
});
