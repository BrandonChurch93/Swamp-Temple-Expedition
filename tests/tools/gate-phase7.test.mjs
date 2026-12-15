// Tests of the Phase 7 lines of `npm run gate` (Quality finish and delivery). They run the checks on a made-up repo held
// in memory: the kit's own build order and acceptance list, a made-up config, made-up records of the film tool, a made-up
// kit/PROGRESS.md and made-up answers of git. No test here starts the real gate, a shell, a build, a browser, ffprobe or
// a film render, and none opens a picture.
//
// The gate of Phase 7 has four lines, answered by seven results, and one more machine check (the lead's rulings GC-7 and
// GC-9 of Dec 14, 2026). Each check is shown met once, where it can be met at all, and red by each thing it holds.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, gateText, CHECKS, KEPT_RECORDS, WORLD_DETERMINISM_LINE, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
import { WORDS } from '../../tools/lib/gate-later.mjs';
import { AFTER_FREEZE, WORDS7, DELIVERED_ITEMS, gauntletLines, minutesOf } from '../../tools/lib/gate-seven.mjs';

const realConfig = readConfig();
const real = (p) => readFileSync(rootPath(p), 'utf8');
const sha = (text) => createHash('sha256').update(text).digest('hex');
const ORDER = 'kit/08-BUILD-ORDER.md';
const GAUNTLET = 'kit/09-QA-GAUNTLET.md';
const PROGRESS = 'kit/PROGRESS.md';
const KIT = gauntletLines(real(GAUNTLET)).lines;

// ---- the made-up commits: one line of history, oldest first; none is a real id ---------------------------------------------
const idOf = (letter) => letter.repeat(40);
const OLD = idOf('a'); const FROZEN = idOf('b'); const NEXT = idOf('c'); const HEAD = idOf('d'); const STRANGER = idOf('e');
const HISTORY = [OLD, FROZEN, NEXT, HEAD];

// ---- the made-up config ----------------------------------------------------------------------------------------------------
const FILM_SIZE = { width: 3840, height: 2160 };
const RES = `${FILM_SIZE.width}x${FILM_SIZE.height}`;
const files = realConfig.export.files;
const NAME = { withPrompt: files.withPrompt.replace('<Res>', RES), withoutPrompt: files.withoutPrompt.replace('<Res>', RES), loop: files.portfolioLoop.replace('<Res>', RES), shot: files.portfolioScreenshot.replace('<Res>', RES) };
const FOLDER = 'out/work/film';
const configOf = (change = {}) => ({
  units: { landing: { name: 'The landing' }, gate: { name: 'The gate' }, hands: { name: 'In your hands' } },
  work: { gauntletPasses: 2 },
  film: { maxSeconds: 180, fps: 30, promptText: 'Make me a swamp temple.', loop: { minSeconds: 6, maxSeconds: 9 } },
  formats: { preview: { width: 1280, height: 720 }, film: FILM_SIZE },
  tools: { film: { folder: FOLDER }, keep: { folders: ['out', 'cut', 'deliver'] } },
  export: { files },
  elevenlabs: { sourceRepo: { path: 'audio/private' } },
  repo: { maxFileMb: 50 },
  ...change,
});

// ---- the made-up record ----------------------------------------------------------------------------------------------------
const FREEZE_AT = 'Dec 20, 2026, 4:05 PM MT';
const LATER = 'Dec 20, 2026, 4:06 PM MT';
const LIVE = 'https://swamp-temple.example.test/world';
const REVIEW = 'https://swamp-temple.example.test/review';
const STATUS = [`- Review page: ${REVIEW} is the public review page of the test.`, `- Live address: ${LIVE} is the address of the test.`];
const freezeRow = (id = FROZEN, when = FREEZE_AT) => `- ${when}: ${WORDS.freeze} cameras, timing, the cut and the sound are frozen on the commit ${id}.`;
const UNITS_HEAD = ['| Unit | State | Rounds run | Score | Lowest of the five | Commit | What ended its loop |', '| --- | --- | --- | --- | --- | --- | --- |'];
const unitRow = (id, score = '7, clear', { commit = FROZEN, ended = 'the hours', name = `\`${id}\`` } = {}) => `| ${name} | judged | 4 | ${score} | 6 | \`${commit}\` | ${ended} |`;
const UNITS = [unitRow('landing'), unitRow('gate', '6, parked', { ended: '`parked`' }), unitRow('hands', '8, Accepted by Brandon', { ended: '`Accepted by Brandon`: "that looks right to me", Dec 19, 2026' })];
/** A made-up kit/PROGRESS.md. */
const progressOf = ({ status = STATUS, units = UNITS, finals = ['none'], qa = ['none'], failed = ['none'], log = [freezeRow()] } = {}) => [
  '# Progress', '', '## Status', '', ...status, '', '## Units', '', 'Units and their pictures.', '', ...UNITS_HEAD, ...units, '',
  '## Final scores', '', ...finals, '', '## QA results', '', ...qa, '', '## Failed QA items', '', ...failed, '',
  '## Session log', '', '- Dec 2, 2026, 5:30 PM MT: the build starts.', ...log, '',
].join('\n');

// ---- the made-up records of the film tool ----------------------------------------------------------------------------------
const sumOf = (n) => n.toString(16).padStart(2, '0').repeat(32);
function filmRecord(name, { frames = 5400, counted = frames, seconds = frames / 30, rate = '30/1', width = FILM_SIZE.width, height = FILM_SIZE.height, commit = FROZEN, sha256 = sumOf(frames % 250), bytes = 900000 + frames } = {}) {
  return JSON.stringify({ file: `${FOLDER}/${name}`, sha256, bytes, frames, seconds, commit, stream: { codec_name: 'h264', width, height, r_frame_rate: rate, nb_read_frames: String(counted) }, streams: ['video', 'audio'] });
}
const kept = (folder, text) => ({ [`${KEPT_RECORDS}/${folder}/film.json`]: text, [`${KEPT_RECORDS}/${folder}/film.json.record.json`]: JSON.stringify({ tool: 'keep', kept: `${KEPT_RECORDS}/${folder}/film.json`, from: `${FOLDER}/film.json`, sha256: sha(text), bytes: text.length }) });
const WITH = { frames: 5400 }; const WITHOUT = { frames: 4950 };
const CUTS = { ...kept('with', filmRecord(NAME.withPrompt, WITH)), ...kept('without', filmRecord(NAME.withoutPrompt, WITHOUT)) };

// ---- the made-up evidence of the acceptance list ---------------------------------------------------------------------------
/** The fewest first words that tell a line of the kit from the other lines of its heading. */
function firstWords(line) {
  const others = KIT.filter((l) => l.heading === line.heading && l !== line);
  let n = 1;
  while (others.some((l) => l.text.startsWith(line.text.slice(0, n)))) n += 1;
  return line.text.slice(0, n);
}
const lineAt = (heading, number) => KIT.find((l) => l.heading === heading && l.number === number);
const qaRow = (line, answer = 'pass', evidence = '`npm run world` ended 0', first = firstWords(line)) => `- ${line.heading} ${line.number} "${first}": ${answer}; ${evidence}`;
const headOf = (n, commit) => `${WORDS7.passHead} ${n}, ${WORDS7.passMadeOn} ${commit}:`;
/** A block of one pass: every line of the kit, but for `change` ({ "<heading> <number>": a row, or null for none }). */
const block = (n, commit, change = {}) => [headOf(n, commit), ...KIT.flatMap((l) => { const key = `${l.heading} ${l.number}`; return key in change ? (change[key] === null ? [] : [].concat(change[key])) : [qaRow(l)]; }), ''];
const TWO = [...block(1, OLD), ...block(2, FROZEN)];
const P4 = lineAt('The product', 4); const P5 = lineAt('The product', 5);
const failedRow = (n, line, { commit = FROZEN, evidence = '`npm run walk` ended 0', tail } = {}) => `- ${WORDS7.passHead} ${n}, ${line.heading} ${line.number} "${firstWords(line)}": ${WORDS7.tried} the door's latch was mended; ${tail ?? `${WORDS7.mendedOn} ${commit}; ${WORDS7.checkedAgain}; ${evidence}`}`;

