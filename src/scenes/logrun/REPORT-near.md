# The log run: report of scenes_near_builder

Written Dec 4, 2026, 3:55 PM MT (clock). It lies beside `REPORT-far.md` by the lead's note n2510, point 1. Nothing here is called finished: it is a first pass, shown rough.

## agent/scenes-near-logrun: the rope's turns (n2610 point 6), take 7

Written Dec 4, 2026, 8:38 PM MT (clock). A pass, shown rough; nothing here is called finished.

MEASURED
- Take 7 (bake `0f339b71`): the turns round each log are thinner (`lashThin` 0.55, before 0.8), closer (`lashPitch` 0.75, before 1.3), stray less (`lashStray` 0.4, before 0.7) and are read deep by the look (`lashDeep` 0.7: the turns, the knot and the tail; not the two ropes up to the roof). Three `.log.glb` files made again; the three `.ropes.glb` files are the same bytes as take 6's. 38,304 triangles, 2,742,208 bytes in the table.
- The pair `out/work/near/mail/logrun-test-S06-and-logs-take-7-film.jpg` (`logrun.test`, tick 135): seen, gaps and what is mended next stand in `src/scenes/REPORT-near.md`, the newest section.
- The four have NOT run on this commit.

## agent/scenes-near-logrun: the logs darker, the spikes stout and dark (n2590 point 2a), takes 5 and 6

Written Dec 4, 2026, 6:39 PM MT (clock). A pass, shown rough; nothing here is called finished.

MEASURED
- The head before this pass, `5c92b47a` (takes 3 and 4, the section below), is green: the four alone, 5:56:32 to 6:27:15 PM MT; 199 files, 2,133 tests passed, 1 expected fail, 2 skipped; tsc 0; determinism PASS.
- Take 5 (bake `a4b1b78a`): the log's whole skin is read deep by the look (`deep` 0.85 in `logs-shapes.json`, the blue of its points), its bark's tile 0.9 m (before 0.5), 6 rings of 9 spikes (before 5 of 7), each 0.044 m at the bark and 0.005 m at the point (before 0.032 and 0.004). Its still drew the spikes tan and orange beside the lantern.
- Take 6 (bake `adc192ad`): the spikes are wet and deep in their points, so that the look darkens them. Six files, 38,304 triangles, 2,742,204 bytes. Every spike stays inside the box the walk stops the walker with (`logs.test.ts` passes).
- By code, the mean colour of the near log's side in the still of the same view (the same rows and columns as below): take 4 was 36, 27, 16 of 255; take 6 is 27, 20, 13.
- Tests: `src/scenes tests/scenes tests/world`, 49 files, 500 passed with take 5 laid; `src/scenes/logrun` and `src/scenes/crossing/models.test.ts`, 11 files, 64 passed with take 6 laid; `npm run build` 0. The four have NOT run on this head: one begun now could not end before my limit.

The pair, unmarked: `out/work/near/mail/logrun-test-S06-and-logs-take-6-film.jpg` (view `logrun.test`, tick 135, film tier, 1360 by 765; still sha256 `b5793c2f…`).
- Seen: three dark brown logs with coarse bark, each ringed with many stout black spikes, hang on thin tan ropes; the cut ends are flat.
- The three largest gaps: (1) the cut ends are a fan of tan stripes from the middle, where S06 has dark end grain with rings and cracks; (2) the bark is still brown and striped and the rope's turns a wide tan band, where S06 has near-black wet bark and a knot of thin rope; (3) the stone is even pale blocks with no carved rings, moss or fungi, the floor bare, no rays.
- Mend next: an end sheet with rings for the cut faces (an ASSETS.md row first); the turns narrower and darker; then the stone as S06.

STATED
- The spikes' dark comes from the look's wet and hollow darkening laid on a tin surface; whether it reads as rusted iron is his eye's to judge.

## agent/scenes-near-logrun: the logs' wood, ropes and spikes (n2590 point 2a), takes 3 and 4

Written Dec 4, 2026, 5:49 PM MT (clock). A pass, shown rough; nothing here is called finished.

