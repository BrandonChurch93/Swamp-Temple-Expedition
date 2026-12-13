# heart_shape_builder: notes (kept here until the report branch is named; then it moves there)

Labels: MEASURED (by code or a command here), STATED (someone told me), BELIEVED (my reading, not measured), UNKNOWN.

## Setup, Dec 12, 2026 (Mountain Time)
- MEASURED: main 8f77a8ff6; npm ci 4 s; tsc 3 s; held.test.ts 4/4 in 48 s; build 6 s, dist 360,658,521 B; still heart.test preview 1280x720 tick 0 seed 1936 in 110 s, sha256 fb1262b1...1f10.
- MEASURED: Blender 4.5.17 LTS archive sha256 b7d09d1a...0b8d equal to the release list as three mirrors serve it; not read from blender.org itself (403).
- Slip: two mails carried a time I had not read off the clock (deputy's note n4747). From now the clock is read in the step of each stamp.

## First bake (n4739), 5:3x PM
- MEASURED: stone.py at bake cb507b4de to /dev/shm/heart-shape/base: rc 0, 23 s, 88 files, 35 MB. Against main: 72 same, 16 differ = paving, landing, slabs (the leafcolour branch's bytes), trunk and flare (the trunk branch's bytes), and wall moss, pier roots, thick root across the altar (neither). Lay only the files a round means.

## The judged view, by rays (out/work/measure-shape/idbuf.py, glb.py, cam.py)
- Method: rays from the layout's camera of S12 through main's made files (45 files with the idol), 1280x720; which file each pixel sees first. Check: the still's brightness steps peak exactly on the file edges (23.0 at shift 0, 8.9 and 10.7 at one pixel off).
- MEASURED shares of the frame: paving 9.7, low boughs 8.6, roots down the trunk 8.2, wall run 15 8.0 (1.6 to 1.8 m from the camera), right pier 7.7, passage wall left 7.0 (0.9 to 1.0 m), trunk 5.8, fallen block 4.8, sky 4.8, fluted pier 2.7, altar 1.6, passage wall right 1.2 (x 1256-1279), idol 0.08 (27 by 46 px).
- MEASURED left 250 columns: run 15 41 percent, passage wall left 36, fluted pier 13. With run 15 not drawn: pier 35, passage wall 36. With both not drawn: pier 36, far wall 9, sky 10, ground 14.
- MEASURED top 150 rows: low boughs 40 percent, sky 19. Without the boughs: sky 58.
- MEASURED altar's box (x 510-790, y 480-575): altar 52 percent, thick root across its front 36.
- MEASURED: the layout's fluted pier projects to x 65-253, y 98-544. ESTIMATED by eye off S12 (unmarked crops): its dark fluted block stands x 0-210, y 182-543 (one stone to y 72 at the far left).

## The camera against S12
- Reads off S12 are ESTIMATED by eye (about 6 px at 1280 wide); projections are MEASURED from world/layout.json.
- Layout camera: altar's four front corners within 12 px; trunk edges 11 and 23; pier foot and edge 1 to 4 (placed from S12, no check); wall top 13, 28, 55, 66 too low toward the sides; idol 25 px right and 29 px high (0.15 m, 0.18 m at its depth). Mean 16 px, worst 66.
- A camera moved forward clear of the passage, lens widened to hold the altar's size: 1.0 m 20 px mean; 1.9 m (vfov 47.8) 26 px mean, worst 98; 2.5 m 30 px. Worse each step.
- A free fit is not trustworthy here (depth and lens trade; it runs 2.6 to 8.8 m back with a longer lens). BELIEVED: S12 is no true 3D scene.
- So: the camera stands where S12's seems to stand as far as the solids can tell. The left stack is not the camera's place: it is two CHOSEN solids of the layout (passage wall left, wall run 15) between the camera and the pier that S12 shows.

## Frame 1, a try (written 6:04 PM MT, Dec 12, 2026): wall run 15's end and the left passage wall broken lower
By the deputy's note n4753. Not judged, not marked, nothing landed.
- Branches: agent/heart-shape 530ba217f699fffbffe9f5c78bafb6b6c8bfd737 (from main bd5306b05; I READ the deputy's "your round's base is the new main" as that head); agent/heart-shape-bake f69e1a0b87b4da4c637eb88124ee50a3ec4e7ab9 (the bake) and 281791a76ff524c37082377e52c9a04836cc3be9 (a wrong time stamp in two notes put right; I had written 5:55 PM MT without reading the clock; git says 5:50 PM MT).
- DID: shapes only (pipeline/blender/heart/stone-shapes.json): run 15 gets an endBreak (axis 0, side +1, fromUpM 0.5, reachM 0.7 to 1.3); the left passage wall's endBreak fromUpM 1.3 to 1.7, reachM 0.3-0.95 to 1.2-1.35. pipeline/blender/roots/build.py untouched, sha256 begins 112448588c8aa2d4 before and after.
- MEASURED bake: against a bake of cb507b4de only chamber-wall-run-15.glb, passage-wall-left.glb (both sets) and the two tables differ. A second bake (281791a76) wrote the same bytes in all 88 files.
- Sums of the files laid (sha256):
  - stone/chamber-wall-run-15.glb 209,372 B eb908840cb0761473d03ec77a6fcc75faf251051ca3daa0057fcb9b5c10ed374
  - stone/passage-wall-left.glb 823,376 B 83ef6b375d7d438e3fd05e2edf3da9efac49c4cd1db9e93bc266816cda6588a3
  - stone/models.json d4824640e7ac6a2601079467086839b56729f50ecc191c04d55bf991e6e08d0e (triangles 558,840 to 547,340)
  - stone/rough/chamber-wall-run-15.glb 144,528 B 475bd4d4f5edaea9c6311f3bf769593453ec2f5e9c3ac0af6b3c5ba9fdb3d01d
  - stone/rough/passage-wall-left.glb 514,208 B 9e33236bbc49719e6cafe9d2f388699349e5fd725ae9e4b278f1e353e053f465
  - stone/rough/models.json cc76b8b7fe23f6f28cd761862c02ed1a58f59ac70444e291d511aee2f49d7386 (triangles 178,964 to 172,534)
- MEASURED by rays (tools/idbuf.py, tools/shares.py; 1280x720, layout camera): run 15 8.04 percent and passage wall left 7.00 percent of the frame before; neither seen after. Fluted pier 2.67 to 7.08 percent (x 68-253, y 100-539). Left 250 columns after: pier 36, fallen slab 16, ferns 14, wall run 11 9, sky 10. Sky in the whole frame 4.82 to 6.53.
- MEASURED bytes: public/ 751,617 fewer. Hosted (two builds here): 360,658,777 at bd5306b05, 360,208,951 with this: 449,826 fewer.
- MEASURED tests, none changed, each alone: tsc clean; stone.test.ts 7/7; heart.test.ts 13/13; crown.test.ts 8/8; roots.test.ts 8/8; held.test.ts 4/4; tests/world/heart-way.test.ts 4/4; src/scenes/escape/made.test.ts 9/9; npm run parts -- --check reads as the lists give it; hostcheck green (live address UNKNOWN, 403, as it reports).
- The test that bounds the walls: src/scenes/heart/stone.test.ts lines 58-66 and 123-135: each file's bounding box within 0.15 m of its layout box. It passes unchanged because the lowest courses keep the end and the far stones keep the top. It proves bounds, not that stone fills the box.
- Picture: pictures/heart-shape-round1-three-panel.png (3840x720, unmarked; sha256 c77ab7be02d454cf4eace40c81b79a88abb52fceec16cd771db0edc5d77f6e11). The key went to the deputy alone by mail. The round's still: heart.test, preview, 1280x720, tick 0, seed 1936, sha256 2a379801c81bc53f279e88bd4f4ef706ed28faed6718b8c669165887ac1b84df. Main's still is the one drawn at 8f77a8ff6 (sha256 fb1262b1effccb15abdbae2057dcd02776c27221399950286578860932461f10), not redrawn at bd5306b05: MEASURED no heart model file differs between those two heads.
- SEEN by me (the builder's eye, no score): the tan stack at the left is gone; a pale fluted pier with a broken top stands there, and the far wall shows behind it.
- NOT BETTER: the pier is pale and flat where S12's block is dark and mossed; a second ringed slab now shows low at the far left, which S12 lacks; the flat green sky at the top left shows more (not my row).
- COST: the layout's solids keep their boxes, so the walker is stopped where no stone is drawn above the lower courses (0.7-1.3 m of run 15; 1.2-1.35 m of the passage wall above y -0.47).
- UNKNOWN: how the broken ends look from the walk or any other view; only heart.test was drawn.
- MY FAULTS: (1) the guessed stamp above. (2) I ran npm run budget to see what it checks, not knowing it draws timing frames up to film tier at 3840x2160 (about 4 minutes; one job, room read before: 8,012 MB work, 3,911 MB memory disk; it wrote only out/work/budget/budget.json, ignored by git). No film was rendered. (3) npm run hostcheck asks the live address for one page (answer 403); nothing was published.
- The bark's sand grain (not mine): config/look.json, surfaces.byName row bark-of-the-heart-tree (and the shared row hanging-root-curtain for the orange roots); the grain itself is the fine grain of src/world/surfaces.ts. Nothing changed there.
