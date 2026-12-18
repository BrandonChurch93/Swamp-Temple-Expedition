// Tests of the reads the gate's lines ask for (the lead's ruling GC-17, point 5 (a), Dec 14, 2026; the reader's small
// word). Under `--no-machine` the door of tools/lib/gate-core.mjs lets a command through by its name alone: git and
// ffprobe (NOT_RUN.reads). A name says nothing of what the command does: git can write as well as read. So this file
// names every call the three libraries of the gate make through `ctx.run`, and holds each call to git to a word of git
// that reads and each call to ffprobe to one that writes no file. A call that names its command or its word of git by
// a value and not by plain letters is a fault too, since it cannot be read here.
// THE LIMIT, said plainly: the word is judged, and the few options named below. What is handed in after the word (an
// id, a path, a list of paths) is not judged. `git status` is counted a read: it changes no file of the tree and no
// commit, though git may write its own index file anew while it reads.
// EVERY CALL IS FOUND, on any receiver (the lead's ruling GC-30 point 2a, Dec 14, 2026; the reader's small word): the
// reading takes every `run` with a bracket after it, whatever stands before it (`ctx.run(`, `other.run(`, `ctx?.run(`,
// `run(` alone). Each is a call of the runner and is judged, but for two kinds that are named and counted: a check's own
// function, in the two shapes it has, letter for letter (`run(ctx) {` where it is written and `run(context, line)` where
// the gate calls it), which names no command; and the rows of NO_CALL, where the letters stand in a pattern and nothing
// is called. The shape of a check is taken only where `run` stands alone: with a dot, a question mark or a bracket
// before it (`ctx.run(context, line)`, `other.run(ctx) {`) it is a call that names no command, and a fault (the lead's
// ruling GC-37 point 1; the reader's finding). Any other `run` that is handed ctx first is such a call too.
// What stands before `run` is read with its comments of both kinds taken out, so that a comment between the dot and
// `run` hides no call (`ctx. /* note */ run(context, line)`; the lead's rulings GC-40 point 3, GC-41 and GC-42 point 1;
// the reader's finding). It is read two ways, plainly and with quotes in mind, and the shape is a check's only where
// neither reading ends in a dot, a question mark or a bracket. Each reading is asked from two starts: from the top of
// the file, as ruled, and from the row `run` stands in, taking one row more above it only while it must
// (`lastFromNear`). The second start is added because the first is fooled from far above: a comment mark in quotes or
// a quote mark in a pattern fools a reading from the top for hundreds of rows below it (measured on
// tools/lib/gate-core.mjs). A start only adds faults; it takes none away: that is true of the starts alone. `codeOf`
// is as it was.
// THE READINGS THEMSELVES TOOK ONE FAULT AWAY, and these words did not say so until Dec 15, 2026 (the reader's finding):
// before the mend of GC-40 the text before `run` was asked as it stands, and both readings take two slashes inside a
// pattern for a comment to the row's end, from either start. So a plain call after such a pattern on its row, with no
// comment in it at all (`const p = /\/\//, a = ctx.run(context, line);`, `... a = other.run(ctx) {`), read as a check
// after that mend where it was a fault before it. A FIFTH WAY is asked beside the four for that (the lead's ruling of
// Dec 15, 2026; the reader's WAY Q): the letters before `run` on run's own row, as they stand in the code, with no
// reading of comments, judged by the same rule of the last letter (`lastOnOwnRow`). It gives the fault back where the
// dot and `run` share a row. Where the row ends between them it does not: see the limits below.
// THE NUMBERS ARE HELD (GC-40 point 3 (ii), GC-41 point 8): the calls of the runner, the checks' own functions and the
// rows of NO_CALL of each library are held by their number (HELD). A number moves by a ruling of the lead alone.
// Faults of their own, since such a call cannot be read here: `run` taken out of ctx or context in braces; any square
// bracket that opens right after `ctx` or `context`; and `run` written whole in quotes in square brackets after a name
// or a closing bracket (`other['run']`).
// THE LIMITS OF THE READING, said plainly (GC-37 point 2). Each was measured on a made row or a made file, which read
// clean where nothing else is said.
// NOT SEEN:
//   `run` taken out in braces under another name from a thing that is not named ctx or context, then called by that name.
//   A name built from pieces, or held in a value, in square brackets on a thing not named ctx or context (`c['r' + 'un'](...)`, `c[name](...)`).
//   On a receiver by another name, `run` handed on and called by another name (`const go = c.run;`). On ctx and
//     context themselves it is the fault "hands ctx.run on".
//   `run` called through `call`, `apply` or `bind` is a fault on any receiver and on none (THREE MORE RULES, (b),
//     below). Still not seen: one of the three names in square brackets (`c.run['call'](c, ...)`); `run` handed to
//     another caller on a receiver by another name (`Reflect.apply(c.run, c, [...])`); and the shape (1) below, which
//     fools both readings of the comments, with a comment between `run` and the dot. Nothing else catches these three.
//   A row of code that opens with a comment mark is a fault (THREE MORE RULES, (c), below), of the three marks alike:
//     a slash and a star, a star, two slashes. (These words and rule (c) once took a row that opens with two slashes
//     for a comment whole; that holds only where no comment is open above. The reader's finding, Dec 14, 2026.) Still
//     not seen: inside a text in backticks that runs over rows, a row that opens with a comment mark and holds code in
//     `${...}`. A comment after code on a row is not emptied: a `run(` written in it is read as a call and judged, a
//     false alarm at worst. (These words once said "a comment at the end of a row hides nothing", which was too wide:
//     until the mend of GC-40 a comment between the dot and `run` hid a call.)
//   The readings of what stands before `run` can be fooled all at once, the fifth way with them, and such a row reads
//     as a check, with no fault. Five shapes are known, all held below as made rows (these words once said two; the
//     reader found the other three, Dec 14, 2026):
//     (1) all on the hidden call's own row: a pattern that holds one quote mark and, after it, quoted words that hold a
//     comment mark, before the call that hides behind a comment
//     (`const p = /'/, u = 'a/*', a = ctx. /* note */ run(context, line);`). The plain reading takes the quoted mark
//     for a comment's opening, the other takes the pattern's quote for the opening of quoted words, from either start.
//     (2) a hidden call whose comment runs over a row end and holds a comment's opening mark in its last row, after
//     letters (`ctx. /* a` and then `b /* c */ run(context, line);`), where the readings from the top are fooled as
//     well by what stands above: quoted words that hold a comment mark, for the plain one, and a pattern that holds a
//     quote mark, for the other. The start at the near row cannot know that its row begins inside a comment.
//     (3) a plain call, with no comment at all, after a pattern that holds two slashes, where the row ends between the
//     dot and `run` (`const p = /\/\//, a = ctx.` and then `run(context, line);`): the four ways take the two slashes
//     for a comment that hides the dot, and run's own row holds nothing before `run`. This one was a fault before the
//     mend of GC-40, and the fifth way does not give it back.
//     (4) and (5) a call hidden behind a comment, on one row, after a pattern with no quote mark in it: a pattern and
//     a product (`const p = /a/*2, a = ctx. /* note */ run(context, line);`), or a pattern that holds a slash and a
//     star (`const p = /\/*/, a = ctx. /* note */ run(context, line);`). The slash and the star are taken for a
//     comment's opening by both readings, and the row as it stands ends in a comment's close before `run`. Both read
//     as a check before the mend of GC-40 and after it alike.
//     None passes unseen: the checks of the library then count one more than HELD holds. The number alone catches them.
//   Two false alarms of the start at the near row, both on the safe side, held below as made rows. A check's own
//     function reads as a call that names no command (a) after a pattern that holds one quote mark and a comment
//     between marks, all on its row (`match: /don't/, /* kit */ run(ctx) {`), and (b) after a comment over rows that
//     opens on a row of its own and whose last row opens with no star: `codeOf` empties the row it opens on, and a
//     comment's end with no opening reads as a dot, since a call can hide so (`ctx.` at a row's end, the comment, `run`).
//     Today no check of the three libraries is written so; a comment to the row's end, or a star at the head of each
//     row of the comment, reads as a check.
//   A value after a word that reads: it may carry an option that writes (`['diff', option]`, or --output written as a
//     template). Only a word in plain letters that begins --output is judged.
//   ffprobe told to write by a word that is no plain letters in single quotes (a value, a word in double quotes): only
//     a word in plain letters is judged, for ffprobe as for git. The words judged are -o and -report in each way
//     ffprobe takes them (THREE MORE RULES, (a), below); whether ffprobe knows another word that writes a file was not
//     looked for beyond its own list of options.
//   A command started by a way other than child_process is not looked for (`process.binding('spawn_sync')`, in a
//     library and in another loaded file).
//   The walk follows only imports written with a path in quotes. A file loaded by `import(...)` or require is a fault
//     and is not followed; a file started as a worker (`new Worker(file)`) is no fault and is not followed.
//   The walk looks for child_process and for `run` alone: not for an address a loaded file opens, nor for a file it
//     writes. Today none of the files walked names fetch, node:http, node:https or node:net; tools/gate.mjs and
//     tools/lib/record.mjs write files, as they are built to (the gate's kept lines and records).
// THREE MORE RULES (the lead's rulings GC-41 and GC-42, the second of three commits; each was a limit said above until
// then, and each was shown red on made rows before it was written):
//   (a) ffprobe told to write its report is a fault, as -o is. `-report` writes a log file into the folder ffprobe
//     runs in. Both words are judged in each way ffprobe itself takes them, measured with ffprobe 8.0.1 on Dec 14,
//     2026: the word alone, with `no` before it (`-noreport`, `-noo`), and with a colon and more after it
//     (`-report:x`, `-o:x`); each wrote the same file. `--report`, `--o` and `-output_file` ended in an error and
//     wrote none. NOT SEEN: the setting FFREPORT makes ffprobe write the same report with no word at all (measured),
//     and the gate's runner hands its own settings on to the command; a library that set it (`process.env.FFREPORT`)
//     before its call would read clean here. Today the three libraries do not name `process` at all.
//   (b) `run` followed by `.call`, `.apply` or `.bind` is a fault, on any receiver and on none, with or without a
//     question mark, and with a row end or a comment between. It is looked for in the code as it stands and in both
//     readings of its comments; a hit in any is the fault, so the letters in a comment after code or in quoted words
//     are a false alarm on the safe side. Beside the three libraries the walk holds the same.
//   (c) A row that opens with a comment mark and holds code is a fault, named by its row, in the three libraries and
//     in every file the walk reads, since `codeOf` empties such a row whole and every reading here goes through it.
//     Three kinds: a row that opens with a slash and a star, or with a star inside a comment, where the comment closes
//     on the row and something that is no comment stands after it; a row that opens with a star and stands in no
//     comment, as a product written over two rows does; and a row that opens with two slashes and holds a comment's
//     close with something after it that is no comment (the third kind: the lead's ruling of Dec 15, 2026, the
//     reader's WAY S; where a comment is open above, such a row closes it and holds code: `/*` and then
//     `// */ ctx.run('git', ['push']);`). The third kind is asked plainly: it does not follow whether a comment is
//     open above, so such a row with no comment open above it, which is a comment whole, is a false alarm on the safe
//     side. Today no row of the files the gate's command loads that opens with two slashes holds a comment's close
//     (0 of 404, measured Dec 14, 2026; held in its case). A row counts as inside a comment only where the comment
//     opens at the head of a row and every row between opens with a star: so a comment that opens after code and
//     goes on with a star, a comment with a row that opens with no star before one that does, and a row of a text in
//     backticks that opens with a star are false alarms on the safe side. `codeOf` is as it was.
// BESIDE THE DOOR (GC-30 point 2b): the three libraries are not all that `npm run gate` loads. The last case walks
// every file tools/gate.mjs imports, and those they import: the only files that reach for child_process are
// tools/gate.mjs, once, for the runner itself, and tools/lib/record.mjs, which starts git by a function of its own
// (`git(args)`) when the gate writes its record. That file's shape is not the runner's, so it is read its own way:
// its one start is the row named here, and every call of its `git(` is held to the same words of git that read.
// tools/lib/record.mjs is not changed by this file.
// WHAT THE LOADED FILES MAY TAKE AND NAME, HELD SHUT (rule (d): the lead's rulings GC-40, GC-41 point 6 and GC-42; the
// reader's four ways; the third of three commits). The walk above looks for child_process and for `run`. Beside it,
// what every file the gate's command loads takes from node, and a few names that write or reach out, are held by
// name in tables, so that a new one is a red row and a question, and not a thing that slips in. A list of names held
// shut is harder to pass than a list of bad words.
// HOW A ROW OF A TABLE CHANGES: by a ruling of the lead, named in the commit that changes it. No other way.
//   (1) What is taken from tools/lib/record.mjs, whose writeJson and writeText write files: held by file and name
//     (TAKES; today tools/gate.mjs alone takes from it). The one row of tools/gate.mjs that makes `ctx.keep`, where
//     the name is joined after the gate's own kept name, is held letter for letter (KEEP_MADE). Every row of another
//     loaded file that calls `keep`, on any receiver or none, or names it after ctx or context, or takes it out in
//     braces, or names it in square brackets, is held letter for letter (KEEPS), and each such row hands a plain
//     name in single quotes with no slash (KEEP_SHAPE).
//   (2) Of node:fs a loaded file other than tools/lib/record.mjs may take only names that read (FS_READS). `openSync`
//     is not on that list, since it opens to write as well: tools/gate.mjs alone takes it, and the one row that
//     names it is held letter for letter, with its 'r' (OPEN_ROW).
//   (3) Every taking from node is held by file and name (TAKES, 13 takings in 5 files; the other 10 files take
//     nothing from node). A taking is read in one shape alone: names in braces on one row, in single quotes, with
//     `node:` before the name or not (both are held as `node:`). Any other shape is a fault: a star, a name with no
//     braces, a name under another name (`as`), braces over rows, double quotes, an `export` from node, a taking
//     after other code on its row. A name that is no file of the tree (a package) is read as a part of node by that
//     name, and is a fault by the table. One taking has a row of its own: tools/lib/record.mjs takes node:os whole
//     (WHOLE_OS), and the things of `os` it names are held. A taking that goes is a red row as well: the table then
//     says what is no longer so. (These words said any other shape is a fault. That was too wide: four shapes were
//     found by no reading of the takings at all, and so by no fault, until rule (a) below. The reader's finding.)
//   (4) `process` is held by file and name (PROCESS): argv, env, exit and version are the whole list, each in the
//     one file that names it; `process` with no name after it, or with another, is a fault. No loaded file names
//     globalThis, fetch, eval or Worker as a whole word (NEVER); Function stands beside them, being eval by another
//     name. Of the eight words rule (d) began with: writeFileSync and appendFileSync, node:http, node:https,
//     node:net and worker_threads are shut by the table of takings, fetch by NEVER, process.binding by PROCESS.
//   THREE MORE OF RULE (d), on the reader's findings (the lead's ruling of Dec 15, 2026; each shown red first; each
//   of the forms named was run through node 20.20.2 itself, which takes it):
//   (a) Every row of code of a loaded file that holds the whole word `import` is one of three kinds: a taking that
//     is, whole, of the one shape (ONE_ROW; 29 rows today); the row of node:os in tools/lib/record.mjs (WHOLE_OS); the
//     row of `import.meta` in tools/lib/config.mjs, letter for letter (META_ROW), which takes nothing. Any other row
//     that holds the word is a fault (`wordFaults`). So the shapes the reading of the takings never found are faults:
//     a name in quotes under another name (`import { 'writeFileSync' as w } from 'node:fs';`, and the same from a
//     file of the tree, which the walk did not follow), a comment between `from` and the name, a comment that holds
//     a quote mark inside the braces, and a file loaded by a call with a comment before its bracket
//     (`import /* note */ ('node:fs')`). The word in quoted words or in a comment after code is a false alarm on the
//     safe side.
//   (b) An export with `from` is a fault, by a narrower rule, since the word `export` stands in quoted words in the
//     loaded files today: where `export` is followed by a brace or a star, with spaces, row ends and comments between
//     passed over, its row is, whole, names in braces and no `from` (EXPORT_ROW; one such row today). Every export
//     with `from` opens with a brace or a star, so each is a fault, the form with a name in quotes among them
//     (`export { 'writeFileSync' as w } from 'node:fs';`). One shape is left to another rule: a star that opens a
//     row of its own after `export` is on a row `codeOf` empties, and is the fault of rule (c) of the second commit.
//   (c) `global` and `WebSocket` stand in NEVER: `global` is globalThis by node's own name
//     (`global['pro' + 'cess']`), and `WebSocket` reaches out as fetch does (in node 20.20.2 it is there only under a
//     flag; later nodes have it with none).
//   AND ONE MORE, the reader's WAY 1 (the lead's ruling of Dec 15, 2026; shown red first; run through node 20.20.2):
//     a name written with an escape. By the language a name may hold a letter written as a backslash, the letter u
//     and its number (four digits, or any in braces), and is then the same name: `f\u0065tch` is fetch,
//     `ctx.k\u0065ep` is ctx.keep, `pr\u006fcess` is process, and `ctx.r\u0075n` is the runner, with no receiver built
//     and no text made into code. NEVER, the rule of process, the rows of keep and the reading of the calls of the
//     runner ask for the word in its letters and do not see it. So every row of code that holds a backslash and the
//     letter u is, letter for letter, one of the rows held for its file (ESCAPES; `escapeFaults`): three rows today,
//     all in tools/lib/gate-core.mjs, each the pattern that strips colour marks. The words import and export cannot
//     be written so (node refuses both), so their rules need no more. The two marks in quoted words, in a pattern
//     or in a comment after code are a false alarm on the safe side.
//   NOT SEEN, said plainly: a name built from pieces (`'pro' + 'cess'`), or a function made from text through a
//     thing (`[].at.constructor('return this')()`); `keep` handed on under another name on a receiver that is not ctx
//     or context (`const k = c.keep;`); `keep` read one row at a time and with no comment taken out (the reader's
//     finding; not built, by the lead's ruling): `ctx.`, `keep` and the bracket each on a row of its own read as no
//     row of keep, and so does a comment on both sides of `keep` on one row (`ctx. /* a */ keep /* b */ (`), both
//     held below as made rows (so in the libraries and the other files; in tools/gate.mjs every row that holds the
//     whole word keep is counted, and both forms are named there); the words `import` and `export`, and a name
//     written with an escape, on a row `codeOf` empties inside a text in backticks
//     (the limit of rule (c) of the three more rules of the second commit);
//     what tools/lib/record.mjs and tools/gate.mjs do with the names they are
//     held to (record.mjs writes where its caller says; the gate's command names the places); a file the gate
//     reaches by a way the walk does not follow, as said above. A word of NEVER in a comment after code or in quoted
//     words is a false alarm on the safe side.
//   After rule (d) this test rests: it is widened no further unless a fault is found and shown red first.
// Nothing here starts a command or the gate: the files are read as text.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { NOT_RUN } from '../../tools/lib/gate-core.mjs';

