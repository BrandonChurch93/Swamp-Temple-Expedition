# Batch 60 (n3045: the heads the builders' `report.md` files offer)

Written 4:06 AM MT, Dec 6, from the clock. Branch `agent/tools-batch60`. It stands on `09ae2124`, the green head of batch
59 (its text is `parts/reports/batch-59.md`), which holds batches 58, 57, 56, 55, 54, 53, 52, 51, 50, 49 and
48 whole.

Laid by the lead's note n3045 (6:26 PM MT, Dec 5): "when you lay a batch, read the nine `report.md` files and
take the heads their `FOR THE BATCH:` lines offer". Read by `git show origin/<branch>-report:report.md` at
2:48 AM, 3:09 AM and again at 3:12 AM MT, Dec 6, just before the lines began.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
59, no file in its diff imports `bpy` (and no file of the tree does), none over 50 MB (the largest file the
batch changes: the hands' `public/models/hands/lantern.glb`, 2,527,892 bytes). Each merged unedited, no
clash.

1. the look's `b76e0b7992288f351d42fe62a3467e0e53c7c91e` (`agent/look`, merge `69200f9d`), over `95d1f170`:
   the heart's court beside S12 (the crown's light cut into warm rays by a row of gaps, a side light on the
   tree; the lantern's tin and flame by the hands' measure); the flooded room beside S09 (its own soft
   light, the hole's light as one soft streaked beam, silt in a room's water). Offered on its `report.md`
   "together with the far builder's take 13 of the torrents (`agent/scenes-far` `b2618a04` or newer) and the
   near builder's log run (`agent/scenes-near-logrun` `8755220f` or newer)": both are in the batch. Green by
   its four alone, 1:46:08 to 2:17:20 AM MT (201 files, 2,244 passed, 1 expected fail, 2 skipped), STATED in
   its mail of 2:17 AM MT.
2. hero's `95340a188b7d82795a6da56e073db0e15ef802d7` (`agent/hero`, merge `9293845b`), over `7b257b86`: the
   causeway's ten steps and the flight's two side walls wear the look's row of the risers. Offered on its
   `report.md`; green by its four alone, 1:19:33 to 1:53:09 AM MT (213 of 213 files; 2,266 passed), STATED
   there.
3. near's `aead008b7c2ae6104a9717c2c53e82c18b7cf719` (`agent/scenes-near-logrun`, merge `ef2974d4`), over
   `15eaccbb`: the log run's stone, take 14 (the bracket fungi domed, thicker and in layers). Offered on its
   `report.md`; green by its four alone, 2:35 AM MT, every line 0, STATED there.
4. far's `2ee46551eb85632ee11ddb1a62160a050230c2c6` (`agent/scenes-far`, merge `a8a07bbc`), over `f0e8dc89`:
   the gate's roots over the temple top, take 4 (a buttress at the trunk, deeper cords); the hall's roots,
   take 47 (fewer thin roots before the webs). Offered on its `report.md`; green by its four alone, 2:24:22
   to 2:56:43 AM MT, STATED there.
5. the hands' `8e03bb0d63ee22c5f1fa63f495c9b8fa0f3c2111` (`agent/hands`, merge `11e3181b`), over `965c75b6`:
   the lantern beside T-B from its own height; the idol beside its picture (a squarer head set forward and
   down, ridged shins, a mid grey-green stone). Offered on its `report.md` "laid as a pair with the engine's
   fd3d85b3; red by tests/scenes/hands-on-desk.test.ts without it": `fd3d85b3` is in the batch since batch
   51. Its four alone, 1:44:43 to 2:14:54 AM MT, red by that test alone, STATED there. It writes
   `public/models/hands/disc.glb` again: read by code on both sides, the same box (0.4 m by 0.1 m by
   0.4 m), the same 49,916 triangles, the same 2,092,192 bytes of file, 2 bytes of its numbers differ; the
   disc's size does not move by it. MEASURED.

