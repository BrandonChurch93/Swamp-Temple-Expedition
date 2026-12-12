# n4375 point 3: mend c (the ragged gap), and why its still equals the still before it

Written 12:50 AM MT, Dec 12 (clock read). WHO: scenes_near_builder. No kit sentence bent, no test's proof changed.
Words: MEASURED = read by code this night; RECKONED = computed from measured figures by a stated rule; STATED = from a note or a record.

## What stands on GitHub

- Mend c: `agent/scenes-near-mends-c`, head 0ae32da76e7086c75a586cc239d2f2eca28facf6. Main 8f8401fca merged in (merge ec573f4aa, no rebase), parts/PARTS.json settled by `npm run parts` alone, no row's state changed.
- Six files against main: ASSETS.md +1, pipeline/blender/boardwalk/RECIPE.md +1, src/scenes/REPORT-near.md +2, public/models/boardwalk/canopy.glb (3,020,280 -> 3,273,272 bytes; 49,318 -> 51,462 triangles; sha256 dce95a3e...), public/models/boardwalk/models.json +2 -2, parts/PARTS.json.
- The bake step: `agent/scenes-near-bake`, head 61b5225bd7aab4c20a7c47e5c759e66a467fee3a (pipeline/blender/boardwalk/ragged_gap.py, take 173). Its log: raw-gap173.log.
- The trial (not a hand-in): `agent/scenes-near-mends-c-wall-trial`, head 9aece73d427d0e6fb23c47329330e203a62f24e9 (mend c plus the far wall turned; canopy.glb 3,453,256 bytes, 51,462 triangles, sha256 df8151e5...).

## Take 172 was red; take 173 mends it

- MEASURED (raw-units-take172-red.log): on the head handed in before (c7f5891cd, take 172) with main merged, 1 case failed of 50: "look-high-left: the axis". My misreading: of the "three cells left out", one is look-high-left's (its gap stands 1.21 m from crossing-right's), and take 172 laid a piece across its axis.
- Take 173 tells the step both shafts (`raggedGap.with: ["look-high-left"]`), cuts the outline round each axis, and proves all 14 axes open before it writes. raw-axes-open.log: main's file 14 open; take 172 one closed (look-high-left, triangle 50739); take 173 14 open; the trial's file 14 open.
- MEASURED (raw-units-take173.log): 7 files, 50 cases passed, RC 0.

## Gates on 0ae32da76 (each raw log beside this file)

tsc RC 0; `node tools/parts.mjs --check` RC 0; working build RC 0; the quick list whole: 317 files, 3,186 passed, 1 expected fail, 2 skipped, RC 0, 312 s. Least free on the work disk during the gates 1,466 MB.
`tests/core/page.test.mjs` is named: the page loads canopy.glb. Not run: not asked of my machine (n4303).

## The pair: two equal pictures

