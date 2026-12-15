// The numbers the gate's lines of phases 0 to 6 hold, each held by three made-up trees: one just on the
// side of the number where the line is not met, one at the number, and one just on the other side (the
// lead's GC-3, point 4, Dec 14, 2026). Where a number has two sides (a length that must equal another),
// the three trees are just under, at and just over.
//
// Why. The existing gate tests ask each line far from its number: a take of 11.5 min beside a least of
// 10, a take of 7 min. A check loosened by 0.01 min, or one that read "over" where the kit says "at
// least", stayed green under them. Here the trees stand within 0.005 of the number (or one whole step,
// where the number is a count), so such a change turns one of the three red.
//
// How. No tree is built anew: the existing gate tests build made-up trees and ask the gate of them. This
// file runs those test files again, unchanged, writes down each tree as the gate was asked of it, takes
// for each number a tree whose line reads as SITES names, and changes the one thing the number is held
// against: a row of the record, a number of the config, the size of a file, a field of a kept report.
// The gate that is asked is the real one.
//
// Some sites are not a matter of the line's status alone, and their trees hold the words too:
//  - the rough cut over film.bodySeconds: a rough cut over that number is also not of the cut list, which
//    cannot run over it, so the line fails either way; the trees hold which of the two it says;
//  - logList.apartSeconds over 0: a list whose number is 0 or less also breaks the row of starts 0.1 s
//    apart; the trees hold that the number itself is named;
//  - the cut list's "at most" has an allowance of a billionth of a second for the sums of floats (EPS of
//    tools/lib/cut-core.mjs). No tree here says that a body over the number by that much is met: the trees
//    stand 0.005 s to each side, and at the number;
//    ONE CHANGE IS LEFT UNHELD HERE, AND BY NO TEST OF THE TREE: in tools/lib/cut-core.mjs the body's length
//    is held as "over film.bodySeconds plus the allowance"; turned into "at or over film.bodySeconds plus the
//    allowance" it stays green. The two differ only for a body that is over the number by the allowance to
//    the last bit, and a tree at that place would have to say that such a body is met, which is not a thing
//    a test of this file may say. The allowance stays as it is (the lead's ruling GC-5, point 1, of Dec 14,
//    2026): it guards a sum of decimals against the noise of floating numbers, and a film's length moves in
//    whole frames, so nothing that is truly too long passes by it;
//  - the inner bounds of a check (the count of letters of a "could not" on the Wake-up line, a tick from
//    0, a cause of danger.causes, the rows of elevenlabs.order, a cue of one file, a least play over 0)
//    are no number of the kit's gate lines; they are bounds the checks set themselves, held here as they
//    stand so that they do not move unseen.
import { describe, it, expect, vi } from 'vitest';
import { cuesText } from '../../tools/lib/cut-core.mjs';

/** The test files whose made-up trees are taken, in this order. */
const FILES = ['gate.test.mjs', 'gate-phase1.test.mjs', 'gate-phase2.test.mjs', 'gate-phase3.test.mjs', 'gate-phase4.test.mjs', 'gate-phase5.test.mjs', 'gate-phase6.test.mjs'];

const seen = vi.hoisted(() => ({ file: null, asks: [] }));

vi.mock('../../tools/lib/gate-core.mjs', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    runGate(ctx, phase) {
      const result = real.runGate(ctx, phase);
      seen.asks.push({ file: seen.file, ctx, phase: Number(phase), result });
      return result;
    },
  };
});

const { runGate, readCutFor } = await vi.importActual('../../tools/lib/gate-core.mjs');

for (const file of FILES) {
  describe(`the made-up trees of ${file}`, async () => {
    it('begins', () => { seen.file = file; });
    await import(`./${file}`);
  });
}

// ---- how a tree is taken and changed ----