Not laid: the engine's line offers `99e3e94a`, which batch 59 holds. The walk's `c326fb3c` holds the key
`units.flooded.build.leavesM."flooded.roof-slabs-back-left-edge"` and waits for the lead's word
(`report.md`, ask 8). The creatures' and perform's lines read `none` (the creatures' longer legs and pose
wait for the lead's word, since they move the take; perform's `60d9f0c1` waits for the lead's addendum on
the disc, n3044). `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

`origin/main` moved while the lines ran, from `ce91ad78` to `485eec6d` (six commits of the lead's: `kit/CLOCK.json` 8 in, 4 out and `kit/PROGRESS.md` 9 in, 3 out, and no other file). It is merged after the lines (merge `c113ff5b`); see the end.

The performer's whole take does NOT move: made again on this tree after the heads were laid it was THE SAME
as the kept one (39,238 ticks, sum `34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`), so
`tools/kept-take.json` is not written. The register by `npm run parts` (commit `8cf9d98d`): 90 stand-in, 255
built, 0 fallback, 2 ended; `node tools/parts.mjs --check` exit 0. The layout's sha256 and
`world.layout.sha256` are both `1f699fd3...3961`. The largest file under `public/`:
`public/models/causeway/head-wrapped-in-roots.glb`, 9,334,132 bytes. Free on the disk before the run: 8,421
MB; no test build lay there.

## The five lines, as printed

The four ran once on `8cf9d98d` (`8cf9d98d35f6a4b2d129e162ea2605224e557f41`), alone, build first, 3:12:48 AM to 3:53:08 AM MT; the tree unchanged by
the run (status: 0 changed). By n2750, ASK 3, `tests/core/page.test.mjs` ran by itself, in a process of its own, after
the others, inside the same four: no test is skipped or changed. MEASURED by this run's own counts: 233 files
with it, 232 without it.

1. `npm run build`: exit 0. `✓ built in 3.22s`
2. The whole test, in two processes, exit 0 and exit 0: green.
   The other 232 files, two workers, `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs`: exit 0, 26 min 20 s
   (3:12:52 AM to 3:39:12 AM MT). `Test Files 232 passed (232)`; `Tests 2458 passed | 1 expected fail (2459)`;
   `Duration 1579.56s (transform 7.51s, setup 0ms, import 168.49s, tests 2947.20s, environment 23ms)`
   Then `tests/core/page.test.mjs` ALONE, one worker, `npm test -- --maxWorkers=1 tests/core/page.test.mjs`: exit 0, 13 min 0 s
   (3:39:12 AM to 3:52:12 AM MT). `Test Files 1 passed (1)`; `Tests 70 passed (70)`;
   `Duration 779.72s (transform 1.29s, setup 0ms, import 1.81s, tests 777.55s, environment 0ms)`
3. `npx tsc --noEmit -p .`: exit 0, 0 bytes.
4. `npm run determinism`: exit 0.
   `determinism: PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
