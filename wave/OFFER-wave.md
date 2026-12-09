# The offer of escape.the-wave, a first built form (notes n3567 and n3581 of the deputy)

Written 4:09 PM MT, Dec 9, from the clock, by far (scenes_far_builder). Free disk when written: 1542 MB (df -m, MEASURED). Nothing here is called approved or finished: his eye judges. Nothing is landed; the landing is the lead's word.

## 1. Head (MEASURED by git)

- Branch `agent/scenes-far-wave`, local = origin = `5febb70dd8d7027c6d13836fc1ed65af6237b03e` (tree `51c16143f0d2d201043e4a5f1df630fc3f44e264`).
- Two commits over `lead/batch16` `0dedd700020e2f990426081772fa338a505b4e10`: `012f3446b237705088206d37598e76b6dd39addd` (the six files of n3567 point 2; known red at escape.test.ts line 163, never offered), then `5febb70dd` (the mend of n3581).
- The maker stays on `agent/scenes-far-bake` `0942247230565d39774226b4cc50805679241e0a` (`pipeline/blender/escape/stone.py`), never merged.

## 2. Files against the base (MEASURED: `git diff --numstat 0dedd7000 5febb70dd`): 7 files, +180 -9

| file | lines | what |
|---|---|---|
| `public/models/escape/made/the-wave.glb` | new, 1,943,524 B | film: 40,458 triangles; sha256 dbb497f8371924c94e50c05a0410c99f20c6fb673f98372f3dbb1b44028cea69 |
| `public/models/escape/made/rough/the-wave.glb` | new, 594,740 B | rough: 11,100 triangles; sha256 17fb98e88e23f621c97fbdc610c456747ef209dd67c16f1ff6883eaee451a1e4 |
| `public/models/escape/made/models.json` | +53 -1 | the wave's row between the boat's and the torrents'; the total |
| `public/models/escape/made/rough/models.json` | +53 -1 | the same, rough |
| `src/scenes/escape/parts.json` | +12 -4 | the one row: state built, by script, four files, the maker's branch and commit |
| `src/scenes/escape/draw.ts` | +2 -2 | the mend (n3581 point 1), lines 15 and 62 |
| `src/scenes/escape/made.test.ts` | +60 -1 | the new case, its imports, and the ONE existing line (n3581 point 2) |

Not carried, by n3567 point 3: `parts/PARTS.json`. Nothing under `world/`, `sound/`, `references/`, `kit/` or `config/`. No key of `config/look.json`, no light, air or water value. The triangle counts and the bake's seconds are from the bake's own log (read at 3:24 PM MT); the bytes and sums are read from the files now.

## 3. The test lines of `src/scenes/escape/made.test.ts` (MEASURED: `git diff -U0 0dedd7000 5febb70dd`)

- ADDED, new lines 25 to 31: seven import lines (`performBuildOf`, `perform`, `makeWorld`, `gatherSystems`, `SLOW_TEST_MS`, `travellers`; line 31 `poseOf, thingsOf`, added with the mend).
- ADDED, new lines 288 to 339: one blank line, five lines of comment and the case `hands in the wave's file, in the full set and in each smaller set, and at every tick of the performer's whole take where the wave is in the scene draws it once, as that file, and no stand-in of it; ...`.
- THE ONE EXISTING LINE CHANGED (base line 169; line 175 at 012f3446b; now line 176), word for word:
  - old: `        const centre = solidOfPart(row.part)!.centre;`
  - new: `        const centre = poseOf(thingsOf(sources, UNIT).find((thing) => thing.part === row.part)!.solid).p;`
- No other existing test line moves; no expect is loosened or removed; `escape.test.ts` is unchanged (its line 163 is green by the mend alone).

What the new case holds: the wave's row is handed in; its file is on disk in the full set and in each smaller set; the performer's whole take is played once in the site as built, and at every tick where the escape as stand-ins has the wave's grey box in the scene, the page's own drawing has the wave's file exactly once, as the handed-in file, and no stand-in of it; three broken copies (the grey box kept; the grey box beside the file; the wave left out) are red at every such tick; a row that no longer names the file hands nothing in. Shown red once with the old row (`made.test.RED-old-row.log`: 2 failed of 7), green with the new.