/** The first tree asked of `phase` whose line (by `line`) reads as `as` wants. */
function treeOf(phase, line, as) {
  const ask = seen.asks.find((a) => a.phase === phase && a.result.results.some((r) => line.test(r.line) && as(r, a.ctx)));
  if (!ask) throw new Error(`no made-up tree of phase ${phase} has the line ${line} as wanted`);
  return ask.ctx;
}
const answerOf = (ctx, phase, line) => runGate(ctx, phase).results.find((r) => line.test(r.line));
const passes = (r) => r.status === 'pass';
/** The tree with one file reading otherwise. */
const withFile = (ctx, path, change) => { const text = change(ctx.read(path)); return { ...ctx, read: (p) => (p === path ? text : ctx.read(p)) }; };
/** The tree with its config changed (a copy: the tree it came from keeps its own). */
const withConfig = (ctx, change) => { const config = structuredClone(ctx.config); change(config); return { ...ctx, config }; };
/** The tree with one row of a file put for another: the row is found by `find`, which must match once. */
function withRow(ctx, path, find, put) {
  return withFile(ctx, path, (text) => {
    const rows = String(text).split('\n');
    const at = rows.map((r, i) => (find.test(r) ? i : -1)).filter((i) => i >= 0);
    if (at.length !== 1) throw new Error(`${path}: ${at.length} rows match ${find}, and one is changed`);
    rows[at[0]] = typeof put === 'function' ? put(rows[at[0]]) : put;
    return rows.join('\n');
  });
}
const RECORD = 'kit/PROGRESS.md';
const json = (ctx, path) => JSON.parse(ctx.read(path));
const withJson = (ctx, path, change) => withFile(ctx, path, (text) => { const got = JSON.parse(text); change(got); return JSON.stringify(got, null, 2); });
const trackedOf = (ctx) => String(ctx.run('git', ['ls-files', '-z']).out).split('\0').filter(Boolean);
/** Every kept file of the tree that is JSON and holds `key` at its top. */
const keptWith = (ctx, key) => trackedOf(ctx).filter((f) => f.startsWith('out/keep/') && f.endsWith('.json')).filter((f) => { try { return json(ctx, f)[key] !== undefined; } catch { return false; } }).sort();

/**
 * The sites. Each: the phase, the line, which made-up tree is taken (`from`), and three trees, each with
 * the status the line must read and, where it matters, words its evidence must hold (`says`) or must not
 * hold (`saysNot`). A tree is made by `make(ctx)` from the tree taken.
 */
const SITES = [];
const site = (name, phase, line, from, trees) => SITES.push({ name, phase, line, from, trees });

// ---- Phase 0 ----

site('Phase 0: no tracked file over repo.maxFileMb', 0, /no tracked file over `repo\.maxFileMb`/, passes, (() => {
  const sized = (ctx, more) => { const [first] = trackedOf(ctx); const limit = ctx.config.repo.maxFileMb * 1024 * 1024; return { ...ctx, size: (f) => (f === first ? limit + more : ctx.size(f)) }; };
  return [
    { name: 'a file one byte under the number', make: (ctx) => sized(ctx, -1), status: 'pass' },
    { name: 'a file at the number', make: (ctx) => sized(ctx, 0), status: 'pass' },
    { name: 'a file one byte over the number', make: (ctx) => sized(ctx, 1), status: 'fail', says: /over repo\.maxFileMb/ },
  ];
})());

site('Phase 0, a bound of the check: a Wake-up line that could not be set says why in over 30 letters', 0, /the wake-up set/, passes, (() => {
  const why = (ctx, letters) => { /* 29 letters, so the row never ends in a space, which the reader would cut. */ const words = 'could not be set, the reason '; return withRow(ctx, RECORD, /^- Wake-up:/, `- Wake-up: ${words}${'x'.repeat(letters - words.length)}`); };
  return [
    { name: '30 letters', make: (ctx) => why(ctx, 30), status: 'fail', says: /neither set nor why/ },
    { name: '31 letters', make: (ctx) => why(ctx, 31), status: 'pass' },
    { name: '32 letters', make: (ctx) => why(ctx, 32), status: 'pass' },
  ];
})());

// ---- Phase 1 ----

site('Phase 1: the cut list adds up to at most film.bodySeconds', 1, /the cut list adds up to at most `film\.bodySeconds`/, passes, (() => {
  // The body of the made-up cut list is whole bars; the number moves to it. film.timing must add up to film.bodySeconds,
  // so the part of the timing with the most room gives or takes the difference.
  // cut/CUES.md tells the number too, so it is written again by its own writer for the moved number, where the list stands.
  const most = (ctx, seconds) => {
    const moved = withConfig(ctx, (config) => {
      const diff = seconds - config.film.bodySeconds;
      config.film.bodySeconds = seconds;
      config.film.maxSeconds += diff;
      BODY.move(config, diff);
    });
    const { checked } = readCutFor(moved).got;
    return checked ? withFile(moved, 'cut/CUES.md', () => cuesText(checked, moved.config)) : moved;
  };
  return [
    { name: 'a number 0.005 s under the body', make: (ctx) => most(ctx, BODY.of(ctx) - 0.005), status: 'fail', says: /over film\.bodySeconds/ },
    { name: 'a number at the body', make: (ctx) => most(ctx, BODY.of(ctx)), status: 'pass' },
    { name: 'a number 0.005 s over the body', make: (ctx) => most(ctx, BODY.of(ctx) + 0.005), status: 'pass' },
  ];
})());

