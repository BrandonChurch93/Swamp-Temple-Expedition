# The alligator's four pieces as trial work (note n4253, Dec 11, 2026)

Nothing here bends a kit sentence or changes what a test proves: additions only. Nothing is scored, marked or called
anything but a trial. Branch `agent/look-alligator-trial`, from main 4ab7a43efa3c17d7ded96ecf9317945920fe3bd1, main
1b125ef1c (batch 139), 169445e41 (batch 143) and 27ce076aac256070383bd6f2df939072be15b339 (batch 149) merged in,
each by a merge (never rebased); head 2ad40d04de1bd4921f20b5e3b21975e58bb6af4d, pushed.

## The four pieces and their keys (all optional; a key left out reads as today)

| Order | Piece | Keys in config/look.json | Where it is laid |
|---|---|---|---|
| 4 | the eye: the carried light sent back toward the flame | `surfaces.byName.alligator-eye.lanternBack`, `lanternBackSharp`, `lanternBackColour` | src/world/surfaces.ts, after the carried light through thin parts, before the coat's sheen |
| 2 | the wet line on the hide at the water's height | `surfaces.byName.alligator-hide.wetLine01`, `wetLineM`, `wetLineColour` | src/world/surfaces.ts, after the wet gloss is found |
| 3 | the hide's own wet band | `surfaces.byName.alligator-hide.wetBandM` | src/world/surfaces.ts, one uniform's first number |
| 1 | the wake's lamp shine, on swamp and room water | `water.wakeLampShine01`, `water.wakeLampSharp` | src/world/outside.ts, src/world/pool.ts, src/world/index.ts |

The reader (src/world/look.ts) takes each set whole or not at all, each key with its note. A piece's lines and
uniforms are laid only where its keys stand with a number over 0. The swamp water's lines of main are untouched to the
letter (`waterFrag`); the lamp's pieces are set into the made text before four lines that must each stand once, else an
error. The surfaces' line of lights is untouched; the lamp's piece is set in after it the same way.

## Files

Changed: src/world/look.ts, src/world/surfaces.ts, src/world/outside.ts, src/world/pool.ts, src/world/index.ts,
config/look.json (nine keys and their notes). New test files (no old test file touched, no line of one changed):
tests/world/alligator-trial.test.ts (13 cases), tests/world/judged-wakes.test.ts (1 case, prints the list below).
Main's batches 138 and 139 changed no file of these; the merge was clean.

Commits: 5cadb6427 (the code and the two test files, keys out), 55b936081 (a surface's own row pieces are laid only
where the model's dresser asks, so that carried things go on sharing one program; one more case), b264ddf7a (the
first numbers), 29be865ce (the second numbers), 2f317ad15 (main 1b125ef1c merged in), 9a6d18c6d (main 169445e41 merged in, with
the room waters' batch 140 and the creatures' batch 143), 2ad40d04d (main 27ce076aa merged in).

New config numbers (all trial starts, each with its note; left out, the world draws as before):

| Key | First | Second (on the head) |
|---|---|---|
| surfaces.byName.alligator-eye.lanternBack | 4 | 4 |
| surfaces.byName.alligator-eye.lanternBackSharp | 6 | 6 |
| surfaces.byName.alligator-eye.lanternBackColour | [1, 0.72, 0.3] | the same |
| surfaces.byName.alligator-hide.wetLine01 | 0.7 | 0.35 |
| surfaces.byName.alligator-hide.wetLineM | 0.015 | 0.006 |
| surfaces.byName.alligator-hide.wetLineColour | [0.5, 0.46, 0.36] | [0.4, 0.37, 0.29] |
| surfaces.byName.alligator-hide.wetBandM | 0.06 | 0.06 |
| water.wakeLampShine01 | 0.5 | 0.12 |
| water.wakeLampSharp | 2 | 3 |

## What was run (MEASURED; raws in the folder gator-trial/ of this branch)

| What | Head | RC | Count | Seconds |
|---|---|---|---|---|
| `npx tsc --noEmit -p .` | 2f317ad15 | 0 | | 3 |
| `node tools/parts.mjs --check` | 2f317ad15 | 0 | 2 stand-in, 344 built, 0 fallback, 2 ended, as the register gives it | |
| my 41 files of tests/world, one by one by `npm test -- <file>` | 2f317ad15 (keys in) | 0, each | 404 passed, 0 failed, 0 skipped | 128 in all; slowest lamp-follow 16, roofed-waters 11, judged-wakes 8 |
| `npx tsc --noEmit -p .` | 2ad40d04d | 0 | | 4 |
| `node tools/parts.mjs --check` | 2ad40d04d | 0 | as the register gives it (parts-5.log) | |
| my 42 files of tests/world (main brought one more), one by one | 2ad40d04d (keys in) | 0, each | 414 passed, 0 failed, 0 skipped | 98 in all |
| the same 41 files | 5cadb6427 (keys out) | 0, each | 403 passed, 0 failed | slowest lamp-follow 13 |
| `npm run build` | five times | 0, each | dist 342 MB | 27 to 57 |

Named, not hidden: while dist was made the free figure fell to 594, 583, 575 and 572 MB, under my own floor of 600
for builds and over the note's stop of 500; later builds read 556 and 542. Nothing was removed; by the helper's note
n4331 three built sites were moved whole to the memory disk afterwards (the work disk 659 to 1,675 MB free).

