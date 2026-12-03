// Tests of `npm run status -- --check <file>`: the check of a status text before it is sent.
// The rules are the manager's (addendum 006, Part A, rules 4 to 6). Every limit, heading and name is
// read from the config, from kit/shared/status.md and from kit/PROGRESS.md by code; the texts are made up.
import { describe, it, expect } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, relative } from 'node:path';
import { ROOT, readConfig, rootPath } from '../../tools/lib/config.mjs';
import { section } from '../../tools/lib/gate-core.mjs';
import { checkReport, checkStatus, fileEndings, helperNames, tableBranches, templateHeadings } from '../../tools/lib/status-check.mjs';
import { checkInputs } from '../../tools/lib/status-check-run.mjs';
import { statusLines } from '../../tools/lib/status-core.mjs';

const config = readConfig();
const set = config.tools.status;
const template = readFileSync(rootPath(set.template), 'utf8');
const headings = templateHeadings(template);
const names = headings.map((h) => h.name);
const [first] = names;
const toManager = config.manager.toManager;
const blocks = Object.entries(set.blocks);
const [listName, listLimit] = Object.entries(set.lists)[0];

// Made-up names, so no test leans on who works here tonight.
const helpers = ['reed_cutter', 'lamp_keeper'];
const branches = ['main', 'agent/reeds'];
const folders = ['tools', 'config', 'kit'];
const endings = ['mjs', 'json', 'png', 'mp4', 'md'];
const check = (text, more = {}) => checkStatus({ text, config, template, helpers, branches, folders, endings, ...more });
const rulesAt = (result, line) => result.breaks.filter((b) => b.line === line).map((b) => b.rule);

const wordsOf = (n) => Array.from({ length: n }, (_, i) => (i % 2 ? 'reed' : 'water')).join(' ');
/** A status that keeps every rule; `over` replaces or adds lines by the heading they stand under. */
function status(over = {}) {
  const part = {
    decision: `${first}: Which words open the film?`,
    running: 'The build keeps running while this waits.',
    status: 'Status (2:10 AM MT): Phase 1 complete (The adventure on paper)',
    landed: ['What landed: The whole walk runs on grey stand-ins (MEASURED).', 'The commands for the look sample are tested (MEASURED).'],
    attached: 'Attached: Swamp Temple Expedition - Screenshot 01 - 1280x720.png; Swamp Temple Expedition - Preview 02 - 1280x720.mp4',
    phases: ['Phases remaining:', '- Phase 2 (Engine and blockout): the whole walk on grey stand-ins | You receive: the walk at the live address'],
    open: ['Open items: The headset check is UNKNOWN until delivery.'],
    renders: 'Renders / ElevenLabs credits used: 5 stills (MEASURED); 0 credits (no budget set)',
    links: 'Links: https://example.invalid/repo, branch main, commit abc1234; tools/compare.mjs by reed_cutter in 3 files',
    ...over,
  };
  return [part.decision, part.running, '', part.status, ...part.landed, part.attached, '', ...part.phases, '', ...part.open, part.renders, part.links]
    .filter((row) => row !== null).join('\n');
}
const lineOf = (text, start) => text.split('\n').findIndex((row) => row.startsWith(start)) + 1;