// ---- the made-up repo ------------------------------------------------------------------------------------------------------
function repo({ progress = {}, more = {}, config = {}, history = HISTORY, differ = ['kit/PROGRESS.md'], dirty = [], sizes = {}, soundCommits = null } = {}) {
  const all = { [ORDER]: real(ORDER), [GAUNTLET]: real(GAUNTLET), [PROGRESS]: typeof progress === 'string' ? progress : progressOf(progress), 'package.json': JSON.stringify({ scripts: { world: 'node tools/world.mjs', walk: 'node src/walk/run-walk.mjs', test: 'vitest run', build: 'vite build', determinism: 'node tools/determinism.mjs' } }), ...more };
  const at = (id) => (id === 'HEAD' ? history.length - 1 : history.indexOf(id.replace('^{commit}', '')));
  const ran = [];
  const ctx = {
    config: configOf(config), files: all, ran,
    read: (p) => (p in all ? all[p] : null),
    exists: (p) => p in all || Object.keys(all).some((f) => f.startsWith(`${p}/`)),
    sha256: (p) => (p in all ? sha(all[p]) : null),
    size: (p) => (p in all ? all[p].length : null),
    list: (dir) => Object.keys(all).filter((f) => f.startsWith(`${dir}/`)),
    run: (cmd, args) => {
      ran.push([cmd, ...args].join(' '));
      if (cmd === 'ffprobe') return { code: 1, out: 'not here' };
      if (cmd !== 'git') return { code: 0, out: 'ok\n' };
      if (args[0] === '-C') return { code: soundCommits && soundCommits.includes(args[4].replace('^{commit}', '')) ? 0 : 1, out: '' };
      if (args[0] === 'merge-base') return at(args[2]) < 0 || at(args[3]) < 0 ? { code: 128, out: 'fatal' } : { code: at(args[2]) <= at(args[3]) ? 0 : 1, out: '' };
      if (args[0] === 'cat-file' && args[1] === '-e') return { code: at(args[2]) >= 0 ? 0 : 1, out: '' };
      if (args[0] === 'cat-file' && args[1] === '-s') { const [id, path] = args[2].split(':'); return at(id) >= 0 && path in sizes ? { code: 0, out: `${sizes[path]}\n` } : { code: 128, out: 'fatal' }; }
      if (args[0] === 'diff' && args[1] === '--name-only') return { code: 0, out: (args[3] === 'HEAD' ? dirty : differ).join('\0') };
      if (args[0] === 'ls-tree') return { code: 0, out: Object.keys(all).filter((f) => args.slice(args.indexOf('--') + 1).some((d) => f.startsWith(`${d}/`))).join('\0') };
      return { code: 0, out: '' };
    },
  };
  return ctx;
}
const gate = (options) => runGate(repo(options), 7);
const lineOf = (result, words) => result.results.find((r) => r.line.includes(words));
const L = { units: 'each unit\'s final number', gauntlet: 'gauntlet evidence', cuts: 'the two final cuts', card: 'the portfolio loop', list: 'the list as delivered', live: 'done for the live address', review: 'done for the review page', frozen: 'the head is the frozen build' };
/** The answer of one line: its status, and its words for the cases that hold them. */
const answer = (words, options) => lineOf(gate(options), words);
const statusOf = (words, options) => answer(words, options).status;

describe('gate, phase 7: the lines come from the kit, and each has its check', () => {
  const kitGate = gateOf(real(ORDER), 7);

  it('reads four lines from the build order, each answered by one check of phase 7 and none by two', () => {
    expect(kitGate.lines).toHaveLength(4);
    for (const line of kitGate.lines) expect(CHECKS[7].gate.filter((c) => c.match.test(line))).toHaveLength(1);
  });

  it('answers the four lines by seven results and no line by "no check is written"', () => {
    const result = gate();
    expect(result.results.slice(0, 7).map((r) => r.line)).toEqual([kitGate.lines[0], kitGate.lines[1], 'files delivered with measured sizes: the two final cuts', 'files delivered with measured sizes: the portfolio loop and the portfolio screenshot', 'files delivered with measured sizes: the list as delivered', 'signed-out check done for the live address', 'signed-out check done for the review page']);
    expect(result.results.some((r) => /no check is written/.test(r.evidence))).toBe(false);
  });

  it('runs the machine checks of every gate and, by the kit, the walk, the two determinism runs and the frozen build', () => {
    const lines = CHECKS[7].machine.map((c) => c.line);
    expect(lines.slice(0, CHECKS[6].machine.length)).toEqual(CHECKS[6].machine.map((c) => c.line));
    expect(lines.slice(CHECKS[6].machine.length)).toEqual(['machine check: `npm run walk` ends in the last state from inputs', 'machine check: `npm run determinism` green', `machine check: ${WORLD_DETERMINISM_LINE}`, 'machine check: the head is the frozen build (the commands above green on the frozen commit)']);
    expect(real(GAUNTLET)).toContain('`npm test`, `npm run world`, `npm run walk`, `npm run determinism` and `npm run gate -- --phase 7` green on the frozen commit');
  });

  it('is not met while the loop and the screenshot have no kept record, with every other line in place', () => {
    const result = gate({ progress: { qa: TWO, log: [freezeRow(), liveRow(), reviewRow()] }, more: { ...CUTS, ...STILLS } });
    expect([L.units, L.gauntlet, L.cuts, L.live, L.review, L.frozen].map((w) => lineOf(result, w).status)).toEqual([PASS, PASS, PASS, PASS, PASS, PASS]);
    expect(lineOf(result, L.card).status).toBe(NOT_THERE);
    expect(result.pass).toBe(false);
    expect(result.exitCode).not.toBe(0);
    expect(gateText(result).slice(-1)[0]).toMatch(/The gate is not met\.$/);
  });

  it('reads every line as not there on a record with no freeze, and names what each needs', () => {
    const result = gate({ progress: { log: [] } });
    for (const words of Object.values(L)) expect(lineOf(result, words).status).toBe(NOT_THERE);
    expect(lineOf(result, L.units).evidence).toContain(`begins "${WORDS.freeze}"`);
    expect(lineOf(result, L.units).evidence).toContain('eyes');
    expect(lineOf(result, L.cuts).evidence).toContain('the final render');
    expect(lineOf(result, L.live).evidence).toContain('signed out');
  });
});

describe('gate, phase 7, check 7.1: each unit\'s final number and state from the frozen build', () => {
  const units = (rows, more = {}) => ({ progress: { units: rows, ...more } });

  it('is met where every unit of the config stands once with its number, one of the three words and the frozen commit', () => {
    const got = answer(L.units);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain('3 of 3 units');
    expect(got.evidence).toContain('landing 7, clear; gate 6, parked; hands 8, Accepted by Brandon');
    expect(got.evidence).toContain(FROZEN);
  });

  it('is red for a unit with no row, with two rows, and for a row of no unit of the config', () => {
    expect(statusOf(L.units, units(UNITS.slice(1)))).toBe(FAIL);
    expect(answer(L.units, units(UNITS.slice(1))).evidence).toContain('landing: no row');
    expect(statusOf(L.units, units([...UNITS, unitRow('gate')]))).toBe(FAIL);
    expect(statusOf(L.units, units([...UNITS, unitRow('cellar')]))).toBe(FAIL);
    expect(statusOf(L.units, units([...UNITS, unitRow('x', '7, clear', { name: 'the cellar' })]))).toBe(FAIL);
  });

  it('waits where a unit carries no final number, and is red where the Score is not a number and one of the three words', () => {
    const one = (score) => units([unitRow('landing', score), ...UNITS.slice(1)]);
    expect(statusOf(L.units, one(''))).toBe(NOT_THERE);
    expect(answer(L.units, one('')).evidence).toContain('1 of 3 units carry no final number');
    for (const score of ['7', 'clear', '7, done', '7, cleared', '7 clear', 'seven, clear', 'about 7, clear']) expect(statusOf(L.units, one(score))).toBe(FAIL);
    for (const score of ['7, clear', '`7`, `clear`', '6.5, parked', '7, clear (round 9)']) expect(statusOf(L.units, one(score))).toBe(PASS);
  });

  it('is red where a row names another commit than the frozen one, or the frozen one not whole', () => {
    const one = (commit) => units([unitRow('landing', '7, clear', { commit }), ...UNITS.slice(1)]);
    expect(statusOf(L.units, one(OLD))).toBe(FAIL);
    expect(statusOf(L.units, one(FROZEN.slice(0, 7)))).toBe(FAIL);
    expect(statusOf(L.units, one(''))).toBe(FAIL);
    expect(answer(L.units, one(OLD)).evidence).toContain('landing: its Commit does not hold the frozen commit\'s whole id');
  });

  it('is red where a unit reads Accepted by Brandon without his words in quotes, or without their date', () => {
    const one = (ended) => units([...UNITS.slice(0, 2), unitRow('hands', '8, Accepted by Brandon', { ended })]);
    expect(statusOf(L.units, one('`Accepted by Brandon`, Dec 19, 2026'))).toBe(FAIL);
    expect(statusOf(L.units, one('`Accepted by Brandon`: "that looks right to me"'))).toBe(FAIL);
    expect(statusOf(L.units, one('`Accepted by Brandon`: "that looks right to me", Dec 19, 2026'))).toBe(PASS);
  });

  it('holds a number of the section Final scores to the table\'s, and names the unit where they differ', () => {
    const finals = (...rows) => ({ progress: { finals: rows } });
    expect(answer(L.units, finals('- `landing`: 7, clear', '- `gate`: 6, parked')).evidence).toContain('Final scores holds a number for 2 of them');
    expect(statusOf(L.units, finals('| `landing` | 7, clear |'))).toBe(PASS);
    const differs = answer(L.units, finals('- `landing`: 7, clear', '- `gate`: 7, parked'));
    expect(differs.status).toBe(FAIL);
    expect(differs.evidence).toContain('gate: Final scores reads 7 and the Units table reads 6');
    expect(statusOf(L.units, finals('| `landing` | 8, clear |'))).toBe(FAIL);
    expect(statusOf(L.units, finals('- `landing`: 70, clear'))).toBe(FAIL);
    // a row that names a unit and gives its number in no form the check reads is not passed over
    expect(statusOf(L.units, finals('- `landing` ended at eight'))).toBe(FAIL);
    // words that name no unit at the head of a row are words
    expect(statusOf(L.units, finals('The last round was run in motion.'))).toBe(PASS);
  });
});

