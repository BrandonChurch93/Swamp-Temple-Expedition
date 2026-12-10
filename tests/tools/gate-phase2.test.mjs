// Tests of the Phase 2 lines of `npm run gate`. They run the checks on a made-up repo held in memory: the kit's
// own "Done when" line, the config, made-up reports of the walk, a made-up kit/PROGRESS.md and made-up lists of
// parts. No test here starts the real gate, a shell, a build or a browser.
import { describe, it, expect } from 'vitest';
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, lastStateOf, worldDeterminismLine, WORLD_DETERMINISM_LINE, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { ADDENDA, folderOfUnit, gatherParts, partsSettings, registerText, standInState, statesOf } from '../../tools/lib/parts-core.mjs';
import { judgedList, judgedSettings, judgedText } from '../../tools/lib/judged-core.mjs';
import { sizeOfKey } from '../../tools/judged.mjs';

const config = readConfig();
const real = (p) => readFileSync(rootPath(p), 'utf8');
const g = config.tools.gate.phase2;
const parts = partsSettings(config);
const judged = judgedSettings(config);
const causes = config.danger.causes;
const least = config.walk.minPlayMinutes;
const lastState = 'the.last.state';
const address = 'https://example.org/the-blockout';
const scripts = { build: 'vite build', determinism: 'node tools/determinism.mjs', hostcheck: 'node tools/hostcheck.mjs', walk: 'node tools/walk.mjs' };
const toolFiles = { 'tools/determinism.mjs': '//', 'tools/hostcheck.mjs': '//', 'tools/walk.mjs': '//', 'index.html': '<html>' };

// ---- the made-up records ----------------------------------------------------------------------
const report = ({ standIn = null, ends = lastState, setBacks = [], minutes = 11.5 } = {}) => JSON.stringify({
  format: g.walkReportFormat, standIn, take: { ticks: 1, seconds: minutes * 60, minutes, tickHz: config.clock.tickHz },
  endedIn: { tableState: ends, flashTicks: 0 }, counts: { setBacks: setBacks.length },
  setBacks: setBacks.map((cause) => ({ kind: 'setBack', id: `setback.${cause}`, cause, point: [0, 0, 0], by: 'a thing' })),
});
const reportsFor = (list = causes.map((_, i) => i)) => ({
  [`${g.walkReports}/route.report.json`]: report(),
  ...Object.fromEntries(list.map((i) => [`${g.walkReports}/cause-${i}.report.json`, report({ ends: 'somewhere.else', setBacks: [i], minutes: 0.4 })])),
});
// The take `npm run walk` writes beside the report of the whole route: what the world's determinism run plays.
const routeTake = `${g.walkReports}/route.take.json`;
const walkNotes = { [g.walkNotes]: `# The walk\n\nThe walk starts in \`the.first.state\` and ends in \`${lastState}\`.\n` };

const methodText = ['# Method', '## The parts register and fallback chain', '### The places', 'In a place the water is made in code.'].join('\n');
const drawOf = (unit) => `${folderOfUnit(parts, unit)}/draw.ts`;
const partsRow = (unit, more = {}) => ({ id: `${unit}.body`, name: `the body of ${unit}`, method: 'The places', state: standInState(parts), madeOf: { by: parts.madeBy[standInState(parts)][0], files: [drawOf(unit)] }, ...more });
function partsFiles({ units = parts.units, rowOf = partsRow, beside = {} } = {}) {
  const files = { [parts.methodFile]: methodText, ...beside };
  for (const unit of units) {
    files[drawOf(unit)] = `// the drawing of ${unit}`;
    files[`${folderOfUnit(parts, unit)}/${parts.file}`] = JSON.stringify({ unit, parts: [rowOf(unit)] });
  }
  const under = (path) => Object.keys(files).filter((f) => f.startsWith(`${path}/`));
  const repo = {
    exists: (path) => path in files, isFolder: (path) => under(path).length > 0, read: (path) => files[path] ?? null, sha256: (path) => `sha-of:${files[path]}`,
    folders: (path) => [...new Set(under(path).map((f) => f.slice(path.length + 1)).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))].sort(),
  };
  files[parts.register] = registerText(gatherParts({ settings: parts, repo, before: null }).register);
  return files;
}

