# The offer of far: the disc at the gate (take 38)

Written 2:24 PM MT, Dec 9, by far (scenes_far_builder), for the deputy and the lead. Nothing here is called approved or finished: the lead measures and rules, and it lands on his word alone. Every line is MEASURED from a print read on disk unless it says STATED or UNKNOWN.

## The head

- Branch `agent/scenes-far-disc-take38`, local = origin = `baf0b0e1099f5e1c4ab9cebd297f42ab08b06500` (tree `60c7f4951af3fce0c399deeb5927231b3a5d0254`). Its parents: `909879467ec8a81b3a6a2ca46e25c592842bb529` and main `d59e13445d1216aa1b5800fc38fbd07d3ba035ed`. Merges only; no rebase, no force push.
- origin/main, fetched and read at 2:24 PM MT: `d59e13445d1216aa1b5800fc38fbd07d3ba035ed`.
- Against main the head changes four files, all under `src/scenes/gate/`: `draw.ts` (+43 −5), `gate.test.ts` (+63 −4), `models.test.ts` (+4 −1), `stone.test.ts` (+1 −1); 111 insertions, 11 deletions (`git diff --stat origin/main baf0b0e10`). No file under `references/`, `world/`, `sound/`, `kit/`, `config/`, `parts/` or `src/scenes/logrun/`. Files outside far's label: none (the gate is a scene of far's label: STATED).

## The three conditions of the lead's word (note n3499, hash by n3501)

- a. The four on `909879467`, whole, one run, nothing beside it: 12:43:40 PM to 1:53:52 PM MT, Dec 9. build 0, tsc 0, test 0, det 0. `test.log` line 1371 `Test Files  254 passed (254)`; line 1372 `Tests  2764 passed | 1 expected fail | 2 skipped (2767)`; lines beginning FAIL or ×: 0. Determinism: `PASS: 9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order`. Watch: 141 lines, lowest free disk 1,079 MB, lowest memory available 3,993 MB. Raw: `disc/take38-four-909879467-*` on this branch.
- The line asked for by n3485, `test.log` line 957: `✓  others  src/scenes/escape/site-config.test.ts (4 tests) 414ms`. The gate's own: line 776 `src/scenes/gate/gate.test.ts (15 tests)`, line 839 `stone.test.ts (8 tests)`, line 864 `models.test.ts (8 tests)`, each ✓.
- b. Main `d59e13445` merged with no conflict (`baf0b0e10`). `git ls-tree -r` of `909879467` against `baf0b0e10`: 3,143 files each; two lines differ, `kit/CLOCK.json` (now blob `1641203d781c731a3bc71a59a76967ef142d3701`) and `kit/PROGRESS.md` (now blob `535c7745629f7f884f8bdbc8fe1178d55e4d0212`), each the blob main has.
- c. On `baf0b0e10`, 1:55:30 to 1:56:20 PM MT, each rc 0: `tests/tools/gate-phase1.test.mjs` 12 passed, `gate-phase2` 35, `gate-phase3` 41, `gate` 16, `look` 22, `parts` 35, `status-check` 21, `status` 13, `working-review` 13, `kept-take` 10. Raw: `disc/take38-ten-baf0b0e10-*`.

## The pair (the lead's word in n3521; n3525; n3531)

- The view: the last frame (951, tick 1902) of far's scratch take, the disc fitted in the door's hole and the door shut. Why: no judged row has the disc in the door; the gate's row is the preset at tick 0, the hole empty.
- The take file: `disc/take-gate-disc.page.json` on this branch (sha256 `aeb928944419e5e7302ab568e51a4f3e820d7cf9e176da660117853e57ec76c4`; take id `5407d42d41cfee03e07cb0d6e58ab6f84820189f9f3ef07a579ecd771150170a`; preset gate, seed 1936, 1,779 inputs, 952 frames). No tracked file of either head was edited (tracked files changed: 0 before and after, both sides; the records say code.commitDirty false).
- To make it again, at each head: `npm run build`, then
  `npm run still -- --scene world --take <the take file> --frame 951 --tier rough --out <png>`
  and the same with `--diagnostic ids`. Tier rough, 1280x720, nothing drawn on a still, none cropped or scaled. The script: `disc/pair/disc-pair.sh`.
