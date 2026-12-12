# The landing's hang (the deputy's notes n4375 point 4, n4415 point 5, n4431 point 3): takes 175 and 177

Written Dec 12, 2026, 3:41 AM MT (clock). By scenes_near_builder. Nothing here is scored by me. No kit sentence bent, no test's proof changed; one case added.

## The head

`agent/scenes-near-landing-hang` at `8a4fae1f27862d5dde1f80f5e1a79456bcec134c` = take 175 (`a99e040a8`) + the merge of main `0b1baf1ec424eef4c1cb5ad9ad8b0621ea4ae7fd` (`1ea6e6d0c`, merge, no rebase; `npm run parts` wrote PARTS.json unchanged) + take 177 in the place of take 175.

The step's script and numbers: `agent/scenes-near-bake` at `ce1a111955d7cb475eeb5e2f09b3714a56bb5f84` (`pipeline/blender/boardwalk/hang_moss.py`, `shapes.json` `hangMoss`, the row with `own` `flank`).

## The fault and the finding (MEASURED, `raw-hang-measure-before-after.log`)

Named under take 146: "ours hangs from the limbs at the frame's top alone", where S01's moss is "draped along side limbs at many heights and down the flank of the great left trunk". Through the layout's camera of S01 on main: of 1,531 tresses with the foot in the frame none hung from lower than the top fifth. The camera looks down at the boat and sees no limb's underside lower than 0.18 of its frame, so there is nothing lower to hang from but the trunks' own bark.

## The mend

