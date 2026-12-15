// Which files of the walk's folder the gate's walk line takes for reports, and what the walk tool names its own files
// (the lead's ruling of Dec 15, 2026, 1:34 PM MT).
//
// Why. The walk line of `npm run gate` (tools/lib/gate-core.mjs, walkReports and walkLine) takes every file under
// tools.gate.phase2.walkReports whose name ends in `.report.json` for a report of the walk, and fails on one that is
// not of the format tools.gate.phase2.walkReportFormat. That is as strict as it should be and stays so. But
// `npm run walk -- --person` wrote its own files into the same folder under names ending in `.report.json`
// (person.report.json and four more), and those are no walk reports: they hold the person's verdict and blocks and
// no format. So a disk on which the person had been played gave a red walk line beside a good route.
// The mend is at the writer: the person's files end in `.result.json` (src/walk/run-walk.mjs). The check is not
// changed and no name is hidden from it.
//
// This file holds three things, on a made-up tree held in memory and on the text of the walk tool:
//   (i)   a file of the person's shape under a name ending in `.report.json` fails the walk line, as before;
//   (ii)  the same file under its new name is not read by the walk line at all: the line says what it says without it;
//   (iii) the walk tool's own text quotes no name ending in `.report.json`: the only reports it writes carry the name
//         the play itself gives (run.name, src/walk/play-node.ts), which belongs to a report of the format.
// No test here starts the gate, the walk, a shell, a build or a browser.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { walkLine, PASS, FAIL } from '../../tools/lib/gate-core.mjs';

const config = readConfig();
const g = config.tools.gate.phase2;
const causes = config.danger.causes;
const lastState = 'the.last.state';

/** A made-up report of the walk, of the format the gate reads. */
const report = ({ ends = lastState, setBacks = [], minutes = 11.5 } = {}) => JSON.stringify({
  format: g.walkReportFormat, standIn: null, take: { ticks: 1, seconds: minutes * 60, minutes, tickHz: config.clock.tickHz },
  endedIn: { tableState: ends, flashTicks: 0 }, counts: { setBacks: setBacks.length },
  setBacks: setBacks.map((cause) => ({ kind: 'setBack', id: `setback.${cause}`, cause, point: [0, 0, 0], by: 'a thing' })),
});

/** What `npm run walk -- --person` writes: a record, the sum of the inputs, a verdict and its own blocks. No format. */
const personFile = JSON.stringify({
  record: { tool: 'walk', inputs: 'out/work/takes/whole.inputs.json' },
  inputsSha256: 'a'.repeat(64), verdict: 'PASS', lists: [], person: { ticks: 1, endedIn: lastState, takeEndedIn: lastState },
});

/** A made-up tree with a good route and one list for every cause, and `more` beside them. The tests are green in it. */
function tree(more = {}) {
  const files = {
    'package.json': JSON.stringify({ scripts: { walk: 'node tools/walk.mjs' } }),
    'tools/walk.mjs': '//',
    [g.walkNotes]: `# The walk\n\nThe walk starts in \`the.first.state\` and ends in \`${lastState}\`.\n`,
    [`${g.walkReports}/route.report.json`]: report(),
    ...Object.fromEntries(causes.map((_, i) => [`${g.walkReports}/cause-${i}.report.json`, report({ ends: 'somewhere.else', setBacks: [i], minutes: 0.4 })])),
    ...more,
  };
  return {
    config,
    read: (path) => files[path] ?? null,
    exists: (path) => path in files,
    list: (folder) => Object.keys(files).filter((f) => f.startsWith(`${folder}/`)),
    tests: () => ({ status: PASS, evidence: 'the made-up tests are green' }),
  };
}

/** The names the person's files had, and the names they have now, in the same order. */
const OLD_NAMES = ['person.report.json', 'person.keys.report.json', 'person.page.report.json', 'person.keys.page.report.json', 'person.pace-0.5.report.json'];
const NEW_NAMES = ['person.result.json', 'person.keys.result.json', 'person.page.result.json', 'person.keys.page.result.json', 'person.pace-0.5.result.json'];

describe('the walk line and the files of `npm run walk -- --person`', () => {
  it('passes on the made-up tree with a good route and a list for every cause', () => {
    expect(walkLine(tree())).toMatchObject({ status: PASS, evidence: expect.stringMatching(/^route\.report\.json ends in `the\.last\.state` with no set-back/) });
  });

  for (const name of OLD_NAMES) {
    it(`(i) fails where a file of the person's shape lies there as ${name}`, () => {
      const got = walkLine(tree({ [`${g.walkReports}/${name}`]: personFile }));
      expect(got.status).toBe(FAIL);
      expect(got.evidence).toContain(`${g.walkReports}/${name} is no report of the format ${g.walkReportFormat}`);
    });
  }

  it('(i) fails the same way where that file lies in a folder under the reports\' folder', () => {
    const got = walkLine(tree({ [`${g.walkReports}/kept/person.report.json`]: personFile }));
    expect(got).toMatchObject({ status: FAIL, evidence: expect.stringContaining(`${g.walkReports}/kept/person.report.json is no report of the format`) });
  });

  for (const name of NEW_NAMES) {
    it(`(ii) says what it says without it where the same file lies there as ${name}`, () => {
      const without = walkLine(tree());
      expect(without.status).toBe(PASS);
      expect(walkLine(tree({ [`${g.walkReports}/${name}`]: personFile }))).toEqual(without);
    });
  }

  it('(ii) says what it says without them where all five lie there under their new names', () => {
    const all = Object.fromEntries(NEW_NAMES.map((name) => [`${g.walkReports}/${name}`, personFile]));
    expect(walkLine(tree(all))).toEqual(walkLine(tree()));
  });
});

describe('the names the walk tool gives its files', () => {
  const file = 'src/walk/run-walk.mjs';
  const rows = readFileSync(rootPath(file), 'utf8').split('\n');

  it('(iii) quotes no name ending in .report.json: a report of the walk is named by the play alone', () => {
    // A quoted text, of any of the three kinds of quote, that ends in `.report.json`: a name the tool gives a file itself.
    const quoted = rows.flatMap((row, at) => [...row.matchAll(/[^'"`\s(]*\.report\.json(?=['"`])/g)].map((name) => `${file} row ${at + 1}: ${name[0]}`));
    expect(quoted).toEqual([]);
  });

  it('(iii) reads the tool that writes the files: it writes them, and the person\'s files are among them', () => {
    // So that the case above does not go green on a file that writes nothing, or on another file.
    expect(rows.filter((row) => row.includes('writeJson(')).length).toBeGreaterThan(0);
    expect(rows.some((row) => row.includes('flags.person'))).toBe(true);
  });
});