MEASURED
- The head before this pass, `a25bfc22`, is green: the four alone, 4:57:51 to 5:28:24 PM MT.
- The three logs are made again (take 4; `pipeline/blender/logrun/logs.py` with `logs-shapes.json` at `fe095b0c` on `agent/scenes-near-bake`; it ran clean). Six files, 34,884 triangles, 2,498,244 bytes. Materials: `swamp-trunk-bark` (the log and its cut ends), `lantern-tin` (the spikes), `cracked-grey-root-bark` (the ropes, their turns round the log, the knot and the loose tail).
- The log: its skin is wet (0.8 to 1.0 of the look's wet) with little moss; its two cut ends are flat faces now (take 2 and 3: cones). The three log files wear the folder's grey bark sheet by their own rows (`mapsByFile` in `public/models/boardwalk/models.json`: `swamp-trunk-bark-grey.colour.png`, with the folder's normal and height); no sheet was made.
- By code, the mean colour of the near log's side in the still of the same view (rows 230 to 420, columns 60 to 500 of 1360 by 765): take 2 was 77, 47, 25 of 255; take 3 was 56, 35, 19; take 4 is 36, 27, 16. It is less than half as bright as take 2 and less red.
- The ropes: three strands inside the layout's 0.05 m (take 2: far thicker), a slight bow along their length, two pressed turns round the log with a knot and a loose tail in the place of the woven band.
- The spikes: 0.032 m at the base to 0.004 m at the tip, in `lantern-tin` (a dark metal the look names); every spike inside the box the walk stops the walker with (`walk.build.logSpikeReachM`).
- FOUND by `logs.test.ts` and mended in the bake: the flat end of the first bake of take 4 stood 0.013 m out of the walk's box; the sweep's closed far end kept a number of its own.
- Tests, each with its broken copy: `logs.test.ts` has a fourth test (each log file has its own row for its bark's colour sheet, and that sheet lies in the folder; broken: the row lost, the sheet missing); `src/scenes/crossing/models.test.ts` lets a row for a file of another table of the same folder stand.

The pair, unmarked: `out/work/near/mail/logrun-test-S06-and-logs-take-4-film.jpg` (view `logrun.test`, tick 135, film tier, 1360 by 765; still sha256 `1babedd2…`).
- Seen: three brown logs with flat cut ends hang on thin tan ropes, each rope turned twice round the log near its end; thin spikes stand out of the logs.
- The three largest gaps: (1) the logs are still brown and read as bundled straw, their ends a fan of pale stripes from the middle, where S06 has near-black wet bark and dark ends with rings and cracks; (2) the spikes are few to the eye, thin as nails and orange in the lantern's light, where S06 has many thick black iron spikes with rust; (3) the stone is even pale blocks with no carved rings, moss or fungi, the floor bare and dry, no rays from the far end.
- Mend next: an end sheet with rings for the cut faces and a darker, finer bark; thicker spikes in rings round the log; then the stone as S06.

STATED
- How bright the log reads beside the lantern is the look's light as much as the log's own colour: its sheet's median is 82, 80, 79 of 255 before the look's tint and wet. One line goes to look_builder when this head is green.
- The four have not run on this head when this is written; the mail says what they gave.

## agent/scenes-near-logrun: the three logs with their ropes and spikes (n2550, n2570 point 4), take 2

Written Dec 4, 2026, 4:54 PM MT (clock). A pass, shown rough; nothing here is called finished.

MEASURED
- The first pass's head `2e85fd57` is green: the four alone, 3:58:18 to 4:28:10 PM MT, build 0; 198 files, 2,128 tests passed, 1 expected fail, 2 skipped; tsc 0; determinism PASS.
- The three spiked logs are built files now, two for each log: `logrun-spiked-log-N.log.glb` (the log, its spikes, its rope bands) and `logrun-spiked-log-N.ropes.glb` (the two ropes up to the roof). Six files, 26,148 triangles, 1,879,072 bytes. No stand-in of the log run is left: 11 of 11 rows are built.
- The log is posed by the walk's state as its stand-in was (n2510): `src/scenes/logrun/logs.ts` stands each log file where the stand-in of the same list stands, moved from its rest and never turned; its ropes turn about the point on the roof that their row names (the table's `pivot`, written by the bake) toward the log's middle, and are not drawn once the log is cut down. `blockout.ts`, `takes.ts`, `checks.ts` and `words.ts` are unchanged.
- The bake: `pipeline/blender/logrun/logs.py` with `logs-shapes.json`, take 2 at `b6e06a95` on `agent/scenes-near-bake` (remote head `c8de4b33`); it ran clean. Materials: `swamp-trunk-bark` (the log), `broken-plank-wood` (its cut ends), `rusted-tin` (the spikes), `hanging-root-curtain` (ropes and bands). No sheet was made.
- Tests, each with its broken copy: `logs.test.ts` (three tests: two files of each log with the ropes' pivot on the stone over the log's middle; each log drawn where its stand-in stood, its ropes from the roof to its middle while it hangs; each log with its spikes inside the box the walk stops the walker with), `stone.test.ts` and `logrun.test.ts` adapted (a row with a `piece` is a log's, not the stone's).

The pair, unmarked: `out/work/near/mail/logrun-test-S06-and-logs-take-2-film.jpg` (view `logrun.test`, tick 135, film tier, 1360 by 765; still sha256 `f10ce3d0…`).
- Seen: three logs hang on twisted ropes along the corridor, each with a rope band near either end and spikes round it; the nearest fills the left of the view.
- The three largest gaps: (1) the logs read bright orange and straw-like with pale pink ends and pale orange spikes, where S06 has near-black wet logs with dark iron spikes; (2) the ropes are thick as an arm and bright, the bands read as woven baskets, where S06 has thin tan ropes knotted at the log; (3) the stone is even brown blocks with no carved rings, moss or fungi, and the floor is bare and dry (rays, haze and wet shine are the look's).
- Mend next: thinner ropes with a knot, dark ends and spikes, then the stone as S06 (large blocks, the carved rings, moss, fungi), then leaves on the floor.

STATED
- The spikes wear `rusted-tin`, a surface the look names; whether it reads as iron is his eye's to judge. In this still it reads pale orange.
- The four have not run on this head when this is written; the mail says what they gave.

## agent/scenes-near-logrun: the log run's first built pass (n2500 point 2, n2510 point 1)

MEASURED
- 8 of the log run's 11 rows are built files now, in the place of their grey stand-ins: the floor slabs, the left wall, the right wall, the roof slabs near and far, the two wall piers, the beam between the piers. Together 34,832 triangles and 1,913,836 bytes; the largest file is 661,704 bytes (the right wall).
- Three rows stay stand-ins and are named so: `logrun.spiked-log-1`, `logrun.spiked-log-2`, `logrun.spiked-log-3`. They are drawn as before, posed by the walk's state.
- The key, granted in n2510 point 1: `units.logrun.build.models` = `public/models/boardwalk/logrun.models.json`, with `modelsNote`. No other key.
- The bake: take 1, `pipeline/blender/logrun/stone.py` with `pipeline/blender/logrun/stone-shapes.json` at `68703e6b` on `agent/scenes-near-bake` (remote head `833a6dba`). It runs scenes_far_builder's `pipeline/blender/roots/build.py`, merged there from `origin/agent/scenes-far-bake` `f73ae722`, with the heart's shapes, only the log run's eight things, and no facing by name. Blender 4.5.17 LTS; it ran clean at 3:49 PM MT.
- The files wear two surfaces of `config/look.json`: `wet-wall-block-stone` (floor, walls, roof, beam) and `ripple-ring-carved-stone` (the two piers). No sheet is made or used. The bake's rough set is not laid.
- The view `logrun.test`, film tier, 1360 by 765, the preset `logrun` at tick 135: the list names 111 built models of 111 parts and 214 stand-in pieces of 197 parts in the whole world; sha256 of the still `29880e102ae12672eb9ee0ad7fb6b29d8973571b9a9aed331a4193d5d987a1b9`.
- New code, in new files: `stone.ts` (the table, the rows handed in, the drawing with the stone in the stand-ins' place) and `stone.test.ts` (5 tests; each finds its broken copies, among them a table with a part twice or with a log in it, a material of no surface, a copy pushed aside by its solid's width). `draw.ts` hands the grey list on as `grey` and draws `withStone` of it. `logrun.test.ts` reads the grey list where it checks the stand-ins. `blockout.ts`, `takes.ts`, `checks.ts` and `words.ts` are as they stood.
- Run before the commit: `npx vitest run src/scenes tests/scenes tests/world`, 47 files, 491 tests passed; `npx tsc --noEmit -p .` clean; `npm run build` built.

STATED
- The stone is the method of the hall of roots and of the temple's front, used again: blocks laid over the layout's boxes. The carved rings are the look's surface on the two piers only; the walls carry none.
- No point and no solid of `world/layout.json` is moved; the walk's floor and walls are the layout's, as before.

The pair `logrun-test-S06-and-first-built-pass-take-1-film.jpg` (S06 left, the build right):
- Seen: a passage of brown stone blocks, floor, two walls and a roof of slabs, runs to a pale opening with hanging roots beyond; two large pale grey boxes fill the left half and the right middle of the frame, where the logs swing; the light is even and flat.
- Differs from target, the three largest gaps: (1) The logs: S06 shows three dark spiked logs hung on thick ropes; ours are plain pale boxes without rope or spike, and they hide most of the passage. (2) The stone: S06's walls are huge grey-green blocks, wet, streaked with moss, with ripple rings carved large on their faces and bracket fungi; ours are small even brown blocks, dry, with no moss, no fungi, and no ring on a wall. (3) The light and the floor: S06 has sun rays through a gap in the roof at the far end, haze, a warm lantern glow at the left, and a wet floor strewn with leaves and splinters; ours has no ray, no haze, no glow and a bare dry floor.
- Mend next: the three logs with their ropes and spikes, posed by the state as the stand-ins are; larger blocks with the rings on the walls, moss and fungi; leaves on the floor. The rays, the haze and the wet shine are the look's.

The four on the head that holds this file: named in the mail and in `src/scenes/REPORT-near.md` once they have run.
