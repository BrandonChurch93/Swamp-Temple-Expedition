// Tests of the Phase 6 lines of `npm run gate` (The whole piece and the film preview). They run the checks on a made-up
// repo held in memory: the kit's own build order, the config, a made-up record of the film tool, a made-up
// kit/PROGRESS.md and made-up answers of git, of ffprobe and of the tools. No test here starts the real gate, a shell, a
// build, a browser, ffprobe or a film render, and none opens a picture.
//
// The gate of Phase 6 has seven lines. Three are read by a tool: the green line (as five rows), the walk, and the
// whole-film preview from the film tool's own record kept under out/keep. Four are met by one row of the record that
// begins with fixed words (WORDS), each fact of which the check holds against the tree where it can (the lead's ruling
// GC-2 of Dec 14, 2026, 3:15 PM MT).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, partsLine, walkLine, worldDeterminismLine, KEPT_RECORDS, WORLD_DETERMINISM_LINE, PASS, FAIL, NOT_THERE } from '../../tools/lib/gate-core.mjs';
import { WORDS } from '../../tools/lib/gate-later.mjs';
import { filmRecordPath, filmFilePath } from '../../tools/lib/film-paths.mjs';

const config = readConfig();
const real = (p) => readFileSync(rootPath(p), 'utf8');
const ORDER = 'kit/08-BUILD-ORDER.md';
const PROGRESS = 'kit/PROGRESS.md';
const gate = gateOf(real(ORDER), 6);
const lineWith = (words) => gate.lines.find((line) => line.includes(words));
const LINE = {
  green: lineWith('the parts check green'),
  walk: lineWith('`npm run walk` ends in the last state'),
  play: lineWith('whole play recorded beside'),
  preview: lineWith('the whole-film preview is at most'),
  freeze: lineWith('freeze logged'),
  review: lineWith('the `REVIEW` block of stop 3 delivered'),
  signedOut: lineWith('opens from the deployed address signed out'),
};
const GREEN = ['tests green', '`determinism` green', '`hostcheck` green', 'the parts check green', WORLD_DETERMINISM_LINE];

// ---- the made-up record of the film tool ---------------------------------------------------------------------------------
const { fps, maxSeconds } = config.film;
const size = config.formats.preview;
const FROM = `${config.tools.film.folder}/preview/film.json`;
// Ids and sums are made up here, at run time: each of its whole length, and none is a real one.
const idOf = (letter) => letter.repeat(40);
const sumOf = (n) => n.toString(16).padStart(2, '0').repeat(32);
const MADE_ON = idOf('c');
const OTHER = idOf('d');
const FILM_SUM = sumOf(10);
const FILM_AT = `${config.tools.film.folder}/preview/film.mp4`;
const keepFolder = `${KEPT_RECORDS}/phase-6`;
/** The film tool's record as tools/lib/film-run.mjs writes it: the frames joined, their length, the commit, the stream as ffprobe read it. */
function filmRecord({ frames = maxSeconds * fps, counted = frames, seconds = frames / fps, rate = `${fps}/1`, width = size.width, height = size.height, commit = MADE_ON, sha256 = FILM_SUM, stream } = {}) {
  return JSON.stringify({ file: FILM_AT, sha256, bytes: 1000, frames, seconds, commit, stream: stream === undefined ? { codec_name: 'h264', width, height, r_frame_rate: rate, nb_read_frames: String(counted) } : stream, streams: ['video'] });
}
/** A file kept by `npm run keep`, with the record it writes beside it. */
const keptFilm = (text = filmRecord(), { name = 'film.json', folder = keepFolder, from = FROM, sha = `sha-of:${text}` } = {}) => ({
  [`${folder}/${name}`]: text,
  [`${folder}/${name}.record.json`]: JSON.stringify({ tool: 'keep', kept: `${folder}/${name}`, from, sha256: sha, bytes: text.length }),
});
/** What ffprobe answers of the film file, as its JSON: the stream the record holds, or what `change` makes of it. */
const probeOf = (change = {}) => JSON.stringify({ streams: [{ width: size.width, height: size.height, r_frame_rate: `${fps}/1`, nb_read_frames: String(maxSeconds * fps), ...change }] });

// ---- the made-up record of the build -------------------------------------------------------------------------------------
const WHEN = 'Dec 14, 2026, 4:05 PM MT';
const LIVE = 'https://swamp-temple.example.test/world';
const STATUS = [`- Live address: ${LIVE} is the address of the test, published from a commit of the test.`];
/** A made-up kit/PROGRESS.md: the rows of its Status, of its Open items and of its Session log. */
const progressOf = ({ status = STATUS, open = [], log = [] } = {}) => ['# Progress', '', '## Status', '', ...status, '', '## Open items', '', '- A line of the test.', ...open, '', '## Session log', '', '- Dec 2, 2026, 5:30 PM MT: the build starts.', ...log, ''].join('\n');
const logOf = (...rows) => ({ [PROGRESS]: progressOf({ log: rows }) });
const least = config.walk.minPlayMinutes;
const playRow = (length = `${least} min 0 s`, { beside = `walk.minPlayMinutes (${least})`, more = '' } = {}) => `- ${WHEN}: ${WORDS.wholePlay} ${length}, read from its input list by npm run walk, beside ${beside}. MEASURED.${more}`;
const SHORT_WORDS = ` The fallback was taken and the play measured again; it is still short; the line to the manager was sent with the length.`;
const freezeRow = (id = MADE_ON, when = WHEN) => `- ${when}: ${WORDS.freeze} cameras, timing, the cut and the sound are frozen on the commit ${id}, the commit the whole-film preview was cut from.`;
const reviewRow = (id = MADE_ON) => `- ${WHEN}: the REVIEW block of stop 3 delivered in the status of that hour, made from the frozen commit ${id}.`;
const STILL = `${KEPT_RECORDS}/phase-6/signed-out.png`;
const STILL_SUM = sumOf(20);
const openedRow = ({ address = LIVE, still = `still \`${STILL}\` sha256 \`${STILL_SUM}\`` } = {}) => `- ${WHEN}: ${WORDS.signedOut} ${address} opened in a fresh browser, signed out, by the lead; the world came up; ${still}.`;