const judgedBlock = judgedText(config, judgedList(config, sizeOfKey(config))).trim();
const stills = ['out/keep/message-desktop.png', 'out/keep/message-emulator.png'];
const rows = {
  logs: '- Dec 3, 2026, 2:10 AM MT: the three logs passed, MEASURED by npm run walk: the builder\'s line 0.4 m off the left wall; the swing 3.2 s, phase 0.5 s from log to log, width 2.1 m.',
  messages: `- Dec 3, 2026, 2:12 AM MT: the pick-up message test: stills kept in both views, \`${stills[0]}\` and \`${stills[1]}\`; the letter size the reading test set is 0.045 m.`,
  creatures: '- Dec 3, 2026, 2:14 AM MT: the creature checks of step 5, MEASURED: no foot slides, no leg fails to reach, the same tick draws the same frame.',
  take: (minutes) => `- Dec 3, 2026, 2:16 AM MT: the performer's first whole take runs ${minutes} min, beside walk.minPlayMinutes (${least}).`,
  fallback: (minutes) => `- Dec 3, 2026, 2:30 AM MT: the first whole take was short; the fallback of step 6 taken, and the take measured again: ${minutes} min.`,
  told: (minutes) => `- Dec 3, 2026, 2:32 AM MT: the first whole take is still short at ${minutes} min; the line to the manager was sent by mail.`,
  plays: `- Dec 3, 2026, 2:20 AM MT: the blockout plays at ${address}, MEASURED in a desktop browser.`,
};
const allRows = [rows.logs, rows.messages, rows.creatures, rows.take(least + 1.5), rows.plays];
const creatureFiles = Object.fromEntries(Object.keys(config.creatures).filter((id) => config.units[id]).map((id) => [`${parts.folders.creatures}/${id}/checks.test.ts`, '//']));