- MEASURED: the still before (head e761ca24b, main's canopy, take 122) and the still after (head 0ae32da76, take 173), both crossing.test, film tier, 2720x1530, are equal in every byte (sha256 974c5bc5b4f8..., pixel hash 7ca493d3cf7f26ff). The after still's record shows the new file was drawn (triangles drawn 158,009,068 -> 158,123,940). still-after-take173.log: RC 0, 1,113 s, least free 1,432 MB.
- So there is no pair to show for mend c: a pair of it would be the same picture twice.

## The cause, by code

- MEASURED (raw-wall-faces.log): the canopy has one surface, `canopy-leaf`, one-sided in the file (doubleSided false). Of the far wall's sheet (590.2 m2), 585.3 m2 faces the sun by its winding and 5.0 m2 faces away. Within 3 m of the two gaps every triangle faces the sun: 46 of 46 on main, 2,077 of 2,077 in take 173.
- MEASURED: src/world/surfaces.ts keeps the file's side for a surface; nothing in src/world sets a shadow side.
- RECKONED (three.js's rule for the shadow pass: of a one-sided surface it draws the faces turned away from the light): the far wall near the gaps cuts no light in the page at all. A change to the rim of a gap in that wall cannot show, in light or in shade. The wall is also not seen from inside (it faces out).
- raw-which-canopy-the-still-follows.log: a reading of the still's brightness on the water against both files' open shapes. It settles nothing by itself (the still is the same for both files) and is kept as a raw reading only.
- Checked and set aside: the shafts' axes are free of all 319 built model files but for look-strong and temple-front, which meet gate/more-trunks-in-the-fog.glb at 58 to 61 m; the gaps lie inside the shadow map's frame (texel about 0.02 m).
- Side finding, boxes only, shapes ignored (RECKONED): layout solids stand on some shafts' axes (look-strong, look-upright, deck-patch, water-right-near: "Trunk, crossing right 1"; right: "Trunk, crossing right far"; temple-front: "Thick vines that close the way"; left: "Old post, left 1"). crossing-right and look-high-left are free. The layout is not mine.

## The trial of the cause's mend

- wall_inward.py (scratch, no bpy): each triangle of the far wall's sheet that faces the sun is turned (two corners swapped, points of its own with the normal turned round). raw-wall-trial.log: 3,108 of 3,234 triangles turned, 585.3 m2. After it (raw-wall-faces.log): within 3 m of the gaps 2,077 of 2,077 face away from the sun, so the shadow pass draws them.
- Unit cases on the trial: 5 files, 41 passed. All 14 axes open.
- What it changes beyond the gap: the far wall now cuts the sun's light for every outside view where it did not, and it is seen from inside. That is a change of the light of the whole outside and wants the deputy's look before any hand-in.
- One still at crossing.test, 12:49 to 1:08 AM MT (rule-10 line: wall-trial-crossing.test.rule10.txt; work disk 1,526 MB, memory disk 2,014 MB before; still-wall-trial.log: RC 0, 1,122 s, least free 1,497 MB).
- MEASURED (written 1:09 AM MT): the trial's still differs from mend c's in 99.9% of its pixels, by more than 8 of 255 in 62.2%. Mean brightness 91.5 -> 66.5 (top third 115.0 -> 79.0, right half 110.4 -> 71.3, crossing-right's streak 75.3 -> 53.9). So the wall, once it cuts light, shades the whole crossing: the light of the crossing as it stands on main rests on a far wall that cuts none.
- SEEN by me in the pair beside S03 (pair-wall-trial-crossing.test-beside-S03-phone-844.png; mend c's is pair-mend-c-crossing.test-beside-S03-phone-844.png; the cut of the right lower corner, mend c left and trial right: pair-mend-c-left-wall-trial-right-cut-phone-844.png; all unmarked): with the wall turned, shafts of light stand in the haze at the right as in S03, and the orange patch on the water at the right is gone; but the picture is much darker, the wall itself shows from inside as a flat pale band across the back, and the reflections show blocky cut-outs. Not a hand-in. Which way to go is the look's and the deputy's.

## Slips, told plainly

- I removed my own temp copy /tmp/canopy-173-second.glb (made seconds before for the two-runs check) without a word. A removal is the lead's; it should have stayed.
- Screen dumps: three times a command printed more than it should have.
- Lowest free reached: work disk 1,432 MB (the after still's build); the memory disk was not written to.
- A temp file of mine stands and stays: /tmp/feet-second-run.glb (the two-runs check of take 174), /tmp/canopy-172.glb, /tmp/canopy-173.glb, /tmp/canopy-main.glb.

## Point 4, first fault: the pale roots' "thickness over width" was my wrong measure

- MEASURED (../next-faults/raw-pale-roots-girth.log, root_girth.py): cut by cut across its own run, the girth of each of the crossing's 15 pale roots is round: tall over wide median 0.98, least 0.92, most 1.05; none under 0.7. The landing's 16: median 1.02, one under 0.7 (0.67).
- The 0.34 of mail 71 read each root as one body: its second span is the bow of its run aside (0.35 m), its third the rise of the run (0.13 m). It said that the roots lie in a flat layer, which the layout's solid (4.0 x 0.3 x 1.2 m) and the lead's note n2620 (crowns 0.03 to 0.06 m over the water, held by a case) give them. No mend, no pair, no case: there is no flat root to mend.
- SEEN by me in mend c's pair beside S03: the build's pale roots hardly show under the water, where S03 shows them plainly. MEASURED: 3.4% of their points stand over the water (highest 0.030 m). How the water shows what lies under it is the look's.
