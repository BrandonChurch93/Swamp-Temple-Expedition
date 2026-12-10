# T5 of the built sheet of water and a whole run: a paper by code (notes n3763, n3765, n3766)

Engine builder, 2:14 PM MT, Dec 10, 2026. Nothing lands by this paper. No tracked file changed, no test line moved; T5 NOT RUN; no page, build, browser, server or picture.
My two times: last memory cut between 2:01:03 and 2:02:43 PM MT, Dec 10; last re-read 2:02 to 2:03 PM MT, Dec 10, short by n3479 (the 39 notes n3763 down to n3311, my state file's tail). Between them: SLIP 231, four reading steps by git and grep, redone after where this paper rests on them. Every reading and run below began after my mail of both times (2:04 PM) and the deputy's yes (n3766).
Raw, under red-green/ beside this paper, each block with who, head, command, rc: X-t5-list.txt (20 blocks: vitest list, collect only, on untracked copies; "L2" below is its block 2), X-t5-words.txt (18 runs of one tiny file of no page, no import from the page file; "W4" is its block 4), X-t5-greps.txt, X-t5-tree-back.txt (each way's diff, the copies moved out, the tree equal to its head), X-t5-words.test.mjs.txt, X-t5-make.py.txt (makes the copies), X-t5-runlog-here.sh.txt.
Where: a thin scratch tree out/work/wt-t5, detached at f21780c7271707f710de93eae5a867f406132d03 (kept, 28 MB), vitest 4.1.12, node alone. A mishap, mailed 2:07 PM: the tree's first make, a whole checkout, ran the disk to nothing; git took it away itself, I removed nothing; free disk after 1,170 MB, at the end 1,141 MB.

## 1. Is that so? YES (MEASURED)
Lines of tests/core/page.test.mjs at f21780c72 (on main 2b8e7c153 the same words stand one line lower: 66, 68, 73 to 76):
- 65: `const ASKED = (process.env.PAGE_PART ?? '').split(',').map((word) => word.trim()).filter(Boolean);`
- 67: `` const runs = (name) => ASKED.length === 0 || ASKED.some((word) => name === word || name.startsWith(`${word}.`)); ``
- 72 to 75: `const part = (name, group, tests) => {` / `  if (!PARTS.includes(name)) PARTS.push(name);` / `  if (runs(name)) describe(group, tests);` / `};`
- 3498: `part('world.water', 'the world on the page', () => {`; 3505: `  test('a built sheet of water is seen in the views water and ids ...', async () => {`, a plain test (line 94 and 95: `test` is `it`).
With PAGE_PART unset ASKED is empty, so line 67 is true for every name and line 74 registers every part. The head's line 17 says so: "With no part named the whole file runs, as before".
By the runner, on an untracked byte copy of the file (sha256 equal), nothing run: no part named: 81 tests listed, T5 among them (L2); PAGE_PART=world.water: 1, T5 (L3); PAGE_PART=world: 43, T5 among them (L4). So there are two doors into a run that is not alone: no part named, and the word world.
Collecting started no build, browser or server: the two builds and the browser stand in beforeAll (lines 304 to 321), and a list ran no hook: no such process and no out/ folder after (X-t5-tree-back.txt).
Main's own count is not measured by me: my copy of main's file does not collect in this tree (L20, rc 1: it imports ./page-lines.ts, not there at f21780c72); not gone round. "81 on batch 23" is the deputy's (STATED). In a batch with f21780c72 as laid: 82 by sum, not measured.

## 2. The ways
Each is MEASURED on an untracked copy at f21780c72 by vitest list. The runner's count words are MEASURED by the tiny file (two plain tests of another part, one held test whose body prints a line), default reporter. As laid it prints `(3 tests)` and `Tests  3 passed (3)`, body run (W1).

A. A second helper beside `part`: the part is registered only where it is asked for by its whole name.
- Added after line 75, five lines: `/** A part held out of every run but its own: it is registered only where it is asked for by its whole name. */` / `const partAlone = (name, group, tests) => {` / `  if (!PARTS.includes(name)) PARTS.push(name);` / `  if (ASKED.includes(name)) describe(group, tests);` / `};`
- Line 3498, before: `part('world.water', 'the world on the page', () => {`; after: `partAlone('world.water', 'the world on the page', () => {`. That line is of f21780c72, my unmerged commit; no line of main moves.
- Whole run: 80 listed, T5 not among them (L15): the file's count without T5; no skipped, no todo: tiny `(2 tests)`, `Tests  2 passed (2)`, body not run (W4). The log does not name T5 at all.
- PAGE_PART=world.water: 1 listed, T5 (L5); tiny `Tests  1 passed (1)`, body run (W5). PAGE_PART=world: 42, T5 not among them (L6; W6).
B. As A, and one line more after the helper's fourth: `  else if (ASKED.length === 0) describe.skip(group, tests);`
- Whole run: 80 listed (L16; a list names no skipped test), but the run counts it: tiny `(3 tests | 1 skipped)`, `Tests  2 passed | 1 skipped (3)`, body not run (W7). The bracket's total counts T5; the passed count does not.
- PAGE_PART=world.water: 1, T5 (L7; W8). PAGE_PART=world: 42 (L8), tiny `Tests  2 passed (2)`, no skipped (W9).
C. As A, and one line more after the helper's fourth: ``   else if (ASKED.length === 0) describe(group, () => it.todo(`${name}: laid as text, not run; it runs alone, by PAGE_PART=${name}`)); ``
- Whole run: 80 listed (L17); tiny `(3 tests | 1 todo)`, `Tests  2 passed | 1 todo (3)`, body not run (W10). The log can name the part. PAGE_PART=world.water: 1, T5 (L9; W11). PAGE_PART=world: 42 (L10; W12).
D. No helper; line 67 changed. Before: line 67 as in section 1. After, two lines: `const ALONE = ['world.water'];` / `` const runs = (name) => (ALONE.includes(name) ? ASKED.includes(name) : ASKED.length === 0 || ASKED.some((word) => name === word || name.startsWith(`${word}.`))); ``
- Counts as A (L18, L11, L12; W13 to W15). But line 67 is a standing line of main: a line of a test file moves. Not offered.
E. One line in the test's body after line 3505: `    if (!ASKED.includes('world.water')) return;`
- Whole run: 81 listed, T5 among them (L19); tiny `(3 tests)`, `Tests  3 passed (3)`, body NOT run (W16): a test counted passed that did not run. Against "never counted green"; named so that it is refused.
F. Not in the file (by reading, not made): T5's text in a file that the runner's pattern does not match (vitest.config.ts: `tests/**/*.test.{ts,mjs}`) needs the page file's own helpers, which are not exported; as a comment it is no code and cannot be named. G. As today: f21780c72 in no batch.
By sum from the deputy's 81, not measured: a whole run of the file in a batch would read, as laid, 82 passed (82) with T5 run; A or D, 81 passed (81); B, 81 passed | 1 skipped (82); C, 81 passed | 1 todo (82); E, 82 passed (82) with T5 unrun.

## 3. Which way I would take, and why
A. (1) "A test that does not run is never counted": under A the runner counts nothing for T5, in no bracket. B and C put it into the bracket's total and bring a skipped or todo mark into every whole run, where the file holds none today (git grep for .skip, .todo, .only, .each, skipIf, runIf: rc 1 at both heads). (2) No standing line of main moves: five added lines and one line of my own unmerged commit. (3) Both doors are shut, and PAGE_PART=world.water alone opens it: the lead's "alone". (4) The check of the last line (4537) still knows the name: a word that names no part still stops the file.
Its cost: a whole run's log is silent on T5; nothing in the train's line tells that a test is held. If that is to be told in each run, C tells it by name and B by a count. Two lines would read against each other: the head's line 17 ("With no part named the whole file runs") and the helper; one sentence added at the head would mend it, on a comment line of main, the lead's to allow. Nothing is laid: no skip mark, flag or helper is committed anywhere.

UNKNOWN: T5's own result (never run). Main's count by my own measure, and a batch's. How perform's train takes its count: its script, its reporter and whether it reads a skipped or todo count are not known to me; MEASURED on main: no file under tools/, nor package.json, nor vitest.config.ts holds the word skipped or todo (git grep, rc 1); npm test (package.json 13) names the default reporter and tools/lib/test-builds.mjs, whose one printed line (79) is for a red file's kept build. Whether main's tests/core/page-lines.test.ts, which reads the page file by text (line 89), is green with T5's text or a helper in the file: not run, no merge made.
NOT RUN: T5; any page test; any tracked test file; tsc; npm test; a merge of f21780c72 with main. No picture opened or made.
