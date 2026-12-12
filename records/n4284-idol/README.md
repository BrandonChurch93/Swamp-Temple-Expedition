# The heart, the idol (notes n4284 point 1, n4289, n4355 point 3): take 71 of the roots round the idol

Written Dec 12, 2026, 12:26 AM MT, by far (the agent scenes_far_builder). A trial for the deputy's look; nothing here is judged or scored.

## For the lead's ruling, first

The tone of the roots round the idol. Take 70 (never on main) lifted the file's own tone mark to about 0.85 by the lead's word of Dec 8, 2026, for the close camera; note n4289 asks "the roots darker". Take 71 sets the mark near 0.5 (MEASURED from the file: mean 0.504, least 0.092): `ownTone.root01` 1.06, 1.18 becomes 0.68, 0.76 and `ownTone.plain` 1.0 becomes 0.65 in `pipeline/blender/heart/stone-shapes.json` on the bake branch. Two words meet in this one number.

## Heads

- `agent/scenes-far-heart-idol` at `8259553b126fbd1e66957e28396df9e4f7940f81` (pushed): one commit `827ddcdbf71a33f447ee92078add3418d8904148` on main 4bf39c647, then a merge of main `8f8401fcaea2771cb01a05ff733f0ceb6f70ecc3`. No file of the heart differs between the two (MEASURED, git diff --name-only: 0).
- The script: `agent/scenes-far-bake` at `ce3254a2784b1cb4e40cf2efc6bd9d777c3d10d1` (pushed).

## What changed

- The two files of `heart.roots-round-the-idol` in both sets (`public/models/heart/stone/roots-round-the-idol.whole.glb`, `.cut.glb`, and under `rough/`), the two tables, the row's script commit in `src/scenes/heart/parts.json` (2e33eed2 to ce3254a2), `parts/PARTS.json` by `npm run parts`, the take's record in `pipeline/blender/heart/RECIPE.md` and one line of `ASSETS.md` (line 760 at the first commit; outside my folders, named here).
- 5 roots where 15 strands hung; the thin strands that crossed the figure's face are gone; one gripping root low; the roots darker. The figure, its colour and its place are untouched; no point or solid of `world/layout.json` moves; no key of the look changes; the light is untouched.
- Not in this take: the dark hollow behind the figure (it is the trunk's file; the trunk is the next named fault).

## MEASURED by code

Rays from the camera of S12 to 1,494 places on the near side of the figure, past every made file of the heart (`idol-seen-main.json`, `idol-seen-t71.json`):

| | main | take 71 |
|---|---|---|
| seen, all | 48.4% | 87.3% |
| the top quarter (the head) | 36.2% | 100% |
| the upper middle (the chest) | 47.3% | 92.1% |
| the lower middle | 56.8% | 93.4% |
| the lowest quarter | 51.9% | 59.9% |

In the two stills (`idol-value-t71.json`; the figure's box by the layout, 25 px wide at 640; no line is drawn on a picture): the box's mean value 62.8 becomes 54.6 of 255, the band round it 55.4 becomes 45.1; the box over its band +7.4 becomes +9.5; green over red in the box 1.012 becomes 1.153. STATED plainly: the figure is 25 px wide at 640 by the layout, and the value step to what is round it stays small. If it does not read to the deputy, the pair says so and the figure goes to hands by note n4289.

## Test, by additions only

`src/scenes/heart/roots.test.ts` +93/-0: one import line and a new describe, 'the idol is seen past the roots round it, from the camera of its picture', two cases (seen at least 0.8 of the figure's near side, 0.98 of its head, 0.85 of its chest; and a broken copy). RED first on main's files at 11:32 PM MT, Dec 11: 1 failed, 7 passed ("seen all 0.481, head 0.364, chest 0.452: expected to be at least 0.8", `idol-red.raw.log`). GREEN on the take: `src/scenes/heart` 5 files, 39 passed.

## Guards

- `npm run parts`, then `npm run parts -- --check`: rc 0 after the change and again after the merge of main ("unchanged").
- `npx tsc --noEmit`: rc 0.
- The quick list whole: 317 of 317 files, 3,181 passed, 1 expected fail, 2 skipped at 827ddcdbf (11:36 to 11:43 PM MT); 317 of 317, 3,188 passed, 1 expected fail, 2 skipped at the merge 8259553b1 (12:19 to 12:26 AM MT).
- Slow guards at 827ddcdbf (11:43 to 11:49 PM MT), 7 files, 132 passed: tests/core/whole-take-draws.test.ts 3, src/scenes/heart/held.test.ts 4, src/scenes/logrun/walk.test.ts 5, src/scenes/escape/escape.test.ts 68, tests/creatures/spider.test.ts 31, tests/hands/route-hands.test.ts 13, src/scenes/heart/roots.test.ts 8. Not run again after the merge.
- `tests/core/page.test.mjs`: named, not run (the page loads the two files).

## The stills, film tier, view heart.test

- BEFORE: `out/work/wt-far2/out/work/n4284/heart.test.before.png`, 5,111,459 bytes, sha256 e58def4605f2f8425d83d5607657705b28d4e911908cdd6328d5b87b88acd153, from main 1b125ef1c, 9:13 to 9:49 PM MT, Dec 11.
- AFTER: `out/work/wt-far2/out/work/n4284/heart.test.t71.png`, 5,098,902 bytes, sha256 ce667ae7a1d756ca3583f2d56dfdbd0c482dedf1f38f85d6dee5454dabfa3d32, from the pushed head 827ddcdbf, tree clean, 11:49 PM to 12:17 AM MT, 1,663.78 s to draw, 16 samples; no stand-in piece in its list.
- The pair, before left and after right, each 640 wide, unmarked: `idol-pair-t71.jpg` here (1280 by 360, 156,590 bytes, sha256 def5442c96a7972584427a52d9b52e3f2ff23e83f895eeadb4104b49693010d6); the same file at `out/work/n4284/idol-pair-t71.jpg`.

## The bake and the disks

One bake, to the memory disk under `/dev/shm/far-n4284/t71` (88 files, 37 MB), 11:29:31 to 11:29:55 PM MT, Dec 11: memory disk 3,235 to 3,198 MB, work disk 884 to 884 MB. Laid by the bake's own step, the four sums read after the copy. Two bakes giving the same bytes: not measured for this take.

Through the whole of the work: work disk 884 down to 853 MB (the lowest), memory disk 3,198 MB. Told plainly: a fetch of main and the merge were not counted before they ran (about 27 MB together with the still and the logs).

## Slips, told

- After note n4371 a fetch of main printed "stopped background processes this command left running" twice; the still that was drawing went on and ended rc 0. What was stopped is UNKNOWN; gc.auto reads 0 and no pack file is newer.