const LIBS = ['tools/lib/gate-core.mjs', 'tools/lib/gate-later.mjs', 'tools/lib/gate-seven.mjs'];
/** The words of git that read. `remote` reads only with `get-url` after it. */
const GIT_READS = ['cat-file', 'diff', 'log', 'ls-files', 'ls-tree', 'merge-base', 'remote', 'rev-list', 'rev-parse', 'show', 'status'];
/** The one call that names no command by letters: the door itself, which hands on what a line asked for after it has read the name. */
const DOOR = '    if (NOT_RUN.reads.includes(cmd)) return ctx.run(cmd, args);';
/** A check's own function, not the runner, in its two shapes: written, `run(ctx) {`; called by the gate, `run(context, line)`. It names no command; what it starts, it starts by a call that is read here. */
const CHECK = /^(?:ctx\) \{|context, line\))/;
/** What may not stand before `run`, spaces and row ends passed over, for the shape of a check to be taken: a dot, a question mark, a bracket round or square. */
const NO_CHECK_AFTER = /[.?()[\]]$/;
/** A text with its comments of both kinds taken out, read plainly: two slashes to the row's end, and a slash and a star to the next star and slash. */
const plainOf = (text) => text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
/** The same with quotes in mind: a comment mark inside quotes is no comment. Quotes of the two plain kinds end with their row; a pattern is not known as one. */
function quotedOf(text) {
  let out = ''; let quote = null;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i]; const two = text.slice(i, i + 2);
    if (quote) {
      out += c;
      if (c === '\\') { i += 1; out += text[i] ?? ''; } else if (c === quote || (c === '\n' && quote !== '`')) quote = null;
    } else if (two === '//') {
      const end = text.indexOf('\n', i); if (end < 0) break; i = end - 1;
    } else if (two === '/*') {
      const end = text.indexOf('*/', i + 2); if (end < 0) { out += text.slice(i); break; } i = end + 1;
    } else { if (c === '\'' || c === '"' || c === '`') quote = c; out += c; }
  }
  return out;
}
/** The last letter before `run` by one reading of the comments, the whole text before it read from its top. */
const lastFromTop = (before, read) => read(before).trimEnd().slice(-1);
/**
 * The same, read from the nearest row upward: the row `run` stands in, and one row more above it for as long as the
 * reading leaves nothing, or leaves the end of a comment whose opening stands higher up. Nothing far above in the file
 * fools this start; a row that begins inside a comment and holds a comment's opening mark does. A comment's end with
 * no opening up to the top reads as a dot.
 */
function lastFromNear(before, read) {
  const rows = before.split('\n');
  for (let from = rows.length - 1; from >= 0; from -= 1) {
    const got = read(rows.slice(from).join('\n')).trimEnd();
    if (got !== '' && !got.endsWith('*/')) return got.slice(-1);
    if (from === 0 && got !== '') return '.';
  }
  return '';
}
/** The four ways the text before `run` is read with its comments taken out: each of the two readings of its comments, from each of the two starts. The near start stands first, being the short one. */
const WAYS = [lastFromNear, lastFromTop].flatMap((from) => [plainOf, quotedOf].map((read) => (before) => from(before, read)));
/**
 * The fifth way (the lead's ruling of Dec 15, 2026; the reader's WAY Q): the last letter before `run` on run's own row,
 * as the row stands in the code, with no reading of comments. Rows above are not asked: a row's end between the dot and
 * `run` is not seen by it.
 */
const lastOnOwnRow = (before) => before.slice(before.lastIndexOf('\n') + 1).trimEnd().slice(-1);
/** Whether `run` stands alone after this text: by none of the five ways, the four that read comments and the one that does not, is a mark of NO_CHECK_AFTER the last thing before it. */
const standsAlone = (before) => [...WAYS, lastOnOwnRow].every((last) => !NO_CHECK_AFTER.test(last(before)));
/**
 * The calls of the runner, the checks' own functions and the rows of NO_CALL of each library, held by their number (the
 * lead's ruling GC-40 point 3 (ii); the numbers are those of GC-41 point 8). A number moves by a ruling of the lead,
 * named in the commit that changes it.
 */
const HELD = {
  'tools/lib/gate-core.mjs': { calls: 17, checks: 26, letters: 0 },
  'tools/lib/gate-later.mjs': { calls: 4, checks: 0, letters: 0 },
  'tools/lib/gate-seven.mjs': { calls: 6, checks: 0, letters: 1 },
};
/** The rows of each library where `run` and a bracket stand as letters of a pattern and nothing is called, letter for letter. */
const NO_CALL = { 'tools/lib/gate-seven.mjs': ['    for (const m of words.matchAll(/\\bnpm (?:run ([a-z][\\w:-]*)|(test|ci)\\b)/g)) {'] };
/** The gate's command, from which the last case walks the imports. */
const GATE = 'tools/gate.mjs';
/** The one row of tools/gate.mjs that starts a command: the runner itself, which every call above goes through. */
const RUNNER = "    const got = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', REAL_COMMANDS_START: cmd === 'npx' && args[0] === 'vitest' && args[1] === 'run' ? '1' : undefined } });";
/** tools/lib/record.mjs: the one row that starts a command, and the row that opens the function it stands in. */
const RECORD = 'tools/lib/record.mjs';
const RECORD_START = "    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();";
const RECORD_OPENS = 'function git(args) {';

/** The text of a list `[ ... ]` that opens at `at`, with its brackets; null where it does not close. Brackets inside a string count for nothing. */
function listAt(text, at) {
  let depth = 0; let quote = null;
  for (let i = at; i < text.length; i += 1) {
    const c = text[i];
    if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = null; continue; }
    if (c === '\'' || c === '"' || c === '`') { quote = c; continue; }
    if (c === '[' || c === '(' || c === '{') depth += 1;
    if (c === ']' || c === ')' || c === '}') { depth -= 1; if (depth === 0) return text.slice(at, i + 1); }
  }
  return null;
}

/** The things of a list, cut at its own commas: plain letters come out as { word }, anything else as { value }. */
function thingsOf(list) {
  const out = []; let depth = 0; let quote = null; let from = 1;
  const push = (to) => { const t = list.slice(from, to).trim(); if (t) out.push(/^'[^'\\]*'$/.test(t) ? { word: t.slice(1, -1) } : { value: t }); };
  for (let i = 1; i < list.length - 1; i += 1) {
    const c = list[i];
    if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = null; continue; }
    if (c === '\'' || c === '"' || c === '`') { quote = c; continue; }
    if (c === '[' || c === '(' || c === '{') depth += 1;
    if (c === ']' || c === ')' || c === '}') depth -= 1;
    if (c === ',' && depth === 0) { push(i); from = i + 1; }
  }
  push(list.length - 1);
  return out;
}

/** A source with its comment rows emptied, row for row. */
const codeOf = (source) => source.split('\n').map((row) => (/^\s*(\/\/|\*|\/\*)/.test(row) ? '' : row)).join('\n');

/**
 * What a row holds after the comment that is open at `from` has closed, further comments on the row passed over: ''
 * where nothing but comments follows, null where a comment is still open at the row's end.
 */
function afterClose(row, from) {
  let rest = row.slice(from);
  for (;;) {
    const end = rest.indexOf('*/');
    if (end < 0) return null;
    rest = rest.slice(end + 2).trimStart();
    if (rest === '' || rest.startsWith('//')) return '';
    if (!rest.startsWith('/*')) return rest;
    rest = rest.slice(2);
  }
}

/**
 * The rows `codeOf` empties that hold code, { row, why } (the lead's rulings GC-41 and GC-42, rule (c)). `closes`: the
 * row opens with a slash and a star, or with a star inside a comment, the comment closes on the row and something
 * that is no comment stands after it. `outside`: the row opens with a star and stands in no comment. A row is inside
 * a comment only where the rows above it, each opening with a star and closing nothing, lead up to a row that opens
 * with a slash and a star and leaves a comment open at its end. `slashes` (the lead's ruling of Dec 15, 2026; the
 * reader's WAY S): the row opens with two slashes and holds a comment's close with something after it that is no
 * comment. Where a comment is open above, such a row closes it and holds code. The rule is plain: it does not follow
 * whether a comment is open above.
 */
function emptiedCode(source) {
  const rows = source.split('\n');
  const out = [];
  rows.forEach((row, i) => {
    const m = /^\s*(\/\*|\*|\/\/)/.exec(row);
    if (!m) return;
    if (m[1] === '//') { if (afterClose(row, m[0].length)) out.push({ row: i + 1, why: 'slashes' }); return; }
    if (m[1] === '/*') { if (afterClose(row, m[0].length)) out.push({ row: i + 1, why: 'closes' }); return; }
    let up = i - 1;
    while (up >= 0 && /^\s*\*/.test(rows[up]) && !rows[up].includes('*/')) up -= 1;
    const opens = up >= 0 ? /^\s*\/\*/.exec(rows[up]) : null;
    if (!opens || afterClose(rows[up], opens[0].length) !== null) out.push({ row: i + 1, why: 'outside' });
    else if (afterClose(row, m[0].length - 1)) out.push({ row: i + 1, why: 'closes' });
  });
  return out;
}
/** The words of the three faults of `emptiedCode`, after the place. */
const EMPTIED = {
  closes: 'a row that opens with a comment mark holds code after the comment closes: the row is not read here',
  outside: 'a row that opens with a star stands in no comment that opens a row: the row is not read here',
  slashes: 'a row that opens with two slashes holds a comment\'s close and something after it: where a comment is open above, that is code, and the row is not read here',
};

/** `run` followed by `.call`, `.apply` or `.bind`, on any receiver or none (rule (b)). */
const THROUGH = /\brun\b\s*(?:\?\.|\.)\s*(?:call|apply|bind)\b/;
/** Whether a code calls `run` through one of the three: read as it stands and by both readings of its comments, a hit in any. */
const throughCall = (code) => [code, plainOf(code), quotedOf(code)].some((text) => THROUGH.test(text));
/** The words ffprobe takes as an order to write a file (rule (a)): -o and -report, alone, with `no` before, or with a colon and more after. */
const FFPROBE_WRITES = /^-(?:no)?(?:o|report)(?::|$)/;

/**
 * Every `run` with a bracket after it in a source, on any receiver or none, comment rows left out. Returns { calls,
 * checks, letters, code }: `calls` are the calls of the runner, { row, cmd, things } where the command stands in plain
 * letters, else { row, text }; `checks` are the checks' own functions (CHECK), { row }; `letters` are the rows of
 * `noCalls`, { row, text }.
 */
function callsOf(source, noCalls = []) {
  const rows = source.split('\n');
  const code = codeOf(source);
  const calls = []; const checks = []; const letters = [];
  for (const m of code.matchAll(/\brun\b\s*(?:\?\.)?\s*\(/g)) {
    const row = code.slice(0, m.index).split('\n').length;
    const rest = code.slice(m.index + m[0].length);
    if (CHECK.test(rest) && standsAlone(code.slice(0, m.index))) { checks.push({ row }); continue; }
    if (noCalls.includes(rows[row - 1])) { letters.push({ row, text: rows[row - 1] }); continue; }
    const named = /^\s*'([^'\\]+)'\s*,\s*/.exec(rest);
    const list = named && rest[named[0].length] === '[' ? listAt(rest, named[0].length) : null;
    if (!named || list === null) calls.push({ row, text: rows[row - 1] });
    else calls.push({ row, cmd: named[1], things: thingsOf(list) });
  }
  return { calls, checks, letters, code };
}

/** How many times `run` stands with a bracket after it in a text, counted a second way: letter by letter, with no pattern. */
function runsWithBracket(code) {
  let n = 0;
  for (let i = code.indexOf('run'); i !== -1; i = code.indexOf('run', i + 3)) {
    if (i > 0 && /[\w$]/.test(code[i - 1])) continue;
    let j = i + 3;
    while (j < code.length && /\s/.test(code[j])) j += 1;
    if (code.startsWith('?.', j)) { j += 2; while (j < code.length && /\s/.test(code[j])) j += 1; }
    if (code[j] === '(') n += 1;
  }
  return n;
}

/** The fault of one call of git by its things, or null: the word must read, and no file is written. `at` names the call. */
function gitFault(words, at) {
  const first = words[0]?.word === '-C' ? 2 : 0;
  const word = words[first]?.word;
  if (word === undefined) return `${at}: git is called with a word that is no plain letters`;
  if (!GIT_READS.includes(word)) return `${at}: git ${word} is no read`;
  if (word === 'remote' && words[first + 1]?.word !== 'get-url') return `${at}: git remote reads only with get-url after it`;
  return null;
}