SAID PLAINLY: n3567 point 3 says "the kept take". The case plays the performer's whole take (`buildOf(built).wholeTake`, seed from the config) and does not read `tools/kept-take.json`. MEASURED: that take has 41,152 ticks (the count n3490 names for the kept take). NOT checked by me: that its sum equals the kept take's.

## 4. The mend (n3581 point 1), word for word

`src/scenes/escape/draw.ts`
- line 15 old: `import { drawThings, standIn, thingsOf } from '../logrun/blockout.ts';`
- line 15 new: `import { drawThings, poseOf, standIn, thingsOf } from '../logrun/blockout.ts';`
- line 62 old: `    const places = new Map(thingsOf(world.sources, UNIT).map((thing) => [thing.part, thing.solid.centre]));`
- line 62 new: `    const places = new Map(thingsOf(world.sources, UNIT).map((thing) => [thing.part, poseOf(thing.solid).p]));`

The fault it mends (MEASURED on the scratch tree with the six files laid as they were then committed in 012f3446b; one red print, not run again; `escape.test.RED-before-mend.log`): `escape.test.ts` line 163: "escape.the-wave: it stands at 0, 0.675, -0.75, not at 0, 0.050000000000000044, -0.75" (1 failed of 68). The wave's solid is of kind water; a water stand-in stands at the middle of its surface (`blockout.ts` lines 150 to 152), and the made file's move was reckoned from the solid's centre: 0.625 m too high.

SHOWN BY CODE (`moves-compare.txt`, from `moves-before.txt` at 012f3446b and `moves-after.txt` at 5febb70dd; the reader is `readers/moves.test.ts`): 2,585 moves = every made file at 15 states x 5 stages (as it is; the blocks before their fall, half way, down; down with the temple settled) x 11 places of the boat.
- escape.falling-blocks-in-the-hall: 825 lines, 825 equal text before and after.
- escape.flat-boat-waiting: 825 lines, 825 equal.
- escape.torrents-through-the-side-walls-of-the-hall: 825 lines, 825 equal.
- escape.the-wave: 110 lines, each lower by exactly [0, 0.625, 0], the turn equal.
So for every thing that is not water the reckoning gives the same numbers as before.

No second bake. The models of the six files are as committed in 012f3446b.

## 5. Checks (MEASURED, in the scratch tree `out/work/wt-far2`, one at a time, nothing beside them)

- `npx tsc --noEmit`: rc 0 (`tsc-mend.log`, 0 B).
- With the mend, 3:51:33 to 3:53:04 PM MT (`tests2.tsv`; the raw logs `*.mend.log`):
  - `made.test.ts` rc 0, Tests 7 passed (7), 41 s
  - `escape.test.ts` rc 0, Tests 68 passed (68), 35 s
  - `door.test.ts` rc 0, Tests 2 passed (2)
  - `sinking.test.ts` rc 0, Tests 9 passed (9)
  - `site-config.test.ts` rc 0, Tests 4 passed (4)
  - `torrents-top.test.ts` rc 0, Tests 1 passed (1)
- `npm run parts -- --check`, run at 012f3446b (the mend's commit changes draw.ts and made.test.ts alone, no list): rc 1, as it must while the register is not carried: "parts: 30 stand-in, 315 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk does NOT read as the lists give it." The register on disk reads 31 stand-in, 314 built (the base's own commit line). Every unit's line reads pass (escape: 6 parts). `parts-check.log`.
- NOT RUN: the whole `npm test`; the four (none on my machine, n3567 point 4); `npm run determinism`; the page tests; any test outside `src/scenes/escape/`; the parts check at 5febb70dd; a film-tier still.

## 6. The stills (MEASURED by code; no still opened as a picture, none marked, cropped or scaled)

One frame where the wave shows, chosen by code (`shows.txt`, reader `readers/shows.test.ts`): of the take's 41,152 ticks the wave is in the scene at 1,240 (ticks 39,913 to 41,152); tick 40,396 = frame 20198 (two ticks a frame): the boat at 10.49 m of its line (the layout's note names metre 10.5 as picture 14's moment), the wave's place 15.11 m from the eyes, 10.7 degrees off the line of sight.