function repo({ more = {}, uncommitted = [], scripts = {}, toolEnds = {}, testsEnd = 0, lsTree = 0, commits = [MADE_ON], behind = [MADE_ON], mergeBase = null, sums = {}, ffprobe = null, probe = { code: 0, out: probeOf() } } = {}) {
  const files = { [ORDER]: real(ORDER), 'package.json': JSON.stringify({ scripts }), 'node_modules/vitest': 'dir', ...more };
  return {
    config, files,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: (p) => (p in sums ? sums[p] : p in files ? `sha-of:${files[p]}` : null),
    size: (p) => (p in files ? files[p].length : null),
    list: (dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`)),
    bytes: () => null,
    codeHashes: () => null,
    asked: [],
    run(cmd, args) {
      this.asked?.push([cmd, ...args].join(' '));
      if (cmd === 'git' && args[0] === 'cat-file') return { code: commits.some((id) => args[2] === `${id}^{commit}`) ? 0 : 128, out: '' };
      if (cmd === 'git' && args[0] === 'merge-base') return { code: mergeBase ?? (behind.includes(args[2]) ? 0 : 1), out: '' };
      if (cmd === 'git' && args[0] === 'ls-tree') return lsTree ? { code: lsTree, out: 'fatal: not a git repository' } : { code: 0, out: Object.keys(files).filter((f) => config.tools.keep.folders.some((folder) => f.startsWith(`${folder}/`)) && !uncommitted.includes(f)).join('\0') };
      if (cmd === 'git' && args[0] === 'ls-files') return { code: 0, out: Object.keys(files).map((f) => `${f}\0`).join('') };
      // ffprobe is not on the made-up machine unless a test puts it there: `ffprobe` names the file it may read.
      if (cmd === 'ffprobe') return ffprobe === null ? { code: 1, out: '' } : args[0] === '-version' ? { code: 0, out: 'ffprobe version of the test' } : args[args.length - 1] === ffprobe ? probe : { code: 1, out: 'no such file' };
      if (cmd === 'npx') return { code: testsEnd, out: '\n Test Files  1 passed (1)\n      Tests  7 passed (7)\n' };
      if (cmd === 'node') { const name = Object.keys(scripts).find((s) => scripts[s] === `node ${args[0]}`); return { code: toolEnds[name] ?? 0, out: `${name}: the last line of the test` }; }
      return { code: 0, out: '' };
    },
  };
}
const gateRows = (ctx) => runGate(ctx, 6).results.filter((r) => !r.line.startsWith('machine check'));
const lineOf = (ctx, line) => gateRows(ctx).find((r) => r.line === line);
const preview = (options) => lineOf(repo(options), LINE.preview);
const TOOLS = { determinism: 'node tools/determinism.mjs', hostcheck: 'node tools/hostcheck.mjs' };
const toolFiles = { 'tools/determinism.mjs': '//', 'tools/hostcheck.mjs': '//' };
/** The four lines of the record, each met: the rows of the log, the kept record of the film and the kept still. */
const wholeRecord = () => ({ more: { ...logOf(playRow(), freezeRow(), reviewRow(), openedRow()), ...keptFilm(), [STILL]: 'the bytes of a still, which no test opens' }, sums: { [STILL]: STILL_SUM } });

describe('the gate of Phase 6', () => {
  it('has a check for each of its seven lines: the green line reads as five rows, as the green line of Phase 2 does', () => {
    expect(gate.lines).toHaveLength(7);
    for (const line of Object.values(LINE)) expect(line).toBeTypeOf('string');
    const rows = gateRows(repo());
    expect(rows.map((r) => r.line)).toEqual([...GREEN, ...gate.lines.filter((line) => line !== LINE.green)]);
    for (const r of rows) expect(r.evidence).not.toMatch(/no check is written/);
  });

  it('passes no line by silence: on a repo that holds none of the records no line reads as met', () => {
    const rows = gateRows(repo({ testsEnd: 1 }));
    for (const r of rows) expect(r.status, r.line).not.toBe(PASS);
  });

  it('reads the four lines of the record and the preview as met where each row begins with its fixed words and holds its facts', () => {
    const ctx = repo(wholeRecord());
    for (const line of [LINE.play, LINE.preview, LINE.freeze, LINE.review, LINE.signedOut]) expect(lineOf(ctx, line), line).toMatchObject({ status: PASS });
  });

  it('reads no line of the record as met by words that say the same in another form: without the fixed words, the time, or the Session log', () => {
    const rows = [playRow(), freezeRow(), openedRow()];
    const fixed = [WORDS.wholePlay, WORDS.freeze, WORDS.signedOut];
    const lines = [LINE.play, LINE.freeze, LINE.signedOut];
    const base = wholeRecord();
    rows.forEach((row, i) => {
      const tries = {
        'under Open items': progressOf({ open: [row] }),
        'under Status': progressOf({ status: [...STATUS, row] }),
        'with no time': progressOf({ log: [row.replace(`${WHEN}: `, '')] }),
        'with words before the fixed words': progressOf({ log: [row.replace(fixed[i], `Today. ${fixed[i]}`)] }),
        'in other words': progressOf({ log: [row.replace(fixed[i], fixed[i].toLowerCase().replace(':', ' is this:'))] }),
        'as a row set in': progressOf({ log: [`  ${row}`] }),
      };
      for (const [what, progress] of Object.entries(tries)) expect(lineOf(repo({ ...base, more: { ...base.more, [PROGRESS]: progress } }), lines[i]).status, `${fixed[i]} ${what}`).toBe(NOT_THERE);
    });
  });

  it('reads on the real repo without a check that breaks', () => {
    const ctx = repo();
    const here = { ...ctx, read: (p) => { try { return real(p); } catch { return null; } }, exists: () => false, sha256: () => null, list: () => [], run: () => ({ code: 0, out: '' }) };
    for (const r of gateRows(here)) { expect(r.evidence).not.toMatch(/the check itself broke/); expect([PASS, FAIL, NOT_THERE]).toContain(r.status); }
  });
});

describe('tests, determinism, hostcheck and the parts check green', () => {
  it('reads the tests from their own run: green where they end 0, red where they do not', () => {
    expect(lineOf(repo(), 'tests green').status).toBe(PASS);
    expect(lineOf(repo({ testsEnd: 1 }), 'tests green').status).toBe(FAIL);
  });

  it('waits for determinism and hostcheck where package.json has no such command or its file is not there', () => {
    for (const name of ['determinism', 'hostcheck']) {
      expect(lineOf(repo(), `\`${name}\` green`).status, name).toBe(NOT_THERE);
      expect(lineOf(repo({ scripts: TOOLS }), `\`${name}\` green`).status, name).toBe(NOT_THERE);
    }
  });

  it('runs each of the two tools once and reads its end: 0 is green, anything else is red', () => {
    const green = repo({ scripts: TOOLS, more: toolFiles });
    expect(lineOf(green, '`determinism` green').status).toBe(PASS);
    expect(lineOf(green, '`hostcheck` green').status).toBe(PASS);
    const ctx = repo({ scripts: TOOLS, more: toolFiles });
    gateRows(ctx);
    expect(ctx.asked.filter((a) => a === 'node tools/hostcheck.mjs')).toHaveLength(1);
    for (const name of ['determinism', 'hostcheck']) {
      const red = repo({ scripts: TOOLS, more: toolFiles, toolEnds: { [name]: 1 } });
      expect(lineOf(red, `\`${name}\` green`).status, name).toBe(FAIL);
      expect(lineOf(red, `\`${name === 'determinism' ? 'hostcheck' : 'determinism'}\` green`).status, name).toBe(PASS);
    }
  });

  it('reads the parts check, and the world\'s determinism, by the very checks the earlier phases hold', () => {
    const ctx = repo({ scripts: TOOLS, more: toolFiles });
    const context = { ...ctx, tests: () => ({ status: PASS, evidence: 'the tests of the test' }) };
    expect(lineOf(ctx, 'the parts check green')).toMatchObject(partsLine(context));
    expect(lineOf(ctx, WORLD_DETERMINISM_LINE)).toMatchObject(worldDeterminismLine(context));
    expect(lineOf(ctx, 'the parts check green').status).not.toBe(PASS);
    expect(lineOf(ctx, WORLD_DETERMINISM_LINE).status).toBe(NOT_THERE);
  });
});