describe('gate, phase 7: the lines of the kit\'s acceptance list', () => {
  it('reads the list as it stands: its headings, each line numbered within its heading', () => {
    const counts = {};
    for (const l of KIT) counts[l.heading] = (counts[l.heading] ?? 0) + 1;
    expect(Object.keys(counts)).toEqual(['The product', 'The picture', 'The film, sound and card', 'Hosting and the machine', 'The repo']);
    expect(KIT.length).toBe(Object.values(counts).reduce((a, b) => a + b, 0));
    for (const heading of Object.keys(counts)) expect(KIT.filter((l) => l.heading === heading).map((l) => l.number)).toEqual(Array.from({ length: counts[heading] }, (_, i) => i + 1));
    expect(P4.text).toBe('The whole route by mouse and keys, start to end');
    expect(lineAt('Hosting and the machine', 5).text).toContain('green on the frozen commit');
  });

  it('can tell every line of the kit by first words that hold no quote mark', () => {
    for (const l of KIT) { expect(firstWords(l).length).toBeLessThanOrEqual(l.text.length); expect(firstWords(l)).not.toContain('"'); }
  });

  it('reads a made list, and refuses one whose numbers cannot be told', () => {
    expect(gauntletLines('# T\n\n- no heading yet\n\n## One\n\nWords.\n\n- a\n  - under a\n- b UNKNOWN\n\n## Two\n\n| # | Path | E |\n| --- | --- | --- |\n| 1 | first | x |\n| 2 | second | UNKNOWN |\n').lines)
      .toEqual([{ heading: 'One', number: 1, text: 'a', unknown: false }, { heading: 'One', number: 2, text: 'b UNKNOWN', unknown: true }, { heading: 'Two', number: 1, text: 'first', unknown: false }, { heading: 'Two', number: 2, text: 'second', unknown: true }]);
    expect(gauntletLines('## Two\n\n| 1 | first | x |\n| 3 | third | x |\n').fault).toContain('numbered 3');
    expect(gauntletLines('## Two\n\n| 1 | first | x |\n- a\n').fault).toContain('cannot be told');
    expect(gauntletLines('## Two\n\n- a\n| 1 | first | x |\n').fault).toContain('cannot be told');
    expect(gauntletLines('# T\n\nwords\n').fault).toContain('no line');
    expect(gauntletLines(null).fault).toContain('no line');
  });
});

