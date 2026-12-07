# Batch 49 (n3043, point b: "a later one waits for the next batch")

Written 5:56 PM MT, Dec 5, from the clock. Branch `agent/tools-batch49`. It stands on `061b06d5`, the green head of batch
48's second laying (its text is `parts/reports/batch-48.md`), which holds batch 47's second laying whole.

The lead's n3043, point b, says of a green head named after a laying's lines begin: it "waits for the next
batch". These eight were named to me while the lines of batch 48's second laying ran (4:10:42 to 4:59:59 PM
MT, Dec 5). This is that next batch, laid by n3040 ("each further head named green") and n3030 B; the lead has
not named it by number.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, no file in its
diff imports `bpy`, none over 50 MB (the largest file the batch changes: hero's
`public/models/causeway/near-right-head-flat-disc-and-fringe.glb`, 8,132,312 bytes). Each merged unedited.

1. the look's `2f2c68c392427b51ed48a89805a25d09fa330657` (`agent/look`, merge `5eaffa1f`, clean), over
   `87245db1`: the log run's rays. Green by its four run alone (201 files, 2,225 passed), STATED in its mail of
   4:34 PM MT.
2. hero's `a61d3560662adddbc98bf4e924081199cc37f5b4` (`agent/hero`, merge `bb9719c7`, clean), over `d5add14d`:
   the near right standing head's wider disc. Green whole by its own four (213 of 213 files, 2,263 passed),
   STATED in its mail of 4:35 PM MT. `world/layout.json` is unchanged in it.
3. near's `d172cda21fb8ad6241b51591f4f82ce10b92bbbb` (`agent/scenes-near-logrun`, merge `c439061c`), ON TRIAL,
   over `4ad73258`: the causeway vines, takes 94 and 95; the log run's stone and ropes. STATED in its mail of
   4:49 PM MT: one red of 2,414 in its four, an assertion in `tests/core/page.test.mjs` ("a look is of the part
   it is given"); that file alone 69 of 69. Two lines meet here and both are named: n3030 C makes green only a
   red "by a time limit alone" that is green alone, and this red is an assertion; batch 40's order runs
   `tests/core/page.test.mjs` alone after the others (n2750, ASK 3), which is how its builder saw it green. The
   reading taken: the head goes in on trial, and the lines' own run of that file, alone, decides. Two clashes:
   `ASSETS.md`, mended as n2680, point 1, has it (6 lines more); `parts/PARTS.json`, this side's, written again
   by `npm run parts`.
4. far `d251b5beab847ca7e87a1f902c88338bb8dbd2f6` (`agent/scenes-far`, merge `375859ee`, clean), over
   `6b7b8b2b`: the heart's fallen block, the torrents' take 8. Green whole by its own four (207 files, 2,244
   passed), STATED in its mail of 4:41 PM MT.
5. the walk's `dfc8f8b167c42dd86fadf0fc940f4f23aa417fc3` (`agent/walk-rooms`, merge `25caf02b`), over
   `7c6461d0`: side room take 17, flooded take 13. Green whole by its own four (208 of 208 files, 2,241 passed),
   STATED in its mail of 4:52 PM MT. One clash: `ASSETS.md`, as above (2 lines more).
6. the engine's `66b870666a382027b36921ac272c1de2a8dff794` (`agent/core-pack`, merge `8d61ea1d`, clean): the
   packing of models in the build, ruled yes in n3043; `meshoptimizer` 1.1.1 named in `devDependencies`
   (`package.json` 1 line, `package-lock.json` 1 line; the package already lay in `node_modules` at 1.1.1).
   STATED in its mail of 4:24 PM MT: its five alone, 2 failed of 2,147, both the hands' own
   (`tests/hands/emulator.test.mjs`, `tests/hands/reading.test.mjs`), green with the hands' `71e0a785`, which
   this tree already held (MEASURED by git).
7. hands `1b817c12994e0801f851fadea6872093bb2213d9` (`agent/hands`, merge `51ef5794`), ON TRIAL with the
   engine's value, over `4ade7474`: the reading test's mend for both hook values, the idol. Alone it has the
   one red of the pair, STATED in its mail of 4:59 PM MT: `tests/scenes/hands-on-desk.test.ts` (202 of 203
   files). Its branch head `29793481` (its report alone over it) is not laid. One clash: `ASSETS.md`, as above
   (2 lines more).
8. perform's `a7dcaba96cb9cb0bf5ef254579a7c13f876e385b` (`agent/perform`, merge `9b6f487a`, clean), last, over
   `ef54130d`: the step back at the gate. Green by its four on batch 42 with its own `src/perform` (226 of 226
   files, 2,423 passed), STATED in its mail of 4:21 PM MT.

`hands.build.postHookBelowTopM` stands at 0.15 here: the value of n3043, point c, is not in this batch (see
`parts/reports/batch-48.md`; the ask stands with the lead).

`origin/main` moved while the batch was laid: `e0bca22f` at 5:00 PM MT, `d5881767` at the fetch of 5:06 PM MT (two commits more, `a6a88084` and `d5881767`: `kit/PROGRESS.md` alone, 6 lines). It is merged in before the lines, commit `c21ff4ef`: the lines ran with it. One push of the branch (`7863417e`) went out before that merge, against the rule to merge `main` before every push; the merge and a second push followed within the minute.

The performer's whole take MOVES with perform's head, and `tools/kept-take.json` is written again in a commit
of its own, `dadb88d2`. Kept before the batch: 38,802 ticks, sum
`f0c5f23a854fa389bac101a7702c50712d501450adec2dceff3245ce094df4c2`. Kept now: 39,238 ticks, sum
`34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`. MEASURED against the take made on this tree
just before perform's head was laid (which was THE SAME as the kept one, so the seven heads before it do not
move it): the first differing tick is 7,197, and 27,852 ticks differ. STATED by perform on its own tree:
39,238 ticks, first differing input 7,197: the two agree. The register by `npm run parts` (commit
`7863417e`): 90 stand-in, 246 built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's
sha256 and `world.layout.sha256` are both `1f699fd3...3961`. `public/models/spider/spider.glb`: 9,323,736
bytes. Free on the disk before the run: 8,721 MB; no test build lay there.