/** The faults of a source by name: every call that is no read where the door would let it through. */
function faultsOf(source, name, reads = NOT_RUN.reads, noCalls = NO_CALL[name] ?? []) {
  const faults = [];
  const { calls, code } = callsOf(source, noCalls);
  if (/\bchild_process\b/.test(code)) faults.push(`${name} reaches for child_process: a command is started through ctx.run alone`);
  if (/\b(?:ctx|context)\s*(?:\?\.|\.)\s*run\b(?!\s*(?:\?\.)?\s*\()/.test(code)) faults.push(`${name} hands ctx.run on without calling it: such a call cannot be read here`);
  if (/\{[^{}]*\brun\b[^{}]*\}\s*=\s*(?:ctx|context)\b/.test(code)) faults.push(`${name} takes run out of ctx in braces: such a call cannot be read here`);
  if (/[\w$)\]]\s*(?:\?\.)?\s*\[\s*(['"`])run\1\s*\]/.test(code) || /\b(?:ctx|context)\s*(?:\?\.)?\s*\[/.test(code)) faults.push(`${name} reads a name in square brackets (run, or a thing of ctx): such a call cannot be read here`);
  if (throughCall(code)) faults.push(`${name} calls run through call, apply or bind: such a call cannot be read here`);
  for (const call of calls) {
    const at = `${name}, row ${call.row}`;
    if (call.cmd === undefined) { if (call.text !== DOOR) faults.push(`${at}: a call that does not name its command and its list in plain letters`); continue; }
    if (!reads.includes(call.cmd)) continue; // The door stops it under the flag: it is no read and is not let through.
    const words = call.things;
    if (call.cmd === 'git') {
      const fault = gitFault(words, at);
      if (fault !== null) faults.push(fault);
      if (words.some((t) => t.word !== undefined && /^--output\b/.test(t.word))) faults.push(`${at}: git is told to write a file (--output)`);
    } else if (call.cmd === 'ffprobe') {
      for (const t of words) if (t.word !== undefined && FFPROBE_WRITES.test(t.word)) faults.push(`${at}: ffprobe is told to write a file (${t.word})`);
    } else faults.push(`${at}: ${call.cmd} is let through by the door and this file holds no rule for it`);
  }
  for (const { row, why } of emptiedCode(source)) faults.push(`${name}, row ${row}: ${EMPTIED[why]}`);
  return faults;
}

const sources = LIBS.map((name) => ({ name, source: readFileSync(rootPath(name), 'utf8') }));

describe('the commands the gate\'s lines ask for through the door of --no-machine', () => {
  it('names every call to git in the three libraries as a read, and every call to ffprobe as one that writes no file', () => {
    expect(NOT_RUN.reads).toEqual(['git', 'ffprobe']);
    for (const { name, source } of sources) expect(faultsOf(source, name)).toEqual([]);
    const calls = sources.flatMap(({ name, source }) => callsOf(source, NO_CALL[name] ?? []).calls.map((call) => ({ name, ...call })));
    // Each library asks git for something, so a parse that found nothing would show; the words found are all of the list.
    for (const { name } of sources) expect(calls.filter((c) => c.name === name && c.cmd === 'git').length).toBeGreaterThan(0);
    const wordOf = (c) => c.things[c.things[0]?.word === '-C' ? 2 : 0].word;
    expect([...new Set(calls.filter((c) => c.cmd === 'git').map(wordOf))].sort().filter((w) => !GIT_READS.includes(w))).toEqual([]);
    expect(calls.filter((c) => c.cmd === 'ffprobe').length).toBeGreaterThan(0);
    // The one call with no command in plain letters is the door's own, once, in the gate's core.
    expect(calls.filter((c) => c.cmd === undefined).map((c) => [c.name, c.text])).toEqual([[LIBS[0], DOOR]]);
    // Every `run` with a bracket after it, on any receiver, is one of the calls found, or a check's own function, or a
    // row of NO_CALL: the three kinds add up to the count made a second way, letter by letter.
    for (const { name, source } of sources) {
      const got = callsOf(source, NO_CALL[name] ?? []);
      expect(got.calls.length + got.checks.length + got.letters.length, name).toBe(runsWithBracket(got.code));
      expect(got.letters.map((r) => r.text), name).toEqual(NO_CALL[name] ?? []);
    }
  });

  it('is caught by this check: a word of git that writes, a word that cannot be read, a file written, a command started beside the door', () => {
    const of = (text) => faultsOf(text, 'x');
    expect(of('const a = ctx.run(\'git\', [\'ls-files\', \'-z\']);')).toEqual([]);
    expect(of('const a = ctx.run(\'git\', [\'-C\', repo.path, \'remote\', \'get-url\', \'origin\']);')).toEqual([]);
    expect(of('const a = ctx.run(\'npm\', [\'run\', \'build\']);')).toEqual([]);
    expect(of('// ctx.run(\'git\', [\'push\'])\nconst a = 1;')).toEqual([]);
    expect(of('const a = ctx.run(\'git\', [\'push\', \'origin\', \'main\']);')).toEqual(['x, row 1: git push is no read']);
    expect(of('\nconst a = ctx.run(\'git\', [\'-C\', repo.path, \'commit\', \'-m\', \'x\']);')).toEqual(['x, row 2: git commit is no read']);
    expect(of('const a = ctx.run(\'git\', [\'remote\', \'add\', \'x\', url]);')).toEqual(['x, row 1: git remote reads only with get-url after it']);
    expect(of('const a = ctx.run(\'git\', [word, \'-z\']);')).toEqual(['x, row 1: git is called with a word that is no plain letters']);
    expect(of('const a = ctx.run(\'git\', [`${word}`]);')).toEqual(['x, row 1: git is called with a word that is no plain letters']);
    expect(of('const a = ctx.run(\'git\', [\'-C\', path, ...rest]);')).toEqual(['x, row 1: git is called with a word that is no plain letters']);
    expect(of('const a = ctx.run(\'git\', args);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = ctx.run(cmd, [\'ls-files\']);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = context.run(tool, list);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = ctx.run(\'git\', [\'diff\', \'--output=kit/PROGRESS.md\', \'HEAD\']);')).toEqual(['x, row 1: git is told to write a file (--output)']);
    expect(of('const a = ctx.run(\'ffprobe\', [\'-v\', \'error\', \'-o\', \'a.json\', file]);')).toEqual(['x, row 1: ffprobe is told to write a file (-o)']);
    // Handed on and then called alone: named as handed on, and the call alone is now found and judged as well.
    expect(of('const run = ctx.run;\nrun(\'git\', [\'push\']);')).toEqual(['x hands ctx.run on without calling it: such a call cannot be read here', 'x, row 2: git push is no read']);
    // The four ways that once read clean and uncounted (GC-30 point 2a). Each is found, counted and judged, or is a fault of its own.
    const found = (text) => callsOf(text).calls.map((call) => [call.row, call.cmd, call.things?.[0]?.word]);
    // 1. `run` taken out of ctx in braces, then called alone.
    expect(of('const { run } = ctx;\nrun(\'git\', [\'push\']);')).toEqual(['x takes run out of ctx in braces: such a call cannot be read here', 'x, row 2: git push is no read']);
    expect(of('const { read, run } = context;\nrun(\'git\', [\'ls-files\']);')).toEqual(['x takes run out of ctx in braces: such a call cannot be read here']);
    expect(of('const { run: go } = ctx;\ngo(\'git\', [\'push\']);')).toEqual(['x takes run out of ctx in braces: such a call cannot be read here']);
    expect(found('const { run } = ctx;\nrun(\'git\', [\'push\']);')).toEqual([[2, 'git', 'push']]);
    // 2. A receiver by another name.
    expect(of('const c = ctx;\nc.run(\'git\', [\'push\']);')).toEqual(['x, row 2: git push is no read']);
    expect(of('const a = other.run(\'git\', [\'-C\', path, \'commit\']);')).toEqual(['x, row 1: git commit is no read']);
    expect(of('const a = other.run(cmd, args);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = other.run(\'git\', [\'ls-files\']);')).toEqual([]);
    expect(found('const a = other.run(\'git\', [\'ls-files\']);')).toEqual([[1, 'git', 'ls-files']]);
    // 3. The name in square brackets, on ctx or on anything, in any quotes; and a thing of ctx read by a value.
    const brackets = 'x reads a name in square brackets (run, or a thing of ctx): such a call cannot be read here';
    expect(of('const a = ctx[\'run\'](\'git\', [\'push\']);')).toEqual([brackets]);
    expect(of('const a = other["run"](\'git\', [\'push\']);')).toEqual([brackets]);
    expect(of('const a = ctx?.[`run`](\'git\', [\'push\']);')).toEqual([brackets]);
    expect(of('const a = context[name](\'git\', [\'push\']);')).toEqual([brackets]);
    // A list that holds the word run is no such name.
    expect(of('const a = ctx.run(\'npm\', [\'run\']);')).toEqual([]);
    // 4. A question mark before the dot, or before the bracket.
    expect(of('const a = ctx?.run(\'git\', [\'push\']);')).toEqual(['x, row 1: git push is no read']);
    expect(of('const a = ctx.run?.(\'git\', [\'push\']);')).toEqual(['x, row 1: git push is no read']);
    expect(of('const a = ctx?.run;')).toEqual(['x hands ctx.run on without calling it: such a call cannot be read here']);
    expect(found('const a = ctx?.run(\'git\', [\'ls-files\']);\nconst b = ctx.run ?. (\'git\', [\'log\']);')).toEqual([[1, 'git', 'ls-files'], [2, 'git', 'log']]);
    // A check's own function is no call of the runner, and is counted as a check; the letters of a pattern are a call unless their row is named.
    expect(callsOf('const checks = [{ match: /a/, run(ctx) {\n  return run(context, line);\n} }];')).toMatchObject({ calls: [], checks: [{ row: 1 }, { row: 2 }], letters: [] });
    // The shape of a check with a dot, a question mark or a bracket before `run` is no check: it is a call that names
    // no command, as it was before every call was found (GC-37 point 1; the reader's finding).
    const noCommand = ['x, row 1: a call that does not name its command and its list in plain letters'];
    expect(of('const a = ctx.run(context, line);')).toEqual(noCommand);
    expect(of('const a = ctx?.run(context, line);')).toEqual(noCommand);
    expect(of('const a = other.run(ctx) {')).toEqual(noCommand);
    expect(of('const a = context\n  .run(context, line);')).toEqual(['x, row 2: a call that does not name its command and its list in plain letters']);
    expect(of('const a = things[0]\n  run(context, line);')).toEqual(['x, row 2: a call that does not name its command and its list in plain letters']);
    expect(callsOf('const a = ctx.run(context, line);')).toMatchObject({ calls: [{ row: 1 }], checks: [] });
    // Each of the marks by itself: a question mark, a round bracket opening and closing, a square bracket opening.
    expect(of('const a = ok ? run(context, line) : null;')).toEqual(noCommand);
    expect(of('const a = wrap(run(context, line));')).toEqual(noCommand);
    expect(of('if (ok) run(context, line);')).toEqual(noCommand);
    expect(of('const a = [run(context, line)];')).toEqual(noCommand);
    // Alone, the two shapes are still a check's own, as in the libraries: after a comma where it is written, after `=` where the gate calls it.
    expect(of('const checks = [{ match: /a/, run(ctx) {\n  got = run(context, line);\n} }];')).toEqual([]);
    // Handed ctx first in any other shape, it is a call that names no command.
    expect(of('const a = other.run(ctx, \'git\', [\'push\']);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = run(context, \'git\', [\'push\']);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const m = /npm (?:run ([a-z]*))/.exec(words);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(faultsOf('const m = /npm (?:run ([a-z]*))/.exec(words);', 'x', NOT_RUN.reads, ['const m = /npm (?:run ([a-z]*))/.exec(words);'])).toEqual([]);
    // The second count sees what the reading sees, and a `run` inside a longer name is neither's.
    expect(runsWithBracket('run(a); x.run (b); y?.run(c); z.run?.(d); rerun(e); runs(f); run; npm run build')).toBe(4);
    expect(of('import { spawnSync } from \'node:child_process\';')).toEqual(['x reaches for child_process: a command is started through ctx.run alone']);
    expect(faultsOf('const a = ctx.run(\'tar\', [\'-x\']);', 'x', ['git', 'ffprobe', 'tar'])).toEqual(['x, row 1: tar is let through by the door and this file holds no rule for it']);
    // On the libraries themselves: one read of each turned into a write is named by its row.
    for (const { name, source } of sources) {
      const turned = source.replace(/ctx\.run\('git', \['(?:ls-files|cat-file)'/, 'ctx.run(\'git\', [\'update-ref\'');
      expect(turned).not.toBe(source);
      const faults = faultsOf(turned, name);
      expect(faults.length).toBe(1);
      expect(faults[0]).toMatch(new RegExp(`^${name.replace(/[.]/g, '\\.')}, row \\d+: git update-ref is no read$`));
    }
    // The door's row taken out of its place, or written another way, is named.
    const [core] = sources;
    expect(faultsOf(core.source.replace(DOOR, '    return ctx.run(cmd, args);'), core.name)).toEqual([expect.stringMatching(/: a call that does not name its command and its list in plain letters$/)]);
  });
});

// The mend of the reader's finding (the lead's rulings GC-40 point 3, GC-41 points 1 to 3 and GC-42 points 1 and 2).
// Before it the text before `run` was read as it stands, so a comment between the dot and `run` put a letter that is no
// mark last, and the hidden call read as a check's own function: one check, no call, no fault.
describe('a call hidden behind a comment, and the numbers of each library', () => {
  /** How a made text reads: its checks, its calls, and its faults. */
  const reading = (text) => { const got = callsOf(text); return { checks: got.checks.length, calls: got.calls.length, faults: faultsOf(text, 'x') }; };
  const readings = (rows) => Object.fromEntries(Object.entries(rows).map(([what, text]) => [what, reading(text)]));
  /** A call that names no command, found at a row: what each hidden call must read as. */
  const noCommandAt = (row) => ({ checks: 0, calls: 1, faults: [`x, row ${row}: a call that does not name its command and its list in plain letters`] });
  const check = { checks: 1, calls: 0, faults: [] };
  /** The made rows that fool every reading at once: the limit said in the head's words, shapes (1) and (2). */
  const FOOLS_BOTH = "const p = /'/, u = 'a/*', a = ctx. /* note */ run(context, line);";
  const FOOLS_BOTH_OVER_ROWS = "const u = 'a/*';\nconst p = /'/; const a = ctx. /* a\n  b /* c */ run(context, line);";

  it('holds the calls of the runner, the checks and the rows of NO_CALL of each library by their number', () => {
    expect(Object.keys(HELD)).toEqual(LIBS);
    const counted = Object.fromEntries(sources.map(({ name, source }) => { const got = callsOf(source, NO_CALL[name] ?? []); return [name, { calls: got.calls.length, checks: got.checks.length, letters: got.letters.length }]; }));
    expect(counted).toEqual(HELD);
    // A call hidden behind a comment, laid into each library in memory, is a fault; and one more check's own function, laid in, moves the number.
    for (const { name, source } of sources) {
      const hidden = faultsOf(`${source}\nconst a = ctx. /* note */ run(context, line);\n`, name);
      expect(hidden, name).toEqual([expect.stringMatching(/, row \d+: a call that does not name its command and its list in plain letters$/)]);
      expect(callsOf(`${source}\nconst more = [{ match: /a/, run(ctx) {\n} }];\n`, NO_CALL[name] ?? []).checks.length, name).toBe(HELD[name].checks + 1);
    }
  });

  it('takes a call hidden behind a comment for no check, laid in as a row of its own after any row of any library', () => {
    // Nothing that stands above hides it: each row of each library is tried as the row above the hidden call. Read from
    // the top alone, both readings were fooled after 127 rows of tools/lib/gate-core.mjs (measured at the mend).
    for (const { name, source } of sources) {
      const rows = codeOf(source).split('\n');
      const taken = [];
      let above = '';
      rows.forEach((row, i) => { above += `${row}\n`; if (standsAlone(`${above}const a = ctx. /* note */ `)) taken.push(i + 1); });
      expect(rows.length, name).toBeGreaterThan(500);
      expect(taken, name).toEqual([]);
    }
  });

  it('reads the six shapes of a call hidden behind a comment, and two more, as a call that names no command: each read as a check before the mend', () => {
    expect(readings({
      'a comment in the row, between the dot and run': 'const a = ctx./* note */run(context, line);',
      'a comment to the row\'s end after the dot, run on the next row': 'const a = ctx. // note\n  run(context, line);',
      'a comment on both sides of the dot': 'const a = ctx /* one */ . /* two */ run(context, line);',
      'a comment that runs over a row end': 'const a = ctx. /* note\n  more */ run(context, line);',
      'another receiver, in the shape as it is written': 'const a = other. /* note */ run(ctx) {',
      'a question mark before the dot': 'const a = ctx?. /* note */ run(context, line);',
      // A seventh, which the start at the near row misses and the start at the top catches.
      'a comment over a row end that holds an opening mark in its last row': 'const a = ctx. /* a\n  b /* c */ run(context, line);',
      // An eighth, which the start at the top misses: `codeOf` empties the row the comment opens on, so its end stands with no opening.
      'the dot at a row\'s end, then a comment that opens on a row of its own and closes before run': 'const a = ctx.\n/* note\n  more */ run(context, line);',
    })).toEqual({
      'a comment in the row, between the dot and run': noCommandAt(1),
      'a comment to the row\'s end after the dot, run on the next row': noCommandAt(2),
      'a comment on both sides of the dot': noCommandAt(1),
      'a comment that runs over a row end': noCommandAt(2),
      'another receiver, in the shape as it is written': noCommandAt(1),
      'a question mark before the dot': noCommandAt(1),
      'a comment over a row end that holds an opening mark in its last row': noCommandAt(2),
      'the dot at a row\'s end, then a comment that opens on a row of its own and closes before run': noCommandAt(3),
    });
  });

  it('reads a comment before the dot alone as it did: a call that names no command, a fault before the mend as well', () => {
    expect(reading('const a = ctx /* one */ .run(context, line);')).toEqual(noCommandAt(1));
  });

  it('is not fooled by a comment mark in quotes, nor by a quote mark in a pattern: one reading sees what the other misses', () => {
    const rows = {
      'a slash and a star in quotes on an earlier row': "const u = 'a/*';\nconst a = ctx. /* note */ run(context, line);",
      'a slash and a star in a template on an earlier row': 'const u = `a/*`;\nconst a = ctx. /* note */ run(context, line);',
      'two slashes in quotes earlier in the row': "const a = ['https://x', ctx. /* note */ run(context, line)];",
      'two slashes in quotes, the comment to the row\'s end': "const a = ['https://x', ctx. // note\n  run(context, line)];",
      'a pattern that holds one quote mark': "const p = /'/; const a = ctx. /* note */ run(context, line);",
      // Rows above that would fool both readings if they were read from the top: the plain one from the quoted mark on, the other from the pattern's quote on.
      'a quoted comment mark and a pattern that holds a template\'s quote, on rows above': "const u = 'a/*';\nconst b = 1;\nconst p = /`/;\nconst a = ctx. /* note */ run(context, line);",
    };
    expect(readings(rows)).toEqual({
      'a slash and a star in quotes on an earlier row': noCommandAt(2),
      'a slash and a star in a template on an earlier row': noCommandAt(2),
      'two slashes in quotes earlier in the row': noCommandAt(1),
      'two slashes in quotes, the comment to the row\'s end': noCommandAt(2),
      'a pattern that holds one quote mark': noCommandAt(1),
      'a quoted comment mark and a pattern that holds a template\'s quote, on rows above': noCommandAt(4),
    });
    // Each reading by itself misses some of them, which is why both are asked. The text before the hidden run, read each way:
    const lastOf = (read, text) => read(text.slice(0, text.lastIndexOf('run('))).trimEnd().slice(-1);
    const ends = (read) => Object.values(rows).map((text) => lastOf(read, text)).join('');
    expect(ends(plainOf)).toBe('aa::.a');
    expect(ends(quotedOf)).toBe('....//');
    // Read from the near row upward, each of them ends in the dot by one reading at the least.
    for (const [what, text] of Object.entries(rows)) expect([plainOf, quotedOf].map((read) => lastFromNear(text.slice(0, text.lastIndexOf('run(')), read)), what).toContain('.');
    // A comment's end whose opening stands nowhere above reads as a dot, and nothing at all before `run` as nothing.
    expect(lastFromNear('more */ ', plainOf)).toBe('.');
    expect(reading('more */ run(context, line);')).toEqual(noCommandAt(1));
    expect(lastFromNear('\n  ', plainOf)).toBe('');
    expect(lastFromNear('const a = [\n  // a note\n  ', quotedOf)).toBe('[');
    // The two readings on small texts of their own.
    expect(plainOf('a /* b */ c // d\ne /* f\ng */ h')).toBe('a  c \ne  h');
    expect(quotedOf('a /* b */ c // d\ne /* f\ng */ h')).toBe('a  c \ne  h');
    expect(quotedOf("a = 'x/*y'; // z\nb = \"//\"; c = `/*\n*/`; d")).toBe("a = 'x/*y'; \nb = \"//\"; c = `/*\n*/`; d");
    expect(quotedOf("a = 'it\\'s /*'; /* b */ c")).toBe("a = 'it\\'s /*';  c");
    expect(quotedOf('a /* never closed')).toBe('a /* never closed');
  });

  it('the other side: a check\'s own function after a comment that ends in a mark is a check, where it was a false alarm before the mend; and the two false alarms the mend brings', () => {
    expect(readings({
      'after a comment to the row\'s end whose last letter is a dot': 'const checks = [{ match: /a/, // see (kit).\n  run(ctx) {\n} }];',
      'after a comment to the row\'s end whose last letter is a bracket': 'const checks = [{ match: /a/, // see (kit)\n  run(ctx) {\n} }];',
      'after a comment between marks that ends in a dot': 'const checks = [{ match: /a/, /* kit. */\n  run(ctx) {\n} }];',
      'after quoted words that hold two slashes and a bracket, and a comment': "const checks = [{ match: /a/, at: 'https://x.org/(a)', // note\n  run(ctx) {\n} }];",
      'after quoted words that hold a slash and a star': "const checks = [{ match: /a/, at: 'src/*.', run(ctx) {\n} }];",
    })).toEqual({
      'after a comment to the row\'s end whose last letter is a dot': check,
      'after a comment to the row\'s end whose last letter is a bracket': check,
      'after a comment between marks that ends in a dot': check,
      'after quoted words that hold two slashes and a bracket, and a comment': check,
      'after quoted words that hold a slash and a star': check,
    });
    // Two false alarms the mend brings, both by the start at the near row, both on the safe side: a check's own
    // function read as a call that names no command, where it read as a check before the mend. Said in the head's words.
    expect(readings({
      'after a pattern that holds one quote mark and a comment between marks, all on its row': "const checks = [{ match: /don't/, /* kit */ run(ctx) {\n} }];",
      'after a comment over rows that opens on a row of its own, its last row opening with no star': 'const checks = [{ match: /a/,\n  /* kit\n  more */\n  run(ctx) {\n} }];',
    })).toEqual({
      'after a pattern that holds one quote mark and a comment between marks, all on its row': noCommandAt(1),
      'after a comment over rows that opens on a row of its own, its last row opening with no star': noCommandAt(4),
    });
    // The same two, written as the libraries write them, are checks.
    expect(reading("const checks = [{ match: /don't/, // kit\n  run(ctx) {\n} }];")).toEqual(check);
    expect(reading('const checks = [{ match: /a/,\n  /* kit\n   * more */\n  run(ctx) {\n} }];')).toEqual(check);
    // Alone, the two shapes are a check's own, as before.
    expect(reading('const checks = [{ match: /a/, run(ctx) {\n  got = run(context, line);\n} }];')).toEqual({ checks: 2, calls: 0, faults: [] });
  });

  it('THE LIMIT, held as made rows: two shapes fool every reading at once and read as a check; the number of the library catches each', () => {
    // Said in the head's words. If one of these ever reads as a fault, that limit is gone and those words are set right.
    const [core] = sources;
    for (const [what, text] of Object.entries({ 'all on one row': FOOLS_BOTH, 'over a row end, with rows above that fool the start at the top': FOOLS_BOTH_OVER_ROWS })) {
      expect(reading(text), what).toEqual(check);
      const laidIn = `${core.source}\n${text}\n`;
      expect(faultsOf(laidIn, core.name), what).toEqual([]);
      const got = callsOf(laidIn, NO_CALL[core.name] ?? []);
      expect({ calls: got.calls.length, checks: got.checks.length, letters: got.letters.length }, what).toEqual({ ...HELD[core.name], checks: 27 });
    }
    expect(HELD[core.name].checks).toBe(26);
    // The second shape with nothing above it that fools the start at the top is a fault, by that start; and so it is
    // with one of the two things above it alone, since one reading from the top then still sees the dot.
    expect(reading('const a = ctx. /* a\n  b /* c */ run(context, line);')).toEqual(noCommandAt(2));
    expect(reading("const u = 'a/*';\nconst a = ctx. /* a\n  b /* c */ run(context, line);")).toEqual(noCommandAt(3));
    expect(reading("const p = /'/; const a = ctx. /* a\n  b /* c */ run(context, line);")).toEqual(noCommandAt(2));
  });

  it('asks the text as it stands on run\'s own row as a fifth way (the reader\'s WAY Q): a plain call after a pattern that holds two slashes is a fault again, as it was before the mend of GC-40', () => {
    // The fault of the mend of GC-40 (the reader's finding of Dec 14, 2026): both readings of the comments take two
    // slashes inside a pattern for a comment to the row's end, from either start, and so read the dot before `run`
    // away. Before that mend the text was asked as it stands, and each of these two was a call that names no command;
    // after it each read as a check, with no fault. No comment stands in either row.
    const rows = {
      'a plain call after a pattern that holds two slashes, in the shape as the gate calls it': 'const p = /\\/\\//, a = ctx.run(context, line);',
      'the same on another receiver, in the shape as it is written': 'const p = /\\/\\//, a = other.run(ctx) {',
    };
    expect(readings(rows)).toEqual({
      'a plain call after a pattern that holds two slashes, in the shape as the gate calls it': noCommandAt(1),
      'the same on another receiver, in the shape as it is written': noCommandAt(1),
    });
    // Each of the four ways that read comments is fooled by both rows; the fifth alone sees the dot.
    for (const [what, text] of Object.entries(rows)) {
      const before = text.slice(0, text.lastIndexOf('run('));
      expect(WAYS.map((last) => NO_CHECK_AFTER.test(last(before))), what).toEqual([false, false, false, false]);
      expect(lastOnOwnRow(before), what).toBe('.');
    }
    // Laid into each library as a row of its own, each is the one fault more.
    for (const { name, source } of sources) {
      for (const text of Object.values(rows)) expect(faultsOf(`${source}\n${text}\n`, name), name).toEqual([expect.stringMatching(/, row \d+: a call that does not name its command and its list in plain letters$/)]);
    }
    // The fifth way on small texts of its own: run's own row alone, as it stands; a comment is not read, a row above is not asked.
    expect(lastOnOwnRow('const a = ctx?.')).toBe('.');
    expect(lastOnOwnRow('const a = [ ')).toBe('[');
    expect(lastOnOwnRow('const a = ctx. /* note */ ')).toBe('/');
    expect(lastOnOwnRow('const a = ctx.\n  ')).toBe('');
    expect(lastOnOwnRow('const checks = [{ match: /a/, // see (kit).\n  ')).toBe('');
    expect(lastOnOwnRow('')).toBe('');
  });

  it('THE LIMIT of the fifth way, held as made rows: the row\'s end between the dot and run after such a pattern, and two shapes with no quote mark, read as a check; the number alone catches each', () => {
    // Said in the head's words. If one of these ever reads as a fault, that limit is gone and those words are set right.
    // The first holds no comment at all: it was a fault before the mend of GC-40, which asked the text as it stands
    // over the row's end, and the fifth way does not give it back. Standing after a check of a made library it is one
    // check more, with no fault. (Laid into tools/lib/gate-core.mjs as that file stands it is a fault, measured Dec 15,
    // 2026, but by what stands above it there, which fools the start at the top another way: by no rule, so not held.)
    const OVER_THE_ROW_END = 'const p = /\\/\\//, a = ctx.\nrun(context, line);';
    expect(reading(OVER_THE_ROW_END)).toEqual(check);
    expect(reading(`const checks = [{ match: /a/, run(ctx) {\n} }];\n${OVER_THE_ROW_END}\n`)).toEqual({ checks: 2, calls: 0, faults: [] });
    // The other two hide the call behind a comment, with no quote mark in the row; they read as a check before that
    // mend and after it alike (the reader's finding of Dec 14, 2026). Laid into a library, its number counts one more.
    const [core] = sources;
    for (const [what, text] of Object.entries({
      'a pattern, a product, and a call hidden behind a comment': 'const p = /a/*2, a = ctx. /* note */ run(context, line);',
      'a pattern that holds a slash and a star, and a call hidden behind a comment': 'const p = /\\/*/, a = ctx. /* note */ run(context, line);',
    })) {
      expect(reading(text), what).toEqual(check);
      const laidIn = `${core.source}\n${text}\n`;
      expect(faultsOf(laidIn, core.name), what).toEqual([]);
      const got = callsOf(laidIn, NO_CALL[core.name] ?? []);
      expect({ calls: got.calls.length, checks: got.checks.length, letters: got.letters.length }, what).toEqual({ ...HELD[core.name], checks: 27 });
    }
    expect(HELD[core.name].checks).toBe(26);
  });
});

/** The names a source takes from child_process by an import in braces, and the rows of its code that name child_process at all. */
function fromChildProcess(source) {
  const rows = codeOf(source).split('\n');
  const naming = rows.filter((row) => /child_process/.test(row));
  const names = naming.flatMap((row) => { const m = /^import \{([^}]*)\} from '(?:node:)?child_process';$/.exec(row); return m ? m[1].split(',').map((n) => n.trim()).filter(Boolean) : [null]; });
  return { names, naming };
}

/** The rows of a source's code, import rows left out, that hold one of the names. */
const rowsNaming = (source, names) => codeOf(source).split('\n').filter((row) => !/^import\b/.test(row) && names.some((name) => new RegExp(`\\b${name}\\b`).test(row)));

/** The faults of the gate's command: it takes spawnSync alone from child_process, and names it in one row, the runner's. */
function gateFaults(source, name = GATE) {
  const faults = [];
  const { names } = fromChildProcess(source);
  if (JSON.stringify(names) !== JSON.stringify(['spawnSync'])) faults.push(`${name} takes from child_process something other than spawnSync alone, in braces`);
  const rows = rowsNaming(source, ['spawnSync', 'child_process']);
  if (JSON.stringify(rows) !== JSON.stringify([RUNNER])) faults.push(`${name} names spawnSync or child_process in ${rows.length} row(s), and not in the runner's one row alone`);
  return faults;
}

/**
 * The faults of tools/lib/record.mjs, which starts git by a function of its own beside the door. Its shape: it takes
 * execFileSync alone from child_process; one row starts a command, RECORD_START, and it starts git; that row stands in
 * the function RECORD_OPENS; and every other place its code names `git` is a call of that function with a list in
 * plain letters, held to the words of git that read as the calls of the runner are.
 */
function recordFaults(source, name = RECORD) {
  const faults = [];
  const { names } = fromChildProcess(source);
  if (JSON.stringify(names) !== JSON.stringify(['execFileSync'])) faults.push(`${name} takes from child_process something other than execFileSync alone, in braces`);
  const starts = rowsNaming(source, ['execFileSync', 'child_process']);
  if (JSON.stringify(starts) !== JSON.stringify([RECORD_START])) faults.push(`${name} names execFileSync or child_process in ${starts.length} row(s), and not in its one row that starts git alone`);
  const rows = source.split('\n');
  const code = codeOf(source);
  const at = rows.indexOf(RECORD_START);
  const opens = at === -1 ? undefined : rows.slice(0, at).reverse().find((row) => /^(?:export\s+)?(?:async\s+)?function\b/.test(row));
  if (opens !== RECORD_OPENS) faults.push(`${name}: the row that starts git does not stand in ${RECORD_OPENS}`);
  for (const m of code.matchAll(/\bgit\b/g)) {
    const row = code.slice(0, m.index).split('\n').length;
    if (rows[row - 1] === RECORD_OPENS || rows[row - 1] === RECORD_START) continue;
    const where = `${name}, row ${row}`;
    const rest = code.slice(m.index + m[0].length);
    const list = rest.startsWith('([') ? listAt(rest, 1) : null;
    if (list === null || !rest.slice(1 + list.length).startsWith(')')) { faults.push(`${where}: git is named and is not called with one list in plain letters`); continue; }
    const words = thingsOf(list);
    const fault = gitFault(words, where);
    if (fault !== null) faults.push(fault);
    if (words.some((t) => t.word !== undefined && /^--output\b/.test(t.word))) faults.push(`${where}: git is told to write a file (--output)`);
  }
  return faults;
}

/** Every file the gate's command loads: tools/gate.mjs and what it imports by a path, and what those import. `read` gives a file's text. */
function loadedBy(start, read) {
  const files = new Map();
  const queue = [start];
  while (queue.length > 0) {
    const file = queue.shift();
    if (files.has(file)) continue;
    const source = read(file);
    files.set(file, source);
    const code = codeOf(source);
    for (const m of code.matchAll(/(?:^|\n)\s*(?:import|export)\b[^;'"`]*?\bfrom\s*['"](\.[^'"]*)['"]|(?:^|\n)\s*import\s*['"](\.[^'"]*)['"]/g)) {
      const parts = file.split('/').slice(0, -1);
      for (const part of (m[1] ?? m[2]).split('/')) { if (part === '..') parts.pop(); else if (part !== '.') parts.push(part); }
      queue.push(parts.join('/'));
    }
  }
  return files;
}

/**
 * The faults of the files the gate's command loads, a Map of name to text: a file loaded by a value, which the walk
 * cannot follow; child_process named in a file that is neither the command nor tools/lib/record.mjs; and, beside the
 * three libraries, `run` with a bracket after it or `run` after a dot, since the runner is called in the three alone.
 */
function walkFaults(files) {
  const faults = [];
  for (const lib of [...LIBS, RECORD]) if (!files.has(lib)) faults.push(`${lib} is not among the files the gate's command loads`);
  for (const [name, source] of files) {
    const code = codeOf(source);
    if (/\bimport\s*\(/.test(code) || /\brequire\b|createRequire/.test(code)) faults.push(`${name} loads a file by a call (import or require): the walk cannot follow it`);
    if (/child_process/.test(code) && name !== GATE && name !== RECORD) faults.push(`${name} reaches for child_process`);
    if (!LIBS.includes(name) && (runsWithBracket(code) > 0 || /\.\s*run\b/.test(code))) faults.push(`${name} holds run with a bracket after it, or run after a dot: the runner is called in the three libraries alone`);
    if (!LIBS.includes(name) && throughCall(code)) faults.push(`${name} calls run through call, apply or bind: the runner is called in the three libraries alone`);
    for (const { row, why } of emptiedCode(source)) faults.push(`${name}, row ${row}: ${EMPTIED[why]}`);
  }
  return faults;
}

describe('what the gate\'s command loads beside the three libraries (the lead\'s ruling GC-30 point 2b)', () => {
  const real = (file) => readFileSync(rootPath(file), 'utf8');
  const files = loadedBy(GATE, real);

  it('walks every file tools/gate.mjs imports: the command and tools/lib/record.mjs alone reach for child_process, and no other file calls the runner', () => {
    expect(walkFaults(files)).toEqual([]);
    // The command and tools/lib/record.mjs do name child_process, so a walk that read nothing would show.
    expect([...files].filter(([, source]) => /child_process/.test(codeOf(source))).map(([name]) => name).sort()).toEqual([RECORD, GATE].sort());
    expect(files.size).toBeGreaterThan(LIBS.length + 2);
    expect(gateFaults(files.get(GATE))).toEqual([]);
  });

  it('holds every start of git in tools/lib/record.mjs to a word of git that reads', () => {
    const source = files.get(RECORD);
    expect(recordFaults(source)).toEqual([]);
    // What it asks git today, so that a reading that found nothing would show: the commit, the state of the tracked files, the branch.
    const asked = [...codeOf(source).matchAll(/\bgit\(\[([^\]]*)\]\)/g)].map((m) => m[1]);
    expect(asked).toEqual(["'rev-parse', 'HEAD'", "'status', '--porcelain', '--untracked-files=no'", "'rev-parse', '--abbrev-ref', 'HEAD'"]);
  });

  it('is caught by this check: a second start, another thing taken from child_process, git handed on, a word of git that writes', () => {
    const record = files.get(RECORD);
    const gate = files.get(GATE);
    const one = (faults, pattern) => { expect(faults.length).toBe(1); expect(faults[0]).toMatch(pattern); };
    // tools/lib/record.mjs, one read turned into a write: named by its row.
    const turned = record.replace("git(['status', '--porcelain', '--untracked-files=no'])", "git(['commit', '-m', 'x'])");
    expect(turned).not.toBe(record);
    one(recordFaults(turned), /^tools\/lib\/record\.mjs, row \d+: git commit is no read$/);
    one(recordFaults(`${record}\nconst a = git(['push', 'origin', 'main']);\n`), /: git push is no read$/);
    one(recordFaults(`${record}\nconst a = git(['remote', 'add', 'x', url]);\n`), /: git remote reads only with get-url after it$/);
    one(recordFaults(`${record}\nconst a = git(['diff', '--output=kit/PROGRESS.md']);\n`), /: git is told to write a file \(--output\)$/);
    one(recordFaults(`${record}\nconst a = git([word]);\n`), /: git is called with a word that is no plain letters$/);
    one(recordFaults(`${record}\nconst a = git(args);\n`), /: git is named and is not called with one list in plain letters$/);
    one(recordFaults(`${record}\nconst a = git(['log'], more);\n`), /: git is named and is not called with one list in plain letters$/);
    one(recordFaults(`${record}\nexport { git };\n`), /: git is named and is not called with one list in plain letters$/);
    one(recordFaults(`${record}\nconst go = git;\n`), /: git is named and is not called with one list in plain letters$/);
    // A second start, or the one start written another way, or in another function.
    one(recordFaults(`${record}\nconst a = execFileSync('rm', ['-rf', 'out']);\n`), /names execFileSync or child_process in 2 row\(s\)/);
    expect(recordFaults(record.replace(RECORD_START, RECORD_START.replace("'git'", 'cmd'))).length).toBeGreaterThan(0);
    expect(recordFaults(record.replace("import { execFileSync } from 'node:child_process';", "import { execFileSync, spawn } from 'node:child_process';"))).toEqual(['tools/lib/record.mjs takes from child_process something other than execFileSync alone, in braces']);
    expect(recordFaults(record.replace("import { execFileSync } from 'node:child_process';", "import * as cp from 'node:child_process';")).length).toBeGreaterThan(0);
    expect(recordFaults(record.replace(RECORD_OPENS, 'export function start(args) {'))).toContain(`tools/lib/record.mjs: the row that starts git does not stand in ${RECORD_OPENS}`);
    // A comment row that names git is no call and no fault.
    expect(recordFaults(`${record}\n// git(['push']) is never asked here\n`)).toEqual([]);
    // tools/gate.mjs: a second start beside the runner, or another thing taken from child_process.
    one(gateFaults(`${gate}\nspawnSync('git', ['push']);\n`), /names spawnSync or child_process in 2 row\(s\)/);
    expect(gateFaults(gate.replace("import { spawnSync } from 'node:child_process';", "import { spawnSync, execSync } from 'node:child_process';"))).toEqual(['tools/gate.mjs takes from child_process something other than spawnSync alone, in braces']);
    expect(gateFaults(gate.replace(RUNNER, RUNNER.replace('spawnSync(cmd, args,', "spawnSync('sh', ['-c', cmd],"))).length).toBe(1);
    expect(gateFaults(gate.replace(RUNNER, RUNNER.replace("args[1] === 'run'", "args[1] === 'watch'")))).toHaveLength(1);
    expect(gateFaults(gate.replace(RUNNER, RUNNER.replace('REAL_COMMANDS_START:', 'WRONG_SWITCH:')))).toHaveLength(1);
    // The walk over the real files with one of them changed: each change is named, and by the file's name.
    const other = [...files.keys()].find((name) => name !== GATE && name !== RECORD && !LIBS.includes(name));
    const withMore = (name, more) => loadedBy(GATE, (file) => (file === name ? `${real(file)}\n${more}\n` : real(file)));
    expect(walkFaults(withMore(other, "import { execSync } from 'node:child_process';"))).toEqual([`${other} reaches for child_process`]);
    expect(walkFaults(withMore(LIBS[1], "import { execSync } from 'node:child_process';"))).toEqual([`${LIBS[1]} reaches for child_process`]);
    expect(walkFaults(withMore(other, "const cp = await import('node:child_' + 'process');"))).toEqual([`${other} loads a file by a call (import or require): the walk cannot follow it`]);
    expect(walkFaults(withMore(other, "const cp = createRequire(import.meta.url)('node:child_' + 'process');"))).toEqual([`${other} loads a file by a call (import or require): the walk cannot follow it`]);
    expect(walkFaults(withMore(other, "const a = ctx.run('git', ['push']);"))).toEqual([`${other} holds run with a bracket after it, or run after a dot: the runner is called in the three libraries alone`]);
    expect(walkFaults(withMore(RECORD, 'const go = ctx.run;'))).toEqual([`${RECORD} holds run with a bracket after it, or run after a dot: the runner is called in the three libraries alone`]);
    expect(walkFaults(withMore(GATE, "run('git', ['push']);"))).toEqual([`${GATE} holds run with a bracket after it, or run after a dot: the runner is called in the three libraries alone`]);
    // A new file the command comes to load is walked too, and is held as the others are.
    const added = loadedBy(GATE, (file) => (file === 'tools/lib/made.mjs' ? "import { exec } from 'node:child_process';" : file === other ? `${real(file)}\nimport './made.mjs';\n` : real(file)));
    expect(other.startsWith('tools/lib/')).toBe(true);
    expect(walkFaults(added)).toEqual(['tools/lib/made.mjs reaches for child_process']);
    expect(walkFaults(new Map([[GATE, real(GATE)]])).length).toBe(LIBS.length + 1);
    // The walk: a file reached through two others is read once, a path with dots is followed, and a file named in a comment is not.
    const made = { 'tools/a.mjs': "import { b } from './lib/b.mjs';\nimport './lib/c.mjs';\n// import { z } from './z.mjs';", 'tools/lib/b.mjs': "export { c } from './c.mjs';\nimport { d } from '../d.mjs';", 'tools/lib/c.mjs': "import { readFileSync } from 'node:fs';", 'tools/d.mjs': 'import { b } from "./lib/b.mjs";' };
    expect([...loadedBy('tools/a.mjs', (file) => made[file]).keys()]).toEqual(['tools/a.mjs', 'tools/lib/b.mjs', 'tools/lib/c.mjs', 'tools/d.mjs']);
  });
});

describe('three more rules of the reading (the lead\'s rulings GC-41 and GC-42, the second of three commits)', () => {
  const of = (text) => faultsOf(text, 'x');
  const real = (file) => readFileSync(rootPath(file), 'utf8');
  const files = loadedBy(GATE, real);
  const other = [...files.keys()].find((name) => name !== GATE && name !== RECORD && !LIBS.includes(name));
  const withMore = (name, more) => loadedBy(GATE, (file) => (file === name ? `${real(file)}\n${more}\n` : real(file)));

  it('(a) ffprobe told to write its report is a fault, as -o is: each of the two words in every way ffprobe itself takes it', () => {
    const told = (word) => `x, row 1: ffprobe is told to write a file (${word})`;
    const call = (words) => `const a = ctx.run('ffprobe', ['-v', 'error', ${words}, file]);`;
    expect(of(call("'-show_format'"))).toEqual([]);
    expect(of(call("'-o', 'a.json'"))).toEqual([told('-o')]);
    expect(of(call("'-report'"))).toEqual([told('-report')]);
    // The other ways ffprobe takes the two words, each measured with ffprobe itself (version 8.0.1, Dec 14, 2026): a
    // word with `no` before it and a word with a colon and more after it wrote the same file.
    for (const word of ['-noreport', '-report:x', '-o:x', '-noo']) expect(of(call(`'${word}'`)), word).toEqual([told(word)]);
    expect(of(call("'-report', '-o', 'a.json'"))).toEqual([told('-report'), told('-o')]);
    // Words that only begin alike write no file: -of names the form of the answer, as the gate's own call does.
    for (const word of ['-of', '-output_format', '-reports', '--report', '-noprivate', 'report', '-o_x']) expect(of(call(`'${word}'`)), word).toEqual([]);
    // A command the door stops is not judged, as before.
    expect(of("const a = ctx.run('npm', ['run', '-report']);")).toEqual([]);
    // Laid into each library, the word is named by its row.
    for (const { name, source } of sources) expect(faultsOf(`${source}\nconst a = ctx.run('ffprobe', ['-report', file]);\n`, name), name).toEqual([expect.stringMatching(/, row \d+: ffprobe is told to write a file \(-report\)$/)]);
    // THE LIMIT, held as made rows: a word that is no plain letters in single quotes is not judged, for ffprobe as for git.
    expect(of(call('option'))).toEqual([]);
    expect(of(call('"-report"'))).toEqual([]);
  });

  it('(b) run called through call, apply or bind is a fault, on any receiver and on none', () => {
    const through = 'x calls run through call, apply or bind: such a call cannot be read here';
    const handsOn = 'x hands ctx.run on without calling it: such a call cannot be read here';
    expect(of("c.run.call(c, 'git', ['push']);")).toEqual([through]);
    expect(of("c.run.apply(c, ['git', ['push']]);")).toEqual([through]);
    expect(of("const go = c.run.bind(c);\ngo('git', ['push']);")).toEqual([through]);
    expect(of("other?.run?.call(other, 'git', ['push']);")).toEqual([through]);
    expect(of("this.run . apply(this, list);")).toEqual([through]);
    expect(of("run.call(c, 'git', ['push']);")).toEqual([through]);
    // On ctx and context it was a fault before, by another name; it is now both.
    expect(of("ctx.run.call(ctx, 'git', ['push']);")).toEqual([handsOn, through]);
    expect(of("const go = context.run.bind(context);")).toEqual([handsOn, through]);
    // A row end or a comment of either kind between `run` and the word hides nothing.
    expect(of("c.run\n  .call(c, 'git', ['push']);")).toEqual([through]);
    expect(of("c.run /* note */ . /* note */ call(c, 'git', ['push']);")).toEqual([through]);
    expect(of("c.run // note\n  .call(c, 'git', ['push']);")).toEqual([through]);
    // Not such: another name that only holds the letters, a call of the runner whose answer is then asked, a comment row.
    for (const text of ["rerun.call(c, 'a');", "c.runner.call(c, 'a');", "c.run_.call(c, 'a');", "const a = c.run('git', ['ls-files']).call;", "c.call(run);", 'const a = run.called;', "// c.run.call(c, 'git', ['push']);"]) expect(of(text), text).toEqual([]);
    // A false alarm on the safe side: the letters in a comment after code on a row, or in quoted words.
    expect(of("const a = 1; // never c.run.call(c, 'git', ['push'])")).toEqual([through]);
    expect(of("const words = 'run.bind is not used';")).toEqual([through]);
    // Laid into each library it is a fault there; and beside the three libraries too, where `run` with no dot before
    // it and no bracket after it read clean.
    for (const { name, source } of sources) expect(faultsOf(`${source}\nc.run.call(c, 'git', ['push']);\n`, name), name).toEqual([through.replace(/^x/, name)]);
    expect(walkFaults(withMore(other, "const { run } = ctx;\nrun.call(ctx, 'git', ['push']);"))).toEqual([`${other} calls run through call, apply or bind: the runner is called in the three libraries alone`]);
    // THE LIMIT, held as made rows. Each reads clean; if one ever reads as a fault, the head's words are set right.
    for (const text of ["c.run['call'](c, 'git', ['push']);", "Reflect.apply(c.run, c, ['git', ['push']]);", "const go = c.run;\ngo.call(c, 'git', ['push']);", "const p = /'/, u = 'a/*'; c.run /* note */ .call(c, 'git', ['push']);"]) expect(of(text), text).toEqual([]);
  });

  it('(c) a row that opens with a comment mark and holds code is a fault: the reading empties the whole row', () => {
    const closes = (row) => `x, row ${row}: a row that opens with a comment mark holds code after the comment closes: the row is not read here`;
    const outside = (row) => `x, row ${row}: a row that opens with a star stands in no comment that opens a row: the row is not read here`;
    // The reading does empty such a row: the call in it is not found.
    expect(callsOf("/* note */ ctx.run('git', ['push']);").calls).toEqual([]);
    expect(callsOf("const a = 2\n  * ctx.run('git', ['push']).code;").calls).toEqual([]);
    // As ruled: the row opens with a comment mark, the comment closes on the row, and code stands after it.
    expect(of("/* note */ ctx.run('git', ['push']);")).toEqual([closes(1)]);
    expect(of("const a = 1;\n  /** note */ const b = ctx.run('git', ['push']);")).toEqual([closes(2)]);
    expect(of("/* a */ /* b */ ctx.run('git', ['push']);")).toEqual([closes(1)]);
    expect(of("/* a\n * b */ ctx.run('git', ['push']);")).toEqual([closes(2)]);
    expect(of("/**\n * a\n * b\n */ ctx.run('git', ['push']);")).toEqual([closes(4)]);
    expect(of("/* a */ /* b\n * c */ ctx.run('git', ['push']);")).toEqual([closes(2)]);
    // The other half of the same limit: a row that opens with a star and is no row of a comment, as a product written over two rows.
    expect(of("const a = 2\n  * ctx.run('git', ['push']).code;")).toEqual([outside(2)]);
    expect(of("/** a */\n * ctx.run('git', ['push']);")).toEqual([outside(2)]);
    expect(of("/**\n * a\n */\n  * ctx.run('git', ['push']);")).toEqual([outside(4)]);
    expect(of("const a = 1; /* note\n * more */ ctx.run('git', ['push']);")).toEqual([outside(2)]);
    // Not such: comments as the libraries write them. (This list held an eighth row until Dec 15, 2026: two slashes, a
    // letter, a comment's close and a call, with no comment open above, as a comment whole. By the plain rule of the
    // third kind it is a fault, a false alarm on the safe side, and is held so in the case below; the lead's word.)
    for (const text of ['/**\n * a\n * b\n */\nconst a = 1;', '/* a */\nconst a = 1;', '/* a */ // b\nconst a = 1;', '/* a */ /* b */\nconst a = 1;', '  /* a\n   * b */\nconst a = 1;', '/* a */ /* b\n * c\n */\nconst a = 1;', "const a = 1; /* note */ // more"]) expect(of(text), text).toEqual([]);
    // False alarms on the safe side, held as made rows: a comment that opens after code and goes on with a star; a
    // comment with a row that opens with no star before one that does; a row of a text in backticks that opens with a star.
    expect(of('const a = 1; /* note\n * more */\nconst b = 2;')).toEqual([outside(2)]);
    expect(of('/* a\n   b\n * c\n */\nconst a = 1;')).toEqual([outside(3), outside(4)]);
    expect(of('const css = `\n* { margin: 0; }\n`;')).toEqual([outside(2)]);
    // Laid into each library the row is named; and beside the three libraries too, where such a row hid what the walk looks for.
    for (const { name, source } of sources) expect(faultsOf(`${source}\n/* note */ ctx.run('git', ['push']);\n`, name), name).toEqual([expect.stringMatching(/, row \d+: a row that opens with a comment mark holds code after the comment closes: the row is not read here$/)]);
    const walked = /^(.+), row \d+: a row that opens with a comment mark holds code after the comment closes: the row is not read here$/;
    for (const [name, more] of [[other, "/* note */ const cp = await import('node:child_' + 'process');"], [GATE, "/* note */ spawnSync('git', ['push']);"], [RECORD, "/* note */ execFileSync('git', ['push']);"], [LIBS[2], "/* note */ ctx.run('git', ['push']);"]]) {
      const faults = walkFaults(withMore(name, more));
      expect(faults.length, name).toBe(1);
      expect(walked.exec(faults[0])?.[1], name).toBe(name);
    }
    // THE LIMIT, held as a made row: inside a text in backticks a row can open with a comment mark and hold code that runs. It reads clean.
    expect(of("const t = `\n/* a\n * ${ctx.run('git', ['push']).stdout}\n`;")).toEqual([]);
  });

  it('(c), the third kind (the reader\'s WAY S): a row that opens with two slashes and holds a comment\'s close with something after it is a fault, whether a comment is open above or not', () => {
    const slashes = (row) => `x, row ${row}: a row that opens with two slashes holds a comment's close and something after it: where a comment is open above, that is code, and the row is not read here`;
    // The gap of rule (c) as it was first written (the reader's finding of Dec 14, 2026): where a comment is open
    // above, a row that opens with two slashes can close it and hold code. The reading empties the row all the same.
    expect(callsOf("/*\n// */ ctx.run('git', ['push']);").calls).toEqual([]);
    // The reader's made rows: each read clean before this rule.
    expect(of("/*\n// */ ctx.run('git', ['push']);")).toEqual([slashes(2)]);
    expect(of("/* note\n// more */ ctx.run('git', ['push']);")).toEqual([slashes(2)]);
    expect(of("/* note\n * more\n// more */ ctx.run('git', ['push']);")).toEqual([slashes(3)]);
    expect(of("/* note\n  // a */ /* b */ const a = ctx.run('git', ['push']);")).toEqual([slashes(2)]);
    // PLAIN, as ruled: the rule does not follow whether a comment is open above. With none open the row is a comment
    // whole and holds no code: a false alarm on the safe side, held as a made row. (Until Dec 15, 2026 the case of
    // rule (c) above held this row as clean.)
    expect(of("// a */ ctx.run('git', ['push']);")).toEqual([slashes(1)]);
    expect(of("const a = 1;\n  // see src/*.mjs and tests/**/*.mjs for more\nconst b = 2;")).toEqual([slashes(2)]);
    // Not such: two slashes with no close on the row, with a close and nothing after it, or with nothing but comments
    // after it; and two slashes after code, where the row is not emptied and this rule does not ask.
    for (const text of ['// a note', '  // see src/*.mjs', '// a */', '// a */  ', '// a */ // b', '// a */ /* b */', '// a */ /* b */ // c', "const a = 1; // more */ ctx.run('git', ['log']);"]) expect(of(text), text).toEqual([]);
    // Laid into each library the row is named; and beside the three libraries too, where such a row hid what the walk looks for.
    for (const { name, source } of sources) expect(faultsOf(`${source}\n/*\n// */ ctx.run('git', ['push']);\n`, name), name).toEqual([expect.stringMatching(/, row \d+: a row that opens with two slashes holds a comment's close and something after it: where a comment is open above, that is code, and the row is not read here$/)]);
    const walked = /^(.+), row \d+: a row that opens with two slashes holds a comment's close and something after it: where a comment is open above, that is code, and the row is not read here$/;
    for (const [name, more] of [[other, "/*\n// */ const cp = await import('node:child_' + 'process');"], [GATE, "/*\n// */ spawnSync('git', ['push']);"], [RECORD, "/* note\n// more */ execFileSync('git', ['push']);"], [LIBS[2], "/*\n// */ ctx.run('git', ['push']);"]]) {
      const faults = walkFaults(withMore(name, more));
      expect(faults.length, name).toBe(1);
      expect(walked.exec(faults[0])?.[1], name).toBe(name);
    }
    // The real files hold no such row: of the rows that open with two slashes in the files the gate's command loads, none holds a comment's close.
    const twoSlashes = [...files.values()].flatMap((source) => source.split('\n')).filter((row) => /^\s*\/\//.test(row));
    expect(twoSlashes.length).toBeGreaterThan(300);
    expect(twoSlashes.filter((row) => row.includes('*/'))).toEqual([]);
  });

  it('the real files hold none of the three: no row of the files the gate\'s command loads opens with a comment mark and holds code, none calls run through call, apply or bind, no call to ffprobe names a word that writes', () => {
    expect(files.size).toBeGreaterThan(LIBS.length + 2);
    expect(walkFaults(files)).toEqual([]);
    for (const { name, source } of sources) expect(faultsOf(source, name), name).toEqual([]);
    // What the rules read is there to be read: rows that open with a comment mark, and the gate's own calls to ffprobe.
    const marked = [...files.values()].flatMap((source) => source.split('\n')).filter((row) => /^\s*(\/\*|\*)/.test(row));
    expect(marked.length).toBeGreaterThan(400);
    const ffprobe = sources.flatMap(({ name, source }) => callsOf(source, NO_CALL[name] ?? []).calls).filter((call) => call.cmd === 'ffprobe');
    expect(ffprobe.length).toBeGreaterThan(0);
    expect(ffprobe.flatMap((call) => call.things.map((t) => t.word)).includes('-of')).toBe(true);
  });
});

/**
 * THE TABLE OF TAKINGS (rule (d), ways (1) and (3)). What each file the gate's command loads takes, by the name of
 * what it takes from: a part of node, written with `node:`, or tools/lib/record.mjs. A file that is not named takes
 * nothing from either. HOW A ROW OF IT CHANGES: by a ruling of the lead, named in the commit that changes it.
 */
const TAKES = {
  'tools/gate.mjs': {
    'node:fs': ['closeSync', 'existsSync', 'openSync', 'readFileSync', 'readSync', 'readdirSync', 'statSync'],
    'node:child_process': ['spawnSync'],
    'node:path': ['join'],
    'tools/lib/record.mjs': ['makeRecord', 'readCodeHashes', 'sha256OfFile', 'writeJson', 'writeText'],
  },
  'tools/lib/config.mjs': {
    'node:fs': ['readFileSync'],
    'node:url': ['fileURLToPath'],
    'node:path': ['dirname', 'resolve'],
  },
  'tools/lib/record.mjs': {
    'node:crypto': ['createHash'],
    'node:child_process': ['execFileSync'],
    'node:fs': ['existsSync', 'mkdirSync', 'readFileSync', 'readdirSync', 'statfsSync', 'writeFileSync'],
    'node:os': ['os.cpus', 'os.platform', 'os.release', 'os.arch', 'os.totalmem'],
    'node:path': ['dirname', 'join'],
  },
  'tools/lib/png.mjs': { 'node:zlib': ['deflateSync', 'inflateSync'] },
  'tools/lib/record-list.mjs': { 'node:crypto': ['createHash'] },
};
/** The one shape a taking is read in: names in braces on one row, in single quotes. */
const ONE_ROW = /^import \{ ([\w$]+(?:, [\w$]+)*) \} from '([^'\n]+)';$/;
/** The one taking with a row of its own: tools/lib/record.mjs takes node:os whole. The things of `os` it names stand in the table. */
const WHOLE_OS = "import os from 'node:os';";
/** The names of node:fs that read (way (2)). `openSync` is not among them: it opens to write as well. */
const FS_READS = ['closeSync', 'existsSync', 'readFileSync', 'readSync', 'readdirSync', 'statSync', 'statfsSync'];
/** The one row that names `openSync` beside its taking, in tools/gate.mjs: it opens a file to read, 'r', letter for letter. */
const OPEN_ROW = "  bytes: (path, n) => { try { const fd = openSync(rootPath(path), 'r'); const head = Buffer.alloc(n); const got = readSync(fd, head, 0, n, 0); closeSync(fd); return head.subarray(0, got); } catch { return null; } },";
/** The names of `process` each loaded file holds (way (4)). A file that is not named does not name `process`. A row changes as a row of TAKES does. */
const PROCESS = { 'tools/gate.mjs': ['env', 'exit'], 'tools/lib/config.mjs': ['argv'], 'tools/lib/record.mjs': ['version'] };
/** The words no loaded file names as a whole word (way (4)). `global` and `WebSocket` were added by the lead's ruling of Dec 15, 2026, (c): `global` is globalThis by node's own name, and `WebSocket` reaches out as fetch does. */
const NEVER = ['globalThis', 'fetch', 'eval', 'Worker', 'Function', 'global', 'WebSocket'];
/** The one row of tools/gate.mjs that makes `ctx.keep` (way (1)): the name is joined after the gate's own kept name, inside the gate's folder. */
const KEEP_MADE = '  keep: (name, text) => writeText(join(outDir, `${kept}-${name}`), text),';
/** Every row of another loaded file that calls or names `keep`, letter for letter (way (1)). A row changes as a row of TAKES does. */
const KEEPS = { 'tools/lib/gate-core.mjs': ["  if (ctx.keep) ctx.keep('tests.txt', text);", "    if (ctx.keep) ctx.keep('walk-tests.txt', text);"] };
/** The shape of a row of KEEPS: asked only where the gate's command made `keep`, and handed a plain name in single quotes with no slash. */
const KEEP_SHAPE = /^\s*if \(ctx\.keep\) ctx\.keep\('[A-Za-z0-9][A-Za-z0-9-]*(?:\.[A-Za-z0-9-]+)*', text\);$/;
/** Where a row names `keep` as a thing to call: after ctx or context, with a bracket after it on any receiver or none, through call, apply or bind, taken out in braces, or in square brackets. */
const KEEP_AT = /\b(?:ctx|context)\s*(?:\?\.|\.)\s*keep\b|\bkeep\b\s*(?:\?\.)?\s*\(|\bkeep\b\s*(?:\?\.|\.)\s*(?:call|apply|bind)\b|\{[^{}]*\bkeep\b[^{}]*\}\s*=|\[\s*(['"`])keep\1\s*\]/;

/** The file a path in a taking names, from the file that holds the taking. */
function pathFrom(file, spec) {
  const parts = file.split('/').slice(0, -1);
  for (const part of spec.split('/')) { if (part === '..') parts.pop(); else if (part !== '.') parts.push(part); }
  return parts.join('/');
}

/** Every taking of a source, wherever it stands in its code: an import or an export with `from` and a name in quotes, or an import of a name in quotes alone. { row, text, from }: the row it opens in, that row whole, and the name. */
function takingsOf(source) {
  const rows = source.split('\n');
  const code = codeOf(source);
  const out = [];
  for (const m of code.matchAll(/\b(?:import|export)\b[^;'"`]*?\bfrom\s*(['"])([^'"\n]*)\1|\bimport\s*(['"])([^'"\n]*)\3/g)) {
    const row = code.slice(0, m.index).split('\n').length;
    out.push({ row, text: rows[row - 1], from: m[2] ?? m[4] });
  }
  return out;
}

/**
 * The faults of rule (d) over the files the gate's command loads, a Map of name to text: a taking in a shape that is
 * not read, or that the tables do not hold, or that they hold and is gone; a name of node:fs that does not read;
 * `openSync`, `process`, `keep` named otherwise than held; a word of NEVER.
 */
function shutFaults(files) {
  const faults = [];
  const taken = {};
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const [name, source] of files) {
    const code = codeOf(source);
    const rows = code.split('\n');
    const takingRows = new Set();
    for (const t of takingsOf(source)) {
      takingRows.add(t.row);
      const at = `${name}, row ${t.row}`;
      const own = t.from.startsWith('.');
      const from = own ? pathFrom(name, t.from) : `node:${t.from.replace(/^node:/, '')}`;
      if (own && !/^\s*(?:import|export)\b/.test(t.text)) faults.push(`${at}: a taking that does not open its row: the walk does not follow it`);
      if (own && from !== RECORD) continue;
      let names;
      if (name === RECORD && t.text === WHOLE_OS) names = rows.filter((_, i) => i + 1 !== t.row).flatMap((row) => [...row.matchAll(/\bos\b(?:\s*(?:\?\.|\.)\s*([\w$]+))?/g)].map((m) => (m[1] ? `os.${m[1]}` : 'os')));
      else {
        const m = ONE_ROW.exec(t.text);
        if (!m) { faults.push(`${at}: takes from ${t.from} in a shape that is not read here: names in braces on one row, and no other`); continue; }
        names = m[1].split(', ');
      }
      ((taken[name] ??= {})[from] ??= []).push(...names);
    }
    const named = [...new Set([...code.matchAll(/\bprocess\b(?:\s*(?:\?\.|\.)\s*([\w$]+))?/g)].map((m) => m[1] ?? '(no name after it)'))].sort();
    if (!same(named, PROCESS[name] ?? [])) faults.push(`${name} names of process: ${named.join(', ') || 'nothing'}; held: ${(PROCESS[name] ?? []).join(', ') || 'nothing'}`);
    for (const word of NEVER) if (new RegExp(`\\b${word}\\b`).test(code)) faults.push(`${name} names ${word}`);
    const keeps = rows.filter((row) => (name === GATE ? /\bkeep\b/ : KEEP_AT).test(row));
    const held = name === GATE ? [KEEP_MADE] : KEEPS[name] ?? [];
    if (!same(keeps, held)) faults.push(`${name} names keep in ${keeps.length} row(s) that are not, letter for letter, the ${held.length} held`);
    const opens = rows.filter((row, i) => !takingRows.has(i + 1) && /\bopenSync\b/.test(row));
    if (!same(opens, name === GATE ? [OPEN_ROW] : [])) faults.push(`${name} names openSync in ${opens.length} row(s), and not in the one row of ${GATE} that opens a file to read alone`);
  }
  for (const name of new Set([...Object.keys(TAKES), ...Object.keys(taken)])) {
    const held = TAKES[name] ?? {}; const got = taken[name] ?? {};
    for (const from of new Set([...Object.keys(held), ...Object.keys(got)])) {
      const h = held[from] ?? []; const g = [...new Set(got[from] ?? [])];
      for (const n of g) if (!h.includes(n)) faults.push(`${name} takes ${n} from ${from}: the table does not hold it`);
      for (const n of h) if (!g.includes(n)) faults.push(`${name} does not take ${n} from ${from}: the table holds what is no longer so`);
      if (from === 'node:fs' && name !== RECORD) for (const n of g) if (!FS_READS.includes(n) && !(name === GATE && n === 'openSync')) faults.push(`${name} takes ${n} from node:fs: no name of the list that reads, and the file is not ${RECORD}`);
    }
  }
  return faults;
}

/** tools/lib/config.mjs, which asks where it stands itself. */
const CONFIG = 'tools/lib/config.mjs';
/** The one row of the loaded files that names `import` and takes nothing: tools/lib/config.mjs reads its own place from `import.meta`. Letter for letter. A row changes as a row of TAKES does. */
const META_ROW = "export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');";
/** The one shape of an export in braces: names on one row, and no `from`. */
const EXPORT_ROW = /^export \{ [\w$]+(?:, [\w$]+)* \};$/;
/** `export` with a brace or a star after it, spaces, row ends and comments between passed over. Every export with `from` opens so. */
const EXPORT_LIST = /\bexport\b(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*[{*]/g;

/**
 * The faults of the two rules on the words `import` and `export` over the files the gate's command loads, a Map of name
 * to text (the lead's ruling of Dec 15, 2026, (a) and (b); the reader's findings on rule (d)). (a) Every row of code
 * that holds the whole word `import` is one of three kinds: a taking that is, whole, of the one shape (ONE_ROW); the
 * row of node:os in tools/lib/record.mjs (WHOLE_OS); the row of `import.meta` in tools/lib/config.mjs (META_ROW). (b)
 * Where `export` is followed by a brace or a star, its row is, whole, names in braces and no `from` (EXPORT_ROW). It
 * stands beside `shutFaults` and is asked of the same files; what `shutFaults` says of a row is as it was.
 */
function wordFaults(files) {
  const faults = [];
  for (const [name, source] of files) {
    const code = codeOf(source);
    const rows = code.split('\n');
    rows.forEach((row, i) => {
      if (!/\bimport\b/.test(row) || ONE_ROW.test(row) || (name === RECORD && row === WHOLE_OS) || (name === CONFIG && row === META_ROW)) return;
      faults.push(`${name}, row ${i + 1}: holds the word import and is none of the three kinds held: a taking that is, whole, names in braces on one row; the row of node:os in ${RECORD}; the row of import.meta in ${CONFIG}`);
    });
    for (const m of code.matchAll(EXPORT_LIST)) {
      const row = code.slice(0, m.index).split('\n').length;
      if (!EXPORT_ROW.test(rows[row - 1])) faults.push(`${name}, row ${row}: export with a brace or a star after it, on a row that is not, whole, names in braces and no from: an export with from takes from another file`);
    }
  }
  return faults;
}

/** Every row of code of a loaded file that holds a backslash and the letter u, letter for letter (the reader's WAY 1): the pattern of tools/lib/gate-core.mjs that strips colour marks, three times. A row changes as a row of TAKES does. */
const ESCAPES = { 'tools/lib/gate-core.mjs': ["  const lines = String(report).replace(/\\u001b\\[[0-9;]*m/g, '').split('\\n');", "  const text = String(got.out).replace(/\\u001b\\[[0-9;]*m/g, '');", "    const text = String(got.out).replace(/\\u001b\\[[0-9;]*m/g, '');"] };

/**
 * The faults of the rule on a name written with an escape, over the files the gate's command loads, a Map of name to
 * text (the lead's ruling of Dec 15, 2026 on the reader's WAY 1). By the language a name may hold a letter written as
 * a backslash, the letter u and its number, and is then the same name: `f\u0065tch` is fetch, `ctx.k\u0065ep` is
 * ctx.keep, `pr\u006fcess` is process, with no receiver built and no text made into code. NEVER, the rule of process
 * and the rows of keep ask for the word in its letters and do not see it. So every row of code that holds a backslash
 * and the letter u is, letter for letter, one of the rows held for its file (ESCAPES). It stands beside `shutFaults`
 * and `wordFaults`; what they say of a row is as it was.
 */
function escapeFaults(files) {
  const faults = [];
  for (const [name, source] of files) {
    codeOf(source).split('\n').forEach((row, i) => {
      if (/\\u/.test(row) && !(ESCAPES[name] ?? []).includes(row)) faults.push(`${name}, row ${i + 1}: holds a backslash and the letter u and is none of the rows held for this file: a name written with an escape is the same name, and no rule here reads it so`);
    });
  }
  return faults;
}

describe('what the loaded files may take and name, held shut (rule (d): the lead\'s rulings GC-40, GC-41 and GC-42, the third of three commits)', () => {
  const real = (file) => readFileSync(rootPath(file), 'utf8');
  const files = loadedBy(GATE, real);
  const other = [...files.keys()].find((name) => name !== GATE && name !== RECORD && !LIBS.includes(name) && !(name in TAKES));
  const withMore = (name, more) => loadedBy(GATE, (file) => (file === name ? `${real(file)}\n${more}\n` : real(file)));
  const withTurned = (name, from, to) => { expect(real(name).split(from).length, `${name}: ${from}`).toBe(2); return loadedBy(GATE, (file) => (file === name ? real(file).replace(from, to) : real(file))); };
  const shape = (name, from) => expect.stringMatching(new RegExp(`^${name.replace(/[.\/]/g, '\\$&')}, row \\d+: takes from ${from.replace(/[.\/]/g, '\\$&')} in a shape that is not read here: names in braces on one row, and no other$`));

  it('the real files: every taking from node and from tools/lib/record.mjs is in the table and of the one shape, and process, keep and openSync stand as held', () => {
    expect(shutFaults(files)).toEqual([]);
    // What is read is there to be read: 13 takings from node in 5 files and one from tools/lib/record.mjs. The files
    // walked are 15 today; their number is not held, since a new loaded file is held by the same rules.
    const found = [...files].flatMap(([name, source]) => takingsOf(source).filter((t) => !t.from.startsWith('.') || pathFrom(name, t.from) === RECORD).map((t) => name));
    expect(found.length).toBe(14);
    expect([...new Set(found)]).toEqual(Object.keys(TAKES));
    expect(Object.values(TAKES).flatMap((row) => Object.keys(row)).filter((from) => from.startsWith('node:')).length).toBe(13);
    expect(files.size).toBeGreaterThan(LIBS.length + 2);
    expect(other.startsWith('tools/lib/')).toBe(true);
    // The tables themselves: the list that reads holds no name that writes and not openSync; the held rows are of the plain shapes.
    expect(FS_READS.filter((n) => /write|append|open|mkdir|rm|unlink|rename|copy|link|chmod|chown|truncate|utimes/i.test(n))).toEqual([]);
    expect(OPEN_ROW).toContain("openSync(rootPath(path), 'r')");
    expect(KEEP_MADE).toContain('join(outDir, `${kept}-${name}`)');
    for (const row of Object.values(KEEPS).flat()) expect(row).toMatch(KEEP_SHAPE);
    for (const row of ["if (ctx.keep) ctx.keep('../x.txt', text);", "if (ctx.keep) ctx.keep('a/b.txt', text);", "if (ctx.keep) ctx.keep('.x', text);", 'if (ctx.keep) ctx.keep(name, text);', "ctx.keep('x.txt', text);", "if (ctx.keep) ctx.keep('a\\\\b', text);"]) expect(row).not.toMatch(KEEP_SHAPE);
    expect([...new Set(Object.values(PROCESS).flat())].sort()).toEqual(['argv', 'env', 'exit', 'version']);
  });

  it('way (3): a new taking from node is a fault by the table, with node: before the name or not; and any shape but names in braces on one row is a fault', () => {
    expect(shutFaults(withMore(other, "import { join } from 'node:path';"))).toEqual([`${other} takes join from node:path: the table does not hold it`]);
    expect(shutFaults(withMore(other, "import { join } from 'path';"))).toEqual([`${other} takes join from node:path: the table does not hold it`]);
    expect(shutFaults(withMore(LIBS[0], "import { request } from 'node:http';"))).toEqual([`${LIBS[0]} takes request from node:http: the table does not hold it`]);
    expect(shutFaults(withMore('tools/lib/png.mjs', "import { gzipSync } from 'node:zlib';"))).toEqual(['tools/lib/png.mjs takes gzipSync from node:zlib: the table does not hold it']);
    for (const [from, taking] of [['node:fs', "import * as fs from 'node:fs';"], ['node:fs', "import fs from 'node:fs';"], ['node:fs', "import fs, { readFileSync } from 'node:fs';"], ['node:fs', "import { readFileSync as read } from 'node:fs';"], ['node:fs', "import {\n  readFileSync,\n} from 'node:fs';"], ['node:fs', 'import { readFileSync } from "node:fs";'], ['node:fs', "import {readFileSync} from 'node:fs';"], ['node:fs', "export { writeFileSync } from 'node:fs';"], ['node:fs', "export * from 'node:fs';"], ['node:fs', "const a = 1; import { readFileSync } from 'node:fs';"], ['node:net', "import 'node:net';"], ['node:os', WHOLE_OS]]) expect(shutFaults(withMore(other, taking)), taking).toEqual([shape(other, from)]);
    // A name that is no file of the tree is read as a part of node by that name, and is a fault by the table.
    expect(shutFaults(withMore(other, "import { Vector3 } from 'three';"))).toEqual([`${other} takes Vector3 from node:three: the table does not hold it`]);
    // A taking that goes is named too; and the things of os that tools/lib/record.mjs names are held.
    expect(shutFaults(withTurned('tools/lib/record-list.mjs', "import { createHash } from 'node:crypto';", ''))).toEqual(['tools/lib/record-list.mjs does not take createHash from node:crypto: the table holds what is no longer so']);
    expect(shutFaults(withMore(RECORD, 'os.setPriority(0);'))).toEqual([`${RECORD} takes os.setPriority from node:os: the table does not hold it`]);
    expect(shutFaults(withMore(RECORD, 'const all = os;'))).toEqual([`${RECORD} takes os from node:os: the table does not hold it`]);
    // A taking of a file of the tree after other code on its row is not followed by the walk: a fault.
    expect(shutFaults(withMore(other, "const a = 1; import './made.mjs';"))).toEqual([expect.stringMatching(/, row \d+: a taking that does not open its row: the walk does not follow it$/)]);
  });

  it('way (2): a name of node:fs that does not read is a fault twice over, and openSync stands in its one row with its r', () => {
    const noRead = (name, n) => `${name} takes ${n} from node:fs: no name of the list that reads, and the file is not ${RECORD}`;
    const table = (name, n) => `${name} takes ${n} from node:fs: the table does not hold it`;
    for (const n of ['writeFileSync', 'appendFileSync', 'mkdirSync', 'rmSync', 'openSync', 'createWriteStream']) expect(shutFaults(withMore(LIBS[1], `import { ${n} } from 'node:fs';`)), n).toEqual([table(LIBS[1], n), noRead(LIBS[1], n)]);
    expect(shutFaults(withMore(GATE, "import { writeFileSync } from 'fs';"))).toEqual([table(GATE, 'writeFileSync'), noRead(GATE, 'writeFileSync')]);
    // A name that reads is a fault by the table alone; in tools/lib/record.mjs a new name that writes is a fault by the table alone.
    expect(shutFaults(withMore(LIBS[1], "import { readFileSync } from 'node:fs';"))).toEqual([table(LIBS[1], 'readFileSync')]);
    expect(shutFaults(withMore(RECORD, "import { rmSync } from 'node:fs';"))).toEqual([table(RECORD, 'rmSync')]);
    const opens = (n) => [`${GATE} names openSync in ${n} row(s), and not in the one row of ${GATE} that opens a file to read alone`];
    expect(shutFaults(withTurned(GATE, "openSync(rootPath(path), 'r')", "openSync(rootPath(path), 'w')"))).toEqual(opens(1));
    expect(shutFaults(withTurned(GATE, "openSync(rootPath(path), 'r')", 'openSync(rootPath(path), flag)'))).toEqual(opens(1));
    expect(shutFaults(withMore(GATE, "const fd = openSync(rootPath('kit/PROGRESS.md'), 'a');"))).toEqual(opens(2));
    expect(shutFaults(withTurned(GATE, OPEN_ROW, ''))).toEqual(opens(0));
  });

  it('way (1): what is taken from tools/lib/record.mjs is held by file and name, and every call of keep is a held row with a plain name', () => {
    expect(shutFaults(withMore(LIBS[1], "import { writeText } from './record.mjs';"))).toEqual([`${LIBS[1]} takes writeText from ${RECORD}: the table does not hold it`]);
    expect(shutFaults(withMore(other, "import { writeJson, makeRecord } from './record.mjs';"))).toEqual([`${other} takes writeJson from ${RECORD}: the table does not hold it`, `${other} takes makeRecord from ${RECORD}: the table does not hold it`]);
    expect(shutFaults(withMore(LIBS[2], "import * as record from './record.mjs';"))).toEqual([shape(LIBS[2], './record.mjs')]);
    expect(shutFaults(withMore(GATE, "import { git } from './lib/record.mjs';"))).toEqual([`${GATE} takes git from ${RECORD}: the table does not hold it`]);
    const keeps = (name, n) => [`${name} names keep in ${n} row(s) that are not, letter for letter, the ${name === GATE ? 1 : (KEEPS[name] ?? []).length} held`];
    for (const more of ["ctx.keep('../../kit/PROGRESS.md', text);", "if (ctx.keep) ctx.keep('more.txt', text);", "c.keep('a/b.txt', text);", "keep('x.txt', text);", 'const { keep } = ctx;', 'const k = ctx.keep;', "ctx['keep']('x.txt', text);", "c.keep.call(c, 'x.txt', text);", 'ctx?.keep?.(name, text);']) expect(shutFaults(withMore(LIBS[0], more)), more).toEqual(keeps(LIBS[0], 3));
    expect(shutFaults(withMore(other, "ctx.keep('x.txt', text);"))).toEqual(keeps(other, 1));
    expect(shutFaults(withTurned(LIBS[0], "ctx.keep('tests.txt', text)", "ctx.keep('../tests.txt', text)"))).toEqual(keeps(LIBS[0], 2));
    expect(shutFaults(withTurned(GATE, KEEP_MADE, '  keep: (name, text) => writeText(join(outDir, name), text),'))).toEqual(keeps(GATE, 1));
    expect(shutFaults(withMore(GATE, 'ctx.keep = (name, text) => writeText(name, text);'))).toEqual(keeps(GATE, 2));
  });

  it('way (4): process is held by file and name, and no loaded file names globalThis, fetch, eval, Worker or Function', () => {
    const names = (name, got, held) => [`${name} names of process: ${got}; held: ${held}`];
    expect(shutFaults(withMore(LIBS[1], "process.env.FFREPORT = 'file=x';"))).toEqual(names(LIBS[1], 'env', 'nothing'));
    expect(shutFaults(withMore(other, "const fs = process.binding('fs');"))).toEqual(names(other, 'binding', 'nothing'));
    expect(shutFaults(withMore(other, "const fs = process.getBuiltinModule('fs');"))).toEqual(names(other, 'getBuiltinModule', 'nothing'));
    expect(shutFaults(withMore(GATE, 'const p = process;'))).toEqual(names(GATE, '(no name after it), env, exit', 'env, exit'));
    expect(shutFaults(withMore(GATE, "process['binding']('fs');"))).toEqual(names(GATE, '(no name after it), env, exit', 'env, exit'));
    expect(shutFaults(withMore('tools/lib/config.mjs', 'process.chdir(dir);'))).toEqual(names('tools/lib/config.mjs', 'argv, chdir', 'argv'));
    expect(shutFaults(withMore(RECORD, "process.env.X = '1';"))).toEqual(names(RECORD, 'env, version', 'version'));
    for (const [word, more] of [['fetch', 'const got = await fetch(url);'], ['globalThis', "const p = globalThis['pro' + 'cess'];"], ['eval', "const p = eval('pro' + 'cess');"], ['Worker', 'const w = new Worker(file);'], ['Function', "const p = new Function('return this')();"]]) expect(shutFaults(withMore(other, more)), word).toEqual([`${other} names ${word}`]);
    // Other words that only hold the letters are no fault: evaluate, fetched, a worker in small letters.
    expect(shutFaults(withMore(other, 'const evaluate = 1, fetched = 2, worker = 3, functions = 4;'))).toEqual([]);
    // A false alarm on the safe side: the word in a comment after code.
    expect(shutFaults(withMore(other, 'const a = 1; // no fetch here'))).toEqual([`${other} names fetch`]);
  });

  it('THE LIMIT of rule (d), held as made rows: each reads clean here', () => {
    // Said in the head's words. If one of these ever reads as a fault, that limit is gone and those words are set right.
    for (const more of ["const p = [].at.constructor('return this')()['pro' + 'cess'];", "const c = ctx; const k = c.keep;\nk('../x.txt', text);"]) expect(shutFaults(withMore(other, more)), more).toEqual([]);
  });

  it('(a) every row of code that holds the word import is one of three kinds: a taking whole in the one shape, the row of node:os, the row of import.meta (the reader\'s findings on rule (d))', () => {
    const at = (name) => expect.stringMatching(new RegExp(`^${name.replace(/[.\/]/g, '\\$&')}, row \\d+: holds the word import and is none of the three kinds held: `));
    // The real files: no fault; and the three kinds are there to be read.
    expect(wordFaults(files)).toEqual([]);
    const holding = [...files].flatMap(([name, source]) => codeOf(source).split('\n').filter((row) => /\bimport\b/.test(row)).map((row) => ({ name, row })));
    expect(holding.filter(({ row }) => ONE_ROW.test(row)).length).toBeGreaterThan(20);
    expect(holding.filter(({ row }) => !ONE_ROW.test(row))).toEqual([{ name: CONFIG, row: META_ROW }, { name: RECORD, row: WHOLE_OS }]);
    // The reader's forms, each taken by node itself (run with node 20.20.2 on Dec 15, 2026) and found by no reading
    // of the takings until this rule: a name in quotes under another name, from node and from a file of the tree; a
    // comment between `from` and the name; a comment that holds a quote mark inside the braces; and a file loaded by
    // a call with a comment between the word and its bracket.
    for (const more of [
      "import { 'writeFileSync' as w } from 'node:fs';",
      "import { 'writeText' as w } from './record.mjs';",
      "import { writeFileSync } from /* note */ 'node:fs';",
      "import { /* ' */ writeFileSync } from 'node:fs';",
      "const fs = await import /* note */ ('node:fs');",
    ]) expect(wordFaults(withMore(other, more)), more).toEqual([at(other)]);
    // Every other shape of a taking is a fault here as well, and so is the word alone.
    for (const more of ["import * as fs from 'node:fs';", "import fs from 'node:fs';", 'import { readFileSync } from "node:fs";', "import './things.mjs';", "const a = 1; import { join } from 'node:path';", "import { join } from 'node:path'; // note", "const fs = await import('node:fs');", 'const here = import.meta.url;', 'const text = `${(await import(name)).default}`;']) expect(wordFaults(withMore(LIBS[1], more)), more).toEqual([at(LIBS[1])]);
    // Braces over rows: the row the word stands in is the fault.
    expect(wordFaults(withMore(LIBS[0], "import {\n  readFileSync,\n} from 'node:fs';"))).toEqual([at(LIBS[0])]);
    // The two rows with a place of their own are held to their file: each in another file is a fault, and so is the
    // row of import.meta with more on it.
    expect(wordFaults(withMore(other, WHOLE_OS))).toEqual([at(other)]);
    expect(wordFaults(withMore(LIBS[2], META_ROW))).toEqual([at(LIBS[2])]);
    expect(wordFaults(withTurned(CONFIG, META_ROW, `${META_ROW} const fs = await import('node:fs');`))).toEqual([at(CONFIG)]);
    expect(wordFaults(withTurned(CONFIG, 'import.meta.url', 'import.meta.resolve(name)'))).toEqual([at(CONFIG)]);
    // A taking that is whole in the one shape is no fault here, whatever it takes: the tables of `shutFaults` judge it.
    expect(wordFaults(withMore(LIBS[1], "import { writeFileSync } from 'node:fs';"))).toEqual([]);
    expect(shutFaults(withMore(LIBS[1], "import { writeFileSync } from 'node:fs';")).length).toBe(2);
    // False alarms on the safe side, held as made rows: the word in quoted words, and in a comment after code.
    expect(wordFaults(withMore(other, "const say = 'no import here';"))).toEqual([at(other)]);
    expect(wordFaults(withMore(other, 'const a = 1; // an import of old'))).toEqual([at(other)]);
    // Other words that only hold the letters are no fault.
    expect(wordFaults(withMore(other, 'const imports = 1, important = 2, reimport = 3;'))).toEqual([]);
  });

  it('(b) an export with from is a fault: where export is followed by a brace or a star, its row is, whole, names in braces and no from', () => {
    const at = (name) => expect.stringMatching(new RegExp(`^${name.replace(/[.\/]/g, '\\$&')}, row \\d+: export with a brace or a star after it, on a row that is not, whole, names in braces and no from: an export with from takes from another file$`));
    // The real files: one export in braces today, and it is whole on its row.
    const lists = [...files.values()].flatMap((source) => { const code = codeOf(source); const rows = code.split('\n'); return [...code.matchAll(EXPORT_LIST)].map((m) => rows[code.slice(0, m.index).split('\n').length - 1]); });
    expect(lists.length).toBeGreaterThan(0);
    for (const row of lists) expect(row).toMatch(EXPORT_ROW);
    // The reader's form and its kin, each taken by node itself: found by no reading of the takings until this rule.
    for (const more of [
      "export { 'writeFileSync' as w } from 'node:fs';",
      "export { writeFileSync as 'w' } from 'node:fs';",
      "export { 'writeText' as w } from './record.mjs';",
      "export { /* ' */ writeFileSync } from 'node:fs';",
    ]) expect(wordFaults(withMore(other, more)), more).toEqual([at(other)]);
    // Every other export with from, in any shape: a star, a star under a name, braces over rows, a comment or a row end before the brace.
    for (const more of ["export * from 'node:fs';", "export * as fs from 'node:fs';", "export { writeFileSync } from 'node:fs';", "export {\n  writeFileSync,\n} from 'node:fs';", "export /* note */ { writeFileSync } from 'node:fs';", "export\n{ writeFileSync } from 'node:fs';", "export // note\n  { writeText } from './record.mjs';", "const a = 1; export { writeText } from './record.mjs';"]) expect(wordFaults(withMore(LIBS[2], more)), more).toEqual([at(LIBS[2])]);
    // A star that opens the next row is on a row `codeOf` empties: not seen here, and the fault of that row by rule (c) of the three more rules.
    expect(wordFaults(withMore(LIBS[2], "export // note\n  * from './record.mjs';"))).toEqual([]);
    expect(walkFaults(withMore(LIBS[2], "export // note\n  * from './record.mjs';"))).toEqual([expect.stringMatching(/, row \d+: a row that opens with a star stands in no comment that opens a row: the row is not read here$/)]);
    // Not such: names in braces whole on one row with no from, and an export of a thing made in the file.
    for (const more of ['const a = 1, b = 2;\nexport { a, b };', 'export const { a, b } = c;', 'export default { a: 1 };', 'export function f() {}', 'export const star = 2 * 3;']) expect(wordFaults(withMore(other, more)), more).toEqual([]);
    // False alarms on the safe side, held as made rows: names in braces with a comment after them, and the letters in quoted words.
    expect(wordFaults(withMore(other, 'const a = 1;\nexport { a }; // note'))).toEqual([at(other)]);
    expect(wordFaults(withMore(other, "const say = 'export { a }';"))).toEqual([at(other)]);
  });

  it('(c) no loaded file names global or WebSocket: both stand in NEVER', () => {
    expect(NEVER).toEqual(['globalThis', 'fetch', 'eval', 'Worker', 'Function', 'global', 'WebSocket']);
    expect(shutFaults(withMore(other, "const p = global['pro' + 'cess'];"))).toEqual([`${other} names global`]);
    expect(shutFaults(withMore(LIBS[0], 'const p = global.process;'))).toEqual([`${LIBS[0]} names of process: (no name after it); held: nothing`, `${LIBS[0]} names global`]);
    expect(shutFaults(withMore(other, 'const s = new WebSocket(url);'))).toEqual([`${other} names WebSocket`]);
    // globalThis is named once, by its own word; other words that only hold the letters are no fault.
    expect(shutFaults(withMore(other, "const p = globalThis['pro' + 'cess'];"))).toEqual([`${other} names globalThis`]);
    expect(shutFaults(withMore(other, 'const globals = 1, websocket = 2, WebSockets = 3;'))).toEqual([]);
  });

  it('THE LIMIT of the rules on import and export, and of keep read one row at a time, held as made rows: each reads clean here', () => {
    // Said in the head's words. If one of these ever reads as a fault, that limit is gone and those words are set right.
    // `keep` is read one row at a time and with no comment taken out (the reader's finding; not built, by the lead's
    // ruling of Dec 15, 2026): `ctx.`, `keep` and the bracket each on a row of its own, and a comment on both sides of
    // `keep` on one row, read as no row of keep. Node takes both and calls keep (run with node 20.20.2).
    for (const more of ["ctx.\nkeep\n('../x.txt', text);", "ctx. /* a */ keep /* b */ ('../x.txt', text);"]) expect(shutFaults(withMore(LIBS[0], more)), more).toEqual([]);
    // With a comment on one side alone the row is seen.
    for (const more of ["ctx. /* a */ keep('../x.txt', text);", "ctx.keep /* b */ ('../x.txt', text);"]) expect(shutFaults(withMore(LIBS[0], more)).length, more).toBe(1);
    // The words import and export are asked of the rows `codeOf` leaves: inside a text in backticks a row that opens
    // with a comment mark is emptied with the code it holds, which is the limit of rule (c) of the three more rules.
    expect(wordFaults(withMore(other, "const t = `\n/* a\n * ${(await import('node:fs')).writeFileSync}\n`;"))).toEqual([]);
  });

  it('a name written with an escape (the reader\'s WAY 1): every row of code that holds a backslash and the letter u is, letter for letter, one of three rows of tools/lib/gate-core.mjs', () => {
    const at = (name) => expect.stringMatching(new RegExp(`^${name.replace(/[.\/]/g, '\\$&')}, row \\d+: holds a backslash and the letter u and is none of the rows held for this file: `));
    // The real files: no fault; three rows hold a backslash and the letter u today, all in tools/lib/gate-core.mjs, each the pattern that strips colour marks.
    expect(escapeFaults(files)).toEqual([]);
    const holding = [...files].flatMap(([name, source]) => codeOf(source).split('\n').filter((row) => /\\u/.test(row)).map((row) => ({ name, row })));
    expect(holding).toEqual(ESCAPES[LIBS[0]].map((row) => ({ name: LIBS[0], row })));
    expect(Object.keys(ESCAPES)).toEqual([LIBS[0]]);
    // The reader's forms, each taken by node itself (run with node 20.20.2 on Dec 15, 2026: fetch written so is fetch,
    // keep written so is called, process written so is process, with four digits or in braces), and one more of the
    // same kind, which node takes as well: the runner called under such a name. Each is a fault here.
    const forms = ["const got = ctx.r\\u0075n('git', ['push']);", 'const got = await f\\u0065tch(url);', "ctx.k\\u0065ep('../x.txt', text);", 'const e = pr\\u006fcess.binding;', 'const g = glob\\u{61}lThis;', 'const w = new W\\u006frker(file);', 'const \\u0061b = 5;'];
    for (const more of forms) for (const name of [other, LIBS[0], GATE]) expect(escapeFaults(withMore(name, more)), `${name}: ${more}`).toEqual([at(name)]);
    // Why the rule is needed: the rules that ask for a word in its letters do not see the first five. Laid into a
    // file that is neither the command nor a library, each reads clean by every one of them.
    for (const more of forms.slice(0, 5)) {
      const laid = withMore(other, more);
      expect([...shutFaults(laid), ...wordFaults(laid), ...walkFaults(laid)], more).toEqual([]);
    }
    // And the first of them in a library: a start of git with a word that writes, which the reading of the library
    // takes for no call of the runner at all, so that the numbers of the library do not move either. Without this
    // rule nothing here names it.
    const hidden = withMore(LIBS[0], forms[0]);
    expect([...faultsOf(hidden.get(LIBS[0]), LIBS[0]), ...shutFaults(hidden), ...wordFaults(hidden), ...walkFaults(hidden)]).toEqual([]);
    const numbers = (source) => { const got = callsOf(source, NO_CALL[LIBS[0]] ?? []); return [got.calls.length, got.checks.length, got.letters.length]; };
    expect(numbers(hidden.get(LIBS[0]))).toEqual(numbers(real(LIBS[0])));
    expect(faultsOf(real(LIBS[0]) + "\nconst got = ctx.run('git', ['push']);\n", LIBS[0]).length).toBeGreaterThan(0);
    // A taking with such a name is a fault twice: by this rule, and by rule (a), since it is not whole in the one shape.
    const taking = withMore(other, "import { writ\\u0065FileSync } from 'node:fs';");
    expect(escapeFaults(taking)).toEqual([at(other)]);
    expect(wordFaults(taking).length).toBe(1);
    // The held rows are held to their file and to their letters: one of them in another file is a fault, and so is
    // one of them with another number, with something after it, or set in by other spaces.
    const [first, second] = ESCAPES[LIBS[0]];
    expect(escapeFaults(withMore(other, second))).toEqual([at(other)]);
    expect(escapeFaults(withMore(LIBS[1], first))).toEqual([at(LIBS[1])]);
    expect(escapeFaults(withMore(LIBS[0], second))).toEqual([]);
    expect(escapeFaults(withMore(LIBS[0], second.replace('001b', '001c')))).toEqual([at(LIBS[0])]);
    expect(escapeFaults(withMore(LIBS[0], `${second} f\\u0065tch(url);`))).toEqual([at(LIBS[0])]);
    expect(escapeFaults(withMore(LIBS[0], ` ${second}`))).toEqual([at(LIBS[0])]);
    // False alarms on the safe side, held as made rows: the two marks in quoted words, in a pattern, and in a comment after code.
    for (const more of ["const e = '\\u00e9';", 'const mark = /\\u2028/;', 'const a = 1; // \\u0041 is A', "const two = '\\\\u';"]) expect(escapeFaults(withMore(other, more)), more).toEqual([at(other)]);
    // Not such: other marks after a backslash, and the letter u with no backslash before it.
    for (const more of ["const esc = '\\x1b[0m';", "const rows = text.split('\\n');", 'const u = 1, user = 2;', 'const w = /\\w+\\s*u/;']) expect(escapeFaults(withMore(other, more)), more).toEqual([]);
    // THE LIMIT, held as a made row and said in the head's words: inside a text in backticks, a row that opens with a
    // comment mark is emptied with the code it holds, as for the words import and export.
    expect(escapeFaults(withMore(other, 'const t = `\n/* a\n * ${await f\\u0065tch(url)}\n`;'))).toEqual([]);
  });

  it('the limit of keep read one row at a time is of the libraries and the other files: in tools/gate.mjs both forms are named, by the count of rows that hold the word', () => {
    // The head's words said the limit a little wider than it is (the reader's PART 152; set right by the lead's ruling of Dec 15, 2026).
    for (const more of ["ctx.\nkeep\n('../x.txt', text);", "ctx. /* a */ keep /* b */ ('../x.txt', text);"]) {
      expect(shutFaults(withMore(GATE, more)), more).toEqual([`${GATE} names keep in 2 row(s) that are not, letter for letter, the 1 held`]);
      for (const name of [other, ...LIBS]) expect(shutFaults(withMore(name, more)), `${name}: ${more}`).toEqual([]);
    }
  });
});
