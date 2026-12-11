# n4160 / n4162: the hand-in of E (the bound alone) on `agent/hands-start-words`

Nothing in this change bends a kit sentence. One thing changes what the walker is shown: the words to take a thing
no longer show from every distance, only within `messages.takeWithinM`. It is the lead's ruling of Dec 11 (ASK 27,
E), not Brandon's word; his veto parks the mend (term 8).

Labels: MEASURED = by code or by a run on this machine; STATED = somebody's word; UNKNOWN = not found out.

## 1. The finding, first (MEASURED)

Both take messages first show while the walk's table still stands at `landing.boat`.

| | tick | table at | flat to the thing | eyes to the words | capital letter |
|---|---|---|---|---|---|
| `machete.take` first shows | 507 | `landing.boat` | 3.492 m | 3.513 m | 9.11 px |
| `lantern.take` first shows | 522 | `landing.boat` | 3.494 m | 3.545 m | 9.02 px |
| `machete.take` first at or over 19.2144 px | 1127 | `landing.boat` | 1.609 m | 1.653 m | 19.35 px |
| `lantern.take` first at or over 19.2144 px | 1133 | `landing.boat` | 1.536 m | 1.651 m | 19.37 px |

- The table stays at `landing.boat` until tick 1213 of the performer's whole take of the real landing; the least
  flat distance to a thing while it stands there is 0.336 m. So "from the boat" in the lead's term 3 holds only as
  "from where the boat starts": at tick 36 neither shows (10.323 m and 10.405 m flat, 3.10 px and 3.07 px), but the
  state named `landing.boat` lasts long after the walker has come within 3.5 m of both things.