5. The world's line (`npm run determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90`),
   alone, after the take was made again and held against the kept one (3:53:08 AM to 4:05:41 AM MT): exit 0.
   `frame 0: the same bytes in all 4 draws`; `frame 45: the same bytes in all 4 draws`; `frame 90: the same bytes in all 4 draws`;
   `determinism: PASS: 12 draws in 7 fresh browser processes, every frame the same bytes alone, in a run and out of order`;
   `take hash c42d8ae3c07281d112c025375e971329dadaf2041224c3a9484a2712bdc93eae`
   (batch 59: `ffa7e8d6ed77b31095b26f7ca10939a21cca9f077cb885c2e4a1ece938a2c929`; the drawn sum is printed, not kept, by n2420
   point 4.)
   `npm run perform -- --take whole` exit 0, `npm run walk` exit 0, `npm run take` exit 0: `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
   (`walk: 0 set-backs, 491 cues, 199 steps of the table, 0 refused.`)

Memory, read every 10 s. Under the 232 files with two workers the least free was 2,395 MB at 3:18:50 AM MT (20 chrome processes, 6,233,112 kB together, the largest 1,265,228 kB).
Under `tests/core/page.test.mjs` alone the least free was 1,811 MB at 3:49:27 AM MT (13 chrome processes, 6,411,524 kB together, the largest 3,152,280 kB).
The kernel's count of processes ended for want of memory: 3 before the run, 3 after the 232 files, 3 after the file alone:
no browser was ended in this run. The machine: 7,957 MB, 4 cores, no swap.

Keys of `config/showcase.json` in this batch over `09ae2124`, read by code (n2590, point 2): none added, gone
or changed. Files under `world/`, `config/`, `kit/` and `package.json` that the batch changes against batch
59's green head, by `git diff --numstat 09ae2124 HEAD`: `config/look.json`, 131 in, 23 out, the look's own
file (n3043), and no other; `package.json` is unchanged. Its keys, read by code. Added with their notes:
`inside.bounceTimesByArea."7"` (`times` 3.2, `easeM` 0.3); `inside.shaftMistTimesByFire` for "Open sky over
the heart" (`times` 4) and "Hole in the roof of the flooded room" (`times` 2.4); `inside.shaftSplitByFire`
for the same two (`across`, `everyM`, `passM`, `softM`, `wanderM`, `wanderEveryM`, and for the first
`crossEveryM` and `crossPassM`); `surround.sideLightByPlace."Giant tree of the heart, trunk"` and
`."Giant tree of the heart, root flare"` (`surface`, `toLight`, `colour`, `strength`, `shade01`, `easeM`
each); `water.roomSightM` 0.7, `water.roomSiltColour` [0.08,0.055,0.03], `water.roomSiltSun01` 0.35.
Changed: `inside.shaftAlongByFire."Open sky over the heart".along` [-0.3,-0.945,-0.12] to [-0.42,-0.9,-0.1];
`inside.shaftTintByFire."Open sky over the heart".tint` [1.6,1.55,1.2] to [4,3.4,2.1] and
`."Hole in the roof of the flooded room".tint` [5,4.2,3] to [7,5.8,3.8];
`inside.openSkyByArea."8".shaftHalfWidthM` 2.4 to 3.4; `surfaces.byName.lantern-tin` (`roughness01` 0.6 to
0.42, `metal01` 0.85 to 0.6); `surfaces.byName.lantern-flame` (`colour` [1,0.55,0.18] to [1,0.5,0.12],
`glow` 3 to 2); and the notes of each. None gone.

The times of the slow tests in this run (seconds; beside them the run of batch 59, made the same way):

| Test | batch 60 | batch 59 |
|---|---|---|
| `tests/core/page.test.mjs` | 777.5 (alone) | 802.6 |
| `tests/hands/reading.test.mjs` | 409.0 | 419.2 |
| `src/perform/whole.test.ts` | 323.1 | 351.1 |
| `tests/tools/determinism.test.mjs` | 301.3 | 308.5 |
| `tests/creatures/whole-take.test.ts` | 254.5 | 263.7 |
| `tests/tools/seq.test.mjs` | 210.4 | 207.8 |
| `tests/tools/preset.test.mjs` | 204.3 | 219.0 |
| `tests/core/whole-take-draws.test.ts` | 117.3 | 115.2 |
| `tests/hands/page.test.mjs` | 116.2 | 130.5 |
| `tests/creatures/alligator-gives-way.test.ts` | 107.1 | 118.7 |
| `tests/hands/emulator.test.mjs` | 81.7 | 91.1 |
| `src/walk/walk.test.ts` | 56.9 | 58.7 |
| `tests/core/site.test.mjs` | 44.1 | 48.0 |
| `src/walk/pass.test.ts` | 41.6 | 42.3 |

## Where it stands

GREEN: all five lines exit 0 on `8cf9d98d`, once, alone. Nothing was taken out; the walk's `c326fb3c` was not
laid (above).

The world's drawn sum differs from batch 59's, as it does in every batch whose models or look change; the
kept take is THE SAME. MEASURED.

`origin/main` moved under the batch while its lines ran: from `ce91ad78` to `485eec6d` (six commits of the
lead's, 3:19 AM to 4:03 AM MT: `kit/CLOCK.json` 8 in, 4 out and `kit/PROGRESS.md` 9 in, 3 out; nothing
else). It is merged over the lines' commit as `c113ff5b`. The thirteen test files that read a file under
`kit/` (found by code) ran again on `c113ff5b`, 4:06 AM MT: 13 of 13 files, 256 of 256 tests, exit 0. The
other lines read no file under `kit/` and are not run again. MEASURED.

The engine's change to `tests/core/page.test.mjs` (in batch 55) did not act in this run: its line "ended
under" stands 0 times in the output of the file alone and 0 times in the output of the other 232. MEASURED.

By the lead's note n3045 (6:26 PM MT, Dec 5) a green batch is not mailed: it is named in `report.md` on the
branch `agent/tools-report`.

Disk: the most used by test builds in the run was 597 MB at 3:39:31 AM MT (159 readings); free after the run
8,384 MB. `/tmp`: no `sound-test-*` folder older than 30 minutes lay there before or after (0 removed). Kept
logs: `out/work/kept-runs/b60-8cf9d98/run`.

Waiting for batch 61, by the `FOR THE BATCH:` lines read at 3:43 AM MT (read again before it is laid): the
engine's `053f1925` (over `99e3e94a`, its commit `cdf41ff2`: what rides with the eyes keeps its outline
through a turn) and far's `cf3a0863` (the gate's roots over the temple top, take 5; the heart, take 23). The
walk's `c326fb3c` waits for the lead's word on its key. The creatures' longer legs and pose wait for the
lead's word; perform's `60d9f0c1` enters a batch only after the lead's addendum on the disc (n3044).
