// What holds the view to the state of two other views: the selectors of the tests and of the gate, read on the
// config as it is and on a copy IN MEMORY with the view's tick and look point moved. No file of the tree is written.
//   node pins.mjs --root <a tree of the repo> --view <a view> --from <alligator-view.json of the tool beside this> --out <folder>
// The tick and the look point come from --from (its first try); every other name and number from the tree.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runnerImport } from 'vite';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const root = resolve(flag('root') ?? '.');
const viewId = flag('view');
const from = JSON.parse(readFileSync(resolve(flag('from')), 'utf8'));
const out = resolve(flag('out') ?? '.');
const CONFIG_FILE = 'config/showcase.json';
const text = readFileSync(resolve(root, CONFIG_FILE), 'utf8');
const config = JSON.parse(text);
const layoutPath = config.world.layout.path;
const layoutText = readFileSync(resolve(root, layoutPath), 'utf8');
const layout = JSON.parse(layoutText);
const newTick = from.tries[0].tick;
const newLook = from.tries[0].lookAt.fittedByTheRule;
const oldLook = config.views[viewId].place.lookAt;

// The lines of the config that hold the view's tick, its look point and the two notes, found by reading the text.
const rows = text.split('\n');
const start = rows.findIndex((r) => r.startsWith(`    ${JSON.stringify(viewId)}: {`));
const next = (at, test) => { for (let i = at; i < rows.length; i += 1) if (test(rows[i])) return i; throw new Error('a line of the view was not found'); };
const tickAt = next(start, (r) => /^\s+"tick": \d+,$/.test(r));
const stateNoteAt = next(tickAt, (r) => /^\s+"note": /.test(r));
const lookAt = next(stateNoteAt, (r) => /^\s+"lookAt": \[$/.test(r));
const placeNoteAt = next(lookAt, (r) => /^\s+"note": /.test(r));
const changedRows = rows.slice();
const lines = [];
const move = (at, was, now) => { const old = rows[at]; const made = old.replace(String(was), String(now)); if (was !== now) { changedRows[at] = made; lines.push({ line: at + 1, old: old.trim(), offered: made.trim() }); } };
move(tickAt, config.views[viewId].state.tick, newTick);
for (let i = 0; i < 3; i += 1) move(lookAt + 1 + i, oldLook[i], newLook[i]);
const changedText = changedRows.join('\n');
const changed = JSON.parse(changedText);
const want = JSON.parse(text); want.views[viewId].state.tick = newTick; want.views[viewId].place.lookAt = newLook;
if (JSON.stringify(changed) !== JSON.stringify(want)) throw new Error('the copy in memory is not the config with the tick and the look point moved, and nothing else');
const owner = (line) => execFileSync('git', ['-C', root, 'blame', '-l', '-L', `${line},${line}`, '--', CONFIG_FILE], { encoding: 'utf8' }).split(' ')[0].replace(/^\^/, '');
const subject = (commit) => execFileSync('git', ['-C', root, 'log', '-1', '--format=%s', commit], { encoding: 'utf8' }).trim();
const laid = (line) => { const commit = owner(line); return { line, commit, subject: subject(commit) }; };

const load = async (file) => (await runnerImport(resolve(root, file), { root, configFile: false })).module;
const { viewCameras } = await load('src/build/view-cameras.ts');
const rig = await load('src/creatures/alligator/rig.ts');
const walk = await load('src/walk/state.ts');
const { readWalkSources } = await load('src/walk/sources-node.ts');
const { gatherSystems } = await load('src/walk/systems.ts');
const gate = await import(pathToFileURL(resolve(root, 'tools/lib/gate-core.mjs')).href);
const sheets = await import(pathToFileURL(resolve(root, 'tools/lib/unit-sheet-core.mjs')).href);
const sheetRun = await import(pathToFileURL(resolve(root, 'tools/lib/unit-sheet-run.mjs')).href);
const passArea = rig.alligatorNumbers(walk.makeWorld(readWalkSources(root), gatherSystems())).beats.pass.area;

// The selector of tests/creatures/alligator-judged.test.ts, its pattern read out of the test's own text.
const judgedTest = readFileSync(resolve(root, 'tests/creatures/alligator-judged.test.ts'), 'utf8');
const patternRow = judgedTest.split('\n').findIndex((r) => r.startsWith('const OF_KEY = '));
const OF_KEY = new RegExp(/^const OF_KEY = \/(.*)\/;$/.exec(judgedTest.split('\n')[patternRow])[1]);
const judgedOf = (c) => {
  const area = layout.areas.find((a) => a.id === passArea);
  return Object.entries(c.views).flatMap(([id, view]) => {
    const key = OF_KEY.exec(view.camera ?? '')?.[1];
    const picture = key === undefined ? undefined : c.keys[key];
    const camera = picture && (area.cameras ?? []).find((cam) => cam.picture === picture.now || cam.picture === picture.file);
    return camera && key !== undefined && view.state ? [{ id, key, tick: view.state.tick }] : [];
  });
};
// The selector of tests/core/view-cameras.test.mjs (the test "share one state").
const sharedOf = (c) => {
  const { states, statesWithout } = viewCameras(c, layout);
  const [sample] = Object.entries(c.units).find(([, unit]) => unit.lookSample === true);
  const judged = Object.entries(c.views).filter(([, described]) => described.unit === sample && c.keys[described.beside]).map(([name]) => name);
  const named = judged.filter((name) => states[name]);
  return { statesWithout, theViewsState: states[viewId], notesAreStrings: Object.keys(states).every((name) => typeof c.views[name].state.note === 'string'), sample, judged, named, namedShareOneState: named.every((name) => JSON.stringify(states[name]) === JSON.stringify(states[named[0]])), bothOrNeither: [0, judged.length].includes(named.length) };
};
// The gate's own list (tools/lib/gate-core.mjs, sampleViews) and its line "two states".
const gateOf = (c) => { const wanted = gate.sampleViews(c); const states = wanted.map(([id, view]) => [id, view.state ? { preset: view.state.preset, tick: view.state.tick } : null]).filter(([, s]) => s); return { sampleViews: wanted.map(([id]) => id), apart: states.some(([, s]) => s.preset !== states[0][1].preset || s.tick !== states[0][1].tick) }; };
// The sheet of the look sample, as tests/tools/unit-sheet.test.mjs asks of it, and the tool's own check, with each config.
const disk = sheetRun.repoFiles(root);
const sample = gate.lookSampleUnit(config);
const sheetOf = (configText, unit) => {
  const file = `${sheetRun.SHEETS}/${unit}.md`;
  const ask = (sheet) => sheets.sheetAgain({ sheet, unit, config: configText, layout: layoutText, paths: { config: CONFIG_FILE, layout: layoutPath }, readFile: disk.read });
  const committed = disk.read(file);
  const first = ask(committed);
  const second = first.faults.length ? null : ask(first.text);
  const mentions = committed.split('\n').flatMap((r, i) => (r.includes(JSON.stringify(viewId)) ? [i + 1] : []));
  return { file, namesTheViewAtLines: mentions, faults: first.faults.length, held: first.held ?? null, moved: (first.moved ?? []).length, madeAgainIsTheCommittedBytes: first.text === committed, secondMakingMoved: second ? (second.moved ?? []).length : null, secondMakingSameBytes: second ? second.text === first.text : null };
};
const files = (configText) => ({ ...disk, read: (path) => (path === CONFIG_FILE ? configText : disk.read(path)) });
const checkOf = (configText, unit) => { try { const got = sheetRun.runUnitSheet({ unit, check: true, files: files(configText) }); return { code: got.code ?? null, keys: Object.keys(got), says: String(got.out ?? got.text ?? got.lines?.join('\n') ?? '').split('\n').slice(0, 4) }; } catch (e) { return { threw: String(e.message).slice(0, 300) }; } };
const unitsWithTheView = Object.keys(config.units).filter((unit) => { const s = disk.read(`${sheetRun.SHEETS}/${unit}.md`); return s !== null && s.includes(`"unit": ${JSON.stringify(config.views[viewId].unit)}`) && s.includes(`"tick": ${config.views[viewId].state.tick}`); });
// git grep ends 1 where no file holds the words.
let kept = [];
try { kept = execFileSync('git', ['-C', root, 'grep', '-l', '-F', `"${viewId}"`, '--', '*.record.json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean); } catch (e) { if (e.status !== 1) throw e; }

const report = {
  view: viewId, head: execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  moved: { tick: { old: config.views[viewId].state.tick, offered: newTick }, lookAt: { old: oldLook, offered: newLook } },
  configLines: { file: CONFIG_FILE, theView: start + 1, changed: lines, stateNote: { line: stateNoteAt + 1, old: rows[stateNoteAt].trim() }, placeNote: { line: placeNoteAt + 1, old: rows[placeNoteAt].trim() }, laidBy: [tickAt + 1, stateNoteAt + 1, lookAt + 2, lookAt + 4, placeNoteAt + 1].map(laid) },
  judgedTest: { file: 'tests/creatures/alligator-judged.test.ts', patternLine: patternRow + 1, pattern: String(OF_KEY), theViewsCamera: config.views[viewId].camera, theViewMatches: OF_KEY.test(config.views[viewId].camera ?? ''), passArea, asItIs: judgedOf(config), moved: judgedOf(changed) },
  viewCamerasTest: { file: 'tests/core/view-cameras.test.mjs', asItIs: sharedOf(config), moved: sharedOf(changed) },
  gate: { file: 'tools/lib/gate-core.mjs', asItIs: gateOf(config), moved: gateOf(changed) },
  sheets: { sample, sheetsHoldingACopyOfTheView: unitsWithTheView, asItIs: Object.fromEntries(unitsWithTheView.map((u) => [u, { again: sheetOf(text, u), check: checkOf(text, u) }])), moved: Object.fromEntries(unitsWithTheView.map((u) => [u, { again: sheetOf(changedText, u), check: checkOf(changedText, u) }])) },
  keptRecordsNamingTheView: kept,
};
mkdirSync(out, { recursive: true });
writeFileSync(resolve(out, 'pins.json'), `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify({ ...report, configLines: { ...report.configLines, stateNote: report.configLines.stateNote.line, placeNote: report.configLines.placeNote.line } }, null, 1));