A row of `hang_moss.py` may say `flank`: its places lie on a trunk's upright bark, in the top 0.27 of S01's frame (on the near trunks the bark from the water's line to some 2.4 m up). Every tress hung before stays byte for byte; without the row the step writes main's seven files byte for byte.

- Take 175 (`facing` 0.2 or more: bark that faces the camera). SEEN by me in its frame (`hang-175-*` pairs): a bunch before the middle of the great left trunk read as a dark stain on the bark, not as hung moss. I did not hand it in.
- Take 177 (`facing` 0.0, `facingMost` 0.5, `everyM` 0.3): places on bark turned at least 60 degrees from the camera, the trunks' two edges as S01 sees them, so a bunch hangs half against the mist.

| through S01's camera | main | take 175 | take 177 |
|---|---|---|---|
| tresses of the seven files | 3,734 | 4,183 | 4,252 |
| with the foot in the frame | 1,531 | 1,980 | 2,049 |
| hung from lower than the top fifth | 0 | 102 | 138 |
| the feet's 99th, share of the frame's height down | 0.277 | 0.318 | 0.328 |
| the lowest foot | 0.312 | 0.378 | 0.424 |
| moss within 0.6 m of a walker's way | 0 | 0 | 0 (nearest 0.996 m) |

Two runs of each take write the same bytes. Three of the seven files stay as they lay.

## Files against main 0b1baf1ec (10)

Four trunk files (`landing-giant-trunk-beside-the-dock-left-of-the-boardwalk.glb` 936,592 -> 991,924 bytes, 14,390 -> 15,118 triangles; `landing-trunk-left.glb` 1,513,968 -> 1,603,952, 22,212 -> 23,396; `landing-trunk-right-of-the-boardwalk.glb` 998,792 -> 1,062,028, 15,408 -> 16,240; `landing-trunk-far-right.glb` 1,449,776 -> 1,556,184, 21,096 -> 22,496), `landing.models.json` (four rows), `parts/PARTS.json` (by `npm run parts` alone), `ASSETS.md` +2 lines, `RECIPE.md` +2, `src/scenes/REPORT-near.md` +12, `src/scenes/landing/models.test.ts` +63 -1 (one case added, one import widened). No row's state changed. No new config number in `config/`; the case's two numbers (60 tresses, 0.3 of the height) are held in the test; the row's numbers live in the bake branch's `shapes.json`. Weight: the four files grow by 314,960 bytes together (a first push of this file said 315,160: my sum, wrong).

## The case

"hangs moss lower than the top fifth of the frame of the landing's picture, and a copy whose moss hangs from the frame's top alone is found". MEASURED: red on main's four files (`raw-hang-red.log`: expected 0 to be 60 or more), green on take 175 and on take 177.

## What ran

- On 8a4fae1f2 before its commit: tsc RC 0, parts --check RC 0, `npx vitest run src/scenes/landing src/scenes/boardwalk src/scenes/crossing` 11 files, 82 passed, RC 0 (`raw-hang177-units.log`).
- Stills, film, 2720 by 1530, `landing.test`: before on main 0b1baf1ec (RC 0, 874 s; its log and rule-10 file carry the name 927cb45db, a slip of mine: main had moved, see the NAME-NOTE); take 175 on 1ea6e6d0c (RC 0, 890 s); take 177 on 8a4fae1f2 (RC 0, 903 s). Lowest free 1,256 MB.
- The gates on 1ea6e6d0c (take 175): tsc 0, parts --check 0, build 0, the quick list whole 325 files, 3,230 passed, 1 expected fail, 2 skipped, RC 0, 317 s; lowest free 1,269 MB.
- The gates on 8a4fae1f2 (take 177): tsc 0, parts --check 0, build 0, the quick list whole 325 files, 3,230 passed, 1 expected fail, 2 skipped, RC 0, 310 s; lowest free 1,174 MB on the work disk, 58 MB lower than I reckoned (1,232); the memory disk 2,014 MB throughout.
- `tests/core/page.test.mjs`: the page loads these trunk files; not run here (not asked of me, n4303). `tests/tools`: no row's state changed; they rode in the quick list, not run whole.

## The pairs (unmarked, phone size 844 px)

- `hang-177-before-and-after-left-cut-phone-844.png`, `hang-177-before-and-after-right-cut-phone-844.png`: main beside take 177, two cuts of the frame's top (x 440 to 1240 and 1480 to 2280, y 0 to 540).
- `hang-177-after-landing.test-beside-S01-phone-844.png`, `hang-before-landing.test-beside-S01-phone-844.png`: the build beside S01, after and before.
- `hang-175-*`: the same for take 175, kept so the stain can be seen.

SEEN by me in take 177's pairs, for the deputy's look:
- Gain: dark tufts now hang at the edges of the great left trunk and of the trunk right of the boardwalk, from the frame's top down to the roots' flare, against the mist; before, both trunks were bare bark under the top limbs.
- It is small. In the whole frame beside S01 the change is hard to find. The tufts are short, dark and close to the bark; S01's moss is grey-green, long, and hangs from side limbs.
- Maybe lower: at the great trunk's upper left edge a tuft covers a pale patch of lichen and reads as a dark blot.
- What it does not mend: no side limb at middle heights is built, so nothing drapes along one.

## Slips, told plainly

- The before still's files carry main's old short name (927cb45db); the picture is named rightly (0b1baf1ec).
- Take 175's after still and gates (20 minutes) were spent on a take I then did not hand in.

## Added 4:48 AM MT by the clock: main fb5b11846 merged in (the deputy's note n4463, point 3)
- Head now: agent/scenes-near-landing-hang 5ea65d3ca473fba7358a022f1ab3e7c0de900838 = 8a4fae1f2 + the merge of main fb5b1184659c51fa93558040646e75b254ef434a (merge, no rebase). Three files met in the merge (ASSETS.md, pipeline/blender/boardwalk/RECIPE.md, src/scenes/REPORT-near.md): both sides' lines kept, main's feet lines and the landing's lines; against main each now only adds (2, 2 and 12 lines). The register by npm run parts alone (RC 0).
- Against main, ten files as before: the four landing trunk glbs, landing.models.json, parts/PARTS.json, ASSETS.md +2, RECIPE.md +2, REPORT-near.md +12, src/scenes/landing/models.test.ts +63 -1.
- Gates on 5ea65d3ca: tsc RC 0; node tools/parts.mjs --check RC 0; the quick list whole 327 files, 3,238 passed, 1 expected fail, 2 skipped, RC 0, 324 s. Lowest free 1,160 MB; reckoned about 1,170 (10 MB heavier than counted).
- The still and the pairs were drawn on 8a4fae1f2's files before this merge; the four glbs are the same bytes. No picture was drawn again.
- src/walk/person-coarse.test.ts (n4463, point 2): not run; the head touches no file of walk, creatures, config/showcase.json, the engine, the layout or the colliders. tests/core/page.test.mjs alone: not run. tests/tools: not run, no row's state changed.
