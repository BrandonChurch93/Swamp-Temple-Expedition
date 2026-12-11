# The heart's two sheets of water handed in as built sheets (note n3983)

Written 12:11 AM MT, Dec 11, 2026, by the clock. By hero_second_builder. Branch `agent/hero-heart-water`, head `648792c941f36eef8e9edd75cc4655ce05393df0`, one commit on main `e7569ee2e`. Main was not merged in (main stood at `eaee7d9e0` at the push).

Nothing here is judged by eye. No page was run on my machine, no picture opened, no draw made. Nothing is marked complete; the unit's number is not touched.

## First, for the lead: what changes what a test proves, and what reads against what

1. `src/scenes/heart/heart.test.ts`, old line 105 (and line 117 behind it). The case's sentence was: a row reads built only where a made file is handed in, "no other row does". It pinned no stand-in of water; it pinned the row's word. Ruling W3 and that sentence read against each other for the two rows. The mend on the branch: a row whose part the heart draws as a built sheet of water is asked to read built, by code, with no script, and a broken copy (the row read as a stand-in) is shown to fail; for the list of the layout the two rows are read as the rows they began as, as every built row already is. This changes what that test proves. It waits on the branch for the ruling (the deputy's n3988, point 1).
2. The lead's words: "the row's note says first pass, unjudged, and how handed in". The format of a row (`tools/lib/parts-core.mjs`, the list `known`) has no key for a note, and `tools/` is not mine to write. So the words stand in the comment over the call in `src/scenes/heart/draw.ts`, and how it is handed in stands in the row's `madeOf.files` (`src/core/draw.ts`, `src/scenes/heart/draw.ts`). If a key is wanted, it is tools'.
3. A row made by code must give `planned` (the format; addendum 005, rule 55). The two rows quote, from under "Water" in `kit/03-METHOD.md`: "one real water surface for each body of water". The kit's sentence goes on to name three bodies (the open swamp, the crossing, the flooded room) and not the heart's water. The tool's check holds the quoted words only; whether the heart's two waters are bodies of water under that sentence is the lead's.
4. `npm run parts` prints for each of the two rows `hash  passes ...: 2 of its file(s) new, changed or gone since the sums kept of its stand-in`. That is the tool's own word for its hash term (the files changed); it is no judgment of the water and I mark nothing by it.
5. From look (STATED, the deputy's n3988, point 3; not measured by me): `src/world/pool.ts` takes a thing only where it is a stand-in, so today the built puddle leaves area 8 dry to the look, and the built sheet at the foot of the steps gains nothing. The branch does not land before look's mend is on main.

## What a visitor gains

MEASURED by node: in every state of the heart on the way, each of the two waters is in the list the page is given once, as a built sheet (`is: 'water'`, flag false), at the place and in the shape its stand-in sheet had, and nowhere as a stand-in. STATED from look's paper: on the page as main stands a visitor gains nothing yet, and the puddle would lose its wet room, until look's mend. UNKNOWN: how either sheet shows on a page; no page was run.

The walk is not changed: the ground comes from the layout, and my waters case still wades both waters in every state (10 of 10).

## The change

- `src/scenes/heart/draw.ts` (+5, -2): `builtWaterOf` imported; the one call at the push of a thing with no made file: a sheet of water is handed in as `builtWaterOf(thing)`.
- `src/scenes/heart/parts.json` (+22, -6): the two rows `heart.water-at-the-foot-of-the-steps` and `heart.puddle-in-front-of-the-altar` read `built`, by `code`, with `files` and `planned`.
- `parts/PARTS.json` (+80, -56): written by `npm run parts`.
- `tests/scenes/hero-heart-water.test.ts` (new, 7 tests).

## Each edited old case, lines added and removed

`tests/scenes/hero-waters.test.ts` (mine): +6, -4.
- Removed 1, added 3: the comment at the head (old line 3).
- Removed 1, added 1: the test's title (old line 30).
- Removed 2, added 2: old lines 34 and 35, `is` 'standin' and flag true become `is` 'water' and flag false. The count (once, over every kind) and the place are the same lines as before.

`src/scenes/heart/heart.test.ts` (the heart's own case; `greyOf` is a helper inside this test file, not source): +18, -4.
- For lines 54 and 148 (`greyOf`): removed 1, added 1 (the import of `builtWaterOf` and the type `StandIn`); added 3 (a comment); removed 1, added 1 (`greyOf` turns a built sheet back to the stand-in sheet it was made from, as it does a made file); added 3 (the heart's grey sheets of water and their parts); added 4 in the first test: two waters, each drawn as the built sheet of its stand-in sheet (same place, same shape), and no stand-in or model of either part.
- For lines 105 and 117 (the row's word; point 1 above): removed 1, added 1 (the type of the config read gains `codeMade`); added 2 (the rule for a water's row); added 2 (its broken copy); removed 1, added 1 (the two rows read as the rows they began as for the list of the layout).

The whole of both, and of the two source files, is in `heart-water-n3983/edits.diff`.

## The reds, MEASURED before any mend (the call and the rows in, old cases untouched)

`old-cases-before-edit.log`, RC 1, 5 red: `hero-waters.test.ts` line 34 twice; `heart.test.ts` line 54 (both waters "drawn 0 times"), line 105 (both "it reads built and no made file is handed in for it"), line 148 (36 lines "drawn 0 times"). Named in mail131 before the mend. In mail129 I had read 54 and 117 only; 105 and 148 I had not read, and 117 lies behind 105.

## The numbers

| What | Log | RC | Count | Seconds |
|---|---|---|---|---|
| New case on main e7569ee2e, before the change | `red-on-main.log` | 1 | 6 of 7 red | 1.80 |
| New case at the head | `new-case.log` | 0 | 7 of 7 | 1.45 |
| My two cases and the heart's folder at the head | `cases.log` | 0 | 50 of 50, 6 files (hero-heart-water 7, hero-waters 10, heart 13, crown 8, stone 6, roots 6) | 4.32 |
| tsc | `tsc.log` | 0 | | 2 |
| `npm run parts -- --check` before the register was written | `parts-check-before-write.log` | 1 | "does NOT read as the lists give it" | 2 |
| `npm run parts` | `parts-write.log` | 0 | | 1 |
| `npm run parts -- --check` at the head | `parts-check.log` | 0 | "reads as the lists give it" | 2 |
| Wide: src/scenes, tests/scenes, tests/creatures, src/hands, src/world, and the cases of core and tools that read sheets or the register | `wide.log` | 0 | 1088 of 1088, 121 files | 667.62 |

The logs `red-on-main`, `old-cases-before-edit`, `parts-check-before-write`, `parts-write` and `wide` were made on the tree before the commit (their HEAD line names e7569ee2e and the count of files not committed). The wide run began after the last edit, so its tree held what the commit holds. The four logs at the head were run after the commit.

The register's counts line. Before (the register on disk at main e7569ee2e, `counts-before.txt`): 27 stand-in, 318 built, 0 fallback, 2 ended. After: "parts: 25 stand-in, 320 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder."

## The page file

The change touches what the page loads (`src/world/index.ts` reads the built sheets of the picture). `tests/core/page.test.mjs` runs beside it at perform's. My machine cannot run it: a page run on my machine is barred. Not run by me.

## Not done

- No merge of main; no statement yet through look's `wetRoomOf` and `waterDrawnOf`: that waits for look's mend and the deputy's word.
- No words in ASSETS.md or RECIPE.md for the two rows.

---

# Second commit: the heart's case brought to the lead's ruling of 12:13 AM (note n3993)

Written 12:20 AM MT, Dec 11, 2026, by the clock. New head of `agent/hero-heart-water`: `93f507bc4f67c5340c586cee0dad069af1b5e42e`, the second commit, on `648792c94`. Main is not merged in. What stands above this line describes the first commit; where the two differ, this part holds.

## The exception

The fault "it reads built and no made file is handed in for it" (main's line 96, word for word on the branch) gains one exception: a row whose part the heart draws at rest as a built sheet of water and nowhere as a stand-in. It is decided with the scenes check's own helper of ruling W3, `builtSheetsOf` (exported by `tests/scenes/checks.ts`), less any part that `standInsOf` gives. One line of code and two of comment stand before main's line 96; such a row that names a script is not excused.

What the first commit had and this one takes out again: the rule that a water's row must read built, by code, inside the heart's case, with its broken copy, and the wider type of the config read on main's line 92. That rule is held by my new case with the scenes check's `partsFaults`, both ways, where it was already.

## (a) Main's lines beside the branch's, compared by code

From `heart-water-n3983/lines-a.txt` (whole lines of `src/scenes/heart/heart.test.ts` at e7569ee2e, the same file on eaee7d9e0):

- main 97 to 99: word for word, unbroken, at the branch's lines 113 to 115.
- main 105 to 109: word for word, unbroken, at the branch's lines 121 to 125.
- main 117 to 120: word for word, unbroken, at the branch's lines 139 to 142.
- Lines of main 86 to 120 that differ: 94 (`builtFaults` takes the admitted rows, by default those the helper gives) and 115 (the line that builds the file held against the layout's list: the two waters are read as the rows they began as, as every row of a made file already is).
- Lines of main outside 86 to 120 that differ: 9 (the import from `src/core/draw.ts`) and 39 (`greyOf`).

## (b) and (c) The two negatives, after main's line 109

- (b) A row with no made file that is no such water, made to read built: the heart's file holds no row without a made file but the two waters, so the copy adds a water's own row under an id the heart draws nothing for (`heart.no-such-part`). It is caught, by the old fault's own words, and nothing else is named.
- (c) With the exception withheld (`builtFaults` given no admitted row), each water's row, reading built, is caught by the old fault's own words.
- Beside them: the rows the helper admits are the heart's two waters of the layout and no other.

## (d) The row's note

A row has no key for a note. It stands in the row's name: the layout's name, then "(first pass, unjudged: handed in as a built sheet of water by builtWaterOf)". My new case pins both names. The tools' check reads a name against the layout only for an ended row (`layoutSaysOf`); the heart's case holds the layout's list with the two rows read as they began. None of the cases run by node broke (below). I found no row of far's that carries a note in any parts.json on the 40 newest branches, so the form is mine. The comment in `src/scenes/heart/draw.ts` stands too. The unit's number is not touched.

UNKNOWN: whether the page file reads a row's name; it was not run by me.

## (e) Lines added and removed against main (git diff --numstat e7569ee2e 93f507bc4)

| File | Added | Removed |
|---|---|---|
| `src/scenes/heart/heart.test.ts` | 26 | 4 |
| `tests/scenes/hero-waters.test.ts` | 6 | 4 |
| `tests/scenes/hero-heart-water.test.ts` (new) | 81 | 0 |
| `src/scenes/heart/draw.ts` | 5 | 2 |
| `src/scenes/heart/parts.json` | 24 | 8 |
| `parts/PARTS.json` (by `npm run parts`) | 82 | 58 |

`heart.test.ts`, +26 -4: main 9 (import: -1 +1); +1 (import of `builtSheetsOf`); +3 (comment); main 39 (`greyOf`: -1 +1); +5 (the grey sheets of water, their parts, the rows the helper admits); +4 in the first test (each built sheet pinned once at its stand-in sheet's place and shape, nowhere as a stand-in or model); main 94 (-1 +1); +3 before main 96 (the exception); +6 after main 109 (the negatives); main 115 (-1 +1). The whole: `heart-water-n3983/edits-head2.diff`.

`hero-waters.test.ts` is as in the first commit.

## The numbers at the second head

| What | Log | RC | Count | Seconds |
|---|---|---|---|---|
| My two cases and the heart's folder, at 93f507bc4 | `cases-head2.log` | 0 | 50 of 50, 6 files | 4.63 |
| The same with the parts, gate and page-lines cases, on the tree of 93f507bc4 before the commit | `cases-2.log` | 0 | 205 of 205, 13 files | 6.84 |
| tsc at 93f507bc4 | `tsc-head2.log` | 0 | | 2 |
| `npm run parts -- --check` at 93f507bc4 | `parts-check-head2.log` | 0 | 25 stand-in, 320 built, 0 fallback, 2 ended | 1 |
| Wide at 93f507bc4 | `wide-head2-stopped.log` | none | STOPPED by me for the merge below: 177 cases passed, none red, not a whole run | |

---

# Third commit: far's row merged in (note n3997)

Written 12:39 AM MT, Dec 11, 2026, by the clock. New head of `agent/hero-heart-water`: `c8889db8082c0bdeb562087e5cdb9d3c74f82f91`, the merge of `agent/scenes-far-lit` `29c4bbf54` into `93f507bc4` (merged, not rebased). Main was not merged (it stood at `686be71fb` at the fetch before the merge).

The one conflict was `parts/PARTS.json`, which both sides wrote. It is settled by `npm run parts` and nothing by hand. The tool reads the register on disk, so it was begun once from far's side and once from mine (`merge-parts-from-theirs.log`, `merge-parts-from-ours.log`): the two registers are the same file, compared by `cmp`. Counts: "26 stand-in, 320 built, 0 fallback, 2 ended" (the branch's 25 and far's one row more).

| What | Log | RC | Count | Seconds |
|---|---|---|---|---|
| `npm run parts -- --check` | `parts-check-head3.log` | 0 | "reads as the lists give it" | 1 |
| tsc | `tsc-head3.log` | 0 | | 2 |
| My two cases, the heart's folder, the parts, gate and page-lines cases | `cases-head3.log` | 0 | 205 of 205, 13 files | 6.54 |
| Wide (the same list of folders and files as the first wide run) | `wide-head3.log` | 0 | 1096 of 1096 | 595.38 |

The page file was not run by me. Nothing is marked complete; the unit's number is not touched.
