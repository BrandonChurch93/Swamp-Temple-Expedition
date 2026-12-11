# The escape's rising water as a built sheet: the hand-in (job 2 of n4041, by the deputy's note n4056)

FIRST LINE, WAITING FOR THE LEAD'S RULING: branch B changes what three standing cases of `src/scenes/escape/escape.test.ts` prove (they held the rising water as a stand-in; they would hold it as a built sheet), and on both branches the row reads built, by code, under the kit's sentence "The rising water is a moving surface ... with spray, foam and torrents through the walls" while no spray is drawn (the row's name says so). Neither branch lands before his word.

Written by `/root/room_waters_builder`, Dec 11, 2026, 02:46 AM MT. By code and by node only: no picture opened, nothing drawn to look at, nothing marked complete, the unit's number not touched. The torrents' row and the swamp's row are not touched.

## The two branches (both off main 3be963e78, pushed, not merged)

- A, `agent/roomwater-rising-a`, one commit `9216b68073870c47284d5d955fb18f4903d565e9`: the build and added cases only. 190 lines in, 19 out, four files:
  - `src/scenes/escape/draw.ts` 7 in, 2 out: in `drawing.draw`, the sheet of the rising water that `greyDrawing` gives (already lowered with its room by `lowered` of ./sinking.ts) is turned by `builtWaterOf`; the import; the head's words. `risingOf`, `greyDrawing` and `sinking.ts` keep every line.
  - `src/scenes/escape/parts.json` 12 in, 4 out: the row `escape.the-rising-water` reads built, by code, files `src/core/draw.ts` and `src/scenes/escape/draw.ts`, planned kit/03-METHOD.md, "Rooms that break", "The rising water is a moving surface"; its name "The rising water (first pass, unjudged: handed in as a built sheet of water by builtWaterOf; no spray this pass)".
  - `parts/PARTS.json` 25 in, 13 out: as `npm run parts` wrote it, no line by hand. Counts 25 stand-in, 321 built, 0 fallback, 2 ended (main: 26 and 320). `npm run parts -- --check`: "The register on disk reads as the lists give it"; the hash term says "passes" of the row.
  - `tests/scenes/escape-waters.test.ts` new, 146 lines, five cases.
- B, `agent/roomwater-rising-b`, A plus one commit `2ba10e08b24cce87f8a0b07a1103eaeba86b404b`: `src/scenes/escape/escape.test.ts` 14 in, 5 out. The whole of it is `rising/b-edits.diff` beside this file.

## The standing cases that are red on A, left as they stand (MEASURED)

All three in `src/scenes/escape/escape.test.ts`; no other standing case of the files run is red.

1. "keeps a parts.json that is the list of what it draws, and a list with a row less is caught" (line 276: a row that reads built with no made file handed in).
2. "is one sheet at the height the walk is handed, in every state of a room and as it rises, and none outside the rooms" (its `risingFaults` counts only stand-ins: it finds 0 sheets where the walk is handed 1).
3. "fails on a broken copy: a sheet left where the water started, a sheet left out, a sheet drawn where no water stands" (the same count).

`src/scenes/escape/made.test.ts` is green on A, 9 of 9: its case on the torrents' flag is not met while the torrents' row is not touched.

## B's edits, lines in and out

In case 1 (the one near's swamp meets too):
- line 262 out, in: the config's type gains `codeMade` (1 out, 1 in).
- 3 in after line 265: the rising water's row is asked to read built, by code, with no script; otherwise "it is drawn as a built sheet of water and its row does not read built, by code".
- line 278 out, 2 in: the broken copy that turned the rising row to built and asked for a fault is replaced by its opposite: the row read as the stand-in it was is caught.
- line 286 out, in: the layout's list holds the rising row as the row it began as, as it holds the rows of made files (1 out, 1 in).
In cases 2 and 3:
- line 303 out, 3 in: `risingFaults` reads a sheet of the part in either kind.
- 1 in after line 307: a sheet that is no built sheet with the flag false is a fault.
- line 341 out, 3 in: the broken copy "a sheet left out" leaves out either kind; one more broken copy: the stand-in sheet in the built sheet's place.
No title is changed. What they prove after: the same heights, places and counts, of a built sheet in place of a stand-in.

## What was run, and how (MEASURED on this machine; raw output under `rising/`)

- `npx tsc --noEmit -p .`: RC 0 on A and on B.
- The new file alone, `npx vitest run tests/scenes/escape-waters.test.ts`: 5 of 5, 45 ms of tests, 1.9 s whole with import, 2.8 s wall: for the quick list. Against main's draw.ts it is 5 of 5 red.
- On A, every file of tests/QUICK-SET.txt (290) and the new one, one run: 2,705 cases passed, 1 expected fail, 2 skipped, 246.4 s; 290 files passed, 1 failed: `tests/tools/film.test.mjs`, with no case run, because the folder `out/work/tests/` was not there in this worktree (mkdtemp, ENOENT). With the folder made it is 60 of 60. Among the 290: `tests/world/flood.test.ts`, `built-rooms.test.ts`, `plain-water.test.ts`, `src/scenes/escape/sinking.test.ts`, `torrents-top.test.ts`, `door.test.ts`, `tests/scenes/checks-parts.test.ts`, `hero-heart-water.test.ts`.
- On A, eight more files in one run, 195.5 s: `src/scenes/escape/escape.test.ts` 65 of 68 (the three above; 36.1 s), `made.test.ts` 9 of 9 (43.0 s), `gap.test.ts` 8 of 8, `slow.test.ts` 6 of 6, `tests/core/whole-take-draws.test.ts` 3 of 3 (122.4 s), `tests/core/ending.test.ts` 9 of 9, `tests/tools/pictures.test.mjs` 29 of 29, `tests/tools/film.test.mjs` 60 of 60.
- On B: `src/scenes/escape/escape.test.ts` 68 of 68 (32.6 s) and the new file 5 of 5. B differs from A by that one test file; the other files were not run again on B. Against main's draw.ts, B's case 2 is red: it now holds the built sheet.
- NOT RUN: `tests/core/page.test.mjs`. `src/scenes/escape/draw.ts` is loaded by the page, so it runs beside this group. Whether this machine can run it: UNKNOWN. What is there: playwright with chromium-1255; free disk 4,278 MB against a need RECKONED at 1,280 MB (the file builds the site twice, a built site here is 340 MB, plus 600). It stands at 1,181 s in the slow list. I run it on your word.
- NOT RUN: any other file of tests/SLOW-SET.txt; `npm run gate`; `npm run walk`. The record under out/keep is not made; this landing is under src/, so it would make one stale.
- tests/QUICK-SET.txt and tests/SLOW-SET.txt are not touched: the new file waits for its place.

## Read only: the smallest kind for particles (RECKONED from reading; nothing written)

The contract (`src/core/draw.ts`) has four kinds of thing: stand-in, words, built model, built water. The smallest fifth would be plain data and pure like those, and would hold no particle: a source, from which the drawer reckons where each particle is at a tick, so that the same tick gives the same frame and the engine keeps nothing between pictures (the rule `WaterMark` already stands on). Its fields: `is: 'particles'`, `part`, `unit`, `standIn: false`; the box they are born in (min and max, metres, the world's frame); the speed they leave with (three numbers, metres a second) and how far it scatters; how many a second; how long each lives, in seconds; its size in metres; the name of a surface of the look (as a made file names its materials); the seed; the tick its source began at. Gravity would be one number of the config. Files of src/core it would touch: `draw.ts` (the interface, the union `DrawThing`, a branch of `faultsOf` with its checks of numbers, a taker beside `waterSheetsOf`) and `standins.ts` (where each kind is laid as a mesh, about line 480; the views, about line 645, so that the `standins` view reads it as built; the counts of `info`, about line 1010; and the drawing itself, as points or small faces), with `draw.test.ts` and the tests of standins.ts. Outside src/core: a surface under src/world (torrent-water and its foam stand in surfaces.ts today), and `tests/scenes/checks.ts`, whose `partsFaults` lets only a sheet of water read built by code. What each would hand it. The torrents: two sources, one for each torrent of the bake's table (`stone.torrents.each` of public/models/escape/made/models.json): the lip in the wall's face (the left wall at z -18.3, 1.5 m wide; the right at z -18.05, 1.0 m wide; both from 2.5 to 3.0 m over the hall's floor), the speed out (2.066 and 2.015 m/s, into the room), a life of the fall (0.749 s), the surface torrent-water, begun at the tick the escape begins, lower by what the temple is down. The spray: sources where the fast water meets the standing water: at each torrent's foot on the rising surface (x -1.153 and 1.192, half widths 1.15 and 0.9 m, at the slot's `surfaceYM`), thrown up, short-lived, in the foam's tint; and, if the lead wants it there, along the edges of the rising sheet, its count following the slot's `riseMps`. Each from the slot, the tick and the config's seed alone.