describe('gate, phase 7, check 7.2: gauntlet evidence', () => {
  const qa = (rows, more = {}) => ({ progress: { qa: rows, ...more } });
  const second = (change, more) => qa([...block(1, OLD), ...block(2, FROZEN, change)], more);
  const key = (l) => `${l.heading} ${l.number}`;

  it('is met where each pass stands as its block with every line of the kit, and the newest commit is the frozen one', () => {
    const got = answer(L.gauntlet, qa(TWO));
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`2 passes of ${KIT.length} lines each`);
    expect(got.evidence).toContain('the tool ran none of it');
  });

  it('waits where the section reads none, and where a pass is still owed', () => {
    expect(statusOf(L.gauntlet)).toBe(NOT_THERE);
    expect(answer(L.gauntlet).evidence).toContain('no tool runs it');
    const one = answer(L.gauntlet, qa(block(1, FROZEN)));
    expect(one.status).toBe(NOT_THERE);
    expect(one.evidence).toContain('1 of 2 passes');
    // the count of passes is the config's: with one pass asked, one block is the whole of it
    expect(statusOf(L.gauntlet, { ...qa(block(1, FROZEN)), config: { work: { gauntletPasses: 1 } } })).toBe(PASS);
    expect(statusOf(L.gauntlet, { ...qa(TWO), config: { work: { gauntletPasses: 3 } } })).toBe(NOT_THERE);
  });

  it('is red for more passes than the config names, a head out of its form, and blocks out of their order', () => {
    expect(statusOf(L.gauntlet, { ...qa(TWO), config: { work: { gauntletPasses: 1 } } })).toBe(FAIL);
    expect(statusOf(L.gauntlet, qa([...block(1, OLD), `${WORDS7.passHead} 2, made on ${FROZEN}:`, ...block(2, FROZEN).slice(1)]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, qa([...block(1, OLD), `${WORDS7.passHead} 2, ${WORDS7.passMadeOn} ${FROZEN.slice(0, 12)}:`, ...block(2, FROZEN).slice(1)]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, qa([...block(2, OLD), ...block(1, FROZEN)]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, qa([...block(1, OLD), ...block(1, FROZEN)]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, qa(TWO.slice(1)))).toBe(FAIL);
  });

  it('is red for a line with no row, in the last pass or in an earlier one, and for a line that stands twice', () => {
    const missing = answer(L.gauntlet, second({ [key(P4)]: null }));
    expect(missing.status).toBe(FAIL);
    expect(missing.evidence).toContain(`pass 2: 1 of ${KIT.length} lines have no row (The product 4)`);
    expect(statusOf(L.gauntlet, qa([...block(1, OLD, { [key(P5)]: null }), ...block(2, FROZEN)]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, second({ [key(P4)]: [qaRow(P4), qaRow(P4)] }))).toBe(FAIL);
    expect(statusOf(L.gauntlet, second({ [key(P4)]: 'The product 4: pass; `npm run world` ended 0' }))).toBe(FAIL);
    expect(statusOf(L.gauntlet, second({ [key(P4)]: `- ${qaRow(P4).slice(2).replace(': pass;', ': passed;')}` }))).toBe(FAIL);
  });

  it('holds the first words of each row against the kit, so that a line moved or added is not answered by the wrong row', () => {
    // the words of line 4 under the number of line 5: the row answers another line than it names
    const moved = answer(L.gauntlet, second({ [key(P5)]: qaRow({ ...P5 }, 'pass', '`npm run walk` ended 0', firstWords(P4)) }));
    expect(moved.status).toBe(FAIL);
    expect(moved.evidence).toContain('are not the first words of the kit\'s line');
    // words that two lines of the heading begin with do not tell the line
    expect(P5.text.startsWith('The whole route by')).toBe(true);
    const shared = answer(L.gauntlet, second({ [key(P4)]: qaRow(P4, 'pass', '`npm run walk` ended 0', 'The whole route by') }));
    expect(shared.status).toBe(FAIL);
    expect(shared.evidence).toContain('also begin line 5');
    expect(statusOf(L.gauntlet, second({ [key(P4)]: qaRow(P4, 'pass', '`npm run walk` ended 0', 'Another line') }))).toBe(FAIL);
    expect(statusOf(L.gauntlet, second({ [key(P4)]: qaRow({ heading: 'The product', number: 99 }, 'pass', '`npm run walk` ended 0', 'The') }))).toBe(FAIL);
    expect(statusOf(L.gauntlet, second({ [key(P4)]: qaRow({ heading: 'The cellar', number: 4 }, 'pass', '`npm run walk` ended 0', firstWords(P4)) }))).toBe(FAIL);
    // the whole line as first words is taken
    expect(statusOf(L.gauntlet, second({ [key(P4)]: qaRow(P4, 'pass', '`npm run walk` ended 0', P4.text) }))).toBe(PASS);
  });

  it('holds the evidence of a row against the tree: a file with its sum, a command of package.json, an address', () => {
    const with4 = (evidence, answer4 = 'pass', more = {}) => ({ ...second({ [key(P4)]: qaRow(P4, answer4, evidence) }), more });
    const STILL = `${KEPT_RECORDS}/qa/route.png`;
    expect(statusOf(L.gauntlet, with4('walked by hand, all areas'))).toBe(FAIL);
    expect(answer(L.gauntlet, with4('walked by hand, all areas')).evidence).toContain('names no file with its sha256, no command and no address');
    expect(statusOf(L.gauntlet, with4(`walked at ${LIVE}`))).toBe(PASS);
    expect(statusOf(L.gauntlet, with4('`npm run walk` ended 0'))).toBe(PASS);
    expect(statusOf(L.gauntlet, with4('`npm test` ended 0; `npm ci` ended 0'))).toBe(PASS);
    expect(statusOf(L.gauntlet, with4('`npm run stroll` ended 0'))).toBe(FAIL);
    expect(answer(L.gauntlet, with4('`npm run stroll` ended 0')).evidence).toContain('"npm run stroll" is no command of package.json');
    expect(statusOf(L.gauntlet, with4(`file ${STILL} sha256 ${sha('the still')}`, 'pass', { [STILL]: 'the still' }))).toBe(PASS);
    expect(statusOf(L.gauntlet, with4(`file ${STILL} sha256 ${sha('the still')}`, 'pass', { [STILL]: 'another still' }))).toBe(FAIL);
    expect(statusOf(L.gauntlet, with4(`file ${STILL} sha256 ${sha('the still')}`))).toBe(NOT_THERE);
    expect(statusOf(L.gauntlet, with4(`file ../${STILL} sha256 ${sha('the still')}`))).toBe(FAIL);
    expect(statusOf(L.gauntlet, with4('nothing of the kind is in this build', 'not applicable'))).toBe(PASS);
  });

  it('takes UNKNOWN only on a line whose own kit words hold UNKNOWN', () => {
    const holds = KIT.find((l) => l.unknown); const holdsNone = KIT.find((l) => !l.unknown);
    expect(statusOf(L.gauntlet, second({ [key(holds)]: qaRow(holds, 'UNKNOWN', 'until Brandon has listened') }))).toBe(PASS);
    const got = answer(L.gauntlet, second({ [key(holdsNone)]: qaRow(holdsNone, 'UNKNOWN', 'nobody looked') }));
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('hold no UNKNOWN');
  });

  it('is red for a row that reads fail and does not stand under Failed QA items, in any pass', () => {
    const failsLast = second({ [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') });
    const failsFirst = qa([...block(1, OLD, { [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') }), ...block(2, FROZEN)]);
    for (const world of [failsLast, failsFirst]) {
      const got = answer(L.gauntlet, world);
      expect(got.status).toBe(FAIL);
      expect(got.evidence).toContain('read fail and do not stand under Failed QA items');
    }
  });

  it('counts a fail of an earlier pass that stands under Failed QA items with the row that mended it', () => {
    const rows = [...block(1, OLD, { [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') }), ...block(2, FROZEN)];
    const got = answer(L.gauntlet, qa(rows, { failed: [failedRow(1, P4)] }));
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain('1 row(s) read fail, each under Failed QA items, mended and checked again');
  });

  it('by the kit\'s own row on the passes: a fail of the last pass is mended and checked again alone, and the frozen commit is then the mend\'s', () => {
    expect(real(GAUNTLET)).toContain('`work.gauntletPasses` full passes at most: after them, what still fails is listed with what was tried, and only what a fix touched is checked again.');
    const rows = [...block(1, OLD), ...block(2, FROZEN, { [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') })];
    const mendedLater = { progress: { qa: rows, failed: [failedRow(2, P4, { commit: NEXT })], log: [freezeRow(NEXT)] } };
    expect(statusOf(L.gauntlet, mendedLater)).toBe(PASS);
    // mended, and the freeze still names the commit before the mend: the evidence is not of the frozen build
    const notFrozenAgain = answer(L.gauntlet, { progress: { qa: rows, failed: [failedRow(2, P4, { commit: NEXT })] } });
    expect(notFrozenAgain.status).toBe(FAIL);
    expect(notFrozenAgain.evidence).toContain('is no ancestor of the frozen commit');
  });

  it('is red while a line still fails: a failed required check stays open', () => {
    const rows = [...block(1, OLD), ...block(2, FROZEN, { [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') })];
    const got = answer(L.gauntlet, qa(rows, { failed: [failedRow(2, P4, { tail: WORDS7.stillFails })] }));
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('1 line(s) still fail: pass 2, The product 4');
  });

  it('is red for a mend that is none: on the pass\'s own commit, before it, on a commit git does not know, with no evidence, or of a row that did not fail', () => {
    const rows = [...block(1, OLD), ...block(2, FROZEN, { [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') })];
    const withMend = (row, log = [freezeRow(NEXT)]) => ({ progress: { qa: rows, failed: [row], log } });
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P4, { commit: FROZEN }), [freezeRow()]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P4, { commit: OLD }), [freezeRow()]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P4, { commit: STRANGER })))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P4, { commit: NEXT, evidence: 'looked again' })))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P4, { commit: NEXT, evidence: '`npm run stroll` ended 0' })))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P5, { commit: NEXT })))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(1, P4, { commit: NEXT })))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P4, { commit: NEXT }).replace(WORDS7.tried, 'we tried:')))).toBe(FAIL);
    expect(statusOf(L.gauntlet, withMend(failedRow(2, P4, { commit: NEXT })))).toBe(PASS);
  });

  it('holds the commits of the passes: each known to git, in the order of the passes, the newest the frozen commit', () => {
    expect(statusOf(L.gauntlet, qa([...block(1, STRANGER), ...block(2, FROZEN)]))).toBe(FAIL);
    expect(statusOf(L.gauntlet, qa([...block(1, FROZEN), ...block(2, OLD)]))).toBe(FAIL);
    // run on an older commit than the frozen one, with no mend between: not of the frozen build
    const stale = answer(L.gauntlet, { progress: { qa: TWO, log: [freezeRow(NEXT)] } });
    expect(stale.status).toBe(FAIL);
    expect(stale.evidence).toContain('the evidence is not of the frozen build');
    // run on a newer commit than the frozen one
    expect(statusOf(L.gauntlet, qa([...block(1, OLD), ...block(2, NEXT)]))).toBe(FAIL);
    // both passes on the frozen commit
    expect(statusOf(L.gauntlet, qa([...block(1, FROZEN), ...block(2, FROZEN)]))).toBe(PASS);
  });
});

describe('gate, phase 7, check 7.3: the two final cuts, from the film tool\'s kept records', () => {
  const cuts = (withChange = {}, withoutChange = {}, more = {}) => ({ more: { ...kept('with', filmRecord(NAME.withPrompt, { ...WITH, ...withChange })), ...kept('without', filmRecord(NAME.withoutPrompt, { ...WITHOUT, ...withoutChange })), ...more } });

  it('is met where both cuts have a kept record of the frozen commit at the final film\'s size, with their numbers', () => {
    const got = answer(L.cuts, { more: CUTS });
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`"${NAME.withPrompt}": 3840 by 2160, 5400 frames at 30 a second, 180 s, 905400 bytes, sha256 ${sumOf(5400 % 250)}`);
    expect(got.evidence).toContain(`"${NAME.withoutPrompt}": 3840 by 2160, 4950 frames at 30 a second, 165 s`);
  });

  it('waits where no record is kept, where one cut has none, and where the records are of another size', () => {
    expect(statusOf(L.cuts)).toBe(NOT_THERE);
    expect(statusOf(L.cuts, { more: kept('with', filmRecord(NAME.withPrompt, WITH)) })).toBe(NOT_THERE);
    expect(statusOf(L.cuts, { more: kept('without', filmRecord(NAME.withoutPrompt, WITHOUT)) })).toBe(NOT_THERE);
    expect(statusOf(L.cuts, cuts({ width: 1280, height: 720 }, { width: 1280, height: 720 }))).toBe(NOT_THERE);
    expect(statusOf(L.cuts, { more: { ...kept('with', filmRecord('film.mp4', WITH)), ...kept('without', filmRecord(NAME.withoutPrompt, WITHOUT)) } })).toBe(NOT_THERE);
    // a film file that lies under the cut's name with no kept record of the film tool is not counted
    expect(statusOf(L.cuts, { more: { [`${KEPT_RECORDS}/${NAME.withPrompt}`]: 'film', [`${KEPT_RECORDS}/${NAME.withoutPrompt}`]: 'film' } })).toBe(NOT_THERE);
  });

  it('is red for a cut made on another commit than the frozen one', () => {
    const got = answer(L.cuts, cuts({ commit: OLD }));
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain(`none made on the frozen commit ${FROZEN}`);
    expect(statusOf(L.cuts, cuts({}, { commit: NEXT }))).toBe(FAIL);
  });

  it('holds the length at film.maxSeconds: a frame under, at it, a frame over', () => {
    const at = 180 * 30;
    expect(statusOf(L.cuts, cuts({ frames: at - 1 }))).toBe(PASS);
    expect(statusOf(L.cuts, cuts({ frames: at }))).toBe(PASS);
    const over = answer(L.cuts, cuts({ frames: at + 1 }));
    expect(over.status).toBe(FAIL);
    expect(over.evidence).toContain('over film.maxSeconds (180)');
  });

  it('is red for another rate than film.fps, a frame count that is not the length times the rate, and a record with no size or sum', () => {
    expect(statusOf(L.cuts, cuts({ rate: '25/1' }))).toBe(FAIL);
    expect(statusOf(L.cuts, cuts({ rate: '30000/1001' }))).toBe(FAIL);
    expect(statusOf(L.cuts, cuts({ counted: 5399 }))).toBe(FAIL);
    expect(statusOf(L.cuts, cuts({ seconds: 179 }))).toBe(FAIL);
    expect(statusOf(L.cuts, cuts({ bytes: 0 }))).toBe(FAIL);
    expect(statusOf(L.cuts, cuts({ bytes: null }))).toBe(FAIL);
    expect(statusOf(L.cuts, cuts({ sha256: 'abc' }))).toBe(FAIL);
  });

  it('is red where the Without Prompt cut is not shorter than the With Prompt cut', () => {
    expect(statusOf(L.cuts, cuts({}, { frames: 5400 }))).toBe(FAIL);
    expect(statusOf(L.cuts, cuts({}, { frames: 5399 }))).toBe(PASS);
  });

  it('is red for a With Prompt cut while Brandon\'s prompt text is not in, by the test the config names', () => {
    expect(realConfig.film.promptNote).toContain(`promptText reads "${WORDS7.promptNotIn}" until Brandon's text is put there`);
    const got = answer(L.cuts, { more: CUTS, config: { film: { ...configOf().film, promptText: WORDS7.promptNotIn } } });
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('Brandon\'s prompt text is not in');
  });

  it('is red where two kept records of the frozen commit name one cut with different sums', () => {
    expect(statusOf(L.cuts, { more: { ...CUTS, ...kept('with-again', filmRecord(NAME.withPrompt, { ...WITH, sha256: sumOf(77) })) } })).toBe(FAIL);
    // an older record of another commit beside the frozen one's does not count and does not hinder
    expect(statusOf(L.cuts, { more: { ...CUTS, ...kept('with-old', filmRecord(NAME.withPrompt, { ...WITH, commit: OLD, sha256: sumOf(78) })) } })).toBe(PASS);
  });

  it('is red where the kept file is not the one its record names', () => {
    const text = filmRecord(NAME.withPrompt, WITH);
    const wrong = { ...CUTS, [`${KEPT_RECORDS}/with/film.json.record.json`]: JSON.stringify({ tool: 'keep', kept: `${KEPT_RECORDS}/with/film.json`, from: `${FOLDER}/film.json`, sha256: sha(`${text} `), bytes: text.length }) };
    expect(statusOf(L.cuts, { more: wrong })).toBe(FAIL);
  });
});

describe('gate, phase 7, check 7.4: the portfolio loop and the portfolio screenshot', () => {
  it('reads not there with nothing kept, and says that no tool writes the record yet', () => {
    const got = answer(L.card);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain('no tool writes this yet');
    expect(got.evidence).toContain('the film commands lane');
  });

  it('is never met by files that lie under the two names, nor by a film record that names the loop', () => {
    const lying = { [`${KEPT_RECORDS}/${NAME.loop}`]: 'loop', [`${KEPT_RECORDS}/${NAME.shot}`]: 'shot', [NAME.loop]: 'loop', [NAME.shot]: 'shot', ...kept('loop', filmRecord(NAME.loop, { frames: 240 })) };
    expect(statusOf(L.card, { more: { ...CUTS, ...lying } })).toBe(NOT_THERE);
  });

  it('is red where the config does not name the two files or the loop\'s lengths', () => {
    expect(statusOf(L.card, { config: { export: { files: { ...files, portfolioLoop: undefined } } } })).toBe(FAIL);
    expect(statusOf(L.card, { config: { film: { ...configOf().film, loop: {} } } })).toBe(FAIL);
  });
});

// ---- the row "Files delivered:" ------------------------------------------------------------------------------------------
const SIZES = { 'README.md': 4100, 'QUEST.md': 2200, 'audio/LEDGER.csv': 880 };
const ITEMS = () => [
  `\`${NAME.withPrompt}\`: 905400 bytes, 180 s, ${RES}`, `\`${NAME.withoutPrompt}\`: 904950 bytes, 165 s, ${RES}`, `review page: ${REVIEW}`,
  `\`${NAME.loop}\`: 50000 bytes, 8 s, ${RES}`, `\`${NAME.shot}\`: 70000 bytes, ${RES}`, `live address: ${LIVE}`,
  'README.md: 4100 bytes', 'QUEST.md: 2200 bytes', 'audio/LEDGER.csv: 880 bytes', `repo: ${NEXT}`, `sound repo: ${STRANGER}`,
];
const deliveredRow = (items = ITEMS(), when = LATER) => `- ${when}: ${WORDS7.delivered} ${items.join('; ')}.`;
const delivered = (items, more = {}) => ({ progress: { log: [freezeRow(), deliveredRow(items)] }, more: CUTS, sizes: SIZES, ...more });
const itemsWith = (i, text) => ITEMS().map((item, at) => (at === i ? text : item));

describe('gate, phase 7, check 7.5: the list of what was delivered', () => {
  it('waits for its row, and names the items and their order', () => {
    const got = answer(L.list);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(`"- <Mon D, YYYY, H:MM AM|PM MT>: ${WORDS7.delivered} ..."`);
    expect(got.evidence).toContain(DELIVERED_ITEMS.join('; '));
    expect(DELIVERED_ITEMS).toHaveLength(11);
  });

  it('holds what the tree can hold of a whole row, says what it cannot, and is not met while the loop and the screenshot have no record', () => {
    const got = answer(L.list, delivered());
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain('no tool writes a kept record of them yet');
    for (const words of ['the With Prompt cut as its kept record has it', 'the Without Prompt cut as its kept record has it', 'review page as the Status has it', 'live address as the Status has it', `the repo's commit ${NEXT}`, 'README.md 4100 bytes at that commit', 'QUEST.md 2200 bytes at that commit', 'audio/LEDGER.csv 880 bytes at that commit', `the sound repo's id ${STRANGER} is NOT held`]) expect(got.evidence).toContain(words);
  });

  it('is red for a row with an item missing, or out of the order of what Brandon receives', () => {
    expect(statusOf(L.list, delivered(ITEMS().slice(0, 10)))).toBe(FAIL);
    const swapped = ITEMS(); [swapped[2], swapped[5]] = [swapped[5], swapped[2]];
    const got = answer(L.list, delivered(swapped));
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('item 3 does not begin "review page:"');
    const cutsSwapped = ITEMS(); [cutsSwapped[0], cutsSwapped[1]] = [cutsSwapped[1], cutsSwapped[0]];
    expect(statusOf(L.list, delivered(cutsSwapped))).toBe(FAIL);
  });

  it('is red for a cut whose bytes, length or size are not its kept record\'s', () => {
    expect(answer(L.list, delivered(itemsWith(0, `${NAME.withPrompt}: 905401 bytes, 180 s, ${RES}`))).evidence).toContain('the row gives 905401 bytes and the kept record 905400');
    expect(statusOf(L.list, delivered(itemsWith(0, `${NAME.withPrompt}: 905401 bytes, 180 s, ${RES}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(1, `${NAME.withoutPrompt}: 904950 bytes, 166 s, ${RES}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(1, `${NAME.withoutPrompt}: 904950 bytes, 165 s, 1920x1080`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(0, `${NAME.withPrompt}: 180 s, ${RES}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(3, `${NAME.loop}: 50000 bytes, ${RES}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(4, `${NAME.shot}: ${RES}`)))).toBe(FAIL);
  });

  it('is red for an address that is not the record\'s own', () => {
    expect(statusOf(L.list, delivered(itemsWith(2, `review page: ${LIVE}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(5, 'live address: https://elsewhere.example.test/world')))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(5, 'live address: the same as before')))).toBe(FAIL);
  });

  it('holds the three files at the repo\'s commit, and the commit itself at or after the freeze', () => {
    expect(answer(L.list, delivered(itemsWith(6, 'README.md: 4101 bytes'))).evidence).toContain(`README.md: the row gives 4101 bytes, and at the commit ${NEXT} it has 4100`);
    expect(statusOf(L.list, delivered(itemsWith(6, 'README.md: 4101 bytes')))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(8, 'audio/LEDGER.csv: 881 bytes')))).toBe(FAIL);
    expect(statusOf(L.list, delivered(undefined, { sizes: { 'README.md': 4100, 'audio/LEDGER.csv': 880 } }))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(9, `repo: ${STRANGER}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(9, `repo: ${OLD}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(9, `repo: ${NEXT.slice(0, 7)}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(9, `repo: ${FROZEN}`)))).toBe(NOT_THERE);
  });

  it('holds the sound repo\'s id where that repo lies on the machine, and a row that says there is none against it', () => {
    const here = { 'audio/private/.git': 'dir' };
    const held = answer(L.list, delivered(undefined, { more: { ...CUTS, ...here }, soundCommits: [STRANGER] }));
    expect(held.evidence).toContain(`the sound repo's commit ${STRANGER}, which the repo at audio/private holds`);
    expect(statusOf(L.list, delivered(undefined, { more: { ...CUTS, ...here }, soundCommits: [OLD] }))).toBe(FAIL);
    const none = itemsWith(10, `sound repo: ${WORDS7.noSoundRepo}, the opener did not name one`);
    expect(statusOf(L.list, delivered(none, { more: { ...CUTS, ...here } }))).toBe(FAIL);
    expect(answer(L.list, delivered(none)).evidence).toContain('which is not held');
    expect(statusOf(L.list, delivered(itemsWith(10, `sound repo: ${WORDS7.noSoundRepo}`)))).toBe(FAIL);
    expect(statusOf(L.list, delivered(itemsWith(10, 'sound repo: at its final commit')))).toBe(FAIL);
  });

  it('says so where a cut named in the row has no kept record, and waits where no freeze is logged', () => {
    const got = answer(L.list, { ...delivered(), more: {} });
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain('the With Prompt cut: no kept record of the film tool to hold its numbers against');
    expect(statusOf(L.list, { progress: { log: [deliveredRow()] }, more: CUTS, sizes: SIZES })).toBe(NOT_THERE);
  });
});

// ---- the signed-out rows -------------------------------------------------------------------------------------------------
const STILL_LIVE = `${KEPT_RECORDS}/phase-7/live-signed-out.png`;
const STILL_REVIEW = `${KEPT_RECORDS}/phase-7/review-signed-out.png`;
const STILLS = { [STILL_LIVE]: 'the still of the live address', [STILL_REVIEW]: 'the still of the review page' };
function liveRow({ when = LATER, address = LIVE, still = `still \`${STILL_LIVE}\` sha256 \`${sha(STILLS[STILL_LIVE])}\`` } = {}) { return `- ${when}: ${WORDS7.signedOutLive} ${address} opened in a fresh browser, signed out; the first area was walked; ${still}.`; }
function reviewRow({ when = LATER, address = REVIEW, still = `still \`${STILL_REVIEW}\` sha256 \`${sha(STILLS[STILL_REVIEW])}\``, played = `${WORDS7.filmPlayed} to its end` } = {}) { return `- ${when}: ${WORDS7.signedOutReview} ${address} opened in a fresh browser, signed out; ${played}; ${still}.`; }
const logged = (...rows) => ({ progress: { log: [freezeRow(), ...rows] }, more: STILLS });

describe('gate, phase 7, checks 7.6 and 7.7: the signed-out checks, made after the freeze', () => {
  it('reads minutes from a time of the log', () => {
    expect(minutesOf('Dec 20, 2026, 4:06 PM MT') - minutesOf('Dec 20, 2026, 4:05 PM MT')).toBe(1);
    expect(minutesOf('Dec 20, 2026, 12:00 PM MT') - minutesOf('Dec 20, 2026, 11:59 AM MT')).toBe(1);
    expect(minutesOf('Dec 20, 2026, 12:00 AM MT') - minutesOf('Dec 19, 2026, 11:59 PM MT')).toBe(1);
    expect(minutesOf('Jan 1, 2027, 12:00 AM MT') - minutesOf('Dec 31, 2026, 11:59 PM MT')).toBe(1);
    expect(minutesOf('Dec 20, 2026, 1:00 PM MT') - minutesOf('Dec 20, 2026, 12:59 PM MT')).toBe(1);
    for (const none of ['Dec 20, 2026, 13:00 PM MT', 'Dec 20, 2026, 4:60 PM MT', 'Foo 20, 2026, 4:06 PM MT', 'Dec 20, 2026, 0:06 PM MT', '', null]) expect(minutesOf(none)).toBeNull();
  });

  it('is met for each address by its own row, later than the freeze, with the address of the Status and the still\'s sum', () => {
    const result = gate(logged(liveRow(), reviewRow()));
    expect(lineOf(result, L.live).status).toBe(PASS);
    expect(lineOf(result, L.review).status).toBe(PASS);
    expect(lineOf(result, L.live).evidence).toContain('The tool opened neither the address nor the picture');
    expect(lineOf(result, L.review).evidence).toContain(`the row holds "${WORDS7.filmPlayed}"`);
  });

  it('waits where no row is logged, and the opening of Phase 6 does not serve', () => {
    const phase6 = `- ${LATER}: ${WORDS.signedOut} ${LIVE} opened; still \`${STILL_LIVE}\` sha256 \`${sha(STILLS[STILL_LIVE])}\`.`;
    const result = gate(logged(phase6));
    expect(lineOf(result, L.live).status).toBe(NOT_THERE);
    expect(lineOf(result, L.review).status).toBe(NOT_THERE);
    // the row of one address does not serve the other
    expect(statusOf(L.review, logged(liveRow()))).toBe(NOT_THERE);
    expect(statusOf(L.live, logged(reviewRow()))).toBe(NOT_THERE);
  });

  it('holds the time against the freeze: a minute before, at it, a minute after', () => {
    expect(statusOf(L.live, logged(liveRow({ when: 'Dec 20, 2026, 4:04 PM MT' })))).toBe(FAIL);
    const at = answer(L.live, logged(liveRow({ when: FREEZE_AT })));
    expect(at.status).toBe(FAIL);
    expect(at.evidence).toContain('not later than the freeze');
    expect(statusOf(L.live, logged(liveRow({ when: LATER })))).toBe(PASS);
    expect(statusOf(L.review, logged(reviewRow({ when: FREEZE_AT })))).toBe(FAIL);
    expect(statusOf(L.review, logged(reviewRow({ when: 'Dec 19, 2026, 11:00 PM MT' })))).toBe(FAIL);
    // the last freeze counts: a check made before a second freeze is not of the frozen build
    expect(statusOf(L.live, { progress: { log: [freezeRow(), liveRow(), freezeRow(FROZEN, 'Dec 20, 2026, 5:00 PM MT')] }, more: STILLS })).toBe(FAIL);
  });

  it('is red for another address than the Status names, and waits where the Status names none', () => {
    expect(statusOf(L.live, logged(liveRow({ address: REVIEW })))).toBe(FAIL);
    expect(statusOf(L.review, logged(reviewRow({ address: LIVE })))).toBe(FAIL);
    expect(statusOf(L.live, logged(liveRow({ address: 'the live address' })))).toBe(FAIL);
    expect(statusOf(L.review, { progress: { status: [STATUS[1]], log: [freezeRow(), reviewRow()] }, more: STILLS })).toBe(NOT_THERE);
    expect(statusOf(L.live, { progress: { status: [STATUS[0], '- Live address: none'], log: [freezeRow(), liveRow()] }, more: STILLS })).toBe(NOT_THERE);
  });

  it('is red for a still that is not the file the row names, waits where it is not on the machine, and opens no picture', () => {
    expect(statusOf(L.live, logged(liveRow({ still: `still \`${STILL_LIVE}\` sha256 \`${sha('another')}\`` })))).toBe(FAIL);
    expect(statusOf(L.live, logged(liveRow({ still: 'a still was kept' })))).toBe(FAIL);
    expect(statusOf(L.live, logged(liveRow({ still: `still \`../${STILL_LIVE}\` sha256 \`${sha(STILLS[STILL_LIVE])}\`` })))).toBe(FAIL);
    expect(statusOf(L.live, { progress: { log: [freezeRow(), liveRow()] } })).toBe(NOT_THERE);
    const world = repo(logged(liveRow(), reviewRow()));
    world.read = (p) => { if (/\.png$/.test(p)) throw new Error(`a picture was opened: ${p}`); return p in world.files ? world.files[p] : null; };
    expect(lineOf(runGate(world, 7), L.live).status).toBe(PASS);
  });

  it('is red for the review page where the row does not say that the film played', () => {
    const got = answer(L.review, logged(reviewRow({ played: 'the page came up' })));
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain(`does not hold the words "${WORDS7.filmPlayed}"`);
  });

  it('waits where a row is logged and no freeze is', () => {
    expect(statusOf(L.live, { progress: { log: [liveRow()] }, more: STILLS })).toBe(NOT_THERE);
  });
});

describe('gate, phase 7, check 7.8: the commands green on the frozen commit', () => {
  it('keeps the list of what may differ after the freeze in one place, frozen, and no other file of the tools types it', () => {
    expect(Object.isFrozen(AFTER_FREEZE)).toBe(true);
    expect(AFTER_FREEZE.length).toBeGreaterThan(0);
    const typed = AFTER_FREEZE.map((entry) => `'${entry}'`).join(', ');
    expect(real('tools/lib/gate-seven.mjs').split(typed)).toHaveLength(2);
    for (const dir of ['tools', 'tools/lib']) for (const name of readdirSync(rootPath(dir)).filter((n) => n.endsWith('.mjs') && n !== 'gate-seven.mjs')) expect(real(`${dir}/${name}`)).not.toContain(typed);
  });

  it('is met where the frozen commit is an ancestor of the head and every file that differs lies inside the list', () => {
    const inside = AFTER_FREEZE.map((entry) => (entry.endsWith('/') ? `${entry}deep/file.txt` : entry));
    const got = answer(L.frozen, { differ: inside });
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`${inside.length} file(s) differ between the two inside the list`);
    expect(statusOf(L.frozen, { differ: [] })).toBe(PASS);
    // the frozen commit is the head itself
    expect(statusOf(L.frozen, { differ: [], history: [OLD, FROZEN] })).toBe(PASS);
  });

  it('is red for a file that differs outside the list, prints how many differ inside, and names every file outside', () => {
    const outside = Array.from({ length: 40 }, (_, i) => `src/scenes/unit-${i}/draw.ts`);
    const got = answer(L.frozen, { differ: ['kit/PROGRESS.md', 'README.md', ...outside] });
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('40 file(s) differ');
    expect(got.evidence).toContain('2 file(s) differ inside it');
    for (const file of outside) expect(got.evidence).toContain(file);
    expect(got.evidence).not.toContain('PROGRESS.md,');
  });

  it('takes a row of the list for what it says: a folder with a slash, a file by its whole path', () => {
    for (const entry of AFTER_FREEZE) {
      const near = entry.endsWith('/') ? [`${entry.slice(0, -1)}s/file.txt`, `${entry.slice(0, -1)}`, `src/${entry}file.txt`] : [`${entry}.bak`, `docs/${entry}`, `${entry}/file.txt`];
      for (const file of near) expect(statusOf(L.frozen, { differ: [file] }), file).toBe(FAIL);
    }
  });

  it('is red where the frozen commit is not under the head, or is no commit of the store', () => {
    expect(statusOf(L.frozen, { progress: { log: [freezeRow(STRANGER)] } })).toBe(FAIL);
    expect(answer(L.frozen, { history: [OLD, NEXT, HEAD, FROZEN].slice(0, 3), progress: { log: [freezeRow(FROZEN)] } }).evidence).toContain('holds no commit of that id');
    // a commit the store knows that is not an ancestor of the head: the head is moved back under it
    const world = repo();
    const run = world.run;
    world.run = (cmd, args) => (cmd === 'git' && args[0] === 'merge-base' && args[3] === 'HEAD' ? { code: 1, out: '' } : run(cmd, args));
    const got = lineOf(runGate(world, 7), L.frozen);
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('neither the head nor an ancestor of it');
  });

  it('is red where a tracked file outside the list differs from the head on the machine', () => {
    const got = answer(L.frozen, { dirty: ['src/main.ts', 'kit/PROGRESS.md'] });
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain('1 tracked file(s) on this machine differ from the head');
    expect(got.evidence).toContain('src/main.ts');
    expect(statusOf(L.frozen, { dirty: ['kit/PROGRESS.md', 'out/keep/x.json'] })).toBe(PASS);
  });

  it('is red where git gives no answer, and waits where no freeze is logged', () => {
    for (const broken of ['merge-base', 'diff']) {
      const world = repo();
      const run = world.run;
      world.run = (cmd, args) => (cmd === 'git' && args[0] === broken ? { code: 128, out: 'fatal' } : run(cmd, args));
      expect(lineOf(runGate(world, 7), L.frozen).status).toBe(FAIL);
    }
    expect(statusOf(L.frozen, { progress: { log: [] } })).toBe(NOT_THERE);
  });
});

// ---- each refusal by its own words -----------------------------------------------------------------------------------------
// A check that is red for one reason must not be red only because a later row of it happens to catch the same record:
// each case here holds the words of the row that refuses, so that the row cannot be taken out unseen.
describe('gate, phase 7: each refusal says its own words', () => {
  /** A made-up repo whose git or ffprobe answers as `answerOf(cmd, args)` says, and as the made-up repo does where it says nothing. */
  const worldWith = (options, answerOf) => { const world = repo(options); const run = world.run; world.run = (cmd, args) => answerOf(cmd, args) ?? run(cmd, args); return world; };
  const answerIn = (words, world) => lineOf(runGate(world, 7), words);
  const noAnswer = (a, b) => (cmd, args) => (cmd === 'git' && args[0] === 'merge-base' && args[2] === a && args[3] === b ? { code: 128, out: 'fatal' } : undefined);
  const key = (l) => `${l.heading} ${l.number}`;
  const qa = (rows, more = {}) => ({ progress: { qa: rows, ...more } });
  const second = (change, more) => qa([...block(1, OLD), ...block(2, FROZEN, change)], more);
  const refused = (got, words, status = FAIL) => { expect(got.status, got.evidence).toBe(status); expect(got.evidence).toContain(words); };

  it('7.1: a freeze row with no whole id, a config with no unit, a table without its columns, a row with no name, a final score with no number', () => {
    refused(answer(L.units, { progress: { log: [freezeRow(FROZEN.slice(0, 7))] } }), 'the row of the freeze cannot be read');
    refused(answer(L.units, { config: { units: {} } }), '`units` of the config names no unit');
    refused(answer(L.units, { progress: progressOf().replace('| Score |', '| Number |') }), 'holds no table with the columns Unit, Score and Commit');
    refused(answer(L.units, { progress: progressOf().replace('| Unit |', '| Name |') }), 'holds no table with the columns Unit, Score and Commit');
    refused(answer(L.units, { progress: progressOf().replace('| Commit |', '| Made on |') }), 'holds no table with the columns Unit, Score and Commit');
    refused(answer(L.units, { progress: { units: [...UNITS, '| Totals | judged | 4 | 7, clear | 6 | x | y |'] } }), 'row(s) of no unit of the config: Totals');
    refused(answer(L.units, { progress: { finals: ['- `landing` ended at eight'] } }), 'landing: its row under Final scores does not give its number');
  });

  it('7.1: the table is read by the names of its columns, in whatever place they stand', () => {
    const tableOf = (head, rowOf) => progressOf({ units: [] }).replace(UNITS_HEAD.join('\n'), [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, rowOf('landing', '7, clear'), rowOf('gate', '6, parked')].join('\n'));
    const two = { units: { landing: {}, gate: {} } };
    const scoreFirst = tableOf(['Score', 'Unit', 'Commit'], (id, score) => `| ${score} | \`${id}\` | \`${FROZEN}\` |`);
    const commitFirst = tableOf(['Commit', 'Unit', 'Score'], (id, score) => `| \`${FROZEN}\` | \`${id}\` | ${score} |`);
    for (const progress of [scoreFirst, commitFirst]) {
      const got = answer(L.units, { progress, config: two });
      expect(got.status, got.evidence).toBe(PASS);
      expect(got.evidence).toContain('landing 7, clear; gate 6, parked');
    }
  });

  it('7.2: the config\'s number of passes, the kit\'s list, and a record with no freeze', () => {
    refused(answer(L.gauntlet, { ...qa(TWO), config: { work: { gauntletPasses: 1.5 } } }), 'work.gauntletPasses holds no whole number of passes');
    refused(answer(L.gauntlet, { ...qa(TWO), config: { work: { gauntletPasses: 0 } } }), 'work.gauntletPasses holds no whole number of passes');
    refused(answer(L.gauntlet, { ...qa(TWO), more: { [GAUNTLET]: 'Words, and no line under a heading.\n' } }), gauntletLines('none').fault);
    refused(answer(L.gauntlet, qa(TWO, { log: [] })), 'the frozen build is not known', NOT_THERE);
  });

  it('7.2: a row of no line, a head out of its form, a row before the first head, a row out of its form, rows under no head', () => {
    refused(answer(L.gauntlet, second({ [key(P4)]: [qaRow(P4), '- The product 99 "Some words": pass; `npm run world` ended 0'] })), `pass 2: The product 99 is no line of ${GAUNTLET}`);
    refused(answer(L.gauntlet, qa([...block(1, OLD), `${WORDS7.passHead} 2, ${WORDS7.passMadeOn} ${FROZEN.slice(0, 7)}:`, ...block(2, FROZEN).slice(1)])), 'a head of a pass is out of its form');
    refused(answer(L.gauntlet, qa([qaRow(P4), ...TWO])), 'a row stands before the head of the first pass');
    refused(answer(L.gauntlet, second({ [key(P4)]: `- ${P4.heading} ${P4.number}: pass; \`npm run world\` ended 0` })), 'pass 2: a row is out of its form');
    refused(answer(L.gauntlet, qa(block(1, OLD).slice(1))), 'the section QA results holds no head of a pass in its form');
  });

  it('7.2: a row that is not applicable still says why: fewer than three letters are no words', () => {
    refused(answer(L.gauntlet, second({ [key(P4)]: qaRow(P4, 'not applicable', 'no') })), `pass 2: ${key(P4)} gives no words after its answer`);
    expect(statusOf(L.gauntlet, second({ [key(P4)]: qaRow(P4, 'not applicable', 'n/a') }))).toBe(PASS);
  });

  it('7.2, Failed QA items: words that are no row are passed by; a row out of its form, of the wrong line, of a row that did not fail, or with evidence that does not hold, is told', () => {
    const rows = [...block(1, OLD), ...block(2, FROZEN, { [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') })];
    const withMend = (...failed) => ({ progress: { qa: rows, failed, log: [freezeRow(NEXT)] } });
    const mend = failedRow(2, P4, { commit: NEXT });
    expect(statusOf(L.gauntlet, withMend('What failed, and what was tried:', '- a note that is no row of a pass', mend))).toBe(PASS);
    refused(answer(L.gauntlet, withMend(mend.replace(WORDS7.tried, 'we tried:'))), 'Failed QA items: a row is out of its form');
    refused(answer(L.gauntlet, withMend(mend.replace(`"${firstWords(P4)}"`, '"Words of no line"'))), `Failed QA items: ${key(P4)}: the row's first words`);
    refused(answer(L.gauntlet, withMend(mend, failedRow(2, P5, { commit: NEXT }))), `Failed QA items: pass 2, ${key(P5)} is listed as failed, and no row of that pass reads fail there`);
    const sum = (text) => `file out/keep/phase-7/mend.txt sha256 ${sha(text)}`;
    const lies = { 'out/keep/phase-7/mend.txt': 'the walk, run again' };
    expect(statusOf(L.gauntlet, { ...withMend(failedRow(2, P4, { commit: NEXT, evidence: sum('the walk, run again') })), more: lies })).toBe(PASS);
    refused(answer(L.gauntlet, { ...withMend(failedRow(2, P4, { commit: NEXT, evidence: sum('another text') })), more: lies }), `Failed QA items: pass 2, ${key(P4)}: the file at out/keep/phase-7/mend.txt has another sha256 than the row gives`);
    refused(answer(L.gauntlet, withMend(failedRow(2, P4, { commit: NEXT, evidence: sum('the walk, run again') }))), 'named as evidence are not on this machine', NOT_THERE);
    // the row that reads fail names a file that is not on this machine: it is still the fail its row under Failed QA items answers
    const failAway = [...block(1, OLD), ...block(2, FROZEN, { [key(P4)]: qaRow(P4, 'fail', sum('the walk, as it failed')) })];
    const waits = answer(L.gauntlet, { progress: { qa: failAway, failed: [mend], log: [freezeRow(NEXT)] } });
    refused(waits, `pass 2: ${key(P4)}: no file lies at out/keep/phase-7/mend.txt on this machine`, NOT_THERE);
    expect(waits.evidence).not.toContain('is listed as failed');
  });

  it('7.2: the commits, each refusal by its own words, and git\'s silence is never an answer', () => {
    refused(answer(L.gauntlet, qa([...block(1, STRANGER), ...block(2, FROZEN)])), `the store of this tree holds no commit ${STRANGER}`);
    refused(answer(L.gauntlet, qa([...block(1, FROZEN), ...block(2, OLD)])), `pass 2 was made on ${OLD}, which does not come after the commit of pass 1`);
    // both passes on the frozen commit, and git silent on how the frozen commit stands to itself: only the last hold asks that
    refused(answerIn(L.gauntlet, worldWith(qa([...block(1, FROZEN), ...block(2, FROZEN)]), noAnswer(FROZEN, FROZEN))), 'git did not say how the commits of the passes stand to each other');
    refused(answerIn(L.gauntlet, worldWith(qa(TWO), noAnswer(OLD, FROZEN))), 'git did not say how the commits of the passes stand to each other');
    refused(answerIn(L.gauntlet, worldWith(qa(TWO), noAnswer(FROZEN, FROZEN))), 'git did not say how a commit of the evidence stands to the frozen commit');
    const rows = [...block(1, OLD), ...block(2, FROZEN, { [key(P4)]: qaRow(P4, 'fail', '`npm run walk` ended 1') })];
    const mended = { progress: { qa: rows, failed: [failedRow(2, P4, { commit: NEXT })], log: [freezeRow(NEXT)] } };
    refused(answerIn(L.gauntlet, worldWith(mended, noAnswer(FROZEN, NEXT))), 'git did not say how a mending commit stands to its pass');
  });

  it('7.3: the config\'s numbers and names, a record with no freeze, and each number of a record', () => {
    const cuts = (withChange = {}, withoutChange = {}, more = {}) => ({ more: { ...kept('with', filmRecord(NAME.withPrompt, { ...WITH, ...withChange })), ...kept('without', filmRecord(NAME.withoutPrompt, { ...WITHOUT, ...withoutChange })), ...more } });
    const film = configOf().film;
    refused(answer(L.cuts, { more: CUTS, config: { film: { ...film, maxSeconds: '180' } } }), 'film.maxSeconds and film.fps do not both hold a number');
    refused(answer(L.cuts, { more: CUTS, config: { film: { ...film, fps: 0 } } }), 'film.maxSeconds and film.fps do not both hold a number');
    refused(answer(L.cuts, { more: CUTS, config: { export: { files: { ...files, withoutPrompt: undefined } } } }), 'export.files does not name the two cuts');
    refused(answer(L.cuts, { more: CUTS, progress: { log: [] } }), 'the frozen build is not known', NOT_THERE);
    refused(answer(L.cuts, cuts({ counted: 'many' })), 'the stream does not give its counted frames');
    refused(answer(L.cuts, cuts({ rate: '25/1' })), 'ffprobe reads 25 frames a second, and film.fps is 30');
    refused(answer(L.cuts, cuts({ counted: 5399 })), 'the record names 5400 frames and ffprobe counted 5399');
    refused(answer(L.cuts, cuts({}, { frames: 0 })), 'ffprobe counted no frame');
    refused(answer(L.cuts, cuts({}, { frames: 1 })), '1 frames at 30 a second', PASS);
    refused(answer(L.cuts, cuts({ bytes: 0 })), 'the record does not give its size in bytes');
    expect(statusOf(L.cuts, cuts({ bytes: 1 }))).toBe(PASS);
  });

  it('7.3: where the film lies on the machine with the record\'s sum and ffprobe reads no picture from it, the line is red', () => {
    const bytes = 'the bytes of the With Prompt cut';
    const here = { ...kept('with', filmRecord(NAME.withPrompt, { ...WITH, sha256: sha(bytes) })), ...kept('without', filmRecord(NAME.withoutPrompt, WITHOUT)), [`${KEPT_RECORDS}/with/${NAME.withPrompt}`]: bytes };
    const ffprobe = (reads) => (cmd, args) => (cmd !== 'ffprobe' ? undefined : args[0] === '-version' ? { code: 0, out: 'ffprobe' } : reads);
    refused(answerIn(L.cuts, worldWith({ more: here }, ffprobe({ code: 1, out: 'no stream' }))), 'ffprobe did not read a picture stream');
    // with no ffprobe on the machine the record alone is read, and the line says so
    refused(answer(L.cuts, { more: here }), 'ffprobe is not on this machine', PASS);
  });

  it('7.5: the config\'s size, the first item, an address, the repo, a file, each by its own words', () => {
    refused(answer(L.list, { ...delivered(), config: { formats: { film: { width: '3840', height: 2160 } } } }), 'formats.film does not give the final film\'s size');
    refused(answer(L.list, delivered(itemsWith(0, `review page: ${REVIEW}`))), 'item 1 does not begin');
    refused(answer(L.list, delivered(itemsWith(5, 'live address: the same as before'))), 'live address names no address');
    refused(answer(L.list, { ...delivered(), progress: { status: ['- Review page: none', STATUS[1]], log: [freezeRow(), deliveredRow()] } }), 'review page: the "Review page:" line of the Status names no address to hold it against', NOT_THERE);
    refused(answer(L.list, delivered(itemsWith(9, `repo: ${NEXT.slice(0, 7)}`))), 'repo names no commit by its whole id of 40 letters');
    refused(answer(L.list, delivered(itemsWith(9, `repo: ${STRANGER}`))), `repo: the store of this tree holds no commit ${STRANGER}`);
    refused(answer(L.list, delivered(itemsWith(9, `repo: ${OLD}`))), `repo: ${OLD} does not come after the frozen commit ${FROZEN}`);
    refused(answerIn(L.list, worldWith(delivered(), noAnswer(FROZEN, NEXT))), 'git did not say how the repo\'s commit stands to the frozen commit and to the head');
    const notUnderHead = (cmd, args) => (cmd === 'git' && args[0] === 'merge-base' && args[2] === NEXT && args[3] === 'HEAD' ? { code: 1, out: '' } : undefined);
    refused(answerIn(L.list, worldWith(delivered(), notUnderHead)), `repo: ${NEXT} is neither the head nor an ancestor of it`);
    refused(answer(L.list, delivered(itemsWith(6, 'README.md: about four thousand'))), 'README.md does not give "<n> bytes"');
    refused(answer(L.list, delivered(undefined, { sizes: { 'README.md': 4100, 'audio/LEDGER.csv': 880 } })), `QUEST.md is not in the commit ${NEXT}`);
  });

  it('7.5: a row that says there is no sound repo gives its one line of why: eight letters at the least after the word', () => {
    const none = (why) => delivered(itemsWith(10, `sound repo: ${WORDS7.noSoundRepo}${why}`));
    refused(answer(L.list, none(', a b c')), 'without the one line of why there is none');
    refused(answer(L.list, none(', a b cd')), 'which is not held', NOT_THERE);
    expect(`${WORDS7.noSoundRepo}, a b cd`).toHaveLength(WORDS7.noSoundRepo.length + 8);
  });

  it('7.6 and 7.7: a time that is none, a row with no address, a row with no still', () => {
    refused(answer(L.live, logged(liveRow({ when: 'Dec 20, 2026, 4:75 PM MT' }))), 'the time of the row or of the freeze cannot be read');
    refused(answer(L.live, { progress: { log: [freezeRow(FROZEN, 'Dec 20, 2026, 13:05 PM MT'), liveRow()] }, more: STILLS }), 'the time of the row or of the freeze cannot be read');
    refused(answer(L.live, logged(liveRow({ address: 'the address of the world' }))), 'the row names no address');
    refused(answer(L.live, logged(liveRow({ still: 'a still was kept' }))), 'the row does not name the kept still as');
    refused(answer(L.review, logged(reviewRow({ still: 'a still was kept' }))), 'the row does not name the kept still as');
  });

  it('7.8: git\'s silence on each of its three questions is told as that question', () => {
    const silent = (test) => (cmd, args) => (cmd === 'git' && test(args) ? { code: 128, out: 'fatal' } : undefined);
    refused(answerIn(L.frozen, worldWith({}, silent((args) => args[0] === 'merge-base'))), `git did not say whether ${FROZEN} is the head or an ancestor of it`);
    refused(answerIn(L.frozen, worldWith({}, silent((args) => args[0] === 'diff' && args.length === 5))), `git did not say which files differ between ${FROZEN} and the head`);
    refused(answerIn(L.frozen, worldWith({}, silent((args) => args[0] === 'diff' && args.length === 4))), 'git did not say which tracked files differ from the head on this machine');
  });
});

// The print without the machine checks, `--no-machine` (the lead's ruling GC-12 of Dec 14, 2026). Its rules are held on
// made checks in tests/tools/gate-not-run.test.mjs; here it runs on the checks of Phase 7 themselves.
describe('gate, phase 7: the print without the machine checks', () => {
  const whole = () => repo({ progress: { qa: TWO, log: [freezeRow(), liveRow(), reviewRow()] }, more: { ...CUTS, ...STILLS } });

  it('answers the seven results of the gate as without the flag, and starts no command but a read by git or ffprobe', () => {
    const off = runGate(whole(), 7);
    const world = whole();
    const on = runGate(world, 7, { notRun: true });
    expect(on.results.slice(0, 7)).toEqual(off.results.slice(0, 7));
    expect(on.results.slice(0, 7).map((r) => r.status)).toEqual([PASS, PASS, PASS, NOT_THERE, NOT_THERE, PASS, PASS]);
    expect(world.ran.length).toBeGreaterThan(0);
    expect(world.ran.filter((r) => !/^(git|ffprobe) /.test(r))).toEqual([]);
  });

  it('reads every machine check not there and not run, the frozen build among them, and is never met', () => {
    const off = runGate(whole(), 7);
    expect(lineOf(off, L.frozen).status).toBe(PASS);
    const on = runGate(whole(), 7, { notRun: true });
    const machine = CHECKS[7].machine.map((c) => c.line);
    expect(on.results).toHaveLength(7 + machine.length);
    expect(on.results.slice(7)).toEqual(machine.map((line) => ({ line, status: NOT_THERE, evidence: 'not run: --no-machine was given, so no machine check is started; it is not counted as met' })));
    expect(lineOf(on, L.frozen).status).toBe(NOT_THERE);
    expect(on.pass).toBe(false);
    expect(on.exitCode).toBe(2);
    const print = gateText(on);
    expect(print.join('\n')).not.toContain('The gate is met.');
    expect(print.slice(-2)[0]).toMatch(/The gate is not met\.$/);
    expect(print.slice(-1)[0]).toBe('The machine checks were not run (--no-machine): this print is a look at the other lines and can never read met.');
  });
});