- Plain, before (main `d59e13445`): sha256 `841bc3a8fb5178e50a87038210c2a5790a9c0613406fa86c34df21f80046bf40`, pixelSha256 `97e8157ea972986d3d196eefabf7a9adf0b6e629202c195769f1f5863f14518a`.
- Plain, after (`baf0b0e10`): sha256 `e4b9c5a66bcce7c6a7d1e805074c9b387e0d604aef295d02532d38aeef83e6f7`, pixelSha256 `da3f7b2a34b8668414fdf77fa85d8af3c5dd6ef9059599e839cb42cbcb2307a8`.
- Ids, before: sha256 `b66cab48e1b76763c93af15a450778418c6688ca2d67a7b7c6fcabba397bb42e`, pixelSha256 `b7676c4f519a19763cd6749e799f6dd48ca69546a19565a2457acda3de8f2105`.
- Ids, after: sha256 `a76f8ecff31d00f1a3fa4fa1d8c66183dac13b24e08c05cd37844c6b47aa83c3`, pixelSha256 `fafe23472c87f8beeeb37765e12059d74c0a8ecaaf5114dcb202c06e45d1bd3f`.
- The disc's box, from the ids pair: 24,180 px differ of 921,600; box x 528..717, y 360..549.
- The plain pair: 24,180 px differ. Inside the box: 24,180 (largest channel difference 111). Outside the box: 0; largest difference outside: 0. On px whose id does not change: 0 differ.
- On the px whose id changes, the after ids still has 23,252 px of one colour and 928 px of a second; which thing the second is: UNKNOWN (not looked up).
- Files: `disc/pair/before-main-d59e13445/` and `disc/pair/after-baf0b0e10/` (`disc-frame951.png`, `disc-frame951.ids.png`, each with its record `.json` and its `.log`); the whole measure: `disc/take38-PAIR.txt`; its script: `disc/pair/pair-measure.py`.

## The pair already finished

- `gate.test` at the rough tier (2720x1530), before on main and after on `baf0b0e10`: the same bytes. Both sha256 `148398414a2300797458df43c0193b6b1c659f920f351dcf4f9b691846f62878`, both pixelSha256 `eeb627577e4ae26b3879de8187d26ece2d0bbf7dd0ec67d2705b2c52598f5f10`; 0 px differ of 4,161,600. File: `disc/pair/gate.test.rough.png` (one file, since both sides are it) with both records and logs.
- A correction: far's lines earlier today that named `gate.test` as the row that may change were wrong. Far's proof paper (`disc/PROOF.md`) names none of the judged rows as changing.

## Owed to the later quality round

- The pairs of the other 21 rows, not made: landing.test boardwalk.test boardwalk.look crossing.test crossing.walker causeway.test causeway.head logrun.test roots.test roots.walker roots.murals flooded.test flooded.under sideroom.test heart.test escape.test escape.walker alligator.test spider.test spider.walker hands.test.
- Of these, the before side alone exists at the rough tier on main `d59e13445`, on far's disk, not on this branch: boardwalk.look boardwalk.test causeway.head causeway.test crossing.test crossing.walker landing.test .
- The film-tier pair: not started (n3525 pt 2: the lead rules).

## The red and the green on this hour's main (n3431)

- One command, both runs: `npx vitest run src/scenes/gate/gate.test.ts`, in the scratch tree at `baf0b0e10`, 2:23:09 to 2:23:23 PM MT.
- Red, with `src/scenes/gate/draw.ts` as main `d59e13445` has it (blob `a673461d47371ccaa5b6d7b7e7886f309877524d`): rc 1, `4 failed | 11 passed (15)`. Raw: `disc/take38-red-main-d59e13445-draw.txt`.
- Green, the tree as `baf0b0e10` has it (blob `198c383303ba2275542d92fd3ef25c4b0760ba0f`): rc 0, `15 passed (15)`. Raw: `disc/take38-green-baf0b0e10.txt`. The runs' own record: `disc/take38-runs-main-d59e13445.txt`.

## Not made, and what far does not know

- No film-tier still of either head. The film-tier check of lead-0213: not made.
- No look round, no trial draw, no final render. Whether the disc reads well to the eye: not judged by far; no still was opened as a picture.
- If main moves before the landing by a record commit of the two kit files, b and c are done again; by anything else, the four runs again (n3499).

## Added 2:49 PM MT, Dec 9: the film check owed (the lead's word of 2:28 PM MT in note n3539)

- Owed after the offer, in place of the film pair of `gate.test` asked in lead-0213 (where the hole is empty): one film pair of the seated frame, its count outside the disc's box as a check; not zero means a fault line (the lead). MADE AND MEASURED at 2:49 PM MT (the lines above that say no film-tier still was made were true when written): frame 951 at the film tier (1280x720, 16 samples a px), the same command line but the tier, plain and ids, on main `d59e13445` and `baf0b0e10`. The box from the film ids pair: 24,180 px, x 528..717, y 360..549. The plain pair: 24,693 px differ; inside the box 24,686 (largest difference 107); OUTSIDE THE BOX 7 px, largest difference 43, their own box x 527..718, y 449..453, each one px beyond the box at the disc's widest rows, all darker after. NOT ZERO. On px whose id does not change 513 differ, all within 2 px of a px whose id changes. The cause far holds, not settled: the plain still takes 16 samples a px and the ids still one, so a px beside the disc's rim holds part of the rim. The four sums, every px and the times: `disc/take38-FILM-PAIR.txt`; stills, records and logs: `disc/pair/before-main-d59e13445/` and `disc/pair/after-baf0b0e10/` (`disc-frame951.film.png`, `disc-frame951.film.ids.png`); scripts `disc/pair/film-pair.sh`, `disc/pair/film-measure.py`. Free disk 1,975 MB before, least 1,968, 1,972 after.
