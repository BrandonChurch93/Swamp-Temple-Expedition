# Batch 43 (n3000, point 5)

Written 9:39 AM MT, Dec 5, from the clock. Branch `agent/tools-batch43`, begun on `c1f8ed36`, batch 42's green head to
merge (its text is `parts/reports/batch-42.md`).

## The heads that went in, in the order batch 40 was laid, and those that wait

Each that went in was named green to me by its own four since batch 42's lines began (8:05:01 AM MT, Dec 5), and
checked by git first: the commit named, on its builder's branch, not in `origin/main`, no file in its diff imports
`bpy`, none over 50 MB (the largest that a head brings: `config/look.json`, 671,072 bytes). Each merged unedited.

1. look `abe3e497a13e846697426c1c7206ca5eeb2f073d` (`agent/look`, merge `f01dfe95`, clean), which holds `b4f23035`.
   Green by its four, STATED in its mail of 8:30 AM MT. Its newer push `07861b96` is NOT in: its builder named it
   as not run.
2. the hero's `84b1392b14cb160fab0de7ad799a31222c5feb68` (`agent/hero`, merge `22573318`, clean), which holds
   `4df7660f`. Green by its four, STATED in its mail of 8:38 AM MT.
3. far `8737ad20a248c324adc5007b45ac98ff96a114d5` (`agent/scenes-far`, merge `8eb01333`, clean), which holds
   `f5bc8351`. Green by its four, STATED in its mail of 8:45 AM MT.
4. walk `f75fe1f0149406052ad1c0463346598102ce0803` (`agent/walk-rooms`, merge `61748f3b`), in the place of
   `8a065e53`. Green by its four, STATED in its mail of 8:18 AM MT. One clash: `ASSETS.md`, mended as n2680,
   point 1, has it (3 lines more).

Nothing newer was named green to me by near, creatures or hands in that time.

WAIT, not green by their own four (n3000, point 5): perform `55226a1e` (its mail of 8:48 AM MT; it holds
`0ba6713a` of 8:03 AM MT: the same ten reds it names as others'; its take would move, STATED, 40,296 to 39,766
ticks); the engine's `bf61e951` (its mail of 8:32 AM MT: one red on its four, STATED,
`tests/hands/reading.test.mjs:596`; its builder names it for after the lead's look at the pair, n2990, point 3).
WAITS, not yet named green: near's `agent/scenes-near-fallen` `647c6209` (n2990, point 5).