describe('npm run walk ends in the last state from inputs', () => {
  it('is read by the very check Phase 2 holds for the same words, and waits where no walk is there', () => {
    const ctx = repo();
    const context = { ...ctx, tests: () => ({ status: PASS, evidence: 'the tests of the test' }) };
    expect(lineOf(ctx, LINE.walk)).toMatchObject(walkLine(context));
    expect(lineOf(ctx, LINE.walk).status).toBe(NOT_THERE);
    const phase2 = runGate(ctx, 2).results.find((r) => r.line.includes('`npm run walk` ends in the last state from inputs'));
    expect(lineOf(ctx, LINE.walk).evidence).toBe(phase2.evidence);
  });
});

describe('the length of the performer\'s whole play recorded beside walk.minPlayMinutes', () => {
  const play = (...rows) => lineOf(repo({ more: logOf(...rows) }), LINE.play);

  it('waits where no row of the Session log begins with the fixed words, and says the form of the row', () => {
    const got = lineOf(repo(), LINE.play);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(WORDS.wholePlay);
    expect(got.evidence).toContain(`walk.minPlayMinutes (${least})`);
    expect(lineOf(repo({ more: logOf() }), LINE.play).status).toBe(NOT_THERE);
  });

  it('passes at walk.minPlayMinutes itself and over it, and holds the config\'s number in the row', () => {
    const at = play(playRow(`${least} min 0 s`));
    expect(at.status).toBe(PASS);
    expect(at.evidence).toContain(`${least} min 0 s, not under walk.minPlayMinutes (${least})`);
    expect(play(playRow(`${least + 2} min 31.5 s`)).status).toBe(PASS);
    const other = play(playRow(`${least} min 0 s`, { beside: `walk.minPlayMinutes (${least - 1})` }));
    expect(other.status).toBe(FAIL);
    expect(other.evidence).toContain(`the config holds ${least}`);
    expect(play(playRow(`${least} min 0 s`, { beside: 'the least the config asks' })).status).toBe(FAIL);
  });

  it('fails on a length that is not given as minutes and seconds, with its seconds under 60', () => {
    for (const length of [`${least} min`, `${least * 60} s`, `${least} minutes 5 seconds`, `${least - 1} min 60 s`, `${least - 1} min 75 s`, 'long enough']) expect(play(playRow(length)).status, length).toBe(FAIL);
  });

  it('reads a short play as met only where the same row logs the fallback taken, the play measured again and the line to the manager sent: no weaker than Phase 2', () => {
    const short = `${least - 1} min 59 s`;
    const bare = play(playRow(short));
    expect(bare.status).toBe(FAIL);
    expect(bare.evidence).toContain(`under walk.minPlayMinutes (${least})`);
    const whole = play(playRow(short, { more: SHORT_WORDS }));
    expect(whole.status).toBe(PASS);
    expect(whole.evidence).toContain('short, which does not hold this gate');
    for (const word of [...WORDS.playFallback, ...WORDS.playStillShort]) {
      const got = play(playRow(short, { more: SHORT_WORDS.replace(word, 'so') }));
      expect(got.status, word).toBe(FAIL);
      expect(got.evidence, word).toContain(`"${word}"`);
    }
  });

  it('counts the last row: the play is measured again when it is mended', () => {
    const short = playRow(`${least - 2} min 0 s`);
    expect(play(short, playRow()).status).toBe(PASS);
    expect(play(playRow(), short).status).toBe(FAIL);
  });

  it('fails where the config holds no number to set the length beside', () => {
    const ctx = repo({ more: logOf(playRow()) });
    expect(lineOf({ ...ctx, config: { ...config, walk: { ...config.walk, minPlayMinutes: null } } }, LINE.play).status).toBe(FAIL);
  });
});

