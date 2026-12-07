# Batch 41 (n3000, point 5)

Written 8:00 AM MT, Dec 5, from the clock. Branch `agent/tools-batch41-second`, begun on `e8856d4e`, batch 40's green head to
merge (its text is `parts/reports/batch-40.md`).

## The heads that went in, in the order batch 40 was laid, and those that wait

Each that went in was named green by its own four, and checked by git first: the commit named, on its builder's
branch, not in `origin/main`, no file in its diff imports `bpy`, none over 50 MB (the largest: the hero's
`public/models/causeway/fallen-head-in-the-water-left.preview.glb`, 4,974,508 bytes). Each merged unedited.

1. the hero's successor `086f871a6947e43ce2bd92b1c8836be017364941` (`agent/hero`, merge `5edb2f2d`, clean). Green by
   its four, STATED in its mail of 6:57 AM MT, Dec 5.
2. far `be89eb4c629faebf5e00ff84460ba8b248c605d2` (`agent/scenes-far`, merge `6c545566`, clean). Green by its four,
   STATED in its mail of 6:41 AM MT.
3. walk `8a065e538621338a7d8817832d5ea2fb7ff52647` (`agent/walk-rooms`, merge `dc6a8add`), in the place of
   `2058a172`, which it holds. Green by its four, STATED in its mail of 7:00 AM MT. One clash: `ASSETS.md`, mended as
   n2680, point 1, has it (1 line more).

Under them, the tools' own mend, commit `1bfb9db0`: `tests/tools/determinism.test.mjs` alone. The test "draws the
frames of a take in the world in a run, out of order and alone in fresh processes..." had a limit of 240 s and took
222.4 s in batch 40's whole test (169.1 s in batch 39's), MEASURED; 288.3 s once on creatures_builder's machine,
STATED, red by time alone. Its limit is 480 s now. Nothing else of the test is changed: no test is thinned.

WAITS, not green by its own four (n3000, point 5): perform `18af6041` (its mail of 7:08 AM MT: its four on
`05964541` green save ten reds it names as others'; its take would move, STATED from tick 8,029 on, 40,296 to 39,788
ticks; one mend more STATED to come). Not named to me since batch 40 closed: a newer head of look, near, creatures,
the engine or hands; near's head with the crossing's fallen head (n2990, point 5).

