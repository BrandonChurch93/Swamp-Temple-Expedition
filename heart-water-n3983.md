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