site('Phase 1: the rough cut is at most film.bodySeconds and a frame long', 1, /the rough cut is attached to a delivered status/, passes, (() => {
  // A frame of 1/32 s is whole in a float, so "at the number" is at it and not beside it.
  const long = (ctx, more) => roughCut(ctx, ctx.config.film.bodySeconds + more);
  return [
    { name: 'a rough cut 0.005 s under the number and a frame', make: (ctx) => long(ctx, 1 / 32 - 0.005), status: 'fail', saysNot: /over film\.bodySeconds/ },
    { name: 'a rough cut at the number and a frame', make: (ctx) => long(ctx, 1 / 32), status: 'fail', saysNot: /over film\.bodySeconds/ },
    { name: 'a rough cut 0.005 s over the number and a frame', make: (ctx) => long(ctx, 1 / 32 + 0.005), status: 'fail', says: /over film\.bodySeconds/ },
  ];
})());

site('Phase 1: the rough cut is within a frame of the cut list', 1, /the rough cut is attached to a delivered status/, passes, (() => {
  const off = (ctx, more) => roughCut(ctx, BODY.of(ctx) + more);
  return [
    { name: 'a rough cut 0.005 s over a frame under the list', make: (ctx) => off(ctx, -1 / 32 - 0.005), status: 'fail', says: /not of this list/ },
    { name: 'a rough cut a frame under the list', make: (ctx) => off(ctx, -1 / 32), status: 'pass' },
    { name: 'a rough cut 0.005 s inside a frame under the list', make: (ctx) => off(ctx, -1 / 32 + 0.005), status: 'pass' },
    { name: 'a rough cut 0.005 s inside a frame over the list', make: (ctx) => off(ctx, 1 / 32 - 0.005), status: 'pass' },
    { name: 'a rough cut a frame over the list', make: (ctx) => off(ctx, 1 / 32), status: 'pass' },
    { name: 'a rough cut 0.005 s over a frame over the list', make: (ctx) => off(ctx, 1 / 32 + 0.005), status: 'fail', says: /not of this list/ },
  ];
})());

