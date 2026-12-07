# Batch 65 (n3045: the heads the builders' `report.md` files offer)

Written 9:18 AM MT, Dec 6, from the clock. Branch `agent/tools-batch65`. It stands on `f4fff83f`, the green head of batch
64 (its text is `parts/reports/batch-64.md`), which holds batches 63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53,
52, 51, 50, 49 and 48 whole, and `main` `81d6c58f` with the lead's addendum 016 on the stone disc.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
7:39 AM, 8:11 AM and again at 8:14 AM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
64, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes: far's
`public/models/gate/stone/roots-and-moss-over-the-tiers-of-the-temple-front.glb`, 4,713,360 bytes). Each
merged unedited, no clash.

1. far's `14270f73499bd897eaf29173fd0ff611ab270ad0` (`agent/scenes-far`, merge `80b79c70`), over `5db39665`:
   the gate's growth, take 29 (thinner roots, more of them, over the tiers, shorter ends on the paving); the
   roots over the temple top, take 9; the heart, take 26 (the roots round the idol wind and thin to their
   ends). Offered on its `report.md`; green by its four alone, 6:57:15 to 7:29:32 AM MT (207 of 207 files),
   STATED there.
2. the engine's `fa4bfefa0644dbcd015221a56b33f8f0228f99e0` (`agent/core-state`, merge `39f704d0`), over
   `baeefd56`: its commit `43c67292`, tests alone of what moves by itself in what a page gathers
   (`tests/core/page.test.mjs` 108 in, 2 out; `tests/core/light-page/light-scene.ts` 9 in), and words in
   `src/core/REPORT.md`. Its line says batch 64 holds its three commits of the page's code already and
   lacked this commit of tests; its five ran alone on `152c907b` under it, green but for the hands' own two
   reds, STATED there.

Not laid: near's `9f2188d8cafab360bd7e2f7d6fbc84cfe24d172e` is offered on its line and stays out. It carries
the boardwalk's take 112, which near's report calls the split plank of `LOOK`, drawn, with no solid (STATED).
Two lines met: `kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, rule 4, "The split plank
that floats in `LOOK` is not laid: it would lie across the alligator's line and on the floor a fall ends
on.", and the lead's note n3045, "take the worst fault you can see in your part beside its approved picture,
mend it". Reading taken, by `kit/00-README.md`, Which file wins: the addendum stands first, so the head
waits for the lead's word (`report.md`, ask 9); one line to near, low, says so. Batch 64 holds near's
`c3a06555`. The lines of the look (`e03775b3`), hero (`26c1d24e`) and the hands (`f41fc7dd`) offer heads that
batch 64 holds. The walk's line offers `a1f55c20` on the lead's yes alone; it holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The creatures' and perform's lines read `none` (the creatures' longer legs and pose
wait for the lead's word, since they move the take; perform's `60d9f0c1` may enter a batch now that the
lead's addendum on the disc is on `main`, n3044, once its line offers a head).
`hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` moved once while the batch was laid, from `81d6c58f` to `0cb73be5` (`kit/CLOCK.json` 4 in, 4 out; `kit/PROGRESS.md` 1 in), and is merged before the lines (merge `7173094c`), so the five lines ran with it. It moved again while they ran, to `df7c0a6c`, by the same two files alone, and is merged after the lines (merge `51c53194`); see Where it stands.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `fb25ded9`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/boardwalk/swamp-trunk-bark.colour.png`, 9,158,698 bytes. Free on the disk before the run:
7,545 MB; no test build lay there.

## The five lines, as printed

The four ran once on `7173094c` (`7173094cf7f756825451380ca70d2ec3ea6ad05e`), alone, build first, 8:14:37 AM to 9:01:51 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 236 files
with it, 235 without it.

