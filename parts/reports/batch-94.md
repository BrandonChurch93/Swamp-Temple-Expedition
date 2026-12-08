# Batch 94 (n3045: the heads the builders' `report.md` files offer)

Written 2:47 AM MT, Dec 8, 2026, from the clock. Branch `agent/tools-batch94`. It stands on `db6829cc`, the green head of
batch 93's second laying (its text is `parts/reports/batch-93.md`), which holds batches 92 down to 48 whole.
Batches 79 to 93 are on `main`, merged by the lead's deputy (batch 93 at `f589073d`, its note n3080 of 12:48
AM MT, Dec 8: "Batch 93, second laying, db6829cc: merged and pushed, main f589073d; measured by me on your
head first").

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer", and by the deputy's notes of 12:16 AM MT and 12:48 AM MT
(n3080), Dec 8. The nine lines were read by `git show origin/<branch>-report:report.md` at 12:46 AM MT, Dec
8, six heads laid from them (12:46 to 12:47 AM MT), and the lines read again at about 12:50 AM MT, before any
line had begun: none had changed. n3080 reached the tools at 12:48 AM MT, after the laying and before the
lines; the laying meets it as it stands (below).

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in batch 93, no file in its
diff imports `bpy`, none over 50 MB (the largest file the batch changes:
`public/models/spider/spider.rough.glb`, 3,921,256 bytes, the creatures'). Each merged unedited; `ASSETS.md`
met in two merges (below). The counts of files are those the merge changed on the batch, by git. What a head
holds and how its own four went are STATED by its builder.

1. the look's `3ade03f7aa59a186f43a32d8cbd9e16e23eb3284` (`agent/look-roof`, merge `7b33fc50`), over
   `afb834b4`, which batch 93 holds: the eye that stands over a room's water has a sight of its own,
   `water.roomSightOverM` 1.2 m, read by the pool alone; the eye under it keeps `water.roomSightM` 4.4
   (`1527f51e`). 12 files (`src/world/look.ts`, `src/world/pool.ts`, `tests/world/pool.test.ts`, 8 of its
   records; none of its pictures was opened by the tools); `config/look.json`, its own (below). Its four
   green outright, alone, 11:09:24 PM MT, Dec 7, to 12:14:03 AM MT, Dec 8, 252 of 252 files (its report). By
   the deputy's notes: 12:16 AM MT, "It may enter" (ancestry measured by it); n3080, "look 3ade03f7
   (agent/look-roof; green before its builder stopped; take no later head of that line and nothing from
   agent/look)". MEASURED on the batch's head: `3ade03f7` is the tip of `origin/agent/look-roof` as fetched
   at the laying, no later commit of that line is in; the tip of `agent/look`, `74b4d9ba`, `8eee8a07` and
   the merge `99d2b448` are no ancestors.
2. near's `01474769af6fbd49321704784ca6affae6bc6dad` (`agent/scenes-near-logrun`, merge `13ac1788`), over
   `9afdd7d9`, which batch 93 holds: the landing's take 146, longer hanks of moss let lower at the upper
   left of the landing's frame (three left trunk files, `59515363`). 7 files (4 under `public/models`;
   `parts/PARTS.json` among them, written again by the tools after the laying); no key of the config.
   Green, by its report ("`01474769`, green, as offered at 11:54 PM MT"). `ASSETS.md` met there: rows of
   both sides stood at the same place; by n2680, point 1, the rows of both sides are kept, each once, by
   time. Nothing of the log run's stone take 20, MEASURED by git on the batch: `853d2b69` and `37ade306`
   are no ancestors, `pipeline/blender/logrun/stone.py` is absent. The deputy measures near's head before
   the merge (its note of 12:41 PM MT, Dec 7).