A first laying, branch `agent/tools-batch41` (`e6ae5083`: the mend and walk's `8a065e53` alone), began its lines at
7:03:17 AM MT, before n3000 reached me; I stopped that run myself at 7:12 AM MT, nine minutes in, neither red nor
green, and laid the batch again in the note's order. That branch is not for merging.

The performer's whole take does not move: `kept take: THE SAME: 40296 ticks, sum
a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a`; `tools/kept-take.json` is not written. The
register by `npm run parts`: 87 stand-in, 244 built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0.
`origin/main` `39b92c58` merged before the run (`kit/PROGRESS.md` alone). The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`.

## The five lines, as printed

The four ran once on `1ef29f3b` (`1ef29f3b77598a7751409141d933954cf84ba063`), alone, build first, 7:14:51 AM to 7:49:58 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 226 files
with it, 225 without it.

1. `npm run build`: exit 0. `✓ built in 2.17s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 225 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 7 s
   (7:14:53 AM to 7:39:00 AM MT). `Test Files 225 passed (225)`; `Tests 2336 passed | 1 expected fail (2337)`;
   `Duration 1446.25s (transform 7.29s, setup 0ms, import 162.62s, tests 2689.35s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 10 min 4 s
   (7:39:00 AM to 7:49:04 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 602.62s (transform 1.13s, setup 0ms, import 1.61s, tests 600.81s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (7:49:58 AM to 8:00:31 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 21d40da79a573c3447acc8b12a1d830f76e1bc8cf54c2b87902b8f4b207dcb3e`
   (batch 40: `21d40da79a573c3447acc8b12a1d830f76e1bc8cf54c2b87902b8f4b207dcb3e`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40296 ticks, sum a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 486 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 225 files with two workers the least free was 1,124 MB at 7:28:25 AM MT (22 chrome processes, 7,549,600 kB together, the largest 1,940,964 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,995 MB at 7:46:48 AM MT (13 chrome processes, 6,225,680 kB together, the largest 2,844,336 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 225 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 41 over `e8856d4e`, read by code (n2590, point 2): added none, changed
none, gone none.

The times of the slow tests in this run (seconds; beside them batch 40's run, made the same way):

| Test | batch 41 | batch 40 |
|---|---|---|
| `tests/core/page.test.mjs` | 600.8 (alone) | 652.8 |
| `src/perform/whole.test.ts` | 332.8 | 366.0 |
| `tests/hands/reading.test.mjs` | 311.3 | 348.3 |
| `tests/creatures/whole-take.test.ts` | 262.5 | 290.5 |
| `tests/tools/determinism.test.mjs` | 203.3 | 265.7 |
| `tests/tools/seq.test.mjs` | 157.4 | 228.5 |
| `tests/tools/preset.test.mjs` | 148.5 | 214.1 |
| `tests/core/site.test.mjs` | 139.7 | 242.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 111.1 | 126.5 |
| `tests/core/whole-take-draws.test.ts` | 108.7 | 124.8 |
| `tests/hands/page.test.mjs` | 94.3 | 207.9 |
| `tests/hands/emulator.test.mjs` | 63.5 | 166.0 |
| `src/walk/walk.test.ts` | 51.6 | 53.7 |
| `src/walk/pass.test.ts` | 40.5 | 40.6 |

## After batch 41: what is green, what is red, what is open

Written 8:01 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `1ef29f3b`, alone, 7:14:51 to 8:00:31 AM MT, each exit 0. RED: nothing; no head was taken
  out. No red is left to name to an owner.
- WENT IN: the hero's successor `086f871a`, far `be89eb4c`, walk `8a065e53`, each named green by its own four;
  and the tools' own mend `1bfb9db0` (the world's draw test: a limit of 480 s; the test took 172.0 s in this run).
- WAIT, for batch 42, which I lay next on this head in batch 40's order, by n3000, point 5 (the rule holds for every
  batch; I read it so that the heads named green to me since a batch closed go into the next; say if that is not
  meant). Named green by their own four since this batch's lines began (7:14:51 AM MT): look `b4f23035` (7:16 AM;
  replaces `9de8d1ab`; its newer `6dcf1bef` is not run and not taken); the hero's successor `4df7660f` (7:50 AM;
  holds `086f871a`; the crossing's fallen head as files and a function, not yet drawn); near `30f7ee21` (7:26 AM;
  its newer `ff59f3c8` was in its four then); creatures `1fc3e512` (8:00 AM; holds `e84230bd` of 7:17 AM).
- WAITS, not green by its own four: perform `18af6041` (7:08 AM: ten reds it names as others'; its take would move).
  Its own tree lacks batch 40, where none of the ten stands; it is green by its four once it holds `main` with
  batch 40 in it, not before.
- The world's line prints the same drawn sum as batch 40 (`21d40da7...dcb3e`).
- Logs of the run, copied aside: `out/work/kept-runs/b41-1ef29f3/run`; of the stopped first run:
  `out/work/b41-run0-stopped`. /tmp between runs: 0 folders of `sound-test-*` older than 30 minutes; 25G, 19G used,
  6.3G free, 75%, before and after. Free on the disk 6383 MB; free memory 7182 MB with no run going.
- The heartbeat: no push between 7:14 AM and the push of this text; the deciding run went alone in that time.
- `main` moved under the batch, MEASURED by git: `39b92c58` when the run began, `40869946` at the fetch of 8:00 AM
  MT (over it: `kit/CLOCK.json` and `kit/PROGRESS.md` alone), merged after the run. On `main` at that fetch, of
  `0a084af4` and `e8856d4e`: none yet.
- OPEN, mine: n2810, point 1 (the weakest look of the tools' folder beside its picture): not begun.