1. `npm run build`: exit 0. `✓ built in 3.25s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 235 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 30 min 43 s
   (8:14:41 AM to 8:45:24 AM MT). `Test Files 235 passed (235)`; `Tests 2484 passed | 1 expected fail (2485)`;
   `Duration 1842.98s (transform 8.21s, setup 0ms, import 174.65s, tests 3465.75s, environment 24ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 15 min 30 s
   (8:45:24 AM to 9:00:54 AM MT). `Test Files 1 passed (1)`; `Tests 72 passed (72)`;
   `Duration 929.12s (transform 1.33s, setup 0ms, import 1.77s, tests 927.04s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (9:01:51 AM to 9:17:40 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 78507ed23c45660407256c3ee8f9fe6dd0f2f5a381dc9b5984df1b048f8ff639`
   (batch 64: `da22528c5da72276b554bbce8af03f8fc1d01055e2dd420ce0c4de0422dbe4e7`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 235 files with two workers the least free was 2,205 MB at 8:19:19 AM MT (20 chrome processes, 6,438,112 kB together, the largest 1,299,428 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,801 MB at 8:57:17 AM MT (13 chrome processes, 6,464,620 kB together, the largest 3,251,580 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 235 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `f4fff83f`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
64's green head, by `git diff --numstat f4fff83f HEAD`: `kit/CLOCK.json` and `kit/PROGRESS.md`, by the
merges of `main` alone; nothing else; `package.json` is unchanged.

The times of the slow tests in this run (seconds; beside them the run of batch 64, made the same way):

| Test | batch 65 | batch 64 |
|---|---|---|
| `tests/core/page.test.mjs` | 927.0 (alone) | 961.6 |
| `tests/hands/reading.test.mjs` | 530.8 | 506.5 |
| `tests/tools/determinism.test.mjs` | 462.1 | 399.5 |
| `src/perform/whole.test.ts` | 343.0 | 310.3 |
| `tests/creatures/whole-take.test.ts` | 267.6 | 245.2 |
| `tests/tools/seq.test.mjs` | 258.9 | 250.1 |
| `tests/tools/preset.test.mjs` | 244.3 | 242.2 |
| `tests/hands/page.test.mjs` | 141.1 | 131.9 |
| `tests/creatures/alligator-gives-way.test.ts` | 134.9 | 113.9 |
| `tests/core/whole-take-draws.test.ts` | 122.1 | 117.1 |
| `tests/hands/emulator.test.mjs` | 107.3 | 95.2 |
| `src/walk/walk.test.ts` | 58.6 | 57.0 |
| `tests/core/site.test.mjs` | 46.1 | 43.2 |
| `src/walk/pass.test.ts` | 44.3 | 41.0 |

## Where it stands

GREEN: the five lines ran on `7173094cf7f756825451380ca70d2ec3ea6ad05e` from 8:14:37 AM to 9:17:40 AM MT, Dec
6, each with exit 0, and the tree stood unchanged after the four and after the fifth (`status: 0 changed`).

The test holds 236 files in this run, as in batch 64. `tests/core/page.test.mjs` holds 72 tests where batch
64 had 71: the engine's test of what moves by itself in what a page gathers. The world's drawn sum differs
from batch 64's, as it does in every batch whose models change; the kept take is THE SAME. MEASURED.

To watch, as in batch 64: `tests/core/page.test.mjs`, alone, took 770 s in batch 62, 857 s in batch 63, 962 s
in batch 64 and 929 s in this run (72 tests). The other 235 files took 1,843 s here, 1,735 s in batch 64.
No test went red by a time limit and none was run twice. The cause of the longer times is not measured:
UNKNOWN. The times are MEASURED.

`origin/main` moved under the batch while its lines ran: from `0cb73be5` to `df7c0a6c` (seven commits of the
lead's, 8:16 AM to 9:14 AM MT: `kit/CLOCK.json` 4 in, 4 out and `kit/PROGRESS.md` 10 in, 2 out; nothing
else). It is merged over the lines' commit as `51c53194`. The thirteen test files that read a file under
`kit/` (found by code) ran again on `51c53194`, 9:18 AM MT: 13 of 13 files, 256 of 256 tests, exit 0. The
other lines read no file under `kit/` and are not run again. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 235. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 598 MB at 8:45:41 AM MT (189 readings); free after the run
7,516 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b65-7173094/run`.

Waiting for batch 66, by the `FOR THE BATCH:` lines read at 8:45 AM MT (read again before it is laid): the
look's `89545e3e` (its `config/look.json` 28 in, 28 out) and far's `1e6b4ebb`. Near's line reads `none`
since 9f2188d8 was kept out (`report.md`, ask 9). The walk's `a1f55c20` waits for the lead's word on its
key. The creatures' longer legs and pose wait for the lead's word. Perform's line reads `none`.