3. far's `9820db7bcc3f63d66244c8a82aa1815adda37f01` (`agent/scenes-far`, merge `5d7472bf`), over `aee3fc38`,
   which batch 93 holds: no model file of far's differs from `aee3fc38` (its report; MEASURED by git on the
   merge: 2 files, `src/scenes/gate/REPORT-stone.md` and one picture of a trial under `out/look/`, named
   not handed in, not opened by the tools), with its rows of `ASSETS.md` beside near's new ones. Green by
   its four, alone on a scratch tree, 10:48:43 to 11:59:26 PM MT, Dec 7, 251 of 251 files (its report).
   `ASSETS.md` met there too and was set the same way; the file read against every side: no row lost, none
   twice, none changed by the tools (two lines of hero's take 43 and 44 stand as batch 93 holds them).
   `beb6ea99` and the tip of `agent/scenes-far-s13` are no ancestors of the batch. The torrents, MEASURED by
   code on `public/models/escape/made/torrents-through-the-side-walls-of-the-hall.glb`, as in batch 93: y 0
   to 3.046, z -20.513 to -16.035, x -2.7 to 2.7, 8,255,248 bytes.
4. the creatures' `eeec9f7b0b11959ec977b19b93a1f3aae903dabf` (`agent/creatures`, merge `d029b4d8`), over
   `13f90d5b`, which batch 93 holds: the spider's thirtieth take, the thinner file carries more and slimmer
   hairs, a drawing alone. 7 files (1 under `public/models`, 4 under `src/creatures`); no key of the
   config. Green by its four alone, whole in one run, 10:26:15 to 11:29:01 PM MT, Dec 7 (its line).
5. the engine's `1999a8dd8f4c775caab2d1767966ca7cad7e5896` (`agent/core-state`, merge `219e3f48`), over
   `632b7720`, which batch 92 holds: one commit of code, to be taken back alone, `293e56d0`: a page at rest
   cuts the look's cards as a film frame does. 6 files (`src/core/renderer.ts`, `src/core/sampler.ts` and
   its test, `tests/core/light-page/light-scene.ts`, `tests/core/page.test.mjs`, its report); no key of the
   config. The five alone green whole in one run, 10:32 to 11:49 PM MT, Dec 7 (its line). Named in the
   deputy's notes of 12:16 AM MT and n3080.
6. perform's `8c2dd9c1abc44c409d8be324dd141a9bb2a475ba` (`agent/perform`, merge `0be235fa`), last, over
   `93a868d7`, which batch 92 holds: the alligator's turn at the crossing (`bc825be3`) and picture 04's
   look on the climb (`25c2d0fa`); over `25c2d0fa` text and `main`'s kit text alone (its line). 5 files,
   all under `src/perform`; no key of the config. Its whole four green on `25c2d0fa`, alone, 10:18 to 11:31
   PM MT, Dec 7, without `tests/hands/reading.test.mjs` "(left out as ruled)": 250 of 250 files (its
   report). Its two later mends (`49b2009c`, `8da9b99f`) are not offered and not in: MEASURED, no
   ancestors of the batch. Named in the deputy's notes of 12:16 AM MT and n3080.

Not laid, said plainly: hero's `4a0af35c`, the walk's `38db6d5d` and the hands' `2080ec36` stand on their
lines unchanged and are in batch 93. The walk's tip is not in (n3080: "walk's tip only if its four is
green"; its line names no newer head): MEASURED, `bfd3e972` is no ancestor. No head with the boardwalk's
take 112 (n3048). `hands.build.postHookBelowTopM` stands at 0.15 (n3044); `performer.build.carryLowerM` at
0.35, on trial (n3048).

`origin/main` stood at `f589073d` when the lines began: the deputy's merge of batch 93's second laying (`db6829cc`; its note n3080, 12:48 AM MT, Dec 8), which this batch stands on, with `kit/PROGRESS.md` 13 in, 11 out over it and no other file. It was merged into the batch before the lines (`26e54630`); the fourteen test files that read the kit's two status files and the runner's own test: 15 of 15 files, 267 of 267 tests; `npx tsc --noEmit -p .` 0. MEASURED.