## Which judged views hold a wake at their tick (item 1), by code

MEASURED by tests/world/judged-wakes.test.ts (each view's state stepped to its tick with no inputs; the flame placed
as the walk's picture places it; the lantern reaches 5.5 m):

| View | State and tick | Wakes drawn | The wake's head from the flame, in plan |
|---|---|---|---|
| landing.test | start, 600 | 1 (alligator.big, 1.2 m/s, arms 4.8 m) | 10.39 m: beyond the reach, so no change |
| boardwalk.test | setback.boardwalk.end, 479 | 1 (alligator.big, 2.2 m/s, arms 8.8 m) | 5.31 m |
| boardwalk.look | setback.boardwalk.end, 479 | 1 (the same) | 5.31 m |
| alligator.test | setback.boardwalk.end, 479 | 1 (the same) | 5.31 m |

No wake at their tick: crossing.test, crossing.walker, causeway.test, causeway.head, gate.test, logrun.test, roots.test,
roots.walker, roots.murals, flooded.test, flooded.under, sideroom.test, heart.test, escape.test, escape.walker,
spider.test, spider.walker, hands.test (marks on the water there are rings, which take none of the lamp's shine).
So the views to look at beside alligator.test are boardwalk.test and boardwalk.look. STATED, not drawn: at 5.31 m the
head lies at the reach's edge, where the light's fall is near nothing; the arms that trail nearer the deck take more.

## The hide's wet, the two numbers agreed with creatures (Dec 11, 2026, its mail of 8:40 PM MT, my yes after it)

1. Creatures', in its own file (the green of COLOR_0, the hide's wet mask): on the back's top, points over 0.6 of the
   section's height, the most falls from 0.8 to 0.3 in the same patches; a plate's ridge alone keeps up to 0.5; under
   that height the mask stays as it is. `hide.wetMost` of src/creatures/alligator/body.json goes on naming the file's
   largest (0.8). I read that key nowhere: no file of src/world reads body.json (MEASURED by search), so it is no cap
   on my side and no new key is needed for me.
2. Mine: `surfaces.byName.alligator-hide.wetBandM` 0.06 m in the place of the look's 0.35 (which stays for every
   other surface). Creatures MEASURED the back's top at most 0.164 m over the water at its highest rest and the eye
   bump's top 0.14 m at the pass; 0.35 m wets him whole.
3. How the two meet (MEASURED, src/world/surfaces.ts on the trial): wet = clamp(1 - smoothstep(0, wetBandM, height
   over the water) + the mask's green, 0, 1). They add: over 0.06 m the wet is the mask's green alone (top 0.3, ridge
   0.5); in the water it is 1. Creatures' file is not on the trial yet; the stills so far hold its mask as it is today.

## The two rounds of numbers and what the stills show (film tier, 2720 by 1530, the view alligator.test)

No number was set on one frame: each round was drawn at tick 479 and at tick 404. The stills stay on the work disk
(out/work/gator/ of the builder's tree; no picture goes into git); their sums and the count of pixels that differ
from the still of before by more than 8 of 255 in a channel, by code (out/work/gator/differ.py):

| Still | Tick | sha256 | Pixels that differ from before |
|---|---|---|---|
| before (main, no trial code) | 479 | 68eb0603f8cdda3d6bdbe401d1f28ed49e2f4a3a100cd5f7ff808cdee89ca53e | |
| trial code, keys out (twice) | 479 | the same bytes as before | 0 |
| round 2 numbers | 479 | 95119ef13c54cb1eb0376f05a4deb0dfe001fbe9739aca905045dab04348ae15 | 13,614 |
| round 2 numbers | 404 | cd48bdff72d767369c4960645d79897a7acb19bb99c29c9c342d5d0b9f22f957 | 74,887 |
| round 2 numbers with the creatures' model of batch 143 | 479 | 07492964b4cc2ab7fba533e582af9455c574679e7a3185a4bd425ef51a7ef91a | 85,967 |
| round 2 numbers with the creatures' model of batch 143 | 404 | 4d88349c006f24cb40198a6d300be6400f4fe03acf7c1c1cdad102a66ed55592 | 165,877 |

Round 1 (commit b264ddf7a) read far too strong at both ticks: three pale bars for the wake's shine and chalky halos
round the plates. Round 2 (commit 29be865ce): wakeLampShine01 0.12, wakeLampSharp 3; wetLine01 0.35, wetLineM 0.006,
wetLineColour [0.4, 0.37, 0.29]; the eye's lanternBack 4, lanternBackSharp 6, colour [1, 0.72, 0.3]; the hide's
wetBandM 0.06.

What I saw in round 2 (the builder's own eye; no score, the helper looks and scores): the wake's shine is faint but
still lies as straight bars; the wet line is a thin pale outline round every plate awash and round the bumps of the
head; the eye is a bright yellow-orange glint, large at tick 404 with the creatures' wider eye; the back is drier
and paler than before; the creatures' plates on the head show.

Pairs, unmarked, before on the left, 5464 by 1530 each, on the work disk: out/work/gator/pair-before-after2-479.png,
pair-before-after2-404.png, pair-before-both2-479.png, pair-before-both2-404.png.