The performer's whole take does not move: `kept take: THE SAME: 40296 ticks, sum
a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a`; `tools/kept-take.json` is not written. The
register by `npm run parts` (commit `450a73a3`): 90 stand-in, 244 built, 0 fallback, 2 ended; `node tools/parts.mjs
--check` exit 0. `origin/main` was `40869946` at the fetch before the push, held by the batch already. The layout's
sha256 and `world.layout.sha256` are both `1f699fd3...3961`.

## The five lines, as printed

The four ran once on `450a73a3` (`450a73a37205f1e353d14fc8b245655827324e56`), alone, build first, 8:53:15 AM to 9:28:21 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 227 files
with it, 226 without it.

1. `npm run build`: exit 0. `✓ built in 2.11s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 226 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 24 min 4 s
   (8:53:18 AM to 9:17:22 AM MT). `Test Files 226 passed (226)`; `Tests 2347 passed | 1 expected fail (2348)`;
   `Duration 1443.70s (transform 7.48s, setup 0ms, import 169.11s, tests 2675.75s, environment 22ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npx vitest run --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 10 min 5 s
   (9:17:22 AM to 9:27:27 AM MT). `Test Files 1 passed (1)`; `Tests 69 passed (69)`;
   `Duration 604.31s (transform 1.26s, setup 0ms, import 1.72s, tests 602.41s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (9:28:21 AM to 9:39:03 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash d4181c66283585220d687ab480bf34d860fc811a3c7862f1599404db87720979`
   (batch 42: `625233dea5425c8a5ebd08c03ff663f5851a452bda25db07320d305d6b0bab85`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 40296 ticks, sum a3729e826b939c4be67fb1662e8e314888cf9c2c4e558d62e402f476f9d94b3a, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 486 cues, 197 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 226 files with two workers the least free was 2,208 MB at 9:08:39 AM MT (22 chrome processes, 6,343,764 kB together, the largest 2,008,960 kB).
Under `tests/core/page.test.mjs` alone the least free was 2,072 MB at 9:25:03 AM MT (13 chrome processes, 6,149,940 kB together, the largest 2,776,384 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 226 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in batch 43 over `c1f8ed36`, read by code (n2590, point 2): added none, changed
none, gone none. Keys of `config/look.json` over `c1f8ed36`, read by code, all look's (its mail of 8:30 AM MT names
"the log run's shaft rows, the row orchid"): added 51 (the row "Hole in the roof of the log run" in
`inside.shaftAlongByFire`, `inside.shaftFromMByFire`, `inside.shaftTintByFire` and `inside.shaftMistTimesByFire`,
each a value with its note; the row `surfaces.byName.orchid`, 43 keys); changed none; gone none.

The times of the slow tests in this run (seconds; beside them batch 42's run, made the same way):

| Test | batch 43 | batch 42 |
|---|---|---|
| `tests/core/page.test.mjs` | 602.4 (alone) | 560.6 |
| `src/perform/whole.test.ts` | 317.9 | 331.8 |
| `tests/hands/reading.test.mjs` | 305.2 | 316.7 |
| `tests/creatures/whole-take.test.ts` | 250.9 | 259.2 |
| `tests/tools/determinism.test.mjs` | 186.2 | 193.4 |
| `tests/tools/seq.test.mjs` | 161.3 | 156.8 |
| `tests/tools/preset.test.mjs` | 146.1 | 159.1 |
| `tests/core/site.test.mjs` | 140.2 | 145.2 |
| `tests/core/whole-take-draws.test.ts` | 115.8 | 118.4 |
| `tests/creatures/alligator-gives-way.test.ts` | 113.6 | 121.7 |
| `tests/hands/page.test.mjs` | 89.1 | 88.1 |
| `tests/hands/emulator.test.mjs` | 69.9 | 64.3 |
| `src/walk/walk.test.ts` | 58.0 | 61.3 |
| `src/walk/pass.test.ts` | 43.0 | 40.7 |

## After batch 43: what is green, what is red, what is open

Written 9:39 AM MT, Dec 5, from the clock.

- GREEN: all five lines on `450a73a3`, alone, 8:53:15 to 9:39:03 AM MT, each exit 0. RED: nothing; no head was taken
  out. No red is left to name to an owner.
- WENT IN: look `abe3e497`, the hero's `84b1392b`, far `8737ad20`, walk `f75fe1f0`, each named green to me by
  its own four.
- WAIT, for batch 44, which I lay next on this head as n3010, point 4, has it: near's `agent/scenes-near-fallen`
  `647c6209` (named green to me at 9:03 AM MT, STATED); the engine's `agent/core-state` `742f9d46` (it holds
  `bf61e951`) with hands `220c8e76`, as a pair; perform `55226a1e`, last, on a trial.
- The world's line prints another drawn sum than batch 42 (`d4181c66...20979` for `625233de...bab85`): look's
  rows of `config/look.json` are in. It is printed, not kept (n2420, point 4). The page's take hash stands
  (`03a35478...dd81`), and the performer's whole take is THE SAME.
- Logs of the run, copied aside: `out/work/kept-runs/b43-450a73a/run`. /tmp between runs: 0 folders of
  `sound-test-*` older than 30 minutes, before the run and after it; 25G, 19G used, 6.2G free, 75%. Free on the disk
  6247 MB; free memory 7184 MB with no run going.
- The heartbeat: no push between 8:53 AM and the push of this text; the deciding run went alone in that time.
- `main` moved under the batch, MEASURED by git: `40869946` when the run began, `7ad3b2dc` at the fetch of
  9:39 AM MT (over it: `kit/CLOCK.json` and `kit/PROGRESS.md` alone), merged after the run. On `main` at that
  fetch, of `c1f8ed36` and `450a73a3`: none yet.

## What one whole `npm test` writes to the disk (n3010, point 5): before

MEASURED on this run, by the files under `out/work/` newer than the run's first log, read at 9:18 AM MT while
`tests/core/page.test.mjs` had its builds made: eight whole builds of the page, 2,949 MB together, and all of
them are left on the disk when the run has ended (`du -sm` after the run: 2,963 MB in the six folders).

| Folder under `out/work/` | Written by | MB | Files |
|---|---|---|---|
| `test-site/dist` | `tests/core/site.test.mjs` | 369.1 | 632 |
| `test-site/working-dist` | `tests/core/site.test.mjs` | 369.1 | 632 |
| `test-site/decoder-dist` | `tests/core/site.test.mjs` | 366.7 | 627 |
| `test-page/dist` | `tests/core/page.test.mjs` | 369.1 | 632 |
| `test-page/dist-light` | `tests/core/page.test.mjs` | 368.0 | 631 |
| `test-hands/dist` | `tests/hands/page.test.mjs` | 369.1 | 632 |
| `test-hands-reading/dist` | `tests/hands/reading.test.mjs` | 369.1 | 632 |
| `test-hands-emulator/dist` | `tests/hands/emulator.test.mjs` | 369.1 | 632 |
| `hands` | the hands' tests | 45.3 | 34 |
| `test-notices/repo` | `src/build/notices.test.ts` | under 0.1 | 17 |

Each of the five test files builds the page itself, so that it never reads a stale `dist/`: nothing is read from
an older run, and a build can go when its file has ended. The mend, in the tools' own folders, goes into batch 44
and its megabytes after are in that batch's text.

## How the size check counts `repo.hostedFileMaxMb` (n3010, point 6)

MEASURED in the code: every tool counts a megabyte as 1024 x 1024 bytes, so 10 is 10,485,760 bytes
(`tools/lib/hostcheck-core.mjs` line 7, `MEGABYTE = 1024 * 1024`, which `npm run hostcheck` holds every shipped
file against; `tools/working-review.mjs` line 40; `tools/lib/animatic-page.mjs` line 12). The scenes' and the
creatures' own tests count the same way (`hostedFileMaxMb * 1024 * 1024`). What the hosting takes: UNKNOWN to
me; `kit/03-METHOD.md` line 30 says "over 10 MB" and names no count of bytes, and I have shown nothing more. By
the lead's reading (10,000,000 bytes) one shipped file is over: `public/models/spider/spider.glb`, 10,316,060
bytes (the creatures'); by the tools' count it passes, with 169,700 bytes to spare. No other file under `public/`
is over 10,000,000 bytes. On the lead's word the three constants of `tools/` go to 1,000,000 bytes a megabyte in
the next batch; the tests of other folders that count 1024 x 1024 are their owners'.