describe('the whole-film preview is at most film.maxSeconds long, and its frame count is its length times film.fps', () => {
  it('passes on the film tool\'s record of a preview, kept under out/keep and committed, at the very limit', () => {
    const got = preview({ more: keptFilm() });
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(`ffprobe counted ${maxSeconds * fps} frames at ${fps} a second, ${maxSeconds} s`);
    expect(got.evidence).toContain(`film.maxSeconds (${maxSeconds})`);
    expect(preview({ more: keptFilm(filmRecord({ frames: 3 * fps })) }).status).toBe(PASS);
  });

  it('fails one frame over film.maxSeconds', () => {
    const got = preview({ more: keptFilm(filmRecord({ frames: maxSeconds * fps + 1 })) });
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain(`over film.maxSeconds (${maxSeconds})`);
  });

  it('fails where the frames ffprobe counted are not the frames the record names, or not the length times film.fps', () => {
    const counted = preview({ more: keptFilm(filmRecord({ frames: 900, counted: 899 })) });
    expect(counted.status).toBe(FAIL);
    expect(counted.evidence).toContain('the record names 900 frames and ffprobe counted 899');
    const length = preview({ more: keptFilm(filmRecord({ frames: 900, seconds: 30.5 })) });
    expect(length.status).toBe(FAIL);
    expect(length.evidence).toContain(`is not its length (30.5 s) times film.fps (${fps})`);
    expect(preview({ more: keptFilm(filmRecord({ frames: 900, seconds: '30' })) }).status).toBe(FAIL);
  });

  it('fails on another rate than film.fps, on a stream that does not give its counted frames and its rate, and on a record that names its film by no sum', () => {
    const rate = preview({ more: keptFilm(filmRecord({ rate: `${fps - 5}/1` })) });
    expect(rate.status).toBe(FAIL);
    expect(rate.evidence).toContain(`film.fps is ${fps}`);
    expect(preview({ more: keptFilm(filmRecord({ rate: `${fps * 1000}/1001` })) }).status).toBe(FAIL);
    expect(preview({ more: keptFilm(filmRecord({ stream: { width: size.width, height: size.height, r_frame_rate: `${fps}/1` } })) }).status).toBe(FAIL);
    expect(preview({ more: keptFilm(filmRecord({ stream: { width: size.width, height: size.height, nb_read_frames: '900' } })) }).status).toBe(FAIL);
    expect(preview({ more: keptFilm(filmRecord({ stream: null })) }).status).toBe(FAIL);
    expect(preview({ more: keptFilm('{ not json') }).status).toBe(FAIL);
    expect(preview({ more: keptFilm(filmRecord({ sha256: null })) }).status).toBe(FAIL);
    expect(preview({ more: keptFilm(filmRecord({ sha256: 'abc' })) }).status).toBe(FAIL);
  });

  it('waits where no record of the film tool is kept: nothing under out/work is a record, however whole it is', () => {
    expect(preview().status).toBe(NOT_THERE);
    const work = preview({ more: { [FROM]: filmRecord(), ...keptFilm(filmRecord(), { folder: config.tools.film.folder }) } });
    expect(work.status).toBe(NOT_THERE);
    expect(work.evidence).toContain(`kept under ${KEPT_RECORDS}/`);
    // A kept file that is no record of the film tool, by where it was kept from, is passed over.
    expect(preview({ more: keptFilm(filmRecord(), { from: 'out/work/other/film.json' }) }).status).toBe(NOT_THERE);
  });

  it('waits where the kept record is not committed, and fails where the kept file is not committed or is not the file its record names', () => {
    const files = keptFilm();
    const [file, record] = Object.keys(files);
    expect(preview({ more: files, uncommitted: [record] }).status).toBe(NOT_THERE);
    expect(preview({ more: files, uncommitted: [file] }).status).toBe(FAIL);
    const other = preview({ more: keptFilm(filmRecord(), { sha: 'another-sha' }) });
    expect(other.status).toBe(FAIL);
    expect(other.evidence).toContain('another sha256');
    expect(preview({ more: files, lsTree: 128 }).status).toBe(FAIL);
  });

  it('waits where the only kept record is of another size than the preview\'s: the final film is no preview', () => {
    const got = preview({ more: keptFilm(filmRecord({ width: size.width * 2, height: size.height * 2 })) });
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(`none at the preview's size (${size.width} by ${size.height})`);
  });

  it('names the commit of the record whole and does not judge it: git is not asked what changed since', () => {
    const ctx = repo({ more: keptFilm() });
    const got = lineOf(ctx, LINE.preview);
    expect(got.evidence).toContain(`the record names the commit ${MADE_ON}, which this line does not judge`);
    expect(ctx.asked.filter((a) => a.startsWith('git diff'))).toEqual([]);
    for (const commit of ['abc1234', null]) {
      const none = preview({ more: keptFilm(filmRecord({ commit })) });
      expect(none.status).toBe(PASS);
      expect(none.evidence).toContain('the record names the commit none');
    }
  });

  it('says that it read the record alone where the film file does not lie on the machine, and does not start ffprobe', () => {
    const ctx = repo({ more: keptFilm(), ffprobe: FILM_AT });
    const got = lineOf(ctx, LINE.preview);
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain('read from the film tool\'s kept record alone: the film file does not lie on this machine');
    expect(ctx.asked.filter((a) => a.startsWith('ffprobe'))).toEqual([]);
  });

  it('reads the film file anew where it lies with the record\'s sum and ffprobe is on the machine, and holds both alike', () => {
    for (const at of [FILM_AT, `${keepFolder}/film.mp4`]) {
      const tree = { more: { ...keptFilm(), [at]: 'the bytes of a film, which no test plays' }, sums: { [at]: FILM_SUM }, ffprobe: at };
      const alike = preview(tree);
      expect(alike.status, at).toBe(PASS);
      expect(alike.evidence, at).toContain(`read twice and found alike: from the film tool's kept record, and anew by ffprobe on ${at}`);
      for (const change of [{ nb_read_frames: String(maxSeconds * fps - 1) }, { r_frame_rate: `${fps - 5}/1` }, { width: size.width + 2 }, { height: size.height + 2 }]) {
        const unlike = preview({ ...tree, probe: { code: 0, out: probeOf(change) } });
        expect(unlike.status, JSON.stringify(change)).toBe(FAIL);
        expect(unlike.evidence).toContain(`reads another ${Object.keys(change)[0]} than the record holds`);
      }
      expect(preview({ ...tree, probe: { code: 1, out: 'Invalid data found when processing input' } }).status).toBe(FAIL);
      expect(preview({ ...tree, probe: { code: 0, out: '{ "streams": [] }' } }).status).toBe(FAIL);
      expect(preview({ ...tree, probe: { code: 0, out: 'no json' } }).status).toBe(FAIL);
    }
  });

  it('says so where the file lies there and ffprobe is not on the machine, and where the file at that place is another cut', () => {
    const lies = { ...keptFilm(), [FILM_AT]: 'the bytes of a film' };
    const noProbe = preview({ more: lies, sums: { [FILM_AT]: FILM_SUM } });
    expect(noProbe.status).toBe(PASS);
    expect(noProbe.evidence).toContain('ffprobe is not on this machine');
    const ctx = repo({ more: lies, sums: { [FILM_AT]: sumOf(11) }, ffprobe: FILM_AT });
    const other = lineOf(ctx, LINE.preview);
    expect(other.status).toBe(PASS);
    expect(other.evidence).toContain(`the file at ${FILM_AT} has another sha256 than the record names, so it is another cut and is not read`);
    expect(ctx.asked.filter((a) => a.startsWith('ffprobe'))).toEqual([]);
  });

  it('holds every kept preview: one that is wrong fails the line beside one that is right', () => {
    const got = preview({ more: { ...keptFilm(), ...keptFilm(filmRecord({ frames: maxSeconds * fps + fps }), { name: 'film-2.json' }) } });
    expect(got.status).toBe(FAIL);
  });

  it('fails where the config does not hold the numbers the line names', () => {
    const ctx = repo({ more: keptFilm() });
    expect(lineOf({ ...ctx, config: { ...config, film: { ...config.film, maxSeconds: null } } }, LINE.preview).status).toBe(FAIL);
    expect(lineOf({ ...ctx, config: { ...config, film: { ...config.film, fps: 0 } } }, LINE.preview).status).toBe(FAIL);
    expect(lineOf({ ...ctx, config: { ...config, formats: { ...config.formats, preview: null } } }, LINE.preview).status).toBe(FAIL);
  });
});

