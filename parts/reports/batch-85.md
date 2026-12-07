# Batch 85 (n3045: the heads the builders' `report.md` files offer)

Written 9:49 AM MT, Dec 7, 2026, from the clock. Branch `agent/tools-batch85`. It stands on `bfe5173e`, the green head of batch
84's second laying (its text is `parts/reports/batch-84.md`), which holds batches 83, 82, 81, 80, 79, 78, 77,
76, 75, 74, 73, 72, 71, 70, 69, 68, 67, 66, 65, 64, 63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50,
49 and 48 whole. Batches 79 to 84 are on `main`, merged by the lead's deputy (batch 84 at `5920e8e3`, 8:26 AM
MT, Dec 7, after this batch's lines had begun).

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". The nine lines were read by `git show
origin/<branch>-report:report.md` at 8:21 AM MT, Dec 7, before the laying (8:22 AM MT), and once more at
8:24 AM MT, just before the lines began (8:24:37 AM MT): no line had changed between the two.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
84, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: `ASSETS.md`,
1,223,465 bytes; the one model file, `public/models/boardwalk/logrun-broken-wood-on-floor-slabs.glb`, 29,976
bytes). Each merged unedited, with no clash. What a head holds and how its own four went are STATED by its
builder.

1. near's `0265ea87de29d7b21200fa1bcfa2c021f3cd44d4` (`agent/scenes-near-logrun`, merge `06fe2872`), over
   `a2769ad8`: one commit, `6013727b`, the log run's broken wood on the floor, take 17: twelve wider,
   thicker lengths (its model file, its rows, one line of `ASSETS.md`, the folder's report). Green by its
   four alone, 7:21:03 to 8:06:52 AM MT, Dec 7.
2. the engine's `71a1e90721c541f4d6d460b4b6d23f45c1ec2e0a` (`agent/core-state`, merge `f941b761`), over
   `d58a461c`: two commits. `9aa5aa86`, code of the page: at rest a visitor's window keeps one whole round
   of frames and shows their plain mean, the fourth way of the thin things (`src/core/renderer.ts`,
   `src/core/sampler.ts`, `src/core/page-config.ts`, `src/capture/interface.ts`, with their tests and
   `tests/core/page.test.mjs`). `b695e768`: the key `engine.windowKeptFramesMostMb` = 256 with its note and
   its test, by the engine's ask M; the deputy's n3049 says of it, "Ask M: yes to the key; name it in your
   report and on your line", and the engine's line names n3051 for it, a note that did not reach the tools.
   Each is to be taken back alone, the key before the fourth way. Green by its five alone, 7:19 to 8:20 AM
   MT, Dec 7. Two lines met here: the deputy's note of 7:17 AM MT names `32a06cdd` for batch 85; the
   engine's line, read at 8:21 AM MT, offers this newer head, which holds `32a06cdd`. The newer was taken
   (n3045; n3043: a newer green head named before a laying's lines begin goes in); the deputy's note of
   8:27 AM MT by its stamp names the same head for batch 85, so the two no longer meet.
3. the hands' `e73b42c6f87dbdeb01e9028d5dde0dbeff7a9fcf` (`agent/hands`, merge `728e45ad`): `cb74a921`,
   which batch 84 holds, with `main` `7a670777` merged. It changes no file of the batch's tree. Green by its
   four alone, 6:27:55 to 7:03:33 AM MT, Dec 7: so the hands' work in batch 84 has a four of its own now.

Not laid, since their lines offer what batch 84 holds: the look's `4f3e1e71`, hero's `93cd761d`, far's
`a9fd9a4c`, the walk's `3c56943b`; the creatures' line says `none` (`fa981a99` is in). Not laid: perform's
`f4eb0960`, which made batch 84's first laying red with the creatures' `fa981a99` (the deputy, 7:03 AM MT:
it "stays out ... until it is green with creatures' fa981a99"; its line offered no other head at 8:24 AM
MT); no head with the boardwalk's take 112 (n3048). `hands.build.postHookBelowTopM` stands at 0.15 (n3044);
`performer.build.carryLowerM` at 0.35, on trial (n3048).

`origin/main` stood at `d06b3b10` when the batch was laid and when its lines began (fetched 8:24 AM MT, Dec 7): batch 84's head holds it, so no merge of `main` came before the lines.

The performer's whole take does NOT move in this batch, MEASURED on the batch's tree after the three heads
and before the lines (`npm run perform -- --take whole`, `npm run walk`, `npm run take`): 40,080 ticks, sum
`86af753ec5dad12b42477b581ab410c332546557fd98be6e815a87344398bfa6`, THE SAME as `tools/kept-take.json` keeps
it since batch 84; 0 set-backs, 497 cues. The register by `npm run parts`: unchanged by the tool (90
stand-in, 255 built, 0 fallback, 2 ended), so no commit of the tools' own lies in this laying. The layout's
sha256 and `world.layout.sha256` are both `1f699fd3...3961`. Free on the disk before the run: 6,515 MB; no
test build lay there.

## The five lines, as printed

The four ran once on `728e45ad` (`728e45ad69228ead30355557727128fc7d79b649`), alone, build first, 8:24:37 AM to 9:17:33 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 249 files
with it, 248 without it.

1. `npm run build`: exit 0. `✓ built in 3.57s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 248 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 35 min 18 s
   (8:24:41 AM to 8:59:59 AM MT). `Test Files 248 passed (248)`; `Tests 2587 passed | 1 expected fail (2588)`;
   `Duration 2116.90s (transform 8.78s, setup 0ms, import 183.16s, tests 4001.35s, environment 24ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 16 min 35 s
   (8:59:59 AM to 9:16:34 AM MT). `Test Files 1 passed (1)`; `Tests 78 passed (78)`;
   `Duration 994.33s (transform 1.27s, setup 0ms, import 1.73s, tests 992.15s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (9:17:33 AM to 9:32:30 AM MT): exit 1,
   by an ended browser: after ten draws, each frame the same bytes as its draws before, the eleventh's page was gone 24 s after
   its browser's launch, `determinism: page.evaluate: Target page, context or browser has been closed` (process 6, frame 45
   alone). No frame differed and nothing of the build was said red. The kernel's count of ended processes stood at 3 before and
   after, and 3,923 MB were free at the last reading before it: what ended that browser is UNKNOWN. An ended browser is run again
   (batch 40's rule), so the same line ran once more, alone, on the same tree (9:33:01 AM to 9:49:12 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 3f30bd6c0ac0b2c8e191789575dcaf3f245c179c99deaf4f077956cb1ae028e3`
   (batch 84: `bb4d5d7cb053436758c735f31f4a3ce76a9ef57a9e607acbd741270f7d44b316`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40080 ticks, sum 86af753ec5dad12b42477b581ab410c332546557fd98be6e815a87344398bfa6, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 497 cues, 204 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 248 files with two workers the least free was 2,179 MB at 8:30:40 AM MT (20 chrome processes, 6,501,508 kB together, the largest 1,348,084 kB).
Under `tests/core/page.test.mjs` alone the least free was 4,678 MB at 9:14:30 AM MT (9 chrome processes, 2,975,224 kB together, the largest 1,515,456 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 248 files, 3 after the file alone:
the kernel ended no process in this run (the browser that ended under the world's line, above, does not stand in
that count). The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `bfe5173e`, read by code (n2590, point 2): 2 added, none
gone, none changed. Added, by the engine's head (`b695e768`): `engine.windowKeptFramesMostMb` = 256 and its
note `engine.windowKeptFramesMostMbNote` ("In a visitor's window at rest, how many megabytes of whole frames
the page may keep on the graphics side to show their plain mean ..."). The tools wrote neither (n3043: the
tools add no config key). No other key. Of `config/look.json`: no key added, gone or changed.

Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch 84's green
head, by `git diff --numstat bfe5173e HEAD`: `config/showcase.json` 3 in, 1 out; nothing else; `package.json`
is unchanged. The batch changes 15 files in all.

The times of the slow tests in this run (seconds; beside them the run of batch 84, made the same way):

| Test | batch 85 | batch 84 |
|---|---|---|
| `tests/core/page.test.mjs` | 992.1 (alone) | 1020.9 |
| `tests/hands/reading.test.mjs` | 614.6 | 594.2 |
| `tests/tools/determinism.test.mjs` | 592.8 | 552.2 |
| `src/perform/whole.test.ts` | 377.5 | 404.6 |
| `tests/tools/preset.test.mjs` | 322.1 | 335.7 |
| `tests/tools/seq.test.mjs` | 311.9 | 318.3 |
| `tests/creatures/whole-take.test.ts` | 306.5 | 304.1 |
| `tests/hands/page.test.mjs` | 173.0 | 174.4 |
| `tests/core/whole-take-draws.test.ts` | 133.8 | 130.1 |
| `tests/creatures/alligator-gives-way.test.ts` | 131.9 | 131.2 |
| `tests/hands/emulator.test.mjs` | 116.6 | 118.6 |
| `src/walk/walk.test.ts` | 58.7 | 61.2 |
| `tests/core/site.test.mjs` | 46.9 | 48.2 |
| `src/walk/pass.test.ts` | 44.3 | 45.5 |

## Where it stands

GREEN, by the rule on an ended browser: the four ran on `728e45ad69228ead30355557727128fc7d79b649` from
8:24:37 AM to 9:17:33 AM MT, Dec 7, each with exit 0, and the tree stood unchanged after it (`status: 0
changed`). The world's line, the fifth, ended with exit 1 at 9:32:30 AM MT because a browser ended under it
(above): no frame differed. It ran again alone on the same tree, 9:33:01 AM to 9:49:12 AM MT: exit 0, PASS,
12 draws in 7 fresh browser processes; the tree unchanged. The frames it drew before the browser ended in
the first run carry the same sums as in the second (frame 0 `6f6ec142...`, frame 45 `6cae3b56...`, frame 90
`5043fad1...`). No test went red by a time limit; no test file was run twice. That commit holds `main`
`d06b3b10`, as `main` stood when the lines began; `main` moved while they ran (below). MEASURED.

What ended the browser is UNKNOWN. Under the world's line the browsers held at the most 4,413,140 kB
together (9 processes, the largest 2,188,464 kB) with 3,456 MB free; in batch 84's world line 4,416,812 kB
(the largest 2,698,128 kB) with 3,287 MB free at the least: no more than before. The kernel's count stood
at 3 throughout. The engine's `9aa5aa86` in this batch changes what a visitor's window keeps at rest; that
it has a part in the ended browser is not shown by anything measured here, and one green run after it does
not show the opposite. Named for the engine's and the deputy's eye; should it come again in batch 86, it is
named again with its count.

The test holds 249 files, as batch 84. 2,587 tests passed in the 248 where batch 84 had 2,585: the engine's
`src/core/sampler.test.ts` 10 where 8; no file lost a test. The file alone holds 78 tests where batch 84
had 77 (the engine's `9aa5aa86`), and is green whole. The case of `tests/tools/seq.test.mjs` whose limit the
tools' commit `ae3e97ea` raised took 81.3 s among the others (82.5 s in batch 84) and the file 312 s, 32 of
32. The performer's whole take does not move by the three heads (40,080 ticks, THE SAME before the lines and
after the four). The world's drawn sum differs from batch 84's, as it does in every batch whose models or
look change. MEASURED.

To watch: `tests/core/page.test.mjs`, alone, took 770 s in batch 62, 857 s in batch 63, 962 s in batch 64,
929 s in batch 65, 922 s in batch 66, 1,056 s in batch 67, 1,012 s in batch 68, 1,085 s in batch 69, 948 s
in batch 70, 939 s in batch 71, 914 s in batch 72, 929 s in batch 73, 1,131 s in batch 74, 945 s in batch
75, 1,037 s in batch 76, 938 s in batch 77, 1,040 s in the gate on batch 78, 852 s in batch 79, 902 s in
batch 80, 914 s in batch 81, 844 s in batch 82, 871 s in batch 83, 1,023 s in batch 84 and 994 s in this
run. Its slowest single test: 167 s, "an emulator run: the greys of the stand-ins in a session are the flat
view's ...", of the 364 s the file gives a test for each page it opens (173 s in batch 84); "on the site as
it ships, a look is of the part it is given ..." 167 s (169 s in batch 84); "autopilot plays a take that is
handed in as a file of the site ..." 94 s (92 s in batch 84); "autopilot with a take that is not there ..."
71 s (124 s in batch 84, 61 s in batch 83). The most the browsers held together under the file was
2,975,224 kB (9 processes, 9:14:30 AM MT), where batch 84 had 2,965,012 kB. The other 248 files took 2,117 s
here and 2,109 s in batch 84. The engine's line "ended under" stands 0 times in the output of the file
alone and 0 times in the output of the others. MEASURED.

Disk: the most used by test builds in the run was 633 MB, at 9:16:24 AM MT (204 readings), as in batch 84.
Free before the run 6,515 MB, after it 6,495 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay
there before the run. Kept logs: `out/work/kept-runs/b85-728e45a/run`; the raw logs are also on the branch
`agent/tools-report`, in `batch85/` (the world's line twice: `world.txt`, red by the ended browser, and
`world-again.txt`).


`main` moved while the lines ran, from `d06b3b10` to `6cf7f723`: the deputy's merge of batch 84 (`5920e8e3`,
8:26 AM MT, Dec 7), which this batch stands on, and seven commits of `kit/CLOCK.json` and `kit/PROGRESS.md`
alone (`be0cdc4d`, `3c64a189`, `fd955e6e`, `51f886d1`, `d14fd403`, `1560a309`, `6cf7f723`). Merged after the
lines (`18e53e02`): against the batch's head it brings `kit/CLOCK.json` 4 in, 4 out and `kit/PROGRESS.md` 30
in, 17 out, and no other file. The thirteen test files that read those two files ran again on the merge: 13
of 13 files, 256 of 256 tests. The four have not run on the merge. MEASURED.

By the note n3048 (4:58 AM MT, Dec 7, from the lead's deputy, `/root/lead_deputy`), the batch's five lines
on the batch's tree serve as the gate while `main` moved by kit text alone, and a green batch is named to
the deputy in one line; it is named in `report.md` on the branch `agent/tools-report` as before.

Next: batch 86 on this head, from the `FOR THE BATCH:` lines as they stand when it is laid; the deputy's
notes of 9:05 and 9:45 AM MT name perform's `ab610890`, the look's `4c65cf6b` and near's `5f5e8693` for it.
Far's `80651a9d` goes into no batch (n3063: its torrents' lips stand at heights the layout does not name).
Then, by n3066, the tools measure whether test files that each open a page of the whole world run side by
side in one `npm test`.