const ROUGH = { row: /the rough cut, `[^`]+`, attached to the delivered/, seconds: /\d+(?:\.\d+)? seconds/ };
/** The tree with the rough cut logged as `seconds` long, at 32 frames a second, in every row of the record that logs it. */
const roughCut = (ctx, seconds) => withFile(withConfig(ctx, (config) => { config.film.fps = 32; }), RECORD, (text) => String(text).split('\n').map((row) => (ROUGH.row.test(row) ? row.replace(ROUGH.seconds, `${seconds} seconds`) : row)).join('\n'));
const BODY = {
  /** The length of the made-up cut list's body, in seconds, as the line itself tells it. */
  of(ctx) { return Number(answerOf(ctx, 1, /the cut list adds up/).evidence.match(/add up to (\d+(?:\.\d+)?) s of at most/)[1]); },
  /** Moves film.timing by `diff` seconds in all, in its longest part. */
  move(config, diff) {
    const timing = config.film.timing;
    const parts = Array.isArray(timing) ? timing : Object.values(timing);
    const holds = (p) => (typeof p === 'number' ? null : ['seconds', 'length'].find((k) => typeof p?.[k] === 'number'));
    if (Array.isArray(timing) && typeof timing[0] === 'number') { const at = timing.indexOf(Math.max(...timing)); timing[at] += diff; return; }
    if (!Array.isArray(timing) && typeof parts[0] === 'number') { const key = Object.keys(timing).reduce((a, b) => (timing[b] > timing[a] ? b : a)); timing[key] += diff; return; }
    const key = holds(parts[0]);
    const longest = parts.reduce((a, b) => (b[key] > a[key] ? b : a));
    longest[key] += diff;
  },
};

// ---- Phase 2 ----

const FIRST_TAKE = /the length of the performer's first whole take recorded beside `walk\.minPlayMinutes`/;

site('Phase 2: the first whole take against walk.minPlayMinutes', 2, FIRST_TAKE, (r) => passes(r) && !/fallback/.test(r.evidence), (() => {
  const took = (ctx, more) => withRow(ctx, RECORD, /first whole take runs \d+(\.\d+)? min/, (row) => row.replace(/runs \d+(\.\d+)? min/, `runs ${ctx.config.walk.minPlayMinutes + more} min`));
  return [
    { name: 'a take 0.005 min under the number', make: (ctx) => took(ctx, -0.005), status: 'fail', says: /under walk\.minPlayMinutes/ },
    { name: 'a take at the number', make: (ctx) => took(ctx, 0), status: 'pass', says: /not under walk\.minPlayMinutes/ },
    { name: 'a take 0.005 min over the number', make: (ctx) => took(ctx, 0.005), status: 'pass', says: /not under walk\.minPlayMinutes/ },
  ];
})());

site('Phase 2: the take measured again after the fallback against walk.minPlayMinutes', 2, FIRST_TAKE, (r) => passes(r) && /after the fallback of step 6, not under/.test(r.evidence), (() => {
  const again = (ctx, more) => withRow(ctx, RECORD, /fallback.*measured again: \d+(\.\d+)? min/, (row) => row.replace(/measured again: \d+(\.\d+)? min/, `measured again: ${ctx.config.walk.minPlayMinutes + more} min`));
  return [
    { name: 'a take 0.005 min under the number', make: (ctx) => again(ctx, -0.005), status: 'fail', says: /still short after the fallback/ },
    { name: 'a take at the number', make: (ctx) => again(ctx, 0), status: 'pass', says: /after the fallback of step 6, not under/ },
    { name: 'a take 0.005 min over the number', make: (ctx) => again(ctx, 0.005), status: 'pass', says: /after the fallback of step 6, not under/ },
  ];
})());

const WALK_LINE = /`npm run walk` ends in the last state from inputs/;
/** The walk reports of the tree that hold a set-back, and the tree with the first set-back's cause put otherwise. */
const SET_BACK = {
  file(ctx) { return walkReportFiles(ctx).find((f) => { try { const got = json(ctx, f); return Array.isArray(got?.setBacks) && got.setBacks.length > 0 && !got.standIn; } catch { return false; } }); },
  cause(ctx, cause) { return withJson(ctx, SET_BACK.file(ctx), (report) => { report.setBacks[0].cause = cause; }); },
};
const walkReportFiles = (ctx) => ctx.list(ctx.config.tools.gate.phase2.walkReports).filter((f) => f.endsWith('.json')).sort();

site('Phase 2, a bound of the check: a set-back names a cause from 0', 2, WALK_LINE, passes, [
  { name: 'the cause -1', make: (ctx) => SET_BACK.cause(ctx, -1), status: 'fail', says: /names no cause of danger\.causes/ },
  { name: 'the cause 0', make: (ctx) => SET_BACK.cause(ctx, 0), status: 'any', saysNot: /names no cause of danger\.causes/ },
  { name: 'the cause 1', make: (ctx) => SET_BACK.cause(ctx, 1), status: 'any', saysNot: /names no cause of danger\.causes/ },
]);

site('Phase 2, a bound of the check: a set-back names a cause under the count of danger.causes', 2, WALK_LINE, passes, [
  { name: 'the last cause', make: (ctx) => SET_BACK.cause(ctx, ctx.config.danger.causes.length - 1), status: 'any', saysNot: /names no cause of danger\.causes/ },
  { name: 'the count of causes', make: (ctx) => SET_BACK.cause(ctx, ctx.config.danger.causes.length), status: 'fail', says: /names no cause of danger\.causes/ },
  { name: 'one over the count of causes', make: (ctx) => SET_BACK.cause(ctx, ctx.config.danger.causes.length + 1), status: 'fail', says: /names no cause of danger\.causes/ },
]);

// ---- Phase 3 ----

const SHEET_LINE = /the sheet of the look-sample unit written/;
const SAMPLE_LINE = /the sample's number and faults in `kit\/FAULTS\.md`/;

site('Phase 3: an addendum that names the unit is newer than the sheet', 3, SHEET_LINE, (r) => r.status === 'fail' && /is older than kit\/addenda\/\S+, which names the unit, and since its last commit [0-9a-f]{7,} this has changed/.test(r.evidence), (() => {
  const AT = ['log', '-1', '--format=%ct', '--'];
  const isWhen = (args, path) => AT.every((a, i) => args[i] === a) && args[4] === path;
  const made = (ctx) => { const sheet = `kit/sheets/${answerOf(ctx, 3, SHEET_LINE).evidence.match(/kit\/sheets\/(\S+)\.md is older/)[1]}.md`; return Number(String(ctx.run('git', [...AT, sheet]).out).trim()); };
  const addendum = (ctx) => answerOf(ctx, 3, SHEET_LINE).evidence.match(/is older than (kit\/addenda\/\S+), which/)[1];
  const at = (ctx, more) => { const path = addendum(ctx); const when = made(ctx) + more; return { ...ctx, run: (cmd, args) => (cmd === 'git' && isWhen(args, path) ? { code: 0, out: `${when}\n` } : ctx.run(cmd, args)) }; };
  return [
    { name: 'an addendum one second older than the sheet', make: (ctx) => at(ctx, -1), status: 'pass', saysNot: /is older than/ },
    { name: 'an addendum of the same second as the sheet', make: (ctx) => at(ctx, 0), status: 'pass', saysNot: /is older than/ },
    { name: 'an addendum one second newer than the sheet', make: (ctx) => at(ctx, 1), status: 'fail', says: /is older than/ },
  ];
})());

const numbered = (ctx, number) => withRow(ctx, 'kit/FAULTS.md', /^The sample's number: \d+, [a-z]+/, (row) => row.replace(/number: \d+,/, `number: ${number},`));
const hasNumber = (r) => passes(r) && /the sample's number in kit\/FAULTS\.md: \d+/.test(r.evidence);

site('Phase 3: the sample\'s number is from 1', 3, SAMPLE_LINE, hasNumber, [
  { name: 'the number 0', make: (ctx) => numbered(ctx, 0), status: 'fail', says: /a number is 1 to 10/ },
  { name: 'the number 1', make: (ctx) => numbered(ctx, 1), status: 'pass' },
  { name: 'the number 2', make: (ctx) => numbered(ctx, 2), status: 'pass' },
]);

site('Phase 3: the sample\'s number is at most 10', 3, SAMPLE_LINE, hasNumber, [
  { name: 'the number 9', make: (ctx) => numbered(ctx, 9), status: 'pass' },
  { name: 'the number 10', make: (ctx) => numbered(ctx, 10), status: 'pass' },
  { name: 'the number 11', make: (ctx) => numbered(ctx, 11), status: 'fail', says: /a number is 1 to 10/ },
]);

site('Phase 3, a bound of the check: the tick of a view\'s state is from 0', 3, /comparison images committed/, passes, (() => {
  const fault = /\.state is not in the config as \{ preset, tick \}/;
  const tick = (ctx, at) => withConfig(ctx, (config) => { for (const view of Object.values(config.views)) if (view?.state && Number.isInteger(view.state.tick)) view.state.tick = at; });
  return [
    { name: 'the tick -1', make: (ctx) => tick(ctx, -1), status: 'not-pass', says: fault },
    { name: 'the tick 0', make: (ctx) => tick(ctx, 0), status: 'any', saysNot: fault },
    { name: 'the tick 1', make: (ctx) => tick(ctx, 1), status: 'any', saysNot: fault },
  ];
})());

// ---- Phase 4 ----

const ESCAPE_LINE = /the escape test of step 2 recorded with its numbers/;
const LOGS_LINE = /the log lists green again on the built `logrun`/;

site('Phase 4: two lists at the round door', 4, ESCAPE_LINE, (r) => passes(r) && /and 3 at the round door/.test(r.evidence), (() => {
  // A kept report without its `escapeList` block is no list of the escape test: so many lists at the round door are left.
  const doors = (ctx, left) => {
    const drop = keptWith(ctx, 'escapeList').filter((f) => json(ctx, f).escapeList.walker === 'round door').slice(left);
    return drop.reduce((tree, f) => withJson(tree, f, (report) => { delete report.escapeList; }), ctx);
  };
  return [
    { name: 'one list', make: (ctx) => doors(ctx, 1), status: 'not-pass', says: /1 list\(s\) at the round door/ },
    { name: 'two lists', make: (ctx) => doors(ctx, 2), status: 'pass', says: /and 2 at the round door/ },
    { name: 'three lists', make: (ctx) => doors(ctx, 3), status: 'pass', says: /and 3 at the round door/ },
  ];
})());

site('Phase 4: logList.apartSeconds is a number over 0', 4, LOGS_LINE, passes, (() => {
  const apart = (ctx, seconds) => withJson(ctx, keptWith(ctx, 'logList').find((f) => json(ctx, f).logList.apartSeconds !== undefined), (report) => { report.logList.apartSeconds = seconds; });
  return [
    { name: '0.005 s under 0', make: (ctx) => apart(ctx, -0.005), status: 'not-pass', says: /logList\.apartSeconds is no number over 0/ },
    { name: '0', make: (ctx) => apart(ctx, 0), status: 'not-pass', says: /logList\.apartSeconds is no number over 0/ },
    { name: '0.005 s over 0', make: (ctx) => apart(ctx, 0.005), status: 'any', saysNot: /logList\.apartSeconds is no number over 0/ },
  ];
})());

// ---- Phase 5 ----

const KEPT_LINE = /every file of rows 1 to 5 of `elevenlabs\.order` is kept/;

site('Phase 5, a bound of the check: elevenlabs.order holds six rows', 5, KEPT_LINE, passes, (() => {
  const rows = (ctx, count) => withConfig(ctx, (config) => { const { order } = config.elevenlabs; config.elevenlabs.order = Array.from({ length: count }, (_, i) => order[Math.min(i, order.length - 1)]); });
  return [
    { name: 'five rows', make: (ctx) => rows(ctx, 5), status: 'not-pass', says: /elevenlabs\.order holds no rows 1 to 6/ },
    { name: 'six rows', make: (ctx) => rows(ctx, 6), status: 'pass' },
    { name: 'seven rows', make: (ctx) => rows(ctx, 7), status: 'pass' },
  ];
})());

site('Phase 5, a bound of the check: a cue of the sound list has at least one file', 5, KEPT_LINE, passes, (() => {
  const files = (ctx, count) => withJson(ctx, 'sound/cues.json', (list) => { list.cues[list.cues.length - 1].files = count; });
  const fault = /does not give its id, its group, its priority, its description, how many files it has/;
  return [
    { name: 'no file', make: (ctx) => files(ctx, 0), status: 'not-pass', says: fault },
    { name: 'one file', make: (ctx) => files(ctx, 1), status: 'any', saysNot: fault },
    { name: 'two files', make: (ctx) => files(ctx, 2), status: 'any', saysNot: fault },
  ];
})());

// ---- Phase 6 ----

const PLAY_LINE = /the length of the performer's whole play recorded beside `walk\.minPlayMinutes`/;
const PREVIEW_LINE = /the whole-film preview is at most `film\.maxSeconds` long by `ffprobe`/;
const PLAY_ROW = /Whole play of the performer: \d+ min \d+(\.\d+)? s/;
const played = (ctx, reads) => withRow(ctx, RECORD, PLAY_ROW, (row) => row.replace(/: \d+ min \d+(\.\d+)? s/, `: ${reads}`));

site('Phase 6: the whole play against walk.minPlayMinutes', 6, PLAY_LINE, (r, ctx) => passes(r) && /^\d+ min/.test(r.evidence) && ctx.config.walk.minPlayMinutes === 10, [
  { name: 'a play 0.1 s under the number', make: (ctx) => played(ctx, '9 min 59.9 s'), status: 'fail', says: /under walk\.minPlayMinutes/ },
  { name: 'a play at the number', make: (ctx) => played(ctx, '10 min 0 s'), status: 'pass', says: /not under walk\.minPlayMinutes/ },
  { name: 'a play 0.1 s over the number', make: (ctx) => played(ctx, '10 min 0.1 s'), status: 'pass', says: /not under walk\.minPlayMinutes/ },
]);

site('Phase 6, a bound of the check: walk.minPlayMinutes is a number over 0', 6, PLAY_LINE, (r) => passes(r) && /^\d+ min/.test(r.evidence), (() => {
  const least = (ctx, minutes) => withRow(withConfig(ctx, (config) => { config.walk.minPlayMinutes = minutes; }), RECORD, PLAY_ROW, (row) => row.replace(/walk\.minPlayMinutes(`?) \(\d+(\.\d+)?\)/, `walk.minPlayMinutes$1 (${Math.abs(minutes)})`));
  return [
    { name: 'a least of 0.01 min under 0', make: (ctx) => least(ctx, -0.01), status: 'fail', says: /walk\.minPlayMinutes holds no number/ },
    { name: 'a least of 0', make: (ctx) => least(ctx, 0), status: 'fail', says: /walk\.minPlayMinutes holds no number/ },
    { name: 'a least of 0.01 min', make: (ctx) => least(ctx, 0.01), status: 'pass', says: /not under walk\.minPlayMinutes \(0\.01\)/ },
  ];
})());