Drawn 4:02:25 to 4:05:16 PM MT at 5febb70dd (tree clean; `npm run build` rc 0 at that head, 45 s), rough tier, one at a time, each rc 0, none cut, least free 1,540 MB (`stills3.out`):
`npm run still -- --scene world --take out/work/takes/whole.page.json --frame 20198 --tier rough [--diagnostic ids|standins] --out ...`
The take file is the inner `take` of what `npm run perform -- --take whole` wrote (22,386,682 B, sha256 5634556eb8c5318bedd0fa4d6c60a0eba900b41454032b5e0adcee67769e79e4; where git ignores it).

| still | bytes | seconds | sha256 |
|---|---|---|---|
| `stills/wave-take-frame20198.plain.png` | 1,598,624 | 101 | 365efdb9e312b044176496e7cc34b054dc06af294532e5f8c60a7b0e7c6db012 |
| `stills/wave-take-frame20198.ids.png` | 40,034 | 34 | 4ea9f9daa7ab1ca4ca7ba604dfe368a92fb6b59659ff9bb84303945aeffec78d |
| `stills/wave-take-frame20198.standins.png` | 10,228 | 35 | 64a7add81d8edc31ded5a225eb4b7dea826bb0bca9433869e45c9dba7f39f448 |

The three records: take inputs 41,152, inputs handled 41,152, frames 20,577; drawn index 20198, tick 40396; code.commit 5febb70dd, not dirty.

COUNTED (`stills-measure.json`, by `wave-measure.py`):
- ids still: 48,328 px of 921,600 carry the wave's id colour (204, 151, 78; every one exactly that colour); their box x 0 to 1127, y 518 to 603.
- stand-ins still: on those 48,328 px, 0 px of the stand-in mark (1.0, 0.12, 0.55); all 48,328 are the grey 77, 77, 77 in which that view dresses a built model. The mark's px elsewhere in the frame: 118,507 (stand-ins that stand).
- One other name's colour comes within 2.06 steps of a share of the wave's (flooded.entry-wall-left-of-the-stair-mouth): 0 px of the mask lie nearer it.

The plain still is attached to the mail as a copy, unmarked, not judged.

READ IN THE RECORD, NOT SETTLED, NOT LOOKED INTO: `lookLeftOut: models/escape/made/rough/ "no unit names a table of models for this folder"`. Whether the base's record says the same is UNKNOWN. The record's list `standIns` (16 names) names no part of the escape at all; it proves nothing for the wave; the px do.

## 7. Faults of my own on the way, said plainly

- The first three stills (3:58 to 4:01 PM MT, `wave-frame40397.*`) were drawn with the walk's wrapper file handed to `--take` and a tick given as a frame: the page played no input (inputs handled 0, tick 80794) and the wave is at 0 px in them. They count for nothing, are not attached and stay on my disk. The corrected set above is one set of the same frame's kind, not a second take for looks.
- The first stills script stopped before any draw on a wrong path of my own.
- Before the bake the maker ran once dry (3 s, no file, no picture) to read its bounds: not named by n3567.
- My forecast for the film file was under 30,000 triangles and under 1,500,000 B; MEASURED 40,458 and 1,943,524 (the cap is 10,000,000 B). The bake took 10 s; my forecast of 6 minutes was wrong.
- Slips 320 and 321 (calls before the re-read after a cut) stand in the stone report on my batch line, unpushed.

## 8. Not given, and what is left as it is

- NOT GIVEN (n3567 point 1): the soft spray; the blue dusk.
- NOT CHANGED: the comment in `src/scenes/escape/draw.ts` line 10 still says "the wave and the waters are grey stand-ins" (a comment; a change of it was not asked for and not allowed).
- The row `parts/PARTS.json` would change: escape.the-wave, stand-in to built (not changed by me, n3311 and n3567 point 3).
- Rows 2 and 3 of the escape (the rising water, the swamp over the temple) are left; row 4 (the torrents) is the lead's to rule.

## 9. Where the raw lies (this folder, `wave/`, on `agent/scenes-far-proof`)

`tests2.tsv`, `tests2.end`, the six `*.mend.log`, `tsc-mend.log`, `made.test.RED-old-row.log`, `escape.test.RED-before-mend.log`, `parts-check.log`, `moves-before.txt`, `moves-after.txt`, `moves-compare.txt`, `shows.txt`, `stills3.out`, `stills-measure.json`, `stills/` (the three stills, their records and logs), `readers/` (`moves.test.ts`, `shows.test.ts`, `vitest.config.ts`, `wave-measure.py`, `wave-stills3.sh`).