describe('freeze logged', () => {
  const freeze = (options) => lineOf(repo(options), LINE.freeze);

  it('waits where no row of the Session log begins with the fixed words', () => {
    const got = freeze();
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(WORDS.freeze);
    expect(got.evidence).toContain('40 letters');
  });

  it('is not met on a row that names a commit of the store, the head or an ancestor of it, by its whole id, while no preview record is kept', () => {
    const ctx = repo({ more: logOf(freezeRow()) });
    const got = lineOf(ctx, LINE.freeze);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(MADE_ON);
    expect(got.evidence).toContain(WHEN);
    expect(got.evidence).toContain('no kept record of the whole-film preview is found to hold the id against');
    expect(ctx.asked).toContain(`git cat-file -e ${MADE_ON}^{commit}`);
    expect(ctx.asked).toContain(`git merge-base --is-ancestor ${MADE_ON} HEAD`);
  });

  it('fails on an id that is not whole: 39 letters, 41 letters, a short id, a letter that is none of an id', () => {
    for (const id of [MADE_ON.slice(1), `${MADE_ON}c`, MADE_ON.slice(0, 9), `${MADE_ON.slice(1)}g`, MADE_ON.toUpperCase()]) {
      const got = freeze({ more: logOf(freezeRow(id)), commits: [id, MADE_ON], behind: [id, MADE_ON] });
      expect(got.status, id).toBe(FAIL);
      expect(got.evidence, id).toContain('whole id of 40 letters');
    }
  });

  it('fails where the store holds no commit of that id, where it is no ancestor of the head, and where git does not answer', () => {
    const gone = freeze({ more: logOf(freezeRow(OTHER)) });
    expect(gone.status).toBe(FAIL);
    expect(gone.evidence).toContain('holds no commit of that id');
    const aside = freeze({ more: logOf(freezeRow(OTHER)), commits: [OTHER] });
    expect(aside.status).toBe(FAIL);
    expect(aside.evidence).toContain('neither the head nor an ancestor of it');
    expect(freeze({ more: logOf(freezeRow()), mergeBase: 128 }).status).toBe(FAIL);
  });

  it('holds the id to the commit the kept record of the whole-film preview names: the kit freezes on the commit the preview was cut from', () => {
    const same = freeze({ more: { ...logOf(freezeRow()), ...keptFilm() } });
    expect(same.status).toBe(PASS);
    expect(same.evidence).toContain('the commit a kept record of the whole-film preview names');
    const other = freeze({ more: { ...logOf(freezeRow()), ...keptFilm(filmRecord({ commit: OTHER })) } });
    expect(other.status).toBe(FAIL);
    expect(other.evidence).toContain('the kit freezes on the commit the preview was cut from');
    // One of two kept previews names it: the freeze stands on that one.
    expect(freeze({ more: { ...logOf(freezeRow()), ...keptFilm(filmRecord({ commit: OTHER })), ...keptFilm(filmRecord(), { name: 'film-2.json' }) } }).status).toBe(PASS);
  });

  it('counts the last row: the kit logs the freeze again on a new commit', () => {
    const both = { commits: [MADE_ON, OTHER], behind: [MADE_ON] };
    expect(freeze({ ...both, more: logOf(freezeRow(OTHER), freezeRow(MADE_ON)) }).status).toBe(NOT_THERE);
    expect(freeze({ ...both, more: logOf(freezeRow(MADE_ON), freezeRow(OTHER)) }).status).toBe(FAIL);
  });
});

// The lead's ruling of Dec 14, 2026, 10:39 PM MT, point 4. The kit freezes "on the commit the whole-film preview was cut
// from". The line holds the logged id against the commit the film tool's kept record of the preview names; where no
// such record is found it has nothing to hold the id against, so it is not met by a tool and says what is missing. It
// never passes on the row's word and git's alone. Every row below was red before the mend (the line passed), but the
// first two of the last case, which hold that a fault still reads as a fault.
describe('freeze logged, where no kept record of the whole-film preview is found: never a pass', () => {
  const freeze = (options) => lineOf(repo(options), LINE.freeze);
  const MISSING = 'no kept record of the whole-film preview is found to hold the id against';
  // The path of tier preview, in letters. Since the mend of the reader's path (the lead's word of Dec 15, 2026, 1:05 AM
  // MT) it is the path the gate asks for, the same letters as FROM; before it, it was a path the gate passed by.
  const WITH_TIER = `${config.tools.film.folder}/preview/film.json`;
  /** A kept record of the film tool at the final film's size: no preview. */
  const atFinalSize = () => keptFilm(filmRecord({ width: config.formats.film.width, height: config.formats.film.height }));

  it('is not met by a tool on a good row where nothing of the film tool is kept, and says what is missing', () => {
    const ctx = repo({ more: logOf(freezeRow()) });
    const got = lineOf(ctx, LINE.freeze);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(MISSING);
    expect(got.evidence).toContain(`waits for the film tool's own record of the whole-film preview (${FROM})`);
    expect(got.evidence).toContain('npm run keep');
    expect(got.evidence).toContain('none is kept there');
    // What the row does hold is still said, and git was still asked: the row is read before the record is missed.
    expect(got.evidence).toContain(MADE_ON);
    expect(got.evidence).toContain(WHEN);
    expect(got.evidence).toContain('the kit freezes on the commit the whole-film preview was cut from');
    expect(ctx.asked).toContain(`git cat-file -e ${MADE_ON}^{commit}`);
    expect(ctx.asked).toContain(`git merge-base --is-ancestor ${MADE_ON} HEAD`);
  });

  it('is not met where records of the film tool are kept and none is at the preview\'s size', () => {
    const got = freeze({ more: { ...logOf(freezeRow()), ...atFinalSize() } });
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(MISSING);
    expect(got.evidence).toContain(`none at the preview's size (${size.width} by ${size.height})`);
  });

  it('is not met where the preview\'s record lies under out/keep and git does not hold it', () => {
    const made = keptFilm();
    const got = freeze({ more: { ...logOf(freezeRow()), ...made }, uncommitted: Object.keys(made) });
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(MISSING);
  });

  it('does not pass where the one kept record names another commit than the row, whether it is kept from the tier\'s path or from another path', () => {
    // The corner the ruling shuts. The film tool writes its record into the folder of its tier. Until the mend of the
    // reader's path (the lead's word of Dec 15, 2026, 1:05 AM MT) the reader asked for another path and passed that
    // record by; since the mend it reads the record, finds another commit than the freeze, and fails. The record names
    // another commit than the freeze: a pass here would be a pass where a fail is due. Held as no pass alone, so the
    // row stood through the mend. That a record kept from a path the reader does not ask for is passed by is held by
    // the second path of the loop, and for the path of before the mend by its own case at the end of this file.
    for (const from of [WITH_TIER, 'out/work/other/film.json']) {
      const got = freeze({ more: { ...logOf(freezeRow()), ...keptFilm(filmRecord({ commit: OTHER }), { from }) } });
      expect(got.status, from).not.toBe(PASS);
    }
  });

  it('passes on no made repo that holds no kept preview record, whatever the rows of the freeze and the commits of the store', () => {
    const made = keptFilm();
    const noPreview = {
      'nothing kept': {},
      'kept from another path': { more: keptFilm(filmRecord(), { from: 'out/work/other/film.json' }) },
      'kept at the final size': { more: atFinalSize() },
      'kept and not committed': { more: made, uncommitted: Object.keys(made) },
      'a kept file that is no record of the keep tool': { more: { [`${keepFolder}/film.json`]: filmRecord(), [`${keepFolder}/film.json.record.json`]: JSON.stringify({ tool: 'other', kept: `${keepFolder}/film.json`, from: FROM }) } },
    };
    const rows = [[], [freezeRow()], [freezeRow(OTHER)], [freezeRow(OTHER), freezeRow()], [freezeRow(), freezeRow(OTHER)], [freezeRow(MADE_ON.slice(0, 12))]];
    const stores = [{}, { commits: [MADE_ON, OTHER] }, { commits: [MADE_ON, OTHER], behind: [MADE_ON, OTHER] }, { commits: [] }, { mergeBase: 128 }];
    const seen = { [PASS]: 0, [FAIL]: 0, [NOT_THERE]: 0 };
    let missed = 0;
    for (const [what, keep] of Object.entries(noPreview)) for (const log of rows) for (const store of stores) {
      const got = freeze({ ...store, ...keep, more: { ...logOf(...log), ...(keep.more ?? {}) } });
      expect(got.status, `${what}; ${log.length} row(s); ${JSON.stringify(store)}`).not.toBe(PASS);
      seen[got.status] += 1;
      if (got.evidence.includes(MISSING)) { missed += 1; expect(got.status).toBe(NOT_THERE); }
    }
    expect(seen[PASS]).toBe(0);
    expect(seen[FAIL] + seen[NOT_THERE]).toBe(Object.keys(noPreview).length * rows.length * stores.length);
    // The scan is no empty one: rows that every other hold of the line takes are among them, and each says what is missing.
    expect(missed).toBeGreaterThanOrEqual(Object.keys(noPreview).length * 3);
  });

  it('leaves the gate of the phase not met where everything else of the record is there', () => {
    const whole = wholeRecord();
    const without = Object.fromEntries(Object.entries(whole.more).filter(([file]) => !file.endsWith('film.json') && !file.endsWith('film.json.record.json')));
    expect(Object.keys(without).length).toBe(Object.keys(whole.more).length - 2);
    const got = lineOf(repo({ ...whole, more: without }), LINE.freeze);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain(MISSING);
    expect(runGate(repo({ ...whole, more: without }), 6).pass).toBe(false);
    // With the record kept the line is met again: the same repo, the two files back.
    expect(lineOf(repo(whole), LINE.freeze).status).toBe(PASS);
  });

  it('still fails where a fault shows, and still passes where a kept preview record names the id', () => {
    // A fault is said as a fault and does not turn into waiting: an id the store does not hold, and git not answering.
    expect(freeze({ more: logOf(freezeRow(OTHER)) })).toMatchObject({ status: FAIL });
    expect(freeze({ more: logOf(freezeRow()), lsTree: 128 })).toMatchObject({ status: FAIL, evidence: expect.stringContaining('git ls-tree did not run') });
    const met = freeze({ more: { ...logOf(freezeRow()), ...keptFilm() } });
    expect(met.status).toBe(PASS);
    expect(met.evidence).toContain('the commit a kept record of the whole-film preview names');
    expect(met.evidence).not.toContain('no kept record');
    expect(met.evidence).not.toContain('no record of the whole-film preview');
    // The last row counts, with the record there: the pass that the case of the last row held without one.
    const both = { commits: [MADE_ON, OTHER], behind: [MADE_ON] };
    expect(freeze({ ...both, more: { ...logOf(freezeRow(OTHER), freezeRow(MADE_ON)), ...keptFilm() } }).status).toBe(PASS);
    expect(freeze({ ...both, more: { ...logOf(freezeRow(MADE_ON), freezeRow(OTHER)), ...keptFilm() } }).status).toBe(FAIL);
  });
});