- From tick 507 to tick 1126 words are shown that are under 19.2144 px tall (the height perform's case holds).

Window 1280 x 720, 30 ticks a second, letter `engine.wordsLetterHeightM` 0.035 m, unchanged.

## 2. The head

- `agent/hands-start-words` at `a206dd9c2` (tree `edaff2dd7`), pushed. Parents: `48adac722` (E) and main `550d8a904`.
  Merged with `git merge --no-ff --no-commit`, no conflict, never rebased.
- `48adac722` is the head perform took for the page run (n4166). `a206dd9c2` differs from it by the merge of main
  alone: no file of mine changed after `48adac722`.
- Against main `550d8a904` (`git diff --numstat origin/main...HEAD`):

| file | lines in | lines out |
|---|---|---|
| `config/showcase.json` | 1 | 0 |
| `src/hands/config-paths.ts` | 3 | 0 |
| `src/hands/messages.ts` | 11 | 4 |
| `src/hands/numbers.ts` | 15 | 0 |
| `src/hands/take-within.test.ts` (new) | 95 | 0 |
| `src/perform/start-words-far.test.ts` (new, perform's `3db9d000c`, unchanged: the diff to it is empty) | 44 | 0 |

- The config: the one new key `messages.takeWithinM` = 3.5, on the line after `messages.readDistanceM`; nothing
  else there. `messages.readDistanceM` keeps its other uses.
- `parts/PARTS.json` is NOT carried (n4167). The parts check on `a206dd9c2` (`node tools/parts.mjs --check`,
  13 s) reads rc 1 with the deputy's words: "hands.messages: 3 of its file(s) new, changed or gone since the sums
  kept of its stand-in" and "The register on disk does NOT read as the lists give it. Run: npm run parts." The
  command was not run by hands. Raw: `raw/parts-check.raw`.

## 3. Every test file touched

- No existing test line changed (term 1): the only two test files in the diff are new.
- `src/hands/take-within.test.ts`, +95, three cases, places from the config, no typed number:
  1. the key is `messages.takeWithinM` of the config, a length above 0 that the hands read and never replace;
  2. both sides of the key: a letter's height within it the words show, a letter's height beyond it they do not
     (this is the case of term 4);
  3. a walker who walks in gets the words at the tick he is within it and no sooner, whatever length the key has.
- `src/perform/start-words-far.test.ts`, +44, perform's, unchanged (term 5).
- Neither new file stands in `tests/QUICK-SET.txt` or `tests/SLOW-SET.txt`: the lists are the deputy's. The trial
  ran `src/hands` whole and perform's case by name.

## 4. The red log of the new case on main (term 4, MEASURED)

`raw/red-new-case-on-main.raw`: the new file against main's `src/hands/messages.ts`: rc 1, 1 file failed, 3 of 3
cases failed. Their first fault lines:

- "AssertionError: undefined: expected [Function] to throw an error"
- "AssertionError: machete.take, 3.535 m off: expected true to be false"
- "AssertionError: machete.take at the start, 3.3038554750473055 m off with a key of 1.6519277375236527 m:
  expected true to be false"

## 5. The figures of term 3 (MEASURED; `raw/figures.json.txt`, the probe's source `raw/figures-probe.test.ts.txt`)

| sum, window 720 high | by code | the lead's sum |
|---|---|---|
| capital letter at 3.50 m | 9.14 px | about 9.1 |
| capital letter at 1.5 m | 21.33 px | 21.3 |
| distance for 12 px | 2.666 m | 2.67 |
| distance for 19.2144 px | 1.665 m | about 1.67 |

| world | message | first shows | flat | to the words | tall |
|---|---|---|---|---|---|
| stand-in, at the start | `machete.take` | tick 0, `landing.boat` | 3.304 m | 3.326 m | 9.62 px |
| stand-in, at the start | `lantern.take` | tick 0, `landing.boat` | 3.361 m | 3.413 m | 9.37 px |
| real landing | `machete.take` | tick 507, `landing.boat` | 3.492 m | 3.513 m | 9.11 px |
| real landing | `lantern.take` | tick 522, `landing.boat` | 3.494 m | 3.545 m | 9.02 px |

In the stand-in world both show at the very start: the walker starts 3.3 m from the things there. That is why the
key is 3.5 m: it keeps the eight existing `src/hands` cases that read the words to take at the stand-in start.

## 6. Why perform's case turns green (term 7, MEASURED, not the lead's reading repeated)

- Perform's case reads one tick, tick 36 of the real landing. At that tick the walker is 10.323 m (machete) and
  10.405 m (lantern) flat from the things, beyond the key, so no take message is shown and the case finds no
  shown words under its height. Before any mend it was red (`raw/red.raw`): both showed at tick 36, 3.1 px and
  3.07 px tall, 10.33 m and 10.42 m from the eyes.
- It does not turn green because the shown words are tall enough. Read at any tick from 507 to 1126 the same
  case would be red: words are shown there under 19.2144 px (9.11 px and 9.02 px where they first show). They reach its height at ticks 1127
  (machete, 1.653 m to the words) and 1133 (lantern, 1.651 m).
- The line offered for the end list (the list is the lead's; hands writes nothing under `kit/`):
  "Take messages show within `messages.takeWithinM` (3.5 m, a first value that keeps the eight stand-in cases).
  Perform's start case is green because nothing shows at its tick 36; from tick 507 to 1126 of the real landing
  shown take words are under its 19.2 px (about 9 px where they first show). The end may move the key or the letter."

## 7. Lines that read against each other (both named, none settled silently)

a. The lead's term 2: "Comment: a first value that keeps the eight; the end may move it." The deputy's n4160: "you
   add the one new key under messages and nothing else there." Taken: the comment stands in `src/hands/numbers.ts`
   (at `takeWithinOf`), not in the config.
b. The lead's term 6: "the six emulator files." The trial ran seven: my five under `tests/hands`, the hint
   session's, and the route's (near's file, n4154 kept it out of my slow slice; here it is run because the trial
   asks for the emulator files).
c. The lead's term 3: "neither shows from the boat." MEASURED: neither shows from where the boat starts, but both
   show while the table is still at `landing.boat` (section 1).
d. The lead's term 4: "one new hands case." The new file has three cases; the second is the one that holds both
   sides of the key.

## 8. The trial of term 6

### Trial A, on `48adac722` (the head perform took), MEASURED

- head 48adac722e1438eb9ab6489235359650030f78c0 tree f3aae1f036ef5ec0a46e25e941bb98cf6dad7dae; tree clean: 0 line(s) of status; free before the build MB 1484 at 9:51:11 AM
- end 10:24:38 AM free MB 1483 least MB 976
- build rc 0 seconds 10 free after MB 1484

| row | rc | files | cases | seconds |
|---|---|---|---|---|
| quick-list | 0 | Test Files 300 passed (300) | Tests 2903 passed, 1 expected fail, 2 skipped (2906) | 291 |
| src-hands | 0 | Test Files 16 passed (16) | Tests 91 passed (91) | 96 |
| perform-case | 0 | Test Files 1 passed (1) | Tests 1 passed (1) | 3 |
| dropped-emulator | 0 | Test Files 1 passed (1) | Tests 1 passed (1) | 129 |
| emulator | 0 | Test Files 1 passed (1) | Tests 1 passed (1) | 117 |
| lost-emulator | 0 | Test Files 1 passed (1) | Tests 1 passed (1) | 126 |
| disc-emulator | 0 | Test Files 1 passed (1) | Tests 1 passed (1) | 119 |
| arrive-emulator | 0 | Test Files 1 passed (1) | Tests 1 passed (1) | 119 |
| hint-session-emulator | 0 | Test Files 1 passed (1) | Tests 1 passed (1) | 78 |
| route-emulator | 0 | Test Files 1 passed (1) | Tests 2 passed (2) | 919 |

Ten rows, ten rc 0, no file NOT RUN. By `/tmp/next/trial160.sh` (its text: `raw/trial160.sh.txt`): the build `npm run build -- --mode working`, then `npm test --` with the quick list whole, `src/hands`, perform's case, and the seven emulator files one by one; no switch and no variable set. Logs: `raw/trial-a/` (`table.log`, one `.raw` a row, `disk.log`, `disk-samples.txt`, `build.raw`).

### Trial B, on `a206dd9c2` (main `550d8a904` merged in)

Began 10:25 AM MT; not ended when this file was written. Its table and logs follow in `records/n4160/TRIAL-B.md` and `raw/trial-b/`. A red in it goes to the deputy at once with its words.