describe('status check: what it reads', () => {
  it('takes the headings and their order from the template', () => {
    expect(names).toEqual(['Decision needed', 'Status', 'What landed', 'Attached', 'Phases remaining', 'Open items', 'Renders / ElevenLabs credits used', 'Links']);
    expect(headings.filter((h) => h.optional).map((h) => h.name)).toEqual([set.free]);
    expect(headings.filter((h) => h.list).map((h) => h.name)).toEqual(Object.keys(set.lists));
  });

  it('is told by the config only of headings the template has, with whole numbers for its limits', () => {
    for (const name of [...Object.keys(set.blocks), ...Object.keys(set.lists), set.free, set.namesFiles]) expect(names).toContain(name);
    for (const [, limit] of blocks) { expect(Number.isInteger(limit.maxLines) && limit.maxLines > 0).toBe(true); expect(Number.isInteger(limit.maxWords) && limit.maxWords > 0).toBe(true); }
    expect(Number.isInteger(listLimit.maxWords) && listLimit.maxWords > 0).toBe(true);
  });

  it('reads the helpers and their branches from the table of the progress file', () => {
    const table = ['| Agent | Started | Branch | Work |', '| --- | --- | --- | --- |', '| `reed_cutter` | 1 AM | `agent/reeds` | the reeds |', '| `reed_cutter`, the mends | 2 AM | `agent/reeds`; `agent/mends` for the second | mends |', '| `lamp_keeper` | 2 AM | none | lamps |'].join('\n');
    expect(helperNames(table)).toEqual(['reed_cutter', 'lamp_keeper']);
    expect(tableBranches(table)).toEqual(['agent/reeds', 'agent/mends']);
    const real = helperNames(section(readFileSync(rootPath(set.helpers.file), 'utf8'), set.helpers.section));
    expect(real.length).toBeGreaterThan(0);
    const inputs = checkInputs({ config, root: ROOT });
    expect(inputs.helpers).toEqual(real);
    expect(inputs.branches).toContain('main');
    expect(inputs.folders).toContain('tools');
    expect(inputs.endings).toContain('json');
    // A status that names a helper of the real table is caught with what the command itself reads.
    const named = checkStatus({ text: status({ open: [`Open items: ${real[0]} is still at work.`] }), ...inputs });
    expect(named.breaks.map((b) => b.rule).join(' ')).toContain(`"${real[0]}"`);
  });

  it('takes the endings of file names from the files given and from the config', () => {
    expect(fileEndings(['a/b.mjs', 'c.PNG', 'no-ending', 'two words.txt'], { one: { two: 'x/y.json' }, three: 'a sentence that ends in a word.' }).sort()).toEqual(['json', 'mjs', 'png']);
  });
});

describe('status check: a status that keeps the rules', () => {
  it('passes, with a question and the line that says the build keeps running', () => {
    const result = check(status());
    expect(result.breaks).toEqual([]);
    expect(result.ok).toBe(true);
    expect(checkReport(result, 'a.txt')).toHaveLength(1);
  });

  it('passes with "None" and no line after it, without the Links line, and with the blocks as lists at their limits', () => {
    const [, limit] = blocks[0];
    const full = Array.from({ length: limit.maxLines }, () => `- ${wordsOf(limit.maxWords)}`);
    const text = status({
      decision: `${first}: None`, running: null, links: null,
      landed: ['What landed:', ...full], open: ['Open items:', ...full],
      phases: ['Phases remaining:', `- ${wordsOf(listLimit.maxWords)}`],
    });
    expect(check(text).breaks).toEqual([]);
  });

  it('lets the Links line hold a hash, a path, a branch, a helper and a count of files, and the Attached line its file names', () => {
    const text = status();
    expect(rulesAt(check(text), lineOf(text, 'Links:'))).toEqual([]);
    expect(rulesAt(check(text), lineOf(text, 'Attached:'))).toEqual([]);
  });

  it('does not take plain words and numbers for a hash, a path or a branch', () => {
    const text = status({ open: ['Open items: The main hall and/or the stair, 24/7, 1234567 bytes, 3.5 s a frame, a decade of defaced stone; the file is small.'] });
    expect(check(text).breaks).toEqual([]);
  });

  it('holds the lines that `npm run status` writes itself, from a progress file in plain words', () => {
    const progress = ['## Status', '', '- Live address: https://example.invalid/swamp', '- Review page: none', '', '## Phases', '', '| Phase | Plain summary | Brandon receives | Status |', '| --- | --- | --- | --- |',
      '| 0 | Ground truth: measure the workspace | The first status | done |', '| 1 | The rough cut: the route written out | The rough cut | pending |', '',
      '## Open items', '', '- The fog test is slow.', '', '## For Brandon to decide', '', '- Which words open the film?', '', '## Session log', '', '- The test scene draws.', ''].join('\n');
    const buildOrder = readFileSync(rootPath('kit', '08-BUILD-ORDER.md'), 'utf8');
    for (const text of [progress, progress.replace('- Which words open the film?', 'none')]) {
      const { lines } = statusLines({ progress: text, buildOrder, config, time: 'Dec 3, 2026, 2:10 AM MT', landed: null, attached: ['Screenshot 01 - 640x360.png'], counts: { stills: 1, previews: 0 }, ledger: null, code: { short: 'abc1234', branch: 'main' } });
      expect(check(lines.join('\n')).breaks).toEqual([]);
    }
  });
});