The performer's whole take MOVES in this batch, MEASURED on the batch's tree before the lines (`npm run
perform -- --take whole`, `npm run walk`, `npm run take`), once after the whole laying: 40648 ticks, sum
`ca112b477799c44d345bc1b4ef6a75529fd221989a606daf88f3647bf5a2f837` before, as batches 92 and 93 kept it;
40814 ticks, sum `abb0dfbfc7c7bcf71cf0e9f884543dae0e13f0c9b3221141b8c7f5e8a4c106fc` with the six heads laid;
0 set-backs, 508 cues, 202 steps of the table, 0 refused. Which head moves it was not measured step by step:
perform's report names 40,814 ticks on the head its four ran on, and the creatures' line says its head does
not move the take (both STATED). By batch 40's order `tools/kept-take.json` is written again by the tools,
after perform's head, in a commit of its own (`890591c8`). The register by `npm run parts` (commit
`01d08050`): 90 stand-in, 255 built, 0 fallback, 2 ended. The layout's sha256 and `world.layout.sha256` are
both `1f699fd3...3961`. Free on the disk before the run: 5,387 MB; no test build lay there.

## The five lines, as printed

The four ran once on `26e54630` (`26e54630ba5b9b88df659533cd44fac773000d45`), alone, build first, 1:19:59 AM to 2:29:03 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 252 files
with it, 251 without it.

1. `npm run build`: exit 0. `✓ built in 4.08s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   With the runner's change inside, as in batches 91 to 93: of the other 251 files, the 245 that
   hold no browser ran on two workers, and then the six other page files one after another, one worker.
   The other 251 files, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 48 min 57 s
   (1:20:04 AM to 2:09:01 AM MT). `Test Files 251 passed (251)`; `Tests 2649 passed | 1 expected fail (2650)`;
   `Duration 2936.24s (transform 9.42s, setup 0ms, import 186.81s, tests 3745.15s, environment 25ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 19 min 3 s
   (2:09:01 AM to 2:28:04 AM MT). `Test Files 1 passed (1)`; `Tests 80 passed (80)`;
   `Duration 1142.22s (transform 1.31s, setup 0ms, import 1.85s, tests 1139.98s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (2:29:03 AM to 2:47:43 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 48a40f352a2b23a410fd2c55cfc6c4154d953a199ad90261587ed4388aac059e`
   (batch 93: `9eaaa9e910a4272673fddfea36c77afbc2186cf2d7c3937716325334ad6ef6e4`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40814 ticks, sum abb0dfbfc7c7bcf71cf0e9f884543dae0e13f0c9b3221141b8c7f5e8a4c106fc, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 508 cues, 202 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 251 files (two workers, then the six page files one by one) the least free was 3,967 MB at 1:49:45 AM MT (11 chrome processes, 3,871,624 kB together, the largest 1,389,520 kB).
Under `tests/core/page.test.mjs` alone the least free was 4,526 MB at 2:25:43 AM MT (9 chrome processes, 3,115,920 kB together, the largest 1,584,104 kB).
The kernel's count of processes ended for want of memory: 4 before the run, 4 after the 251 files, 4 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` and of `config/look.json` in this batch over `db6829cc`, read by code (n2590,
point 2). `config/showcase.json`: unchanged. `config/look.json`, the look's own file (3 in, 1 out): added
`water.roomSightOverM` = 1.2 with its note `water.roomSightOverMNote`; changed the words of
`water.roomSightMNote`. None gone. The tools wrote no key (n3043).

Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch 93's green
head, by `git diff --numstat db6829cc HEAD`: `config/look.json` 3 in, 1 out; `kit/PROGRESS.md` 13 in, 11
out, by `main` alone (the tools did not edit it); nothing else; `package.json` is unchanged. The batch
changes 40 files in all: the kit file, `tools/kept-take.json` by the tools (2 in, 2 out), and 38 by the six
heads, the register among them; 5 lie under `public/models`.

The times of the slow tests in this run (seconds; beside them the run of batch 93, made the same way):

| Test | batch 94 | batch 93 |
|---|---|---|
| `tests/core/page.test.mjs` | 1140.0 (alone) | 1338.1 |
| `tests/tools/determinism.test.mjs` | 504.9 | 481.8 |
| `tests/hands/reading.test.mjs` | 476.7 | 461.7 |
| `src/perform/whole.test.ts` | 388.1 | 362.1 |
| `tests/tools/preset.test.mjs` | 327.5 | 303.1 |
| `tests/tools/seq.test.mjs` | 295.0 | 284.9 |
| `tests/creatures/whole-take.test.ts` | 285.2 | 281.4 |
| `tests/hands/page.test.mjs` | 167.2 | 163.0 |
| `tests/core/whole-take-draws.test.ts` | 125.3 | 128.9 |
| `tests/creatures/alligator-gives-way.test.ts` | 118.0 | 125.9 |
| `tests/hands/emulator.test.mjs` | 115.5 | 107.3 |
| `src/walk/walk.test.ts` | 57.9 | 59.1 |
| `tests/core/site.test.mjs` | 49.5 | 50.1 |
| `src/hands/arm.test.ts` | 43.2 | 44.4 |

## Where it stands

GREEN, at the second run of the lines. The five lines ran on `26e54630ba5b9b88df659533cd44fac773000d45` from
1:19:59 AM to 2:47:43 AM MT, Dec 8 (87 min 44 s; batch 93: 88 min 59 s), each with exit 0, and the tree stood
unchanged after the four and after the fifth (`status: 0 changed`). In that run no line ran twice; no test
went red by a time limit; no browser ended; the kernel ended no process (count 4 before and after). The
world's line drew its 12 draws in 7 fresh browser processes at the first run (take hash
`48a40f352a2b23a410fd2c55cfc6c4154d953a199ad90261587ed4388aac059e`); the lowest memory available under it,
3,418 MB (2:31:55 AM MT). That commit holds `main` `f589073d`, as `main` stood when the laying's lines began.
MEASURED.