## The five lines, as printed

The four ran once on `c21ff4ef` (`c21ff4efa1303c7ce4aae5f68c363ac8a573be18`), alone, build first, 5:07:04 PM to 5:45:22 PM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 2.93s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 25 min 44 s
   (5:07:08 PM to 5:32:52 PM MT). `Test Files 232 passed (232)`; `Tests 2423 passed | 1 expected fail (2424)`;
   `Duration 1543.36s (transform 7.77s, setup 0ms, import 165.94s, tests 2879.01s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 11 min 37 s
   (5:32:52 PM to 5:44:29 PM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 696.14s (transform 1.17s, setup 0ms, import 1.61s, tests 694.25s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (5:45:22 PM to 5:56:35 PM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 577df67e65ccacd620257eee43962697a256c3f80dcbc22752f5d654cef2684f`
   (batch 48's second laying: `1730006935dae7c7aeaf7cb604813137a8c9174709db9d575e90d5dd7af6c027`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 1,616 MB at 5:24:19 PM MT (22 chrome processes, 7,292,164 kB together, the largest 2,117,620 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,920 MB at 5:42:03 PM MT (13 chrome processes, 6,257,876 kB together, the largest 3,014,068 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `061b06d5`, read by code (n2590, point 2): none added or
gone; changed 1, perform's, inside its own head: `performer.build.readCarryLowerM` 0.52 to 0.6 (n3043, point
d). Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch 48's green
head, by `git diff --numstat 061b06d5 HEAD`: `config/look.json` (29 lines in, 8 out), `config/showcase.json`
(1 in, 1 out), `package.json` (1 in: `meshoptimizer` in `devDependencies`, the engine's, ruled in n3043) and,
by the merge of `main` alone, `kit/PROGRESS.md` (6 in); none under `world/`. Keys of `config/look.json`, the
look's own, from the look's head: 13 added, all under `inside.shaftSplitByFire` (its note and, for `Hole in
the roof of the log run`, `across`, `everyM` 0.34, `passM` 0.09, `softM` 0.07, `wanderM` 0.09, `wanderEveryM`
1.3, each with its note); none gone; 6 changed, three numbers with their notes, all of `Hole in the roof of
the log run`: `inside.shaftAlongByFire` `along` [0.406,-0.862,0.304] to [0.44,-0.845,0.3],
`inside.shaftFromMByFire` `fromM` 6 to 3.2, `inside.shaftMistTimesByFire` `times` 2 to 3.6. The whole list by
code: `node out/work/b34/lookkeys.cjs 061b06d5 HEAD config/look.json`.

The times of the slow tests in this run (seconds; beside them the run of batch 48's second laying, made the same way):

| Test | batch 49 | batch 48 |
|---|---|---|
| `tests/core/page.test.mjs` | 694.2 (alone) | 715.4 |
| `tests/hands/reading.test.mjs` | 388.1 | 355.6 |
| `src/perform/whole.test.ts` | 326.9 | 321.0 |
| `tests/creatures/whole-take.test.ts` | 262.0 | 247.4 |
| `tests/tools/determinism.test.mjs` | 232.1 | 232.7 |
| `tests/tools/preset.test.mjs` | 186.7 | 178.1 |
| `tests/tools/seq.test.mjs` | 184.9 | 179.7 |
| `tests/creatures/alligator-gives-way.test.ts` | 119.5 | 111.7 |
| `tests/core/whole-take-draws.test.ts` | 116.0 | 111.9 |
| `tests/core/site.test.mjs` | 105.1 | 143.5 |
| `tests/hands/page.test.mjs` | 103.6 | 93.8 |
| `tests/hands/emulator.test.mjs` | 75.9 | 89.3 |
| `src/walk/walk.test.ts` | 59.3 | 56.7 |
| `src/walk/pass.test.ts` | 40.5 | 41.5 |

## Where it stands

GREEN: all five lines exit 0 on `c21ff4ef`, once, alone. Over that commit the head holds only this report and
a merge of `main` (`d0b6c409`: `kit/CLOCK.json` and `kit/PROGRESS.md` alone, three commits over `d5881767`,
read at the fetch of 5:56 PM MT, after the lines; no file that a line reads moves by it, so the lines are not
run again).

The two heads on trial stand: near's `d172cda2` (`tests/core/page.test.mjs` alone, 69 of 69, in the lines' own
run) and the hands' `1b817c12` with the engine's value (`tests/scenes/hands-on-desk.test.ts` green among the
232). Nothing was taken out.

Disk: the most used by test builds in the run was 524 MB at 5:24:07 PM MT (149 readings); free after the run
8,683 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b49-c21ff4e/run`.

Waiting for batch 50, each named after these lines began (5:07:04 PM MT): look `2e1da10b` (4:53 to 5:28 PM MT,
green by its four), the engine's `774cf11c` (`agent/core-state`: the walk's states as presets, the new row
`views["crossing.walker"]`; its five ran on `6182a7ee`, 2 red, the hands' own two tests on its tree, STATED),
the walk's `f71eb6a0` (green whole by its four, STATED).