describe('status check: a status that breaks a rule', () => {
  it('names the first line when it does not start with the first heading', () => {
    const result = check(`Hello.\n${status()}`);
    expect(rulesAt(result, 1)).toEqual([`the first line starts with "${first}:"`]);
    expect(rulesAt(check(`\n${status()}`), 1)).toContain(`the first line starts with "${first}:"`);
  });

  it('wants the line that says the build keeps running where a question stands', () => {
    expect(rulesAt(check(status({ running: null })), 1).join(' ')).toMatch(/keeps running/);
    expect(rulesAt(check(status({ decision: `${first}:` })), 1).join(' ')).toMatch(/one question, or "None"/);
  });

  it(`names every line that starts with "${toManager}"`, () => {
    const text = `${status()}\n\n${toManager} Which words open the film?`;
    const result = check(text);
    expect(result.breaks.map((b) => b.line)).toEqual([text.split('\n').length]);
    expect(result.breaks[0].rule).toContain(toManager);
  });

  for (const [name, limit] of blocks) {
    it(`holds "${name}" to ${limit.maxLines} lines of ${limit.maxWords} words`, () => {
      const key = name === blocks[0][0] ? 'landed' : 'open';
      const many = [`${name}: one.`, ...Array.from({ length: limit.maxLines }, (_, i) => `Line ${i + 2}.`)];
      const tooMany = check(status({ [key]: many }));
      expect(tooMany.breaks).toHaveLength(1);
      expect(tooMany.breaks[0].text).toBe(`Line ${limit.maxLines + 1}.`);
      expect(tooMany.breaks[0].rule).toContain(`at most ${limit.maxLines} lines`);
      const long = status({ [key]: [`${name}: ${wordsOf(limit.maxWords + 1)}`] });
      const tooLong = check(long);
      expect(tooLong.breaks.map((b) => b.line)).toEqual([lineOf(long, `${name}:`)]);
      expect(tooLong.breaks[0].rule).toContain(`this one holds ${limit.maxWords + 1}`);
    });

    it(`finds a hash, a path, a branch, a helper and a count of files under "${name}", each by its name`, () => {
      const key = name === blocks[0][0] ? 'landed' : 'open';
      const cases = [
        ['Pushed at abc1234 tonight.', 'no commit hash', '"abc1234"'],
        ['The sheet is made by tools/compare.mjs now.', 'no file path', '"tools/compare.mjs"'],
        ['The sheet is made by compare.mjs now.', 'no file path', '"compare.mjs"'],
        ['It is all on agent/reeds now.', 'no branch name', '"agent/reeds"'],
        ['It is merged into main now.', 'no branch name', '"main"'],
        ['The reeds are cut by reed_cutter now.', "no helper's name", '"reed_cutter"'],
        ['The lamps are lit by the Lamp Keeper now.', "no helper's name", '"lamp_keeper"'],
        ['The reeds came in thirteen new files.', 'no count of files', '"thirteen new files"'],
        ['The reeds came in 13 files.', 'no count of files', '"13 files"'],
      ];
      for (const [words, rule, named] of cases) {
        const text = status({ [key]: [`${name}: A plain line.`, words] });
        const result = check(text);
        expect(result.breaks.map((b) => b.line), words).toEqual([lineOf(text, words)]);
        expect(result.breaks[0].rule, words).toContain(rule);
        expect(result.breaks[0].rule, words).toContain(named);
      }
    });
  }

  it('finds them outside the two blocks as well, and a path on the Attached line', () => {
    const text = status({ status: 'Status (2:10 AM MT): Phase 1 complete (The adventure on paper), at abc1234', attached: 'Attached: out/status/shot.png', renders: 'Renders / ElevenLabs credits used: 5 stills by lamp_keeper' });
    const result = check(text);
    expect(rulesAt(result, lineOf(text, 'Status ('))).toHaveLength(1);
    expect(rulesAt(result, lineOf(text, 'Attached:')).join(' ')).toContain('"out/status/shot.png"');
    expect(rulesAt(result, lineOf(text, 'Renders')).join(' ')).toContain('"lamp_keeper"');
    expect(result.breaks).toHaveLength(3);
    const address = status({ open: ['Open items: See https://example.invalid/repo/commit/abc1234 for it.'] });
    expect(check(address).breaks.map((b) => b.rule).join(' ')).toContain('"abc1234"');
  });

  it(`holds a line of "${listName}" to ${listLimit.maxWords} words, with no key and no path`, () => {
    const key = Object.keys(config.work).find((k) => typeof config.work[k] === 'number');
    const text = status({ phases: [`${listName}:`, `- ${wordsOf(listLimit.maxWords + 1)}`, `- Phase 3: see work.${key} for the rhythm | You receive: stills`, '- Phase 4: the `views` are drawn | You receive: stills', '- Phase 5: as kit/12-SOUND.md says | You receive: sound'] });
    const result = check(text);
    const at = lineOf(text, `${listName}:`);
    expect(rulesAt(result, at + 1).join(' ')).toContain(`this one holds ${listLimit.maxWords + 1}`);
    expect(rulesAt(result, at + 2).join(' ')).toContain(`"work.${key}" is a key of the config`);
    expect(rulesAt(result, at + 3).join(' ')).toContain('backticks');
    expect(rulesAt(result, at + 4).join(' ')).toContain('"kit/12-SOUND.md"');
    expect(result.breaks.map((b) => b.line).sort((a, b) => a - b)).toEqual([at + 1, at + 2, at + 3, at + 4]);
  });

  it('names a heading that is missing, one that stands twice and one out of the order', () => {
    const missing = check(status({ renders: null }));
    expect(missing.breaks).toEqual([{ line: 0, text: '', rule: 'the heading "Renders / ElevenLabs credits used:" of the template is missing' }]);
    const twice = status({ open: ['Open items: None', 'Attached: another.png'] });
    expect(rulesAt(check(twice), lineOf(twice, 'Attached: another')).join(' ')).toContain('a second time');
    const swapped = status({ landed: ['Attached: shot.png'], attached: 'What landed: The walk runs.' });
    // Of two headings that changed places, the one that now stands above the heading it follows in the template is named.
    const outOfOrder = check(swapped).breaks.filter((b) => b.rule.includes("out of the template's order"));
    expect(outOfOrder.map((b) => b.line)).toEqual([lineOf(swapped, 'Attached:')]);
    expect(checkReport(missing, 'a.txt').join('\n')).toContain('the whole text: the heading');
  });

  it('fails on a config that names a heading the template does not have', () => {
    const wrong = { ...config, tools: { ...config.tools, status: { ...set, free: 'No such heading' } } };
    expect(() => checkStatus({ text: status(), config: wrong, template })).toThrow(/no heading of the template/);
  });
});