describe('the REVIEW block of stop 3 delivered, naming the frozen commit', () => {
  const review = (options) => lineOf(repo(options), LINE.review);

  it('waits for the row of the Session log, as Phase 3 waits for that of stop 1', () => {
    const got = review({ more: logOf(freezeRow()) });
    expect(got.status).toBe(NOT_THERE);
    for (const word of WORDS.review) expect(got.evidence).toContain(`"${word}"`);
    expect(review({ more: { [PROGRESS]: progressOf({ open: [reviewRow()], log: [freezeRow()] }) } }).status).toBe(NOT_THERE);
    // The row of another stop is not the row of stop 3.
    expect(review({ more: logOf(freezeRow(), reviewRow().replace('stop 3', 'stop 1')) }).status).toBe(NOT_THERE);
  });

  it('passes where the row holds the same whole id as the row of the freeze', () => {
    const got = review({ more: logOf(freezeRow(), reviewRow()) });
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(MADE_ON);
  });

  it('fails where the row names another commit, a short id or none, and waits where no freeze is logged to hold it against', () => {
    const other = review({ more: logOf(freezeRow(), reviewRow(OTHER)) });
    expect(other.status).toBe(FAIL);
    expect(other.evidence).toContain(MADE_ON);
    expect(review({ more: logOf(freezeRow(), reviewRow(MADE_ON.slice(0, 9))) }).status).toBe(FAIL);
    expect(review({ more: logOf(freezeRow(), reviewRow('of that hour')) }).status).toBe(FAIL);
    const none = review({ more: logOf(reviewRow()) });
    expect(none.status).toBe(NOT_THERE);
    expect(none.evidence).toContain(WORDS.freeze);
    expect(review({ more: logOf(freezeRow(MADE_ON.slice(0, 9)), reviewRow()) }).status).toBe(FAIL);
  });

  it('counts the last row of each: a freeze logged again asks for the stop delivered again', () => {
    expect(review({ more: logOf(freezeRow(), reviewRow(), freezeRow(OTHER)) }).status).toBe(FAIL);
    expect(review({ more: logOf(freezeRow(), reviewRow(), freezeRow(OTHER), reviewRow(OTHER)) }).status).toBe(PASS);
  });

  it('fails where review.stops holds no stop 3 of Phase 6', () => {
    const ctx = repo({ more: logOf(freezeRow(), reviewRow()) });
    const stops = config.review.stops.map((s) => (s.id === 3 ? { ...s, phase: 5 } : s));
    expect(lineOf({ ...ctx, config: { ...config, review: { ...config.review, stops } } }, LINE.review).status).toBe(FAIL);
    expect(lineOf({ ...ctx, config: { ...config, review: { ...config.review, stops: stops.filter((s) => s.id !== 3) } } }, LINE.review).status).toBe(FAIL);
  });
});