const FILM = (ctx) => keptWith(ctx, 'stream')[0] ?? keptWith(ctx, 'frames')[0];

site('Phase 6: the whole-film preview is at most film.maxSeconds long', 6, PREVIEW_LINE, passes, (() => {
  // The preview's length is whole frames, 1/30 s apart, so the number moves to the preview: 0.005 s to each side of it.
  const length = (ctx) => Number(answerOf(ctx, 6, PREVIEW_LINE).evidence.match(/a second, (\d+(?:\.\d+)?) s, at most/)[1]);
  const most = (ctx, more) => { const seconds = length(ctx) + more; return withConfig(ctx, (config) => { config.film.maxSeconds = seconds; }); };
  return [
    { name: 'a number 0.005 s under the preview', make: (ctx) => most(ctx, -0.005), status: 'fail', says: /over film\.maxSeconds/ },
    { name: 'a number at the preview', make: (ctx) => most(ctx, 0), status: 'pass' },
    { name: 'a number 0.005 s over the preview', make: (ctx) => most(ctx, 0.005), status: 'pass' },
    { name: 'a preview one frame over the number', make: (ctx) => withJson(ctx, FILM(ctx), (film) => { film.frames += 1; film.stream.nb_read_frames = String(film.frames); film.seconds = film.frames / ctx.config.film.fps; }), status: 'fail', says: /over film\.maxSeconds/ },
  ];
})());