function repo({ log = allRows, more = {}, without = [], live = address, judgedUnder = judgedBlock, testsEnd = 0, codes = {}, whole = true } = {}) {
  const base = whole ? { ...toolFiles, ...walkNotes, ...reportsFor(), [routeTake]: '{}', ...partsFiles(), ...creatureFiles, ...Object.fromEntries(stills.map((f) => [f, 'png'])) } : {};
  const files = {
    'kit/08-BUILD-ORDER.md': real('kit/08-BUILD-ORDER.md'),
    'package.json': JSON.stringify({ scripts: whole ? scripts : { build: 'vite build' } }),
    'node_modules/vitest': 'dir',
    [judged.progress]: ['# Progress', '', '## Status', '', '- Phase: 2, in progress', `- Live address: ${live}`, '', `## ${judged.heading}`, '', judgedUnder, '', '## Session log', '', ...log].join('\n'),
    ...base, ...more,
  };
  for (const f of without) delete files[f];
  const ran = [];
  return {
    config, files, ran,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: (p) => `sha-of:${files[p]}`,
    size: (p) => (p in files ? files[p].length : null),
    list: (dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`)),
    bytes: (p, n) => { try { const fd = openSync(rootPath(p), 'r'); const head = Buffer.alloc(n); readSync(fd, head, 0, n, 0); closeSync(fd); return head; } catch { return null; } },
    run: (cmd, args) => {
      const text = [cmd, ...args].join(' '); ran.push(text);
      if (cmd === 'npx') return { code: testsEnd, out: '\n Test Files  1 passed (1)\n      Tests  7 passed (7)\n' };
      const name = Object.keys(codes).find((k) => text.includes(k));
      return { code: name ? codes[name] : 0, out: `${text}: done` };
    },
  };
}
const gateRows = (ctx) => runGate(ctx, 2).results.filter((r) => !r.line.startsWith('machine check'));
const lineOf = (ctx, words) => gateRows(ctx).find((r) => r.line.includes(words));
const without = (key) => allRows.filter((r) => r !== (typeof rows[key] === 'function' ? allRows[3] : rows[key]));
const filesUnder = (ctx, folder) => Object.keys(ctx.files).filter((f) => f.startsWith(`${folder}/`));

describe('the gate of Phase 2', () => {
  const gate = gateOf(real('kit/08-BUILD-ORDER.md'), 2);

  it('has a check for every clause of the kit\'s "Done when", and one line for each of the four that its first clause holds', () => {
    expect(gate.lines).toHaveLength(9);
    const results = runGate(repo(), 2).results;
    for (const line of gate.lines.slice(1)) expect(results.find((r) => r.line === line).evidence).not.toMatch(/no check is written for this line yet/);
    expect(results.slice(0, 5).map((r) => r.line)).toEqual(['build green', 'tests green', '`determinism` green', '`hostcheck` green', WORLD_DETERMINISM_LINE]);
    expect(results.some((r) => /no check is written/.test(r.evidence))).toBe(false);
  });

  it('is met when every record is there and whole', () => {
    const got = gateRows(repo());
    expect(got.map((r) => `${r.status}: ${r.line.slice(0, 30)}`).filter((r) => !r.startsWith(PASS))).toEqual([]);
    expect(got).toHaveLength(13);
  });

  it('passes no line by silence: on a repo that holds none of the records no line of the gate reads as met but the tests', () => {
    const got = gateRows(repo({ whole: false, log: [], live: 'none', judgedUnder: 'none' }));
    expect(got.filter((r) => r.status === PASS).map((r) => r.line)).toEqual(['tests green']);
    for (const r of got.filter((x) => x.status === NOT_THERE)) expect(r.evidence).toMatch(/waits for|does not exist yet|has no command/);
    expect(runGate(repo({ whole: false, log: [], live: 'none', judgedUnder: 'none' }), 2).pass).toBe(false);
  });

  it('reads on the real repo without a check that breaks', () => {
    const ctx = repo({ whole: false, log: [], live: 'none', judgedUnder: 'none' });
    const here = { ...ctx, read: (p) => { try { return real(p); } catch { return null; } }, exists: () => false, list: () => [], run: () => ({ code: 0, out: '' }) };
    for (const r of gateRows(here)) expect(r.evidence).not.toMatch(/the check itself broke/);
  });
});

describe('build, tests, determinism and hostcheck', () => {
  it('fail one by one with the command that ends in a fault', () => {
    const got = gateRows(repo({ codes: { 'tools/hostcheck.mjs': 1 } }));
    expect(got.slice(0, 4).map((r) => r.status)).toEqual([PASS, PASS, PASS, FAIL]);
    expect(gateRows(repo({ codes: { 'run --silent build': 1 } }))[0].status).toBe(FAIL);
    expect(gateRows(repo({ testsEnd: 1 }))[1].status).toBe(FAIL);
  });

  it('read "not there" for a command that is not built', () => {
    const got = gateRows(repo({ without: ['tools/hostcheck.mjs'] }))[3];
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toMatch(/tools\/hostcheck\.mjs does not exist yet/);
  });
});

describe('the world\'s determinism run, the fifth line beside the four', () => {
  const world = (ctx) => gateRows(ctx).find((r) => r.line === WORLD_DETERMINISM_LINE);
  const asked = `tools/determinism.mjs --scene ${WORLD_ADDRESS.scene} --take ${routeTake}`;
  const plain = (ctx) => ctx.ran.filter((text) => text.includes('tools/determinism.mjs') && !text.includes('--scene'));

  it('plays the take of the whole route in the world, once, beside the plain run and not in its place', () => {
    const ctx = repo();
    const got = world(ctx);
    expect(got.status).toBe(PASS);
    expect(ctx.ran.filter((text) => text.endsWith(asked))).toHaveLength(1);
    expect(plain(ctx)).toHaveLength(1);
    expect(got.evidence).toContain(`npm run determinism -- --scene ${WORLD_ADDRESS.scene} --take ${routeTake} ended 0`);
    // It hands the tool no frames of its own: the frames are the tool's.
    expect(ctx.ran.find((text) => text.endsWith(asked))).not.toContain('--frames');
  });

  it('fails alone when the world\'s run ends in a fault and the plain run does not: a plain run that passes is never read as the world\'s', () => {
    const got = gateRows(repo({ codes: { '--scene': 1 } }));
    expect(got.slice(0, 5).map((r) => r.status)).toEqual([PASS, PASS, PASS, PASS, FAIL]);
    expect(got[4].evidence).toMatch(/ended 1/);
    expect(runGate(repo({ codes: { '--scene': 1 } }), 2).pass).toBe(false);
  });

  it('quotes the take\'s hash and the tool\'s own verdict where the tool prints them', () => {
    const ctx = repo();
    const said = ['determinism: frames 0, 45, 90 at 1280x720, tier preview, in the world', 'determinism: PASS: 9 draws in 4 fresh browser processes', 'take hash abc123', 'written: out/work/determinism/world/determinism.json'].join('\n');
    const here = { ...ctx, run: (cmd, args) => (args.includes('--scene') ? { code: 0, out: said } : ctx.run(cmd, args)) };
    expect(worldDeterminismLine(here).evidence).toMatch(/ended 0: take hash abc123; determinism: PASS: 9 draws in 4 fresh browser processes$/);
    const red = { ...ctx, run: (cmd, args) => (args.includes('--scene') ? { code: 1, out: said.replace('PASS', 'FAIL') } : ctx.run(cmd, args)) };
    expect(worldDeterminismLine(red)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/ended 1: take hash abc123; determinism: FAIL/) });
  });

  it('waits, and runs nothing in the world, where the take of the whole route is not there', () => {
    const route = `${g.walkReports}/route.report.json`;
    const cases = [
      [repo({ without: [routeTake] }), /waits for the take npm run walk writes beside .*route\.report\.json/],
      [repo({ without: [route] }), /waits for the take of the whole route/],
      [repo({ more: { [route]: report({ ends: 'half.way' }) } }), /waits for the take of the whole route/],
      [repo({ more: { [route]: report({ setBacks: [0] }) } }), /waits for the take of the whole route/],
      [repo({ more: { [route]: report({ standIn: 'the walk\'s own test world' }) } }), /waits for the take of the whole route/],
      [repo({ without: [g.walkNotes] }), /waits for the take of the whole route/],
      [repo({ without: ['tools/determinism.mjs'] }), /tools\/determinism\.mjs does not exist yet/],
    ];
    for (const [ctx, why] of cases) {
      expect(world(ctx)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(why) });
      expect(ctx.ran.some((text) => text.includes('--scene'))).toBe(false);
      expect(runGate(ctx, 2).pass).toBe(false);
    }
  });

  it('takes the report of the route and never a set-back list\'s take', () => {
    const more = Object.fromEntries(causes.map((_, i) => [`${g.walkReports}/cause-${i}.take.json`, '{}']));
    const ctx = repo({ more });
    world(ctx);
    expect(ctx.ran.filter((text) => text.includes('--scene'))).toEqual([`node ${asked}`]);
  });
});

describe('npm run walk ends in the last state, and every set-back list ends where it should', () => {
  const line = 'ends in the last state from inputs';

  it('waits for the command, then for its reports, then for the rooms of the site', () => {
    expect(lineOf(repo({ without: ['tools/walk.mjs'] }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for npm run walk/) });
    expect(lineOf(repo({ without: Object.keys(reportsFor()) }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for the reports/) });
    const standIn = Object.fromEntries(Object.keys(reportsFor()).map((f) => [f, report({ standIn: 'the walk\'s own test world' })]));
    expect(lineOf(repo({ more: standIn }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/stand-in world/) });
  });

  it('reads the last state from the walk\'s own notes and holds none in code', () => {
    expect(lastStateOf(repo())).toBe(lastState);
    expect(lineOf(repo({ without: [g.walkNotes] }), line).status).toBe(NOT_THERE);
    expect(lineOf(repo(), line).evidence).toContain(`ends in \`${lastState}\``);
  });

  it('fails on a route that ends elsewhere, or that took a set-back', () => {
    const route = `${g.walkReports}/route.report.json`;
    expect(lineOf(repo({ more: { [route]: report({ ends: 'half.way' }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/no list with no set-back ends in/) });
    expect(lineOf(repo({ more: { [route]: report({ setBacks: [0] }) } }), line).status).toBe(FAIL);
  });

  it('fails when a cause of danger.causes has no list that takes its set-back, and names it', () => {
    const gone = `${g.walkReports}/cause-${causes.length - 1}.report.json`;
    const got = lineOf(repo({ without: [gone] }), line);
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain(causes[causes.length - 1].what.slice(0, 20));
    expect(got.evidence).toContain(`${causes.length - 1} of ${causes.length} causes`);
  });

  it('fails on a broken report: no JSON, another format, a set-back with no cause of the config', () => {
    const one = `${g.walkReports}/cause-0.report.json`;
    expect(lineOf(repo({ more: { [one]: '{ "format": ' } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/cannot be read as JSON/) });
    expect(lineOf(repo({ more: { [one]: JSON.stringify({ format: 'another/9' }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/is no report of the format/) });
    expect(lineOf(repo({ more: { [one]: report({ ends: 'x', setBacks: [causes.length + 3] }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/names no cause of danger\.causes/) });
  });

  it('fails with the tests, which hold where each list ends', () => {
    expect(lineOf(repo({ testsEnd: 1 }), line).status).toBe(FAIL);
  });
});

describe('the logged lines of steps 3 to 6 and of the live address', () => {
  it('the three logs: waits for the logged line, and fails on one with no time of the swing', () => {
    expect(lineOf(repo({ log: without('logs') }), 'three logs')).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for the line/) });
    expect(lineOf(repo({ log: [...without('logs'), rows.logs.replace('3.2 s', 'slow')] }), 'three logs').status).toBe(FAIL);
    expect(lineOf(repo(), 'three logs').status).toBe(PASS);
  });

  it('the pick-up messages: fails when a kept still the line names is gone, when one view is named, and with no letter size', () => {
    expect(lineOf(repo({ log: without('messages') }), 'pick-up message').status).toBe(NOT_THERE);
    expect(lineOf(repo({ without: [stills[1]] }), 'pick-up message')).toMatchObject({ status: FAIL, evidence: expect.stringContaining(stills[1]) });
    expect(lineOf(repo({ log: [...without('messages'), rows.messages.replace(` and \`${stills[1]}\``, '')] }), 'pick-up message').status).toBe(FAIL);
    expect(lineOf(repo({ log: [...without('messages'), rows.messages.replace('is 0.045 m', 'is set')] }), 'pick-up message').status).toBe(FAIL);
    expect(lineOf(repo({ testsEnd: 1 }), 'pick-up message').status).toBe(FAIL);
  });

  it('the creature checks: wait for the rigs, then for the logged line', () => {
    const rig = Object.keys(creatureFiles)[0].split('/').slice(0, -1).join('/');
    expect(lineOf(repo({ without: filesUnder(repo(), rig) }), 'creature checks')).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for the creatures as grey rigs/) });
    expect(lineOf(repo({ log: without('creatures') }), 'creature checks').status).toBe(NOT_THERE);
    expect(lineOf(repo({ testsEnd: 1 }), 'creature checks').status).toBe(FAIL);
  });

  it('the first whole take: a short play does not hold the gate, but only with the fallback logged and the manager told', () => {
    const line = 'first whole take';
    const short = least - 3;
    const base = without('take');
    expect(lineOf(repo({ log: base }), line).status).toBe(NOT_THERE);
    expect(lineOf(repo(), line).status).toBe(PASS);
    expect(lineOf(repo({ log: [...base, rows.take(short)] }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/no line logs the fallback/) });
    expect(lineOf(repo({ log: [...base, rows.take(short), rows.fallback(least + 0.5)] }), line).status).toBe(PASS);
    expect(lineOf(repo({ log: [...base, rows.take(short), rows.fallback(short + 1)] }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/still short after the fallback/) });
    const told = lineOf(repo({ log: [...base, rows.take(short), rows.fallback(short + 1), rows.told(short + 1)] }), line);
    expect(told.status).toBe(PASS);
    expect(told.evidence).toMatch(/^short, which does not hold this gate/);
  });

  it('the first whole take is read from the last line that logs it: the newest measurement counts, and so with the fallback and the line to the manager', () => {
    const line = 'first whole take';
    const short = least - 3;
    const base = without('take');
    // Long at first, short once mended: the gate reads the mended take.
    const mended = lineOf(repo({ log: [...base, rows.take(least + 0.5), rows.take(short)] }), line);
    expect(mended).toMatchObject({ status: FAIL, evidence: expect.stringMatching(new RegExp(`the take is ${short} min.*no line logs the fallback`)) });
    // Short at first, long once measured again in a line of its own.
    const longer = lineOf(repo({ log: [...base, rows.take(short), rows.take(least + 0.5)] }), line);
    expect(longer.status).toBe(PASS);
    expect(longer.evidence).toMatch(new RegExp(`^${least + 0.5} min, not under`));
    // The fallback measured twice: the last of its lines is the one read.
    expect(lineOf(repo({ log: [...base, rows.take(short), rows.fallback(least + 0.5), rows.fallback(short + 1)] }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/still short after the fallback/) });
    expect(lineOf(repo({ log: [...base, rows.take(short), rows.fallback(short + 1), rows.fallback(least + 0.5)] }), line).status).toBe(PASS);
    const told = lineOf(repo({ log: [...base, rows.take(short), rows.fallback(short + 1), rows.told(short + 0.5), rows.told(short + 1)] }), line);
    expect(told.status).toBe(PASS);
    expect(told.evidence).toContain(`still short at ${short + 1} min`);
  });

  it('the blockout at the deployed address: waits for the address, then for the logged line that names it', () => {
    const line = 'the blockout plays';
    expect(lineOf(repo({ live: 'none' }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/Live address/) });
    expect(lineOf(repo({ log: without('plays') }), line).status).toBe(NOT_THERE);
    expect(lineOf(repo({ log: [...without('plays'), rows.plays.replace(address, 'https://example.org/another')] }), line).status).toBe(NOT_THERE);
    expect(lineOf(repo(), line).status).toBe(PASS);
  });
});

describe('every part registered', () => {
  const line = 'every part registered';
  const [standIn, built, fallback] = statesOf(parts);

  it('passes on a register that is as the lists stand, each row a stand-in', () => {
    const got = lineOf(repo(), line);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`${parts.units.length} parts of ${parts.units.length} units`);
  });

  it('waits for the units whose folder is not there yet', () => {
    const some = partsFiles({ units: parts.units.slice(0, 2) });
    const all = repo();
    const got = lineOf(repo({ more: some, without: Object.values(parts.folders).flatMap((folder) => filesUnder(all, folder)).filter((f) => !(f in some)) }), line);
    expect(got).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(new RegExp(`${parts.units.length - 2} of ${parts.units.length} units`)) });
  });

  it('fails on a missing or broken register, and on one that is not as the lists stand', () => {
    expect(lineOf(repo({ without: [parts.register] }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/is missing/) });
    expect(lineOf(repo({ more: { [parts.register]: '{ "units": ' } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/cannot be read as JSON/) });
    const unit = parts.units[0];
    const changed = { [`${folderOfUnit(parts, unit)}/${parts.file}`]: JSON.stringify({ unit, parts: [partsRow(unit, { name: 'another name' })] }) };
    expect(lineOf(repo({ more: changed }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/run npm run parts/) });
  });

  it('fails on a fault in a folder\'s list: a state the kit does not have, a list that is gone', () => {
    const unit = parts.units[0];
    const file = `${folderOfUnit(parts, unit)}/${parts.file}`;
    expect(lineOf(repo({ more: { [file]: JSON.stringify({ unit, parts: [partsRow(unit, { state: 'done' })] }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/fault\(s\) in the lists of parts/) });
    expect(lineOf(repo({ without: [file] }), line).status).toBe(FAIL);
  });

  // Addendum 012, rule 7: a row that carries the mark of an ended part is counted apart, and its mark is held to the rule.
  describe('with a part that an addendum ended', () => {
    const unit = parts.units[0];
    const commit = 'abc1234';
    const addendum = `${ADDENDA}/012-an-ended-part.md`;
    const rule = 'Rule 7. A part that an addendum ends.\n\n- It ends the rows whose names begin "the web".\n';
    const list = `${folderOfUnit(parts, unit)}/${parts.file}`;
    const web = (more = {}) => partsRow(unit, { id: `${unit}.web`, name: `the web of ${unit}`, ...more });
    const view = Object.keys(parts.views).find((id) => parts.views[id] === unit);
    const record = (made, ids, more = {}) => JSON.stringify({ made, view: { id: view, ofState: true, ...more }, drawn: {}, standIns: ids.map((part) => ({ part, unit, pieces: 1 })), listOf: 'draw' });
    const kept = `${parts.keptFolders[0]}/keep/${view}.json`;
    const layout = JSON.stringify({ areas: [{ id: parts.areas[unit], solids: [] }] });
    /** The files of a repo whose first unit had a body and a web, and whose web is then ended; `git` answers as git would. */
    function endedRepo({ more = {}, behind = [commit], three = { addendum: addendum.slice(ADDENDA.length + 1), rule: 7, commit } } = {}) {
      const was = repo({ more: { [list]: JSON.stringify({ unit, parts: [partsRow(unit), web()] }) } });
      const { [parts.register]: _first, ...before } = was.files;
      const under = (files, path) => Object.keys(files).filter((f) => f.startsWith(`${path}/`));
      const asRepo = (files) => ({
        exists: (path) => typeof files[path] === 'string', isFolder: (path) => under(files, path).length > 0, read: (path) => files[path] ?? null, sha256: (path) => `sha-of:${files[path]}`,
        folders: (path) => [...new Set(under(files, path).map((f) => f.slice(path.length + 1)).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))].sort(),
        trackedUnder: (folder) => under(files, folder), behindHead: (c) => behind.includes(c),
      });
      const first = gatherParts({ settings: parts, repo: asRepo(before), before: null }).register;
      const now = { ...before, [addendum]: rule, [list]: JSON.stringify({ unit, parts: [partsRow(unit), web({ mark: parts.endedMark, ended: three })] }), [parts.layout]: layout, [kept]: record('2026-12-03T19:00:00.000Z', [`${unit}.body`]), ...more };
      const register = registerText(gatherParts({ settings: parts, repo: asRepo(now), before: first }).register);
      const gone = Object.keys(now).filter((f) => now[f] === undefined);
      const ctx = repo({ more: Object.fromEntries(Object.entries({ ...now, [parts.register]: register }).filter(([, text]) => text !== undefined)), without: gone });
      const tracked = Object.keys(ctx.files);
      return { ...ctx, run: (cmd, args) => {
        if (cmd !== 'git') return ctx.run(cmd, args);
        ctx.ran.push([cmd, ...args].join(' '));
        if (args[0] === 'ls-files') return { code: 0, out: tracked.map((f) => `${f}\0`).join('') };
        if (args[0] === 'merge-base') return { code: behind.some((c) => args.includes(`${c}^{commit}`)) ? 0 : 1, out: '' };
        return { code: 0, out: '' };
      } };
    }

    it('passes and counts the ended row apart where a kept record of a still of its unit lists the stand-ins without it, and fails where none does', () => {
      const got = lineOf(endedRepo(), line);
      expect(got.status).toBe(PASS);
      expect(got.evidence).toContain(`${parts.units.length} \`${standIn}\`, 0 \`${built}\`, 0 \`${fallback}\``);
      expect(got.evidence).toContain(`1 row(s) carry the mark \`${parts.endedMark}\` and are counted apart`);
      expect(got.evidence).toMatch(/holds none of them among the stand-ins it was drawn from \(addendum 012, rule 7\); the first: ended by rule 7 of /);
      // UNKNOWN does not let the mark stand (the lead's rulings of Dec 3, 2026, 7:16 and 7:19 PM MT): no kept record, or a working still alone.
      expect(lineOf(endedRepo({ more: { [kept]: undefined } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not stand: a record is missing: no kept record lists the stand-ins of/) });
      expect(lineOf(endedRepo({ more: { [kept]: record('2026-12-03T19:00:00.000Z', [`${unit}.body`], { tick: 100, tickAsked: 100, ofState: false }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/a record is missing/) });
      expect(lineOf(endedRepo({ more: { [kept]: record('2026-12-03T19:00:00.000Z', [`${unit}.web`]) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not stand: the newest kept record that lists the stand-ins of/) });
    });

    it('fails where the mark does not stand: no addendum, a commit not behind the head, the id still in the drawing', () => {
      expect(lineOf(endedRepo({ more: { [addendum]: undefined } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/the mark `\w+` does not stand: the addendum it names/) });
      expect(lineOf(endedRepo({ behind: [] }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not stand: the commit abc1234 is not one git knows/) });
      expect(lineOf(endedRepo({ more: { [drawOf(unit)]: `things.push({ part: '${unit}.web' })` } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not stand: its id still stands in 1 file/) });
      expect(lineOf(endedRepo({ more: { [parts.layout]: JSON.stringify({ areas: [{ id: parts.areas[unit], solids: [{ name: `the web of ${unit}`, shape: 'box', centre: [0, 1, 0], size: [1, 2, 1], turn_y_deg: 0 }] }] }) } }), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not stand: the layout still holds a solid of its name/) });
    });
  });

  // The manager's ruling of Dec 3, 2026, 5:49 PM MT: a built row that holds by rule 54 and passes rule 56 may stand.
  const first = parts.units[0];
  const model = 'public/models/body.glb';
  const script = { branch: 'work/blender', commit: '0123abc', path: 'blender/body.py' };
  const builtRow = (more = {}) => partsRow(first, { state: built, madeOf: { by: parts.scriptMade, files: [drawOf(first), model], script }, ...more });
  const withRow = (rowOf, without = []) => repo({ more: partsFiles({ rowOf: (unit) => (unit === first ? rowOf(unit) : partsRow(unit)), beside: { [model]: 'a model' } }), without });
  const git = (ctx, answer) => ({ ...ctx, run: (cmd, args) => (cmd === 'git' ? (ctx.ran.push([cmd, ...args].join(' ')), answer === null ? { code: 128, out: 'fatal: not a git repository' } : { code: 0, out: answer.map((f) => `${f}\0`).join('') }) : ctx.run(cmd, args)) });

  it('passes with a built row that names its script and whose files git holds, and says how many rows read which state', () => {
    const ctx = git(withRow(() => builtRow()), [drawOf(first), model]);
    const got = lineOf(ctx, line);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`${parts.units.length - 1} \`${standIn}\`, 1 \`${built}\`, 0 \`${fallback}\``);
    // Git is asked once for the built rows, beside what the gate's other lines ask of it, and not at all where no row reads built.
    const plain = repo();
    expect(lineOf(plain, line).status).toBe(PASS);
    const asked = (of) => of.ran.filter((text) => text === 'git ls-files -z').length;
    expect(asked(ctx)).toBe(asked(plain) + 1);
  });

  it('fails on a built row that fails rule 56: a file git does not hold, git giving no answer, a file not there, no script named', () => {
    const loose = lineOf(git(withRow(() => builtRow()), [drawOf(first)]), line);
    expect(loose).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/fault\(s\) in the lists of parts/) });
    expect(loose.evidence).toMatch(/not tracked by git/);
    const silent = lineOf(git(withRow(() => builtRow()), null), line);
    expect(silent).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/git gave no answer/) });
    expect(lineOf(git(withRow(() => builtRow(), [model]), [drawOf(first), model]), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/its file is not in the repo/) });
    const unnamed = lineOf(git(withRow(() => partsRow(first, { state: built, madeOf: { by: parts.scriptMade, files: [drawOf(first)] } })), [drawOf(first)]), line);
    expect(unnamed).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not name the script's branch, commit and path/) });
  });

  it('fails on a built row that does not hold by rule 54: made as a stand-in is, or by code with no line of the kit that plans code for it', () => {
    const asStandIn = lineOf(git(withRow(() => partsRow(first, { state: built })), [drawOf(first)]), line);
    expect(asStandIn).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/fault\(s\) in the lists of parts/) });
    const coded = (planned) => lineOf(git(withRow(() => partsRow(first, { state: built, madeOf: { by: parts.codeMade, files: [drawOf(first)], ...(planned ? { planned } : {}) } })), [drawOf(first)]), line);
    expect(coded(null)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/made by code and does not give the line of the kit/) });
    expect(coded('kit/03-METHOD.md, The places: made in code')).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/made by code and does not give the line of the kit/) });
    expect(coded({ file: parts.methodFile, heading: 'The places', words: ['the water is made in code'] }).status).toBe(PASS);
  });

  it('takes a fallback row that says which fallback was taken and where it is logged, and fails on one that does not', () => {
    const fell = (more) => partsRow(first, { state: fallback, madeOf: { by: parts.madeBy[fallback][0], files: [drawOf(first)] }, ...more });
    const good = lineOf(withRow(() => fell({ fallback: { named: 'a simpler shape', logged: 'kit/PROGRESS.md, Decisions' } })), line);
    expect(good.status).toBe(PASS);
    expect(good.evidence).toContain(`1 \`${fallback}\``);
    expect(lineOf(withRow(() => fell({})), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not say which fallback was taken/) });
  });

  // Addendum 014, rule 6: "A mark stands beside a row's state and is no state", and a row that carries one "does not fail for its mark".
  it('fails no row for the mark of the stop\'s frames: the row is counted in its own state and held to what that state asks; a mark is no state', () => {
    const mark = parts.marks[0];
    const plain = lineOf(withRow(() => partsRow(first, { mark })), line);
    expect(plain.status).toBe(PASS);
    expect(plain.evidence).toContain(`${parts.units.length} \`${standIn}\`, 0 \`${built}\`, 0 \`${fallback}\``);
    expect(plain.evidence).toContain(`1 row(s) carry the mark \`${mark}\` beside their state, which fails no row`);
    const made = lineOf(git(withRow(() => builtRow({ mark })), [drawOf(first), model]), line);
    expect(made.status).toBe(PASS);
    expect(made.evidence).toContain(`${parts.units.length - 1} \`${standIn}\`, 1 \`${built}\`, 0 \`${fallback}\``);
    expect(lineOf(repo(), line).evidence).not.toContain('beside their state');
    // The mark carries no row past what its state asks, a word that is no mark of the register fails, and neither mark is a state.
    const unnamed = lineOf(git(withRow(() => partsRow(first, { state: built, mark, madeOf: { by: parts.scriptMade, files: [drawOf(first)] } })), [drawOf(first)]), line);
    expect(unnamed).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/does not name the script's branch, commit and path/) });
    expect(lineOf(withRow(() => partsRow(first, { mark: 'finished' })), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/is not a mark of the register/) });
    for (const word of [mark, parts.endedMark]) expect(lineOf(withRow(() => partsRow(first, { state: word })), line)).toMatchObject({ status: FAIL, evidence: expect.stringMatching(/is not a state of the kit/) });
  });
});

describe('judged list written', () => {
  const line = 'judged list written';

  it('passes on the list as views gives it, waits while "none" stands under the heading, fails on a list that differs', () => {
    expect(lineOf(repo(), line).status).toBe(PASS);
    expect(lineOf(repo({ judgedUnder: 'none' }), line)).toMatchObject({ status: NOT_THERE, evidence: expect.stringMatching(/waits for the list under its heading/) });
    const lines = judgedBlock.split('\n');
    expect(lineOf(repo({ judgedUnder: lines.slice(0, -2).join('\n') }), line).status).toBe(FAIL);
    expect(lineOf(repo({ judgedUnder: judgedBlock.replace(/\d+ degrees wide/, '12 degrees wide') }), line).status).toBe(FAIL);
  });
});