describe('the world opens from the deployed address signed out', () => {
  const still = { [STILL]: 'the bytes of a still, which no test opens' };
  const opened = (row, { sums = { [STILL]: STILL_SUM }, files = still, status = STATUS } = {}) => lineOf(repo({ more: { [PROGRESS]: progressOf({ status, log: row ? [row] : [] }), ...files }, sums }), LINE.signedOut);

  it('reads not there with no row, and names what is needed: a signed-out browser and its still', () => {
    const got = opened(null);
    expect(got.status).toBe(NOT_THERE);
    expect(got.evidence).toContain('a fresh browser that is signed out');
    expect(got.evidence).toContain('the still kept of it');
    expect(got.evidence).toContain('no tool of this tree opens it so');
    expect(got.evidence).toContain(WORDS.signedOut);
  });

  it('passes where the row names the record\'s own live address and a file lies at the still\'s path with the sum the row gives', () => {
    const got = opened(openedRow());
    expect(got.status).toBe(PASS);
    expect(got.evidence).toContain(LIVE);
    expect(got.evidence).toContain(STILL);
    expect(got.evidence).toContain(WHEN);
    expect(got.evidence).toContain('The tool opened neither the address nor the picture');
  });

  it('fails where the address is not the live address of the record, and waits where the record names none', () => {
    const other = opened(openedRow({ address: `${LIVE}-2` }));
    expect(other.status).toBe(FAIL);
    expect(other.evidence).toContain('the live address of the record is');
    expect(opened(openedRow({ address: 'the live address' })).status).toBe(FAIL);
    expect(opened(openedRow(), { status: ['- Live address: none.'] }).status).toBe(NOT_THERE);
    expect(opened(openedRow(), { status: [] }).status).toBe(NOT_THERE);
  });

  it('reads a still that is not on the machine in its own words, apart from a sum that is unlike', () => {
    const gone = opened(openedRow(), { files: {}, sums: {} });
    expect(gone.status).toBe(NOT_THERE);
    expect(gone.evidence).toContain('the still is not on this machine');
    const unlike = opened(openedRow(), { sums: { [STILL]: sumOf(21) } });
    expect(unlike.status).toBe(FAIL);
    expect(unlike.evidence).toContain('has another sha256 than the row gives');
    expect(unlike.evidence).not.toContain('not on this machine');
  });

  it('fails on a row that does not name the still by its path and a whole sum, or names a path outside the tree', () => {
    for (const how of [`still \`${STILL}\``, `still \`${STILL}\` sha256 \`${STILL_SUM.slice(1)}\``, `still \`${STILL}\` sha256 \`${STILL_SUM}a\``, `sha256 \`${STILL_SUM}\``, 'the still is kept']) expect(opened(openedRow({ still: how })).status, how).toBe(FAIL);
    for (const path of ['/tmp/still.png', '../still.png', 'out/keep/../../still.png']) {
      const got = lineOf(repo({ more: { [PROGRESS]: progressOf({ log: [openedRow({ still: `still \`${path}\` sha256 \`${STILL_SUM}\`` })] }) }, sums: { [path]: STILL_SUM } }), LINE.signedOut);
      expect(got.status, path).toBe(FAIL);
      expect(got.evidence, path).toContain('does not lie in this tree');
    }
  });

  it('opens no picture: of the still it asks the sum alone', () => {
    const ctx = repo({ more: { ...logOf(openedRow()), ...still }, sums: { [STILL]: STILL_SUM } });
    const read = []; const bytes = [];
    const watched = { ...ctx, read: (p) => { read.push(p); return ctx.read(p); }, bytes: (p) => { bytes.push(p); return null; } };
    expect(lineOf(watched, LINE.signedOut).status).toBe(PASS);
    expect(read).not.toContain(STILL);
    expect(bytes).not.toContain(STILL);
  });
});