site('Phase 6: the preview\'s frame count is its length times film.fps', 6, PREVIEW_LINE, passes, (() => {
  const says = (ctx, more) => withJson(ctx, FILM(ctx), (film) => { film.seconds += more; });
  return [
    { name: 'a length 0.001 s under the frames', make: (ctx) => says(ctx, -0.001), status: 'fail', says: /is not its length/ },
    { name: 'the length of the frames', make: (ctx) => says(ctx, 0), status: 'pass' },
    { name: 'a length 0.001 s over the frames', make: (ctx) => says(ctx, 0.001), status: 'fail', says: /is not its length/ },
  ];
})());

// ---- the trees, asked ----

describe('the numbers of the gate lines of phases 0 to 6, each with a tree to each side and one at it', () => {
  for (const s of SITES) {
    describe(s.name, () => {
      for (const tree of s.trees) {
        it(`${tree.name}: ${tree.status === 'any' ? 'does not name the number' : tree.status === 'not-pass' ? 'is not met' : `reads ${tree.status}`}`, () => {
          const from = treeOf(s.phase, s.line, s.from);
          const answer = answerOf(tree.make(from), s.phase, s.line);
          // GATE_NUMBERS_SHOW=1 prints each tree's answer, for a reader of this file.
          if (process.env.GATE_NUMBERS_SHOW) console.log(`${s.name} | ${tree.name} | ${answer.status} | ${String(answer.evidence).slice(0, 300)}`);
          if (tree.status === 'not-pass') expect(answer.status).not.toBe('pass');
          else if (tree.status !== 'any') expect(answer.status).toBe(tree.status);
          if (tree.says) expect(answer.evidence).toMatch(tree.says);
          if (tree.saysNot) expect(String(answer.evidence)).not.toMatch(tree.saysNot);
        });
      }
    });
  }

  it('every site has a tree to each side of its number and one at it', () => {
    expect(SITES.length).toBeGreaterThan(0);
    for (const s of SITES) expect(s.trees.length, s.name).toBeGreaterThanOrEqual(3);
  });
});