describe('status check: the command', () => {
  it('exits 0 on a status that keeps the rules and 1 on one that breaks them, naming each line', () => {
    mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
    const dir = mkdtempSync(rootPath('out', 'work', 'tests', 'status-check-'));
    try {
      // The Links line of the made-up status names a made-up helper; the command reads the real ones.
      const good = join(dir, 'good.txt');
      const broken = join(dir, 'broken.txt');
      writeFileSync(good, status({ links: 'Links: https://example.invalid/repo, branch main, commit abc1234' }));
      writeFileSync(broken, `${status({ open: ['Open items: Pushed at abc1234 tonight.'] })}\n${toManager} a line.`);
      const run = (file) => spawnSync(process.execPath, [rootPath('tools', 'status.mjs'), '--check', relative(ROOT, file)], { cwd: ROOT, encoding: 'utf8' });
      const ok = run(good);
      expect(ok.stdout).toContain('no line breaks a rule');
      expect(ok.status).toBe(0);
      const bad = run(broken);
      expect(bad.status).toBe(1);
      expect(bad.stdout).toContain('2 breaks');
      expect(bad.stdout).toContain(`line ${lineOf(readFileSync(broken, 'utf8'), 'Open items:')}: Open items: Pushed at abc1234 tonight.`);
      expect(bad.stdout).toContain(`no line starts with "${toManager}"`);
      const none = run(join(dir, 'not-there.txt'));
      expect(none.status).toBe(1);
      const bare = spawnSync(process.execPath, [rootPath('tools', 'status.mjs'), '--check'], { cwd: ROOT, encoding: 'utf8' });
      expect(bare.status).toBe(1);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