// The lead's ruling on the films (ONE PLACE FOR THE PATHS) and the lead's word of Dec 15, 2026, 1:05 AM MT. The gate
// takes the path of the preview's record from the film side's own function (tools/lib/film-paths.mjs) and types it
// nowhere: `tools.film.folder`, then the tier, then the name. The tier preview alone counts as the whole-film preview.
// FROM and FILM_AT above hold the path in letters; the first case holds that the function gives those very letters.
// No case here ends in a pass: each tree is one where a pass would be a pass that is not due.
describe('the path of the whole-film preview\'s record is the film side\'s own, for tier preview alone', () => {
  const FOLDER = config.tools.film.folder;
  const BEFORE = `${FOLDER}/film.json`;
  const OVER = () => filmRecord({ frames: maxSeconds * fps + 1 });
  const freeze = (options) => lineOf(repo(options), LINE.freeze);
  const MISSING = 'no kept record of the whole-film preview is found to hold the id against';
  const withFolder = (ctx, folder) => ({ ...ctx, config: { ...config, tools: { ...config.tools, film: { ...config.tools.film, folder } } } });

  it('asks for the record where the film side\'s function lays it for tier preview, and reads the record kept from there', () => {
    expect(Object.keys(config.tiers)).toContain('preview');
    expect(filmRecordPath(FOLDER, 'preview')).toBe(FROM);
    expect(filmFilePath(FOLDER, 'preview')).toBe(FILM_AT);
    // With nothing kept, the line names the path it waits for: the function's own answer.
    const waits = preview();
    expect(waits.status).toBe(NOT_THERE);
    expect(waits.evidence).toContain(`waits for the film tool's own record of the whole-film preview (${filmRecordPath(FOLDER, 'preview')})`);
    // A record kept from the function's own answer is read: one frame over the limit, it fails the line.
    const read = preview({ more: keptFilm(OVER(), { from: filmRecordPath(FOLDER, 'preview') }) });
    expect(read.status).toBe(FAIL);
    expect(read.evidence).toContain(`over film.maxSeconds (${maxSeconds})`);
  });

  it('passes by a record kept from the path of before the mend, straight under the folder: not there, on both lines', () => {
    expect(BEFORE).not.toBe(FROM);
    // A whole record, kept from the old path: not read, so no pass.
    const whole = preview({ more: keptFilm(filmRecord(), { from: BEFORE }) });
    expect(whole.status).toBe(NOT_THERE);
    expect(whole.evidence).toContain('none is kept there');
    expect(whole.evidence).toContain(`(${FROM})`);
    // A record with a fault, kept from the old path: not read, so no fail either. It is passed by.
    expect(preview({ more: keptFilm(OVER(), { from: BEFORE }) }).status).toBe(NOT_THERE);
    // The freeze has nothing to hold its id against.
    const frozen = freeze({ more: { ...logOf(freezeRow()), ...keptFilm(filmRecord(), { from: BEFORE }) } });
    expect(frozen.status).toBe(NOT_THERE);
    expect(frozen.evidence).toContain(MISSING);
    // And the gate of the phase is not met on a record that is whole but for where its film record was kept from.
    const record = wholeRecord();
    const moved = { ...record, more: { ...record.more, ...keptFilm(filmRecord(), { from: BEFORE }) } };
    expect(lineOf(repo(moved), LINE.preview).status).toBe(NOT_THERE);
    expect(runGate(repo(moved), 6).pass).toBe(false);
  });

  it('passes by a record of another tier: the rough tier is drawn at the preview\'s size, and is no whole-film preview', () => {
    for (const tier of ['rough', 'film']) {
      expect(Object.keys(config.tiers), tier).toContain(tier);
      const from = filmRecordPath(FOLDER, tier);
      expect(from, tier).not.toBe(FROM);
      // The record is at the preview's size and whole: only where it was kept from tells it apart.
      const whole = preview({ more: keptFilm(filmRecord(), { from }) });
      expect(whole.status, tier).toBe(NOT_THERE);
      expect(whole.evidence, tier).toContain('none is kept there');
      expect(preview({ more: keptFilm(OVER(), { from }) }).status, tier).toBe(NOT_THERE);
      const frozen = freeze({ more: { ...logOf(freezeRow()), ...keptFilm(filmRecord(), { from }) } });
      expect(frozen.status, tier).toBe(NOT_THERE);
      expect(frozen.evidence, tier).toContain(MISSING);
    }
  });

  it('fails in words where tools.film.folder is blank: no path is made of a folder that is not named', () => {
    for (const folder of ['', '   ']) {
      // A whole record lies kept from each path a plain join of the blank folder could give: none of them is read.
      const more = { ...logOf(freezeRow()), ...keptFilm(filmRecord(), { from: `${folder}/preview/film.json` }), ...keptFilm(filmRecord(), { name: 'film-2.json', from: `${folder}/film.json` }) };
      for (const line of [LINE.preview, LINE.freeze]) {
        const got = lineOf(withFolder(repo({ more }), folder), line);
        expect(got.status, JSON.stringify(folder)).toBe(FAIL);
        expect(got.evidence, JSON.stringify(folder)).toContain('tools.film.folder is not named');
        // The config is at fault and no check broke: the line says the fault as its own, not through the gate's net.
        expect(got.evidence, JSON.stringify(folder)).not.toContain('the check itself broke');
      }
      expect(runGate(withFolder(repo({ ...wholeRecord(), more: { ...wholeRecord().more, ...more } }), folder), 6).pass).toBe(false);
    }
  });

  it('gives the same path for a folder written with a closing stroke', () => {
    for (const folder of [`${FOLDER}/`, `${FOLDER}//`]) {
      expect(filmRecordPath(folder, 'preview'), folder).toBe(FROM);
      const waits = lineOf(withFolder(repo(), folder), LINE.preview);
      expect(waits.status, folder).toBe(NOT_THERE);
      expect(waits.evidence, folder).toContain(`whole-film preview (${FROM}),`);
      // The record kept from the path without the stroke is the one read: one frame over, it fails the line.
      const read = lineOf(withFolder(repo({ more: keptFilm(OVER()) }), folder), LINE.preview);
      expect(read.status, folder).toBe(FAIL);
      expect(read.evidence, folder).toContain(`over film.maxSeconds (${maxSeconds})`);
      // A record kept from the path with the stroke left in is passed by.
      expect(lineOf(withFolder(repo({ more: keptFilm(filmRecord(), { from: `${folder}/preview/film.json` }) }), folder), LINE.preview).status, folder).toBe(NOT_THERE);
    }
  });

  it('counts no kept pair that lies in the tier\'s own folder, its kept file at the very path asked for: only what lies under out/keep is kept', () => {
    // The corner the case of the bare record under out/work held before the path moved to the tier's folder (the lead's
    // word of Dec 15, 2026, 1:17 AM MT): the record of the keep tool lies beside the film tool's own record, in the
    // folder the film tool writes to, and names that very file as kept and as kept from. Git holds both.
    const TIER_FOLDER = `${FOLDER}/preview`;
    const pair = (text) => keptFilm(text, { folder: TIER_FOLDER });
    expect(Object.keys(pair(filmRecord()))).toEqual([FROM, `${FROM}.record.json`]);
    expect(JSON.parse(pair(filmRecord())[`${FROM}.record.json`])).toMatchObject({ tool: 'keep', kept: FROM, from: FROM });
    // A whole record there is not read: no pass. One with a fault is not read either: no fail.
    const whole = preview({ more: pair(filmRecord()) });
    expect(whole.status).toBe(NOT_THERE);
    expect(whole.evidence).toContain('none is kept there');
    expect(whole.evidence).toContain(`kept under ${KEPT_RECORDS}/`);
    expect(preview({ more: pair(OVER()) }).status).toBe(NOT_THERE);
    // The freeze has nothing to hold its id against, though the record there names the very commit of the row.
    const frozen = freeze({ more: { ...logOf(freezeRow()), ...pair(filmRecord()) } });
    expect(frozen.status).toBe(NOT_THERE);
    expect(frozen.evidence).toContain(MISSING);
    // And the gate of the phase is not met where the record is whole but for that: the pair lies there and not under out/keep.
    const record = wholeRecord();
    const without = Object.fromEntries(Object.entries(record.more).filter(([file]) => !file.endsWith('film.json') && !file.endsWith('film.json.record.json')));
    expect(Object.keys(without).length).toBe(Object.keys(record.more).length - 2);
    const moved = { ...record, more: { ...without, ...pair(filmRecord()) } };
    expect(lineOf(repo(moved), LINE.preview).status).toBe(NOT_THERE);
    expect(lineOf(repo(moved), LINE.freeze).status).toBe(NOT_THERE);
    expect(runGate(repo(moved), 6).pass).toBe(false);
  });

  it('fails in words on a half pair: the record of the keep tool lies under out/keep, and the file it names as kept lies outside it', () => {
    // The lead's word of Dec 15, 2026, 1:29 AM MT. The record of the keep tool lies under out/keep and git holds it; it
    // was kept from the path asked for; but the file it names as kept is the bare record in the tier's own folder, which
    // git holds too, with the very sum the record gives. Nothing under out/work is a record: the line fails and says so.
    const text = filmRecord();
    const record = `${keepFolder}/film.json.record.json`;
    const half = { [FROM]: text, [record]: JSON.stringify({ tool: 'keep', kept: FROM, from: FROM, sha256: `sha-of:${text}`, bytes: text.length }) };
    // The tree is that corner: two files, the record under out/keep, the kept file outside it, the sum the tree's own.
    expect(Object.keys(half)).toEqual([FROM, record]);
    expect(record.startsWith(`${KEPT_RECORDS}/`)).toBe(true);
    expect(FROM.startsWith(`${KEPT_RECORDS}/`)).toBe(false);
    expect(repo({ more: half }).sha256(FROM)).toBe(JSON.parse(half[record]).sha256);
    const words = `${record} names ${FROM}, which git does not hold under ${KEPT_RECORDS}/`;
    const got = preview({ more: half });
    expect(got.status).toBe(FAIL);
    expect(got.evidence).toContain(words);
    // The freeze line reads the same kept records: the same fault, though the bare record names the very commit of the row.
    const frozen = freeze({ more: { ...logOf(freezeRow()), ...half } });
    expect(frozen.status).toBe(FAIL);
    expect(frozen.evidence).toContain(words);
    // And the gate of the phase is not met where the record is whole but for that.
    const whole = wholeRecord();
    const without = Object.fromEntries(Object.entries(whole.more).filter(([file]) => !file.endsWith('film.json') && !file.endsWith('film.json.record.json')));
    expect(Object.keys(without).length).toBe(Object.keys(whole.more).length - 2);
    const moved = { ...whole, more: { ...without, ...half } };
    expect(lineOf(repo(moved), LINE.preview).status).toBe(FAIL);
    expect(runGate(repo(moved), 6).pass).toBe(false);
  });
});