The first run of the lines, said plainly: RED BY A SIGNAL ALONE, no red of the work and no green. It began
at 12:50:38 AM MT on the same head: build 0; then `npm test -- --maxWorkers=2 --exclude
tests/core/page.test.mjs` ended with exit 143 (128 + 15: the test's own process was ended by signal 15) at
1:09:59 AM MT, when 245 of the other 251 files had ended green, none red, and the first of the six other
page files, `tests/tools/determinism.test.mjs`, stood 145 s in its run. The kernel's count stood at 4 before
and after; the least memory available till then 4,774 MB; 5,344 MB free on the disk. Where the signal came
from is UNKNOWN: no file under `tests/`, `tools/` or `src/` sends one (read by `rg`); the runner's shell
and the watcher went on; the tools sent that process no command. The runner went on to
`tests/core/page.test.mjs` while that test's worker was left without its parent beside it, so nothing after
1:09:59 AM MT counts, and the tools stopped the run at 1:19:44 AM MT. By batch 40's order (a red by a full
disk, an ended browser, a lost context, a signal or overload: run again) the five lines ran again, whole, on
the same head and the same laying, the runner set apart from the shell that starts it. No test was changed,
skipped or loosened between the two runs; no file of the tree was written. The first run's raw logs are on
the report branch under `batch94-first/`.

The test holds 252 files, as batch 93. 2,649 tests passed in the 251 where batch 93 had 2,642, seven more:
perform's `src/perform/whole.test.ts` 115 where 111 and `src/perform/perform.test.ts` 23 where 22, the
engine's `src/core/sampler.test.ts` 11 where 10, the look's `tests/world/pool.test.ts` 21 where 20; no file
lost a test. The file alone holds 80 tests where 79, the engine's new case (a card of less than a whole
cover, shown by a page at rest), and is green whole. With the runner's change, the 245 files without a
browser ran on two workers and the six other page files one after another until 2:09:01 AM MT: of 804
readings of the watcher under the whole test, none saw a browser under two workers; the least memory
available under that line, 3,967 MB. The performer's whole take, moved by this batch and kept anew before
the lines (`890591c8`), is made again THE SAME after the four: 40,814 ticks, sum
`abb0dfbfc7c7bcf71cf0e9f884543dae0e13f0c9b3221141b8c7f5e8a4c106fc`. The world's drawn sum differs from batch
93's, as it does in every batch whose models, look or take change. MEASURED.

The deputy's terms, each MEASURED by git on the head the lines ran on. The look: `3ade03f7` from
`agent/look-roof` alone, no later commit of that line; of `74b4d9ba`, `8eee8a07` and the merge `99d2b448`
none is an ancestor of the batch, nor the tip of `agent/look`. Near: the log run's stone take 20's commits
`853d2b69` and `37ade306` are no ancestors and `pipeline/blender/logrun/stone.py` is absent. Far: `beb6ea99`
and the tip of `agent/scenes-far-s13` are no ancestors. The walk: its tip is not in. Perform: `8c2dd9c1` is
in, its later commits are not. Each head lies in a merge of its own; if one is to go, the batch is laid
afresh without it on a new branch.

The watch on the three cases of `tests/core/page.test.mjs` that step a take on the page (the deputy's note
of 9:41 PM MT, Dec 7: "measure, write it into your report; no case loosened or skipped"), read again in
this run beside batches 93, 92 and 91, in seconds, by the cases' own times in the runs' files:

| Case | batch 94 | batch 93 | batch 92 | batch 91 |
|---|---|---|---|---|
| "autopilot plays a take that is packed with gzip" | 15.2 | 145.0 | 214.9 | 15.3 |
| "autopilot with a file of the site that cannot be played" | 10.4 | 10.3 | 80.0 | 10.2 |
| "autopilot with a take that is not there" | 138.8 | 205.4 | 193.0 | 135.4 |
| the file, alone | 1,142 | 1,341 | 1,422 | 1,138 |

All green, inside their limits; no case was loosened, skipped or changed by the tools. In this batch the
three cases and the file stand again where they stood in batch 91, with one case more in the file. What
brought them back is UNKNOWN: the batch holds the engine's `293e56d0` (a page at rest cuts the look's cards
as a film frame does), which changes `src/core/renderer.ts` and `src/core/sampler.ts`, and five other heads;
none was run apart. Ask 29 in `report.md` is updated with these numbers.

## After the lines: `main` merged

`origin/main` moved while the lines ran, by kit text alone: `880c3b6e` (four commits over `f589073d`).
Merged into the batch (`a7a63826`) after the report's commit (`bff66f3a`): against the head the lines ran on
it brings `kit/CLOCK.json` 4 in, 4 out and `kit/PROGRESS.md` 14 in, 6 out, and no other file. The fourteen
test files that read those two files and the runner's own test ran again on the merge: 15 of 15 files, 267
of 267 tests; `npx tsc --noEmit -p .` 0. The four have not run on the merge. MEASURED.

By the note n3048 (4:58 AM MT, Dec 7, from the lead's deputy, `/root/lead_deputy`), the batch's five lines
on the batch's tree serve as the gate while `main` moved by kit text alone, and a green batch is named to
the deputy in one line; it is named in `report.md` on the branch `agent/tools-report` as before.

Next: batch 95 on this head, from the `FOR THE BATCH:` lines as they stand when it is laid (the deputy's
notes of 1:43 and 2:45 AM MT, Dec 8, name the engine's `e0f9a736`, the walk's `9240911f` and perform's
`5596227e`, each by its own line).
